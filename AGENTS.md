# AGENTS.md - Le Cercle des Voisines

> Working name. Product package v0.1 - validation prototype, not a scale product.
> Read this file fully before writing any code. If a request conflicts with this file, stop and flag the conflict instead of improvising.

## 1. Mission

Help a new mother find **6 to 8 trusted mothers within a 15-minute walk**, at the same stage of baby life, who meet every week in real life and help each other in small concrete ways.

One sentence promise, in French, used everywhere:

**Des voisines, pas un énième groupe.**

Supporting line:

**6 à 8 mamans près de chez toi, au même stade, qui se voient chaque semaine et s'entraident pour de vrai.**

## 2. Strategic choices already made - do not reopen

- **Ambition**: profitable niche first. Not a unicorn, not a national social network.
- **First user**: first-time mother, baby 0 to 18 months, little or no family nearby, feels isolated or overloaded.
- **First territory**: ONE dense suburban commune. Density before geography. Never launch "France entière".
- **Wedge**: trusted local circle + weekly ritual. Help exchange comes second, inside the circle only.
- **Language**: French UI, `tu`, warm, adult, never infantilising. No "maman" clichés, no guilt, no perfection.
- **Platform**: mobile-first. Design at 390px width first. One-hand use, baby in the other arm.

## 3. Non-goals - never build these in v0/v1

- No national feed, no public forum, no gossip feed, no algorithmic timeline.
- No infinite scroll anywhere.
- No baby tracking (sleep, feeding, weight). That market is taken and creates medical risk.
- No medical advice, no AI health chat, no diagnosis, no symptom checker.
- No babysitter marketplace, no paid childcare between strangers, no school-run marketplace.
- No grocery catalogue, no delivery, no second-hand marketplace.
- No public profiles, no search of mothers, no map with pins on homes.
- No child full name, no child photo required, no exact home address, ever.
- No free-form chat in v1. Structured actions only: RSVP, help request, help offer, thanks, short comment on a ritual or a help post.
- No ads. No brand posts inside a circle.

If Lovable suggests any of the above, refuse and return to section 5.

## 4. UX principles

1. **Three taps maximum** for the core actions: "Je viens", "J'ai besoin", "Je peux aider".
2. **Thumb zone first**: primary CTA fixed at the bottom, minimum 56px high, large touch targets everywhere (min 48px).
3. **One decision per screen.** Onboarding is one question per screen with a progress indicator.
4. **Calm by default**: maximum 2 notifications per week per user in v1 (ritual reminder, answer to her help request).
5. **Trust is visible**: every member shows first name, neighbourhood, baby age band, walking distance band ("à 8 min"), verification badge, thanks received.
6. **No judgement architecture**: no likes count, no follower count, no ranking of mothers, no streaks.
7. **Ephemeral by design**: help posts expire in 48h, circle posts expire in 7 days. Nothing becomes a permanent public record.
8. **Accessible when exhausted**: minimum 16px body text, high contrast, plain French, icons always paired with a label.

## 5. The 6 screens - build only these

### Screen 1 - Onboarding and verification
Goal: qualify, reassure, collect the minimum.
- Hero illustration, headline "Des voisines, pas un énième groupe."
- Subline as in section 1. CTA: "Trouver mon cercle". Reassurance: "2 minutes. Aucune photo de ton bébé demandée."
- Step 1: "Comment on t'appelle ?" first name only.
- Step 2: "Ton quartier" - commune + neighbourhood picker, never exact address. Helper: "On ne montre jamais ton adresse. Juste ton quartier et un temps de marche."
- Step 3: "Ton bébé a..." chips: 0-3 mois, 4-6 mois, 7-12 mois, 13-18 mois, J'attends un bébé.
- Step 4: "Cette semaine, ce qui te ferait du bien" multi-chips: Marcher et parler, Souffler une heure, Un coup de main concret, Des réponses sans jugement, Juste ne plus être seule.
- Step 5: "Et toi, tu pourrais offrir..." multi-chips: Un repas en trop, Une course au passage, Une balade à deux, Écouter, Prêter du matériel.
- Step 6: Verification. Copy: "Au début, on vérifie chaque maman à la main. C'est ce qui rend le cercle sûr." Options: invitation code (PMI, pharmacie, café partenaire) or short manual check. Explain what is checked and what is never shared.
- End state if no circle yet: honest waitlist. "Ton cercle se forme. Il manque encore 3 mamans près de chez toi." Show progress, invite-a-neighbour link, expected date. Never fake a circle.

### Screen 2 - Circle home
Goal: in 5 seconds, "these are my people, this is what happens next".
- Header: "Bonjour Léa" + circle name, e.g. "Les Voisines du Centre", "7 mamans, bébés de 4 à 9 mois, à moins de 15 min".
- Member row: avatar initial, first name, distance band. Tap opens Screen 5.
- Next ritual card (Screen 3 summary) with one-tap RSVP.
- Two big actions: "J'ai besoin" and "Je peux aider" leading to Screen 4.
- "Le fil du cercle": only these 7 women, chronological, post types limited to Question, Bon plan du quartier, Mot du jour. Expires in 7 days. No likes, replies only.
- Empty states are warm and specific, never "Aucun contenu".

### Screen 3 - Weekly ritual
Goal: make showing up effortless and guilt-free.
- Example: "Jeudi 10h, balade poussette", meeting point shown only to circle members, duration 45 min, "plan B café si pluie".
- Who is coming: first names and avatars. Host of the week rotates, shown as "Cette semaine, c'est Nadia qui accueille".
- CTA: "Je viens" / secondary "Je ne peux pas cette fois". Copy under it: "Sans justification. On sait comment sont les nuits."
- Practical details: step-free route, café with changing table nearby, "arrive quand tu peux, on t'attend 10 minutes".
- After the ritual: one gentle prompt, "Tu as pu souffler ?" with 3 emoji-free options: Oui, Un peu, Pas cette fois. This is our core metric, treat it as sacred.

### Screen 4 - Entraide board (inside the circle only)
Goal: small help, fast, reciprocal, no money.
- Two tabs: "Besoins" and "Je peux offrir". Posts expire in 48h, shown clearly.
- Create flow: type chips first (Course au passage, Repas, Relais d'une heure, Prêt de matériel, Accompagnement), then one short sentence, then "avant quand".
- Example needs: "Quelqu'un passe à la pharmacie avant 18h ?", "Un relais de 30 min jeudi pour une douche et un café chaud ?", "Quelqu'un a un porte-bébé à prêter ce week-end ?"
- Example offers: "Je fais un drive jeudi, je peux prendre 2 ou 3 articles", "Soupe en trop ce soir, 2 parts à récupérer", "Je marche tous les matins à 9h, qui vient ?"
- Answer action: "Je m'en occupe". Then a private thread for that request only. Close with "Merci" which increments thanks received on the profile. No payment, no rating, no stars.
- Safety line always visible: "L'entraide reste entre voisines qui se sont déjà rencontrées. Pas de garde d'enfant via l'app."

### Screen 5 - Member profile
Goal: trust at a glance, nothing more.
- First name, neighbourhood, "à 8 min à pied", baby age band, "Maman vérifiée", member since month.
- "Ce qui lui ferait du bien" and "Ce qu'elle peut offrir" from onboarding.
- Thanks received count with one recent thank-you sentence, e.g. "Merci pour la soupe, tu m'as sauvée mardi."
- Actions: "Proposer une balade", "Signaler", "Bloquer". Report and block must be reachable in 2 taps from every profile and every post.

### Screen 6 - Atelier and membership
Goal: test willingness to pay without breaking trust.
- Atelier card example: "Pilates poussette, samedi 10h30, 45 min, 18 euros, 6 places, animé par Sarah, prof du quartier." Baby welcome, cancellation free up to 12h before.
- Membership copy: "Ton premier mois est offert. Ensuite 7,99 euros par mois pour garder ton cercle, les rituels chaque semaine et la priorité sur les ateliers. Pause ou arrêt en un tap, sans justification."
- Never paywall safety, reporting, or answering a help request.
- Show exactly what is free forever: being in a circle during the trial month, entraide, reporting.

## 6. Visual identity

- Palette: cream background `#FFF8F0`, ink `#2B211C`, terracotta primary `#C96F4A`, deep plum `#5B3A4E` for headings, sage `#8FA998` for calm accents, soft sand `#F3E4D3` for cards.
- Not baby pink, not medical blue. This is a product for women who happen to be mothers.
- Typography: Fraunces for headlines, Public Sans or Inter for body. Headlines sentence case, never all caps.
- Shapes: 20px radius cards, pill chips, generous white space. Illustrations warm and editorial, diverse mothers, French suburban streets, strollers, café tables. No stock-photo perfection, no before/after body imagery.
- Icons: simple line icons with labels. No emoji as UI.

## 7. Data model (Supabase, when we leave mock data)

Tables: `profiles`, `circles`, `circle_members`, `rituals`, `rsvps`, `help_posts`, `help_responses`, `thanks`, `circle_posts`, `ateliers`, `bookings`, `reports`, `blocks`, `waitlist`.

Rules:
- `profiles` stores first name, neighbourhood, baby age band, needs, offers, verification status. No child name, no child birthdate, no exact address, no precise geolocation. Distance is a band computed from neighbourhood, not GPS tracking.
- Row Level Security on everything: a user can read only her own circle's rituals, help posts, circle posts and member profiles.
- Help posts and circle posts have `expires_at` and are hard-deleted after expiry.
- Reports go to a human moderation queue. Target: first response within 24h.
- RGPD: export my data, delete my account and all my posts in one flow, data hosted in the EU, privacy policy in plain French.

## 8. Trust and safety - non-negotiable

- Manual verification for the first 200 members. Invitation codes via PMI, pharmacies, midwives, baby-friendly cafés.
- Charter shown at onboarding and pinned in the circle: bienveillance, no medical advice, no judgement on feeding, sleep or return to work, what is said in the circle stays in the circle.
- Any post asking for medical help gets a gentle redirect card to a professional and to official resources, never peer diagnosis.
- Distress signals: if a mother expresses severe distress, show supportive resources and encourage professional help. Never attempt counselling in the product.
- One report can suspend visibility pending human review. Safety beats growth, always.

## 9. Build plan - protect the Lovable credits

Phase 0, before code: landing page + waitlist form + concierge test run manually on WhatsApp with 30 mothers, 4 circles, 4 weeks.
Phase 1: clickable prototype, mock data only, the 6 screens above. No auth, no payments, no backend.
Phase 2: Supabase auth by magic link, profiles, circles, rituals, RSVP, entraide. Manual circle matching by admin.
Phase 3: atelier booking and membership payment, only if Phase 0 metrics pass.

Rules for the coding agent:
- One screen per prompt. Reuse components. Do not add libraries without asking.
- Mock data lives in one file, realistic French first names and copy from this document.
- Check every screen at 390px and with large text before saying it is done.
- Never invent features, copy or metrics not in this file.
- Keep a short `DECISIONS.md` log of anything ambiguous you had to decide.

## 10. Metrics and kill criteria (Phase 0)

Proceed to build only if, over 4 weeks:
- Ritual show-up rate above 60% of RSVPs.
- Week-2 repeat attendance above 50%.
- At least 3 completed help exchanges per circle per week.
- At least 30% answer "Oui" to "Tu as pu souffler ?" after a ritual.
- At least 20% say they would pay 7,99 euros/month or book a paid atelier.

Kill or pivot if mothers love the idea in interviews but do not show up twice. Politeness is not demand.

## 11. Validation kit - copy ready to use

Landing headline: "Des voisines, pas un énième groupe."
Subline: "On forme des cercles de 6 à 8 mamans près de chez toi, au même stade, pour marcher, parler et s'entraider chaque semaine. Première commune en test, places limitées à 30 mamans."
CTA: "Je veux mon cercle"

Pharmacy / PMI / café pitch, 20 seconds:
"Bonjour, on lance un test gratuit dans la commune: des petits cercles de jeunes mamans du quartier qui se retrouvent chaque semaine en balade poussette, pour rompre l'isolement. On cherche 30 mamans. Est-ce qu'on peut laisser ces cartes avec un QR code, et vous donner des codes d'invitation à proposer aux mamans qui vous semblent isolées ?"

Instagram local DM:
"Bonjour [prénom], on forme un premier cercle de mamans de [quartier] avec des bébés de [âge], balade poussette le jeudi 10h, gratuit pendant le test. Tu veux que je te garde une place ? Aucune obligation, tu viens une fois et tu vois."

Recruitment rule: recruit hosts first. One warm, reliable mother per circle is worth ten signups.

## 12. First prompts to give Lovable, in order

Prompt 1: "Read AGENTS.md. Build only the design system and Screen 1 onboarding with mock data, mobile-first at 390px, French copy exactly as written. No backend, no auth, no extra screens."
Prompt 2: "Build Screen 2 circle home and Screen 3 weekly ritual using the mock data file. One-tap RSVP with a warm confirmation state."
Prompt 3: "Build Screen 4 entraide board with the two tabs, 48h expiry labels, and the create flow in three taps."
Prompt 4: "Build Screen 5 profile and Screen 6 atelier and membership. Report and block reachable in two taps."
Prompt 5: "Audit all screens against AGENTS.md sections 3, 4 and 8. List every violation before fixing anything."
