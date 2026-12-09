#!/usr/bin/env node
//
// Seeds the Stripe catalogue of Pulsar Kids — the billing spec, §4
// (docs/product/Специфікація_ Paywall, Прайсинг, Stripe Native & Java Backend.md).
//
// STRIPE IS WHERE THE PLANS LIVE. The site's page of prices and the game read
// them from Stripe (through the API's GET /api/billing/plans — api
// core/billing/Catalog.java describes every metadata key). This script only writes the
// first version; after that the owner edits plans, prices and «what is included»
// in the Stripe Dashboard, and running the script again changes nothing that is
// already there — unless --force, which writes the values below over Stripe's.
//
//   products  pulsar_free         the free plan (a price of 0); pulsar_basic, pulsar_family — paid; pulsar_max — given by the owner
//             pulsar_family_pro   Family (paid; three children included) — the id keeps its old name
//             pulsar_extra_child  a child beyond the included two
//   prices    one per product × region × period, lookup key
//             family_<region>_<monthly|yearly> / basic_… / extra_child_… / free_ and max_<region>_monthly (0 — the free plan is a
//             subscription of nothing, so the plan chosen is Stripe's); the price's metadata
//             says its region, the countries that pay it, and which page shows it first
//   coupons   RETENTION_30_ONCE  the next payment −30 %, offered once to a family about to cancel
//                                     (`retention_coupon_<period>` of Family; RETENTION_25_ONCE / _20_ONCE — old)
//             RETENTION_70_1M  −70 % for one month (old, not offered)
//             FREE_100_FOREVER  −100 % for ever (the owner's FREE-… codes, partners' «free for ever» codes)
//             FOUNDER_100_FOREVER −100 % for ever (the founders, given once when paying is first switched on)
//             FIRST_MONTH_30   −30 % on the first month of a new monthly subscription (`intro_coupon_month`)
//             BF_MONTH_50      Black Friday: −50 % on the first month (`promo_coupon_month`, while the showcase offers
//                              the month as `promo` — /admin/showcase, docs/architecture/showcase-themes-and-offers.md)
//             BF_YEAR_35       Black Friday: −35 % on the first year (`promo_coupon_year`)
//   portal    the default customer portal: change the card, see invoices (cancelling is the cabinet's)
//
// A price is never changed in Stripe — a new amount is a new Price (the lookup key
// moves to it, the old one is archived; subscriptions on it keep it). The 7-day
// trial (7 days) is not on the prices: Checkout takes it from the plan's `trial_days`.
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
//   node scripts/stripe-setup.mjs --live           # production: ONLY the webhook endpoint and the payment domains.
//                                                  # Its catalogue (products, prices, coupons, codes, portal) is never
//                                                  # written here: every change is made in the sandbox and carried over
//                                                  # by scripts/stripe-promote.mjs after the owner's approval.
//   node scripts/stripe-setup.mjs --rotate-webhook --secret-to ../.secrets/aws/api.env
//                                                  # make the webhook endpoint anew (Stripe shows a secret
//                                                  # only when it is made) and write its secret into the
//                                                  # server's variables instead of printing it
//   --webhook-url https://api.dev.pulsarkids.com/api/billing/webhook
//                                                  # another environment's endpoint (default: production's)
//
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const API = 'https://api.stripe.com/v1';
const VERSION = '2026-08-26.dahlia';
const FORCE = process.argv.includes('--force');
const LIVE = process.argv.includes('--live');
const ROTATE_WEBHOOK = process.argv.includes('--rotate-webhook');
/** The value given after a flag (`--secret-to <file>`), or null. */
const argOf = (flag) => {
  const at = process.argv.indexOf(flag);
  return at > 0 && process.argv[at + 1] && !process.argv[at + 1].startsWith('--') ? process.argv[at + 1] : null;
};
const SECRET_TO = argOf('--secret-to');
/** Where Stripe sends its events, and what the API handles (`StripeWebhookController` — keep the two lists equal). */
const WEBHOOK_URL = argOf('--webhook-url') ?? 'https://api.pulsarkids.com/api/billing/webhook';
const WEBHOOK_EVENTS = [
  'checkout.session.completed',
  'customer.subscription.created', 'customer.subscription.updated', 'customer.subscription.deleted',
  // The owner's «2 months free» is paused by Stripe at its end (2026-11-26): the plan is read anew at once.
  'customer.subscription.paused', 'customer.subscription.resumed',
  // Every letter about paying is Stripe's own since 2026-11-25; `invoice.paid` stays for Meta and Google Analytics.
  // Endpoints made before still get the letters' events too (trial_will_end, payment_failed, …): the API acknowledges them.
  'invoice.paid',
];
/** The pages the payment form is shown on — each must be registered for Apple Pay and Google Pay. */
// The parents' portal is a path of the site's domain since 20.11.2026 (pulsarkids.com/parents): the payment form is there.
const PAYMENT_DOMAINS = ['pulsarkids.com'];

// ---------------------------------------------------------------------------
// The first version of the catalogue (billing spec §2). Edit it in Stripe after.
// ---------------------------------------------------------------------------

const EU = 'AT,BE,BG,HR,CY,CZ,DK,EE,FI,FR,DE,GR,HU,IE,IT,LV,LT,LU,MT,NL,PT,RO,SK,SI,ES,SE';

/**
 * Whose prices a family pays: the price's metadata. Amounts in minor units. A year saves at most 20 % against twelve
 * months, in round numbers (the owner, 2026-11-25: 40–50 % was far too much) — €95.99 ≈ €8 a month, 239.99 zł ≈ 20 zł.
 */
const REGIONS = {
  UA: { currency: 'uah', free: { month: 0 }, basic: { month: 4900, year: 49000 }, countries: 'UA', langs: 'uk', plan: { month: 7900, year: 79900 }, extraChild: { month: 1900, year: 18900 } },
  PL: { currency: 'pln', free: { month: 0 }, basic: { month: 1199, year: 11999 }, countries: 'PL', langs: 'pl', plan: { month: 1999, year: 19999 }, extraChild: { month: 399, year: 3899 } },
  // Sales tax in the US is added on top of the price (by state), as American shoppers expect; everywhere else the price is final.
  US: { currency: 'usd', free: { month: 0 }, basic: { month: 299, year: 2999 }, countries: 'US', langs: 'en', fallback: true, taxBehavior: 'exclusive', plan: { month: 499, year: 4999 }, extraChild: { month: 149, year: 1499 } },
  CA: { currency: 'cad', free: { month: 0 }, basic: { month: 399, year: 3999 }, countries: 'CA', plan: { month: 699, year: 6999 }, extraChild: { month: 199, year: 1999 } },
  EU: { currency: 'eur', free: { month: 0 }, basic: { month: 299, year: 2999 }, countries: EU, plan: { month: 499, year: 4999 }, extraChild: { month: 149, year: 1499 } },
};
const PERIOD_NAME = { month: 'monthly', year: 'yearly' };

/** `{ uk: [..], en: [..], pl: [..] }` → `feature_1_uk`… */
const featureKeys = (byLang) => Object.fromEntries(Object.entries(byLang).flatMap(([lang, lines]) => lines.map((line, i) => [`feature_${i + 1}_${lang}`, line])));
const perLang = (prefix, byLang) => Object.fromEntries(Object.entries(byLang).map(([lang, text]) => [`${prefix}_${lang}`, text]));

const PRODUCTS = [
  {
    id: 'pulsar_free',
    name: 'Pulsar Kids Free',
    description: 'One child profile and up to 15 minutes of learning games a day.',
    features: ['One child profile', 'Up to 15 minutes of play a day', 'Every game and every step of the path', 'No ads and no losing'],
    metadata: {
      app: 'pulsar-kids',
      kind: 'free',
      tier: 'free',
      order: '1',
      ...perLang('name', { uk: 'Безкоштовний', en: 'Free', pl: 'Darmowy' }),
      ...perLang('tagline', { uk: 'Щоб познайомитися з грою і грати потроху щодня.', en: 'To get to know the game and play a little every day.', pl: 'Żeby poznać grę i grać po trochu każdego dnia.' }),
      ...featureKeys({
        uk: ["Один профіль дитини", "15 хвилин на день: ліміт задано планом", "Усі {games}: {topics} — математика, мова, логіка, географія та інші", "Без суперечок про час: гра сама прощається", "Без реклами й програшів", "Космічна пригода з нагородами"],
        en: ["One child profile", "15 minutes a day: a fixed limit", "All {games}: {topics} — math, language, logic, geography and more", "No bedtime battles: the game says goodbye itself", "No ads, no losing", "A space adventure with rewards"],
        pl: ["Jeden profil dziecka", "15 minut dziennie: stały limit", "Wszystkie {games}: {topics} — matematyka, język, logika, geografia i inne", "Bez kłótni o czas: gra sama się żegna", "Bez reklam i przegranych", "Kosmiczna przygoda z nagrodami"],
      }),
    },
    // The free plan is a subscription of a price of nothing (monthly), so an account's plan is Stripe's (`SubscriptionService`).
    prices: 'free',
    periods: ['month'],
    lookup: 'free',
  },
  {
    id: 'pulsar_basic',
    name: 'Pulsar Kids Basic',
    description: 'Every learning game for one child, up to 15 minutes a day.',
    features: ['One child profile', 'Up to 15 minutes of play a day', 'Every game and every step of the path', 'No ads and no losing'],
    metadata: {
      app: 'pulsar-kids',
      kind: 'paid',
      tier: 'basic',
      order: '2',
      ...perLang('name', { uk: 'Базовий', en: 'Basic', pl: 'Podstawowy' }),
      ...perLang('tagline', { uk: 'Усі ігри для однієї дитини, потроху щодня.', en: 'Every game for one child, a little every day.', pl: 'Wszystkie gry dla jednego dziecka, po trochu każdego dnia.' }),
      ...featureKeys({
        uk: ['Один профіль дитини', '15 хвилин на день: ліміт задано планом', 'Усі {games}: {topics} — математика, мова, логіка, географія та інші', 'Без суперечок про час: гра сама прощається', 'Без реклами й програшів', 'Космічна пригода з нагородами'],
        en: ['One child profile', '15 minutes a day: a fixed limit', 'All {games}: {topics} — math, language, logic, geography and more', 'No bedtime battles: the game says goodbye itself', 'No ads, no losing', 'A space adventure with rewards'],
        pl: ['Jeden profil dziecka', '15 minut dziennie: stały limit', 'Wszystkie {games}: {topics} — matematyka, język, logika, geografia i inne', 'Bez kłótni o czas: gra sama się żegna', 'Bez reklam i przegranych', 'Kosmiczna przygoda z nagrodami'],
      }),
    },
    prices: 'basic',
    lookup: 'basic',
  },
  {
    id: 'pulsar_max',
    name: 'Pulsar Kids Max',
    description: 'Everything, for ever. Given by the owner only.',
    features: [],
    metadata: { app: 'pulsar-kids', kind: 'admin_only', admin_only: 'true', tier: 'max', order: '4', ...perLang('name', { uk: 'Максимальний', en: 'Max', pl: 'Maksymalny' }) },
    prices: 'free',
    periods: ['month'],
    lookup: 'max',
  },
  {
    id: 'pulsar_family',
    name: 'Pulsar Kids Family',
    description: 'Learning games for kids 4–10 with no 15-minute daily cap; the parents set the time. Three children included.',
    features: ['No 15-minute cap: you decide how long they play', '3 kids included; add more any time', 'A weekly letter about your child’s progress', 'Every game and every step of the path', 'All original themes', 'You choose where each game starts'],
    metadata: {
      app: 'pulsar-kids',
      kind: 'paid',
      tier: 'family',
      order: '3',
      trial_days: '7',
      // A new monthly subscription starts with the first month −30 % (the coupon below); `intro_coupon_year` would do the same for the year.
      intro_coupon_month: 'FIRST_MONTH_30',
      // The season's start discounts, used only while the showcase offers the period as `promo` (`/admin/showcase`):
      // Black Friday — the first month −50 %, the first year −35 %.
      promo_coupon_month: 'BF_MONTH_50',
      promo_coupon_year: 'BF_YEAR_35',
      // Offered once to a family about to cancel, instead of cancelling (`SubscriptionService.takeRetention`): the next
      // payment −30 %, month or year (the owner, 2026-11-26; until then −25 % / −20 %).
      retention_coupon_month: 'RETENTION_30_ONCE',
      retention_coupon_year: 'RETENTION_30_ONCE',
      ...perLang('name', { uk: 'Сімейний', en: 'Family', pl: 'Rodzinny' }),
      ...perLang('tagline', { uk: 'Для сімей, у яких гра стала щоденною звичкою.', en: 'For families where the game has become a daily habit.', pl: 'Dla rodzin, w których gra stała się codziennym nawykiem.' }),
      ...perLang('badge', { uk: 'Для всієї сім’ї', en: 'For the whole family', pl: 'Dla całej rodziny' }),
      ...featureKeys({
        uk: ["Час гри задаєте ви: без межі у 15 хвилин", "3 дитини в пакеті: можна додати ще", "Усі {games}: {topics} — математика, мова, логіка, географія та інші", "Без суперечок про час: гра сама прощається", "Без реклами й програшів", "Видно прогрес: кабінет і лист щотижня", "Космічна пригода з нагородами", "Усі власні теми: ферма, кубики, крижана казка, блоки", "Початковий рівень кожної гри обираєте ви", "Сімейні цілі: нагороди для всіх дітей"],
        en: ["You set the play time: no 15-minute cap", "3 kids included: add more any time", "All {games}: {topics} — math, language, logic, geography and more", "No bedtime battles: the game says goodbye itself", "No ads, no losing", "Progress you can see: your area and a weekly letter", "A space adventure with rewards", "All original themes: farm, bricks, ice tale, blocks", "You choose where each game starts", "Family goals: rewards for all your kids"],
        pl: ["Czas gry ustawiasz Ty: bez limitu 15 minut", "3 dzieci w pakiecie: można dodać więcej", "Wszystkie {games}: {topics} — matematyka, język, logika, geografia i inne", "Bez kłótni o czas: gra sama się żegna", "Bez reklam i przegranych", "Widać postępy: panel i list co tydzień", "Kosmiczna przygoda z nagrodami", "Wszystkie motywy: farma, klocki, lodowa baśń, bloki", "Poziom początkowy każdej gry wybierasz Ty", "Rodzinne cele: nagrody dla wszystkich dzieci"],
      }),
    },
    prices: 'plan',
    lookup: 'family',
  },
  {
    id: 'pulsar_extra_child',
    name: 'Pulsar Kids Family — extra child',
    description: 'One more child in Family, beyond the two included.',
    features: [],
    metadata: { app: 'pulsar-kids', kind: 'extra_child', order: '5', plan: 'pulsar_family' },
    prices: 'extraChild',
    lookup: 'extra_child',
  },
];

const COUPONS = [
  // Offered to a family about to cancel (`retention_coupon_<period>` of Family): the next invoice only, −30 % (the
  // owner, 2026-11-26). The two before it stay in Stripe (a coupon is never changed), offered no more.
  { id: 'RETENTION_30_ONCE', name: 'Stay: next payment −30%', percent_off: 30, duration: 'once', metadata: { app: 'pulsar-kids' } },
  { id: 'RETENTION_25_ONCE', name: 'Stay: next month −25% (old, not offered)', percent_off: 25, duration: 'once', metadata: { app: 'pulsar-kids' } },
  { id: 'RETENTION_20_ONCE', name: 'Stay: next year −20% (old, not offered)', percent_off: 20, duration: 'once', metadata: { app: 'pulsar-kids' } },
  { id: 'RETENTION_70_1M', name: 'Retention: −70% for 1 month (unused)', percent_off: 70, duration: 'repeating', duration_in_months: 1 },
  // The owner's codes `FREE-…` and partners' «free for ever» codes: Family for nothing, each use counted by Stripe.
  { id: 'FREE_100_FOREVER', name: 'Free: Family at no cost', percent_off: 100, duration: 'forever' },
  // The founders — every account made before paying was first switched on (`SubscriptionService.grantFounders`).
  { id: 'FOUNDER_100_FOREVER', name: 'Founder: Family at no cost', percent_off: 100, duration: 'forever' },
  // The start discount of a monthly subscription (`intro_coupon_month` of Family). One month from the start of the
  // subscription — after the 7-day trial it takes 30 % off the first monthly charge.
  { id: 'FIRST_MONTH_30', name: 'First month −30%', percent_off: 30, duration: 'repeating', duration_in_months: 1 },
  // Black Friday (`promo_coupon_<period>` of Family, the showcase's `promo`). The month as FIRST_MONTH_30: one month from
  // the start, so after the trial it takes half off the first monthly charge; the year `once` — its first yearly charge.
  { id: 'BF_MONTH_50', name: 'Black Friday: 50% off first month', percent_off: 50, duration: 'repeating', duration_in_months: 1, metadata: { app: 'pulsar-kids' } },
  // The personal codes of the engagement letters (`EngagementPerksService.COUPONS`): the first monthly and the first yearly
  // charge, the trial's 0 skipped. ENGAGEMENT_YEAR_20 stays in Stripe (a coupon is never changed), no code is made of it.
  { id: 'ENGAGEMENT_MONTH_40', name: 'Welcome: 40% off first month', percent_off: 40, duration: 'repeating', duration_in_months: 1, metadata: { app: 'pulsar-kids' } },
  { id: 'ENGAGEMENT_YEAR_30', name: 'Welcome: 30% off first year', percent_off: 30, duration: 'once', metadata: { app: 'pulsar-kids' } },
  { id: 'ENGAGEMENT_YEAR_20', name: 'Welcome: 20% off first year', percent_off: 20, duration: 'once', metadata: { app: 'pulsar-kids' } },
  { id: 'BF_YEAR_35', name: 'Black Friday: 35% off first year', percent_off: 35, duration: 'once', metadata: { app: 'pulsar-kids' } },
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
  } else {
    // A coupon key the seed has and Stripe does not yet (a new start discount of a plan) is added; nothing else is
    // touched — the owner edits the words in the Dashboard, and a line taken away there stays away.
    const missing = Object.fromEntries(Object.entries(metadata).filter(([key]) => /_coupon_/.test(key) && !(key in (found.metadata ?? {}))));
    if (Object.keys(missing).length) {
      await stripe('POST', `/products/${id}`, { metadata: missing });
      console.log(`~ product ${id} (+ ${Object.keys(missing).join(', ')})`);
    } else console.log(`✓ product ${id}`);
  }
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

/** The default customer portal: change the card, see invoices — no cancelling (the cabinet's) and no plan switching. */
async function ensurePortal() {
  const features = {
    customer_update: { enabled: true, allowed_updates: { 0: 'email', 1: 'address' } },
    invoice_history: { enabled: true },
    payment_method_update: { enabled: true },
    // Cancelling is the cabinet's (the owner, 2026-11-25): at once, with a reason and an offer to stay first
    // (`ChangePlanDialog`, `SubscriptionService.cancelNow`) — never Stripe's «at the end of the period» here.
    subscription_cancel: { enabled: false },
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

/** The endpoint the API takes Stripe's events at. Its secret is shown by Stripe only when it is made. */
async function ensureWebhook() {
  const { data } = await stripe('GET', '/webhook_endpoints?limit=100');
  const found = data.find((endpoint) => endpoint.url === WEBHOOK_URL);
  if (found && !ROTATE_WEBHOOK) {
    const missing = WEBHOOK_EVENTS.filter((event) => !found.enabled_events.includes(event) && !found.enabled_events.includes('*'));
    if (missing.length) {
      await stripe('POST', `/webhook_endpoints/${found.id}`, { enabled_events: [...new Set([...found.enabled_events, ...missing])] });
      console.log(`~ webhook ${found.id} (+ ${missing.join(', ')})`);
    } else console.log(`✓ webhook ${found.id} → ${WEBHOOK_URL}`);
    return;
  }
  const made = await stripe('POST', '/webhook_endpoints', { url: WEBHOOK_URL, enabled_events: WEBHOOK_EVENTS, api_version: VERSION, description: 'Pulsar Kids API' });
  console.log(`+ webhook ${made.id} → ${WEBHOOK_URL}`);
  // The old endpoint goes only once the new one exists: a secret nobody has is of no use.
  if (found) {
    await stripe('DELETE', `/webhook_endpoints/${found.id}`);
    console.log(`- webhook ${found.id} (replaced)`);
  }
  const name = LIVE ? 'STRIPE_LIVE_WEBHOOK_SECRET' : 'STRIPE_WEBHOOK_SECRET';
  if (SECRET_TO) {
    writeEnv(SECRET_TO, name, made.secret);
    console.log(`  ${name} written into ${SECRET_TO} — upload it: scripts/deploy.sh <env> env`);
  } else {
    console.log(`\n  ${name}=${made.secret}`);
    console.log('  ↑ Stripe shows this secret only now: put it into ../.secrets/aws/api.env (or api.dev.env), then scripts/deploy.sh <env> env.\n');
  }
}

/** Sets `name=value` in an env file: replaces the line that has it (empty or not), or appends one. */
function writeEnv(file, name, value) {
  const lines = readFileSync(file, 'utf8').split('\n');
  const at = lines.findIndex((line) => line.startsWith(`${name}=`));
  if (at >= 0) lines[at] = `${name}=${value}`;
  else lines.splice(lines.at(-1) === '' ? lines.length - 1 : lines.length, 0, `${name}=${value}`);
  writeFileSync(file, lines.join('\n'));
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
if (LIVE) {
  // Production's catalogue is the sandbox's, carried over by scripts/stripe-promote.mjs after the owner's approval.
  console.log('Production: the catalogue is not written here — make the change in the sandbox, then node scripts/stripe-promote.mjs.\n');
} else {
  for (const product of PRODUCTS) await ensureProduct(product);
  for (const product of PRODUCTS.filter((p) => p.prices)) for (const region of Object.keys(REGIONS)) for (const period of product.periods ?? ['year', 'month']) await ensurePrice(product, region, period);
  for (const coupon of COUPONS) await ensureCoupon(coupon);
  await ensurePortal();
}
await ensureWebhook();
await ensureDomains();
console.log('\nBy hand in the Dashboard (see docs/architecture/api-code-implementation/billing.md): the retention coupon in the customer portal, and the retry schedule of failed payments.');
