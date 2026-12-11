'use client';

import { cn } from '@/lib/utils';
import { useFinance } from '@/components/providers/FinanceProvider';

/**
 * Cash | Monthly switch. It changes which price is shown big on every car card and page.
 * Hidden when finance is switched off site-wide.
 */
export function PriceModeToggle({ className, tone = 'auto' }: { className?: string; tone?: 'auto' | 'dark' }) {
  const { mode, setMode, settings } = useFinance();
  if (!settings.enabled) return null;

  const options = [
    { value: 'cash', label: 'Cash price' },
    { value: 'finance', label: 'Per month' },
  ] as const;

  return (
    <div
      role="radiogroup"
      aria-label="Show prices as"
      className={cn(
        'relative inline-grid grid-cols-2 rounded-full p-1 text-xs font-semibold',
        tone === 'dark' ? 'bg-white/10 ring-1 ring-white/15' : 'bg-muted ring-1 ring-border',
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'absolute inset-y-1 w-[calc(50%-4px)] rounded-full bg-primary shadow-glow transition-transform duration-300 ease-out',
          mode === 'finance' ? 'translate-x-[calc(100%+0px)]' : 'translate-x-0',
        )}
        style={{ left: 4 }}
      />
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={mode === option.value}
          onClick={() => setMode(option.value)}
          className={cn(
            'relative z-10 whitespace-nowrap rounded-full px-3.5 py-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
            mode === option.value
              ? 'text-primary-foreground'
              : tone === 'dark'
                ? 'text-white/75 hover:text-white'
                : 'text-muted-foreground hover:text-foreground',
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
