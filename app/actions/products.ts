'use server';

import { connectDb } from '@/lib/db';
import { Product, Category, Order } from '@/lib/db/schema';
import { revalidatePath } from 'next/cache';
import { getSession } from '@/lib/auth';
import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function getProducts() {
  await connectDb();
  const products = await Product.find().sort({ name: 1 }).lean();
  return products.map((p: any) => {
    p.id = p._id.toString();
    p.categoryId = p.categoryId.toString();
    delete p._id;
    return p;
  });
}

export async function getCategories() {
  await connectDb();
  const categories = await Category.find().sort({ name: 1 }).lean();
  return categories.map((c: any) => {
    c.id = c._id.toString();
    delete c._id;
    return c;
  });
}

export async function createProduct(formData: FormData) {
  const session = await getSession();
  if (!session || !['admin', 'manager', 'director'].includes(session.role)) return { error: 'Unauthorized' };

  const name = formData.get('name') as string;
  const pricingType = formData.get('pricingType') as string;
  const categoryId = formData.get('categoryId') as string;
  const imageUrl = formData.get('imageUrl') as string;

  let priceStr: string | null = null;
  let smallPrice: string | null = null;
  let mediumPrice: string | null = null;
  let largePrice: string | null = null;

  if (pricingType === 'single') {
    priceStr = formData.get('price') as string;
  } else {
    smallPrice = formData.get('smallPrice') as string;
    mediumPrice = formData.get('mediumPrice') as string;
    largePrice = formData.get('largePrice') as string;
    priceStr = mediumPrice || smallPrice || largePrice;
  }

  if (!name || !priceStr || !categoryId) return { error: 'Missing required fields' };

  try {
    let finalImageUrl = imageUrl || '/spicy-shrimp-rice.png';
    if (imageUrl && imageUrl.startsWith('data:image')) {
      const uploadRes = await cloudinary.uploader.upload(imageUrl, {
        folder: 'pos_products',
      });
      finalImageUrl = uploadRes.secure_url;
    }

    await connectDb();
    await Product.create({
      name,
      price: priceStr,
      smallPrice: smallPrice || null,
      mediumPrice: mediumPrice || null,
      largePrice: largePrice || null,
      categoryId,
      imageUrl: finalImageUrl,
    });
    revalidatePath('/');
    revalidatePath('/admin/products');
    revalidatePath('/menu');
    revalidatePath('/settings');
    return { success: true };
  } catch (error) {
    console.error(error);
    return { error: 'Failed to create product' };
  }
}

export async function deleteProduct(id: string) {
  const session = await getSession();
  if (!session || !['admin', 'manager', 'director'].includes(session.role)) return { error: 'Unauthorized' };

  try {
    await connectDb();
    // Remove the product from any order items. 
    // Mongoose doesn't have cascading deletes, so we'll pull it from orders that contain it, or just delete it.
    await Order.updateMany(
      { 'items.productId': id },
      { $pull: { items: { productId: id } } }
    );
    
    // Now delete the product itself
    await Product.findByIdAndDelete(id);
    
    revalidatePath('/');
    revalidatePath('/admin/products');
    revalidatePath('/menu');
    revalidatePath('/settings');
    return { success: true };
  } catch (error: any) {
    console.error(error);
    return { error: 'Failed to delete product' };
  }
}

export async function createCategory(formData: FormData) {
  const session = await getSession();
  if (!session || !['admin', 'manager', 'director'].includes(session.role)) return { error: 'Unauthorized' };

  const name = formData.get('name') as string;
  if (!name) return { error: 'Name is required' };

  try {
    await connectDb();
    await Category.create({ name });
    revalidatePath('/');
    return { success: true };
  } catch (error) {
    console.error(error);
    return { error: 'Failed to create category' };
  }
}

export async function deleteCategory(id: string) {
  const session = await getSession();
  if (!session || !['admin', 'manager', 'director'].includes(session.role)) return { error: 'Unauthorized' };

  try {
    await connectDb();
    // Check if products exist in category
    const count = await Product.countDocuments({ categoryId: id });
    if (count > 0) return { error: 'Failed to delete category. Make sure it has no products.' };
    
    await Category.findByIdAndDelete(id);
    revalidatePath('/');
    revalidatePath('/admin/products');
    revalidatePath('/menu');
    revalidatePath('/settings');
    return { success: true };
  } catch (error) {
    console.error(error);
    return { error: 'Failed to delete category' };
  }
}

export async function updateCategory(id: string, formData: FormData) {
  const session = await getSession();
  if (!session || !['admin', 'manager', 'director'].includes(session.role)) return { error: 'Unauthorized' };

  const name = formData.get('name') as string;
  if (!name) return { error: 'Name is required' };

  try {
    await connectDb();
    await Category.findByIdAndUpdate(id, { name });
    revalidatePath('/');
    revalidatePath('/admin/products');
    revalidatePath('/menu');
    revalidatePath('/settings');
    return { success: true };
  } catch (error) {
    console.error(error);
    return { error: 'Failed to update category' };
  }
}

export async function updateProduct(id: string, formData: FormData) {
  const session = await getSession();
  if (!session || !['admin', 'manager', 'director'].includes(session.role)) return { error: 'Unauthorized' };

  const name = formData.get('name') as string;
  const pricingType = formData.get('pricingType') as string;
  const categoryId = formData.get('categoryId') as string;
  const imageUrl = formData.get('imageUrl') as string;

  let priceStr: string | null = null;
  let smallPrice: string | null = null;
  let mediumPrice: string | null = null;
  let largePrice: string | null = null;

  if (pricingType === 'single') {
    priceStr = formData.get('price') as string;
  } else {
    smallPrice = formData.get('smallPrice') as string;
    mediumPrice = formData.get('mediumPrice') as string;
    largePrice = formData.get('largePrice') as string;
    priceStr = mediumPrice || smallPrice || largePrice;
  }

  if (!name || !priceStr || !categoryId) return { error: 'Missing required fields' };

  try {
    await connectDb();
    
    let finalImageUrl = imageUrl;
    if (imageUrl && imageUrl.startsWith('data:image')) {
      const uploadRes = await cloudinary.uploader.upload(imageUrl, {
        folder: 'pos_products',
      });
      finalImageUrl = uploadRes.secure_url;
    }

    const updatePayload: any = { 
      name, 
      price: priceStr, 
      smallPrice: smallPrice || null,
      mediumPrice: mediumPrice || null,
      largePrice: largePrice || null,
      categoryId, 
    };
    if (finalImageUrl) {
      updatePayload.imageUrl = finalImageUrl;
    }

    await Product.findByIdAndUpdate(id, updatePayload);

    revalidatePath('/');
    revalidatePath('/admin/products');
    revalidatePath('/menu');
    revalidatePath('/settings');
    return { success: true };
  } catch (error) {
    console.error(error);
    return { error: 'Failed to update product' };
  }
}

export async function toggleProductAvailability(id: string, isAvailable: boolean) {
  const session = await getSession();
  if (!session || !['admin', 'manager', 'director', 'cashier'].includes(session.role)) {
    return { error: 'Unauthorized' };
  }

  try {
    await connectDb();
    await Product.findByIdAndUpdate(id, { isAvailable });
    revalidatePath('/');
    revalidatePath('/menu');
    revalidatePath('/settings');
    return { success: true };
  } catch (error) {
    console.error(error);
    return { error: 'Failed to update availability' };
  }
}
