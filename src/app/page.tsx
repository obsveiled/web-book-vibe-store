import { StorefrontClient } from '@/components/StorefrontClient';
import { readStoreAsync } from '@/lib/repository';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const db = await readStoreAsync();
  return (
    <StorefrontClient
      settings={db.settings}
      products={db.products}
      paymentMethods={db.paymentMethods}
    />
  );
}
