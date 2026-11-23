import { composeLevel } from '@/core/game/engine/recall';
import { beat } from '@/core/game/hints/script';
import type { HintBeat, HintScript } from '@/core/game/hints/types';
import { Mechanics } from '@/core/game/kernel/mechanics';
import type { TaskConfig, TaskInstance } from '@/core/game/kernel/types';
import type { Card, Counting, Glyph, GridChoicePayload } from '@/core/game/templates/types';
import type { LangCode } from '@/core/language';
import { spoken, written } from '@/core/language/marks';
import { uid } from '@/core/utils/random';
import { classify, isPowerOfTen, type HintKind } from '../arithmetic/facts';
import { leftToRight, needsOrder, parseExpr, solveExpr, withoutBrackets, type Piece } from '../arithmetic/expr';
import { isImproperFraction, parseSum, parseTerm, termOf, token, type Op, type Ratio, type Sum, type Term } from '../arithmetic/number';
import { buildOptions, type Game } from '../arithmetic/options';
import { compile, drawLevel, extraRows, levelAt, type CompiledPack, type PackRow } from '../arithmetic/pack';
import { PACK as ADD } from '../content/add';
import { PACK as DIV } from '../content/div';
import { PACK as FRACTIONS_PACK } from '../content/fractions';
import { PACK as MIXED } from '../content/mixed';
import { PACK as MUL } from '../content/mul';
import { PACK as SUB } from '../content/sub';
import { mathTexts } from '../grammar';
import { helpFor } from './stripsHelp';
import { lessonOf } from './lessons';
import type { MathOp } from '../ids';

/**
 * «Додавання», «Віднімання», «Множення», «Ділення» (UI_GRID_CHOICE): the sums are the packs' (`content/<game>.ts`,
 * made by `scripts/arithmetic.mjs` from `docs/games/implemented/арифметика/pack/`). A level is five sums new at the
 * step and five twins of the sums of the five steps behind it. The path of a game: numbers to 10 → to a million →
 * below zero (the lift) → decimals → fractions → a mix of them all; inside a stretch, more numbers in a line and
 * harder numbers, graded by a score (`арифметика/складність_чисел.md`). A small sum is counted out with cubes or
 * dots, as it always was; a larger one brings a hint told from the sum itself.
 */
/** The four games of one sign, and «Усний рахунок», where they come in turn and in one line together. */
export type ArithGame = Game | 'mixed';
const PACKS: Record<ArithGame, CompiledPack> = { add: compile(ADD), sub: compile(SUB), mul: compile(MUL), div: compile(DIV), mixed: compile(MIXED) };

/** The answers on the board: the right one and eight slips. */
const ANSWERS = 9;
/** A reward grows by one for every this many steps of a long path. */
const REWARD_EVERY = 25;

/**
 * «Смачні Дроби» takes the last 98 steps of its path from a pack of the same kind (`content/fractions.ts`): the
 * steps before it (reading a fraction off a picture, drawing one) are made by `fractions.ts`. The pack's level 1 is
 * step `FRACTIONS_PACK_FROM` of the game. Until step `FRACTIONS_MIXED_FROM` a fraction of more than a whole is
 * written «7/5»; mixed numbers («1 2/5») are met from there on.
 */
export const FRACTIONS_PACK_FROM = 23;
export const FRACTIONS_MIXED_FROM = 87;
const FRACTIONS = compile(FRACTIONS_PACK);
/** How long the whole path of «Смачні Дроби» is. */
export const FRACTIONS_STEPS = FRACTIONS.steps + FRACTIONS_PACK_FROM - 1;
const fractionsLevel = (step: number): number => step - FRACTIONS_PACK_FROM + 1;

export const ARITHMETIC_GAMES = Object.keys(PACKS) as ArithGame[];
export const isArithmeticGame = (id: string): id is ArithGame => id in PACKS;
/** How long a game's path is: as many steps as its pack has levels. */
export const arithmeticSteps = (game: ArithGame): number => PACKS[game].steps;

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
  if (!sum.terms.every((t) => t.kind === 'int' && t.q.n >= 0) || answer.q.n < 0) return undefined;
  const nums = sum.terms.map((t) => t.q.n);
  // A line of adding only (`43 + 3 + 3`) or of taking away only (`9 − 1 − 3`) is counted out the same way, number by number.
  if (sum.terms.length > 2) {
    if (sum.ops.every((o) => o === '+')) return nums.every((n) => n > 0) && answer.q.n <= COUNT_MAX ? { kind: 'towers', count: answer.q.n, parts: nums } : undefined;
    if (sum.ops.every((o) => o === '-')) return nums[0] > 0 && nums[0] <= COUNT_MAX ? { kind: 'towers', count: nums[0], crossed: nums[0] - answer.q.n } : undefined;
    return undefined;
  }
  const [a, b] = nums;
  const blocks = blocksOf(game, a, b, answer);
  if (blocks) return blocks;
  if (game === 'add') return a > 0 && b > 0 && a + b <= COUNT_MAX ? { kind: 'towers', count: a + b, parts: [a, b] } : undefined;
  // All the dots there were, and the ones taken away crossed out — also when nothing is left.
  if (game === 'sub') return a > 0 && a <= COUNT_MAX ? { kind: 'towers', count: a, crossed: b } : undefined;
  if (game === 'mul') return a > 0 && b > 0 && a * b <= COUNT_MAX ? { kind: 'groups', rows: a, cols: b } : undefined;
  // A share: the whole group, cut into as many sectors as the divisor — a remainder cut up between them.
  if (a < 1 || b < 1 || a > COUNT_MAX) return undefined;
  return b === 1 ? { kind: 'groups', rows: 1, cols: a } : b <= SECTORS_MAX ? { kind: 'share', total: a, parts: b } : undefined;
}

/** The most rows of blocks, and the biggest number one row holds: more would not fit on a phone. */
const BLOCK_ROWS = 10;
const BLOCK_MAX = 999;

/**
 * A product or a share too big for dots, laid out in equal rows of base-ten blocks: `23 × 4` is four rows of 23,
 * `96 ÷ 4` is 96 shared into four rows, `24 ÷ 12` is 24 in rows of 12. A ten, a hundred or a thousand among the
 * numbers keeps its own way (the zeros are written on or taken off — `shift`), and so does a share with a remainder.
 */
function blocksOf(game: Game, a: number, b: number, answer: Term): Counting | undefined {
  const fits = (rows: number, each: number) => rows >= 2 && rows <= BLOCK_ROWS && each >= 1 && each <= BLOCK_MAX;
  if (game === 'mul') {
    if (a * b <= COUNT_MAX || isPowerOfTen(a) || isPowerOfTen(b)) return undefined;
    const [rows, each] = a <= b ? [a, b] : [b, a];
    return fits(rows, each) ? { kind: 'blocks', rows, each, caption: true } : undefined;
  }
  if (game !== 'div' || answer.q.d !== 1 || isPowerOfTen(b) || (a <= COUNT_MAX && b <= SECTORS_MAX)) return undefined;
  const q = answer.q.n;
  if (fits(b, q)) return { kind: 'blocks', rows: b, each: q };
  return fits(q, b) ? { kind: 'blocks', rows: q, each: b } : undefined;
}

/**
 * Fractions that are added or taken away, drawn on strips (`stripsHelp.ts`). Only proper fractions with a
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

/** How many rungs a sum's help has: look, do, almost the answer (`дошка_і_підказки.md` §3, `ПРАВИЛА_ІГОР.md` §4). */
const RUNGS = 3;

/**
 * A help told beat by beat, folded into a ladder of at most three rungs: the first beat (where to look), every beat in
 * between as one rung (what to do — its picture shows as far as the last of them), the last beat (almost the answer,
 * the right card blinking). Each mistake opens one more rung; how many answers the last one leaves is the game's
 * config (`hintAnswersLeft` in `games/math/config.ts`), the earlier ones keep all.
 */
function ladderOf(script: HintScript): Pick<GridChoicePayload, 'hints' | 'hintsScene'> {
  const all = script.beats;
  const merge = (part: HintBeat[]): HintBeat => {
    const focus = part.flatMap((b) => b.focus ?? []);
    const show = [...part].reverse().find((b) => b.show)?.show;
    return { text: part.map((b) => b.text).join(' '), ...(focus.length ? { focus } : {}), ...(show ? { show } : {}) };
  };
  const hints = all.length <= RUNGS ? all : [all[0], merge(all.slice(1, -1)), all[all.length - 1]];
  return { hints, ...(script.scene ? { hintsScene: script.scene } : {}) };
}

/** The kind of words a sum counted out with cubes or dots is told in — the picture's, whatever the size of the numbers. */
const countedKind = (counting: Counting): HintKind => (counting.kind === 'towers' ? 'towers' : counting.kind === 'blocks' ? 'blocks' : 'groups');

/** The game a sum of one kind of sign belongs to — by its first sign, which tells what is done with the numbers. */
const gameOfSign = (op: Op): Game => (op === '+' ? 'add' : op === '-' ? 'sub' : op === '*' ? 'mul' : 'div');

/** One sum as a task of the board; `owner` is the pack it comes from. */
function sumTaskOf(game: Game, owner: string, row: PackRow, lang: LangCode | undefined, improper?: boolean): TaskInstance<GridChoicePayload> {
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
    : sum.terms.length > 2 || counting.kind === 'blocks'
      ? T.hints(game, countedKind(counting), sum, answer).join(' ')
    : counting.kind === 'share' || (game === 'sub' && counting.kind === 'towers')
      ? T.count(game === 'sub' ? 'sub' : 'div', first, second)
      : mathTexts(lang).mental.hint(first, second, SIGNS[sum.ops[0]]);

  // What a child cannot count out is drawn: the elevator for the numbers below zero, stepping stones for a long line,
  // the badges of the signs, columns, lines of zeros and parts, strips of fractions. Its beats become a ladder of three
  // rungs (`ladderOf`): one more with every mistake, the last pointing at the right card.
  const drawn = counting ? undefined : T.scene(game, kind, sum, answer);
  const pointed = (texts: string[], shows?: string[]): HintScript['beats'] =>
    texts.map((text, i) => beat(text, i === texts.length - 1 ? [`choice:${correctId}`] : undefined, shows ? { show: shows[i] } : undefined));
  // Cubes or dots to count stay under the board (`counting`), and the ladder tells how to count them.
  const script: HintScript | undefined = counting
    ? { beats: pointed(T.hints(game, countedKind(counting), sum, answer)) }
    : drawn
      ? { scene: drawn.scene, beats: pointed(drawn.beats, drawn.shows) }
      : (stripsHelp(game, sum, answer, lang) ?? { beats: pointed(rungs) });

  // The numbers of a small sum wear the colours of the cubes the helper counts.
  const toned =
    (sum.terms.length === 2 && sum.terms.every((t) => t.kind === 'int' || t.kind === 'dec')) || Boolean(counting?.kind === 'towers' && counting.parts);
  const glyphs: Glyph[] = sum.terms.flatMap((t, i): Glyph[] => {
    const own = T.glyphs(t, toned ? (i % 2 === 0 ? 'a' : 'b') : undefined);
    const shownTerm = t.q.n < 0 && i > 0 ? ['(', ...own, ')'] : own;
    return i === 0 ? shownTerm : [T.sign(sum.ops[i - 1]), ...shownTerm];
  });
  const options: Card[] = buildOptions({ game, sum, answer, negatives: row.cat.includes('neg'), improper }, ANSWERS).map((t) => {
    const said = T.speak(t);
    return { id: token(t), glyphs: T.glyphs(t), ...(said ? { speak: said } : {}) };
  });
  const prompt = T.prompt(sum);

  return {
    id: uid('ar'),
    key: `${owner}:${row.expr}`,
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
      ...ladderOf(script),
    },
  };
}

/**
 * A line with brackets, or with × ÷ beside + − (`( 2 + 3 ) * 4`, `20 - 12 / 3`): worked out the way school teaches it.
 * The wrong cards include the answers of the rules not kept (left to right; the brackets not seen), the first time a
 * line stands on a rule it is taught (`lessons.ts`), and the hint is the line written again after every step with
 * the part being worked marked.
 */
function exprTaskOf(row: PackRow, pieces: Piece[], lang: LangCode | undefined, owner: string, improper?: boolean): TaskInstance<GridChoicePayload> {
  const T = mathTexts(lang).arith;
  const solved = solveExpr(pieces, improper);
  if (!solved) throw new Error(`arithmetic: «${row.expr}» cannot be worked out`);
  const answer = parseTerm(row.answer);
  const correctId = token(answer);
  const board = T.expr(pieces, solved.steps);
  // The answers of the rules not kept — whole numbers beside a whole answer, like with like.
  const slips = [leftToRight(pieces), pieces.some((p) => p.kind === 'open') ? withoutBrackets(pieces) : null].filter(
    (q): q is Ratio => q !== null && q.n * answer.q.d !== answer.q.n * q.d && (answer.kind !== 'int' || q.d === 1),
  );
  const trapIds = slips.flatMap((q) => {
    const t = termOf(q, answer.kind, improper ?? isImproperFraction(answer));
    return t ? [token(t)] : [];
  });
  const options: Card[] = buildOptions(
    { game: 'add', sum: { terms: [answer, answer], ops: ['+'] }, answer, negatives: row.cat.includes('neg'), plain: true, first: slips, improper },
    ANSWERS,
  ).map((t) => {
    const said = T.speak(t);
    return { id: token(t), glyphs: T.glyphs(t), ...(said ? { speak: said } : {}) };
  });
  // Only the traps that are on the board can be tapped.
  const lesson = lessonOf(pieces, solved.steps, trapIds.filter((id) => options.some((o) => o.id === id)), mathTexts(lang));
  const numbers = pieces.filter((p) => p.kind === 'num').length;
  return {
    id: uid('ar'),
    key: `${owner}:${row.expr}`,
    prompt: written(board.prompt),
    speak: spoken(board.prompt),
    reward: 1 + Math.floor((row.level - 1) / REWARD_EVERY) + (numbers - 2),
    payload: {
      template: Mechanics.GridChoice,
      cols: 3,
      stimulus: { glyphs: board.glyphs },
      options,
      correctId,
      hint: board.beats.join(' '),
      ...ladderOf({
        scene: board.scene,
        beats: board.beats.map((text, i) => beat(text, i === board.beats.length - 1 ? [`choice:${correctId}`] : undefined, board.shows[i] ? { show: board.shows[i] } : undefined)),
      }),
      ...(lesson ? { lesson } : {}),
    },
  };
}

/** One row of a pack as a task: a line that needs the rules of order, or a sum of one kind of sign — which game's sum it is, its signs say. */
function taskOf(game: ArithGame, row: PackRow, lang: LangCode | undefined, owner: string = game, improper?: boolean): TaskInstance<GridChoicePayload> {
  if (game !== 'mixed') return sumTaskOf(game, owner, row, lang, improper);
  const pieces = parseExpr(row.expr);
  if (needsOrder(pieces)) return exprTaskOf(row, pieces, lang, owner, improper);
  const first = pieces.find((p) => p.kind === 'op');
  return sumTaskOf(gameOfSign(first?.kind === 'op' ? first.op : '+'), owner, row, lang, improper);
}

/** A row of the fractions pack as a task: a line of the «mixed» kind, with its own key; it keeps improper fractions until mixed numbers are met. */
const fractionsTaskOf = (row: PackRow, lang: LangCode | undefined): TaskInstance<GridChoicePayload> =>
  taskOf('mixed', row, lang, 'fractions', row.level + FRACTIONS_PACK_FROM - 1 < FRACTIONS_MIXED_FROM);

/**
 * A whole level of «Смачні Дроби» from step `FRACTIONS_PACK_FROM` on: the step's five new sums and five twins of the
 * sums of the steps behind it (within the pack: its first level reminds of itself).
 */
export function buildFractionsLevel(config: Omit<TaskConfig, 'index'>, count: number): TaskInstance[] {
  const { news, sides } = drawLevel(FRACTIONS, fractionsLevel(config.step), count);
  return composeLevel(
    news.map((row) => fractionsTaskOf(row, config.lang)),
    sides.map((row) => fractionsTaskOf(row, config.lang)),
    count,
    (t) => t.key ?? t.id,
  );
}

/** One more task for a level of the pack that grew: any sum of the step or of the steps behind it. */
export function generateFractionsExtra(config: TaskConfig): TaskInstance<GridChoicePayload> {
  return fractionsTaskOf(extraRows(FRACTIONS, fractionsLevel(config.step))[0], config.lang);
}

/**
 * A whole level: the step's five new sums and five twins of the sums of the steps behind it, the two
 * kinds taking turns, a new one first (`composeLevel`). The first level reminds of itself.
 */
export function buildArithmeticLevel(game: ArithGame, config: Omit<TaskConfig, 'index'>, count: number): TaskInstance[] {
  const { news, sides } = drawLevel(PACKS[game], config.step, count);
  const fresh = news.map((row) => taskOf(game, row, config.lang));
  const recalled = sides.map((row) => taskOf(game, row, config.lang));
  return composeLevel(fresh, recalled, count, (t) => t.key ?? t.id);
}

/** One more task for a level that grew: any sum of the step or of the steps behind it. */
export function generateArithmetic(game: ArithGame, config: TaskConfig): TaskInstance<GridChoicePayload> {
  return taskOf(game, extraRows(PACKS[game], config.step)[0], config.lang);
}

/** What is new at this step of a game, told when the path reaches it and again on every level of the stretch. */
export function arithmeticIntro(game: ArithGame, step: number, lang?: LangCode): string | undefined {
  const pack = PACKS[game];
  const level = levelAt(pack, step);
  const begins = pack.intros.filter((l) => l <= level).pop();
  return begins === undefined ? undefined : mathTexts(lang).arith.introAt(game, begins);
}
