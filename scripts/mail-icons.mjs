#!/usr/bin/env node
// The site's drawn icons (pulsar-kids-ui/src/icons/featureIcons.ts) and its mark as PNG for letters: Gmail and Outlook show no
// SVG, so a letter takes these from https://pulsarkids.com/brand/mail/ (website/public/brand/mail/): <id>.png, logo.png and planet.png.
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
const ICONS = ['time', 'chart', 'children', 'play', 'gift', 'hint', 'steps', 'rest', 'sprout', 'calendar'];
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

/** The ringed planet of the engagement letters' head, shown at 26 px. */
const TILE = 96;
draw('planet', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36" width="1em" height="1em" fill="none"><defs><linearGradient id="p" x1="8" y1="8" x2="28" y2="28" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#A78BFA"/><stop offset="1" stop-color="#7C3AED"/></linearGradient></defs><ellipse cx="18" cy="18" rx="15" ry="5.2" transform="rotate(-22 18 18)" stroke="#FACC15" stroke-width="2.2" stroke-opacity="0.45"/><circle cx="18" cy="18" r="9.5" fill="url(#p)"/><circle cx="14.5" cy="14.5" r="2.5" fill="#fff" fill-opacity="0.22"/><path d="M4.4 23.5C6.5 25.4 12.6 24.4 19.3 21.7C26 19 30.8 15.2 31.6 12.5" stroke="#FACC15" stroke-width="2.4" stroke-linecap="round"/><path d="M29.5 5.5 30.3 7.7 32.5 8.5 30.3 9.3 29.5 11.5 28.7 9.3 26.5 8.5 28.7 7.7Z" fill="#FACC15"/></svg>`, TILE);
fs.rmSync(tmp, { recursive: true, force: true });
console.log(`${ICONS.length + 2} icons → ${path.relative(ROOT, OUT)}`);
