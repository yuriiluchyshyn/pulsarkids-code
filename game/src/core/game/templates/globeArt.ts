import type { GlobeWater, LonLat } from './globeMath';

/**
 * The drawing of the globe of «Моря та океани»: the land and every water of the game, made by
 * `Docs/games/implemented/моря_та_океани/build/geometry.py` from Natural Earth. About 210 KB, so it is loaded only
 * when a globe is first shown, and once.
 */
export interface GlobeArt {
  land: LonLat[][];
  waters: Record<string, GlobeWater>;
}

let art: Promise<GlobeArt> | null = null;

export function loadGlobeArt(): Promise<GlobeArt> {
  art ??= Promise.all([import('./globeArt/land.json'), import('./globeArt/water.json')]).then(([land, water]) => ({
    land: (land.default as { rings: LonLat[][] }).rings,
    waters: water.default as unknown as Record<string, GlobeWater>,
  }));
  return art;
}
