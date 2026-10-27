import type { ClockTime } from '@/core/game/templates/types';
import { fill } from '@/core/language/fill';
import { say } from '@/core/language/marks';

/** The four parts of a day a 24-hour time falls in. */
export type DayPart = 'night' | 'morning' | 'day' | 'evening';

/** The part of the day of a 24-hour time: night 0–4, morning 5–11, day 12–16, evening 17–23. */
export function partOfDay(hour24: number): DayPart {
  if (hour24 < 5) return 'night';
  if (hour24 < 12) return 'morning';
  return hour24 < 17 ? 'day' : 'evening';
}

/** «12:00», «3:05», and in the 24-hour format «15:30», «09:15». */
export function digitalTime({ h, m }: ClockTime, hour24?: number): string {
  const hour = hour24 === undefined ? String(h) : String(hour24).padStart(2, '0');
  return `${hour}:${String(m).padStart(2, '0')}`;
}

/** The face a 24-hour time is shown on: 0 and 12 → 12, 17 → 5. */
export const faceOf = (hour24: number): number => hour24 % 12 || 12;

/** What the clock game's sentences are built of, as every language's `logic.json` has them under `clock`. */
export interface ClockWords {
  read: string;
  find: string;
  read24: string;
  phraseFind: string;
  phraseRead: string;
  phraseDigital: string;
  from24: string;
  to24: string;
  yes: string;
  parts: Record<DayPart, string>;
  intro: Record<ClockIntro, string>;
  hint: {
    hour: string;
    fewer: string;
    answer: string;
    hourMinute: string;
    hourTop: string;
    labels: string;
    half: string;
    phraseHalf: string;
    phrasePast: string;
    phraseTo: string;
    phraseHour: string;
    move: string;
    plus12: string;
    minus12: string;
    morning: string;
    midnight: string;
    day: string;
  };
}

/** The intro of each block of the path (`clockIntro`). */
export type ClockIntro = 'hours' | 'half' | 'quarter' | 'minutes' | 'phraseHalf' | 'phrasePast' | 'phraseTo' | 'h24' | 'to24' | 'face24' | 'master';

/** How a language names a time — the only part of the clock's words that differs in grammar. */
export interface ClockGrammar {
  /** A time read out as a clock card says it: «третя година», «пів на четверту». */
  say(t: ClockTime): string;
  /** A 24-hour time read out: «сімнадцята година», «fifteen thirty». */
  say24(hour24: number, m: number): string;
  /** The everyday words for a time: «пів на шосту», «десять по сьомій», «за десять восьма», «третя година». */
  phrase(t: ClockTime): string;
  /** A 24-hour time on the 12-hour clock with its part of the day, shown and said: «5:00 вечора», «5:00 PM». */
  ampm(hour24: number, m: number): string;
  /** The words for «after the hour h» and «until the hour h» in a phrase's explanation: «п’ятої», «five». */
  after(h: number): string;
  before(h: number): string;
  /** The short part-of-day mark written after a 12-hour time («вечора», «PM»), as the formulas use it. */
  mark(hour24: number): string;
}

/** Everything the clock game says, in one language. */
export interface ClockTexts {
  say(t: ClockTime): string;
  say24(hour24: number, m: number): string;
  phrase(t: ClockTime): string;
  ampm(hour24: number, m: number): string;
  intro(block: ClockIntro): string;
  read: string;
  find(time: string): string;
  read24(hour24: number): string;
  phraseFind(phrase: string): string;
  phraseRead: string;
  phraseDigital(phrase: string): string;
  from24(time: string): string;
  to24(time: string): string;
  yes(time: string): string;
  /** The rungs of the ladder of hints, one sentence each. Times come in written and said (`say` marks). */
  hint: {
    hour(h: number): string;
    fewer: string;
    answer(time: string): string;
    hourMinute(t: ClockTime): string;
    labels(t: ClockTime): string;
    half: string;
    /** What the everyday words of this time mean: «„Пів на шосту“ означає, що минула половина години після п’ятої…» */
    phrase(t: ClockTime, time: string): string;
    move(from: string, to: string): string;
    /** How the 12-hour time turns into the 24-hour one (`to24`), or back (`from24`). */
    formula(hour24: number, m: number, back: boolean): string;
    day(hour24: number, m: number): string;
  };
}

/** A sentence that begins with the everyday words of a time (««пів на шосту» означає…») begins with a capital. */
const sentence = (text: string): string => text.replace(/^([«„“"]?)(\p{Ll})/u, (_, quote: string, letter: string) => quote + letter.toUpperCase());

/** The clock's texts of a language: its words (`J`) put together by its grammar. */
export function clockTexts(J: ClockWords, G: ClockGrammar): ClockTexts {
  const explainPhrase = (t: ClockTime, time: string): string => {
    const phrase = G.phrase(t);
    const next = (t.h % 12) + 1;
    if (t.m === 0) return fill(J.hint.phraseHour, { phrase, time });
    if (t.m === 30) return fill(J.hint.phraseHalf, { phrase, after: G.after(t.h), time });
    if (t.m < 30) return fill(J.hint.phrasePast, { phrase, after: G.after(t.h), m: t.m, time });
    return fill(J.hint.phraseTo, { phrase, before: G.before(next), m: 60 - t.m, time });
  };
  const digital = (t: ClockTime, hour24?: number) => say(digitalTime(t, hour24), hour24 === undefined ? G.say(t) : G.say24(hour24, t.m));
  return {
    say: G.say,
    say24: G.say24,
    phrase: G.phrase,
    ampm: G.ampm,
    intro: (block) => J.intro[block],
    read: J.read,
    find: (time) => fill(J.find, { time }),
    read24: (hour24) => fill(J.read24, { part: J.parts[partOfDay(hour24)] }),
    phraseFind: (phrase) => fill(J.phraseFind, { phrase }),
    phraseRead: J.phraseRead,
    phraseDigital: (phrase) => sentence(fill(J.phraseDigital, { phrase })),
    from24: (time) => fill(J.from24, { time }),
    to24: (time) => fill(J.to24, { time }),
    yes: (time) => sentence(fill(J.yes, { time })),
    hint: {
      hour: (h) => fill(J.hint.hour, { h }),
      fewer: J.hint.fewer,
      answer: (time) => fill(J.hint.answer, { time }),
      hourMinute: ({ h, m }) => (m === 0 ? fill(J.hint.hourTop, { h }) : fill(J.hint.hourMinute, { h, n: m / 5, m })),
      labels: ({ m }) => fill(J.hint.labels, { n: m / 5 || 12, m }),
      half: J.hint.half,
      phrase: (t, time) => sentence(explainPhrase(t, time)),
      move: (from, to) => fill(J.hint.move, { from, to }),
      formula: (hour24, m, back) => {
        const h = faceOf(hour24);
        const time = digital({ h, m }, hour24);
        const twelve = m === 0 ? String(h) : `${h}:${String(m).padStart(2, '0')}`;
        if (hour24 === 0 || hour24 === 12) return J.hint.midnight;
        if (hour24 < 12) return fill(J.hint.morning, { twelve, part: G.mark(hour24), time });
        return fill(back ? J.hint.minus12 : J.hint.plus12, { h, H: hour24, twelve, part: G.mark(hour24), time });
      },
      day: (hour24, m) => fill(J.hint.day, { H: digital({ h: faceOf(hour24), m }, hour24), part: J.parts[partOfDay(hour24)] }),
    },
  };
}
