/**
 * The geometry of a share drawn as a circle cut into sectors (`SharePie`): where each dot of a group lies, first in
 * one heap, then in its own sector. Pure and free of `@/` imports so it can be tried under `node --test`.
 */
export interface Point {
  x: number;
  y: number;
}

/** The side of the picture: a square, the circle in the middle of it. */
export const BOX = 260;
export const RADIUS = 120;

/**
 * The places for dots of `size` in one sector of a circle cut into `parts` (the sector's middle pointing up, from the
 * centre of the circle), nearest the centre first. With one part the whole circle is the sector.
 */
export function sectorSlots(parts: number, size: number, radius = RADIUS): Point[] {
  const step = size + 3;
  const half = parts === 1 ? Math.PI : Math.PI / parts;
  const slots: Point[] = parts === 1 ? [{ x: 0, y: 0 }] : [];
  for (let r = parts === 1 ? step : step * 0.9; r <= radius - size / 2 - 3; r += step) {
    // Keep a dot clear of the two edges of its sector.
    const span = half - Math.asin(Math.min(1, (size / 2 + 3) / r));
    if (span <= 0) continue;
    const n = parts === 1 ? Math.floor((2 * Math.PI * r) / step) : Math.floor((2 * span * r) / step) + 1;
    for (let i = 0; i < n; i += 1) {
      const a = parts === 1 ? (2 * Math.PI * i) / n : n === 1 ? 0 : -span + (2 * span * i) / (n - 1);
      slots.push({ x: r * Math.sin(a), y: -r * Math.cos(a) });
    }
  }
  return slots;
}

/** The biggest dots (down to a floor) for which `need` of them fit in a sector of a circle cut into `parts`. */
export function fitDots(parts: number, need: number): { size: number; slots: Point[] } {
  for (let size = 26; size >= 8; size -= 1) {
    const slots = sectorSlots(parts, size);
    if (slots.length >= need) return { size, slots };
  }
  return { size: 8, slots: sectorSlots(parts, 8) };
}

/** A point turned clockwise about the centre by `turn` radians. */
export const turned = ({ x, y }: Point, turn: number): Point => ({ x: x * Math.cos(turn) - y * Math.sin(turn), y: x * Math.sin(turn) + y * Math.cos(turn) });

/** The turn, clockwise from the top, at which sector `index` of `parts` points. */
export const sectorTurn = (index: number, parts: number): number => (2 * Math.PI * index) / parts;

/** The path of a wedge of a circle: `parts` of them make the whole; its middle points `turn` radians clockwise from the top. */
export function wedge(cx: number, cy: number, radius: number, parts: number, turn = 0): string {
  const half = Math.PI / parts;
  const [x1, y1] = [cx + radius * Math.sin(turn - half), cy - radius * Math.cos(turn - half)];
  const [x2, y2] = [cx + radius * Math.sin(turn + half), cy - radius * Math.cos(turn + half)];
  return `M${cx},${cy} L${x1},${y1} A${radius},${radius} 0 ${parts === 2 ? 1 : 0} 1 ${x2},${y2} Z`;
}

/**
 * Where everything of a share lies: `total` dots shared into `parts` sectors, `rest` of the dots left over (what
 * does not divide) cut up so that every sector gets a piece of each. All points are in the picture's own box.
 */
export interface SharePlan {
  size: number;
  /** Every dot in its heap (before the share), the left-over ones last. */
  heap: Point[];
  heapSize: number;
  /** Each whole dot in its sector (after the share), by the dot's index. */
  placed: Point[];
  /** The pieces of the left-over dots: `pieces[sector][j]`. */
  pieces: Point[][];
  each: number;
  rest: number;
}

export function planShare(total: number, parts: number): SharePlan {
  const each = Math.floor(total / parts);
  const rest = total - each * parts;
  const centre = { x: BOX / 2, y: BOX / 2 };
  const shift = (p: Point): Point => ({ x: centre.x + p.x, y: centre.y + p.y });
  const { size, slots } = fitDots(parts, each + rest);
  const sectors = Array.from({ length: parts }, (_, s) => slots.map((slot) => shift(turned(slot, sectorTurn(s, parts)))));
  const pool = fitDots(1, total);
  return {
    size,
    heap: pool.slots.slice(0, total).map(shift),
    heapSize: pool.size,
    placed: Array.from({ length: each * parts }, (_, i) => sectors[Math.floor(i / each)][i % each]),
    pieces: sectors.map((sector) => sector.slice(each, each + rest)),
    each,
    rest,
  };
}
