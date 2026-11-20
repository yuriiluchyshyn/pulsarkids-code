import { defineSubject } from '../shared/templateModule';
import { GAMES, PACKS, SUBJECT } from './config';
import { languageTasks } from './tasks';
import { WORD_SEARCH, wordSearchTasks } from './wordSearch';
import { READING, READING_LANGS, readingTasks } from './reading';

export const languageModule = defineSubject(SUBJECT, GAMES, Object.assign({}, ...PACKS.map(languageTasks), ...PACKS.map((pack) => ({ [`${pack.prefix}${WORD_SEARCH}`]: wordSearchTasks(pack) })), ...PACKS.filter((pack) => READING_LANGS.includes(pack.lang)).map((pack) => ({ [`${pack.prefix}${READING}`]: readingTasks(pack) }))));
