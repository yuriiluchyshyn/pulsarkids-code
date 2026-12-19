# CLAUDE.md — pulsar-kids-core (`@pulsar/core`)

The logic the game, the parents' cabinet and the admin panel share, and the components built on it. Its look comes from `@pulsar/ui`. A file one part alone uses belongs to that part (pulsar-kids-platform `scripts/split-repos/usage.py` finds such files).

## Layout

| Folder | What | Import as |
|---|---|---|
| `packages/<name>/` | `i18n`, `platform` (hosts, ports `DEV_PORT`, `publicUrls`), `plans`, `analytics`, `orbit` (the hub's orbit scene), `catalog` (the catalogue of games — written by the game's `scripts/catalog.mjs` through `WonderKids/scripts/sync.sh content`, never by hand) | `@pulsar/core/<name>` |
| `app/core/` | account (API client, auth, sync, billing), app (portals, analytics, availability, demo), child (store, progress, world), game (kernel, engine, content, galaxies), language, translator, theme, audio, utils | `@pulsar/core/app/core/…` |
| `app/components/` | components with logic: `ui/` (Button, Chip, Modal, DialogHero, InfoTip, Spinner, BackButton), layout, busy, avatar, art, game, quick, legal, templates, theme | `@pulsar/core/app/components/…` |
| `app/locales/` | the shared texts (uk, en, pl) and SEO texts | — |
| `vite.ts` | `sharedCore()` (resolves `@pulsar/core/app/…`, one React and one store for app + package), `scopedAtAlias()` | `@pulsar/core/vite` |

## Commands

```bash
npm test             # packages/*/tests (Node)
npm run typecheck
```

Released by tag (`vX.Y.Z`); the parts take `github:pulsar-kids/pulsar-kids-core#vX.Y.Z`. Whether the analytics names match the API's is checked in `WonderKids/scripts/contracts/`.

## Rules

- `app/` imports its own files relatively and `@pulsar/ui/…` for the look; never an app.
- Plain-Node tests import nothing with React or `@/`.
