import assert from 'node:assert/strict';
import { test } from 'node:test';
import { difficultyOf, harvest, parseLine, printableDecks } from '../src/core/printables/engine.ts';

test('a pack line is read only when it is whole numbers of its own sign', () => {
  assert.deepEqual(parseLine('add', '12 + 5|17'), { op: 'add', numbers: [12, 5], answer: 17 });
  assert.equal(parseLine('sub', '3 - 5|-2'), null);
  assert.equal(parseLine('add', '1.5 + 2|3.5'), null);
  assert.equal(parseLine('mul', '2 * 3 + 1|7'), null);
});

test('ages 5–6: within 10; ages 6–7: within 20, never crossing a ten (PRD v4.1 §6.3)', () => {
  for (const op of ['add', 'sub'] as const) {
    for (const line of harvest(op, 1)) assert.ok(Math.max(line.answer, ...line.numbers) <= 10);
    const lines = harvest(op, 2);
    assert.ok(lines.length >= 30, `${op}: too few sums`);
    for (const line of lines) {
      assert.ok(Math.max(line.answer, ...line.numbers) <= 20);
      assert.ok((difficultyOf(line) ?? 9) <= 2);
    }
  }
});

test('every difficulty has sums, and the hardest reaches past 100', () => {
  for (const op of ['add', 'sub', 'mul', 'div'] as const) for (const d of [1, 2, 3, 4, 5] as const) assert.ok(harvest(op, d).length > 0, `${op} ${d}`);
  assert.ok(harvest('add', 5).some((line) => line.answer > 100));
});

test('no sum goes below zero and every division is exact', () => {
  for (const d of [1, 2, 3, 4, 5] as const) {
    for (const line of harvest('sub', d)) assert.ok(line.answer >= 0);
    for (const line of harvest('div', d)) assert.equal(line.answer * line.numbers.slice(1).reduce((a, b) => a * b, 1), line.numbers[0]);
  }
});

test('the small tables come first, the whole table later', () => {
  for (const line of harvest('mul', 3)) assert.ok(Math.min(...line.numbers) <= 5);
  // The easiest sheets have no × of their own: they take the small tables.
  assert.deepEqual(harvest('mul', 1), harvest('mul', 3));
  assert.ok(harvest('mul', 4).some((line) => Math.min(...line.numbers) > 5));
});

test('the decks the site gets are `numbers|answer`, one per operation and age', () => {
  const decks = printableDecks();
  assert.match(decks.add[1][0], /^\d+( \d+)+\|\d+$/);
  for (const op of ['add', 'sub', 'mul', 'div'] as const) assert.deepEqual(Object.keys(decks[op]), ['1', '2', '3', '4', '5']);
});
