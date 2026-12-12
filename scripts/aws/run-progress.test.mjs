import assert from 'node:assert/strict';
import { test } from 'node:test';
import { duration, left, medians, own, runLeft, stepOf, wanted } from './run-progress.mjs';

const at = (s) => new Date(1_000_000_000_000 + s * 1000).toISOString();
const now = (s) => 1_000_000_000_000 + s * 1000;
const done = (name, s, conclusion = 'success') => ({ name, status: 'completed', conclusion, started_at: at(0), completed_at: at(s) });
const going = (name, from) => ({ name, status: 'in_progress', conclusion: null, started_at: at(from) });

test('medians count successful jobs only', () => {
  assert.deepEqual(medians([[done('web', 100)], [done('web', 140), done('api', 60)], [done('web', 300), done('api', 1, 'skipped')]]), { web: 140, api: 60 });
});

test('what is left of a job, and of one that takes longer than usual', () => {
  assert.equal(left(going('web', 0), { web: 100 }, now(30)), 70);
  assert.equal(left(going('web', 0), { web: 100 }, now(500)), 5);
  assert.equal(left(done('web', 9), { web: 100 }, now(30)), 0);
});

test('the run: the longest job of each stage, and jobs GitHub has not listed yet', () => {
  const past = { plan: 20, web: 150, api: 60, deploy: 50 };
  assert.equal(runLeft([going('plan', 0)], past, now(10), { parts: ['site', 'api'] }), 10 + 150 + 50);
  assert.equal(runLeft([going('plan', 0)], past, now(10), { parts: ['api'] }), 10 + 60 + 50);
  assert.equal(runLeft([done('plan', 20), going('web', 20), done('api', 80)], past, now(120)), 50 + 50);
  assert.equal(runLeft([done('plan', 20), going('web', 20)], past, now(120), { deploys: false }), 50);
});

test('the step a job is on', () => {
  assert.equal(stepOf({ steps: [{ name: 'a', status: 'completed' }, { name: 'Build the game', status: 'in_progress' }, { name: 'c', status: 'queued' }] }), 'Build the game (2/3)');
  assert.equal(stepOf({ steps: [] }), '');
  assert.equal(duration(125), '2 хв 05 с');
});

test('a job of a called workflow counts by its own name', () => {
  assert.equal(own('checks / api-tests (ApiTest)'), 'api-tests (ApiTest)');
  assert.equal(wanted('checks / api-tests (ApiTest)', ['site']), false);
  assert.equal(wanted('checks / unit', ['site']), true);
});
