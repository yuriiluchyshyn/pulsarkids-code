/**
 * The globe of «Водойми» (UI_GLOBE_EXPLORER) — plain maths, no library: an orthographic view of the Earth
 * turned to `view.lon` / `view.lat`, a tap turned back into a longitude and a latitude, and which water it fell
 * into. Pure and React-free: tested on plain Node (`tests/globe.test.ts`).
 */

export type LonLat = [number, number];
export interface GlobeView {
  /** The longitude and latitude in the middle of the disc. */
  lon: number;
  lat: number;
}

const RAD = Math.PI / 180;

/** A point of the Earth turned to the view: x right, y up, z towards the eye (z < 0 — the far side). */
export function turned([lon, lat]: LonLat, view: GlobeView): [number, number, number] {
  const l = (lon - view.lon) * RAD;
  const p = lat * RAD;
  const p0 = view.lat * RAD;
  return [
    Math.cos(p) * Math.sin(l),
    Math.cos(p0) * Math.sin(p) - Math.sin(p0) * Math.cos(p) * Math.cos(l),
    Math.sin(p0) * Math.sin(p) + Math.cos(p0) * Math.cos(p) * Math.cos(l),
  ];
}

/**
 * Where a point of the Earth is on the disc of radius 1 (x right, y up), and whether it is on the near side.
 * A point on the far side is pushed to the rim — use it for single points (a name, a river's end), never to draw a
 * shape: a shape is cut at the horizon by `clipRing`.
 */
export function project(point: LonLat, view: GlobeView): { x: number; y: number; near: boolean } {
  const [x, y, z] = turned(point, view);
  if (z >= 0) return { x, y, near: true };
  const r = Math.hypot(x, y) || 1;
  return { x: x / r, y: y / r, near: false };
}

/** Degrees between two rim points walked along the rim: the step of an arc. */
const ARC_STEP = 4 * RAD;
const TURN = 2 * Math.PI;
/** A run no deeper than this in front of the horizon is under half a pixel from the rim even at the closest zoom. */
const GRAZE = 0.02;
/** A run whose two ends on the rim are closer than this (radians), holding less than `NEEDLE_AREA` of the disc, is a needle. */
const NEEDLE = 1e-3;
const NEEDLE_AREA = 1e-4;
/** How close two places on the rim may be and still count as one (rounding of the cut). */
const SAME = 1e-3;

/** A run of a ring on the near side: where it came out from behind the rim, its points, where it went back. */
interface Run {
  entry: number;
  exit: number;
  /** How far in front its deepest point is (z). */
  depth: number;
  pts: [number, number][];
}

/**
 * The part of a ring (a sea, a piece of land, a mountain range) on the near side of the globe, as closed outlines of
 * the disc — or null when none of it is in front. Where the ring goes behind the globe it is cut at the horizon, and
 * the runs left in front are joined along the rim — always by the arc of the rim that lies INSIDE the ring (its middle
 * is tested on the Earth), whichever way the ring is drawn and however it wraps round the back. (Guessing the way
 * round from the hidden points, as before, failed for a ring that passes behind the middle of the disc — Antarctica
 * seen from South America — and the whole disc turned to land.)
 */
export function clipRing(ring: readonly LonLat[], view: GlobeView): [number, number][][] | null {
  const n = ring.length;
  if (n < 3) return null;
  const pts = ring.map((p) => turned(p, view));
  const front = (p: [number, number, number]) => p[2] >= 0;
  if (pts.every(front)) return [pts.map(([x, y]) => [x, y])];
  if (!pts.some(front)) return null;
  const rim = (a: [number, number, number], b: [number, number, number]): number => {
    const t = a[2] / (a[2] - b[2]);
    return Math.atan2(a[1] + (b[1] - a[1]) * t, a[0] + (b[0] - a[0]) * t);
  };
  /** A run that goes in and comes out at one place of the rim and holds next to nothing: a needle, narrower than a pixel. */
  const needle = (r: Run) => {
    const span = Math.abs(Math.atan2(Math.sin(r.exit - r.entry), Math.cos(r.exit - r.entry)));
    if (span >= NEEDLE) return false;
    let area = 0;
    for (let i = 0, j = r.pts.length - 1; i < r.pts.length; j = i, i += 1) area += (r.pts[j][0] + r.pts[i][0]) * (r.pts[j][1] - r.pts[i][1]);
    return Math.abs(area / 2) < NEEDLE_AREA;
  };
  // Start right after the ring has come out from behind, and cut it into runs in front.
  const start = pts.findIndex((p, i) => front(p) && !front(pts[(i - 1 + n) % n]));
  const runs: Run[] = [];
  let run: Run | null = null;
  for (let k = 0; k < n; k += 1) {
    const a = pts[(start - 1 + k + n) % n];
    const b = pts[(start + k) % n];
    if (!front(a) && front(b)) {
      const entry = rim(a, b);
      run = { entry, exit: entry, depth: 0, pts: [[Math.cos(entry), Math.sin(entry)]] };
    }
    if (front(b) && run) run.pts.push([b[0], b[1]]);
    const c = pts[(start + k + 1) % n];
    if (front(b) && run) run.depth = Math.max(run.depth, b[2]);
    if (front(b) && !front(c) && run) {
      run.exit = rim(b, c);
      run.pts.push([Math.cos(run.exit), Math.sin(run.exit)]);
      // A run that only grazes the horizon is narrower than a pixel even close up, and rounding may swap its two
      // ends — it is left out, as if it stayed behind.
      if (run.depth >= GRAZE && !needle(run)) runs.push(run);
      run = null;
    }
  }
  if (runs.length === 0) return null;
  const norm = (d: number) => ((d % TURN) + TURN) % TURN;
  /** Is the rim at this angle inside the ring? */
  const insideAt = (angle: number) => {
    const p = unproject(Math.cos(angle) * 0.999999, Math.sin(angle) * 0.999999, view);
    return !!p && inRing(p, ring);
  };
  /** How far round the rim from `from` going `way` (+1 anticlockwise, −1 clockwise) to `to`; 0 — the same place. */
  const along = (from: number, to: number, way: 1 | -1) => {
    const d = norm(way * (to - from));
    return d < 1e-9 || d > TURN - 1e-9 ? 0 : d;
  };
  /** The run whose entry comes first from `from` going `way`, and how far. */
  const nextOf = (from: number, way: 1 | -1) => {
    let best = 0;
    let gap = Infinity;
    runs.forEach((r, i) => {
      const d = along(from, r.entry, way);
      if (d < gap) {
        gap = d;
        best = i;
      }
    });
    return { index: best, gap };
  };
  /** How far `way` from `from` to the nearest place the ring crosses the rim (into the globe or out of it). */
  const crossing = (from: number, way: 1 | -1) =>
    Math.min(TURN, ...runs.flatMap((r) => [r.entry, r.exit]).map((a) => along(from, a, way)).filter((d) => d > 0));
  // Which way round the rim the ring's inside lies after it goes behind: the same for every run of one ring (the
  // projection keeps the ring's sense of turning), so the runs vote — a run that only grazes the horizon cannot tell.
  let vote = 0;
  for (const r of runs) {
    const upIn = insideAt(r.exit + crossing(r.exit, 1) / 2);
    const downIn = insideAt(r.exit - crossing(r.exit, -1) / 2);
    if (upIn !== downIn) vote += (upIn ? 1 : -1) * crossing(r.exit, upIn ? 1 : -1);
  }
  // A ring smaller than a hemisphere lies in a cap round its middle, and so does every arc of the rim it needs: that
  // settles the way for an island grazing the horizon, where the test on the Earth is lost in rounding.
  const mid = pts.reduce((m, p) => [m[0] + p[0], m[1] + p[1], m[2] + p[2]], [0, 0, 0]);
  const len = Math.hypot(mid[0], mid[1], mid[2]) || 1;
  const centre = mid.map((c) => c / len);
  const reach = Math.min(...pts.map((p) => p[0] * centre[0] + p[1] * centre[1] + p[2] * centre[2]));
  const inCap = (angle: number) => reach > 0 && Math.cos(angle) * centre[0] + Math.sin(angle) * centre[1] >= reach - 1e-6;
  const out: [number, number][][] = [];
  const used = new Set<number>();
  for (let first = 0; first < runs.length; first += 1) {
    if (used.has(first)) continue;
    const path: [number, number][] = [];
    let i = first;
    while (!used.has(i)) {
      used.add(i);
      const r = runs[i];
      path.push(...r.pts);
      const up = nextOf(r.exit, 1);
      const down = nextOf(r.exit, -1);
      const upCap = inCap(r.exit + up.gap / 2);
      const downCap = inCap(r.exit - down.gap / 2);
      let way: 1 | -1 =
        reach > 0 && upCap !== downCap ? (upCap ? 1 : -1) : reach <= 0 && vote !== 0 ? (vote > 0 ? 1 : -1) : up.gap <= down.gap ? 1 : -1;
      // The arc runs to the very next place the ring crosses the rim, and that must be a way back in: an arc passing
      // another way out is the wrong way round (a run grazing the horizon, its two ends swapped by rounding).
      const clear = (w: 1 | -1) => (w === 1 ? up : down).gap <= crossing(r.exit, w) + SAME;
      if (!clear(way) && clear(way === 1 ? -1 : 1)) way = way === 1 ? -1 : 1;
      const next = way === 1 ? up : down;
      const steps = Math.max(1, Math.ceil(next.gap / ARC_STEP));
      for (let s = 1; s < steps; s += 1) {
        const ang = r.exit + (way * next.gap * s) / steps;
        path.push([Math.cos(ang), Math.sin(ang)]);
      }
      i = next.index;
    }
    out.push(path);
  }
  return out;
}

/** The point of the Earth under a point of the disc (radius 1), or null off the disc. */
export function unproject(x: number, y: number, view: GlobeView): LonLat | null {
  const r = Math.hypot(x, y);
  if (r > 1) return null;
  const c = Math.asin(r);
  const p0 = view.lat * RAD;
  if (r === 0) return [view.lon, view.lat];
  const lat = Math.asin(Math.cos(c) * Math.sin(p0) + (y * Math.sin(c) * Math.cos(p0)) / r);
  const lon = view.lon * RAD + Math.atan2(x * Math.sin(c), r * Math.cos(p0) * Math.cos(c) - y * Math.sin(p0) * Math.sin(c));
  return [normaliseLon(lon / RAD), lat / RAD];
}

export const normaliseLon = (lon: number) => ((((lon + 180) % 360) + 360) % 360) - 180;

/** Is a point inside a ring of [lon, lat] (even–odd rule; rings here never cross the date line badly enough to matter)? */
export function inRing([x, y]: LonLat, ring: readonly LonLat[]): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i, i += 1) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** The rough size of a ring, in square degrees — the smallest water containing a tap is the one meant. */
export function ringArea(ring: readonly LonLat[]): number {
  let s = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i, i += 1) s += (ring[j][0] + ring[i][0]) * (ring[j][1] - ring[i][1]);
  return Math.abs(s / 2);
}

/** Distance from a point to a segment, on the disc. */
export function segmentGap(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
  const dx = bx - ax;
  const dy = by - ay;
  const t = dx === 0 && dy === 0 ? 0 : Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

/** A water on the globe: a sea's or a lake's rings, a river's lines, or a lake too small for the map — a dot. */
export interface GlobeWater {
  kind: 'ocean' | 'sea' | 'gulf' | 'strait' | 'river' | 'lake';
  rings?: LonLat[][];
  lines?: LonLat[][];
  /** Where its name stands (a river's: the middle of its longest line). */
  at?: LonLat;
  /** A lake drawn as a dot of this many km across its radius (Svitiaz, Morskie Oko). */
  dot?: number;
  /** The ocean a sea, a gulf or a strait belongs to. */
  ocean?: string;
  /** An ocean's places for its name, spread round the globe: the one nearest the middle of the view is used. */
  marks?: LonLat[];
  /** An ocean's borders to draw (its outline without the seam at ±180°). */
  edges?: LonLat[][];
}

/** Kilometres in one unit of the disc's radius: the Earth's radius. */
export const EARTH_KM = 6371;

/**
 * Which water a tap at disc point (x, y) means: a river close to the finger (within `reach` of the disc's radius)
 * first, then a lake's dot under it (within `reach` too, so a tiny lake can be hit), then the smallest water whose
 * rings hold the point under the finger. On a question about oceans (`oceans`) a sea counts as its ocean. `kinds` —
 * the only waters a tap can mean (on a question about oceans a river or a lake is passed over, the owner 2026-11-21).
 * Null: land, or off the globe.
 */
export function waterAt(
  x: number,
  y: number,
  view: GlobeView,
  waters: Readonly<Record<string, GlobeWater>>,
  reach = 0.035,
  oceans = false,
  kinds?: readonly GlobeWater['kind'][],
): string | null {
  const hit = anyWaterAt(x, y, view, waters, reach, kinds);
  if (!oceans || !hit) return hit;
  const w = waters[hit];
  return w.kind === 'ocean' ? hit : (w.ocean ?? hit);
}

function anyWaterAt(
  x: number,
  y: number,
  view: GlobeView,
  all: Readonly<Record<string, GlobeWater>>,
  reach: number,
  kinds?: readonly GlobeWater['kind'][],
): string | null {
  const waters = kinds ? Object.fromEntries(Object.entries(all).filter(([, w]) => kinds.includes(w.kind))) : all;
  let river: string | null = null;
  let gap = reach;
  for (const [id, w] of Object.entries(waters)) {
    if (!w.lines) continue;
    for (const line of w.lines) {
      for (let i = 1; i < line.length; i += 1) {
        const a = project(line[i - 1], view);
        const b = project(line[i], view);
        if (!a.near || !b.near) continue;
        const g = segmentGap(x, y, a.x, a.y, b.x, b.y);
        if (g < gap) {
          gap = g;
          river = id;
        }
      }
    }
  }
  if (river) return river;
  let dot: string | null = null;
  let dotGap = Infinity;
  for (const [id, w] of Object.entries(waters)) {
    if (!w.dot || !w.at) continue;
    const c = project(w.at, view);
    if (!c.near) continue;
    const g = Math.hypot(x - c.x, y - c.y);
    if (g < Math.max(reach, w.dot / EARTH_KM) && g < dotGap) {
      dotGap = g;
      dot = id;
    }
  }
  if (dot) return dot;
  const point = unproject(x, y, view);
  if (!point) return null;
  let best: string | null = null;
  let bestArea = Infinity;
  for (const [id, w] of Object.entries(waters)) {
    for (const ring of w.rings ?? []) {
      if (!inRing(point, ring)) continue;
      const area = ringArea(ring);
      if (area < bestArea) {
        bestArea = area;
        best = id;
      }
    }
  }
  return best;
}

/** The view that brings `[lon, lat]` to the middle of the disc (the latitude kept off the poles). */
export const viewOn = ([lon, lat]: LonLat): GlobeView => ({ lon, lat: Math.max(-70, Math.min(70, lat)) });

/** How far the camera turns away from the target before a question (so the child looks for it), in degrees of longitude. */
export const OPENING_TURN = 70;
/** The tilt of a globe opened for a water of the middle latitudes: the equator a little below the middle. */
export const OPENING_TILT = 15;
/** From this latitude on (either way) a water is near a pole: the globe opens tilted towards that pole. */
export const POLAR_FROM = 60;
/** From this latitude on a water is in the high latitudes (the Baltic, Hudson Bay): tilted a little. */
export const HIGH_FROM = 45;
/** The tilt towards a pole for a polar water — the pole and the ice around it stay in sight as the globe spins
 * (the owner, 2026-11-21: «якщо завдання стосується північного або південного полюсу, глобус має бути трохи
 * нахилений, щоб при обороті було видно полюси»). */
export const POLAR_TILT = 50;
/** The tilt towards a pole for a water of the high latitudes. */
export const HIGH_TILT = 30;

/**
 * Where a whole globe opens before a question about the water at `focus`: turned `OPENING_TURN` away from it, and
 * tilted towards its pole when it lies far north or south. While zoomed out the tilt is kept (one finger only spins
 * the globe about its axis), so the pole of the question stays in sight all round.
 */
export function openingView([lon, lat]: LonLat): GlobeView {
  const far = Math.abs(lat);
  const tilt = far >= POLAR_FROM ? POLAR_TILT : far >= HIGH_FROM ? HIGH_TILT : OPENING_TILT;
  return { lon: lon + OPENING_TURN, lat: far >= HIGH_FROM ? Math.sign(lat) * tilt : tilt };
}
