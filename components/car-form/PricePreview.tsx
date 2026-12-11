'use client';

import { formatGBP } from '@/lib/money';

interface FinancePreviewProps {
  /** price in whole pounds as typed */
  price: string;
  financeAvailable: boolean;
}

/** One line that tells staff what buyers will see for this car. */
export function FinancePreview({ price, financeAvailable }: FinancePreviewProps) {
  const pounds = Number(price);
  if (!price.trim() || !Number.isFinite(pounds) || pounds <= 0) {
    return <p className="text-xs text-muted-foreground">Enter the cash price in whole pounds.</p>;
  }
  if (!financeAvailable) {
    return <p className="text-xs text-muted-foreground">Buyers will only see {formatGBP(pounds)}. No finance buttons are shown on this car.</p>;
  }
  return (
    <p className="text-xs text-muted-foreground" aria-live="polite">
      Buyers will see {formatGBP(pounds)}, the Zuto and CarMoney buttons, and a payment estimate for this price.
    </p>
  );
}
