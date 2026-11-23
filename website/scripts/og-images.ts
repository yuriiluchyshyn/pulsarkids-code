/**
 * The picture a link to a game's page shows: the game's name beside a real task of it, one JPEG per game and language in
 * `public/og/<lang>/games/<galaxy>-<game>.jpg` (2400×1260: the page is drawn at twice its pixels). Pictures are made here by hand and committed, like the catalogue: run this after
 * `npm run build` when games or their first tasks change; a page without a picture of its own shows the site's (`pictureOf`).
 *
 *   npm run build && node scripts/og-images.ts          every picture
 *   node scripts/og-images.ts pl math-add               only these (a language and a name, either optional)
 *
 * It needs Google Chrome (headless) and macOS's `sips`, which is why it is not a step of the build.
 */
import { publicUrls } from '@pulsar/platform';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { GAMES_SLUG, esc, gamesPages } from '../build/games.ts';
import { loadDictionaries } from '../build/pages.ts';
import { SITE_LANGS } from '../src/languages.ts';

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const here = (path: string): string => fileURLToPath(new URL(path, import.meta.url));
const css = readdirSync(here('../dist/assets')).find((file) => file.endsWith('.css'));
if (!css) throw new Error('website/dist has no stylesheet: run «npm run build» first');

const urls = publicUrls('https://pulsarkids.com');
const dictionaries = loadDictionaries();
const work = here('../dist/_og/');
mkdirSync(work, { recursive: true });
const [onlyLang, onlyName] = process.argv.slice(2);

const page = (title: string, line: string, board: string): string => `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="../assets/${css}"><style>
html,body{margin:0;width:1200px;height:630px;overflow:hidden;background:linear-gradient(135deg,#1e0a45,#4c1d95)}
.og{box-sizing:border-box;display:grid;grid-template-columns:1fr 1fr;gap:48px;align-items:center;width:1200px;height:630px;padding:56px}
.og .brand{font-size:30px;font-weight:800;color:#fff;margin:0 0 28px}
.og h1{font-size:64px;line-height:1.08;margin:0 0 22px;color:#fff}
.og p.line{font-size:29px;line-height:1.25;margin:0;color:#e9dcff}
.og .games-page{padding:0;max-width:none;zoom:1.25}
.og .board{margin:0;max-height:405px;overflow:hidden}
.og .faces:not(.list){display:grid;grid-template-columns:repeat(3,1fr);gap:8px;padding:0;margin:8px 0 0;width:100%;list-style:none}
.og .faces li{min-width:0}
</style></head><body><div class="og"><div><p class="brand">🪐 Pulsar Kids</p><h1>${esc(title)}</h1><p class="line">${esc(line)}</p></div><div class="games-page">${board}</div></div></body></html>`;

let made = 0;
for (const lang of SITE_LANGS) {
  if (onlyLang && onlyLang !== lang) continue;
  const folder = here(`../public/og/${lang}/games/`);
  mkdirSync(folder, { recursive: true });
  for (const game of gamesPages(lang, urls, dictionaries).filter((one) => one.kind === 'game')) {
    const name = game.slug.replace(GAMES_SLUG, '').replace(/\/$/, '').replaceAll('/', '-');
    if (onlyName && onlyName !== name) continue;
    const html = `${work}${lang}-${name}.html`;
    const png = `${work}${lang}-${name}.png`;
    writeFileSync(html, page(game.name, /<small class="eyebrow">([^<]*)/.exec(game.body)?.[1] ?? '', game.board ?? ''));
    // Headless Chrome now and then exits without a picture: it is asked again, up to three times.
    for (let attempt = 0; attempt < 3 && !existsSync(png); attempt += 1) {
      execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=2', '--window-size=1200,630', '--virtual-time-budget=3000', `--screenshot=${png}`, `file://${html}`], { stdio: 'ignore', timeout: 60_000 });
    }
    if (!existsSync(png)) throw new Error(`no picture was made for ${lang}/${name}`);
    execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '90', png, '--out', `${folder}${name}.jpg`], { stdio: 'ignore' });
    made += 1;
  }
}
rmSync(work, { recursive: true, force: true });
console.log(`${made} pictures in website/public/og`);
