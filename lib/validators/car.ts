import { z } from 'zod';
import {
  BODY_TYPES,
  DEFAULT_DEPOSIT_PERCENT,
  DRIVE_TYPES,
  FUEL_TYPES,
  MAX_DEPOSIT_PERCENT,
  MAX_IMAGES,
  MAX_PRICE_GBP,
  MIN_DEPOSIT_PERCENT,
  MIN_YEAR,
  SERVICE_HISTORY_OPTIONS,
  TRANSMISSIONS,
  maxYear,
} from '@/lib/constants';
import { normalizeReg } from '@/lib/format';
import type {
  BodyType,
  CarStatus,
  CarWithRelations,
  DriveType,
  FuelType,
  ServiceHistory,
  Transmission,
} from '@/types/database';

/* -------------------------------------------------------------------------- */
/* Form value model (all inputs are strings so that partial input is allowed)  */
/* -------------------------------------------------------------------------- */

export interface CarFormValues {
  owner_id: string;
  make_id: string;
  model_id: string;
  version: string;
  year: string;
  title: string;
  price_gbp: string;
  /** Percentage of the cash price paid up front. Admin only. */
  deposit_percent: string;
  /** Finance offered on this car through the finance partners. Admin only. */
  finance_available: boolean;
  reg_number: string;
  mot_expiry: string;
  previous_owners: string;
  service_history: ServiceHistory | '';
  mileage_miles: string;
  fuel_type: FuelType | '';
  transmission: Transmission | '';
  engine_cc: string;
  power_bhp: string;
  zero_to_sixty: string;
  top_speed_mph: string;
  body_type: BodyType | '';
  color: string;
  drive_type: DriveType | '';
  doors: string;
  seats: string;
  description: string;
  features: string[];
  status: CarStatus;
}

export type CarFieldName = keyof CarFormValues;
export type FieldErrors = Partial<Record<CarFieldName | 'images', string>>;

export const CAR_FORM_STEPS = [
  { id: 'basics', title: 'Basics', description: 'Make, model, year, price and finance' },
  { id: 'specs', title: 'Specs', description: 'Reg, mileage, fuel, transmission and body' },
  { id: 'photos', title: 'Photos', description: 'Add up to 12 photos of the car' },
  { id: 'details', title: 'Details', description: 'Description and features' },
  { id: 'review', title: 'Review', description: 'Check everything and save' },
] as const;

export const STEP_BASICS = 0;
export const STEP_SPECS = 1;
export const STEP_PHOTOS = 2;
export const STEP_DETAILS = 3;
export const STEP_REVIEW = 4;

/** Which wizard step shows which field (used to jump to the first error). */
export const FIELD_STEP: Record<CarFieldName | 'images', number> = {
  owner_id: STEP_BASICS,
  make_id: STEP_BASICS,
  model_id: STEP_BASICS,
  version: STEP_BASICS,
  year: STEP_BASICS,
  title: STEP_BASICS,
  price_gbp: STEP_BASICS,
  deposit_percent: STEP_BASICS,
  finance_available: STEP_BASICS,
  reg_number: STEP_SPECS,
  mot_expiry: STEP_SPECS,
  previous_owners: STEP_SPECS,
  service_history: STEP_SPECS,
  mileage_miles: STEP_SPECS,
  fuel_type: STEP_SPECS,
  transmission: STEP_SPECS,
  engine_cc: STEP_SPECS,
  power_bhp: STEP_SPECS,
  zero_to_sixty: STEP_SPECS,
  top_speed_mph: STEP_SPECS,
  body_type: STEP_SPECS,
  color: STEP_SPECS,
  drive_type: STEP_SPECS,
  doors: STEP_SPECS,
  seats: STEP_SPECS,
  images: STEP_PHOTOS,
  description: STEP_DETAILS,
  features: STEP_DETAILS,
  status: STEP_DETAILS,
};

/** `defaultDeposit` is the site-wide default from the Finance settings. */
export function emptyCarFormValues(defaultDeposit: number = DEFAULT_DEPOSIT_PERCENT): CarFormValues {
  return {
    owner_id: '',
    make_id: '',
    model_id: '',
    version: '',
    year: '',
    title: '',
    price_gbp: '',
    deposit_percent: String(defaultDeposit),
    finance_available: true,
    reg_number: '',
    mot_expiry: '',
    previous_owners: '',
    service_history: '',
    mileage_miles: '',
    fuel_type: '',
    transmission: '',
    engine_cc: '',
    power_bhp: '',
    zero_to_sixty: '',
    top_speed_mph: '',
    body_type: '',
    color: '',
    drive_type: '',
    doors: '',
    seats: '',
    description: '',
    features: [],
    status: 'published',
  };
}

export function valuesFromCar(car: CarWithRelations): CarFormValues {
  return {
    owner_id: car.lister_id,
    make_id: car.make_id,
    model_id: car.model_id,
    version: car.version ?? '',
    year: String(car.year),
    title: car.title,
    price_gbp: String(Number(car.price_gbp)),
    deposit_percent: String(car.deposit_percent),
    finance_available: car.finance_available,
    reg_number: car.reg_number ?? '',
    mot_expiry: car.mot_expiry ?? '',
    previous_owners: car.previous_owners === null || car.previous_owners === undefined ? '' : String(car.previous_owners),
    service_history: car.service_history ?? '',
    mileage_miles: car.mileage_miles === null ? '' : String(car.mileage_miles),
    fuel_type: car.fuel_type,
    transmission: car.transmission,
    engine_cc: car.engine_cc === null ? '' : String(car.engine_cc),
    power_bhp: car.power_bhp === null || car.power_bhp === undefined ? '' : String(car.power_bhp),
    zero_to_sixty: car.zero_to_sixty === null || car.zero_to_sixty === undefined ? '' : String(car.zero_to_sixty),
    top_speed_mph: car.top_speed_mph === null || car.top_speed_mph === undefined ? '' : String(car.top_speed_mph),
    body_type: car.body_type,
    color: car.color ?? '',
    drive_type: car.drive_type ?? '',
    doors: car.doors === null ? '' : String(car.doors),
    seats: car.seats === null ? '' : String(car.seats),
    description: car.description ?? '',
    features: [...(car.features ?? [])],
    status: car.status,
  };
}

/* -------------------------------------------------------------------------- */
/* Field rules                                                                 */
/* -------------------------------------------------------------------------- */

function addError(ctx: z.RefinementCtx, message: string): void {
  ctx.addIssue({ code: z.ZodIssueCode.custom, message });
}

const wholeNumber = (label: string, min: number, max: number, required: boolean) =>
  z
    .string()
    .trim()
    .superRefine((v, ctx) => {
      if (v === '') {
        if (required) addError(ctx, `${label} is required`);
        return;
      }
      if (!/^\d+$/.test(v)) {
        addError(ctx, `${label} must be a whole number`);
        return;
      }
      const n = Number(v);
      if (n < min || n > max) addError(ctx, `${label} must be between ${min.toLocaleString('en-GB')} and ${max.toLocaleString('en-GB')}`);
    });

const oneOf = (label: string, allowed: readonly string[], required: boolean) =>
  z.string().superRefine((v, ctx) => {
    if (v === '') {
      if (required) addError(ctx, `${label} is required`);
      return;
    }
    if (!allowed.includes(v)) addError(ctx, `Choose a valid option for ${label.toLowerCase()}`);
  });

const yearField = z
  .string()
  .trim()
  .superRefine((v, ctx) => {
    if (v === '') {
      addError(ctx, 'Year is required');
      return;
    }
    if (!/^\d{4}$/.test(v)) {
      addError(ctx, 'Enter a 4-digit year');
      return;
    }
    const n = Number(v);
    if (n < MIN_YEAR || n > maxYear()) addError(ctx, `Year must be between ${MIN_YEAR} and ${maxYear()}`);
  });

const priceField = z
  .string()
  .trim()
  .superRefine((v, ctx) => {
    if (v === '') {
      addError(ctx, 'Price in pounds is required');
      return;
    }
    if (!/^\d+$/.test(v)) {
      addError(ctx, 'Enter the price in whole pounds, for example 6495');
      return;
    }
    const n = Number(v);
    if (n <= 0) addError(ctx, 'Price must be more than 0');
    else if (n > MAX_PRICE_GBP) addError(ctx, `Price cannot be more than £${MAX_PRICE_GBP.toLocaleString('en-GB')}`);
  });

const depositField = z
  .string()
  .trim()
  .superRefine((v, ctx) => {
    if (!/^\d+$/.test(v)) {
      addError(ctx, 'Enter the deposit as a whole percentage, for example 30');
      return;
    }
    const n = Number(v);
    if (n < MIN_DEPOSIT_PERCENT || n > MAX_DEPOSIT_PERCENT) {
      addError(ctx, `Deposit must be between ${MIN_DEPOSIT_PERCENT}% and ${MAX_DEPOSIT_PERCENT}%`);
    }
  });

const regField = z
  .string()
  .trim()
  .superRefine((v, ctx) => {
    if (v === '') return;
    if (!/^[A-Z0-9]{2,8}$/.test(normalizeReg(v))) addError(ctx, 'Enter a valid registration, for example AB12 CDE');
  });

const dateField = z
  .string()
  .trim()
  .superRefine((v, ctx) => {
    if (v === '') return;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(v) || Number.isNaN(Date.parse(v))) addError(ctx, 'Enter a valid date');
  });

/** A number with at most one decimal place, such as a 0 to 60 time of 4.6 seconds. */
const oneDecimalField = (label: string, min: number, max: number) =>
  z
    .string()
    .trim()
    .superRefine((v, ctx) => {
      if (v === '') return;
      if (!/^\d{1,2}(\.\d)?$/.test(v)) return addError(ctx, `${label}: enter a number such as 4.6`);
      const n = Number(v);
      if (n < min || n > max) addError(ctx, `${label} must be between ${min} and ${max}`);
    });

const basicsShape = {
  make_id: z.string().min(1, 'Choose a make'),
  model_id: z.string().min(1, 'Choose a model'),
  version: z.string().trim().max(80, 'Version is too long (max 80 characters)'),
  year: yearField,
  title: z
    .string()
    .trim()
    .min(3, 'Title must be at least 3 characters')
    .max(160, 'Title is too long (max 160 characters)'),
  price_gbp: priceField,
  deposit_percent: depositField,
  finance_available: z.boolean(),
};

const specsShape = (strict: boolean) => ({
  mileage_miles: wholeNumber('Mileage', 0, 2_000_000, strict),
  reg_number: regField,
  mot_expiry: dateField,
  previous_owners: wholeNumber('Previous owners', 0, 20, false),
  service_history: oneOf('Service history', SERVICE_HISTORY_OPTIONS.map((o) => o.value), false),
  fuel_type: oneOf('Fuel type', FUEL_TYPES.map((o) => o.value), strict),
  transmission: oneOf('Transmission', TRANSMISSIONS.map((o) => o.value), strict),
  engine_cc: wholeNumber('Engine size', 0, 20_000, false),
  power_bhp: wholeNumber('Power', 0, 3000, false),
  zero_to_sixty: oneDecimalField('0 to 60 time', 1, 30),
  top_speed_mph: wholeNumber('Top speed', 0, 300, false),
  body_type: oneOf('Body type', BODY_TYPES.map((o) => o.value), strict),
  color: z.string().trim().max(40, 'Colour is too long'),
  drive_type: oneOf('Drive type', DRIVE_TYPES.map((o) => o.value), false),
  doors: wholeNumber('Doors', 1, 7, false),
  seats: wholeNumber('Seats', 1, 20, false),
});

const detailsShape = (strict: boolean) => ({
  description: z.string().max(5000, 'Description is too long (max 5000 characters)'),
  features: z
    .array(z.string().trim().min(1).max(60, 'Each feature must be 60 characters or fewer'))
    .max(60, 'Too many features (max 60)'),
  status: z.enum(['draft', 'published', 'sold']),
});

/** Step 1 (strict). */
export const basicsSchema = z.object(basicsShape);
/** Step 2 (strict: everything needed to publish). */
export const specsSchema = z.object(specsShape(true));
/** Step 4 (strict). */
export const detailsSchema = z.object(detailsShape(true));
/** Step 3: photos. */
export const photosSchema = z.object({
  imageCount: z
    .number()
    .min(1, 'Add at least one photo before publishing')
    .max(MAX_IMAGES, `You can add up to ${MAX_IMAGES} photos`),
});
/** Full publish rules. */
export const publishSchema = z.object({
  ...basicsShape,
  ...specsShape(true),
  ...detailsShape(true),
});
/** Draft rules: only make, model, year, price, deposit and title are mandatory, everything else is format-checked. */
export const draftSchema = z.object({
  ...basicsShape,
  ...specsShape(false),
  ...detailsShape(false),
});

/* -------------------------------------------------------------------------- */
/* Validation helpers                                                          */
/* -------------------------------------------------------------------------- */

export interface ValidationContext {
  imageCount: number;
  /** true when an admin creates a car and must choose the owner */
  needsOwner: boolean;
}

function issuesToErrors(issues: { path: PropertyKey[]; message: string }[]): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of issues) {
    const key = String(issue.path[0] ?? '') as CarFieldName;
    if (key && !(key in out)) out[key] = issue.message;
  }
  return out;
}

function ownerErrors(values: CarFormValues, ctx: ValidationContext): FieldErrors {
  if (ctx.needsOwner && !values.owner_id) return { owner_id: 'Choose who owns this car' };
  return {};
}

function photoErrors(ctx: ValidationContext, strict: boolean): FieldErrors {
  if (ctx.imageCount > MAX_IMAGES) return { images: `You can add up to ${MAX_IMAGES} photos` };
  if (strict) {
    const r = photosSchema.safeParse({ imageCount: ctx.imageCount });
    if (!r.success) return { images: r.error.issues[0]?.message ?? 'Add at least one photo' };
  }
  return {};
}

/** Validates one wizard step with the strict (publish level) rules. */
export function validateStep(step: number, values: CarFormValues, ctx: ValidationContext): FieldErrors {
  switch (step) {
    case STEP_BASICS: {
      const r = basicsSchema.safeParse(values);
      return { ...(r.success ? {} : issuesToErrors(r.error.issues)), ...ownerErrors(values, ctx) };
    }
    case STEP_SPECS: {
      const r = specsSchema.safeParse(values);
      return r.success ? {} : issuesToErrors(r.error.issues);
    }
    case STEP_PHOTOS:
      return photoErrors(ctx, true);
    case STEP_DETAILS: {
      const r = detailsSchema.safeParse(values);
      return r.success ? {} : issuesToErrors(r.error.issues);
    }
    default:
      return {};
  }
}

export type SaveMode = 'draft' | 'publish';

/** Validates the whole form. `draft` = minimum rules, `publish` = full rules (also used for "sold"). */
export function validateAll(
  values: CarFormValues,
  ctx: ValidationContext,
  mode: SaveMode,
): { errors: FieldErrors; firstStep: number | null } {
  const parsed = (mode === 'publish' ? publishSchema : draftSchema).safeParse(values);
  const errors: FieldErrors = {
    ...(parsed.success ? {} : issuesToErrors(parsed.error.issues)),
    ...ownerErrors(values, ctx),
    ...photoErrors(ctx, mode === 'publish'),
  };
  const keys = Object.keys(errors) as (CarFieldName | 'images')[];
  if (keys.length === 0) return { errors, firstStep: null };
  const firstStep = Math.min(...keys.map((k) => FIELD_STEP[k]));
  return { errors, firstStep };
}

/* -------------------------------------------------------------------------- */
/* Payload                                                                     */
/* -------------------------------------------------------------------------- */

export interface CarWritePayload {
  title: string;
  make_id: string;
  model_id: string;
  version: string;
  year: number;
  price_gbp: number;
  deposit_percent: number;
  finance_available: boolean;
  reg_number: string;
  mot_expiry: string | null;
  previous_owners: number | null;
  service_history: ServiceHistory | null;
  mileage_miles: number | null;
  fuel_type: FuelType;
  transmission: Transmission;
  engine_cc: number | null;
  power_bhp: number | null;
  zero_to_sixty: number | null;
  top_speed_mph: number | null;
  body_type: BodyType;
  color: string;
  drive_type: DriveType | null;
  doors: number | null;
  seats: number | null;
  features: string[];
  description: string;
  status: CarStatus;
}

const toIntOrNull = (v: string): number | null => (v.trim() === '' ? null : Number(v));

export function cleanFeatures(features: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of features) {
    const f = raw.trim().replace(/\s+/g, ' ');
    const key = f.toLowerCase();
    if (!f || seen.has(key)) continue;
    seen.add(key);
    out.push(f);
  }
  return out;
}

/**
 * Builds the row written to `cars`. A draft may miss fuel / transmission / body type, but those columns are
 * NOT NULL in the database, so neutral placeholders are stored until the lister completes them (publishing
 * always requires real values).
 */
export function toCarPayload(values: CarFormValues, status: CarStatus): CarWritePayload {
  return {
    title: values.title.trim(),
    make_id: values.make_id,
    model_id: values.model_id,
    version: values.version.trim(),
    year: Number(values.year),
    price_gbp: Number(values.price_gbp),
    deposit_percent: Number(values.deposit_percent),
    finance_available: values.finance_available,
    reg_number: normalizeReg(values.reg_number),
    mot_expiry: values.mot_expiry.trim() === '' ? null : values.mot_expiry.trim(),
    previous_owners: toIntOrNull(values.previous_owners),
    service_history: values.service_history || null,
    mileage_miles: toIntOrNull(values.mileage_miles),
    fuel_type: values.fuel_type || 'petrol',
    transmission: values.transmission || 'manual',
    engine_cc: toIntOrNull(values.engine_cc),
    power_bhp: toIntOrNull(values.power_bhp),
    zero_to_sixty: values.zero_to_sixty.trim() === '' ? null : Number(values.zero_to_sixty),
    top_speed_mph: toIntOrNull(values.top_speed_mph),
    body_type: values.body_type || 'hatchback',
    color: values.color.trim(),
    drive_type: values.drive_type || null,
    doors: toIntOrNull(values.doors),
    seats: toIntOrNull(values.seats),
    features: cleanFeatures(values.features),
    description: values.description.trim(),
    status,
  };
}
