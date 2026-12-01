#!/usr/bin/env node
// The pictures of the engagement letter of day 1: three tasks of the real game in a phone frame — the shop's tray of
// money, the colour mixer, the detective's case with its clues — website/public/brand/mail/tasks/<task>-<lang>.png.
// It plays as a child of a throwaway account on the browser tests' own servers (nothing of a developer's or
// production's is touched):
//   (cd api && PORT=4390 mvn -q -Pe2e test-compile exec:java) &
//   (cd game && VITE_API_TARGET=http://localhost:4390 VITE_AUTH0_DOMAIN= VITE_AUTH0_CLIENT_ID= npx vite --port 4391) &
//   node scripts/mail-tasks.mjs [lang] [task]
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const { chromium } = createRequire(path.join(ROOT, 'game/package.json'))('@playwright/test');
const GAME = process.env.GAME_URL ?? 'http://localhost:4391';
const OUT = path.join(ROOT, 'website/public/brand/mail/tasks');
const PIN = '2468';
const SCREEN = { width: 393, height: 700 };
/** A task with `board` is opened step after step until the detective's case comes. */
const TASKS = {
  shop: { module: 'math', sub: 'shop', step: 12, steps: 100 },
  mixer: { module: 'art', sub: 'mixer', step: 8, steps: 100 },
  mystery: { module: 'history', sub: 'world_figures', step: 1, steps: 100, board: 'mystery' },
};

async function call(method, url, body, token) {
  const res = await fetch(`${GAME}${url}`, { method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: JSON.stringify(body) });
  const json = await res.json();
  if (!res.ok) throw new Error(`${method} ${url}: ${res.status} ${JSON.stringify(json)}`);
  return json;
}

const [onlyLang, onlyTask] = process.argv.slice(2);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mail-tasks-'));
fs.mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();
try {
  for (const lang of onlyLang ? [onlyLang] : ['uk', 'en', 'pl']) {
    const nick = `task_${lang}_${Date.now().toString(36)}`;
    const { token } = await call('POST', '/api/auth/login', { email: `${nick}@example.com`, create: true });
    await call('PUT', '/api/state', { state: { activeChildId: nick, settings: { language: lang, lang, gameLang: lang, voiceLang: lang }, children: [{ id: nick, profile: { name: 'Оля', nickname: nick, pin: PIN, birthYear: new Date().getFullYear() - 7 } }] } }, token);
    const child = await call('POST', '/api/auth/child-login', { identifier: nick, pin: PIN });
    const context = await browser.newContext({ viewport: SCREEN, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: { uk: 'uk-UA', en: 'en-US', pl: 'pl-PL' }[lang] });
    await context.addCookies([{ name: 'pk_lang', value: lang, url: GAME }]);
    await context.addInitScript(([session]) => localStorage.setItem('wonderkids-auth-v1', session), [JSON.stringify({ state: { token: child.token, user: child.user, childId: child.childId, since: Date.now() }, version: 0 })]);
    const page = await context.newPage();
    await page.goto(`${GAME}/?shots&lang=${lang}`);
    await page.waitForTimeout(5000);
    for (const [name, task] of Object.entries(TASKS)) {
      if (onlyTask && onlyTask !== name) continue;
      let found = false;
      for (let attempt = 0; attempt < 25 && !found; attempt++) {
        await page.evaluate(([m, s, step, steps]) => window.__pulsarShots.open(m, s, step, steps), [task.module, task.sub, task.step + (attempt % 12), task.steps]);
        for (let i = 0; i < 14 && !(await page.locator('[data-tip="board"]').count()); i++) {
          await page.evaluate(() => {
            const start = [...document.querySelectorAll('button')].find((b) => b.textContent?.includes('▶'));
            (start ?? document.querySelector('[class*="introCloseBtn"]'))?.click();
          });
          await page.waitForTimeout(400);
        }
        await page.waitForTimeout(800);
        found = (await page.locator('[data-tip="board"]').count()) > 0 && (!task.board || (await page.locator('[data-clue]').count()) > 0);
      }
      if (!found) throw new Error(`${lang} ${name}: no such board came`);
      await page.waitForTimeout(2600);
      const raw = path.join(tmp, `${name}-${lang}.png`);
      await page.screenshot({ path: raw });
      const frame = await browser.newPage({ viewport: { width: 440, height: 760 }, deviceScaleFactor: 1 });
      const src = `data:image/png;base64,${fs.readFileSync(raw).toString('base64')}`;
      await frame.setContent(`<body style="margin:0;background:transparent"><div id="f" style="display:inline-block;padding:12px;border-radius:52px;background:#0b0620;box-shadow:inset 0 0 0 3px #3b2a6b"><img src="${src}" width="393" height="700" style="display:block;border-radius:40px"></div></body>`);
      await frame.waitForTimeout(300);
      const framed = path.join(tmp, `${name}-${lang}-f.png`);
      await frame.locator('#f').screenshot({ path: framed, omitBackground: true });
      await frame.close();
      // A palette is enough for a board, and a third of the weight.
      execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', framed, '-vf', 'scale=360:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=128:reserve_transparent=1[p];[b][p]paletteuse=dither=sierra2_4a', path.join(OUT, `${name}-${lang}.png`)]);
      console.log(`${name}-${lang}.png ${(fs.statSync(path.join(OUT, `${name}-${lang}.png`)).size / 1024).toFixed(0)} KB`);
    }
    await context.close();
  }
} finally {
  await browser.close();
  fs.rmSync(tmp, { recursive: true, force: true });
}
