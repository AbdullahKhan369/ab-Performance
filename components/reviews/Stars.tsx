import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';

/** Five stars, filled up to the rating. Decorative: the rating is always written next to it. */
export function Stars({ rating, className }: { rating: number; className?: string }) {
  const filled = Math.round(Math.min(5, Math.max(0, rating)));
  return (
    <span className={cn('inline-flex items-center gap-0.5', className)} aria-hidden="true">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} className={cn('h-4 w-4', n <= filled ? 'fill-primary text-primary' : 'text-muted-foreground/40')} />
      ))}
    </span>
  );
}
