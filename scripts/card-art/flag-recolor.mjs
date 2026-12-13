// Usage: node flag-recolor.mjs <card.webp> <out.webp> <uk|pl|en|us|ca>  (needs sharp next to the script)
// Recolour a lilac card picture into a flag's colours: each hue family of the source gets the flag colour chosen
// for it, keeping the source's light and shade.
import sharp from 'sharp';
const [src, out, flag] = process.argv.slice(2);
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
// [violet/lilac, blue, gold/orange, cream] → colour (null = keep)
const FLAGS = {
  uk: { violet: '#2f6fd6', blue: '#2f6fd6', gold: '#ffd23f', cream: null },
  pl: { violet: '#e0283f', blue: '#f4f1ee', gold: '#f4f1ee', cream: null },
  en: { violet: '#1f3a8a', blue: '#d42a3c', gold: '#f4f1ee', cream: null },
  us: { violet: '#1f3a8a', blue: '#d42a3c', gold: '#f4f1ee', cream: null },
  ca: { violet: '#e0283f', blue: '#f4f1ee', gold: '#e0283f', cream: null },
};
const rgb2hsl = (r, g, b) => {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
  if (mx === mn) return [0, 0, l];
  const d = mx - mn, s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
  let h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
};
const hsl2rgb = (h, s, l) => {
  const k = (n) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [f(0), f(8), f(4)].map((v) => Math.round(v * 255));
};
const map = FLAGS[flag];
const target = Object.fromEntries(Object.entries(map).map(([k, v]) => [k, v && rgb2hsl(...hex(v))]));
// Mean lightness of each family in this picture, to move it onto the target's lightness.
const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const fam = (h, s, l) => (s < 0.06 ? 'cream' : h >= 248 && h < 330 ? 'violet' : h >= 180 && h < 248 ? 'blue' : h >= 15 && h < 70 ? 'gold' : null);
const sum = {}, n = {};
for (let i = 0; i < data.length; i += 4) {
  if (data[i + 3] < 128) continue;
  const [h, s, l] = rgb2hsl(data[i], data[i + 1], data[i + 2]);
  const f = fam(h, s, l);
  if (!f) continue;
  sum[f] = (sum[f] ?? 0) + l; n[f] = (n[f] ?? 0) + 1;
}
const recolour = (f, s, l) => {
  const t = target[f];
  if (!t) return null;
  const mean = sum[f] / n[f];
  const nl = Math.max(0.04, Math.min(0.97, t[2] + (l - mean) * (t[1] < 0.2 ? 0.6 : 0.9)));
  const ns = t[1] < 0.2 ? t[1] : Math.min(1, t[1] * (0.75 + s * 0.35));
  return hsl2rgb(t[0], ns, nl);
};
const smooth = (a, b, x) => { const w = Math.min(1, Math.max(0, (x - a) / (b - a))); return w * w * (3 - 2 * w); };
for (let i = 0; i < data.length; i += 4) {
  if (data[i + 3] === 0) continue;
  const [h, s, l] = rgb2hsl(data[i], data[i + 1], data[i + 2]);
  // Violet and blue meet softly around 248°: a pale lilac that sits on the border takes a blend of both colours.
  const parts = [];
  if (h >= 15 && h < 70) parts.push(['gold', 1]);
  else if (h >= 180 && h < 330) {
    const v = smooth(236, 260, h);
    if (v > 0) parts.push(['violet', v]);
    if (v < 1) parts.push(['blue', 1 - v]);
  }
  let acc = [0, 0, 0], wsum = 0;
  for (const [f, w] of parts) {
    const c = recolour(f, s, l) ?? [data[i], data[i + 1], data[i + 2]];
    acc = acc.map((a, k) => a + c[k] * w); wsum += w;
  }
  if (!wsum) continue;
  const [r, g, b] = acc.map((a) => a / wsum);
  // Pale, nearly grey pixels change only partly: no hard edge between a recoloured part and a cream one.
  const sm = smooth(0.06, 0.28, s);
  data[i] = Math.round(data[i] + (r - data[i]) * sm);
  data[i + 1] = Math.round(data[i + 1] + (g - data[i + 1]) * sm);
  data[i + 2] = Math.round(data[i + 2] + (b - data[i + 2]) * sm);
}
await sharp(data, { raw: info }).median(5).webp({ quality: 90, alphaQuality: 95 }).toFile(out);
