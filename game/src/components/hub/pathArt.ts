import { gameFile } from '@/core/app/portal';

/**
 * Drawn pictures of the star path (`public/path/<id>.webp`, transparent): the stars and what waits beside them.
 * Made in Kling as one 3×3 sheet on chroma green, keyed out and cut by `scripts/card-art/cut-sheet.mjs`.
 * The path's pictures go into the WebGL atlas (`pathGL/atlas.ts`); a picture not in `ART` is left out there.
 * `play` is the round play button of `PathPage` (drawn in code until it is cut).
 */
export type PathArtId =
  | 'star' // a passed step: glossy gold
  | 'star-future' // a step ahead: pale, glassy silver-lilac
  | 'star-special' // every fifth step (a checkpoint): a star of its own
  | 'key' // a key of knowledge
  | 'gift' // the gift of every fifth step
  | 'gift-big' // the gift of every tenth step: a treasure chest
  | 'trophy' // the gift at the end of the path
  | 'crystals' // a hidden treasure (every third step)
  | 'play'; // the round play button

/** The pictures already cut into `public/path/`. */
const ART: ReadonlySet<PathArtId> = new Set<PathArtId>([
  'star',
  'star-future',
  'star-special',
  'key',
  'gift',
  'gift-big',
  'trophy',
  'crystals',
  'play',
]);

export const pathArt = (id: PathArtId): string | null => (ART.has(id) ? gameFile(`path/${id}.webp`) : null);
