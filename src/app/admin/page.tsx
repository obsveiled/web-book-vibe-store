import { AdminClient } from '@/components/AdminClient';
import { readStoreAsync } from '@/lib/repository';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const db = await readStoreAsync();
  return (
    <AdminClient
      initialSettings={db.settings}
      initialProducts={db.products}
      initialPayments={db.paymentMethods}
    />
  );
}
