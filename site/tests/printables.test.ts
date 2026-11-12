import assert from 'node:assert/strict';
import { test } from 'node:test';
import { loadPrintables } from '@pulsar/catalog';
import { clampPages, FLAGS_PER_PAGE, flagSheet, mathSheet, MAX_PAGES, TASKS_PER_PAGE, type SheetConfig } from '../src/scripts/printables/engine.ts';

const DATA = loadPrintables();
const base: SheetConfig = { subject: 'math', operations: { add: true, sub: true, mul: false, div: false }, difficulty: 2, format: 'row', pageCount: 1, answers: true, fields: true };

test('the game wrote sums for every operation and age, and every flag in three languages', () => {
  for (const op of ['add', 'sub', 'mul', 'div'] as const) for (const d of [1, 2, 3, 4, 5] as const) assert.ok(DATA.math[op][d].length > 0, `${op} ${d}`);
  assert.equal(DATA.ages[2], '6–7');
  assert.ok(DATA.flags.length >= 190);
  for (const flag of DATA.flags) for (const lang of ['uk', 'en', 'pl'] as const) assert.ok(flag.names[lang] && !flag.names[lang].includes('|') && !flag.names[lang].startsWith('the '), `${flag.id} ${lang}`);
});

test('a sheet of sums: 20 a page, the operations in turn, the same seed the same sheet', () => {
  const sheet = mathSheet(DATA.math, { ...base, pageCount: 3 }, 42);
  assert.equal(sheet.length, 3);
  assert.ok(sheet.every((page) => page.length === TASKS_PER_PAGE));
  assert.deepEqual(sheet[0].slice(0, 4).map((t) => t.op), ['add', 'sub', 'add', 'sub']);
  assert.deepEqual(mathSheet(DATA.math, { ...base, pageCount: 3 }, 42), sheet);
  assert.notDeepEqual(mathSheet(DATA.math, { ...base, pageCount: 3 }, 43), sheet);
  for (const task of sheet.flat()) assert.ok(Math.max(task.answer, ...task.numbers) <= 20);
});

test('pages are 1 to 10, whatever is asked', () => {
  assert.equal(clampPages(0), 1);
  assert.equal(clampPages(25), MAX_PAGES);
  assert.equal(clampPages(Number.NaN), 1);
  assert.equal(mathSheet(DATA.math, { ...base, pageCount: 99 }, 1).length, MAX_PAGES);
});

test('columns are only for two numbers added or taken away', () => {
  const sheet = mathSheet(DATA.math, { ...base, operations: { add: true, sub: false, mul: true, div: false }, format: 'column', difficulty: 4 }, 7);
  for (const task of sheet[0]) assert.equal(task.column, task.op === 'add' && task.numbers.length === 2);
});

test('a flag sheet: the best-known flags on the easiest one, none twice on a page, named in the page’s language', () => {
  const easy = flagSheet(DATA.flags, 'pl', { difficulty: 1, pageCount: 3 }, 5);
  const known = new Set(DATA.flags.slice(0, 15).map((f) => f.flag));
  assert.equal(easy.length, 3);
  for (const page of easy) {
    assert.equal(page.length, FLAGS_PER_PAGE);
    assert.equal(new Set(page.map((t) => t.flag)).size, FLAGS_PER_PAGE);
    for (const task of page) assert.ok(known.has(task.flag));
  }
  assert.ok(easy.flat().some((t) => t.answer === 'Ukraina'));
});
