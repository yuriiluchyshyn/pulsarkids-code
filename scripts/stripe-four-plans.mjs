#!/usr/bin/env node
//
// The move from two plans to four (docs/specs/features/four-plans.feature): free, basic, family, max.
//
//   node scripts/stripe-four-plans.mjs prepare [--apply]          the SANDBOX only: the products and prices of the four plans
//   node scripts/stripe-four-plans.mjs migrate [--apply]          the sandbox: every subscription moves to its new product
//   node scripts/stripe-four-plans.mjs migrate --live [--apply]   production: only after the owner's «yes» to the dry run
//
// `prepare` copies the texts and amounts Stripe has now (so an edit made in the Dashboard is kept): pulsar_basic →
// pulsar_free, pulsar_family_pro → pulsar_family; makes pulsar_max; then turns pulsar_basic into the paid Basic.
// The catalogue reaches production by stripe-promote.mjs; run it there first with `--without pulsar_basic`, migrate, and
// only then without the flag (stripe-promote.mjs refuses while a live subscription still stands on Basic's price of 0).
//
// `migrate` changes a subscription's price and nothing else (proration_behavior none): the next payment's sum and day, the
// extra children, the discounts, the trial and a cancelling set are read before and after, and the first difference stops
// the run. The one exception is a family on an old price: it moves to the plan's price from its next payment — the dry run
// says «PRICE CHANGES», and the family must have been told (UOKiK: no raise without the customer's active consent). A coupon 100 % off for ever becomes Max. Run again, it finds nothing to do. An account with no subscription is
// given the free plan by the API on its next visit.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const API = 'https://api.stripe.com/v1';
const VERSION = '2026-08-26.dahlia';
const [command] = process.argv.slice(2);
const APPLY = process.argv.includes('--apply');
const LIVE = process.argv.includes('--live');
if (!['prepare', 'migrate'].includes(command)) throw new Error('prepare | migrate');
if (command === 'prepare' && LIVE) throw new Error('prepare is for the sandbox; production gets the catalogue from stripe-promote.mjs');

function secretKey(name) {
  if (process.env[name]) return process.env[name].trim();
  const file = fileURLToPath(new URL('../game/.env.local', import.meta.url));
  const line = readFileSync(file, 'utf8').split('\n').find((l) => l.startsWith(`${name}=`));
  if (!line) throw new Error(`${name} is neither in the environment nor in game/.env.local`);
  return line.slice(name.length + 1).trim().replace(/^["']|["']$/g, '');
}
const KEY = secretKey(LIVE ? 'STRIPE_LIVE_SECRET_KEY' : 'STRIPE_SECRET_KEY');
if (/_live_/.test(KEY) !== LIVE) throw new Error('The key is of the other side of Stripe.');

function form(body, prefix = '', out = new URLSearchParams()) {
  for (const [name, value] of Object.entries(body)) {
    if (value === undefined) continue;
    const key = prefix ? `${prefix}[${name}]` : name;
    if (value !== null && typeof value === 'object') form(value, key, out);
    else out.append(key, value === null ? '' : String(value));
  }
  return out;
}
async function stripe(method, path, body) {
  const response = await fetch(`${API}${path}`, {
    method,
    headers: { Authorization: `Bearer ${KEY}`, 'Stripe-Version': VERSION, ...(body ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {}) },
    body: body ? form(body) : undefined,
  });
  const json = await response.json();
  if (!response.ok) throw Object.assign(new Error(`${method} ${path}: ${json.error?.message ?? response.status}`), { status: response.status });
  return json;
}
async function all(path) {
  const out = [];
  for (let after = null; ; ) {
    const page = await stripe('GET', `${path}${path.includes('?') ? '&' : '?'}limit=100${after ? `&starting_after=${after}` : ''}`);
    out.push(...page.data);
    if (!page.has_more) return out;
    after = page.data.at(-1).id;
  }
}
const productOf = (price) => (typeof price.product === 'string' ? price.product : price.product.id);

// ---- prepare ------------------------------------------------------------------

/** Basic's amounts (the owner's document, §5), minor units. */
const BASIC = {
  UA: { month: 4900, year: 49000 }, PL: { month: 1199, year: 11999 }, US: { month: 299, year: 2999 },
  EU: { month: 299, year: 2999 }, CA: { month: 399, year: 3999 },
};
const PERIOD_NAME = { month: 'monthly', year: 'yearly' };
const lines = (byLang) => Object.fromEntries(Object.entries(byLang).flatMap(([lang, list]) => list.map((line, i) => [`feature_${i + 1}_${lang}`, line])));
const names = (prefix, byLang) => Object.fromEntries(Object.entries(byLang).map(([lang, text]) => [`${prefix}_${lang}`, text]));

const BASIC_TEXTS = {
  ...names('name', { uk: 'Базовий', en: 'Basic', pl: 'Podstawowy' }),
  ...names('tagline', { uk: 'Усі ігри для однієї дитини, потроху щодня.', en: 'Every game for one child, a little every day.', pl: 'Wszystkie gry dla jednego dziecka, po trochu każdego dnia.' }),
  ...lines({
    uk: ['Один профіль дитини', '15 хвилин на день: ліміт задано планом', 'Усі {games}: {topics} — математика, мова, логіка, географія та інші', 'Без суперечок про час: гра сама прощається', 'Без реклами й програшів', 'Космічна пригода з нагородами'],
    en: ['One child profile', '15 minutes a day: a fixed limit', 'All {games}: {topics} — math, language, logic, geography and more', 'No bedtime battles: the game says goodbye itself', 'No ads, no losing', 'A space adventure with rewards'],
    pl: ['Jeden profil dziecka', '15 minut dziennie: stały limit', 'Wszystkie {games}: {topics} — matematyka, język, logika, geografia i inne', 'Bez kłótni o czas: gra sama się żegna', 'Bez reklam i przegranych', 'Kosmiczna przygoda z nagrodami'],
  }),
};
/** What the family plan said of difficulty, and what there is: the parents move a game's starting step. */
const LEVEL_LINE = { uk: 'Початковий рівень кожної гри обираєте ви', en: 'You choose where each game starts', pl: 'Poziom początkowy każdej gry wybierasz Ty' };
const DIFFICULTY = /Складність під вік|Difficulty matched|Poziom dopasowany/;

async function prepare() {
  const todo = [];
  const step = (text, run) => todo.push({ text, run });
  const products = new Map((await all('/products')).map((p) => [p.id, p]));
  const prices = await all('/prices?active=true&type=recurring');
  const was = products.get('pulsar_basic');
  const family = products.get('pulsar_family_pro');
  if (!was || !family) throw new Error('pulsar_basic or pulsar_family_pro is not in the sandbox');
  const features = (product) => (product.marketing_features ?? []).map((f) => ({ name: f.name }));
  /** Numbers that are our database's now (`wk_plans`) do not go along. */
  const without = (meta, ...keys) => Object.fromEntries(Object.entries(meta).filter(([key]) => !keys.includes(key)));

  const addPrice = (product, region, period, amount, lookup, like) => {
    const there = prices.find((p) => productOf(p) === product && p.lookup_key === lookup && p.unit_amount === amount && p.recurring.interval === period);
    if (there) return;
    step(`+ price ${lookup}  ${amount / 100} ${like.currency.toUpperCase()} / ${period}`, () => stripe('POST', '/prices', {
      product, currency: like.currency, unit_amount: amount, recurring: { interval: period }, lookup_key: lookup, transfer_lookup_key: true,
      tax_behavior: like.tax_behavior === 'unspecified' ? 'inclusive' : like.tax_behavior, metadata: like.metadata, nickname: `${product} — ${region}, ${PERIOD_NAME[period]}`,
    }));
  };
  const regional = (product) => prices.filter((p) => productOf(p) === product && p.metadata?.region);

  // The free plan: the texts and the price of 0 the old Basic had.
  const zeros = regional('pulsar_basic').filter((p) => p.unit_amount === 0);
  const freeZeros = zeros.length ? zeros : regional('pulsar_free');
  if (!products.has('pulsar_free')) {
    step('+ product pulsar_free', () => stripe('POST', '/products', {
      id: 'pulsar_free', name: 'Pulsar Kids Free', description: was.description ?? '', marketing_features: features(was),
      metadata: { ...without(was.metadata, 'daily_minutes', 'children_included'), kind: 'free', tier: 'free', order: '1', demo_days: '7', demo_plan: 'basic', ...names('name', { uk: 'Безкоштовний', en: 'Free', pl: 'Darmowy' }) },
    }));
  }
  for (const zero of freeZeros) addPrice('pulsar_free', zero.metadata.region, 'month', 0, `free_${zero.metadata.region.toLowerCase()}_monthly`, zero);

  // Family: as it is, under its own id.
  if (!products.has('pulsar_family')) {
    const meta = without(family.metadata, 'children_included');
    for (const [key, value] of Object.entries(meta)) {
      const lang = /^feature_\d+_(\w\w)$/.exec(key)?.[1];
      if (lang && DIFFICULTY.test(value)) meta[key] = LEVEL_LINE[lang];
    }
    step('+ product pulsar_family', () => stripe('POST', '/products', {
      id: 'pulsar_family', name: family.name, description: family.description ?? '', marketing_features: features(family), metadata: { ...meta, kind: 'paid', tier: 'family', order: '3' },
    }));
  }
  for (const price of regional('pulsar_family_pro')) addPrice('pulsar_family', price.metadata.region, price.recurring.interval, price.unit_amount, `family_${price.metadata.region.toLowerCase()}_${PERIOD_NAME[price.recurring.interval]}`, price);
  if (products.get('pulsar_extra_child')?.metadata.plan !== 'pulsar_family') step('~ product pulsar_extra_child: adds to pulsar_family', () => stripe('POST', '/products/pulsar_extra_child', { metadata: { plan: 'pulsar_family' } }));

  // Max: a price of nothing, only the owner gives it.
  if (!products.has('pulsar_max')) {
    step('+ product pulsar_max', () => stripe('POST', '/products', {
      id: 'pulsar_max', name: 'Pulsar Kids Max', description: 'Everything, for ever. Given by the owner only.',
      metadata: { app: 'pulsar-kids', kind: 'admin_only', admin_only: 'true', tier: 'max', order: '4', ...names('name', { uk: 'Максимальний', en: 'Max', pl: 'Maksymalny' }) },
    }));
  }
  for (const zero of freeZeros) addPrice('pulsar_max', zero.metadata.region, 'month', 0, `max_${zero.metadata.region.toLowerCase()}_monthly`, zero);

  // Basic becomes paid.
  if (was.metadata.tier !== 'basic') {
    const cleared = Object.fromEntries(Object.keys(was.metadata).map((key) => [key, '']));
    step('~ product pulsar_basic: the paid Basic', () => stripe('POST', '/products/pulsar_basic', {
      name: 'Pulsar Kids Basic', description: 'Every learning game for one child, up to 15 minutes a day.',
      metadata: { ...cleared, app: 'pulsar-kids', kind: 'paid', tier: 'basic', order: '2', ...BASIC_TEXTS },
    }));
  }
  for (const like of freeZeros) {
    const amounts = BASIC[like.metadata.region];
    if (!amounts) throw new Error(`no amounts of Basic for the region ${like.metadata.region}`);
    for (const period of ['month', 'year']) addPrice('pulsar_basic', like.metadata.region, period, amounts[period], `basic_${like.metadata.region.toLowerCase()}_${PERIOD_NAME[period]}`, like);
  }
  for (const zero of zeros) step(`- price ${zero.id} (0 ${zero.currency.toUpperCase()} of the old Basic): archived`, () => stripe('POST', `/prices/${zero.id}`, { active: false }));
  return todo;
}

// ---- migrate ------------------------------------------------------------------

const EXPAND = 'expand[]=data.discounts.source.coupon';
const OVER = new Set(['canceled', 'incomplete_expired', 'incomplete']);
const forever = (sub) => (sub.discounts ?? []).some((d) => d.source?.coupon?.percent_off === 100 && d.source.coupon.duration === 'forever');

/** What a family must not notice changing. */
async function seen(id) {
  const sub = await stripe('GET', `/subscriptions/${id}?expand[]=discounts`);
  let next = null;
  if (!sub.cancel_at_period_end && ['active', 'trialing'].includes(sub.status)) {
    try {
      const preview = await stripe('POST', '/invoices/create_preview', { subscription: id, customer: sub.customer });
      next = { total: preview.total, due: preview.amount_due, at: preview.next_payment_attempt ?? preview.period_end };
    } catch (error) {
      // A trial with no card pauses at its end: there is no next invoice to preview, `lines` and `trialEnd` are what is compared.
      if (sub.status !== 'trialing' || sub.trial_settings?.end_behavior?.missing_payment_method !== 'pause' || !/will pause at the end of the trial/.test(error.message)) throw error;
      next = 'pauses';
    }
  }
  return JSON.stringify({
    lines: sub.items.data.map((i) => [i.price.unit_amount, i.price.currency, i.price.recurring.interval, i.price.recurring.interval_count, i.quantity].join(' ')).sort(),
    trialEnd: sub.trial_settings?.end_behavior?.missing_payment_method ?? null,
    status: sub.status, trial: sub.trial_end, cancel: sub.cancel_at_period_end, cancelAt: sub.cancel_at,
    ends: sub.items.data.map((i) => i.current_period_end), places: sub.items.data.reduce((n, i) => n + i.quantity, 0),
    discounts: (sub.discounts ?? []).map((d) => d.source?.coupon?.id ?? d.source?.coupon ?? d.id).sort(), next,
  });
}

async function migrate() {
  const todo = [];
  const prices = await all('/prices?active=true&type=recurring');
  const target = (product, like, period) => prices.find((p) => productOf(p) === product && p.recurring.interval === period && p.metadata?.region === like.metadata?.region);
  // Archived prices still carry their region, so a subscription standing on one is found too.
  const counts = { free: 0, family: 0, max: 0 };
  for (const status of ['active', 'trialing', 'past_due', 'unpaid', 'paused']) {
    for (const sub of await all(`/subscriptions?status=${status}&${EXPAND}`)) {
      if (OVER.has(sub.status)) continue;
      const basic = sub.items.data.find((i) => productOf(i.price) === 'pulsar_basic' && i.price.unit_amount === 0);
      const family = sub.items.data.find((i) => productOf(i.price) === 'pulsar_family_pro');
      const anyFamily = family ?? sub.items.data.find((i) => productOf(i.price) === 'pulsar_family');
      const others = sub.items.data.filter((i) => i !== anyFamily);
      if (basic) {
        const price = target('pulsar_free', basic.price, 'month');
        if (!price) throw new Error(`no price of pulsar_free for ${basic.price.metadata?.region} (${sub.id})`);
        counts.free += 1;
        todo.push({ text: `${sub.id}  Basic (0) → free`, run: () => change(sub.id, [{ id: basic.id, price: price.id }], {}) });
      } else if (anyFamily && forever(sub)) {
        const price = target('pulsar_max', anyFamily.price, 'month');
        if (!price) throw new Error(`no price of pulsar_max for ${anyFamily.price.metadata?.region} (${sub.id})`);
        counts.max += 1;
        todo.push({ text: `${sub.id}  gift → max`, run: () => toMax(sub, anyFamily, others, price) });
      } else if (family) {
        const price = target('pulsar_family', family.price, family.price.recurring.interval);
        if (!price) throw new Error(`no price of pulsar_family for ${family.price.metadata?.region} (${sub.id})`);
        if (price.unit_amount !== family.price.unit_amount || price.currency !== family.price.currency) {
          if (price.currency !== family.price.currency) throw new Error(`${sub.id} pays in ${family.price.currency}, the plan of its region is in ${price.currency}`);
          counts.family += 1;
          todo.push({ text: `${sub.id}  PRICE CHANGES from the next payment: ${family.price.unit_amount / 100} → ${price.unit_amount / 100} ${price.currency} / ${family.price.recurring.interval}`, run: () => stripe('POST', `/subscriptions/${sub.id}`, { items: [{ id: family.id, price: price.id }], proration_behavior: 'none' }) });
          continue;
        }
        counts.family += 1;
        todo.push({ text: `${sub.id}  Family ${family.price.unit_amount / 100} ${family.price.currency} / ${family.price.recurring.interval} (${sub.status})`, run: () => change(sub.id, [{ id: family.id, price: price.id }], {}) });
      }
    }
  }
  console.log(`free ${counts.free} · family ${counts.family} · max ${counts.max}`);
  return todo;
}

async function change(id, items, more) {
  const before = await seen(id);
  await stripe('POST', `/subscriptions/${id}`, { items, proration_behavior: 'none', ...more });
  const after = await seen(id);
  if (before !== after) throw new Error(`${id} is not as it was — STOPPED.\n  before ${before}\n  after  ${after}`);
}

/** A gift: nothing is paid before or after (Max has room for any number of children, so lines for extra ones go), so a new subscription of 0 takes its place (the year and the month differ). */
async function toMax(sub, item, others, price) {
  await stripe('POST', `/subscriptions/${sub.id}`, {
    items: [{ id: item.id, price: price.id }, ...others.map((other) => ({ id: other.id, deleted: true }))], discounts: '', proration_behavior: 'none', cancel_at_period_end: false,
  });
  const invoice = await stripe('POST', '/invoices/create_preview', { subscription: sub.id, customer: sub.customer });
  if (invoice.total !== 0) throw new Error(`${sub.id}: Max would charge ${invoice.total} — STOPPED`);
}

// ---- doing it -----------------------------------------------------------------

const todo = await (command === 'prepare' ? prepare() : migrate());
if (todo.length === 0) {
  console.log('Nothing to do.');
  process.exit(0);
}
console.log(`\n${LIVE ? 'PRODUCTION' : 'Sandbox'} — ${APPLY ? 'doing' : 'would do'} (${todo.length}):`);
for (const { text } of todo.slice(0, 80)) console.log(`  ${text}`);
if (todo.length > 80) console.log(`  … and ${todo.length - 80} more`);
if (!APPLY) {
  console.log('\nDRY RUN — nothing was changed.');
  process.exit(0);
}
for (const { text, run } of todo) {
  await run();
  console.log(`  ✓ ${text}`);
}
