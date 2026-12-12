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

/** The Language galaxy has the same games in every pack (`en_alphabet`, `pl_alphabet`…): one picture for all. */
const LANGUAGE_PACK = /^(language:)[a-z]{2}_/;

export const cardArt = (gameId: string): string | null => {
  const id = gameId.replace(LANGUAGE_PACK, '$1');
  return ART.has(id) ? gameFile(`cards/${id.replace(':', '-')}.webp`) : null;
};
