import { NextResponse } from 'next/server';
import { readStoreAsync } from '@/lib/repository';

export const dynamic = 'force-dynamic';

export async function GET() {
  const db = await readStoreAsync();
  return NextResponse.json({
    settings: db.settings,
    products: db.products,
    paymentMethods: db.paymentMethods,
  });
}
