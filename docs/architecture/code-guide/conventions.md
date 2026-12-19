# Conventions — повний текст

> Перенесено з `CLAUDE.md` 2026-11-27. У `CLAUDE.md` — стислий перелік.


- The parents' pages (texts, the two buttons, drop-downs, switches): `../game-code-implementation/cabinet-ui.md`.
- In the game, import via the `@/` alias (→ `game/src/`); the site's modules import each other relatively, with the `.ts` extension.
- The site and the game never import from one another. What both need goes into `packages/` — and only then.
- Styling: CSS Modules next to the component + theme CSS variables; no hard-coded theme colours.
- Mobile-first: touch targets ≥ 56px, safe-area insets, no double-tap zoom.
- **Every icon is drawn in the site's style, never an emoji** where a drawn one fits: `@pulsar/ui/feature-icons` (`FeatureIcon` in the game, `{{@featX}}` on the site — `card`, `badge`, `hourglass`, `sprout`, `alert`, `door` were added for the cabinet on 2026-11-25), `logoMarkSvg` (`{{@logoIcon}}`) beside «Pulsar Kids» in the site's bar; a new icon is drawn there the same way (skill `pulsar-ui-rules`).
- **UI rules the owner has corrected on screenshots are the skill `.claude/skills/pulsar-ui-rules/SKILL.md`** — read it before adding a field, a tray or a window: a field's explanation is a «?» beside its title (`components/ui/InfoTip.tsx`, `TitleWithInfo`), never a grey paragraph under it; every row of cards on a board is `components/templates/CardRows.tsx` (up to three to a row, even rows by `rowColumns`, a short last row centred — never a grid that leaves one card on the left; GridChoice, DragMatch, SorterBins, the map's and the timeline's trays use it, a new board does too); no ♿-like icons; a child is told whom to call, never what they may not do.
- **Anything that moves or overlays follows `docs/architecture/game-code-implementation/browser-support.md`** (read it before adding an animation, an overlay or a background): motion is `transform` / `opacity` only — a filling bar slides (`translateX`) instead of growing its width, a hint's «here» is a `::after` ring that scales and fades instead of an animated `box-shadow`, a pulse inside a big SVG is an overlay `<svg>` whose `opacity` blinks (`.mapGlow`), and what JavaScript moves every frame (the globe, the solar system) stands by `placedAt` (a transform), never `left` / `top`; an endless decoration is a `loop-bob` / `loop-sway` / `loop-breathe` class of `styles/global.css`, never a framer-motion `repeat: Infinity`; no `backdrop-filter` on a child's screen, no `background-attachment: fixed`, no `will-change`, no `filter: drop-shadow` on a pictogram (`text-shadow`), `:hover` only inside `@media (hover: hover)`. These were what flickered on Android while iOS forgave them. What only a weaker device must do without is keyed off `:root[data-perf='lite']` (`core/app/platform.ts` — every Android phone is `lite`; `perf.particles(n)` in code), never off «is this Android?» in a component. `tests/platform.test.ts` enforces what a machine can check — including that a stylesheet uses no custom property nobody sets (`--bg2` for `--bg-2` once left the play-time bar without a background).
- **Dots for the child to count are always tap-to-count — `components/templates/CountDots.tsx`, never painted `<span>`s.** Wherever a board or a hint shows a number as dots (a sum, a pan of the scales, rows of a product, a share), each dot is tapped by the child: it lights (once, no skipping), blinks and plays the next counting chime, pitch rising towards the total; no running total is ever shown — counting aloud is the point. Three pieces, take the smallest that fits:
  - `<CountDots groups={[3, 4]} />` — ready-made: groups side by side on a pill, each in its own colour (`GROUP_COLORS`: the two numbers of a sum first), the two voices alternating. Use it for a plain «count what is here» (the scales' `hintDots`).
  - `<CountDot on onTap color? gone? />` + `useCountTaps(total)` — when the dots need their own layout: `GroupsHint` (rows of a product), `CountingTowers` (rows of ten in fives, braces, a sum's two colours, crossed-out dots of a difference — `gone`). `tap(index, 'a' | 'b')` lights a dot in its group's voice; `total` is the dots that can be counted (not the crossed ones).
  - `useCountTaps(total)` alone — dots that are not buttons (the SVG circles of `SharePie`).
  A decorative dot that is not counted (the progress segments of the race track) is not this.
- Audio is synthesised (Web Audio in `core/audio/AudioEngine.ts`) and speech uses the Web Speech API; voiced text is gated per channel (`core/audio/voiceChannels.ts`).


## Comments

A comment says what the code does and why, in a sentence or two. It never records who asked for it, when, or quotes the owner («(the owner, 2026-11-26: «…»)»): that history lives in git, the test cases and `docs/` — in code it doubles what every reader (and Claude) must read. Removed from the code on 2026-11-27.
- Games' icons are drawn (`@pulsar/ui/game-icons`, `GameIcon`): the emoji of the catalogue names the drawing, one not drawn shows the emoji — draw it when a game is added.

## Files of `game/public/`

Every picture, sound or other file of `game/public/` is addressed through `gameFile(path)` (`core/app/portal.ts`), never as a `'/app/…'` string or via `import.meta.env.BASE_URL`: `gameFile` adds the game's version (`?v=1.6.1`), so after a deploy browsers fetch a redrawn picture that kept its name instead of showing the cached one for a week. Details: `docs/architecture/browser-cache.md`.
