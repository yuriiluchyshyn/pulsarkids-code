import { gameFile } from '@/core/app/portal';
import type { FolkDef } from '@/core/child/world/world';

/**
 * Drawn pictures of the residents (`public/residents/<planet>-<id>.webp`, transparent):
 * one 9×9 sheet of all eighty faces of the galaxy, made in Kling on chroma green
 * and cut by `scripts/card-art/cut-sheet.mjs`. A resident not listed here is
 * drawn in code (`CreatureArt`) from its look.
 */
const ART: ReadonlySet<string> = new Set<string>([]);

export const residentArt = (resident: Pick<FolkDef, 'planet' | 'id'>): string | null => {
  const id = `${resident.planet}-${resident.id}`;
  return ART.has(id) ? gameFile(`residents/${id}.webp`) : null;
};
