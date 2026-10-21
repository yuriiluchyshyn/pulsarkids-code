import { composeLevel } from '@/core/game/engine/recall';
import { beat } from '@/core/game/hints/script';
import { Mechanics } from '@/core/game/kernel/mechanics';
import type { TaskConfig, TaskInstance } from '@/core/game/kernel/types';
import type { Card, Counting, Glyph, GridChoicePayload } from '@/core/game/templates/types';
import type { LangCode } from '@/core/language';
import { spoken, written } from '@/core/language/marks';
import { uid } from '@/core/utils/random';
import { classify, GROUPS_MAX, type HintKind } from '../arithmetic/facts';
import { parseSum, parseTerm, token, value, type Sum, type Term } from '../arithmetic/number';
import { buildOptions, type Game } from '../arithmetic/options';
import { compile, drawLevel, extraRows, levelAt, type CompiledPack, type PackRow } from '../arithmetic/pack';
import { PACK as ADD } from '../content/add';
import { PACK as DIV } from '../content/div';
import { PACK as MUL } from '../content/mul';
import { PACK as SUB } from '../content/sub';
import { mathTexts } from '../grammar';

/**
 * «Додавання», «Віднімання», «Множення», «Ділення» (UI_GRID_CHOICE): the sums are the packs' (`content/<game>.ts`,
 * made by `scripts/arithmetic.mjs` from `doc/games/not_implemented/арифметика/pack/`). A level is five sums new at the
 * step and five twins of the sums of the five steps behind it. The path of a game: numbers to 10 → to a million →
 * below zero (the lift) → decimals → fractions → a mix of them all; inside a stretch, more numbers in a line and
 * harder numbers, graded by a score (`арифметика/складність_чисел.md`). Every sum brings a ladder of three hints
 * made from the sum itself.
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

/** The cubes or dots the sum can be counted out with, when it is small enough. */
function countingOf(game: Game, kind: HintKind, sum: Sum, answer: Term): Counting | undefined {
  const [x, y] = sum.terms;
  const a = Math.abs(x.q.n);
  const b = Math.abs(y.q.n);
  if (kind === 'towers') return game === 'add' ? { kind: 'towers', count: a + b, split: { a, b } } : { kind: 'towers', count: Math.abs(answer.q.n) };
  if (kind === 'groups' && game === 'mul' && a * b <= GROUPS_MAX) return { kind: 'groups', rows: a, cols: b };
  if (kind === 'groups' && game === 'div') return { kind: 'groups', rows: b, cols: Math.abs(answer.q.n) };
  return undefined;
}

/** One sum as a task of the board. */
function taskOf(game: Game, row: PackRow, lang: LangCode | undefined): TaskInstance<GridChoicePayload> {
  const T = mathTexts(lang).arith;
  const sum = parseSum(row.expr);
  const answer = parseTerm(row.answer);
  const kind = classify(game, sum, answer);
  const correctId = token(answer);
  const rungs = T.hints(game, kind, sum, answer);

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

  // A ride of the lift (a number below zero, or a sum that crosses it) is drawn as a cabin on floors: it stands on
  // the first number, goes by the second, and waits for the answer to be found.
  const riding = kind === 'lift' && sum.terms.length === 2 && sum.terms.every((t) => t.kind === 'int' || t.kind === 'dec');
  const by = riding ? (sum.ops[0] === '+' ? 1 : -1) * value(sum.terms[1].q) : 0;
  const stages = ['start', 'move', 'end'];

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
      counting: countingOf(game, kind, sum, answer),
      hint: written(rungs[0]),
      ...(riding ? { hintScene: { kind: 'lift' as const, start: value(sum.terms[0].q), by, comma: T.comma } } : {}),
      hints: rungs.map((text, i) => beat(text, i === rungs.length - 1 ? [`choice:${correctId}`] : undefined, riding ? { show: stages[Math.min(i, 2)] } : undefined)),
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
