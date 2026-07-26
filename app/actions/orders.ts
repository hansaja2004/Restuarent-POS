'use server';

import { connectDb } from '@/lib/db';
import { Order, PosConfig, CashDrop } from '@/lib/db/schema';
import { getSession } from '@/lib/auth';
import { revalidatePath } from 'next/cache';

// Helper to get the start time for the dashboard.
async function getDashboardStartTime() {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  try {
    await connectDb();
    const row = await PosConfig.findOne({ key: 'dashboard_start_time' });
    if (row && row.value) {
      return new Date(row.value);
    }
  } catch (err) {
    console.error('Failed to get dashboard_start_time:', err);
  }
  return startOfToday;
}

export async function getRecentOrders() {
  const session = await getSession();
  if (!session) return [];

  await connectDb();
  const orders = await Order.find()
    .sort({ createdAt: -1 })
    .limit(3)
    .lean();

  return orders.map((o: any) => ({
    id: o._id.toString(),
    status: o.status,
    totalAmount: o.totalAmount,
    createdAt: o.createdAt,
    items: o.items ? o.items.length : 0,
  }));
}

export async function getOrders() {
  const session = await getSession();
  if (!session) return [];

  const startTime = await getDashboardStartTime();

  await connectDb();
  const rawOrders = await Order.find({ createdAt: { $gte: startTime } })
    .populate('customerId')
    .populate('items.productId')
    .sort({ createdAt: -1 })
    .limit(500)
    .lean();

  return rawOrders.map((o: any) => {
    let itemsCount = 0;
    const _itemDetails: string[] = [];
    const cartItems: any[] = [];

    if (o.items) {
      for (const item of o.items) {
        itemsCount += item.quantity;
        const sizeStr = item.size ? ` (${item.size})` : '';
        const prodName = item.productId ? item.productId.name : 'Unknown Product';
        const prodId = item.productId ? item.productId._id.toString() : 'unknown';
        
        _itemDetails.push(`${item.quantity}x ${prodName}${sizeStr}`);
        
        cartItems.push({
          id: `${prodId}-${item.size || 'reg'}`,
          productId: prodId,
          name: prodName,
          price: parseFloat(item.price),
          quantity: item.quantity,
          size: item.size,
        });
      }
    }

    return {
      id: o._id.toString(),
      orderNumber: o.orderNumber,
      status: o.status,
      orderType: o.orderType,
      paymentMethod: o.paymentMethod,
      subtotal: o.subtotal,
      taxAmount: o.taxAmount,
      serviceCharge: o.serviceCharge,
      discount: o.discount,
      refundAmount: o.refundAmount,
      refundMethod: o.refundMethod,
      totalAmount: o.totalAmount,
      createdAt: o.createdAt,
      customerName: o.customerId ? (o.customerId.name || o.customerId.phone) : null,
      cashierName: o.cashierName || null,
      itemsCount: itemsCount,
      items: itemsCount,
      itemsDetail: _itemDetails.join(', '),
      cartItems: cartItems,
    };
  });
}

export async function createOrder(items: { productId: string; quantity: number; price: string; size?: string }[]) {
  const session = await getSession();
  if (!session) return { error: 'Unauthorized' };

  if (!items || items.length === 0) return { error: 'No items in order' };

  try {
    const subtotal = items.reduce((sum, item) => sum + (Number.parseFloat(item.price) * item.quantity), 0);
    const totalAmount = subtotal.toFixed(2);

    await connectDb();
    const newOrder = await Order.create({
      totalAmount: totalAmount,
      status: 'completed',
      items: items
    });

    revalidatePath('/');
    revalidatePath('/orders');
    revalidatePath('/reports');
    return { success: true, orderId: newOrder._id.toString() };
  } catch (error) {
    console.error(error);
    return { error: 'Failed to create order' };
  }
}

export async function createFullOrder(payload: {
  orderNumber?: string;
  items: { productId: string; quantity: number; price: string; size?: string }[];
  subtotal?: number;
  taxAmount?: number;
  serviceCharge?: number;
  discount?: number;
  totalAmount: number;
  status: 'completed' | 'unpaid';
  orderType?: string;
  paymentMethod?: string;
  notes?: string;
  customerId?: string;
}) {
  const session = await getSession();
  if (!session) return { error: 'Unauthorized' };

  if (!payload.items || payload.items.length === 0) return { error: 'No items in order' };

  try {
    await connectDb();
    
    const newOrder = await Order.create({
      orderNumber: payload.orderNumber,
      subtotal: payload.subtotal ? payload.subtotal.toFixed(2) : undefined,
      taxAmount: payload.taxAmount ? payload.taxAmount.toFixed(2) : undefined,
      serviceCharge: payload.serviceCharge ? payload.serviceCharge.toFixed(2) : undefined,
      discount: payload.discount ? payload.discount.toFixed(2) : undefined,
      totalAmount: payload.totalAmount.toFixed(2),
      status: payload.status,
      orderType: payload.orderType || 'Takeaway',
      paymentMethod: payload.paymentMethod || 'Cash',
      notes: payload.notes,
      customerId: payload.customerId,
      cashierName: session.username,
      items: payload.items.map(item => ({
        productId: item.productId,
        size: item.size || 'reg',
        quantity: item.quantity,
        price: item.price,
      }))
    });

    revalidatePath('/');
    revalidatePath('/orders');
    revalidatePath('/reports');
    revalidatePath('/dashboard');
    return { success: true, orderId: newOrder._id.toString() };
  } catch (error) {
    console.error(error);
    return { error: 'Failed to create order' };
  }
}

export async function refundOrder(orderId: string, refundAmount: number, refundMethod: string) {
  const session = await getSession();
  if (!session) return { error: 'Unauthorized' };

  try {
    await connectDb();
    await Order.findByIdAndUpdate(orderId, {
      status: 'refunded',
      refundAmount: refundAmount.toFixed(2),
      refundMethod: refundMethod 
    });
      
    revalidatePath('/');
    revalidatePath('/orders');
    revalidatePath('/reports');
    revalidatePath('/dashboard');
    return { success: true };
  } catch (error) {
    console.error(error);
    return { error: 'Failed to refund order' };
  }
}

export async function getDashboardStats() {
  const session = await getSession();
  if (!session) return null;

  try {
    const startTime = await getDashboardStartTime();
    await connectDb();
    
    const rawOrders = await Order.find({ createdAt: { $gte: startTime } })
      .populate('items.productId')
      .sort({ createdAt: -1 })
      .limit(1000)
      .lean();
      
    if (rawOrders.length === 0) return null;

    const rawCashDrops = await CashDrop.find({ createdAt: { $gte: startTime } }).lean();
    const totalCashDrops = rawCashDrops.reduce((sum, drop: any) => sum + parseFloat(drop.amount || '0'), 0);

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
            paymentBreakdown[rMethod] = (paymentBreakdown[rMethod] || 0) - refAmt;
            const rObj = { ...o, id: (o as any)._id.toString() };
            refunds.push(rObj);
        }
      }

      // Process items for item sales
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

    const safeCashDrops = rawCashDrops.map((c: any) => {
      const { _id, ...rest } = c;
      return {
        ...rest,
        id: _id.toString()
      };
    });

    return {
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
      totalCashDrops,
      cashDrops: safeCashDrops,
    };
  } catch (error) {
    console.error(error);
    return null;
  }
}

export async function deleteOrder(orderId: string) {
  const session = await getSession();
  if (!session) return { error: 'Unauthorized' };

  if (!['admin', 'manager', 'director'].includes(session.role)) {
    return { error: 'Forbidden' };
  }

  try {
    await connectDb();
    await Order.findByIdAndDelete(orderId);

    revalidatePath('/');
    revalidatePath('/orders');
    revalidatePath('/reports');
    return { success: true };
  } catch (error) {
    console.error('Failed to delete order:', error);
    return { error: 'Failed to delete order' };
  }
}

export async function recordCashDrop(amount: number, reason: string) {
  const session = await getSession();
  if (!session) return { error: 'Unauthorized' };

  if (!['admin', 'manager'].includes(session.role)) {
    return { error: 'Forbidden. Only managers or admins can record cash drops.' };
  }

  try {
    await connectDb();
    await CashDrop.create({
      amount: amount.toFixed(2),
      reason: reason,
    });

    revalidatePath('/');
    revalidatePath('/dashboard');
    return { success: true };
  } catch (error) {
    console.error('Failed to record cash drop:', error);
    return { error: 'Failed to record cash drop' };
  }
}
