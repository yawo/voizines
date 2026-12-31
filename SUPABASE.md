# Supabase hosted test slice

Project: yawo's Project, ref `mubjopaglsgfvobwylfp`, eu-west-1.
Mode: hosted first, no Docker. Test slice: waitlist only.
Status as of 31 Dec 2026: waitlist migration pushed via the dashboard
SQL editor with the owner's OK; `public.waitlist` exists, RLS enabled,
policy "public can join waitlist" allows anon INSERT only. The SQL
editor route does not record CLI migration history; the migration SQL
is idempotent, but record/repair it before any `db push`. Email
one-time-code auth is wired in the app (`lib/auth.tsx`,
`app/connexion.tsx`). Profiles migration
(`20261231190000_profiles.sql`) also pushed 31 Dec 2026 via SQL
editor: own-profile RLS only, users cannot set verification_status
(column privileges). Both tables must stay exposed in Integrations >
Data API settings or app/landing writes fail. Nothing below that touches the hosted project
runs without the project owner's explicit OK.

## 1. Install and link, your terminal

```bash
npm install
npm install supabase --save-dev
npx supabase login
npx supabase link --project-ref mubjopaglsgfvobwylfp
npx supabase migration list --remote
```

If `migration list` shows existing remote migrations or the dashboard shows
existing tables, stop and review before pushing. Do not run `db pull`
without deciding first: it writes a baseline migration and records it in
the project migration history.

Optional plugin, your terminal:

```bash
npx plugins add supabase-community/supabase-plugin --yes
```

Restart your editor or agent client after installing it if it does not load.
First MCP call opens a Supabase sign-in in your browser.

## 2. Preview, then push

```bash
npx supabase db push --dry-run --remote
```

Expected: one migration, `20261231230000_waitlist.sql`, creating
`public.waitlist`, enabling RLS, one anon insert policy, insert grant only.

If the dry run matches, push:

```bash
npx supabase db push --yes --remote
```

Older CLI fallback if `--remote` is rejected: replace `--remote` with
`--linked`.

## 3. Test insert from REST

Publishable key goes in the `apikey` header only. It is not a JWT, do not
send it as `Authorization: Bearer`.

```bash
export SUPABASE_URL="https://mubjopaglsgfvobwylfp.supabase.co"
export SUPABASE_PUBLISHABLE_KEY="sb_publishable_YozbN3268J-yJIFktv4P9Q_-MaOM2ut"

curl -i -X POST "$SUPABASE_URL/rest/v1/waitlist" \
  -H "apikey: $SUPABASE_PUBLISHABLE_KEY" \
  -H "Content-Type: application/json" \
  -H "Prefer: return=minimal" \
  -d '{
    "first_name": "Test",
    "neighbourhood": "Centre",
    "baby_age_band": "4-6",
    "contact": "test@example.com",
    "source": "curl-test",
    "consent_at": "2026-12-31T23:00:00Z",
    "status": "waiting",
    "verified": false
  }'
```

Expected: HTTP 201.

Then prove anon cannot read the list:

```bash
curl -i "$SUPABASE_URL/rest/v1/waitlist?select=*" \
  -H "apikey: $SUPABASE_PUBLISHABLE_KEY"
```

Expected: permission error or empty result, never the signup rows.
Check the row in Dashboard, Table Editor, waitlist. Delete the test row.

## 4. Test from the landing page

```bash
npx serve landing
```

Open the local URL, submit the form with source PMI, confirm a second row
lands in the table. The landing script is already configured with the
project URL and publishable key.

## 5. Expo app env

```bash
cp .env.example .env
npx expo start
```

`.env` is git-ignored. It contains only the public URL and publishable key.
Secret key and database password never go in the app, the landing page,
or chat. If needed later, add them yourself from:
https://supabase.com/dashboard/project/mubjopaglsgfvobwylfp/settings/api-keys
https://supabase.com/dashboard/project/mubjopaglsgfvobwylfp/database/settings

## Next slice, after test passes

Profiles, circles, admin role (email-code auth already wired). Migrations from
`supabase/schema.sql` and `supabase/admin.sql` split into ordered files,
reviewed one by one. No Storage, Realtime or Edge Functions yet.
