/**
 * What a hint needs to know about a sum — which kind of help it is, where the first carry happens, how a number
 * breaks into places, what the common bottom of two fractions is. Numbers only; the words are the language's
 * (`grammar/arith.ts`). The kinds and what each rung of a kind says: `дошка_і_підказки.md` §3.
 *
 * Pure and free of `@/` imports so it runs under `node --test`.
 */
import { gcd, isInt, steps, type Op, type Ratio, type Sum, type Term } from './number.ts';
import type { Game } from './options.ts';

export type HintKind =
  | 'towers'
  | 'carry'
  | 'places'
  | 'groups'
  | 'blocks'
  | 'shift'
  | 'round'
  | 'parts'
  | 'share'
  | 'chain'
  | 'lift'
  | 'walk'
  | 'signs'
  | 'decAdd'
  | 'decMul'
  | 'decDiv'
  | 'fracSame'
  | 'fracUnlike'
  | 'fracMixed'
  | 'fracMul'
  | 'fracDiv'
  | 'convert';

/** Cubes the helper below the board can show (more cannot be counted by touch). */
export const COUNTING_MAX = 40;
/** Dots the grid of equal groups can show. */
export const GROUPS_MAX = 100;

export const lcm = (a: number, b: number): number => (a * b) / gcd(a, b);
export const trailingZeros = (n: number): number => {
  n = Math.abs(n);
  let z = 0;
  while (n > 0 && n % 10 === 0) {
    n /= 10;
    z += 1;
  }
  return z;
};
export const isPowerOfTen = (n: number): boolean => /^10+$/.test(String(Math.abs(n)));
/** The digits of a whole number, from the ones up. */
export const digitsUp = (n: number): number[] => String(Math.abs(n)).split('').reverse().map(Number);

/** The lowest place where adding `a` and `b` carries (0 = ones), or −1. */
export function carryPlace(a: number, b: number): number {
  const x = digitsUp(a);
  const y = digitsUp(b);
  let carry = 0;
  for (let k = 0; k < Math.max(x.length, y.length); k += 1) {
    const s = (x[k] ?? 0) + (y[k] ?? 0) + carry;
    if (s >= 10) return k;
    carry = 0;
  }
  return -1;
}

/** The lowest place where taking `b` from `a` needs a borrow (0 = ones), or −1. */
export function borrowPlace(a: number, b: number): number {
  const x = digitsUp(a);
  const y = digitsUp(b);
  let borrow = 0;
  for (let k = 0; k < y.length; k += 1) {
    if ((x[k] ?? 0) - borrow < y[k]) return k;
    borrow = 0;
  }
  return -1;
}

/** `236` → `[{ place: 2, digit: 2, value: 200 }, …]`, the biggest place first, zeros left out. */
export function partsOf(n: number): { place: number; digit: number; value: number }[] {
  return digitsUp(n)
    .map((digit, place) => ({ place, digit, value: digit * 10 ** place }))
    .filter((p) => p.digit !== 0)
    .reverse();
}

const whole = (t: Term): number | null => (isInt(t.q) ? Math.abs(t.q.n) : null);

/** Is there a number below zero in the sum or its answer? (The lift itself is only for an answer below zero.) */
export const hasNegatives = (sum: Sum, answer: Ratio): boolean => sum.terms.some((t) => t.q.n < 0) || answer.n < 0;

/**
 * Which kind of help a sum gets. First what is unusual about it (a long line, a minus), then the kind of numbers
 * (decimals, fractions, a mix), then — for whole numbers — the size and the way the sum is done.
 */
export function classify(game: Game, sum: Sum, answer: Term): HintKind {
  const { terms } = sum;
  if (terms.length > 2) return 'chain';
  const [x, y] = terms;
  const addLike = game === 'add' || game === 'sub';
  // The elevator only when the answer is below zero (the owner, 2026-11-21); a minus that ends at or above zero is
  // told in steps up and down, with no picture.
  if (hasNegatives(sum, answer.q)) return addLike ? (answer.q.n < 0 ? 'lift' : 'walk') : 'signs';
  const dec = terms.some((t) => t.kind === 'dec');
  const frac = terms.some((t) => t.kind === 'frac' || t.kind === 'mixed');
  if (dec && frac) return 'convert';
  if (dec) return game === 'mul' ? 'decMul' : game === 'div' ? 'decDiv' : 'decAdd';
  if (frac) {
    if (game === 'mul') return 'fracMul';
    if (game === 'div') return 'fracDiv';
    const mixed = x.kind === 'mixed' || y.kind === 'mixed' || isInt(x.q) || isInt(y.q);
    return mixed ? 'fracMixed' : x.q.d === y.q.d ? 'fracSame' : 'fracUnlike';
  }
  const a = whole(x) ?? 0;
  const b = whole(y) ?? 0;
  if (game === 'add') {
    if (a <= COUNTING_MAX && b <= COUNTING_MAX && answer.q.n <= COUNTING_MAX) return 'towers';
    return carryPlace(a, b) >= 0 ? 'carry' : 'places';
  }
  if (game === 'sub') {
    if (a <= COUNTING_MAX) return 'towers';
    return borrowPlace(a, b) >= 0 ? 'carry' : 'places';
  }
  if (game === 'mul') {
    if (a <= 10 && b <= 10) return 'groups';
    if (isPowerOfTen(a) || isPowerOfTen(b)) return 'shift';
    if (trailingZeros(a) + trailingZeros(b) > 0) return 'round';
    return 'parts';
  }
  // division
  if (!isInt(answer.q)) return 'share';
  if (isPowerOfTen(b)) return 'shift';
  if (a <= GROUPS_MAX && b <= 10) return 'groups';
  if (trailingZeros(a) > 0 && trailingZeros(b) > 0) return 'round';
  if (trailingZeros(b) > 0) return 'round';
  return 'parts';
}

/**
 * A quotient cut into the parts a share is done by: its places (236 → 200, 30, 6). A quotient of one place only
 * (30, 400) is cut in two all the same, so that there is something to add up: 30 → 20 + 10, 100 → 50 + 50.
 * Empty for a single digit, which has no places to cut.
 */
export function quotientParts(q: number): number[] {
  const places = partsOf(q).map((p) => p.value);
  if (places.length > 1) return places;
  const [only] = places;
  if (only === undefined || only < 10) return [];
  const lead = Number(String(only)[0]);
  const tens = 10 ** (String(only).length - 1);
  return lead > 1 ? [(lead - 1) * tens, tens] : [only / 2, only / 2];
}
/** The first step of a line and the next one, for the hints of long sums. */
export function firstSteps(sum: Sum): { before: Ratio; op: Op; next: Ratio; after: Ratio }[] {
  return steps(sum).slice(0, 2);
}

/** For a product or a quotient: the part of `n` that is not zeros, and how many zeros it had. */
export function stripped(n: number): { core: number; zeros: number } {
  const zeros = trailingZeros(n);
  return { core: Math.abs(n) / 10 ** zeros, zeros };
}
