// Lay cut tiles on the app's night colour, three in a row, to check the keying by eye.
// Example: node contact-sheet.mjs out math-add math-sub ...  → out/contact.jpg
import sharp from 'sharp';
const [, , dir, ...names] = process.argv;
const rows = Math.ceil(names.length / 3);
const comp = [];
for (const [i, n] of names.entries()) {
  const b = await sharp(`${dir}/${n}.webp`).resize(500, 500, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
  comp.push({ input: b, left: (i % 3) * 520 + 10, top: Math.floor(i / 3) * 520 + 10 });
}
await sharp({ create: { width: 1560, height: rows * 520, channels: 4, background: '#3b2f73' } }).composite(comp).jpeg().toFile(`${dir}/contact.jpg`);
console.log(`${dir}/contact.jpg`);
