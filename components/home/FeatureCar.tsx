import Link from 'next/link';
import { ArrowUpRight, Car as CarIcon } from 'lucide-react';
import { FUEL_TYPES, TRANSMISSIONS } from '@/lib/constants';
import { formatMiles, optionLabel } from '@/lib/format';
import { formatGBP } from '@/lib/money';
import type { CarCardData } from '@/lib/cars-query';
import { ShortlistButton } from '@/components/cars/ShortlistButton';

/** The lead car of the showroom: a big photo, the name in chrome, the price and a few headline figures. */
export function FeatureCar({ car }: { car: CarCardData }) {
  const sorted = [...(car.images ?? [])].sort((a, b) => a.position - b.position);
  const cover = car.images?.find((i) => i.is_cover) ?? sorted[0];
  const src = cover?.url || cover?.thumb_url;
  const stats = [
    car.power_bhp ? { label: 'Power', value: `${car.power_bhp}`, unit: 'bhp' } : null,
    car.zero_to_sixty ? { label: '0 to 60', value: car.zero_to_sixty.toFixed(1), unit: 'sec' } : null,
    car.top_speed_mph ? { label: 'Top speed', value: `${car.top_speed_mph}`, unit: 'mph' } : null,
  ].filter((s): s is { label: string; value: string; unit: string } => s !== null);

  return (
    <article className="glow-card group relative flex min-h-[26rem] overflow-hidden rounded-3xl border border-white/10 bg-hero text-hero-foreground lg:h-full">
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" loading="eager" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center text-white/20">
          <CarIcon className="h-24 w-24" aria-hidden="true" />
        </div>
      )}
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black via-black/55 to-black/5" />
      <div aria-hidden="true" className="absolute -left-10 bottom-0 h-1/2 w-2/3 -skew-x-[18deg] bg-gradient-to-r from-primary/35 to-transparent" />

      <div className="absolute right-4 top-4 z-10">
        <ShortlistButton carId={car.id} title={car.title} />
      </div>
      <span className="slant-r absolute left-0 top-5 bg-primary py-1.5 pl-4 pr-7 text-xs font-bold text-primary-foreground shadow-glow">Featured</span>

      <div className="relative mt-auto w-full p-6 sm:p-8">
        {car.make ? <p className="text-xs font-bold uppercase tracking-[0.25em] text-white/60">{car.make.name}</p> : null}
        <h3 className="chrome-text mt-1 font-display text-3xl font-extrabold leading-tight sm:text-5xl">
          <Link href={`/cars/${car.id}`} className="after:absolute after:inset-0 focus-visible:outline-none">
            {car.model?.name ?? car.title}
          </Link>
        </h3>
        <p className="mt-2 text-sm text-white/70">
          {car.year} · {formatMiles(car.mileage_miles)} · {optionLabel(FUEL_TYPES, car.fuel_type)} · {optionLabel(TRANSMISSIONS, car.transmission)}
        </p>

        <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
          <p className="font-display text-4xl font-extrabold num sm:text-5xl">{formatGBP(car.price_gbp)}</p>
          <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-hero transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
            View the car <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>

        {stats.length > 0 ? (
          <dl className="mt-6 grid grid-cols-3 gap-3 border-t border-white/15 pt-4">
            {stats.map((s) => (
              <div key={s.label}>
                <dt className="text-[11px] font-bold uppercase tracking-wider text-white/50">{s.label}</dt>
                <dd className="font-display text-xl font-extrabold num sm:text-2xl">
                  {s.value} <span className="text-xs font-semibold text-white/55">{s.unit}</span>
                </dd>
              </div>
            ))}
          </dl>
        ) : null}
      </div>
    </article>
  );
}
