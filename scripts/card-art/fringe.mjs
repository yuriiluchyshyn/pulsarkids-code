import sharp from 'sharp';
for (const f of process.argv.slice(2)) {
  const { data } = await sharp(f).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let n = 0, vis = 0;
  for (let i = 0; i < data.length; i += 4) { if (data[i + 3] < 10) continue; vis++; if (Math.min(data[i], data[i + 2]) - data[i + 1] > 60) n++; }
  console.log(f, (100 * n / vis).toFixed(2) + '% magenta-ish');
}
