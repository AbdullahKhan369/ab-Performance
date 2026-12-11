'use client';

import Link from 'next/link';
import { Calendar, Camera, Car as CarIcon, Cog, Fuel, Gauge } from 'lucide-react';
import { FUEL_TYPES, TRANSMISSIONS } from '@/lib/constants';
import { formatMiles, optionLabel, timeAgo } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { CarCardData } from '@/lib/cars-query';
import { CarPrice } from '@/components/cars/PriceTag';
import { ShortlistButton } from '@/components/cars/ShortlistButton';
import { useFinance } from '@/components/providers/FinanceProvider';

function cardImages(images: CarCardData['images']): string[] {
  if (!images || images.length === 0) return [];
  const sorted = [...images].sort((a, b) => a.position - b.position);
  const cover = images.find((i) => i.is_cover) ?? sorted[0];
  return [cover, ...sorted.filter((i) => i.id !== cover.id)].map((i) => i.thumb_url);
}

function SpecItem({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <li className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
      <span aria-hidden="true" className="text-brand-ink/70">
        {icon}
      </span>
      {children}
    </li>
  );
}

export function CarCard({ car, view = 'grid', priority = false }: { car: CarCardData; view?: 'grid' | 'list'; priority?: boolean }) {
  const { isFinanceable } = useFinance();
  const [first, second] = cardImages(car.images);
  const imageCount = car.images?.length ?? 0;
  const isList = view === 'list';
  const when = car.published_at ?? car.created_at;
  const onFinance = isFinanceable(car) && car.status !== 'sold';

  return (
    <Link
      href={`/cars/${car.id}`}
      className={cn(
        'group relative block overflow-hidden rounded-2xl border border-border bg-card shadow-soft glow-card hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        isList && 'flex flex-col sm:flex-row',
      )}
    >
      <div
        className={cn(
          'relative shrink-0 overflow-hidden bg-muted',
          isList ? 'aspect-[4/3] w-full sm:aspect-auto sm:w-72 md:w-80' : 'aspect-[4/3] w-full',
        )}
      >
        {first ? (
          <>
            <img
              src={first}
              alt={car.title}
              loading={priority ? 'eager' : 'lazy'}
              width={480}
              height={360}
              className={cn(
                'absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105',
                second && 'lg:group-hover:opacity-0',
              )}
            />
            {second ? (
              <img
                src={second}
                alt=""
                loading="lazy"
                width={480}
                height={360}
                className="absolute inset-0 hidden h-full w-full scale-105 object-cover opacity-0 transition duration-500 lg:block lg:group-hover:scale-100 lg:group-hover:opacity-100"
              />
            ) : null}
          </>
        ) : (
          <div className="flex h-full min-h-[10rem] w-full items-center justify-center text-muted-foreground">
            <CarIcon className="h-12 w-12 opacity-40" aria-hidden="true" />
            <span className="sr-only">No photo available</span>
          </div>
        )}
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-hero/60 to-transparent" />

        <div className="absolute left-0 top-3 flex flex-col items-start gap-1.5">
          {car.status === 'sold' ? (
            <span className="slant-r bg-foreground py-1 pl-3 pr-5 text-xs font-bold text-background">Sold</span>
          ) : null}
          {car.is_featured && car.status !== 'sold' ? (
            <span className="slant-r bg-brand py-1 pl-3 pr-5 text-xs font-bold text-brand-foreground">Featured</span>
          ) : null}
        </div>
        {onFinance ? (
          <span className="slant absolute right-0 top-3 bg-primary py-1 pl-5 pr-3 text-xs font-bold text-primary-foreground shadow-glow">
            Finance available
          </span>
        ) : null}
        <ShortlistButton carId={car.id} title={car.title} className="absolute bottom-3 right-3" />
        {imageCount > 0 ? (
          <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-hero/75 px-2 py-1 text-[11px] font-semibold text-hero-foreground backdrop-blur">
            <Camera className="h-3 w-3" aria-hidden="true" />
            {imageCount}
          </span>
        ) : null}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-3 p-4">
        <div className="space-y-1">
          <p className="truncate text-xs font-semibold text-brand-ink/70">
            {car.make?.name} {car.model?.name}
          </p>
          <h3 className="line-clamp-2 text-base font-semibold leading-snug text-foreground transition-colors group-hover:text-primary">
            {car.title}
          </h3>
        </div>

        <CarPrice car={car} />

        <ul className="flex flex-wrap gap-x-4 gap-y-1.5 border-t border-border pt-3" aria-label="Key details">
          <SpecItem icon={<Calendar className="h-3.5 w-3.5" />}>{car.year}</SpecItem>
          <SpecItem icon={<Gauge className="h-3.5 w-3.5" />}>{formatMiles(car.mileage_miles)}</SpecItem>
          <SpecItem icon={<Fuel className="h-3.5 w-3.5" />}>{optionLabel(FUEL_TYPES, car.fuel_type)}</SpecItem>
          <SpecItem icon={<Cog className="h-3.5 w-3.5" />}>{optionLabel(TRANSMISSIONS, car.transmission)}</SpecItem>
        </ul>

        <p className="mt-auto text-[11px] text-muted-foreground" suppressHydrationWarning>
          Added {timeAgo(when)}
        </p>
      </div>
    </Link>
  );
}
