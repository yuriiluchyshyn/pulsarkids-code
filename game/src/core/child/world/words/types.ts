import type { WorldPlanetId } from '../world.ts';
/**
 * The words of «Мій світ» in a language other than Ukrainian. The Ukrainian
 * ones are the content itself (`planetFacts.ts`, `stations.ts`); a language
 * lays its own over them: the n-th fact by position, a station by its id. A story that is the
 * language's own rather than a translation (Kadeniuk / Hermaszewski) is marked
 * `own` at the same place in every language (`core/language/marks.ts`).
 *
 * Free of `@/` imports: the world is counted under `node --test`.
 */
export interface WorldWords {
  planets: Record<WorldPlanetId, string>;
  galaxy: string;
  spaceport: string;
  facts: Record<WorldPlanetId, readonly string[]>;
  /** The stations of a planet by id (`galaxies/`): what it is called and what it is for. */
  stations: Readonly<Record<string, Readonly<Record<string, { name: string; about: string }>>>>;
}
