// Game-card pictures: cut a Kling sheet drawn on chroma green into transparent WebP tiles.
// Needs sharp (npm i sharp in a scratch folder); the tiles go to game/public/cards/ and their ids to
// game/src/components/hub/cardArt.ts.
// Example: COLS=3 ROWS=3 NO_GREEN=1 node cut-sheet.mjs sheet.png out math-add math-sub ...
//          COLS=3 ROWS=3 KEY=magenta node cut-sheet.mjs planets.png out math geography ...  (green objects)
import sharp from 'sharp';
const [, , sheet, outDir, ...names] = process.argv;
const { data, info } = await sharp(sheet).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: W, height: H } = info;
// NO_GREEN=1: the objects have no green or mint, so any green tint can be keyed out boldly.
const NO_GREEN = process.env.NO_GREEN === '1';

// KEY=magenta: the sheet is drawn on magenta (for objects that are green themselves, e.g. planets); its objects
// have no pink or magenta, and lilac beats green by far less than the background does.
const MAGENTA = process.env.KEY === 'magenta';
if (MAGENTA)
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const dom = Math.min(r, b) - g;
    if (dom <= 70) continue;
    if (dom >= 150) {
      data[i + 3] = 0;
      continue;
    }
    // The rim: half-clear, with the magenta taken out of its colour.
    data[i + 3] = Math.round(255 * (1 - (dom - 70) / 80));
    const spill = dom - 50;
    data[i] = Math.max(0, r - spill);
    data[i + 2] = Math.max(0, b - spill);
  }

// Key out green: alpha from how much green dominates; also despill.
for (let i = 0; !MAGENTA && i < data.length; i += 4) {
  const r = data[i], g = data[i + 1], b = data[i + 2];
  // Background is pure chroma (green beats red/blue by 180–235). Saturated
  // mint parts beat them by up to ~150, so the ramp sits above that.
  const dom = g - Math.max(r, b);
  if (dom <= 20) continue;
  if (NO_GREEN) {
    // The sheet has no green in its objects: every green tint is background showing through.
    data[i + 3] = Math.round(255 * Math.min(1, Math.max(0, 1 - (dom - 25) / 140)));
    data[i + 1] = Math.max(r, b);
    continue;
  }
  if (Math.max(r, b) < 60 && dom > 60) {
    // A contact shadow on the green floor: keep it as a soft dark shadow.
    data[i + 3] = Math.round(255 * Math.min(1, Math.max(0, (175 - dom) / 115)));
    data[i] = data[i + 1] = data[i + 2] = Math.min(r, b);
  } else if (Math.min(r, b) > 110 && dom > 45) {
    // Pale white light over the green (a soft glow): unmix into a half-clear white haze.
    data[i + 3] = Math.max(0, Math.round(255 * (1 - dom / 200)));
    data[i + 1] = Math.max(r, b);
  } else if (r - b > 50 || (dom > 110 && r - b > 15)) {
    // Yellow light over the green (the bulb's glow): unmix it into a soft,
    // half-transparent yellow halo instead of an opaque green cloud.
    data[i + 3] = Math.max(0, Math.round(255 * (1 - dom / 200)));
    data[i + 1] = r;
  } else if (dom > 185) data[i + 3] = 0;
  else if (dom > 160) {
    data[i + 3] = Math.round(255 * (1 - (dom - 160) / 25));
    data[i + 1] = Math.max(r, b);
  }
}
const keyed = sharp(data, { raw: { width: W, height: H, channels: 4 } });
const buf = await keyed.png().toBuffer();
const COLS = Number(process.env.COLS ?? 3), ROWS = Number(process.env.ROWS ?? 2);
const cw = Math.floor(W / COLS), ch = Math.floor(H / ROWS);
let k = 0;
for (let row = 0; row < ROWS; row++)
  for (let col = 0; col < COLS; col++) {
    const name = names[k++];
    // Skip a thin border of each cell: Kling sometimes draws faint divider lines there.
    const m0 = Math.round(Math.min(cw, ch) * 0.015);
    const cell = await sharp(buf).extract({ left: col * cw + m0, top: row * ch + m0, width: cw - 2 * m0, height: ch - 2 * m0 }).png().toBuffer();
    const trimmed = await sharp(cell).trim({ threshold: 1 }).png().toBuffer();
    const m = await sharp(trimmed).metadata();
    // Keep the drawing's own shape (wide groups stay wide), with a thin margin.
    const pad = Math.round(Math.max(m.width, m.height) * 0.03);
    const framed = await sharp(trimmed)
      .extend({ top: pad, bottom: pad, left: pad, right: pad, background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .png()
      .toBuffer();
    await sharp(framed)
      .resize({ width: 640, height: 640, fit: 'inside' })
      .webp({ quality: 86, alphaQuality: 90 })
      .toFile(`${outDir}/${name}.webp`);
    console.log(name, m.width, m.height);
  }
