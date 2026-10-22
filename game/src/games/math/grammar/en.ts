import { LANGUAGES } from '@/core/language';
import { numberWords } from '@/core/language/en';
import { clockExplain, partOfDay } from './clockExplain';
import type { CurrencyId } from '@/core/game/content/currency';
import type { MathTexts, MeasureWords, Shape } from '@/games/math/grammar/types';
import { divisibleBeats } from './divisible';
import { fractionsHelp } from './helps';
import { compareTexts } from './compare';
import { fill } from '@/core/language/fill';
import J from '@/locales/app/en/games/math.json';
import { chainTexts } from './expr';
import { arithTexts } from './arith';

/** The Math galaxy in English. */

const { fraction, sign } = LANGUAGES.en;
const s = (n: number, one: string, many = fill(J.s, { one })) => `${n} ${n === 1 ? one : many}`;
const measure = (big: string, bigOne: string, small: string, smallMany: string, rule: string, bigMany = fill(J.measure, { bigOne })): MeasureWords => ({
  big,
  bigSaid: (n) => s(n, bigOne, bigMany),
  small,
  smallSaid: (n) => `${n} ${smallMany}`,
  rule,
});

const SHAPES: Record<Shape, string> = J.SHAPES;
const OPS = J.OPS;

const heaps = (n: number): string => (n === 1 ? J.heaps[1] : fill(J.heaps[2], { n }));

/** What each currency is called, its price tag, its small change. */
export const MONEY: Record<CurrencyId, { short: string; one: string; many: string; small: string; smallMany: string; rule: string }> = J.MONEY;

export const en: MathTexts = {
  cards: J.cards,

  intro: {
    mixed: J.intro.mixed,
    fractions: J.intro.fractions,
    other: J.intro.other,
  },

  heaps,

  mental: {
    prompt: (a, b, op) => fill(J.mental.prompt, { a, op: OPS[op], b }),
    hint: (a, b, op) => {
      if (op === '×') return fill(J.mental.hint[1], { a: heaps(a), b });
      if (op === '÷') return fill(J.mental.hint[2], { a, b: s(b, J.mental.hint[3]) });
      if (op === '-') return fill(J.mental.hint[4], { a, b });
      return fill(J.mental.hint[5], { a, b });
    },
    ...chainTexts(J.mental, (op) => OPS[op]),
  },

  balance: {
    prompt: J.balance.prompt,
    reduce: (n, d, simpleN, simpleD) => fill(J.balance.reduce, { n, d, simpleN, simpleD }),
    add: (a, b) => fill(J.balance.add, { a, b }),
    sub: (a, b) => fill(J.balance.sub, { a, b }),
    mul: (a, b) => fill(J.balance.mul, { a: heaps(a), b }),
  },

  fractions: {
    foods: J.fractions.foods,
    prompt: (food) => fill(J.fractions.prompt, { food }),
    hint: (filled, denom) =>
      fill(J.fractions.hint, { length: Array.from({ length: filled }, (_, i) => numberWords(i + 1)).join(', '), denom, filled }),
    help: (filled, denom) => fractionsHelp(J.fractions.help, Array.from({ length: filled }, (_, i) => numberWords(i + 1)).join(', '), filled, denom),
  },

  fractionOps: {
    intro: J.fractionOps.intro,
    prompt: (a, op, b) => fill(J.fractionOps.prompt, { a: fraction(a.n, a.d), op: sign(op), b: fraction(b.n, b.d) }),
    barFirst: (a) => fill(J.fractionOps.barFirst, { d: a.d, n: a.n, a: fraction(a.n, a.d) }),
    barAdd: (b) => fill(J.fractionOps.barAdd, { n: b.n, d: b.d }),
    barTake: (b) => fill(J.fractionOps.barTake, { n: b.n, d: b.d }),
    barCut: (a, b, d) => fill(J.fractionOps.barCut, { d, a: fraction(a.n, a.d), b: fraction(b.n, b.d), an: fraction(a.n * (d / a.d), d), bn: fraction(b.n * (d / b.d), d) }),
    barSameTotal: (total) => fill(J.fractionOps.barSameTotal, { n: total.n, d: total.d }),
    barTotal: (total) => fill(J.fractionOps.barTotal, { n: total.n, d: total.d }),
    barReduced: (total, simpler) => fill(J.fractionOps.barReduced, { total: fraction(total.n, total.d), simpler: fraction(simpler.n, simpler.d) }),
  },

  compare: compareTexts(J.compare, LANGUAGES.en, false),

  arith: arithTexts(J.arith, LANGUAGES.en, {
    comma: false,
    group: ',',
    mixed: J.compare.mixed,
    // «1 dot», «2 dots».
    mental: J.mental,
    counted: (n, forms) => `${n} ${n === 1 ? forms[0] : forms[1]}`,
    // «0.75» → «zero point seven five»: the digits after the point one by one.
    decimal: (whole, scaled, places) => `${whole} ${J.arith.say.point} ${String(scaled).padStart(places, '0').split('').join(' ')}`,
  }),

  clock: {
    say: ({ h, m }) => {
      const next = numberWords((h % 12) + 1);
      if (m === 0) return fill(J.clock.say[1], { h: numberWords(h) });
      if (m === 30) return fill(J.clock.say[2], { h: numberWords(h) });
      if (m === 15) return fill(J.clock.say[3], { h: numberWords(h) });
      if (m === 45) return fill(J.clock.say[4], { next });
      return `${numberWords(h)} ${m < 10 ? fill(J.clock.say[5], { m: numberWords(m) }) : numberWords(m)}`;
    },
    intro: J.clock.intro,
    say24: (hour24, m) => (m === 0 ? fill(J.clock.say24[1], { h: numberWords(hour24) }) : fill(J.clock.say24[2], { h: numberWords(hour24), m: m < 10 ? fill(J.clock.say[5], { m: numberWords(m) }) : numberWords(m) })),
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
  },

  shop: {
    toys: J.shop.toys,
    change: (toy, price, paid) => fill(J.shop.change, { toy, price, paid }),
    buy: (toy, price) => fill(J.shop.buy, { toy, price }),
    changeHint: (paid, price) => fill(J.shop.changeHint, { price, paid }),
    payHint: (price) => fill(J.shop.payHint, { price }),
  },

  geometry: {
    figures: Object.values(J.geometry.figures).map((f) => [f[0], f[1].join(' ')] as const),
    figureParts: Object.values(J.geometry.figures).map((f) => f[1]),
    build: (name) => fill(J.geometry.build, { name }),
    buildHint: J.geometry.buildHint,
    count: (name, shape) => fill(J.geometry.count, { name, shape: SHAPES[shape] }),
    countHint: (shape) => fill(J.geometry.countHint, { shape: SHAPES[shape] }),
    areaRead: J.geometry.areaRead,
    areaIs: (area) => fill(J.geometry.areaIs, { area }),
    areaHint: J.geometry.areaHint,
    pens: J.geometry.pens,
    pen: (animal, area) => fill(J.geometry.pen[1], { animal, area: s(area, J.geometry.pen[2]) }),
    penDone: (area) => fill(J.geometry.penDone[1], { area: s(area, J.geometry.penDone[2]) }),
    penHint: (area) => fill(J.geometry.penHint[1], { area: s(area, J.geometry.penHint[2]) }),
    perimeterRead: J.geometry.perimeterRead,
    perimeterIs: (length) => fill(J.geometry.perimeterIs, { length }),
    perimeterHint: J.geometry.perimeterHint,
    longest: J.geometry.longest,
    longestIs: (length) => fill(J.geometry.longestIs, { length }),
    longestHint: J.geometry.longestHint,
    intro: J.geometry.intro,
  },

  money: (id) => {
    const m = MONEY[id];
    return { short: m.short, sum: (n) => s(n, m.one, m.many), measure: measure(m.short, m.one, m.small, m.smallMany, m.rule, m.many) };
  },
};
