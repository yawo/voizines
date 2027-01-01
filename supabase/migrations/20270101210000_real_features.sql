-- Real features: circles, rituals, ateliers, entraide, thanks, safety.
-- Idempotent. Authenticated only. Circle data is readable only by members
-- of that circle (security-definer helper avoids RLS recursion).
-- No child name/photo, no exact home address, no precise geolocation.
create extension if not exists pgcrypto;

create table if not exists public.circles (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 80),
  neighbourhood text not null check (char_length(neighbourhood) between 1 and 80),
  invite_code text not null unique
    default upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8)),
  created_by uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.circle_members (
  circle_id uuid not null references public.circles(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'member' check (role in ('host', 'member')),
  joined_at timestamptz not null default now(),
  primary key (circle_id, user_id)
);

create table if not exists public.rituals (
  id uuid primary key default gen_random_uuid(),
  circle_id uuid not null references public.circles(id) on delete cascade,
  created_by uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  when_label text not null check (char_length(when_label) between 1 and 80),
  starts_at timestamptz,
  meeting_point text not null check (char_length(meeting_point) between 1 and 160),
  duration_label text,
  plan_b text,
  note text,
  created_at timestamptz not null default now()
);

create table if not exists public.rsvps (
  ritual_id uuid not null references public.rituals(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  status text not null check (status in ('yes', 'no')),
  felt text check (felt in ('oui', 'un_peu', 'pas_cette_fois')),
  updated_at timestamptz not null default now(),
  primary key (ritual_id, user_id)
);

create table if not exists public.ateliers (
  id uuid primary key default gen_random_uuid(),
  circle_id uuid not null references public.circles(id) on delete cascade,
  created_by uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  when_label text not null check (char_length(when_label) between 1 and 80),
  starts_at timestamptz,
  place text not null check (char_length(place) between 1 and 160),
  price_label text,
  capacity int check (capacity is null or capacity between 1 and 100),
  note text,
  created_at timestamptz not null default now()
);

create table if not exists public.bookings (
  atelier_id uuid not null references public.ateliers(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'booked' check (status in ('booked', 'cancelled')),
  updated_at timestamptz not null default now(),
  primary key (atelier_id, user_id)
);

create table if not exists public.help_posts (
  id uuid primary key default gen_random_uuid(),
  circle_id uuid not null references public.circles(id) on delete cascade,
  author_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('need', 'offer')),
  category text not null default 'Entraide',
  body text not null check (char_length(body) between 1 and 500),
  before_label text,
  status text not null default 'open' check (status in ('open', 'closed')),
  expires_at timestamptz not null default (now() + interval '48 hours'),
  created_at timestamptz not null default now()
);

create table if not exists public.help_responses (
  id uuid primary key default gen_random_uuid(),
  help_post_id uuid not null references public.help_posts(id) on delete cascade,
  responder_id uuid not null references auth.users(id) on delete cascade,
  message text,
  status text not null default 'offered'
    check (status in ('offered', 'accepted', 'done', 'withdrawn')),
  created_at timestamptz not null default now(),
  unique (help_post_id, responder_id)
);

create table if not exists public.thanks (
  id uuid primary key default gen_random_uuid(),
  circle_id uuid not null references public.circles(id) on delete cascade,
  from_user uuid not null references auth.users(id) on delete cascade,
  to_user uuid not null references auth.users(id) on delete cascade,
  help_post_id uuid references public.help_posts(id) on delete set null,
  message text not null check (char_length(message) between 1 and 300),
  created_at timestamptz not null default now(),
  check (from_user <> to_user)
);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references auth.users(id) on delete cascade,
  reported_user_id uuid references auth.users(id) on delete set null,
  context_type text not null default 'profile',
  context_id uuid,
  reason text not null check (char_length(reason) between 1 and 500),
  status text not null default 'open' check (status in ('open', 'reviewed', 'closed')),
  created_at timestamptz not null default now()
);

create table if not exists public.blocks (
  blocker_id uuid not null references auth.users(id) on delete cascade,
  blocked_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);

create index if not exists circle_members_user_idx on public.circle_members(user_id);
create index if not exists rituals_circle_idx on public.rituals(circle_id, created_at desc);
create index if not exists ateliers_circle_idx on public.ateliers(circle_id, created_at desc);
create index if not exists help_posts_circle_idx on public.help_posts(circle_id, status, expires_at);
create index if not exists thanks_circle_idx on public.thanks(circle_id, created_at desc);

-- Membership helpers (security definer: bypass RLS, no recursion).
create or replace function public.is_circle_member(p_circle_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.circle_members
    where circle_id = p_circle_id and user_id = auth.uid()
  );
$$;

create or replace function public.shares_circle(p_other uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1
    from public.circle_members me
    join public.circle_members them on them.circle_id = me.circle_id
    where me.user_id = auth.uid() and them.user_id = p_other
  );
$$;

-- Create a circle and become its host, atomically.
create or replace function public.create_circle(p_name text, p_neighbourhood text)
returns public.circles language plpgsql security definer set search_path = public as $$
declare v_circle public.circles;
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  insert into public.circles (name, neighbourhood, created_by)
  values (trim(p_name), trim(p_neighbourhood), auth.uid())
  returning * into v_circle;
  insert into public.circle_members (circle_id, user_id, role)
  values (v_circle.id, auth.uid(), 'host')
  on conflict do nothing;
  return v_circle;
end;
$$;

-- Join by invite code (the code is the gate; no public circle listing).
create or replace function public.join_circle_by_code(p_code text)
returns public.circles language plpgsql security definer set search_path = public as $$
declare v_circle public.circles;
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  select * into v_circle from public.circles
  where invite_code = upper(trim(p_code));
  if not found then raise exception 'invite code not found'; end if;
  insert into public.circle_members (circle_id, user_id, role)
  values (v_circle.id, auth.uid(), 'member')
  on conflict do nothing;
  return v_circle;
end;
$$;

revoke all on function public.create_circle(text, text) from anon;
revoke all on function public.join_circle_by_code(text) from anon;
grant execute on function public.create_circle(text, text) to authenticated;
grant execute on function public.join_circle_by_code(text) to authenticated;

alter table public.circles enable row level security;
alter table public.circle_members enable row level security;
alter table public.rituals enable row level security;
alter table public.rsvps enable row level security;
alter table public.ateliers enable row level security;
alter table public.bookings enable row level security;
alter table public.help_posts enable row level security;
alter table public.help_responses enable row level security;
alter table public.thanks enable row level security;
alter table public.reports enable row level security;
alter table public.blocks enable row level security;

-- circles
drop policy if exists "members read circle" on public.circles;
create policy "members read circle" on public.circles for select to authenticated
  using (created_by = auth.uid() or public.is_circle_member(id));
drop policy if exists "creator inserts circle" on public.circles;
create policy "creator inserts circle" on public.circles for insert to authenticated
  with check (created_by = auth.uid());
drop policy if exists "creator updates circle" on public.circles;
create policy "creator updates circle" on public.circles for update to authenticated
  using (created_by = auth.uid()) with check (created_by = auth.uid());
drop policy if exists "creator deletes circle" on public.circles;
create policy "creator deletes circle" on public.circles for delete to authenticated
  using (created_by = auth.uid());

-- circle_members: co-members visible; direct insert only for the creator
-- (joining goes through join_circle_by_code).
drop policy if exists "members read membership" on public.circle_members;
create policy "members read membership" on public.circle_members for select to authenticated
  using (user_id = auth.uid() or public.is_circle_member(circle_id));
drop policy if exists "creator adds self" on public.circle_members;
create policy "creator adds self" on public.circle_members for insert to authenticated
  with check (
    user_id = auth.uid()
    and exists (select 1 from public.circles c
                where c.id = circle_id and c.created_by = auth.uid())
  );
drop policy if exists "leave circle" on public.circle_members;
create policy "leave circle" on public.circle_members for delete to authenticated
  using (user_id = auth.uid());

-- rituals / ateliers / help_posts: members read, creator manages.
drop policy if exists "members read rituals" on public.rituals;
create policy "members read rituals" on public.rituals for select to authenticated
  using (public.is_circle_member(circle_id));
drop policy if exists "members create rituals" on public.rituals;
create policy "members create rituals" on public.rituals for insert to authenticated
  with check (created_by = auth.uid() and public.is_circle_member(circle_id));
drop policy if exists "creator manages rituals" on public.rituals;
create policy "creator manages rituals" on public.rituals for update to authenticated
  using (created_by = auth.uid()) with check (created_by = auth.uid());
drop policy if exists "creator deletes rituals" on public.rituals;
create policy "creator deletes rituals" on public.rituals for delete to authenticated
  using (created_by = auth.uid());

drop policy if exists "members read ateliers" on public.ateliers;
create policy "members read ateliers" on public.ateliers for select to authenticated
  using (public.is_circle_member(circle_id));
drop policy if exists "members create ateliers" on public.ateliers;
create policy "members create ateliers" on public.ateliers for insert to authenticated
  with check (created_by = auth.uid() and public.is_circle_member(circle_id));
drop policy if exists "creator manages ateliers" on public.ateliers;
create policy "creator manages ateliers" on public.ateliers for update to authenticated
  using (created_by = auth.uid()) with check (created_by = auth.uid());
drop policy if exists "creator deletes ateliers" on public.ateliers;
create policy "creator deletes ateliers" on public.ateliers for delete to authenticated
  using (created_by = auth.uid());

drop policy if exists "members read help" on public.help_posts;
create policy "members read help" on public.help_posts for select to authenticated
  using (public.is_circle_member(circle_id));
drop policy if exists "members create help" on public.help_posts;
create policy "members create help" on public.help_posts for insert to authenticated
  with check (author_id = auth.uid() and public.is_circle_member(circle_id));
drop policy if exists "author manages help" on public.help_posts;
create policy "author manages help" on public.help_posts for update to authenticated
  using (author_id = auth.uid()) with check (author_id = auth.uid());
drop policy if exists "author deletes help" on public.help_posts;
create policy "author deletes help" on public.help_posts for delete to authenticated
  using (author_id = auth.uid());

-- rsvps / bookings: circle members see who comes; own row managed by self.
drop policy if exists "members read rsvps" on public.rsvps;
create policy "members read rsvps" on public.rsvps for select to authenticated
  using (exists (select 1 from public.rituals r
                 where r.id = ritual_id and public.is_circle_member(r.circle_id)));
drop policy if exists "own rsvp insert" on public.rsvps;
create policy "own rsvp insert" on public.rsvps for insert to authenticated
  with check (user_id = auth.uid() and exists (
    select 1 from public.rituals r
    where r.id = ritual_id and public.is_circle_member(r.circle_id)));
drop policy if exists "own rsvp update" on public.rsvps;
create policy "own rsvp update" on public.rsvps for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "own rsvp delete" on public.rsvps;
create policy "own rsvp delete" on public.rsvps for delete to authenticated
  using (user_id = auth.uid());

drop policy if exists "members read bookings" on public.bookings;
create policy "members read bookings" on public.bookings for select to authenticated
  using (exists (select 1 from public.ateliers a
                 where a.id = atelier_id and public.is_circle_member(a.circle_id)));
drop policy if exists "own booking insert" on public.bookings;
create policy "own booking insert" on public.bookings for insert to authenticated
  with check (user_id = auth.uid() and exists (
    select 1 from public.ateliers a
    where a.id = atelier_id and public.is_circle_member(a.circle_id)));
drop policy if exists "own booking update" on public.bookings;
create policy "own booking update" on public.bookings for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "own booking delete" on public.bookings;
create policy "own booking delete" on public.bookings for delete to authenticated
  using (user_id = auth.uid());

-- help_responses
drop policy if exists "members read responses" on public.help_responses;
create policy "members read responses" on public.help_responses for select to authenticated
  using (exists (select 1 from public.help_posts h
                 where h.id = help_post_id and public.is_circle_member(h.circle_id)));
drop policy if exists "members respond" on public.help_responses;
create policy "members respond" on public.help_responses for insert to authenticated
  with check (responder_id = auth.uid() and exists (
    select 1 from public.help_posts h
    where h.id = help_post_id and public.is_circle_member(h.circle_id)));
drop policy if exists "responder manages response" on public.help_responses;
create policy "responder manages response" on public.help_responses for update to authenticated
  using (responder_id = auth.uid()) with check (responder_id = auth.uid());
drop policy if exists "responder deletes response" on public.help_responses;
create policy "responder deletes response" on public.help_responses for delete to authenticated
  using (responder_id = auth.uid());

-- thanks
drop policy if exists "members read thanks" on public.thanks;
create policy "members read thanks" on public.thanks for select to authenticated
  using (public.is_circle_member(circle_id));
drop policy if exists "members send thanks" on public.thanks;
create policy "members send thanks" on public.thanks for insert to authenticated
  with check (from_user = auth.uid() and public.is_circle_member(circle_id));
drop policy if exists "sender deletes thanks" on public.thanks;
create policy "sender deletes thanks" on public.thanks for delete to authenticated
  using (from_user = auth.uid());

-- reports / blocks: private to the actor.
drop policy if exists "own reports read" on public.reports;
create policy "own reports read" on public.reports for select to authenticated
  using (reporter_id = auth.uid());
drop policy if exists "own reports insert" on public.reports;
create policy "own reports insert" on public.reports for insert to authenticated
  with check (reporter_id = auth.uid());

drop policy if exists "own blocks" on public.blocks;
create policy "own blocks" on public.blocks for all to authenticated
  using (blocker_id = auth.uid()) with check (blocker_id = auth.uid());

-- Profiles of co-members become readable inside the circle only.
drop policy if exists "circle members read profiles" on public.profiles;
create policy "circle members read profiles"
  on public.profiles for select to authenticated
  using (public.shares_circle(id));

revoke all on public.circles, public.circle_members, public.rituals,
  public.rsvps, public.ateliers, public.bookings, public.help_posts,
  public.help_responses, public.thanks, public.reports, public.blocks
  from anon;
grant select, insert, update, delete on public.circles, public.circle_members,
  public.rituals, public.rsvps, public.ateliers, public.bookings,
  public.help_posts, public.help_responses, public.thanks, public.reports,
  public.blocks to authenticated;
