import { composeLevel } from '@/core/game/engine/recall';
import { beat } from '@/core/game/hints/script';
import { Mechanics } from '@/core/game/kernel/mechanics';
import type { TaskConfig, TaskInstance } from '@/core/game/kernel/types';
import type { BalanceRight, BalanceScalePayload, Card } from '@/core/game/templates/types';
import type { LangCode } from '@/core/language';
import { spoken, written } from '@/core/language/marks';
import { uid } from '@/core/utils/random';
import { parseExpr, solveExpr, type Piece } from '../arithmetic/expr';
import { parseTerm, token, value, type Op, type Term } from '../arithmetic/number';
import { buildOptions } from '../arithmetic/options';
import { compile, drawLevel, extraRows, levelAt, type PackRow } from '../arithmetic/pack';
import { PACK } from '../content/balance';
import { mathTexts } from '../grammar';
import type { BalanceKind } from '../grammar/types';

/**
 * «Математичні ваги» (UI_BALANCE_SCALE): the tasks are the pack's (`content/balance.ts`, made by `scripts/balance.mjs`
 * from `Docs/games/not_implemented/математичні_ваги/pack/`). 240 levels on the path of «Усний рахунок» — whole numbers →
 * below zero (balloons) → decimals → fractions → all of them → lines with brackets — and four kinds of task:
 *
 *   find  the left pan holds a line, the child puts on the weight that balances it;
 *   fill  a weight already lies on the right pan, the child adds the one that is missing;
 *   both  the right pan holds a line with a gap (`20 − ?`, `? × 3`), the weight goes into the gap;
 *   tilt  both pans hold a line, the child says which way the beam goes.
 *
 * A level is five tasks new at the step and five twins of the steps behind it, as in the arithmetic games.
 */
const BALANCE = compile(PACK);
/** How long the path is: as many steps as the pack has levels. */
export const BALANCE_STEPS = BALANCE.steps;

/** The weights on the tray: the right one and three slips. */
const WEIGHTS = 4;
/** A reward grows by one for every this many steps of the path. */
const REWARD_EVERY = 25;
/** The largest sum the helper lays out as dots to count. */
const DOTS_MAX = 20;

type Side = (Piece | { kind: 'ask' })[];

/** A task of the pack. The pack's reader keeps the first field of `kind|left|right|answer` as `expr`, the rest as `answer`. */
interface BalanceRow {
  kind: BalanceKind;
  left: string;
  right: string;
  answer: string;
  level: number;
  cat: string;
}
function rowOf(row: PackRow): BalanceRow {
  const [kind, left, right, answer] = `${row.expr}|${row.answer}`.split('|');
  return { kind: kind as BalanceKind, left, right, answer, level: row.level, cat: row.cat };
}

/** A side of the pack with its gap (`?`) kept. */
const sideOf = (text: string): Side => text.split(' ').map((part) => (part === '?' ? { kind: 'ask' as const } : parseExpr(part)[0]));

/** What a whole line weighs. */
function weightOf(text: string): Term {
  const solved = solveExpr(parseExpr(text));
  if (!solved) throw new Error(`balance: «${text}» cannot be worked out`);
  return solved.answer;
}

/** The gap of a right pan `b op ?` / `? op b`: what it is done with. */
function slotOf(text: string): { slot: NonNullable<BalanceRight['slot']>; known: Term } | undefined {
  const parts = text.split(' ');
  if (parts.length !== 3 || !parts.includes('?')) return undefined;
  const first = parts[0] === '?';
  const known = parseTerm(first ? parts[2] : parts[0]);
  return { slot: { op: parts[1] as Op, known: value(known.q), first }, known };
}

/** The dots of a small sum, as the helper counts them: two heaps, what is left, equal rows. */
function dotsOf(text: string): { dots: number[]; a: number; b: number; op: Op } | undefined {
  const parts = text.split(' ');
  if (parts.length !== 3 || !/^\d+$/.test(parts[0]) || !/^\d+$/.test(parts[2])) return undefined;
  const [a, b] = [Number(parts[0]), Number(parts[2])];
  const op = parts[1] as Op;
  if (op === '+' && a + b <= DOTS_MAX) return { dots: [a, b], a, b, op };
  if (op === '-' && a <= DOTS_MAX && a > b) return { dots: [a - b], a, b, op };
  if (op === '*' && a * b <= DOTS_MAX) return { dots: Array.from({ length: a }, () => b), a, b, op };
  return undefined;
}

function taskOf(row: BalanceRow, lang: LangCode | undefined): TaskInstance<BalanceScalePayload> {
  const T = mathTexts(lang);
  const A = T.arith;
  const B = T.balance;
  const { kind } = row;
  const leftPieces = parseExpr(row.left);
  const leftTerm = weightOf(row.left);
  const left = { glyphs: A.side(leftPieces), value: value(leftTerm.q) };
  const leftWord = A.number(leftTerm);
  const prompt = B.prompt(kind);
  const base = {
    id: uid('bl'),
    key: `balance:${kind}|${row.left}|${row.right}`,
    prompt: written(prompt),
    speak: spoken(prompt),
    reward: 1 + Math.floor((row.level - 1) / REWARD_EVERY) + (kind === 'both' || kind === 'tilt' ? 1 : 0),
  };

  if (kind === 'tilt') {
    const rightTerm = weightOf(row.right);
    const look = B.look(kind);
    return {
      ...base,
      payload: {
        template: Mechanics.BalanceScale,
        left,
        right: { glyphs: A.side(parseExpr(row.right)), value: value(rightTerm.q) },
        weights: [],
        tilt: row.answer === 'L' ? -1 : row.answer === 'R' ? 1 : 0,
        weighs: { left: A.glyphs(leftTerm), right: A.glyphs(rightTerm) },
        hint: written(look),
        hints: [beat(look, ['pan:left', 'pan:right']), beat(B.weigh(kind, leftWord, A.number(rightTerm))), beat(B.ghost(kind, leftWord))],
        // Three cards: two wrong taps and little is left to choose — help comes after one.
        hintsAfter: 1,
      },
    };
  }

  const answer = parseTerm(row.answer);
  const gap = slotOf(row.right);
  const right: BalanceRight | undefined = row.right === '?' ? undefined : { glyphs: A.side(sideOf(row.right)), ...(gap ? { slot: gap.slot } : {}) };
  // The slip a child makes with a pan that is not empty: the weight of the whole left pan, not what is missing.
  const first = kind === 'find' ? [] : [leftTerm.q];
  const negatives = row.cat.includes('neg');
  // A weight of nothing is no weight: the slips are drawn with room to spare and a zero left out.
  const drawn = buildOptions({ game: 'add', sum: { terms: [answer, answer], ops: ['+'] }, answer, negatives, plain: true, first }, WEIGHTS + 2);
  const slips = drawn.filter((t) => t.q.n !== 0 && token(t) !== token(answer)).slice(0, WEIGHTS - 1);
  const weights: (Card & { value: number })[] = drawn.filter((t) => token(t) === token(answer) || slips.includes(t)).map((t) => {
    const said = A.speak(t);
    return { id: token(t), glyphs: A.glyphs(t), value: value(t.q), ...(said ? { speak: said } : {}) };
  });
  const known = kind === 'fill' && gap ? A.number(gap.known) : undefined;
  const dots = kind === 'find' ? dotsOf(row.left) : undefined;
  const second = !dots ? B.weigh(kind, leftWord, known) : dots.op === '+' ? B.add(dots.a, dots.b) : dots.op === '-' ? B.sub(dots.a, dots.b) : B.mul(dots.a, dots.b);
  const look = B.look(kind);

  return {
    ...base,
    payload: {
      template: Mechanics.BalanceScale,
      left,
      ...(right ? { right } : {}),
      weights,
      weighs: { left: A.glyphs(leftTerm) },
      ...(dots ? { hintDots: dots.dots } : {}),
      hint: written(look),
      hints: [beat(look, ['pan:left']), beat(second), beat(B.ghost(kind, leftWord, known))],
    },
  };
}

/**
 * A whole level: the step's five new tasks and five twins of the tasks of the steps behind it, the two kinds taking
 * turns, a new one first (`composeLevel`). The first level reminds of itself.
 */
export function buildBalanceLevel(config: Omit<TaskConfig, 'index'>, count: number): TaskInstance[] {
  const { news, sides } = drawLevel(BALANCE, config.step, count);
  return composeLevel(
    news.map((row) => taskOf(rowOf(row), config.lang)),
    sides.map((row) => taskOf(rowOf(row), config.lang)),
    count,
    (t) => t.key ?? t.id,
  );
}

/** One more task for a level that grew: any task of the step or of the steps behind it. */
export function generateBalance(config: TaskConfig): TaskInstance<BalanceScalePayload> {
  return taskOf(rowOf(extraRows(BALANCE, config.step)[0]), config.lang);
}

/** What is new at this step, told when the path reaches it and again on every level of the stretch. */
export function balanceIntro(step: number, lang?: LangCode): string | undefined {
  const level = levelAt(BALANCE, step);
  const begins = BALANCE.intros.filter((l) => l <= level).pop();
  return begins === undefined ? undefined : mathTexts(lang).balance.introAt(begins);
}
