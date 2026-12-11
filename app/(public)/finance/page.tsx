import type { Metadata } from 'next';
import Link from 'next/link';
import { CarFront, Repeat2, Star, Wallet } from 'lucide-react';
import { getSiteContent, t } from '@/lib/site-content';
import { getEstimatorSettings, getFinancePartners } from '@/lib/finance-partners';
import { buttonVariants } from '@/components/ui/Button';
import { PageHero } from '@/components/layout/PageHero';
import { FinanceEstimator } from '@/components/finance/FinanceEstimator';
import { PartnerButtons } from '@/components/finance/PartnerButtons';
import { Reveal } from '@/components/home/Reveal';
import { EnquiryForm } from '@/components/enquiry/EnquiryForm';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const content = await getSiteContent();
  return { title: t(content, 'finance_title'), description: t(content, 'finance_subtitle') };
}

export default async function FinancePage() {
  const content = await getSiteContent();
  const partners = getFinancePartners(content);
  const estimator = getEstimatorSettings(content);
  const brokerText = t(content, 'finance_broker_text').trim();

  const perks = [
    { icon: Wallet, title: t(content, 'home_perk1_title'), text: t(content, 'home_perk1_text') },
    { icon: Star, title: t(content, 'home_perk2_title'), text: t(content, 'home_perk2_text') },
    { icon: Repeat2, title: t(content, 'home_perk3_title'), text: t(content, 'home_perk3_text') },
    { icon: CarFront, title: t(content, 'home_perk4_title'), text: t(content, 'home_perk4_text') },
  ];
  const steps = [1, 2, 3].map((n) => ({
    title: t(content, `finance_step${n}_title`),
    text: t(content, `finance_step${n}_text`),
  }));

  return (
    <>
      <PageHero title={t(content, 'finance_title')} subtitle={t(content, 'finance_subtitle')}>
        <div className="mt-7 space-y-4">
          <PartnerButtons partners={partners} />
          <Link href="/cars?finance=1" className={buttonVariants({ size: 'lg', variant: 'outline', className: 'border-white/25 bg-white/10 text-white hover:bg-white/20' })}>
            Cars with finance available
          </Link>
        </div>
      </PageHero>

      <div className="mx-auto max-w-7xl space-y-20 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <Reveal>
          {estimator.enabled ? (
            <FinanceEstimator title="Estimate your payment" legal={t(content, 'finance_legal')} partners={partners} defaults={estimator} />
          ) : (
            <p className="text-xs leading-relaxed text-muted-foreground">{t(content, 'finance_legal')}</p>
          )}
        </Reveal>

        <section aria-labelledby="perks-heading">
          <h2 id="perks-heading" className="sr-only">
            What you get
          </h2>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4">
            {perks.map((perk) => (
              <li key={perk.title} className="flex flex-col gap-3 sm:flex-row sm:items-start sm:gap-4">
                <span className="slant inline-flex h-12 w-14 shrink-0 items-center justify-center bg-primary text-primary-foreground shadow-glow">
                  <perk.icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-display text-base font-extrabold text-foreground sm:text-lg">{perk.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{perk.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="how-heading">
          <h2 id="how-heading" className="font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            {t(content, 'finance_how_title')}
          </h2>
          <span aria-hidden="true" className="mt-4 block h-1.5 w-20 -skew-x-[18deg] bg-primary" />
          <ol className="mt-10 grid gap-5 md:grid-cols-3">
            {steps.map((step, i) => (
              <Reveal key={step.title} delay={i * 100}>
                <li className="relative h-full rounded-3xl border border-border bg-card p-6 shadow-soft sm:p-7">
                  <span className="slant inline-flex h-12 w-16 items-center justify-center bg-brand font-display text-xl font-extrabold text-brand-foreground">
                    {i + 1}
                  </span>
                  <h3 className="mt-5 font-display text-xl font-extrabold text-foreground">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.text}</p>
                </li>
              </Reveal>
            ))}
          </ol>
        </section>

        {brokerText ? (
          <p className="rounded-2xl border border-border bg-muted/40 p-5 text-xs leading-relaxed text-muted-foreground">{brokerText}</p>
        ) : null}

        <section aria-labelledby="finance-enquiry-heading" className="grid gap-8 rounded-3xl border border-border bg-card p-5 shadow-soft sm:p-8 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <h2 id="finance-enquiry-heading" className="font-display text-2xl font-extrabold text-foreground">
              {t(content, 'enquiry_title')}
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">{t(content, 'enquiry_text')}</p>
          </div>
          <EnquiryForm
            source="finance"
            defaultMessage="I would like to talk about finance."
            successTitle={t(content, 'enquiry_success_title')}
            successText={t(content, 'enquiry_success_text')}
          />
        </section>
      </div>
    </>
  );
}
