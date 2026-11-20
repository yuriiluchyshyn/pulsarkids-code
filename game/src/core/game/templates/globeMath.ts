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

/**
 * The part of a ring (a sea, a piece of land, a mountain range) on the near side of the globe, as points of the disc
 * — or null when all of it is behind. Where the ring goes behind the globe it is cut at the horizon and closed along
 * the rim, the way round its hidden part went. (Pushing the hidden points to the rim, as before, drew chords
 * across the disc and let the far side show through when the globe was turned.)
 */
export function clipRing(ring: readonly LonLat[], view: GlobeView): [number, number][] | null {
  const n = ring.length;
  if (n < 3) return null;
  const pts = ring.map((p) => turned(p, view));
  const first = pts.findIndex((p) => p[2] >= 0);
  if (first < 0) return null;
  if (pts.every((p) => p[2] >= 0)) return pts.map(([x, y]) => [x, y]);
  const out: [number, number][] = [];
  const wrap = (d: number) => {
    while (d > Math.PI) d -= 2 * Math.PI;
    while (d < -Math.PI) d += 2 * Math.PI;
    return d;
  };
  const rim = (a: [number, number, number], b: [number, number, number]): number => {
    const t = a[2] / (a[2] - b[2]);
    return Math.atan2(a[1] + (b[1] - a[1]) * t, a[0] + (b[0] - a[0]) * t);
  };
  // Behind the globe the ring is followed by the direction its hidden points lie in, seen from the middle of the disc:
  // the rim is walked the same way round and as far — a small island just over the horizon closes with a short arc,
  // a continent wrapping round the back with a long one.
  let exit = 0;
  let last = 0;
  let turn = 0;
  out.push([pts[first][0], pts[first][1]]);
  for (let k = 0; k < n; k += 1) {
    const a = pts[(first + k) % n];
    const b = pts[(first + k + 1) % n];
    const aNear = a[2] >= 0;
    const bNear = b[2] >= 0;
    if (aNear && bNear) out.push([b[0], b[1]]);
    else if (aNear && !bNear) {
      exit = rim(a, b);
      last = exit;
      turn = 0;
      const ang = Math.atan2(b[1], b[0]);
      turn += wrap(ang - last);
      last = ang;
    } else if (!aNear && !bNear) {
      const ang = Math.atan2(b[1], b[0]);
      turn += wrap(ang - last);
      last = ang;
    } else {
      const entry = rim(a, b);
      turn += wrap(entry - last);
      const steps = Math.max(1, Math.ceil(Math.abs(turn) / ARC_STEP));
      for (let i = 0; i <= steps; i += 1) {
        const ang = exit + (turn * i) / steps;
        out.push([Math.cos(ang), Math.sin(ang)]);
      }
      out.push([b[0], b[1]]);
    }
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
 * rings hold the point under the finger. On a question about oceans (`oceans`) a sea counts as its ocean. Null:
 * land, or off the globe.
 */
export function waterAt(
  x: number,
  y: number,
  view: GlobeView,
  waters: Readonly<Record<string, GlobeWater>>,
  reach = 0.035,
  oceans = false,
): string | null {
  const hit = anyWaterAt(x, y, view, waters, reach);
  if (!oceans || !hit) return hit;
  const w = waters[hit];
  return w.kind === 'ocean' ? hit : (w.ocean ?? hit);
}

function anyWaterAt(x: number, y: number, view: GlobeView, waters: Readonly<Record<string, GlobeWater>>, reach: number): string | null {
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
