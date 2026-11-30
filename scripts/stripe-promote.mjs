#!/usr/bin/env node
//
// THE ONLY WAY A CHANGE REACHES REAL MONEY'S STRIPE (the owner, 2026-11-24).
//
// Every change to Stripe — a product's words, a price, a coupon, a promotion code, the customer portal — is made in
// the SANDBOX first (by hand in the Dashboard, by scripts/stripe-setup.mjs, by an agent). Once the owner has looked at
// it and said «yes», this script carries it over to production. Nothing is ever made or changed in production by
// hand, nor by any other script.
//
//   node scripts/stripe-promote.mjs            # DRY RUN: compares the two and prints what --apply would do
//   node scripts/stripe-promote.mjs --without pulsar_basic   # leaves a product (and its prices) out
//   node scripts/stripe-promote.mjs --apply    # does it — only after the owner approved the printed plan
//
// What it carries (Pulsar Kids' own, `metadata.app = pulsar-kids`):
//   products       name, description, «what is included» (metadata, marketing features), active
//   prices         by lookup key: amount, currency, period, tax behaviour, metadata — a price is never changed in
//                  Stripe, so a different one is made anew and the lookup key moves to it; the old is archived
//   coupons        by id; a coupon is fixed once made (percent, duration): one that differs is reported, never changed
//                  — give the sandbox's a new id and run again
//   promotion codes those marked `metadata.app = pulsar-kids` (the owner marks a code made in the Dashboard so — the
//                  tests' codes are never carried), by their text: coupon, max_redemptions, metadata, switched off where
//                  the owner switched it off in the sandbox (a code spent by its uses there is still made in production
//                  — its uses are its own)
//   portal         the default customer portal's features and business profile
// What it does NOT carry: customers, subscriptions, invoices (each side has its own families), the webhook endpoint
// and its secret (`scripts/stripe-setup.mjs --live --rotate-webhook --secret-to ../.secrets/aws/api.env`).
//
// The keys: STRIPE_SECRET_KEY (the sandbox) and STRIPE_LIVE_SECRET_KEY (production) — from the environment, else
// from game/.env.local. Each is checked to be the side it claims.
//
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const API = 'https://api.stripe.com/v1';
const VERSION = '2026-08-26.dahlia';
const APPLY = process.argv.includes('--apply');
/** The exit code of a refusal: not a failure, another step must come first (scripts/aws/deploy.sh tells them apart). */
const REFUSED = 3;
/** Products left out of this run (`--without pulsar_basic`): the first of the two runs of the move to four plans. */
const WITHOUT = new Set(process.argv.flatMap((arg, i) => (arg === '--without' ? [process.argv[i + 1]] : [])));

function secretKey(name) {
  if (process.env[name]) return process.env[name].trim();
  const file = fileURLToPath(new URL('../game/.env.local', import.meta.url));
  const line = readFileSync(file, 'utf8').split('\n').find((l) => l.startsWith(`${name}=`));
  if (!line) throw new Error(`${name} is neither in the environment nor in game/.env.local`);
  return line.slice(name.length + 1).trim().replace(/^["']|["']$/g, '');
}

const SANDBOX = secretKey('STRIPE_SECRET_KEY');
const LIVE = secretKey('STRIPE_LIVE_SECRET_KEY');
if (/_live_/.test(SANDBOX)) throw new Error('STRIPE_SECRET_KEY is a live key — it must be the sandbox\'s.');
if (!/_live_/.test(LIVE)) throw new Error('STRIPE_LIVE_SECRET_KEY is not a live key (sk_live_/rk_live_).');

/** `{ a: { b: 1 }, c: [x] }` → `a[b]=1&c[0]=x` — how Stripe reads a form. */
function form(body, prefix = '', out = new URLSearchParams()) {
  for (const [name, value] of Object.entries(body)) {
    if (value === undefined) continue;
    const key = prefix ? `${prefix}[${name}]` : name;
    if (value !== null && typeof value === 'object') form(value, key, out);
    else out.append(key, value === null ? '' : String(value));
  }
  return out;
}

async function stripe(key, method, path, body) {
  const response = await fetch(`${API}${path}`, {
    method,
    headers: { Authorization: `Bearer ${key}`, 'Stripe-Version': VERSION, ...(body ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {}) },
    body: body ? form(body) : undefined,
  });
  const json = await response.json();
  if (!response.ok) throw new Error(`${method} ${path}: ${json.error?.message ?? response.status}`);
  return json;
}

/** Every object of a list, page after page. */
async function all(key, path) {
  const out = [];
  let after = null;
  for (;;) {
    const page = await stripe(key, 'GET', `${path}${path.includes('?') ? '&' : '?'}limit=100${after ? `&starting_after=${after}` : ''}`);
    out.push(...page.data);
    if (!page.has_more) return out;
    after = page.data.at(-1).id;
  }
}

/** The plan: each step says what it does, and does it only with --apply. */
const plan = [];
function step(text, run) {
  plan.push({ text, run });
}

const same = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
const sorted = (meta) => Object.fromEntries(Object.entries(meta ?? {}).sort(([x], [y]) => x.localeCompare(y)));

// ---- products -----------------------------------------------------------------

const ours = (product) => product.metadata?.app === 'pulsar-kids';
const sandboxProducts = (await all(SANDBOX, '/products')).filter(ours).filter((p) => !WITHOUT.has(p.id));
const liveProducts = new Map((await all(LIVE, '/products')).filter(ours).map((p) => [p.id, p]));
for (const product of sandboxProducts) {
  const features = (product.marketing_features ?? []).map((f) => ({ name: f.name }));
  const fields = { name: product.name, description: product.description ?? '', active: product.active, metadata: product.metadata, marketing_features: features };
  const there = liveProducts.get(product.id);
  if (!there) {
    step(`+ product ${product.id} «${product.name}»`, () => stripe(LIVE, 'POST', '/products', { id: product.id, ...fields }));
    continue;
  }
  const differs = there.name !== product.name || (there.description ?? '') !== (product.description ?? '') || there.active !== product.active
    || !same(sorted(there.metadata), sorted(product.metadata)) || !same((there.marketing_features ?? []).map((f) => f.name), features.map((f) => f.name));
  if (differs) {
    // A metadata key production has and the sandbox has not is emptied, so a line taken away goes away there too.
    const cleared = Object.fromEntries(Object.keys(there.metadata ?? {}).filter((k) => !(k in (product.metadata ?? {}))).map((k) => [k, '']));
    step(`~ product ${product.id}: words, «what is included» or state`, () => stripe(LIVE, 'POST', `/products/${product.id}`, { ...fields, metadata: { ...cleared, ...product.metadata } }));
  }
}

// The free plan stood on pulsar_basic before it became paid: not while a live subscription is still there.
const basic = sandboxProducts.find((p) => p.id === 'pulsar_basic');
if (basic?.metadata?.kind === 'paid' && liveProducts.get('pulsar_basic')?.metadata?.kind === 'free') {
  let standing = 0;
  for (const price of (await all(LIVE, '/prices?product=pulsar_basic')).filter((p) => p.unit_amount === 0)) {
    standing += (await all(LIVE, `/subscriptions?price=${price.id}`)).length;
  }
  if (standing > 0) {
    // Where the subscriptions move to comes first: the products the first run (`--without`) makes.
    const ready = ['pulsar_free', 'pulsar_family', 'pulsar_max'].every((id) => liveProducts.has(id));
    const next = ready ? 'node scripts/stripe-four-plans.mjs migrate --live' : 'node scripts/stripe-promote.mjs --without pulsar_basic';
    console.log(`REFUSED: pulsar_basic cannot become paid yet — ${standing} live subscription(s) on its price of 0. Production was not changed.`);
    console.log(`Next: ${next}   (a dry run; --apply only after the owner's «yes»; the order: docs/architecture/plans.md)`);
    process.exit(REFUSED);
  }
}

// ---- prices -------------------------------------------------------------------

const ourIds = new Set(sandboxProducts.map((p) => p.id));
const sandboxPrices = (await all(SANDBOX, '/prices?active=true&type=recurring')).filter((p) => ourIds.has(p.product));
const livePrices = new Map((await all(LIVE, '/prices?active=true&type=recurring')).filter((p) => p.lookup_key).map((p) => [p.lookup_key, p]));
for (const price of sandboxPrices) {
  if (!price.lookup_key) {
    console.log(`! price ${price.id} of ${price.product} has no lookup key — not carried (give it one in the sandbox)`);
    continue;
  }
  const there = livePrices.get(price.lookup_key);
  const tax = price.tax_behavior === 'unspecified' ? 'inclusive' : price.tax_behavior;
  const amountSame = there && there.unit_amount === price.unit_amount && there.currency === price.currency && there.recurring?.interval === price.recurring?.interval && there.product === price.product;
  if (amountSame) {
    if (!same(sorted(there.metadata), sorted(price.metadata))) step(`~ price ${price.lookup_key}: metadata`, () => stripe(LIVE, 'POST', `/prices/${there.id}`, { metadata: price.metadata }));
    continue;
  }
  const what = `${price.unit_amount / 100} ${price.currency.toUpperCase()} / ${price.recurring.interval}`;
  step(`${there ? '~' : '+'} price ${price.lookup_key}  ${what}${there ? ` (was ${there.unit_amount / 100} ${there.currency.toUpperCase()})` : ''}`, async () => {
    await stripe(LIVE, 'POST', '/prices', {
      product: price.product,
      currency: price.currency,
      unit_amount: price.unit_amount,
      recurring: { interval: price.recurring.interval },
      lookup_key: price.lookup_key,
      tax_behavior: tax,
      transfer_lookup_key: there ? true : undefined,
      nickname: price.nickname ?? undefined,
      metadata: price.metadata,
    });
    if (there) await stripe(LIVE, 'POST', `/prices/${there.id}`, { active: false });
  });
}

// ---- coupons ------------------------------------------------------------------

const sandboxCoupons = await all(SANDBOX, '/coupons');
const liveCoupons = new Map((await all(LIVE, '/coupons')).map((c) => [c.id, c]));
const couponTerms = (c) => ({ percent_off: c.percent_off, amount_off: c.amount_off, currency: c.currency, duration: c.duration, duration_in_months: c.duration_in_months });
for (const coupon of sandboxCoupons) {
  if (!coupon.valid) continue;
  const there = liveCoupons.get(coupon.id);
  if (!there) {
    step(`+ coupon ${coupon.id} «${coupon.name ?? ''}»`, () => stripe(LIVE, 'POST', '/coupons', {
      id: coupon.id,
      name: coupon.name ?? undefined,
      // A term Stripe left empty (null) is not sent: an empty field is «Invalid integer» to Stripe.
      ...Object.fromEntries(Object.entries(couponTerms(coupon)).filter(([, value]) => value !== null)),
      max_redemptions: coupon.max_redemptions ?? undefined,
      metadata: coupon.metadata,
    }));
  } else if (!same(couponTerms(there), couponTerms(coupon))) {
    console.log(`! coupon ${coupon.id} differs in production and cannot be changed there — make one with a new id in the sandbox`);
  } else if ((there.name ?? '') !== (coupon.name ?? '') || !same(sorted(there.metadata), sorted(coupon.metadata))) {
    step(`~ coupon ${coupon.id}: name or metadata`, () => stripe(LIVE, 'POST', `/coupons/${coupon.id}`, { name: coupon.name ?? '', metadata: coupon.metadata }));
  }
}

// ---- promotion codes ----------------------------------------------------------

const sandboxCodes = (await all(SANDBOX, '/promotion_codes')).filter(ours);
const liveCodes = await all(LIVE, '/promotion_codes');
const couponOf = (code) => code.promotion?.coupon ?? code.coupon?.id ?? code.coupon;
for (const code of sandboxCodes) {
  const spent = code.max_redemptions != null && code.times_redeemed >= code.max_redemptions;
  // A copy switched off in the sandbox while another copy of the same code is active there is old: the active one decides.
  if (!code.active && sandboxCodes.some((other) => other !== code && other.active && other.code.toLowerCase() === code.code.toLowerCase())) continue;
  // Switched off by the owner — not merely spent by its uses in the sandbox.
  const wanted = code.active || spent;
  const there = liveCodes.filter((c) => c.code.toLowerCase() === code.code.toLowerCase());
  const active = there.find((c) => c.active);
  if (!wanted) {
    if (active) step(`- promotion code ${code.code}: switched off, as in the sandbox`, () => stripe(LIVE, 'POST', `/promotion_codes/${active.id}`, { active: false }));
    continue;
  }
  if (active) {
    if (couponOf(active) !== couponOf(code)) console.log(`! promotion code ${code.code} names another coupon in production — switch it off there through the sandbox and make a new code`);
    else if (!same(sorted(active.metadata), sorted(code.metadata))) step(`~ promotion code ${code.code}: metadata`, () => stripe(LIVE, 'POST', `/promotion_codes/${active.id}`, { metadata: code.metadata }));
    continue;
  }
  if (there.length > 0) continue; // made and switched off in production before: its text is not given again
  step(`+ promotion code ${code.code} (${couponOf(code)}${code.max_redemptions != null ? `, ${code.max_redemptions} use${code.max_redemptions === 1 ? '' : 's'}` : ''})`, () => stripe(LIVE, 'POST', '/promotion_codes', {
    promotion: { type: 'coupon', coupon: couponOf(code) },
    code: code.code,
    max_redemptions: code.max_redemptions ?? undefined,
    expires_at: code.expires_at ?? undefined,
    metadata: code.metadata,
  }));
}

// ---- the customer portal ------------------------------------------------------

const [sandboxPortal] = (await stripe(SANDBOX, 'GET', '/billing_portal/configurations?is_default=true&limit=1')).data;
const [livePortal] = (await stripe(LIVE, 'GET', '/billing_portal/configurations?is_default=true&limit=1')).data;
if (sandboxPortal) {
  const f = sandboxPortal.features;
  const features = {
    customer_update: { enabled: f.customer_update.enabled, allowed_updates: f.customer_update.allowed_updates },
    invoice_history: { enabled: f.invoice_history.enabled },
    payment_method_update: { enabled: f.payment_method_update.enabled },
    subscription_cancel: {
      enabled: f.subscription_cancel.enabled,
      mode: f.subscription_cancel.mode,
      proration_behavior: f.subscription_cancel.proration_behavior,
      cancellation_reason: { enabled: f.subscription_cancel.cancellation_reason.enabled, options: f.subscription_cancel.cancellation_reason.options },
    },
    subscription_update: { enabled: false },
  };
  const profile = { headline: sandboxPortal.business_profile.headline ?? undefined, privacy_policy_url: sandboxPortal.business_profile.privacy_policy_url ?? undefined, terms_of_service_url: sandboxPortal.business_profile.terms_of_service_url ?? undefined };
  const live = livePortal && { features: livePortal.features, profile: livePortal.business_profile };
  const differs = !live || !same(live.profile?.headline, profile.headline) || !same(live.features?.subscription_cancel?.cancellation_reason?.options, features.subscription_cancel.cancellation_reason.options)
    || live.features?.subscription_cancel?.enabled !== features.subscription_cancel.enabled || live.features?.subscription_cancel?.mode !== features.subscription_cancel.mode;
  if (differs) {
    step(`${livePortal ? '~' : '+'} customer portal`, () => livePortal
      ? stripe(LIVE, 'POST', `/billing_portal/configurations/${livePortal.id}`, { features, business_profile: profile })
      : stripe(LIVE, 'POST', '/billing_portal/configurations', { features, business_profile: profile }));
  }
}

// ---- the plan, and doing it ---------------------------------------------------

const account = await stripe(LIVE, 'GET', '/account');
console.log(`\nProduction: ${account.id} (${account.settings?.dashboard?.display_name ?? '—'}, ${account.country})${account.charges_enabled ? '' : ' — NOT activated yet: Stripe takes no payment until it is'}`);
if (plan.length === 0) {
  console.log('Production is as the sandbox: nothing to carry over.');
  process.exit(0);
}
console.log(`\n${APPLY ? 'Carrying over' : 'Would carry over'} (${plan.length}):`);
for (const { text } of plan) console.log(`  ${text}`);
if (!APPLY) {
  console.log('\nDRY RUN — nothing was changed. Show this plan to the owner; only after their «yes»: node scripts/stripe-promote.mjs --apply');
  process.exit(0);
}
for (const { text, run } of plan) {
  await run();
  console.log(`  ✓ ${text}`);
}
console.log('\nDone. The webhook endpoint and its secret: node scripts/stripe-setup.mjs --live --rotate-webhook --secret-to ../.secrets/aws/api.env');
