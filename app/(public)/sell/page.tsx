import type { Metadata } from 'next';
import Link from 'next/link';
import { Camera, CarFront, Repeat2, Wallet } from 'lucide-react';
import { whatsappLink } from '@/lib/format';
import { getSiteContent, t } from '@/lib/site-content';
import { buttonVariants } from '@/components/ui/Button';
import { PageHero } from '@/components/layout/PageHero';
import { SellForm } from '@/components/enquiry/SellForm';
import type { SellValues } from '@/lib/validators/sell';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const content = await getSiteContent();
  return { title: t(content, 'sell_title'), description: t(content, 'sell_subtitle'), alternates: { canonical: '/sell' } };
}

export default async function SellPage({ searchParams }: { searchParams: { mode?: string } }) {
  const content = await getSiteContent();
  const whatsapp = t(content, 'contact_whatsapp').trim();
  const waText = 'Hi, I have just asked for a valuation and would like to send photos of my car.';
  const defaultIntent: SellValues['intent'] = searchParams.mode === 'trade' ? 'part_exchange' : searchParams.mode === 'sell' ? 'sell' : 'unsure';

  const steps = [
    { icon: Camera, title: t(content, 'sell_step1_title'), text: t(content, 'sell_step1_text') },
    { icon: Wallet, title: t(content, 'sell_step2_title'), text: t(content, 'sell_step2_text') },
    { icon: Repeat2, title: t(content, 'sell_step3_title'), text: t(content, 'sell_step3_text') },
  ];

  return (
    <>
      <PageHero title={t(content, 'sell_title')} subtitle={t(content, 'sell_subtitle')} />
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[0.85fr_1.15fr] lg:px-8">
        <div className="space-y-5">
          <ol className="space-y-4">
            {steps.map(({ icon: Icon, title, text }, i) => (
              <li key={title} className="flex items-start gap-4 rounded-2xl border border-border bg-card p-5 shadow-soft">
                <span className="slant inline-flex h-12 w-14 shrink-0 items-center justify-center bg-primary text-primary-foreground shadow-glow">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-primary num">Step {i + 1}</p>
                  <h2 className="font-display text-lg font-extrabold text-foreground">{title}</h2>
                  <p className="mt-1 text-sm text-muted-foreground">{text}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="text-sm text-muted-foreground">{t(content, 'sell_note')}</p>
          <Link href="/cars" className={buttonVariants({ variant: 'outline', size: 'lg' })}>
            <CarFront className="h-4 w-4" aria-hidden="true" /> See cars in stock
          </Link>
        </div>

        <section aria-labelledby="sell-form-heading" className="rounded-3xl border border-border bg-card p-5 shadow-soft sm:p-8">
          <h2 id="sell-form-heading" className="font-display text-2xl font-extrabold text-foreground">
            {t(content, 'sell_form_title')}
          </h2>
          <p className="mb-6 mt-1.5 text-sm text-muted-foreground">{t(content, 'sell_form_text')}</p>
          <SellForm
            defaultIntent={defaultIntent}
            successTitle={t(content, 'sell_success_title')}
            successText={t(content, 'sell_success_text')}
            whatsappHref={whatsapp ? whatsappLink(whatsapp, waText) : ''}
          />
        </section>
      </div>
    </>
  );
}
