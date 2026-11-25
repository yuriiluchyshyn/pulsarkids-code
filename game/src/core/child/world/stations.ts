import type { LangCode } from '../../language/types.ts';
import { worldWords } from './words/index.ts';
import { planetConfig, planetIdOf } from './planetWorlds.ts';
import type { StationGlyph } from './galaxies/index.ts';
import type { WorldPlanetId } from './world.ts';
import TEXTS from '../../../locales/app/uk/world.json' with { type: 'json' };

export type { StationGlyph } from './galaxies/index.ts';

const J = TEXTS.stations;

/** The key of knowledge as it is drawn, and its count forms («5 ключів»). */
export const KEY = '🗝️';
export const KEY_COUNTED: [string, string, string] = [J.KEY_COUNTED[0], J.KEY_COUNTED[1], J.KEY_COUNTED[2]];

export interface StationDef {
  id: string;
  name: string;
  glyph: StationGlyph;
  /** The planet whose style the station is drawn in. */
  planet: WorldPlanetId;
  /** What the station is for — read out when the child taps it. */
  about: string;
}

type StationWords = Readonly<Record<string, Readonly<Record<string, { name: string; about: string }>>>>;
const UK_STATIONS = J.STATIONS as unknown as StationWords;

/**
 * The stations of knowledge of a planet (1-based; clamped), named in `lang`
 * (Ukrainian when none is asked for). Which stations stand on a planet, their
 * emblems and what they cost is the galaxy's config (`galaxies/milkyWay.ts`):
 * every planet has its OWN, told in the spirit of that planet (ice and
 * Shakespeare on Uranus, rovers and volcanoes on Mars). A station's id is what
 * the child's save remembers, so what a child has opened is kept whatever a
 * station is called; names are keyed by it in `world.json`.
 *
 * They are deliberately NOT derived from the game catalog — a new game or a
 * whole new galaxy of games adds ways to earn keys, never a station.
 */
export function stationsOf(planet: number, lang?: LangCode): StationDef[] {
  const id = planetIdOf(planet);
  const words = worldWords(lang)?.stations[id];
  return planetConfig(planet).stations.map((s) => {
    const uk = UK_STATIONS[id]?.[s.id];
    return { id: s.id, name: words?.[s.id]?.name ?? uk?.name ?? s.id, glyph: s.shape, planet: id, about: words?.[s.id]?.about ?? uk?.about ?? '' };
  });
}
