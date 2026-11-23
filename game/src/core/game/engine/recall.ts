/**
 * Spaced recall (see ../docs/architecture/game-code-implementation/level-design.md): a level of a path game is half new
 * material for the current step and half reminders of what the previous steps
 * taught, so nothing is learned once and then forgotten.
 *
 * Pure and free of `@/` imports so it runs under plain `node --test`.
 */

/** How many steps back a level reaches for its reminders. */
export const RECALL_WINDOW = 5;
/** Share of a level given to the current step's own material. */
export const FRESH_SHARE = 0.5;

/** The earlier steps a level at `step` revisits, oldest first. */
export function recallSteps(step: number, window: number = RECALL_WINDOW): number[] {
  const steps: number[] = [];
  for (let s = Math.max(1, step - window); s < step; s += 1) steps.push(s);
  return steps;
}

/**
 * The reminders of a level, one from each earlier step in turn (`docs/games/implemented/ПРАВИЛА_ІГОР.md`, rule 1):
 * `byStep` holds each step's candidates, the nearest step first; the result takes the first of every step, then the
 * second of every step, and so on — so the five reminders of a level come from five different steps, never several
 * from one. A question met already is skipped without breaking the turn. A level with fewer reminder places than
 * steps behind it (`slots`) starts the round at a random step, so from play to play every step comes round.
 */
export function oneFromEach<T>(byStep: readonly (readonly T[])[], keyOf: (task: T) => string, slots = Infinity, random: () => number = Math.random): T[] {
  const lists = byStep.filter((list) => list.length > 0);
  const start = slots < lists.length ? Math.floor(random() * lists.length) : 0;
  const turn = [...lists.slice(start), ...lists.slice(0, start)];
  const seen = new Set<string>();
  const at = turn.map(() => 0);
  const out: T[] = [];
  for (let progress = true; progress; ) {
    progress = false;
    turn.forEach((list, i) => {
      while (at[i] < list.length) {
        const task = list[at[i]];
        at[i] += 1;
        const key = keyOf(task);
        if (seen.has(key)) continue;
        seen.add(key);
        out.push(task);
        progress = true;
        break;
      }
    });
  }
  return out;
}

/**
 * Builds one level from two already-shuffled lists: `fresh` (the current
 * step's tasks) and `recall` (earlier steps', most relevant first). Takes half
 * of each; when one side runs short the other fills in, so a level only
 * shrinks when the game truly has nothing more to ask. A question never
 * appears twice, and the two kinds alternate, starting with a new one.
 */
export function composeLevel<T>(fresh: readonly T[], recall: readonly T[], count: number, keyOf: (task: T) => string): T[] {
  const seen = new Set<string>();
  const unique = (list: readonly T[]) =>
    list.filter((task) => {
      const key = keyOf(task);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  const news = unique(fresh);
  const olds = unique(recall);

  const wantFresh = Math.ceil(count * FRESH_SHARE);
  const takeOld = Math.min(olds.length, Math.max(count - wantFresh, count - news.length));
  const takeNew = Math.min(news.length, count - takeOld);

  const level: T[] = [];
  for (let i = 0; i < Math.max(takeNew, takeOld); i += 1) {
    if (i < takeNew) level.push(news[i]);
    if (i < takeOld) level.push(olds[i]);
  }
  return level;
}
