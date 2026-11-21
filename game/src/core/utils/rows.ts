/**
 * How many cards stand in a row of a tray (`--cols`), so that rows are even and nothing hangs alone:
 * as many as there are when they fit (`max` — three on a phone, never two and one under them),
 * otherwise the fewest rows, filled evenly — 4 → 2 + 2, 5 → 3 + 2, 7 → 3 + 3 + 1.
 * A row left short is centred by its CSS (`justify-content: center`), never pushed to the left.
 */
export function rowColumns(count: number, max = 3): number {
  if (count <= max) return Math.max(1, count);
  const rows = Math.ceil(count / max);
  return Math.ceil(count / rows);
}
