import type { SubCategory } from '@/core/game/kernel/types';
import { contentStepFor, pathLengthFor } from '@/core/game/engine/recall';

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

/** What a path's length is read from: the game's steps, and its steps by the child's country where they differ. */
type PathShape = Pick<SubCategory, 'steps' | 'stepsFor' | 'progression'>;
/** The child's country as the games know it: lower case, or undefined when none is known. */
type Country = string | null | undefined;

/**
 * Learning steps of an adventure as its content has them (`SubCategory.stepsFor` for the child's country, else
 * `SubCategory.steps`): what its task generators know. `country` is the child's (`childCountryOf` in the store).
 */
export function contentSteps(sub: PathShape, country?: Country): number {
  if (sub.progression === 'free') return 1;
  const code = country ? country.toLowerCase() : undefined;
  return Math.max(1, sub.stepsFor?.(code) ?? sub.steps ?? DEFAULT_STEPS);
}

/**
 * Levels of an adventure's path: its learning steps with a checkpoint after every four (`core/game/engine/recall`,
 * `docs/architecture/checkpoint-review-levels.md`) — 200 learning steps are 250 levels. A free-play game has no
 * ladder — one "step". Every step stored, shown or handed around outside the task generators is a level of this path.
 * A game whose content differs by country has a path of its own for each (`stepsFor`): pass the child's country.
 */
export function subSteps(sub: PathShape, country?: Country): number {
  if (sub.progression === 'free') return 1;
  return pathLengthFor(contentSteps(sub, country));
}

/** The learning step a level of the path plays (what `pool`, `generateTask` and `introFor` are given). */
export function taskStepOf(sub: PathShape, step: number, country?: Country): number {
  if (sub.progression === 'free') return step;
  return Math.min(contentSteps(sub, country), contentStepFor(step));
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

/**
 * How much of the path is walked, 0…1: the steps passed out of all of them; the whole path walked — 1.
 * Drawn as the small bar under a game's card in the hub (`TaskCard`).
 */
export function pathShare(progress: Readonly<Record<string, number>>, moduleId: string, subCategoryId: string, totalSteps: number): number {
  if (totalSteps <= 0) return 0;
  if (progress[doneKey(moduleId, subCategoryId)]) return 1;
  return Math.min(1, Math.max(0, (reachedStep(progress, moduleId, subCategoryId) - 1) / totalSteps));
}

export function clampStep(step: number, max: number = MAX_STEPS): number {
  return Math.min(max, Math.max(1, Math.round(step || 1)));
}

/**
 * Marks a save whose path steps are levels of a path with checkpoints (every fifth level, since 25 November 2026).
 * A save without it counted learning steps; the store moves them once (`withCheckpoints` in `useGameStore`).
 */
export const CHECKPOINTS_KEY = 'path:checkpoints';
