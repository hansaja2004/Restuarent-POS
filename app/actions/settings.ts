'use server';

import { connectDb } from '@/lib/db';
import net from 'net';
import { PosConfig, Order } from '@/lib/db/schema';
import { getSession } from '@/lib/auth';
import { revalidatePath } from 'next/cache';
import type { TaxConfig } from '@/lib/escpos';

const CONFIG_KEY = 'pos_main_config';

export async function getServerConfig(): Promise<Partial<TaxConfig>> {
  const session = await getSession();
  if (!session) return {};

  try {
    await connectDb();
    const row = await PosConfig.findOne({ key: CONFIG_KEY });
    if (row) {
      return JSON.parse(row.value) as Partial<TaxConfig>;
    }
  } catch (err) {
    console.error('Failed to fetch server config:', err);
  }
  return {};
}

export async function saveServerConfig(data: TaxConfig) {
  const session = await getSession();
  if (!session || (session.role !== 'admin' && session.role !== 'manager')) {
    return { error: 'Unauthorized' };
  }

  try {
    await connectDb();
    const value = JSON.stringify(data);

    await PosConfig.findOneAndUpdate(
      { key: CONFIG_KEY },
      { key: CONFIG_KEY, value },
      { upsert: true, new: true }
    );

    revalidatePath('/');
    return { success: true };
  } catch (err) {
    console.error('Failed to save server config:', err);
    return { error: 'Failed to save configuration' };
  }
}

export async function resetDashboardTime() {
  const session = await getSession();
  if (!session || (session.role !== 'admin' && session.role !== 'manager')) {
    return { error: 'Unauthorized' };
  }

  try {
    await connectDb();
    const key = 'dashboard_start_time';
    const newTime = new Date().toISOString();
    
    const existing = await PosConfig.findOne({ key });

    // Record the past shift if there was an active one
    if (existing && existing.value) {
      const shiftStart = existing.value;
      const shiftEnd = newTime;
      
      const shiftsKey = 'past_shifts';
      const shiftsRow = await PosConfig.findOne({ key: shiftsKey });

      const pastShifts = shiftsRow ? JSON.parse(shiftsRow.value) : [];
      pastShifts.unshift({
        id: Date.now().toString(),
        start: shiftStart,
        end: shiftEnd,
      }); // unshift to keep newest first

      const shiftsValue = JSON.stringify(pastShifts);
      await PosConfig.findOneAndUpdate(
        { key: shiftsKey },
        { key: shiftsKey, value: shiftsValue },
        { upsert: true }
      );
    }

    await PosConfig.findOneAndUpdate(
      { key },
      { key, value: newTime },
      { upsert: true }
    );

    revalidatePath('/dashboard');
    revalidatePath('/reports');
    return { success: true };
  } catch (err) {
    console.error('Failed to reset dashboard time:', err);
    return { error: 'Failed to reset dashboard' };
  }
}

export async function wipeAllTransactions() {
  const session = await getSession();
  if (!session || session.role !== 'admin') {
    return { error: 'Unauthorized. Only admins can wipe transactions.' };
  }

  try {
    await connectDb();
    
    // With MongoDB and embedded documents, we just delete orders
    await Order.deleteMany({});
    
    // Also reset the dashboard time so it starts fresh
    const key = 'dashboard_start_time';
    await PosConfig.findOneAndUpdate(
      { key },
      { key, value: new Date().toISOString() },
      { upsert: true }
    );

    revalidatePath('/dashboard');
    revalidatePath('/orders');
    revalidatePath('/reports');
    return { success: true };
  } catch (err) {
    console.error('Failed to wipe transactions:', err);
    return { error: 'Failed to wipe transactions' };
  }
}

export async function printToNetworkPrinter(ip: string, port: number, bytes: number[]) {
  return new Promise<{ success?: boolean; error?: string }>((resolve) => {
    const client = new net.Socket();
    client.setTimeout(5000);

    client.connect(port, ip, () => {
      client.write(Buffer.from(bytes), () => {
        client.destroy();
        resolve({ success: true });
      });
    });

    client.on('error', (err) => {
      client.destroy();
      resolve({ error: err.message });
    });

    client.on('timeout', () => {
      client.destroy();
      resolve({ error: 'Connection timed out' });
    });
  });
}
