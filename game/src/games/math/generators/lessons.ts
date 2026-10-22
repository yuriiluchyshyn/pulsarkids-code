import type { Lesson } from '@/core/game/templates/types';
import type { Op } from '../arithmetic/number';
import type { ExprStep, Piece } from '../arithmetic/expr';
import type { MathTexts } from '../grammar/types';
import type { ExprToken, MathOp } from '../ids';
import { solve, written, type SolveStep } from './expression';

/**
 * The lessons of the rules of order — what is done first in «2 + 3 × 4» and in «(2 + 3) × 4» — shown the first time
 * a line stands on the rule (`RuleLesson`), and again, with where to start in this very line, when a child taps the
 * answer of the rule not kept.
 */

/** The worked example of each lesson: never a task of the game, so nothing is given away. */
const LESSON_EXAMPLE: Record<Lesson['id'], ExprToken[]> = {
  order: [2, '+', 3, '×', 4],
  brackets: ['(', 2, '+', 3, ')', '×', 4],
};

/** The steps of a row as a lesson draws them, ending with the answer alone. */
function lessonSteps(tokens: ExprToken[], T: MathTexts): Lesson['steps'] {
  const solved = solve(tokens);
  if (!solved) return [];
  return [
    ...solved.steps.map((s: SolveStep, i) => ({
      tokens: written(s.tokens),
      focus: s.focus,
      note: T.mental.lesson.step(s.part, s.result, i === 0, s.inBrackets),
    })),
    { tokens: [String(solved.answer)] },
  ];
}

const SIGN: Record<Op, MathOp> = { '+': '+', '-': '-', '*': '×', '/': '÷' };

/** Does the lesson's old machinery (whole numbers, nothing below zero) understand this line? */
const plain = (pieces: Piece[], steps: ExprStep[]): boolean =>
  pieces.every((p) => p.kind !== 'num' || (p.term.kind === 'int' && p.term.q.n >= 0)) && steps.every((s) => s.result.kind === 'int' && s.result.q.n >= 0);

/**
 * The lesson a line stands on, if it stands on one: its brackets, or its × ÷ beside + −. `traps` are the cards of the
 * rule not kept. A line with decimals, fractions or negative numbers has none: the rule was taught on whole numbers
 * earlier on the path, and the picture of its work (`ExprBoard.scene`) shows it again.
 */
export function lessonOf(pieces: Piece[], steps: ExprStep[], traps: string[], T: MathTexts): Lesson | undefined {
  if (!plain(pieces, steps) || steps.length === 0) return undefined;
  const brackets = pieces.some((p) => p.kind === 'open');
  const first: ExprToken[] = [steps[0].left.q.n, SIGN[steps[0].op], steps[0].right.q.n];
  const L = T.mental.lesson;
  if (brackets) {
    return {
      id: 'brackets',
      title: L.brackets.title,
      text: L.brackets.text,
      steps: lessonSteps(LESSON_EXAMPLE.brackets, T),
      contrast: lessonSteps(LESSON_EXAMPLE.order, T),
      contrastText: L.brackets.contrast,
      again: L.brackets.again(first),
      traps,
    };
  }
  return { id: 'order', title: L.order.title, text: L.order.text, steps: lessonSteps(LESSON_EXAMPLE.order, T), again: L.order.again(first), traps };
}
