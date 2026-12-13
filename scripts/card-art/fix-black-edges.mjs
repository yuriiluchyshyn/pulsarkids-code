// Clean dark blotches left around a glow on an already cut picture (a sheet drawn on black):
// a dark pixel is read as glow over black (P = a·F), so it turns into a faint translucent glow instead.
// Usage: node fix-black-edges.mjs <in.webp> <out.webp> [knee=110]   (needs sharp next to the script)
import sharp from 'sharp';
const [src, dst, knee = '110'] = process.argv.slice(2);
const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
let fixed = 0;
for (let i = 0; i < data.length; i += 4) {
  if (data[i + 3] === 0) continue;
  const peak = Math.max(data[i], data[i + 1], data[i + 2]);
  const low = Math.min(data[i], data[i + 1], data[i + 2]);
  // Grey-green wisps of the old background (half see-through, nearly colourless, not white): gone.
  const grey = (peak - low) / Math.max(1, peak) < 0.3;
  const greenish = data[i + 1] > data[i] + 6 && data[i + 1] > data[i + 2] + 6;
  // …and a pale haze or a greenish thread left by the key, wherever it is see-through.
  if ((data[i + 3] < 235 && peak < 215 && grey) || (data[i + 3] < 200 && grey) || (data[i + 3] < 250 && greenish)) { data[i + 3] = 0; fixed++; continue; }
  if (peak >= +knee) continue;
  const a = peak / +knee;
  fixed++;
  // A dark colourless thread is no glow: gone too.
  if (a < 0.08 || grey) { data[i + 3] = 0; continue; }
  for (let k = 0; k < 3; k++) data[i + k] = Math.min(255, data[i + k] / a);
  data[i + 3] = Math.round(data[i + 3] * a);
}
await sharp(data, { raw: info }).webp({ quality: 90, alphaQuality: 100 }).toFile(dst);
console.log(dst, 'fixed', fixed);
