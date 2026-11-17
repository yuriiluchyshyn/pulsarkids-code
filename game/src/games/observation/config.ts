import { Mechanics } from '@/core/game/kernel/mechanics';
import type { SubjectDef } from '../shared/templateModule';
import type { JournalCard } from '../shared/journalModule';
import { observationTexts } from './grammar';
import { weatherJournal } from './weather/game';
import TEXTS from '@/locales/app/uk/games/observation.json';

const J = TEXTS.config;

/** When «Спостереження» opened (drives the 60-day "NEW" badge). */
export const RELEASE = '2026-11-05T00:00:00Z';

/** The subject as the hub shows it. */
export const SUBJECT: SubjectDef = {
  texts: { en: observationTexts('en').cards, pl: observationTexts('pl').cards },
  id: 'observation',
  title: J.SUBJECT.title,
  description: J.SUBJECT.description,
  icon: '🔍',
  accent: '#0ea5e9',
};

/**
 * The games of this subject, in the order the hub lists them. Every one is a journal
 * (`core/game/journal`): what it asks and what an entry means is its `journal`.
 */
export const GAMES: JournalCard[] = [
  {
    id: 'weather',
    gameId: 'observation_weather_journal',
    label: J.GAMES.weather.label,
    icon: '🌦️',
    blurb: J.GAMES.weather.blurb,
    intro: J.GAMES.weather.intro,
    langs: observationTexts.langs,
    // Ages 6–10: reading a clock with hands and a thermometer is for school age.
    difficulty: [2, 3],
    publishDate: RELEASE,
    // The contract asks for it; a journal has no levels, so nothing reads it.
    tasksPerLevel: 6,
    mechanics: Mechanics.Journal,
    hasText: true,
    journal: weatherJournal,
  },
];
