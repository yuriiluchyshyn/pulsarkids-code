import { LANGUAGES } from '@/core/language';
import { num, numberWords, ordinalWords, type Gender } from '@/core/language/pl';
import type { CurrencyId } from '@/core/game/content/currency';
import type { MathTexts, MeasureWords, Shape } from '@/games/math/grammar/types';
import { divisibleBeats, divisibleRuleText } from './divisible';
import { fractionsHelp } from './helps';
import { compareTexts } from './compare';
import { fill } from '@/core/language/fill';
import { say } from '@/core/language/marks';
import { stripTexts } from './strips';
import { fractionGameTexts } from './fractionGame';
import J from '@/locales/app/pl/games/math.json';
import { chainTexts } from './expr';
import { arithTexts } from './arith';
import { balanceTexts } from './balance';
import { shopTexts } from './shop';
import { geoTexts } from './geo';
import { starTexts } from './star';

/** The Math galaxy in Polish. */

/** «1 kratka», «3 kratki», «5 kratek» — the form a count asks for. */
const form = (n: number, forms: readonly [one: string, few: string, many: string]): string =>
  n === 1 ? forms[0] : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? forms[1] : forms[2];
/** A count with its thing: shown «2 kratki», said «dwie kratki». */
const counted = (n: number, forms: readonly [string, string, string], gender: Gender): string => `${num(n, gender)} ${form(n, forms)}`;

const measure = (big: string, bigForms: readonly [string, string, string], small: string, smallMany: string, rule: string, smallForms?: readonly [string, string, string]): MeasureWords => ({
  big,
  // Plain digits: this stands inside a prompt that is shown as it is said, and the voice knows «dwie godziny» (`core/language/pl/voice.ts`).
  bigSaid: (n) => `${n} ${form(n, bigForms)}`,
  small,
  // «1 kopiejka», «3 grosze», «31 groszy» — the noun in the form the number asks for (the small coins: feminine kopiejka, else masculine).
  smallSaid: (n) => (smallForms ? counted(n, smallForms, smallForms[0].endsWith('a') ? 'f' : 'm') : `${n} ${smallMany}`),
  rule,
});

const { fraction } = LANGUAGES.pl;
/** How the strips help says its fractions and numbers: «1/5» is shown, «jedna piąta» is said. */
const STRIP_SPEECH = {
  // «Zamalowano jedną piątą»: a single part stands in the accusative; from two up it sounds as the nominative.
  part: (f: { n: number; d: number }, acc = false) => say(`${f.n}/${f.d}`, acc && f.n === 1 ? `jedną ${ordinalWords(f.d, 'f-acc')}` : fraction(f.n, f.d)),
  parts: (n: number) => num(n, 'f'),
  count: (n: number) => num(n),
};
const SQUARES = [J.SQUARES[0], J.SQUARES[1], J.SQUARES[2]] as const;
const SHAPES: Record<Shape, string> = J.SHAPES;
const OPS = J.OPS;

const heaps = (n: number): string => `${num(n, 'f')} ${form(n, [J.heaps[0], J.heaps[1], J.heaps[2]])}`;

export const MONEY: Record<CurrencyId, { short: string; forms: readonly [string, string, string]; gender: Gender; small: string; smallMany: string; smallForms: readonly [string, string, string]; rule: string }> = {
  UAH: { short: J.MONEY.UAH.short, forms: [J.MONEY.UAH.forms[0], J.MONEY.UAH.forms[1], J.MONEY.UAH.forms[2]], gender: 'f', small: J.MONEY.UAH.small, smallMany: J.MONEY.UAH.smallMany, smallForms: [J.MONEY.UAH.smallForms[0], J.MONEY.UAH.smallForms[1], J.MONEY.UAH.smallForms[2]], rule: J.MONEY.UAH.rule },
  EUR: { short: '€', forms: [J.MONEY.EUR.forms[0], J.MONEY.EUR.forms[1], J.MONEY.EUR.forms[2]], gender: 'n', small: J.MONEY.EUR.small, smallMany: J.MONEY.EUR.smallMany, smallForms: [J.MONEY.EUR.smallForms[0], J.MONEY.EUR.smallForms[1], J.MONEY.EUR.smallForms[2]], rule: J.MONEY.EUR.rule },
  USD: { short: '$', forms: [J.MONEY.USD.forms[0], J.MONEY.USD.forms[1], J.MONEY.USD.forms[2]], gender: 'm', small: '¢', smallMany: J.MONEY.USD.smallMany, smallForms: [J.MONEY.USD.smallForms[0], J.MONEY.USD.smallForms[1], J.MONEY.USD.smallForms[2]], rule: J.MONEY.USD.rule },
  GBP: { short: '£', forms: [J.MONEY.GBP.forms[0], J.MONEY.GBP.forms[1], J.MONEY.GBP.forms[2]], gender: 'm', small: J.MONEY.GBP.small, smallMany: J.MONEY.GBP.smallMany, smallForms: [J.MONEY.GBP.smallForms[0], J.MONEY.GBP.smallForms[1], J.MONEY.GBP.smallForms[2]], rule: J.MONEY.GBP.rule },
  PLN: { short: J.MONEY.PLN.short, forms: [J.MONEY.PLN.forms[0], J.MONEY.PLN.forms[1], J.MONEY.PLN.forms[2]], gender: 'm', small: J.MONEY.PLN.small, smallMany: J.MONEY.PLN.smallMany, smallForms: [J.MONEY.PLN.smallForms[0], J.MONEY.PLN.smallForms[1], J.MONEY.PLN.smallForms[2]], rule: J.MONEY.PLN.rule },
};

export const pl: MathTexts = {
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
      if (op === '÷') return fill(J.mental.hint[2], { a, b });
      if (op === '-') return fill(J.mental.hint[3], { a, b });
      return fill(J.mental.hint[4], { a, b });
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

  compare: compareTexts(J.compare, LANGUAGES.pl, true),

  arith: arithTexts(J.arith, LANGUAGES.pl, {
    comma: true,
    group: '\u00a0',
    mixed: J.compare.mixed,
    // «1 kółeczko», «2 kółeczka», «5 kółeczek»; «jedna część», «dwie części».
    mental: J.mental,
    counted: (n, forms, noun) => `${num(n, noun === 'dot' ? 'n' : 'f')} ${form(n, [forms[0], forms[1], forms[2]] as const)}`,
    // «0,05» → «zero przecinek zero pięć»: the zeros one by one, then the rest as a number.
    decimal: (whole, scaled, places) => {
      const digits = String(scaled).padStart(places, '0');
      const zeros = (/^0*/.exec(digits) ?? [''])[0].length;
      return `${whole} ${J.arith.say.point} ${'0 '.repeat(zeros)}${digits.slice(zeros)}`.trim();
    },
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
    acc: (w) => w.acc ?? w.one,
    count: (n, w) => counted(n, [w.one, w.few ?? w.many, w.many], (w.g ?? 'm') as Gender),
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
    // «o polu dwóch kratek» — the count stands in the genitive.
    pen: (animal, area) => fill(J.geometry.pen[1], { animal, area: area === 1 ? fill(J.geometry.pen[2], { num: num(1, 'f', 'gen') }) : fill(J.geometry.pen[3], { area: num(area, 'f', 'gen') }) }),
    penDone: (area) => fill(J.geometry.penDone, { area: counted(area, SQUARES, 'f') }),
    penHint: (area) => fill(J.geometry.penHint, { area: counted(area, SQUARES, 'f') }),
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
    return { short: m.short, sum: (n) => counted(n, m.forms, m.gender), measure: measure(m.short, m.forms, m.small, m.smallMany, m.rule, m.smallForms) };
  },
};
