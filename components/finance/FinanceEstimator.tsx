'use client';

import { useId, useState } from 'react';
import { BRAND } from '@/lib/brand.config';
import { estimateFinance } from '@/lib/finance';
import { formatGBP, formatGBPPence } from '@/lib/money';
import { cn } from '@/lib/utils';
import { useAnimatedNumber } from '@/components/home/useAnimatedNumber';
import { PartnerButtons } from '@/components/finance/PartnerButtons';
import type { EstimatorSettings, FinancePartner } from '@/lib/finance-partners';

const MIN_PRICE = 3000;
const MAX_PRICE = 80000;
const PRICE_STEP = 500;
const DEFAULT_PRICE = 15000;

const pct = (value: number, min: number, max: number) => ((value - min) / (max - min)) * 100;

function Line({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={cn('flex items-baseline justify-between gap-4 border-b border-white/10 py-2.5 last:border-0', strong ? 'text-white' : 'text-white/75')}>
      <dt className="text-sm">{label}</dt>
      <dd className={cn('num font-display', strong ? 'text-lg font-extrabold' : 'text-base font-bold')}>{value}</dd>
    </div>
  );
}

/**
 * Illustrative payment estimator. With `fixedPrice` it is the compact version for one car;
 * without it, a price slider is shown (home and finance pages). It never claims to be an offer.
 */
export function FinanceEstimator({
  title,
  legal,
  partners,
  fixedPrice,
  defaults,
  applyLabel = 'Apply with',
  className,
}: {
  title: string;
  legal: string;
  partners: FinancePartner[];
  fixedPrice?: number;
  /** Starting values from Admin > Website Text. */
  defaults?: Pick<EstimatorSettings, 'apr' | 'depositPercent' | 'term'>;
  applyLabel?: string;
  className?: string;
}) {
  const id = useId();
  const compact = fixedPrice !== undefined;
  const [sliderPrice, setSliderPrice] = useState(DEFAULT_PRICE);
  const [deposit, setDeposit] = useState<number>(defaults?.depositPercent ?? BRAND.finance.defaultDepositPercent);
  const [term, setTerm] = useState<number>(defaults?.term ?? BRAND.finance.defaultTerm);
  const [apr, setApr] = useState<number>(defaults?.apr ?? BRAND.finance.estimatorApr);

  const price = compact ? fixedPrice : sliderPrice;
  const est = estimateFinance(price, deposit, term, apr);
  const monthly = useAnimatedNumber(est.monthly);
  const priceShown = useAnimatedNumber(est.price, 250);
  const { aprMin, aprMax, maxDepositPercent } = BRAND.finance;

  const label = 'text-sm font-semibold text-white/80';
  const output = 'num font-display text-lg font-extrabold';

  return (
    <section aria-labelledby={`${id}-title`} className={cn('relative overflow-hidden rounded-3xl bg-hero text-hero-foreground shadow-lift', className)}>
      <div aria-hidden="true" className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-primary/30 blur-3xl" />
      <div aria-hidden="true" className="absolute -bottom-32 -left-24 h-72 w-72 rounded-full bg-brand/60 blur-3xl" />

      <div className={cn('relative p-5', compact ? 'space-y-5' : 'grid gap-8 sm:p-8 lg:grid-cols-[1fr_1fr] lg:gap-12')}>
        <div className="space-y-6">
          <h2 id={`${id}-title`} className={cn('font-display font-extrabold', compact ? 'text-lg' : 'text-2xl sm:text-3xl')}>
            {title}
          </h2>

          {!compact ? (
            <div>
              <div className="flex items-baseline justify-between gap-3">
                <label htmlFor={`${id}-price`} className={label}>Car price</label>
                <output htmlFor={`${id}-price`} className={output}>{formatGBP(priceShown)}</output>
              </div>
              <input
                id={`${id}-price`}
                type="range"
                className="range mt-3"
                min={MIN_PRICE}
                max={MAX_PRICE}
                step={PRICE_STEP}
                value={sliderPrice}
                onChange={(e) => setSliderPrice(Number(e.target.value))}
                style={{ ['--pct' as string]: `${pct(sliderPrice, MIN_PRICE, MAX_PRICE)}%` }}
                aria-valuetext={formatGBP(sliderPrice)}
              />
            </div>
          ) : null}

          <div>
            <div className="flex items-baseline justify-between gap-3">
              <label htmlFor={`${id}-deposit`} className={label}>Deposit</label>
              <output htmlFor={`${id}-deposit`} className={output}>
                {deposit}% <span className="text-sm font-semibold text-white/60">({formatGBP(est.deposit)})</span>
              </output>
            </div>
            <input
              id={`${id}-deposit`}
              type="range"
              className="range mt-3"
              min={0}
              max={maxDepositPercent}
              step={5}
              value={deposit}
              onChange={(e) => setDeposit(Number(e.target.value))}
              style={{ ['--pct' as string]: `${pct(deposit, 0, maxDepositPercent)}%` }}
              aria-valuetext={`${deposit} percent`}
            />
          </div>

          <fieldset>
            <legend className={label}>Length of agreement</legend>
            <div className="mt-3 grid grid-cols-4 gap-2">
              {BRAND.finance.terms.map((months) => (
                <button
                  key={months}
                  type="button"
                  onClick={() => setTerm(months)}
                  aria-pressed={term === months}
                  className={cn(
                    'rounded-xl border px-2 py-2.5 text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white',
                    term === months ? 'border-primary bg-primary text-primary-foreground' : 'border-white/20 bg-white/5 text-white/85 hover:bg-white/10',
                  )}
                >
                  {months} <span className="text-xs font-semibold opacity-80">mo</span>
                </button>
              ))}
            </div>
          </fieldset>

          <div>
            <div className="flex items-baseline justify-between gap-3">
              <label htmlFor={`${id}-apr`} className={label}>Example APR</label>
              <output htmlFor={`${id}-apr`} className={output}>{apr.toFixed(1)}%</output>
            </div>
            <input
              id={`${id}-apr`}
              type="range"
              className="range mt-3"
              min={aprMin}
              max={aprMax}
              step={0.5}
              value={apr}
              onChange={(e) => setApr(Number(e.target.value))}
              style={{ ['--pct' as string]: `${pct(apr, aprMin, aprMax)}%` }}
              aria-valuetext={`${apr.toFixed(1)} percent APR`}
            />
            <p className="mt-2 text-xs text-white/55">Your own rate is set by the lender and may be higher or lower.</p>
          </div>
        </div>

        <div className="space-y-5">
          <div className="rounded-2xl bg-white/[0.07] p-5 ring-1 ring-white/10">
            <p className="text-sm text-white/70">Estimated payment</p>
            <p className="mt-1 num font-display text-5xl font-extrabold leading-none tracking-tight">
              {formatGBPPence(monthly)}
              <span className="ml-1.5 text-sm font-semibold text-white/60">a month</span>
            </p>
            <p className="mt-2 text-xs text-white/60">for {est.months} months, an illustration only</p>
            <dl className="mt-4">
              <Line label="Car price" value={formatGBP(est.price)} />
              <Line label={`Deposit (${est.depositPercent}%)`} value={formatGBP(est.deposit)} />
              <Line label="Amount borrowed" value={formatGBP(est.borrowed)} />
              <Line label="Total of monthly payments" value={formatGBP(Math.round(est.totalRepayable))} />
              <Line label="Interest in those payments" value={formatGBP(Math.round(est.totalInterest))} strong />
            </dl>
            <div className="sr-only" role="status" aria-live="polite">
              Estimated {formatGBPPence(est.monthly)} a month for {est.months} months.
            </div>
          </div>

          {partners.length > 0 ? (
            <div>
              <p className="mb-2 text-sm font-semibold text-white/80">Ready to apply? Check your real options.</p>
              <PartnerButtons partners={partners} verb={applyLabel} />
            </div>
          ) : null}
        </div>
      </div>

      {legal ? <p className="relative border-t border-white/10 px-5 py-4 text-xs leading-relaxed text-white/55 sm:px-8">{legal}</p> : null}
    </section>
  );
}
