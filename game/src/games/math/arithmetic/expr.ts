/**
 * A line with several kinds of sign and brackets — «(2 + 3) × 4», «20 − 12 ÷ 3», «(−8 − (−4)) ÷ 2» — read from a
 * pack and worked out the way school teaches it: brackets first (the innermost first), then × and ÷, then + and −,
 * each from left to right. Every step is kept: the picture of a hint lays them one under another. The numbers are
 * exact (whole, decimal, fractions, negative) — see `number.ts`.
 *
 * Pure and free of `@/` imports so it runs under `node --test`.
 */
import { apply, parseTerm, termOf, type NumberKind, type Op, type Ratio, type Term } from './number.ts';

/** One piece of a line: a number, a sign, or a bracket. */
export type Piece = { kind: 'num'; term: Term } | { kind: 'op'; op: Op } | { kind: 'open' } | { kind: 'close' };

const isHigh = (op: Op): boolean => op === '*' || op === '/';

/** `( 2 + 3 ) * 4`, `( -8 - -4 ) / 2`: pieces apart by one space (a number may have its own minus). */
export function parseExpr(text: string): Piece[] {
  return text.split(' ').map((part): Piece => {
    if (part === '(') return { kind: 'open' };
    if (part === ')') return { kind: 'close' };
    if (part === '+' || part === '-' || part === '*' || part === '/') return { kind: 'op', op: part };
    return { kind: 'num', term: parseTerm(part) };
  });
}

/** Does the line need the rules of order (brackets, or × ÷ together with + −)? Else it is a sum of one kind of sign. */
export function needsOrder(pieces: Piece[]): boolean {
  if (pieces.some((p) => p.kind === 'open')) return true;
  const ops = pieces.flatMap((p) => (p.kind === 'op' ? [p.op] : []));
  return ops.some(isHigh) && ops.some((op) => !isHigh(op));
}

/** One step of working out: the line as it stood, which pieces were worked, and what they came to. */
export interface ExprStep {
  row: Piece[];
  /** The pieces `[from, to]` (inclusive) worked out in this step — a bracket pair included when it closes with it. */
  from: number;
  to: number;
  op: Op;
  left: Term;
  right: Term;
  result: Term;
  inBrackets: boolean;
}

/** The kind of number a result is written as: a decimal if any was, a fraction if any was, else whole. */
function likeOf(pieces: Piece[]): NumberKind {
  const kinds = pieces.flatMap((p) => (p.kind === 'num' ? [p.term.kind] : []));
  return kinds.includes('dec') ? 'dec' : kinds.some((k) => k === 'frac' || k === 'mixed') ? 'frac' : 'int';
}

/** The innermost pair of brackets, or the whole line. */
function innermost(row: Piece[]): { from: number; to: number; bracketed: boolean } {
  let open = -1;
  for (let i = 0; i < row.length; i += 1) {
    if (row[i].kind === 'open') open = i;
    if (row[i].kind === 'close') return { from: open + 1, to: i - 1, bracketed: true };
  }
  return { from: 0, to: row.length - 1, bracketed: false };
}

/** The result as a number of the line's kind; a fraction when it cannot be written as a short decimal. */
function resultTerm(q: Ratio, like: NumberKind, improper = false): Term {
  return termOf(q, like, improper) ?? { q, kind: 'frac', places: 0 };
}

/** Works the line out step by step; `null` when a step cannot be done (a share by nothing, a line left unfinished). */
export function solveExpr(start: Piece[], improper = false): { steps: ExprStep[]; answer: Term } | null {
  const like = likeOf(start);
  let row = [...start];
  const steps: ExprStep[] = [];
  for (let guard = 0; guard < 40 && row.length > 1; guard += 1) {
    const { from, to, bracketed } = innermost(row);
    // A bracket around a lone number is dropped.
    if (bracketed && from === to) {
      row = [...row.slice(0, from - 1), row[from], ...row.slice(to + 2)];
      continue;
    }
    let at = -1;
    for (let i = from; i <= to; i += 1) {
      const p = row[i];
      if (p.kind === 'op' && isHigh(p.op)) {
        at = i;
        break;
      }
    }
    if (at < 0) for (let i = from; i <= to; i += 1) if (row[i].kind === 'op') { at = i; break; }
    const [a, o, b] = [row[at - 1], row[at], row[at + 1]];
    if (at < 0 || a?.kind !== 'num' || o?.kind !== 'op' || b?.kind !== 'num') return null;
    if (o.op === '/' && b.term.q.n === 0) return null;
    const result = resultTerm(apply(o.op, a.term.q, b.term.q), like, improper);
    const closes = bracketed && from === at - 1 && to === at + 1;
    const [lo, hi] = closes ? [at - 2, at + 2] : [at - 1, at + 1];
    steps.push({ row, from: lo, to: hi, op: o.op, left: a.term, right: b.term, result, inBrackets: bracketed });
    row = [...row.slice(0, lo), { kind: 'num', term: result }, ...row.slice(hi + 1)];
  }
  const last = row[0];
  return row.length === 1 && last.kind === 'num' ? { steps, answer: last.term } : null;
}

/** The answer of a child who works strictly from left to right, ignoring order and brackets. */
export function leftToRight(pieces: Piece[]): Ratio | null {
  const flat = pieces.filter((p) => p.kind === 'num' || p.kind === 'op');
  const first = flat[0];
  if (first?.kind !== 'num') return null;
  let acc = first.term.q;
  for (let i = 1; i + 1 < flat.length; i += 2) {
    const [o, b] = [flat[i], flat[i + 1]];
    if (o.kind !== 'op' || b.kind !== 'num') return null;
    if (o.op === '/' && b.term.q.n === 0) return null;
    acc = apply(o.op, acc, b.term.q);
  }
  return acc;
}

/** The answer of a child who does × and ÷ first but does not see the brackets. */
export function withoutBrackets(pieces: Piece[]): Ratio | null {
  return solveExpr(pieces.filter((p) => p.kind !== 'open' && p.kind !== 'close'))?.answer.q ?? null;
}
