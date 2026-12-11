'use client';

import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, Send } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { normalizePhone } from '@/lib/format';
import { enquirySchema, type EnquiryValues } from '@/lib/validators/enquiry';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { useToast } from '@/components/ui/Toast';
import type { EnquirySource } from '@/types/database';

const COOLDOWN_MS = 30_000;
const MIN_FILL_MS = 2_500;
const STORAGE_KEY = 'fm_enquiry_at';

function readLastSubmit(): number {
  try {
    return Number(window.localStorage.getItem(STORAGE_KEY) ?? '0') || 0;
  } catch {
    return 0;
  }
}

function writeLastSubmit(): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, String(Date.now()));
  } catch {
    // Storage can be blocked (private mode). The cooldown is only a convenience.
  }
}

export interface EnquiryFormProps {
  source: EnquirySource;
  carId?: string;
  carTitle?: string;
  defaultMessage?: string;
  successTitle: string;
  successText: string;
  submitLabel?: string;
}

export function EnquiryForm({
  source,
  carId,
  carTitle = '',
  defaultMessage = '',
  successTitle,
  successText,
  submitLabel = 'Send enquiry',
}: EnquiryFormProps) {
  const { toast } = useToast();
  const [done, setDone] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const startedAt = useRef<number>(0);

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<EnquiryValues>({
    resolver: zodResolver(enquirySchema),
    defaultValues: { full_name: '', phone: '', email: '', message: defaultMessage, website: '' },
  });

  async function onSubmit(values: EnquiryValues) {
    setFormError(null);

    // Bots: the honeypot is filled or the form was sent unrealistically fast.
    if (values.website.length > 0 || Date.now() - startedAt.current < MIN_FILL_MS) {
      setDone(true);
      return;
    }

    const wait = COOLDOWN_MS - (Date.now() - readLastSubmit());
    if (wait > 0) {
      setFormError(`Please wait ${Math.ceil(wait / 1000)} seconds before sending another enquiry.`);
      return;
    }

    const supabase = createClient();
    // No .select(): visitors cannot read the table back.
    const { error } = await supabase.from('enquiries').insert({
      car_id: carId ?? null,
      car_title: carTitle,
      full_name: values.full_name,
      phone: normalizePhone(values.phone),
      email: values.email,
      message: values.message,
      source,
    });

    if (error) {
      setFormError('We could not send your enquiry. Please check your details, or call us instead.');
      toast({ title: 'Enquiry not sent', description: 'Please try again in a moment.', variant: 'error' });
      return;
    }

    writeLastSubmit();
    reset({ full_name: '', phone: '', email: '', message: defaultMessage, website: '' });
    setDone(true);
  }

  if (done) {
    return (
      <div className="flex flex-col items-center px-2 py-8 text-center" role="status">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-success/10 text-success">
          <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
        </div>
        <h3 className="font-display text-xl font-bold text-foreground">{successTitle}</h3>
        <p className="mt-2 max-w-sm text-sm text-muted-foreground">{successText}</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      {formError ? (
        <p role="alert" className="rounded-xl bg-danger/10 px-4 py-3 text-sm font-medium text-danger">
          {formError}
        </p>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Your name" htmlFor="enq-name" error={errors.full_name?.message} required>
          <Input id="enq-name" autoComplete="name" invalid={Boolean(errors.full_name)} {...register('full_name')} />
        </Field>
        <Field label="Phone" htmlFor="enq-phone" error={errors.phone?.message} required>
          <Input id="enq-phone" type="tel" autoComplete="tel" inputMode="tel" placeholder="07..." invalid={Boolean(errors.phone)} {...register('phone')} />
        </Field>
      </div>
      <Field label="Email (optional)" htmlFor="enq-email" error={errors.email?.message}>
        <Input id="enq-email" type="email" autoComplete="email" invalid={Boolean(errors.email)} {...register('email')} />
      </Field>
      <Field label="Message" htmlFor="enq-message" error={errors.message?.message}>
        <Textarea id="enq-message" rows={4} invalid={Boolean(errors.message)} {...register('message')} />
      </Field>

      {/* Honeypot: hidden from people, visible to bots. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Website
          <input type="text" tabIndex={-1} autoComplete="off" {...register('website')} />
        </label>
      </div>

      <Button type="submit" size="lg" loading={isSubmitting} className="w-full shadow-glow sm:w-auto">
        <Send className="h-4 w-4" aria-hidden="true" />
        {submitLabel}
      </Button>
    </form>
  );
}
