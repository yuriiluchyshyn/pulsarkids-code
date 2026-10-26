import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addHops, countUp, hopsOf, payWith, placeParts } from '../src/games/math/arithmetic/money.ts';
import { SHOP_ITEMS } from '../src/games/math/content/shop.ts';

const NOTES = [200, 100, 50, 20, 10, 5, 2, 1];

test('a sum is paid with different coins, the fewest there can be', () => {
  assert.deepEqual(payWith(37, NOTES), [20, 10, 5, 2]);
  assert.deepEqual(payWith(188, NOTES), [100, 50, 20, 10, 5, 2, 1]);
  // Four needs two twos: one of each value cannot pay it.
  assert.equal(payWith(4, NOTES), null);
  // Small change may hold two of a coin: 20 kopecks are two tens.
  assert.deepEqual(payWith(20, [10, 50], 2), [10, 10]);
  assert.deepEqual(payWith(70, [10, 50], 2), [50, 10, 10]);
  assert.equal(payWith(80, [10, 50], 2), null);
});

test('a price comes apart by its places, the way it is paid', () => {
  assert.deepEqual(placeParts(137), [100, 30, 7]);
  assert.deepEqual(placeParts(40), [40]);
  assert.deepEqual(placeParts(1050, true), [1000, 50]);
  assert.deepEqual(placeParts(50, true), [50]);
});

test('change is counted up from the price to the note', () => {
  assert.deepEqual(countUp(37, 50), [40, 50]);
  assert.deepEqual(hopsOf(37, countUp(37, 50)), [3, 10]);
  assert.deepEqual(countUp(37, 200), [40, 50, 100, 200]);
  assert.deepEqual(countUp(40, 50), [50]);
  // With small change: to the next whole first.
  assert.deepEqual(countUp(3740, 5000, true), [3800, 4000, 5000]);
  assert.deepEqual(hopsOf(3740, countUp(3740, 5000, true)), [60, 200, 1000]);
  for (const [from, to] of [[1, 10], [99, 100], [113, 200], [9, 20]]) {
    const stops = countUp(from, to);
    assert.equal(stops[stops.length - 1], to);
    assert.equal(hopsOf(from, stops).reduce((a, b) => a + b, 0), to - from);
  }
});

test('a price is added on in at most two hops', () => {
  assert.deepEqual(addHops(8), [8]);
  assert.deepEqual(addHops(27), [20, 7]);
  assert.deepEqual(addHops(30), [30]);
});

test('the goods: 66, each with its picture and a range it can be paid in', () => {
  assert.equal(SHOP_ITEMS.length, 66);
  assert.equal(new Set(SHOP_ITEMS.map((i) => i.id)).size, 66);
  for (const item of SHOP_ITEMS) {
    assert.ok(item.min >= 1 && item.min <= item.max && item.max <= 199, item.id);
    assert.match(item.art, /^[0-9a-f]{4,5}$/, item.id);
    const payable = Array.from({ length: item.max - item.min + 1 }, (_, i) => item.min + i).some((p) => payWith(p, NOTES));
    assert.ok(payable, `${item.id}: no price in its range can be paid with different coins`);
  }
});
