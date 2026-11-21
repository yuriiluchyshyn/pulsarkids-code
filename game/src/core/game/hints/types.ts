/**
 * A hint, described as data: what is said, beat by beat, what lights up while
 * each beat is said, and which picture it is drawn on.
 *
 * A generator writes one of these into its task (`payload.help`, or
 * `payload.told` for what is read out once the task is solved). The shell
 * plays it (`components/hints/HintStage`): it speaks one beat, waits for the
 * voice to reach its last word, and only then goes on to the next — so a
 * picture never runs ahead of what is being said. Whatever is on the screen
 * and has an id — a hand of the board's clock, a slice of the pie, a bubble,
 * a letter of the alphabet strip — blinks while a beat names it
 * (`useHintFocus`).
 *
 * Pure types, no React: generators import them under `node --test`.
 */
import type { ClockTime, FractionValue, Glyph } from '@/core/game/templates/types';
import type { GeoSpec } from '@/core/game/templates/geo';

/** One beat of a hint: a sentence, and what is shown while it is said. */
export interface HintBeat {
  /** What is said and shown. May carry `say` marks (`core/language/marks`) and, in a board's script, `{holes}`. */
  text: string;
  /**
   * The parts of the screen that blink while this beat is being said, by id:
   * `hand:hour`, `slice:3`, `glyph:0`, `piece:p2`, `bubble:b4`, `abc:T`,
   * `choice:gt` (an answer card). Several blink one after another, in the order given — so
   * «one, two, three» lights the slices as they are counted.
   */
  focus?: string[];
  /** Which part of the scene appears with this beat (and stays): `sign`, `cut`, `total`… */
  show?: string;
  /** A colour mark in front of the line, the colour of what it speaks of (the clock's hands). */
  tone?: 'hour' | 'minute' | 'day' | 'sum';
  /**
   * In a board's script: the beat is said only when this hole is filled with
   * something (`if`), or only when it is not (`unless`) — «what is left over»
   * only when something is. Settled by `fillScript`.
   */
  if?: string;
  unless?: string;
}

/** When the shell opens a help script. Absent fields keep the game's usual rule. */
export interface HintWhen {
  /** After this many wrong answers to the task (the shell's own default is two). */
  mistakes?: number;
  /** Also after a long while with no answer (`GameScreen`'s `EXPLAIN_IDLE_MS`), counted as no mistake. */
  idle?: boolean;
}

/**
 * A whole hint. `by: 'board'` — the board plays it itself, because what it
 * says depends on something only the board knows (the tile just stepped on,
 * the letter due next); the board fills the script's `{holes}` first
 * (`fillScript`). Otherwise the shell plays it when help is due (`after`).
 */
export interface HintScript {
  /** The picture the help is drawn on, under the board. None: the board itself is the picture. */
  scene?: HintScene;
  beats: HintBeat[];
  by?: 'board';
  after?: HintWhen;
}

// ------------------------------------------------------------------ Scenes —

/** The clock the hint reads, drawn in the help (when the board shows none of its own). */
export interface ClockScene {
  kind: 'clock';
  time: ClockTime;
  /**
   * Where the hands start: when the beat that `show`s `move` comes, they turn from here to `time` (the long hand
   * walking from 5:00 to 5:30). Once `labels` is shown, the minutes stand written round the face (5, 10, 15…).
   */
  from?: ClockTime;
  /** Drawn only from the beat that `show`s this on (the board has a face of its own until then). */
  appear?: string;
}

/** The strip of a whole day — night, morning, day, evening, 0 to 24 — with a mark at `hour24`. */
export interface DayScene {
  kind: 'day';
  hour24: number;
  /** Drawn only from the beat that `show`s this on. */
  appear?: string;
}

/**
 * A sum of fractions on strips of one length: each cut into as many parts as
 * its bottom number says, as many coloured as its top one. Each beat `show`s
 * one stage: `first`, `second`, `cut` (both re-cut into the same parts),
 * `move` (the parts of the second strip travel onto the first — adding —
 * or go out of it — taking away), `total` (the sum written out under the strip),
 * `reduced`. The parts keep their identity from stage to stage, so the scene
 * can move them rather than redraw them.
 */
export interface StripsScene {
  kind: 'strips';
  op: '+' | '−';
  a: FractionValue;
  b: FractionValue;
  /** The same two fractions on one bottom, when the task's bottoms differ. */
  same?: { a: FractionValue; b: FractionValue };
  total: FractionValue;
  /** The answer as the board writes it, when it is simpler than `total`. */
  reduced?: FractionValue;
}

/**
 * How a multiple of a number gives itself away:
 *
 *   `ending`  it ends in one of a few digits (2, 5, 10)
 *   `digits`  its digits add up to a multiple of the number (3, 9)
 *   `twice`   halve it, and halve what is left (4, 8)
 *   `pair`    it divides by both of two smaller numbers (6)
 *   `count`   there is no short rule (7) — count it out
 */
export type DivisibleRule = 'ending' | 'digits' | 'twice' | 'pair' | 'count';

/**
 * Why a number is, or is not, a multiple of `by` — drawn about the number the
 * child stepped on, which the board passes as the hole `{n}`. Focus ids:
 * `div:groups`, `div:left` (what is left over), `div:mark` (what the rule looks at).
 */
export interface DivisibleScene {
  kind: 'divisible';
  by: number;
  how: DivisibleRule;
  /** `ending`: the digits a multiple ends in. `pair`: the two numbers. `twice`: the halvings. */
  marks: number[];
}

/**
 * The whole alphabet in a strip, so the child can find where the letters of
 * the task stand in it. Focus ids: `abc:<LETTER>`.
 */
export interface AlphabetScene {
  kind: 'alphabet';
  /** As they are written, in order. */
  letters: string[];
  /** How each is said, when the voice reads the letters by name (the child's own alphabet). */
  names?: string[];
}

/**
 * The elevator of the negative numbers (and of a long line of adding and taking away): the cabin stands on `start`
 * and takes the rides of `moves` one after another (up when positive, down when negative; subtracting a negative
 * number is a ride up), stopping on `start + the sum of moves`. The beats `show` its stages: `start` (the cabin),
 * `move1`, `move2` … (the rides, each drawn as an arrow), `end` (a dashed cabin where it stops, not yet named).
 */
export interface LiftScene {
  kind: 'lift';
  start: number;
  moves: number[];
  /** The floors are `step` apart in units of 1/`den`: 1 for whole numbers, 10 for tenths, the common bottom for fractions. */
  den: number;
  /** The floors are numbered as fractions (over `den`), not as decimals. */
  fractions: boolean;
  /** Decimals are written with a comma. */
  comma: boolean;
}

/**
 * The number line of a sum with a number below zero whose answer is at or above zero (`−5 + 8`, `2 − (−3)`): a dot on
 * `start`, one hop of `moves[0]` to the right (more) or to the left (less), zero marked in green. The beats `show`
 * `start` (the dot), `move1` (the hop, with its size written on it), `end` (a «?» where it lands, not yet named).
 * The elevator is kept for an answer below zero (`LiftScene`).
 */
export interface LineScene extends Omit<LiftScene, 'kind'> {
  kind: 'line';
}

/**
 * A line of sums done one after another: it starts from `start`, and every step turns the number into the next
 * (`sign` and `by` are the step as written, `to` the number it gives — `?` for the last, which the child finds).
 * The beats `show` `start`, `step1`, `step2` …, each laying one more step on the line.
 */
export interface ChainScene {
  kind: 'chain';
  start: string;
  steps: { sign: string; by: string; to: string }[];
}

/**
 * The signs of a product or a share: the two numbers with a minus badge on every negative one; then the badges
 * are paired (two minuses make a plus), and the sign of the answer is named. The beats `show` `numbers`, `rule`, `sign`.
 */
export interface SignsScene {
  kind: 'signs';
  a: string;
  b: string;
  /** × or ÷ as it is written. */
  sign: string;
  aNegative: boolean;
  bNegative: boolean;
}

/**
 * A sum written in columns, place under place (and point under point). The arrays run left to right, one cell to a
 * column, blank (`''`) before the number begins. `carry[k]` — the column `k` carries into (or, taking away, borrows
 * from) the column on its left. The beats `show` `numbers` (the two numbers set under each other), `place` (the place
 * the work begins at, with its digit and its carry) and `all` (every place; the last digit of the answer a «?»).
 */
export interface ColumnsScene {
  kind: 'columns';
  sign: '+' | '−';
  a: string[];
  b: string[];
  /** The answer's digits; the child finds the last one, so it is read from here only up to the stage shown. */
  r: string[];
  carry: boolean[];
  /** How many columns stand after the point (0: whole numbers). */
  point: number;
  /** The decimal separator to draw. */
  separator: string;
}

/** A piece of a line of a `RowsScene`: a number, a sign, or a mark on part of one. */
export interface RowPiece {
  text: string;
  /** `dim` a part set aside, `strike` a part taken away, `new` a part put on, `mark` a part to look at, `unknown` the answer. */
  tone?: 'dim' | 'strike' | 'new' | 'mark' | 'unknown';
  /** Written close against the piece before it (the zeros of a number, its digits). */
  glue?: boolean;
  /** A fraction, the top over the bottom (`text` is it in one line). */
  fraction?: { top: string; bottom: string };
}

/**
 * A sum worked out line under line, each line a row of pieces (zeros set aside and put back, a number cut into
 * its places, a point moved). The beats `show` `row1`, `row2` … — each lays one more line under the others.
 */
export interface RowsScene {
  kind: 'rows';
  rows: RowPiece[][];
}

/**
 * The shop's help (`ShopScene.tsx`), its parts brought out stage by stage (`show`):
 *   `row`   the prices of a basket in one line, each beside its picture: «🚗 4 + 🚂 8 = ?»;
 *   `note`  the note paid as a bar, the price coloured in and the rest dashed with a «?» — that is the change;
 *   `hops`  a number line from where counting starts to where it ends, jumped along in hops («+3», «+10»), each with
 *           the coins it is counted out in.
 * Every text is the generator's, in the task's language.
 */
export interface ShopScene {
  kind: 'shop';
  row?: { emoji: string; text: string }[];
  note?: { paid: string; price: string; share: number };
  hops?: { from: string; steps: { by: string; to: string; coins?: string[] }[] };
}

/**
 * A geometry picture the help draws on (`GeoArt`), brought out stage by stage: `what` (what the thing is — one cell
 * of area, the fence, equal sides ticked) and `how` (how to count it — everything numbered).
 */
export interface GeoScene {
  kind: 'geo';
  art: GeoSpec;
}

/**
 * The rule card of a path of numbers («Зоряна Стежка», «Числовий лабіринт»), drawn under its words: a sample of
 * numbers that fit the rule, or — for a star path that steps — the stars walked so far with every hop written between
 * them and a «?» after the last hop.
 */
export interface RuleCardScene {
  kind: 'ruleCard';
  sample?: Glyph[];
  strip?: { stars: Glyph[][]; hops: string[] };
}

/** A food cut into `denom` equal slices, none coloured — the hint counts them round, numbering each (`slice:<i>`). */
export interface PieScene {
  kind: 'pie';
  food: string;
  denom: number;
}

export type HintScene = PieScene | RuleCardScene | GeoScene | ClockScene | DayScene | StripsScene | DivisibleScene | AlphabetScene | LiftScene | LineScene | ChainScene | SignsScene | ColumnsScene | RowsScene | ShopScene;
