/**
 * The geometry of a jigsaw picture (UI_TILE_PUZZLE, `docs/architecture/history-interactive-boards.md`): every inner
 * edge between two pieces gets a round tab on one side and the matching blank on the other, chosen by the task's
 * seed, so the same task always cuts the same pieces. The outer edge of the picture stays straight. A piece is one
 * closed SVG path in picture units; the board clips the one picture with it, so a task needs a single image.
 *
 * Pure and free of `@/` imports: the field's snapping rules (`snapGroups`) run under plain `node --test`.
 */

export interface JigsawCut {
  cols: number;
  rows: number;
  /** The side of a square piece, in picture units. */
  cell: number;
  /** `right[r][c]` — the edge between piece (r, c) and (r, c + 1): +1 the tab goes right, −1 left. */
  right: number[][];
  /** `down[r][c]` — the edge between piece (r, c) and (r + 1, c): +1 the tab goes down, −1 up. */
  down: number[][];
}

/** Columns and rows of a grid: `3x2` is three across, two down. */
export function gridSize(grid: string): { cols: number; rows: number } {
  const [cols, rows] = grid.split('x').map(Number);
  return { cols: cols || 2, rows: rows || 2 };
}

/** A small seeded random source (mulberry32): the same seed, the same tabs. */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** How the picture is cut. */
export function jigsawCut(grid: string, cell: number, seed: number): JigsawCut {
  const { cols, rows } = gridSize(grid);
  const random = seededRandom(seed);
  const sign = () => (random() < 0.5 ? -1 : 1);
  const right = Array.from({ length: rows }, () => Array.from({ length: cols - 1 }, sign));
  const down = Array.from({ length: rows - 1 }, () => Array.from({ length: cols }, sign));
  return { cols, rows, cell, right, down };
}

/** How far a tab stands out of its piece, as a share of the side. */
export const TAB = 0.24;

type Point = [number, number];

/**
 * One edge from `a` to `b`: straight when `bulge` is 0, else with a round tab that stands out by `TAB` of the side
 * towards `normal × bulge` (a blank, when it goes into the piece).
 */
function edge(a: Point, b: Point, normal: Point, bulge: number): string {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u: Point = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
  const at = (t: number, k: number): string => {
    const x = a[0] + u[0] * t * len + normal[0] * k * len * bulge;
    const y = a[1] + u[1] * t * len + normal[1] * k * len * bulge;
    return `${round(x)} ${round(y)}`;
  };
  if (bulge === 0) return `L${at(1, 0)}`;
  return [
    `L${at(0.36, 0)}`,
    `C${at(0.4, 0.04)} ${at(0.3, TAB)} ${at(0.5, TAB)}`,
    `C${at(0.7, TAB)} ${at(0.6, 0.04)} ${at(0.64, 0)}`,
    `L${at(1, 0)}`,
  ].join(' ');
}

const round = (n: number) => Math.round(n * 100) / 100;

/** The closed outline of piece number `index` (row by row), in picture units, clockwise from its top-left corner. */
export function piecePath(cut: JigsawCut, index: number): string {
  const { cols, rows, cell, right, down } = cut;
  const r = Math.floor(index / cols);
  const c = index % cols;
  const x0 = c * cell;
  const y0 = r * cell;
  const x1 = x0 + cell;
  const y1 = y0 + cell;
  // A shared edge: this piece's tab when the edge's tab points out of it, its blank when the tab points in.
  const top = r === 0 ? 0 : -down[r - 1][c];
  const rightSide = c === cols - 1 ? 0 : right[r][c];
  const bottom = r === rows - 1 ? 0 : down[r][c];
  const left = c === 0 ? 0 : -right[r][c - 1];
  return [
    `M${x0} ${y0}`,
    edge([x0, y0], [x1, y0], [0, -1], top),
    edge([x1, y0], [x1, y1], [1, 0], rightSide),
    edge([x1, y1], [x0, y1], [0, 1], bottom),
    edge([x0, y1], [x0, y0], [-1, 0], left),
    'Z',
  ].join(' ');
}

/** Where piece `index` lies in the whole picture (its top-left corner, picture units). */
export function homeOf(cut: JigsawCut, index: number): Point {
  return [(index % cut.cols) * cut.cell, Math.floor(index / cut.cols) * cut.cell];
}

/** Whether two pieces touch in the whole picture (share an edge). */
export function neighbours(cut: JigsawCut, a: number, b: number): boolean {
  const [ra, ca] = [Math.floor(a / cut.cols), a % cut.cols];
  const [rb, cb] = [Math.floor(b / cut.cols), b % cut.cols];
  return Math.abs(ra - rb) + Math.abs(ca - cb) === 1;
}

/**
 * A group of pieces on the field (`board_shuffle`): the pieces it holds and where the whole picture's top-left
 * corner would be if the group were laid in it — a piece lies at `origin + homeOf(piece)`. Two groups are joined
 * the right way exactly when their origins are the same.
 */
export interface FieldGroup {
  pieces: number[];
  origin: Point;
}

/** Closer than this (picture units) and two groups that have neighbouring pieces snap together. */
export const SNAP = 18;

/**
 * After `moved` was let go: every group with a piece next to one of its pieces and an origin within `SNAP` of its
 * own joins it (taking its origin), and so on until nothing more joins. Returns the groups and whether any joined.
 */
export function snapGroups(cut: JigsawCut, groups: readonly FieldGroup[], moved: number, snap: number = SNAP): { groups: FieldGroup[]; joined: boolean } {
  let all = groups.map((g) => ({ pieces: [...g.pieces], origin: [...g.origin] as Point }));
  let at = moved;
  let joined = false;
  for (let again = true; again; ) {
    again = false;
    const g = all[at];
    const other = all.findIndex(
      (h, i) =>
        i !== at &&
        Math.hypot(h.origin[0] - g.origin[0], h.origin[1] - g.origin[1]) < snap &&
        h.pieces.some((p) => g.pieces.some((q) => neighbours(cut, p, q))),
    );
    if (other >= 0) {
      g.pieces.push(...all[other].pieces);
      all = all.filter((_, i) => i !== other);
      at = all.indexOf(g);
      joined = true;
      again = true;
    }
  }
  return { groups: all, joined };
}

/** Whether a tray puzzle is whole: every place holds its own piece. */
export function isTrayDone(placed: readonly (number | null)[], total: number): boolean {
  return placed.length === total && placed.every((piece, slot) => piece === slot);
}

/** A starting order that is never already solved (the task's own when it is a mix of all the pieces). */
export function startOrder(order: readonly number[] | undefined, total: number, random: () => number): number[] {
  const valid = order && order.length === total && new Set(order).size === total && order.every((n) => n >= 0 && n < total);
  if (valid && order.some((n, i) => n !== i)) return [...order];
  const out = Array.from({ length: total }, (_, i) => i);
  for (let i = total - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  if (out.every((n, i) => n === i)) out.reverse();
  return out;
}
