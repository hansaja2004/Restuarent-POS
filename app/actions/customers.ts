'use server';

import { connectDb } from '@/lib/db';
import { Customer, Order } from '@/lib/db/schema';
import { getSession } from '@/lib/auth';
import { revalidatePath } from 'next/cache';

export async function getCustomerByPhone(phone: string) {
  const session = await getSession();
  if (!session) return { error: 'Unauthorized' };

  try {
    await connectDb();
    const customer = await Customer.findOne({ phone }).lean();
    if (customer) {
      const data = customer as any;
      data.id = data._id.toString();
      delete data._id;
      return { data };
    }
    return { data: null };
  } catch (err: any) {
    console.error('getCustomerByPhone error:', err);
    return { error: 'Failed to fetch customer' };
  }
}

export async function createCustomer(payload: { name?: string; phone: string; email?: string }) {
  const session = await getSession();
  if (!session) return { error: 'Unauthorized' };

  try {
    await connectDb();
    const newCustomer = await Customer.create({
      name: payload.name || null,
      phone: payload.phone,
      email: payload.email || null,
    });
    
    revalidatePath('/customers');
    const data = newCustomer.toObject();
    data.id = data._id.toString();
    delete data._id;
    return { data };
  } catch (err: any) {
    console.error('createCustomer error:', err);
    if (err.code === 11000) {
      return { error: 'A customer with this phone or email already exists' };
    }
    return { error: 'Failed to create customer' };
  }
}

export async function getAllCustomers() {
  const session = await getSession();
  if (!session) return { error: 'Unauthorized' };

  try {
    await connectDb();
    const allCustomers = await Customer.find().sort({ createdAt: -1 }).lean();
    const data = allCustomers.map((c: any) => {
      c.id = c._id.toString();
      delete c._id;
      return c;
    });
    return { data };
  } catch (err: any) {
    console.error('getAllCustomers error:', err);
    return { error: 'Failed to fetch customers' };
  }
}

export async function getCustomerOrderHistory(customerId: string) {
  const session = await getSession();
  if (!session) return { error: 'Unauthorized' };

  try {
    await connectDb();
    const orders = await Order.find({ customerId })
      .populate('items.productId')
      .sort({ createdAt: -1 })
      .lean();

    const result = orders.map((o: any) => {
      const itemsCount = o.items ? o.items.reduce((sum: number, item: any) => sum + item.quantity, 0) : 0;
      const _itemDetails = o.items ? o.items.map((item: any) => {
        const sizeStr = item.size ? ` (${item.size})` : '';
        const name = item.productId ? item.productId.name : 'Unknown';
        return `${item.quantity}x ${name}${sizeStr}`;
      }) : [];

      o.id = o._id.toString();
      delete o._id;

      return {
        ...o,
        itemsCount,
        itemsDetail: _itemDetails.join(', '),
      };
    });

    return { data: result };
  } catch (err: any) {
    console.error('getCustomerOrderHistory error:', err);
    return { error: 'Failed to fetch order history' };
  }
}

export async function searchCustomers(query: string) {
  const session = await getSession();
  if (!session) return { error: 'Unauthorized' };
  
  if (!query || query.trim() === '') return { data: [] };

  try {
    await connectDb();
    const rawQuery = query.trim();
    const result = await Customer.find({
      $or: [
        { phone: { $regex: rawQuery, $options: 'i' } },
        { name: { $regex: rawQuery, $options: 'i' } }
      ]
    }).limit(5).lean();

    const data = result.map((c: any) => {
      c.id = c._id.toString();
      delete c._id;
      return c;
    });

    return { data };
  } catch (err: any) {
    console.error('searchCustomers error:', err);
    return { error: 'Failed to search customers' };
  }
}

export async function updateCustomer(id: string, payload: { name?: string; phone: string; email?: string }) {
  const session = await getSession();
  if (!session) return { error: 'Unauthorized' };

  try {
    await connectDb();
    const updated = await Customer.findByIdAndUpdate(id, {
      name: payload.name || null,
      phone: payload.phone,
      email: payload.email || null,
    }, { new: true });
      
    revalidatePath('/customers');
    if (updated) {
      const data = updated.toObject();
      data.id = data._id.toString();
      delete data._id;
      return { data };
    }
    return { error: 'Customer not found' };
  } catch (err: any) {
    console.error('updateCustomer error:', err);
    if (err.code === 11000) {
      return { error: 'A customer with this phone or email already exists' };
    }
    return { error: 'Failed to update customer' };
  }
}

export async function deleteCustomer(id: string) {
  const session = await getSession();
  if (!session) return { error: 'Unauthorized' };

  try {
    await connectDb();
    // Un-link orders so financial reports remain accurate
    await Order.updateMany({ customerId: id }, { $unset: { customerId: "" } });

    await Customer.findByIdAndDelete(id);
      
    revalidatePath('/customers');
    return { success: true };
  } catch (err: any) {
    console.error('deleteCustomer error:', err);
    return { error: 'Failed to delete customer' };
  }
}
