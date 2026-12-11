import { z } from 'zod';
import { normalizePhone } from '@/lib/format';

/** International format after normalising. A UK number written as 07900 019960 becomes +447900019960. */
const PHONE_PATTERN = /^\+[1-9]\d{6,14}$/;
const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export const enquirySchema = z.object({
  full_name: z.string().trim().min(2, 'Please enter your name.').max(120, 'Name is too long.'),
  phone: z
    .string()
    .trim()
    .min(1, 'Phone number is required.')
    .refine((value) => PHONE_PATTERN.test(normalizePhone(value)), {
      message: 'Enter a valid phone number, for example 07900 019960.',
    }),
  email: z
    .string()
    .trim()
    .max(200, 'Email is too long.')
    .refine((value) => value === '' || EMAIL_PATTERN.test(value), { message: 'Enter a valid email address.' }),
  message: z.string().trim().max(2000, 'Message must be 2000 characters or fewer.'),
  // Honeypot: real people never fill this field.
  website: z.string().max(200),
});

export type EnquiryValues = z.infer<typeof enquirySchema>;
