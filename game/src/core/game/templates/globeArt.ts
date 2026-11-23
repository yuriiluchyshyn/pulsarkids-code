import { inRing, type GlobeWater, type LonLat } from './globeMath';

/**
 * The drawing of the globe of «Водойми»: the land, its relief (mountain ranges and plateaus) and every water of the
 * game, made by `docs/games/implemented/моря_та_океани/build/geometry.py` from Natural Earth. About 300 KB, so it is
 * loaded only when a globe is first shown, and once.
 */
export interface GlobeArt {
  /** The land that is not under ice. */
  land: LonLat[][];
  /** The ice caps — Antarctica and its islands, Greenland: drawn white, with no relief of their own. */
  ice: LonLat[][];
  relief: { mountains: LonLat[][]; plateaus: LonLat[][] };
  waters: Record<string, GlobeWater>;
}

/** A ring of land under ice: all of it south of 60° S, or Greenland (the big island between 75° W and 10° W north of 59° N). */
export function isIce(ring: readonly LonLat[]): boolean {
  let south = -90;
  let [w, e, s] = [180, -180, 90];
  for (const [lon, lat] of ring) {
    south = Math.max(south, lat);
    w = Math.min(w, lon);
    e = Math.max(e, lon);
    s = Math.min(s, lat);
  }
  return south < -60 || (ring.length > 100 && w > -75 && e < -10 && s > 59);
}

/** Splits the land into land and ice, and drops the relief that lies on the ice. */
export function withIce(land: LonLat[][], relief: GlobeArt['relief']): Pick<GlobeArt, 'land' | 'ice' | 'relief'> {
  const ice = land.filter(isIce);
  const bare = (r: LonLat[]) => !r.every(([, lat]) => lat < -60) && !ice.some((i) => r.some((p) => inRing(p, i)));
  return { land: land.filter((r) => !isIce(r)), ice, relief: { mountains: relief.mountains.filter(bare), plateaus: relief.plateaus.filter(bare) } };
}

let art: Promise<GlobeArt> | null = null;

export function loadGlobeArt(): Promise<GlobeArt> {
  art ??= Promise.all([import('./globeArt/land.json'), import('./globeArt/relief.json'), import('./globeArt/water.json')]).then(([land, relief, water]) => ({
    ...withIce((land.default as { rings: LonLat[][] }).rings, relief.default as unknown as GlobeArt['relief']),
    waters: water.default as unknown as Record<string, GlobeWater>,
  }));
  return art;
}
