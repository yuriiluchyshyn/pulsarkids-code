import { fill } from '@/core/language/fill';
import type { BalanceKind, BalanceTexts } from './types';

/** The words of «Математичні ваги» in one language's `math.json` (`balance`). */
export interface BalanceJson {
  prompt: Record<BalanceKind, string>;
  hints: {
    look: { pan: string; tilt: string };
    weigh: Record<BalanceKind, string>;
    ghost: Record<BalanceKind, string>;
  };
  add: string;
  sub: string;
  mul: string;
  intros: Record<string, string>;
}

/** The same machine for every language: a language brings its words and how it says «3 heaps» (`heaps`). */
export function balanceTexts(J: BalanceJson, heaps: (n: number) => string): BalanceTexts {
  return {
    prompt: (kind) => J.prompt[kind],
    look: (kind) => (kind === 'tilt' ? J.hints.look.tilt : J.hints.look.pan),
    weigh: (kind, left, other) => fill(J.hints.weigh[kind], { left, known: other ?? '', right: other ?? '' }),
    ghost: (kind, left, known) => fill(J.hints.ghost[kind], { left, known: known ?? '' }),
    add: (a, b) => fill(J.add, { a, b }),
    sub: (a, b) => fill(J.sub, { a, b }),
    mul: (a, b) => fill(J.mul, { a: heaps(a), b }),
    introAt: (level) => J.intros[String(level)],
  };
}
