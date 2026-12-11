import { BRAND } from '@/lib/brand.config';

/**
 * Payment estimate for the on-site finance tool.
 *
 * This is an illustration only. Real finance is arranged by the partners (Zuto, CarMoney) and the
 * rate, term and monthly payment come from the lender after the buyer applies. Standard
 * amortised loan formula: payment = P x r / (1 - (1 + r)^-n), with r the monthly rate.
 */
export interface FinanceEstimate {
  /** Cash price, whole pounds. */
  price: number;
  depositPercent: number;
  /** Whole pounds. */
  deposit: number;
  /** Amount borrowed, whole pounds. */
  borrowed: number;
  months: number;
  apr: number;
  /** Monthly payment in pence (integer). */
  monthlyPence: number;
  /** Monthly payment in pounds, two decimals. */
  monthly: number;
  /** Total of all monthly payments in pounds, without the deposit. */
  totalRepayable: number;
  /** Interest part of the repayments in pounds. */
  totalInterest: number;
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export function estimateFinance(
  priceGbp: number,
  depositPercent: number = BRAND.finance.defaultDepositPercent,
  months: number = BRAND.finance.defaultTerm,
  apr: number = BRAND.finance.estimatorApr,
): FinanceEstimate {
  const price = Math.max(0, Math.round(Number.isFinite(priceGbp) ? priceGbp : 0));
  const percent = clamp(Math.round(Number.isFinite(depositPercent) ? depositPercent : 0), 0, BRAND.finance.maxDepositPercent);
  const term = Math.max(1, Math.round(months));
  const rate = clamp(Number.isFinite(apr) ? apr : 0, BRAND.finance.aprMin, BRAND.finance.aprMax);

  const deposit = Math.round((price * percent) / 100);
  const borrowed = price - deposit;
  const r = rate / 100 / 12;
  const payment = borrowed === 0 ? 0 : r === 0 ? borrowed / term : (borrowed * r) / (1 - Math.pow(1 + r, -term));
  const monthlyPence = Math.round(payment * 100);
  const totalRepayable = (monthlyPence * term) / 100;

  return {
    price,
    depositPercent: percent,
    deposit,
    borrowed,
    months: term,
    apr: rate,
    monthlyPence,
    monthly: monthlyPence / 100,
    totalRepayable,
    totalInterest: Math.max(0, Math.round((totalRepayable - borrowed) * 100) / 100),
  };
}
