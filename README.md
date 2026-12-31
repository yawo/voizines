# Le Cercle des Voisines - Expo prototype v0.5

Repository: https://github.com/yawo/voizines

Mobile prototype built from AGENTS.md. Screens run on mock data; the
Supabase client is configured from public env vars. Email one-time-code
auth is wired (`lib/auth.tsx`, `app/connexion.tsx`), member routes
are protected, profiles are live (onboarding saves the real profile,
`app/profil.tsx` reads it) and the waitlist form writes to the live
table (`app/liste.tsx`, landing); circle data is not
wired yet. The hosted waitlist table exists (migration pushed
31 Dec 2026, RLS insert-only for anon).
Goal: put the 6 screens on a real phone, show them to real mothers, learn.

## Run it (5 minutes)

```bash
npm install
cp .env.example .env
npx expo start
```

Then scan the QR code with Expo Go (iOS Camera or the Expo Go app on Android).
Phone and computer must be on the same Wi-Fi. If it fails, try `npx expo start --tunnel`.

Note on versions: dependencies are pinned to the installed Expo SDK in
`package.json` with a committed `package-lock.json`, so EAS builds are
reproducible. Upgrade the SDK deliberately (`npx expo install --fix`
after bumping `expo`), not by floating on `latest`.

## What is in here

- `app/index.tsx` onboarding, one question per step, verification last
- `app/cercle.tsx` circle home, members, next ritual, fil du cercle
- `app/rituel.tsx` weekly ritual, one-tap RSVP, guilt-free absence
- `app/entraide.tsx` help board, needs and offers, 48h expiry, local state
- `app/profil.tsx` member profile, thanks, report and block
- `app/atelier.tsx` paid atelier and membership paywall test
- `components/ui.tsx` shared UI: Screen, Card, Chip, buttons, Avatar, BottomNav
- `constants/theme.ts` brand palette and type
- `data/mock.ts` all mock members, posts and copy data in one place
- `lib/supabase.ts` Supabase client, inactive until env vars are set
- `supabase/schema.sql` tables and Row Level Security policies for phase 2
- `assets/images/` the three brand illustrations

## What is deliberately NOT here

No payments, no chat, no map, no baby tracking, no medical advice.
(Auth was added 31 Dec 2026 at the owner's direction.)
See AGENTS.md section 3. Do not add them before the concierge test passes.

## Phase 2, when validation passes

1. The hosted Supabase project already exists (EU region). Apply schema
   changes as reviewed migrations, not by running `supabase/schema.sql`
   wholesale; the waitlist migration was pushed 31 Dec 2026 via the
   dashboard SQL editor, so it is not recorded in the CLI migration
   history yet (the SQL is idempotent; record/repair before `db push`).
2. Copy `.env.example` to `.env`; it carries EXPO_PUBLIC_SUPABASE_URL and
   EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY (public values only). Never put
   the secret/service-role key in the app.
3. Email-code auth is in and member routes are protected
   (`lib/routes.ts` + guard in `app/_layout.tsx`; onboarding,
   connexion, attente and charte stay public). Admin screens
   require auth only for now; an admin role check comes with
   the profiles/admin slice.
4. Replace `data/mock.ts` reads with Supabase queries, circle by circle.
5. Manual circle matching first. No matching algorithm until 20 circles exist.

## Phase 3, stores

- EAS free plan is enough to start: limited monthly iOS and Android builds.
- Apple Developer Program: 99 USD/year. Google Play: 25 USD once.
- `eas build --profile preview` for testers, `eas submit` when ready.
- You need your own Apple, Google, Expo and Supabase accounts. Nobody can
  publish under your name for you, and nobody should ask for your passwords.

## Validation reminder

Do not publish to the stores before the 4-week concierge test:
show-up above 60%, week-2 repeat above 50%, 3 help exchanges per circle
per week. Politeness is not demand.

## v0.5 Supabase hosted test slice

See SUPABASE.md. Waitlist migration written (RLS insert-only), landing
configured with project URL and publishable key, Expo env template
filled. On 31 Dec 2026 the migration was pushed to the hosted project
with the owner's OK: `public.waitlist` exists, RLS enabled, anon may
INSERT only, never read.
