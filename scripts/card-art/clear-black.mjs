// Clears black a card picture kept from its sheet: node scripts/card-art/clear-black.mjs <in> <out> [floor knee gamma]
// The dark area joined to pure black is re-keyed as «colour over black» with a floor (near-black → clear) and a soft
// curve, so a glow drawn on black stays a translucent glow; purple (the figure’s own shadows) is never touched.
// LOOSE=1 — a dull glow keyed before (translucent, not joined to black) too; MIN_PIECE=<px> — smaller pieces go
// (default: only the biggest piece stays, so bits of a neighbour cell go).
import sharp from 'sharp';
const [src, dst, floor = '40', knee = '210', gamma = '1.5'] = process.argv.slice(2);
const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height;
const peak = (p) => Math.max(data[p * 4], data[p * 4 + 1], data[p * 4 + 2]);
const warm = (p) => data[p * 4 + 2] <= Math.max(data[p * 4], data[p * 4 + 1]) + 28;
const seen = new Uint8Array(W * H), q = [];
for (let p = 0; p < W * H; p++) if (data[p * 4 + 3] > 120 && peak(p) < 30) { seen[p] = 1; q.push(p); }
const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const region = [];
while (q.length) {
  const p = q.pop(); region.push(p);
  const x = p % W, y = (p / W) | 0;
  for (const [dx, dy] of N4) {
    const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
    const np = ny * W + nx; if (seen[np] || data[np * 4 + 3] < 10) continue;
    if (peak(np) < +knee && warm(np)) { seen[np] = 1; q.push(np); }
  }
}
// Glow keyed before, left translucent and dull (not joined to black): the same re-key.
const inRegion = new Uint8Array(W * H); for (const p of region) inRegion[p] = 1;
if (process.env.LOOSE) for (let p = 0; p < W * H; p++) if (!inRegion[p] && data[p * 4 + 3] >= 10 && ((data[p * 4 + 3] < 252 && peak(p) < 200) || peak(p) < 140) && warm(p)) { inRegion[p] = 1; region.push(p); }
for (const p of region) {
  const i = p * 4; let r = data[i], g = data[i + 1], b = data[i + 2];
  const lin = Math.max(0, Math.min(1, (peak(p) - +floor) / (+knee - +floor)));
  const a = Math.pow(lin, +gamma);
  if (a < 0.03) { data[i + 3] = 0; continue; }
  const s = 255 / Math.max(1, peak(p));          // the glow's own colour at full strength
  if (g > r) g = r;
  data[i] = Math.min(255, r * s); data[i + 1] = Math.min(255, g * s); data[i + 2] = Math.min(255, b * s);
  data[i + 3] = Math.round(Math.min(data[i + 3], a * 255));
}
const comp = new Int32Array(W * H).fill(-1); const sizes = [];
for (let s = 0; s < W * H; s++) {
  if (comp[s] >= 0 || data[s * 4 + 3] < 8) continue;
  const id = sizes.length; let n = 0; const st = [s]; comp[s] = id;
  while (st.length) { const p = st.pop(); n++; const x = p % W, y = (p / W) | 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue; const np = ny * W + nx; if (comp[np] < 0 && data[np * 4 + 3] >= 8) { comp[np] = id; st.push(np); } } }
  sizes.push(n);
}
const big = sizes.indexOf(Math.max(...sizes));
for (let p = 0; p < W * H; p++) if (comp[p] >= 0 && sizes[comp[p]] < (+process.env.MIN_PIECE || sizes[big])) data[p * 4 + 3] = 0;
await sharp(data, { raw: info }).trim({ threshold: 1 }).webp({ quality: 88, alphaQuality: 100 }).toFile(dst);
console.log(dst, 'region', region.length, 'pieces', sizes.length);
