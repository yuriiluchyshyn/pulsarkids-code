import { counted, countWord, fractionWords, num, numberWords, ordinalWords, say } from '@/core/language/uk';
import { arithTexts } from './arith';
import { balanceTexts } from './balance';
import { shopTexts } from './shop';
import { geoTexts } from './geo';
import { starTexts } from './star';
import { clockExplain, partOfDay } from './clockExplain';
import { CURRENCIES } from '@/core/game/content/currency';
import { LANGUAGES } from '@/core/language';
import type { MathTexts, MeasureWords } from '@/games/math/grammar/types';
import type { MathOp } from '@/games/math/ids';
import { chainTexts } from './expr';
import { divisibleBeats } from './divisible';
import { fractionsHelp } from './helps';
import { compareTexts } from './compare';
import { fill } from '@/core/language/fill';
import { stripTexts } from './strips';
import { fractionGameTexts } from './fractionGame';
import J from '@/locales/app/uk/games/math.json';

/**
 * The Math galaxy in Ukrainian — the language it was written in. These are the
 * galaxy's original sentences, word for word.
 */

/** How the strips help says its fractions and numbers: «1/5» is shown, «одна п’ята» is said. */
const STRIP_SPEECH = {
  part: (f: { n: number; d: number }, acc = false) => say(`${f.n}/${f.d}`, fractionWords(f.n, f.d, acc ? 'acc' : 'nom')),
  parts: (n: number) => num(n, 'f'),
  count: (n: number) => num(n),
};
const plural = (n: number, forms: readonly string[]) => (n === 1 ? forms[0] : n >= 2 && n <= 4 ? forms[1] : forms[2]);
const measure = (big: string, bigForms: readonly string[], small: string, smallMany: string, rule: string): MeasureWords => ({
  big,
  bigSaid: (n) => `${n} ${plural(n, bigForms)}`,
  small,
  smallSaid: (n) => `${n} ${smallMany}`,
  rule,
});

const HOUR = J.HOUR;
/** «пів на третю», «чверть на п’яту» — the hour being headed for. */
const HOUR_TO = J.HOUR_TO;
const nextHour = (h: number) => (h % 12) + 1;
const NUMBER_WORDS = J.NUMBER_WORDS;
const CELLS = [J.CELLS[0], J.CELLS[1], J.CELLS[2]] as const;
const SHAPES = J.SHAPES;

function heaps(n: number): string {
  const ones = n % 10;
  const tens = n % 100;
  if (ones === 1 && tens !== 11) return fill(J.heaps[1], { n: num(n, 'f') });
  return ones >= 2 && ones <= 4 && !(tens >= 12 && tens <= 14) ? fill(J.heaps[2], { n: num(n, 'f') }) : fill(J.heaps[3], { n: num(n, 'f') });
}

/** «плюс», «помножити на» — an operation as it is read out. */
const opWord = (op: MathOp): string => {
  const words = J.mental.prompt.word;
  return op === '+' ? words[1] : op === '-' ? words[2] : op === '×' ? words[3] : words[4];
};


export const uk: MathTexts = {
  intro: {
    mixed: J.intro.mixed,
    fractions: J.intro.fractions,
    other: J.intro.other,
  },

  heaps,

  mental: {
    prompt: (a, b, op) => fill(J.mental.prompt._, { a, word: opWord(op), b }),
    hint: (a, b, op) => {
      if (op === '×') return fill(J.mental.hint[1], { a: heaps(a), b });
      if (op === '÷') return fill(J.mental.hint[2], { a, b });
      if (op === '-') return fill(J.mental.hint[3], { a, b });
      return fill(J.mental.hint[4], { a, b });
    },
    ...chainTexts(J.mental, opWord),
  },

  balance: balanceTexts(J.balance, heaps),

  fractions: {
    foods: J.fractions.foods,
    prompt: (food) => fill(J.fractions.prompt, { food }),
    hint: (filled, denom) => fill(J.fractions.hint, { length: Array.from({ length: filled }, (_, i) => NUMBER_WORDS[i + 1]).join(', '), denom, filled }),
    help: (filled, denom) => fractionsHelp(J.fractions.help, Array.from({ length: filled }, (_, i) => NUMBER_WORDS[i + 1]).join(', '), filled, denom),
    ...fractionGameTexts(J.fractions, STRIP_SPEECH),
  },

  fractionOps: {
    ...stripTexts(J.fractionOps, STRIP_SPEECH),
  },

  compare: compareTexts(J.compare, LANGUAGES.uk, true),

  arith: arithTexts(J.arith, LANGUAGES.uk, {
    comma: true,
    group: '\u00a0',
    mixed: J.compare.mixed,
    // «1 кружечок», «22 кружечки», «5 кружечків», «одна частина», «дві частини»: the form and the gender the number asks for.
    mental: J.mental,
    counted: (n, forms, noun) => `${num(n, noun === 'dot' ? 'm' : 'f')} ${countWord(n, [forms[0], forms[1], forms[2]] as const)}`,
    // «0,75» → «нуль цілих сімдесят п’ять сотих»: the whole and the parts, each in its gender and form.
    decimal: (whole, scaled, places) => {
      const SAY = J.arith.say;
      const parts = [SAY.tenths, SAY.hundredths, SAY.thousandths, SAY.tenThousandths][Math.min(places, 4) - 1];
      const form = (n: number, forms: readonly string[]) => (n % 10 === 1 && n % 100 !== 11 ? forms[0] : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? forms[1] : forms[2]);
      return `${numberWords(whole, 'f')} ${form(whole, SAY.wholes)} ${numberWords(scaled, 'f')} ${form(scaled, parts)}`;
    },
  }),

  clock: {
    say: ({ h, m }) => {
      if (m === 0) return fill(J.clock.say[1], { h: HOUR[h] });
      if (m === 30) return fill(J.clock.say[2], { h: HOUR_TO[nextHour(h)] });
      if (m === 15) return fill(J.clock.say[3], { h: HOUR_TO[nextHour(h)] });
      if (m === 45) return fill(J.clock.say[4], { h: HOUR[nextHour(h)] });
      return fill(J.clock.say[5], { h: HOUR[h], m });
    },
    intro: J.clock.intro,
    say24: (hour24, m) => (m === 0 ? fill(J.clock.say24[1], { h: ordinalWords(hour24, 'f') }) : fill(J.clock.say24[2], { h: ordinalWords(hour24, 'f'), m })),
    explain: (time, told, hour24) => clockExplain(J.clock, time, told, hour24),
    yes: (time) => fill(J.clock.yes, { time }),
    find: (time) => fill(J.clock.find, { time }),
    read: J.clock.read,
    read24: (hour24) => fill(J.clock.read24, { part: J.clock.parts[partOfDay(hour24)] }),
  },

  maze: {
    negatives: J.maze.negatives,
    deadEnds: J.maze.deadEnds,
    table: (k) => fill(J.maze.table, { k, k2: k * 2, k3: k * 3 }),
    divisible: (k) => fill(J.maze.divisible, { k }),
    hint: (k, deadEnds, negative) =>
      fill(J.maze.hint[1], { k }) +
      (deadEnds ? J.maze.hint[2] : '') +
      (negative ? J.maze.hint[3] : ''),
    divisibleBeats: (k, how, marks) => divisibleBeats(J.maze.rule, k, how, marks),
    rule: (kind, holes) => fill((J.maze.rules as Record<string, string>)[kind], holes),
    card: (kind, holes) => fill((J.maze.card as Record<string, string>)[kind], holes),
    why: (kind, holes) => fill((J.maze.why as Record<string, string>)[kind], holes),
    checks: J.maze.checks,
    next: J.maze.next,
    point: J.maze.point,
    introAt: (step) => (J.maze.intros as Record<string, string>)[String(step)],
  },

  star: starTexts(J.star),

  shop: shopTexts(J.shop, {
    one: (w) => w.one,
    acc: (w) => w.acc ?? w.one,
    count: (n, w) => `${num(n, (w.g ?? 'm') as 'm' | 'f' | 'n')} ${countWord(n, [w.one, w.few ?? w.many, w.many])}`,
  }),

  geometry: {
    figures: Object.values(J.geometry.figures).map((f) => [f[0], f[1].join(' ')] as const),
    figureParts: Object.values(J.geometry.figures).map((f) => f[1]),
    build: (name) => fill(J.geometry.build, { name }),
    buildHint: J.geometry.buildHint,
    count: (name, shape) => fill(J.geometry.count, { name, many: SHAPES[shape].many }),
    countHint: (shape) => fill(J.geometry.countHint, { one: SHAPES[shape].one }),
    areaRead: J.geometry.areaRead,
    areaIs: (area) => fill(J.geometry.areaIs, { area }),
    areaHint: J.geometry.areaHint,
    pens: J.geometry.pens,
    pen: (animal, area) => fill(J.geometry.pen, { animal, area: counted(area, CELLS) }),
    penDone: (area) => fill(J.geometry.penDone, { area: counted(area, CELLS) }),
    penHint: (area) => fill(J.geometry.penHint, { area: counted(area, CELLS) }),
    perimeterRead: J.geometry.perimeterRead,
    perimeterIs: (length) => fill(J.geometry.perimeterIs, { length }),
    perimeterHint: J.geometry.perimeterHint,
    longest: J.geometry.longest,
    longestIs: (length) => fill(J.geometry.longestIs, { length }),
    longestHint: J.geometry.longestHint,
    intro: J.geometry.intro,
    words: geoTexts(J.geometry),
  },

  // The currencies' Ukrainian words are those of `core/game/content/currency.ts`.
  money: (id) => {
    const m = CURRENCIES[id];
    return {
      short: m.short,
      sum: (n) => `${num(n, m.gender)} ${countWord(n, m.counted)}`,
      measure: measure(m.short, m.counted, m.minor.short, m.minor.many, m.minor.rule),
    };
  },
};
