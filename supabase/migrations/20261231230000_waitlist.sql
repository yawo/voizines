-- Test slice 1: public waitlist. Anon may INSERT, never read.
create extension if not exists pgcrypto;

create table if not exists public.waitlist (
  id uuid primary key default gen_random_uuid(),
  first_name text not null check (char_length(first_name) between 1 and 60),
  neighbourhood text not null check (char_length(neighbourhood) between 1 and 80),
  baby_age_band text not null check (baby_age_band in ('expecting','0-3','4-6','7-12','13-18')),
  contact text not null check (char_length(contact) between 5 and 120),
  source text,
  invitation_code text,
  consent_at timestamptz not null,
  status text not null default 'waiting' check (status in ('waiting','invited','placed','declined')),
  verified boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.waitlist enable row level security;

drop policy if exists "public can join waitlist" on public.waitlist;
create policy "public can join waitlist"
  on public.waitlist for insert to anon
  with check (status = 'waiting' and verified = false and consent_at is not null);

revoke all on table public.waitlist from anon, authenticated;
grant insert on table public.waitlist to anon;
