// Takes leftover magenta out of a keyed picture's rim (glows mixed with the magenta background).
import sharp from 'sharp';
for (const f of process.argv.slice(2)) {
  const { data, info } = await sharp(f).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const ex = Math.min(r, b) - g - 25;
    if (ex <= 0 || data[i + 3] === 0) continue;
    data[i] = r - ex; data[i + 2] = b - ex;
    data[i + 3] = Math.round(data[i + 3] * Math.max(0, 1 - ex / 120));
  }
  const out = sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } });
  await out.png().toFile(f.replace(/\.png$/, '.clean.png'));
}
