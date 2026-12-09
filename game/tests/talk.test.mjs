// The words for parents in the Friday letter (`src/games/<subject>/talk.ts`) must be the ones the API reads
// (`api/src/main/resources/content/talk.tsv`) and the docs show (`docs/games/talk/`): a game with no talk, a set that
// breaks the rules of `src/games/shared/talk.ts`, or a change without `npm run talk` fails here.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { test } from 'node:test';

test('talk.tsv and docs/games/talk are what the games say today', () => {
  const out = execFileSync(process.execPath, ['scripts/talk.mjs', '--check'], { cwd: new URL('..', import.meta.url), encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  assert.match(out, /talk is up to date/);
});
