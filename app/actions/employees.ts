'use server';

import { connectDb } from '@/lib/db';
import { User } from '@/lib/db/schema';
import { revalidatePath } from 'next/cache';
import { getSession } from '@/lib/auth';
import * as bcrypt from 'bcryptjs';

export async function getUsers() {
  const session = await getSession();
  if (!session) return [];

  await connectDb();
  const users = await User.find().sort({ username: 1 }).lean();
  return users.map((u: any) => {
    u.id = u._id.toString();
    delete u._id;
    return u;
  });
}

export async function createUser(formData: FormData) {
  const session = await getSession();
  if (session?.role !== 'admin') return { error: 'Unauthorized' };

  const username = formData.get('username') as string;
  const password = formData.get('password') as string;
  const role = (formData.get('role') as string) || 'cashier';
  const employeeId = (formData.get('employeeId') as string) || null;

  if (!username || !password) return { error: 'Missing fields' };

  try {
    await connectDb();
    const hashed = await bcrypt.hash(password, 10);
    await User.create({ username, password: hashed, role, employeeId });
    revalidatePath('/employees');
    revalidatePath('/settings');
    return { success: true };
  } catch (error: any) {
    console.error(error);
    if (error.code === 11000) {
      return { error: 'Username or Employee ID already exists.' };
    }
    return { error: 'Failed to create user.' };
  }
}

export async function updateUser(id: string, formData: FormData) {
  const session = await getSession();
  if (session?.role !== 'admin') return { error: 'Unauthorized' };

  const username = formData.get('username') as string;
  const role = formData.get('role') as string;
  const employeeId = (formData.get('employeeId') as string) || null;

  if (!username || !role) return { error: 'Missing fields' };

  try {
    await connectDb();
    await User.findByIdAndUpdate(id, { username, role, employeeId });
    revalidatePath('/employees');
    revalidatePath('/settings');
    return { success: true };
  } catch (error: any) {
    console.error(error);
    if (error.code === 11000) {
      return { error: 'Username or Employee ID already exists.' };
    }
    return { error: 'Failed to update user.' };
  }
}

export async function changeUserPassword(id: string, newPassword: string) {
  const session = await getSession();
  // Admin can change anyone; users can change their own
  if (!session || (session.role !== 'admin' && session.userId !== id)) {
    return { error: 'Unauthorized' };
  }

  if (!newPassword || newPassword.length < 4) {
    return { error: 'Password must be at least 4 characters' };
  }

  try {
    await connectDb();
    const hashed = await bcrypt.hash(newPassword, 10);
    await User.findByIdAndUpdate(id, { password: hashed });
    revalidatePath('/settings');
    return { success: true };
  } catch (error) {
    console.error(error);
    return { error: 'Failed to change password' };
  }
}

export async function deleteUser(id: string) {
  const session = await getSession();
  if (session?.role !== 'admin') return { error: 'Unauthorized' };

  // Prevent deleting yourself
  if (session.userId === id) return { error: 'Cannot delete your own account' };

  try {
    await connectDb();
    await User.findByIdAndDelete(id);
    revalidatePath('/employees');
    revalidatePath('/settings');
    return { success: true };
  } catch (error) {
    console.error(error);
    return { error: 'Failed to delete user' };
  }
}
