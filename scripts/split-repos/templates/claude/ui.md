# CLAUDE.md — pulsar-kids-ui (`@pulsar/ui`)

The look every part shares, and nothing else: the theme, drawn icons, the loader and components that hold no logic (no store, no sound, no texts, no API). A component that needs any of those belongs to `pulsar-kids-core`; one only one part uses stays in that part.

## Layout

| Folder | What | Import as |
|---|---|---|
| `src/styles/` | the theme: `night-sky.css` (`--pulsar-*` colours = `PULSAR` in `src/colors.ts`), `global.css` (sizes, radii, shadows, the base styles of every app), `fonts.css`, `theme-fonts.css`, `warm-button.css`, `logo.css`, `space-loader.css`, `speaker.module.css` | `@pulsar/ui/night-sky.css`, `@pulsar/ui/styles/global.css`, `@pulsar/ui/colors` … |
| `src/icons/` | drawn icons (never emoji where a drawn one fits) | `@pulsar/ui/icons`, `@pulsar/ui/feature-icons`, `@pulsar/ui/game-icons`, `@pulsar/ui/galaxies`, `@pulsar/ui/admin-icons` |
| `components/` | `FeatureIcon`, `GalaxyIcon`, `GameIcon`, `GenderIcon`, `IconTitle`, `LogoMark`, `ParentsIcon`, `SpaceLoader`, `SpeakerIcon`, `sheetContext`, `SplashButton.module.css` | `@pulsar/ui/components/<Name>` |
| `src/vite.ts` | `brandAssets` (favicons, home-screen icons), `versionStamp` | `@pulsar/ui/vite` |
| `assets/` | the brand's files; `assets/mail/` the letters' marks (`scripts/brand-icons.mjs` draws them all from `LOGO`) | `@pulsar/ui/assets/*` |
| `docs/` | `architecture/code-guide/themes.md`, `themes-reshape-ui.md`, `browser-cache.md`, `browser-support.md` | — |

Skill `pulsar-ui-rules` (`.claude/skills/`) — the UI rules the owner corrected on screenshots: read before adding a field, a tray or a window.

## Commands

```bash
npm test                          # tests/ (plain Node)
npm run typecheck
node scripts/brand-icons.mjs      # the brand's icons and the letters' marks (needs rsvg-convert, ffmpeg)
```

Released by tag (`vX.Y.Z`); the parts take `github:pulsar-kids/pulsar-kids-ui#vX.Y.Z`.

## Rules

- No hard-coded colours anywhere: theme variables (`--pulsar-*`, the theme's tokens). Motion: `transform`/`opacity` only, no `backdrop-filter`, `:hover` only in `@media (hover: hover)`.
- Nothing here imports `@pulsar/core` or an app.
