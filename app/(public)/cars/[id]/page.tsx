import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Calendar, ChevronRight, Cog, Fuel, Gauge, Images, Settings2, Car as CarIcon } from 'lucide-react';
import { FUEL_TYPES, TRANSMISSIONS, BODY_TYPES } from '@/lib/constants';
import { createClient } from '@/lib/supabase/server';
import { getCar } from '@/lib/car-detail';
import { getSiteContent, t } from '@/lib/site-content';
import { getEstimatorSettings, getFinancePartners } from '@/lib/finance-partners';
import { getReviewSummary, getReviews } from '@/lib/reviews';
import { formatGBP } from '@/lib/money';
import { coverImage, formatCc, formatMiles, optionLabel, sortedImages } from '@/lib/format';
import { LIST_SELECT, type CarCardData } from '@/lib/cars-query';
import { CarCard } from '@/components/cars/CarCard';
import { ContactBox } from '@/components/cars/ContactBox';
import { FinanceBox } from '@/components/cars/FinanceBox';
import { Gallery } from '@/components/cars/Gallery';
import { MobileContactBar } from '@/components/cars/MobileContactBar';
import { CarPrice } from '@/components/cars/PriceTag';
import { RegPlate } from '@/components/cars/RegPlate';
import { SpecsTable } from '@/components/cars/SpecsTable';
import { ShortlistButton } from '@/components/cars/ShortlistButton';
import { PerformanceCard } from '@/components/cars/PerformanceCard';
import { EnquiryForm } from '@/components/enquiry/EnquiryForm';
import { ReviewStrip } from '@/components/reviews/ReviewsSection';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const car = await getCar(params.id);
  if (!car) return { title: 'Car not found' };
  const cover = coverImage(car.images);
  const description = `${car.title}: ${formatMiles(car.mileage_miles)}, ${optionLabel(FUEL_TYPES, car.fuel_type)}, ${optionLabel(
    TRANSMISSIONS,
    car.transmission,
  )}. ${formatGBP(car.price_gbp)}${car.finance_available ? '. Finance available.' : '.'}`;
  return {
    title: car.title,
    description,
    alternates: { canonical: `/cars/${car.id}` },
    openGraph: {
      type: 'website',
      title: car.title,
      description,
      url: `/cars/${car.id}`,
      images: cover ? [{ url: cover.url, alt: car.title }] : undefined,
    },
    twitter: { card: cover ? 'summary_large_image' : 'summary', title: car.title, description },
  };
}

export default async function CarDetailPage({ params }: { params: { id: string } }) {
  const car = await getCar(params.id);
  if (!car) notFound();

  const supabase = createClient();
  const [content, reviews, similarResult] = await Promise.all([
    getSiteContent(),
    getReviews(),
    supabase
      .from('cars')
      .select(LIST_SELECT)
      .eq('status', 'published')
      .eq('make_id', car.make_id)
      .neq('id', car.id)
      .order('published_at', { ascending: false, nullsFirst: false })
      .limit(4),
  ]);

  const similar = (similarResult.data ?? []) as unknown as CarCardData[];
  const images = sortedImages(car.images);
  const cover = coverImage(car.images);
  const ordered = cover ? [cover, ...images.filter((i) => i.id !== cover.id)] : images;
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');
  const pageUrl = `${siteUrl}/cars/${car.id}`;
  const sold = car.status === 'sold';
  const phone = t(content, 'contact_phone').trim();
  const whatsapp = t(content, 'contact_whatsapp').trim();
  const partners = getFinancePartners(content);
  const estimator = getEstimatorSettings(content);
  const reviewSummary = getReviewSummary(content);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': ['Product', 'Car'],
    name: car.title,
    description: car.description || car.title,
    image: ordered.map((i) => i.url),
    url: pageUrl,
    brand: { '@type': 'Brand', name: car.make?.name },
    model: car.model?.name,
    vehicleModelDate: String(car.year),
    mileageFromOdometer: car.mileage_miles === null ? undefined : { '@type': 'QuantitativeValue', value: car.mileage_miles, unitCode: 'SMI' },
    fuelType: optionLabel(FUEL_TYPES, car.fuel_type),
    vehicleTransmission: optionLabel(TRANSMISSIONS, car.transmission),
    bodyType: optionLabel(BODY_TYPES, car.body_type),
    color: car.color || undefined,
    vehicleEngine: car.engine_cc ? { '@type': 'EngineSpecification', engineDisplacement: { '@type': 'QuantitativeValue', value: car.engine_cc, unitCode: 'CMQ' } } : undefined,
    offers: {
      '@type': 'Offer',
      price: car.price_gbp,
      priceCurrency: 'GBP',
      availability: sold ? 'https://schema.org/SoldOut' : 'https://schema.org/InStock',
      url: pageUrl,
      seller: { '@type': 'AutoDealer', name: t(content, 'site_name') },
    },
  };

  const facts = [
    { icon: Calendar, label: 'Year', value: String(car.year) },
    { icon: Gauge, label: 'Mileage', value: formatMiles(car.mileage_miles) },
    { icon: Fuel, label: 'Fuel', value: optionLabel(FUEL_TYPES, car.fuel_type) },
    { icon: Cog, label: 'Transmission', value: optionLabel(TRANSMISSIONS, car.transmission) },
    { icon: Settings2, label: 'Engine', value: formatCc(car.engine_cc) },
    { icon: CarIcon, label: 'Body', value: optionLabel(BODY_TYPES, car.body_type) },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 pb-32 pt-6 sm:px-6 lg:px-8 lg:pb-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />

      <nav aria-label="Breadcrumb" className="mb-4">
        <ol className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
          <li>
            <Link href="/" className="hover:text-primary">Home</Link>
          </li>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          <li>
            <Link href="/cars" className="hover:text-primary">Cars</Link>
          </li>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          <li>
            <Link href={`/cars?make=${car.make?.slug}`} className="hover:text-primary">{car.make?.name}</Link>
          </li>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          <li aria-current="page" className="max-w-[14rem] truncate font-medium text-foreground sm:max-w-[22rem]">{car.title}</li>
        </ol>
      </nav>

      <div className="grid gap-x-8 gap-y-8 lg:grid-cols-[minmax(0,1fr)_400px]">
        <div className="min-w-0 lg:col-start-1 lg:row-start-1">
          <Gallery
            images={ordered.map((i) => ({ id: i.id, url: i.url, thumb_url: i.thumb_url }))}
            title={car.title}
            badge={
              sold || car.is_featured ? (
                <span
                  className={`slant-r absolute left-0 top-4 py-1.5 pl-4 pr-7 text-xs font-bold shadow ${
                    sold ? 'bg-foreground text-background' : 'bg-brand text-brand-foreground'
                  }`}
                >
                  {sold ? 'Sold' : 'Featured'}
                </span>
              ) : null
            }
          />
          {ordered.length > 1 ? (
            <Link
              href={`/cars/${car.id}/photos`}
              className="mt-3 inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-bold text-foreground shadow-soft transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Images className="h-4 w-4 text-primary" aria-hidden="true" />
              View all {ordered.length} photos
            </Link>
          ) : null}
        </div>

        <aside className="min-w-0 space-y-5 lg:sticky lg:top-20 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start">
          <div className="space-y-4">
            <h1 className="font-display text-2xl font-extrabold leading-tight tracking-tight text-foreground sm:text-3xl">{car.title}</h1>
            <RegPlate reg={car.reg_number} />
            <CarPrice car={car} size="lg" />
            <ShortlistButton carId={car.id} title={car.title} variant="full" />
          </div>
          {!sold ? (
            <FinanceBox
              car={car}
              title={t(content, 'detail_finance_title')}
              disclaimer={t(content, 'detail_disclaimer')}
              partners={partners}
              estimator={estimator}
            />
          ) : null}
          <ContactBox
            title={t(content, 'detail_contact_title')}
            phone={phone}
            whatsapp={whatsapp}
            carTitle={car.title}
            pageUrl={pageUrl}
            included={t(content, 'detail_included_text')}
          />
        </aside>

        <div className="min-w-0 space-y-10 lg:col-start-1 lg:row-start-2">
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3" aria-label="Key facts">
            {facts.map(({ icon: Icon, label, value }) => (
              <li key={label} className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3.5 shadow-soft">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">{label}</p>
                  <p className="truncate text-sm font-bold text-foreground">{value}</p>
                </div>
              </li>
            ))}
          </ul>

          <PerformanceCard car={car} />

          <section aria-labelledby="specs-heading" className="space-y-3">
            <h2 id="specs-heading" className="font-display text-xl font-extrabold text-foreground">Specifications</h2>
            <SpecsTable car={car} />
          </section>

          {car.features && car.features.length > 0 ? (
            <section aria-labelledby="features-heading" className="space-y-3">
              <h2 id="features-heading" className="font-display text-xl font-extrabold text-foreground">Features</h2>
              <ul className="flex flex-wrap gap-2">
                {car.features.map((feature) => (
                  <li key={feature} className="rounded-full border border-border bg-card px-3.5 py-1.5 text-sm font-medium text-foreground">
                    {feature}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {car.description ? (
            <section aria-labelledby="desc-heading" className="space-y-3">
              <h2 id="desc-heading" className="font-display text-xl font-extrabold text-foreground">Description</h2>
              <p className="whitespace-pre-line leading-relaxed text-foreground/90">{car.description}</p>
            </section>
          ) : null}

          <section id="enquire" aria-labelledby="enquire-heading" className="scroll-mt-24 rounded-3xl border border-border bg-card p-5 shadow-soft sm:p-8">
            <h2 id="enquire-heading" className="font-display text-xl font-extrabold text-foreground">{t(content, 'enquiry_title')}</h2>
            <p className="mb-6 mt-1.5 text-sm text-muted-foreground">{t(content, 'enquiry_text')}</p>
            <EnquiryForm
              source="car"
              carId={car.id}
              carTitle={car.title}
              defaultMessage={`I am interested in the ${car.title}.`}
              successTitle={t(content, 'enquiry_success_title')}
              successText={t(content, 'enquiry_success_text')}
            />
          </section>
        </div>
      </div>

      <div className="mt-14">
        <ReviewStrip title={t(content, 'reviews_title')} summary={reviewSummary} reviews={reviews} />
      </div>

      {similar.length > 0 ? (
        <section aria-labelledby="similar-heading" className="mt-16 space-y-6">
          <h2 id="similar-heading" className="font-display text-2xl font-extrabold tracking-tight text-foreground">
            More {car.make?.name} cars
          </h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {similar.map((s) => (
              <CarCard key={s.id} car={s} />
            ))}
          </div>
        </section>
      ) : null}

      <MobileContactBar car={car} carTitle={car.title} phone={phone} whatsapp={whatsapp} pageUrl={pageUrl} />
    </div>
  );
}
