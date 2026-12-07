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
]);

export const cardArt = (gameId: string): string | null =>
  ART.has(gameId) ? gameFile(`cards/${gameId.replace(':', '-')}.webp`) : null;
