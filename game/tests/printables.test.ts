import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildSheet, difficultyOf, harvest, parseLine, type PrintableSheetConfig } from '../src/core/printables/engine.ts';

const base: PrintableSheetConfig = {
  operations: { add: true, sub: true, mul: false, div: false },
  difficultyLevel: 1,
  format: 'row',
  tasksPerPage: 20,
  pageCount: 1,
  includeAnswerKey: true,
  includeHeaderInfo: true,
};

test('a pack line is read only when it is whole numbers of its own sign', () => {
  assert.deepEqual(parseLine('add', '12 + 5|17'), { op: 'add', numbers: [12, 5], answer: 17 });
  assert.equal(parseLine('sub', '3 - 5|-2'), null);
  assert.equal(parseLine('add', '1.5 + 2|3.5'), null);
  assert.equal(parseLine('mul', '2 * 3 + 1|7'), null);
});

test('the easiest sheet stays within 20 and never crosses a ten (PRD v4.1 §6.3)', () => {
  for (const op of ['add', 'sub'] as const) {
    const lines = harvest(op, 1);
    assert.ok(lines.length >= 20, `${op}: too few sums`);
    for (const line of lines) {
      assert.ok(Math.max(line.answer, ...line.numbers) <= 20);
      assert.equal(difficultyOf(line), 1);
    }
  }
});

test('no sum goes below zero and every division is exact', () => {
  for (const d of [1, 2, 3] as const) {
    for (const line of harvest('sub', d)) assert.ok(line.answer >= 0);
    for (const line of harvest('div', d)) assert.equal(line.answer * line.numbers.slice(1).reduce((a, b) => a * b, 1), line.numbers[0]);
  }
});

test('the middle sheet has the small tables, the hardest the whole table', () => {
  for (const line of harvest('mul', 2)) assert.ok(Math.min(...line.numbers) <= 5);
  assert.ok(harvest('mul', 3).length > 0);
  // The easiest sheet has no × of its own: it takes the small tables.
  assert.deepEqual(harvest('mul', 1), harvest('mul', 2));
});

test('a sheet: pages of tasks, the operations in turn, the same seed the same sheet, answers at the end', () => {
  const sheet = buildSheet({ ...base, pageCount: 3, tasksPerPage: 12 }, 42);
  assert.equal(sheet.pages.length, 3);
  assert.ok(sheet.pages.every((p) => p.tasks.length === 12));
  assert.deepEqual(sheet.pages[0].tasks.slice(0, 4).map((t) => t.op), ['add', 'sub', 'add', 'sub']);
  assert.equal(sheet.answerKeyPage?.pageNumber, 4);
  assert.equal(sheet.answerKeyPage?.solutions.length, 36);
  assert.deepEqual(buildSheet({ ...base, pageCount: 3, tasksPerPage: 12 }, 42), sheet);
  assert.notDeepEqual(buildSheet({ ...base, pageCount: 3, tasksPerPage: 12 }, 43), sheet);
  assert.equal(buildSheet({ ...base, includeAnswerKey: false }, 1).answerKeyPage, undefined);
});

test('columns are only for two numbers added or taken away', () => {
  const sheet = buildSheet({ ...base, operations: { add: true, sub: false, mul: true, div: false }, format: 'column', difficultyLevel: 2 }, 7);
  for (const task of sheet.pages[0].tasks) assert.equal(task.column, task.op === 'add' && task.terms.length === 3);
});

test('a child preset takes the sums of the steps up to the child’s step', () => {
  const early = harvest('add', 3, 3);
  for (const line of early) assert.ok(Math.max(line.answer, ...line.numbers) <= 10);
});
