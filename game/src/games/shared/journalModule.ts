import { moduleRegistry } from '@/core/game/kernel/ModuleRegistry';
import type { LearningModule, SubCategory } from '@/core/game/kernel/types';
import type { JournalGame } from '@/core/game/journal/types';
import type { SubjectDef } from './templateModule';

/** A journal game's card: a game card with its journal, always free play (no path). */
export type JournalCard = Omit<SubCategory, 'progression' | 'steps' | 'journal'> & { journal: JournalGame };

/** Nothing to show: a journal game never reaches the task shell (`GamePage` opens the journal screen). */
function NoBoard(): null {
  return null;
}

/**
 * Registers a subject whose games are journals (`core/game/journal`): the child notes what
 * they see each day. It brings no screens either — every journal plays on the shared
 * journal screen (`components/journal`). The task half of the plugin contract is there only
 * to keep the contract whole: no task is ever asked of it.
 */
export function defineJournalSubject(subject: SubjectDef, games: JournalCard[]): LearningModule {
  const module: LearningModule = {
    ...subject,
    subCategories: games.map((game) => ({ ...game, progression: 'free' })),
    generateTask: (config) => {
      throw new Error(`${subject.id}:${config.subCategoryId} is a journal — it has no tasks`);
    },
    GameView: NoBoard,
    // The admin summary counts tasks: a journal has none.
    tasksAt: () => 0,
    getIntro: (subId, _theme, _step, lang) => (lang && subject.texts?.[lang]?.games[subId]?.intro) ?? games.find((g) => g.id === subId)?.intro,
  };
  moduleRegistry.register(module);
  return module;
}
