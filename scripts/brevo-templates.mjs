#!/usr/bin/env node
// The letters Brevo sends with its own templates (`core/Brevo.sendTemplate`; today the demo letter, `DemoLetter`).
// Their source is the same as Resend's: pulsar-kids-mail-templates/resend/templates.json + <name>.<lang>.html. In Brevo a
// template is named <name>-<lang> (the name the API looks it up by); Resend's {{{NAME}}} becomes Brevo's {{ params.NAME }}.
// Once in Brevo the owner may edit it there: this script carries the source over only when asked, and never deletes.
//   node scripts/brevo-templates.mjs                 — shows what differs, changes nothing
//   node scripts/brevo-templates.mjs --apply         — creates or updates what differs (active), then reads it back
//   --only demo-started                              — just these (the default: BREVO_TEMPLATES below)
// Its last line is «changes: N»; exit 3 — no key. The key: BREVO_API_KEY in the environment or in
// WonderKids/.secrets/brevo.env — outside git, never printed.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const SOURCE = path.join(here, '..', 'pulsar-kids-mail-templates', 'resend');
const KEY_FILE = path.join(here, '..', '..', '.secrets', 'brevo.env');
const API = process.env.BREVO_ENDPOINT || 'https://api.brevo.com/v3';
/** The templates the API sends through Brevo today. */
export const BREVO_TEMPLATES = ['demo-started'];
const SENDER = { name: 'Pulsar Kids', email: 'hello@pulsarkids.com' };

/** Resend's triple braces → Brevo's parameters. */
export const toBrevo = (html) => html.replace(/\{\{\{\s*([A-Z0-9_]+)\s*\}\}\}/g, '{{ params.$1 }}');

export function local(only = BREVO_TEMPLATES) {
  const list = JSON.parse(fs.readFileSync(path.join(SOURCE, 'templates.json'), 'utf8'));
  for (const name of only) if (!list.some((t) => t.name === name)) throw new Error(`no template «${name}» in templates.json`);
  return list.filter((t) => only.includes(t.name)).flatMap((t) =>
    Object.entries(t.subject).map(([lang, subject]) => ({
      templateName: `${t.name}-${lang}`,
      subject,
      htmlContent: toBrevo(fs.readFileSync(path.join(SOURCE, `${t.name}.${lang}.html`), 'utf8')),
    })));
}

const lines = (s) => (s ?? '').replace(/\r\n/g, '\n').split('\n').map((l) => l.trim()).filter(Boolean).join('\n');

export function differences(ours, remote) {
  if (!remote) return ['new'];
  const out = [];
  if ((remote.subject ?? '') !== ours.subject) out.push('subject');
  if (lines(remote.htmlContent) !== lines(ours.htmlContent)) out.push('html');
  if (!remote.isActive) out.push('inactive');
  return out;
}

function key() {
  if (process.env.BREVO_API_KEY) return process.env.BREVO_API_KEY;
  if (!fs.existsSync(KEY_FILE)) return null;
  const line = fs.readFileSync(KEY_FILE, 'utf8').split('\n').find((l) => l.startsWith('BREVO_API_KEY='));
  return line ? line.slice('BREVO_API_KEY='.length).trim().replace(/^["']|["']$/g, '') : null;
}

async function call(apiKey, method, url, body) {
  const res = await fetch(API + url, {
    method,
    headers: { 'api-key': apiKey, accept: 'application/json', ...(body ? { 'content-type': 'application/json' } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`${method} ${url}: ${res.status} ${text.slice(0, 300)}`);
  return text ? JSON.parse(text) : {};
}

async function main() {
  const args = process.argv.slice(2);
  const apply = args.includes('--apply');
  const at = args.indexOf('--only');
  const only = at >= 0 ? args[at + 1].split(',') : BREVO_TEMPLATES;
  const apiKey = key();
  if (!apiKey) {
    console.log('No BREVO_API_KEY (environment or WonderKids/.secrets/brevo.env)');
    process.exit(3);
  }
  const remote = (await call(apiKey, 'GET', '/smtp/templates?limit=1000')).templates ?? [];
  let changes = 0;
  for (const ours of local(only)) {
    const theirs = remote.find((t) => t.name === ours.templateName);
    const diff = differences(ours, theirs);
    if (!diff.length) {
      console.log(`= ${ours.templateName}`);
      continue;
    }
    changes++;
    console.log(`${theirs ? '~' : '+'} ${ours.templateName}: ${diff.join(', ')}`);
    if (!apply) continue;
    const body = { templateName: ours.templateName, subject: ours.subject, htmlContent: ours.htmlContent, sender: SENDER, replyTo: SENDER.email, isActive: true };
    if (theirs) await call(apiKey, 'PUT', `/smtp/templates/${theirs.id}`, body);
    else await call(apiKey, 'POST', '/smtp/templates', body);
  }
  if (apply && changes) {
    const after = (await call(apiKey, 'GET', '/smtp/templates?limit=1000')).templates ?? [];
    for (const ours of local(only)) {
      const left = differences(ours, after.find((t) => t.name === ours.templateName));
      if (left.length) console.log(`! ${ours.templateName} still differs: ${left.join(', ')}`);
    }
  }
  console.log(`changes: ${changes}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
