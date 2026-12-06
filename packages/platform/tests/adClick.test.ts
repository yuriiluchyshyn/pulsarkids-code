import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

const store = new Map<string, string>();
(globalThis as { localStorage?: unknown }).localStorage = {
  getItem: (key: string) => store.get(key) ?? null,
  setItem: (key: string, value: string) => void store.set(key, value),
  removeItem: (key: string) => void store.delete(key),
};

const { AD_CLICK_KEY, AD_CLICK_LIFE_MS, readAdClick, rememberAdClick, writeAdClick } = await import('../src/browser/adClick.ts');
const { storeConsent } = await import('../src/browser/consent.ts');

beforeEach(() => store.clear());

test('the site keeps an ad click undecided until a cookie choice is made', () => {
  rememberAdClick('?fbclid=IwAR3abc_DEF-123&utm_source=fb');
  const click = readAdClick();
  assert.equal(click?.fbclid, 'IwAR3abc_DEF-123');
  assert.equal(click?.allowed, null);
});

test('a «yes» to marketing cookies keeps the click allowed, a «no» keeps nothing', () => {
  storeConsent({ analytics: true, marketing: true });
  rememberAdClick('?fbclid=IwAR3abc_DEF-123');
  assert.equal(readAdClick()?.allowed, true);
  store.clear();
  storeConsent({ analytics: true, marketing: false });
  rememberAdClick('?fbclid=IwAR3abc_DEF-123');
  assert.equal(store.get(AD_CLICK_KEY), undefined);
});

test('no clean fbclid, nothing kept; a click older than a week is gone', () => {
  rememberAdClick('?fbclid=bad<value>');
  assert.equal(readAdClick(), null);
  writeAdClick({ fbclid: 'IwAR3abc_DEF-123', at: Date.now() - AD_CLICK_LIFE_MS - 1, allowed: true });
  assert.equal(readAdClick(), null);
});
