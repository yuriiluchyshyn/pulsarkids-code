import { FACTS } from './facts.en.ts';
import type { WorldWords } from './types.ts';
import J from '../../../../locales/app/en/world.json' with { type: 'json' };

/** «Мій світ» in English. Facts keep the order of the Ukrainian ones; stations are keyed by id. */
export const en: WorldWords = {
  planets: J.planets,
  galaxy: J.galaxy,
  spaceport: J.spaceport,
  facts: FACTS,
  stations: J.stations,
};
