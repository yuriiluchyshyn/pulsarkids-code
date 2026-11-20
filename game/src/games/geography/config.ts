import { Mechanics } from '@/core/game/kernel/mechanics';
import { V4_RELEASE, type GameCard, type SubjectDef } from '../shared/templateModule';
import { COUNTRIES } from './content/countries';
import { FLAG_EXPERT_FROM, FLAG_STEPS, PUZZLE_STEPS, BIOME_STEPS, OCEAN_STEPS, CAPITALS, CAPITAL_STEPS, ZONE_ANIMALS } from './tasks';
import { geographyTexts } from './grammar';
import { fill } from '@/core/language/fill';
import TEXTS from '@/locales/app/uk/games/geography.json';

const J = TEXTS.config;

/** The subject as the hub shows it. */
export const SUBJECT: SubjectDef = {
  id: 'geography',
  texts: { en: geographyTexts('en').cards, pl: geographyTexts('pl').cards },
  title: J.SUBJECT.title,
  description: J.SUBJECT.description,
  icon: '🌍',
  accent: '#0ea5e9',
};

/**
 * The games of this subject — their catalog cards, in the order the hub lists
 * them. How each game makes its tasks lives in `tasks.ts` under the same id.
 */
export const GAMES: GameCard[] = [
  {
    id: 'flags',
    langs: geographyTexts.langs,
    gameId: 'geo_flags_quiz',
    label: J.GAMES.flags.label,
    icon: '🚩',
    blurb: fill(J.GAMES.flags.blurb, { length: COUNTRIES.length }),
    intro: J.GAMES.flags.intro,
    introFor: (step, lang) => {
      if (step === 1) return geographyTexts(lang ?? 'uk').flags.introFirst;
      if (step === FLAG_EXPERT_FROM) return geographyTexts(lang ?? 'uk').flags.introExpert;
      return undefined;
    },
    // Six flags on the first step, one more on every next, best-known first; the last steps are look-alike flags
    // (PRD & Game Spec v2.5 §8). A flag found three times in a row on three steps is also asked the other way round.
    steps: FLAG_STEPS,
    difficulty: [1, 2],
    publishDate: V4_RELEASE,
    tasksPerLevel: 10,
    mechanics: Mechanics.GridChoice,
    // The names of the countries, asked the other way round, carry a speaker each.
    hasText: true,
  },
  {
    id: 'continents',
    langs: geographyTexts.langs,
    gameId: 'geo_continent_puzzle',
    label: J.GAMES.continents.label,
    icon: '🗺️',
    blurb: J.GAMES.continents.blurb,
    intro: J.GAMES.continents.intro,
    // The content pack «Склади Карту» (`content/continents.ts`): 50 steps, 300 maps.
    steps: PUZZLE_STEPS,
    difficulty: [1, 3],
    publishDate: V4_RELEASE,
    tasksPerLevel: 10,
    mechanics: Mechanics.MapOutlinePuzzle,
    hasText: true,
  },
  {
    id: 'biomes',
    langs: geographyTexts.langs,
    gameId: 'geo_biomes_sorter',
    label: J.GAMES.biomes.label,
    icon: '🐧',
    blurb: fill(J.GAMES.biomes.blurb, { length: ZONE_ANIMALS.length }),
    intro: J.GAMES.biomes.intro,
    steps: BIOME_STEPS,
    difficulty: [1, 2],
    publishDate: V4_RELEASE,
    tasksPerLevel: 10,
    mechanics: [Mechanics.SorterBins, Mechanics.GridChoice],
    hasText: true,
  },
  {
    id: 'oceans',
    langs: geographyTexts.langs,
    gameId: 'geo_oceans',
    label: J.GAMES.oceans.label,
    icon: '⛵',
    blurb: J.GAMES.oceans.blurb,
    intro: J.GAMES.oceans.intro,
    // 200 steps on the 3D globe (CR v5.6 §4, pack `Docs/games/implemented/моря_та_океани/`).
    steps: OCEAN_STEPS,
    difficulty: [2, 3],
    publishDate: V4_RELEASE,
    tasksPerLevel: 10,
    mechanics: Mechanics.GlobeExplorer,
    hasText: true,
  },
  {
    id: 'capitals',
    langs: geographyTexts.langs,
    gameId: 'geo_capitals',
    label: J.GAMES.capitals.label,
    icon: '🏛️',
    blurb: fill(J.GAMES.capitals.blurb, { length: CAPITALS.length }),
    intro: J.GAMES.capitals.intro,
    steps: CAPITAL_STEPS,
    difficulty: [2, 3],
    publishDate: V4_RELEASE,
    tasksPerLevel: 10,
    mechanics: Mechanics.GridChoice,
    hasText: true,
  },
];
