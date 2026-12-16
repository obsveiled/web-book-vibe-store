import { notFound } from 'next/navigation';
import { ProductDetailClient } from '@/components/ProductDetailClient';
import { readStoreAsync } from '@/lib/repository';

export const dynamic = 'force-dynamic';

export default async function ProductPage({ params }: { params: { id: string } }) {
  const db = await readStoreAsync();
  const product = db.products.find((p) => p.id === params.id);
  if (!product) {
    notFound();
  }
  return <ProductDetailClient storeName={db.settings.storeName} product={product} />;
}
