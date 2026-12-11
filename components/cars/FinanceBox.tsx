import { BadgeCheck } from 'lucide-react';
import type { EstimatorSettings, FinancePartner } from '@/lib/finance-partners';
import { FinanceEstimator } from '@/components/finance/FinanceEstimator';
import { PartnerButtons } from '@/components/finance/PartnerButtons';

type FinanceCar = { price_gbp: number; finance_available: boolean };

/** Car page finance panel: partner buttons first, then an estimate for this car's price. */
export function FinanceBox({
  car,
  title,
  disclaimer,
  partners,
  estimator,
}: {
  car: FinanceCar;
  title: string;
  disclaimer: string;
  partners: FinancePartner[];
  estimator: EstimatorSettings;
}) {
  if (!car.finance_available || partners.length === 0) return null;
  const names = partners.map((p) => p.name).join(' and ');

  return (
    <div className="space-y-3">
      <div className="rounded-2xl border border-border bg-card p-4 shadow-soft">
        <p className="flex items-center gap-2 font-display text-base font-extrabold text-foreground">
          <BadgeCheck className="h-5 w-5 text-primary" aria-hidden="true" />
          {title} available through {names}
        </p>
        <PartnerButtons partners={partners} tone="auto" className="mt-3" />
        {disclaimer ? <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{disclaimer}</p> : null}
      </div>
      {estimator.enabled ? <FinanceEstimator title="Estimate your payment" legal="" partners={[]} fixedPrice={car.price_gbp} defaults={estimator} /> : null}
    </div>
  );
}
