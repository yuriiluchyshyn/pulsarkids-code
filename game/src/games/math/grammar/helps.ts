import { fill } from '@/core/language/fill';

/**
 * The words of the Math galaxy's helps that are put together the same way in
 * every language — a language brings only its sentences (`games/math.json`)
 * and the numbers already in its own words. Free of React.
 */

/** «Смачні дроби»: the three beats of its help, as `fractions.help` has them. */
export interface FractionsHelpJson {
  count: string;
  all: string;
  so: string;
}

/** The slices counted (`length` — «один, два, три» in the language's words), all of them, and what that makes. */
export const fractionsHelp = (J: FractionsHelpJson, length: string, filled: number, denom: number): [count: string, all: string, so: string] => [
  fill(J.count, { length }),
  fill(J.all, { denom }),
  fill(J.so, { filled, denom }),
];
