'use client';

import { useRef, type ReactNode } from 'react';
import { CarMark } from '@/components/layout/Logo';
import { CountUp } from '@/components/home/CountUp';

/**
 * The landing hero as a poster: a huge outlined word, the logo emblem on a glowing turntable
 * with a floor reflection, and the headline underneath. The emblem and the word move a little
 * against each other when the pointer moves, which gives the scene some depth.
 */
export function HeroStage({
  stock,
  rating,
  ratingNote,
  tagline,
  children,
}: {
  stock: number;
  rating: string;
  ratingNote: string;
  tagline: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);

  function onMove(event: React.PointerEvent<HTMLElement>) {
    const el = ref.current;
    if (!el || event.pointerType === 'touch') return;
    const rect = el.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    el.style.setProperty('--px', `${(x * 26).toFixed(1)}px`);
    el.style.setProperty('--py', `${(y * 14).toFixed(1)}px`);
  }
  function onLeave() {
    ref.current?.style.setProperty('--px', '0px');
    ref.current?.style.setProperty('--py', '0px');
  }

  return (
    <section
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className="relative -mt-16 overflow-hidden bg-hero pt-24 text-hero-foreground [--px:0px] [--py:0px]"
    >
      {/* light */}
      <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(48rem_30rem_at_50%_36%,rgba(30,107,255,0.38),transparent_64%),radial-gradient(40rem_22rem_at_50%_105%,rgba(120,150,210,0.18),transparent_62%)]" />
      <div aria-hidden="true" className="hero-grid absolute inset-0 opacity-70" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <span className="streak left-0 top-[26%]" />
        <span className="streak left-0 top-[58%] [animation-delay:-2.5s] [animation-duration:7.5s]" />
      </div>

      {/* the huge outlined word, moving against the car */}
      <p
        aria-hidden="true"
        className="outline-word pointer-events-none absolute inset-x-0 top-[9%] select-none whitespace-nowrap text-center font-display text-[21vw] font-extrabold uppercase leading-none will-change-transform"
        style={{ transform: 'translate3d(calc(var(--px) * -1.4), calc(var(--py) * -1), 0)' }}
      >
        Performance
      </p>

      {/* edge captions */}
      <p aria-hidden="true" className="absolute left-4 top-1/3 hidden text-[11px] font-bold uppercase tracking-[0.35em] text-white/40 [writing-mode:vertical-rl] lg:block xl:left-8">
        {tagline}
      </p>
      <p aria-hidden="true" className="absolute right-4 top-1/3 hidden rotate-180 text-[11px] font-bold uppercase tracking-[0.35em] text-white/40 [writing-mode:vertical-rl] lg:block xl:right-8">
        Finance · Part-exchange · Google 5.0
      </p>

      <div className="relative mx-auto max-w-7xl px-4 pb-28 sm:px-6 lg:px-8">
        {/* the car, with a pool of light on the floor */}
        <div className="relative mx-auto mt-6 w-[min(94vw,50rem)]">
          <div aria-hidden="true" className="absolute inset-x-[8%] -bottom-2 h-20 bg-[radial-gradient(closest-side,rgba(40,120,255,0.6),transparent)] blur-xl" />
          <div
            className="relative will-change-transform"
            style={{ transform: 'translate3d(var(--px), var(--py), 0)' }}
          >
            <CarMark className="relative z-10 h-auto w-full drop-shadow-[0_0_60px_rgba(40,110,255,0.5)]" />
          </div>
          <div aria-hidden="true" className="reflect pointer-events-none -mt-3 h-24 overflow-hidden sm:h-32">
            <CarMark className="h-auto w-full" />
          </div>
        </div>

        {/* headline block */}
        <div className="relative z-10 mx-auto -mt-8 max-w-3xl text-center sm:-mt-12">{children}</div>

        {/* readouts */}
        <dl className="relative z-10 mx-auto mt-12 grid max-w-3xl grid-cols-3 divide-x divide-white/10 border-t border-white/10 pt-6 text-center">
          <div className="px-2">
            <dt className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/50">In stock</dt>
            <dd className="mt-1 font-display text-3xl font-extrabold num sm:text-4xl">
              <CountUp value={stock} />
            </dd>
          </div>
          <div className="px-2">
            <dt className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/50">Google</dt>
            <dd className="mt-1 font-display text-3xl font-extrabold num sm:text-4xl">
              {rating}
              <span className="ml-1 text-base text-primary">★</span>
            </dd>
            {ratingNote ? <p className="sr-only">{ratingNote}</p> : null}
          </div>
          <div className="px-2">
            <dt className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/50">Finance</dt>
            <dd className="mt-1 font-display text-lg font-extrabold leading-tight sm:text-2xl">Zuto · CarMoney</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
