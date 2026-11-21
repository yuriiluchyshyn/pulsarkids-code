import type { GlobeArt } from '@/core/game/templates/globeArt';
import type { LonLat } from '@/core/game/templates/globeMath';
import { ICE, LAKE, LOWLAND, MOUNTAIN, MOUNTAIN_EDGE, PLATEAU } from './palette';
import type { GlobeLayer } from './types';

/**
 * The skin of the 3D globe (version 2): the same Earth as version 1 — ocean, seas, land with its relief, ice, lakes —
 * painted flat in the equirectangular projection (x — longitude from −180°, y — latitude from 90°), which is how
 * three.js wraps a picture round a sphere. Lines (rivers, borders, glows) and names are NOT painted here: they are
 * drawn over the globe every frame so they stay sharp however close it is zoomed.
 *
 * The rings of `globeArt` are already cut at ±180° (the polar caps run along the map's edge), so a ring is painted
 * as it is — no seam to mend.
 */

/** The deep ocean (version 1 shades it with a gradient; here the light of the scene does). */
const OCEAN = '#1b8fd2';
const SEA = 'rgba(125, 211, 252, 0.45)';
const SEA_LIT = 'rgba(254, 240, 138, 0.55)';
const LAKE_LIT = '#fde68a';
const LAKE_EDGE = 'rgba(3, 105, 161, 0.8)';

/** The width of the picture: sharp enough on a big screen, and half of it on a device short of memory. */
export function textureWidth(maxTextureSize: number): number {
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  const wanted = memory !== undefined && memory <= 2 ? 2048 : 4096;
  return Math.min(wanted, maxTextureSize);
}

/** Paints the Earth onto `canvas` (width = 2 × height). */
export function paintEarth(canvas: HTMLCanvasElement, art: GlobeArt, layer: GlobeLayer, lit: readonly string[]): void {
  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const x = (lon: number) => ((lon + 180) / 360) * w;
  const y = (lat: number) => ((90 - lat) / 180) * h;
  const path = (rings: readonly LonLat[][]) => {
    ctx.beginPath();
    for (const ring of rings) {
      ring.forEach(([lon, lat], i) => (i === 0 ? ctx.moveTo(x(lon), y(lat)) : ctx.lineTo(x(lon), y(lat))));
      ctx.closePath();
    }
  };
  const fill = (rings: readonly LonLat[][], colour: string, edge?: string, width = 1) => {
    path(rings);
    ctx.fillStyle = colour;
    ctx.fill('evenodd');
    if (!edge) return;
    ctx.strokeStyle = edge;
    ctx.lineWidth = width;
    ctx.stroke();
  };
  /** One pixel of version 1's globe at its whole size is about this many pixels of the picture. */
  const px = w / 2048;

  ctx.fillStyle = OCEAN;
  ctx.fillRect(0, 0, w, h);
  const shining = new Set(lit);
  const waters = Object.entries(art.waters);
  for (const [id, water] of waters) {
    if (!water.rings || water.kind === 'ocean' || water.kind === 'lake') continue;
    if (layer === 'oceans' && !shining.has(id)) continue;
    fill(water.rings, shining.has(id) ? SEA_LIT : SEA);
  }
  fill(art.land, LOWLAND);
  fill(art.ice, ICE);
  fill(art.relief.plateaus, PLATEAU);
  fill(art.relief.mountains, MOUNTAIN, MOUNTAIN_EDGE, 0.8 * px);
  for (const [id, water] of waters) {
    if (water.kind !== 'lake' || !water.rings) continue;
    fill(water.rings, shining.has(id) ? LAKE_LIT : LAKE, LAKE_EDGE, 0.8 * px);
  }
}
