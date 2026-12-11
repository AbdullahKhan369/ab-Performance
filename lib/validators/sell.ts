import { z } from 'zod';
import { normalizePhone } from '@/lib/format';

const PHONE_PATTERN = /^\+[1-9]\d{6,14}$/;
const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export const SELL_INTENTS = [
  { value: 'sell', label: 'Sell my car to you' },
  { value: 'part_exchange', label: 'Part-exchange against a car in stock' },
  { value: 'unsure', label: 'Not sure yet, I would like a valuation' },
] as const;

export const sellSchema = z.object({
  full_name: z.string().trim().min(2, 'Please enter your name.').max(120, 'Name is too long.'),
  phone: z
    .string()
    .trim()
    .min(1, 'Phone number is required.')
    .refine((v) => PHONE_PATTERN.test(normalizePhone(v)), { message: 'Enter a valid phone number, for example 07900 019960.' }),
  email: z
    .string()
    .trim()
    .max(200, 'Email is too long.')
    .refine((v) => v === '' || EMAIL_PATTERN.test(v), { message: 'Enter a valid email address.' }),
  reg: z
    .string()
    .trim()
    .min(2, 'Enter the registration number.')
    .max(10, 'Registration is too long.')
    .refine((v) => /^[A-Za-z0-9 ]+$/.test(v), { message: 'Use letters and numbers only.' }),
  vehicle: z.string().trim().min(2, 'Tell us the make and model.').max(80, 'That is too long.'),
  year: z
    .string()
    .trim()
    .refine((v) => v === '' || (/^\d{4}$/.test(v) && Number(v) >= 1980 && Number(v) <= new Date().getFullYear() + 1), { message: 'Enter a 4 digit year.' }),
  mileage: z
    .string()
    .trim()
    .refine((v) => v === '' || (/^\d{1,7}$/.test(v)), { message: 'Enter the mileage as a number.' }),
  intent: z.enum(['sell', 'part_exchange', 'unsure']),
  notes: z.string().trim().max(1200, 'Please keep this under 1,200 characters.'),
  // Honeypot: real people never fill this field.
  website: z.string().max(200),
});

export type SellValues = z.infer<typeof sellSchema>;
