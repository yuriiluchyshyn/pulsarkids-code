/**
 * A task brought in from a game's content pack (`scripts/pack.mjs import`):
 * everything about it but its words, which are in the subject's JSON under
 * `<game>.tasks.<id>` — the prompt, the option labels, the three hints and
 * the facts.
 */
export interface PackTask {
  /** `T0001…`, the pack's own numbering; the key of its words. */
  id: string;
  /** What is asked (`TaskInstance.key`). */
  key: string;
  /** The path step it is new on. */
  level: number;
  /** The answers: a glyph (a sign, a number — the same in every language) or an emoji; a label is in the words. */
  options: { id: string; glyph?: string; emoji?: string }[];
  correctId: string;
  /** What each hint does on the board, rung by rung: `pulse` lights the right answer while it is said, `narrow` leaves two. */
  board: ('pulse' | 'narrow' | null)[];
  /** The task is its language's own (no twin in the voice's language). */
  own?: boolean;
  /** Which of its facts are told differently in each language (`own` — not paired with the voice's language). */
  ownFacts?: number[];
}

/**
 * One level of an arithmetic game's pack (`scripts/arithmetic.mjs import`): a row is
 * `expr|answer`, the sum as `games/math/arithmetic/number.ts` reads it — numbers `-12`, `0.75`, `3/4`,
 * `1:1/2`, the signs `+ - * /` between them. No words at all: the prompt and the hints are made
 * from the sum itself.
 */
export interface PackArithmeticLevel {
  /** What the level teaches (`int-carry`, `neg-10`, `dec-2`, `frac-same` …). */
  cat: string;
  /** The five tasks new at this level. */
  new: string[];
  /** Their five twins: the same kind of sum with other numbers, asked when a later level recalls this one. */
  side: string[];
}

/** An arithmetic game's whole pack. */
export interface PackArithmetic {
  /** How long the path is. */
  steps: number;
  levels: PackArithmeticLevel[];
  /** The levels where an intro of a new kind of sum begins (its words: `arith.<game>.intros.<level>` in the subject's JSON). */
  intros: number[];
}

/** A comparison «a ? b»: the two sides as written (a point for a decimal) and how they compare. */
export interface PackComparison extends PackTask {
  sides: [string, string];
  /** 1 — the left side is more, 0 — equal, −1 — less. */
  rel: 1 | 0 | -1;
}

/**
 * A task of the colour mixer (UI_COLOR_MIX): the child drips paints into a
 * bowl until it is the sample's colour. Its words (`prompt`, the colour's
 * `name`, the hints, the fact) are under `<game>.tasks.<id>`.
 */
export interface PackColorMix {
  id: string;
  key: string;
  level: number;
  /** The colour's id (the same colour with glitter has the same one). */
  color: string;
  /** The sample — exactly what the recipe mixes to. */
  hex: string;
  /** What gets painted once the colour is mixed. */
  emoji: string;
  /** The tubes on the table, by id. */
  tubes: string[];
  /** The glitters on the shelf. */
  glitters: string[];
  /** The fewest whole drops that make it (any multiple does too). */
  recipe: Record<string, number>;
  /** The glitter it needs, if any. */
  glitter?: string;
  /** How many drops the bowl holds, when not the usual twelve. */
  maxDrops?: number;
  /** What each hint does on the board: `compare`, `pulse:<tube>,…[,glitter:<id>]`, `ghost:answer`. */
  board: string[];
  own?: boolean;
  /** Which of its facts are told differently in each language. */
  ownFacts?: number[];
}

/**
 * A task of «Склади Карту» (UI_MAP_OUTLINE_PUZZLE): the child lays the coloured
 * pieces of a map into their outlines. The map's drawing is `outline` in
 * `games/geography/content/mapArt` (made from Natural Earth); the words
 * (`prompt`, the pieces' names, the hints, the facts) are under `<game>.tasks.<id>`.
 */
export interface PackMapPuzzle {
  id: string;
  key: string;
  level: number;
  /** The map it is laid on. */
  outline: string;
  /** Its pieces: [id, look] — the look (`map_relief`, `flag_ua`, `monument_eiffel`…) paints the piece. */
  pieces: [string, string][];
  /** What each rung of the ladder does on the board: `pulse:<piece>`, `arrow:<piece>-><slot>`, `ghost:answer`. */
  board: string[];
  own?: boolean;
  ownFacts?: number[];
}
