'use client';

import { Heart } from 'lucide-react';
import { cn } from '@/lib/utils';
import { SHORTLIST_MAX, useShortlist } from '@/components/providers/ShortlistProvider';
import { useToast } from '@/components/ui/Toast';

/** Heart button that saves a car to the visitor's shortlist. `icon` sits on a photo, `full` is a labelled button. */
export function ShortlistButton({ carId, title, variant = 'icon', className }: { carId: string; title: string; variant?: 'icon' | 'full'; className?: string }) {
  const { has, toggle, ready } = useShortlist();
  const { toast } = useToast();
  const saved = ready && has(carId);

  function onClick(event: React.MouseEvent) {
    // The card around the icon is a link. Do not open it.
    event.preventDefault();
    event.stopPropagation();
    const nowSaved = toggle(carId);
    if (!saved && !nowSaved) {
      toast({ title: 'Your shortlist is full', description: `You can save up to ${SHORTLIST_MAX} cars. Remove one first.`, variant: 'error' });
    }
  }

  if (variant === 'full') {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-pressed={saved}
        className={cn(
          'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
          saved ? 'border-primary bg-primary/10 text-primary' : 'border-border bg-card text-foreground hover:bg-muted',
          className,
        )}
      >
        <Heart className={cn('h-4 w-4', saved && 'fill-primary')} aria-hidden="true" />
        {saved ? 'Saved to shortlist' : 'Save to shortlist'}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${title} from your shortlist` : `Save ${title} to your shortlist`}
      className={cn(
        'inline-flex h-9 w-9 items-center justify-center rounded-full bg-hero/70 text-white backdrop-blur transition-colors hover:bg-hero focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white',
        className,
      )}
    >
      <Heart className={cn('h-4 w-4', saved && 'fill-primary text-primary')} aria-hidden="true" />
    </button>
  );
}
