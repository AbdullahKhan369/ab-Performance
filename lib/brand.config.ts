/**
 * One file per client. To reuse this site for another dealer, change this file,
 * the images in /public/brand, and the seed text in supabase/schema.sql.
 */
export const BRAND = {
  name: 'AB Performance',
  shortName: 'AB',
  tagline: 'Buy • Sell • Trade',
  /** Used in titles, schema.org and emails. */
  legalName: 'AB Performance',
  locale: 'en_GB',
  currency: 'GBP',

  /** Files in /public/brand. */
  logo: {
    full: '/brand/ab-logo.png',
    wordmark: '/brand/ab-wordmark.png',
    mono: '/brand/ab-mono.png',
    og: '/brand/ab-og.png',
    /** width / height of the wordmark file, so the logo never stretches. */
    wordmarkRatio: 1681 / 280,
  },

  /** Hex values used outside Tailwind (theme-color meta tag, emails). CSS variables live in app/globals.css. */
  colors: {
    primary: '#1e6bff',
    dark: '#060810',
  },

  /** Replace with the client's real details, or edit them later in Admin > Website text. */
  contact: {
    phone: '',
    whatsapp: '',
    email: '',
    address: '',
    hours: '',
    mapUrl: 'https://share.google/OESH4yJwifxZHXJSv',
  },

  /**
   * Finance is arranged through partner brokers, not by the dealer. The links can be changed later
   * in Admin > Website text (keys finance_zuto_url and finance_carmoney_url).
   * Replace the links with the dealer's own partner or referral links.
   */
  financePartners: [
    { id: 'zuto', name: 'Zuto', url: 'https://www.zuto.com/' },
    { id: 'carmoney', name: 'CarMoney', url: 'https://www.carmoney.co.uk/' },
  ],

  /**
   * Fallbacks for the on-site "estimate your payment" tool. The live values are set in
   * Admin > Website Text > Finance page (APR, deposit, term, on/off). Never an offer.
   */
  finance: {
    /** Example APR the slider starts on when Admin has no valid value. The buyer can move it. */
    estimatorApr: 14.9,
    aprMin: 0,
    aprMax: 30,
    terms: [24, 36, 48, 60],
    defaultTerm: 48,
    defaultDepositPercent: 10,
    maxDepositPercent: 50,
  },

  /** Google reviews badge. The text of each review is managed in Admin. */
  google: {
    rating: 5.0,
    reviewsUrl: 'https://share.google/OESH4yJwifxZHXJSv',
  },
} as const;

export type Brand = typeof BRAND;
