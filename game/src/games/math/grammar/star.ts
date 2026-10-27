import { fill } from '@/core/language/fill';
import type { StarTexts } from './types';

/** The words of «Зоряна Стежка» in one language's `math.json` (`star`). */
export interface StarJson {
  step: Record<'+' | '-' | '*' | '/', string>;
  /** «рази» / «разів»: what follows a number of times (below five, from five). */
  times: readonly string[];
  pattern: string;
  card: { step: string; pattern: string };
  why: string;
  checks: string;
  next: string;
  found: string;
  intros: Record<string, string>;
  /** The names of the constellations, by their IAU abbreviation (`content/constellations.ts`). */
  sky: Record<string, string>;
}

/** The same machine for every language: a language brings only its words. */
export function starTexts(J: StarJson): StarTexts {
  return {
    step: (op, k, shown) => fill(J.step[op], { k: shown, times: J.times[k < 5 ? 0 : 1] }),
    pattern: (ops) => fill(J.pattern, { ops }),
    card: (kind, holes) => fill(J.card[kind], holes),
    why: (wrong, right) => fill(J.why, { wrong, right }),
    checks: J.checks,
    next: J.next,
    found: (name) => fill(J.found, { name }),
    introAt: (step) => J.intros[String(step)],
    sky: (id) => J.sky[id] ?? id,
  };
}
