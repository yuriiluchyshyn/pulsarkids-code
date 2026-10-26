/**
 * The flat figures and the solids of «Геометричний Конструктор», as data: how each is drawn (on a 100×100 canvas),
 * what it has (sides, corners, equal sides, right angles; faces, edges, vertices) and how a cube net folds. The board
 * draws them (`components/templates/GeoArt.tsx`), the generator asks about them, the tests check them.
 *
 * Pure and free of `@/` imports so it runs under `node --test`.
 */

export type PlaneShape =
  | 'circle'
  | 'oval'
  | 'semicircle'
  | 'square'
  | 'rectangle'
  | 'rhombus'
  | 'parallelogram'
  | 'trapezoid'
  | 'triangle'
  | 'equilateral'
  | 'isosceles'
  | 'scalene'
  | 'rightTriangle'
  | 'acuteTriangle'
  | 'obtuseTriangle'
  | 'pentagon'
  | 'hexagon'
  | 'octagon'
  | 'star';

export type Solid = 'cube' | 'cuboid' | 'sphere' | 'cylinder' | 'cone' | 'pyramid' | 'tetrahedron' | 'prism';

/** What the board draws: a figure, an angle, a grid, a solid, a net, a building of cubes. */
export type GeoSpec =
  | { kind: 'shape'; shape: PlaneShape; rotate?: number; scale?: number; count?: 'sides' | 'corners' }
  | { kind: 'angle'; degrees: number; rotate?: number }
  | {
      kind: 'grid';
      /** What the help draws on it: one cell and every cell numbered (area), or the fence and its pieces numbered. */
      measure?: 'area' | 'perimeter';
      cols: number;
      rows: number;
      cells: number[];
      /** Half cells (cut corner to corner): the cell and which corner the coloured half sits in, 0–3 clockwise from top-left. */
      halves?: { cell: number; corner: 0 | 1 | 2 | 3 }[];
      /** A rectangle told by its sides alone: the cells are not drawn, the sides are written. */
      sides?: [number, number];
      hideCells?: boolean;
    }
  | { kind: 'solid'; solid: Solid; count?: 'faces' | 'edges' | 'vertices' }
  | { kind: 'net'; net: 'cube'; cells: [number, number][] }
  | { kind: 'net'; net: 'pyramid' | 'cylinder' | 'cone' | 'prism' }
  | { kind: 'cubes'; heights: number[][] };

const regular = (n: number, r = 42, start = -90): [number, number][] =>
  Array.from({ length: n }, (_, i) => {
    const a = ((start + (360 / n) * i) * Math.PI) / 180;
    return [50 + r * Math.cos(a), 50 + r * Math.sin(a)];
  });

/** The corners of a figure with straight sides, clockwise; none for a round one. */
export const SHAPE_POINTS: Record<PlaneShape, [number, number][]> = {
  circle: [],
  oval: [],
  semicircle: [],
  square: [[18, 18], [82, 18], [82, 82], [18, 82]],
  rectangle: [[8, 26], [92, 26], [92, 74], [8, 74]],
  rhombus: [[50, 6], [82, 50], [50, 94], [18, 50]],
  parallelogram: [[28, 24], [94, 24], [72, 76], [6, 76]],
  trapezoid: [[30, 24], [70, 24], [94, 76], [6, 76]],
  triangle: [[50, 10], [92, 84], [8, 84]],
  equilateral: [[50, 12], [92, 84], [8, 84]],
  isosceles: [[50, 6], [76, 92], [24, 92]],
  scalene: [[30, 14], [94, 86], [6, 72]],
  rightTriangle: [[14, 10], [14, 88], [88, 88]],
  acuteTriangle: [[58, 8], [90, 86], [12, 74]],
  obtuseTriangle: [[6, 62], [94, 62], [24, 40]],
  pentagon: regular(5),
  hexagon: regular(6, 44, 0),
  octagon: regular(8, 44, 22.5),
  star: Array.from({ length: 10 }, (_, i) => {
    const a = ((-90 + 36 * i) * Math.PI) / 180;
    const r = i % 2 ? 19 : 44;
    return [50 + r * Math.cos(a), 52 + r * Math.sin(a)] as [number, number];
  }),
};

/**
 * What a figure has: its sides and corners (a corner is where two sides meet — so a vertex too), which sides are
 * equal (groups of side indices, drawn with the same number of ticks), and which corners are right angles.
 */
export interface ShapeFacts {
  sides: number;
  equal: number[][];
  right: number[];
  round?: boolean;
}

export const SHAPE_FACTS: Record<PlaneShape, ShapeFacts> = {
  circle: { sides: 0, equal: [], right: [], round: true },
  oval: { sides: 0, equal: [], right: [], round: true },
  semicircle: { sides: 1, equal: [], right: [], round: true },
  square: { sides: 4, equal: [[0, 1, 2, 3]], right: [0, 1, 2, 3] },
  rectangle: { sides: 4, equal: [[0, 2], [1, 3]], right: [0, 1, 2, 3] },
  rhombus: { sides: 4, equal: [[0, 1, 2, 3]], right: [] },
  parallelogram: { sides: 4, equal: [[0, 2], [1, 3]], right: [] },
  trapezoid: { sides: 4, equal: [[1, 3]], right: [] },
  triangle: { sides: 3, equal: [], right: [] },
  equilateral: { sides: 3, equal: [[0, 1, 2]], right: [] },
  isosceles: { sides: 3, equal: [[0, 2]], right: [] },
  scalene: { sides: 3, equal: [], right: [] },
  rightTriangle: { sides: 3, equal: [], right: [1] },
  acuteTriangle: { sides: 3, equal: [], right: [] },
  obtuseTriangle: { sides: 3, equal: [], right: [] },
  pentagon: { sides: 5, equal: [[0, 1, 2, 3, 4]], right: [] },
  hexagon: { sides: 6, equal: [[0, 1, 2, 3, 4, 5]], right: [] },
  octagon: { sides: 8, equal: [[0, 1, 2, 3, 4, 5, 6, 7]], right: [] },
  star: { sides: 10, equal: [], right: [] },
};

/** A triangle by its sides and by its angles. */
export const TRIANGLE_BY_SIDES: Partial<Record<PlaneShape, 'equilateral' | 'isosceles' | 'scalene'>> = {
  equilateral: 'equilateral',
  isosceles: 'isosceles',
  scalene: 'scalene',
  rightTriangle: 'scalene',
  acuteTriangle: 'scalene',
  obtuseTriangle: 'scalene',
};
export const TRIANGLE_BY_ANGLES: Partial<Record<PlaneShape, 'right' | 'acute' | 'obtuse'>> = {
  equilateral: 'acute',
  isosceles: 'acute',
  acuteTriangle: 'acute',
  rightTriangle: 'right',
  obtuseTriangle: 'obtuse',
};

/** The angle at a corner of a figure, in degrees (`SHAPE_POINTS` order). */
export function cornerAngle(points: [number, number][], i: number): number {
  const [x, y] = points[i];
  const [ax, ay] = points[(i + points.length - 1) % points.length];
  const [bx, by] = points[(i + 1) % points.length];
  const a = Math.atan2(ay - y, ax - x);
  const b = Math.atan2(by - y, bx - x);
  let d = Math.abs(((a - b) * 180) / Math.PI);
  if (d > 180) d = 360 - d;
  return d;
}

/** A kind of angle: right (90°), acute (less), obtuse (more, below 180°). */
export const angleKind = (degrees: number): 'right' | 'acute' | 'obtuse' => (Math.abs(degrees - 90) < 1.5 ? 'right' : degrees < 90 ? 'acute' : 'obtuse');

/** Faces, edges and vertices of the solids that have them all. */
export const SOLID_FACTS: Record<Solid, { faces: number; edges: number; vertices: number; flat: boolean }> = {
  cube: { faces: 6, edges: 12, vertices: 8, flat: true },
  cuboid: { faces: 6, edges: 12, vertices: 8, flat: true },
  pyramid: { faces: 5, edges: 8, vertices: 5, flat: true },
  tetrahedron: { faces: 4, edges: 6, vertices: 4, flat: true },
  prism: { faces: 5, edges: 9, vertices: 6, flat: true },
  sphere: { faces: 1, edges: 0, vertices: 0, flat: false },
  cylinder: { faces: 3, edges: 2, vertices: 0, flat: false },
  cone: { faces: 2, edges: 1, vertices: 1, flat: false },
};

/**
 * Folds a net of six squares round a cube, rolling the cube from square to square: which face each square becomes
 * (0 bottom, 1 top, 2 front, 3 back, 4 left, 5 right), or null when two squares land on one face (it does not fold).
 */
export function foldCube(cells: readonly [number, number][]): number[] | null {
  if (cells.length !== 6) return null;
  const at = new Map(cells.map(([c, r], i) => [`${c},${r}`, i]));
  // The cube's orientation: which face is down, and which face is towards +col (east), -row (north).
  const faces = new Array<number>(6).fill(-1);
  type Pose = { down: number; up: number; east: number; west: number; north: number; south: number };
  const start: Pose = { down: 0, up: 1, south: 2, north: 3, west: 4, east: 5 };
  const queue: [number, Pose][] = [[0, start]];
  faces[0] = start.down;
  while (queue.length) {
    const [i, pose] = queue.shift()!;
    const [c, r] = cells[i];
    const moves: [number, number, Pose][] = [
      [c + 1, r, { down: pose.east, up: pose.west, east: pose.up, west: pose.down, north: pose.north, south: pose.south }],
      [c - 1, r, { down: pose.west, up: pose.east, west: pose.up, east: pose.down, north: pose.north, south: pose.south }],
      [c, r - 1, { down: pose.north, up: pose.south, north: pose.up, south: pose.down, east: pose.east, west: pose.west }],
      [c, r + 1, { down: pose.south, up: pose.north, south: pose.up, north: pose.down, east: pose.east, west: pose.west }],
    ];
    for (const [nc, nr, next] of moves) {
      const j = at.get(`${nc},${nr}`);
      if (j === undefined || faces[j] !== -1) continue;
      faces[j] = next.down;
      queue.push([j, next]);
    }
  }
  if (faces.includes(-1)) return null;
  return new Set(faces).size === 6 ? faces : null;
}

/** A figure of squares moved to the top-left corner and sorted: one way of writing it. */
const normal = (cells: readonly [number, number][]): [number, number][] => {
  const c0 = Math.min(...cells.map((c) => c[0]));
  const r0 = Math.min(...cells.map((c) => c[1]));
  return cells.map(([c, r]): [number, number] => [c - c0, r - r0]).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
};
/** The same figure turned or flipped is the same figure: its first writing of the eight. */
const canonical = (cells: readonly [number, number][]): string => {
  const ways: [number, number][][] = [];
  let cur = cells.map(([c, r]): [number, number] => [c, r]);
  for (let turn = 0; turn < 4; turn += 1) {
    cur = cur.map(([c, r]): [number, number] => [-r, c]);
    ways.push(normal(cur), normal(cur.map(([c, r]): [number, number] => [-c, r])));
  }
  return ways.map((w) => JSON.stringify(w)).sort()[0];
};

/** Every figure of six squares joined side to side (the 35 hexominoes), each written once. */
function hexominoes(): [number, number][][] {
  let level = new Map<string, [number, number][]>([[canonical([[0, 0]]), [[0, 0]]]]);
  for (let size = 1; size < 6; size += 1) {
    const next = new Map<string, [number, number][]>();
    for (const cells of level.values()) {
      for (const [c, r] of cells) {
        for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const cell: [number, number] = [c + dc, r + dr];
          if (cells.some(([x, y]) => x === cell[0] && y === cell[1])) continue;
          const grown = [...cells, cell];
          const key = canonical(grown);
          if (!next.has(key)) next.set(key, normal(JSON.parse(key) as [number, number][]));
        }
      }
    }
    level = next;
  }
  return [...level.values()];
}

const HEXOMINOES = hexominoes();
/** The eleven nets of a cube, as squares on a grid (col, row). */
export const CUBE_NETS: [number, number][][] = HEXOMINOES.filter((h) => foldCube(h));
/** Six squares joined like a net that do not fold into a cube (24 of them). */
export const NOT_NETS: [number, number][][] = HEXOMINOES.filter((h) => !foldCube(h));

/** How many cubes a building of stacks holds (every stack stands on the ground, so the hidden ones are there too). */
export const cubesIn = (heights: readonly (readonly number[])[]): number => heights.flat().reduce((a, b) => a + b, 0);

/** The building seen from above: the cells with a stack on them (row-major on the plan's grid). */
export const topView = (heights: readonly (readonly number[])[]): number[] =>
  heights.flatMap((row, r) => row.flatMap((h, c) => (h > 0 ? [r * row.length + c] : [])));

/** The perimeter of a figure of grid cells: the cell sides on its edge. */
export function gridPerimeter(cells: readonly number[], cols: number): number {
  const set = new Set(cells);
  let n = 0;
  for (const c of cells) {
    const col = c % cols;
    if (!set.has(c - cols)) n += 1;
    if (!set.has(c + cols)) n += 1;
    if (col === 0 || !set.has(c - 1)) n += 1;
    if (col === cols - 1 || !set.has(c + 1)) n += 1;
  }
  return n;
}
