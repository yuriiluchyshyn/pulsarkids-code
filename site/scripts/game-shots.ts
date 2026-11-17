/**
 * Real pictures of the game for the games' pages («Завдання з гри»): the game itself, opened in a phone-sized
 * Chrome on the game's first, middle and last step, one WebP per step and language in
 * `public/shots/<lang>/<galaxy>-<game>-<n>.webp` (`n` = 1, 2, 3). Made by hand and committed, like the pictures of
 * links (`og-images.ts`); a page shows what it finds there (`build/games.ts`, `shotsOf`).
 *
 *   (cd ../game && npx vite --port 4321)        the game's dev server first — its `?shots` mode (`core/app/shots.ts`)
 *   node scripts/game-shots.ts                   every game, every language
 *   node scripts/game-shots.ts uk math-add        only these (a language and a name, either optional)
 *
 * It drives Google Chrome over the DevTools protocol with Node's own WebSocket — no package to install. The trial's
 * guest plays: no account, no backend needed (the API's absence only costs the counting of the visit).
 */
import { loadCatalog, type CatalogGame } from '@pulsar/catalog';
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE_LANGS, type SiteLang } from '../src/languages.ts';
import { shotSteps } from '../build/games.ts';

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const GAME = process.env.GAME_URL ?? 'http://127.0.0.1:4321';
const PORT = 9333;
/** A phone: iPhone 16's screen, drawn at 1.5× — sharp in the page's phone frame, light enough to commit. */
const PHONE = { width: 393, height: 852, deviceScaleFactor: 1.5, mobile: true };
const QUALITY = 78;
/** How long a board is given to settle (its cards fly in, its picture draws) before the picture is taken. */
const SETTLE_MS = 2600;

const out = (lang: SiteLang): string => fileURLToPath(new URL(`../public/shots/${lang}/`, import.meta.url));
const [onlyLang, onlyName] = process.argv.slice(2);


const sleep = (ms: number) => new Promise((done) => setTimeout(done, ms));

/** One page of Chrome, spoken to over its DevTools socket. */
class Tab {
  private next = 1;
  private waiting = new Map<number, (value: { result?: unknown; error?: { message: string } }) => void>();
  private socket: WebSocket;
  private constructor(socket: WebSocket) {
    this.socket = socket;
    socket.addEventListener('message', (event) => {
      const message = JSON.parse(String(event.data)) as { id?: number; result?: unknown; error?: { message: string } };
      if (message.id) this.waiting.get(message.id)?.(message);
    });
  }
  static async open(): Promise<Tab> {
    const target = (await (await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: 'PUT' })).json()) as { webSocketDebuggerUrl: string; id: string };
    const socket = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((done, fail) => {
      socket.addEventListener('open', done, { once: true });
      socket.addEventListener('error', fail, { once: true });
    });
    const tab = new Tab(socket);
    tab.id = target.id;
    return tab;
  }
  id = '';
  send<T = unknown>(method: string, params: object = {}): Promise<T> {
    const id = this.next++;
    this.socket.send(JSON.stringify({ id, method, params }));
    return new Promise((done, fail) =>
      this.waiting.set(id, (message) => {
        this.waiting.delete(id);
        if (message.error) fail(new Error(`${method}: ${message.error.message}`));
        else done(message.result as T);
      }),
    );
  }
  async eval<T>(expression: string): Promise<T> {
    const answer = await this.send<{ result: { value: T } }>('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    return answer.result.value;
  }
  /** Wait until `expression` is true in the page, or give up. */
  async until(expression: string, ms = 15000): Promise<boolean> {
    for (const end = Date.now() + ms; Date.now() < end; await sleep(250)) if (await this.eval<boolean>(`Boolean(${expression})`).catch(() => false)) return true;
    return false;
  }
  async close(): Promise<void> {
    this.socket.close();
    await fetch(`http://127.0.0.1:${PORT}/json/close/${this.id}`).catch(() => undefined);
  }
}

/**
 * The board of a task is on screen. On the way the game may first tell what it is about (its intro card): that is
 * closed as a child would close it, so the picture is of play.
 */
const BOARD = `(() => {
  // A stage's own intro inside the board (the shop) waits for «▶️ Почнемо!»: tapped as the child would.
  const start = [...document.querySelectorAll('button')].find((button) => button.textContent?.includes('▶'));
  if (start) {
    start.click();
    return false;
  }
  if (document.querySelector('[data-tip="board"]')) return true;
  // A journal (the Observation galaxy) has no board: its first question is the picture — «add an entry» is tapped.
  if (document.querySelector('[class*="_screenFit_"]')) return true;
  document.querySelector('[class*="_home_"] button')?.click();
  document.querySelector('[class*="introCloseBtn"]')?.click();
  return false;
})()`;

async function shoot(lang: SiteLang, galaxy: string, game: CatalogGame): Promise<number> {
  const tab = await Tab.open();
  try {
    await tab.send('Emulation.setDeviceMetricsOverride', PHONE);
    await tab.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
    // The trial speaks the visitor's language: the one they chose, as the site's menu leaves it.
    await tab.send('Network.enable');
    await tab.send('Network.setCookie', { name: 'pk_lang', value: lang, url: GAME });
    await tab.send('Page.enable');
    await tab.send('Page.navigate', { url: `${GAME}/try?game=${game.id}&via=page&shots` });
    let taken = 0;
    for (const [i, step] of shotSteps(game).entries()) {
      if (step > 1 || i > 0) {
        const [module, sub] = game.id.split(':');
        await tab.eval(`window.__pulsarShots.open(${JSON.stringify(module)}, ${JSON.stringify(sub)}, ${step}, ${game.steps})`);
        await sleep(400);
      }
      if (!(await tab.until(BOARD))) {
        console.warn(`  ${lang} ${game.id} step ${step}: no board came — skipped (${await tab.eval<string>('location.pathname').catch(() => '?')})`);
        if (process.env.SHOTS_DEBUG) {
          const what = await tab.send<{ data: string }>('Page.captureScreenshot', { format: 'png' });
          writeFileSync(join(tmpdir(), `pulsar-shot-debug-${lang}-${game.sub}-${i + 1}.png`), Buffer.from(what.data, 'base64'));
        }
        continue;
      }
      await sleep(SETTLE_MS);
      const shot = await tab.send<{ data: string }>('Page.captureScreenshot', { format: 'webp', quality: QUALITY });
      writeFileSync(join(out(lang), `${galaxy}-${game.sub.replace(/_/g, '-')}-${i + 1}.webp`), Buffer.from(shot.data, 'base64'));
      taken += 1;
    }
    return taken;
  } finally {
    await tab.close();
  }
}

async function main(): Promise<void> {
  await fetch(GAME).catch(() => {
    throw new Error(`the game is not running at ${GAME}: start it with «npx vite --port 4321» in game/`);
  });
  const profile = mkdtempSync(join(tmpdir(), 'pulsar-shots-'));
  const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, '--mute-audio', '--no-first-run', '--hide-scrollbars'], { stdio: 'ignore' });
  try {
    for (let tries = 0; tries < 40 && !(await fetch(`http://127.0.0.1:${PORT}/json/version`).then(() => true).catch(() => false)); tries += 1) await sleep(250);
    for (const lang of SITE_LANGS.filter((code) => !onlyLang || code === onlyLang)) {
      mkdirSync(out(lang), { recursive: true });
      for (const galaxy of loadCatalog(lang))
        for (const game of galaxy.games) {
          const name = `${galaxy.id}-${game.sub.replace(/_/g, '-')}`;
          if (onlyName && name !== onlyName) continue;
          const taken = await shoot(lang, galaxy.id, game);
          console.log(`${lang} ${name}: ${taken} picture(s)`);
        }
    }
  } finally {
    chrome.kill();
    await sleep(500);
    rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
  }
}

if (import.meta.url === `file://${process.argv[1]}`) await main();
