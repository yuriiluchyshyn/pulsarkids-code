import { moduleRegistry } from '@/core/game/kernel/ModuleRegistry';
import { isFreePlay, isJournal } from '@/core/game/kernel/gameConfig';
import { pathKey, reachedStep, subSteps } from '@/core/child/progress/path';
import { playsKey } from '@/core/child/progress/plays';
import { KEY_CREDIT_KEY, keyBalance, keysEarned, type GameProgress } from './world';

/**
 * How far the child is in every game of the catalog — what the world's rules are fed with. `country` is the child's
 * (`childCountryOf`): a game whose content differs by country has the path of the child's country, so its keys and
 * residents lie where «Мій шлях» shows them.
 */
export function gamesProgress(progress: Record<string, number>, country?: string): GameProgress[] {
  // Observations (journal games) are not games played: they bring artifacts, never keys of knowledge.
  return moduleRegistry.getAll().flatMap((module) =>
    module.subCategories.filter((sub) => !isJournal(sub)).map((sub) => ({
      id: pathKey(module.id, sub.id),
      free: isFreePlay(sub),
      steps: subSteps(sub, country),
      // The furthest step ever reached: a key once picked up stays picked up, even if the frontier was moved back.
      step: pathKey(module.id, sub.id) in progress ? reachedStep(progress, module.id, sub.id) : 0,
      plays: progress[playsKey(module.id, sub.id)] ?? 0,
    })),
  );
}

/** Every key the child has: earned in the games by the current rules, plus the credit of keys spent under older ones. */
export function keysEarnedOf(progress: Record<string, number>, country?: string): number {
  return keysEarned(gamesProgress(progress, country)) + Math.max(0, progress[KEY_CREDIT_KEY] ?? 0);
}

/** Keys of knowledge the child can exchange right now: earned in the games minus spent on stations. */
export function keysOf(progress: Record<string, number>, treasures: readonly string[], country?: string): number {
  return keyBalance(keysEarnedOf(progress, country), treasures);
}
