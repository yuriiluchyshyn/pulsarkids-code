import type { Glyph } from '@/core/game/templates/types';
import type { Language } from '@/core/language';
import { fill } from '@/core/language/fill';
import { say } from '@/core/language/marks';
import { borrowPlace, carryPlace, digitsUp, isPowerOfTen, lcm, partsOf, quotientParts, stripped, trailingZeros, type HintKind } from '../arithmetic/facts';
import { abs, placesOf, steps, termOf, value, type Op, type Ratio, type Sum, type Term } from '../arithmetic/number';
import type { Game } from '../arithmetic/options';
import type { HintScene, RowPiece } from '@/core/game/hints/types';
import { columnsOf } from '../arithmetic/columns';
import type { ExprStep, Piece } from '../arithmetic/expr';
import type { ArithTexts, ExprBoard, SceneScript } from './types';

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
  /** What is said over the dots a child counts out: for a difference, and for a share with and without a remainder (`divRest`). */
  count: { sub: string; div: string; divRest: string };
  /** The things that are counted, in the forms a count asks for (Ukrainian and Polish: one, few, many; English: one, many). */
  nouns: { dot: string[]; part: string[] };
  /** The names of the places as they follow «in the … place»: «у розряді десятків». */
  placesIn: string[];
  /** The intros of each game's path, by the level they begin on. */
  add: { intros: Record<string, string> };
  sub: { intros: Record<string, string> };
  mul: { intros: Record<string, string> };
  div: { intros: Record<string, string> };
  mixed: { intros: Record<string, string> };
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
  /** The words of working a line out, as the order-of-work lessons have them (`mental` of the language's `math.json`). */
  mental: { step: Record<string, string>; when: { first: string; then: string }; open: string };
  /** A count with its thing, in the form the number asks for and the gender it is said in: «21 кружечок», «2 частини», «5 частин». */
  counted(n: number, forms: readonly string[], noun: 'dot' | 'part'): string;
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
        // A line of adding or taking away counted out with dots: the first number, then the others in turn.
        if (sum.terms.length > 2) {
          const lines = (J.hints.towersChain as Record<string, string[]>)[sum.ops[0] === '-' ? 'sub' : 'add'];
          const rest = sum.terms.slice(1).map(word).join(', ');
          return lines.map((t) => fill(t, { a: word(x), rest }));
        }
        return rungs(kind, game, common);
      case 'groups':
        return rungs(kind, game, common);
      case 'blocks': {
        // Rows of hundreds, tens and ones: a product (rows × what is in each), or a share into rows or by rows.
        const lines = (J.hints.blocks as Record<string, string[]>)[game === 'mul' ? 'mul' : B <= 10 ? 'share' : 'measure'];
        const [g, e] = A <= B ? [x, y] : [y, x];
        return lines.map((t) => fill(t, { ...common, g: word(g), e: word(e) }));
      }
      case 'carry': {
        const k = game === 'add' ? carryPlace(A, B) : borrowPlace(A, B);
        const dx = digitsUp(A)[k] ?? 0;
        const dy = digitsUp(B)[k] ?? 0;
        const t = game === 'add' ? dx + dy : 10 + dx;
        return rungs(kind, game, { ...common, pa: placesList(A), pb: placesList(B), place: J.placesIn[k] ?? '', x: dx, y: dy, t, u: t % 10 });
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
        const cut = quotientParts(q);
        // A one-digit share has no handy parts to cut into: it is shared out into equal groups instead.
        if (cut.length < 2) return rungs('groups', game, common);
        return rungs(kind, game, { ...common, parts: cut.map((v) => v * B).join(' + ') });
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
      case 'walk': {
        // A minus that ends at or above zero: steps up and down, said in words (no picture).
        const walk = J.hints.walk as Record<string, string>;
        const goes = game === 'add' ? (y.q.n >= 0 ? 'up' : 'downAdd') : y.q.n >= 0 ? 'downSub' : 'upSub';
        const holes = { a: word(x), b: word(y), by: word(asTerm(abs(y.q), y.kind)) };
        const last = answer.q.n === 0 ? 'reach' : x.q.n < 0 ? 'cross' : 'stay';
        return [fill(walk.one, holes), fill(walk[goes], holes), walk[last]];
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
        return rungs(kind, game, { ...common, d: x.q.d, dParts: how.counted(x.q.d, J.nouns.part, 'part'), n1: Math.abs(x.q.n), n2: Math.abs(y.q.n), sign: sym });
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
        const lines = rungs(kind, game, { ...common, a1: fractionWord(p.n, p.d), b1: fractionWord(r.n, r.d), inv: fractionWord(r.d, r.n), n1: p.n, n2: kind === 'fracMul' ? r.n : r.d, d1: p.d, d2: kind === 'fracMul' ? r.d : r.n });
        // The last line sends to the whole part only when the answer has one: a path of fractions meets mixed numbers late.
        if (answer.kind !== 'mixed') lines[lines.length - 1] = (kind === 'fracMul' ? J.hints.fracMulLast : J.hints.fracDivLast) as string;
        return lines;
      }
      case 'convert': {
        const frac = sum.terms.find((t) => t.kind === 'frac' || t.kind === 'mixed') ?? x;
        const dec = termOf(frac.q, 'dec') ?? frac;
        return rungs(kind, game, { ...common, f: word(frac), dec: word(dec) });
      }
    }
  }

  const OPSYM: Record<Op, string> = { '+': '+', '-': '-', '*': '×', '/': '÷' };

  /**
   * A line with brackets or several kinds of sign: the question, the line on the board, and a picture of the work —
   * the line written again under itself after every step, the part being worked marked — with a beat for each.
   */
  function exprBoard(pieces: Piece[], steps: ExprStep[]): ExprBoard {
    const after = (list: Piece[], i: number): boolean => i > 0 && list[i - 1].kind === 'op';
    const numText = (t: Term, wrap: boolean): string => (wrap && t.q.n < 0 ? `(${shown(t)})` : shown(t));
    const piecesText = (list: Piece[]): string =>
      list
        .map((p, i) => (p.kind === 'num' ? numText(p.term, after(list, i)) : p.kind === 'op' ? SIGN[p.op] : p.kind === 'open' ? '(' : ')'))
        .join(' ')
        .replace(/\( /g, '(')
        .replace(/ \)/g, ')');
    // Said, a bracket is «у дужках …,»: a closing one is a pause, unless the line ends there anyway.
    const words: string[] = [];
    pieces.forEach((p, i) => {
      if (p.kind === 'num') words.push(spoken(p.term));
      else if (p.kind === 'op') words.push(lang.sign(SIGN[p.op]));
      else if (p.kind === 'open') words.push(how.mental.open);
      else if (i < pieces.length - 1 && words.length) words[words.length - 1] += ',';
    });
    const prompt = fill(J.prompt, { sum: say(piecesText(pieces), words.join(' ')) });

    let nth = 0;
    const board: Glyph[] = [
      ...pieces.flatMap((p, i): Glyph[] => {
        if (p.kind === 'op') return [SIGN[p.op]];
        if (p.kind === 'open') return ['('];
        if (p.kind === 'close') return [')'];
        nth += 1;
        const own = glyphs(p.term, nth % 2 === 1 ? 'a' : 'b');
        return after(pieces, i) && p.term.q.n < 0 ? ['(', ...own, ')'] : own;
      }),
      '=',
      '?',
    ];

    const J2 = J.hints.chainScene as Record<string, string>;
    // The first rung only says where to look: the brackets, or the × and ÷ that go first.
    const look = (J.hints.exprLook as Record<string, string>)[pieces.some((p) => p.kind === 'open') ? 'brackets' : 'order'];
    const operand = (t: Term): string => (t.q.n < 0 ? say(`(${shown(t)})`, spoken(t)) : word(t));
    const beats = steps.map((s, i) => {
      const expr = `${word(s.left)} ${SIGN[s.op]} ${operand(s.right)}`;
      if (i === steps.length - 1) return withSigns(fill(J2.last, { expr }));
      const when = i === 0 ? how.mental.when.first : how.mental.when.then;
      return withSigns(fill(how.mental.step[s.inBrackets ? '()' : OPSYM[s.op]], { when, expr, r: word(s.result) }));
    });
    const rows: RowPiece[][] = steps.map((s) =>
      s.row.map((p, i): RowPiece => {
        const tone = i >= s.from && i <= s.to ? ('mark' as const) : undefined;
        if (p.kind === 'op') return piece(SIGN[p.op], tone);
        if (p.kind === 'open') return piece('(', tone);
        if (p.kind === 'close') return piece(')', tone);
        const t = p.term;
        return t.kind === 'frac' && t.q.n > 0 ? fraction(t.q.n, t.q.d, tone) : piece(numText(t, after(s.row, i)), tone);
      }),
    );
    // The look rung brings out no line of its own: the first line stands from the start ('' — no stage).
    return { prompt, glyphs: board, scene: { kind: 'rows', rows }, beats: [look, ...beats], shows: ['', ...steps.map((_, i) => `row${i + 1}`)] };
  }

  /** A fraction piece of a line: the top over the bottom, as school writes it. */
  const fraction = (top: string | number, bottom: string | number, tone?: RowPiece['tone']): RowPiece => ({ text: `${top}/${bottom}`, fraction: { top: String(top), bottom: String(bottom) }, ...(tone ? { tone } : {}) });

  /**
   * Fractions and the sums that share whole numbers into parts, in three lines: a product or a share of fractions
   * (written as improper ones, the top by the top and the bottom by the bottom), whole parts and fractional parts
   * added apart, a fraction turned into a decimal, a remainder shared out.
   */
  function fractionRows(game: Game, kind: HintKind, sum: Sum, answer: Term): SceneScript | undefined {
    if (sum.terms.length !== 2 || sum.terms.some((t) => t.q.n < 0)) return undefined;
    const [x, y] = sum.terms;
    const beats = hints(game, kind, sum, answer);
    const done = (rows: RowPiece[][]): SceneScript => ({ scene: { kind: 'rows', rows }, beats, shows: ['row1', 'row2', 'row3'] });
    const op = sign(SIGN[sum.ops[0]]);
    const ask = [sign('='), unknown()];

    if (kind === 'fracMul') {
      const [p, r] = [x.q, y.q];
      return done([[fraction(p.n, p.d), op, fraction(r.n, r.d)], [fraction(`${p.n} × ${r.n}`, `${p.d} × ${r.d}`)], ask]);
    }
    if (kind === 'fracDiv') {
      const [p, r] = [x.q, y.q];
      return done([
        [fraction(p.n, p.d), op, fraction(r.n, r.d)],
        [fraction(p.n, p.d), sign('×'), fraction(r.d, r.n, 'mark')],
        [fraction(`${p.n} × ${r.d}`, `${p.d} × ${r.n}`), ...ask],
      ]);
    }
    if (kind === 'fracMixed') {
      // The wholes apart, the fractions apart.
      const parts = (t: Term): { whole: number; part: RowPiece | null } => {
        const n = Math.abs(t.q.n);
        return { whole: Math.floor(n / t.q.d), part: n % t.q.d === 0 ? null : fraction(n % t.q.d, t.q.d) };
      };
      const [px, py] = [parts(x), parts(y)];
      const wholes = [plain(px.whole), op, plain(py.whole)];
      const bits = [px.part, py.part].filter((b): b is RowPiece => b !== null);
      return done([[piece(shown(x)), op, piece(shown(y))], [...wholes, ...(bits.length ? [sign('·'), ...joinedBy(SIGN[sum.ops[0]], bits)] : [])], ask]);
    }
    if (kind === 'convert') {
      const decimal = (t: Term): Term => (t.kind === 'frac' || t.kind === 'mixed' ? (termOf(t.q, 'dec') ?? t) : t);
      const [dx, dy] = [decimal(x), decimal(y)];
      const turned = [x, y].filter((t) => t.kind === 'frac' || t.kind === 'mixed');
      return done([
        [piece(shown(x)), op, piece(shown(y))],
        turned.flatMap((t, i) => [...(i > 0 ? [sign('·')] : []), ...(t.kind === 'frac' ? [fraction(t.q.n, t.q.d)] : [piece(shown(t))]), sign('='), piece(shown(decimal(t)), 'mark')]),
        [piece(shown(dx)), op, piece(shown(dy)), ...ask],
      ]);
    }
    // share: whole numbers that do not divide whole.
    const [a, b] = [Math.abs(x.q.n), Math.abs(y.q.n)];
    const whole = Math.floor(a / b);
    return done([[plain(a), op, plain(b)], [plain(a), sign('='), plain(b), sign('×'), plain(whole), sign('+'), plain(a - b * whole)], ask]);
  }

  /** A number as whole digits at `places` places after the point: 0.25 at 2 places is 25. */
  const scaled = (q: Ratio, places: number): number => Math.round((Math.abs(q.n) * 10 ** places) / q.d);

  /** Adding or taking away whole numbers and decimals in columns, place under place and point under point. */
  function columnsScene(game: Game, kind: HintKind, sum: Sum, answer: Term): SceneScript | undefined {
    if (sum.terms.length !== 2 || sum.terms.some((t) => t.q.n < 0 || t.kind === 'frac' || t.kind === 'mixed')) return undefined;
    const [x, y] = sum.terms;
    const op = sum.ops[0] === '+' ? '+' : '-';
    const point = Math.max(...sum.terms.map((t) => t.places));
    const [a, b] = [scaled(x.q, point), scaled(y.q, point)];
    // What the columns work out must be what the board asks for.
    if ((op === '+' ? a + b : a - b) !== scaled(answer.q, point) || (op === '-' && a < b)) return undefined;
    return {
      scene: { kind: 'columns', sign: op === '+' ? '+' : '−', ...columnsOf(op, a, b, point), point, separator: how.comma ? ',' : '.' },
      beats: hints(game, kind, sum, answer),
      shows: ['numbers', 'place', 'all'],
    };
  }

  const piece = (text: string, tone?: RowPiece['tone'], glue?: boolean): RowPiece => ({ text, ...(tone ? { tone } : {}), ...(glue ? { glue } : {}) });
  const sign = (s: string): RowPiece => piece(s);
  const zeros = (count: number, tone: RowPiece['tone']): RowPiece[] => Array.from({ length: count }, () => piece('0', tone, true));
  const plain = (n: number): RowPiece => piece(grouped(n));
  /** Pieces joined by a sign between them. */
  const joinedBy = (between: string, pieces: RowPiece[]): RowPiece[] => pieces.flatMap((p, i) => (i === 0 ? [p] : [sign(between), p]));
  const unknown = (): RowPiece => piece('?', 'unknown');

  /** Zeros set aside and put back, a number cut into places, a point moved: three lines on the board. */
  function rowsScene(game: Game, kind: HintKind, sum: Sum, answer: Term): SceneScript | undefined {
    if (sum.terms.length !== 2 || sum.terms.some((t) => t.q.n < 0)) return undefined;
    const [x, y] = sum.terms;
    const mul = game === 'mul';
    const times = sign(mul ? '×' : '÷');
    const beats = hints(game, kind, sum, answer);
    const shows = ['row1', 'row2', 'row3'];
    const done = (rows: RowPiece[][]): SceneScript => ({ scene: { kind: 'rows', rows }, beats, shows });
    const ask = [sign('='), unknown()];
    const A = x.q.d === 1 ? x.q.n : 0;
    const B = y.q.d === 1 ? y.q.n : 0;

    if (kind === 'shift') {
      if (mul) {
        const [big, power] = isPowerOfTen(A) ? [B, A] : [A, B];
        return done([[plain(big), times, plain(power)], [piece(String(big)), ...zeros(trailingZeros(power), 'new')], ask]);
      }
      const k = trailingZeros(B);
      return k < 1 ? undefined : done([[plain(A), times, plain(B)], [piece(String(A).slice(0, -k)), ...zeros(k, 'strike')], ask]);
    }
    if (kind === 'round') {
      if (mul) {
        const [sx, sy] = [stripped(A), stripped(B)];
        return done([
          [piece(String(sx.core)), ...zeros(sx.zeros, 'dim'), times, piece(String(sy.core)), ...zeros(sy.zeros, 'dim')],
          [plain(sx.core), times, plain(sy.core), ...ask],
          [unknown(), ...zeros(sx.zeros + sy.zeros, 'new')],
        ]);
      }
      const z = Math.min(trailingZeros(A), trailingZeros(B));
      if (z < 1) return undefined;
      return done([
        [piece(String(A).slice(0, -z)), ...zeros(z, 'strike'), times, piece(String(B).slice(0, -z)), ...zeros(z, 'strike')],
        [plain(A / 10 ** z), times, plain(B / 10 ** z), ...ask],
        ask,
      ]);
    }
    if (kind === 'parts') {
      const other = mul ? Math.min(A, B) : B;
      const parts = mul ? partsOf(Math.max(A, B)).map((p) => p.value) : quotientParts(Math.abs(answer.q.n)).map((v) => v * B);
      if (parts.length < 2) return undefined;
      const whole = [sign('('), ...joinedBy('+', parts.map(plain)), sign(')'), times, plain(other)];
      const apart = joinedBy('+', parts.map((p) => piece(`${grouped(p)} ${mul ? '×' : '÷'} ${other}`)));
      const gives = parts.map((p) => (mul ? p * other : p / other));
      return done([whole, apart, [...joinedBy('+', gives.map(plain)), ...ask]]);
    }
    if (kind === 'decMul') {
      const [sa, sb] = [scaled(x.q, x.places), scaled(y.q, y.places)];
      const k = x.places + y.places;
      const text = String(sa * sb).padStart(k + 1, '0');
      const padded = text.length - String(sa * sb).length;
      const digits = Array.from(text, (d, i) => piece(d, i < padded ? 'new' : i >= text.length - k ? 'mark' : undefined, i > 0));
      return done([
        [plain(sa), times, plain(sb), sign('='), plain(sa * sb)],
        [piece(how.comma ? ',' : '.', 'mark'), piece(String(x.places)), sign('+'), piece(String(y.places)), sign('='), piece(String(k), 'mark')],
        digits,
      ]);
    }
    // decDiv: three ways to make the share of whole numbers, as the words do.
    const k = Math.max(x.places, y.places);
    const rule = y.q.d === 1 && isPowerOfTen(Math.abs(y.q.n)) ? 'shift' : y.q.d === 1 ? 'whole' : 'scale';
    const second =
      rule === 'shift'
        ? [piece(String(scaled(x.q, x.places))), piece('◂'.repeat(trailingZeros(Math.abs(y.q.n))), 'mark')]
        : rule === 'whole'
          ? [plain(scaled(x.q, x.places)), times, plain(Math.abs(y.q.n))]
          : [plain(scaled(x.q, k)), times, plain(scaled(y.q, k))];
    return done([[piece(shown(x)), times, piece(shown(y))], second, ask]);
  }

  /**
   * The picture that explains a sum, with a line to say for each of its stages (`shows`, one per line): the elevator
   * for what is added and taken away when the answer is below zero (a short sum or a long line), the number line for a
   * minus that ends at or above zero, stepping stones for
   * any other long line, the badges of the signs for a product or a share with a minus. Others have none.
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
    // The elevator only for an answer below zero (the owner, 2026-11-21): any other line of adding walks the
    // stepping stones, where every step and every number in between is written out.
    if (kind === 'lift' || kind === 'walk' || (kind === 'chain' && addLike && answer.q.n < 0)) {
      const lift = J.hints.lift as Record<string, string>;
      // Floors in fractions, unless a decimal is among the numbers: then in decimals (a fraction with a short decimal is told so).
      const decimals = terms.some((t) => t.kind === 'dec');
      const fractions = !decimals && terms.some((t) => t.kind === 'frac' || t.kind === 'mixed');
      const den = fractions
        ? terms.reduce((all, t) => lcm(all, t.q.d), 1)
        : 10 ** Math.max(0, ...terms.map((t) => (t.kind === 'dec' ? t.places : t.kind === 'int' ? 0 : (placesOf(t.q) ?? 0))));
      const moves = ops.map((op, i) => (op === '+' ? 1 : -1) * value(terms[i + 1].q));
      // A minus that ends at or above zero hops along the number line, its three rungs told in steps.
      if (kind === 'walk') {
        return { scene: { kind: 'line', start: value(x.q), moves, den, fractions, comma: how.comma }, beats: hints(game, kind, sum, answer), shows: ['start', 'move1', 'end'] };
      }
      const goes = (op: Op, t: Term): string => (op === '+' ? (t.q.n >= 0 ? 'up' : 'downAdd') : t.q.n >= 0 ? 'downSub' : 'upSub');
      const crosses = x.q.n !== 0 && answer.q.n !== 0 && x.q.n > 0 !== answer.q.n > 0;
      const side = lift[answer.q.n > 0 ? 'above' : 'below'];
      const rides = ops.map((op, i) => {
        const t = terms[i + 1];
        return fill(lift[goes(op, t)], { b: word(t), by: word(asTerm(abs(t.q), t.kind)) });
      });
      const last = kind === 'lift' ? fill(lift[crosses ? 'cross' : 'stay'], { side }) : lift.where;
      const scene: HintScene = { kind: 'lift', start: value(x.q), moves, den, fractions, comma: how.comma };
      // Three rides or more are one short line — up so much, down so much — not a sentence each.
      if (moves.length >= 3) {
        const list = ops.map((_, i) => {
          const t = terms[i + 1];
          return fill(lift[moves[i] > 0 ? 'rideUp' : 'rideDown'], { by: word(asTerm(abs(t.q), t.kind)) });
        });
        return {
          scene,
          beats: [fill(lift.one, { a: word(x) }), fill(lift.rides, { list: list.join(', ') }), last].map(withSigns),
          shows: ['start', `move${moves.length}`, 'end'],
        };
      }
      return {
        scene,
        beats: [fill(lift.one, { a: word(x) }), ...rides, last].map(withSigns),
        shows: ['start', ...ops.map((_, i) => `move${i + 1}`), 'end'],
      };
    }
    if (kind === 'carry' || kind === 'places' || kind === 'decAdd') return columnsScene(game, kind, sum, answer);
    if (kind === 'shift' || kind === 'round' || kind === 'parts' || kind === 'decMul' || kind === 'decDiv') return rowsScene(game, kind, sum, answer);
    if (kind === 'fracMul' || kind === 'fracDiv' || kind === 'fracMixed' || kind === 'convert' || kind === 'share') return fractionRows(game, kind, sum, answer);
    if (kind === 'chain') {
      const J2 = J.hints.chainScene as Record<string, string>;
      const like = terms.some((t) => t.kind === 'dec') ? 'dec' : terms.some((t) => t.kind === 'frac' || t.kind === 'mixed') ? 'frac' : 'int';
      const all = steps(sum);
      const bracketed = (t: Term): string => (t.q.n < 0 ? `(${shown(t)})` : shown(t));
      const stones = all.map((s, i) => ({ sign: SIGN[s.op], by: bracketed(terms[i + 1]), to: i === all.length - 1 ? '?' : shown(asTerm(s.after, like)) }));
      const exprOf = (s: (typeof all)[number], i: number): string => {
        const t = terms[i + 1];
        return `${word(asTerm(s.before, like))} ${SIGN[s.op]} ${t.q.n < 0 ? `(${word(t)})` : word(t)}`;
      };
      const says = all.map((s, i) => fill(J2[i === all.length - 1 ? 'last' : 'next'], { expr: exprOf(s, i), r: word(asTerm(s.after, like)) }));
      const scene: HintScene = { kind: 'chain', start: shown(x), steps: stones };
      // Two steps or more before the last are one short line of sums, not a sentence each.
      if (all.length >= 3) {
        const between = all.slice(0, -1).map((s, i) => `${exprOf(s, i)} = ${word(asTerm(s.after, like))}`);
        return {
          scene,
          beats: [fill(J2.first, { a: word(x) }), fill(J2.steps, { list: between.join('; ') }), says[says.length - 1]].map(withSigns),
          shows: ['start', `step${all.length - 1}`, `step${all.length}`],
        };
      }
      return {
        scene,
        beats: [fill(J2.first, { a: word(x) }), ...says].map(withSigns),
        shows: ['start', ...all.map((_, i) => `step${i + 1}`)],
      };
    }
    return undefined;
  }

  return {
    prompt: (sum) => fill(J.prompt, { sum: lineText(sum) }),
    expr: exprBoard,
    scene,
    glyphs,
    sign: (op) => SIGN[op],
    number: word,
    side: (pieces) =>
      pieces.flatMap((p, i): Glyph[] => {
        if (p.kind === 'ask') return ['?'];
        if (p.kind === 'op') return [SIGN[p.op]];
        if (p.kind === 'open') return ['('];
        if (p.kind === 'close') return [')'];
        const own = glyphs(p.term);
        return i > 0 && pieces[i - 1].kind === 'op' && p.term.q.n < 0 ? ['(', ...own, ')'] : own;
      }),
    speak: (t) => (t.q.n < 0 || t.kind === 'dec' || (t.q.d === 1 && Math.abs(t.q.n) >= 10_000) ? spoken(t) : undefined),
    hints,
    count: (game, a, b) =>
      fill(game === 'sub' ? J.count.sub : a % b === 0 ? J.count.div : J.count.divRest, {
        a: how.counted(a, J.nouns.dot, 'dot'),
        b: how.counted(b, game === 'sub' ? J.nouns.dot : J.nouns.part, game === 'sub' ? 'dot' : 'part'),
      }),
    introAt: (game, level) => J[game].intros[String(level)],
  };
}
