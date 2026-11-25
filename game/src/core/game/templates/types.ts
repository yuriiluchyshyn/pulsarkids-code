import { Mechanics } from '@/core/game/kernel/mechanics';
import type { CurrencyId } from '@/core/game/content/currency';
import { DEFAULT_LANG, language, type LangCode } from '@/core/language';
import type { HintBeat, HintScene, HintScript } from '@/core/game/hints/types';
import type { GlitterId } from './colorMix';
import type { MazeRule } from './validate';
import type { GeoSpec } from './geo';
/**
 * Declarative task payloads for the CORE UI templates (PRD v4.0 §3.2).
 *
 * A game built on a template is pure data: its module produces one of these
 * payloads per task and uses `TemplateGameView` as its `GameView`. The
 * template (Presentation Layer) renders it and reports right/wrong attempts;
 * queueing and repeats stay in the Engine Layer.
 */

/** A simple fraction, drawn vertically (numerator over denominator). */
export interface FractionValue {
  n: number;
  d: number;
}

/**
 * A number of a sum drawn in the colour of its group of cubes in the counting
 * helper: the first number (`a`) or the second (`b`).
 */
export interface TonedGlyph {
  text: string;
  tone: 'a' | 'b';
}

/** A piece of a math line: plain text ("+", "=", "7"), a toned number or a fraction. */
export type Glyph = string | TonedGlyph | FractionValue;

/** A food cut into `denom` equal slices with `filled` of them highlighted. */
export interface PieValue {
  food: string;
  denom: number;
  filled: number;
}

/**
 * Something to count by touch, offered in the helper panel when the child
 * needs it: dots in rows of ten (two colours for the two numbers of a sum; a
 * difference crosses out the ones taken away), equal rows of dots
 * (multiplication), or a whole group shared out into equal sectors of a circle
 * (division; what does not divide is cut up).
 */
export type Counting =
  | { kind: 'towers'; count: number; parts?: number[]; crossed?: number }
  | { kind: 'groups'; rows: number; cols: number }
  | { kind: 'share'; total: number; parts: number }
  /** Equal rows of base-ten blocks, for numbers too big for dots; `caption` says «rows · in each» (a product). */
  | { kind: 'blocks'; rows: number; each: number; caption?: boolean };

/** A time shown on an analogue clock face (`h` 1–12, `m` 0–59). */
/** What a rung of a ladder of hints does to the answers on the board (`TemplateBase.hintsTrim`). */
export type HintTrim = 'half' | 'two' | 'answer' | null;

export interface ClockTime {
  h: number;
  m: number;
}

/** A patch of colour (the colour lessons); `shine` makes it glitter like gold or silver. */
export interface Swatch {
  color: string;
  shine?: boolean;
}

/** Anything a child can look at, tap or drag. */
export interface Card {
  id: string;
  /** Big pictogram — the primary, pre-reader-friendly face of the card. */
  emoji?: string;
  /**
   * A real picture (a portrait) shown instead of `emoji`, which stays as the
   * stand-in if the file does not load. A light square WebP from `public/`.
   */
  image?: string;
  /** Short text label. Cards with a label get a tap-to-hear speaker button. */
  label?: string;
  /** Math content rendered instead of `label` (numbers, fractions). */
  glyphs?: Glyph[];
  /** What the speaker button says. Defaults to `label`. */
  speak?: string;
  /** A drawn, turning planet shown instead of `emoji` — its id (`'mars'`, see `PlanetArt`). */
  planet?: string;
  /** A figure drawn on a small cell grid (geometry answers). */
  shape?: { cols: number; rows: number; cells: number[] };
  /** A geometry picture: a flat figure, an angle, a solid, a net, a building of cubes (`GeoArt`). */
  geo?: GeoSpec;
  /** A drawn clock face showing this time. */
  clock?: ClockTime;
  /** A food cut into `denom` slices, the first `filled` coloured (fractions: «find the picture»). */
  pie?: PieValue;
  /** A blob of colour instead of a picture (the colour lessons). */
  swatch?: Swatch;
  /** Draw the pictogram as a black shadow of itself (shadow lotto). */
  silhouette?: boolean;
  /** How soft the edge of that shadow is, in pixels — softer is harder to recognise. */
  blur?: number;
  /** Language the speaker reads this card in. Default: Ukrainian. */
  lang?: SpeechLang;
  /**
   * The picture (`image` / `emoji`) is only an association cue for the label.
   * It fades once the child knows the answer (`core/game/cues`).
   */
  cue?: boolean;
}

/** Languages the voice can read a card in. */
export type SpeechLang = LangCode;

interface TemplateBase {
  /** Picture / math line shown above the answers. */
  stimulus?: {
    emoji?: string;
    /** A real picture shown instead of `emoji` (see `Card.image`). */
    image?: string;
    /** Id of a drawn illustration (see LandmarkArt) — shown instead of `emoji`. */
    art?: string;
    glyphs?: Glyph[];
    /** A drawn clock face showing this time. */
    clock?: ClockTime;
    /** A splash of colour to name (the colour lessons). */
    swatch?: Swatch;
    /** A figure drawn on a small cell grid. */
    shape?: { cols: number; rows: number; cells: number[] };
    /** A finished tangram figure, drawn in colour (100×100 canvas). */
    pieces?: TangramPiece[];
    /**
     * A word problem laid out as a row of picture chips — what is known and
     * what is asked: [🍎🍎 «7 грн»] [💵 «10 грн»] [❓ «здача»].
     */
    scene?: { emoji: string; label?: string }[];
    /** A food cut into slices, some highlighted (fractions). */
    pie?: PieValue;
    /** A shop basket: the things, how many, their price tags. */
    basket?: BasketLine[];
    /** A geometry picture (`GeoArt`). */
    geo?: GeoSpec;
    caption?: string;
  };
  /** Spoken how-to, played when the helper appears. */
  hint?: string;
  /** Short spoken fact that rewards a correct answer. */
  fact?: string;
  /**
   * A tap-to-count model shown below the board once the child needs help. A
   * task that has one keeps all its answers on the board — counting is the help.
   */
  counting?: Counting;
  /**
   * A picture of the task's own clues, shown below the board once the child
   * needs help (riddles): the three animals stood in their row, the week with
   * today marked. Like `counting`, it keeps every answer on the board — the
   * help is something to think with, not fewer answers to guess from.
   */
  clue?: Clue;
  /**
   * A rule this task stands on (the order of operations, brackets). It is
   * taught by an animated lesson the first time the child meets it, and again
   * when the child taps one of its `traps` (`components/templates/RuleLesson`).
   */
  lesson?: Lesson;
  /**
   * The help, as a script (`core/game/hints`): what is said beat by beat, what
   * blinks while each beat is said, and which picture it is drawn on. The
   * shell plays it when help is due — or the board does, when what it says
   * depends on the board (`by: 'board'`).
   */
  help?: HintScript;
  /**
   * A ladder of hints (a content pack's three: a nudge, a way to think, almost
   * the answer). The first rung opens when help is due, and every further
   * mistake opens the next — each said as it opens, the earlier ones still
   * standing above it (`core/game/hints/script` → `hintRung`, `ladderOf`). A
   * rung's `focus` blinks while it is said (`choice:<id>` — an answer card).
   * A task with a ladder keeps every answer on the board: the words are the help.
   */
  hints?: HintBeat[];
  /** A picture drawn under the ladder, its parts brought out as the rungs open (each rung's `show`). */
  hintsScene?: HintScene;
  /** After how many wrong answers the ladder's first rung opens (the game's own rule when absent). */
  hintsAfter?: number;
  /**
   * Which rung of the ladder takes answers off a tap-the-answer board, by the rung's place: `half` hides half of
   * the others, `two` leaves the right one and one other, `answer` leaves only the right one, lit. A ladder without it keeps every answer on the board.
   */
  hintsTrim?: HintTrim[];
  /** The ladder's first rung also opens after a long while with no answer (`EXPLAIN_IDLE_MS`), counted as no mistake. */
  hintsOnIdle?: boolean;
  /**
   * What is read out once the task is solved, as a script: the same sentence
   * as `outro`, beat by beat, with the parts of the board each beat names
   * blinking as it is said («…три круглі пелюстки — на стеблі»).
   */
  told?: HintScript;
}

/** One line of a lesson's worked example: the row as it stands, and the part done next. */
export interface LessonStep {
  /** The row: numbers, signs, brackets, `=`. */
  tokens: string[];
  /** The tokens `[from, to]` (inclusive) worked out on the way to the next row. */
  focus?: [number, number];
  /** What is said about this step: «Спершу множимо: 3 × 4 = 12». */
  note?: string;
}

/** A rule taught by an animated lesson (see `TemplateBase.lesson`). */
export interface Lesson {
  /** Which rule: remembered per child as the seen tip `lesson.<id>`. */
  id: string;
  title: string;
  /** The rule in words, shown and read out. */
  text: string;
  /** A worked example that is never the task itself, so nothing is given away. */
  steps: LessonStep[];
  /** For comparison: the same numbers in another order (brackets lesson). */
  contrast?: LessonStep[];
  /** What introduces `contrast`: «А без дужок спершу множимо, і відповідь інша:». */
  contrastText?: string;
  /** Shown when a trap was tapped: where to start in THIS task (no answer). */
  again: string;
  /** Answers that come from doing it in the wrong order. */
  traps: string[];
}

/** One thing in a clue picture. */
export interface ClueCell {
  /** A pictogram, a number or a short word. */
  glyph: string;
  /** Small text under it (a name, a place number). */
  note?: string;
  /** The one the story is about. */
  mark?: boolean;
  /** Ruled out by the story. */
  crossed?: boolean;
  /** A bar under the thing, this many steps tall: «вищий», «старший». */
  level?: number;
  /** What stands between this cell and the one before it: «+2», «→», «✂️». */
  link?: string;
}

/** Rows of things laid out the way the story tells them. */
export interface Clue {
  rows: { label?: string; cells: ClueCell[] }[];
  /** What the two ends of a row mean: [«ліворуч», «праворуч»]. */
  ends?: [string, string];
  /** Many small things to count (a queue, a string of beads): smaller cells. */
  dense?: boolean;
}

/** UI_GRID_CHOICE — tap one card out of N. */
export interface GridChoicePayload extends TemplateBase {
  template: Mechanics.GridChoice;
  /** 3 — the usual 3×3 board; 1 — a list, for answers that are whole sentences. */
  cols: 1 | 2 | 3;
  options: Card[];
  correctId: string;
}

/** UI_DRAG_MATCH — drag every item onto its slot. */
export interface DragMatchPayload extends TemplateBase {
  /** The item the spoken `hint` is about: the helper lights its pair first. */
  lead?: string;
  template: Mechanics.DragMatch;
  items: Card[];
  slots: Card[];
  /** itemId → slotId. */
  pairs: Record<string, string>;
}

/** UI_CHRONO_SEQUENCE — put the cards in order. */
export interface SequencePayload extends TemplateBase {
  template: Mechanics.ChronoSequence;
  /** Cards in the CORRECT order. */
  cards: Card[];
  /** Card ids in the shuffled order they start in. */
  initial: string[];
  orientation: 'horizontal' | 'vertical';
  /** Labels of the first and last place. Default: «найдавніше» / «найновіше». */
  ends?: [string, string];
  /**
   * The whole row the cards are a part of, in the right order — shown as a
   * small strip below the board once the child needs help (the Sun and all
   * eight planets, for three planets to arrange).
   */
  guide?: Card[];
  /**
   * How the timeline is checked (UI Template & UX Spec v2.0 §3.3): `instant_slot` — every place takes only its own
   * card, fixed at once; `full_timeline` — the whole line is filled, then read from its start. Default: instant for
   * three cards or fewer, the whole line for more (`sequenceCheckMode`).
   */
  validationMode?: 'instant_slot' | 'full_timeline';
  /** What each place of the axis is called, shown with the help (`Давнина` → `Наші дні`, `Крок 1: ґрунт`). */
  nodes?: { slotLabel?: string }[];
  /** How the axis is dressed: a portal of history, a cycle of nature, an orbit. Default: plain. */
  timelineTheme?: 'history_portal' | 'nature_cycle' | 'space_orbit';
}

/** UI_MAP_PUZZLE — tap a region, or drag a marker onto it. */
export interface MapPuzzlePayload extends TemplateBase {
  template: Mechanics.MapPuzzle;
  /** Which layer of the world map is interactive. */
  layer: 'continents' | 'oceans';
  mode: 'tap' | 'drag';
  /** The thing being placed (drag mode) or travelling (tap mode). */
  marker: Card;
  targetId: string;
}

/** How a piece of «Склади Карту» is painted: one colour, or the stripes of a flag. */
export interface PiecePaint {
  fill: string;
  /** A flag's stripes, top to bottom (`h`) or left to right (`v`). */
  stripes?: string[];
  dir?: 'h' | 'v';
  /** What stands on a round piece (a capital's landmark, a peak, a waterfall). */
  icon?: string;
}

/**
 * UI_MAP_OUTLINE_PUZZLE — «Склади Карту»: the coloured pieces of a real map (or of a drawing:
 * the Earth cut open, a volcano) are laid into their grey outlines. The drawing is `outline`
 * in `core/game/templates/mapArt` (stage file `stage`); every piece is a slot there.
 */
export interface MapOutlinePayload extends TemplateBase {
  template: Mechanics.MapOutlinePuzzle;
  outline: string;
  /** Which file of `mapArt` holds the drawing (`s<stage>.json`): only one stage is loaded at a time. */
  stage: number;
  pieces: { id: string; label: string; speak?: string; lang?: SpeechLang; paint: PiecePaint }[];
  /**
   * What each rung of the ladder does on the board (by `hintRung`): `pulse:<piece>` — its outline
   * glows; `arrow:<piece>-><slot>` — an arrow from the piece to its outline; `ghost:answer` — every
   * outline still empty shows its piece faintly.
   */
  boards: string[];
}

/**
 * What already stands on the right pan of the scales: a line with a gap (`4 + ?`, `20 − ?`, `? × 3`) the weight
 * goes into, or a whole line (`9 − 2`) when the child only says which way the beam tips.
 */
export interface BalanceRight {
  glyphs: Glyph[];
  /** The gap: the pan weighs `known op w` (or `w op known` when the gap comes `first`) with weight `w` in it. */
  slot?: { op: '+' | '-' | '*' | '/'; known: number; first: boolean };
  /** What the pan weighs when it has no gap. */
  value?: number;
}

/**
 * UI_BALANCE_SCALE — the scales. The left pan holds a line; the child puts the weight that balances it on the right
 * pan — into the gap of the right pan's own line, when it has one — or, with `tilt`, says which way the beam goes.
 * A negative weight is a balloon: it pulls its pan up.
 */
export interface BalanceScalePayload extends TemplateBase {
  template: Mechanics.BalanceScale;
  left: { glyphs: Glyph[]; value: number };
  right?: BalanceRight;
  /** The weights on the tray; none with `tilt`. */
  weights: (Card & { value: number })[];
  /** The child says which way the beam goes: −1 the left pan down, 0 level, 1 the right pan down (`scaleTilt`). */
  tilt?: -1 | 0 | 1;
  /** What each pan weighs, written under it from the ladder's second rung on. */
  weighs?: { left: Glyph[]; right?: Glyph[] };
  /** Coloured dot groups for the helper cloud (e.g. [3, 4] for 3 + 4), drawn on the second rung of a small sum. */
  hintDots?: number[];
}

/** UI_SORTER_BINS — send the object to the right container. */
export interface SorterBinsPayload extends TemplateBase {
  template: Mechanics.SorterBins;
  item: Card;
  bins: Card[];
  correctBinId: string;
  /** binId → friendly line that bin "says" when the object does not belong
   *  there (e.g. «Бр-р-р, тут занадто холодно!»). */
  wrongSay?: Record<string, string>;
}

/** Cash tray (UI_DRAG_MATCH family) — put coins down until they add up. */
/** One line of a shop basket: what, how many, and its price tag as written («4 грн», «10 грн 50 коп»). */
export interface BasketLine {
  item: Card;
  count: number;
  tag: string;
}

export interface CashTrayPayload extends TemplateBase {
  template: Mechanics.CashTray;
  item: Card;
  /** The sum to lay on the tray: a price, a basket, or the change to give. */
  price: number;
  /** Coins and notes on offer, in whole units of `currency` — or in its small change, with `minor`. */
  wallet: number[];
  /** The money this till takes. Default: hryvnias. */
  currency?: CurrencyId;
  /** Sums are counted in the small change (kopecks, cents): `price` and `wallet` too, 100 of them to a whole. */
  minor?: boolean;
  /** The price tag as written, when it is more than a number («10 грн 50 коп»). */
  tag?: string;
  /** Instead of one thing: a basket of them, each with its tag. */
  basket?: BasketLine[];
  /** Over the tray, when what is laid is not the price: the change, as a line («50 − 37»). */
  ask?: Glyph[];
  /** The ladder's second rung: the sum taken apart the way it is paid («30» + «7»), as written. */
  parts?: string[];
  /** The ladder's third rung: the coins of `wallet` (by index) that make the sum. */
  exact?: number[];
}

/** Tangram (UI_DRAG_MATCH family) — rebuild a silhouette from shapes. */
export interface TangramPiece {
  id: string;
  shape: 'triangle' | 'square' | 'circle' | 'rect' | 'oval' | 'rhombus' | 'trapezoid' | 'pentagon' | 'hexagon' | 'semicircle';
  /** Placement on a 100×100 canvas. */
  x: number;
  y: number;
  size: number;
  rotate?: number;
  color: string;
}

export interface TangramPayload extends TemplateBase {
  template: Mechanics.Tangram;
  figure: string;
  pieces: TangramPiece[];
}

/** Grid overlay — build a pen of a given area by colouring cells. */
export interface GridAreaPayload extends TemplateBase {
  template: Mechanics.GridArea;
  cols: number;
  rows: number;
  targetArea: number;
  /** The pen must also have this perimeter: the board shows both, live, as the cells are coloured. */
  targetPerimeter?: number;
}

/**
 * A food cut into `denom` equal slices: the child taps slices to colour them in until `target` of them are coloured
 * («colour 3 of 8»), then confirms. Which slices does not matter — they are all equal.
 */
export interface PiePaintPayload extends TemplateBase {
  template: Mechanics.PiePaint;
  food: string;
  denom: number;
  target: number;
}

/** Number maze — walk the grid stepping only on cells that fit the rule. */
export interface NumberMazePayload extends TemplateBase {
  template: Mechanics.NumberMaze;
  cols: number;
  rows: number;
  /** Row-major cell values. */
  cells: number[];
  /** Cell indices of the route, start → finish. */
  path: number[];
  /**
   * Cells of side corridors: they fit the rule too, but lead to a dead end
   * and the child has to walk back. Empty / absent — one way through.
   */
  open?: number[];
  /** The rule, when it is "divisible by" — lets the content check verify the grid. */
  divisor?: number;
  /** The rule as data (`validate.ts` → `fitsRule`): what may be stepped on. `cells` hold the values it is checked on. */
  rule?: MazeRule;
  /** What a cell shows, when it is not its number: a sum («3 × 4»), a fraction, a decimal. */
  labels?: Glyph[][];
  /** The ladder's first rung: the rule, a sentence and a row of samples, shown over the board and said. */
  card?: { text: string; sample: Glyph[] };
  /** The ladder's second rung: under each cell around the mascot, why it fits or not («36 = 4 × 9», «20 − 9 = 11»). */
  checks?: string[];
  /** What is said as the second and third rungs open. */
  ladder?: { checks: string; next: string };
  /** Why a cell does not fit, for rules the board's own help (`help`, divisibility) does not explain — by cell. */
  cellHelp?: (HintScript | null)[];
}

/** A star of a star path: where it shines (px on the sky), its number, and the check written beside its ray. */
export interface PathStar {
  id: string;
  x: number;
  y: number;
  label: Glyph[];
  /** «8 + 3 = 11», «36 = 4 × 9» — why it fits or not, shown on the ladder's second rung. */
  check: string;
  /** Why it does not fit, said when it is tapped (a star off the path). */
  why?: string;
}

/**
 * UI_STAR_PATH — «Зоряна Стежка»: from the star the child stands on, rays run out to two to six stars; the child taps
 * the one the rule leads to, and new rays light from it, until the path reaches the finish. Sometimes the path is a
 * real constellation, drawn and named at the end.
 */
export interface StarPathPayload extends TemplateBase {
  template: Mechanics.StarPath;
  stars: PathStar[];
  rays: { from: string; to: string }[];
  /** The way, from the first star to the finish. */
  path: string[];
  /** What each hop of the way does, when the rule is a step («+3», «×2»): written on the strip of the first rung. */
  hops?: string[];
  /** The ladder's first rung: the rule in words and samples. */
  card: { text: string; sample: Glyph[] };
  /** What is said as the second and third rungs open. */
  ladder: { checks: string; next: string };
  /** After how many wrong stars the ladder begins: one on a sky of up to four rays, two on a busier one. */
  ladderAfter: number;
  /** The path is a constellation: its name and picture, shown with its lines when the path is done. */
  constellation?: { name: string; emoji: string };
}

/**
 * Bubble pop (UI_CHRONO_SEQUENCE family) — soap bubbles float about; the child
 * pops them in the right order (letters of the alphabet, syllables or letters
 * of a word). Two bubbles with the same face are interchangeable.
 */
export interface BubblePopPayload extends TemplateBase {
  template: Mechanics.BubblePop;
  /** Bubbles in the CORRECT popping order. */
  bubbles: Card[];
  /** Decoy bubbles that never pop. */
  extras?: Card[];
  /** What is being built (picture, word, speaker) — shown above the bubbles. */
  target?: Card;
}

/** One star of a dot-to-dot figure, on a 100×100 canvas. */
export interface DotStar {
  x: number;
  y: number;
  label: string;
}

/**
 * Dot-to-dot (UI_CHRONO_SEQUENCE family) — join the stars in the order of
 * their labels; the finished line reveals the figure.
 */
export interface DotToDotPayload extends TemplateBase {
  template: Mechanics.DotToDot;
  /** Stars in the CORRECT joining order. */
  stars: DotStar[];
  /** What the finished drawing turns out to be. */
  figure: { name: string; emoji: string };
  /**
   * «Знайди сузір’я»: the stars carry no labels and are lost among `decoys` —
   * other stars of the sky. The child finds the figure by its slightly bigger
   * stars (`ratio` times a decoy's size) and joins them, in any order.
   */
  find?: {
    decoys: { x: number; y: number }[];
    ratio: number;
    /**
     * How the sky looks (Bugfix & Game Spec v2.0 §4): `scale` — every star drawn smaller (what a finger can touch
     * stays as big), `pulse` — every star pulses, the figure's brighter, `clouds` — slow nebulae drift over the
     * stars and hide them (a star under one can still be touched).
     */
    look?: { scale: number; pulse: boolean; clouds: 0 | 1 | 2 };
  };
}

/** A tube of paint on the mixer's table. */
export interface MixTube {
  id: string;
  name: string;
  /** Its colour (hex) — what one drop of it alone looks like. */
  color: string;
}

/** A glitter on the mixer's shelf: an effect over the paint, never a colour. */
export interface MixGlitter {
  id: GlitterId;
  name: string;
}

/**
 * Colour mixer — the child drips paints into a bowl, a drop a tap, and the
 * bowl shows the mix of every drop at once (pigments, `core/game/templates/
 * colorMix`), on the right way or not. The task is solved only when the bowl
 * is the sample's colour — the recipe in any multiple, or the same colour by
 * another way — with the sample's glitter.
 */
export interface ColorMixPayload extends TemplateBase {
  template: Mechanics.ColorMix;
  /** The sample: its colour, its caption, its glitter, and what gets painted once it is mixed. */
  target: { name: string; color: string; glitter?: GlitterId; emoji: string };
  tubes: MixTube[];
  /** The glitter shelf — empty until the path brings the first one. */
  glitters: MixGlitter[];
  /** The fewest whole drops that make the colour, by tube id. */
  recipe: Record<string, number>;
  /** How many drops the bowl holds. */
  maxDrops: number;
  /**
   * What each rung of the ladder does on the board, once open (and for the
   * rest of the task): `compare` — the bowl halved, the mix beside the sample,
   * and which way it still has to go; `pulse:<tube>,…[,glitter:<id>]` — those
   * tubes and that glitter blink, the rest fade; `ghost:answer` — the
   * recipe's drops stand faintly over their tubes.
   */
  boards: string[];
}

/**
 * Letter table (UI_DRAG_MATCH family) — a run of the alphabet laid out in
 * rows. Either some places are empty and their letters wait in a tray to be
 * dragged in, or the table is full but two letters have swapped places and
 * the child taps one of them.
 */
export interface LetterGridPayload extends TemplateBase {
  template: Mechanics.LetterGrid;
  cols: number;
  /** The letters in the CORRECT order, row by row. */
  cells: Card[];
  /** Indices of the cells that start empty; their letters wait in the tray. None in a "find the mistake" task. */
  gaps: number[];
  /** Show a pale copy of the letter in every empty cell — the very first steps. */
  ghosts?: boolean;
  /** "Find the mistake": the two cells whose letters stand in each other's place. Tapping either answers. */
  swapped?: [number, number];
}

/** How a jigsaw picture is cut: columns × rows (`docs/architecture/history-interactive-boards.md`). */
export type TilePuzzleGrid = '2x2' | '3x2' | '3x3';
/** `tray` — pieces wait in a tray below a frame; `board_shuffle` — one big field, neighbours snap together. */
export type TilePuzzleMode = 'tray' | 'board_shuffle';

/**
 * UI_TILE_PUZZLE — a picture cut into jigsaw pieces with real tabs and blanks (`core/game/templates/jigsaw`). In
 * `tray` mode the pieces are laid into a frame, each into its own place; in `board_shuffle` they lie mixed on one
 * field and two neighbours brought together the right way snap into a group that moves as one. Done when the
 * picture is whole; then its `picture.label` is shown and read.
 */
export interface TilePuzzlePayload extends TemplateBase {
  template: Mechanics.TilePuzzle;
  grid: TilePuzzleGrid;
  mode: TilePuzzleMode;
  /** The pieces' outlines drawn on the frame (or the middle of the field): the easier steps. */
  showOutlines: boolean;
  /** What is cut: `image` (a square WebP of `public/`), else `emoji` drawn big; `label` — its name, said when whole. */
  picture: Card;
  /** The order the pieces start in (tray mode: in the tray; field mode: where they lie) — never the solved one. */
  initialOrder: number[];
  /** Makes the tabs: the same seed cuts the same pieces. */
  seed: number;
  /**
   * What each rung of the ladder does on the board (by `hintRung`): `pulse:tile_<n>` — that piece glows;
   * `arrow:tile_<n>->slot_<n>` — an arrow to its place (in the field: the two neighbours to join glow);
   * `ghost:answer` — the whole picture faintly under the pieces, with the outlines.
   */
  boards: string[];
}

/** A clue in the case: a card, maybe sealed in an envelope until it is tapped or the first hint opens it. */
export interface MysteryClue extends Card {
  sealed?: boolean;
}

/**
 * UI_MYSTERY_CASE — «Детективна валіза / Лабораторія відкриття»: three clues lie in an open case (a traveller's
 * suitcase or a laboratory table), each with a speaker; below, the answers (nine, three by three). The right one
 * answers. On the last rung of the ladder the answers narrow (`narrow:<n>`, else the game's `hintAnswersLeft`).
 */
export interface MysteryCasePayload extends TemplateBase {
  template: Mechanics.MysteryCase;
  caseTheme: 'suitcase' | 'lab';
  /** Exactly three. */
  clues: MysteryClue[];
  options: Card[];
  correctId: string;
  /** What each rung does on the board: `pulse:clue_1`, `pulse:clue_2,clue_3`, `narrow:4`. */
  boards: string[];
}

export type TemplatePayload =
  | TilePuzzlePayload
  | MysteryCasePayload
  | GridChoicePayload
  | DragMatchPayload
  | SequencePayload
  | MapPuzzlePayload
  | MapOutlinePayload
  | BalanceScalePayload
  | SorterBinsPayload
  | CashTrayPayload
  | TangramPayload
  | GridAreaPayload
  | PiePaintPayload
  | NumberMazePayload
  | BubblePopPayload
  | DotToDotPayload
  | ColorMixPayload
  | LetterGridPayload
  | WordSearchPayload
  | StarPathPayload
  | VoiceReadPayload
  | GlobeExplorerPayload;

/** One word hidden in a word-search table. */
export interface HiddenWord {
  id: string;
  /** The word as it is written in the table, in capitals. */
  word: string;
  emoji: string;
  /** The cells it lies on, first letter first (row-major indices). */
  cells: number[];
  /** Is the word written beside its picture? On the hardest steps only the picture is. */
  shown: boolean;
}

/**
 * Word search (UI_WORD_SEARCH) — a square table of letters with words hidden
 * in straight lines (across, down, slanting, backwards on later steps). The
 * child draws a finger over a word, or taps its first and last letter.
 */
export interface WordSearchPayload extends TemplateBase {
  template: Mechanics.WordSearch;
  cols: number;
  /** The letters of the table, row after row (`cols × cols`). */
  letters: string[];
  words: HiddenWord[];
  /** The language the words are in — what their speakers read them in. */
  lang: SpeechLang;
}

/** Spoken form of a card (for the speaker button), in the language its words are in. */
export function cardSpeech(card: Card): string {
  if (card.speak) return card.speak;
  if (card.label) return card.label;
  return (card.glyphs ?? []).map((g) => glyphSpeech(g, card.lang)).join(' ');
}

/** A sign, a number or a fraction of a math line as `lang` says it (`Language.sign` / `.fraction`). */
export function glyphSpeech(g: Glyph, lang: LangCode = DEFAULT_LANG): string {
  if (typeof g !== 'string') return 'text' in g ? g.text : language(lang).fraction(g.n, g.d);
  return language(lang).sign(g);
}

/** What a task of «Читайко» asks to read (Game Spec & Speech Architecture v1.0 §3). */
export type ReadingStage = 'letter' | 'sound' | 'syllable' | 'word_2' | 'word_3' | 'word_4' | 'sentence';

/**
 * UI_VOICE_READ — «Читайко»: a letter, a sound, a syllable, a word or a sentence shown big; the child reads it aloud
 * into the microphone and the server says how it went (`POST /api/v1/speech/evaluate-reading`). Only with a parent's
 * permission for the microphone (`MIC_ON`). No fact after a right answer — the rhythm of reading is kept.
 */
export interface VoiceReadPayload extends TemplateBase {
  template: Mechanics.VoiceRead;
  stage: ReadingStage;
  /** As shown: «МА-ШИ-НА» (cut into syllables on the first half of a stage), «МАШИНА», a sentence. */
  display: string;
  /** What is to be read, for the check: «машина». */
  expected: string;
  /** The word cut into syllables — where a slip is marked. */
  syllables?: string[];
  /** Other spoken forms of a letter or a sound: «ем», «м». */
  accepted?: string[];
  /** What the help lights up: the first syllable(s) of a word, the first word of a sentence, the letter itself. */
  hintPrefix: string;
  /** The language read in — the pack's own. */
  readLang: LangCode;
  /**
   * What the board tells the child after a reading, in that language: `{heard}` / `{want}` — a syllable or a word
   * heard otherwise and the one that should be there. Never the word «wrong».
   */
  said: { correct: string; word: string; wordShort: string; sentence: string; again: string; failed: string };
}

/**
 * UI_GLOBE_EXPLORER — «Моря та океани» on a 3D globe the child turns with a finger and zooms with two: tap the water
 * (or the river) asked for. The drawing is `globeArt/land.json` + `water.json` (`docs/games/implemented/моря_та_океани/`).
 * The ladder of hints (`hints`) is a picture too: the first rung turns the globe to `focus`, the second zooms in to
 * `zoom` and lights the `near` waters with their names, the third makes the target glow.
 */
export interface GlobeExplorerPayload extends TemplateBase {
  template: Mechanics.GlobeExplorer;
  mode: 'globe_tap';
  targetId: string;
  /** Where the first hint turns the globe: [longitude, latitude]. */
  focus: [number, number];
  zoom: number;
  near: string[];
  /** What the globe draws as borders and names: the oceans, the seas, the rivers or the lakes of the question. */
  layer: 'oceans' | 'seas' | 'rivers' | 'lakes';
  /** The waters the globe names by itself, most important first (a name that would cover another is left out). */
  labels: string[];
  /** Where the globe opens: a river or a lake close up; null — turned away, the whole Earth. */
  start: { focus: [number, number]; zoom: number } | null;
  /** The names of every water, in the task's language — what the globe writes, and what is said of a water tapped by mistake. */
  names: Record<string, string>;
}
