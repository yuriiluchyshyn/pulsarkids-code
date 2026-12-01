#!/usr/bin/env node
// The mark of Pulsar Kids (`LOGO` of pulsar-kids-ui/src/icons/icons.ts) as files: the favicons and home-screen icons of
// the game and of the parents' cabinet and the sender's avatar (pulsar-kids-ui/assets/), and the letters' pictures
// (website/public/brand/mail/): planet.png and logo-spin.gif — the sender's mark of Gmail (the round one with the golden
// planet; owner, 2026-12-02), a spark going round its ring; its first frame is the whole mark, since Outlook shows only that one.
// Run: node scripts/brand-icons.mjs  (needs rsvg-convert and ffmpeg: brew install librsvg ffmpeg)
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { LOGO, logoShapes, logoStar, starAt } from '../pulsar-kids-ui/src/icons/icons.ts';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const ASSETS = path.join(ROOT, 'pulsar-kids-ui/assets');
const MAIL = path.join(ROOT, 'website/public/brand/mail');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'brand-icons-'));

const NIGHT = ['#1e0a45', '#4c1d95'];
/** The parents' sky: told apart from the game's icon on a home screen; a heart travels the ring there. */
const SEA = ['#0f766e', '#0e7490'];
const HEART = 'M0 3.1C-3 1.1-3.9-.5-3.1-1.9-2.4-3-.8-2.8 0-1.6.8-2.8 2.4-3 3.1-1.9 3.9-.5 3 1.1 0 3.1Z';

/** The mark standing still: the star (or the heart) at `turn` of its way. */
function mark({ turn = 0, heart = false, twinkle = 1 } = {}) {
  const at = starAt(turn);
  const scale = (at.near ? 1 : 0.72) * twinkle;
  const body = heart ? `<path d="${HEART}" fill="#fff" transform="rotate(${-LOGO.ring.tilt})"/>` : logoStar();
  const rider = `<g transform="translate(${at.x.toFixed(2)} ${at.y.toFixed(2)}) scale(${scale.toFixed(2)})">${body}</g>`;
  return logoShapes('planet', at.near ? '' : rider, at.near ? rider : '');
}

/** The mark on a tile of night sky; `size` — how much of the 100 × 100 tile it takes, `radius` — of the corners. */
function tile(sky, { size = 82, radius = 24, heart = false } = {}) {
  const k = size / 36;
  const at = (100 - size) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><linearGradient id="sky" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient></defs><rect width="100" height="100" rx="${radius}" fill="url(#sky)"/><circle cx="17" cy="19" r="2.2" fill="#fff" opacity="0.9"/><circle cx="84" cy="83" r="1.8" fill="#fff" opacity="0.8"/><g transform="translate(${at} ${at}) scale(${k.toFixed(4)})">${mark({ heart })}</g></svg>\n`;
}

const png = (svg, size, file) => {
  const source = path.join(tmp, 'one.svg');
  fs.writeFileSync(source, svg);
  execFileSync('rsvg-convert', ['-w', String(size), '-h', String(size), source, '-o', file]);
};

for (const [prefix, sky, heart] of [['', NIGHT, false], ['parents-', SEA, true]]) {
  const asset = (name) => path.join(ASSETS, `${prefix}${name}`);
  fs.writeFileSync(asset('favicon.svg'), tile(sky, { heart }));
  // A phone rounds the corners itself: these two fill the square, the maskable one inside its safe circle.
  png(tile(sky, { heart, radius: 0 }), 180, asset('apple-touch-icon.png'));
  png(tile(sky, { heart }), 192, asset('icon-192.png'));
  png(tile(sky, { heart }), 512, asset('icon-512.png'));
  png(tile(sky, { heart, radius: 0, size: 62 }), 512, asset('icon-maskable-512.png'));
}
// The avatar is shown in a circle.
fs.writeFileSync(path.join(ASSETS, 'email-avatar.svg'), tile(NIGHT, { radius: 0, size: 68 }));
png(tile(NIGHT, { radius: 0, size: 68 }), 1024, path.join(ASSETS, 'email-avatar-1024.png'));

const alone = (inside, under = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${LOGO.viewBox}">${under}${inside}</svg>`;
fs.mkdirSync(MAIL, { recursive: true });
png(alone(mark()), 96, path.join(MAIL, 'planet.png'));

/**
 * The mark beside «Pulsar Kids» in Gmail (the photo of the Google account of hello@): a round violet sky, a golden planet,
 * a pink ring, a white star. `turn` — where the spark is on its way round the ring, `twinkle` — the size of the star.
 */
function avatar(turn, twinkle) {
  const at = 2 * Math.PI * turn;
  const [x, y] = [50 + 40 * Math.cos(at), 54 + 11 * Math.sin(at)];
  const near = Math.sin(at) >= 0;
  const spark = (r, opacity) => `<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="${r}" fill="#fff" opacity="${opacity}"/>`;
  const rider = `<g transform="rotate(-18 50 54)">${near ? spark(8, 0.35) + spark(5, 1) : spark(6, 0.3) + spark(3.8, 1)}</g>`;
  const ring = 'fill="none" stroke="#f0abfc" stroke-width="6" transform="rotate(-18 50 54)"';
  return `<defs><linearGradient id="sky" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4f46e5"/><stop offset="1" stop-color="#9333ea"/></linearGradient><linearGradient id="planet" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fde047"/><stop offset="1" stop-color="#fb923c"/></linearGradient></defs><circle cx="50" cy="50" r="50" fill="url(#sky)"/><g transform="translate(50 50) scale(0.84) translate(-50 -50)"><ellipse cx="50" cy="54" rx="40" ry="11" ${ring}/>${near ? '' : rider}<circle cx="50" cy="54" r="24" fill="url(#planet)"/><path d="M 10 54 A 40 11 0 0 0 90 54" stroke-linecap="round" ${ring}/>${near ? rider : ''}<path d="M0-10.5 3-3 10.5 0 3 3 0 10.5-3 3-10.5 0-3-3Z" fill="#fff" transform="translate(78 22.5) scale(${twinkle.toFixed(2)})"/><circle cx="20" cy="22" r="3" fill="#fff" opacity="0.9"/><circle cx="86" cy="84" r="2.2" fill="#fff" opacity="0.8"/></g>`;
}
const badge = (inside, under = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${under}${inside}</svg>`;

// GIF knows only «seen» and «unseen» points: the soft edges are painted over the colour the letter's head has there.
const FRAMES = 24;
const SIZE = 96;
const MATTE = '#230d4d';
for (let i = 0; i < FRAMES; i++) {
  const inside = avatar(i / FRAMES, 1 + 0.15 * Math.sin((i / FRAMES) * 4 * Math.PI));
  const n = String(i).padStart(2, '0');
  png(badge(inside, `<rect width="100" height="100" fill="${MATTE}"/>`), SIZE, path.join(tmp, `c${n}.png`));
  png(badge(inside), SIZE, path.join(tmp, `a${n}.png`));
}
const gif = path.join(MAIL, 'logo-spin.gif');
execFileSync('ffmpeg', [
  '-y', '-loglevel', 'error', '-framerate', '10', '-i', path.join(tmp, 'c%02d.png'), '-framerate', '10', '-i', path.join(tmp, 'a%02d.png'),
  '-filter_complex', "[1]alphaextract,lut=y='if(gt(val,70),255,0)'[a];[0][a]alphamerge,split[x][y];[x]palettegen=max_colors=96:reserve_transparent=1:stats_mode=full[p];[y][p]paletteuse=dither=none:alpha_threshold=128",
  '-loop', '0', gif,
]);
fs.rmSync(tmp, { recursive: true, force: true });
console.log(`icons → ${path.relative(ROOT, ASSETS)}; planet.png, logo-spin.gif (${(fs.statSync(gif).size / 1024).toFixed(1)} KB) → ${path.relative(ROOT, MAIL)}`);
