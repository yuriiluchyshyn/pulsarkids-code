import { gameFile } from '@/core/app/portal';

/**
 * Drawn pictures for game cards (`public/cards/<module>-<sub>.webp`, up to 640 px, transparent).
 * Made in Kling as one sheet (3×3) on chroma green, then keyed out and cut; a game
 * without one shows its icon instead.
 */
const ART: ReadonlySet<string> = new Set<string>([
  'math:add',
  'math:sub',
  'math:mul',
  'math:div',
  'math:mixed',
  'math:fractions',
  'math:balance',
  'math:geometry',
  'math:maze',
  'math:star_path',
  'math:shop',
  'math:compare',
  'math:word_problems',
  'astronomy:planets',
  'astronomy:constellations',
  'observation:weather',
  'geography:flags',
  'geography:continents',
  'geography:biomes',
  'geography:oceans',
  'geography:capitals',
  'history:dinosaurs',
  'history:epochs',
  'history:world_figures',
  'history:inventions',
  'history:home_figures',
  'history:home_inventions',
  'language:alphabet',
  'language:bubbles',
  'language:chain',
  'language:rhymes',
  'language:sentences',
  'language:wordsearch',
  'language:reading',
  'logic:patterns',
  'logic:shadows',
  'logic:mirror',
  'logic:riddles',
  'logic:clock',
  'ecology:recycling',
  'ecology:why',
  'art:mixer',
  'art:colors',
  'nature:seasons',
]);

/** The Language galaxy has the same games in every pack (`en_alphabet`, `pl_alphabet`…): one shape for all. */
const LANGUAGE_PACK = /^(language:)([a-z]{2})_/;
/** The pack a language game belongs to: its prefix, or none for the Ukrainian pack. */
const packOf = (gameId: string): string => LANGUAGE_PACK.exec(gameId)?.[2] ?? 'uk';
/** The games made of the child's own country (`history/config.ts`, `countries`). */
const HOME_GAMES: ReadonlySet<string> = new Set(['history:home_figures', 'history:home_inventions']);

/**
 * Pictures of a game that belongs to a country or a language, painted in its flag's colours
 * (`cards/<module>-<sub>-<code>.webp`): a language pack by its language (`uk`, `en`, `pl`), a game of the
 * child's country by the country (`ua`, `pl`, `us`, `ca`). Made from the common picture by
 * `scripts/card-art/flag-recolor.mjs` (no generation); one not made yet falls back to the common picture.
 */
const FLAG_ART: ReadonlySet<string> = new Set<string>([
  'history:home_figures-ca',
  'history:home_figures-pl',
  'history:home_figures-ua',
  'history:home_figures-us',
  'history:home_inventions-ca',
  'history:home_inventions-pl',
  'history:home_inventions-ua',
  'history:home_inventions-us',
  'language:alphabet-en',
  'language:alphabet-pl',
  'language:alphabet-uk',
  'language:bubbles-en',
  'language:bubbles-pl',
  'language:bubbles-uk',
  'language:chain-en',
  'language:chain-pl',
  'language:chain-uk',
  'language:reading-pl',
  'language:reading-uk',
  'language:rhymes-en',
  'language:rhymes-pl',
  'language:rhymes-uk',
  'language:sentences-en',
  'language:sentences-pl',
  'language:sentences-uk',
  'language:wordsearch-en',
  'language:wordsearch-pl',
  'language:wordsearch-uk',
]);

/** The flag code of a game's picture: its language pack, or the child's country; none for a game of the whole world. */
const flagOf = (id: string, gameId: string, country: string | null | undefined): string | null => {
  if (id.startsWith('language:')) return packOf(gameId);
  if (HOME_GAMES.has(id)) return country ?? null;
  return null;
};

export const cardArt = (gameId: string, country?: string | null): string | null => {
  const id = gameId.replace(LANGUAGE_PACK, '$1');
  if (!ART.has(id)) return null;
  const flag = flagOf(id, gameId, country);
  const flagged = flag ? `${id}-${flag}` : null;
  const file = flagged && FLAG_ART.has(flagged) ? flagged : id;
  return gameFile(`cards/${file.replace(':', '-')}.webp`);
};
