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
]);

export const cardArt = (gameId: string): string | null =>
  ART.has(gameId) ? gameFile(`cards/${gameId.replace(':', '-')}.webp`) : null;
