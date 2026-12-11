'use client';

import { MessageCircle, Phone, Send } from 'lucide-react';
import { telLink, whatsappLink } from '@/lib/format';
import { CarPrice } from '@/components/cars/PriceTag';

type BarCar = { price_gbp: number; finance_available: boolean; deposit_percent: number; status: string };

/** Sticky bottom bar on car pages for phones: price plus one-tap call, WhatsApp and enquiry. */
export function MobileContactBar({
  car,
  carTitle,
  phone,
  whatsapp,
  pageUrl,
}: {
  car: BarCar;
  carTitle: string;
  phone: string;
  whatsapp: string;
  pageUrl: string;
}) {
  const btn =
    'inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl transition-transform active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';
  return (
    <div className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 px-4 pt-3 shadow-lift backdrop-blur-xl lg:hidden">
      <div className="mx-auto flex max-w-xl items-center gap-3">
        <CarPrice car={car} className="flex-1 [&_p:first-child]:text-xl" />
        <a href="#enquire" aria-label="Send an enquiry" className={`${btn} bg-muted text-foreground`}>
          <Send className="h-5 w-5" aria-hidden="true" />
        </a>
        {whatsapp ? (
          <a
            href={whatsappLink(whatsapp, `Hello, I am interested in the ${carTitle}. ${pageUrl}`)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="WhatsApp about this car"
            className={`${btn} bg-[#25D366] text-white`}
          >
            <MessageCircle className="h-5 w-5" aria-hidden="true" />
          </a>
        ) : null}
        {phone ? (
          <a href={telLink(phone)} aria-label="Call sales" className={`${btn} bg-primary text-primary-foreground shadow-glow`}>
            <Phone className="h-5 w-5" aria-hidden="true" />
          </a>
        ) : null}
      </div>
    </div>
  );
}
