import { composeLevel } from '@/core/game/engine/recall';
import { beat } from '@/core/game/hints/script';
import type { HintScript } from '@/core/game/hints/types';
import { Mechanics } from '@/core/game/kernel/mechanics';
import type { TaskConfig, TaskInstance } from '@/core/game/kernel/types';
import type { Card, Counting, Glyph, GridChoicePayload } from '@/core/game/templates/types';
import type { LangCode } from '@/core/language';
import { spoken, written } from '@/core/language/marks';
import { uid } from '@/core/utils/random';
import { classify } from '../arithmetic/facts';
import { parseSum, parseTerm, token, type Op, type Sum, type Term } from '../arithmetic/number';
import { buildOptions, type Game } from '../arithmetic/options';
import { compile, drawLevel, extraRows, levelAt, type CompiledPack, type PackRow } from '../arithmetic/pack';
import { PACK as ADD } from '../content/add';
import { PACK as DIV } from '../content/div';
import { PACK as MUL } from '../content/mul';
import { PACK as SUB } from '../content/sub';
import { mathTexts } from '../grammar';
import { helpFor } from './fractionOps';
import type { MathOp } from '../ids';

/**
 * «Додавання», «Віднімання», «Множення», «Ділення» (UI_GRID_CHOICE): the sums are the packs' (`content/<game>.ts`,
 * made by `scripts/arithmetic.mjs` from `doc/games/not_implemented/арифметика/pack/`). A level is five sums new at the
 * step and five twins of the sums of the five steps behind it. The path of a game: numbers to 10 → to a million →
 * below zero (the lift) → decimals → fractions → a mix of them all; inside a stretch, more numbers in a line and
 * harder numbers, graded by a score (`арифметика/складність_чисел.md`). A small sum is counted out with cubes or
 * dots, as it always was; a larger one brings a hint told from the sum itself.
 */
const PACKS: Record<Game, CompiledPack> = { add: compile(ADD), sub: compile(SUB), mul: compile(MUL), div: compile(DIV) };

/** The answers on the board: the right one and eight slips. */
const ANSWERS = 9;
/** A reward grows by one for every this many steps of a long path. */
const REWARD_EVERY = 25;

export const ARITHMETIC_GAMES = Object.keys(PACKS) as Game[];
export const isArithmeticGame = (id: string): id is Game => id in PACKS;
/** How long a game's path is: as many steps as its pack has levels. */
export const arithmeticSteps = (game: Game): number => PACKS[game].steps;

/** The most cubes (or dots) the helper below the board lays out: more cannot be counted by touch. */
const COUNT_MAX = 100;
/** The most sectors a circle is cut into. */
const SECTORS_MAX = 10;

/** The sign of a pack as the game's short hint knows it. */
const SIGNS: Record<Op, MathOp> = { '+': '+', '-': '-', '*': '×', '/': '÷' };

/**
 * The cubes or dots a sum can be counted out with, when it is small enough: two colours of cubes for a sum, the
 * cubes that are left for a difference, equal rows of dots for a product and for a share. It is the helper the
 * game always had; it stands under the board in place of a ladder of hints.
 */
function countingOf(game: Game, sum: Sum, answer: Term): Counting | undefined {
  if (sum.terms.length !== 2 || !sum.terms.every((t) => t.kind === 'int' && t.q.n >= 0)) return undefined;
  const a = sum.terms[0].q.n;
  const b = sum.terms[1].q.n;
  if (answer.q.n < 0) return undefined;
  if (game === 'add') return a > 0 && b > 0 && a + b <= COUNT_MAX ? { kind: 'towers', count: a + b, split: { a, b } } : undefined;
  // All the dots there were, and the ones taken away crossed out — also when nothing is left.
  if (game === 'sub') return a > 0 && a <= COUNT_MAX ? { kind: 'towers', count: a, crossed: b } : undefined;
  if (game === 'mul') return a > 0 && b > 0 && a * b <= COUNT_MAX ? { kind: 'groups', rows: a, cols: b } : undefined;
  // A share: the whole group, cut into as many sectors as the divisor — a remainder cut up between them.
  if (a < 1 || b < 1 || a > COUNT_MAX) return undefined;
  return b === 1 ? { kind: 'groups', rows: 1, cols: a } : b <= SECTORS_MAX ? { kind: 'share', total: a, parts: b } : undefined;
}

/**
 * Fractions that are added or taken away, drawn on strips — the help of «Дроби: дії». Only proper fractions with a
 * proper answer lie on a strip; the others (a whole, a mixed number) have no picture of this kind.
 */
function stripsHelp(game: Game, sum: Sum, answer: Term, lang: LangCode | undefined): HintScript | undefined {
  const [x, y] = sum.terms;
  const proper = (t: Term): boolean => t.kind === 'frac' && t.q.n > 0 && t.q.n < t.q.d;
  // A sum can come to more than a whole: the strips lay it on a second one.
  if ((game !== 'add' && game !== 'sub') || sum.terms.length !== 2 || !proper(x) || !proper(y) || answer.q.n <= 0) return undefined;
  const of = (t: Term) => ({ n: t.q.n, d: t.q.d });
  const script = helpFor({ a: of(x), b: of(y), op: sum.ops[0] === '+' ? '+' : '−', answer: of(answer) }, mathTexts(lang));
  // The last beat points at the card, as every help here does.
  return script && { ...script, beats: script.beats.map((b, i) => (i === script.beats.length - 1 ? { ...b, focus: [`choice:${token(answer)}`] } : b)) };
}

/** One sum as a task of the board. */
function taskOf(game: Game, row: PackRow, lang: LangCode | undefined): TaskInstance<GridChoicePayload> {
  const T = mathTexts(lang).arith;
  const sum = parseSum(row.expr);
  const answer = parseTerm(row.answer);
  const correctId = token(answer);
  const counting = countingOf(game, sum, answer);
  // Something to count keeps the game's own short hint; the rest is told in a few lines at once.
  const kind = classify(game, sum, answer);
  const rungs = T.hints(game, kind, sum, answer);
  const [first, second] = [sum.terms[0].q.n, sum.terms[1].q.n];
  const hint = !counting
    ? rungs.join(' ')
    : counting.kind === 'share' || (game === 'sub' && counting.kind === 'towers')
      ? T.count(game === 'sub' ? 'sub' : 'div', first, second)
      : mathTexts(lang).mental.hint(first, second, SIGNS[sum.ops[0]]);

  // What a child cannot count out is drawn: the elevator for the numbers below zero and for a line of adding, stepping
  // stones for a line of multiplying or sharing, the badges of the signs, columns, lines of zeros and parts, strips of
  // fractions. One help that plays its beats through on the picture — not a ladder of rungs — and ends by pointing at
  // the right card.
  const drawn = counting ? undefined : T.scene(game, kind, sum, answer);
  const help: HintScript | undefined = counting
    ? undefined
    : drawn
      ? {
          scene: drawn.scene,
          beats: drawn.beats.map((text, i) => beat(text, i === drawn.beats.length - 1 ? [`choice:${correctId}`] : undefined, { show: drawn.shows[i] })),
        }
      : stripsHelp(game, sum, answer, lang);

  // The numbers of a small sum wear the colours of the cubes the helper counts.
  const toned = sum.terms.length === 2 && sum.terms.every((t) => t.kind === 'int' || t.kind === 'dec');
  const glyphs: Glyph[] = sum.terms.flatMap((t, i): Glyph[] => {
    const own = T.glyphs(t, toned ? (i % 2 === 0 ? 'a' : 'b') : undefined);
    const shownTerm = t.q.n < 0 && i > 0 ? ['(', ...own, ')'] : own;
    return i === 0 ? shownTerm : [T.sign(sum.ops[i - 1]), ...shownTerm];
  });
  const options: Card[] = buildOptions({ game, sum, answer, negatives: row.cat.includes('neg') }, ANSWERS).map((t) => {
    const said = T.speak(t);
    return { id: token(t), glyphs: T.glyphs(t), ...(said ? { speak: said } : {}) };
  });
  const prompt = T.prompt(sum);

  return {
    id: uid('ar'),
    key: `${game}:${row.expr}`,
    prompt: written(prompt),
    speak: spoken(prompt),
    reward: 1 + Math.floor((row.level - 1) / REWARD_EVERY) + (sum.terms.length - 2),
    payload: {
      template: Mechanics.GridChoice,
      cols: 3,
      stimulus: { glyphs: [...glyphs, '=', '?'] },
      options,
      correctId,
      counting,
      hint,
      ...(help ? { help } : {}),
    },
  };
}

/**
 * A whole level: the step's five new sums and five twins of the sums of the steps behind it, the two
 * kinds taking turns, a new one first (`composeLevel`). The first level reminds of itself.
 */
export function buildArithmeticLevel(game: Game, config: Omit<TaskConfig, 'index'>, count: number): TaskInstance[] {
  const { news, sides } = drawLevel(PACKS[game], config.step, count);
  const fresh = news.map((row) => taskOf(game, row, config.lang));
  const recalled = sides.map((row) => taskOf(game, row, config.lang));
  return composeLevel(fresh, recalled, count, (t) => t.key ?? t.id);
}

/** One more task for a level that grew: any sum of the step or of the steps behind it. */
export function generateArithmetic(game: Game, config: TaskConfig): TaskInstance<GridChoicePayload> {
  return taskOf(game, extraRows(PACKS[game], config.step)[0], config.lang);
}

/** What is new at this step of a game, told when the path reaches it and again on every level of the stretch. */
export function arithmeticIntro(game: Game, step: number, lang?: LangCode): string | undefined {
  const pack = PACKS[game];
  const level = levelAt(pack, step);
  const begins = pack.intros.filter((l) => l <= level).pop();
  return begins === undefined ? undefined : mathTexts(lang).arith.introAt(game, begins);
}
