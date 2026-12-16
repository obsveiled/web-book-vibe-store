import { PaymentPageClient } from '@/components/PaymentPageClient';
import { readStoreAsync } from '@/lib/repository';

export const dynamic = 'force-dynamic';

export default async function PaymentPage() {
  const db = await readStoreAsync();
  return <PaymentPageClient settings={db.settings} paymentMethods={db.paymentMethods} />;
}
