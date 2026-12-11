import Link from 'next/link';
import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { formatPhoneUk, telLink, whatsappLink } from '@/lib/format';
import { t } from '@/lib/site-content';
import { FullLogo } from '@/components/layout/Logo';

const QUICK_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/cars', label: 'Cars for sale' },
  { href: '/finance', label: 'Finance' },
  { href: '/sell', label: 'Sell / Trade' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
] as const;

export function Footer({ content }: { content: Record<string, string> }) {
  const email = t(content, 'contact_email').trim();
  const phone = t(content, 'contact_phone').trim();
  const whatsapp = t(content, 'contact_whatsapp').trim();
  const address = t(content, 'contact_address').trim();
  const hours = t(content, 'contact_hours').trim();
  const mapUrl = t(content, 'contact_map_url').trim();
  const copyright = t(content, 'footer_copyright').replace('{year}', String(new Date().getFullYear()));
  const siteName = t(content, 'site_name');

  return (
    <footer className="carbon relative mt-20 overflow-hidden text-hero-foreground">
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-primary via-primary to-transparent" />
      <div aria-hidden="true" className="road-line absolute inset-x-0 top-6 h-[3px] animate-road opacity-20" />
      <div className="mx-auto max-w-7xl px-4 pb-8 pt-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-[1.3fr_0.8fr_1.2fr]">
          <div className="space-y-6">
            <FullLogo className="h-auto w-64 max-w-full sm:w-80" />
            <p className="max-w-sm text-sm leading-relaxed text-white/70">{t(content, 'footer_about')}</p>
            <div className="flex flex-wrap gap-3">
              {phone ? (
                <a href={telLink(phone)} className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground shadow-glow transition-colors hover:bg-primary-hover">
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  <span className="num">{formatPhoneUk(phone)}</span>
                </a>
              ) : null}
              {whatsapp ? (
                <a
                  href={whatsappLink(whatsapp, `Hi ${siteName}, I would like to ask about a car.`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 text-sm font-bold ring-1 ring-white/15 transition-colors hover:bg-white/20"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span className="num">{formatPhoneUk(whatsapp)}</span>
                </a>
              ) : null}
            </div>
          </div>

          <div>
            <h2 className="font-display text-sm font-bold text-white">Explore</h2>
            <ul className="mt-5 space-y-3">
              {QUICK_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-white/70 transition-colors hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="font-display text-sm font-bold text-white">Visit and contact</h2>
            <ul className="mt-5 space-y-3.5 text-sm text-white/70">
              {address ? (
                <li className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  <span className="whitespace-pre-line">
                    {address}
                    {mapUrl ? (
                      <>
                        {' '}
                        <a href={mapUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-white underline-offset-4 hover:underline">
                          Open map
                        </a>
                      </>
                    ) : null}
                  </span>
                </li>
              ) : null}
              {hours ? (
                <li className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  <span className="whitespace-pre-line">{hours}</span>
                </li>
              ) : null}
              {email ? (
                <li className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  <a href={`mailto:${email}`} className="break-all transition-colors hover:text-white">
                    {email}
                  </a>
                </li>
              ) : null}
              {!address && !hours && !email ? (
                <li className="text-white/60">Call or WhatsApp our sales team, or send an enquiry from the contact page.</li>
              ) : null}
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-white/50 sm:flex-row sm:items-center sm:justify-between">
          <p>{copyright}</p>
          <Link href="/lister" className="transition-colors hover:text-white">
            Staff login
          </Link>
        </div>
      </div>
    </footer>
  );
}
