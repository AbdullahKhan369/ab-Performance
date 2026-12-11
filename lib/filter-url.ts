/** Pure helpers shared by the filter UI (client). Prices in the URL are pounds. */

export interface FilterValues {
  q: string;
  make: string;
  model: string;
  min: string;
  max: string;
  max_monthly: string;
  finance: boolean;
  year_min: string;
  year_max: string;
  miles_max: string;
  cc_min: string;
  cc_max: string;
  fuel: string;
  transmission: string;
  body: string;
  color: string;
  drive: string;
  include_sold: boolean;
}

export const EMPTY_FILTERS: FilterValues = {
  q: '',
  make: '',
  model: '',
  min: '',
  max: '',
  max_monthly: '',
  finance: false,
  year_min: '',
  year_max: '',
  miles_max: '',
  cc_min: '',
  cc_max: '',
  fuel: '',
  transmission: '',
  body: '',
  color: '',
  drive: '',
  include_sold: false,
};

/** URL keys that count as "filters" (sort, view and page are not). */
export const FILTER_URL_KEYS = [
  'q',
  'make',
  'model',
  'min_price',
  'max_price',
  'max_monthly',
  'finance',
  'year_min',
  'year_max',
  'miles_max',
  'cc_min',
  'cc_max',
  'fuel',
  'transmission',
  'body',
  'color',
  'drive',
  'include_sold',
] as const;

type ParamsLike = { get(name: string): string | null };

export function valuesFromParams(params: ParamsLike): FilterValues {
  const str = (key: string): string => params.get(key) ?? '';
  const num = (key: string): string => {
    const raw = params.get(key);
    const n = Number(raw);
    return raw && Number.isFinite(n) && n >= 0 ? String(Math.round(n)) : '';
  };
  return {
    q: str('q'),
    make: str('make'),
    model: str('model'),
    min: num('min_price'),
    max: num('max_price'),
    max_monthly: num('max_monthly'),
    finance: params.get('finance') === '1',
    year_min: str('year_min'),
    year_max: str('year_max'),
    miles_max: str('miles_max'),
    cc_min: str('cc_min'),
    cc_max: str('cc_max'),
    fuel: str('fuel'),
    transmission: str('transmission'),
    body: str('body'),
    color: str('color'),
    drive: str('drive'),
    include_sold: params.get('include_sold') === '1',
  };
}

function positive(value: string): number | null {
  if (value.trim() === '') return null;
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

/** Builds URL params from the form values. Keeps sort/view from `base`, drops `page`. */
export function paramsFromValues(values: FilterValues, base: URLSearchParams): URLSearchParams {
  const params = new URLSearchParams(base.toString());
  FILTER_URL_KEYS.forEach((key) => params.delete(key));
  params.delete('page');

  const set = (key: string, value: string) => {
    const trimmed = value.trim();
    if (trimmed) params.set(key, trimmed);
  };
  const setNumber = (key: string, value: string) => {
    const n = positive(value);
    if (n !== null) params.set(key, String(Math.round(n)));
  };

  set('q', values.q);
  set('make', values.make);
  if (values.make) set('model', values.model);
  setNumber('min_price', values.min);
  setNumber('max_price', values.max);
  setNumber('max_monthly', values.max_monthly);
  if (values.finance) params.set('finance', '1');
  setNumber('year_min', values.year_min);
  setNumber('year_max', values.year_max);
  setNumber('miles_max', values.miles_max);
  setNumber('cc_min', values.cc_min);
  setNumber('cc_max', values.cc_max);
  set('fuel', values.fuel);
  set('transmission', values.transmission);
  set('body', values.body);
  set('color', values.color);
  set('drive', values.drive);
  if (values.include_sold) params.set('include_sold', '1');
  return params;
}

/** Number of active filters (price, year and engine ranges each count once). */
export function countActiveFilters(params: ParamsLike): number {
  const has = (key: string) => Boolean(params.get(key));
  let count = 0;
  ['q', 'make', 'model', 'miles_max', 'max_monthly', 'fuel', 'transmission', 'body', 'color', 'drive'].forEach((key) => {
    if (has(key)) count += 1;
  });
  if (has('min_price') || has('max_price')) count += 1;
  if (has('year_min') || has('year_max')) count += 1;
  if (has('cc_min') || has('cc_max')) count += 1;
  if (params.get('finance') === '1') count += 1;
  if (params.get('include_sold') === '1') count += 1;
  return count;
}
