# Supabase setup, do this once (AB Performance)

1. **Create a project** at supabase.com. Pick the **London** region (closest to UK buyers). Save the database password.
2. **Run the schema**: Dashboard > SQL Editor > New query > paste the whole `supabase/schema.sql` > Run. It creates the tables, security rules, the `car-images` storage bucket, UK makes and models, the editable website text and three sample Google reviews. Run it only once.
3. **Disable public sign-ups**: Authentication > Sign In / Providers > turn OFF "Allow new users to sign up". Staff accounts are created only by the admin from the admin panel.
4. **No emails are sent.** The admin creates confirmed accounts and shares the password. Do not enable custom SMTP.
5. **Copy the keys**: Project Settings > API. Put `Project URL`, the `anon public` key and the `service_role` key into `.env.local`, and later into your hosting provider's environment variables:
   ```
   NEXT_PUBLIC_SUPABASE_URL=...
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=...   # sb_publishable_..., from Settings > API Keys
   SUPABASE_SECRET_KEY=...                       # sb_secret_..., secret: never share it, never commit it
   NEXT_PUBLIC_SITE_URL=https://your-domain.com
   ```
6. **Create the first admin**: Authentication > Users > Add user > Create new user (email + password, tick "Auto Confirm User"). Then in the SQL Editor run this, with your own email:
   ```sql
   insert into public.profiles (id, role, full_name, email, is_active)
   select id, 'admin', 'Your Name', email, true
   from auth.users
   where lower(email) = lower('your-admin-email@example.com')
   on conflict (id) do update set role = 'admin', is_active = true;
   ```
   It works even if the user was created before the schema ran, and it ignores upper or lower case in the email. Run it again any time. Log in at `/admin/login`. From there you can create the other admins and staff (listers).
   **If login says "no profile yet" or "this is a staff account"**, run this to see what is wrong, then run the block above:
   ```sql
   select u.email as login_email, p.role, p.is_active
   from auth.users u left join public.profiles p on p.id = u.id;
   ```
   `role` empty means no profile row. `role = lister` means it was not made admin. Admin and staff logins are different pages: `/admin/login` and `/lister/login`.
7. **Optional demo cars**: after step 6, run `supabase/demo-cars.sql` in the SQL Editor. It adds 8 sample cars with illustrated placeholder photos so the site looks full for a demo. Delete them from Admin > Cars when real stock goes in.
8. **Quick checks** (SQL Editor):
   ```sql
   select role, email, is_active from public.profiles;   -- your admin shows role = admin
   select count(*) from public.makes;                    -- 27
   select count(*) from public.models;                   -- 188
   select count(*) from public.site_content;             -- about 103
   select count(*) from public.google_reviews;           -- 3 sample reviews (delete before launch)
   select * from storage.buckets where id = 'car-images';
   ```

## Plan limits to know about
- A **free** Supabase project is paused after about a week without activity, and Vercel's free Hobby plan is for non-commercial use. Choose paid plans before the client goes live.
- Photos are compressed in the browser (about 250 KB each, max 12 per car).
