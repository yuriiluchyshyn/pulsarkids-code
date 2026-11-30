import type { QualityRow, TaskCounts } from '../../account/api/client.ts';

/** What a task counts for, by the mistakes made in it: none — done at once; else a first one, and those after it. */
export function countsOf(mistakes: number): TaskCounts {
  return { atOnce: mistakes === 0 ? 1 : 0, firstMistakes: mistakes > 0 ? 1 : 0, repeatMistakes: Math.max(0, mistakes - 1) };
}

export function added(a: TaskCounts, b: TaskCounts): TaskCounts {
  return { atOnce: a.atOnce + b.atOnce, firstMistakes: a.firstMistakes + b.firstMistakes, repeatMistakes: a.repeatMistakes + b.repeatMistakes };
}

export const NOTHING: TaskCounts = { atOnce: 0, firstMistakes: 0, repeatMistakes: 0 };

/** The weeks of each game together, the game with the most mistakes first. */
export function sumByGame(rows: QualityRow[]): (TaskCounts & { game: string })[] {
  const byGame = new Map<string, TaskCounts>();
  for (const row of rows) byGame.set(row.game, added(byGame.get(row.game) ?? NOTHING, row));
  const mistakes = (counts: TaskCounts) => counts.firstMistakes + counts.repeatMistakes;
  return [...byGame].map(([game, counts]) => ({ game, ...counts })).sort((a, b) => mistakes(b) - mistakes(a));
}

export const totalOf = (games: TaskCounts[]): TaskCounts => games.reduce(added, NOTHING);
