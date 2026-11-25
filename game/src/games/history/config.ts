import { Mechanics } from '@/core/game/kernel/mechanics';
import { V4_RELEASE, type GameCard, type SubjectDef } from '../shared/templateModule';
import { historyTexts } from './grammar';
import { HOME_COUNTRIES, homeFigures, homeInventions, worldFigures, worldInventions } from './tasks';
import TEXTS from '@/locales/app/uk/games/history.json';

const J = TEXTS.config;

/** The sets the hub and the cabinet show the games in: the world, and the child's own country. */
const WORLD = { id: 'world', icon: '🌍', label: J.GROUPS.world };
const HOME = { id: 'home', icon: '🏠', label: J.GROUPS.home };

/** The subject as the hub shows it. */
export const SUBJECT: SubjectDef = {
  id: 'history',
  texts: { en: historyTexts('en').cards, pl: historyTexts('pl').cards },
  title: J.SUBJECT.title,
  description: J.SUBJECT.description,
  icon: '🏛️',
  accent: '#f59e0b',
};

/**
 * The games of this subject — their catalog cards, in the order the hub lists
 * them. How each game makes its tasks lives in `tasks.ts` under the same id.
 */
export const GAMES: GameCard[] = [
  {
    id: 'dinosaurs',
    langs: historyTexts.langs,
    gameId: 'hist_dino_diet',
    label: J.GAMES.dinosaurs.label,
    icon: '🦖',
    blurb: J.GAMES.dinosaurs.blurb,
    intro: J.GAMES.dinosaurs.intro,
    // No difficulty to grow here — open play, unlimited replays.
    progression: 'free',
    difficulty: 1,
    publishDate: V4_RELEASE,
    tasksPerLevel: 6,
    mechanics: Mechanics.SorterBins,
    group: WORLD,
    hasText: true,
  },
  {
    id: 'epochs',
    langs: historyTexts.langs,
    gameId: 'hist_time_machine',
    label: J.GAMES.epochs.label,
    icon: '⏳',
    blurb: J.GAMES.epochs.blurb,
    intro: J.GAMES.epochs.intro,
    // Random tasks from a big pool: nothing here gets "harder", so free play.
    progression: 'free',
    difficulty: 2,
    publishDate: V4_RELEASE,
    tasksPerLevel: 6,
    mechanics: [Mechanics.ChronoSequence, Mechanics.GridChoice, Mechanics.SorterBins],
    group: WORLD,
    hasText: true,
  },
  {
    id: 'world_figures',
    langs: historyTexts.langs,
    gameId: 'hist_world_figures',
    label: J.GAMES.world_figures.label,
    icon: '🌟',
    blurb: J.GAMES.world_figures.blurb,
    intro: J.GAMES.world_figures.intro,
    steps: worldFigures.steps,
    stepsFor: worldFigures.stepsFor,
    difficulty: 2,
    publishDate: V4_RELEASE,
    tasksPerLevel: 10,
    mechanics: [Mechanics.GridChoice, Mechanics.TilePuzzle, Mechanics.MysteryCase, Mechanics.DragMatch, Mechanics.ChronoSequence],
    hintAnswersLeft: 4,
    group: WORLD,
    hasText: true,
  },
  {
    id: 'inventions',
    langs: historyTexts.langs,
    gameId: 'hist_world_inventions',
    label: J.GAMES.inventions.label,
    icon: '💡',
    blurb: J.GAMES.inventions.blurb,
    intro: J.GAMES.inventions.intro,
    steps: worldInventions.steps,
    stepsFor: worldInventions.stepsFor,
    difficulty: 2,
    publishDate: V4_RELEASE,
    tasksPerLevel: 10,
    mechanics: [Mechanics.GridChoice, Mechanics.TilePuzzle, Mechanics.MysteryCase, Mechanics.DragMatch, Mechanics.ChronoSequence, Mechanics.SorterBins],
    hintAnswersLeft: 4,
    group: WORLD,
    hasText: true,
  },
  // The child's own country (`docs/architecture/child-country-game-filtering.md`): one card each, named for the
  // country and made of its people or inventions; a child of a country without them does not see it.
  {
    id: 'home_figures',
    langs: historyTexts.langs,
    gameId: 'hist_home_figures',
    label: J.GAMES.home_figures.label,
    countryTitle: J.GAMES.home_figures.countryTitle,
    countries: HOME_COUNTRIES,
    icon: '🏠',
    blurb: J.GAMES.home_figures.blurb,
    intro: J.GAMES.home_figures.intro,
    steps: homeFigures.steps,
    stepsFor: homeFigures.stepsFor,
    difficulty: 2,
    publishDate: V4_RELEASE,
    tasksPerLevel: 10,
    mechanics: [Mechanics.GridChoice, Mechanics.TilePuzzle, Mechanics.MysteryCase, Mechanics.DragMatch, Mechanics.ChronoSequence, Mechanics.SorterBins],
    hintAnswersLeft: 4,
    group: HOME,
    hasText: true,
  },
  {
    id: 'home_inventions',
    langs: historyTexts.langs,
    gameId: 'hist_home_inventions',
    label: J.GAMES.home_inventions.label,
    countryTitle: J.GAMES.home_inventions.countryTitle,
    countries: HOME_COUNTRIES,
    icon: '🛠️',
    blurb: J.GAMES.home_inventions.blurb,
    intro: J.GAMES.home_inventions.intro,
    steps: homeInventions.steps,
    stepsFor: homeInventions.stepsFor,
    difficulty: 2,
    publishDate: V4_RELEASE,
    tasksPerLevel: 10,
    mechanics: [Mechanics.GridChoice, Mechanics.TilePuzzle, Mechanics.MysteryCase, Mechanics.DragMatch, Mechanics.ChronoSequence, Mechanics.SorterBins],
    hintAnswersLeft: 4,
    group: HOME,
    hasText: true,
  },
];
