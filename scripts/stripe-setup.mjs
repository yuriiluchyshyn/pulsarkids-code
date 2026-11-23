#!/usr/bin/env node
//
// Seeds the Stripe catalogue of Pulsar Kids — the billing spec, §4
// (docs/product/Специфікація_ Paywall, Прайсинг, Stripe Native & Java Backend.md).
//
// STRIPE IS WHERE THE PLANS LIVE. The site's page of prices and the game read
// them from Stripe (through the API's GET /api/billing/plans — api
// core/Catalog.java describes every metadata key). This script only writes the
// first version; after that the owner edits plans, prices and «what is included»
// in the Stripe Dashboard, and running the script again changes nothing that is
// already there — unless --force, which writes the values below over Stripe's.
//
//   products  pulsar_basic        the free plan: one child profile, 15 minutes a day (no prices)
//             pulsar_family_pro   Family (paid; two children included) — the id keeps its old name
//             pulsar_extra_child  a child beyond the included two
//   prices    one per product × region × period, lookup key
//             family_pro_<region>_<monthly|yearly> / extra_child_…; the price's metadata
//             says its region, the countries that pay it, and which page shows it first
//   coupons   RETENTION_70_1M  −70 % for one month (offered when a parent cancels)
//             VIP_100_FOREVER  −100 % for ever (friends, testers)
//   portal    the default customer portal: cancel at the end of the paid period with
//             a reason, change the card, see invoices
//
// A price is never changed in Stripe — a new amount is a new Price (the lookup key
// moves to it, the old one is archived; subscriptions on it keep it). The 7-day
// trial is not on the prices: Checkout takes it from the plan's `trial_days`.
//
// Also, on either side: the webhook endpoint the API listens on (its secret is
// printed once, when it is made — put it on the server) and the domains the
// payment form runs on (Apple Pay / Google Pay need each registered).
//
// The key: STRIPE_SECRET_KEY (sandbox) or, with --live, STRIPE_LIVE_SECRET_KEY —
// from the environment, else from game/.env.local. A live key is refused
// as the sandbox's, and the other way round.
//
//   node scripts/stripe-setup.mjs                  # seed what is missing (sandbox)
//   node scripts/stripe-setup.mjs --force          # write everything below over Stripe's
//   node scripts/stripe-setup.mjs --live           # production, once the account is activated
//   node scripts/stripe-setup.mjs --live --copy-test
//                                                  # production's catalogue copied from the sandbox as
//                                                  # it is now (the owner's edits in the Dashboard included)
//
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const API = 'https://api.stripe.com/v1';
const VERSION = '2026-08-26.dahlia';
const FORCE = process.argv.includes('--force');
const LIVE = process.argv.includes('--live');
const COPY_TEST = process.argv.includes('--copy-test');
/** Where Stripe sends its events, and what the API handles (`StripeWebhookController`). */
const WEBHOOK_URL = 'https://api.pulsarkids.com/api/billing/webhook';
const WEBHOOK_EVENTS = ['invoice.paid', 'checkout.session.completed', 'customer.subscription.created', 'customer.subscription.updated', 'customer.subscription.deleted'];
/** The pages the payment form is shown on — each must be registered for Apple Pay and Google Pay. */
// The parents' portal is a path of the site's domain since 20.11.2026 (pulsarkids.com/parents): the payment form is there.
const PAYMENT_DOMAINS = ['pulsarkids.com'];

// ---------------------------------------------------------------------------
// The first version of the catalogue (billing spec §2). Edit it in Stripe after.
// ---------------------------------------------------------------------------

const EU = 'AT,BE,BG,HR,CY,CZ,DK,EE,FI,FR,DE,GR,HU,IE,IT,LV,LT,LU,MT,NL,PT,RO,SK,SI,ES,SE';

/** Whose prices a family pays: the price's metadata. Amounts in minor units. */
const REGIONS = {
  UA: { currency: 'uah', countries: 'UA', langs: 'uk', plan: { month: 7900, year: 59900 }, extraChild: { month: 1900, year: 13900 } },
  PL: { currency: 'pln', countries: 'PL', langs: 'pl', plan: { month: 1499, year: 12999 }, extraChild: { month: 399, year: 3499 } },
  // Sales tax in the US is added on top of the price (by state), as American shoppers expect; everywhere else the price is final.
  US: { currency: 'usd', countries: 'US', langs: 'en', fallback: true, taxBehavior: 'exclusive', plan: { month: 699, year: 5999 }, extraChild: { month: 149, year: 1499 } },
  CA: { currency: 'cad', countries: 'CA', plan: { month: 899, year: 7999 }, extraChild: { month: 199, year: 1999 } },
  EU: { currency: 'eur', countries: EU, plan: { month: 699, year: 5999 }, extraChild: { month: 149, year: 1499 } },
};
const PERIOD_NAME = { month: 'monthly', year: 'yearly' };

/** `{ uk: [..], en: [..], pl: [..] }` → `feature_1_uk`… */
const featureKeys = (byLang) => Object.fromEntries(Object.entries(byLang).flatMap(([lang, lines]) => lines.map((line, i) => [`feature_${i + 1}_${lang}`, line])));
const perLang = (prefix, byLang) => Object.fromEntries(Object.entries(byLang).map(([lang, text]) => [`${prefix}_${lang}`, text]));

const PRODUCTS = [
  {
    id: 'pulsar_basic',
    name: 'Pulsar Kids Basic',
    description: 'One child profile and up to 15 minutes of learning games a day.',
    features: ['One child profile', 'Up to 15 minutes of play a day', 'Every game and every step of the path', 'Progress, the planet and rewards are kept'],
    metadata: {
      app: 'pulsar-kids',
      kind: 'free',
      order: '1',
      daily_minutes: '15',
      ...perLang('name', { uk: 'Базовий', en: 'Basic', pl: 'Podstawowy' }),
      ...perLang('tagline', { uk: 'Щоб познайомитися з грою і грати потроху щодня.', en: 'To get to know the game and play a little every day.', pl: 'Żeby poznać grę i grać po trochu każdego dnia.' }),
      ...featureKeys({
        uk: ['Один профіль дитини', 'До 15 хвилин на день — рахується весь час, поки акаунт дитини відкритий', 'Усі ігри та всі сходинки шляху', 'Екранний час задано планом і не налаштовується', 'Прогрес, планета й нагороди зберігаються'],
        en: ['One child profile', 'Up to 15 minutes a day — counted for as long as the child’s account is open', 'Every game and every step of the path', 'Screen time is set by the plan and cannot be changed', 'Progress, the planet and rewards are kept'],
        pl: ['Jeden profil dziecka', 'Do 15 minut dziennie — liczy się cały czas, gdy konto dziecka jest otwarte', 'Wszystkie gry i wszystkie stopnie ścieżki', 'Czas ekranowy ustala plan i nie można go zmienić', 'Postępy, planeta i nagrody są zachowane'],
      }),
    },
  },
  {
    id: 'pulsar_family_pro',
    name: 'Pulsar Kids Family',
    description: 'Learning games for kids 4–10 with no 15-minute daily cap; the parents set the time. Two children included.',
    features: ['No 15-minute cap: you decide how long they play', '2 kids included; add more any time', 'Every game and every step of the path', 'All original themes', 'Difficulty matched to your child’s age'],
    metadata: {
      app: 'pulsar-kids',
      kind: 'paid',
      order: '2',
      trial_days: '7',
      children_included: '2',
      ...perLang('name', { uk: 'Сімейний', en: 'Family', pl: 'Rodzinny' }),
      ...perLang('tagline', { uk: 'Для сімей, у яких гра стала щоденною звичкою.', en: 'For families where the game has become a daily habit.', pl: 'Dla rodzin, w których gra stała się codziennym nawykiem.' }),
      ...perLang('badge', { uk: 'Для всієї сім’ї', en: 'For the whole family', pl: 'Dla całej rodziny' }),
      ...featureKeys({
        uk: ['Без межі у 15 хвилин: екранний час налаштовуєте ви, рахується лише справжня гра', '2 дитини в пакеті, кожну наступну можна додати', 'Усі ігри та всі сходинки шляху', 'Усі власні теми: «Весела ферма», «Кубики», «Крижана казка», «Блоковий світ»', 'Складність під вік дитини в кабінеті батьків', 'Сімейні цілі: нагороди за зібране для кожної дитини'],
        en: ['No 15-minute cap: you set the screen time, and only real play counts', '2 kids included; add more any time', 'Every game and every step of the path', 'All original themes: Happy Farm, Bricks, Icy Fairy Tale, Block World', 'Difficulty matched to your child’s age in the parents’ area', 'Family goals: a reward for what each child collects'],
        pl: ['Bez limitu 15 minut: czas ekranowy ustawiasz Ty, liczy się tylko prawdziwa gra', 'Pakiet obejmuje 2 dzieci, kolejne można dodać', 'Wszystkie gry i wszystkie stopnie ścieżki', 'Wszystkie własne motywy: „Wesoła farma”, „Klocki”, „Lodowa baśń”, „Świat bloków”', 'Poziom trudności dopasowany do wieku dziecka w panelu rodzica', 'Rodzinne cele: nagrody za zebrane dla każdego dziecka'],
      }),
    },
    prices: 'plan',
    lookup: 'family_pro',
  },
  {
    id: 'pulsar_extra_child',
    name: 'Pulsar Kids Family — extra child',
    description: 'One more child in Family, beyond the two included.',
    features: [],
    metadata: { app: 'pulsar-kids', kind: 'extra_child', order: '3', plan: 'pulsar_family_pro' },
    prices: 'extraChild',
    lookup: 'extra_child',
  },
];

const COUPONS = [
  { id: 'RETENTION_70_1M', name: 'Retention: −70% for 1 month', percent_off: 70, duration: 'repeating', duration_in_months: 1 },
  { id: 'VIP_100_FOREVER', name: 'VIP: Family at no cost', percent_off: 100, duration: 'forever' },
];

// ---------------------------------------------------------------------------

function secretKey(name) {
  if (process.env[name]) return process.env[name].trim();
  const file = fileURLToPath(new URL('../game/.env.local', import.meta.url));
  const line = readFileSync(file, 'utf8').split('\n').find((l) => l.startsWith(`${name}=`));
  if (!line) throw new Error(`${name} is neither in the environment nor in game/.env.local`);
  return line.slice(name.length + 1).trim().replace(/^["']|["']$/g, '');
}

const KEY = secretKey(LIVE ? 'STRIPE_LIVE_SECRET_KEY' : 'STRIPE_SECRET_KEY');
if (/_live_/.test(KEY) !== LIVE) {
  console.error(LIVE ? 'STRIPE_LIVE_SECRET_KEY is not a live key (sk_live_/rk_live_).' : 'This is a LIVE key. Put it in STRIPE_LIVE_SECRET_KEY and run with --live.');
  process.exit(1);
}

/** `{ a: { b: 1 }, c: [x] }` → `a[b]=1&c[0]=x` — how Stripe reads a form. */
function form(body, prefix = '', out = new URLSearchParams()) {
  for (const [name, value] of Object.entries(body)) {
    if (value === undefined) continue;
    const key = prefix ? `${prefix}[${name}]` : name;
    if (value !== null && typeof value === 'object') form(value, key, out);
    else out.append(key, String(value));
  }
  return out;
}

async function stripe(method, path, body, key = KEY) {
  const response = await fetch(`${API}${path}`, {
    method,
    headers: { Authorization: `Bearer ${key}`, 'Stripe-Version': VERSION, ...(body ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {}) },
    body: body ? form(body) : undefined,
  });
  const json = await response.json();
  if (!response.ok) {
    const error = new Error(`${method} ${path}: ${json.error?.message ?? response.status}`);
    error.code = json.error?.code;
    throw error;
  }
  return json;
}

async function ensureProduct({ id, name, description, features, metadata }) {
  const fields = { name, description, metadata, marketing_features: features.map((line) => ({ name: line.slice(0, 80) })), active: true };
  let found = null;
  try {
    found = await stripe('GET', `/products/${id}`);
  } catch (err) {
    if (err.code !== 'resource_missing') throw err;
  }
  if (!found) {
    await stripe('POST', '/products', { id, ...fields });
    console.log(`+ product ${id}`);
  } else if (FORCE) {
    // Keys Stripe has and the seed does not are emptied, so a removed line goes away too.
    const cleared = Object.fromEntries(Object.keys(found.metadata ?? {}).filter((key) => !(key in metadata)).map((key) => [key, '']));
    await stripe('POST', `/products/${id}`, { ...fields, metadata: { ...cleared, ...metadata } });
    console.log(`~ product ${id} (overwritten)`);
  } else console.log(`✓ product ${id}`);
}

async function ensurePrice(product, region, period) {
  const spec = REGIONS[region];
  const lookup = `${product.lookup}_${region.toLowerCase()}_${PERIOD_NAME[period]}`;
  const amount = spec[product.prices][period];
  const metadata = { app: 'pulsar-kids', region, countries: spec.countries, fallback: spec.fallback ? 'true' : '', langs: spec.langs ?? '' };
  const { data } = await stripe('GET', `/prices?lookup_keys[]=${lookup}&active=true`);
  const current = data[0];
  const taxBehavior = spec.taxBehavior ?? 'inclusive';
  const sameTax = current && (current.tax_behavior === taxBehavior || current.tax_behavior === 'unspecified');
  if (current && (!FORCE || (current.unit_amount === amount && current.currency === spec.currency && sameTax))) {
    // Tax behaviour can be set once, while it is unspecified.
    if (FORCE) await stripe('POST', `/prices/${current.id}`, { metadata, ...(current.tax_behavior === 'unspecified' ? { tax_behavior: taxBehavior } : {}) });
    console.log(`${FORCE ? '~' : '✓'} price ${lookup}  ${current.unit_amount / 100} ${current.currency.toUpperCase()}`);
    return;
  }
  await stripe('POST', '/prices', {
    product: product.id,
    currency: spec.currency,
    unit_amount: amount,
    recurring: { interval: period },
    lookup_key: lookup,
    // The price a family sees is the final one, tax included (EU consumer law asks for final prices) — but in the US tax is added on top.
    tax_behavior: spec.taxBehavior ?? 'inclusive',
    transfer_lookup_key: current ? true : undefined,
    nickname: `${product.name} — ${region}, ${PERIOD_NAME[period]}`,
    metadata,
  });
  if (current) await stripe('POST', `/prices/${current.id}`, { active: false });
  console.log(`${current ? '~' : '+'} price ${lookup}  ${amount / 100} ${spec.currency.toUpperCase()}${current ? ` (was ${current.unit_amount / 100})` : ''}`);
}

async function ensureCoupon(coupon) {
  try {
    await stripe('GET', `/coupons/${coupon.id}`);
    console.log(`✓ coupon ${coupon.id}`);
  } catch (err) {
    if (err.code !== 'resource_missing') throw err;
    await stripe('POST', '/coupons', coupon);
    console.log(`+ coupon ${coupon.id}`);
  }
}

/** The default customer portal: cancel at period end (with a reason), change the card, see invoices — no plan switching yet. */
async function ensurePortal() {
  const features = {
    customer_update: { enabled: true, allowed_updates: { 0: 'email', 1: 'address' } },
    invoice_history: { enabled: true },
    payment_method_update: { enabled: true },
    subscription_cancel: {
      enabled: true,
      mode: 'at_period_end',
      proration_behavior: 'none',
      cancellation_reason: { enabled: true, options: { 0: 'too_expensive', 1: 'missing_features', 2: 'switched_service', 3: 'unused', 4: 'other' } },
    },
    subscription_update: { enabled: false },
  };
  const business_profile = { headline: 'Pulsar Kids — Family', privacy_policy_url: 'https://pulsarkids.com/privacy/', terms_of_service_url: 'https://pulsarkids.com/terms/' };
  const { data } = await stripe('GET', '/billing_portal/configurations?is_default=true&limit=1');
  if (!data[0]) {
    await stripe('POST', '/billing_portal/configurations', { features, business_profile });
    console.log('+ customer portal');
  } else if (FORCE) {
    await stripe('POST', `/billing_portal/configurations/${data[0].id}`, { features, business_profile });
    console.log(`~ customer portal ${data[0].id}`);
  } else console.log(`✓ customer portal ${data[0].id}`);
}

/**
 * Production's catalogue as the sandbox has it now — products of Pulsar Kids with their metadata and features, and
 * their active prices with the same lookup keys, amounts, tax behaviour and metadata. What production has already is
 * kept (a price is never changed — with --force a different one is replaced, its lookup key moved).
 */
async function copyFromTest() {
  const testKey = secretKey('STRIPE_SECRET_KEY');
  if (/_live_/.test(testKey)) throw new Error('STRIPE_SECRET_KEY is a live key — the sandbox cannot be read.');
  const products = (await stripe('GET', '/products?active=true&limit=100', undefined, testKey)).data.filter((p) => p.metadata?.app === 'pulsar-kids');
  for (const product of products) {
    await ensureProduct({ id: product.id, name: product.name, description: product.description ?? undefined, features: (product.marketing_features ?? []).map((f) => f.name), metadata: product.metadata });
  }
  for (const product of products) {
    const prices = (await stripe('GET', `/prices?product=${product.id}&active=true&type=recurring&limit=100`, undefined, testKey)).data;
    for (const price of prices) {
      if (!price.lookup_key) {
        console.log(`! price ${price.id} of ${product.id} has no lookup key — not copied`);
        continue;
      }
      const { data } = await stripe('GET', `/prices?lookup_keys[]=${price.lookup_key}&active=true`);
      const current = data[0];
      if (current && (!FORCE || (current.unit_amount === price.unit_amount && current.currency === price.currency))) {
        console.log(`✓ price ${price.lookup_key}  ${current.unit_amount / 100} ${current.currency.toUpperCase()}`);
        continue;
      }
      await stripe('POST', '/prices', {
        product: product.id,
        currency: price.currency,
        unit_amount: price.unit_amount,
        recurring: { interval: price.recurring.interval },
        lookup_key: price.lookup_key,
        tax_behavior: price.tax_behavior === 'unspecified' ? 'inclusive' : price.tax_behavior,
        transfer_lookup_key: current ? true : undefined,
        nickname: price.nickname ?? undefined,
        metadata: price.metadata,
      });
      if (current) await stripe('POST', `/prices/${current.id}`, { active: false });
      console.log(`${current ? '~' : '+'} price ${price.lookup_key}  ${price.unit_amount / 100} ${price.currency.toUpperCase()}`);
    }
  }
}

/** The endpoint the API takes Stripe's events at. Its secret is shown by Stripe only when it is made. */
async function ensureWebhook() {
  const { data } = await stripe('GET', '/webhook_endpoints?limit=100');
  const found = data.find((endpoint) => endpoint.url === WEBHOOK_URL);
  if (found) {
    const missing = WEBHOOK_EVENTS.filter((event) => !found.enabled_events.includes(event) && !found.enabled_events.includes('*'));
    if (missing.length) {
      await stripe('POST', `/webhook_endpoints/${found.id}`, { enabled_events: [...new Set([...found.enabled_events, ...missing])] });
      console.log(`~ webhook ${found.id} (+ ${missing.join(', ')})`);
    } else console.log(`✓ webhook ${found.id} → ${WEBHOOK_URL}`);
    return;
  }
  const made = await stripe('POST', '/webhook_endpoints', { url: WEBHOOK_URL, enabled_events: WEBHOOK_EVENTS, description: 'Pulsar Kids API' });
  console.log(`+ webhook ${made.id} → ${WEBHOOK_URL}`);
  console.log(`\n  ${LIVE ? 'STRIPE_LIVE_WEBHOOK_SECRET' : 'STRIPE_WEBHOOK_SECRET'}=${made.secret}`);
  console.log('  ↑ Stripe shows this secret only now: put it in Vercel → pulsarkids-api → Environment Variables (Sensitive), then redeploy the API.\n');
}

/** Apple Pay and Google Pay show only on a registered domain. */
async function ensureDomains() {
  for (const domain of PAYMENT_DOMAINS) {
    const { data } = await stripe('GET', `/payment_method_domains?domain_name=${domain}`);
    if (data[0]) console.log(`✓ payment domain ${domain}`);
    else {
      await stripe('POST', '/payment_method_domains', { domain_name: domain });
      console.log(`+ payment domain ${domain}`);
    }
  }
}

const account = await stripe('GET', '/account');
console.log(`Stripe account ${account.id} (${account.settings?.dashboard?.display_name ?? '—'}, ${account.country}), ${KEY.includes('_live_') ? 'LIVE' : 'test'} mode${FORCE ? ', --force' : ''}\n`);
if (LIVE && !account.charges_enabled) console.log('! The account is not activated yet: Stripe will not take payments until it is (Dashboard → Activate payments).\n');
if (COPY_TEST) await copyFromTest();
else {
  for (const product of PRODUCTS) await ensureProduct(product);
  for (const product of PRODUCTS.filter((p) => p.prices)) for (const region of Object.keys(REGIONS)) for (const period of ['year', 'month']) await ensurePrice(product, region, period);
}
for (const coupon of COUPONS) await ensureCoupon(coupon);
await ensurePortal();
await ensureWebhook();
await ensureDomains();
console.log('\nBy hand in the Dashboard (see docs/architecture/api-code-implementation/billing.md): the retention coupon in the customer portal, and the retry schedule of failed payments.');
