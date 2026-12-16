import { ContactPageClient } from '@/components/ContactPageClient';
import { readStoreAsync } from '@/lib/repository';

export const dynamic = 'force-dynamic';

export default async function ContactPage() {
  const db = await readStoreAsync();
  return <ContactPageClient settings={db.settings} />;
}
