/**
 * The sheet maker's layout (`/worksheets/`, PRD v4.1 §6): the game's own sums or flags (`printables.json` of
 * `@pulsar/catalog`, written by the game) dealt onto A4 pages. A seed makes the same sheet again; «New sums» is the
 * next seed. Pure — the page (`page.ts`) draws what this returns, the tests read it as it is.
 */
import type { CatalogPrintables, PrintableDifficulty, PrintableLang, PrintableOp } from '@pulsar/catalog/printables';

export const PRINTABLE_OPS: readonly PrintableOp[] = ['add', 'sub', 'mul', 'div'];
export const DIFFICULTIES: readonly PrintableDifficulty[] = [1, 2, 3, 4, 5];
export type PrintableSubject = 'math' | 'flags';
export const PRINTABLE_SUBJECTS: readonly PrintableSubject[] = ['math', 'flags'];
export type PrintableFormat = 'row' | 'column';
/** Sums on one page of maths, flags on one page of flags, and the most pages a sheet may have. */
export const TASKS_PER_PAGE = 20;
export const FLAGS_PER_PAGE = 12;
export const MAX_PAGES = 10;
/** The sign each operation is printed with. */
export const SIGNS: Record<PrintableOp, string> = { add: '+', sub: '−', mul: '×', div: '÷' };

/** A page count as asked, kept within 1…MAX_PAGES. */
export const clampPages = (n: number): number => Math.min(MAX_PAGES, Math.max(1, Math.round(Number.isFinite(n) ? n : 1)));

export interface SheetConfig {
  subject: PrintableSubject;
  operations: Record<PrintableOp, boolean>;
  difficulty: PrintableDifficulty;
  format: PrintableFormat;
  pageCount: number;
  answers: boolean;
  fields: boolean;
}

/** One sum of a sheet. */
export interface MathTask {
  index: number;
  op: PrintableOp;
  numbers: number[];
  answer: number;
  /** Drawn in a column: two numbers added or taken away, on a sheet that asks for columns. */
  column: boolean;
}

/** One flag of a sheet: the child writes the country's name under it. */
export interface FlagTask {
  index: number;
  flag: string;
  answer: string;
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

/** `12 5|17` → the numbers and the answer. */
export function parseLine(line: string): { numbers: number[]; answer: number } {
  const [numbers, answer] = line.split('|');
  return { numbers: numbers.split(' ').map(Number), answer: Number(answer) };
}

/** The operations a sheet asks: those ticked, or addition when none is. */
export const opsOf = (operations: Record<PrintableOp, boolean>): PrintableOp[] => {
  const ticked = PRINTABLE_OPS.filter((op) => operations[op]);
  return ticked.length ? ticked : ['add'];
};

/** Tasks dealt to pages of `perPage`. */
const paged = <T>(tasks: T[], perPage: number): T[][] => {
  const pages: T[][] = [];
  for (let i = 0; i < tasks.length; i += perPage) pages.push(tasks.slice(i, i + perPage));
  return pages;
};

/** A sheet of sums: the operations taken in turn, every sum of a deck once before any comes again. */
export function mathSheet(math: CatalogPrintables['math'], config: SheetConfig, seed: number): MathTask[][] {
  const rnd = random(seed);
  const ops = opsOf(config.operations);
  const decks = new Map(ops.map((op) => [op, shuffled(math[op][config.difficulty] ?? [], rnd)]));
  const used = new Map(ops.map((op) => [op, 0]));
  const tasks: MathTask[] = [];
  for (let i = 0; i < TASKS_PER_PAGE * clampPages(config.pageCount); i += 1) {
    const op = ops[i % ops.length];
    const deck = decks.get(op) ?? [];
    if (!deck.length) continue;
    const at = used.get(op) ?? 0;
    used.set(op, at + 1);
    const { numbers, answer } = parseLine(deck[at % deck.length]);
    tasks.push({ index: tasks.length + 1, op, numbers, answer, column: config.format === 'column' && numbers.length === 2 && (op === 'add' || op === 'sub') });
  }
  return paged(tasks, TASKS_PER_PAGE);
}

/** How far down the familiarity list each difficulty reaches: the easiest sheet has only the best-known flags. */
export const FLAG_REACH: Record<PrintableDifficulty, number> = { 1: 15, 2: 30, 3: 60, 4: 110, 5: Number.POSITIVE_INFINITY };

/** A sheet of flags, named in `lang`: none twice on a page (a reach is never shorter than a page). */
export function flagSheet(flags: CatalogPrintables['flags'], lang: PrintableLang, config: Pick<SheetConfig, 'difficulty' | 'pageCount'>, seed: number): FlagTask[][] {
  const deck = shuffled(flags.slice(0, FLAG_REACH[config.difficulty]), random(seed));
  if (!deck.length) return [];
  const tasks = Array.from({ length: FLAGS_PER_PAGE * clampPages(config.pageCount) }, (_, i) => {
    const country = deck[i % deck.length];
    return { index: i + 1, flag: country.flag, answer: country.names[lang] };
  });
  return paged(tasks, FLAGS_PER_PAGE);
}
