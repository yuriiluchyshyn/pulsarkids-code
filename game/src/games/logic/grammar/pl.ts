import type { LogicTexts } from '@/games/logic/grammar/types';
import { fill } from '@/core/language/fill';
import { say } from '@/core/language/marks';
import { numberWords, ordinalWords } from '@/core/language/pl';
import { clockTexts, faceOf, partOfDay, type ClockGrammar } from './clock';
import J from '@/locales/app/pl/games/logic.json';

/** The Logic galaxy in Polish. */

const UNIT_SIZE = J.UNIT_SIZE;

/** How Polish names a time: the hour is a feminine ordinal — «trzecia», «wpół do czwartej», «za kwadrans szósta». */
const CLOCK: ClockGrammar = {
  say: ({ h, m }) => {
    const next = (h % 12) + 1;
    if (m === 0) return fill(J.clock.say[1], { h: ordinalWords(h, 'f') });
    if (m === 30) return fill(J.clock.say[2], { next: ordinalWords(next, 'f-obl') });
    if (m === 15) return fill(J.clock.say[3], { h: ordinalWords(h, 'f-obl') });
    if (m === 45) return fill(J.clock.say[4], { next: ordinalWords(next, 'f') });
    return `${ordinalWords(h, 'f')} ${m < 10 ? J.clock.say[5] : ''}${numberWords(m, 'f')}`;
  },
  say24: (hour24, m) => (m === 0 ? fill(J.clock.say24[1], { h: ordinalWords(hour24, 'f') }) : fill(J.clock.say24[2], { h: ordinalWords(hour24, 'f'), m: `${m < 10 ? J.clock.say[5] : ''}${numberWords(m, 'f')}` })),
  phrase: ({ h, m }) => {
    const next = (h % 12) + 1;
    const minutes = (n: number) => (n === 15 ? J.clock.phrase.quarter : numberWords(n, 'f'));
    if (m === 0) return fill(J.clock.phrase.hour, { h: ordinalWords(h, 'f') });
    if (m === 30) return fill(J.clock.phrase.half, { to: ordinalWords(next, 'f-obl') });
    if (m < 30) return fill(J.clock.phrase.past, { m: minutes(m), at: ordinalWords(h, 'f-obl') });
    return fill(J.clock.phrase.to, { m: minutes(60 - m), h: ordinalWords(next, 'f') });
  },
  ampm: (hour24, m) => {
    const h = faceOf(hour24);
    const part = J.clock.partsOf[partOfDay(hour24)];
    const shown = fill(J.clock.ampm.shown, { time: `${h}:${String(m).padStart(2, '0')}`, part });
    return say(shown, fill(J.clock.ampm.said, { time: m === 0 ? ordinalWords(h, 'f') : `${ordinalWords(h, 'f')} ${m < 10 ? J.clock.say[5] : ''}${numberWords(m, 'f')}`, part }));
  },
  after: (h) => ordinalWords(h, 'f-obl'),
  before: (h) => ordinalWords(h, 'f-obl'),
  mark: (hour24) => J.clock.partsOf[partOfDay(hour24)],
};

export const pl: LogicTexts = {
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
