// What the live checks share: where the environment is, the test family's tokens, and a small fetch.
// SMOKE_ENV=dev|prod (default dev), or SMOKE_SITE_URL to point elsewhere; the API is the site's address with «api.».
// Tokens (scripts/aws/smoke-account.sh token <env>): SMOKE_PARENT_TOKEN, SMOKE_CHILD_TOKEN. Without them the
// signed-in cases are skipped — unless SMOKE_REQUIRE_AUTH=1 (GitHub), where a missing token fails them.
export const ENV = process.env.SMOKE_ENV || 'dev';
export const SITE = (process.env.SMOKE_SITE_URL || (ENV === 'prod' ? 'https://pulsarkids.com' : 'https://dev.pulsarkids.com')).replace(/\/$/, '');
export const API = SITE.replace('://', '://api.');
export const PARENT = process.env.SMOKE_PARENT_TOKEN || '';
export const CHILD = process.env.SMOKE_CHILD_TOKEN || '';
const REQUIRE_AUTH = process.env.SMOKE_REQUIRE_AUTH === '1';

/** Options for a signed-in test: skipped without its token, unless tokens are required. */
export function signedIn(token) {
  return token || REQUIRE_AUTH ? {} : { skip: 'no token — scripts/aws/smoke-account.sh token ' + ENV };
}

/** One request → { status, type, headers, text, json }; never follows a redirect. */
export async function call(url, { method = 'GET', token, body, headers = {} } = {}) {
  if (token === '' && REQUIRE_AUTH) throw new Error('the test family token is missing');
  const h = { ...headers };
  if (token) h.authorization = `Bearer ${token}`;
  if (body !== undefined && typeof body !== 'string') { h['content-type'] = 'application/json'; body = JSON.stringify(body); }
  const res = await fetch(url, { method, headers: h, body, redirect: 'manual', signal: AbortSignal.timeout(20_000) });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch { /* not JSON */ }
  return { status: res.status, type: res.headers.get('content-type') || '', headers: res.headers, text, json };
}
