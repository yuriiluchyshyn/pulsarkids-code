/**
 * «Аркуші для друку» — what the game hands the public site for its sheet maker (`site/…/worksheets/`, PRD v4.1 §6).
 * The sheets are made of the game's OWN tasks: every sum comes from the packs the arithmetic games play
 * (`games/math/content/{add,sub,mul,div}.ts`), so a sheet of an age asks what the game asks there — nothing is
 * invented here (Zero Content Duplication, §6.1). The site never imports the game: `scripts/catalog.mjs` writes
 * `printableDecks()` and the flags (`data.ts`) into `packages/catalog/src/printables.json`.
 *
 * - Task Harvester — `harvest`: the pack's lines (new and twin) that are whole numbers, never below zero, every
 *   division exact (Zero-Frustration, §6.3), sorted into the five difficulties of the sheet.
 * - Difficulty Adapter — `difficultyOf`, one difficulty per age (`DIFFICULTY_AGES`): 1 (5–6) within 10; 2 (6–7)
 *   within 20 without crossing a ten; 3 (7–8) within 20 crossing a ten, within 100 without, the small tables (2–5);
 *   4 (8–9) within 100 and the whole table; 5 (9–10) within 1000 and beyond the table.
 *
 * Laying the sums out on pages is the site's (`website/src/scripts/printables/engine.ts`).
 * Pure and free of `@/` imports (only types), so it runs under `node --test`.
 */
import { PACK as ADD } from '../../games/math/content/add.ts';
import { PACK as SUB } from '../../games/math/content/sub.ts';
import { PACK as MUL } from '../../games/math/content/mul.ts';
import { PACK as DIV } from '../../games/math/content/div.ts';
import type { PackArithmetic } from '../game/content/pack.ts';

export type PrintableOp = 'add' | 'sub' | 'mul' | 'div';
export const PRINTABLE_OPS: readonly PrintableOp[] = ['add', 'sub', 'mul', 'div'];
export type PrintableDifficulty = 1 | 2 | 3 | 4 | 5;
export const DIFFICULTIES: readonly PrintableDifficulty[] = [1, 2, 3, 4, 5];
/** The age each difficulty is for, as printed under the slider. */
export const DIFFICULTY_AGES: Record<PrintableDifficulty, string> = { 1: '5–6', 2: '6–7', 3: '7–8', 4: '8–9', 5: '9–10' };
const PACKS: Record<PrintableOp, PackArithmetic> = { add: ADD, sub: SUB, mul: MUL, div: DIV };
/** The sign of the pack's lines. */
const SIGN: Record<PrintableOp, string> = { add: '+', sub: '-', mul: '*', div: '/' };

interface Line {
  op: PrintableOp;
  numbers: number[];
  answer: number;
}

/** A pack's line `12 + 5|17` as numbers, or null when it is not whole numbers of its own sign alone. */
export function parseLine(op: PrintableOp, raw: string): Line | null {
  const [expr, answer] = raw.split('|');
  const sign = SIGN[op];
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
    if (most <= 10) return 1;
    if (most <= 20) return crossesTen(line) ? 3 : 2;
    if (most <= 100) return crossesTen(line) ? 4 : 3;
    return 5;
  }
  // × and ÷: the small tables (2–5) from 7–8, the whole table from 8–9, beyond it the hardest.
  const [a, b] = line.op === 'mul' ? line.numbers : [line.answer, line.numbers[1]];
  if (line.numbers.length === 2 && Math.max(a, b) <= 10) return Math.min(a, b) <= 5 ? 3 : 4;
  return 5;
}

/** Every line of a pack's levels `from`…`to` (1-based, inclusive): the new tasks and their twins. */
function linesOf(op: PrintableOp): Line[] {
  return PACKS[op].levels
    .flatMap((level) => [...level.new, ...level.side])
    .map((raw) => parseLine(op, raw))
    .filter((line): line is Line => line !== null);
}

/** Fewer sums than this at a difficulty, and the difficulty below is mixed in. */
const ENOUGH = 30;

/** The sums of one operation for a sheet of a difficulty. */
export function harvest(op: PrintableOp, difficulty: PrintableDifficulty): Line[] {
  const all = linesOf(op).filter((line) => difficultyOf(line) !== null);
  // A difficulty an operation has nothing at (× on the easiest sheets) takes the nearest one above.
  for (let d = difficulty; d <= 5; d += 1) {
    const found = all.filter((line) => difficultyOf(line) === d);
    // Too few of its own to fill a page without repeats: the step below joins them (within 20 takes within 10 too).
    if (found.length >= ENOUGH) return found;
    if (found.length) return [...found, ...all.filter((line) => difficultyOf(line) === d - 1)];
  }
  return all;
}

/** A sum as the site gets it: its numbers and its answer, `12 5|17` (the sign is the operation's). */
export type PrintableLine = string;

/** Every operation's sums for every difficulty — what `packages/catalog/src/printables.json` holds under `math`. */
export function printableDecks(): Record<PrintableOp, Record<PrintableDifficulty, PrintableLine[]>> {
  return Object.fromEntries(
    PRINTABLE_OPS.map((op) => [op, Object.fromEntries(DIFFICULTIES.map((d) => [d, harvest(op, d).map((line) => `${line.numbers.join(' ')}|${line.answer}`)]))]),
  ) as Record<PrintableOp, Record<PrintableDifficulty, PrintableLine[]>>;
}
