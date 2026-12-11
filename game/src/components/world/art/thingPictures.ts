import { gameFile } from '@/core/app/portal';
import type { PlanetId } from '@/core/child/world/world';

/**
 * Drawn pictures of the things of «Мій світ» (`public/world/<planet>-<id>.webp`, transparent): buildings
 * (`b*`, the grand build `gr`, the spaceport `sp`), decorations (`d*`), friends' gifts (`gift<slot-1>`) and
 * stations of knowledge (`k*`, the emblem drawn on them). Sheets made in Kling on chroma magenta in the
 * style of the owner's mock-up, cut by the gaps between the things (skill card-art). A thing not listed
 * here is drawn in code from its shape.
 */
const DRAWN: Record<PlanetId, string> = {
  neptune: 'b0 b1 b2 b3 b4 b5 b6 gr sp d0 d1 d2 d3 d4 d5 gift0 gift1 gift2 k0 k3 k4 k5 k7 k8 k9',
  uranus: 'b0 b1 b2 b3 b4 b5 gr sp d0 d1 d2 d3 d4 d5 d6 gift0 gift1 gift2 k0 k1 k2 k3 k4 k5 k6 k7 k8 k9',
  saturn: 'b0 b1 b2 b3 b4 b5 b6 b7 gr sp d0 d1 d2 d3 d4 d5 gift0 gift1 gift2 k0 k1 k2 k3',
  jupiter: 'b0 b1 b2 b3 b4 b5 b6 gr sp d0 d1 d2 d3 d4 d5 d6 d7 gift0 gift1 gift2 k0 k1 k2 k3 k4 k5 k6 k7 k8 k9',
  mars: 'b0 b1 b2 b3 b4 b5 b6 b7 b8 gr sp d0 d1 d2 d3 d4 gift0 gift1 gift2 k0 k1 k2 k3 k4 k5 k6 k7 k8 k9',
  earth: 'b0 b1 b2 b3 b4 b5 b6 gr sp d0 d1 d2 d3 d4 d5 d6 d7 gift0 gift1 gift2 k0 k1 k2 k3 k4 k5 k6 k7 k8 k9',
  venus: 'b0 b1 b2 b3 b4 b5 gr sp d1 d2 d4 d5 gift0 gift1 gift2 k0 k1 k2 k3 k4 k5 k6 k7 k8 k9',
  mercury: 'b0 b1 b2 b3 b4 b5 b6 b7 gr sp d0 d1 d2 d3 d4 gift0 gift1 gift2 k0 k1 k2 k3 k4 k5 k6 k7 k8 k9',
};
const ART: ReadonlySet<string> = new Set(
  Object.entries(DRAWN).flatMap(([planet, ids]) => ids.split(' ').map((id) => `${planet}-${id}`)),
);

/** The picture of thing `id` of planet `planet`, or null when it is drawn in code. */
export const worldArt = (planet: PlanetId, id: string): string | null => {
  const key = `${planet}-${id}`;
  return ART.has(key) ? gameFile(`world/${key}.webp`) : null;
};
