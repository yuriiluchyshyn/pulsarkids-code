import assert from 'node:assert/strict';
import { test } from 'node:test';
import { countsOf, sumByGame, totalOf } from '../src/core/child/progress/quality.ts';

test('a task is done at once, or has one first mistake and those after it', () => {
  assert.deepEqual(countsOf(0), { atOnce: 1, firstMistakes: 0, repeatMistakes: 0 });
  assert.deepEqual(countsOf(1), { atOnce: 0, firstMistakes: 1, repeatMistakes: 0 });
  assert.deepEqual(countsOf(3), { atOnce: 0, firstMistakes: 1, repeatMistakes: 2 });
});

test('weeks of a game come together, the hardest game first', () => {
  const rows = [
    { game: 'math:add', week: '2026-W47', atOnce: 5, firstMistakes: 1, repeatMistakes: 0 },
    { game: 'logic:riddles', week: '2026-W48', atOnce: 2, firstMistakes: 3, repeatMistakes: 4 },
    { game: 'math:add', week: '2026-W48', atOnce: 4, firstMistakes: 1, repeatMistakes: 0 },
  ];
  const games = sumByGame(rows);
  assert.deepEqual(games.map((g) => g.game), ['logic:riddles', 'math:add']);
  assert.equal(games[1].atOnce, 9);
  assert.deepEqual(totalOf(games), { atOnce: 11, firstMistakes: 5, repeatMistakes: 4 });
});
