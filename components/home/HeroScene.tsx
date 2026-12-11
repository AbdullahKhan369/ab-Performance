'use client';

import { useRef } from 'react';
import { Repeat2, Star, Wallet } from 'lucide-react';
import { CarMark } from '@/components/layout/Logo';
import { BRAND } from '@/lib/brand.config';

/**
 * The hero artwork: the logo emblem, large, over a blue glow, with a few floating chips.
 * The scene tilts gently toward the pointer.
 */
export function HeroScene(_props: { monthly?: number }) {
  const ref = useRef<HTMLDivElement>(null);

  function onMove(event: React.PointerEvent<HTMLDivElement>) {
    const el = ref.current;
    if (!el || event.pointerType === 'touch') return;
    const rect = el.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    el.style.setProperty('--rx', `${(-y * 6).toFixed(2)}deg`);
    el.style.setProperty('--ry', `${(x * 8).toFixed(2)}deg`);
  }
  function onLeave() {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
  }

  const chip =
    'absolute inline-flex items-center gap-2 rounded-2xl bg-white/10 px-3.5 py-2.5 text-xs font-bold text-white shadow-lift ring-1 ring-white/20 backdrop-blur-md sm:text-sm';

  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className="relative mx-auto aspect-[4/3] w-full max-w-[34rem] [perspective:1100px]"
    >
      <div
        className="absolute inset-0 transition-transform duration-300 ease-out [transform-style:preserve-3d]"
        style={{ transform: 'rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg))' }}
      >
        {/* glow on the road */}
        <div aria-hidden="true" className="absolute bottom-[12%] left-1/2 h-24 w-[88%] -translate-x-1/2 rounded-[50%] bg-primary/45 blur-3xl" />
        <div aria-hidden="true" className="absolute bottom-[14%] left-1/2 h-px w-[96%] -translate-x-1/2 bg-gradient-to-r from-transparent via-white/60 to-transparent" />
        <div aria-hidden="true" className="road-line absolute bottom-[8%] left-0 right-0 h-[3px] animate-road opacity-60 [mask-image:linear-gradient(to_right,transparent,#000_20%,#000_80%,transparent)]" />

        <div className="absolute inset-x-[0%] top-[14%] animate-drift">
          <CarMark className="h-auto w-full drop-shadow-[0_0_46px_rgba(40,110,255,0.45)]" />
        </div>

        <div className={`${chip} -left-1 top-[4%] animate-drift [animation-delay:-2s] sm:left-0`}>
          <Star className="h-4 w-4 fill-primary text-primary" aria-hidden="true" /> {BRAND.google.rating.toFixed(1)} on Google
        </div>
        <div className={`${chip} -right-1 top-[56%] animate-drift [animation-delay:-4s] sm:right-0`}>
          <Wallet className="h-4 w-4 text-primary" aria-hidden="true" /> Zuto and CarMoney finance
        </div>
        <div className={`${chip} bottom-[8%] left-[2%] animate-drift [animation-delay:-1s]`}>
          <Repeat2 className="h-4 w-4 text-primary" aria-hidden="true" /> Part-exchange welcome
        </div>
      </div>
    </div>
  );
}
