import { NextResponse } from 'next/server';
import { connectDb } from '@/lib/db';
import { Product, Category } from '@/lib/db/schema';

// This forces Next.js to dynamically render the route instead of caching it statically
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await connectDb();

    // Only fetch available products
    const [rawCategories, rawProducts] = await Promise.all([
      Category.find().sort({ name: 1 }).lean(),
      Product.find({ isAvailable: true }).sort({ name: 1 }).lean()
    ]);

    const categories = rawCategories.map((c: any) => ({
      id: c._id.toString(),
      name: c.name,
    }));

    const products = rawProducts.map((p: any) => ({
      id: p._id.toString(),
      name: p.name,
      price: p.price,
      smallPrice: p.smallPrice || null,
      mediumPrice: p.mediumPrice || null,
      largePrice: p.largePrice || null,
      categoryId: p.categoryId.toString(),
      imageUrl: p.imageUrl || null,
      isAvailable: p.isAvailable,
    }));

    const response = NextResponse.json({ categories, products });
    
    // Add CORS headers so external websites can fetch it securely
    response.headers.set('Access-Control-Allow-Origin', '*');
    response.headers.set('Access-Control-Allow-Methods', 'GET, OPTIONS');
    response.headers.set('Access-Control-Allow-Headers', 'Content-Type');

    return response;
  } catch (error) {
    console.error('Failed to fetch menu API:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// Handle OPTIONS request for CORS preflight
export async function OPTIONS() {
  const response = new NextResponse(null, { status: 204 });
  response.headers.set('Access-Control-Allow-Origin', '*');
  response.headers.set('Access-Control-Allow-Methods', 'GET, OPTIONS');
  response.headers.set('Access-Control-Allow-Headers', 'Content-Type');
  return response;
}
