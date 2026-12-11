'use client';

import { formatGBP } from '@/lib/money';
import { cn } from '@/lib/utils';
import { useFinance } from '@/components/providers/FinanceProvider';

/** A plain pounds amount, for places that always show the cash price (admin tables, form previews). */
export function Money({ amount, className }: { amount: number; className?: string }) {
  return <span className={cn('num', className)}>{formatGBP(amount)}</span>;
}

type PriceCar = {
  price_gbp: number;
  finance_available: boolean;
  status?: string;
};

/** The price block of a car: the cash price, and a small "finance available" line when the car can be financed. */
export function CarPrice({ car, size = 'md', className }: { car: PriceCar; size?: 'md' | 'lg'; className?: string }) {
  const { isFinanceable } = useFinance();
  const sold = car.status === 'sold';
  const big = size === 'lg' ? 'text-4xl sm:text-5xl' : 'text-2xl';

  return (
    <div className={cn('min-w-0', className)}>
      <p
        className={cn(
          'font-display font-extrabold leading-none tracking-tight num',
          big,
          sold ? 'text-muted-foreground line-through decoration-2' : 'text-foreground',
        )}
      >
        {formatGBP(car.price_gbp)}
      </p>
      {isFinanceable(car) && !sold ? <p className="mt-1.5 text-xs font-semibold text-primary">Finance available</p> : null}
    </div>
  );
}
