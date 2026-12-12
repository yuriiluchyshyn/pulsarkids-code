// Find object boxes on a magenta sheet by empty gaps: row bands, then columns within each band.
import sharp from 'sharp';
const [, , sheet] = process.argv;
const { data, info } = await sharp(sheet).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: W, height: H } = info;
const solid = (x, y) => { const i = (y * W + x) * 4; return Math.min(data[i], data[i + 2]) - data[i + 1] < 70; };
const runs = (arr, minGap) => { const out = []; let s = -1, gap = 0;
  for (let i = 0; i < arr.length; i++) { if (arr[i]) { if (s < 0) s = i; gap = 0; } else if (s >= 0 && ++gap >= minGap) { out.push([s, i - gap]); s = -1; gap = 0; } }
  if (s >= 0) out.push([s, arr.length - 1 - gap]); return out; };
const rowHas = Array.from({ length: H }, (_, y) => { let n = 0; for (let x = 0; x < W; x += 2) if (solid(x, y)) n++; return n > 3; });
const bands = runs(rowHas, 12);
const boxes = [];
for (const [y0, y1] of bands) {
  const colHas = Array.from({ length: W }, (_, x) => { let n = 0; for (let y = y0; y <= y1; y += 2) if (solid(x, y)) n++; return n > 2; });
  for (const [x0, x1] of runs(colHas, 12)) if (x1 - x0 > 40) boxes.push([x0, y0, x1, y1]);
}
console.log(JSON.stringify({ bands, boxes }));
