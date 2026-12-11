import Link from 'next/link';
import { BRAND } from '@/lib/brand.config';
import { SITE_NAME } from '@/lib/constants';
import { cn } from '@/lib/utils';

const heights = {
  sm: 'h-[22px]',
  md: 'h-[30px] sm:h-[36px]',
  lg: 'h-[44px] sm:h-[56px]',
} as const;

/** The AB Performance lettering with the tagline. The artwork is chrome and blue, made for dark backgrounds. */
export function Wordmark({ className }: { className?: string }) {
  return <img src={BRAND.logo.wordmark} alt={SITE_NAME} className={cn('w-auto select-none', className)} draggable={false} />;
}

/** The car-and-oval emblem on its own, used large in the hero. */
export function CarMark({ className }: { className?: string }) {
  return <img src={BRAND.logo.full} alt="" aria-hidden="true" className={cn('w-auto select-none', className)} draggable={false} />;
}

/** Full lockup: car, oval, wordmark and tagline. */
export function FullLogo({ className }: { className?: string }) {
  return <img src={BRAND.logo.full} alt={`${SITE_NAME}. ${BRAND.tagline}`} className={cn('w-auto select-none', className)} draggable={false} />;
}

export interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  /** false: show the square AB icon instead of the wordmark (for tight spaces). */
  showName?: boolean;
  name?: string;
  href?: string | null;
  /** Kept for compatibility. The artwork is always light, so on a light page it sits on a dark plate. */
  onDark?: boolean;
  className?: string;
}

export function Logo({ size = 'md', showName = true, name = SITE_NAME, href = '/', onDark = false, className }: LogoProps) {
  const content = showName ? (
    <span
      className={cn(
        'inline-flex items-center',
        // On the light theme the chrome letters need a dark plate behind them.
        !onDark && 'rounded-lg bg-hero px-2.5 py-1 dark:bg-transparent dark:px-0 dark:py-0',
      )}
    >
      <Wordmark className={heights[size]} />
    </span>
  ) : (
    <img src="/brand/ab-icon-192.png" alt="" width={36} height={36} className="h-9 w-9 rounded-xl" />
  );

  const classes = cn('inline-flex items-center', className);
  if (href === null) return <span className={classes}>{content}</span>;
  return (
    <Link
      href={href}
      className={cn(classes, 'rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background')}
      aria-label={name}
    >
      {content}
    </Link>
  );
}
