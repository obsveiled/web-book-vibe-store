import { NextRequest, NextResponse } from 'next/server';
import { getAdminPassword } from '@/lib/auth';

export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => ({}))) as { password?: string };
  if (body.password === getAdminPassword()) {
    return NextResponse.json({ ok: true });
  }
  return NextResponse.json({ ok: false, error: 'Password admin salah.' }, { status: 401 });
}
