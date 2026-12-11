import { ExternalLink } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { FinancePartner } from '@/lib/finance-partners';

/** One button per finance partner. Opens the partner's own application in a new tab. */
export function PartnerButtons({
  partners,
  verb = 'Apply with',
  className,
  tone = 'dark',
}: {
  partners: FinancePartner[];
  verb?: string;
  className?: string;
  /** dark: for the always-dark panels. auto: follows the page theme. */
  tone?: 'dark' | 'auto';
}) {
  if (partners.length === 0) return null;
  return (
    <div className={cn('flex flex-col gap-2 sm:flex-row sm:flex-wrap', className)}>
      {partners.map((partner, i) => (
        <a
          key={partner.id}
          href={partner.url}
          target="_blank"
          rel="noopener noreferrer sponsored"
          className={cn(
            'inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:flex-none',
            i === 0
              ? 'bg-primary text-primary-foreground shadow-glow hover:bg-primary-hover'
              : tone === 'dark'
                ? 'border border-white/25 bg-white/10 text-white hover:bg-white/20'
                : 'border border-border bg-card text-foreground hover:bg-muted',
          )}
        >
          {verb} {partner.name}
          <ExternalLink className="h-4 w-4 opacity-80" aria-hidden="true" />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      ))}
    </div>
  );
}
