import { pathArt, type PathArtId } from '../pathArt';
import { SPARKLE_D } from '../pathShared';
import { STAR_RING } from './ring';
import type { ArtCell, AtlasMap, Glyph, GlyphStyle, Rect } from './sprites';

/**
 * One picture holding everything the WebGL star path draws (`sprites.ts`): the drawn art of `public/path/`, the halo,
 * the arrows round every fifth star, the ring of a picked star, a sparkle, and the digits of the stars' numbers in
 * their three looks. Made once per page load on a 2D canvas, then handed to the GPU as one texture.
 */
const WIDTH = 2048;
const HEIGHT = 1024;
const CELL = 256;
const PAD = 6;
/** The size the digits are drawn at, px. */
const GLYPH_FONT = 96;
/** CSS px of a star's number (≈ 1.15rem × 1.3) → px of the glyphs: how much its shadows grow. */
const SHADOW_K = GLYPH_FONT / 24;

const ART_IDS: readonly (PathArtId & ArtCell)[] = ['star', 'star-future', 'star-special', 'key', 'gift', 'gift-big', 'trophy', 'crystals'];

const GLYPH_LOOK: Record<GlyphStyle, { color: string; shadow?: { color: string; y: number; blur: number } }> = {
  dark: { color: '#1e1045', shadow: { color: 'rgb(255 255 255 / 0.55)', y: 1, blur: 0 } },
  white: { color: '#fff' },
  whiteShadow: { color: '#fff', shadow: { color: 'rgb(76 29 149 / 0.9)', y: 1, blur: 2 } },
};

export interface PathAtlas extends AtlasMap {
  canvas: HTMLCanvasElement;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  const img = new Image();
  img.decoding = 'async';
  img.src = src;
  return img.decode().then(() => img);
}

/** A simple shelf packer: left to right, then a new row. */
function packer() {
  let x = 0;
  let y = 0;
  let row = 0;
  return (w: number, h: number) => {
    if (x + w + PAD * 2 > WIDTH) {
      x = 0;
      y += row;
      row = 0;
    }
    if (y + h + PAD * 2 > HEIGHT) throw new Error('[path] the atlas is full');
    const at = { x: x + PAD, y: y + PAD };
    x += w + PAD * 2;
    row = Math.max(row, h + PAD * 2);
    return at;
  };
}

const rectOf = (x: number, y: number, w: number, h: number): Rect => ({
  u0: x / WIDTH,
  v0: y / HEIGHT,
  u1: (x + w) / WIDTH,
  v1: (y + h) / HEIGHT,
});

let built: Promise<PathAtlas> | null = null;

/** The atlas, made once per page load (a picture that fails to load is left out, and said in the console). */
export function pathAtlas(): Promise<PathAtlas> {
  built ??= build().catch((e) => {
    built = null;
    throw e;
  });
  return built;
}

async function build(): Promise<PathAtlas> {
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('[path] no 2D canvas for the atlas');
  const place = packer();
  const cells = new Map<ArtCell, Rect>();

  const images = await Promise.all(
    ART_IDS.map(async (id) => {
      const src = pathArt(id);
      if (!src) return null;
      try {
        return { id, img: await loadImage(src) };
      } catch {
        console.error(`[path] the picture ${src} did not load`);
        return null;
      }
    }),
  );
  for (const item of images) {
    if (!item) continue;
    const { x, y } = place(CELL, CELL);
    // `object-fit: contain` in a square box.
    const k = Math.min(CELL / item.img.naturalWidth, CELL / item.img.naturalHeight);
    const w = item.img.naturalWidth * k;
    const h = item.img.naturalHeight * k;
    ctx.drawImage(item.img, x + (CELL - w) / 2, y + (CELL - h) / 2, w, h);
    cells.set(item.id, rectOf(x, y, CELL, CELL));
  }

  // The halo of the star the child is on (`.halo`: a circle with a radial glow to its farthest corner).
  {
    const { x, y } = place(CELL, CELL);
    const c = CELL / 2;
    const g = ctx.createRadialGradient(x + c, y + c, 0, x + c, y + c, c * Math.SQRT2);
    g.addColorStop(0, 'rgb(255 222 120 / 0.55)');
    g.addColorStop(0.45, 'rgb(255 200 80 / 0.18)');
    g.addColorStop(0.7, 'rgb(255 200 80 / 0)');
    ctx.save();
    ctx.beginPath();
    ctx.arc(x + c, y + c, c, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = g;
    ctx.fillRect(x, y, CELL, CELL);
    ctx.restore();
    cells.set('halo', rectOf(x, y, CELL, CELL));
  }

  // The arrows round every fifth star (`STAR_RING`, viewBox 0 0 100 100).
  {
    const { x, y } = place(CELL, CELL);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(CELL / 100, CELL / 100);
    ctx.strokeStyle = '#ffd9f2';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const p of STAR_RING) {
      ctx.lineWidth = p.width;
      ctx.setLineDash(p.dotted ? [0.1, 6] : []);
      ctx.stroke(new Path2D(p.d));
    }
    ctx.restore();
    cells.set('ring', rectOf(x, y, CELL, CELL));
  }

  // The ring of a passed star picked to play again (`.selected::after`: a 3 px white circle round the star).
  {
    const { x, y } = place(CELL, CELL);
    const line = (CELL * 3) / (58 * 1.3 + 20);
    ctx.save();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = line;
    ctx.beginPath();
    ctx.arc(x + CELL / 2, y + CELL / 2, CELL / 2 - line / 2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    cells.set('selected', rectOf(x, y, CELL, CELL));
  }

  // A sparkle on the road.
  {
    const side = 64;
    const { x, y } = place(side, side);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(side / 24, side / 24);
    ctx.fillStyle = '#fff4c8';
    ctx.fill(new Path2D(SPARKLE_D));
    ctx.restore();
    cells.set('sparkle', rectOf(x, y, side, side));
  }

  // The digits, in the page's own typeface (waited for, so the numbers are not drawn in a stand-in font).
  const family = getComputedStyle(document.body).fontFamily || 'sans-serif';
  const font = `800 ${GLYPH_FONT}px ${family}`;
  try {
    await document.fonts.load(font, '0123456789');
  } catch {
    // The typeface did not come: the digits are drawn in what the browser has.
  }
  ctx.font = font;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  const glyphs = new Map<string, Glyph>();
  for (const style of Object.keys(GLYPH_LOOK) as GlyphStyle[]) {
    const lookOf = GLYPH_LOOK[style];
    for (let d = 0; d <= 9; d += 1) {
      const ch = String(d);
      const m = ctx.measureText(ch);
      const adv = m.width;
      const ascent = m.actualBoundingBoxAscent || GLYPH_FONT * 0.72;
      const w = Math.ceil(adv + GLYPH_FONT * 0.3);
      const h = Math.ceil(GLYPH_FONT * 1.2);
      const { x, y } = place(w, h);
      ctx.save();
      if (lookOf.shadow) {
        ctx.shadowColor = lookOf.shadow.color;
        ctx.shadowOffsetY = lookOf.shadow.y * SHADOW_K;
        ctx.shadowBlur = lookOf.shadow.blur * SHADOW_K;
      }
      ctx.fillStyle = lookOf.color;
      ctx.fillText(ch, x + w / 2, y + h / 2 + ascent / 2);
      ctx.restore();
      glyphs.set(`${style}${ch}`, { rect: rectOf(x, y, w, h), w, h, adv });
    }
  }

  return {
    canvas,
    glyphFont: GLYPH_FONT,
    cell: (id) => cells.get(id),
    glyph: (style, ch) => glyphs.get(`${style}${ch}`),
  };
}
