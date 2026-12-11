/**
 * What the WebGL star path draws as pictures (`scene.ts`): sparkles, stars with their numbers, the halo, the arrows of
 * every fifth star, the ring of a picked star, and what waits beside a star — one instanced batch, in painting order.
 * Each sprite stands at a point of the flat path; `scene.ts` projects it (perspective) and animates it on the GPU.
 *
 * Pure (types only from the app): runs under `node --test` (`tests/pathSprites.test.ts`).
 */
import type { PathLayoutModel, PathNodeLayout, PathReward } from '@/core/child/progress/pathLayout';

/** The pictures of the atlas (`atlas.ts`). */
export type ArtCell =
  | 'star'
  | 'star-future'
  | 'star-special'
  | 'key'
  | 'gift'
  | 'gift-big'
  | 'trophy'
  | 'crystals'
  | 'ring'
  | 'halo'
  | 'selected'
  | 'sparkle';

/** How a star's number is written: dark on gold, white on a star ahead, white with a violet shadow on every fifth. */
export type GlyphStyle = 'dark' | 'white' | 'whiteShadow';

/** A place in the atlas, 0…1 from its top-left corner. */
export interface Rect {
  u0: number;
  v0: number;
  u1: number;
  v1: number;
}

export interface Glyph {
  rect: Rect;
  /** Size of the glyph's box and its advance, px at `AtlasMap.glyphFont`. */
  w: number;
  h: number;
  adv: number;
}

export interface AtlasMap {
  cell(id: ArtCell): Rect | undefined;
  glyph(style: GlyphStyle, ch: string): Glyph | undefined;
  /** The font size the glyphs were drawn at, px. */
  glyphFont: number;
}

/** How a sprite moves (`scene.ts` vertex shader). */
export const ANIM = { none: 0, pulse: 1, halo: 2, spin: 3, twinkle: 4 } as const;

export interface SpriteBuffers {
  count: number;
  /** Point on the flat path, px. */
  center: Float32Array;
  /** Width, height at full size, px. */
  size: Float32Array;
  /** Shift from the point at full size, px (a number's digits). */
  offset: Float32Array;
  uv: Float32Array;
  /** Base alpha, paler far away (1/0), animation (`ANIM`), its beat (s). */
  look: Float32Array;
  /** The step whose star the sprite belongs to (it shrinks while pressed), −1 for none. */
  step: Float32Array;
}

const REM = 16;

/** The star's box, px (`StarPathMap.module.css`: `.star`, `.special`, `.future`, `.current`). */
export function starBox(n: Pick<PathNodeLayout, 'state' | 'isCheckpoint'>, k: number): number {
  const base =
    n.state === 'current' ? (n.isCheckpoint ? 80 : 74) : n.state === 'future' ? (n.isCheckpoint ? 50 : 44) : n.isCheckpoint ? 64 : 58;
  return base * k;
}

/** The star's number size, px. */
function numberFont(n: Pick<PathNodeLayout, 'state'>, k: number): number {
  return (n.state === 'current' ? 1.7 : n.state === 'future' ? 0.9 : 1.15) * REM * k;
}

function glyphStyle(n: Pick<PathNodeLayout, 'state' | 'isCheckpoint'>): GlyphStyle {
  if (n.state === 'future') return 'white';
  return n.isCheckpoint ? 'whiteShadow' : 'dark';
}

/** The picture of what waits on a step; a resident is drawn in HTML (`CreatureArt`). */
export function rewardCell(reward: PathReward): ArtCell | null {
  if (reward.kind === 'resident') return null;
  if (reward.kind === 'key') return 'key';
  if (reward.kind === 'chest') return 'crystals';
  if (reward.tier === 'biggest') return 'trophy';
  if (reward.tier === 'big') return 'gift-big';
  return 'gift';
}

export interface SpriteOptions {
  starSize: number;
  rewardSize: number;
  /** The passed step picked to play again (its star gets a white ring). */
  selected: number;
}

/** Every sprite of the path, in painting order: sparkles, stars far-first, then what waits beside them. */
export function buildSprites(
  model: Pick<PathLayoutModel, 'nodes'>,
  sparkles: readonly { x: number; y: number; size: number; delay: number }[],
  atlas: AtlasMap,
  opts: SpriteOptions,
): SpriteBuffers {
  const center: number[] = [];
  const size: number[] = [];
  const offset: number[] = [];
  const uv: number[] = [];
  const look: number[] = [];
  const step: number[] = [];
  const push = (
    rect: Rect | undefined,
    x: number,
    y: number,
    w: number,
    h: number,
    a: { alpha: number; near: boolean; anim: number; beat: number; step: number; dx?: number; dy?: number },
  ) => {
    if (!rect) return;
    center.push(x, y);
    size.push(w, h);
    offset.push(a.dx ?? 0, a.dy ?? 0);
    uv.push(rect.u0, rect.v0, rect.u1, rect.v1);
    look.push(a.alpha, a.near ? 1 : 0, a.anim, a.beat);
    step.push(a.step);
  };

  for (const s of sparkles) {
    push(atlas.cell('sparkle'), s.x, s.y, s.size, s.size, { alpha: 1, near: false, anim: ANIM.twinkle, beat: s.delay, step: -1 });
  }

  // Far steps first, near ones over them.
  for (let i = model.nodes.length - 1; i >= 0; i -= 1) {
    const n = model.nodes[i];
    const box = starBox(n, opts.starSize);
    const open = n.state !== 'future';
    const alpha = open ? 1 : 0.55;
    const own = { near: true, step: open ? n.step : -1 };
    if (n.state === 'current') push(atlas.cell('halo'), n.x, n.y, box + 60, box + 60, { ...own, alpha: 1, anim: ANIM.halo, beat: 0 });
    if (n.isCheckpoint) push(atlas.cell('ring'), n.x, n.y, box + 20, box + 20, { ...own, alpha, anim: ANIM.spin, beat: 0 });
    const art: ArtCell = n.isCheckpoint ? 'star-special' : open ? 'star' : 'star-future';
    push(atlas.cell(art), n.x, n.y, box, box, { ...own, alpha, anim: ANIM.pulse, beat: n.step });

    // The number, digit by digit, a little below the star's middle (`.number { margin-top: 8% }`).
    const font = numberFont(n, opts.starSize);
    const k = font / atlas.glyphFont;
    const style = glyphStyle(n);
    const glyphs = String(n.step)
      .split('')
      .map((ch) => atlas.glyph(style, ch));
    const total = glyphs.reduce((sum, g) => sum + (g ? g.adv * k : 0), 0);
    let pen = -total / 2;
    for (const g of glyphs) {
      if (!g) continue;
      push(g.rect, n.x, n.y, g.w * k, g.h * k, { ...own, alpha, anim: ANIM.none, beat: 0, dx: pen + (g.adv * k) / 2, dy: box * 0.04 });
      pen += g.adv * k;
    }

    if (n.step === opts.selected && n.state === 'done') {
      push(atlas.cell('selected'), n.x, n.y, box + 20, box + 20, { ...own, alpha: 0.9, anim: ANIM.none, beat: 0 });
    }
  }

  // What waits beside a star, over the stars: solid even far away; picked up — quieter.
  for (const n of model.nodes) {
    const r = n.reward;
    const cell = r && rewardCell(r);
    if (!r || !cell) continue;
    const big = r.tier === 'biggest' || r.tier === 'big';
    const side = (big ? 58 : 46) * opts.rewardSize;
    push(atlas.cell(cell), n.aside.x, n.aside.y, side, side, {
      alpha: r.collected ? 0.38 : 1,
      near: r.collected,
      anim: ANIM.pulse,
      beat: n.step,
      step: -1,
    });
  }

  return {
    count: step.length,
    center: new Float32Array(center),
    size: new Float32Array(size),
    offset: new Float32Array(offset),
    uv: new Float32Array(uv),
    look: new Float32Array(look),
    step: new Float32Array(step),
  };
}
