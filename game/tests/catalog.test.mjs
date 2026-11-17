// The catalogue the public site builds its pages of games from must be the one
// the game would write today (`scripts/catalog.mjs`): a game added, renamed or
// retold without `npm run catalog` fails here, before the site can drift.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { buildCatalog } from '../scripts/catalog.mjs';

test('packages/catalog is what the game says today', async () => {
  const { catalogs, art, sheets, printables } = await buildCatalog();
  assert.deepEqual(JSON.parse(readFileSync(new URL('../../packages/catalog/src/printables.json', import.meta.url), 'utf8')), printables, 'packages/catalog/src/printables.json is stale — run «npm run catalog» in game/ and commit it');
  assert.deepEqual(JSON.parse(readFileSync(new URL('../../packages/catalog/src/sheets.json', import.meta.url), 'utf8')), sheets, 'packages/catalog/src/sheets.json is stale — run «npm run catalog» in game/ and commit it');
  assert.deepEqual(JSON.parse(readFileSync(new URL('../../packages/catalog/src/art.json', import.meta.url), 'utf8')), art, 'packages/catalog/src/art.json is stale — run «npm run catalog» in game/ and commit it');
  for (const [lang, galaxies] of Object.entries(catalogs)) {
    const kept = JSON.parse(readFileSync(new URL(`../../packages/catalog/src/${lang}.json`, import.meta.url), 'utf8'));
    assert.deepEqual(kept, JSON.parse(JSON.stringify(galaxies)), `packages/catalog/src/${lang}.json is stale — run «npm run catalog» in game/ and commit it`);
    for (const galaxy of galaxies) for (const game of galaxy.games) assert.ok(game.samples.length > 0 && game.samples.every((task) => task.prompt), `${lang} ${game.id}: a page needs real tasks to show`);
  }
});

// A galaxy's card on the main page says what the galaxy is about — its own
// `description`, in the card's language (`LearningModule.description`):
// `config.SUBJECT.description` in the Ukrainian JSON, `cards.description` in the others.
test('every galaxy says what it is about, in each language of its own', async () => {
  const { catalogs } = await buildCatalog();
  const uk = Object.fromEntries(catalogs.uk.map((galaxy) => [galaxy.id, galaxy.description]));
  for (const [lang, galaxies] of Object.entries(catalogs)) {
    for (const galaxy of galaxies) {
      const text = galaxy.description?.trim() ?? '';
      assert.ok(text.length >= 30 && text.length <= 180, `${lang} ${galaxy.id}: description must be one or two short sentences (30–180 characters), got ${text.length}`);
      assert.notEqual(text, galaxy.title, `${lang} ${galaxy.id}: description repeats the title`);
      if (lang !== 'uk') assert.notEqual(text, uk[galaxy.id], `${lang} ${galaxy.id}: description is still Ukrainian — add «description» to cards in locales/app/${lang}/games/${galaxy.id}.json`);
    }
  }
});
