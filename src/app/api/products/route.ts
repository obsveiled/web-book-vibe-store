import { NextRequest, NextResponse } from 'next/server';
import { isAdminAuthorized } from '@/lib/auth';
import { deleteProductByIdAsync, readStoreAsync, upsertProductAsync } from '@/lib/repository';
import type { Product } from '@/types/store';

export const dynamic = 'force-dynamic';

export async function GET() {
  const db = await readStoreAsync();
  return NextResponse.json({ products: db.products });
}

export async function POST(req: NextRequest) {
  if (!isAdminAuthorized(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const product = (await req.json()) as Product;
  if (!product.name || !product.category) {
    return NextResponse.json({ error: 'Nama dan kategori wajib diisi.' }, { status: 400 });
  }
  const products = await upsertProductAsync({
    ...product,
    id: product.id || `prod-${Date.now()}`,
    price: Number(product.price) || 0,
    images: Array.isArray(product.images) ? product.images.filter(Boolean) : [],
    formatFields: Array.isArray(product.formatFields) ? product.formatFields : [],
    createdAt: product.createdAt || new Date().toISOString(),
  });
  return NextResponse.json({ products });
}

export async function DELETE(req: NextRequest) {
  if (!isAdminAuthorized(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const id = req.nextUrl.searchParams.get('id');
  if (!id) {
    return NextResponse.json({ error: 'Product id required' }, { status: 400 });
  }
  const products = await deleteProductByIdAsync(id);
  return NextResponse.json({ products });
}
