-- Profiles slice: one profile per auth user, minimum data.
-- No child name, no child birthdate, no exact address.
-- Own-profile access only; circle-member reads come later via a
-- security definer function, never open to all authenticated users.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  first_name text not null check (char_length(first_name) between 1 and 60),
  neighbourhood text not null check (char_length(neighbourhood) between 1 and 80),
  baby_age_band text not null check (
    baby_age_band in ('expecting', '0-3', '4-6', '7-12', '13-18')
  ),
  needs text[] not null default '{}',
  offers text[] not null default '{}',
  verification_status text not null default 'pending'
    check (verification_status in ('pending', 'verified', 'suspended')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "read own profile" on public.profiles;
create policy "read own profile"
  on public.profiles for select to authenticated
  using (id = auth.uid());

drop policy if exists "insert own profile" on public.profiles;
create policy "insert own profile"
  on public.profiles for insert to authenticated
  with check (id = auth.uid() and verification_status = 'pending');

drop policy if exists "update own profile" on public.profiles;
create policy "update own profile"
  on public.profiles for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- Column privileges: users can never set their own verification_status
-- or timestamps; those stay server/admin controlled.
revoke all on table public.profiles from anon, authenticated;
grant select on table public.profiles to authenticated;
grant insert (id, first_name, neighbourhood, baby_age_band, needs, offers)
  on table public.profiles to authenticated;
grant update (first_name, neighbourhood, baby_age_band, needs, offers)
  on table public.profiles to authenticated;
