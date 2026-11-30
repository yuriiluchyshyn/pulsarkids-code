// node --test scripts/auth0/actions/remember-lang.test.mjs — the Action that keeps the language of the sign-up.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const action = createRequire(import.meta.url)('./remember-lang.js');
const CLAIM = 'https://pulsarkids.com/lang';

function fakeApi() {
  const seen = { meta: {}, claims: {} };
  return {
    seen,
    user: { setUserMetadata: (key, value) => (seen.meta[key] = value) },
    idToken: { setCustomClaim: (key, value) => (seen.claims[key] = value) },
  };
}
async function signUp(event) {
  const api = fakeApi();
  await action.onExecutePreUserRegistration({ user: {}, ...event }, api);
  return api.seen.meta.lang;
}
async function signIn(event, kept) {
  const api = fakeApi();
  await action.onExecutePostLogin({ user: { user_metadata: kept ? { lang: kept } : {} }, ...event }, api);
  return { saved: api.seen.meta.lang, claim: api.seen.claims[CLAIM] };
}

test('a sign-up in Ukrainian from an English browser is Ukrainian (no request.query in this trigger)', async () => {
  for (const ui_locales of [['uk'], 'uk', 'uk en'])
    assert.equal(await signUp({ transaction: { ui_locales, locale: 'en' }, request: { language: 'en-US,en;q=0.9' } }), 'uk');
});

test('with no language asked: the locale of the form, then the browser, then nothing', async () => {
  assert.equal(await signUp({ transaction: { locale: 'pl' }, request: { language: 'en' } }), 'pl');
  assert.equal(await signUp({ request: { language: 'pl-PL;q=0.9,en' } }), 'pl');
  assert.equal(await signUp({ request: { language: 'de' } }), undefined);
  assert.equal(await signUp({}), undefined);
});

test('a sign-in in another language follows the parent; the claim stays the sign-up’s', async () => {
  const request = { language: 'pl', query: { ui_locales: 'en' } };
  assert.deepEqual(await signIn({ request }, 'uk'), { saved: 'en', claim: 'uk' });
  assert.deepEqual(await signIn({ transaction: { ui_locales: ['en'] } }, 'uk'), { saved: 'en', claim: 'uk' });
});

test('the browser’s language never replaces the kept one, but fills an empty one', async () => {
  const event = { transaction: { locale: 'en' }, request: { language: 'en' } };
  assert.deepEqual(await signIn(event, 'uk'), { saved: undefined, claim: 'uk' });
  assert.deepEqual(await signIn(event), { saved: 'en', claim: 'en' });
});
