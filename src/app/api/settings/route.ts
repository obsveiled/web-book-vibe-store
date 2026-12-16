import { NextRequest, NextResponse } from 'next/server';
import { isAdminAuthorized } from '@/lib/auth';
import { readStoreAsync, updateStoreSettingsAsync } from '@/lib/repository';
import type { StoreSettings } from '@/types/store';

export const dynamic = 'force-dynamic';

export async function GET() {
  const db = await readStoreAsync();
  return NextResponse.json({ settings: db.settings });
}

export async function PUT(req: NextRequest) {
  if (!isAdminAuthorized(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const body = (await req.json()) as StoreSettings;
  const settings = await updateStoreSettingsAsync(body);
  return NextResponse.json({ settings });
}
