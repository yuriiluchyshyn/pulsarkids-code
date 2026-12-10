import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { test } from 'node:test';
import { allowedBy, asksFirst, pixelAllowed, readPrefs } from '../src/consent.ts';

const read = (file: string): string => readFileSync(new URL(file, import.meta.url), 'utf8');
/** The site's folder, whatever it is called (`website/`): paths below are told from it. */
const SITE = new URL('../', import.meta.url).pathname;

test('the Meta pixel asks first where the GDPR applies, and wherever the country is unknown', () => {
  for (const country of ['PL', 'de', 'GB', 'CH', 'NO', null, undefined, '']) assert.ok(asksFirst(country), `${country} is asked first`);
  for (const country of ['US', 'CA', 'UA']) assert.ok(!asksFirst(country), `${country} is not asked first`);
});

test('a choice wins; with none, the pixel counts only outside the ask-first countries and without Global Privacy Control', () => {
  assert.equal(pixelAllowed('granted', 'PL', true), true);
  assert.equal(pixelAllowed('denied', 'US', false), false);
  assert.equal(pixelAllowed(null, 'US', false), true);
  assert.equal(pixelAllowed(null, 'US', true), false);
  assert.equal(pixelAllowed(null, 'PL', false), false);
  assert.equal(pixelAllowed(null, null, false), false);
});

test('a choice by kind is kept apart; an older single answer still holds; with none, both follow the country', () => {
  assert.deepEqual(readPrefs('{"analytics":true,"marketing":false}', 'granted'), { analytics: true, marketing: false });
  assert.deepEqual(readPrefs(null, 'granted'), { analytics: true, marketing: true });
  assert.deepEqual(readPrefs('broken', 'denied'), { analytics: false, marketing: false });
  assert.equal(readPrefs(null, null), null);
  assert.deepEqual(allowedBy({ analytics: false, marketing: true }, 'PL', true), { analytics: false, marketing: true });
  assert.deepEqual(allowedBy(null, 'US', false), { analytics: true, marketing: true });
  assert.deepEqual(allowedBy(null, 'US', true), { analytics: false, marketing: false });
  assert.deepEqual(allowedBy(null, 'DE', false), { analytics: false, marketing: false });
});

test('every page carries the question and the footer link that asks it again', () => {
  for (const file of ['index.html', 'legal.html', 'games.html', 'pricing.html']) {
    const page = read(`../${file}`);
    assert.match(page, /id="consent"[^>]*hidden/, `${file}: the question, hidden until asked`);
    assert.match(page, /data-consent="granted"/, `${file}: a yes`);
    assert.match(page, /data-consent="denied" hidden/, `${file}: «decline», shown only where the GDPR asks first`);
    assert.match(page, /data-consent-open hidden/, `${file}: «cookie settings» in the footer`);
    assert.match(page, /data-consent-manage/, `${file}: «manage preferences»`);
    assert.match(page, /data-consent-close aria-label="\{\{consent\.close\}\}"/, `${file}: × to close, with a name`);
    assert.match(page, /data-consent-pref="analytics"/, `${file}: a switch for analytics`);
    assert.match(page, /data-consent-pref="marketing"/, `${file}: a switch for marketing`);
  }
});

test('the pixel is loaded only by its own module, after consent — never by a page or by the game', () => {
  const files = (dir: URL): URL[] =>
    readdirSync(dir).flatMap((name) => {
      const url = new URL(name, dir);
      return statSync(url).isDirectory() ? files(new URL(`${name}/`, dir)) : [url];
    });
  const loaders = files(new URL('../src/', import.meta.url)).filter((url) => readFileSync(url, 'utf8').includes('connect.facebook.net'));
  assert.deepEqual(loaders.map((url) => url.pathname.slice(SITE.length)), ['src/scripts/pixel.ts']);
  const game = files(new URL('../../game/src/', import.meta.url)).filter((url) => /\.(tsx?|html)$/.test(url.pathname) && /connect\.facebook\.net|fbevents|fbq\(/.test(readFileSync(url, 'utf8')));
  assert.deepEqual(game, [], 'no Meta pixel where a child plays');
});

test('Google Analytics is loaded only by its own module on the site, after consent — never in the game', () => {
  const files = (dir: URL): URL[] =>
    readdirSync(dir).flatMap((name) => {
      const url = new URL(name, dir);
      return statSync(url).isDirectory() ? files(new URL(`${name}/`, dir)) : [url];
    });
  const loaders = files(new URL('../src/', import.meta.url)).filter((url) => readFileSync(url, 'utf8').includes('googletagmanager.com'));
  assert.deepEqual(loaders.map((url) => url.pathname.slice(SITE.length)), ['src/scripts/analytics/google.ts']);
  const game = files(new URL('../../game/src/', import.meta.url)).filter((url) => /\.(tsx?|html)$/.test(url.pathname) && /googletagmanager|google-analytics\.com|gtag\(/.test(readFileSync(url, 'utf8')));
  assert.deepEqual(game, [], 'no Google script where a child plays: its events go through the API');
});
