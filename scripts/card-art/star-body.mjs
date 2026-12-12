// The star without its glow, cut by colour straight from the sheet: the body is orange-gold (red well above green),
// the glow is yellow-green; white highlights (much blue) belong to the body. Edge kept soft.
import sharp from 'sharp';
const [src, dst, cols, rows, col, row, size = '256'] = process.argv.slice(2);
const meta = await sharp(src).metadata();
const cw = Math.floor(meta.width / +cols), ch = Math.floor(meta.height / +rows), m = Math.round(cw * 0.015);
const { data, info } = await sharp(src).extract({ left: +col * cw + m, top: +row * ch + m, width: cw - 2 * m, height: ch - 2 * m }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const ramp = (v, lo, hi) => { const t = Math.max(0, Math.min(1, (v - lo) / (hi - lo))); return t * t * (3 - 2 * t); };
for (let i = 0; i < data.length; i += 4) {
  const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
  const gold = ramp(r - g, 12, 32) * ramp(r, 150, 200);
  const shine = ramp(b, 120, 170) * ramp(r, 200, 235);
  data[i + 3] = Math.round(255 * Math.max(gold, shine));
}
// Holes inside the outline (edges of the highlights) are body too: what the outside cannot reach is solid.
const W = info.width, H = info.height, out = new Uint8Array(W * H), stack = [];
for (let x = 0; x < W; x++) stack.push(x, (H - 1) * W + x);
for (let y = 0; y < H; y++) stack.push(y * W, y * W + W - 1);
while (stack.length) { const p = stack.pop(); if (out[p] || data[p * 4 + 3] > 200) continue; out[p] = 1; const x = p % W; if (x > 0) stack.push(p - 1); if (x < W - 1) stack.push(p + 1); if (p >= W) stack.push(p - W); if (p < W * (H - 1)) stack.push(p + W); }
for (let p = 0; p < W * H; p++) if (!out[p]) data[p * 4 + 3] = 255;
const body = await sharp(data, { raw: info }).png().toBuffer();
await sharp(body).trim({ threshold: 1 }).resize(+size, +size, { fit: 'inside' }).webp({ quality: 88, alphaQuality: 100 }).toFile(dst);
