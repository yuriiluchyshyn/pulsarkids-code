#!/usr/bin/env node
//
// Sets up the Google Analytics 4 property of Pulsar Kids for what the site and
// the game count (docs/architecture/website-code-implementation/analytics.md) — through Google's Analytics Admin API:
//
//   custom dimensions  one per detail an event carries (packages/analytics/src/events.ts
//                      → AnalyticsParam), event-scoped, so reports can be split by game,
//                      galaxy, portal, trial…
//   key events         the steps of the trial game (trial_click, trial_start, trial_end,
//                      trial_signup) — what the funnel is measured by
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

/** The details of `AnalyticsParam` — what each is, for the person reading a report. */
const DIMENSIONS = [
  ['lang', 'Мова', 'The language of the screen'],
  ['portal', 'Портал', 'kid (play.), parent (parents.) or dev'],
  ['trial', 'Пробна гра', '1 while the trial game is played'],
  ['via', 'Шлях у пробну гру', 'link, site or page'],
  ['link', 'Посилання власника', 'The code of the owner’s link (?l=)'],
  ['galaxy', 'Галактика', 'A galaxy of games (math, geography…)'],
  ['game', 'Гра', 'A game: <galaxy>:<game>'],
  ['page_path', 'Екран гри', 'The path of a screen of the game or a page of the site'],
  ['label', 'Натиснуто', 'What a pressed link or button on the site says'],
  ['target', 'Куди веде', 'Where a pressed link leads: a path or another site'],
  ['section', 'Блок сторінки', 'The part of the site page: about, games, faq, header…'],
  ['percent', 'Прокрутка, %', 'How far the site page was scrolled: 25, 50, 75, 90'],
];

const KEY_EVENTS = ['trial_click', 'trial_start', 'trial_end', 'trial_signup'];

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

const keyEvents = new Set((await list(`${property}/keyEvents`, 'keyEvents')).map((e) => e.eventName));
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
