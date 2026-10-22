/**
 * The numbers of the arithmetic games, exactly. A sum of a pack is a row of text (`27 + 15`, `-3 * 1.5`, `1:1/2 / 3/4`,
 * see `PackArithmeticLevel`), read here into rational numbers: fractions, decimals and negatives are not
 * floating-point guesses. Everything a task shows — the line, the answer cards, the steps of a hint — is made from these.
 *
 * Pure and free of `@/` imports so it runs under `node --test`.
 */
export interface Ratio {
  n: number;
  d: number;
}

/** The sign of arithmetic as the pack writes it. */
export type Op = '+' | '-' | '*' | '/';
export type NumberKind = 'int' | 'dec' | 'frac' | 'mixed';

/** A number of a sum, with the way it was written: a decimal keeps its places, a mixed number its whole part. */
export interface Term {
  q: Ratio;
  kind: NumberKind;
  /** Digits after the point (decimals). */
  places: number;
}

export const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));

export function ratio(n: number, d = 1): Ratio {
  if (d < 0) {
    n = -n;
    d = -d;
  }
  const g = gcd(n, d) || 1;
  return { n: n / g, d: d / g };
}

export const add = (a: Ratio, b: Ratio): Ratio => ratio(a.n * b.d + b.n * a.d, a.d * b.d);
export const sub = (a: Ratio, b: Ratio): Ratio => ratio(a.n * b.d - b.n * a.d, a.d * b.d);
export const mul = (a: Ratio, b: Ratio): Ratio => ratio(a.n * b.n, a.d * b.d);
export const div = (a: Ratio, b: Ratio): Ratio => ratio(a.n * b.d, a.d * b.n);
export const neg = (a: Ratio): Ratio => ratio(-a.n, a.d);
export const abs = (a: Ratio): Ratio => ratio(Math.abs(a.n), a.d);
export const same = (a: Ratio, b: Ratio): boolean => a.n === b.n && a.d === b.d;
export const isInt = (a: Ratio): boolean => a.d === 1;
export const value = (a: Ratio): number => a.n / a.d;
export const isNegative = (a: Ratio): boolean => a.n < 0;

/** Digits after the point that write `q` as a decimal (up to 6), or `null` when it is no short decimal. */
export function placesOf(q: Ratio): number | null {
  for (let p = 0; p <= 6; p += 1) if ((Math.abs(q.n) * 10 ** p) % q.d === 0) return p;
  return null;
}

/** A decimal value from digits: `decimal(75, 2)` is 0.75. */
export const decimal = (scaled: number, places: number): Ratio => ratio(scaled, 10 ** places);

/** A token of a pack: `-12`, `0.75`, `3/4`, `1:1/2`, `-1:1/2`. */
export function parseTerm(token: string): Term {
  let m = /^(-?)(\d+):(\d+)\/(\d+)$/.exec(token);
  if (m) {
    const [, minus, whole, n, d] = m;
    const q = ratio(Number(whole) * Number(d) + Number(n), Number(d));
    return { q: minus ? neg(q) : q, kind: 'mixed', places: 0 };
  }
  m = /^(-?)(\d+)\/(\d+)$/.exec(token);
  if (m) {
    const q = ratio(Number(m[2]), Number(m[3]));
    return { q: m[1] ? neg(q) : q, kind: 'frac', places: 0 };
  }
  m = /^(-?)(\d+)\.(\d+)$/.exec(token);
  if (m) {
    const q = decimal(Number(m[2] + m[3]), m[3].length);
    return { q: m[1] ? neg(q) : q, kind: 'dec', places: m[3].length };
  }
  if (/^-?\d+$/.test(token)) return { q: ratio(Number(token)), kind: 'int', places: 0 };
  throw new Error(`arithmetic: cannot read «${token}»`);
}

export interface Sum {
  terms: Term[];
  ops: Op[];
}

/** `27 + 15`, `-3 * 1.5`: numbers and signs, one space between. */
export function parseSum(expr: string): Sum {
  const parts = expr.split(' ');
  const terms: Term[] = [];
  const ops: Op[] = [];
  parts.forEach((part, i) => {
    if (i % 2 === 0) terms.push(parseTerm(part));
    else if (part === '+' || part === '-' || part === '*' || part === '/') ops.push(part);
    else throw new Error(`arithmetic: «${part}» is no sign`);
  });
  if (terms.length !== ops.length + 1) throw new Error(`arithmetic: «${expr}» is not a sum`);
  return { terms, ops };
}

/** One step of a sum. */
export function apply(op: Op, a: Ratio, b: Ratio): Ratio {
  return op === '+' ? add(a, b) : op === '-' ? sub(a, b) : op === '*' ? mul(a, b) : div(a, b);
}

/** The value of a sum, worked from left to right (a sum of a pack has one kind of sign). */
export function evaluate({ terms, ops }: Sum): Ratio {
  let acc = terms[0].q;
  ops.forEach((op, i) => {
    acc = apply(op, acc, terms[i + 1].q);
  });
  return acc;
}

/** The steps of a sum from the left: each with what stood before it, the next number and what it came to. */
export function steps({ terms, ops }: Sum): { before: Ratio; op: Op; next: Ratio; after: Ratio }[] {
  const out: { before: Ratio; op: Op; next: Ratio; after: Ratio }[] = [];
  let acc = terms[0].q;
  ops.forEach((op, i) => {
    const next = terms[i + 1].q;
    const after = apply(op, acc, next);
    out.push({ before: acc, op, next, after });
    acc = after;
  });
  return out;
}

/** How a number is written in the pack — also the id of its answer card. */
export function token(t: Term): string {
  const { q } = t;
  const sign = q.n < 0 ? '-' : '';
  const n = Math.abs(q.n);
  if (q.d === 1) return `${sign}${n}`;
  if (t.kind === 'dec') {
    const p = t.places;
    const scaled = Math.round((n * 10 ** p) / q.d);
    return `${sign}${Math.floor(scaled / 10 ** p)}.${String(scaled % 10 ** p).padStart(p, '0')}`;
  }
  if (t.kind === 'mixed') return `${sign}${Math.floor(n / q.d)}:${n % q.d}/${q.d}`;
  return `${sign}${n}/${q.d}`;
}

/** The number `q` in the shape of `like`: a decimal with the places it needs, a fraction, a mixed number. `null` — it cannot be written so. */
export function termOf(q: Ratio, like: NumberKind, keepImproper = false): Term | null {
  if (q.d === 1) return { q, kind: 'int', places: 0 };
  if (like === 'dec' || like === 'int') {
    const p = placesOf(q);
    if (p === null || p > 4) return null;
    return { q, kind: 'dec', places: p };
  }
  // A fraction more than a whole is a mixed number («1 2/5») — unless the game has not met mixed numbers yet and
  // writes it as an improper fraction («7/5»): then so are the wrong cards, or the odd one out would give the answer away.
  return { q, kind: Math.abs(q.n) > q.d && !keepImproper ? 'mixed' : 'frac', places: 0 };
}

/** Is this the answer of a game that writes a fraction of more than a whole as an improper fraction («7/5»)? */
export const isImproperFraction = (t: Term): boolean => t.kind === 'frac' && Math.abs(t.q.n) > t.q.d;

/** Is the number written with a minus in front? */
export const isMinus = (t: Term): boolean => t.q.n < 0;

/** The least number of digits of `q`'s integer part (so `0.5` has 1). */
export const wholeOf = (q: Ratio): number => Math.floor(Math.abs(q.n) / q.d);
