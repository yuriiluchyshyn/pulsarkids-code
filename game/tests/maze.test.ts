import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fitsRule } from '../src/core/game/templates/validate.ts';

test('a maze rule says which numbers may be stepped on', () => {
  assert.ok(fitsRule({ kind: 'multiple', k: 4 }, 36));
  assert.ok(fitsRule({ kind: 'multiple', k: 4 }, -12));
  assert.ok(!fitsRule({ kind: 'multiple', k: 4 }, 38));
  assert.ok(!fitsRule({ kind: 'multiple', k: 4 }, 0));
  assert.ok(fitsRule({ kind: 'even' }, 28) && !fitsRule({ kind: 'even' }, 27));
  assert.ok(fitsRule({ kind: 'odd' }, 27) && !fitsRule({ kind: 'odd' }, 28));
  assert.ok(fitsRule({ kind: 'range', from: 40, to: 60 }, 40) && fitsRule({ kind: 'range', from: 40, to: 60 }, 60));
  assert.ok(!fitsRule({ kind: 'range', from: 40, to: 60 }, 39) && !fitsRule({ kind: 'range', from: -20, to: 5 }, 6));
  assert.ok(fitsRule({ kind: 'equals', n: 12 }, 12) && !fitsRule({ kind: 'equals', n: 12 }, 11));
  // Fractions compare by value: 3/6 and 0,5 are both a half.
  assert.ok(fitsRule({ kind: 'fraction', n: 1, d: 2 }, 3 / 6) && fitsRule({ kind: 'fraction', n: 1, d: 2 }, 0.5));
  assert.ok(!fitsRule({ kind: 'fraction', n: 1, d: 2 }, 2 / 5));
  assert.ok(fitsRule({ kind: 'both', a: 2, b: 3 }, 36) && !fitsRule({ kind: 'both', a: 2, b: 3 }, 26));
  assert.ok(fitsRule({ kind: 'butNot', a: 3, b: 2 }, 21) && !fitsRule({ kind: 'butNot', a: 3, b: 2 }, 18));
  assert.ok(fitsRule({ kind: 'square' }, 49) && !fitsRule({ kind: 'square' }, 50));
  assert.ok(fitsRule({ kind: 'prime' }, 97) && !fitsRule({ kind: 'prime' }, 91) && !fitsRule({ kind: 'prime' }, 1));
});
