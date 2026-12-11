import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export interface Panel {
  word: string;
  text: string;
  href: string;
  cta: string;
}

/** Buy, Sell, Trade as three tall panels. On a wide screen the one you point at opens up. */
export function GaragePanels({ panels }: { panels: Panel[] }) {
  return (
    <ul className="flex flex-col gap-3 lg:h-[27rem] lg:flex-row">
      {panels.map((panel, i) => (
        <li key={panel.word} className="min-h-[13rem] flex-1 transition-[flex-grow] duration-500 ease-out lg:min-h-0 lg:hover:flex-[2.3] lg:focus-within:flex-[2.3]">
          <Link
            href={panel.href}
            className="carbon group relative flex h-full flex-col justify-between overflow-hidden rounded-3xl border border-white/10 p-6 text-hero-foreground transition-colors hover:border-primary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:p-8"
          >
            <span aria-hidden="true" className={`absolute -right-16 top-0 h-full w-2/3 -skew-x-[18deg] bg-gradient-to-l ${i === 1 ? 'from-white/20' : 'from-primary/50'} to-transparent opacity-60 transition-opacity duration-500 group-hover:opacity-100`} />
            <span className="relative text-xs font-bold uppercase tracking-[0.3em] text-white/50 num">0{i + 1}</span>
            <span className="outline-word-hover relative block font-display text-6xl font-extrabold uppercase leading-none sm:text-7xl lg:text-8xl">{panel.word}</span>
            <span className="relative">
              <span className="block max-w-xs text-sm text-white/75">{panel.text}</span>
              <span className="mt-4 inline-flex items-center gap-2 text-sm font-bold">
                {panel.cta}
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1.5" aria-hidden="true" />
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
