import { fill } from '@/core/language/fill';
import { coloursOf, type FlagDesign } from '@/games/geography/content/flagDesign';

/** Small helpers for the per-language geography data, which is written as «a|b|c» strings. */

export const split = (rows: Record<string, string>): Record<string, string[]> =>
  Object.fromEntries(Object.entries(rows).map(([id, text]) => [id, text.split('|')]));

/** «id: Name» pairs written one after another: `ua Kyiv, us Washington`. */
export const pairs = (text: string): Record<string, string> =>
  Object.fromEntries(text.trim().split(/,\s*/).map((pair) => [pair.slice(0, pair.indexOf(' ')), pair.slice(pair.indexOf(' ') + 1)]));

export const cap = (text: string) => `${text[0].toUpperCase()}${text.slice(1)}`;

/** The words of the flag help in one language (`flags.design` of its `geography.json`). */
export interface FlagHelpWords {
  /** «Кольори цього прапора — {list}.» */
  colours: string;
  and: string;
  /** Each colour as [the form for «колір», the form for a stripe]. */
  colour: Record<string, string[]>;
  /** What its layout looks like; `h` and `v` list the stripes in `{list}`; empty — nothing said. */
  layout: Record<string, string>;
  symbol: Record<string, string>;
  /** The third step: two flags are left. */
  two: string;
}

/**
 * The three steps of help of «Вгадай прапор» (PRD v4.1 §3.2), all said with every card still on the board but the
 * last: the flag's colours; then its stripes and what stands on it (or the hand-written look, where there is one);
 * then — two flags left — «which of these two?». `fallback` is said where nothing is known of the flag.
 */
export function flagHelp(W: FlagHelpWords, design: FlagDesign | undefined, look: string | undefined, fallback: string): [string, string, string] {
  const list = (words: string[]) => (words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} ${W.and} ${words[words.length - 1]}`);
  if (!design) return [look ?? fallback, look ?? fallback, W.two];
  const first = fill(W.colours, { list: list(coloursOf(design).map((c) => W.colour[c][0])) });
  const stripes = design.layout === 'h' || design.layout === 'v' ? list(design.main.map((c) => W.colour[c][1])) : '';
  const made = [fill(W.layout[design.layout] ?? '', { list: stripes }), design.symbol ? W.symbol[design.symbol] : ''].filter(Boolean).join(' ');
  return [first, look ?? (made || fallback), W.two];
}
