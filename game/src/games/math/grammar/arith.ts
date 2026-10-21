import type { Glyph } from '@/core/game/templates/types';
import type { Language } from '@/core/language';
import { fill } from '@/core/language/fill';
import { say } from '@/core/language/marks';
import { borrowPlace, carryPlace, digitsUp, isPowerOfTen, lcm, partsOf, stripped, trailingZeros, type HintKind } from '../arithmetic/facts';
import { abs, steps, termOf, value, type Op, type Ratio, type Sum, type Term } from '../arithmetic/number';
import type { Game } from '../arithmetic/options';
import type { ArithTexts, SceneScript } from './types';

/** The words of the four arithmetic games in one language's `math.json` (`arith`). */
export interface ArithJson {
  /** «Скільки буде {sum}?» */
  prompt: string;
  /** What «we do» in each game: «додаємо», «віднімаємо»… */
  verbs: Record<Game, string>;
  /** The names of the places, from the ones up. */
  places: string[];
  /** What a hint says, kind by kind: three rungs (or, for a few kinds, a set of named lines). `hints` of `add` and `sub` differ in a few kinds. */
  hints: Record<string, unknown>;
  /** The intros of each game's path, by the level they begin on. */
  add: { intros: Record<string, string> };
  sub: { intros: Record<string, string> };
  mul: { intros: Record<string, string> };
  div: { intros: Record<string, string> };
}

/** What differs between languages in how numbers are written and said. */
export interface ArithLanguage {
  /** A decimal's separator: the comma in Ukrainian and Polish, the point in English. */
  comma: boolean;
  /** The separator of thousands in a long number: a no-break space, or a comma. */
  group: string;
  /** «0,75» as the voice should get it: `whole` and the digits after the point (`scaled`, `places` of them). */
  decimal(whole: number, scaled: number, places: number): string;
  /** «{whole} і {part}» — a mixed number read out (the same words as the comparison game's). */
  mixed: string;
}

const MINUS = '−';
const SIGN: Record<Op, string> = { '+': '+', '-': MINUS, '*': '×', '/': '÷' };
const upper = (s: string): string => (s ? s[0].toLocaleUpperCase() + s.slice(1) : s);

/**
 * The arithmetic games' words. The pack holds only sums; everything a child reads or hears about one — the
 * question, the numbers as the language writes and says them, the three rungs of a hint — is made here from the sum
 * and the language's `arith` words. The same machine for every language: a language brings its words (`ArithJson`)
 * and how it writes and says a decimal (`ArithLanguage`).
 */
export function arithTexts(J: ArithJson, lang: Pick<Language, 'fraction' | 'sign'>, how: ArithLanguage): ArithTexts {
  const minusWord = lang.sign('-');

  const grouped = (n: number): string => (n >= 10_000 ? String(n).replace(/\B(?=(\d{3})+(?!\d))/g, how.group) : String(n));

  /** A number as it is written in a line of text. */
  function shown(t: Term): string {
    const sign = t.q.n < 0 ? MINUS : '';
    const n = Math.abs(t.q.n);
    const d = t.q.d;
    if (d === 1) return `${sign}${grouped(n)}`;
    if (t.kind === 'dec') {
      const scaled = Math.round((n * 10 ** t.places) / d);
      const whole = Math.floor(scaled / 10 ** t.places);
      const fraction = String(scaled % 10 ** t.places).padStart(t.places, '0');
      return `${sign}${grouped(whole)}${how.comma ? ',' : '.'}${fraction}`;
    }
    if (t.kind === 'mixed') return `${sign}${Math.floor(n / d)} ${n % d}/${d}`;
    return `${sign}${n}/${d}`;
  }

  /** The same number as the voice should say it. */
  function spoken(t: Term): string {
    const prefix = t.q.n < 0 ? `${minusWord} ` : '';
    const n = Math.abs(t.q.n);
    const d = t.q.d;
    if (d === 1) return `${prefix}${n}`;
    if (t.kind === 'dec') {
      const scaled = Math.round((n * 10 ** t.places) / d);
      return `${prefix}${how.decimal(Math.floor(scaled / 10 ** t.places), scaled % 10 ** t.places, t.places)}`;
    }
    if (t.kind === 'mixed') return `${prefix}${fill(how.mixed, { whole: Math.floor(n / d), part: lang.fraction(n % d, d) })}`;
    return `${prefix}${lang.fraction(n, d)}`;
  }

  /** A number in a sentence: written one way, said another where they differ. */
  function word(t: Term): string {
    const a = shown(t);
    const b = spoken(t);
    return a === b ? a : say(a, b);
  }
  /** A ratio as a number like `like`. */
  const asTerm = (q: Ratio, like: Term['kind']): Term => termOf(q, like) ?? { q, kind: 'frac', places: 0 };
  const int = (n: number): string => String(n);

  function lineOf(sum: Sum, word: (t: Term) => string, op: (o: Op) => string): string {
    return sum.terms.map((t, i) => (i === 0 ? word(t) : `${op(sum.ops[i - 1])} ${t.q.n < 0 ? `(${word(t)})` : word(t)}`)).join(' ');
  }
  const written = (sum: Sum): string => lineOf(sum, (t) => shown(t), (o) => SIGN[o]);
  const said = (sum: Sum): string => lineOf(sum, (t) => spoken(t), (o) => lang.sign(SIGN[o]));
  /** A sum of the line as text: `27 + 15`, said «27 плюс 15». */
  const lineText = (sum: Sum): string => say(written(sum), said(sum));

  function glyphs(t: Term, tone?: 'a' | 'b'): Glyph[] {
    const wrap = (text: string): Glyph => (tone ? { text, tone } : text);
    const sign = t.q.n < 0 ? MINUS : '';
    const n = Math.abs(t.q.n);
    if (t.q.d === 1 || t.kind === 'dec') return [wrap(shown(t))];
    if (t.kind === 'mixed') return [wrap(`${sign}${Math.floor(n / t.q.d)}`), { n: n % t.q.d, d: t.q.d }];
    return sign ? [MINUS, { n, d: t.q.d }] : [{ n, d: t.q.d }];
  }

  /** The place names of a whole number in a line: «тисячі 3, сотні 4, десятки 6, одиниці 5». */
  const placesList = (n: number): string => partsOf(n).map((p) => `${J.places[p.place] ?? ''} ${p.digit}`).join(', ');

  function set(kind: string, game: Game): string[] {
    const raw = J.hints[kind];
    const found = Array.isArray(raw) ? raw : (raw as Record<string, string[]> | undefined)?.[game];
    if (!found || found.length !== 3) throw new Error(`arith: no three hints for ${kind}/${game}`);
    return found;
  }
  const rungs = (kind: string, game: Game, holes: Record<string, string | number>): string[] => set(kind, game).map((t) => fill(t, holes));

  /** A fraction in a sentence: written «5/10», said as the language says it (not reduced: it is a step of the work). */
  const fractionWord = (n: number, d: number): string => say(`${n}/${d}`, lang.fraction(n, d));
  /** The signs standing between numbers in a sentence are read as words: «5 + 4 = 9» → «5 плюс 4 дорівнює 9». */
  const withSigns = (text: string): string => text.replace(/ ([+−×÷=]) /g, (_, s: string) => ` ${say(s, lang.sign(s))} `);

  /** The three rungs of a sum's help, the signs in them read as words. */
  const hints = (game: Game, kind: HintKind, sum: Sum, answer: Term): string[] => rungsOf(game, kind, sum, answer).map(withSigns);

  function rungsOf(game: Game, kind: HintKind, sum: Sum, answer: Term): string[] {
    const [x, y] = sum.terms;
    const verb = J.verbs[game];
    const common = { a: word(x), b: word(y), verb, Verb: upper(verb) };
    const A = x.q.d === 1 ? Math.abs(x.q.n) : 0;
    const B = y.q.d === 1 ? Math.abs(y.q.n) : 0;
    const sym = SIGN[sum.ops[0]];

    switch (kind) {
      case 'towers':
      case 'groups':
        return rungs(kind, game, common);
      case 'carry': {
        const k = game === 'add' ? carryPlace(A, B) : borrowPlace(A, B);
        const dx = digitsUp(A)[k] ?? 0;
        const dy = digitsUp(B)[k] ?? 0;
        const t = game === 'add' ? dx + dy : 10 + dx;
        return rungs(kind, game, { ...common, pa: placesList(A), pb: placesList(B), place: J.places[k] ?? '', x: dx, y: dy, t, u: t % 10 });
      }
      case 'places': {
        const da = digitsUp(A);
        const db = digitsUp(B);
        const pairs = Array.from({ length: Math.max(da.length, db.length) }, (_, k) => `${da[k] ?? 0} ${sym} ${db[k] ?? 0}`).join(', ');
        return rungs(kind, game, { ...common, pa: placesList(A), pb: placesList(B), pairs });
      }
      case 'shift': {
        const power = isPowerOfTen(A) && game === 'mul' ? A : B;
        const big = isPowerOfTen(A) && game === 'mul' ? y : x;
        return rungs(kind, game, { ...common, big: word(big), p: int(power), k: int(trailingZeros(power)) });
      }
      case 'round': {
        if (game === 'mul') {
          const sx = stripped(A);
          const sy = stripped(B);
          return rungs(kind, game, { ...common, a0: int(sx.core), b0: int(sy.core), z: int(sx.zeros + sy.zeros) });
        }
        const z = Math.min(trailingZeros(A), trailingZeros(B));
        return rungs(kind, game, { ...common, a0: int(A / 10 ** z), b0: int(B / 10 ** z) });
      }
      case 'parts': {
        if (game === 'mul') {
          const [bigN, other] = A >= B ? [A, B] : [B, A];
          const parts = partsOf(bigN);
          return rungs(kind, game, {
            ...common,
            big: int(bigN),
            other: int(other),
            parts: parts.map((p) => p.value).join(' + '),
            products: parts.map((p) => `${p.value} × ${other}`).join('; '),
          });
        }
        const q = Math.abs(answer.q.n);
        return rungs(kind, game, { ...common, parts: partsOf(q).map((p) => p.value * B).join(' + ') });
      }
      case 'share':
        return rungs(kind, game, common);
      case 'chain': {
        const all = steps(sum);
        const like = sum.terms.some((t) => t.kind === 'dec') ? 'dec' : sum.terms.some((t) => t.kind === 'frac' || t.kind === 'mixed') ? 'frac' : 'int';
        const first = all[0];
        const second = all[1];
        const step1 = `${word(x)} ${SIGN[first.op]} ${first.next.n < 0 ? `(${word(sum.terms[1])})` : word(sum.terms[1])} = ${word(asTerm(first.after, like))}`;
        const step2 = `${word(asTerm(second.before, like))} ${SIGN[second.op]} ${second.next.n < 0 ? `(${word(sum.terms[2])})` : word(sum.terms[2])}`;
        return rungs(kind, game, { ...common, step1, step2 });
      }
      case 'lift': {
        const lift = J.hints.lift as Record<string, string>;
        const goes = game === 'add' ? (y.q.n >= 0 ? 'up' : 'downAdd') : y.q.n >= 0 ? 'downSub' : 'upSub';
        const crosses = x.q.n !== 0 && answer.q.n !== 0 && x.q.n > 0 !== answer.q.n > 0;
        const holes = { a: word(x), b: word(y), by: word(asTerm(abs(y.q), y.kind)), side: lift[answer.q.n > 0 ? 'above' : 'below'] };
        return [fill(lift.one, holes), fill(lift[goes], holes), fill(lift[crosses ? 'cross' : 'stay'], holes)];
      }
      case 'signs': {
        const negatives = sum.terms.filter((t) => t.q.n < 0).length;
        const J2 = J.hints.signs as { lines: string[]; rules: Record<string, string> };
        const line = `${word(asTerm(abs(x.q), x.kind))} ${sym} ${word(asTerm(abs(y.q), y.kind))}`;
        const holes = { ...common, line, count: negatives, rule: J2.rules[negatives % 2 === 0 ? 'even' : 'odd'], result: J2.rules[answer.q.n < 0 ? 'minus' : 'plus'] };
        return J2.lines.map((t) => fill(t, holes));
      }
      case 'decAdd': {
        const p = Math.max(x.places, y.places);
        return rungs(kind, game, { ...common, p });
      }
      case 'decMul': {
        const sx = Math.abs(Math.round(x.q.n * (10 ** x.places / x.q.d)));
        const sy = Math.abs(Math.round(y.q.n * (10 ** y.places / y.q.d)));
        return rungs(kind, game, { ...common, sa: sx, sb: sy, k: x.places + y.places });
      }
      case 'decDiv': {
        const lines = J.hints.decDiv as { lines: string[]; rules: Record<string, string> };
        const k = Math.max(x.places, y.places);
        const scaledB = Math.abs(Math.round(y.q.n * (10 ** y.places / y.q.d)));
        const scaledA = Math.abs(Math.round(x.q.n * (10 ** k / x.q.d)));
        const rule = isPowerOfTen(Math.abs(y.q.n)) && y.q.d === 1 ? 'shift' : y.q.d === 1 ? 'whole' : 'scale';
        const holes = { ...common, k, sa: y.q.d === 1 ? Math.abs(Math.round(x.q.n * (10 ** x.places / x.q.d))) : scaledA, sb: y.q.d === 1 ? Math.abs(y.q.n) : scaledB };
        return [fill(lines.lines[0], holes), fill(lines.rules[rule], holes), fill(lines.lines[1], holes)];
      }
      case 'fracSame': {
        return rungs(kind, game, { ...common, d: x.q.d, n1: Math.abs(x.q.n), n2: Math.abs(y.q.n), sign: sym });
      }
      case 'fracUnlike': {
        const L = lcm(x.q.d, y.q.d);
        const a2 = fractionWord(Math.abs(x.q.n) * (L / x.q.d), L);
        const b2 = fractionWord(Math.abs(y.q.n) * (L / y.q.d), L);
        return rungs(kind, game, { ...common, L, a2, b2 });
      }
      case 'fracMixed':
        return rungs(kind, game, common);
      case 'fracMul':
      case 'fracDiv': {
        const improper = (q: Ratio): { n: number; d: number } => ({ n: Math.abs(q.n), d: q.d });
        const p = improper(x.q);
        const r = improper(y.q);
        return rungs(kind, game, { ...common, a1: fractionWord(p.n, p.d), b1: fractionWord(r.n, r.d), inv: fractionWord(r.d, r.n), n1: p.n, n2: kind === 'fracMul' ? r.n : r.d, d1: p.d, d2: kind === 'fracMul' ? r.d : r.n });
      }
      case 'convert': {
        const frac = sum.terms.find((t) => t.kind === 'frac' || t.kind === 'mixed') ?? x;
        const dec = termOf(frac.q, 'dec') ?? frac;
        return rungs(kind, game, { ...common, f: word(frac), dec: word(dec) });
      }
    }
  }

  /**
   * The picture that explains a sum, with a line to say for each of its stages (`shows`, one per line): the elevator
   * for what is added and taken away below zero and for a long line of adding, stepping stones for a long line of
   * multiplying and sharing, the badges of the signs for a product or a share with a minus. Others have none.
   */
  function scene(game: Game, kind: HintKind, sum: Sum, answer: Term): SceneScript | undefined {
    const { terms, ops } = sum;
    const [x, y] = terms;
    const addLike = game === 'add' || game === 'sub';
    if (kind === 'signs') {
      const text = hints(game, kind, sum, answer);
      return {
        scene: {
          kind: 'signs',
          a: shown(asTerm(abs(x.q), x.kind)),
          b: shown(asTerm(abs(y.q), y.kind)),
          sign: SIGN[ops[0]],
          aNegative: x.q.n < 0,
          bNegative: y.q.n < 0,
        },
        beats: text,
        shows: ['numbers', 'rule', 'sign'],
      };
    }
    if (kind === 'lift' || (kind === 'chain' && addLike)) {
      const lift = J.hints.lift as Record<string, string>;
      const fractions = terms.some((t) => t.kind === 'frac' || t.kind === 'mixed');
      const den = fractions ? terms.reduce((all, t) => lcm(all, t.q.d), 1) : 10 ** Math.max(0, ...terms.map((t) => t.places));
      const moves = ops.map((op, i) => (op === '+' ? 1 : -1) * value(terms[i + 1].q));
      const goes = (op: Op, t: Term): string => (op === '+' ? (t.q.n >= 0 ? 'up' : 'downAdd') : t.q.n >= 0 ? 'downSub' : 'upSub');
      const crosses = x.q.n !== 0 && answer.q.n !== 0 && x.q.n > 0 !== answer.q.n > 0;
      const side = lift[answer.q.n > 0 ? 'above' : 'below'];
      const rides = ops.map((op, i) => {
        const t = terms[i + 1];
        return fill(lift[goes(op, t)], { b: word(t), by: word(asTerm(abs(t.q), t.kind)) });
      });
      const last = kind === 'lift' ? fill(lift[crosses ? 'cross' : 'stay'], { side }) : lift.where;
      return {
        scene: { kind: 'lift', start: value(x.q), moves, den, fractions, comma: how.comma },
        beats: [fill(lift.one, { a: word(x) }), ...rides, last].map(withSigns),
        shows: ['start', ...ops.map((_, i) => `move${i + 1}`), 'end'],
      };
    }
    if (kind === 'chain') {
      const J2 = J.hints.chainScene as Record<string, string>;
      const like = terms.some((t) => t.kind === 'dec') ? 'dec' : terms.some((t) => t.kind === 'frac' || t.kind === 'mixed') ? 'frac' : 'int';
      const all = steps(sum);
      const bracketed = (t: Term): string => (t.q.n < 0 ? `(${shown(t)})` : shown(t));
      const stones = all.map((s, i) => ({ sign: SIGN[s.op], by: bracketed(terms[i + 1]), to: i === all.length - 1 ? '?' : shown(asTerm(s.after, like)) }));
      const says = all.map((s, i) => {
        const t = terms[i + 1];
        const expr = `${word(asTerm(s.before, like))} ${SIGN[s.op]} ${t.q.n < 0 ? `(${word(t)})` : word(t)}`;
        return fill(J2[i === all.length - 1 ? 'last' : 'next'], { expr, r: word(asTerm(s.after, like)) });
      });
      return {
        scene: { kind: 'chain', start: shown(x), steps: stones },
        beats: [fill(J2.first, { a: word(x) }), ...says].map(withSigns),
        shows: ['start', ...all.map((_, i) => `step${i + 1}`)],
      };
    }
    return undefined;
  }

  return {
    prompt: (sum) => fill(J.prompt, { sum: lineText(sum) }),
    scene,
    glyphs,
    sign: (op) => SIGN[op],
    speak: (t) => (t.q.n < 0 || t.kind === 'dec' || (t.q.d === 1 && Math.abs(t.q.n) >= 10_000) ? spoken(t) : undefined),
    hints,
    introAt: (game, level) => J[game].intros[String(level)],
  };
}
