import { DEFAULT_ORBIT_CONFIG, type OrbitConfig } from './config.ts';

/**
 * Where each thing on the orbit stands (`@pulsar/orbit`, `docs/architecture/hub-scene.md`). Pure: no React, no
 * DOM — the scene asks it on every frame, the tests ask it directly.
 *
 * The orbit is an ellipse lying flat in space, `a` wide (half-width) and `b` deep (half-depth), seen in true
 * perspective by a camera standing `D` before its near point and above it. The front thing is the anchor: its size
 * and place on the screen come only from the config (`frontSize`, `frontY`), and every other thing is smaller by
 * how much farther it is (`D / z`). So `width`, `depth`, the tilt and the camera's distance stretch the orbit
 * behind the front thing and never move it.
 *
 * Turning the orbit is one angle: thing `i` sits at `φ = angle + i·2π/n` round the ring from the front, so with
 * `angle = 0` thing 0 is in front.
 */

const TAU = Math.PI * 2;
const FRONT = Math.PI / 2;

/** The camera distance at which `frontSize` and `width` are what the config says; nearer zooms in, farther out. */
const REF_DISTANCE = 0.5;
/** Margins at the scene's edges, px. */
const EDGE = 6;
/**
 * The unit every size of the config is counted in: the scene's width on a phone; on a wide screen no more than a
 * phone-like column (by the scene's height, at most `UNIT_MAX`) — so a desktop shows the same orbit as a phone.
 */
const UNIT_MAX = 460;
const UNIT_PER_HEIGHT = 1;
export const orbitUnit = (width: number, height: number) => Math.min(width, height * UNIT_PER_HEIGHT, UNIT_MAX);
/** How strongly the things next to the front one are pushed away from it; the one that hides least is picked. */
const SPREADS = [0, 1, 2, 3, 4];
/** Turns sampled between two snaps when checking how much the things hide each other. */
const SAMPLES = 12;
/** Where along the ring the things stand: `warp[k]` is the angle from the front (0 … π) of the place `k / WARP_STEPS` of the way round half the ring. */
const WARP_STEPS = 360;

/** The orbit and the camera, in px of the front plane. */
interface Space {
  a: number;
  b: number;
  /** From the camera to the front point. */
  d: number;
  /** The camera's height above the orbit's plane. */
  h: number;
  /** Sizes are `near` to this power (`backScale`). */
  power: number;
}

interface Projected {
  /** Across from the scene's middle, px. */
  x: number;
  /** Down from the front point, px (≤ 0: the far part is higher). */
  y: number;
  /** How big a thing there looks against the front one: `D / z`. */
  near: number;
  /** How big a thing there is drawn against the front one: `near` to the power `backScale` asks for. */
  size: number;
}

/** A point of the ring at angle θ (θ = π/2 is the point nearest the camera), as the camera sees it. */
function project(s: Space, theta: number): Projected {
  const z = s.d + s.b - s.b * Math.sin(theta);
  const near = s.d / z;
  return { x: s.a * Math.cos(theta) * near, y: s.h * (near - 1), near, size: near ** s.power };
}

/**
 * Not at even angles, but so that each thing gets a stretch of the line as long as it is big — at even angles the
 * far things, small and seen edge-on, would crowd together.
 */
function makeWarp(s: Space, spread: number, even: number): Float64Array {
  const fine = 720;
  const bySize = new Float64Array(fine + 1);
  let prev = project(s, FRONT);
  for (let k = 1; k <= fine; k++) {
    const delta = (k / fine) * Math.PI;
    const cur = project(s, FRONT + delta);
    const len = Math.hypot(cur.x - prev.x, cur.y - prev.y);
    const mid = delta - Math.PI / fine / 2;
    bySize[k] = bySize[k - 1] + (len / ((prev.size + cur.size) / 2)) * (1 + spread * Math.exp(-((mid / 0.4) ** 2)));
    prev = cur;
  }
  // Mixed with even angles (`evenSpacing`): by size alone, on a wide orbit the front one's neighbours stay almost as
  // near as it is and the next ones drop far behind.
  const cum = new Float64Array(fine + 1);
  for (let k = 0; k <= fine; k++) cum[k] = (1 - even) * (bySize[k] / bySize[fine]) + even * (k / fine);
  const warp = new Float64Array(WARP_STEPS + 1);
  let j = 0;
  for (let k = 0; k <= WARP_STEPS; k++) {
    const target = (k / WARP_STEPS) * cum[fine];
    while (j < fine && cum[j + 1] < target) j++;
    const span = cum[j + 1] - cum[j] || 1;
    warp[k] = ((j + (target - cum[j]) / span) / fine) * Math.PI;
  }
  warp[WARP_STEPS] = Math.PI;
  return warp;
}

function warped(warp: Float64Array, phi: number): number {
  const a = Math.abs(phi);
  const pos = (a / Math.PI) * WARP_STEPS;
  const k = Math.min(WARP_STEPS - 1, Math.floor(pos));
  return Math.sign(phi) * (warp[k] + (warp[k + 1] - warp[k]) * (pos - k));
}

const wrapPi = (a: number) => a - TAU * Math.floor((a + Math.PI) / TAU);

export interface OrbitGeometry {
  count: number;
  /** The scene's size in px. */
  width: number;
  height: number;
  /** The scene's middle across, px. */
  cx: number;
  /** The front point on the screen, px. */
  frontX: number;
  frontY: number;
  /** The orbit and the camera. */
  space: Space;
  /** Where along the ring the things stand (`makeWarp`). */
  warp: Float64Array;
  /** The front thing's own diameter, px (before `frontScale`). */
  baseSize: number;
  planetScale: number;
  frontScale: number;
  frontLift: number;
  /** How far the front one's two neighbours move toward it along the orbit (share of one step between planets). */
  sideShift: number;
  backOpacity: number;
  /** How visible the dashed line is (0 — hidden). */
  lineOpacity: number;
  /** The biggest a thing gets (the front one with `frontScale`), px; every thing is a share of it (`PlanetPlace.scale`). */
  frontSize: number;
  /** The farthest thing against the front one. */
  minScale: number;
  /** How much nearer the camera stands than `REF_DISTANCE`: everything on the screen is this much bigger. */
  zoom: number;
}

interface Raw {
  p: Projected;
  depth: number;
  sin: number;
  /** How much this one is «the front one» (0 … 1): 1 in front, 0 from its neighbours' places on. */
  front: number;
  /** How much this one is «a neighbour of the front one» (0 … 1): 1 right next to it, 0 in front and two places off. */
  side: number;
}

function raw(warp: Float64Array, s: Space, count: number, index: number, angle: number, shift = 0): Raw {
  const phi = wrapPi(angle + (index * TAU) / count);
  const step = TAU / Math.max(2, count);
  // `sideShift`: the front one's neighbours stand closer to it along the orbit (most right next to it, none in front
  // or two places off; |shift| ≤ 1 keeps the order of the planets).
  const near = Math.max(0, 1 - Math.abs(Math.abs(phi) - step) / step);
  const moved = phi - Math.sign(phi) * shift * step * near;
  const theta = FRONT + warped(warp, moved);
  const sin = Math.sin(theta);
  const t = Math.max(0, 1 - Math.abs(phi) / step);
  const side = Math.max(0, 1 - Math.abs(Math.abs(phi) - step) / step);
  return { p: project(s, theta), depth: (sin + 1) / 2, sin, front: t * t, side };
}

/** How much bigger the config makes a thing (`planetScale`, and `frontScale` for the one in front). */
const growOf = (g: Pick<OrbitConfig, 'planetScale' | 'frontScale'>, front: number) => g.planetScale * (1 + (g.frontScale - 1) * front);

/** How much of the smaller circle (radius `r`) a bigger one (radius `R`) `dist` away covers, as a share of it. */
function hiddenShare(dist: number, R: number, r: number): number {
  if (dist >= R + r) return 0;
  if (dist <= Math.abs(R - r)) return 1;
  const a =
    r * r * Math.acos((dist * dist + r * r - R * R) / (2 * dist * r)) +
    R * R * Math.acos((dist * dist + R * R - r * r) / (2 * dist * R)) -
    0.5 * Math.sqrt((-dist + r + R) * (dist + r - R) * (dist - r + R) * (dist + r + R));
  return a / (Math.PI * r * r);
}

/** The most any thing hides behind a nearer one, at any turn between two snaps. */
function worstHidden(warp: Float64Array, s: Space, n: number, size: number, shift: number): number {
  let worst = 0;
  const step = TAU / n;
  for (let k = 0; k < SAMPLES; k++) {
    const frame = Array.from({ length: n }, (_, i) => {
      const q = raw(warp, s, n, i, (k * step) / SAMPLES, shift);
      return { x: q.p.x, y: q.p.y, r: (size / 2) * q.p.size };
    });
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const p = frame[i];
        const o = frame[j];
        const big = p.r >= o.r ? p : o;
        const small = p.r >= o.r ? o : p;
        worst = Math.max(worst, hiddenShare(Math.hypot(p.x - o.x, p.y - o.y), big.r, small.r));
      }
    }
  }
  return worst;
}

const cache = new Map<string, OrbitGeometry>();

/**
 * The orbit for `count` things in a scene `width` × `height`. The front thing's size and place come from
 * `frontSize` and `frontY` only; the orbit stretches behind it by `width`, `depth`, `pitchDeg` and
 * `cameraDistance`.
 */
export function orbitGeometry(count: number, width: number, height: number, config: Partial<OrbitConfig> = {}): OrbitGeometry {
  const n = Math.max(1, count);
  const c: OrbitConfig = { ...DEFAULT_ORBIT_CONFIG, ...config };
  const key = `${n}:${Math.round(width)}:${Math.round(height)}:${JSON.stringify(c)}`;
  const known = cache.get(key);
  if (known) return known;

  // The anchor: the front thing's size and place.
  const unit = orbitUnit(width, height);
  const baseSize = (c.frontSize === 'auto' ? 0.42 : c.frontSize) * unit;
  const size = baseSize * c.planetScale;
  const frontY = c.frontY === 'auto' ? height - EDGE - size * c.frontScale * 0.5 : c.frontY * height;
  const b = Math.max(4, c.depth * unit);
  const d = Math.max(4, c.cameraDistance * unit);
  // `backScale`: the sizes follow the same perspective as the places (`near`), raised to the power that makes the
  // farthest thing that big — the order and the even fall stay, only steeper or gentler.
  const nearBack = d / (d + 2 * b);
  const backAt = c.backScale === 'perspective' ? null : Math.min(0.95, Math.max(0.01, c.backScale));
  const power = backAt === null ? 1 : Math.log(backAt) / Math.log(nearBack);
  const pitch = (Math.min(85, Math.max(0, c.pitchDeg)) * Math.PI) / 180;
  // The camera's height comes from the tilt alone (looking `pitch` down at a point one unit beyond the front one):
  // a deeper orbit goes farther away, toward the horizon, and never lifts the camera.
  const h = (d + unit) * Math.tan(pitch);
  const spaceFor = (a: number): Space => ({ a, b, d, h, power });
  // How far across the screen the orbit's line reaches (with the things on it, for 'fit').
  const reachOf = (a: number, withThings: boolean) => {
    const s = spaceFor(a);
    let reach = 0;
    for (let k = 0; k <= 72; k++) {
      const p = project(s, (k / 72) * TAU);
      reach = Math.max(reach, Math.abs(p.x) + (withThings ? (size / 2) * p.size : 0));
    }
    return reach;
  };
  // The orbit's real width that makes its line reach as far across as the config says.
  // The camera's distance zooms the whole orbit (`REF_DISTANCE`: as the config says); 'fit' still fits.
  const zoom = REF_DISTANCE / Math.max(0.02, c.cameraDistance);
  const goal = c.width === 'fit' ? (width / 2 - EDGE) / zoom : Math.max(0.02, c.width) * unit;
  let lo = 1;
  let hi = width * 400;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (reachOf(mid, c.width === 'fit') <= goal) lo = mid;
    else hi = mid;
  }
  const space = spaceFor(lo);

  // The spacing that hides the things least.
  const even = Math.min(1, Math.max(0, c.evenSpacing));
  let warp = makeWarp(space, SPREADS[0], even);
  if (n > 1) {
    let best = Infinity;
    for (const spread of SPREADS) {
      const w = makeWarp(space, spread, even);
      const worst = worstHidden(w, space, n, size, Math.min(1, Math.max(-1, c.sideShift)));
      if (worst < best - 1e-3) {
        best = worst;
        warp = w;
      }
    }
  }

  const back = project(space, -FRONT).size;
  const geo: OrbitGeometry = {
    count: n,
    width,
    height,
    cx: width / 2,
    frontX: width / 2,
    frontY,
    space,
    warp,
    baseSize: baseSize * zoom,
    zoom,
    planetScale: c.planetScale,
    frontScale: c.frontScale,
    frontLift: c.frontLift,
    sideShift: Math.min(1, Math.max(-1, c.sideShift)),
    backOpacity: Math.min(1, Math.max(0, c.backOpacity)),
    lineOpacity: Math.min(1, Math.max(0, c.lineOpacity)),
    frontSize: size * zoom * Math.max(1, c.frontScale),
    minScale: (size * back) / (size * Math.max(1, c.frontScale)),
  };
  if (cache.size > 64) cache.clear();
  cache.set(key, geo);
  return geo;
}

/** The dashed line of the orbit: its back half (behind the things) or its front half, as an SVG path. */
export function orbitPath(geo: OrbitGeometry, half: 'back' | 'front'): string {
  const from = half === 'back' ? Math.PI : 0;
  const points: string[] = [];
  for (let k = 0; k <= 48; k++) {
    const p = project(geo.space, from + (k * Math.PI) / 48);
    const x = geo.frontX + p.x * geo.zoom;
    const y = geo.frontY + p.y * geo.zoom;
    points.push(`${k === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return points.join(' ');
}

export interface PlanetPlace {
  index: number;
  /** The centre of the thing, px from the scene's top-left. */
  x: number;
  y: number;
  /** Its size against `OrbitGeometry.frontSize`. */
  scale: number;
  /** 1 in front, 0 at the back. */
  depth: number;
  /** How visible it is: `backOpacity` at the back, rising evenly to 1 in front. */
  opacity: number;
  /** Its stacking order: nearer is higher. */
  z: number;
  /** On the far half of the ring. */
  back: boolean;
}

/** Where thing `index` stands when the orbit is turned by `angle`. */
export function planetAt(geo: OrbitGeometry, index: number, angle: number): PlanetPlace {
  const q = raw(geo.warp, geo.space, geo.count, index, angle, geo.sideShift);
  const size = geo.baseSize * q.p.size * growOf(geo, q.front);
  // The front one rises by `frontLift`.
  return {
    index,
    x: geo.frontX + q.p.x * geo.zoom,
    y: geo.frontY + q.p.y * geo.zoom - geo.frontLift * q.front,
    scale: size / geo.frontSize,
    depth: q.depth,
    opacity: geo.backOpacity + (1 - geo.backOpacity) * q.depth,
    z: Math.round(10 + q.depth * 1000),
    back: q.sin < 0,
  };
}

/** Every thing's place at once. */
export function orbitPlaces(geo: OrbitGeometry, angle: number): PlanetPlace[] {
  return Array.from({ length: geo.count }, (_, i) => planetAt(geo, i, angle));
}

/** One step of the orbit: the angle between two neighbours. */
export const orbitStep = (count: number): number => TAU / Math.max(1, count);

/** The angle the orbit settles on after a swipe: the nearest one that puts a thing in front. */
export function snapAngle(angle: number, count: number): number {
  const step = orbitStep(count);
  return Math.round(angle / step) * step;
}

/** Which thing is in front at `angle` (the nearest to it, when between two). */
export function frontIndex(angle: number, count: number): number {
  const n = Math.max(1, count);
  const i = Math.round(-angle / orbitStep(n));
  return ((i % n) + n) % n;
}

/** The angle that puts thing `index` in front, the nearest to `from` — the orbit turns the short way. */
export function angleFor(index: number, count: number, from = 0): number {
  const base = -index * orbitStep(count);
  return base + Math.round((from - base) / TAU) * TAU;
}

/**
 * How far a finger travels for the orbit to turn as if it dragged the front thing: 0.7 — 30 % less than the thing
 * itself moves, so a short swipe on a phone is enough to bring the neighbour to the front.
 */
export const SWIPE_TRAVEL = 0.7;

/** How much a swipe of `dx` px along the front of the orbit turns it (the front thing runs a bit ahead of the finger). */
export const swipeAngle = (geo: OrbitGeometry, dx: number): number => -dx / (geo.space.a * geo.zoom * SWIPE_TRAVEL);
