import type { ReactNode } from 'react';
import { getSiteContent, t } from '@/lib/site-content';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { WhatsAppFab } from '@/components/layout/WhatsAppFab';

export const dynamic = 'force-dynamic';

export default async function PublicLayout({ children }: { children: ReactNode }) {
  const content = await getSiteContent();
  const siteName = t(content, 'site_name');
  const whatsapp = t(content, 'contact_whatsapp').trim();

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:rounded-xl focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <Header
        siteName={siteName}
        phone={t(content, 'contact_phone').trim()}
        whatsapp={whatsapp}
        ctaLabel={t(content, 'nav_cta_button')}
      />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer content={content} />
      <WhatsAppFab whatsapp={whatsapp} siteName={siteName} />
    </div>
  );
}
