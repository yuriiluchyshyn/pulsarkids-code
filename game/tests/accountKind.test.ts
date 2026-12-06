import { test } from 'node:test';
import assert from 'node:assert/strict';
import { accountKind } from '../src/pages/admin/accountKind.ts';

const made = '2026-12-08T10:00:00.000Z';

test('a demo not confirmed yet', () => {
  assert.equal(accountKind({ createdAt: made, confirmedAt: null }), 'demo');
});

test('a demo confirmed later, through Auth0', () => {
  assert.equal(accountKind({ createdAt: made, confirmedAt: '2026-12-09T08:30:00.000Z' }), 'demoConfirmed');
});

test('a sign-up confirms at once: an ordinary account', () => {
  assert.equal(accountKind({ createdAt: made, confirmedAt: '2026-12-08T10:00:00.040Z' }), 'account');
  assert.equal(accountKind({ createdAt: made, confirmedAt: made }), 'account');
  assert.equal(accountKind({ createdAt: made }), 'account');
});
