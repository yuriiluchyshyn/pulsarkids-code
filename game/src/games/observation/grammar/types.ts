import type { ModuleTexts } from '@/core/game/kernel/types';
import type { Band, Item, Note } from '../weather/advice';
import type { Fall, Phase, Sky } from '../weather/weather';

interface Ask {
  ask: string;
  note: string;
}

/** The words of «Погода» in one language (`locales/app/<lang>/games/observation.json` → `weather`). */
export interface WeatherWords {
  steps: { time: Ask; sky: Ask; fall: Ask; temp: Ask };
  /** The part of the morning, under the clock. */
  phase: Record<Phase, string>;
  polar: { night: string; day: string };
  /** A sky's card by day and by night, and how the headline says it. */
  sky: Record<Sky, { label: string; night: string; say: string; sayNight: string }>;
  fall: Record<Fall | 'none', { label: string; say: string }>;
  /** How warm the day is, as «Сьогодні ___». */
  band: Record<Band, string>;
  /** «Сьогодні {band}, {sky}.» / «… , падає {falls}.» */
  headline: string;
  headlineFalls: string;
  /** The word between the last two things that fall. */
  and: string;
  title: string;
  pastTitle: string;
  /** What to wear: its name, and a pool of reasons (one is told, by the day). */
  items: Record<Item, { label: string; why: string[] }>;
  notes: Record<Note, string>;
  stats: Record<'coldest' | 'warmest' | Sky | Fall, string>;
}

/** Everything the Observation galaxy says, in one language. */
export interface ObservationTexts {
  cards?: ModuleTexts;
  weather: WeatherWords;
}
