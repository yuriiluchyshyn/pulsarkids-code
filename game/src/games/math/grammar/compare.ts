import type { Language } from '@/core/language';
import { fill } from '@/core/language/fill';
import { say } from '@/core/language/marks';
import type { CompareSign, CompareTexts } from './types';

/** The words of «Більше, менше, дорівнює» in one language's `math.json` (`compare`). */
export interface CompareJson {
  /** The signs as their cards name them. */
  signs: Record<CompareSign, string>;
  /** The signs as a sentence says them between two numbers: «більше», «is greater than». */
  said: Record<CompareSign | 'neq', string>;
  /** A sign named on its own («обирай знак <»): «менше», «less than». */
  named: Record<CompareSign | 'neq', string>;
  /** What stands for the gap of «8 ___ 6» when it is read out: «8 і 6». Between mixed numbers, which have an «і» of their own, a pause. */
  blank: string;
  /** A mixed number read out: «1 і 1 з 3». */
  mixed: string;
  /** The content pack's words of every task, by its id. */
  tasks: Record<string, { prompt: string; hints: string[] }>;
}

const SIGN_OF: Record<string, CompareSign | 'neq'> = { '>': 'gt', '<': 'lt', '=': 'eq', '≥': 'gte', '≤': 'lte', '≠': 'neq' };
/** A mixed number in a text: «1 1/3», «-2 5/9». */
const MIXED = /(^|[\s(])-?\d+ \d+\/\d+/;

/**
 * The comparison game's words are the same machine in every language: the
 * pack's sentences come as they are written, and what the voice hears is
 * worked out from them — fractions and mixed numbers in the language's own
 * words (`Language.fraction`), a minus in front of a number, the arithmetic
 * signs (`Language.sign`) and the comparison signs (`said`). The digits stay
 * digits: the language's voice rules (`voiced`) read them.
 */
export function compareTexts(J: CompareJson, lang: Pick<Language, 'fraction' | 'sign'>, decimalComma: boolean): CompareTexts {
  const minus = lang.sign('-');
  const fraction = (n: string, d: string) => lang.fraction(Number(n), Number(d));

  function read(text: string): string {
    const gap = MIXED.test(text) ? ' — ' : ` ${J.blank} `;
    let out = text.replace(/\s*_{2,}\s*/g, gap).replace(/\s*°\s*C/g, '');
    // A comparison sign between two numbers is said as a verb; one standing alone («обирай знак <») is named.
    out = out.replace(/([\d)])\s*([<>=≥≤≠])\s*(?=[-−]?\d|\()/g, (_, before: string, s: string) => `${before} ${J.said[SIGN_OF[s]]} `);
    out = out.replace(/\s?([<>=≥≤≠])\s?/g, (_, s: string) => ` ${J.named[SIGN_OF[s]]} `);
    // «-1 1/3» → «мінус 1 і 1 з 3»
    out = out.replace(/(^|[\s(])(-?)(\d+) (\d+)\/(\d+)/g, (_, lead: string, neg: string, whole: string, n: string, d: string) => `${lead}${neg ? `${minus} ` : ''}${fill(J.mixed, { whole, part: fraction(n, d) })}`);
    out = out.replace(/(^|[\s(])-(\d+)\/(\d+)/g, (_, lead: string, n: string, d: string) => `${lead}${minus} ${fraction(n, d)}`);
    out = out.replace(/(\d+)\/(\d+)/g, (_, n: string, d: string) => fraction(n, d));
    // A minus in front of a number, then the signs of arithmetic.
    out = out.replace(/(^|[\s(])[-−](?=\d)/g, `$1${minus} `);
    out = out.replace(/ ([-−+×÷]) /g, (_, s: string) => ` ${lang.sign(s)} `);
    return out
      .replace(/ {2,}/g, ' ')
      .replace(/\( /g, '(')
      .replace(/ ([.,!?:;)»”])/g, '$1')
      .trim();
  }

  /** A text as it is shown, and as it is said. */
  const both = (text: string) => say(text, read(text));

  return {
    signs: J.signs,
    task(id) {
      const words = J.tasks[id];
      if (!words) throw new Error(`compare: no words for ${id}`);
      // On the screen the gap is a «?», like the one on the board the right sign flies into.
      return { prompt: say(words.prompt.replace(/\s*_{2,}\s*/g, ' ? '), read(words.prompt)), hints: words.hints.map(both) };
    },
    number: (side) => (decimalComma ? side.replace(/(\d)\.(\d)/g, '$1,$2') : side),
  };
}
