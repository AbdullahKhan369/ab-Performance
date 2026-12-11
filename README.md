# AB Performance website

Used-car dealer website: **Buy, Sell, Trade**. Finance through **Zuto** and **CarMoney**. Google reviews. Next.js 14 (App Router), TypeScript, Tailwind and Supabase.
This project is also the **template** for other dealers: see "Reusing it for another client" below.

## What is in it
- **Public site**: `/` home, `/cars` search and filters, `/cars/[id]` car page, `/cars/[id]/photos` all photos, `/finance`, `/sell` (sell or trade in), `/shortlist` (saved cars and compare), `/about`, `/contact`.
- **Car page**: photo gallery, fullscreen photos, performance bars (power, 0 to 60, top speed), specifications, features, finance buttons and payment estimate, Google reviews, enquiry form, similar cars.
- **Admin panel** `/admin`: cars, staff, admins, enquiries (including sell / trade-in requests), **Google reviews**, website text, makes and models.
- **Staff portal** `/lister`: staff add and edit their own cars.

## Landing page
A poster-style home page: huge outlined word, the logo emblem with a pool of light, headline, readouts, search dock, marque rail, a bento showroom (lead car large, performance figures), expanding Buy / Sell / Trade panels, a finance lane with the estimator, a rating wall with drifting reviews, and a closing call. The pieces are in `components/home` (`HeroStage`, `FeatureCar`, `GaragePanels`, `FinanceLane`, `ReviewWall`) and the page is `app/(public)/page.tsx`.

## Finance
Finance is arranged by **Zuto** and **CarMoney**, not by the dealer. The site only:
- shows "Apply with Zuto / CarMoney" buttons (links are editable in Admin > Website Text > Finance page),
- shows a payment **estimate** (an illustration, never an offer) using `lib/finance.ts`,
- marks cars "Finance available" (a per-car switch, admin only).

Editable in Admin > Website Text > Finance page: partner links, the credit broker statement, and the estimator (on or off, example APR, starting deposit and term).
**Before launch** the client must supply the correct credit broker / FCA wording and confirm the example APR.

## Google reviews
Admin > Google Reviews: add, edit, hide, reorder. Copy real reviews from Google. The rating, review count and link to Google are in Admin > Website Text > Reviews. The database comes with three clearly labelled **Sample** reviews. Delete them before launch.

## Sell / trade in
`/sell` saves a valuation request as an enquiry with the source "Sell / trade-in", so it appears in Admin > Enquiries. Page text is in Admin > Website Text > Sell page.

## Run it
1. Follow `SUPABASE_SETUP.md`.
2. `cp .env.example .env.local` and fill in the keys. Use the new **publishable** and **secret** Supabase keys (`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`). The old `anon` / `service_role` variable names still work as a fallback until Supabase retires them in early 2027.
3. `npm install` then `npm run dev`.
4. Checks: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`.

## Where things are
- `lib/brand.config.ts`: the one file with the client's name, logo paths, colours, finance partners and estimator fallbacks.
- `lib/site-content-defaults.ts` and the seed in `supabase/schema.sql`: default website text (editable in Admin > Website Text).
- `lib/finance.ts`, `lib/finance-partners.ts`, `lib/reviews.ts`: finance estimate, partner links, Google reviews.
- `components/home`, `components/cars`, `components/finance`, `components/reviews`, `components/layout`: public UI.
- `components/car-form`, `components/admin`, `components/admin-extra`, `components/lister`: portals.
- `public/brand`: logo files and icons. `app/icon.svg`, `app/apple-icon.png`, `app/favicon.ico`.
- `supabase/schema.sql`: the whole database. `supabase/demo-cars.sql` and `public/demo`: optional sample cars.

## Reusing it for another client
1. New Supabase project, run `supabase/schema.sql` (see `SUPABASE_SETUP.md`).
2. Edit `lib/brand.config.ts`.
3. Replace the images in `public/brand` (`ab-logo.png`, `ab-wordmark.png`, `ab-mono.png`, `ab-og.png`, `ab-icon-192.png`, `ab-icon-512.png`) and `app/icon.svg`, `app/apple-icon.png`, `app/favicon.ico`.
4. Change the colours in `app/globals.css` (the `:root` and `.dark` blocks).
5. Rewrite the text defaults in `lib/site-content-defaults.ts` and the matching seed rows in `supabase/schema.sql`. They must stay in step.

## Changing the theme
Colours are CSS variables in `app/globals.css` (light and dark). Dark is the default. Brand blue `#1e6bff`, with chrome and black from the logo. Fonts: Saira (headings, slanted in CSS) and Figtree (text), set in `app/layout.tsx`.

## Notes
- The phone numbers, email, address, hours, review count and credit broker text are **dummy values**. Replace them in Admin > Website Text.
- The Zuto and CarMoney links are their home pages. Replace them with the dealer's own partner links.
- `cars.deposit_percent` and the generated payment columns still exist in the database but the website does not use them.
- Shortlist and compare are saved in the visitor's browser only.
