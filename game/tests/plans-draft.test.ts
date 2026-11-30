import assert from 'node:assert/strict';
import { test } from 'node:test';
import { changesOf, draftOf } from '../src/pages/admin/plansDraft.ts';

const plan = (tier) => ({
  tier, childrenIncluded: 1, dailyMinutes: 15, onSite: false, onPaywall: false, timeControl: false, familyGoals: false, progress: false,
  customThemes: false, startLevel: false, games: { 'math:add': true, 'math:sub': true }, chosen: {},
});
const plans = { free: plan('free'), basic: plan('basic'), family: plan('family'), max: plan('max') } as never;

test('only what differs is sent, and a switch put back is no change', () => {
  assert.deepEqual(changesOf(plans, { free: { onSite: false, games: { 'math:add': true } } }), { edits: {}, count: 0 });
  const { edits, count } = changesOf(plans, { free: { onSite: true, progress: false, games: { 'math:add': false, 'math:sub': true } } });
  assert.deepEqual(edits, { free: { onSite: true, games: { 'math:add': false } } });
  assert.equal(count, 2);
});

test('the draft is shown over what is kept', () => {
  const shown = draftOf((plans as { free: never }).free, { childrenIncluded: 2, games: { 'math:sub': false } });
  assert.equal(shown.childrenIncluded, 2);
  assert.deepEqual(shown.games, { 'math:add': true, 'math:sub': false });
});
