import type { GlobeWater, LonLat } from './globeMath';

/**
 * The drawing of the globe of «Водойми»: the land, its relief (mountain ranges and plateaus) and every water of the
 * game, made by `Docs/games/implemented/моря_та_океани/build/geometry.py` from Natural Earth. About 300 KB, so it is
 * loaded only when a globe is first shown, and once.
 */
export interface GlobeArt {
  land: LonLat[][];
  relief: { mountains: LonLat[][]; plateaus: LonLat[][] };
  waters: Record<string, GlobeWater>;
}

let art: Promise<GlobeArt> | null = null;

export function loadGlobeArt(): Promise<GlobeArt> {
  art ??= Promise.all([import('./globeArt/land.json'), import('./globeArt/relief.json'), import('./globeArt/water.json')]).then(([land, relief, water]) => ({
    land: (land.default as { rings: LonLat[][] }).rings,
    relief: relief.default as unknown as GlobeArt['relief'],
    waters: water.default as unknown as Record<string, GlobeWater>,
  }));
  return art;
}
