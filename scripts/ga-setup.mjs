#!/usr/bin/env node
//
// Sets up the Google Analytics 4 property of Pulsar Kids for what the site and
// the game count (docs/architecture/website-code-implementation/analytics.md) — through Google's Analytics Admin API:
//
//   custom dimensions  one per detail an event carries (packages/analytics/src/events.ts
//                      → AnalyticsParam), event-scoped, so reports can be split by game,
//                      galaxy, portal, trial…
//   key events         the steps that lead to money — trial_click (the site's button to the
//                      sign-up), sign_up, begin_checkout, purchase; GA4's own lead events
//                      (qualify_lead, close_convert_lead) are removed
//   data retention     14 months (the longest GA4 keeps event data on the free plan)
//
// Run again it changes nothing that is already there. It does NOT make the property, the
// web stream or the Measurement Protocol secret — those are clicked in the GA interface
// once (docs/architecture/website-code-implementation/analytics.md, «Налаштування в Google»), because Google asks the owner to
// accept its terms there.
//
// Credentials: Application Default Credentials of an account that is an Editor of the
// property — once, on this machine:
//
//   gcloud auth application-default login \
//     --scopes=https://www.googleapis.com/auth/analytics.edit,https://www.googleapis.com/auth/analytics.readonly,https://www.googleapis.com/auth/cloud-platform
//   gcloud auth application-default set-quota-project <your-gcp-project>
//
// (the Google Cloud project must have «Google Analytics Admin API» enabled).
//
//   GA_PROPERTY_ID=123456789 node scripts/ga-setup.mjs            # what is missing
//   GA_PROPERTY_ID=123456789 node scripts/ga-setup.mjs --dry-run  # only says what it would do

import { execFileSync } from 'node:child_process';

const API = 'https://analyticsadmin.googleapis.com/v1beta';
const DRY = process.argv.includes('--dry-run');
const PROPERTY = (process.env.GA_PROPERTY_ID ?? '').replace(/^properties\//, '');

if (!/^\d+$/.test(PROPERTY)) {
  console.error('GA_PROPERTY_ID is not set: the number of the property (Admin → Property details → Property ID).');
  process.exit(1);
}

/** The details of `AnalyticsParam` — what each is, for the person reading a report. GA4 refuses punctuation (`,`, `%`…) in a name. */
const DIMENSIONS = [
  ['lang', 'Мова', 'The language of the screen'],
  ['portal', 'Портал', 'kid (play.), parent (parents.) or dev'],
  ['trial', 'Пробна гра', '1 while the trial game is played'],
  ['via', 'Шлях у пробну гру', 'trial: link, site or page; first_game_launch: wizard or email'],
  ['link', 'Посилання власника', 'The code of the owner’s link (?l=)'],
  ['galaxy', 'Галактика', 'A galaxy of games (math, geography…)'],
  ['game', 'Гра', 'A game: <galaxy>:<game>'],
  ['page_path', 'Екран гри', 'The path of a screen of the game or a page of the site'],
  ['label', 'Clicked text', 'What a pressed link or button on the site says'],
  ['target', 'Link target', 'Where a pressed link leads: a path or another site'],
  ['section', 'Page section', 'The part of the site page: about, games, faq, header…'],
  ['percent', 'Scroll percent', 'How far the site page was scrolled: 25, 50, 75, 90'],
  ['method', 'Sign up method', 'sign_up: auth0 or email'],
  ['children', 'Children in account', 'child_created: how many children the account has now'],
  ['plan', 'Plan', 'basic or family'],
  ['period', 'Plan period', 'month or year'],
  ['reason', 'Reason', 'paywall_view: why the plans opened; subscription_cancelled: why Family ended; child_wizard_open: auto, link or add; activation_email_sent: the letter'],
  ['step', 'Wizard step', 'child_wizard_step and child_wizard_later: 1, 2, 3 or done'],
];
// `currency` and `value` are GA4's own; `source`, `medium`, `campaign` of `campaign_details` set the session's source.

/** The steps that lead to money (docs/specs/features/funnel-events.feature). `purchase` is GA4's own and always key. */
const KEY_EVENTS = ['trial_click', 'sign_up', 'child_created', 'first_game_launch', 'begin_checkout', 'purchase'];
/** Key events no longer wanted: GA4's lead-form suggestions, never sent by us. */
const NOT_KEY_EVENTS = ['qualify_lead', 'close_convert_lead'];

function token() {
  return execFileSync('gcloud', ['auth', 'application-default', 'print-access-token'], { encoding: 'utf8' }).trim();
}

function quotaProject() {
  try {
    return execFileSync('gcloud', ['config', 'get-value', 'project'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return '';
  }
}

const auth = token();
const project = process.env.GOOGLE_CLOUD_PROJECT ?? quotaProject();

async function call(method, path, body) {
  const res = await fetch(`${API}/${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${auth}`,
      'Content-Type': 'application/json',
      ...(project ? { 'x-goog-user-project': project } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  const json = text ? JSON.parse(text) : {};
  if (!res.ok) throw new Error(`${method} ${path}: ${res.status} ${json.error?.message ?? text}`);
  return json;
}

async function list(path, field) {
  const items = [];
  let page = '';
  do {
    const json = await call('GET', `${path}?pageSize=200${page ? `&pageToken=${page}` : ''}`);
    items.push(...(json[field] ?? []));
    page = json.nextPageToken ?? '';
  } while (page);
  return items;
}

const property = `properties/${PROPERTY}`;
console.log(`${property}${DRY ? ' (dry run)' : ''}`);

const dimensions = new Set((await list(`${property}/customDimensions`, 'customDimensions')).map((d) => d.parameterName));
for (const [parameterName, displayName, description] of DIMENSIONS) {
  if (dimensions.has(parameterName)) {
    console.log(`  = dimension ${parameterName}`);
    continue;
  }
  if (!DRY) await call('POST', `${property}/customDimensions`, { parameterName, displayName, description, scope: 'EVENT' });
  console.log(`  + dimension ${parameterName} («${displayName}»)`);
}

const keyEventList = await list(`${property}/keyEvents`, 'keyEvents');
const keyEvents = new Set(keyEventList.map((e) => e.eventName));
for (const event of keyEventList.filter((e) => NOT_KEY_EVENTS.includes(e.eventName) && e.deletable !== false)) {
  if (!DRY) await call('DELETE', event.name);
  console.log(`  - key event ${event.eventName}`);
}
for (const eventName of KEY_EVENTS) {
  if (keyEvents.has(eventName)) {
    console.log(`  = key event ${eventName}`);
    continue;
  }
  if (!DRY) await call('POST', `${property}/keyEvents`, { eventName, countingMethod: 'ONCE_PER_EVENT' });
  console.log(`  + key event ${eventName}`);
}

const retention = await call('GET', `${property}/dataRetentionSettings`);
if (retention.eventDataRetention === 'FOURTEEN_MONTHS') console.log('  = data retention 14 months');
else {
  if (!DRY) {
    await call('PATCH', `${property}/dataRetentionSettings?updateMask=eventDataRetention`, { eventDataRetention: 'FOURTEEN_MONTHS' });
  }
  console.log(`  + data retention ${retention.eventDataRetention ?? '?'} → 14 months`);
}

console.log('Done.');
