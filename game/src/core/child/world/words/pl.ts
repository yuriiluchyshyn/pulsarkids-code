import { FACTS } from './facts.pl.ts';
import type { WorldWords } from './types.ts';
import J from '../../../../locales/app/pl/world.json' with { type: 'json' };

/** «Мій світ» in Polish. Facts keep the order of the Ukrainian ones; stations are keyed by id. */
export const pl: WorldWords = {
  planets: J.planets,
  galaxy: J.galaxy,
  spaceport: J.spaceport,
  facts: FACTS,
  stations: J.stations,
};
