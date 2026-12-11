'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Heart, MessageCircle, Trash2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { BODY_TYPES, CAR_SELECT, FUEL_TYPES, SERVICE_HISTORY_OPTIONS, TRANSMISSIONS } from '@/lib/constants';
import { formatCc, formatDate, formatMiles, optionLabel } from '@/lib/format';
import { formatGBP } from '@/lib/money';
import { cn } from '@/lib/utils';
import type { CarWithRelations } from '@/types/database';
import type { CarCardData } from '@/lib/cars-query';
import { CarCard } from '@/components/cars/CarCard';
import { Button, buttonVariants } from '@/components/ui/Button';
import { useShortlist } from '@/components/providers/ShortlistProvider';

const MAX_COMPARE = 3;
const dash = '–';

type Row = {
  label: string;
  /** What the cell shows. */
  show: (car: CarWithRelations) => string;
  /** A number to compare. The best one is highlighted. Omit for rows that are only information. */
  score?: (car: CarWithRelations) => number | null;
  better?: 'low' | 'high';
};

const ROWS: Row[] = [
  { label: 'Price', show: (c) => formatGBP(c.price_gbp), score: (c) => c.price_gbp, better: 'low' },
  { label: 'Year', show: (c) => String(c.year), score: (c) => c.year, better: 'high' },
  { label: 'Mileage', show: (c) => formatMiles(c.mileage_miles), score: (c) => c.mileage_miles, better: 'low' },
  { label: 'Power', show: (c) => (c.power_bhp ? `${c.power_bhp} bhp` : dash), score: (c) => c.power_bhp, better: 'high' },
  { label: '0 to 60 mph', show: (c) => (c.zero_to_sixty ? `${c.zero_to_sixty.toFixed(1)} sec` : dash), score: (c) => c.zero_to_sixty, better: 'low' },
  { label: 'Top speed', show: (c) => (c.top_speed_mph ? `${c.top_speed_mph} mph` : dash), score: (c) => c.top_speed_mph, better: 'high' },
  { label: 'Engine', show: (c) => formatCc(c.engine_cc) },
  { label: 'Fuel', show: (c) => optionLabel(FUEL_TYPES, c.fuel_type) },
  { label: 'Gearbox', show: (c) => optionLabel(TRANSMISSIONS, c.transmission) },
  { label: 'Body', show: (c) => optionLabel(BODY_TYPES, c.body_type) },
  { label: 'Previous owners', show: (c) => (c.previous_owners === null || c.previous_owners === undefined ? dash : String(c.previous_owners)), score: (c) => c.previous_owners ?? null, better: 'low' },
  { label: 'Service history', show: (c) => (c.service_history ? optionLabel(SERVICE_HISTORY_OPTIONS, c.service_history) : dash) },
  { label: 'MOT expires', show: (c) => (c.mot_expiry ? formatDate(c.mot_expiry) : dash) },
  { label: 'Finance', show: (c) => (c.finance_available ? 'Available' : dash) },
];

function bestIds(row: Row, cars: CarWithRelations[]): Set<string> {
  if (!row.score || !row.better || cars.length < 2) return new Set();
  const scored = cars.map((c) => ({ id: c.id, n: row.score!(c) })).filter((x): x is { id: string; n: number } => x.n !== null && x.n !== undefined);
  if (scored.length < 2) return new Set();
  const target = row.better === 'low' ? Math.min(...scored.map((x) => x.n)) : Math.max(...scored.map((x) => x.n));
  const winners = scored.filter((x) => x.n === target);
  // If every car ties there is nothing to highlight.
  return winners.length === scored.length ? new Set() : new Set(winners.map((x) => x.id));
}

export function ShortlistView({ whatsapp }: { whatsapp: string }) {
  const { ids, ready, remove, clear } = useShortlist();
  const [cars, setCars] = useState<CarWithRelations[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);

  useEffect(() => {
    if (!ready) return;
    if (ids.length === 0) {
      setCars([]);
      return;
    }
    let cancelled = false;
    createClient()
      .from('cars')
      .select(CAR_SELECT)
      .in('id', ids)
      .neq('status', 'draft')
      .then(({ data, error }) => {
        if (cancelled) return;
        if (error) {
          setFailed(true);
          return;
        }
        const list = (data ?? []) as unknown as CarWithRelations[];
        // Keep the order the visitor saved them in.
        setCars(ids.map((id) => list.find((c) => c.id === id)).filter((c): c is CarWithRelations => Boolean(c)));
      });
    return () => {
      cancelled = true;
    };
  }, [ids, ready]);

  const compared = useMemo(() => {
    if (!cars) return [];
    const chosen = picked.map((id) => cars.find((c) => c.id === id)).filter((c): c is CarWithRelations => Boolean(c));
    return chosen.length >= 2 ? chosen : cars.slice(0, MAX_COMPARE);
  }, [cars, picked]);

  function togglePick(id: string) {
    setPicked((current) => {
      const base = current.length > 0 ? current : compared.map((c) => c.id);
      if (base.includes(id)) return base.filter((x) => x !== id);
      return base.length >= MAX_COMPARE ? [...base.slice(1), id] : [...base, id];
    });
  }

  if (failed) {
    return <p className="rounded-2xl border border-border bg-card p-8 text-center text-muted-foreground">We could not load your shortlist. Please refresh the page.</p>;
  }
  if (!ready || cars === null) {
    return <p className="py-16 text-center text-muted-foreground">Loading your shortlist…</p>;
  }
  if (cars.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-border bg-muted/40 px-6 py-16 text-center">
        <Heart className="mx-auto h-10 w-10 text-primary" aria-hidden="true" />
        <h2 className="mt-4 font-display text-2xl font-extrabold text-foreground">No saved cars yet</h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">Tap the heart on any car to save it here. Your list stays in this browser.</p>
        <Link href="/cars" className={buttonVariants({ size: 'lg', className: 'mt-6' })}>
          Browse cars
        </Link>
      </div>
    );
  }

  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const shareText = `Cars I like at AB Performance:\n${cars.map((c) => `${c.title} ${formatGBP(c.price_gbp)}\n${origin}/cars/${c.id}`).join('\n')}`;
  const shareHref = `https://wa.me/${whatsapp ? whatsapp.replace(/\D/g, '') : ''}?text=${encodeURIComponent(shareText)}`;

  return (
    <div className="space-y-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {cars.length} {cars.length === 1 ? 'car' : 'cars'} saved
        </p>
        <div className="flex flex-wrap gap-2">
          <a href={shareHref} target="_blank" rel="noopener noreferrer" className={buttonVariants({ variant: 'outline' })}>
            <MessageCircle className="h-4 w-4" aria-hidden="true" /> {whatsapp ? 'Send this list to us on WhatsApp' : 'Share on WhatsApp'}
          </a>
          <Button type="button" variant="ghost" onClick={clear}>
            <Trash2 className="h-4 w-4" aria-hidden="true" /> Clear all
          </Button>
        </div>
      </div>

      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {cars.map((car) => {
          const isCompared = compared.some((c) => c.id === car.id);
          return (
            <li key={car.id} className="space-y-2">
              <CarCard car={car as unknown as CarCardData} />
              <div className="flex items-center justify-between gap-2">
                <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-foreground">
                  <input
                    type="checkbox"
                    checked={isCompared}
                    onChange={() => togglePick(car.id)}
                    disabled={cars.length < 2}
                    className="h-4 w-4 rounded border-border accent-[rgb(var(--primary))]"
                  />
                  Compare
                </label>
                <Button type="button" variant="ghost" size="sm" onClick={() => remove(car.id)} aria-label={`Remove ${car.title} from your shortlist`}>
                  <Trash2 className="h-4 w-4" aria-hidden="true" /> Remove
                </Button>
              </div>
            </li>
          );
        })}
      </ul>

      {compared.length >= 2 ? (
        <section aria-labelledby="compare-heading" className="space-y-4">
          <h2 id="compare-heading" className="chrome-heading font-display text-3xl font-extrabold text-foreground">
            Compare
          </h2>
          <p className="text-sm text-muted-foreground">The best figure in each row is marked in blue.</p>
          <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-soft">
            <table className="w-full min-w-[34rem] border-collapse text-sm">
              <caption className="sr-only">Comparison of the selected cars</caption>
              <thead>
                <tr className="border-b border-border">
                  <th scope="col" className="w-36 p-4 text-left font-semibold text-muted-foreground">
                    <span className="sr-only">Feature</span>
                  </th>
                  {compared.map((car) => (
                    <th key={car.id} scope="col" className="p-4 text-left align-bottom">
                      <Link href={`/cars/${car.id}`} className="font-display text-base font-extrabold text-foreground hover:text-primary">
                        {car.title}
                      </Link>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ROWS.map((row) => {
                  const best = bestIds(row, compared);
                  return (
                    <tr key={row.label} className="border-b border-border last:border-0 even:bg-muted/40">
                      <th scope="row" className="p-4 text-left font-semibold text-muted-foreground">
                        {row.label}
                      </th>
                      {compared.map((car) => (
                        <td key={car.id} className={cn('p-4 font-semibold text-foreground num', best.has(car.id) && 'text-primary')}>
                          {row.show(car)}
                          {best.has(car.id) ? <span className="sr-only"> (best in this row)</span> : null}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}
    </div>
  );
}
