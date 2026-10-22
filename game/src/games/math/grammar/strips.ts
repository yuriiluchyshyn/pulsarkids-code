import { fill } from '@/core/language/fill';
import type { MathTexts } from './types';

type Fraction = { n: number; d: number };

/** The sentences of the strips help (`StripsScene`), as a language's JSON has them. */
export interface StripWords {
  barFirst: string;
  barAdd: string;
  barTake: string;
  barCut: string;
  /** One strip is cut finer to match the other, which already has the common bottom: `x` is the one that changes. */
  barCutOne: string;
  barMove: { add: string; take: string };
  barSameTotal: { add: string; take: string };
  barTotal: { add: string; take: string };
  barReduced: string;
}

/** What a language brings to the sentences: how it says a fraction, a number of things, a number counted aloud. */
export interface StripSpeech {
  /** «1/5» shown, «одна п’ята» said. `acc`: the fraction is what is coloured or added («зафарбовано одну п’яту»). */
  part(f: Fraction, acc?: boolean): string;
  /** How many parts there are: a feminine number («їх п’ять»). */
  parts(n: number): string;
  /** A top number counted aloud: «один плюс два дорівнює три». */
  count(n: number): string;
}

/**
 * The words of the strips help — one sentence to every stage of the scene: the first strip, the second, the strips
 * cut into the same parts, the parts moved onto the first strip, the result, the result written more shortly.
 * Every fraction is shown as «3/5» and said as words in the language's own case; every number said is a word.
 */
export function stripTexts(W: StripWords, say: StripSpeech): Pick<MathTexts['fractionOps'], 'barFirst' | 'barAdd' | 'barTake' | 'barCut' | 'barMove' | 'barSameTotal' | 'barTotal' | 'barReduced'> {
  const by = (op: '+' | '−') => (op === '+' ? 'add' : 'take');
  const tops = (a: Fraction, b: Fraction, total: Fraction) => ({ x: say.count(a.n), y: say.count(b.n), z: say.count(total.n), total: say.part(total) });
  return {
    barFirst: (a) => fill(W.barFirst, { d: say.parts(a.d), a: say.part(a, true) }),
    barAdd: (b) => fill(W.barAdd, { b: say.part(b, true) }),
    barTake: (b) => fill(W.barTake, { b: say.part(b, true) }),
    barCut: (a, b, d) => {
      const on = (f: Fraction): Fraction => ({ n: f.n * (d / f.d), d });
      // «1/10 is the same as 1/10» says nothing: when one strip already has the common bottom, only the other is cut.
      if (a.d === d || b.d === d) {
        const x = a.d === d ? b : a;
        return fill(W.barCutOne, { d: say.parts(d), x: say.part(x), xn: say.part(on(x)) });
      }
      return fill(W.barCut, { d: say.parts(d), a: say.part(a), b: say.part(b), an: say.part(on(a)), bn: say.part(on(b)) });
    },
    barMove: (op) => W.barMove[by(op)],
    barSameTotal: (a, b, total, op) => fill(W.barSameTotal[by(op)], tops(a, b, total)),
    barTotal: (a, b, total, op) => fill(W.barTotal[by(op)], tops(a, b, total)),
    barReduced: (total, simpler) => fill(W.barReduced, { total: say.part(total), simpler: say.part(simpler) }),
  };
}
