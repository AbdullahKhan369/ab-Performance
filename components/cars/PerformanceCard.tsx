import { Gauge, Timer, Zap } from 'lucide-react';
import type { Car } from '@/types/database';

type PerfCar = Pick<Car, 'power_bhp' | 'zero_to_sixty' | 'top_speed_mph'>;

const clamp = (n: number) => Math.max(4, Math.min(100, n));

function Stat({
  icon: Icon,
  label,
  value,
  unit,
  fill,
}: {
  icon: typeof Gauge;
  label: string;
  value: string;
  unit: string;
  fill: number;
}) {
  return (
    <div className="rounded-2xl bg-white/[0.06] p-4 ring-1 ring-white/10">
      <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-white/60">
        <Icon className="h-4 w-4 text-primary" aria-hidden="true" /> {label}
      </p>
      <p className="mt-2 font-display text-3xl font-extrabold leading-none num">
        {value}
        <span className="ml-1 text-sm font-semibold text-white/60">{unit}</span>
      </p>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10" aria-hidden="true">
        <div className="stat-bar h-full rounded-full bg-gradient-to-r from-primary to-white/90 shadow-glow" style={{ width: `${clamp(fill)}%` }} />
      </div>
    </div>
  );
}

/**
 * The performance figures as three tiles with bars. Bars compare against a fast road car:
 * 700 bhp, 200 mph, and a 0 to 60 time between 2.5 and 10 seconds (quicker fills more).
 * Renders nothing when staff entered none of the figures.
 */
export function PerformanceCard({ car }: { car: PerfCar }) {
  const { power_bhp: bhp, zero_to_sixty: sprint, top_speed_mph: top } = car;
  if (!bhp && !sprint && !top) return null;

  return (
    <section aria-labelledby="perf-heading" className="carbon relative overflow-hidden rounded-3xl p-5 text-hero-foreground shadow-lift sm:p-6">
      <div aria-hidden="true" className="absolute -right-16 -top-16 h-52 w-52 rounded-full bg-primary/30 blur-3xl" />
      <h2 id="perf-heading" className="chrome-text relative font-display text-xl font-extrabold">
        Performance
      </h2>
      <div className="relative mt-4 grid gap-3 sm:grid-cols-3">
        {bhp ? <Stat icon={Zap} label="Power" value={String(bhp)} unit="bhp" fill={(bhp / 700) * 100} /> : null}
        {sprint ? <Stat icon={Timer} label="0 to 60 mph" value={sprint.toFixed(1)} unit="sec" fill={((10 - sprint) / 7.5) * 100} /> : null}
        {top ? <Stat icon={Gauge} label="Top speed" value={String(top)} unit="mph" fill={(top / 200) * 100} /> : null}
      </div>
    </section>
  );
}
