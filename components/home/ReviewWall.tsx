import { ExternalLink } from 'lucide-react';
import type { GoogleReview } from '@/types/database';
import type { ReviewSummary } from '@/lib/reviews';
import { buttonVariants } from '@/components/ui/Button';
import { Stars } from '@/components/reviews/Stars';
import { ReviewCard } from '@/components/reviews/ReviewsSection';

function Column({ reviews, direction }: { reviews: GoogleReview[]; direction: 'up' | 'down' }) {
  // The list is shown twice so the loop has no gap. The copy is hidden from screen readers.
  return (
    <div className={direction === 'up' ? 'vmarquee-up' : 'vmarquee-down'}>
      {[0, 1].map((copy) => (
        <ul key={copy} aria-hidden={copy === 1} className="space-y-4 pb-4">
          {reviews.map((review) => (
            <li key={`${copy}-${review.id}`}>
              <ReviewCard review={review} />
            </li>
          ))}
        </ul>
      ))}
    </div>
  );
}

/** A big rating on the left and the reviews drifting past on the right. Few reviews are shown still, in a plain list. */
export function ReviewWall({ title, subtitle, summary, reviews }: { title: string; subtitle: string; summary: ReviewSummary; reviews: GoogleReview[] }) {
  const moving = reviews.length >= 4;
  const colA = reviews.filter((_, i) => i % 2 === 0);
  const colB = reviews.filter((_, i) => i % 2 === 1);

  return (
    <section aria-labelledby="wall-heading" className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-center lg:gap-14">
      <div>
        <h2 id="wall-heading" className="text-xs font-bold uppercase tracking-[0.3em] text-primary">
          {title}
        </h2>
        <p className="chrome-heading mt-3 font-display text-[7.5rem] font-extrabold leading-[0.85] text-foreground num sm:text-[10rem]">
          {summary.rating.toFixed(1)}
        </p>
        <Stars rating={summary.rating} className="mt-3 [&_svg]:h-7 [&_svg]:w-7" />
        <p className="mt-4 text-lg font-semibold text-foreground">
          {summary.count ? `${summary.count} reviews on Google` : subtitle}
        </p>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">{summary.count ? subtitle : 'Real customers, in their own words.'}</p>
        <a href={summary.url} target="_blank" rel="noopener noreferrer" className={buttonVariants({ size: 'lg', className: 'mt-6 shadow-glow' })}>
          Read them on Google
          <ExternalLink className="ml-2 h-4 w-4" aria-hidden="true" />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      </div>

      {reviews.length === 0 ? null : moving ? (
        <div className="vmarquee relative h-[34rem] overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,black_12%,black_88%,transparent)] motion-reduce:overflow-y-auto">
          <div className="grid h-full gap-4 sm:grid-cols-2">
            <Column reviews={colA} direction="up" />
            <div className="hidden sm:block">
              <Column reviews={colB.length > 0 ? colB : colA} direction="down" />
            </div>
          </div>
        </div>
      ) : (
        <ul className="space-y-4">
          {reviews.map((review) => (
            <li key={review.id}>
              <ReviewCard review={review} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
