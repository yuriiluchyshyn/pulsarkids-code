#!/usr/bin/env node
// The letters the API sends through Resend templates (`core/Mail.sendTemplate`), kept here as code and put into
// Resend by this script: created when missing, updated when there, then published (a draft does not send).
//   node scripts/resend-templates.mjs            — shows what would change, changes nothing
//   node scripts/resend-templates.mjs --apply    — creates / updates and publishes
// The key: RESEND_ADMIN_KEY from the environment — a Resend key with full access (the API's own RESEND_API_KEY in
// .secrets/aws/api.env may only send, and stays so). Never printed, never written anywhere:
//   RESEND_ADMIN_KEY=re_… node scripts/resend-templates.mjs --apply
// Variables are filled by the API: triple braces, {{{NAME}}} (Resend's syntax); the HTML is scripts/resend/<name>.<lang>.html.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const apply = process.argv.includes('--apply');
const API = 'https://api.resend.com';

/** Each template: its alias per language, its subject per language, its variables (all required: the API always fills them). */
const TEMPLATES = [
  {
    name: 'withdrawal',
    // EU 2011/83, art. 11a(3): the receipt of a withdrawal from the contract (`mail/service/WithdrawalLetter`).
    subject: {
      uk: 'Ми отримали вашу відмову від договору',
      en: 'We have received your withdrawal from the contract',
      pl: 'Otrzymaliśmy Twoje odstąpienie od umowy',
    },
    variables: ['USER_EMAIL', 'CONTRACT', 'RECEIVED_AT', 'REFUND'],
  },
  {
    name: 'digest',
    // The weekly letter (`mail/service/DigestService`); its subject is given with each letter.
    subject: { uk: 'Тиждень у Pulsar Kids', en: 'A week in Pulsar Kids', pl: 'Tydzień w Pulsar Kids' },
    variables: ['INTRO', 'BODY', 'CABINET_URL', 'MANAGE_URL'],
  },
  {
    name: 'engagement',
    // The engagement programme's letters (`mail/service/EngagementService`); the subject is given with each letter.
    subject: { uk: 'Pulsar Kids для вашої родини', en: 'Pulsar Kids for your family', pl: 'Pulsar Kids dla Państwa rodziny' },
    variables: ['TITLE', 'BODY', 'OFFER', 'BUTTON', 'BUTTON_URL', 'MANAGE_URL'],
  },
  {
    name: 'locked-games',
    // The evening letter about closed games a child keeps touching (`mail/service/LockedGamesLetter`).
    subject: { uk: 'Ігри, які цікавлять вашу дитину', en: 'Games your child is interested in', pl: 'Gry, które interesują Twoje dziecko' },
    variables: ['GAMES', 'PLANS_URL', 'MANAGE_URL'],
  },
];

function keyOf() {
  const key = process.env.RESEND_ADMIN_KEY?.trim();
  if (!key) {
    console.error('RESEND_ADMIN_KEY is not set: make a full-access key in Resend (API Keys → Create, «Full access»), run with it, then delete it.');
    process.exit(1);
  }
  return key;
}

/** `--only digest,locked-games`: just these templates. */
const only = process.argv.includes('--only') ? process.argv[process.argv.indexOf('--only') + 1].split(',') : null;
const key = keyOf();
async function call(method, url, body) {
  const res = await fetch(API + url, {
    method,
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  const json = text ? JSON.parse(text) : {};
  return { status: res.status, json };
}

const textOf = (html) => html.replace(/<style[\s\S]*?<\/style>/g, '').replace(/<br\s*\/?>/g, '\n').replace(/<\/(p|h1|tr)>/g, '\n\n').replace(/<[^>]+>/g, '').replace(/[ \t]+/g, ' ').replace(/\n\s*\n\s*\n+/g, '\n\n').trim();

for (const t of TEMPLATES.filter((one) => !only || only.includes(one.name))) {
  for (const [lang, subject] of Object.entries(t.subject)) {
    const alias = `${t.name}-${lang}`;
    const html = fs.readFileSync(path.join(here, 'resend', `${t.name}.${lang}.html`), 'utf8');
    const body = {
      name: `Pulsar Kids — ${t.name} (${lang})`,
      alias,
      subject,
      html,
      text: textOf(html),
      variables: t.variables.map((v) => ({ key: v, type: 'string' })),
    };
    const found = await call('GET', `/templates/${alias}`);
    if (found.status === 401 || found.status === 403) throw new Error(`the key may not manage templates (${found.status}): use a full-access key`);
    const exists = found.status === 200 && found.json.id;
    if (!apply) {
      console.log(`${alias}: would ${exists ? `update ${found.json.id}` : 'create'} and publish`);
      continue;
    }
    const saved = exists ? await call('PATCH', `/templates/${found.json.id}`, body) : await call('POST', '/templates', body);
    if (Math.floor(saved.status / 100) !== 2) throw new Error(`${alias}: ${saved.status} ${JSON.stringify(saved.json)}`);
    const id = saved.json.id ?? found.json.id;
    const published = await call('POST', `/templates/${id}/publish`);
    if (Math.floor(published.status / 100) !== 2) throw new Error(`${alias}: publish ${published.status} ${JSON.stringify(published.json)}`);
    console.log(`${alias}: ${exists ? 'updated' : 'created'} ${id}, published`);
  }
}
