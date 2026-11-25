/**
 * The galaxies of the child's world. Today the child travels one — the Milky
 * Way; a new galaxy is a new config file here (same shape, `types.ts`) and
 * its names in `locales/app/<lang>/world.json`.
 */
import { MILKY_WAY } from './milkyWay.ts';

export type {
  BuildingShape,
  CreatureLook,
  DecorShape,
  GalaxyConfig,
  PlanetConfig,
  ResidentKind,
  Reward,
  StationGlyph,
} from './types.ts';
export { MILKY_WAY } from './milkyWay.ts';

/** The galaxy the child travels now: the world's rules read everything from it. */
export const GALAXY = MILKY_WAY;
