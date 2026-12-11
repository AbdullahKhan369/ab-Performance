import Link from 'next/link';
import { ArrowRight, MessageCircle, Phone, Repeat2, Star, Wallet, CarFront } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { getSiteContent, t } from '@/lib/site-content';
import { getEstimatorSettings, getFinancePartners } from '@/lib/finance-partners';
import { getReviewSummary, getReviews } from '@/lib/reviews';
import { formatPhoneUk, telLink, whatsappLink } from '@/lib/format';
import { LIST_SELECT, loadCatalog, type CarCardData } from '@/lib/cars-query';
import { buttonVariants } from '@/components/ui/Button';
import { CarCard } from '@/components/cars/CarCard';
import { SearchCard } from '@/components/cars/SearchCard';
import { FinanceEstimator } from '@/components/finance/FinanceEstimator';
import { PartnerButtons } from '@/components/finance/PartnerButtons';
import { Reveal } from '@/components/home/Reveal';
import { Marquee } from '@/components/home/Marquee';
import { HeroStage } from '@/components/home/HeroStage';
import { FeatureCar } from '@/components/home/FeatureCar';
import { GaragePanels } from '@/components/home/GaragePanels';
import { FinanceLane } from '@/components/home/FinanceLane';
import { ReviewWall } from '@/components/home/ReviewWall';
import { CarMark } from '@/components/layout/Logo';

export const dynamic = 'force-dynamic';

/** The first photo sent in full size for the big feature card. */
const FEATURE_SELECT = LIST_SELECT.replace('images:car_images(id,thumb_url,', 'images:car_images(id,thumb_url,url,');

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.3em] text-primary">
      <span aria-hidden="true" className="h-2.5 w-7 -skew-x-[18deg] bg-primary" />
      {children}
    </p>
  );
}

export default async function HomePage() {
  const supabase = createClient();
  const [content, reviews, catalog, featuredResult, stockResult] = await Promise.all([
    getSiteContent(),
    getReviews(),
    loadCatalog(supabase),
    supabase
      .from('cars')
      .select(FEATURE_SELECT)
      .eq('status', 'published')
      .order('is_featured', { ascending: false })
      .order('published_at', { ascending: false, nullsFirst: false })
      .limit(5),
    supabase.from('cars').select('make:makes(name,slug)', { count: 'exact' }).eq('status', 'published').limit(1000),
  ]);

  const featured = (featuredResult.data ?? []) as unknown as CarCardData[];
  const stockRows = (stockResult.data ?? []) as unknown as { make: { name: string; slug: string } | null }[];
  const stockCount = stockResult.count ?? stockRows.length;

  const makeCounts = new Map<string, { name: string; slug: string; n: number }>();
  stockRows.forEach((row) => {
    if (!row.make) return;
    const current = makeCounts.get(row.make.slug);
    makeCounts.set(row.make.slug, { ...row.make, n: (current?.n ?? 0) + 1 });
  });
  const makes = [...makeCounts.values()].sort((a, b) => b.n - a.n || a.name.localeCompare(b.name));

  const partners = getFinancePartners(content);
  const estimator = getEstimatorSettings(content);
  const reviewSummary = getReviewSummary(content);

  const phone = t(content, 'contact_phone').trim();
  const whatsapp = t(content, 'contact_whatsapp').trim();
  const siteName = t(content, 'site_name');

  const sentences = t(content, 'home_hero_title').split(/(?<=[.!?])\s+/).filter(Boolean);
  const heroLine1 = sentences[0] ?? '';
  const heroLine2 = sentences.slice(1).join(' ');

  const perks = [
    { icon: Wallet, title: t(content, 'home_perk1_title'), text: t(content, 'home_perk1_text') },
    { icon: Star, title: t(content, 'home_perk2_title'), text: t(content, 'home_perk2_text') },
    { icon: Repeat2, title: t(content, 'home_perk3_title'), text: t(content, 'home_perk3_text') },
    { icon: CarFront, title: t(content, 'home_perk4_title'), text: t(content, 'home_perk4_text') },
  ];

  const lead = featured[0];
  const rest = featured.slice(1, 5);

  return (
    <>
      {/* ------------------------------ Hero poster ------------------------------ */}
      <HeroStage
        stock={stockCount}
        rating={reviewSummary.rating.toFixed(1)}
        ratingNote={`${reviewSummary.rating.toFixed(1)} out of 5 on Google`}
        tagline={t(content, 'site_tagline')}
      >
        <h1 className="font-display text-[2.5rem] font-extrabold leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl">
          <span className="chrome-text">{heroLine1}</span>
          {heroLine2 ? (
            <span className="relative mt-2 block w-fit px-3 sm:mx-auto">
              <span aria-hidden="true" className="absolute inset-0 -z-10 -skew-x-[18deg] bg-primary shadow-glow" />
              <span className="relative">{heroLine2}</span>
            </span>
          ) : null}
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-white/75 sm:text-lg">{t(content, 'home_hero_subtitle')}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/cars" className={buttonVariants({ size: 'lg', className: 'w-full shadow-glow sm:w-auto' })}>
            {t(content, 'home_hero_cta_primary')}
          </Link>
          <Link
            href="/finance"
            className={buttonVariants({ size: 'lg', variant: 'outline', className: 'w-full border-white/25 bg-white/10 text-white hover:bg-white/20 sm:w-auto' })}
          >
            {t(content, 'home_hero_cta_secondary')}
          </Link>
        </div>
      </HeroStage>

      <div className="relative z-10 mx-auto -mt-16 max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SearchCard options={catalog} buttonLabel={t(content, 'home_search_button')} />
        </Reveal>
      </div>

      {/* ------------------------------ Marques ------------------------------ */}
      {makes.length > 0 ? (
        <section aria-label="Cars by make" className="mt-12 border-b border-border pb-10">
          <Marquee
            items={makes.map((make) => (
              <Link
                key={make.slug}
                href={`/cars?make=${make.slug}`}
                className="group inline-flex items-start gap-1 px-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="outline-word-hover font-display text-5xl font-extrabold uppercase leading-none [--stroke:rgb(var(--muted-foreground)/0.55)] sm:text-7xl">
                  {make.name}
                </span>
                <sup className="mt-1 text-xs font-bold text-primary num">{make.n}</sup>
              </Link>
            ))}
          />
        </section>
      ) : null}

      {/* ------------------------------ Promise row ------------------------------ */}
      <section aria-label="Highlights" className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        <ul className="grid grid-cols-2 gap-6 lg:grid-cols-4">
          {perks.map((perk) => (
            <li key={perk.title} className="flex items-start gap-3">
              <span className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-primary/40 bg-primary/10 text-primary">
                <perk.icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-display text-base font-extrabold text-foreground">{perk.title}</h3>
                <p className="mt-0.5 text-sm text-muted-foreground">{perk.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* ------------------------------ Showroom ------------------------------ */}
      <section className="mx-auto max-w-7xl px-4 pt-24 sm:px-6 lg:px-8">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <Eyebrow>The showroom</Eyebrow>
              <h2 className="chrome-heading mt-4 font-display text-4xl font-extrabold tracking-tight text-foreground sm:text-6xl">{t(content, 'home_featured_title')}</h2>
              <p className="mt-3 text-muted-foreground">{t(content, 'home_featured_subtitle')}</p>
            </div>
            <Link href="/cars" className={buttonVariants({ variant: 'outline', size: 'lg' })}>
              See all {stockCount > 0 ? stockCount : ''} cars <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </Reveal>

        {lead ? (
          <Reveal className="mt-10" delay={80}>
            <div className="grid gap-4 lg:grid-cols-4 lg:grid-rows-2">
              <div className="lg:col-span-2 lg:row-span-2">
                <FeatureCar car={lead} />
              </div>
              {rest.map((car, i) => (
                <div key={car.id} className="min-w-0">
                  <CarCard car={car} priority={i < 2} />
                </div>
              ))}
            </div>
          </Reveal>
        ) : (
          <div className="mt-10 rounded-3xl border border-dashed border-border bg-muted/40 px-6 py-16 text-center">
            <p className="font-display text-2xl font-extrabold text-foreground">New stock is on its way</p>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">Tell us what you are looking for and we will find it.</p>
            <Link href="/contact" className={buttonVariants({ size: 'lg', className: 'mt-6' })}>
              Ask us
            </Link>
          </div>
        )}
      </section>

      {/* ------------------------------ Buy / Sell / Trade ------------------------------ */}
      <section aria-label="Buy, sell or trade" className="mx-auto max-w-7xl px-4 pt-24 sm:px-6 lg:px-8">
        <Reveal>
          <GaragePanels
            panels={[
              { word: 'Buy', text: t(content, 'home_door_buy_text'), href: '/cars', cta: 'Browse cars' },
              { word: 'Sell', text: t(content, 'home_door_sell_text'), href: '/sell?mode=sell', cta: 'Get a valuation' },
              { word: 'Trade', text: t(content, 'home_door_trade_text'), href: '/sell?mode=trade', cta: 'Part-exchange' },
            ]}
          />
        </Reveal>
      </section>

      {/* ------------------------------ Finance lane ------------------------------ */}
      <section className="mx-auto max-w-7xl px-4 pt-24 sm:px-6 lg:px-8">
        <Reveal>
          <FinanceLane
            title={t(content, 'home_finance_title')}
            text={t(content, 'home_finance_text')}
            partners={partners}
            steps={[
              { title: t(content, 'finance_step1_title'), text: t(content, 'finance_step1_text') },
              { title: t(content, 'finance_step2_title'), text: t(content, 'finance_step2_text') },
              { title: t(content, 'finance_step3_title'), text: t(content, 'finance_step3_text') },
            ]}
          >
            {estimator.enabled ? (
              <FinanceEstimator title="Estimate your payment" legal={t(content, 'finance_legal')} partners={partners} defaults={estimator} />
            ) : (
              <div className="space-y-4">
                <PartnerButtons partners={partners} tone="auto" />
                <p className="text-xs text-muted-foreground">{t(content, 'finance_legal')}</p>
              </div>
            )}
          </FinanceLane>
        </Reveal>
      </section>

      {/* ------------------------------ Review wall ------------------------------ */}
      <section className="mx-auto max-w-7xl px-4 pt-24 sm:px-6 lg:px-8">
        <Reveal>
          <ReviewWall title={t(content, 'reviews_title')} subtitle={t(content, 'reviews_subtitle')} summary={reviewSummary} reviews={reviews} />
        </Reveal>
      </section>

      {/* ------------------------------ Closing call ------------------------------ */}
      <section className="mx-auto max-w-7xl px-4 pt-24 sm:px-6 lg:px-8">
        <Reveal>
          <div className="carbon relative overflow-hidden rounded-[2rem] border border-white/10 px-6 py-14 text-hero-foreground shadow-lift sm:px-12 sm:py-20">
            <p aria-hidden="true" className="outline-word pointer-events-none absolute -bottom-6 right-0 select-none font-display text-[9rem] font-extrabold uppercase leading-none sm:text-[16rem]">
              Sell
            </p>
            <div aria-hidden="true" className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-primary/35 blur-3xl" />
            <div className="relative max-w-2xl">
              <Eyebrow>{siteName}</Eyebrow>
              <h2 className="chrome-text mt-5 font-display text-4xl font-extrabold leading-[1.05] sm:text-6xl">{t(content, 'home_cta_title')}</h2>
              <p className="mt-5 text-base text-white/75 sm:text-lg">{t(content, 'home_cta_text')}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/sell" className={buttonVariants({ size: 'lg', className: 'shadow-glow' })}>
                  Get a valuation
                </Link>
                {phone ? (
                  <a href={telLink(phone)} className={buttonVariants({ size: 'lg', variant: 'outline', className: 'border-white/30 bg-white/10 text-white hover:bg-white/20' })}>
                    <Phone className="h-4 w-4" aria-hidden="true" />
                    <span className="num">{formatPhoneUk(phone)}</span>
                  </a>
                ) : null}
                {whatsapp ? (
                  <a
                    href={whatsappLink(whatsapp, `Hi ${siteName}, I would like to ask about a car.`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={buttonVariants({ size: 'lg', variant: 'outline', className: 'border-white/30 bg-white/10 text-white hover:bg-white/20' })}
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" /> WhatsApp
                  </a>
                ) : null}
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
