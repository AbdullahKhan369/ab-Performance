'use client';

import { usePathname } from 'next/navigation';
import { MessageCircle } from 'lucide-react';
import { whatsappLink } from '@/lib/format';

/** Floating WhatsApp button on public pages. Car pages have their own sticky contact bar instead. */
export function WhatsAppFab({ whatsapp, siteName }: { whatsapp: string; siteName: string }) {
  const pathname = usePathname() ?? '/';
  if (!whatsapp || /^\/cars\/[^/]+/.test(pathname)) return null;
  return (
    <a
      href={whatsappLink(whatsapp, `Hi ${siteName}, I would like to ask about a car.`)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-5 right-4 z-30 inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lift transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:bottom-6 sm:right-6"
    >
      <MessageCircle className="h-7 w-7" aria-hidden="true" />
    </a>
  );
}
