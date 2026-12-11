'use client';

import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, MessageCircle, Send } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { normalizePhone } from '@/lib/format';
import { SELL_INTENTS, sellSchema, type SellValues } from '@/lib/validators/sell';
import { Button, buttonVariants } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { useToast } from '@/components/ui/Toast';

const COOLDOWN_MS = 30_000;
const MIN_FILL_MS = 2_500;
const STORAGE_KEY = 'abp_sell_at';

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
    // Storage can be blocked. The cooldown is only a convenience.
  }
}

/** The valuation request is saved as an enquiry with source "trade_in", so it shows up in Admin > Enquiries. */
export function SellForm({
  successTitle,
  successText,
  whatsappHref,
  defaultIntent = 'unsure',
}: {
  successTitle: string;
  successText: string;
  /** wa.me link, shown after sending so the buyer can send photos. Empty hides the button. */
  whatsappHref: string;
  defaultIntent?: SellValues['intent'];
}) {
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
  } = useForm<SellValues>({
    resolver: zodResolver(sellSchema),
    defaultValues: { full_name: '', phone: '', email: '', reg: '', vehicle: '', year: '', mileage: '', intent: defaultIntent, notes: '', website: '' },
  });

  async function onSubmit(values: SellValues) {
    setFormError(null);
    if (values.website.length > 0 || Date.now() - startedAt.current < MIN_FILL_MS) {
      setDone(true);
      return;
    }
    const wait = COOLDOWN_MS - (Date.now() - readLastSubmit());
    if (wait > 0) {
      setFormError(`Please wait ${Math.ceil(wait / 1000)} seconds before sending another request.`);
      return;
    }

    const reg = values.reg.replace(/\s+/g, '').toUpperCase();
    const intent = SELL_INTENTS.find((i) => i.value === values.intent)?.label ?? values.intent;
    const lines = [
      'VALUATION REQUEST',
      `Registration: ${reg}`,
      `Car: ${values.vehicle}${values.year ? ` (${values.year})` : ''}`,
      values.mileage ? `Mileage: ${Number(values.mileage).toLocaleString('en-GB')} miles` : '',
      `Wants to: ${intent}`,
      values.notes ? `Notes: ${values.notes}` : '',
    ].filter(Boolean);

    const supabase = createClient();
    const { error } = await supabase.from('enquiries').insert({
      car_id: null,
      car_title: `Valuation: ${reg} ${values.vehicle}`.slice(0, 200),
      full_name: values.full_name,
      phone: normalizePhone(values.phone),
      email: values.email,
      message: lines.join('\n'),
      source: 'trade_in',
    });
    if (error) {
      setFormError('We could not send your request. Please check your details, or call us instead.');
      toast({ title: 'Request not sent', description: 'Please try again in a moment.', variant: 'error' });
      return;
    }
    writeLastSubmit();
    reset();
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
        {whatsappHref ? (
          <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className={buttonVariants({ variant: 'outline', className: 'mt-5' })}>
            <MessageCircle className="h-4 w-4" aria-hidden="true" /> Send photos on WhatsApp
          </a>
        ) : null}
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
        <Field label="Registration" htmlFor="sell-reg" error={errors.reg?.message} required>
          <Input id="sell-reg" autoCapitalize="characters" placeholder="AB12 CDE" invalid={Boolean(errors.reg)} {...register('reg')} />
        </Field>
        <Field label="Make and model" htmlFor="sell-vehicle" error={errors.vehicle?.message} required>
          <Input id="sell-vehicle" placeholder="e.g. BMW M3" invalid={Boolean(errors.vehicle)} {...register('vehicle')} />
        </Field>
        <Field label="Year" htmlFor="sell-year" error={errors.year?.message}>
          <Input id="sell-year" inputMode="numeric" placeholder="e.g. 2019" invalid={Boolean(errors.year)} {...register('year')} />
        </Field>
        <Field label="Mileage" htmlFor="sell-mileage" error={errors.mileage?.message}>
          <Input id="sell-mileage" inputMode="numeric" placeholder="e.g. 42000" invalid={Boolean(errors.mileage)} {...register('mileage')} />
        </Field>
      </div>

      <Field label="What would you like to do?" htmlFor="sell-intent">
        <Select id="sell-intent" {...register('intent')}>
          {SELL_INTENTS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </Select>
      </Field>

      <Field label="Anything we should know?" htmlFor="sell-notes" error={errors.notes?.message} hint="Condition, modifications, service history, finance owed.">
        <Textarea id="sell-notes" rows={4} invalid={Boolean(errors.notes)} {...register('notes')} />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Your name" htmlFor="sell-name" error={errors.full_name?.message} required>
          <Input id="sell-name" autoComplete="name" invalid={Boolean(errors.full_name)} {...register('full_name')} />
        </Field>
        <Field label="Phone" htmlFor="sell-phone" error={errors.phone?.message} required>
          <Input id="sell-phone" type="tel" autoComplete="tel" inputMode="tel" placeholder="07..." invalid={Boolean(errors.phone)} {...register('phone')} />
        </Field>
      </div>
      <Field label="Email (optional)" htmlFor="sell-email" error={errors.email?.message}>
        <Input id="sell-email" type="email" autoComplete="email" invalid={Boolean(errors.email)} {...register('email')} />
      </Field>

      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Website
          <input type="text" tabIndex={-1} autoComplete="off" {...register('website')} />
        </label>
      </div>

      <Button type="submit" size="lg" loading={isSubmitting} className="w-full shadow-glow sm:w-auto">
        <Send className="h-4 w-4" aria-hidden="true" />
        Request my valuation
      </Button>
    </form>
  );
}
