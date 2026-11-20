/**
 * Streaks — an answer known well enough to be asked the other way round.
 *
 * A game marks a task with `TaskInstance.streak` (an id of what it asks: `flag:ua`). Every time the child answers
 * such a task right the FIRST time, on a path step other than the one of the last such answer, its streak grows by
 * one; a mistake on it puts the streak back to nothing. From `STREAK_UNLOCK` on the streak is reached for good:
 * a later mistake never takes it away (zero aggression), and the game may ask the harder task too — «Вгадай прапор»
 * asks for the country of a flag once its flag was found three times in a row on three different steps
 * (PRD & Game Spec v2.5 §5).
 *
 * Kept per child in `progress` under `streakKey(…)`, synced with the save like `#cue:` and `#plays` (no schema
 * change). The value packs the streak and the step of its last answer: `count * STEP_SPAN + lastStep`; a streak put
 * back to nothing is `NO_STEP` alone (the server never stores a 0). Pure and React-free: tested on plain Node.
 */

/** Right answers in a row, on different steps, after which a streak is reached for good. */
export const STREAK_UNLOCK = 3;
/** Above every real path step: a streak put back to nothing remembers no step. */
const NO_STEP = 9999;
const STEP_SPAN = 10000;
/** The count stops here: more is not "better known". */
const COUNT_CAP = 9;

/** Where a streak lives in the child's `progress` map. */
export function streakKey(moduleId: string, subCategoryId: string, streak: string): string {
  return `${moduleId}:${subCategoryId}#streak:${streak}`;
}

/** The streak's count and the step of its last right answer (`null`: none since it was put back). */
export function readStreak(value: number | undefined): { count: number; last: number | null } {
  if (!value || value < 0) return { count: 0, last: null };
  const count = Math.floor(value / STEP_SPAN);
  const last = value % STEP_SPAN;
  return { count, last: last === NO_STEP || last === 0 ? null : last };
}

const pack = (count: number, last: number | null) => count * STEP_SPAN + (last ?? NO_STEP);

/** Whether a streak is reached for good. */
export const streakReached = (value: number | undefined): boolean => readStreak(value).count >= STREAK_UNLOCK;

/**
 * The value after one answer to a streak task at `step`: `clean` — right the first time. `null`: nothing to write
 * (the same step again, or a slip on a streak that was nothing anyway or is already reached).
 */
export function nextStreak(value: number | undefined, answer: { clean: boolean; step: number }): number | null {
  const { count, last } = readStreak(value);
  if (!answer.clean) {
    if (count >= STREAK_UNLOCK || (count === 0 && last === null)) return null;
    return pack(0, null);
  }
  if (last === answer.step) return null;
  return pack(Math.min(COUNT_CAP, count + 1), answer.step);
}

/** Every streak of one game, by the id the game gave it: its count. What `TaskConfig.streaks` carries. */
export function streaksOf(progress: Readonly<Record<string, number>>, moduleId: string, subCategoryId: string): Record<string, number> {
  const prefix = streakKey(moduleId, subCategoryId, '');
  const out: Record<string, number> = {};
  for (const [key, value] of Object.entries(progress)) if (key.startsWith(prefix)) out[key.slice(prefix.length)] = readStreak(value).count;
  return out;
}
