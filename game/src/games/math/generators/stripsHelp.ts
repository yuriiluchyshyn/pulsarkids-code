import { beat } from '@/core/game/hints/script';
import type { HintScript } from '@/core/game/hints/types';
import type { FractionValue } from '@/core/game/templates/types';
import type { mathTexts } from '../grammar';

/** A sum of two proper fractions, added or taken away, with the answer the board asks for. */
export interface Sum {
  a: FractionValue;
  b: FractionValue;
  op: '+' | '−' | '×' | '÷';
  answer: FractionValue;
}

const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
const lcm = (a: number, b: number): number => (a * b) / (gcd(a, b) || 1);
const same = (x: FractionValue, y: FractionValue) => x.n === y.n && x.d === y.d;

/**
 * The sum drawn as strips: one strip cut into as many parts as the bottom
 * number says, as many of them coloured as the top one. Strips cut differently
 * are re-cut into the same parts first — that is what a common denominator is
 * to a child. Then the parts of the second strip move onto the first (adding) or out of it (taking away).
 * Only `+` and `−` can be shown this way; a product of two fractions is not one strip beside another.
 */
export function helpFor(sum: Sum, T: ReturnType<typeof mathTexts>): HintScript | undefined {
  const { a, b, op, answer } = sum;
  if (op !== '+' && op !== '−') return undefined;
  const W = T.fractionOps;
  // The one bottom both fractions are written on, and the two of them on it.
  const d = a.d === b.d ? a.d : lcm(a.d, b.d);
  const on = (f: FractionValue): FractionValue => ({ n: f.n * (d / f.d), d });
  const [first, second] = [on(a), on(b)];
  const total: FractionValue = { n: op === '+' ? first.n + second.n : first.n - second.n, d };
  // The last stage is the board's own answer, never a simpler one of our own — and the board always writes the
  // answer in lowest terms, so a total that can be reduced (6/8) ends on a stage of its own («and 6/8 is really 3/4»).
  const simpler = same(answer, total) ? undefined : answer;
  // A stage of the strips to each beat (`show`): the picture changes only when the voice moves on.
  return {
    scene: {
      kind: 'strips',
      op,
      a,
      b,
      ...(a.d === b.d ? {} : { same: { a: first, b: second } }),
      total,
      ...(simpler ? { reduced: simpler } : {}),
    },
    beats: [
      beat(W.barFirst(a), undefined, { show: 'first' }),
      beat(op === '+' ? W.barAdd(b) : W.barTake(b), undefined, { show: 'second' }),
      ...(a.d === b.d ? [] : [beat(W.barCut(a, b, d), undefined, { show: 'cut' })]),
      // The parts of the second strip move onto the first: that is what adding (and taking away) is.
      beat(W.barMove(op), undefined, { show: 'move' }),
      beat(a.d === b.d ? W.barSameTotal(first, second, total, op) : W.barTotal(first, second, total, op), undefined, { show: 'total' }),
      ...(simpler ? [beat(W.barReduced(total, simpler), undefined, { show: 'reduced' })] : []),
    ],
    after: { idle: true },
  };
}
