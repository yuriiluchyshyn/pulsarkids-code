#!/usr/bin/env node
// The site's drawn icons (pulsar-kids-ui/src/icons/featureIcons.ts) and its mark as PNG for letters: Gmail and Outlook show no
// SVG, so a letter takes these from https://pulsarkids.com/brand/mail/ (website/public/brand/mail/): <id>.png and logo.png. The animated mark of the head — scripts/brand-icons.mjs.
// Run: node scripts/mail-icons.mjs  (needs rsvg-convert: brew install librsvg)
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { featureIconSvg } from '../pulsar-kids-ui/src/icons/featureIcons.ts';
import { logoMarkSvg } from '../pulsar-kids-ui/src/icons/icons.ts';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const OUT = path.join(ROOT, 'website/public/brand/mail');
/** The icons the letters use; shown at 40 px, drawn at three times that for sharp phone screens. */
const ICONS = ['time', 'chart', 'children', 'goals', 'play', 'gift', 'hint', 'steps', 'rest', 'sprout', 'calendar'];
const SIZE = 120;

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mail-icons-'));
fs.mkdirSync(OUT, { recursive: true });
const draw = (name, svg, size = SIZE) => {
  const file = path.join(tmp, `${name}.svg`);
  fs.writeFileSync(file, svg.replace('width="1em" height="1em"', `width="${size}" height="${size}"`));
  execFileSync('rsvg-convert', ['-w', String(size), '-h', String(size), file, '-o', path.join(OUT, `${name}.png`)]);
};
for (const id of ICONS) draw(id, featureIconSvg(id));
draw('logo', logoMarkSvg());

fs.rmSync(tmp, { recursive: true, force: true });
console.log(`${ICONS.length + 1} icons → ${path.relative(ROOT, OUT)}`);
