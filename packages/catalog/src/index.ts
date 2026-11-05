import { readFileSync } from 'node:fs';

/**
 * The catalogue of games — what the public site knows about them.
 *
 * The site and the game never import one another, so the game WRITES this
 * down: `game/scripts/catalog.mjs` loads every registered module and makes
 * `src/<lang>.json`, one file per language, listing only the games written in
 * that language. The files are committed, and the game's `tests/catalog.test.ts`
 * fails when they are stale — the site's pages of games (`site/build/games.ts`)
 * cannot drift from the game. Never edit the JSON by hand: change the game and
 * run `npm run catalog` in `game/`.
 *
 * Read on Node only (the site's build and tests): a page gets its games as HTML.
 */
export const CATALOG_LANGS = ['uk', 'en', 'pl'] as const;
export type CatalogLang = (typeof CATALOG_LANGS)[number];

/** A piece of a math line: a sign or number, a number in the colour of its group (`a` / `b`), or a fraction. */
export type CatalogGlyph = string | { text: string; tone: 'a' | 'b' } | { n: number; d: number };

/**
 * The face of a card as the game draws it, cut down to what a static page can
 * draw: a pictogram or a real picture (a path on the child's portal,
 * `/people/mozart.webp`), a word, a math line, a clock, a blob of colour, a
 * figure on a cell grid, a black shadow of the pictogram, a coin or a note.
 */
export interface CatalogFace {
  emoji?: string;
  image?: string;
  label?: string;
  glyphs?: CatalogGlyph[];
  clock?: { h: number; m: number };
  swatch?: { color: string; shine?: boolean };
  shape?: { cols: number; rows: number; cells: number[] };
  /** A food cut into `denom` slices, `filled` of them coloured — a small picture on an answer card. */
  pie?: { food: string; denom: number; filled: number };
  silhouette?: boolean;
  money?: 'coin' | 'note';
  /** A drawing of the game's own, by its name in `art.json` (`planet:mars`); `emoji` stands in for it. */
  art?: string;
  /** The right answer of a choice. */
  right?: boolean;
}

/** What the board shows above its cards — the task's own picture. */
export interface CatalogPicture extends CatalogFace {
  caption?: string;
  /** A row of picture chips: what a story problem knows and what it asks. */
  scene?: { emoji: string; label?: string }[];
  /** A figure built of shapes on a 100×100 canvas. */
  pieces?: { shape: string; x: number; y: number; size: number; color: string; rotate?: number }[];
  /** A table of letters or numbers; an empty string is an empty cell. */
  grid?: { cols: number; cells: string[] };
  /** Stars to join on a 100×100 sky. */
  stars?: { x: number; y: number; label?: string }[];
}

/** A real task of a game, as a page can show it. */
export interface CatalogSample {
  /** The step of the game's path it was drawn at. */
  step: number;
  prompt: string;
  /** The task's picture, as the board draws it. */
  picture?: CatalogPicture;
  /** The cards of the board, as the game draws them: the answers to choose from, the things to drag or put in order. */
  cards?: CatalogFace[];
  /** Where the cards go, on a board of pairs (the letters the words are matched to, the shadows). */
  targets?: CatalogFace[];
  /** The answers of the board, where they are short words or pictograms. */
  answers?: string[];
  /** The right one among them — also given alone, when the answers are whole sentences. */
  right?: string;
  /** On a board that is not a choice of answers: the things laid out on it — words to pair, cards to put in order. */
  board?: string[];
}

export interface CatalogGame {
  /** As the game names it, and as the trial game is asked for it: `geography:flags`. */
  id: string;
  sub: string;
  icon: string;
  title: string;
  blurb: string;
  /** What the game tells a child before play — empty when it tells nothing. */
  intro: string;
  /** The set the game belongs to in its galaxy: a language of the Language galaxy. */
  set?: string;
  /** 1–3 stars, from and to: 1 — ages 4–6, 2 — 6–8, 3 — 8–10. */
  stars: [number, number];
  /** `path` — a ladder of steps, each harder; `free` — every task from the start. */
  kind: 'path' | 'free';
  steps: number;
  tasksPerLevel: number;
  mechanics: string[];
  /** How many different tasks a free-play game has. */
  tasks?: number;
  /** One task from the first, the middle and the last step — four of a game that has no steps. */
  samples: CatalogSample[];
}

export interface CatalogGalaxy {
  id: string;
  icon: string;
  title: string;
  games: CatalogGame[];
}

export function loadCatalog(lang: CatalogLang): CatalogGalaxy[] {
  return JSON.parse(readFileSync(new URL(`./${lang}.json`, import.meta.url), 'utf8')) as CatalogGalaxy[];
}

/** The drawings the tasks name (`CatalogFace.art`): the world map, the planets — an `<svg>` each, by name. */
export function loadArt(): Record<string, string> {
  return JSON.parse(readFileSync(new URL('./art.json', import.meta.url), 'utf8')) as Record<string, string>;
}

/** A sheet to print: rows of sums made by `game/scripts/sheets.mjs`. Numbers need no language, so one file serves all three. */
export interface CatalogSheet {
  id: string;
  /** The game its QR code and its button lead to. */
  game: string;
  ages: [number, number];
  /** The same sheet with other numbers: each a list of rows and their answers. */
  variants: { q: string; a: string }[][];
}

export function loadSheets(): CatalogSheet[] {
  return JSON.parse(readFileSync(new URL('./sheets.json', import.meta.url), 'utf8')) as CatalogSheet[];
}

/**
 * An observation — a journal game of the game (`game/docs/journal-games.md`): the child notes what they see each
 * morning, and the game says what it means. Not a game with tasks, so not in the catalogue of games: the site gives
 * it a section of its own. A picture is an emoji, or `art:<id>` — a drawing of `ObservationsFile.art`.
 */
export interface CatalogObservation {
  /** As the game names it, and as the trial game is asked for it: `observation:weather`. */
  id: string;
  sub: string;
  icon: string;
  title: string;
  blurb: string;
  intro: string;
  stars: [number, number];
  /** Notes are made before this hour of the morning (11 — before 11:00); null — at any time. */
  opensUntil: number | null;
  /** Artifacts for the day's first note. */
  reward: number;
  /** What the child is asked, in order: a choice of cards, a number, a clock. */
  steps: { kind: 'choice' | 'number' | 'clock'; ask: string; note?: string; options?: { icon: string; label: string }[]; min?: number; max?: number; step?: number; unit?: string }[];
  /** One example morning, and what the game says about it. */
  example: {
    time: { h: number; m: number };
    timeText: string;
    icons: string[];
    value?: { text: string; color?: string };
    headline: string;
    title: string;
    lines: { icon: string; text: string; why?: string }[];
    notes: { icon: string; text: string }[];
  };
}

type ObservationsFile = { art: Record<string, string> } & Record<CatalogLang, CatalogObservation[]>;
const observationsFile = (): ObservationsFile => JSON.parse(readFileSync(new URL('./observations.json', import.meta.url), 'utf8')) as ObservationsFile;

/** The observations written in a language. */
export function loadObservations(lang: CatalogLang): CatalogObservation[] {
  return observationsFile()[lang];
}

/** The drawings the observations name (`art:<id>` → an `<svg>`). */
export function loadObservationArt(): Record<string, string> {
  return observationsFile().art;
}

/** The years a game is for, read off its stars. */
export function agesOf(game: Pick<CatalogGame, 'stars'>): [number, number] {
  return [2 + 2 * game.stars[0], 4 + 2 * game.stars[1]];
}

/** A game's piece of an address: `word_problems` → `word-problems`. */
export const gameSlug = (sub: string): string => sub.replaceAll('_', '-');
