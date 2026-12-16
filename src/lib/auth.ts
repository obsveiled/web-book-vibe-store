import { NextRequest } from 'next/server';

export function getAdminPassword(): string {
  return process.env.ADMIN_PASSWORD || 'admin123';
}

export function isAdminAuthorized(req: NextRequest): boolean {
  const headerPass = req.headers.get('x-admin-password');
  return headerPass === getAdminPassword();
}
