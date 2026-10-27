import type { LogicTexts } from '@/games/logic/grammar/types';
import { fill } from '@/core/language/fill';
import { say } from '@/core/language/marks';
import { numberWords, ordinalWords } from '@/core/language/uk';
import { clockTexts, faceOf, partOfDay, type ClockGrammar } from './clock';
import J from '@/locales/app/uk/games/logic.json';

/** The Logic galaxy in Ukrainian — its original sentences, word for word. */

const UNIT_SIZE = J.UNIT_SIZE;

/** How Ukrainian names a time: the hour is an ordinal, feminine like «година» — «третя», «пів на четверту», «десять по сьомій». */
const CLOCK: ClockGrammar = {
  say: ({ h, m }) => {
    const next = (h % 12) + 1;
    if (m === 0) return fill(J.clock.say[1], { h: J.clock.HOUR[h] });
    if (m === 30) return fill(J.clock.say[2], { h: J.clock.HOUR_TO[next] });
    if (m === 15) return fill(J.clock.say[3], { h: J.clock.HOUR_TO[next] });
    if (m === 45) return fill(J.clock.say[4], { h: J.clock.HOUR[next] });
    return fill(J.clock.say[5], { h: J.clock.HOUR[h], m });
  },
  say24: (hour24, m) => (m === 0 ? fill(J.clock.say24[1], { h: ordinalWords(hour24, 'f') }) : fill(J.clock.say24[2], { h: ordinalWords(hour24, 'f'), m })),
  phrase: ({ h, m }) => {
    const next = (h % 12) + 1;
    if (m === 0) return fill(J.clock.phrase.hour, { h: J.clock.HOUR[h] });
    if (m === 30) return fill(J.clock.phrase.half, { to: J.clock.HOUR_TO[next] });
    if (m < 30) return fill(J.clock.phrase.past, { m: numberWords(m), at: J.clock.HOUR_AT[h] });
    return fill(J.clock.phrase.to, { m: numberWords(60 - m), h: J.clock.HOUR[next] });
  },
  ampm: (hour24, m) => {
    const h = faceOf(hour24);
    const part = J.clock.partsOf[partOfDay(hour24)];
    const shown = fill(J.clock.ampm.shown, { time: `${h}:${String(m).padStart(2, '0')}`, part });
    return say(shown, fill(J.clock.ampm.said, { time: m === 0 ? J.clock.HOUR[h] : `${J.clock.HOUR[h]} ${numberWords(m)}`, part }));
  },
  after: (h) => J.clock.after[h],
  before: (h) => J.clock.before[h],
  mark: (hour24) => J.clock.partsOf[partOfDay(hour24)],
};

export const uk: LogicTexts = {
  introFor: {
    patterns: (step) => {
      if (step === 3) return J.introFor.patterns[1];
      if (step === 4) return J.introFor.patterns[2];
      if (step === 7) return J.introFor.patterns[3];
      return undefined;
    },
    shadows: (step) => {
      if (step === 4) return J.introFor.shadows[1];
      if (step === 7) return J.introFor.shadows[2];
      if (step === 9) return J.introFor.shadows[3];
      return undefined;
    },
    mirror: (step) => {
      if (step === 3) return J.introFor.mirror[1];
      if (step === 7) return J.introFor.mirror[2];
      return undefined;
    },
    riddles: (step) => {
      if (step === 11) return J.introFor.riddles[1];
      if (step === 21) return J.introFor.riddles[2];
      if (step === 31) return J.introFor.riddles[3];
      if (step === 41) return J.introFor.riddles[4];
      return undefined;
    },
  },
  patterns: {
    prompt: J.patterns.prompt,
    hint: (unit) => fill(J.patterns.hint, { unit: UNIT_SIZE[unit] }),
  },
  shadows: J.shadows,
  mirror: J.mirror,
  clock: clockTexts(J.clock, CLOCK),
};
