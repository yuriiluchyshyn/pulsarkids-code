import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ON, placesDone, placesText, rulesChanged, switched, unfinished } from '../src/pages/admin/availabilityDraft.ts';

const rules = (items = {}) => ({ regions: [], langRules: [], items }) as never;
const dated = { status: 'on', scope: 'all', where: [], opens: '2027-01-01', before: 'soon' } as never;
const off = switched(false, ON, undefined);

test('the switch puts a game away, and back on by the rule that is kept', () => {
  assert.equal(switched(false, dated, dated).status, 'hidden');
  assert.deepEqual(switched(true, off, dated), dated);
  assert.deepEqual(switched(true, off, undefined), ON);
});

test('the places outlive the switch, and none chosen means everywhere', () => {
  const poland = { status: 'on', scope: 'only', where: ['PL'] } as never;
  assert.deepEqual(switched(true, switched(false, poland, undefined), undefined), poland);
  assert.equal(placesDone({ status: 'on', scope: 'only', where: [] }).scope, 'all');
  assert.equal(placesText(poland, []), 'Лише: PL');
  assert.equal(placesText({ status: 'on', scope: 'except', where: ['UA', '@eu', 'US', 'CA', 'DE'] }, [{ id: 'eu', name: 'Європа', countries: [] }]), 'Крім: UA, Європа, US +2');
  assert.equal(placesText(ON, []), 'Усюди');
});

test('a switch put back is no change', () => {
  assert.equal(rulesChanged(rules(), rules({ 'game:math:shop': ON })), 0);
  assert.equal(rulesChanged(rules(), rules({ 'game:math:shop': off, 'galaxy:math': ON })), 1);
});

test('a rule with no place or no day is unfinished', () => {
  assert.equal(unfinished(rules({ 'game:a:b': { status: 'on', scope: 'only', where: [] } })), true);
  assert.equal(unfinished(rules({ 'game:a:b': off })), false);
});
