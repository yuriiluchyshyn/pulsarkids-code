/**
 * The globe of «Моря та океани» (UI_GLOBE_EXPLORER) — plain maths, no library: an orthographic view of the Earth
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

/**
 * Where a point of the Earth is on the disc of radius 1 (x right, y up), and whether it is on the near side.
 * A point on the far side is pushed to the rim: a sea half hidden behind the globe is drawn up to its edge.
 */
export function project([lon, lat]: LonLat, view: GlobeView): { x: number; y: number; near: boolean } {
  const l = (lon - view.lon) * RAD;
  const p = lat * RAD;
  const p0 = view.lat * RAD;
  const x = Math.cos(p) * Math.sin(l);
  const y = Math.cos(p0) * Math.sin(p) - Math.sin(p0) * Math.cos(p) * Math.cos(l);
  const z = Math.sin(p0) * Math.sin(p) + Math.cos(p0) * Math.cos(p) * Math.cos(l);
  if (z >= 0) return { x, y, near: true };
  const r = Math.hypot(x, y) || 1;
  return { x: x / r, y: y / r, near: false };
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

/** A water on the globe: a sea's rings, or a river's lines. */
export interface GlobeWater {
  kind: 'ocean' | 'sea' | 'gulf' | 'strait' | 'river';
  rings?: LonLat[][];
  lines?: LonLat[][];
  at?: LonLat;
}

/**
 * Which water a tap at disc point (x, y) means: a river close to the finger (within `reach` of the disc's radius)
 * first, then the smallest water whose rings hold the point under the finger. Null: land, or off the globe.
 */
export function waterAt(x: number, y: number, view: GlobeView, waters: Readonly<Record<string, GlobeWater>>, reach = 0.035): string | null {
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
