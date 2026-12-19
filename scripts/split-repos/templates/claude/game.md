# CLAUDE.md — pulsar-kids-game (`@pulsar/game`)

The child's game (Vite + React 18 + TS): the hub, the games (micro-kernel plugins in `src/games/`), the star path, «Мій світ», the child's sign-in. Served at `/play/…`, files under `/app/`. The cabinet and the admin import `@pulsar/game/games` to read the child's progress by the same rules. The logic shared with them is `@pulsar/core` (`@pulsar/core/app/…`), the look `@pulsar/ui`.

## Commands

```bash
npm run dev                              # :4321, /api → the API on :4323 (WonderKids/scripts/dev.sh starts it)
npm run build                            # tsc -b && vite build — the type-check
npm test                                 # tests/*.test.*; one file: node --test tests/engine.test.ts
npm run check:content                    # plays every generator at every step
npm run catalog                          # after changing a game's card or tasks (writes generated/; WonderKids/scripts/sync.sh content puts it into core and the API)
npm run e2e                              # @ui specs (Playwright-BDD)
npm run e2e:layout                       # layout on 8 devices + axe (skill qa-ui-layout)
```

Tests run on Node through `tsx` (≥ 22.18): what they import must be free of React and `@/`. e2e needs the API running (WonderKids/scripts/test.sh starts it, or `PULSAR_API_DIR`). `noUnusedLocals/Parameters` are on.

**Spec-first (RFC-001):** a new game starts with `docs/specs/features/<feature>.feature` → stop for the owner's approval → API (pulsar-kids-api) → game + `@ui` → docs.

## Docs — `docs/architecture/code-guide/`

| Topic | File |
|---|---|
| Source layout, plugins, engine vs presentation | `source-layout.md`, `micro-kernel-plugins.md`, `engine-and-presentation.md` |
| The child's world, «Мій світ», the Language galaxy | `childs-world.md`, `my-world.md`, `language-galaxy.md` |
| Languages, texts, the games' own words | `languages-and-texts.md`, `games-own-words.md` |
| Voice | `voice.md` |
| Portals, printables, quick access, trial | `game-portals.md`, `printables.md`, `quick-access.md`, `trial-game.md` |
| Story generators, rules of particular games | `story-generators.md`, `game-rules.md` |
| Content rules — full text | `content-rules.md` |

Games: `docs/games/implemented/`; skills `.claude/skills/` (`game-implementation`, `game-task-pack`, `card-art`, `pulsar-voice`, `add-language`).

## Content rules (non-negotiable — `content-rules.md`)

- Zero aggression: no losing, no visible timers, never «неправильно» / «не»; a wrong pick is named first.
- Money is never a literal «гривня»: `TaskConfig.currency` / `currencyOf()`.
- Nine answers in a 3×3 grid for small answers; six for big cards; four only for portraits and capitals.
- Plenty of different tasks (~25 new per step); harder = more alike.
- Names of things are enums; texts with variables go through the phrase engine; voice ≠ text (`spokenPrompt(task)`).
- Real people and things get real, freely licensed pictures with a `CREDITS.md` row.
- Dots for counting are tap-to-count (`CountDots.tsx`); card rows via `CardRows.tsx`.
