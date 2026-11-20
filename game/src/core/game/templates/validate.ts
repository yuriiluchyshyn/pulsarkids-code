/**
 * Pure answer checks for the UI templates — Engine-Layer rules kept apart from
 * rendering so they are trivially testable (no React, no `@/` imports).
 */

/** Every item sits on the slot it belongs to. */
export function isMatchComplete(pairs: Record<string, string>, placed: Record<string, string>): boolean {
  return Object.keys(pairs).every((item) => placed[item] === pairs[item]);
}

/** Positions (0-based) where the current order already agrees with the right one. */
export function correctPositions(correct: string[], current: string[]): boolean[] {
  return current.map((id, i) => correct[i] === id);
}

export function isSequenceCorrect(correct: string[], current: string[]): boolean {
  return correct.length === current.length && correctPositions(correct, current).every(Boolean);
}

/** Tolerant float compare for fraction weights (1/2 vs 3/6). */
export function sameValue(a: number, b: number): boolean {
  return Math.abs(a - b) < 1e-9;
}

/** −1: left pan heavier, 0: balanced, 1: right pan heavier. */
export function scaleTilt(left: number, right: number): -1 | 0 | 1 {
  if (sameValue(left, right)) return 0;
  return right > left ? 1 : -1;
}

/** What the right pan of the scales weighs with weight `w` put in the gap of its line (`BalanceRight.slot`). */
export function panValue(slot: { op: '+' | '-' | '*' | '/'; known: number; first: boolean } | undefined, w: number): number {
  if (!slot) return w;
  const [a, b] = slot.first ? [w, slot.known] : [slot.known, w];
  if (slot.op === '+') return a + b;
  if (slot.op === '-') return a - b;
  if (slot.op === '*') return a * b;
  return b === 0 ? Number.NaN : a / b;
}

/** Are all selected cells one piece (4-neighbour connected)? */
export function isConnected(cells: ReadonlySet<number>, cols: number): boolean {
  if (cells.size === 0) return false;
  const [first] = cells;
  const seen = new Set<number>([first]);
  const stack = [first];
  while (stack.length > 0) {
    const c = stack.pop() as number;
    const col = c % cols;
    const next = [c - cols, c + cols];
    if (col > 0) next.push(c - 1);
    if (col < cols - 1) next.push(c + 1);
    for (const n of next) {
      if (cells.has(n) && !seen.has(n)) {
        seen.add(n);
        stack.push(n);
      }
    }
  }
  return seen.size === cells.size;
}

/** Perimeter (in cell sides) of a set of grid cells. */
export function perimeter(cells: ReadonlySet<number>, cols: number): number {
  let p = 0;
  for (const c of cells) {
    const col = c % cols;
    if (!cells.has(c - cols)) p += 1;
    if (!cells.has(c + cols)) p += 1;
    if (col === 0 || !cells.has(c - 1)) p += 1;
    if (col === cols - 1 || !cells.has(c + 1)) p += 1;
  }
  return p;
}

/** Can you step from one grid cell to the other (side by side)? */
export function isAdjacent(a: number, b: number, cols: number): boolean {
  const dr = Math.abs(Math.floor(a / cols) - Math.floor(b / cols));
  const dc = Math.abs((a % cols) - (b % cols));
  return dr + dc === 1;
}

/**
 * The next cell to step on to get from `from` to `goal` walking only over
 * `walkable` cells (shortest way), or null when there is none — the maze hint
 * shows just this one step, never the whole route.
 */
export function nextStepTowards(from: number, goal: number, walkable: ReadonlySet<number>, cols: number): number | null {
  if (from === goal) return null;
  const cameFrom = new Map<number, number>([[from, from]]);
  const queue = [from];
  while (queue.length > 0) {
    const cell = queue.shift() as number;
    if (cell === goal) break;
    for (const next of walkable) {
      if (!cameFrom.has(next) && isAdjacent(cell, next, cols)) {
        cameFrom.set(next, cell);
        queue.push(next);
      }
    }
  }
  if (!cameFrom.has(goal)) return null;
  let cell = goal;
  while (cameFrom.get(cell) !== from) cell = cameFrom.get(cell) as number;
  return cell;
}

/**
 * Bubble pop: may the bubble with face `tapped` be popped now? `faces` are the
 * faces in the right order, `popped` how many are gone already. Compared by
 * face, so the two «МА» of «МАМА» are interchangeable.
 */
export function isNextBubble(faces: readonly string[], popped: number, tapped: string): boolean {
  return popped < faces.length && faces[popped] === tapped;
}

/** Smallest distance between any two points — dot-to-dot stars must not overlap. */
export function minGap(points: readonly { x: number; y: number }[]): number {
  let min = Infinity;
  for (let i = 0; i < points.length; i += 1) {
    for (let j = i + 1; j < points.length; j += 1) {
      min = Math.min(min, Math.hypot(points[i].x - points[j].x, points[i].y - points[j].y));
    }
  }
  return min;
}

/** Letter table: does the letter `itemId` belong in the cell at `index`? `order` are the ids in the right order. */
export function isLetterPlace(order: readonly string[], itemId: string, index: number): boolean {
  return order[index] === itemId;
}

/** Letter table: the ids as the child sees them — in order, with the two swapped cells exchanged. */
export function withSwap<T>(order: readonly T[], swapped?: readonly [number, number]): T[] {
  const shown = [...order];
  if (swapped) [shown[swapped[0]], shown[swapped[1]]] = [shown[swapped[1]], shown[swapped[0]]];
  return shown;
}

/**
 * Word search: the cells of the straight line from cell `a` to cell `b` of a
 * `cols`-wide table — across, down or slanting at 45° — or null when the two
 * are not on one line.
 */
export function lineCells(cols: number, a: number, b: number): number[] | null {
  const [ra, ca, rb, cb] = [Math.floor(a / cols), a % cols, Math.floor(b / cols), b % cols];
  const dr = Math.sign(rb - ra);
  const dc = Math.sign(cb - ca);
  const steps = Math.max(Math.abs(rb - ra), Math.abs(cb - ca));
  if (!(ra === rb || ca === cb || Math.abs(rb - ra) === Math.abs(cb - ca))) return null;
  return Array.from({ length: steps + 1 }, (_, i) => (ra + dr * i) * cols + ca + dc * i);
}

/**
 * Which of the words not found yet a line spells — read either way, so a
 * word may be drawn from its last letter too. Matched by its letters, not by
 * where it was hidden: the same word met by chance elsewhere counts as well.
 */
export function wordOnLine(letters: readonly string[], cells: readonly number[], words: readonly { id: string; word: string }[], found: readonly string[]): string | null {
  const text = cells.map((c) => letters[c]).join('');
  const back = [...text].reverse().join('');
  return words.find((w) => !found.includes(w.id) && (w.word === text || w.word === back))?.id ?? null;
}

/**
 * The rule of a number maze (or of a star path): which numbers may be stepped on. `fraction` compares values, so
 * 2/4 and 0,5 both fit 1/2.
 */
export type MazeRule =
  | { kind: 'multiple'; k: number }
  | { kind: 'even' }
  | { kind: 'odd' }
  | { kind: 'range'; from: number; to: number }
  | { kind: 'equals'; n: number }
  | { kind: 'fraction'; n: number; d: number }
  | { kind: 'both'; a: number; b: number }
  | { kind: 'butNot'; a: number; b: number }
  | { kind: 'square' }
  | { kind: 'prime' };

const whole = (v: number): boolean => Number.isInteger(v);
const divides = (k: number, v: number): boolean => whole(v) && v % k === 0;

/** Does a number fit the rule? */
export function fitsRule(rule: MazeRule, v: number): boolean {
  switch (rule.kind) {
    case 'multiple':
      return v !== 0 && divides(rule.k, v);
    case 'even':
      return divides(2, v);
    case 'odd':
      return whole(v) && !divides(2, v);
    case 'range':
      return v >= rule.from && v <= rule.to;
    case 'equals':
      return sameValue(v, rule.n);
    case 'fraction':
      return sameValue(v, rule.n / rule.d);
    case 'both':
      return v !== 0 && divides(rule.a, v) && divides(rule.b, v);
    case 'butNot':
      return v !== 0 && divides(rule.a, v) && !divides(rule.b, v);
    case 'square':
      return whole(v) && v > 0 && Number.isInteger(Math.sqrt(v));
    case 'prime': {
      if (!whole(v) || v < 2) return false;
      for (let d = 2; d * d <= v; d += 1) if (v % d === 0) return false;
      return true;
    }
  }
}

/** How a timeline is checked: as the task says, else at once for three cards or fewer and as a whole line for more. */
export function sequenceCheckMode(payload: { cards: readonly unknown[]; validationMode?: 'instant_slot' | 'full_timeline' }): 'instant_slot' | 'full_timeline' {
  return payload.validationMode ?? (payload.cards.length <= 3 ? 'instant_slot' : 'full_timeline');
}
