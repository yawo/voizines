-- Le Cercle des Voisines, phase 2 schema.
-- Run in the Supabase SQL editor of an EU-region project.
-- Principle: minimum data. No child name, no child birthdate, no exact address.

create extension if not exists pgcrypto;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  first_name text not null,
  neighbourhood text not null,
  baby_age_band text not null check (
    baby_age_band in ('0-3', '4-6', '7-12', '13-18', 'expecting')
  ),
  needs text[] not null default '{}',
  offers text[] not null default '{}',
  verification_status text not null default 'pending'
    check (verification_status in ('pending', 'verified', 'suspended')),
  created_at timestamptz not null default now()
);

create table public.circles (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  neighbourhood text not null,
  created_at timestamptz not null default now()
);

create table public.circle_members (
  circle_id uuid not null references public.circles(id) on delete cascade,
  profile_id uuid not null references public.profiles(id) on delete cascade,
  role text not null default 'member' check (role in ('member', 'host')),
  joined_at timestamptz not null default now(),
  primary key (circle_id, profile_id)
);

create table public.rituals (
  id uuid primary key default gen_random_uuid(),
  circle_id uuid not null references public.circles(id) on delete cascade,
  title text not null,
  starts_at timestamptz not null,
  meeting_point text not null,
  plan_b text,
  host_id uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

create table public.rsvps (
  ritual_id uuid not null references public.rituals(id) on delete cascade,
  profile_id uuid not null references public.profiles(id) on delete cascade,
  answer text not null check (answer in ('yes', 'no')),
  felt_better text check (felt_better in ('yes', 'a_little', 'not_this_time')),
  primary key (ritual_id, profile_id)
);

create table public.help_posts (
  id uuid primary key default gen_random_uuid(),
  circle_id uuid not null references public.circles(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null check (kind in ('need', 'offer')),
  category text not null,
  body text not null check (char_length(body) <= 280),
  before_label text,
  expires_at timestamptz not null default (now() + interval '48 hours'),
  created_at timestamptz not null default now()
);

create table public.help_responses (
  id uuid primary key default gen_random_uuid(),
  help_post_id uuid not null references public.help_posts(id) on delete cascade,
  responder_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (help_post_id, responder_id)
);

create table public.thanks (
  id uuid primary key default gen_random_uuid(),
  from_id uuid not null references public.profiles(id) on delete cascade,
  to_id uuid not null references public.profiles(id) on delete cascade,
  message text check (char_length(message) <= 200),
  created_at timestamptz not null default now()
);

create table public.circle_posts (
  id uuid primary key default gen_random_uuid(),
  circle_id uuid not null references public.circles(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  post_type text not null check (post_type in ('question', 'bon_plan', 'mot_du_jour')),
  body text not null check (char_length(body) <= 500),
  expires_at timestamptz not null default (now() + interval '7 days'),
  created_at timestamptz not null default now()
);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  reported_id uuid references public.profiles(id) on delete set null,
  reason text not null,
  status text not null default 'open' check (status in ('open', 'reviewed', 'closed')),
  created_at timestamptz not null default now()
);

create table public.blocks (
  blocker_id uuid not null references public.profiles(id) on delete cascade,
  blocked_id uuid not null references public.profiles(id) on delete cascade,
  primary key (blocker_id, blocked_id)
);

create table public.waitlist (
  id uuid primary key default gen_random_uuid(),
  first_name text not null,
  neighbourhood text not null,
  baby_age_band text not null,
  contact text not null,
  created_at timestamptz not null default now()
);

create or replace function public.is_circle_member(target_circle uuid)
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from public.circle_members
    where circle_id = target_circle and profile_id = auth.uid()
  );
$$;

alter table public.profiles enable row level security;
alter table public.circles enable row level security;
alter table public.circle_members enable row level security;
alter table public.rituals enable row level security;
alter table public.rsvps enable row level security;
alter table public.help_posts enable row level security;
alter table public.help_responses enable row level security;
alter table public.thanks enable row level security;
alter table public.circle_posts enable row level security;
alter table public.reports enable row level security;
alter table public.blocks enable row level security;
alter table public.waitlist enable row level security;

create policy "read own profile" on public.profiles
  for select using (id = auth.uid());
create policy "update own profile" on public.profiles
  for update using (id = auth.uid());
create policy "insert own profile" on public.profiles
  for insert with check (id = auth.uid());

-- TODO phase 2: allow reading profiles of members of my circle only,
-- via a security definer function, and test it with two real accounts.
-- Do not open profiles to all authenticated users.

create policy "members read their circle" on public.circles
  for select using (public.is_circle_member(id));
create policy "members read membership" on public.circle_members
  for select using (public.is_circle_member(circle_id));

create policy "members read rituals" on public.rituals
  for select using (public.is_circle_member(circle_id));
create policy "members read rsvps" on public.rsvps
  for select using (
    exists (
      select 1 from public.rituals r
      where r.id = ritual_id and public.is_circle_member(r.circle_id)
    )
  );
create policy "own rsvp write" on public.rsvps
  for all using (profile_id = auth.uid()) with check (profile_id = auth.uid());

create policy "members read live help posts" on public.help_posts
  for select using (
    public.is_circle_member(circle_id) and expires_at > now()
  );
create policy "members create help posts" on public.help_posts
  for insert with check (
    author_id = auth.uid() and public.is_circle_member(circle_id)
  );
create policy "author updates help post" on public.help_posts
  for update using (author_id = auth.uid());
create policy "author deletes help post" on public.help_posts
  for delete using (author_id = auth.uid());

create policy "respond to help" on public.help_responses
  for insert with check (responder_id = auth.uid());
create policy "read own help responses" on public.help_responses
  for select using (responder_id = auth.uid());

create policy "send thanks" on public.thanks
  for insert with check (from_id = auth.uid());
create policy "read thanks about me" on public.thanks
  for select using (to_id = auth.uid() or from_id = auth.uid());

create policy "members read live circle posts" on public.circle_posts
  for select using (
    public.is_circle_member(circle_id) and expires_at > now()
  );
create policy "members create circle posts" on public.circle_posts
  for insert with check (
    author_id = auth.uid() and public.is_circle_member(circle_id)
  );

create policy "create report" on public.reports
  for insert with check (reporter_id = auth.uid());
create policy "own blocks" on public.blocks
  for all using (blocker_id = auth.uid()) with check (blocker_id = auth.uid());

-- Waitlist inserts should go through a server endpoint or a narrow
-- anon insert policy with rate limiting. No public select, ever.
