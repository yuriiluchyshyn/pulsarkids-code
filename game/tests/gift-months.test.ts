import assert from 'node:assert/strict';
import { test } from 'node:test';
import { giftDates, giftRefusal } from '../src/pages/admin/giftMonths.ts';

const paid = {
  access: 'family', status: 'active', period: 'month', children: 3, periodEnd: '2026-12-31T10:00:00Z', trialEnd: null,
  cancelAtPeriodEnd: false, gift: null, giftCode: null,
} as Parameters<typeof giftRefusal>[0] & object;

test('free months are for a paid plan that goes on', () => {
  assert.equal(giftRefusal(paid), null);
  assert.equal(giftRefusal({ ...paid, access: 'basic', status: 'trialing' }), null);
  for (const no of [null, { ...paid, access: 'free' as const }, { ...paid, access: 'max' as const }, { ...paid, status: 'past_due' }, { ...paid, cancelAtPeriodEnd: true }, { ...paid, gift: 'free_months' as const }])
    assert.ok(giftRefusal(no));
});

test('the next payment moves by calendar months, from the trial\'s end in a trial', () => {
  assert.equal(giftDates(paid, 2)?.until.toISOString(), '2027-02-28T10:00:00.000Z');
  assert.equal(giftDates({ ...paid, status: 'trialing', trialEnd: '2026-12-10T10:00:00Z' }, 1)?.until.toISOString(), '2027-01-10T10:00:00.000Z');
  assert.equal(giftDates({ ...paid, periodEnd: null }, 1), null);
});
