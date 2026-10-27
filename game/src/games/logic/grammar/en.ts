import type { LogicTexts } from '@/games/logic/grammar/types';
import { fill } from '@/core/language/fill';
import { say } from '@/core/language/marks';
import { numberWords } from '@/core/language/en';
import { clockTexts, faceOf, partOfDay, type ClockGrammar } from './clock';
import J from '@/locales/app/en/games/logic.json';

/** The Logic galaxy in English. */

const UNIT_SIZE = J.UNIT_SIZE;

/** How English names a time: «five o’clock», «half past five», «quarter to six», «5:00 PM». */
const CLOCK: ClockGrammar = {
  say: ({ h, m }) => {
    const next = numberWords((h % 12) + 1);
    if (m === 0) return fill(J.clock.say[1], { h: numberWords(h) });
    if (m === 30) return fill(J.clock.say[2], { h: numberWords(h) });
    if (m === 15) return fill(J.clock.say[3], { h: numberWords(h) });
    if (m === 45) return fill(J.clock.say[4], { next });
    return `${numberWords(h)} ${m < 10 ? fill(J.clock.say[5], { m: numberWords(m) }) : numberWords(m)}`;
  },
  say24: (hour24, m) => (m === 0 ? fill(J.clock.say24[1], { h: numberWords(hour24) }) : fill(J.clock.say24[2], { h: numberWords(hour24), m: m < 10 ? fill(J.clock.say[5], { m: numberWords(m) }) : numberWords(m) })),
  phrase: ({ h, m }) => {
    const next = (h % 12) + 1;
    const minutes = (n: number) => (n === 15 ? J.clock.phrase.quarter : numberWords(n));
    if (m === 0) return fill(J.clock.phrase.hour, { h: numberWords(h) });
    if (m === 30) return fill(J.clock.phrase.half, { h: numberWords(h) });
    if (m < 30) return fill(J.clock.phrase.past, { m: minutes(m), h: numberWords(h) });
    return fill(J.clock.phrase.to, { m: minutes(60 - m), next: numberWords(next) });
  },
  ampm: (hour24, m) => {
    const h = faceOf(hour24);
    const part = partOfDay(hour24);
    const shown = fill(J.clock.ampm.shown, { time: `${h}:${String(m).padStart(2, '0')}`, part: J.clock.partsOf[part] });
    return say(shown, fill(J.clock.ampm.said, { time: m === 0 ? numberWords(h) : `${numberWords(h)} ${m < 10 ? fill(J.clock.say[5], { m: numberWords(m) }) : numberWords(m)}`, part: J.clock.partsSaid[part] }));
  },
  after: (h) => numberWords(h),
  before: (h) => numberWords(h),
  mark: (hour24) => J.clock.partsOf[partOfDay(hour24)],
};

export const en: LogicTexts = {
  cards: J.cards,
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
