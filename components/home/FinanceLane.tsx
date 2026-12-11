import type { ReactNode } from 'react';
import type { FinancePartner } from '@/lib/finance-partners';

export interface LaneStep {
  title: string;
  text: string;
}

/** Finance as a lane: the three steps sit on a glowing track, with the partner names above and the estimator below. */
export function FinanceLane({
  title,
  text,
  steps,
  partners,
  children,
}: {
  title: string;
  text: string;
  steps: LaneStep[];
  partners: FinancePartner[];
  children: ReactNode;
}) {
  return (
    <div className="space-y-10">
      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
        <h2 className="chrome-heading font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-foreground sm:text-6xl">{title}</h2>
        <div>
          <p className="text-base text-muted-foreground sm:text-lg">{text}</p>
          {partners.length > 0 ? (
            <ul className="mt-4 flex flex-wrap gap-2" aria-label="Finance partners">
              {partners.map((p) => (
                <li key={p.id} className="rounded-full border border-border bg-card px-4 py-1.5 font-display text-base font-extrabold text-foreground shadow-soft">
                  {p.name}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>

      <ol className="relative grid gap-6 md:grid-cols-3 md:gap-8">
        <span aria-hidden="true" className="track-glow absolute left-[16%] right-[16%] top-7 hidden h-[3px] rounded-full md:block" />
        {steps.map((step, i) => (
          <li key={step.title} className="relative flex gap-4 md:flex-col md:items-center md:text-center">
            <span className="relative z-10 inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 border-primary bg-background font-display text-xl font-extrabold text-primary shadow-glow num">
              {i + 1}
            </span>
            <div>
              <h3 className="font-display text-lg font-extrabold text-foreground">{step.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground md:mx-auto md:max-w-[16rem]">{step.text}</p>
            </div>
          </li>
        ))}
      </ol>

      {children}
    </div>
  );
}
