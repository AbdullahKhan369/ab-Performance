-- Admins can own car listings too (not only listers).
-- Run this once in Supabase SQL Editor.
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
