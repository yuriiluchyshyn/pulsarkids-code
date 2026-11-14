import type { SubCategory } from '@/core/game/kernel/types';

/**
 * The learning "path" — a Duolingo-style ladder of difficulty steps. Each
 * adventure (sub-category) can define its own number of steps; the current step
 * is the difficulty coefficient handed to a module's task generator, so one
 * mechanic scales smoothly from easiest to "mega-hard".
 */

/** Fallback length when an adventure doesn't specify its own. */
export const DEFAULT_STEPS = 30;

/** Absolute ceiling (used to clamp parent-entered milestone steps). */
export const MAX_STEPS = 300;

/** Steps for a given adventure. A free-play game has no ladder — one "step". */
export function subSteps(sub: Pick<SubCategory, 'steps' | 'progression'>): number {
  if (sub.progression === 'free') return 1;
  return sub.steps ?? DEFAULT_STEPS;
}

/** Storage key for a sub-category's path progress. */
export function pathKey(moduleId: string, subCategoryId: string): string {
  return `${moduleId}:${subCategoryId}`;
}

/**
 * Storage key of «the whole path is walked»: set once the last step's level is
 * finished. From then on the last step plays the endless mode — tasks of every
 * step, shuffled (`useGameSession`, `TRS` 1.2) — and the path never just ends.
 */
export function doneKey(moduleId: string, subCategoryId: string): string {
  return `${pathKey(moduleId, subCategoryId)}#done`;
}

/** The path is walked to its end, and its last step plays the endless mode. */
export function pathDone(progress: Record<string, number>, moduleId: string, subCategoryId: string): boolean {
  return (progress[doneKey(moduleId, subCategoryId)] ?? 0) > 0;
}

/**
 * Storage key of the furthest step of a path ever reached. The frontier itself
 * can go back (a parent sets the step lower in the cabinet); this never does.
 * A key or a resident of a step below it was already handed out, so walking
 * that step again — after a parent moved the frontier back — brings neither again.
 */
export function bestKey(moduleId: string, subCategoryId: string): string {
  return `${pathKey(moduleId, subCategoryId)}#best`;
}

/** The furthest step ever reached on a path: the frontier, or further if it was moved back. */
export function reachedStep(progress: Readonly<Record<string, number>>, moduleId: string, subCategoryId: string): number {
  return Math.max(progress[pathKey(moduleId, subCategoryId)] ?? 1, progress[bestKey(moduleId, subCategoryId)] ?? 0);
}

export function clampStep(step: number, max: number = MAX_STEPS): number {
  return Math.min(max, Math.max(1, Math.round(step || 1)));
}
