# Landing page and waitlist

Static page, no build step. `index.html` plus `assets/` illustrations.

## Deploy in 5 minutes

Option A, drag and drop: go to Netlify Drop or Vercel, drop the `landing/`
folder, get a public URL. Add your own domain later.

Option B, Git: push this repo, set the root directory to `landing/` in
Vercel or Netlify, no build command, output directory `landing/`.

## Connect real signups (Supabase)

1. Create a Supabase project in an EU region.
2. Run `supabase/schema.sql`, then `supabase/admin.sql`,
   then `supabase/waitlist-public.sql`.
3. In `landing/index.html`, fill `SUPABASE_URL` and `SUPABASE_ANON_KEY`
   at the top of the script. Anon key only, never the service role key.
4. Redeploy. Test one signup, check the row appears in the waitlist table,
   then delete your test row.

Until step 3 is done, the form runs in demo mode and saves signups only in
the visitor browser localStorage. Do not recruit real mothers in demo mode.

## Partner links and QR codes

Give each partner its own link so the admin source field tells you what works:

- PMI: `https://your-domain.fr/?source=pmi&code=PMI-CENTRE`
- Pharmacie: `https://your-domain.fr/?source=pharmacie&code=PHARMA-CENTRE`
- Cafe: `https://your-domain.fr/?source=cafe&code=CAFE-TILLEULS`
- Instagram bio: `https://your-domain.fr/?source=instagram`

Generate one QR code per partner link, print small cards for the counter.
The source and invitation code fields pre-fill automatically.

## Copy rules

- No fake testimonials, no fake member counts, no fake urgency.
- "30 places" means the test cohort size. Keep it true or change the copy.
- Promise a reply within 7 days only if you will actually send it.
