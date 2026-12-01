#!/usr/bin/env node
// The picture of the engagement letter of day 1: the game itself after a mistake, its hint on screen — one JPEG per
// language, website/public/brand/mail/hint-<lang>.jpg (Outlook shows no WebP). It plays as a child of a throwaway account
// on the browser tests' own servers (nothing of a developer's or production's is touched):
//   (cd api && PORT=4390 mvn -q -Pe2e test-compile exec:java) &
//   (cd game && VITE_API_TARGET=http://localhost:4390 VITE_AUTH0_DOMAIN= VITE_AUTH0_CLIENT_ID= npx vite --port 4391) &
//   node scripts/mail-hint.mjs [lang]
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const { chromium } = createRequire(path.join(ROOT, 'game/package.json'))('@playwright/test');
const GAME = process.env.GAME_URL ?? 'http://localhost:4391';
const OUT = path.join(ROOT, 'website/public/brand/mail');
const DEBUG = process.env.DEBUG;
const PIN = '2468';

async function call(method, url, body, token) {
  const res = await fetch(`${GAME}${url}`, { method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: JSON.stringify(body) });
  const json = await res.json();
  if (!res.ok) throw new Error(`${method} ${url}: ${res.status} ${JSON.stringify(json)}`);
  return json;
}

const browser = await chromium.launch();
try {
  for (const lang of process.argv[2] ? [process.argv[2]] : ['uk', 'en', 'pl']) {
    const nick = `hint_${lang}_${Date.now().toString(36)}`;
    const { token } = await call('POST', '/api/auth/login', { email: `${nick}@example.com`, create: true });
    const settings = { language: lang, lang, gameLang: lang, voiceLang: lang };
    await call('PUT', '/api/state', { state: { activeChildId: nick, settings, children: [{ id: nick, profile: { name: 'Оля', nickname: nick, pin: PIN, birthYear: new Date().getFullYear() - 6 } }] } }, token);
    const child = await call('POST', '/api/auth/child-login', { identifier: nick, pin: PIN });
    const context = await browser.newContext({ viewport: { width: 393, height: 800 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: { uk: 'uk-UA', en: 'en-US', pl: 'pl-PL' }[lang] });
    await context.addCookies([{ name: 'pk_lang', value: lang, url: GAME }]);
    await context.addInitScript(([session]) => localStorage.setItem('wonderkids-auth-v1', session), [JSON.stringify({ state: { token: child.token, user: child.user, childId: child.childId, since: Date.now() }, version: 0 })]);
    const page = await context.newPage();
    await page.goto(`${GAME}/?shots&lang=${lang}`);
    await page.waitForTimeout(5000);
    await page.evaluate(() => window.__pulsarShots.open('math', 'add', 1, 140));
    for (let i = 0; i < 20 && !(await page.locator('[data-tip="board"]').count()); i++) {
      await page.evaluate(() => {
        const start = [...document.querySelectorAll('button')].find((b) => b.textContent?.includes('▶'));
        (start ?? document.querySelector('[class*="introCloseBtn"]'))?.click();
      });
      await page.waitForTimeout(500);
    }
    await page.waitForTimeout(2500);
    // A tap during the game's own voice or animation is not taken, so mistakes are made until a second hint appears —
    // the rung before the one that removes cards.
    const hints = new Set();
    for (let i = 0; hints.size < 2; i++) {
      if (i === 8) throw new Error(`${lang}: no second hint after ${i} mistakes`);
      const done = await page.evaluate(() => {
        const numbers = [...document.querySelectorAll('button')].filter((b) => /^\d{1,3}$/.test(b.innerText.trim()) && !b.disabled);
        const sum = document.body.innerText.match(/(\d+)\s*\+\s*(\d+)/);
        const right = sum ? Number(sum[1]) + Number(sum[2]) : NaN;
        const wrong = numbers.filter((b) => Number(b.innerText.replace(/\D/g, '')) !== right);
        window.__n ??= 0;
        wrong[window.__n % wrong.length]?.click();
        window.__n += 1;
        return { right, shown: numbers.map((b) => b.innerText.trim()) };
      });
      await page.waitForTimeout(3500);
      const lines = (await page.locator('body').innerText()).split('🧚')[1]?.split('\n').slice(1).map((l) => l.trim()).filter((l) => l.length > 2) ?? [];
      if (lines.length) hints.add(lines.at(-1));
      if (DEBUG) console.log(lang, JSON.stringify(done), JSON.stringify(lines));
    }
    // The hint comes folded on a low screen: opened, as a child opens it.
    await page.evaluate(() => [...document.querySelectorAll('button')].find((b) => b.textContent?.trim() === '⌃' || b.querySelector('[class*="chevron"]'))?.click());
    await page.waitForTimeout(1800);
    if (DEBUG) console.log(page.url(), (await page.locator('body').innerText()).slice(0, 700));
    await page.screenshot({ path: path.join(OUT, `hint-${lang}.jpg`), type: 'jpeg', quality: 82, clip: { x: 0, y: 32, width: 393, height: 768 } });
    await context.close();
    console.log(`hint-${lang}.jpg`);
  }
} finally {
  await browser.close();
}
