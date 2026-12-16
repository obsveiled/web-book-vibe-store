import { NextRequest, NextResponse } from 'next/server';
import { isAdminAuthorized } from '@/lib/auth';
import {
  deletePaymentMethodByIdAsync,
  readStoreAsync,
  upsertPaymentMethodAsync,
} from '@/lib/repository';
import type { PaymentMethod } from '@/types/store';

export const dynamic = 'force-dynamic';

export async function GET() {
  const db = await readStoreAsync();
  return NextResponse.json({ paymentMethods: db.paymentMethods });
}

export async function POST(req: NextRequest) {
  if (!isAdminAuthorized(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const method = (await req.json()) as PaymentMethod;
  if (!method.title) {
    return NextResponse.json({ error: 'Judul payment wajib diisi.' }, { status: 400 });
  }
  const paymentMethods = await upsertPaymentMethodAsync({
    ...method,
    id: method.id || `pay-${Date.now()}`,
  });
  return NextResponse.json({ paymentMethods });
}

export async function DELETE(req: NextRequest) {
  if (!isAdminAuthorized(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const id = req.nextUrl.searchParams.get('id');
  if (!id) {
    return NextResponse.json({ error: 'Payment id required' }, { status: 400 });
  }
  const paymentMethods = await deletePaymentMethodByIdAsync(id);
  return NextResponse.json({ paymentMethods });
}
