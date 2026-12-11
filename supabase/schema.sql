-- =====================================================================
-- AB Performance : Supabase schema
-- Free-plan safe: no Edge Functions, no Realtime, no pg_cron, no paid add-ons.
--
-- HOW TO RUN: Supabase Dashboard > SQL Editor > New query > paste this
-- WHOLE file > Run. Run it ONCE on a fresh project.
-- This file is the single source of truth for the database. If a column
-- changes, CONTEXT.md section 6 must change with it.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Generic helper: keep updated_at fresh
-- ---------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------
-- 2. Profiles (one row per auth user: admins and listers)
-- ---------------------------------------------------------------------
create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  role        text not null default 'lister' check (role in ('admin', 'lister')),
  full_name   text not null default '',
  email       text not null default '',
  phone       text not null default '',
  city        text not null default '',
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Role helpers (SECURITY DEFINER so policies can call them without recursion)
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'admin' and p.is_active
  );
$$;

create or replace function public.is_active_lister()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'lister' and p.is_active
  );
$$;

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.is_admin() or public.is_active_lister();
$$;

create or replace function public.is_lister_active(lid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = lid and p.role in ('admin', 'lister') and p.is_active
  );
$$;

-- Create the profile row automatically when an auth user is created.
-- Role comes from app_metadata (only the service role can set it).
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, role, full_name, email, phone)
  values (
    new.id,
    case when new.raw_app_meta_data ->> 'role' = 'admin' then 'admin' else 'lister' end,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'phone', '')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- A normal user can edit their own name / phone / city but never role, status or email.
create or replace function public.protect_profile_columns()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    new.id := old.id;
    new.role := old.role;
    new.is_active := old.is_active;
    new.email := old.email;
  end if;
  return new;
end;
$$;

create trigger profiles_protect_columns
  before update on public.profiles
  for each row execute function public.protect_profile_columns();

-- ---------------------------------------------------------------------
-- 3. Makes and models (reference data used by car forms and filters)
-- ---------------------------------------------------------------------
create table public.makes (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  slug        text not null unique,
  created_at  timestamptz not null default now()
);
create unique index makes_name_lower_idx on public.makes (lower(name));

create table public.models (
  id          uuid primary key default gen_random_uuid(),
  make_id     uuid not null references public.makes (id) on delete cascade,
  name        text not null,
  slug        text not null,
  created_at  timestamptz not null default now(),
  unique (make_id, slug)
);
create unique index models_make_name_lower_idx on public.models (make_id, lower(name));
create index models_make_id_idx on public.models (make_id);

-- ---------------------------------------------------------------------
-- 4. Site settings (single row). In-house monthly pricing is off: finance goes through Zuto and CarMoney.
-- ---------------------------------------------------------------------
create table public.site_settings (
  id                       int primary key default 1 check (id = 1),
  finance_enabled          boolean not null default false,
  default_deposit_percent  int not null default 30 check (default_deposit_percent between 10 and 50),
  min_finance_price        int not null default 1000 check (min_finance_price >= 0),
  updated_at               timestamptz not null default now()
);
insert into public.site_settings (id) values (1) on conflict (id) do nothing;

create trigger site_settings_set_updated_at
  before update on public.site_settings
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- 5. Cars
--    Prices are whole pounds (GBP). Finance is 0% interest over 12 monthly payments.
--    deposit_amount / balance_amount / monthly_payment are GENERATED from
--    price_gbp and deposit_percent so the site can sort and filter on them.
--    The maths matches lib/finance.ts exactly (poster: 6,495 @ 30% -> 1,949 / 4,546 / 378.83):
--      deposit = round(price x percent / 100)   (half up)
--      balance = price - deposit
--      monthly = round(balance / 12, 2)
-- ---------------------------------------------------------------------
create table public.cars (
  id                uuid primary key default gen_random_uuid(),
  lister_id         uuid not null references public.profiles (id) on delete cascade,
  title             text not null check (char_length(title) between 3 and 160),
  make_id           uuid not null references public.makes (id),
  model_id          uuid not null references public.models (id),
  version           text not null default '',
  year              int  not null check (year between 1970 and 2100),
  price_gbp         int  not null check (price_gbp >= 0 and price_gbp <= 500000),
  mileage_miles     int check (mileage_miles >= 0),
  fuel_type         text not null check (fuel_type in ('petrol','diesel','hybrid','plug_in_hybrid','electric')),
  transmission      text not null check (transmission in ('automatic','manual')),
  engine_cc         int check (engine_cc >= 0),
  power_bhp         int check (power_bhp is null or power_bhp between 0 and 3000),
  zero_to_sixty     numeric(3,1) check (zero_to_sixty is null or zero_to_sixty between 1 and 30),
  top_speed_mph     int check (top_speed_mph is null or top_speed_mph between 0 and 300),
  body_type         text not null check (body_type in ('hatchback','saloon','estate','suv','coupe','convertible','mpv','van','pickup')),
  color             text not null default '',
  drive_type        text check (drive_type in ('fwd','rwd','awd','4wd')),
  doors             int check (doors between 1 and 7),
  seats             int check (seats between 1 and 20),
  reg_number        text not null default '' check (reg_number = '' or reg_number ~ '^[A-Z0-9]{2,8}$'),
  mot_expiry        date,
  previous_owners   int check (previous_owners between 0 and 20),
  service_history   text check (service_history in ('full','part','none')),
  features          text[] not null default '{}'::text[],
  description       text not null default '' check (char_length(description) <= 5000),
  status            text not null default 'draft' check (status in ('draft','published','sold')),
  is_featured       boolean not null default false,
  finance_available boolean not null default true,
  deposit_percent   int not null default 30 check (deposit_percent between 10 and 50),
  deposit_amount    int generated always as (
    (round(price_gbp::numeric * deposit_percent / 100))::int
  ) stored,
  balance_amount    int generated always as (
    price_gbp - (round(price_gbp::numeric * deposit_percent / 100))::int
  ) stored,
  monthly_payment   numeric(10,2) generated always as (
    round((price_gbp - (round(price_gbp::numeric * deposit_percent / 100))::int)::numeric / 12, 2)
  ) stored,
  published_at      timestamptz,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

create index cars_status_published_idx on public.cars (status, published_at desc);
create index cars_lister_idx   on public.cars (lister_id);
create index cars_make_idx     on public.cars (make_id);
create index cars_model_idx    on public.cars (model_id);
create index cars_year_idx     on public.cars (year);
create index cars_price_idx    on public.cars (price_gbp);
create index cars_monthly_idx  on public.cars (monthly_payment) where finance_available;
create index cars_featured_idx on public.cars (is_featured) where is_featured;

create trigger cars_set_updated_at
  before update on public.cars
  for each row execute function public.set_updated_at();

-- Only admins decide who is featured and the finance terms (deposit %, finance on/off).
-- Staff (listers) cannot change them, nor move a car to another lister.
-- A new car made by a lister starts with the site-wide default deposit.
-- published_at is stamped the first time a car becomes published.
create or replace function public.prepare_car_row()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  default_deposit int;
begin
  if auth.uid() is not null and not public.is_admin() then
    if tg_op = 'INSERT' then
      select default_deposit_percent into default_deposit from public.site_settings where id = 1;
      new.is_featured := false;
      new.finance_available := true;
      new.deposit_percent := coalesce(default_deposit, 30);
    else
      new.is_featured := old.is_featured;
      new.lister_id := old.lister_id;
      new.finance_available := old.finance_available;
      new.deposit_percent := old.deposit_percent;
    end if;
  end if;
  if new.status = 'published' and new.published_at is null then
    new.published_at := now();
  end if;
  return new;
end;
$$;

create trigger cars_prepare_row
  before insert or update on public.cars
  for each row execute function public.prepare_car_row();

-- ---------------------------------------------------------------------
-- 6. Car images (files live in Storage bucket "car-images")
-- ---------------------------------------------------------------------
create table public.car_images (
  id            uuid primary key default gen_random_uuid(),
  car_id        uuid not null references public.cars (id) on delete cascade,
  storage_path  text not null,   -- full-size file path inside the bucket
  thumb_path    text not null,   -- thumbnail file path inside the bucket
  url           text not null,   -- public URL of the full-size file
  thumb_url     text not null,   -- public URL of the thumbnail
  position      int  not null default 0,
  is_cover      boolean not null default false,
  created_at    timestamptz not null default now()
);
create index car_images_car_idx on public.car_images (car_id, position);

-- ---------------------------------------------------------------------
-- 7. Enquiries (leads from the car page, finance page and contact page)
-- ---------------------------------------------------------------------
create table public.enquiries (
  id          uuid primary key default gen_random_uuid(),
  car_id      uuid references public.cars (id) on delete set null,
  car_title   text not null default '' check (char_length(car_title) <= 200),
  full_name   text not null check (char_length(full_name) between 2 and 120),
  phone       text not null check (char_length(phone) between 6 and 30),
  email       text not null default '' check (email = '' or (char_length(email) <= 200 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$')),
  message     text not null default '' check (char_length(message) <= 2000),
  source      text not null default 'contact' check (source in ('car','finance','contact','trade_in')),
  status      text not null default 'new' check (status in ('new','contacted','closed')),
  admin_note  text not null default '' check (char_length(admin_note) <= 2000),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index enquiries_status_idx on public.enquiries (status, created_at desc);

create trigger enquiries_set_updated_at
  before update on public.enquiries
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- 7c. Google reviews shown on the website (managed in Admin > Reviews)
--     Copy real reviews from Google. Hidden reviews are not shown to visitors.
-- ---------------------------------------------------------------------
create table public.google_reviews (
  id           uuid primary key default gen_random_uuid(),
  author_name  text not null check (char_length(author_name) between 1 and 80),
  rating       int  not null default 5 check (rating between 1 and 5),
  body         text not null check (char_length(body) between 1 and 1200),
  reviewed_on  text not null default '' check (char_length(reviewed_on) <= 40),
  is_visible   boolean not null default true,
  sort_order   int not null default 0,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index google_reviews_visible_idx on public.google_reviews (is_visible, sort_order, created_at desc);

create trigger google_reviews_set_updated_at
  before update on public.google_reviews
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- 7b. Editable website text (admin "Website Text" page)
-- ---------------------------------------------------------------------
create table public.site_content (
  key         text primary key,
  value       text not null default '',
  label       text not null,
  group_name  text not null,
  input_type  text not null default 'text' check (input_type in ('text','textarea')),
  sort_order  int  not null default 0,
  updated_at  timestamptz not null default now()
);

create trigger site_content_set_updated_at
  before update on public.site_content
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- 7c. Row Level Security
-- ---------------------------------------------------------------------
alter table public.profiles       enable row level security;
alter table public.makes          enable row level security;
alter table public.models         enable row level security;
alter table public.site_settings  enable row level security;
alter table public.cars           enable row level security;
alter table public.car_images     enable row level security;
alter table public.enquiries      enable row level security;
alter table public.site_content   enable row level security;
alter table public.google_reviews enable row level security;

-- profiles
create policy "profiles: read own" on public.profiles
  for select to authenticated using (id = auth.uid());
create policy "profiles: admin read all" on public.profiles
  for select to authenticated using (public.is_admin());
create policy "profiles: update own" on public.profiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
create policy "profiles: admin update all" on public.profiles
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
-- (no insert/delete policies: rows are created by trigger, deleted via auth user deletion by the service role)

-- makes / models
create policy "makes: public read" on public.makes
  for select to anon, authenticated using (true);
create policy "makes: staff insert" on public.makes
  for insert to authenticated with check (public.is_staff());
create policy "makes: admin update" on public.makes
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "makes: admin delete" on public.makes
  for delete to authenticated using (public.is_admin());

create policy "models: public read" on public.models
  for select to anon, authenticated using (true);
create policy "models: staff insert" on public.models
  for insert to authenticated with check (public.is_staff());
create policy "models: admin update" on public.models
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "models: admin delete" on public.models
  for delete to authenticated using (public.is_admin());

-- site_settings
create policy "site_settings: public read" on public.site_settings
  for select to anon, authenticated using (true);
create policy "site_settings: admin update" on public.site_settings
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- cars
create policy "cars: public read published and sold" on public.cars
  for select to anon, authenticated
  using (status in ('published','sold') and public.is_lister_active(lister_id));
create policy "cars: lister read own" on public.cars
  for select to authenticated
  using (lister_id = auth.uid() and public.is_active_lister());
create policy "cars: lister insert own" on public.cars
  for insert to authenticated
  with check (lister_id = auth.uid() and public.is_active_lister());
create policy "cars: lister update own" on public.cars
  for update to authenticated
  using (lister_id = auth.uid() and public.is_active_lister())
  with check (lister_id = auth.uid() and public.is_active_lister());
create policy "cars: lister delete own" on public.cars
  for delete to authenticated
  using (lister_id = auth.uid() and public.is_active_lister());
create policy "cars: admin all" on public.cars
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- car_images (visibility follows the parent car's own RLS)
create policy "car_images: read if car visible" on public.car_images
  for select to anon, authenticated
  using (exists (select 1 from public.cars c where c.id = car_images.car_id));
create policy "car_images: lister insert own" on public.car_images
  for insert to authenticated
  with check (public.is_active_lister() and exists (
    select 1 from public.cars c where c.id = car_images.car_id and c.lister_id = auth.uid()));
create policy "car_images: lister update own" on public.car_images
  for update to authenticated
  using (public.is_active_lister() and exists (
    select 1 from public.cars c where c.id = car_images.car_id and c.lister_id = auth.uid()))
  with check (public.is_active_lister() and exists (
    select 1 from public.cars c where c.id = car_images.car_id and c.lister_id = auth.uid()));
create policy "car_images: lister delete own" on public.car_images
  for delete to authenticated
  using (public.is_active_lister() and exists (
    select 1 from public.cars c where c.id = car_images.car_id and c.lister_id = auth.uid()));
create policy "car_images: admin all" on public.car_images
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- enquiries: anyone can send one, only admins can read or manage them
create policy "enquiries: anyone can submit" on public.enquiries
  for insert to anon, authenticated
  with check (status = 'new' and admin_note = '');
create policy "enquiries: admin all" on public.enquiries
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- google_reviews: visitors see visible reviews, admins manage all of them
create policy "google_reviews: public read visible" on public.google_reviews
  for select to anon, authenticated using (is_visible or public.is_admin());
create policy "google_reviews: admin all" on public.google_reviews
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- site_content
create policy "site_content: public read" on public.site_content
  for select to anon, authenticated using (true);
create policy "site_content: admin all" on public.site_content
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------------
-- 8. Storage bucket "car-images" (public read, 2 MB per file, images only)
--     File path convention: {lister_id}/{car_id}/{uuid}.webp  and  {uuid}_thumb.webp
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('car-images', 'car-images', true, 2097152, array['image/webp','image/jpeg','image/png'])
on conflict (id) do update
  set public = true,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "car-images: staff read"   on storage.objects;
drop policy if exists "car-images: staff insert" on storage.objects;
drop policy if exists "car-images: staff update" on storage.objects;
drop policy if exists "car-images: staff delete" on storage.objects;

create policy "car-images: staff read" on storage.objects
  for select to authenticated
  using (bucket_id = 'car-images');

create policy "car-images: staff insert" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'car-images'
    and (
      ((storage.foldername(name))[1] = auth.uid()::text and public.is_active_lister())
      or public.is_admin()
    )
  );

create policy "car-images: staff update" on storage.objects
  for update to authenticated
  using (
    bucket_id = 'car-images'
    and (
      ((storage.foldername(name))[1] = auth.uid()::text and public.is_active_lister())
      or public.is_admin()
    )
  );

create policy "car-images: staff delete" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'car-images'
    and (
      ((storage.foldername(name))[1] = auth.uid()::text and public.is_active_lister())
      or public.is_admin()
    )
  );

-- ---------------------------------------------------------------------
-- 9. Seed data: UK makes and models
-- ---------------------------------------------------------------------
insert into public.makes (name, slug) values
  ('Ford', 'ford'),
  ('Vauxhall', 'vauxhall'),
  ('Volkswagen', 'volkswagen'),
  ('BMW', 'bmw'),
  ('Audi', 'audi'),
  ('Mercedes-Benz', 'mercedes-benz'),
  ('Toyota', 'toyota'),
  ('Honda', 'honda'),
  ('Nissan', 'nissan'),
  ('Kia', 'kia'),
  ('Hyundai', 'hyundai'),
  ('Peugeot', 'peugeot'),
  ('Renault', 'renault'),
  ('Citroen', 'citroen'),
  ('Skoda', 'skoda'),
  ('SEAT', 'seat'),
  ('Mini', 'mini'),
  ('Volvo', 'volvo'),
  ('Land Rover', 'land-rover'),
  ('Mazda', 'mazda'),
  ('Suzuki', 'suzuki'),
  ('Fiat', 'fiat'),
  ('Jaguar', 'jaguar'),
  ('Dacia', 'dacia'),
  ('Mitsubishi', 'mitsubishi'),
  ('Lexus', 'lexus'),
  ('Alfa Romeo', 'alfa-romeo')
on conflict do nothing;

insert into public.models (make_id, name, slug)
select m.id, v.name, v.slug
from public.makes m
join (values
    ('ford', 'Fiesta', 'fiesta'),
    ('ford', 'Focus', 'focus'),
    ('ford', 'Puma', 'puma'),
    ('ford', 'Kuga', 'kuga'),
    ('ford', 'EcoSport', 'ecosport'),
    ('ford', 'Mondeo', 'mondeo'),
    ('ford', 'Ka', 'ka'),
    ('ford', 'C-Max', 'c-max'),
    ('ford', 'S-Max', 's-max'),
    ('ford', 'Galaxy', 'galaxy'),
    ('ford', 'Transit Connect', 'transit-connect'),
    ('ford', 'Ranger', 'ranger'),
    ('ford', 'Mustang', 'mustang'),
    ('vauxhall', 'Corsa', 'corsa'),
    ('vauxhall', 'Astra', 'astra'),
    ('vauxhall', 'Insignia', 'insignia'),
    ('vauxhall', 'Mokka', 'mokka'),
    ('vauxhall', 'Crossland', 'crossland'),
    ('vauxhall', 'Grandland', 'grandland'),
    ('vauxhall', 'Zafira', 'zafira'),
    ('vauxhall', 'Adam', 'adam'),
    ('vauxhall', 'Meriva', 'meriva'),
    ('vauxhall', 'Viva', 'viva'),
    ('vauxhall', 'Vivaro', 'vivaro'),
    ('volkswagen', 'Polo', 'polo'),
    ('volkswagen', 'Golf', 'golf'),
    ('volkswagen', 'Passat', 'passat'),
    ('volkswagen', 'Tiguan', 'tiguan'),
    ('volkswagen', 'T-Roc', 't-roc'),
    ('volkswagen', 'Up', 'up'),
    ('volkswagen', 'Touran', 'touran'),
    ('volkswagen', 'Caddy', 'caddy'),
    ('volkswagen', 'Beetle', 'beetle'),
    ('volkswagen', 'Scirocco', 'scirocco'),
    ('volkswagen', 'Arteon', 'arteon'),
    ('volkswagen', 'Sharan', 'sharan'),
    ('volkswagen', 'Transporter', 'transporter'),
    ('bmw', '1 Series', '1-series'),
    ('bmw', '2 Series', '2-series'),
    ('bmw', '3 Series', '3-series'),
    ('bmw', '4 Series', '4-series'),
    ('bmw', '5 Series', '5-series'),
    ('bmw', 'X1', 'x1'),
    ('bmw', 'X3', 'x3'),
    ('bmw', 'X5', 'x5'),
    ('bmw', 'i3', 'i3'),
    ('audi', 'A1', 'a1'),
    ('audi', 'A3', 'a3'),
    ('audi', 'A4', 'a4'),
    ('audi', 'A5', 'a5'),
    ('audi', 'A6', 'a6'),
    ('audi', 'Q2', 'q2'),
    ('audi', 'Q3', 'q3'),
    ('audi', 'Q5', 'q5'),
    ('audi', 'Q7', 'q7'),
    ('audi', 'TT', 'tt'),
    ('mercedes-benz', 'A-Class', 'a-class'),
    ('mercedes-benz', 'B-Class', 'b-class'),
    ('mercedes-benz', 'C-Class', 'c-class'),
    ('mercedes-benz', 'E-Class', 'e-class'),
    ('mercedes-benz', 'CLA', 'cla'),
    ('mercedes-benz', 'GLA', 'gla'),
    ('mercedes-benz', 'GLC', 'glc'),
    ('mercedes-benz', 'Vito', 'vito'),
    ('mercedes-benz', 'Sprinter', 'sprinter'),
    ('toyota', 'Yaris', 'yaris'),
    ('toyota', 'Aygo', 'aygo'),
    ('toyota', 'Auris', 'auris'),
    ('toyota', 'Corolla', 'corolla'),
    ('toyota', 'C-HR', 'c-hr'),
    ('toyota', 'RAV4', 'rav4'),
    ('toyota', 'Prius', 'prius'),
    ('toyota', 'Avensis', 'avensis'),
    ('toyota', 'Hilux', 'hilux'),
    ('toyota', 'Land Cruiser', 'land-cruiser'),
    ('toyota', 'Verso', 'verso'),
    ('honda', 'Jazz', 'jazz'),
    ('honda', 'Civic', 'civic'),
    ('honda', 'CR-V', 'cr-v'),
    ('honda', 'HR-V', 'hr-v'),
    ('honda', 'Accord', 'accord'),
    ('honda', 'Insight', 'insight'),
    ('nissan', 'Micra', 'micra'),
    ('nissan', 'Juke', 'juke'),
    ('nissan', 'Qashqai', 'qashqai'),
    ('nissan', 'X-Trail', 'x-trail'),
    ('nissan', 'Note', 'note'),
    ('nissan', 'Leaf', 'leaf'),
    ('nissan', 'Pulsar', 'pulsar'),
    ('kia', 'Picanto', 'picanto'),
    ('kia', 'Rio', 'rio'),
    ('kia', 'Ceed', 'ceed'),
    ('kia', 'Sportage', 'sportage'),
    ('kia', 'Sorento', 'sorento'),
    ('kia', 'Niro', 'niro'),
    ('kia', 'Stonic', 'stonic'),
    ('kia', 'Soul', 'soul'),
    ('hyundai', 'i10', 'i10'),
    ('hyundai', 'i20', 'i20'),
    ('hyundai', 'i30', 'i30'),
    ('hyundai', 'Tucson', 'tucson'),
    ('hyundai', 'Kona', 'kona'),
    ('hyundai', 'Santa Fe', 'santa-fe'),
    ('hyundai', 'ix35', 'ix35'),
    ('peugeot', '107', '107'),
    ('peugeot', '108', '108'),
    ('peugeot', '208', '208'),
    ('peugeot', '308', '308'),
    ('peugeot', '2008', '2008'),
    ('peugeot', '3008', '3008'),
    ('peugeot', '5008', '5008'),
    ('peugeot', 'Partner', 'partner'),
    ('peugeot', 'Rifter', 'rifter'),
    ('renault', 'Clio', 'clio'),
    ('renault', 'Captur', 'captur'),
    ('renault', 'Megane', 'megane'),
    ('renault', 'Twingo', 'twingo'),
    ('renault', 'Kadjar', 'kadjar'),
    ('renault', 'Scenic', 'scenic'),
    ('renault', 'Zoe', 'zoe'),
    ('citroen', 'C1', 'c1'),
    ('citroen', 'C3', 'c3'),
    ('citroen', 'C4', 'c4'),
    ('citroen', 'C4 Picasso', 'c4-picasso'),
    ('citroen', 'Berlingo', 'berlingo'),
    ('citroen', 'DS3', 'ds3'),
    ('skoda', 'Fabia', 'fabia'),
    ('skoda', 'Octavia', 'octavia'),
    ('skoda', 'Superb', 'superb'),
    ('skoda', 'Yeti', 'yeti'),
    ('skoda', 'Kodiaq', 'kodiaq'),
    ('skoda', 'Karoq', 'karoq'),
    ('skoda', 'Citigo', 'citigo'),
    ('seat', 'Ibiza', 'ibiza'),
    ('seat', 'Leon', 'leon'),
    ('seat', 'Ateca', 'ateca'),
    ('seat', 'Arona', 'arona'),
    ('seat', 'Mii', 'mii'),
    ('mini', 'Hatch', 'hatch'),
    ('mini', 'Clubman', 'clubman'),
    ('mini', 'Countryman', 'countryman'),
    ('mini', 'Convertible', 'convertible'),
    ('volvo', 'V40', 'v40'),
    ('volvo', 'V60', 'v60'),
    ('volvo', 'XC40', 'xc40'),
    ('volvo', 'XC60', 'xc60'),
    ('volvo', 'S60', 's60'),
    ('volvo', 'XC90', 'xc90'),
    ('land-rover', 'Defender', 'defender'),
    ('land-rover', 'Discovery', 'discovery'),
    ('land-rover', 'Discovery Sport', 'discovery-sport'),
    ('land-rover', 'Freelander', 'freelander'),
    ('land-rover', 'Range Rover Evoque', 'range-rover-evoque'),
    ('land-rover', 'Range Rover Sport', 'range-rover-sport'),
    ('mazda', 'Mazda2', 'mazda2'),
    ('mazda', 'Mazda3', 'mazda3'),
    ('mazda', 'Mazda6', 'mazda6'),
    ('mazda', 'CX-3', 'cx-3'),
    ('mazda', 'CX-5', 'cx-5'),
    ('mazda', 'MX-5', 'mx-5'),
    ('suzuki', 'Swift', 'swift'),
    ('suzuki', 'Vitara', 'vitara'),
    ('suzuki', 'Ignis', 'ignis'),
    ('suzuki', 'Jimny', 'jimny'),
    ('suzuki', 'SX4 S-Cross', 'sx4-s-cross'),
    ('suzuki', 'Celerio', 'celerio'),
    ('fiat', '500', '500'),
    ('fiat', 'Panda', 'panda'),
    ('fiat', 'Tipo', 'tipo'),
    ('fiat', '500X', '500x'),
    ('fiat', 'Punto', 'punto'),
    ('jaguar', 'XE', 'xe'),
    ('jaguar', 'XF', 'xf'),
    ('jaguar', 'F-Pace', 'f-pace'),
    ('jaguar', 'E-Pace', 'e-pace'),
    ('dacia', 'Sandero', 'sandero'),
    ('dacia', 'Duster', 'duster'),
    ('dacia', 'Logan', 'logan'),
    ('mitsubishi', 'Outlander', 'outlander'),
    ('mitsubishi', 'ASX', 'asx'),
    ('mitsubishi', 'L200', 'l200'),
    ('lexus', 'CT', 'ct'),
    ('lexus', 'IS', 'is'),
    ('lexus', 'NX', 'nx'),
    ('lexus', 'RX', 'rx'),
    ('alfa-romeo', 'Giulietta', 'giulietta'),
    ('alfa-romeo', 'MiTo', 'mito'),
    ('alfa-romeo', 'Giulia', 'giulia')
) as v(make_slug, name, slug) on v.make_slug = m.slug
on conflict do nothing;

-- ---------------------------------------------------------------------
-- 10. Seed data: editable website text
-- ---------------------------------------------------------------------
insert into public.site_content (key, value, label, group_name, input_type, sort_order) values
  ('site_name', 'AB Performance', 'Business name', 'Brand', 'text', 10),
  ('site_tagline', 'Buy • Sell • Trade', 'Tagline', 'Brand', 'text', 20),
  ('seo_title', 'AB Performance | Used Performance Cars: Buy, Sell, Trade', 'Browser title', 'SEO', 'text', 30),
  ('seo_description', 'Browse used performance cars at AB Performance. Buy, sell or part-exchange your car, with finance available through Zuto and CarMoney. Rated 5 stars on Google.', 'Search engine description', 'SEO', 'textarea', 40),
  ('contact_phone', '+447700900123', 'Sales phone (with country code)', 'Contact', 'text', 50),
  ('contact_whatsapp', '+447700900456', 'WhatsApp number (with country code)', 'Contact', 'text', 60),
  ('contact_email', 'hello@abperformance.example', 'Email', 'Contact', 'text', 70),
  ('contact_address', 'Unit 4, Example Business Park
Leeds
LS1 1AA', 'Address', 'Contact', 'textarea', 80),
  ('contact_hours', 'Monday to Saturday: 9am to 6pm
Sunday: 10am to 4pm', 'Opening hours', 'Contact', 'textarea', 90),
  ('contact_map_url', 'https://share.google/OESH4yJwifxZHXJSv', 'Google Maps link', 'Contact', 'text', 100),
  ('nav_cta_button', 'Get finance', 'Header button', 'Navigation', 'text', 110),
  ('home_hero_title', 'Performance cars. Buy, sell or trade.', 'Hero headline', 'Home - Hero', 'text', 120),
  ('home_hero_subtitle', 'Browse our current stock, part-exchange your car, or spread the cost with finance through Zuto or CarMoney.', 'Hero text', 'Home - Hero', 'textarea', 130),
  ('home_hero_cta_primary', 'Browse cars', 'Hero main button', 'Home - Hero', 'text', 140),
  ('home_hero_cta_secondary', 'Finance options', 'Hero second button', 'Home - Hero', 'text', 150),
  ('home_search_button', 'Search cars', 'Search button', 'Home - Hero', 'text', 160),
  ('home_perk1_title', 'Finance available', 'Perk 1 title', 'Home - Perks', 'text', 170),
  ('home_perk1_text', 'Spread the cost through Zuto or CarMoney.', 'Perk 1 text', 'Home - Perks', 'text', 180),
  ('home_perk2_title', 'Rated 5 stars', 'Perk 2 title', 'Home - Perks', 'text', 190),
  ('home_perk2_text', 'See what our customers say on Google.', 'Perk 2 text', 'Home - Perks', 'text', 200),
  ('home_perk3_title', 'Part-exchange welcome', 'Perk 3 title', 'Home - Perks', 'text', 210),
  ('home_perk3_text', 'Trade in your current car against your next one.', 'Perk 3 text', 'Home - Perks', 'text', 220),
  ('home_perk4_title', 'Sell your car', 'Perk 4 title', 'Home - Perks', 'text', 230),
  ('home_perk4_text', 'Tell us about your car and we will get back to you.', 'Perk 4 text', 'Home - Perks', 'text', 240),
  ('home_finance_title', 'Finance through Zuto or CarMoney', 'Finance section title', 'Home - Finance', 'text', 250),
  ('home_finance_text', 'Apply online with the partner you prefer. Terms depend on your circumstances and are subject to status.', 'Finance section text', 'Home - Finance', 'textarea', 260),
  ('home_finance_cta', 'Explore finance', 'Finance section button', 'Home - Finance', 'text', 270),
  ('home_featured_title', 'Featured cars', 'Featured title', 'Home - Cars', 'text', 280),
  ('home_featured_subtitle', 'Hand-picked from our stock', 'Featured subtitle', 'Home - Cars', 'text', 290),
  ('home_budget_title', 'Shop by budget', 'Monthly budget title', 'Home - Cars', 'text', 300),
  ('home_budget_subtitle', 'Browse by cash price', 'Monthly budget subtitle', 'Home - Cars', 'text', 310),
  ('home_bodies_title', 'Shop by body type', 'Body type title', 'Home - Cars', 'text', 320),
  ('home_why_title', 'Why buy from AB Performance', 'Why us title', 'Home - Why us', 'text', 330),
  ('home_why1_title', 'Rated 5 stars', 'Reason 1 title', 'Home - Why us', 'text', 340),
  ('home_why1_text', 'Our customers rate us five stars on Google.', 'Reason 1 text', 'Home - Why us', 'textarea', 350),
  ('home_why2_title', 'Finance, your way', 'Reason 2 title', 'Home - Why us', 'text', 360),
  ('home_why2_text', 'Apply through Zuto or CarMoney, whichever suits you.', 'Reason 2 text', 'Home - Why us', 'textarea', 370),
  ('home_why3_title', 'Buy, sell or trade', 'Reason 3 title', 'Home - Why us', 'text', 380),
  ('home_why3_text', 'Part-exchange your car against the next one, or sell it to us.', 'Reason 3 text', 'Home - Why us', 'textarea', 390),
  ('home_why4_title', 'Full details on every car', 'Reason 4 title', 'Home - Why us', 'text', 400),
  ('home_why4_text', 'Photos, specification and history for every car we list.', 'Reason 4 text', 'Home - Why us', 'textarea', 410),
  ('home_cta_title', 'Looking for something specific?', 'Bottom banner title', 'Home - Call to action', 'text', 420),
  ('home_cta_text', 'Call or WhatsApp us and we will help you find it.', 'Bottom banner text', 'Home - Call to action', 'textarea', 430),
  ('cars_title', 'Used cars for sale', 'Cars page title', 'Cars page', 'text', 440),
  ('cars_subtitle', 'Search our current stock', 'Cars page subtitle', 'Cars page', 'text', 450),
  ('cars_empty_title', 'No cars match your search', 'No results title', 'Cars page', 'text', 460),
  ('cars_empty_text', 'Try removing a few filters or searching for a different make.', 'No results text', 'Cars page', 'textarea', 470),
  ('detail_contact_title', 'Interested in this car?', 'Contact box title', 'Car page', 'text', 480),
  ('detail_finance_title', 'Finance', 'Finance box title', 'Car page', 'text', 490),
  ('detail_included_text', 'Part-exchange welcome. Finance available through Zuto and CarMoney, subject to status.', 'Included with every car', 'Car page', 'textarea', 500),
  ('detail_disclaimer', 'Finance is subject to status and is provided by third-party lenders through our partners. The partner shows full terms before you apply.', 'Finance small print', 'Car page', 'textarea', 510),
  ('enquiry_title', 'Send us an enquiry', 'Enquiry form title', 'Enquiry form', 'text', 520),
  ('enquiry_text', 'Leave your details and we will get back to you.', 'Enquiry form text', 'Enquiry form', 'textarea', 530),
  ('enquiry_success_title', 'Enquiry sent', 'Enquiry sent title', 'Enquiry form', 'text', 540),
  ('enquiry_success_text', 'Thank you. A member of our team will contact you shortly.', 'Enquiry sent text', 'Enquiry form', 'textarea', 550),
  ('finance_title', 'Finance made easy', 'Finance page title', 'Finance page', 'text', 560),
  ('finance_subtitle', 'Apply online with Zuto or CarMoney. Choose your car, check your options, then collect.', 'Finance page subtitle', 'Finance page', 'textarea', 570),
  ('finance_example_title', 'Finance example', 'Example title', 'Finance page', 'text', 580),
  ('finance_how_title', 'How it works', 'How it works title', 'Finance page', 'text', 590),
  ('finance_step1_title', 'Choose your car', 'Step 1 title', 'Finance page', 'text', 600),
  ('finance_step1_text', 'Browse our stock and find the car you want.', 'Step 1 text', 'Finance page', 'textarea', 610),
  ('finance_step2_title', 'Check your options', 'Step 2 title', 'Finance page', 'text', 620),
  ('finance_step2_text', 'Apply online with Zuto or CarMoney, whichever you prefer.', 'Step 2 text', 'Finance page', 'textarea', 630),
  ('finance_step3_title', 'Confirm and collect', 'Step 3 title', 'Finance page', 'text', 640),
  ('finance_step3_text', 'Once your finance is agreed, we complete the sale and you drive away.', 'Step 3 text', 'Finance page', 'textarea', 650),
  ('finance_legal', 'Finance is subject to status and is provided by third-party lenders through our partners Zuto and CarMoney. Any monthly figure on this site is an estimate only. The partner shows the representative example and full terms before you apply.', 'Finance small print', 'Finance page', 'textarea', 660),
  ('about_title', 'About AB Performance', 'About title', 'About page', 'text', 670),
  ('about_body', 'AB Performance buys, sells and trades performance cars.

Browse our stock, part-exchange your current car, or arrange finance through Zuto or CarMoney.

Call or WhatsApp us and we will help you find the right car.', 'About text', 'About page', 'textarea', 680),
  ('contact_title', 'Contact us', 'Contact title', 'Contact page', 'text', 690),
  ('contact_text', 'Questions about a car or finance? Call, WhatsApp or send us a message.', 'Contact text', 'Contact page', 'textarea', 700),
  ('footer_about', 'Used performance cars. Buy, sell or trade. Finance through Zuto and CarMoney.', 'Footer text', 'Footer', 'textarea', 710),
  ('footer_copyright', '© {year} AB Performance. All rights reserved.', 'Copyright line', 'Footer', 'text', 720),
  ('lister_landing_title', 'Staff portal', 'Staff portal title', 'Staff portal', 'text', 730),
  ('lister_landing_text', 'AB Performance team: sign in to add and manage cars.', 'Staff portal text', 'Staff portal', 'textarea', 740),
  ('lister_landing_button', 'Staff sign in', 'Staff portal button', 'Staff portal', 'text', 750),
  ('finance_zuto_url', 'https://www.zuto.com/', 'Zuto link', 'Finance page', 'text', 662),
  ('finance_carmoney_url', 'https://www.carmoney.co.uk/', 'CarMoney link', 'Finance page', 'text', 664),
  ('finance_broker_text', 'Dummy text, replace in Admin > Website Text: AB Performance is a credit broker and not a lender. We work with Zuto and CarMoney and may receive a commission if you take out finance through them. Add the dealer''s authorisation wording here.', 'Credit broker statement (required wording)', 'Finance page', 'textarea', 666),
  ('reviews_rating', '5.0', 'Google rating', 'Reviews', 'text', 800),
  ('reviews_count', '50', 'Number of Google reviews (optional)', 'Reviews', 'text', 810),
  ('reviews_url', 'https://share.google/OESH4yJwifxZHXJSv', 'Link to your Google reviews', 'Reviews', 'text', 820),
  ('reviews_title', 'What our customers say', 'Reviews title', 'Reviews', 'text', 830),
  ('reviews_subtitle', 'Rated 5 stars on Google', 'Reviews subtitle', 'Reviews', 'text', 840),
  ('finance_estimator_show', 'yes', 'Show the payment estimator? (yes or no)', 'Finance page', 'text', 668),
  ('finance_estimator_apr', '14.9', 'Estimator: example APR % (0 to 30)', 'Finance page', 'text', 670),
  ('finance_estimator_deposit', '10', 'Estimator: starting deposit % (0 to 50)', 'Finance page', 'text', 672),
  ('finance_estimator_term', '48', 'Estimator: starting term in months (24, 36, 48 or 60)', 'Finance page', 'text', 674),
  ('sell_title', 'Sell or trade in your car', 'Sell page title', 'Sell page', 'text', 900),
  ('sell_subtitle', 'Tell us about your car and we will come back to you with a valuation. Part-exchange against any car in stock.', 'Sell page subtitle', 'Sell page', 'textarea', 910),
  ('sell_step1_title', 'Tell us about your car', 'Step 1 title', 'Sell page', 'text', 920),
  ('sell_step1_text', 'Enter your registration, mileage and a few details.', 'Step 1 text', 'Sell page', 'text', 930),
  ('sell_step2_title', 'Get your valuation', 'Step 2 title', 'Sell page', 'text', 940),
  ('sell_step2_text', 'We review your car and contact you with a price.', 'Step 2 text', 'Sell page', 'text', 950),
  ('sell_step3_title', 'Sell it, or trade it in', 'Step 3 title', 'Sell page', 'text', 960),
  ('sell_step3_text', 'Take the money, or put it towards your next car.', 'Step 3 text', 'Sell page', 'text', 970),
  ('sell_note', 'There is no obligation. We will contact you by phone or email.', 'Note under the steps', 'Sell page', 'text', 980),
  ('sell_form_title', 'Request a valuation', 'Form title', 'Sell page', 'text', 990),
  ('sell_form_text', 'It takes about a minute.', 'Form text', 'Sell page', 'text', 1000),
  ('sell_success_title', 'Thank you, we have your details', 'Thank you title', 'Sell page', 'text', 1010),
  ('sell_success_text', 'We will be in touch soon with your valuation. You can also send photos on WhatsApp to speed things up.', 'Thank you text', 'Sell page', 'textarea', 1020),
  ('home_door_buy_text', 'Browse performance cars with full photos, specs and finance options.', 'Buy tile text', 'Home page', 'text', 321),
  ('home_door_sell_text', 'Get a valuation for your car and sell it to us.', 'Sell tile text', 'Home page', 'text', 322),
  ('home_door_trade_text', 'Part-exchange your car against your next one.', 'Trade tile text', 'Home page', 'text', 323)
on conflict (key) do nothing;

-- Sample reviews so the website is not empty while it is being built. They are labelled "Sample".
-- Replace them with the client's real Google reviews in Admin > Google Reviews.
insert into public.google_reviews (author_name, rating, body, reviewed_on, sort_order) values
  ('Sample Customer 1', 5, 'Sample review. Great service from start to finish and the car was exactly as described. Replace with a real Google review.', 'Sample', 10),
  ('Sample Customer 2', 5, 'Sample review. Easy to deal with, honest advice and a smooth finance process. Replace with a real Google review.', 'Sample', 20),
  ('Sample Customer 3', 5, 'Sample review. Part-exchanged my old car and drove away in something much better. Replace with a real Google review.', 'Sample', 30);

