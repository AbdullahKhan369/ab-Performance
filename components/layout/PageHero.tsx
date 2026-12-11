import type { ReactNode } from 'react';

/** Navy title band used at the top of inner pages. */
export function PageHero({ title, subtitle, children }: { title: string; subtitle?: string; children?: ReactNode }) {
  return (
    <header className="relative overflow-hidden bg-hero text-hero-foreground">
      <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(40rem_20rem_at_85%_0%,rgba(70,70,255,0.35),transparent_60%)]" />
      <div aria-hidden="true" className="absolute -right-16 top-0 h-full w-1/3 -skew-x-[18deg] bg-gradient-to-l from-primary/60 to-transparent" />
      <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <h1 className="max-w-3xl font-display text-3xl font-extrabold tracking-tight sm:text-5xl">{title}</h1>
        {subtitle ? <p className="mt-3 max-w-2xl text-base text-white/70 sm:text-lg">{subtitle}</p> : null}
        {children}
      </div>
    </header>
  );
}
