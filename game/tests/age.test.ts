import { test } from 'node:test';
import assert from 'node:assert/strict';
import { birthMonths, birthYears, computeAge } from '../src/core/utils/age.ts';

// 10 May 2026: a child born in May 2022 is 4 today, one born in June 2022 is not yet.
const NOW = new Date(2026, 4, 10);

test('the years go from the year a 4-year-old was born to the year an 18-year-old was, youngest first', () => {
  const years = birthYears(NOW);
  assert.equal(years[0], 2022);
  assert.equal(years.at(-1), 2007);
  assert.deepEqual(years, [...years].sort((a, b) => b - a));
});

test('the youngest year has only the months already 4 years ago', () => {
  assert.deepEqual(birthMonths(2022, NOW), [1, 2, 3, 4, 5]);
});

test('the oldest year has only the months whose 19th birthday is still ahead', () => {
  assert.deepEqual(birthMonths(2007, NOW), [6, 7, 8, 9, 10, 11, 12]);
  assert.equal(birthMonths(2006, NOW).length, 0);
});

test('every month offered gives an age of 4 to 18', () => {
  for (const year of birthYears(NOW)) {
    for (const month of birthMonths(year, NOW)) {
      const age = computeAge(year, month, NOW);
      assert.ok(age >= 4 && age <= 18, `${month}/${year} is ${age}`);
    }
  }
});

test('in December the year before «now − 18» has no month left', () => {
  const december = new Date(2026, 11, 1);
  assert.equal(birthYears(december).at(-1), 2008);
});
