import type {
  BodyType,
  CarStatus,
  DriveType,
  EnquirySource,
  EnquiryStatus,
  FuelType,
  ServiceHistory,
  Transmission,
} from '@/types/database';

import { BRAND } from '@/lib/brand.config';

export const SITE_NAME: string = BRAND.name;
export const PAGE_SIZE = 24;
export const MAX_IMAGES = 12;
/** Cookie that remembers whether prices are shown as cash or as a monthly finance payment. */
export const PRICE_MODE_COOKIE = 'abp_price_mode';

/** Standard PostgREST select to load a car with its relations. */
export const CAR_SELECT =
  '*, make:makes(id,name,slug), model:models(id,name,slug,make_id), images:car_images(*)';

type Opt<T extends string = string> = { value: T; label: string };

/* ------------------------------- Finance ------------------------------- */

/**
 * Per-car deposit fields still exist in the database (cars.deposit_percent). They are not shown:
 * finance is arranged by Zuto and CarMoney. The estimator settings live in lib/brand.config.ts.
 */
export const DEFAULT_DEPOSIT_PERCENT = 30;
export const MIN_DEPOSIT_PERCENT = 10;
export const MAX_DEPOSIT_PERCENT = 50;
export const DEPOSIT_STEP = 5;
export const DEFAULT_MIN_FINANCE_PRICE = 1000;
/** Quick "cash budget" shortcuts (GBP). */
export const PRICE_BANDS = [
  { label: 'Under £10,000', max: 10000 },
  { label: '£10,000 to £20,000', min: 10000, max: 20000 },
  { label: '£20,000 to £35,000', min: 20000, max: 35000 },
  { label: '£35,000 and over', min: 35000 },
] as const;

/* --------------------------------- Car data -------------------------------- */

export const FUEL_TYPES: Opt<FuelType>[] = [
  { value: 'petrol', label: 'Petrol' },
  { value: 'diesel', label: 'Diesel' },
  { value: 'hybrid', label: 'Hybrid' },
  { value: 'plug_in_hybrid', label: 'Plug-in Hybrid' },
  { value: 'electric', label: 'Electric' },
];

export const TRANSMISSIONS: Opt<Transmission>[] = [
  { value: 'automatic', label: 'Automatic' },
  { value: 'manual', label: 'Manual' },
];

export const BODY_TYPES: Opt<BodyType>[] = [
  { value: 'hatchback', label: 'Hatchback' },
  { value: 'saloon', label: 'Saloon' },
  { value: 'estate', label: 'Estate' },
  { value: 'suv', label: 'SUV' },
  { value: 'coupe', label: 'Coupe' },
  { value: 'convertible', label: 'Convertible' },
  { value: 'mpv', label: 'MPV' },
  { value: 'van', label: 'Van' },
  { value: 'pickup', label: 'Pickup' },
];

export const DRIVE_TYPES: Opt<DriveType>[] = [
  { value: 'fwd', label: 'Front-wheel drive' },
  { value: 'rwd', label: 'Rear-wheel drive' },
  { value: 'awd', label: 'All-wheel drive' },
  { value: '4wd', label: '4x4' },
];

export const SERVICE_HISTORY_OPTIONS: Opt<ServiceHistory>[] = [
  { value: 'full', label: 'Full service history' },
  { value: 'part', label: 'Part service history' },
  { value: 'none', label: 'No service history' },
];

export const COLORS: Opt[] = [
  { value: 'white', label: 'White' },
  { value: 'black', label: 'Black' },
  { value: 'silver', label: 'Silver' },
  { value: 'grey', label: 'Grey' },
  { value: 'red', label: 'Red' },
  { value: 'blue', label: 'Blue' },
  { value: 'green', label: 'Green' },
  { value: 'brown', label: 'Brown' },
  { value: 'beige', label: 'Beige' },
  { value: 'gold', label: 'Gold' },
  { value: 'orange', label: 'Orange' },
  { value: 'yellow', label: 'Yellow' },
  { value: 'other', label: 'Other' },
];

export const CAR_STATUSES: Opt<CarStatus>[] = [
  { value: 'draft', label: 'Draft' },
  { value: 'published', label: 'Published' },
  { value: 'sold', label: 'Sold' },
];

export const ENQUIRY_STATUSES: Opt<EnquiryStatus>[] = [
  { value: 'new', label: 'New' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'closed', label: 'Closed' },
];

export const ENQUIRY_SOURCES: Opt<EnquirySource>[] = [
  { value: 'car', label: 'Car page' },
  { value: 'finance', label: 'Finance page' },
  { value: 'contact', label: 'Contact page' },
  { value: 'trade_in', label: 'Sell / trade-in' },
];

export const SORT_OPTIONS: Opt[] = [
  { value: 'newest', label: 'Newest first' },
  { value: 'price_asc', label: 'Price: low to high' },
  { value: 'price_desc', label: 'Price: high to low' },
  { value: 'year_desc', label: 'Year: newest' },
  { value: 'mileage_asc', label: 'Mileage: lowest' },
];

export const COMMON_FEATURES: string[] = [
  'Air conditioning',
  'Climate control',
  'Leather seats',
  'Heated seats',
  'Panoramic roof',
  'Sat nav',
  'Reverse camera',
  '360 camera',
  'Cruise control',
  'Adaptive cruise control',
  'Lane assist',
  'Keyless entry',
  'Push button start',
  'LED headlights',
  'Alloy wheels',
  'Bluetooth',
  'Apple CarPlay / Android Auto',
  'Parking sensors',
  'Electric windows',
  'Electric tailgate',
  'Heated steering wheel',
  'Isofix',
  'Dash cam',
  'Tow bar',
  'Roof rails',
  'Sport pack',
  'Start/stop',
  'Spare key',
];

export const MIN_YEAR = 1995;
export const maxYear = (): number => new Date().getFullYear() + 1;

/** Largest price a car can be listed at (whole pounds). */
export const MAX_PRICE_GBP = 500_000;
