/**
 * «Аркуші для друку» — the Printables Engine (PRD v4.1 §6). A sheet of sums made of the game's OWN tasks: every
 * line comes from the packs the arithmetic games play (`games/math/content/{add,sub,mul,div}.ts`), so a sheet of
 * difficulty K asks what the game asks there — nothing is invented here (Zero Content Duplication, §6.1).
 *
 * - Task Harvester — `harvest`: the pack's lines (new and twin) that are whole numbers, never below zero, every
 *   division exact (Zero-Frustration, §6.3), sorted into the three difficulties of the sheet; or, for a child's
 *   preset, the lines of the five steps up to that child's step of the game (`stepIndex`).
 * - Difficulty Adapter — `difficultyOf`: 1 (6–7) sums within 20 that do not cross a ten; 2 (7–8) within 100, and
 *   the small tables (2–5); 3 (9–10) within 1000 and the whole table.
 * - Page Layout Matrix — `buildSheet`: tasks dealt to pages, the operations taken in turn, a seed that makes the
 *   same sheet again; Answer Key Engine — the last page with the answers.
 *
 * Pure and free of `@/` imports (only types), so it runs under `node --test`.
 */
import { PACK as ADD } from '../../games/math/content/add.ts';
import { PACK as SUB } from '../../games/math/content/sub.ts';
import { PACK as MUL } from '../../games/math/content/mul.ts';
import { PACK as DIV } from '../../games/math/content/div.ts';
import type { PackArithmetic } from '../game/content/pack.ts';

export type PrintableOp = 'add' | 'sub' | 'mul' | 'div';
export const PRINTABLE_OPS: readonly PrintableOp[] = ['add', 'sub', 'mul', 'div'];
export type PrintableDifficulty = 1 | 2 | 3;
export type PrintableFormat = 'row' | 'column';
export const TASKS_PER_PAGE = [12, 16, 20, 24] as const;
export const PAGE_COUNTS = [1, 2, 3, 5] as const;

/** What a sheet is made of (the math part of `PrintableSheetConfig`, §6.2). */
export interface PrintableSheetConfig {
  operations: Record<PrintableOp, boolean>;
  difficultyLevel: PrintableDifficulty;
  /** A child's step of each game (a preset, §4.5): the sums of the five steps up to it, whatever the difficulty. */
  stepIndex?: Partial<Record<PrintableOp, number>>;
  format: PrintableFormat;
  tasksPerPage: (typeof TASKS_PER_PAGE)[number];
  pageCount: (typeof PAGE_COUNTS)[number];
  includeAnswerKey: boolean;
  includeHeaderInfo: boolean;
}

/** One task of a sheet. */
export interface PrintableTaskItem {
  id: string;
  taskIndex: number;
  op: PrintableOp;
  /** The numbers and signs as printed: `['28', '+', '15']`. */
  terms: string[];
  correctAnswer: string;
  /** Drawn in a column (two numbers, + or −, when the sheet asks for columns). */
  column: boolean;
}

export interface PrintableSheetPayload {
  meta: { seed: number; difficultyStars: PrintableDifficulty };
  pages: { pageNumber: number; tasks: PrintableTaskItem[] }[];
  answerKeyPage?: { pageNumber: number; solutions: { taskIndex: number; answer: string }[] };
}

const PACKS: Record<PrintableOp, PackArithmetic> = { add: ADD, sub: SUB, mul: MUL, div: DIV };
/** The sign of the pack's lines and the one printed. */
const SIGN: Record<PrintableOp, [string, string]> = { add: ['+', '+'], sub: ['-', '−'], mul: ['*', '×'], div: ['/', '÷'] };
/** How many steps back a child's preset reaches (the game recalls as many). */
const PRESET_WINDOW = 5;

interface Line {
  op: PrintableOp;
  numbers: number[];
  answer: number;
}

/** A pack's line `12 + 5|17` as numbers, or null when it is not whole numbers of its own sign alone. */
export function parseLine(op: PrintableOp, raw: string): Line | null {
  const [expr, answer] = raw.split('|');
  const sign = SIGN[op][0];
  if (!/^\d+$/.test(answer ?? '')) return null;
  const parts = expr.split(` ${sign} `);
  if (parts.length < 2 || !parts.every((p) => /^\d+$/.test(p))) return null;
  return { op, numbers: parts.map(Number), answer: Number(answer) };
}

/** Adding or taking away crosses a ten somewhere (8 + 5, 12 − 7). */
function crossesTen(line: Line): boolean {
  let total = line.numbers[0];
  for (const n of line.numbers.slice(1)) {
    const next = line.op === 'add' ? total + n : total - n;
    if (Math.floor(next / 10) !== Math.floor(total / 10) && next % 10 !== 0) return true;
    total = next;
  }
  return false;
}

/** The difficulty of a sheet a line belongs to, or null when it is beyond the sheets (over 1000). */
export function difficultyOf(line: Line): PrintableDifficulty | null {
  const most = Math.max(line.answer, ...line.numbers);
  if (most > 1000) return null;
  if (line.op === 'add' || line.op === 'sub') {
    if (most <= 20 && !crossesTen(line)) return 1;
    return most <= 100 ? 2 : 3;
  }
  // × and ÷: the small tables (2–5) are the middle sheet, the whole table and beyond the hardest.
  const [a, b] = line.op === 'mul' ? line.numbers : [line.answer, line.numbers[1]];
  if (line.numbers.length === 2 && Math.min(a, b) <= 5 && Math.max(a, b) <= 10) return 2;
  return 3;
}

/** Every line of a pack's levels `from`…`to` (1-based, inclusive): the new tasks and their twins. */
function linesOf(op: PrintableOp, from = 1, to = Number.POSITIVE_INFINITY): Line[] {
  return PACKS[op].levels
    .slice(Math.max(0, from - 1), Math.min(PACKS[op].levels.length, to))
    .flatMap((level) => [...level.new, ...level.side])
    .map((raw) => parseLine(op, raw))
    .filter((line): line is Line => line !== null);
}

/** The sums of one operation for a sheet: of its difficulty, or — with `stepIndex` — of the steps up to it. */
export function harvest(op: PrintableOp, difficulty: PrintableDifficulty, stepIndex?: number): Line[] {
  if (stepIndex !== undefined) {
    const own = linesOf(op, stepIndex - PRESET_WINDOW + 1, stepIndex).filter((line) => difficultyOf(line) !== null);
    if (own.length) return own;
  }
  const all = linesOf(op).filter((line) => difficultyOf(line) !== null);
  // A difficulty an operation has nothing at (× on the easiest sheet) takes the nearest one above.
  for (let d = difficulty; d <= 3; d += 1) {
    const found = all.filter((line) => difficultyOf(line) === d);
    if (found.length) return found;
  }
  return all;
}

/** mulberry32: the same seed, the same sheet. */
function random(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffled<T>(list: readonly T[], rnd: () => number): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rnd() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** The ops a sheet asks: those ticked, or addition when none is. */
export const opsOf = (config: Pick<PrintableSheetConfig, 'operations'>): PrintableOp[] => {
  const ticked = PRINTABLE_OPS.filter((op) => config.operations[op]);
  return ticked.length ? ticked : ['add'];
};

/** A whole sheet: its pages of tasks, the operations taken in turn, and — if asked — the page of answers. */
export function buildSheet(config: PrintableSheetConfig, seed: number): PrintableSheetPayload {
  const rnd = random(seed);
  const ops = opsOf(config);
  const decks = new Map(ops.map((op) => [op, shuffled(harvest(op, config.difficultyLevel, config.stepIndex?.[op]), rnd)]));
  const used = new Map(ops.map((op) => [op, 0]));
  const total = config.tasksPerPage * config.pageCount;
  const tasks: PrintableTaskItem[] = [];
  for (let i = 0; i < total; i += 1) {
    const op = ops[i % ops.length];
    const deck = decks.get(op) ?? [];
    if (!deck.length) continue;
    const at = used.get(op) ?? 0;
    // Every sum once before any comes again; a long sheet of a short list starts the list anew.
    const line = deck[at % deck.length];
    used.set(op, at + 1);
    const terms = line.numbers.flatMap((n, k) => (k === 0 ? [String(n)] : [SIGN[op][1], String(n)]));
    tasks.push({
      id: `${op}-${i}`,
      taskIndex: tasks.length + 1,
      op,
      terms,
      correctAnswer: String(line.answer),
      column: config.format === 'column' && line.numbers.length === 2 && (op === 'add' || op === 'sub'),
    });
  }
  const pages = Array.from({ length: config.pageCount }, (_, p) => ({
    pageNumber: p + 1,
    tasks: tasks.slice(p * config.tasksPerPage, (p + 1) * config.tasksPerPage),
  })).filter((page) => page.tasks.length > 0);
  return {
    meta: { seed, difficultyStars: config.difficultyLevel },
    pages,
    ...(config.includeAnswerKey
      ? { answerKeyPage: { pageNumber: pages.length + 1, solutions: tasks.map((t) => ({ taskIndex: t.taskIndex, answer: t.correctAnswer })) } }
      : {}),
  };
}

/** A child's step of an operation's game, for a preset (`progress['math:add']`). */
export const stepOfChild = (progress: Record<string, number>, op: PrintableOp): number | undefined => progress[`math:${op}`];
