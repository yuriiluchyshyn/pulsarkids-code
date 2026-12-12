// Live checks of the site and the game (one origin) after a deploy: the pages that must open, the ones that must
// not, and the headers. Run: node --test tests/smoke/web.smoke.mjs (lib.mjs says where).
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { SITE, ENV, call } from './lib.mjs';

const PLAY = SITE.replace('://', '://play.');

describe(`WEB ${SITE} — pages`, () => {
  for (const path of ['/', '/pl/', '/pricing/', '/contacts/', '/play', '/parents']) {
    test(`${path} opens as HTML`, async () => {
      const r = await call(`${SITE}${path}`);
      assert.equal(r.status, 200, `${path} → ${r.status}`);
      assert.match(r.type, /text\/html/);
      assert.match(r.text, /<html[^>]*lang=/);
    });
  }

  test('the home page carries its build version', async () => {
    const r = await call(`${SITE}/`);
    assert.match(r.text, /<html[^>]*data-version="\d+\.\d+\.\d+"/);
  });

  test('robots.txt and sitemap.xml', async () => {
    const robots = await call(`${SITE}/robots.txt`);
    assert.equal(robots.status, 200);
    assert.match(robots.text, /User-agent:/i);
    const map = await call(`${SITE}/sitemap.xml`);
    assert.equal(map.status, 200);
    assert.match(map.text, /<urlset|<sitemapindex/);
  });

  test('play.<site> leads to /play/', async () => {
    const r = await call(`${PLAY}/`);
    assert.ok([301, 302, 307, 308].includes(r.status), `${r.status}`);
    assert.match(r.headers.get('location') || '', /\/play\/?$/);
  });
});

describe(`WEB ${SITE} — what must not open`, () => {
  test('an unknown page → 404', async () => {
    const r = await call(`${SITE}/no-such-page-${Date.now()}`);
    assert.equal(r.status, 404);
  });

  for (const path of ['/.env', '/.git/config', '/api.env']) {
    test(`${path} is never served`, async () => {
      const r = await call(`${SITE}${path}`);
      assert.notEqual(r.status, 200, `${path} answered 200`);
      assert.doesNotMatch(r.text, /JWT_SECRET|DATABASE_URL|\[core\]/);
    });
  }

  test('plain http is sent to https', async () => {
    const r = await call(SITE.replace('https://', 'http://') + '/');
    assert.ok([301, 302, 307, 308].includes(r.status), `${r.status}`);
    assert.match(r.headers.get('location') || '', /^https:\/\//);
  });
});

describe(`WEB ${SITE} — headers`, () => {
  test('security headers', async () => {
    const r = await call(`${SITE}/`);
    assert.match(r.headers.get('strict-transport-security') || '', /max-age=\d+/);
    assert.equal(r.headers.get('x-content-type-options'), 'nosniff');
    assert.ok(r.headers.get('x-frame-options') || /frame-ancestors/.test(r.headers.get('content-security-policy') || ''));
  });

  test(ENV === 'prod' ? 'production is indexable' : 'dev is hidden from search engines', async () => {
    const r = await call(`${SITE}/`);
    const robots = r.headers.get('x-robots-tag') || '';
    if (ENV === 'prod') assert.doesNotMatch(robots, /noindex/);
    else assert.match(robots, /noindex/);
  });
});
