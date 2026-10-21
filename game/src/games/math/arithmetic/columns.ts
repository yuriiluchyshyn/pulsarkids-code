/**
 * A sum of two whole numbers (or of decimals, scaled to whole numbers) written in columns: the digits of each
 * number place under place, the digits of the answer, and where the work carries (or borrows) from one place to the
 * next. The picture of it is `ColumnsScene`.
 *
 * Pure and free of `@/` imports so it runs under `node --test`.
 */
export interface Columns {
  /** One cell to a column, left to right; `''` before a number begins. */
  a: string[];
  b: string[];
  r: string[];
  /** `carry[k]`: column `k` (counted left to right) passes a carry (a borrow, taking away) to the column on its left. */
  carry: boolean[];
}

/**
 * `a + b` or `a - b` (both whole, `a >= b` for a difference), set out in columns. `point` is how many of the
 * columns stand after a decimal point: the integer part always has a digit, a «0» if need be.
 */
export function columnsOf(op: '+' | '-', a: number, b: number, point = 0): Columns {
  const result = op === '+' ? a + b : a - b;
  const width = Math.max(String(a).length, String(b).length, String(result).length, point + 1);
  // Digits from the right: the ones (or the last place after the point) first.
  const up = (n: number): number[] => Array.from({ length: width }, (_, k) => Math.floor(n / 10 ** k) % 10);
  const [da, db, dr] = [up(a), up(b), up(result)];
  const carry: boolean[] = [];
  let pass = 0;
  for (let k = 0; k < width; k += 1) {
    const here = op === '+' ? da[k] + db[k] + pass : da[k] - db[k] - pass;
    pass = op === '+' ? Number(here >= 10) : Number(here < 0);
    carry.push(pass === 1);
  }
  const shown = (n: number, digits: number[]): string[] =>
    digits.map((d, k) => (k > point && Math.floor(n / 10 ** k) === 0 ? '' : String(d))).reverse();
  return { a: shown(a, da), b: shown(b, db), r: shown(result, dr), carry: carry.reverse() };
}

/** The column, counted from the right (0 = the last), where the work first carries or borrows — 0 when it never does. */
export function firstCarry(columns: Columns): number {
  const n = columns.carry.length;
  for (let k = 0; k < n; k += 1) if (columns.carry[n - 1 - k]) return k;
  return 0;
}
