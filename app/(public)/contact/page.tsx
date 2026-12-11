import type { Metadata } from 'next';
import Link from 'next/link';
import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { formatPhoneUk, telLink, whatsappLink } from '@/lib/format';
import { getSiteContent, t } from '@/lib/site-content';
import { buttonVariants } from '@/components/ui/Button';
import { PageHero } from '@/components/layout/PageHero';
import { EnquiryForm } from '@/components/enquiry/EnquiryForm';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const content = await getSiteContent();
  return { title: t(content, 'contact_title'), description: t(content, 'contact_text') };
}

export default async function ContactPage() {
  const content = await getSiteContent();
  const email = t(content, 'contact_email').trim();
  const phone = t(content, 'contact_phone').trim();
  const whatsapp = t(content, 'contact_whatsapp').trim();
  const address = t(content, 'contact_address').trim();
  const hours = t(content, 'contact_hours').trim();
  const mapUrl = t(content, 'contact_map_url').trim();

  const items = [
    phone && { icon: Phone, label: 'Sales', value: formatPhoneUk(phone), href: telLink(phone), external: false },
    whatsapp && { icon: MessageCircle, label: 'WhatsApp', value: formatPhoneUk(whatsapp), href: whatsappLink(whatsapp), external: true },
    email && { icon: Mail, label: 'Email', value: email, href: `mailto:${email}`, external: false },
    address && { icon: MapPin, label: 'Address', value: address, href: mapUrl, external: true },
    hours && { icon: Clock, label: 'Opening hours', value: hours, href: '', external: false },
  ].filter(Boolean) as { icon: typeof Mail; label: string; value: string; href: string; external: boolean }[];

  return (
    <>
      <PageHero title={t(content, 'contact_title')} subtitle={t(content, 'contact_text')} />
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[0.9fr_1.1fr] lg:px-8">
        <div className="space-y-4">
          {items.map(({ icon: Icon, label, value, href, external }) => {
            const body = (
              <>
                <span className="slant inline-flex h-12 w-14 shrink-0 items-center justify-center bg-primary text-primary-foreground">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm text-muted-foreground">{label}</span>
                  <span className="block whitespace-pre-line break-words font-display text-lg font-extrabold text-foreground num">{value}</span>
                </span>
              </>
            );
            const cls = 'flex items-center gap-4 rounded-2xl border border-border bg-card p-5 shadow-soft';
            return href ? (
              <a
                key={label}
                href={href}
                {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                className={`${cls} transition-all hover:-translate-y-0.5 hover:border-primary hover:shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring`}
              >
                {body}
              </a>
            ) : (
              <div key={label} className={cls}>
                {body}
              </div>
            );
          })}
          <div className="pt-2">
            <Link href="/cars" className={buttonVariants({ variant: 'outline', size: 'lg' })}>
              Browse cars
            </Link>
          </div>
        </div>

        <section aria-labelledby="contact-form-heading" className="rounded-3xl border border-border bg-card p-5 shadow-soft sm:p-8">
          <h2 id="contact-form-heading" className="font-display text-2xl font-extrabold text-foreground">
            {t(content, 'enquiry_title')}
          </h2>
          <p className="mb-6 mt-1.5 text-sm text-muted-foreground">{t(content, 'enquiry_text')}</p>
          <EnquiryForm source="contact" successTitle={t(content, 'enquiry_success_title')} successText={t(content, 'enquiry_success_text')} />
        </section>
      </div>
    </>
  );
}
