import { LANGUAGES } from '@/core/language';
import { num, numberWords } from '@/core/language/en';
import { say } from '@/core/language/marks';
import type { CurrencyId } from '@/core/game/content/currency';
import type { MathTexts, MeasureWords, Shape } from '@/games/math/grammar/types';
import { divisibleBeats, divisibleRuleText } from './divisible';
import { fractionsHelp } from './helps';
import { compareTexts } from './compare';
import { fill } from '@/core/language/fill';
import { stripTexts } from './strips';
import { fractionGameTexts } from './fractionGame';
import J from '@/locales/app/en/games/math.json';
import { chainTexts } from './expr';
import { arithTexts } from './arith';
import { balanceTexts } from './balance';
import { shopTexts } from './shop';
import { geoTexts } from './geo';
import { starTexts } from './star';

/** The Math galaxy in English. */

const { fraction } = LANGUAGES.en;
/** How the strips help says its fractions and numbers: «1/5» is shown, «one fifth» is said. */
const STRIP_SPEECH = {
  part: (f: { n: number; d: number }) => say(`${f.n}/${f.d}`, fraction(f.n, f.d)),
  parts: (n: number) => num(n),
  count: (n: number) => num(n),
};
const s = (n: number, one: string, many = fill(J.s, { one })) => `${n} ${n === 1 ? one : many}`;
const measure = (big: string, bigOne: string, small: string, smallMany: string, rule: string, bigMany = fill(J.measure, { bigOne }), smallOne?: string): MeasureWords => ({
  big,
  bigSaid: (n) => s(n, bigOne, bigMany),
  small,
  smallSaid: (n) => (n === 1 && smallOne ? `1 ${smallOne}` : `${n} ${smallMany}`),
  rule,
});

const SHAPES: Record<Shape, string> = J.SHAPES;
const OPS = J.OPS;

const heaps = (n: number): string => (n === 1 ? J.heaps[1] : fill(J.heaps[2], { n }));

/** What each currency is called, its price tag, its small change. */
export const MONEY: Record<CurrencyId, { short: string; one: string; many: string; small: string; smallMany: string; smallOne: string; rule: string }> = J.MONEY;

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

  balance: balanceTexts(J.balance, heaps),

  fractions: {
    foods: J.fractions.foods,
    prompt: (food) => fill(J.fractions.prompt, { food }),
    hint: (filled, denom) =>
      fill(J.fractions.hint, { length: Array.from({ length: filled }, (_, i) => numberWords(i + 1)).join(', '), denom, filled }),
    help: (filled, denom) => fractionsHelp(J.fractions.help, Array.from({ length: filled }, (_, i) => numberWords(i + 1)).join(', '), filled, denom),
    ...fractionGameTexts(J.fractions, STRIP_SPEECH),
  },

  fractionOps: {
    ...stripTexts(J.fractionOps, STRIP_SPEECH),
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

  maze: {
    negatives: J.maze.negatives,
    deadEnds: J.maze.deadEnds,
    table: (k) => fill(J.maze.table, { k, k2: k * 2, k3: k * 3 }),
    divisible: (k) => fill(J.maze.divisible, { k }),
    hint: (k, deadEnds, negative) =>
      fill(J.maze.hint[1], { k }) +
      (deadEnds ? J.maze.hint[2] : '') +
      (negative ? J.maze.hint[3] : ''),
    divisibleBeats: (k) => divisibleBeats(J.maze.rule, k),
    divisibleRule: (k, how, marks) => divisibleRuleText(J.maze.rule, k, how, marks),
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
    acc: (w) => `the ${w.one}`,
    count: (n, w) => `${n} ${w.many}`,
  }),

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
    words: geoTexts(J.geometry),
  },

  money: (id) => {
    const m = MONEY[id];
    return { short: m.short, sum: (n) => s(n, m.one, m.many), measure: measure(m.short, m.one, m.small, m.smallMany, m.rule, m.many, m.smallOne) };
  },
};
