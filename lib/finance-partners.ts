import { BRAND } from '@/lib/brand.config';
import { t } from '@/lib/site-content';

export interface FinancePartner {
  id: string;
  name: string;
  url: string;
}

/** The partner links, taken from Admin > Website text when set, otherwise from the brand config. */
export function getFinancePartners(content: Record<string, string>): FinancePartner[] {
  return BRAND.financePartners
    .map((partner) => {
      const override = t(content, `finance_${partner.id}_url`).trim();
      return { id: partner.id, name: partner.name, url: override || partner.url };
    })
    .filter((partner) => /^https?:\/\//i.test(partner.url));
}

export interface EstimatorSettings {
  /** false hides the payment estimator everywhere (Admin > Website Text, Finance page). */
  enabled: boolean;
  apr: number;
  depositPercent: number;
  term: number;
}

function numberOr(value: string, fallback: number, min: number, max: number): number {
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? Math.min(max, Math.max(min, parsed)) : fallback;
}

/** The estimator's starting values, editable in Admin > Website Text. Bad values fall back to the brand defaults. */
export function getEstimatorSettings(content: Record<string, string>): EstimatorSettings {
  const { finance } = BRAND;
  const term = Math.round(numberOr(t(content, 'finance_estimator_term'), finance.defaultTerm, 1, 120));
  return {
    enabled: !/^(no|false|off|0)$/i.test(t(content, 'finance_estimator_show').trim()),
    apr: Math.round(numberOr(t(content, 'finance_estimator_apr'), finance.estimatorApr, finance.aprMin, finance.aprMax) * 10) / 10,
    depositPercent: Math.round(numberOr(t(content, 'finance_estimator_deposit'), finance.defaultDepositPercent, 0, finance.maxDepositPercent)),
    term: (finance.terms as readonly number[]).includes(term) ? term : finance.defaultTerm,
  };
}
