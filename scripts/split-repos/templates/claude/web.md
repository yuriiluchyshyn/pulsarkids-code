# CLAUDE.md — pulsar-kids-web (the public site)

`pulsarkids.com`: static HTML pages (`index.html`, `games.html`, `pricing.html`, `legal.html`, `letter.html`) with plain TypeScript, no framework. `build/` holds Vite plugins that generate pages at build time (a page per game, the legal texts, SEO tags, prices, what the owner made visible); `src/scripts/` is the browser code, `src/styles/` the site's own look, `src/locales/` the texts (uk, en, pl).

The theme comes from `@pulsar/ui` (`src/styles/main.css` imports `night-sky.css`, typefaces, the warm button, the logo); `src/styles/tokens.css` maps it to the site's names. New colours go into `@pulsar/ui`, not here.

## Commands

```bash
npm run dev        # :4322
npm run build      # tsc -b && vite build
npm test           # tests/*.test.ts
```

## Docs

`docs/architecture/code-guide/public-site.md`, `seo.md`, `game-pages.md` (the checklist for adding or changing a game), `docs/architecture/website-code-implementation/`, `docs/test-cases/site/`.

## Rules

- Site modules import relatively with `.ts`; shared code only through `@pulsar/core/…` and `@pulsar/ui/…`. The site never imports the game.
- No tracker where a child plays: Meta pixel and Google scripts only here, after consent (`tests/consent.test.ts`; the game and core are checked in `WonderKids/scripts/contracts/`). `public/brand/mail/` is a copy of the letters' pictures (`WonderKids/scripts/sync.sh brand`).
