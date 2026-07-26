'use server';

import { connectDb } from '@/lib/db';
import { Order, PosConfig, Product } from '@/lib/db/schema';
import { getSession } from '@/lib/auth';

export async function getSalesSummary() {
  const session = await getSession();
  if (!session) return { totalRevenue: '0.00', totalOrders: 0 };

  try {
    await connectDb();
    
    // Aggregate total revenue
    const result = await Order.aggregate([
      {
        $group: {
          _id: null,
          revenue: { $sum: { $toDouble: "$totalAmount" } },
          orders_count: { $sum: 1 }
        }
      }
    ]);

    const row = result[0] || {};
    return { 
      totalRevenue: row.revenue ? row.revenue.toFixed(2) : '0.00', 
      totalOrders: row.orders_count || 0 
    };
  } catch (err) {
    console.error('Failed to get sales summary:', err);
    return { totalRevenue: '0.00', totalOrders: 0 };
  }
}

export async function getTopProducts(limit = 10) {
  const session = await getSession();
  if (!session) return [];

  try {
    await connectDb();
    const result = await Order.aggregate([
      { $unwind: "$items" },
      {
        $group: {
          _id: "$items.productId",
          sold: { $sum: "$items.quantity" }
        }
      },
      { $sort: { sold: -1 } },
      { $limit: limit },
      {
        $lookup: {
          from: "products",
          localField: "_id",
          foreignField: "_id",
          as: "product"
        }
      },
      { $unwind: "$product" },
      {
        $project: {
          id: { $toString: "$product._id" },
          name: "$product.name",
          sold: 1,
          _id: 0
        }
      }
    ]);

    return result;
  } catch (err) {
    console.error('Failed to get top products:', err);
    return [];
  }
}

export async function getPastShifts() {
  const session = await getSession();
  if (!session) return [];

  try {
    await connectDb();
    const row = await PosConfig.findOne({ key: 'past_shifts' });
    if (row && row.value) {
      const allShifts = JSON.parse(row.value) as { id: string; start: string; end: string }[];
      
      const shiftChecks = await Promise.all(
        allShifts.map(async (shift) => {
          const orderExists = await Order.findOne({
            createdAt: { $gte: new Date(shift.start), $lte: new Date(shift.end) }
          }).select('_id').lean();
          return orderExists ? shift : null;
        })
      );
      
      return shiftChecks.filter(Boolean) as typeof allShifts;
    }
  } catch (err) {
    console.error('Failed to get past shifts:', err);
  }
  return [];
}

export async function getHistoricalDashboardStats(startTime: Date, endTime: Date) {
  const session = await getSession();
  if (!session) return null;

  try {
    await connectDb();
    const rawOrders = await Order.find({ 
      createdAt: { $gte: startTime, $lte: endTime } 
    }).populate('items.productId').sort({ createdAt: -1 }).lean();

    const itemSalesMap = new Map<string, { name: string; quantity: number; revenue: number }>();

    let totalAmount = 0;
    let orderCount = 0;
    const typeBreakdown = { DineIn: 0, Takeaway: 0, Online: 0 };
    const paymentBreakdown: Record<string, number> = {};
    const refunds: any[] = [];
    
    let totalTax = 0;
    let totalSSCL = 0;
    let totalVAT = 0;
    let totalServiceCharge = 0;
    let totalDiscount = 0;

    const { getServerConfig } = await import('@/app/actions/settings');
    const config = await getServerConfig();
    const ssclPct = parseFloat(String(config.ssclPercentage || '0'));

    for (const o of rawOrders) {
      const amt = parseFloat((o as any).totalAmount || '0');
      let finalAmt = amt;

      if ((o as any).status === 'completed' || (o as any).status === 'refunded') {
        const refAmt = parseFloat((o as any).refundAmount || '0');
        const oTax = parseFloat((o as any).taxAmount || '0');
        const oServ = parseFloat((o as any).serviceCharge || '0');
        const oDisc = parseFloat((o as any).discount || '0');

        if (refAmt < amt) {
            orderCount++;
            totalTax += oTax;
            const calculatedSscl = oTax > 0 ? (parseFloat((o as any).subtotal || '0') + oServ) * (ssclPct / 100) : 0;
            const sscl = Math.min(calculatedSscl, oTax);
            totalSSCL += sscl;
            totalVAT += (oTax > 0 ? oTax - sscl : 0);
            totalServiceCharge += oServ;
            totalDiscount += oDisc;
        }

        totalAmount += amt;
        totalAmount -= refAmt;

        if ((o as any).orderType === 'Dine in') typeBreakdown.DineIn++;
        else if ((o as any).orderType === 'Online') typeBreakdown.Online++;
        else typeBreakdown.Takeaway++;

        const pm = (o as any).paymentMethod || 'Unknown';
        if (pm.includes('|') || pm.includes(':')) {
            const parts = pm.split('|');
            for (const part of parts) {
                const [method, amountStr] = part.split(':');
                if (method && amountStr) {
                    const splitAmt = parseFloat(amountStr);
                    paymentBreakdown[method] = (paymentBreakdown[method] || 0) + splitAmt;
                }
            }
        } else {
            paymentBreakdown[pm] = (paymentBreakdown[pm] || 0) + amt;
        }

        if (refAmt > 0) {
            const rMethod = (o as any).refundMethod || pm; 
            if (rMethod.includes('|') || rMethod.includes(':')) {
                const parts = rMethod.split('|');
                for (const part of parts) {
                    const [method, amountStr] = part.split(':');
                    if (method && amountStr) {
                        const splitAmt = parseFloat(amountStr);
                        paymentBreakdown[method] = (paymentBreakdown[method] || 0) - splitAmt;
                    }
                }
            } else {
                paymentBreakdown[rMethod] = (paymentBreakdown[rMethod] || 0) - refAmt;
            }
            const rObj = { ...o, id: (o as any)._id.toString() };
            refunds.push(rObj);
        }
      }

      if (((o as any).status === 'completed' || (o as any).status === 'refunded') && (o as any).items) {
        const isFullyRefunded = parseFloat((o as any).refundAmount || '0') >= parseFloat((o as any).totalAmount || '0');
        if (!isFullyRefunded) {
          for (const item of (o as any).items) {
            if (item.productId) {
              const sizeStr = item.size ? ` (${item.size})` : '';
              const itemName = `${item.productId.name}${sizeStr}`;
              const itemRev = parseFloat(item.price) * item.quantity;
              
              const existing = itemSalesMap.get(itemName) || { name: itemName, quantity: 0, revenue: 0 };
              existing.quantity += item.quantity;
              existing.revenue += itemRev;
              itemSalesMap.set(itemName, existing);
            }
          }
        }
      }
    }

    const itemSales = Array.from(itemSalesMap.values()).sort((a, b) => b.quantity - a.quantity);

    // Format orders for list
    const historyOrders = rawOrders.map((o: any) => {
      const cartItems = o.items ? o.items.map((item: any) => ({
        name: item.productId ? item.productId.name : 'Unknown',
        quantity: item.quantity,
        price: parseFloat(item.price),
        size: item.size
      })) : [];

      return {
        ...o,
        id: o._id.toString(),
        cartItems
      };
    });

    return {
      stats: {
        totalAmount,
        orderCount,
        totalTax,
        totalSSCL,
        totalVAT,
        totalServiceCharge,
        totalDiscount,
        typeBreakdown,
        paymentBreakdown,
        refundCount: refunds.length,
        refundAmount: refunds.reduce((sum, r) => sum + parseFloat(r.refundAmount || r.totalAmount || '0'), 0),
        itemSales,
      },
      orders: historyOrders
    };
  } catch (error) {
    console.error(error);
    return null;
  }
}
