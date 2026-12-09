/**
 * The geometry of a game's star path (`docs/architecture/star-path.md`): where every step's star stands, the road of
 * light through them, which side of a star is free for what waits on it, and where the child's avatar stands.
 *
 * The road winds up the screen in wide S-turns: it crosses the screen on gentle slopes and turns at the sides in
 * round bends. Stars stand at equal distances ALONG the road (not at equal heights), so they never bunch on a bend.
 * Each game winds its own way — direction, bend size and rhythm come from its id — and keeps it everywhere.
 *
 * Pure (no React, no DOM, no `@/` imports): runs under `node --test`.
 */
import { giftTierOf, hasChest, type GiftTier } from './pathStops.ts';
import { hasKey, hasResident } from './keySteps.ts';
import { isCheckpointStep } from '../../game/engine/recall.ts';

export interface PathLayoutInput {
  /** The game's path key (`module:sub`): the seed of its own winding. */
  gameId: string;
  /** Steps of the path, checkpoints included: `subSteps(sub, country)`. */
  totalSteps: number;
  /** The step the child stands on (the avatar stands beside it). */
  currentStep: number;
  /** The furthest step ever reached: rewards below it are picked up. */
  bestStep: number;
  /** Whether this game brings residents (a planet has one of its kind). */
  residents: boolean;
  /** Width of the box the path is drawn in, px. */
  viewportWidth: number;
  /** How far from its star a reward stands, px (default `ASIDE_GAP`; the avatar keeps `ASIDE_GAP`). */
  rewardGap?: number;
}

export type RewardKind = 'key' | 'gift' | 'chest' | 'resident';

export interface PathReward {
  kind: RewardKind;
  /** Gifts: 5th step, 10th step, the last one. */
  tier?: Exclude<GiftTier, null>;
  collected: boolean;
}

export interface Point {
  x: number;
  y: number;
}

export interface PathNodeLayout extends Point {
  step: number;
  /** How far along the road, px from its start. */
  along: number;
  state: 'done' | 'current' | 'future';
  isCheckpoint: boolean;
  /** The side of the star with more room: what waits on the step stands there. */
  openSide: 'left' | 'right';
  /** Where that thing stands. */
  aside: Point;
  reward?: PathReward;
}

export interface PathLayoutModel {
  width: number;
  totalHeight: number;
  nodes: PathNodeLayout[];
  avatarAnchor: Point & { step: number; side: 'left' | 'right' };
  /** The road, sampled densely from its start under step 1 to its end over the last step. */
  road: { x: number; y: number; along: number }[];
}

/** Room kept between the stars and the screen's sides. */
export const PADDING_X = 58;
/** Distance between two stars along the road. */
export const STEP_GAP = 88;
/** How far from its star a reward or the avatar stands. */
export const ASIDE_GAP = 60;
/** Room over the last star and under the first (the bottom holds «more games» and the play button). */
export const TOP_ROOM = 70;
export const BOTTOM_ROOM = 170;
/** How far the road runs on past the first and the last star. */
const LEAD = 70;
/** What stays clear of the sides for a reward or the avatar. */
const ASIDE_EDGE = 28;

/** FNV-1a. */
function hash(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** A game's own winding, drawn from its id. */
export function windingOf(gameId: string) {
  const h = hash(gameId);
  const part = (shift: number) => ((h >>> shift) & 0xff) / 255;
  return {
    /** Which way the first bend goes. */
    dir: h & 1 ? 1 : -1,
    /** Rise of the road per radian of a bend, px: smaller is more bends. */
    rise: 62 + part(1) * 12,
    /** Where on its wave the road starts. */
    phase: 0.15 + part(17) * 0.5,
    /** A light second wave, so no two roads look alike. */
    wobble: 1.6 + part(25) * 1.2,
  };
}

const cache = new Map<string, Shape>();

/**
 * Smooth per-turn values for a game: `turn(u, channel, lo, hi)` — a number in lo…hi for the road at `u`, fixed for
 * each half-turn (π of `u`) and blended between neighbours with a cosine, so the road never jumps.
 */
function turnsOf(gameId: string): (u: number, channel: number, lo: number, hi: number) => number {
  const known = new Map<string, number>();
  const at = (k: number, channel: number) => {
    const id = `${k}#${channel}`;
    let v = known.get(id);
    if (v === undefined) {
      v = hash(`${gameId}#turn#${channel}#${k}`) / 4294967296;
      known.set(id, v);
    }
    return v;
  };
  return (u, channel, lo, hi) => {
    const t = u / Math.PI;
    const k = Math.floor(t);
    const f = (1 - Math.cos((t - k) * Math.PI)) / 2;
    const v = at(k, channel) * (1 - f) + at(k + 1, channel) * f;
    return lo + (hi - lo) * v;
  };
}

/** The whole path: geometry first (cached per game and width), then the child's state on it. */
export function layoutPath(input: PathLayoutInput): PathLayoutModel {
  const { gameId, totalSteps, currentStep, bestStep, residents, viewportWidth } = input;
  const near = (input.rewardGap ?? ASIDE_GAP) / ASIDE_GAP;
  const width = Math.max(280, Math.round(viewportWidth));
  const id = `${gameId}#${totalSteps}#${width}`;
  let shape = cache.get(id);
  if (!shape) {
    shape = shapeOf(gameId, totalSteps, width);
    cache.set(id, shape);
  }
  const nodes = shape.nodes.map((node): PathNodeLayout => {
    const step = node.step;
    const reward = rewardOf(gameId, step, totalSteps, bestStep, residents);
    return {
      ...node,
      state: step < currentStep ? 'done' : step === currentStep ? 'current' : 'future',
      reward,
    };
  });
  const here = nodes[Math.min(Math.max(currentStep, 1), totalSteps) - 1];
  // The avatar takes the free side; where a reward waits on the same step, it stands on the other one.
  const side = here ? (here.reward ? (here.openSide === 'left' ? 'right' : 'left') : here.openSide) : 'right';
  const spot = here ? (here.reward ? mirror(here, here.aside, width) : here.aside) : { x: width / 2, y: 0 };
  // A reward stands on the same side, at its own distance from the star.
  const placed =
    near === 1
      ? nodes
      : nodes.map((n) => ({
          ...n,
          aside: { x: round(n.x + (n.aside.x - n.x) * near), y: round(n.y + (n.aside.y - n.y) * near) },
        }));
  return {
    width,
    totalHeight: shape.totalHeight,
    road: shape.road,
    nodes: placed,
    avatarAnchor: { step: here?.step ?? 1, side, ...spot },
  };
}

/** What waits on a step: one thing at most (`pathStops.ts`, `keySteps.ts`). */
function rewardOf(game: string, step: number, total: number, best: number, residents: boolean): PathReward | undefined {
  const collected = step < best;
  const tier = giftTierOf(step, total);
  if (tier) return { kind: 'gift', tier, collected };
  if (hasChest(step, total)) return { kind: 'chest', collected };
  if (hasKey(game, step, total)) return { kind: 'key', collected };
  if (residents && hasResident(game, step, total)) return { kind: 'resident', collected };
  return undefined;
}

/** The point on the other side of the star. */
function mirror(node: Point, p: Point, width: number): Point {
  return { x: clamp(2 * node.x - p.x, ASIDE_EDGE, width - ASIDE_EDGE), y: 2 * node.y - p.y };
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

type Shape = Pick<PathLayoutModel, 'totalHeight' | 'road'> & {
  nodes: Omit<PathNodeLayout, 'state' | 'reward'>[];
};

function shapeOf(gameId: string, total: number, width: number): Shape {
  const w = windingOf(gameId);
  const swing = Math.max(20, width / 2 - PADDING_X);
  // The main wave and the light second one together stay inside the padding.
  const a1 = swing / 1.04;
  const a2 = swing - a1;
  const cx = width / 2;
  // Every bend of the road is its own: how wide it swings, how tall it is, how flat the road crosses. Drawn per
  // half-turn from the game's id and blended smoothly between turns — different all the way up, the same in the
  // same place every time.
  const turn = turnsOf(gameId);
  const swingAt = (u: number) => a1 * turn(u, 0, 0.72, 1);
  const xAt = (u: number) => cx + w.dir * (swingAt(u) * Math.sin(u) + a2 * Math.sin(w.wobble * u));
  // Climbs slowly where the road crosses (sin u = 0) and fast in the bends at the sides.
  const climb = (u: number) => w.rise * turn(u, 1, 0.75, 1.3) * (1 - turn(u, 2, 0.3, 0.75) * Math.cos(2 * u));

  // Walk the road in small steps, measuring its length.
  const need = LEAD + Math.max(0, total - 1) * STEP_GAP + LEAD;
  const raw: { x: number; up: number; along: number }[] = [];
  const du = 0.004;
  let u = w.phase - 1;
  let along = 0;
  let prev = { x: xAt(u), up: 0 };
  raw.push({ ...prev, along: 0 });
  while (along < need) {
    const up = prev.up + climb(u + du / 2) * du;
    u += du;
    const next = { x: xAt(u), up };
    along += Math.hypot(next.x - prev.x, next.up - prev.up);
    raw.push({ ...next, along });
    prev = next;
  }
  const bottom = raw[0].up;
  const top = raw[raw.length - 1].up;
  const totalHeight = Math.ceil(TOP_ROOM + (top - bottom) + BOTTOM_ROOM);
  const yOf = (up: number) => totalHeight - BOTTOM_ROOM - (up - bottom);

  // The road kept every ~5 px of its length: smooth enough, light to draw.
  const road: Shape['road'] = [];
  let kept = -Infinity;
  for (const p of raw) {
    if (p.along - kept < 5 && p !== raw[raw.length - 1]) continue;
    kept = p.along;
    road.push({ x: round(p.x), y: round(yOf(p.up)), along: round(p.along) });
  }

  // Stars at equal distances along the road.
  const centres: (Point & { along: number; tx: number; ty: number })[] = [];
  let i = 0;
  for (let step = 1; step <= total; step += 1) {
    const at = LEAD + (step - 1) * STEP_GAP;
    while (i < raw.length - 2 && raw[i + 1].along < at) i += 1;
    const a = raw[i];
    const b = raw[i + 1];
    const k = b.along > a.along ? (at - a.along) / (b.along - a.along) : 0;
    const x = a.x + (b.x - a.x) * k;
    const y = yOf(a.up + (b.up - a.up) * k);
    const len = Math.hypot(b.x - a.x, b.up - a.up) || 1;
    centres.push({ x, y, along: at, tx: (b.x - a.x) / len, ty: -(b.up - a.up) / len });
  }

  // The free side of each star: of the two points across the road, the one further from the other stars and the road.
  const nodes: Shape['nodes'] = centres.map((c, idx) => {
    const options = [1, -1].map((s) => ({
      x: clamp(c.x - s * c.ty * ASIDE_GAP, ASIDE_EDGE, width - ASIDE_EDGE),
      y: c.y + s * c.tx * ASIDE_GAP,
    }));
    const room = (p: Point) => {
      let near = Infinity;
      for (let j = Math.max(0, idx - 4); j <= Math.min(centres.length - 1, idx + 4); j += 1) {
        if (j !== idx) near = Math.min(near, Math.hypot(centres[j].x - p.x, centres[j].y - p.y) - 30);
      }
      // The road itself, its other turns included: a thing must not sit on it.
      for (const r of road) {
        if (Math.abs(r.along - c.along) > 5 * STEP_GAP) continue;
        near = Math.min(near, Math.hypot(r.x - p.x, r.y - p.y));
      }
      return near;
    };
    const aside = room(options[0]) >= room(options[1]) ? options[0] : options[1];
    return {
      step: idx + 1,
      x: round(c.x),
      y: round(c.y),
      along: c.along,
      isCheckpoint: isCheckpointStep(idx + 1),
      openSide: aside.x < c.x ? 'left' : 'right',
      aside: { x: round(aside.x), y: round(aside.y) },
    };
  });

  return { totalHeight, road, nodes };
}

const round = (v: number) => Math.round(v * 10) / 10;

/** The road between two lengths along it, as an SVG path. */
export function roadPath(model: Pick<PathLayoutModel, 'road'>, from = 0, to = Infinity): string {
  let d = '';
  for (const p of model.road) {
    if (p.along < from - 5 || p.along > to + 5) continue;
    d += `${d ? 'L' : 'M'}${p.x} ${p.y}`;
  }
  return d;
}

/** The steps to draw for a scroll position: those within `buffer` steps of what is on screen. */
export function visibleRange(
  model: Pick<PathLayoutModel, 'nodes'>,
  viewTop: number,
  viewHeight: number,
  buffer = 6,
): { fromStep: number; toStep: number } {
  const seen = model.nodes.filter((n) => n.y >= viewTop - 60 && n.y <= viewTop + viewHeight + 60);
  const total = model.nodes.length;
  if (seen.length === 0) {
    // Nothing on screen (scrolled past an end): the nearest end.
    const nearTop = model.nodes.length > 0 && viewTop < model.nodes[total - 1].y;
    return nearTop ? { fromStep: Math.max(1, total - 2 * buffer), toStep: total } : { fromStep: 1, toStep: Math.min(total, 2 * buffer) };
  }
  const steps = seen.map((n) => n.step);
  return { fromStep: Math.max(1, Math.min(...steps) - buffer), toStep: Math.min(total, Math.max(...steps) + buffer) };
}

/** Little sparkles strewn along the road: the same for the same game everywhere. */
export function sparklesOf(model: PathLayoutModel, gameId: string): { x: number; y: number; along: number; size: number; delay: number }[] {
  let state = hash(`${gameId}#sparkles`);
  const next = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
  const out: { x: number; y: number; along: number; size: number; delay: number }[] = [];
  const road = model.road;
  for (let i = 0; i < road.length; i += 7) {
    const p = road[i];
    const off = (next() - 0.5) * 70;
    out.push({
      x: round(clamp(p.x + off, 6, model.width - 6)),
      y: round(p.y + (next() - 0.5) * 50),
      along: p.along,
      size: 4 + next() * 8,
      delay: round(next() * 3),
    });
  }
  return out;
}

/**
 * The «far away» effect — a true perspective of a road going away from the child. `linearY` is where a point of the
 * path would be on a flat screen. Below the line at `from` (a share of the screen's height, counted from the bottom)
 * nothing changes. Above it the road goes into the distance: a point `d` px further stands only `d·s` px higher and
 * is `s` times its size, s = 1 / (1 + d/D). So far stars are smaller AND closer together, and while the page scrolls
 * they come nearer, growing and moving apart. D is chosen so that the top edge of the screen shows things at `scale`.
 */
export function project(linearY: number, viewHeight: number, from: number, scale: number): { y: number; s: number } {
  const y0 = viewHeight * (1 - from);
  if (from >= 1 || scale >= 1 || viewHeight <= 0 || linearY >= y0) return { y: linearY, s: 1 };
  const depth = y0 / (1 - scale);
  const d = y0 - linearY;
  const s = 1 / (1 + d / depth);
  return { y: y0 - d * s, s };
}

/**
 * The steps to draw for a frame: those whose star is on screen after `project`, and `buffer` more at each end.
 * `top` is where the path's top edge would be on a flat screen (its box's `getBoundingClientRect().top`).
 */
export function visibleSteps(
  model: Pick<PathLayoutModel, 'nodes'>,
  top: number,
  viewHeight: number,
  from: number,
  scale: number,
  buffer = 4,
): { fromStep: number; toStep: number } {
  const total = model.nodes.length;
  let lo = Infinity;
  let hi = -Infinity;
  for (const n of model.nodes) {
    const { y } = project(top + n.y, viewHeight, from, scale);
    if (y < -80 || y > viewHeight + 80) continue;
    lo = Math.min(lo, n.step);
    hi = Math.max(hi, n.step);
  }
  if (lo === Infinity) {
    const below = total > 0 && top + model.nodes[0].y < 0;
    return below ? { fromStep: Math.max(1, total - 2 * buffer), toStep: total } : { fromStep: 1, toStep: Math.min(total, 2 * buffer) };
  }
  return { fromStep: Math.max(1, lo - buffer), toStep: Math.min(total, hi + buffer) };
}

/** A slow, smooth wave in −1…1 along the road: what makes the road's edges uneven. Its own for every `seed`. */
export function edgeNoise(along: number, seed: number): number {
  const p = seed * 2.399;
  return 0.5 * Math.sin(along / 61 + p) + 0.3 * Math.sin(along / 23 + p * 1.7) + 0.2 * Math.sin(along / 137 + p * 0.6);
}

/** A band of varying width along a line: its outline as a closed SVG path. Each point carries its own width. */
export function ribbonPath(points: readonly { x: number; y: number; w: number }[]): string {
  const n = points.length;
  if (n < 2) return '';
  const left: string[] = [];
  const right: string[] = [];
  for (let i = 0; i < n; i += 1) {
    const a = points[Math.max(0, i - 1)];
    const b = points[Math.min(n - 1, i + 1)];
    const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    const nx = -(b.y - a.y) / len;
    const ny = (b.x - a.x) / len;
    const h = points[i].w / 2;
    left.push(`${round(points[i].x + nx * h)} ${round(points[i].y + ny * h)}`);
    right.push(`${round(points[i].x - nx * h)} ${round(points[i].y - ny * h)}`);
  }
  return `M${left.join('L')}L${right.reverse().join('L')}Z`;
}
