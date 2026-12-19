# CLAUDE.md — pulsar-kids-admin (`@pulsar/admin`)

The admin panel (Vite + React), `admin.pulsarkids.com`, guarded by the server-side `ADMIN_KEY`; its API is `/api/admin/*` of pulsar-kids-api. It registers the game's modules (`@pulsar/game/games`) to list and configure them, and previews the letters of `@pulsar/mail-templates` with their example values. Its texts are Ukrainian only.

## Commands

```bash
npm run dev          # :4325, /api → the API on :4323
npm run build        # tsc -b && vite build
npm test             # tests/*.test.ts
```

## Docs and skills

`docs/architecture/code-guide/admin-area.md`, `site-letters.md`, `docs/architecture/showcase-themes-and-offers.md`; specs `docs/specs/features/` (the API's tests keep a copy — `WonderKids/scripts/sync.sh specs`). Skill `showcase-campaigns`. The letters themselves: pulsar-kids-mail-templates.
