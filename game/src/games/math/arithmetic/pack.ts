/**
 * A level of an arithmetic game from its pack: the five sums new at the step, and five that remind of the five steps
 * before it — never the same sums again, but their twins (`side`): the same kind of sum with other numbers
 * (`Docs/games/not_implemented/арифметика/README.md`, «Рівень: 5 нових + 5 бічних»).
 *
 * Pure and free of `@/` imports so it runs under `node --test`.
 */
import type { PackArithmetic } from '../../../core/game/content/pack.ts';
import { recallSteps } from '../../../core/game/engine/recall.ts';

/** A sum of a pack with where it belongs. */
export interface PackRow {
  level: number;
  role: 'new' | 'side';
  /** What the level teaches (`int-carry`, `neg-10` …). */
  cat: string;
  /** `27 + 15` in the pack's notation (`number.ts`). */
  expr: string;
  /** Its answer in the same notation. */
  answer: string;
}

export interface CompiledPack {
  steps: number;
  /** The levels where an intro begins. */
  intros: number[];
  /** By level − 1. */
  news: PackRow[][];
  sides: PackRow[][];
}

const rowOf = (raw: string, level: number, role: PackRow['role'], cat: string): PackRow => {
  const at = raw.indexOf('|');
  return { level, role, cat, expr: raw.slice(0, at), answer: raw.slice(at + 1) };
};

export function compile(pack: PackArithmetic): CompiledPack {
  return {
    steps: pack.steps,
    intros: pack.intros,
    news: pack.levels.map((l, i) => l.new.map((raw) => rowOf(raw, i + 1, 'new', l.cat))),
    sides: pack.levels.map((l, i) => l.side.map((raw) => rowOf(raw, i + 1, 'side', l.cat))),
  };
}

const shuffled = <T,>(list: readonly T[], random: () => number): T[] => {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};

/** The step as a level of the pack (a path that grew or shrank between releases keeps playing). */
export const levelAt = (pack: CompiledPack, step: number): number => Math.max(1, Math.min(pack.steps, Math.round(step)));

/**
 * The reminders of a step: twins of the sums of the steps just behind it, one from each level, the newest first;
 * when fewer than `count` steps are behind (the first five levels), the round goes on, a second twin from each.
 * The first level has nothing behind it and reminds of itself.
 */
export function sidesFor(pack: CompiledPack, step: number, count: number, random: () => number = Math.random): PackRow[] {
  const level = levelAt(pack, step);
  const behind = recallSteps(level).reverse();
  if (behind.length === 0) return shuffled(pack.sides[level - 1], random).slice(0, count);
  const pools = behind.map((s) => shuffled(pack.sides[s - 1], random));
  const out: PackRow[] = [];
  for (let round = 0; out.length < count && round < 5; round += 1) {
    for (const pool of pools) {
      if (out.length < count && pool[round]) out.push(pool[round]);
    }
  }
  return shuffled(out, random);
}

/** A whole level: its five new sums, in the order of the pack (easier first), and its reminders. */
export function drawLevel(pack: CompiledPack, step: number, count: number, random: () => number = Math.random): { news: PackRow[]; sides: PackRow[] } {
  const level = levelAt(pack, step);
  return { news: pack.news[level - 1], sides: sidesFor(pack, level, Math.max(0, count - pack.news[level - 1].length), random) };
}

/** One more sum for a level that grew (a task missed twice, a child who waited): any sum of the step or of the steps behind it. */
export function extraRows(pack: CompiledPack, step: number, random: () => number = Math.random): PackRow[] {
  const level = levelAt(pack, step);
  const pool = [...pack.news[level - 1], ...pack.sides[level - 1], ...recallSteps(level).flatMap((s) => pack.sides[s - 1])];
  return shuffled(pool, random);
}
