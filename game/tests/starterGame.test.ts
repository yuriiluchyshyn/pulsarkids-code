import { test } from 'node:test';
import assert from 'node:assert/strict';
import { starterGame, starterPath } from '../src/core/child/starterGame.ts';

test('the first game follows the age', () => {
  assert.deepEqual(starterGame(4), { module: 'logic', sub: 'shadows' });
  assert.deepEqual(starterGame(6), { module: 'math', sub: 'compare' });
  assert.deepEqual(starterGame(9), { module: 'geography', sub: 'flags' });
});

test('an unknown age starts as a six-year-old', () => {
  assert.deepEqual(starterGame(null), { module: 'math', sub: 'compare' });
});

test('a game closed in the plan or put away here is passed over', () => {
  assert.deepEqual(starterGame(4, (id) => id !== 'logic:shadows'), { module: 'art', sub: 'colors' });
});

test('nothing open — the hub', () => {
  assert.equal(starterGame(7, () => false), null);
  assert.equal(starterPath(null), '/');
  assert.equal(starterPath({ module: 'math', sub: 'compare' }), '/play/math/compare');
});
