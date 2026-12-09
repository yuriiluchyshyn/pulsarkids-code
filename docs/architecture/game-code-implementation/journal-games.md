# Journal games (the Observation galaxy)

A **journal game** is the second kind of game, next to the task games. A task game asks questions with right answers and climbs a path of steps. A journal game asks the child what they **see** today, such as the weather, the Moon or a plant on the windowsill. No answer is right or wrong, and there are no levels and no steps. The child adds one entry a day by going through the game's steps, and can look back at the days before.

The first journal game is «Погода» (`observation:weather`) in the galaxy «Спостереження» (`observation`).

## Where things are

| Layer | Path | What it holds |
| --- | --- | --- |
| The contract | `game/src/core/game/journal/types.ts` | `JournalGame` (the steps, what an entry means, how a day looks in the list, stats, chart, `opensUntil`, `reward`); the step kinds `choice` / `number` / `clock`; `JournalEntry`, `Journals` |
| The rules | `game/src/core/game/journal/journal.ts` | pure functions: `sanitizeJournals` (what may be kept, the limits), `withEntry`, `streakOf`, `dayKey`, `isOpen` |
| The kernel | `SubCategory.journal` (`core/game/kernel/types.ts`), `isJournal(sub)` (`gameConfig.ts`) | a game is a journal when its card carries a `journal` |
| Registration | `game/src/games/shared/journalModule.ts` — `defineJournalSubject(SUBJECT, GAMES)` | like `defineSubject`, but no tasks: the module's `generateTask` throws, `tasksAt` is 0, every game is `progression: 'free'` |
| The screens | `game/src/components/journal/` | `JournalScreen` (today + history), `JournalWizard` (step by step, read aloud), `steps/*` (the three step boards), `JournalHistory`, `JournalOutcomeView`, `art/JournalArt` (the shared drawings, `art:<id>`) |
| The clock | `game/src/components/clock/ClockDial.tsx` | a clock whose hands the child drags (hour hand → hours, minute hand → minutes, carrying the hour past 12), with the rim painted by parts of the day and pictures beside it. It can be used by any game |
| The weather | `game/src/games/observation/weather/` | `weather.ts` (ids, day phases, temperature colours), `sun.ts` (sunrise and sunset, NOAA), `place.ts` (time zone → city), `advice.ts` (what to wear), `game.ts` (the `JournalGame`) |
| The words | `game/src/locales/app/<lang>/games/observation.json` → `weather.*`; the shared screen's words in `common.json` → `journal.*` | |
| Storage | the child's `journals` in the store (`migrateChild` → `sanitizeJournals`); `wk_child_journal` on the server (`ChildJournal`, cleaned by `core/account/Journal.java`) | `{ "observation:weather": { "2026-11-05": { "at": "<ISO>", "answers": { … } } } }` |

## How a journal game plays

1. The hub shows a journal card with the number of days noted and a «Спостерігати» button. Tapping it opens `/play/<module>/<sub>` directly, like any free game.
2. `GamePage` sees `sub.journal` and shows `JournalScreen` instead of the task shell.
3. Before `opensUntil` (11:00 for the weather) the screen offers «Додати спостереження». After that hour it says to come back tomorrow morning. **One entry a day**: once today's is noted it cannot be changed — the screen says so and that a new one can be noted tomorrow morning (`journal.tomorrow`).
4. The wizard asks `game.steps(lang, draft, now)` one at a time and reads each question aloud in the voice's language. A step can depend on earlier answers: the sky shows the Moon when the clock says it is still night.
5. On «Готово», `game.complete` adds derived answers (the part of the day), and the store's `saveJournalEntry` writes the day. The day's **first** entry gives `reward` artifacts. It gives **no keys of knowledge**: an observation is not a game played, so it is not counted as a level and `gamesProgress` (`core/child/world/games.ts`) leaves journal games out. Changing the entry later gives nothing more.
6. The result is `game.outcome(entry)`: a headline, the things to wear with a reason for each, and notes. It is shown and read aloud. Earlier days open it again from the list. Every part of it (the headline, the title, each thing to wear with its reason, each note) is a button that reads that part alone (`JournalOutcomeView` `onSay`), so a child who cannot read taps «шапка» and hears why.

## Where the child is (sunrise)

The game's pages turn geolocation off (`Permissions-Policy: geolocation=()`), and a child's precise location is not something to keep. The device's **time zone** names a city (`place.ts`), and the Sun rises over a whole time zone within about half an hour. A zone that is not listed falls back to its UTC offset's meridian at latitude 48°. Nothing about it leaves the device. If more precision is wanted later, the parent could choose a city in the cabinet. That would be a new setting, and a change to the privacy policy.

## What is left out on purpose

- **`check:content`** skips journal games, since there are no tasks to play.
## On the site: a galaxy of games like the others

A journal game is in the catalogue of games (`packages/catalog/src/<lang>.json`) like any game, and is counted with them: the main page's numbers of games and galaxies, its galaxy card («Спостереження», `games.observation.*` in `website/src/locales/<lang>.json`) and the game's own page `/games/observation/weather/`. What differs is only what is true of a journal:

- its samples (`journalSamples` in `scripts/catalog.mjs`) are the questions of one morning — the clock, the cards of the sky and of what falls (the drawings go into `art.json` as `journal:<id>`), the thermometer;
- its board is `Mechanics.Journal` (`UI_JOURNAL`, phrase `catalog.mechanics.UI_JOURNAL`);
- its page (`website/build/games.ts`, `journal`) says «N questions every morning» instead of a level's tasks, and asks the journal's own questions (`qa.journalQ`, `placeQ`, `wearQ`) instead of «what if my child makes a mistake».

The section `/observations/` it had for a day (5 November 2026) redirects to `/games/observation/` (`site/vercel.json`, `../scripts/aws/Caddyfile`).

## Adding a journal game

1. Write a `JournalGame` in `games/<subject>/<game>/game.ts`. Its steps are data (`choice`, `number`, `clock`). What an entry means is a pure function. All of its words go in the subject's JSON files.
2. Add its card (with `journal`) to the subject's `config.ts` and register the subject with `defineJournalSubject`.
3. Add drawings it needs to `components/journal/art/JournalArt.tsx` and name them `art:<id>`. Anything else is an emoji.
4. A new kind of step (a colour, a photo, a count) is a new `kind` in `types.ts` plus its board in `components/journal/steps/`. The wizard picks the board by `kind`.
