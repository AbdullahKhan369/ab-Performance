'use client';

import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** A card with a soft red glow that follows the pointer. */
export function SpotlightCard({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn('spotlight', className)}
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        event.currentTarget.style.setProperty('--mx', `${event.clientX - rect.left}px`);
        event.currentTarget.style.setProperty('--my', `${event.clientY - rect.top}px`);
      }}
    >
      {children}
    </div>
  );
}
