'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Heart, MessageCircle, Menu, Phone, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatPhoneUk, telLink, whatsappLink } from '@/lib/format';
import { Logo } from '@/components/layout/Logo';
import { useShortlist } from '@/components/providers/ShortlistProvider';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import { PriceModeToggle } from '@/components/cars/PriceModeToggle';
import { buttonVariants } from '@/components/ui/Button';

const NAV = [
  { href: '/', label: 'Home' },
  { href: '/cars', label: 'Cars' },
  { href: '/finance', label: 'Finance' },
  { href: '/sell', label: 'Sell / Trade' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
] as const;

export interface HeaderProps {
  siteName: string;
  phone: string;
  whatsapp: string;
  ctaLabel: string;
}

function isActive(pathname: string, href: string): boolean {
  return href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);
}

export function Header({ siteName, phone, whatsapp, ctaLabel }: HeaderProps) {
  const pathname = usePathname() ?? '/';
  const { ids, ready } = useShortlist();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  // On the home page the header floats transparent over the navy hero until you scroll.
  const overHero = pathname === '/' && !scrolled;

  useEffect(() => setMenuOpen(false), [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  return (
    <>
      <header
        className={cn(
          'sticky top-0 z-40 transition-[background-color,border-color,box-shadow] duration-300',
          overHero
            ? 'border-b border-transparent bg-transparent'
            : 'border-b border-border bg-background/85 shadow-soft backdrop-blur-xl',
        )}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">
          <Logo size="md" name={siteName} onDark={overHero} className="shrink-0" />

          <nav aria-label="Main navigation" className="ml-8 hidden items-center gap-1 lg:flex">
            {NAV.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'relative rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                    overHero ? 'text-white/80 hover:text-white' : 'text-muted-foreground hover:text-foreground',
                    active && (overHero ? 'text-white' : 'text-foreground'),
                  )}
                >
                  {item.label}
                  {active ? (
                    <span aria-hidden="true" className="absolute inset-x-3.5 -bottom-0.5 h-[3px] -skew-x-[18deg] rounded-full bg-primary" />
                  ) : null}
                </Link>
              );
            })}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <PriceModeToggle tone={overHero ? 'dark' : 'auto'} className="hidden xl:inline-grid" />
            {phone ? (
              <a
                href={telLink(phone)}
                className={cn(
                  'hidden items-center gap-2 rounded-lg px-3 py-2 text-sm font-bold transition-colors lg:inline-flex',
                  overHero ? 'text-white hover:bg-white/10' : 'text-foreground hover:bg-muted',
                )}
              >
                <Phone className="h-4 w-4 text-primary" aria-hidden="true" />
                <span className="num">{formatPhoneUk(phone)}</span>
              </a>
            ) : null}
            <Link
              href="/shortlist"
              aria-label={`Your shortlist${ready && ids.length > 0 ? `, ${ids.length} saved` : ''}`}
              className={cn(
                'relative inline-flex h-10 w-10 items-center justify-center rounded-xl border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                overHero ? 'border-white/20 bg-white/10 text-white hover:bg-white/20' : 'border-border bg-card text-foreground hover:bg-muted',
              )}
            >
              <Heart className="h-5 w-5" aria-hidden="true" />
              {ready && ids.length > 0 ? (
                <span className="absolute -right-1.5 -top-1.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[11px] font-bold text-primary-foreground num">
                  {ids.length}
                </span>
              ) : null}
            </Link>
            <ThemeToggle
              className={cn(
                overHero && 'border-white/20 bg-white/10 text-white hover:bg-white/20',
              )}
            />
            <Link href="/finance" className={buttonVariants({ size: 'md', className: 'hidden shadow-glow sm:inline-flex' })}>
              {ctaLabel}
            </Link>
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              aria-expanded={menuOpen}
              className={cn(
                'inline-flex h-10 w-10 items-center justify-center rounded-xl border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden',
                overHero ? 'border-white/20 bg-white/10 text-white hover:bg-white/20' : 'border-border bg-card text-foreground hover:bg-muted',
              )}
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {menuOpen && typeof document !== 'undefined'
        ? createPortal(
            <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
              <div aria-hidden="true" className="absolute inset-0 animate-fade-in bg-hero/80 backdrop-blur-md" onClick={() => setMenuOpen(false)} />
              <div className="absolute inset-y-0 right-0 flex w-[22rem] max-w-[92vw] animate-slide-in-right flex-col bg-hero text-hero-foreground shadow-lift">
                <div className="flex items-center justify-between p-5">
                  <Logo size="md" name={siteName} onDark />
                  <button
                    type="button"
                    onClick={() => setMenuOpen(false)}
                    aria-label="Close menu"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <X className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>

                <nav aria-label="Mobile navigation" className="flex-1 space-y-1 overflow-y-auto px-3 py-2">
                  {NAV.map((item) => {
                    const active = isActive(pathname, item.href);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        aria-current={active ? 'page' : undefined}
                        className={cn(
                          'flex items-center justify-between rounded-xl px-4 py-3.5 font-display text-xl font-bold transition-colors',
                          active ? 'bg-white/10 text-white' : 'text-white/70 hover:bg-white/5 hover:text-white',
                        )}
                      >
                        {item.label}
                        {active ? <span aria-hidden="true" className="h-2 w-6 -skew-x-[18deg] rounded-sm bg-primary" /> : null}
                      </Link>
                    );
                  })}
                </nav>

                <div className="space-y-3 border-t border-white/10 p-5">
                  <div className="flex items-center justify-between gap-3">
                    <PriceModeToggle tone="dark" />
                    <ThemeToggle className="border-white/20 bg-white/10 text-white hover:bg-white/20" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {phone ? (
                      <a href={telLink(phone)} className={buttonVariants({ size: 'lg', className: 'w-full' })}>
                        <Phone className="h-4 w-4" aria-hidden="true" /> Call
                      </a>
                    ) : null}
                    {whatsapp ? (
                      <a
                        href={whatsappLink(whatsapp, `Hi ${siteName}, I would like to ask about a car.`)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={buttonVariants({ size: 'lg', variant: 'outline', className: 'w-full border-white/20 bg-white/10 text-white hover:bg-white/20' })}
                      >
                        <MessageCircle className="h-4 w-4" aria-hidden="true" /> WhatsApp
                      </a>
                    ) : null}
                  </div>
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
