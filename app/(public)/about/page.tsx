import type { Metadata } from 'next';
import Link from 'next/link';
import { BadgeCheck, CalendarClock, Percent, ShieldCheck } from 'lucide-react';
import { buttonVariants } from '@/components/ui/Button';
import { PageHero } from '@/components/layout/PageHero';
import { getSiteContent, t } from '@/lib/site-content';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const content = await getSiteContent();
  return { title: t(content, 'about_title') };
}

export default async function AboutPage() {
  const content = await getSiteContent();
  const paragraphs = t(content, 'about_body')
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  const points = [
    { icon: ShieldCheck, title: t(content, 'home_why1_title'), text: t(content, 'home_why1_text') },
    { icon: Percent, title: t(content, 'home_perk2_title'), text: t(content, 'home_perk2_text') },
    { icon: BadgeCheck, title: t(content, 'home_perk1_title'), text: t(content, 'home_perk1_text') },
    { icon: CalendarClock, title: t(content, 'home_perk3_title'), text: t(content, 'home_perk3_text') },
  ];

  return (
    <>
      <PageHero title={t(content, 'about_title')} subtitle={t(content, 'site_tagline')} />
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[1.2fr_0.8fr] lg:px-8">
        <div>
          <div className="space-y-5 text-lg leading-relaxed text-foreground/90">
            {paragraphs.map((p, i) => (
              <p key={i} className="whitespace-pre-line">
                {p}
              </p>
            ))}
          </div>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link href="/cars" className={buttonVariants({ size: 'lg', className: 'shadow-glow' })}>
              Browse cars
            </Link>
            <Link href="/contact" className={buttonVariants({ variant: 'outline', size: 'lg' })}>
              Contact us
            </Link>
          </div>
        </div>
        <ul className="space-y-4">
          {points.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex items-start gap-4 rounded-2xl border border-border bg-card p-5 shadow-soft">
              <span className="slant inline-flex h-11 w-12 shrink-0 items-center justify-center bg-primary text-primary-foreground">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-display text-base font-extrabold text-foreground">{title}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
