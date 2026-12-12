// Cut a magenta sheet by the object boxes bands.mjs found (sheets whose rows drift off the grid).
// Usage: node cut-boxes.mjs sheet.png outDir name1 name2 …   (names in reading order)
// MAX=<px> sets the longest side (default 640); FORMAT=png keeps full PNGs.
import sharp from 'sharp';
import { execFileSync } from 'node:child_process';
const [, , sheet, outDir, ...names] = process.argv;
const MAX = Number(process.env.MAX ?? 640), FORMAT = process.env.FORMAT ?? 'webp';
const { boxes } = JSON.parse(execFileSync('node', [new URL('./bands.mjs', import.meta.url).pathname, sheet]).toString());
if (boxes.length !== names.length) throw new Error(`found ${boxes.length} objects, got ${names.length} names`);
const { data, info } = await sharp(sheet).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
for (let i = 0; i < data.length; i += 4) {
  const r = data[i], g = data[i + 1], b = data[i + 2], dom = Math.min(r, b) - g;
  if (dom <= 70) continue;
  if (dom >= 150) { data[i + 3] = 0; continue; }
  data[i + 3] = Math.round(255 * (1 - (dom - 70) / 80));
  const spill = dom - 50; data[i] = Math.max(0, r - spill); data[i + 2] = Math.max(0, b - spill);
}
const buf = await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } }).png().toBuffer();
for (const [k, [x0, y0, x1, y1]] of boxes.entries()) {
  const m = 6, left = Math.max(0, x0 - m), top = Math.max(0, y0 - m);
  const cell = await sharp(buf).extract({ left, top, width: Math.min(info.width - left, x1 - x0 + 2 * m), height: Math.min(info.height - top, y1 - y0 + 2 * m) }).png().toBuffer();
  const trimmed = await sharp(cell).trim({ threshold: 1 }).png().toBuffer();
  const md = await sharp(trimmed).metadata();
  const pad = Math.round(Math.max(md.width, md.height) * 0.03);
  await sharp(trimmed).extend({ top: pad, bottom: pad, left: pad, right: pad, background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .resize({ width: MAX, height: MAX, fit: 'inside', withoutEnlargement: true })
    [FORMAT === 'png' ? 'png' : 'webp'](FORMAT === 'png' ? {} : { quality: 86, alphaQuality: 90 })
    .toFile(`${outDir}/${names[k]}.${FORMAT === 'png' ? 'png' : 'webp'}`);
  console.log(names[k], md.width, md.height);
}
