// Re-key one cell drawn on black: P = a·F over black, so a glow fading to black turns into a translucent glow.
import sharp from 'sharp';
const [src, dst, cols, rows, col, row, size, knee = '110'] = process.argv.slice(2);
const meta = await sharp(src).metadata();
const cw = Math.floor(meta.width / +cols), ch = Math.floor(meta.height / +rows);
const m = Math.round(cw * 0.015);
const { data, info } = await sharp(src).extract({ left: +col * cw + m, top: +row * ch + m, width: cw - 2 * m, height: ch - 2 * m }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
for (let i = 0; i < data.length; i += 4) {
  let r = data[i], g = data[i + 1], b = data[i + 2];
  const peak = Math.max(r, g, b);
  const a = Math.min(1, peak / +knee);
  if (a < 0.05) { data[i + 3] = 0; continue; }
  if (g > r && g > b) g = r;            // a greenish fringe of the glow → warm
  data[i] = Math.min(255, r / a); data[i + 1] = Math.min(255, g / a); data[i + 2] = Math.min(255, b / a);
  data[i + 3] = Math.round(a * 255);
}
await sharp(data, { raw: info }).trim({ threshold: 1 }).resize(+size, +size, { fit: 'inside' }).webp({ quality: 88, alphaQuality: 100 }).toFile(dst);
const out = await sharp(dst).raw().toBuffer({ resolveWithObject: true });
let dark = 0, seen = 0, green = 0;
for (let i = 0; i < out.data.length; i += 4) if (out.data[i + 3] > 40) { seen++; const [r, g, b] = [out.data[i], out.data[i + 1], out.data[i + 2]]; if (r + g + b < 120) dark++; if (g > r + 20 && g > b + 20) green++; }
console.log(dst, out.info.width, out.info.height, 'visible', seen, 'dark', dark, 'green', green);
