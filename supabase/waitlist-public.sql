-- Public waitlist inserts from the landing page.
-- Run AFTER schema.sql and admin.sql.
-- Anonymous visitors may INSERT one row. They may never SELECT, UPDATE or DELETE.
-- Only the admin role can read the waitlist (see admin.sql).

alter table public.waitlist
  add column if not exists invitation_code text,
  add column if not exists consent_at timestamptz;

-- Basic shape checks so the public endpoint cannot be used as free storage.
alter table public.waitlist
  add constraint waitlist_first_name_len
    check (char_length(first_name) between 1 and 60),
  add constraint waitlist_contact_len
    check (char_length(contact) between 5 and 120),
  add constraint waitlist_neighbourhood_len
    check (char_length(neighbourhood) between 1 and 80),
  add constraint waitlist_age_band
    check (baby_age_band in ('expecting', '0-3', '4-6', '7-12', '13-18'));

create policy "public can join waitlist" on public.waitlist
  for insert
  to anon
  with check (
    status = 'waiting'
    and verified = false
    and consent_at is not null
  );

-- Before public launch, add rate limiting and a captcha (for example
-- Cloudflare Turnstile) in front of this endpoint, and monitor inserts
-- in the admin. A public insert policy without rate limiting will be spammed.
