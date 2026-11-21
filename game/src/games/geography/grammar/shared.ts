import { fill } from '@/core/language/fill';
import { coloursOf, type FlagDesign } from '@/games/geography/content/flagDesign';
import { landOf, sizeOf, type Land, type Size } from '@/games/geography/content/countryGeo';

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

/** The words of «Вгадай прапор» about a country's place in the world (`flags.world` of each `geography.json`). */
export interface WorldWords {
  capital: string;
  kind: Record<Land, string>;
  where: string;
  size: Record<Size, string>;
  lang: string;
  letter: string;
  look: string;
  back: string;
  backTwo: string;
  capitalStory: string;
  langStory: string;
  backUnlocked: string;
  first: string;
  expert: string;
  /** Every country: «capital|language (as the `lang` sentence wants it)|a fact about the capital». */
  atlas: Record<string, string>;
}

/**
 * What «Вгадай прапор» says of one country (PRD & Game Spec v2.5 §6–7), built the same way in every language:
 * the three rungs of help for finding its flag (the capital; the land, the continent, the size and the language,
 * with what the flag looks like; two flags left), the three for naming the country of a shown flag (the same, with
 * the first letter of its name instead of the flag), and its three facts — its name and capital, a fact of the capital,
 * its place in the world and its language.
 * `name` — as it stands in a sentence; `where` — the continent as `where` wants it; `look` — the flag's stripes and
 * symbol in words (the second rung of `flagHelp`).
 */
export function worldTexts(W: WorldWords, id: string, c: { name: string; where: string; look: string }) {
  const [capital, lang, fact] = (W.atlas[id] ?? '||').split('|');
  const where = fill(W.where, { kind: W.kind[landOf(id)], where: c.where, size: W.size[sizeOf(id)] });
  const speaks = fill(W.lang, { lang });
  const letter = fill(W.letter, { letter: cap(c.name.replace(/^the /, ''))[0] });
  const first = capital ? fill(W.capital, { capital }) : where;
  return {
    capital,
    help: [first, `${where} ${speaks} ${fill(W.look, { look: c.look })}`.trim(), ''] as [string, string, string],
    backHelp: [first, `${where} ${speaks} ${letter}`, W.backTwo] as [string, string, string],
    // Three facts, every one of THIS country — never a general one about some other land (the owner, 2026-11-21):
    // the solve tells one of them at random, the next solve another.
    stories: [fill(W.capitalStory, { name: c.name, capital }), fact.trim(), `${where} ${fill(W.langStory, { lang })}`],
  };
}
