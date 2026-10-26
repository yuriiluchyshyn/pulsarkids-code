/**
 * The wrong answers of a sum. They are the slips a child really makes with this kind of sum — a forgotten carry, a
 * borrow not taken, the point in the wrong place, the tops and bottoms of fractions added to each other, a sign
 * dropped — not random numbers (`Docs/games/not_implemented/арифметика/дошка_і_підказки.md` §2). Rules:
 *
 *   - exactly one card is right; no wrong card is the right answer written another way (`2/4` beside `1/2`);
 *   - all the cards look alike: whole numbers with whole numbers, decimals with decimals, fractions with fractions;
 *   - nothing a child has not met yet: no negative card in a group without negatives.
 *
 * Pure and free of `@/` imports so it runs under `node --test`.
 */
import { abs, add, apply, decimal, div, evaluate, isImproperFraction, isInt, mul, neg, placesOf, ratio, same, steps, sub, termOf, token, value, type NumberKind, type Ratio, type Sum, type Term } from './number.ts';

export type Game = 'add' | 'sub' | 'mul' | 'div';

const LIMIT = 10_000_000;
const digitsOf = (n: number): number[] => String(Math.abs(n)).split('').map(Number);

/** The sum of two whole numbers digit by digit, with no carry — what a child does who forgets it. */
function withoutCarry(a: number, b: number): number {
  const x = digitsOf(a).reverse();
  const y = digitsOf(b).reverse();
  const out: number[] = [];
  for (let i = 0; i < Math.max(x.length, y.length); i += 1) out.push(((x[i] ?? 0) + (y[i] ?? 0)) % 10);
  return Number(out.reverse().join(''));
}

/** The difference of two whole numbers digit by digit, the smaller digit taken from the bigger — what a child does who forgets to borrow. */
function withoutBorrow(a: number, b: number): number {
  const x = digitsOf(a).reverse();
  const y = digitsOf(b).reverse();
  const out: number[] = [];
  for (let i = 0; i < Math.max(x.length, y.length); i += 1) out.push(Math.abs((x[i] ?? 0) - (y[i] ?? 0)));
  return Number(out.reverse().join(''));
}

/** The last two digits swapped: 4 536 → 4 563. */
function swapped(n: number): number {
  const d = digitsOf(n);
  if (d.length < 2) return n;
  [d[d.length - 1], d[d.length - 2]] = [d[d.length - 2], d[d.length - 1]];
  return Number(d.join('')) * Math.sign(n || 1);
}

/** Digits of a number with the point forgotten: 0.25 → 25. */
const scaledOf = (t: Term): number => Math.round(Math.abs(t.q.n) * (10 ** t.places / t.q.d)) * Math.sign(t.q.n || 1);

/** A fraction or whole as the pair a child works with: top and bottom. */
const top = (q: Ratio): number => Math.abs(q.n);

function wholeTraps(game: Game, sum: Sum, answer: Ratio): Ratio[] {
  const A = answer.n;
  const out: number[] = [];
  const stepsOf = steps(sum);
  const last = stepsOf[stepsOf.length - 1];
  const a = last.before;
  const b = last.next;
  const first = sum.terms[0].q;
  // The slip of the size of a place: one more or less in the ones, tens, hundreds, thousands.
  const places = Math.min(4, String(Math.abs(A)).length);
  for (let k = 0; k < places; k += 1) out.push(A + 10 ** k, A - 10 ** k);
  if (game === 'add' && isInt(a) && isInt(b)) out.push(withoutCarry(a.n, b.n), a.n - b.n, Math.abs(a.n) - Math.abs(b.n));
  if (game === 'sub' && isInt(a) && isInt(b)) out.push(withoutBorrow(a.n, b.n), a.n + b.n, b.n - a.n, withoutBorrow(Math.abs(a.n), Math.abs(b.n)) * Math.sign(A || 1));
  if (game === 'mul' && isInt(a) && isInt(b)) out.push(a.n + b.n, A + a.n, A - a.n, A + b.n, A - b.n, (a.n + 1) * b.n, a.n * (b.n + 1), (a.n - 1) * b.n);
  if (game === 'div' && isInt(a) && isInt(b)) out.push(a.n * b.n, A + 1, A - 1, a.n - b.n);
  out.push(swapped(A));
  // A zero too many or too few: only where the answer has zeros to lose or is big enough to gain one.
  if (Math.abs(A) >= 10) out.push(A * 10);
  if (A !== 0 && A % 10 === 0) out.push(A / 10);
  // The whole line: a number left out, or taken the wrong way (chains).
  if (sum.terms.length > 2) {
    for (const t of sum.terms.slice(1)) out.push(A + t.q.n, A - t.q.n, A + 2 * t.q.n, A - 2 * t.q.n);
    out.push(first.n);
  }
  // Signs: the minus forgotten, the signs of two numbers mixed up.
  out.push(-A, Math.abs(A), -Math.abs(A));
  if (isInt(a) && isInt(b)) out.push(a.n + b.n, -(a.n + b.n), Math.abs(a.n) + Math.abs(b.n), -(Math.abs(a.n) + Math.abs(b.n)), Math.abs(Math.abs(a.n) - Math.abs(b.n)), -Math.abs(Math.abs(a.n) - Math.abs(b.n)));
  return out.filter(Number.isInteger).map((n) => ratio(n));
}

function decimalTraps(game: Game, sum: Sum, answer: Ratio): Ratio[] {
  const out: Ratio[] = [];
  const p = Math.max(1, placesOf(answer) ?? 1);
  const unit = decimal(1, p);
  const stepsOf = steps(sum);
  const last = stepsOf[stepsOf.length - 1];
  // The point one place to the left or right; a digit more or less in the last place.
  out.push(mul(answer, ratio(10)), div(answer, ratio(10)));
  out.push(add(answer, unit), sub(answer, unit), add(answer, mul(unit, ratio(10))), sub(answer, mul(unit, ratio(10))));
  out.push(mul(answer, ratio(100)), div(answer, ratio(100)));
  // The point forgotten: the numbers worked out as whole numbers, the point put back by the longer one.
  if (sum.terms.length === 2) {
    const [x, y] = sum.terms;
    const sx = scaledOf(x);
    const sy = scaledOf(y);
    const pm = Math.max(x.places, y.places);
    const raw = game === 'add' ? sx + sy : game === 'sub' ? sx - sy : game === 'mul' ? sx * sy : game === 'div' && sy !== 0 ? sx / sy : NaN;
    if (Number.isFinite(raw)) {
      out.push(decimal(Math.round(raw), pm), decimal(Math.round(raw), Math.min(4, x.places + y.places)), decimal(Math.round(raw), Math.max(0, pm - 1)));
    }
  }
  // A fraction turned into a decimal wrongly: 1/4 → 0.1, 3/4 → 0.34.
  for (const t of sum.terms) {
    if (t.kind === 'frac' || t.kind === 'mixed') {
      const wrong = ratio(top(t.q) % t.q.d, 10);
      const swappedSum = apply(last.op, last.before, same(t.q, last.next) ? wrong : last.next);
      out.push(swappedSum, add(answer, sub(wrong, ratio(top(t.q) % t.q.d, t.q.d))));
    }
  }
  out.push(neg(answer), abs(answer), neg(abs(answer)));
  return out;
}

function fractionTraps(game: Game, sum: Sum, answer: Ratio): Ratio[] {
  const out: Ratio[] = [];
  const stepsOf = steps(sum);
  const last = stepsOf[stepsOf.length - 1];
  const x = last.before;
  const y = last.next;
  const [n1, d1, n2, d2] = [x.n, x.d, y.n, y.d];
  // Tops and bottoms treated one by one.
  if (game === 'add') out.push(ratio(n1 + n2, d1 + d2), ratio(n1 + n2, d1), ratio(n1 + n2, d2), ratio(n1 + n2, d1 * d2), ratio(n1 * d2 + n2, d1 * d2));
  if (game === 'sub') out.push(d1 !== d2 ? ratio(n1 - n2, d1 - d2) : answer, ratio(n1 - n2, d1), ratio(n1 - n2, d2), ratio(n1 - n2, d1 * d2), ratio(Math.abs(n1 * d2 - n2) , d1 * d2));
  if (game === 'mul') out.push(ratio(n1 * n2, d1 + d2), ratio(n1 * n2, d1), ratio(n1 * n2, d2), ratio(n1 + n2, d1 * d2), add(x, y));
  if (game === 'div') out.push(mul(x, y), x.n !== 0 && y.n !== 0 ? div(y, x) : answer, ratio(n1 * d2, d1 * n2 + 1), ratio(n1 * n2, d1 * d2 + 1), sub(x, y));
  // A step off the answer: one part more or less, the bottom a little different, the answer turned over.
  const An = answer.n;
  const Ad = answer.d;
  out.push(ratio(An + 1, Ad), ratio(An - 1, Ad), ratio(An, Ad + 1), ratio(An, Ad - 1), ratio(An + 2, Ad), ratio(An - 2, Ad));
  out.push(add(answer, ratio(1, Ad)), sub(answer, ratio(1, Ad)), add(answer, ratio(1)), sub(answer, ratio(1)));
  if (An !== 0) out.push(ratio(Ad, An));
  // A whole number lost or gained in a mixed number.
  out.push(neg(answer), abs(answer), neg(abs(answer)));
  return out.filter((q) => Number.isFinite(q.n) && Number.isFinite(q.d) && q.d !== 0);
}

/**
 * The slips of a line that is no single sum (brackets, several kinds of sign): only what is true of any answer — a
 * place off, the point or the bottom a little different, the sign lost. The slips of the order of work are the
 * caller's (`OptionsInput.first`).
 */
function plainTraps(answer: Term): Ratio[] {
  const q = answer.q;
  const out: Ratio[] = [];
  if (answer.kind === 'int') {
    const A = q.n;
    const places = Math.min(3, String(Math.abs(A)).length);
    for (let k = 0; k < places; k += 1) out.push(ratio(A + 10 ** k), ratio(A - 10 ** k));
    out.push(ratio(swapped(A)));
    if (Math.abs(A) >= 10) out.push(ratio(A * 10));
    if (A !== 0 && A % 10 === 0) out.push(ratio(A / 10));
    out.push(ratio(-A), ratio(Math.abs(A)));
    return out;
  }
  if (answer.kind === 'dec') {
    const unit = decimal(1, Math.max(1, answer.places));
    out.push(mul(q, ratio(10)), div(q, ratio(10)), add(q, unit), sub(q, unit), add(q, mul(unit, ratio(10))), sub(q, mul(unit, ratio(10))), neg(q), abs(q));
    return out;
  }
  out.push(ratio(q.n + 1, q.d), ratio(q.n - 1, q.d), ratio(q.n, q.d + 1), ratio(q.n, q.d - 1), add(q, ratio(1)), sub(q, ratio(1)), neg(q), abs(q));
  if (q.n !== 0) out.push(ratio(q.d, q.n));
  return out.filter((r) => Number.isFinite(r.n) && Number.isFinite(r.d) && r.d !== 0);
}
/** Every slip worth trying, the likeliest first (not yet checked against the rules). */
function slips(game: Game, sum: Sum, answer: Term, plain: boolean): Ratio[] {
  if (plain) return plainTraps(answer);
  const hasDec = sum.terms.some((t) => t.kind === 'dec') || answer.kind === 'dec';
  const hasFrac = sum.terms.some((t) => t.kind === 'frac' || t.kind === 'mixed');
  if (hasDec) return decimalTraps(game, sum, answer.q);
  if (hasFrac || answer.kind === 'frac' || answer.kind === 'mixed') return fractionTraps(game, sum, answer.q);
  return wholeTraps(game, sum, answer.q);
}

/** Next to the answer, as a last resort: one step at a time in the size the answer is written in. */
function neighbours(answer: Term, count: number): Ratio[] {
  const out: Ratio[] = [];
  const q = answer.q;
  let unit: Ratio;
  if (answer.kind === 'int') unit = ratio(Math.max(1, 10 ** Math.max(0, String(Math.abs(q.n)).length - 2)));
  else if (answer.kind === 'dec') unit = decimal(1, Math.max(1, answer.places));
  else unit = ratio(1, q.d);
  for (let k = 1; k <= count; k += 1) out.push(add(q, mul(unit, ratio(k))), sub(q, mul(unit, ratio(k))));
  return out;
}

export interface OptionsInput {
  game: Game;
  sum: Sum;
  /** The right answer as the pack writes it. */
  answer: Term;
  /** Are negative numbers met in this part of the path? Only then may a wrong card be negative. */
  negatives: boolean;
  /** `Math.random`, or a seeded one. */
  random?: () => number;
  /** The line is no single sum (brackets, several kinds of sign): the slips of a sum do not apply, `sum` is ignored. */
  plain?: boolean;
  /** Slips to put on the board first, whatever the other rules say: the answers of a rule not kept (order, brackets). */
  first?: Ratio[];
  /** A fraction of more than a whole stays an improper fraction on the wrong cards too (a path that has not met mixed numbers). Default: as the answer is written. */
  improper?: boolean;
}

const shuffled = <T,>(list: T[], random: () => number): T[] => {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};

/** The right answer and `count − 1` wrong ones, all different, all of one look, in no particular order. */
export function buildOptions({ game, sum, answer, negatives, random = Math.random, plain = false, first = [], improper }: OptionsInput, count = 9): Term[] {
  const keepImproper = improper ?? isImproperFraction(answer);
  // A sum of fractions with a whole answer (3 × 1/3 = 1) still has fractions on its cards, not decimals.
  const fractions = sum.terms.some((t) => t.kind === 'frac' || t.kind === 'mixed') && !sum.terms.some((t) => t.kind === 'dec');
  const like: NumberKind = fractions && answer.kind === 'int' ? 'frac' : answer.kind;
  const chosen: Term[] = [answer];
  const seen = new Set<string>([token(answer)]);
  const take = (q: Ratio): boolean => {
    if (chosen.length >= count) return true;
    if (same(q, answer.q) || (!negatives && q.n < 0) || Math.abs(value(q)) > LIMIT) return false;
    const t = termOf(q, like, keepImproper);
    if (!t) return false;
    // Whole numbers beside a fraction answer look odd; a whole number among decimals is fine.
    if ((like === 'frac' || like === 'mixed') && answer.kind !== 'int' && t.kind === 'int' && Math.abs(q.n) > 1) return false;
    const key = token(t);
    if (seen.has(key)) return false;
    seen.add(key);
    chosen.push(t);
    return chosen.length >= count;
  };
  // The likeliest slips first, but not always the same eight: the first few are fixed, the rest are drawn.
  const list = slips(game, sum, answer, plain);
  const firm = list.slice(0, 4);
  const rest = shuffled(list.slice(4), random);
  for (const q of [...first, ...firm, ...rest]) if (take(q)) break;
  if (chosen.length < count) for (const q of neighbours(answer, 40)) if (take(q)) break;
  // The slips of a small answer can be fewer than eight: close the gap with the numbers around it.
  for (let k = 1; chosen.length < count && k < 400; k += 1) {
    if (like === 'frac' || like === 'mixed') take(ratio(answer.q.n + k * (random() < 0.5 ? 1 : -1), answer.q.d + (k % 3)));
    else take(add(answer.q, ratio(k * (random() < 0.5 ? 1 : -1))));
  }
  return shuffled(chosen, random);
}

/** Do the right answer and the sum agree? Used by the tests and by `check:content`. */
export const answerOf = (sum: Sum): Ratio => evaluate(sum);
