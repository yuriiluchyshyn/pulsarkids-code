// Planet surface maps: cut a 2×4 sheet of equirectangular maps split by thin black lines, then hide the
// wrap-around seam by cross-fading each map's two ends. Usage: node textures.mjs sheet.png outDir name×8
import sharp from 'sharp';
const [, , sheet, outDir, ...names] = process.argv;
const img = sharp(sheet);
const { data, info } = await img.removeAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: W, height: H } = info;
const dark = (x, y) => { const i = (y * W + x) * 3; return data[i] + data[i + 1] + data[i + 2] < 120; };
// A divider: a column/row that is dark along most of its length.
const lineAt = (len, other, isDark) => { const hits = [];
  for (let a = 0; a < len; a++) { let n = 0; for (let b = 0; b < other; b += 4) if (isDark(a, b)) n++; if (n > other / 4 * 0.6) hits.push(a); }
  const runs = []; for (const a of hits) { const r = runs[runs.length - 1]; if (r && a - r[1] <= 2) r[1] = a; else runs.push([a, a]); } return runs; };
const cols = lineAt(W, H, (x, y) => dark(x, y)).filter(([a]) => a > W * 0.2 && a < W * 0.8);
const rows = lineAt(H, W, (y, x) => dark(x, y)).filter(([a]) => a > H * 0.1 && a < H * 0.9);
console.log('cols', cols, 'rows', rows);
const xs = [[0, cols[0][0] - 1], [cols[0][1] + 1, W - 1]];
const ys = [[0, rows[0][0] - 1], ...rows.slice(0, -1).map((r, i) => [r[1] + 1, rows[i + 1][0] - 1]), [rows[rows.length - 1][1] + 1, H - 1]];
const inset = 6;
let k = 0;
for (const [y0, y1] of ys) for (const [x0, x1] of xs) {
  const cell = await sharp(sheet).removeAlpha()
    .extract({ left: x0 + inset, top: y0 + inset, width: x1 - x0 - 2 * inset, height: y1 - y0 - 2 * inset })
    .resize(2048, 1024, { fit: 'fill' }).raw().toBuffer();
  const w = 2048, h = 1024, band = 160, out = Buffer.from(cell);
  // Cross-fade: the last `band` columns turn into the first ones, so x = w-1 meets x = 0.
  for (let y = 0; y < h; y++) for (let x = w - band; x < w; x++) {
    const t = (x - (w - band)) / band, s = t * t * (3 - 2 * t);
    const src = x - (w - band); // column of the start that continues past the end
    for (let c = 0; c < 3; c++) { const i = (y * w + x) * 3 + c, j = (y * w + src) * 3 + c; out[i] = Math.round(cell[i] * (1 - s) + cell[j] * s); }
  }
  // …and the first `band` columns go: the map now starts at `band`, which the faded end runs into.
  await sharp(out, { raw: { width: w, height: h, channels: 3 } })
    .extract({ left: band, top: 0, width: w - band, height: h })
    .resize(2048, 1024, { fit: 'fill' })
    .webp({ quality: 88 })
    .toFile(`${outDir}/${names[k]}.webp`);
  console.log(names[k++], x1 - x0, y1 - y0);
}
