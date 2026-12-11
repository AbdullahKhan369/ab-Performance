import type { Metadata } from 'next';
import { PageHero } from '@/components/layout/PageHero';
import { ShortlistView } from '@/components/cars/ShortlistView';
import { getSiteContent, t } from '@/lib/site-content';

export const metadata: Metadata = {
  title: 'Your shortlist',
  description: 'The cars you saved, side by side.',
  robots: { index: false, follow: true },
};

export default async function ShortlistPage() {
  const content = await getSiteContent();
  const whatsapp = t(content, 'contact_whatsapp').trim();
  return (
    <>
      <PageHero title="Your shortlist" subtitle="The cars you saved. Pick up to three to compare side by side." />
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <ShortlistView whatsapp={whatsapp} />
      </div>
    </>
  );
}
