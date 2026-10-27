import type { LangCode } from '@/core/language';
import { mathTexts, type MathTexts } from '../grammar';
import { Mechanics } from '@/core/game/kernel/mechanics';
import type { TaskConfig, TaskInstance } from '@/core/game/kernel/types';
import type { FractionValue, Glyph, NumberMazePayload } from '@/core/game/templates/types';
import type { DivisibleRule, HintScript, RowPiece } from '@/core/game/hints/types';
import { fitsRule, type MazeRule } from '@/core/game/templates/validate';
import { beat } from '@/core/game/hints/script';
import { pick, randInt, shuffle, uid } from '@/core/utils/random';
import { rewardForStep } from '../difficulty';

/**
 * «Числовий лабіринт»: run across the grid stepping only on cells that fit the rule. 200 steps
 * (`Docs/games/implemented/числовий_лабіринт`), the rule changing block by block — the grid of difficulty of the
 * TRS of 27 October 2026 (§2.2): one-step sums within 20 first, the times table next, both signs in one line
 * after that, and brackets and numbers past 100 only at the very top:
 *
 *   A   1–15   problems that make N: one step, + and −, within 20; 4×4 → 5×5
 *   B  16–40   multiples of 2, 5, 10, 3, 4 … 9 (and the table in order); dead ends from 25
 *   C  41–55   even, odd, between two numbers (up to 100)
 *   D  56–75   problems: the times table, × and ÷ (56–65); + and − up to 100 (66–75)
 *   E  76–95   both kinds in one line: + − × ÷ cells (76–85), then «2 + 3 × 4» (86–95)
 *   F  96–115  fractions equal to 1/2, 1/3, 1/4, 3/4 — and decimals
 *   G 116–135  two rules at once: divides by both; by one but not the other
 *   H 136–150  negative numbers: multiples, a range around zero, problems below zero
 *   I 151–165  squares and primes
 *   J 166–180  big numbers: multiples of 11, 12, 15, 20, 25, 50, 100; even, odd and ranges past 100
 *   K 181–200  the top: problems with brackets (181–188), with numbers past 100 (189–194), then both in turn
 *
 * A wall (a cell that does not fit) grows more like the rule along a block: for «divides by 4» the walls become
 * multiples of 2. The help climbs a ladder drawn on the board (`NumberMazeLayout`): the rule with samples, then a
 * check under every cell around the mascot, then the next step lit; after a wrong step the board says why that
 * very cell does not fit.
 */
export const MAZE_STEPS = 200;

const DIVISORS = [2, 5, 10, 3, 4, 6, 7, 8, 9];
const BIG = [11, 12, 15, 20, 25, 50, 100];
const PAIRS: [number, number][] = [[2, 3], [2, 5], [3, 4], [4, 6], [3, 5]];
const BUT_NOT: [number, number][] = [[3, 2], [5, 2], [4, 3], [2, 5], [6, 4]];
/** The steps a block of rules begins on — and is introduced on. */
const BLOCKS = [1, 16, 41, 56, 76, 96, 116, 136, 151, 166, 181];

export type Sum = 'add20' | 'add100' | 'muldiv' | 'mixed' | 'two' | 'brackets' | 'big' | 'negative';

export interface Plan {
  rule: MazeRule;
  size: number;
  dead: number;
  /** The route is the table of `k` in order. */
  inOrder: boolean;
  /** The biggest number on the board, and whether numbers below zero are met. */
  max: number;
  negative: boolean;
  /** `equals`: what kind of sums the cells hold. */
  sum?: Sum;
  /** `fraction`: decimals beside the fractions. */
  decimals?: boolean;
  /** 0–1: how far along its block the step is — the walls grow more like the rule. */
  close: number;
}

const along = (step: number, from: number, to: number): number => (to > from ? (step - from) / (to - from) : 0);

/** What a problem of each kind makes: N for «Біжи по прикладах, у яких виходить N». */
function targetOf(sum: Sum): number {
  switch (sum) {
    case 'add20':
      return randInt(8, 20);
    case 'add100':
      return randInt(25, 95);
    case 'muldiv':
      return pick([12, 16, 18, 20, 24, 30, 36, 40]);
    case 'mixed':
      return pick([12, 15, 18, 20, 24, 30]);
    // Brackets multiply: their answers need small divisors (a prime cannot come out of «(a + b) × c»).
    case 'brackets':
      return pick([12, 14, 15, 16, 18, 20, 21, 24, 27, 28, 30, 32, 35, 36, 40]);
    case 'big':
      return randInt(15, 90) * 10;
    case 'negative':
      return pick([-8, -6, -5, -4, -3, -2, 2, 3, 4, 5]);
    default:
      return randInt(14, 40);
  }
}

/** A plan of problems that make N. */
const sums = (sum: Sum, size: number, dead: number, close: number, negative = false): Plan => ({
  rule: { kind: 'equals', n: targetOf(sum) },
  size,
  dead,
  inOrder: false,
  max: sum === 'big' ? 1000 : negative ? 20 : 100,
  negative,
  sum,
  close,
});

/** The plan of a step. */
export function mazePlan(step: number): Plan {
  const s = Math.max(1, Math.min(MAZE_STEPS, Math.round(step)));
  // A: one-step sums within 20 — the simplest numbers there are.
  if (s <= 15) return sums('add20', s <= 7 ? 4 : 5, s >= 11 ? 1 : 0, along(s, 1, 15));
  if (s <= 40) {
    const k = DIVISORS[(s - 16) % DIVISORS.length];
    const size = s <= 22 ? 4 : s <= 31 ? 5 : 6;
    return { rule: { kind: 'multiple', k }, size, dead: s >= 25 ? (size >= 6 ? 2 : 1) : 0, inOrder: s > 20 && s <= 34 && s % 2 === 0, max: k * 12, negative: false, close: along(s, 16, 40) };
  }
  if (s <= 55) {
    const close = along(s, 41, 55);
    if (s <= 48) return { rule: { kind: s % 2 ? 'odd' : 'even' }, size: 5, dead: 1, inOrder: false, max: 100, negative: false, close };
    const width = randInt(15, 30);
    const from = randInt(10, 100 - width - 10);
    return { rule: { kind: 'range', from, to: from + width }, size: s <= 51 ? 5 : 6, dead: 1, inOrder: false, max: 100, negative: false, close };
  }
  // D: the times table first (× and ÷, no brackets), then two-digit + and −.
  if (s <= 75) return s <= 65 ? sums('muldiv', s <= 60 ? 5 : 6, s >= 61 ? 2 : 1, along(s, 56, 65)) : sums('add100', 6, 2, along(s, 66, 75));
  // E: both kinds in one maze, then in one line — the order of operations.
  if (s <= 95) return s <= 85 ? sums('mixed', 6, 2, along(s, 76, 85)) : sums('two', 6, 2, along(s, 86, 95));
  if (s <= 115) {
    const [n, d] = s <= 99 ? [1, 2] : s <= 103 ? [1, 3] : s <= 107 ? [1, 4] : s <= 111 ? [3, 4] : pick([[1, 2], [1, 4], [3, 4]] as const);
    return { rule: { kind: 'fraction', n, d }, size: s <= 105 ? 5 : 6, dead: s <= 105 ? 1 : 2, inOrder: false, max: 1, negative: false, decimals: s >= 112, close: along(s, 96, 115) };
  }
  if (s <= 135) {
    const both = s <= 125 || s % 2 === 0;
    const [a, b] = both ? PAIRS[(s - 116) % PAIRS.length] : BUT_NOT[(s - 116) % BUT_NOT.length];
    return { rule: both ? { kind: 'both', a, b } : { kind: 'butNot', a, b }, size: 6, dead: 3, inOrder: false, max: s <= 125 ? 120 : 200, negative: false, close: along(s, 116, 135) };
  }
  if (s <= 150) {
    const close = along(s, 136, 150);
    if (s <= 140) return { rule: { kind: 'multiple', k: [3, 4, 5, 6, 7][s - 136] }, size: 6, dead: 2, inOrder: false, max: 60, negative: true, close };
    if (s <= 145) {
      const from = -randInt(10, 30);
      return { rule: { kind: 'range', from, to: from + randInt(20, 40) }, size: 6, dead: 2, inOrder: false, max: 60, negative: true, close };
    }
    return sums('negative', 6, 2, close, true);
  }
  if (s <= 165) {
    const close = along(s, 151, 165);
    if (s <= 158) return { rule: { kind: 'square' }, size: 6, dead: 2, inOrder: false, max: s <= 154 ? 100 : 400, negative: false, close };
    return { rule: { kind: 'prime' }, size: 6, dead: 2, inOrder: false, max: s <= 161 ? 60 : 100, negative: false, close };
  }
  // J: numbers past 100 — big divisors, and even, odd and ranges up to 1000.
  if (s <= 180) {
    const close = along(s, 166, 180);
    if (s <= 172) {
      const k = BIG[(s - 166) % BIG.length];
      return { rule: { kind: 'multiple', k }, size: 6, dead: 3, inOrder: false, max: Math.max(1000, k * 20), negative: false, close };
    }
    if (s % 2) return { rule: { kind: s % 4 === 1 ? 'odd' : 'even' }, size: 6, dead: 2, inOrder: false, max: 1000, negative: false, close };
    const width = randInt(150, 300);
    const from = randInt(100, 1000 - width - 100);
    return { rule: { kind: 'range', from, to: from + width }, size: 6, dead: 2, inOrder: false, max: 1000, negative: false, close };
  }
  // K: the top — brackets, numbers past 100, and then the two in turn with the order of operations.
  const close = along(s, 181, 200);
  if (s <= 188) return sums('brackets', 6, 3, close);
  if (s <= 194) return sums('big', 6, 3, close);
  return sums((['brackets', 'big', 'two'] as const)[(s - 195) % 3], 6, 3, 1);
}

/** The intro of the block a step is in, said when the path reaches it. */
export function mazeIntro(step: number, base: string | undefined, lang?: LangCode): string | undefined {
  const T = mathTexts(lang).maze;
  const block = [...BLOCKS].reverse().find((b) => b <= step) ?? 1;
  const intro = T.introAt(block) ?? base;
  // Dead ends come in on the way through the first rules — and are said once they do.
  return (block === 1 && step >= 11) || (block === 16 && step >= 25) ? `${intro}${T.deadEnds}` : intro;
}

/**
 * How a multiple of `k` gives itself away — what the lesson under the board draws when a step goes wrong: the last
 * digit (2, 5, 10), the sum of the digits (3, 9), halving twice (4, 8), two smaller numbers at once (6, 12, 15).
 * The others have no tell worth learning, so they are counted out instead.
 */
export function divisibleRule(k: number): { how: DivisibleRule; marks: number[] } {
  switch (k) {
    case 2:
      return { how: 'ending', marks: [0, 2, 4, 6, 8] };
    case 5:
      return { how: 'ending', marks: [0, 5] };
    case 10:
      return { how: 'ending', marks: [0] };
    case 3:
    case 9:
      return { how: 'digits', marks: [] };
    case 4:
      return { how: 'twice', marks: [2, 2] };
    case 8:
      return { how: 'twice', marks: [2, 2, 2] };
    case 6:
      return { how: 'pair', marks: [2, 3] };
    case 12:
      return { how: 'pair', marks: [3, 4] };
    case 15:
      return { how: 'pair', marks: [3, 5] };
    default:
      return { how: 'count', marks: [] };
  }
}

// ------------------------------------------------------------------ the board —

function neighbours(cell: number, size: number): number[] {
  const out: number[] = [];
  const col = cell % size;
  if (cell >= size) out.push(cell - size);
  if (cell < size * (size - 1)) out.push(cell + size);
  if (col > 0) out.push(cell - 1);
  if (col < size - 1) out.push(cell + 1);
  return out;
}

/** A random route from the top-left to the bottom-right corner (right/down). */
function randomRoute(size: number): number[] {
  const moves = shuffle([...Array(size - 1).fill('r'), ...Array(size - 1).fill('d')]);
  const route = [0];
  let at = 0;
  for (const m of moves) {
    at += m === 'r' ? 1 : size;
    route.push(at);
  }
  return route;
}

/**
 * Side corridors off the route, each two or three cells long and ending in a dead end. A corridor cell touches no
 * walkable cell except the one it grew from, so a corridor can never become a shortcut or a second way through.
 */
function deadEnds(route: number[], size: number, count: number): number[] {
  const walkable = new Set(route);
  const open: number[] = [];
  const starts = shuffle(route.slice(1, -2));
  for (const start of starts) {
    if (count <= 0) break;
    const corridor: number[] = [];
    let at = start;
    const length = randInt(2, 3);
    while (corridor.length < length) {
      const taken = new Set([...walkable, ...corridor]);
      const options = neighbours(at, size).filter((n) => !taken.has(n) && neighbours(n, size).every((m) => m === at || !taken.has(m)));
      if (options.length === 0) break;
      at = pick(options);
      corridor.push(at);
    }
    if (corridor.length < 2) continue;
    corridor.forEach((cell) => walkable.add(cell));
    open.push(...corridor);
    count -= 1;
  }
  return open;
}

// ------------------------------------------------------------------ the cells —

/** What a cell holds: its value (what the rule is checked on), what it shows when that is not the number, and its check. */
export interface Cell {
  v: number;
  label?: Glyph[];
  /** «36 = 4 × 9», «20 − 9 = 11», «2/5 < 1/2» — no words, so one line serves every language. */
  check: string;
}

const MINUS = '−';
const num = (n: number): string => (n < 0 ? `${MINUS}${-n}` : String(n));
/** A number after a sign: a negative one in brackets. */
const arg = (n: number): string => (n < 0 ? `(${num(n)})` : String(n));
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
const lcm = (a: number, b: number): number => (a * b) / gcd(a, b);
const isPrime = (v: number): boolean => fitsRule({ kind: 'prime' }, v);
/** «38 = 4 × 9 + 2» — how `v` stands to `k`. */
function byK(v: number, k: number): string {
  const q = Math.floor(v / k);
  const r = v - q * k;
  return r ? `${num(v)} = ${k} × ${arg(q)} + ${r}` : `${num(v)} = ${k} × ${arg(q)}`;
}

/** A sum of the kind `kind` that makes `t`, or null when none comes out. */
function sumFor(t: number, kind: Sum): { tokens: string[]; v: number } | null {
  const tries = kind === 'muldiv' ? ['*', '/'] : kind === 'add20' || kind === 'add100' || kind === 'negative' || kind === 'big' ? ['+', '-'] : kind === 'mixed' ? ['+', '-', '*', '/'] : kind === 'two' ? ['a+b*c', 'a*b-c', 'a*b+c', 'a-b*c'] : ['(a+b)*c', 'a*(b-c)', '(a-b)*c'];
  for (let guard = 0; guard < 40; guard += 1) {
    const shape = pick(tries);
    const cap = kind === 'add20' ? 20 : kind === 'big' ? 999 : 100;
    if (shape === '+' && kind === 'big') {
      // Past 100: both numbers three-digit or one of them round — «250 + 135», «480 + 70».
      const a = randInt(10, Math.floor(t / 10) - 2) * 10 + (Math.random() < 0.5 ? randInt(1, 9) : 0);
      const b = t - a;
      if (b < 10 || a < 100) continue;
      return { tokens: [String(a), '+', String(b)], v: t };
    }
    if (shape === '-' && kind === 'big') {
      const b = randInt(2, 40) * 5;
      if (t + b > cap) continue;
      return { tokens: [String(t + b), MINUS, String(b)], v: t };
    }
    if (shape === '+') {
      const a = kind === 'negative' ? randInt(-12, 12) : randInt(1, Math.max(1, t - 1));
      const b = t - a;
      if (b === 0 || (kind !== 'negative' && b < 1) || Math.abs(a) > cap || Math.abs(b) > cap) continue;
      return { tokens: [num(a), '+', arg(b)], v: t };
    }
    if (shape === '-') {
      const b = kind === 'negative' ? randInt(-9, 12) : randInt(1, Math.min(cap - t, 20));
      const a = t + b;
      if (b === 0 || b < (kind === 'negative' ? -9 : 1) || Math.abs(a) > cap || (kind !== 'negative' && a < 1)) continue;
      return { tokens: [num(a), MINUS, arg(b)], v: t };
    }
    if (shape === '*') {
      const ds = [2, 3, 4, 5, 6, 7, 8, 9, 10].filter((d) => t % d === 0 && t / d >= 2 && t / d <= 12);
      if (!ds.length) continue;
      const d = pick(ds);
      return { tokens: Math.random() < 0.5 ? [String(d), '×', String(t / d)] : [String(t / d), '×', String(d)], v: t };
    }
    if (shape === '/') {
      const d = randInt(2, 9);
      if (t * d > 100) continue;
      return { tokens: [String(t * d), '÷', String(d)], v: t };
    }
    const b = randInt(2, 6);
    const c = randInt(2, 6);
    if (shape === 'a+b*c' && t > b * c) return { tokens: [String(t - b * c), '+', String(b), '×', String(c)], v: t };
    if (shape === 'a*b-c' && b * c > t && b * c - t <= 30) return { tokens: [String(b), '×', String(c), MINUS, String(b * c - t)], v: t };
    if (shape === 'a*b+c' && t > b * c) return { tokens: [String(b), '×', String(c), '+', String(t - b * c)], v: t };
    if (shape === 'a-b*c' && t + b * c <= 60) return { tokens: [String(t + b * c), MINUS, String(b), '×', String(c)], v: t };
    if (shape === '(a+b)*c' && t % c === 0 && t / c >= 2) {
      const a = randInt(1, t / c - 1);
      return { tokens: ['(', String(a), '+', String(t / c - a), ')', '×', String(c)], v: t };
    }
    if (shape === 'a*(b-c)' && t % b === 0) {
      const cc = randInt(1, 9);
      return { tokens: [String(b), '×', '(', String(t / b + cc), MINUS, String(cc), ')'], v: t };
    }
    if (shape === '(a-b)*c' && t % c === 0) {
      const bb = randInt(1, 9);
      return { tokens: ['(', String(t / c + bb), MINUS, String(bb), ')', '×', String(c)], v: t };
    }
  }
  return null;
}

const sumText = (tokens: string[]): string => tokens.join(' ').replace(/\( /g, '(').replace(/ \)/g, ')');

/** A fraction as the board draws it, or a decimal as the language writes it. */
const fractionCell = (a: number, b: number, target: [number, number], point: string, decimal?: string): Cell => {
  const v = a / b;
  const t = target[0] / target[1];
  const shown = decimal ?? `${a}/${b}`;
  const rel = Math.abs(v - t) < 1e-9 ? '=' : v < t ? '<' : '>';
  return { v, label: decimal ? [decimal.replace('.', point)] : [{ n: a, d: b } satisfies FractionValue], check: `${shown.replace('.', point)} ${rel} ${target[0]}/${target[1]}` };
};

/** The cells that fit the rule, most of them different. */
export function fitting(plan: Plan, count: number, point: string): Cell[] {
  const { rule, max, negative } = plan;
  const out: Cell[] = [];
  const seen = new Set<string>();
  const push = (c: Cell) => {
    const key = c.label ? JSON.stringify(c.label) : String(c.v);
    if (seen.has(key)) return;
    seen.add(key);
    out.push(c);
  };
  for (let guard = 0; out.length < count && guard < count * 60; guard += 1) {
    switch (rule.kind) {
      case 'multiple': {
        const q = randInt(1, Math.max(2, Math.floor(max / rule.k)));
        const v = negative && Math.random() < 0.5 ? -q * rule.k : q * rule.k;
        push({ v, check: byK(v, rule.k) });
        break;
      }
      case 'even':
      case 'odd': {
        const h = randInt(1, Math.floor(max / 2) - 1);
        const v = rule.kind === 'even' ? 2 * h : 2 * h + 1;
        push({ v, check: byK(v, 2) });
        break;
      }
      case 'range': {
        const v = randInt(rule.from, rule.to);
        push({ v, check: `${num(rule.from)} ≤ ${num(v)} ≤ ${num(rule.to)}` });
        break;
      }
      case 'equals': {
        const s = sumFor(rule.n, plan.sum ?? 'add20');
        if (s) push({ v: s.v, label: s.tokens, check: `${sumText(s.tokens)} = ${num(s.v)}` });
        break;
      }
      case 'fraction': {
        const k = randInt(1, 6);
        const decimal = plan.decimals && Math.random() < 0.3 ? (rule.n / rule.d).toString() : undefined;
        push(fractionCell(rule.n * k, rule.d * k, [rule.n, rule.d], point, decimal));
        break;
      }
      case 'both': {
        const m = lcm(rule.a, rule.b);
        const v = m * randInt(1, Math.max(2, Math.floor(max / m)));
        push({ v, check: `${v} = ${rule.a} × ${v / rule.a} = ${rule.b} × ${v / rule.b}` });
        break;
      }
      case 'butNot': {
        const v = rule.a * randInt(1, Math.floor(max / rule.a));
        if (v % rule.b === 0) break;
        push({ v, check: `${byK(v, rule.a)}; ${byK(v, rule.b)}` });
        break;
      }
      case 'square': {
        const i = randInt(1, Math.floor(Math.sqrt(max)));
        push({ v: i * i, check: `${i * i} = ${i} × ${i}` });
        break;
      }
      case 'prime': {
        const v = randInt(2, max);
        if (isPrime(v)) push({ v, check: `${v} = 1 × ${v}` });
        break;
      }
    }
  }
  // Sums of a kind that cannot make the number: the plainest kind that can.
  if (out.length === 0 && rule.kind === 'equals' && plan.sum !== 'mixed') return fitting({ ...plan, sum: 'mixed' }, count, point);
  // A rule with few members (squares to 100) repeats some on a long route.
  while (out.length < count && out.length > 0) out.push(out[out.length % Math.max(1, seen.size)]);
  return shuffle(out);
}

/** One wall: a cell that does not fit — the further along the block, the more like the rule. */
export function wall(plan: Plan, point: string): Cell {
  const { rule, max, negative } = plan;
  const alike = Math.random() < 0.25 + 0.6 * plan.close;
  for (let guard = 0; guard < 200; guard += 1) {
    let c: Cell | null = null;
    switch (rule.kind) {
      case 'multiple': {
        const factor = [2, 3, 5].find((f) => rule.k % f === 0 && f < rule.k);
        let v = alike && factor ? factor * randInt(1, Math.floor(max / factor)) : alike ? rule.k * randInt(1, Math.floor(max / rule.k)) + pick([-2, -1, 1, 2]) : randInt(1, max);
        if (negative && Math.random() < 0.5) v = -v;
        c = { v, check: byK(v, rule.k) };
        break;
      }
      case 'even':
      case 'odd': {
        const v = randInt(1, max - 1);
        c = { v, check: byK(v, 2) };
        break;
      }
      case 'range': {
        const gap = alike ? randInt(1, 5) : randInt(1, Math.max(6, Math.floor((rule.to - rule.from) / 2)));
        const v = Math.random() < 0.5 ? rule.from - gap : rule.to + gap;
        if (!negative && v < 1) break;
        c = { v, check: v < rule.from ? `${num(v)} < ${num(rule.from)}` : `${num(v)} > ${num(rule.to)}` };
        break;
      }
      case 'equals': {
        const off = alike ? pick([-2, -1, 1, 2]) : pick([-10, -5, -3, 3, 5, 10]);
        const s = sumFor(rule.n + off, plan.sum ?? 'add20');
        if (s && (negative || s.v > 0)) c = { v: s.v, label: s.tokens, check: `${sumText(s.tokens)} = ${num(s.v)}` };
        break;
      }
      case 'fraction': {
        const k = randInt(1, 4);
        const b = alike ? rule.d * k : randInt(2, 12);
        const a = alike ? rule.n * k + pick([-1, 1]) : randInt(1, b - 1);
        if (a < 1 || a >= b) break;
        c = fractionCell(a, b, [rule.n, rule.d], point, plan.decimals && Math.random() < 0.25 && [0.2, 0.3, 0.4, 0.6, 0.7, 0.8].includes(a / b) ? String(a / b) : undefined);
        break;
      }
      case 'both': {
        const one = alike ? pick([rule.a, rule.b]) : 1;
        const v = one * randInt(1, Math.floor(max / one));
        const m = v % rule.a ? rule.a : rule.b;
        c = { v, check: byK(v, m) };
        break;
      }
      case 'butNot': {
        const m = lcm(rule.a, rule.b);
        const v = alike ? m * randInt(1, Math.max(1, Math.floor(max / m))) : randInt(1, max);
        c = { v, check: v % rule.a ? byK(v, rule.a) : byK(v, rule.b) };
        break;
      }
      case 'square': {
        const i = randInt(2, Math.floor(Math.sqrt(max)));
        const v = alike ? i * i + pick([-1, 1, i]) : randInt(2, max);
        const r = Math.floor(Math.sqrt(v));
        c = { v, check: `${v} = ${r} × ${r} + ${v - r * r}` };
        break;
      }
      case 'prime': {
        const v = alike ? pick([9, 15, 21, 25, 27, 33, 35, 39, 45, 49, 51, 55, 57, 63, 65, 69, 75, 77, 81, 85, 87, 91, 93, 95].filter((n) => n <= max)) : randInt(4, max);
        const x = [2, 3, 5, 7].find((d) => v % d === 0 && v !== d);
        if (x) c = { v, check: `${v} = ${x} × ${v / x}` };
        break;
      }
    }
    if (c && !fitsRule(rule, c.v)) return c;
  }
  return { v: rule.kind === 'equals' ? rule.n + 1 : 1, check: '' };
}

/** «4, 8, 12, 16 …» — what the rule card shows, and its words. */
export function sampleOf(plan: Plan): { glyphs: Glyph[]; text: string } {
  const { rule } = plan;
  const list = (values: (string | FractionValue)[]): { glyphs: Glyph[]; text: string } => ({
    glyphs: values.flatMap((v, i) => (i ? [', ', v] : [v])).concat(['…']),
    text: values.map((v) => (typeof v === 'string' ? v : `${v.n}/${v.d}`)).join(', '),
  });
  switch (rule.kind) {
    case 'multiple':
      return list([1, 2, 3, 4].map((i) => num(i * rule.k)));
    case 'even':
      return list(['2', '4', '6', '8', '10']);
    case 'odd':
      return list(['1', '3', '5', '7', '9']);
    case 'range':
      return { glyphs: [num(rule.from), ' … ', num(rule.to)], text: `${num(rule.from)} … ${num(rule.to)}` };
    case 'equals': {
      const s = sumFor(rule.n, plan.sum ?? 'add20');
      const line = s ? `${sumText(s.tokens)} = ${num(rule.n)}` : num(rule.n);
      return { glyphs: [line], text: line };
    }
    case 'fraction':
      return list([1, 2, 3].map((k) => ({ n: rule.n * k, d: rule.d * k })));
    case 'both':
      return list([1, 2, 3].map((i) => String(i * lcm(rule.a, rule.b))));
    case 'butNot': {
      const vs: string[] = [];
      for (let i = 1; vs.length < 4; i += 1) if ((i * rule.a) % rule.b) vs.push(String(i * rule.a));
      return list(vs);
    }
    case 'square':
      return list(['1', '4', '9', '16', '25']);
    case 'prime':
      return list(['2', '3', '5', '7', '11', '13']);
  }
}

/** Why a wall does not fit, for the rules the board's own divisibility help does not cover. */
export function whyNot(plan: Plan, cell: Cell, T: MathTexts['maze']): HintScript | null {
  const { rule } = plan;
  if (rule.kind === 'multiple' || !cell.check) return null;
  const v = num(cell.v);
  const label = cell.label ? cell.label.map((g) => (typeof g === 'string' ? g : 'text' in g ? g.text : `${g.n}/${g.d}`)).join(' ') : v;
  const text =
    rule.kind === 'equals'
      ? T.why('equals', { expr: label, v, n: num(rule.n) })
      : rule.kind === 'even'
        ? T.why('even', { v })
        : rule.kind === 'odd'
          ? T.why('odd', { v })
          : rule.kind === 'range'
            ? T.why(cell.v < rule.from ? 'below' : 'above', { v, from: num(rule.from), to: num(rule.to) })
            : rule.kind === 'fraction'
              ? T.why('fraction', { f: label, target: `${rule.n}/${rule.d}` })
              : rule.kind === 'both'
                ? T.why('both', { v, m: cell.v % rule.a ? rule.a : rule.b })
                : rule.kind === 'butNot'
                  ? T.why(cell.v % rule.a ? 'notA' : 'butNot', { v, a: rule.a, b: rule.b })
                  : rule.kind === 'square'
                    ? T.why('square', { v })
                    : (() => {
                        const x = [2, 3, 5, 7].find((d) => cell.v % d === 0) ?? 1;
                        return T.why('prime', { v, x, y: cell.v / x });
                      })();
  const pieces: RowPiece[] = cell.check.split(' ').map((p, i, all) => ({ text: p, ...(i === all.length - 1 ? { tone: 'mark' as const } : {}) }));
  return { scene: { kind: 'rows', rows: [pieces] }, beats: [beat(text, undefined, { show: 'row1' })] };
}

/** The words of the rule: the task's prompt and the card's sentence. */
export function ruleWords(plan: Plan, T: MathTexts['maze'], sample: string): { prompt: string; card: string } {
  const { rule } = plan;
  const f = rule.kind === 'fraction' ? `${rule.n}/${rule.d}` : '';
  switch (rule.kind) {
    case 'multiple':
      return { prompt: plan.inOrder ? T.table(rule.k) : T.divisible(rule.k), card: T.card('multiple', { k: rule.k, sample }) };
    case 'range':
      return { prompt: T.rule('range', { from: num(rule.from), to: num(rule.to) }), card: T.card('range', { from: num(rule.from), to: num(rule.to) }) };
    case 'equals':
      return { prompt: T.rule('equals', { n: num(rule.n) }), card: T.card('equals', { n: num(rule.n), sample }) };
    case 'fraction':
      return { prompt: T.rule('fraction', { f }), card: T.card('fraction', { f, sample }) };
    case 'both':
    case 'butNot':
      return { prompt: T.rule(rule.kind, { a: rule.a, b: rule.b }), card: T.card(rule.kind, { a: rule.a, b: rule.b, sample }) };
    default:
      return { prompt: T.rule(rule.kind, {}), card: T.card(rule.kind, { sample }) };
  }
}

/**
 * «Числовий лабіринт»: one maze of the step's plan. Every cell off the route and its dead ends is a wall; the route
 * and the corridors hold cells that fit — the table in order on some steps of the first block.
 */
export function generateMaze(config: TaskConfig): TaskInstance<NumberMazePayload> {
  const T = mathTexts(config.lang).maze;
  const { step } = config;
  const plan = mazePlan(step);
  const { size, rule } = plan;
  const path = randomRoute(size);
  const open = plan.dead ? deadEnds(path, size, plan.dead) : [];
  const walkable = new Set([...path, ...open]);

  const fits = fitting(plan, path.length + open.length, T.point);
  const cells: Cell[] = Array.from({ length: size * size }, (_, i) => (walkable.has(i) ? fits[0] : wall(plan, T.point)));
  path.forEach((cell, i) => {
    cells[cell] = plan.inOrder && rule.kind === 'multiple' ? { v: rule.k * (i + 1), check: byK(rule.k * (i + 1), rule.k) } : fits[i % fits.length];
  });
  open.forEach((cell, i) => {
    cells[cell] = fits[(path.length + i) % fits.length];
  });

  const sample = sampleOf(plan);
  const words = ruleWords(plan, T, sample.text);
  const labelled = cells.some((c) => c.label);
  const divisor = rule.kind === 'multiple' ? rule.k : undefined;
  const help =
    rule.kind === 'multiple'
      ? (() => {
          const tell = divisibleRule(rule.k);
          return { by: 'board' as const, scene: { kind: 'divisible' as const, by: rule.k, ...tell }, beats: T.divisibleBeats(rule.k) };
        })()
      : undefined;

  return {
    id: uid('mz'),
    key: `maze:${JSON.stringify(rule)}:${size}:${path.join('.')}:${plan.inOrder}:${cells.map((c) => c.check).join('|')}`,
    prompt: words.prompt,
    reward: rewardForStep(Math.min(step, 60)) + 2,
    payload: {
      template: Mechanics.NumberMaze,
      cols: size,
      rows: size,
      cells: cells.map((c) => c.v),
      ...(labelled ? { labels: cells.map((c) => c.label ?? [num(c.v)]) } : {}),
      path,
      open,
      rule,
      ...(divisor ? { divisor } : {}),
      // On a «divides by k» maze the card says the rule of divisibility itself: «На 2 діляться числа, що закінчуються на 0, 2, 4, 6 або 8.»
      card: { text: rule.kind === 'multiple' && !plan.inOrder ? T.divisibleRule(rule.k, divisibleRule(rule.k).how, divisibleRule(rule.k).marks) : words.card, sample: sample.glyphs },
      checks: cells.map((c) => c.check),
      ladder: { checks: T.checks, next: T.next },
      hint: words.card,
      ...(help ? { help } : { cellHelp: cells.map((c, i) => (walkable.has(i) ? null : whyNot(plan, c, T))) }),
    },
  };
}
