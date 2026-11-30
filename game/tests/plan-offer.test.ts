import assert from 'node:assert/strict';
import { test } from 'node:test';
import { offerDue } from '../src/core/account/billing/planOffer.ts';

const facts = { paidMode: true, access: 'free', logins: 2, off: false, since: 1000, settledFor: null };

test('the window of plans opens by itself from the second sign-in on, on the free plan and Basic only', () => {
  for (const [access, logins, due] of [
    ['free', 1, false], ['free', 2, true], ['free', 5, true], ['basic', 1, false], ['basic', 2, true],
    ['family', 2, false], ['max', 2, false], ['none', 1, false], ['none', 2, true],
  ] as const) assert.equal(offerDue({ ...facts, access, logins }), due, `${access}, sign-in ${logins}`);
});

test('never with the paid mode off, with «never again», or signed out', () => {
  assert.equal(offerDue({ ...facts, paidMode: false }), false);
  assert.equal(offerDue({ ...facts, off: true }), false);
  assert.equal(offerDue({ ...facts, since: null }), false);
});

test('once a sign-in: a reload is quiet, the next sign-in is not', () => {
  assert.equal(offerDue({ ...facts, settledFor: '1000' }), false);
  assert.equal(offerDue({ ...facts, since: 2000, settledFor: '1000' }), true);
});
