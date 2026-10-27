import { fill } from '@/core/language/fill';
import type { DivisibleRule, HintBeat } from '@/core/game/hints/types';

/**
 * The number maze's help, put together the same way in every language: how
 * many of the divisor fit into the number the child stepped on and what is
 * left over, and — said as the next hint, on the rule card — the rule itself.
 *
 * It is a board's script: the beats keep their `{holes}` — `{n}` the number
 * stepped on, `{times}`, `{left}`, `{mark}` (the thing the rule looks at) —
 * and say only what fits the number (`if: 'short'` when something is left
 * over). The board fills them (`components/hints/scenes/DivisibleScene`'s
 * `divisibleHoles`), because the number is not known when the task is made.
 *
 * A language brings only words (`maze.rule.*` of its `games/math.json`); the
 * branching lives here.
 */
export interface DivisibleJson {
  /** «На {k} діляться числа, що закінчуються на {marks}.» */
  ending: string;
  /** «На {k} ділиться число, у якого сума цифр ділиться на {k}.» */
  digits: string;
  /** Halving, by how many halvings it takes: `2` for 4, `3` for 8. */
  twice: Record<string, string>;
  /** «На {k} діляться числа, які діляться і на {a}, і на {b}.» */
  pair: string;
  /** No rule worth learning (7): count it out — «{k}, {k2}, {k3}…». */
  count: string;
  /** «{n} — це {times} по {k}, і ще {left} залишається.» */
  left: string;
  /** «{n} менше за {k}…» — not even one group. */
  small: string;
  /** «{n} — це рівно {times} по {k}.» */
  exact: string;
  /** What stands before the last of a list of digits: « або ». */
  or: string;
}

/** A list of digits as it is read: «0, 2, 4, 6 або 8». */
function listed(marks: number[], or: string): string {
  const all = marks.join(', ');
  return marks.length > 1 ? all.replace(/, ([^,]+)$/, `${or}$1`) : all;
}

/** The rule that tells a multiple of `k` at a glance: «На 2 діляться числа, що закінчуються на 0, 2, 4, 6 або 8.» */
export function divisibleRuleText(J: DivisibleJson, k: number, how: DivisibleRule, marks: number[]): string {
  const list = listed(marks, J.or);
  if (how === 'ending') return fill(J.ending, { k, marks: list });
  if (how === 'digits') return fill(J.digits, { k });
  if (how === 'twice') return fill(J.twice[String(marks.length)] ?? J.twice['2'], { k });
  if (how === 'pair') return fill(J.pair, { k, a: marks[0], b: marks[1] });
  return fill(J.count, { k, k2: k * 2, k3: k * 3 });
}

/**
 * The first hint of a wrong step (TRS 2.2): what is left over when the number stepped on is shared into groups of
 * `k` — «11 — це 5 по 2, і ще 1 в остачі» — or that it is shared exactly. The rule itself is the second hint (the
 * rule card, `divisibleRuleText`), the next step lit the third; nothing here says what a number «ends in».
 */
export function divisibleBeats(J: DivisibleJson, k: number): HintBeat[] {
  return [
    // The groups first, and then what will not make one: that is what a remainder is.
    { text: fill(J.left, { k }), focus: ['div:groups', 'div:left'], if: 'parted' },
    { text: fill(J.exact, { k }), focus: ['div:groups'], if: 'whole' },
    // A number smaller than `k` makes no group at all — then its remainder is the number itself.
    { text: fill(J.small, { k }), focus: ['div:left'], if: 'small' },
  ];
}
