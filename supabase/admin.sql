-- Admin concierge additions. Run AFTER supabase/schema.sql.
-- Security rule: admin role is set by hand in the SQL editor only.
-- Never expose a way for the mobile app to grant itself admin.

alter table public.profiles
  add column if not exists role text not null default 'member'
  check (role in ('member', 'host', 'admin'));

alter table public.waitlist
  add column if not exists status text not null default 'waiting'
  check (status in ('waiting', 'invited', 'placed', 'declined')),
  add column if not exists source text,
  add column if not exists verified boolean not null default false;

create table if not exists public.admin_actions (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid not null references public.profiles(id),
  action text not null,
  target_type text not null,
  target_id uuid,
  details jsonb not null default '{}',
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

alter table public.admin_actions enable row level security;

create policy "admin reads waitlist" on public.waitlist
  for select using (public.is_admin());
create policy "admin updates waitlist" on public.waitlist
  for update using (public.is_admin());
create policy "admin creates circles" on public.circles
  for insert with check (public.is_admin());
create policy "admin updates circles" on public.circles
  for update using (public.is_admin());
create policy "admin manages membership" on public.circle_members
  for all using (public.is_admin()) with check (public.is_admin());
create policy "admin reads profiles" on public.profiles
  for select using (public.is_admin());
create policy "admin reads reports" on public.reports
  for select using (public.is_admin());
create policy "admin updates reports" on public.reports
  for update using (public.is_admin());
create policy "admin reads actions" on public.admin_actions
  for select using (public.is_admin());
create policy "admin writes own actions" on public.admin_actions
  for insert with check (public.is_admin() and admin_id = auth.uid());

-- Grant yourself admin once, manually, after your first login:
-- update public.profiles set role = 'admin' where id = '<your auth user id>';
