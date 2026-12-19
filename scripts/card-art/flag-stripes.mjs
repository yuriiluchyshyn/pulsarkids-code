// Usage: node flag-stripes.mjs <card.webp> <out.webp> <ua|uk|pl> [options as JSON]   (needs sharp next to the script)
// Paints a lilac card picture in a two-stripe flag the way the flag lies: what is higher in the picture takes the
// upper stripe (Ukraine — blue, Poland — white), what is lower takes the lower one (yellow, red).
// The picture is cut into parts by its own colours (each cube, bubble, link, car is one part); a big part takes the
// stripe its middle falls in, a small one (stars, rays, wheels) the other stripe of the big part next to it, so it
// stays seen. Light and shade stay; white highlights stay white.
// Options: { "mode": "parts" | "halves", "split": 0.5, "keep": ["cream"] }
//   parts  — each big part is one colour (cubes, bubbles, a note over speech bubbles);
//   halves — each big part is cut across its own middle (a row of things at one height: links, train cars);
//   largest — only the largest part is cut across (a grid under a magnifier); the others are small ones;
//   split  — where the stripes meet, as a share of the picture's height (parts mode);
//   keep   — colour families left as they are (book pages: "cream").
import sharp from 'sharp';
const [src, out, flagArg, optArg] = process.argv.slice(2);
const opt = { mode: 'parts', split: 0.5, keep: [], ...(optArg ? JSON.parse(optArg) : {}) };
const FLAGS = { ua: ['#2f6fd6', '#ffd23f'], uk: ['#2f6fd6', '#ffd23f'], pl: ['#f4f1ee', '#e0283f'] };
const flag = FLAGS[flagArg];
if (!flag) throw new Error(`flag ${flagArg}: ua, uk or pl`);
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const rgb2hsl = (r, g, b) => {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
  if (mx === mn) return [0, 0, l, 0];
  const d = mx - mn, s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
  const h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l, d];
};
const hsl2rgb = (h, s, l) => {
  const k = (n) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [f(0), f(8), f(4)].map((v) => Math.round(v * 255));
};
const smooth = (a, b, x) => { const w = Math.min(1, Math.max(0, (x - a) / (b - a))); return w * w * (3 - 2 * w); };
const stripes = flag.map((c) => rgb2hsl(...hex(c)));

const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height, N = W * H;
// Colour family of a pixel: 1 cream (nearly no colour), 2 violet, 3 blue, 4 gold/orange; 0 — not sure (edges, glints).
const FAM = ['', 'cream', 'violet', 'blue', 'gold'];
const fam = new Uint8Array(N), hsl = new Float32Array(N * 4);
for (let p = 0; p < N; p++) {
  const i = p * 4, v = rgb2hsl(data[i], data[i + 1], data[i + 2]);
  hsl.set(v, p * 4);
  if (data[i + 3] < 110) continue;
  const [h, , l, chroma] = v;
  fam[p] = chroma < 0.1 ? (l > 0.55 ? 1 : 0) : h >= 236 && h < 330 ? 2 : h >= 180 && h < 236 ? 3 : h >= 15 && h < 75 ? 4 : 0;
}
// Parts: joined pixels of one family.
const part = new Int32Array(N).fill(-1), parts = [];
for (let s = 0; s < N; s++) {
  if (!fam[s] || part[s] >= 0) continue;
  const id = parts.length, q = [s]; part[s] = id;
  let n = 0, sy = 0, y0 = H, y1 = 0, x0 = W, x1 = 0;
  while (q.length) {
    const p = q.pop(), x = p % W, y = (p / W) | 0;
    n++; sy += y; if (y < y0) y0 = y; if (y > y1) y1 = y; if (x < x0) x0 = x; if (x > x1) x1 = x;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
      const np = ny * W + nx; if (part[np] < 0 && fam[np] === fam[s]) { part[np] = id; q.push(np); }
    }
  }
  parts.push({ id, fam: FAM[fam[s]], n, cy: sy / n, y0, y1, x0, x1 });
}
// Every other visible pixel (edges, glints, small specks) joins the nearest part.
let front = []; for (let p = 0; p < N; p++) if (part[p] >= 0) front.push(p);
while (front.length) {
  const next = [];
  for (const p of front) {
    const x = p % W, y = (p / W) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
      const np = ny * W + nx; if (part[np] >= 0 || data[np * 4 + 3] === 0) continue;
      part[np] = part[p]; next.push(np);
    }
  }
  front = next;
}
let y0 = H, y1 = 0, total = 0;
for (let p = 0; p < N; p++) if (data[p * 4 + 3] > 110) { const y = (p / W) | 0; if (y < y0) y0 = y; if (y > y1) y1 = y; total++; }
const splitY = y0 + (y1 - y0) * opt.split;
const largest = parts.reduce((a, b) => (b.n > a.n ? b : a), parts[0]);
const big = opt.mode === 'largest' ? [largest] : parts.filter((t) => t.n >= total * 0.03 && !opt.keep.includes(t.fam));
// A small part takes the other stripe of the big part it touches most (or the nearest one); one of the same colour
// family is a piece of that part (a microphone's stem under its head) and keeps its stripe.
const stripeOf = new Map();
for (const t of big) stripeOf.set(t.id, opt.mode !== 'parts' ? null : t.cy < splitY ? 0 : 1);
// A piece inside a big part (texture, a highlight, a letter on a cube) never meets the empty background, and a mere
// speck (under 0.25 %, a glint in a see-through bubble) is no accent either: both keep the host's stripe.
const touch = new Map(), open = new Set();
for (let p = 0; p < N; p++) {
  const a = part[p]; if (a < 0 || stripeOf.has(a)) continue;
  const x = p % W, y = (p / W) | 0;
  for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
    const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H) { open.add(a); continue; }
    const b = part[ny * W + nx]; if (b < 0 || data[(ny * W + nx) * 4 + 3] < 40) { open.add(a); continue; }
    if (b === a || !stripeOf.has(b)) continue;
    const m = touch.get(a) ?? new Map(); m.set(b, (m.get(b) ?? 0) + 1); touch.set(a, m);
  }
}
const inside = new Map();
const centre = (t) => [(t.x0 + t.x1) / 2, t.cy];
const stripeAt = (t, y) => (stripeOf.get(t.id) ?? (y < (t.y0 + t.y1) / 2 ? 0 : 1));
for (const t of parts) {
  if (stripeOf.has(t.id) || opt.keep.includes(t.fam)) continue;
  const m = touch.get(t.id);
  let host = m && [...m.entries()].sort((a, b) => b[1] - a[1])[0][0];
  if (host == null) {
    const [cx, cy] = centre(t);
    host = big.map((b) => [b.id, Math.hypot(centre(b)[0] - cx, centre(b)[1] - cy)]).sort((a, b) => a[1] - b[1])[0]?.[0];
  }
  const h = parts[host];
  if (!h) stripeOf.set(t.id, t.cy < splitY ? 0 : 1);
  else if (h.fam !== t.fam && open.has(t.id) && t.n >= total * 0.0025) stripeOf.set(t.id, 1 - stripeAt(h, t.cy));
  else { stripeOf.set(t.id, stripeOf.get(h.id)); inside.set(t.id, h.id); }
}
// Where each pixel goes: its stripe and its share of the lower one (a halves part is softened over a few pixels).
const lowerShare = (p) => {
  const a = part[p], st = stripeOf.get(a);
  if (st != null) return st;
  const g = parts[inside.get(a) ?? a];
  return smooth(-3, 3, ((p / W) | 0) - (g.y0 + g.y1) / 2);
};
// Mean lightness of everything a stripe paints, so light and shade move onto the stripe's colour as one picture
// (per part, a cream highlight and the body round it would drift apart and the body would look blotchy).
const sumL = [0, 0], nL = [0, 0];
for (let p = 0; p < N; p++) {
  const a = part[p]; if (a < 0 || data[p * 4 + 3] <= 110 || opt.keep.includes(parts[a].fam)) continue;
  const w = lowerShare(p), l = hsl[p * 4 + 2];
  sumL[0] += l * (1 - w); nL[0] += 1 - w; sumL[1] += l * w; nL[1] += w;
}
const meanOf = (k) => (nL[k] ? sumL[k] / nL[k] : 0.5);
const paint = (k, s, l, mean) => {
  const t = stripes[k], pale = t[1] < 0.2;
  const nl = Math.max(0.04, Math.min(0.97, t[2] + (l - mean) * (pale ? 0.6 : 0.9)));
  return hsl2rgb(t[0], pale ? t[1] : Math.min(1, t[1] * (0.8 + s * 0.3)), nl);
};
// A faint grain turns into blotches once a pale part is coloured: shade is read partly softened.
const soft = await sharp(src).ensureAlpha().blur(2.5).raw().toBuffer();
const res = Buffer.from(data);
for (let p = 0; p < N; p++) {
  const i = p * 4, a = part[p]; if (a < 0 || data[i + 3] === 0) continue;
  const t = parts[a]; if (opt.keep.includes(t.fam)) continue;
  const [, s, l0, chroma] = hsl.subarray(p * 4, p * 4 + 4);
  const l = rgb2hsl(soft[i], soft[i + 1], soft[i + 2])[2] * 0.6 + l0 * 0.4;
  const w = lowerShare(p);
  const top = paint(0, s, l, meanOf(0)), bottom = paint(1, s, l, meanOf(1));
  const c = top.map((v, k) => v + (bottom[k] - v) * w);
  // A white highlight (much lighter than what the stripe paints) stays white; a pale body changes whole.
  const keepW = 1 - smooth(0.04, 0.14, chroma);
  const k = w > 0.5 ? 1 : 0;
  // (on a white stripe there is nothing to keep: the old lilac of a highlight would show as a pink spot)
  const hi = stripes[k][1] < 0.2 ? 0 : keepW * smooth(0.1, 0.2, l0 - meanOf(k)) * smooth(0.82, 0.95, l0);
  for (let k = 0; k < 3; k++) res[i + k] = Math.round(c[k] + (data[i + k] - c[k]) * hi);
}
await sharp(res, { raw: info }).webp({ quality: 90, alphaQuality: 95 }).toFile(out);
if (process.env.DEBUG) console.log(JSON.stringify(parts.filter((t) => t.n > 200).map((t) => ({ ...t, stripe: stripeOf.get(t.id) }))));
