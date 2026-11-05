import { defineJournalSubject } from '../shared/journalModule';
import { GAMES, SUBJECT } from './config';

/** «Спостереження»: what the child sees with their own eyes, a day at a time. */
export const observationModule = defineJournalSubject(SUBJECT, GAMES);
