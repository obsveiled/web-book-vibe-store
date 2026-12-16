import { CheckoutClient } from '@/components/CheckoutClient';
import { readStoreAsync } from '@/lib/repository';

export const dynamic = 'force-dynamic';

export default async function CheckoutPage() {
  const db = await readStoreAsync();
  return (
    <CheckoutClient
      settings={db.settings}
      products={db.products}
      paymentMethods={db.paymentMethods}
    />
  );
}
