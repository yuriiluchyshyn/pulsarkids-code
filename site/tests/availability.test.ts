/**
 * What the owner puts away (`/admin/settings/availability`) is off the public
 * site: no page, in no list, not counted — and a galaxy left with no game
 * goes too (`build/visibility.ts`). The rules are set here by hand, as the
 * build sets them from `GET /api/health/site`.
 */
import { publicUrls } from '@pulsar/platform';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { catalogNumbers } from '../build/games.ts';
import { loadDictionaries, renderPage, sitePages } from '../build/pages.ts';
import { llmsTxt, sitemapXml } from '../build/seo.ts';
import { fullCatalog, galaxiesOffSite, setSiteVisibility, siteCatalog } from '../build/visibility.ts';

const urls = publicUrls('https://pulsarkids.com');
const dictionaries = loadDictionaries();
const template = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

const first = fullCatalog('uk')[0];
const game = first.games[0];
// A galaxy with a card on the main page, put away whole.
const galaxy = fullCatalog('uk').find((g) => g.id !== first.id && template.includes(`games/${g.id}/"`)) ?? fullCatalog('uk')[1];
const soon = first.games[1];

test('a game put away or not open yet has no page and is not counted', () => {
  setSiteVisibility(null);
  const before = catalogNumbers('uk');
  setSiteVisibility({ games: { hidden: [game.id], soon: [soon.id], opens: { [soon.id]: '2999-01-01' } }, galaxies: { hidden: [galaxy.id], soon: [], opens: {} } });
  try {
    const after = catalogNumbers('uk');
    assert.equal(after.games, before.games - 2 - galaxy.games.length);
    assert.equal(after.galaxies, before.galaxies - 1);
    assert.equal(after.perGalaxy[first.id], before.perGalaxy[first.id] - 2);
    assert.equal(after.perGalaxy[galaxy.id], 0);

    const slugs = sitePages('uk', urls, dictionaries).map((page) => page.slug);
    assert.ok(!slugs.some((slug) => slug.includes(`/${game.sub.replace(/_/g, '-')}/`) && slug.startsWith(`games/${first.id}/`)), 'the hidden game has no page');
    assert.ok(!slugs.includes(`games/${galaxy.id}/`), 'the hidden galaxy has no page');
    assert.ok(!sitemapXml(urls, dictionaries).includes(`/games/${galaxy.id}/`));
    assert.ok(!llmsTxt(urls, dictionaries).includes(`/games/${galaxy.id}/`));

    const home = renderPage(template, 'uk', urls.site, dictionaries);
    assert.ok(!home.includes(`games/${galaxy.id}/"`), 'the galaxy card is taken off the main page');
    assert.ok(home.includes(`games/${first.id}/"`));
    // The galaxy's card lists its games from the catalogue: the hidden one is not named, the others are.
    assert.ok(!home.includes(`/games/${first.id}/${game.sub.replace(/_/g, '-')}/"`), 'the hidden game is still listed on its galaxy card');
    const kept = first.games.find((g) => g.id !== game.id && g.id !== soon.id);
    if (kept) assert.ok(home.includes(`/games/${first.id}/${kept.sub.replace(/_/g, '-')}/"`) || home.includes(`/games/${first.id}/">+ `), 'the galaxy card lists the games that stay');
    assert.ok(home.includes(String(after.games)));
  } finally {
    setSiteVisibility(null);
  }
});

test('a galaxy whose every game is put away is off the site', () => {
  setSiteVisibility({ games: { hidden: galaxy.games.map((g) => g.id), soon: [], opens: {} }, galaxies: { hidden: [], soon: [], opens: {} } });
  try {
    assert.ok(galaxiesOffSite('uk').includes(galaxy.id));
    assert.ok(!siteCatalog('uk').some((g) => g.id === galaxy.id));
  } finally {
    setSiteVisibility(null);
  }
});

test('without rules the whole catalogue is the site', () => {
  setSiteVisibility(null);
  assert.deepEqual(siteCatalog('uk'), fullCatalog('uk'));
  assert.deepEqual(galaxiesOffSite('uk'), []);
});
