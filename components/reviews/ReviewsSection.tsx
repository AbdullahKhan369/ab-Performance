import { ExternalLink } from 'lucide-react';
import type { GoogleReview } from '@/types/database';
import type { ReviewSummary } from '@/lib/reviews';
import { buttonVariants } from '@/components/ui/Button';
import { Stars } from '@/components/reviews/Stars';
import { GoogleBadge } from '@/components/reviews/GoogleBadge';

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? '') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase() || '?';
}

export function ReviewCard({ review }: { review: GoogleReview }) {
  return (
    <figure className="glow-card flex h-full flex-col rounded-3xl border border-border bg-card p-5 shadow-soft sm:p-6">
      <div className="flex items-center gap-3">
        <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand font-display text-sm font-extrabold text-brand-foreground">
          {initials(review.author_name)}
        </span>
        <figcaption className="min-w-0">
          <p className="truncate text-sm font-bold text-foreground">{review.author_name}</p>
          <p className="text-xs text-muted-foreground">{review.reviewed_on || 'Google review'}</p>
        </figcaption>
      </div>
      <p className="mt-4">
        <Stars rating={review.rating} />
        <span className="sr-only">{review.rating} out of 5 stars</span>
      </p>
      <blockquote className="mt-3 flex-1 whitespace-pre-line text-sm leading-relaxed text-foreground/90">{review.body}</blockquote>
    </figure>
  );
}

/** Home page reviews band: the Google rating, a few real reviews and a link to read the rest. */
export function ReviewsSection({
  title,
  subtitle,
  summary,
  reviews,
}: {
  title: string;
  subtitle: string;
  summary: ReviewSummary;
  reviews: GoogleReview[];
}) {
  return (
    <section aria-labelledby="reviews-heading" className="space-y-8">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 id="reviews-heading" className="chrome-heading font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            {title}
          </h2>
          <span aria-hidden="true" className="mt-4 block h-1.5 w-20 -skew-x-[18deg] bg-primary" />
          {subtitle ? <p className="mt-4 text-muted-foreground">{subtitle}</p> : null}
        </div>
        <GoogleBadge summary={summary} />
      </div>

      {reviews.length > 0 ? (
        <ul className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 scrollbar-none sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-3">
          {reviews.slice(0, 6).map((review) => (
            <li key={review.id} className="w-[85%] shrink-0 snap-start sm:w-auto">
              <ReviewCard review={review} />
            </li>
          ))}
        </ul>
      ) : null}

      <a href={summary.url} target="_blank" rel="noopener noreferrer" className={buttonVariants({ variant: 'outline', size: 'lg' })}>
        Read all our reviews on Google
        <ExternalLink className="ml-2 h-4 w-4" aria-hidden="true" />
        <span className="sr-only">(opens in a new tab)</span>
      </a>
    </section>
  );
}

/** Car page: up to three reviews in a compact list. Renders nothing when there are none. */
export function ReviewStrip({ title, summary, reviews }: { title: string; summary: ReviewSummary; reviews: GoogleReview[] }) {
  if (reviews.length === 0) return null;
  return (
    <section aria-labelledby="car-reviews-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="car-reviews-heading" className="font-display text-xl font-extrabold text-foreground">{title}</h2>
        <GoogleBadge summary={summary} />
      </div>
      <ul className="grid gap-4 md:grid-cols-3">
        {reviews.slice(0, 3).map((review) => (
          <li key={review.id}>
            <ReviewCard review={review} />
          </li>
        ))}
      </ul>
    </section>
  );
}
