# DECISIONS

## v0.2 enhancements

Added only features that increase trust, ritual attendance, or completed help.
Still no national feed, no free chat, no babysitter marketplace, no grocery,
no baby tracking, no medical advice.

- Bon plans du quartier: curated local places tested by the circle.
  Future local sponsor and affiliate surface, never ads inside the circle.
- Charte du cercle: five rules, visible, pinned by design.
- Reglages doux: max 2 notifications per week, pause mode, large text preview,
  data export and delete entry points.
- Cercle en formation: honest waitlist state with progress and neighbour invite
  via the native share sheet. Never fake a circle.
- Mode hotesse: rotating host checklist and ready-to-send message.
  Hosts are the retention engine, equip them.
- Entraide: category filters and one-tap thanks presets after help is taken.
- Ateliers: list with places left and waitlist state when full.

## Open decisions

- Matching stays manual until 20 circles exist.
- Payments stay fake in the prototype until willingness to pay is proven.
- Large text is a preview toggle in v0.2. Global font scaling needs a
  theme context in phase 2.

## v0.5 Supabase hosted, test first

- Hosted project mubjopaglsgfvobwylfp, no Docker.
- Test slice is the real waitlist, not a throwaway todos table.
- Publishable key in apikey header only, never Authorization Bearer.
- Anon insert grant plus RLS policy, no select grant, no select policy.
