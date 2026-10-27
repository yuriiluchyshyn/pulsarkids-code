import type { ModuleTexts } from '@/core/game/kernel/types';
import type { Glyph } from '@/core/game/templates/types';
import type { ExprStep, Piece } from '../arithmetic/expr';
import type { HintKind } from '../arithmetic/facts';
import type { Op, Sum, Term } from '../arithmetic/number';
import type { Game } from '../arithmetic/options';
import type { DivisibleRule, HintBeat, HintScene } from '@/core/game/hints/types';
import type { CurrencyId } from '@/core/game/content/currency';
import type { ExprToken, MathOp } from '../ids';

/**
 * Everything the Math galaxy says, in one language. The generators hold the
 * numbers and the boards and no words at all: every sentence is asked of the
 * `MathTexts` of the language the task is made in (`mathTexts(config.lang)`).
 * A language is one file here — `uk.ts` (the original), `en.ts`, `pl.ts` —
 * and a new one is one more. The file holds the grammar only: its words are
 * in `src/locales/app/<lang>/games/math.json`, asked for as `J.<key>` and put
 * into a sentence with `fill`.
 *
 * Numbers inside a sentence are digits; the voice of the language turns them
 * into words (`core/language/<code>/voice.ts`). Where the word depends on what is
 * counted — «дві купки», «dwie kupki» — the sentence marks it with `num`.
 */
export interface MathTexts {
  /** The words of the galaxy's cards (the Ukrainian ones are the cards themselves). */
  cards?: ModuleTexts;

  /** The first words of a game: `it` is the pictogram of what the child's theme collects. */
  intro: {
    mixed: string;
    fractions: string;
    other: string;
  };

  /** «3 однакові купки» — a count of equal heaps. */
  heaps(n: number): string;

  mental: {
    prompt(a: number, b: number, op: MathOp): string;
    hint(a: number, b: number, op: MathOp): string;
    /** «Скільки буде 4 плюс 6 плюс 3?», «Скільки буде (2 плюс 3) помножити на 4?» — a longer row. */
    chain(tokens: ExprToken[]): string;
    /** The same for the voice, which cannot see brackets: «…у дужках 2 плюс 3, помножити на 4?». */
    chainSaid(tokens: ExprToken[]): string;
    /** Step by step, left to right: the first step (`first` = its result `r`) is worked out, the rest is the child's. */
    chainHint(first: ExprToken[], r: number): string;
    /** × and ÷ before + and −: where to start (`first`), no answer. */
    orderHint(first: ExprToken[]): string;
    /** Brackets first: where to start (`first`), no answer. */
    bracketsHint(first: ExprToken[]): string;
    /** The animated lessons of the order of operations and of brackets (`Lesson`). */
    lesson: {
      order: { title: string; text: string; again(first: ExprToken[]): string };
      brackets: { title: string; text: string; contrast: string; again(first: ExprToken[]): string };
      /** One worked step: «Спершу множимо: 3 помножити на 4 — це 12.» */
      step(part: ExprToken[], r: number, first: boolean, inBrackets: boolean): string;
    };
  };

  balance: BalanceTexts;

  fractions: {
    /** Seven foods, in the form the question needs («піци», «the pizza», «pizzy»). */
    foods: readonly string[];
    prompt(food: string): string;
    hint(filled: number, denom: number): string;
    /** The help, beat by beat: the coloured slices counted, all of them, what that makes. */
    help(filled: number, denom: number): [count: string, all: string, so: string];
    /** «Знайди малюнок, де зафарбовано 3/8.» — and the ladder of three hints to it. */
    pick(a: Fraction): string;
    pickHints(a: Fraction): [string, string, string];
    /** «Зафарбуй 3/8 на малюнку.» — and its ladder. */
    paint(a: Fraction): string;
    paintHints(a: Fraction): [string, string, string];
    /** What is new at a step of the path, told when the path reaches it (the key is the step it begins on). */
    intros: Record<string, string>;
  };

  fractionOps: {
    /** The help drawn on strips (`StripsScene`), a beat to a stage. */
    barFirst(a: Fraction): string;
    barAdd(b: Fraction): string;
    barTake(b: Fraction): string;
    /** Two strips cut differently, re-cut into `d` parts each. */
    barCut(a: Fraction, b: Fraction, d: number): string;
    /** The parts of the second strip move onto the first (adding), or go out of it (taking away). */
    barMove(op: '+' | '−'): string;
    /**
     * The result when the bottoms were the same from the start — the bottom did not move. `a` and `b` are the two
     * fractions as they stand on the strips, `total` what they make.
     */
    barSameTotal(a: Fraction, b: Fraction, total: Fraction, op: '+' | '−'): string;
    /** The result once the bottoms have been made the same: only the top numbers are worked. */
    barTotal(a: Fraction, b: Fraction, total: Fraction, op: '+' | '−'): string;
    /** The same result written more simply: «4 з 6 — це те саме, що 2 з 3.» */
    barReduced(total: Fraction, simpler: Fraction): string;
  };

  compare: CompareTexts;

  /** «Додавання», «Віднімання», «Множення», «Ділення» — their tasks come from content packs (`content/<game>.ts`). */
  arith: ArithTexts;

  maze: {
    negatives: string;
    deadEnds: string;
    table(k: number): string;
    divisible(k: number): string;
    hint(k: number, deadEnds: boolean, negative: boolean): string;
    /**
     * The help after a wrong step, beat by beat: what is left over, why that
     * number is not one of `k`'s, and the rule. The beats keep their `{holes}`
     * (`{n}`, `{times}`, `{left}`, `{mark}`): the number is not known yet.
     */
    /** The first hint of a wrong step on a «divides by k» maze: what is left over (a board's script with `{holes}`). */
    divisibleBeats(k: number): HintBeat[];
    /** The rule that tells a multiple of `k` at a glance — the second hint, on the rule card. */
    divisibleRule(k: number, how: DivisibleRule, marks: number[]): string;
    /** The prompt of a rule other than «divides by» (`maze.rules`). */
    rule(kind: string, holes: Record<string, string | number>): string;
    /** The rule card of the ladder's first rung: the rule, said with its samples (`maze.card`). */
    card(kind: string, holes: Record<string, string | number>): string;
    /** Why a cell does not fit (`maze.why`). */
    why(kind: string, holes: Record<string, string | number>): string;
    /** What is said as the checks under the cells appear, and as the next step lights. */
    checks: string;
    next: string;
    /** The decimal point as the language writes it. */
    point: string;
    /** The intro of the block that begins on `step`. */
    introAt(step: number): string | undefined;
  };

  shop: ShopTexts;

  star: StarTexts;

  geometry: {
    /** The twenty-four pictures, in the order of the generator's own list: a name and what to tell about it. */
    figures: readonly (readonly [name: string, say: string])[];
    /** What is told about each figure, part by part, in the order of `FIGURES` — each part names some of its pieces. */
    figureParts: readonly (readonly string[])[];
    build(name: string): string;
    buildHint: string;
    count(name: string, shape: Shape): string;
    countHint(shape: Shape): string;
    areaRead: string;
    areaIs(area: number): string;
    areaHint: string;
    /** Six animals to build a pen for, in the form the sentence needs. */
    pens: readonly string[];
    pen(animal: string, area: number): string;
    penDone(area: number): string;
    penHint(area: number): string;
    perimeterRead: string;
    perimeterIs(length: number): string;
    perimeterHint: string;
    longest: string;
    longestIs(length: number): string;
    longestHint: string;
    intro: { figures: string; area: string; perimeter: string };
    /** The words of the flat figures, the solids and the 200-step path's other tasks. */
    words: GeoTexts;
  };

  /** The money of a task, in this language's words. */
  money(id: CurrencyId): MoneyWords;
}

/** A fraction: `n` parts of `d`. */
export interface Fraction {
  n: number;
  d: number;
}

export type Shape = 'triangle' | 'square' | 'circle' | 'rect' | 'oval' | 'rhombus' | 'trapezoid' | 'pentagon' | 'hexagon' | 'semicircle';

/** A bigger and a smaller measure: «1 м» and «100 см». */
export interface MeasureWords {
  big: string;
  /** «3 метри» — the count of the bigger one, as it is said. */
  bigSaid(n: number): string;
  small: string;
  /** «120 сантиметрів». */
  smallSaid(n: number): string;
  rule: string;
}

export interface MoneyWords {
  /** On a price tag: «грн», «€», «zł». */
  short: string;
  /** A sum as it is shown and said (a marked number): «12 гривень». */
  sum(n: number): string;
  /** The money and its small change as a pair of measures. */
  measure: MeasureWords;
}

/** The comparison signs of «Більше, менше, дорівнює»: strict, and from step 5 the non-strict ones. */
export type CompareSign = 'lt' | 'eq' | 'gt' | 'gte' | 'lte';

/** A line with brackets or several kinds of sign, ready for the board (`ArithTexts.expr`). */
export interface ExprBoard {
  /** The question, the line in it shown in signs and said in words («у дужках …»). */
  prompt: string;
  /** The line on the board. */
  glyphs: Glyph[];
  /** The line written again after every step, the part being worked marked, with a beat for each. */
  scene: HintScene;
  beats: string[];
  shows: string[];
}

/** A picture with a line to say for every one of its stages: `shows[i]` is the stage that `beats[i]` brings out. */
export interface SceneScript {
  scene: HintScene;
  beats: string[];
  shows: string[];
}

/** The words of the arithmetic games: all made from a sum (`arithmetic/number.ts`), none of them stored in the pack. */
export interface ArithTexts {
  /** «Скільки буде 27 + 15?» — as shown, with how it is said. */
  prompt(sum: Sum): string;
  /** A number of a line or of an answer card, as the board draws it (a fraction stacked); `tone` colours it to match the counting cubes. */
  glyphs(t: Term, tone?: 'a' | 'b'): Glyph[];
  /** A sign of the pack (`+ - * /`) as the board draws it. */
  sign(op: Op): string;
  /** How the voice reads an answer card, when the card's own digits would not do (a minus, a decimal, a long number). */
  speak(t: Term): string | undefined;
  /** A number in a sentence: written as the board writes it, said as the voice should say it. */
  number(t: Term): string;
  /** A line of a pan of the scales as the board draws it: brackets, a negative number after a sign in brackets, `ask` as «?». */
  side(pieces: (Piece | { kind: 'ask' })[]): Glyph[];
  /** The three rungs of a hint (`kind` says what kind of help the sum needs), each marked with how it is said. */
  hints(game: Game, kind: HintKind, sum: Sum, answer: Term): string[];
  /** A line with brackets or several kinds of sign: its question, board and the picture of its work. */
  expr(pieces: Piece[], steps: ExprStep[]): ExprBoard;
  /** The picture that explains a sum (the elevator, stepping stones, the badges of the signs) and what to say at each of its stages; none for a sum that has no picture. */
  scene(game: Game, kind: HintKind, sum: Sum, answer: Term): SceneScript | undefined;
  /** The intro that begins on `level` of a game's path. */
  introAt(game: Game | 'mixed', level: number): string | undefined;
  /** What is said over the dots of a difference (the crossed-out ones) or of a share (`a` dots into `b` parts). */
  count(game: 'sub' | 'div', a: number, b: number): string;
}

/**
 * «Магазин»: the sentences of its five kinds of task and the words of their hints. A thing is named by its id
 * (`content/shop.ts`); a price is a marked sum («37 гривень»), made by `money(id).sum`.
 */
/** One line of a basket as a sentence names it: the thing, how many, and — said with it — what one of it costs. */
export type ShopLine = { id: string; count: number; price?: string };

export interface ShopTexts {
  pay(id: string, price: string): string;
  basket(lines: readonly ShopLine[]): string;
  basketPay(lines: readonly ShopLine[]): string;
  change(id: string, price: string, paid: string): string;
  changeTray(id: string, price: string, paid: string): string;
  basketChange(lines: readonly ShopLine[], paid: string): string;
  /** «Копійка — це дрібна частина гривні. 100 копійок — це 1 гривня.» — for the parent's currency. */
  minorWhat(currency: string): string;
  /** What a stage of the path brings (1–5). */
  introAt(stage: number): string | undefined;
  hints: {
    payBox(price: string): string;
    payBoxMinor(whole: string, small: string): string;
    payParts(parts: readonly string[]): string;
    payGhost: string;
    basketRow: string;
    basketHops(from: string, hops: readonly string[]): string;
    /** A basket with small change: the big money first, then the small. */
    basketMinor(whole: string, small: string): string;
    basketDone: string;
    changeNote(paid: string, price: string): string;
    changeHops(price: string, paid: string, hops: readonly string[]): string;
    changeDone: string;
    basketChangeRow(paid: string): string;
  };
}

/** «Зоряна Стежка»: the rule of a path that steps («+3», «×2»), its card, why a star does not fit, the end of a constellation. */
export interface StarTexts {
  /** «Кожна наступна зірка на 3 більша» — `shown` is `k` as the language writes it (0,5). */
  step(op: '+' | '-' | '*' | '/', k: number, shown: string): string;
  pattern(ops: string): string;
  card(kind: 'step' | 'pattern', holes: Record<string, string | number>): string;
  why(wrong: string, right: string): string;
  checks: string;
  next: string;
  found(name: string): string;
  introAt(step: number): string | undefined;
  /** A constellation's name, by its IAU abbreviation. */
  sky(id: string): string;
}

/** «Геометричний Конструктор» past its figures: shapes and solids by name, the questions, the help, the intros. */
export interface GeoTexts {
  shape(id: string): { name: string; acc: string; rule: string; fact: string };
  solid(id: string): { name: string; acc: string; rule: string; fact: string };
  angle(kind: string): string;
  bySides(kind: string): string;
  byAngles(kind: string): string;
  flatOr(kind: 'flat' | 'solid'): string;
  net(kind: string): string;
  /** A question, by its key (`geometry.q`). */
  q(key: string, holes?: Record<string, string | number>): string;
  /** A line of help, by its key (`geometry.h`). */
  h(key: string, holes?: Record<string, string | number>): string;
  introAt(step: number): string | undefined;
}

/** The four kinds of task of «Математичні ваги» (`generators/balance.ts`). */
export type BalanceKind = 'find' | 'fill' | 'both' | 'tilt';

/** «Математичні ваги»: the question of each kind and the three rungs of its hints. */
export interface BalanceTexts {
  prompt(kind: BalanceKind): string;
  /** First rung — where to look: the left pan, or (with `tilt`) each pan. */
  look(kind: BalanceKind): string;
  /** Second rung — what the pans weigh (`left`, and `right` for `tilt`; `known` — the weight already on the right pan). */
  weigh(kind: BalanceKind, left: string, other?: string): string;
  /** Third rung — almost the answer, said over the shadow of the weight (or the beam nodding its way). */
  ghost(kind: BalanceKind, left: string, known?: string): string;
  /** Said over the dots of a small sum on the second rung, instead of what the pans weigh. */
  add(a: number, b: number): string;
  sub(a: number, b: number): string;
  mul(a: number, b: number): string;
  /** The intro that begins on `level` of the path. */
  introAt(level: number): string | undefined;
}

/** «Більше, менше, дорівнює» — its tasks come from a content pack (`content/compare.ts`). */
export interface CompareTexts {
  /** The signs as their cards name them. */
  signs: Record<CompareSign, string>;
  /** A task's prompt and its three hints, as shown — each marked with how it is said (`say`). */
  task(id: string): { prompt: string; hints: string[] };
  /** A side of a comparison as the language writes it: «0,7» in Ukrainian and Polish, «0.7» in English. */
  number(side: string): string;
}
