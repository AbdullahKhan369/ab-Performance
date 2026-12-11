/** Pounds only. Whole pounds for prices, pence only for monthly payments. */
const whole = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', maximumFractionDigits: 0, minimumFractionDigits: 0 });
const pence = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', maximumFractionDigits: 2, minimumFractionDigits: 2 });

export function formatGBP(amount: number): string {
  return whole.format(Number.isFinite(amount) ? amount : 0);
}

/** £378.83 style, used for monthly payments. */
export function formatGBPPence(amount: number): string {
  return pence.format(Number.isFinite(amount) ? amount : 0);
}

/** £379 style, used on small cards where pence are noise. */
export function formatMonthlyShort(amount: number): string {
  return whole.format(Math.round(Number.isFinite(amount) ? amount : 0));
}
