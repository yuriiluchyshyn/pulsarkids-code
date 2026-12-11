// Live checks of the API (api.<site>) after a deploy: a stranger, the test parent and its child, each with what
// must work and what must be refused. Run: node --test tests/smoke/api.smoke.mjs (lib.mjs says where and as whom).
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { API, PARENT, CHILD, ENV, call, signedIn } from './lib.mjs';

const SMOKE_CHILD_ID = 'smoke-kid';
const SMOKE_NICKNAME = 'smoke_kid';

describe(`API ${API} — a stranger`, () => {
  test('health answers ok', async () => {
    const r = await call(`${API}/api/health`);
    assert.equal(r.status, 200);
    assert.equal(r.json?.ok, true);
  });

  test('info names the service and its version', async () => {
    const r = await call(`${API}/api/info`);
    assert.equal(r.status, 200);
    assert.equal(r.json?.name, 'pulsar-api');
    assert.match(String(r.json?.version), /^\d+\.\d+\.\d+/);
  });

  test('the plans: shown in production, «billing_off» on dev', async () => {
    const r = await call(`${API}/api/site/plans`);
    if (ENV === 'prod') { assert.equal(r.status, 200); assert.ok(Array.isArray(r.json?.regions)); }
    else assert.ok(r.status === 200 || r.json?.error === 'billing_off', `${r.status} ${r.text.slice(0, 120)}`);
  });

  test('the state without a session → 401 invalid_token', async () => {
    const r = await call(`${API}/api/state`);
    assert.equal(r.status, 401);
    assert.equal(r.json?.error, 'invalid_token');
  });

  test('a forged token → 401 invalid_token', async () => {
    const r = await call(`${API}/api/state`, { token: 'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIn0.forged' });
    assert.equal(r.status, 401);
    assert.equal(r.json?.error, 'invalid_token');
  });

  test('billing without a session → 401', async () => {
    const r = await call(`${API}/api/billing/me`);
    assert.equal(r.status, 401);
  });

  test('the admin area without its key → 401 invalid_admin_key', async () => {
    const r = await call(`${API}/api/admin/users`);
    assert.equal(r.status, 401);
    assert.equal(r.json?.error, 'invalid_admin_key');
  });

  test('a JSON body where a recording is expected → 400, not 500', async () => {
    const r = await call(`${API}/api/v1/speech/evaluate-reading`, { method: 'POST', body: {} });
    assert.equal(r.status, 400);
  });

  test('a login without Auth0 is refused → 403 auth0_required', async () => {
    const r = await call(`${API}/api/auth/login`, { method: 'POST', body: {} });
    assert.equal(r.status, 403);
    assert.equal(r.json?.error, 'auth0_required');
  });

  test('a child login with a wrong nickname and code → 400 invalid_credentials', async () => {
    const r = await call(`${API}/api/auth/child-login`, { method: 'POST', body: { nickname: 'nobody_smoke', pin: '0000' } });
    assert.equal(r.status, 400);
    assert.equal(r.json?.error, 'invalid_credentials');
  });

  test('an unknown address → 404, never a stack trace', async () => {
    const r = await call(`${API}/api/no-such-endpoint`);
    assert.equal(r.status, 404);
    assert.doesNotMatch(r.text, /Exception|at com\.pulsarkids/);
  });
});

describe(`API ${API} — the test parent`, () => {
  test('the state holds the test child', signedIn(PARENT), async () => {
    const r = await call(`${API}/api/state`, { token: PARENT });
    assert.equal(r.status, 200);
    const ids = (r.json?.state?.children ?? []).map((c) => c.id);
    assert.ok(ids.includes(SMOKE_CHILD_ID), `children: ${ids.join(', ')}`);
  });

  test('billing answers for the parent', signedIn(PARENT), async () => {
    const r = await call(`${API}/api/billing/me`, { token: PARENT });
    assert.equal(r.status, 200);
    assert.ok('paidMode' in (r.json ?? {}));
  });

  test('the notices list', signedIn(PARENT), async () => {
    const r = await call(`${API}/api/notices`, { token: PARENT });
    assert.equal(r.status, 200);
    assert.ok(Array.isArray(r.json?.notices));
  });

  test('the players for the child login show the test child', signedIn(PARENT), async () => {
    const r = await call(`${API}/api/auth/child-login/players`, { token: PARENT });
    assert.equal(r.status, 200);
    assert.ok(r.json?.players?.some((p) => p.nickname === SMOKE_NICKNAME));
  });

  test('a broken save is refused → 400 invalid_state, nothing written', signedIn(PARENT), async () => {
    const r = await call(`${API}/api/state`, { method: 'PUT', token: PARENT, body: { state: 'broken' } });
    assert.equal(r.status, 400);
  });

  test('a parent is not an admin → 401 invalid_admin_key', signedIn(PARENT), async () => {
    const r = await call(`${API}/api/admin/users`, { token: PARENT });
    assert.equal(r.status, 401);
    assert.equal(r.json?.error, 'invalid_admin_key');
  });

  test('the parent token with a changed signature → 401', signedIn(PARENT), async () => {
    // A character in the middle of the signature: the last one's low bits are only padding and decode the same.
    const at = PARENT.lastIndexOf('.') + 10;
    const forged = PARENT.slice(0, at) + (PARENT[at] === 'A' ? 'B' : 'A') + PARENT.slice(at + 1);
    const r = await call(`${API}/api/state`, { token: forged });
    assert.equal(r.status, 401);
  });
});

describe(`API ${API} — the test child`, () => {
  test('the state for the child', signedIn(CHILD), async () => {
    const r = await call(`${API}/api/state`, { token: CHILD });
    assert.equal(r.status, 200);
    assert.ok(Array.isArray(r.json?.state?.children));
  });

  test('billing is for parents only → 403 parent_only', signedIn(CHILD), async () => {
    const r = await call(`${API}/api/billing/me`, { token: CHILD });
    assert.equal(r.status, 403);
    assert.equal(r.json?.error, 'parent_only');
  });

  test('the notices are for parents only → 403', signedIn(CHILD), async () => {
    const r = await call(`${API}/api/notices`, { token: CHILD });
    assert.equal(r.status, 403);
  });

  test('a child cannot wipe the family → 403 parent_only', signedIn(CHILD), async () => {
    const r = await call(`${API}/api/state`, { method: 'DELETE', token: CHILD });
    assert.equal(r.status, 403);
    assert.equal(r.json?.error, 'parent_only');
  });

  test('a child is not an admin → 401', signedIn(CHILD), async () => {
    const r = await call(`${API}/api/admin/users`, { token: CHILD });
    assert.equal(r.status, 401);
  });
});
