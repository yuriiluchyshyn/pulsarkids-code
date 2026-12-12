// The UFO icon with a drawn underside: the hull cut along its curve (ufo-cut.mjs logic, no tilt), a lilac bowl
// and a small golden landing light drawn under it, then the whole ship tilted.
import sharp from 'sharp';
const [src, dst, angle = '-12', size = '256'] = process.argv.slice(2);
const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height;
let rimY = 0, best = 0, x0 = 0, x1 = 0;
for (let y = 0; y < H; y++) { let a = -1, b = -1; for (let x = 0; x < W; x++) if (data[(y * W + x) * 4 + 3] > 230) { if (a < 0) a = x; b = x; } if (b - a > best) { best = b - a; rimY = y; x0 = a; x1 = b; } }
const cx = (x0 + x1) / 2, ax = (x1 - x0) / 2, by = 708 - rimY, fade = 70;
for (let y = rimY; y < H; y++) for (let x = 0; x < W; x++) {
  const i = (y * W + x) * 4;
  const d = ((x - cx) / ax) ** 2 + ((y - rimY) / by) ** 2;
  const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
  const warm = r > 170 && b < 150 && g < 225 && r > b + 60;
  if (warm && (d > 1 || y > rimY + 0.75 * by)) { data[i + 3] = 0; continue; }
  if (d > 1) data[i + 3] = y - rimY > fade ? 0 : Math.round(data[i + 3] * Math.min(1, data[i + 3] < 235 ? ((fade - (y - rimY)) / fade) ** 1.5 : 0));
}
const ship = await sharp(data, { raw: info }).png().toBuffer();
// The underside: a bowl a bit narrower than the hull's bottom, its top hidden under the hull.
const bowlTop = rimY + by * 0.55, bowlY = rimY + by * 0.95, rx = ax * 0.5, ry = by * 0.55, lightY = bowlY + ry * 0.78;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs>
    <linearGradient id="bowl" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#a996f2"/><stop offset="0.55" stop-color="#8571dc"/><stop offset="1" stop-color="#5f4bb8"/>
    </linearGradient>
    <radialGradient id="shine" cx="0.35" cy="0.3" r="0.5"><stop offset="0" stop-color="#ffffff" stop-opacity="0.55"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient>
    <radialGradient id="glow"><stop offset="0" stop-color="#ffe9a8" stop-opacity="0.9"/><stop offset="1" stop-color="#ffd36b" stop-opacity="0"/></radialGradient>
    <radialGradient id="lamp" cx="0.4" cy="0.35" r="0.65"><stop offset="0" stop-color="#fff6d6"/><stop offset="0.5" stop-color="#ffd463"/><stop offset="1" stop-color="#f0a53a"/></radialGradient>
  </defs>
  <path d="M ${cx - rx} ${bowlTop} L ${cx - rx} ${bowlY} A ${rx} ${ry} 0 0 0 ${cx + rx} ${bowlY} L ${cx + rx} ${bowlTop} Z" fill="url(#bowl)"/>
  <path d="M ${cx - rx} ${bowlTop} L ${cx - rx} ${bowlY} A ${rx} ${ry} 0 0 0 ${cx + rx} ${bowlY} L ${cx + rx} ${bowlTop} Z" fill="url(#shine)"/>
  <ellipse cx="${cx}" cy="${lightY}" rx="${rx * 0.42}" ry="${ry * 0.42}" fill="url(#glow)"/>
  <ellipse cx="${cx}" cy="${lightY}" rx="${rx * 0.16}" ry="${ry * 0.2}" fill="url(#lamp)"/>
  <ellipse cx="${cx - rx * 0.05}" cy="${lightY - ry * 0.07}" rx="${rx * 0.05}" ry="${ry * 0.05}" fill="#ffffff" fill-opacity="0.85"/>
</svg>`;
const flat = await sharp({ create: { width: W, height: H, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
  .composite([{ input: Buffer.from(svg) }, { input: ship }]).png().toBuffer();
const turned = await sharp(flat).rotate(+angle, { background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
await sharp(turned).trim({ threshold: 1 }).resize(+size, +size, { fit: 'inside' }).webp({ quality: 88, alphaQuality: 100 }).toFile(dst);
