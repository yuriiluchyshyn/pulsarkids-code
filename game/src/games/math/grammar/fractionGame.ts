import { fill } from '@/core/language/fill';
import type { StripSpeech } from './strips';
import type { MathTexts } from './types';

/** The sentences of the first two stages of «Смачні Дроби», as a language's JSON has them. */
export interface FractionGameWords {
  pick: string;
  pickHints: readonly string[];
  paint: string;
  paintHints: readonly string[];
  /** What is new at a step, by the step it begins on. */
  intros: Record<string, string>;
}

/**
 * The words of «find the picture» and «colour it in»: the task, and a ladder of three hints to each. A fraction
 * is shown as «3/8» and said in words (what is being asked for stands in the accusative, «зафарбовано одну п’яту»).
 */
export function fractionGameTexts(W: FractionGameWords, say: StripSpeech): Pick<MathTexts['fractions'], 'pick' | 'paint' | 'pickHints' | 'paintHints' | 'intros'> {
  const holes = (a: { n: number; d: number }) => ({ a: say.part(a, true), n: say.count(a.n), d: say.parts(a.d) });
  const ladder = (lines: readonly string[], a: { n: number; d: number }): [string, string, string] => [fill(lines[0], holes(a)), fill(lines[1], holes(a)), fill(lines[2], holes(a))];
  return {
    pick: (a) => fill(W.pick, holes(a)),
    paint: (a) => fill(W.paint, holes(a)),
    pickHints: (a) => ladder(W.pickHints, a),
    paintHints: (a) => ladder(W.paintHints, a),
    intros: W.intros,
  };
}
