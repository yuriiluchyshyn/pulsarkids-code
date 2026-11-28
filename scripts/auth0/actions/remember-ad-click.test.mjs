// node --test scripts/auth0/actions/remember-ad-click.test.mjs — the Action that keeps an ad's click with the account.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const action = createRequire(import.meta.url)('./remember-ad-click.js');
const CLAIM = 'https://pulsarkids.com/fbc';
const DAY = 24 * 60 * 60 * 1000;
const click = (agoMs) => `fb.1.${Date.now() - agoMs}.IwAR3xAbC123_-x`;

function fakeApi() {
  const seen = { meta: {}, claims: {} };
  return {
    seen,
    user: { setAppMetadata: (key, value) => (seen.meta[key] = value) },
    idToken: { setCustomClaim: (key, value) => (seen.claims[key] = value) },
  };
}
const event = ({ query = {}, meta = {}, logins = 1 } = {}) => ({ request: { query }, user: { app_metadata: meta }, stats: { logins_count: logins } });

test('the registration keeps a fresh click from the way in', async () => {
  const api = fakeApi();
  const fbc = click(1000);
  await action.onExecutePreUserRegistration(event({ query: { 'ext-fbc': fbc } }), api);
  assert.equal(api.seen.meta.fbc, fbc);
});

test('nothing is kept without a click, or with a spoiled or old one', async () => {
  for (const value of [undefined, 'fb.1.123.x', 'fb.1.<script>.abcdefgh', click(8 * DAY)]) {
    const api = fakeApi();
    await action.onExecutePreUserRegistration(event({ query: value ? { 'ext-fbc': value } : {} }), api);
    assert.deepEqual(api.seen.meta, {}, String(value));
  }
});

test('a sign-in in another browser gets the kept click in the ID token', async () => {
  const api = fakeApi();
  const fbc = click(DAY);
  await action.onExecutePostLogin(event({ meta: { fbc }, logins: 2 }), api);
  assert.equal(api.seen.claims[CLAIM], fbc);
  assert.deepEqual(api.seen.meta, {});
});

test('the first sign-in of a Google sign-up keeps the click it came with', async () => {
  const api = fakeApi();
  const fbc = click(1000);
  await action.onExecutePostLogin(event({ query: { 'ext-fbc': fbc }, logins: 1 }), api);
  assert.equal(api.seen.meta.fbc, fbc);
  assert.equal(api.seen.claims[CLAIM], fbc);
});

test('a later sign-in from an ad does not give an old account a click', async () => {
  const api = fakeApi();
  await action.onExecutePostLogin(event({ query: { 'ext-fbc': click(1000) }, logins: 5 }), api);
  assert.deepEqual(api.seen, { meta: {}, claims: {} });
});

test('a click older than a week is erased and not handed on', async () => {
  const api = fakeApi();
  await action.onExecutePostLogin(event({ meta: { fbc: click(8 * DAY) }, logins: 3 }), api);
  assert.equal(api.seen.meta.fbc, null);
  assert.deepEqual(api.seen.claims, {});
});
