import { ExternalLink } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { ReviewSummary } from '@/lib/reviews';
import { Stars } from '@/components/reviews/Stars';

/** "5.0 stars on Google" pill that links to the dealer's Google reviews. */
export function GoogleBadge({ summary, className, tone = 'auto' }: { summary: ReviewSummary; className?: string; tone?: 'auto' | 'dark' }) {
  const text = summary.count ? `${summary.rating.toFixed(1)} from ${summary.count} Google reviews` : `${summary.rating.toFixed(1)} on Google`;
  return (
    <a
      href={summary.url}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        'inline-flex items-center gap-2.5 rounded-full border px-3.5 py-2 text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        tone === 'dark' ? 'border-white/20 bg-white/10 text-white hover:bg-white/20' : 'border-border bg-card text-foreground hover:bg-muted',
        className,
      )}
    >
      <Stars rating={summary.rating} />
      <span className="num">{text}</span>
      <ExternalLink className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
      <span className="sr-only">(opens Google in a new tab)</span>
    </a>
  );
}
