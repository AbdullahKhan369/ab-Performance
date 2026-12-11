'use client';

import { MessageCircle, Phone, Send, Share2, ShieldCheck } from 'lucide-react';
import { formatPhoneUk, telLink, whatsappLink } from '@/lib/format';
import { buttonVariants, Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';

export function ContactBox({
  title,
  phone,
  whatsapp,
  carTitle,
  pageUrl,
  included,
}: {
  title: string;
  phone: string;
  whatsapp: string;
  carTitle: string;
  pageUrl: string;
  included: string;
}) {
  const { toast } = useToast();
  const message = `Hello, I am interested in the ${carTitle}. ${pageUrl}`;

  async function share() {
    const url = typeof window !== 'undefined' ? window.location.href : pageUrl;
    try {
      if (navigator.share) {
        await navigator.share({ title: carTitle, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      toast({ title: 'Link copied', description: 'You can now paste it anywhere.', variant: 'success' });
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      toast({ title: 'Could not copy the link', description: url, variant: 'error' });
    }
  }

  return (
    <aside className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-soft">
      <h2 className="font-display text-lg font-bold text-foreground">{title}</h2>

      <div className="grid gap-2.5">
        {phone ? (
          <a href={telLink(phone)} className={buttonVariants({ size: 'lg', className: 'w-full shadow-glow' })}>
            <Phone className="h-4 w-4" aria-hidden="true" />
            <span>Call</span>
            <span className="num">{formatPhoneUk(phone)}</span>
          </a>
        ) : null}
        {whatsapp ? (
          <a
            href={whatsappLink(whatsapp, message)}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonVariants({ variant: 'outline', size: 'lg', className: 'w-full' })}
          >
            <MessageCircle className="h-4 w-4 text-[#25D366]" aria-hidden="true" /> WhatsApp about this car
          </a>
        ) : null}
        <a href="#enquire" className={buttonVariants({ variant: 'outline', size: 'lg', className: 'w-full' })}>
          <Send className="h-4 w-4" aria-hidden="true" /> Send an enquiry
        </a>
      </div>

      {included ? (
        <p className="flex items-start gap-2.5 rounded-xl bg-muted px-3.5 py-3 text-xs leading-relaxed text-muted-foreground">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          {included}
        </p>
      ) : null}

      <Button variant="ghost" size="sm" className="w-full" onClick={share}>
        <Share2 className="h-4 w-4" aria-hidden="true" /> Share or copy link
      </Button>
    </aside>
  );
}
