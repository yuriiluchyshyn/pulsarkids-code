import { Mechanics } from '@/core/game/kernel/mechanics';
import type { TaskConfig, TaskInstance } from '@/core/game/kernel/types';
import type { PackComparison } from '@/core/game/content/pack';
import type { Glyph, GridChoicePayload } from '@/core/game/templates/types';
import { beat } from '@/core/game/hints/script';
import { spoken, written } from '@/core/language/marks';
import { pick, uid } from '@/core/utils/random';
import { rewardForStep } from '../difficulty';
import { mathTexts } from '../grammar';
import type { CompareSign } from '../grammar/types';
import { TASKS } from '../content/compare';

/** The signs in the order the board lays them out. */
const SIGNS: CompareSign[] = ['lt', 'eq', 'gt', 'gte', 'lte'];
const GLYPH: Record<CompareSign, string> = { lt: '<', eq: '=', gt: '>', gte: '≥', lte: '≤' };
/** Which signs are true of two sides that compare as 1 (more), 0 (equal) or −1 (less). */
const TRUE_OF: Record<PackComparison['rel'], CompareSign[]> = { 1: ['gt', 'gte'], 0: ['eq', 'gte', 'lte'], [-1]: ['lt', 'lte'] };
const NON_STRICT: CompareSign[] = ['gte', 'lte'];

/** The pack's tasks by the step they are new on. */
const BY_STEP = new Map<number, PackComparison[]>();
for (const task of TASKS) BY_STEP.set(task.level, [...(BY_STEP.get(task.level) ?? []), task]);

/** How long the path is: the last step the pack opens. */
export const COMPARE_STEPS = Math.max(...BY_STEP.keys());
/** The step «≥» and «≤» come in on — the first a task asks for one of them. */
export const NON_STRICT_STEP = Math.min(...TASKS.filter((t) => NON_STRICT.includes(t.correctId as CompareSign)).map((t) => t.level));

/**
 * The signs on a task's board: those the path has opened by the task's own
 * step, less every true sign but the right one — so «5 ? 3» never offers «≥»
 * beside «>», and exactly one card is right. Three or four cards.
 */
export function boardOf(task: PackComparison): CompareSign[] {
  const correct = task.correctId as CompareSign;
  const opened = task.level >= NON_STRICT_STEP ? SIGNS : SIGNS.filter((s) => !NON_STRICT.includes(s));
  return opened.filter((s) => s === correct || !TRUE_OF[task.rel].includes(s));
}

/** A side as the board draws it: fractions stacked, the rest as written (decimals the language's way). */
function glyphsOf(side: string, number: (s: string) => string): Glyph[] {
  return side.split(' ').flatMap((token): Glyph[] => {
    const f = token.match(/^(-?)(\d+)\/(\d+)$/);
    if (!f) return [number(token)];
    const value = { n: Number(f[2]), d: Number(f[3]) };
    return f[1] ? ['-', value] : [value];
  });
}

/** The tasks new at a step — the nearest step below that has some, past the end of the pack. */
function tasksAt(step: number): PackComparison[] {
  for (let s = Math.min(step, COMPARE_STEPS); s >= 1; s--) {
    const tasks = BY_STEP.get(s);
    if (tasks) return tasks;
  }
  return TASKS;
}

/**
 * «Більше, менше, дорівнює» (UI_GRID_CHOICE): pick the sign that belongs
 * between two things. The tasks are the content pack's (`content/compare.ts`,
 * 100 steps): numbers to 10 → to 100 → sums and differences → three- and
 * four-digit numbers → «≥» and «≤» → negative numbers → decimals → fractions
 * → everything mixed. A step's draw is one of the tasks new at that step; the
 * shell recalls the steps behind it. Every task brings its own ladder of three
 * hints, opened one mistake at a time from the first.
 */
export function generateCompare(config: TaskConfig): TaskInstance<GridChoicePayload> {
  const { step } = config;
  const T = mathTexts(config.lang).compare;
  const task = pick(tasksAt(step));
  const words = T.task(task.id);
  const signs = boardOf(task);
  const [left, right] = task.sides;

  return {
    id: uid('cmp'),
    key: task.key,
    prompt: written(words.prompt),
    speak: spoken(words.prompt),
    reward: rewardForStep(step),
    payload: {
      template: Mechanics.GridChoice,
      // Four cards stand two by two; three in a row.
      cols: signs.length === 4 ? 2 : 3,
      stimulus: { glyphs: [...glyphsOf(left, T.number), '?', ...glyphsOf(right, T.number)] },
      options: signs.map((id) => ({ id, glyphs: [GLYPH[id]], label: T.signs[id], speak: T.signs[id] })),
      correctId: task.correctId,
      hint: written(words.hints[0]),
      hints: words.hints.map((text, i) => beat(text, task.board[i] === 'pulse' ? [`choice:${task.correctId}`] : undefined)),
      // Three or four cards: two wrong taps and little is left to choose — help comes after one.
      hintsAfter: 1,
    },
  };
}
