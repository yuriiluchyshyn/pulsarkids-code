#!/usr/bin/env node
// Every letter's template in Brevo (Brevo sends all our mail since 2026-12-07; `core/Mail.sendTemplate`).
// Source: pulsar-kids-mail-templates/email-templates/templates.json + <lang>/<name>.html (uk, en, pl).
// What goes to Brevo is first written to email-templates/brevo/ — generated, never edited: <template>.html (the HTML
// with its three languages inside) and subjects.json; every run builds it anew, and Brevo gets exactly those files.
// One template a letter in Brevo, its three languages inside, named as the letter (no language in the name):
//  - a letter of the server (WITHDRAWAL-, LOCKED_GAMES-, INACTIVE-, NOTICE-, OWNER_ANSWER-, SITE_LETTER-, START_PROGRAM-, RETURN_PROGRAM-…): the API sends it with its data, the language
//    is {{ params.LANG }} and {{{NAME}}} becomes {{ params.NAME | safe }} (the API escapes the values itself);
//  - a letter of news (NEWS-…, a Brevo campaign: scripts/brevo-campaign.mjs): like an automation's, from the contact —
//    {{ contact.MANAGE_URL }} and {{ contact.MAIL_LANG }};
//  - a letter of Brevo's automations (scripts/brevo-workflow.mjs: ENGAGEMENT-day-*, DEMO-started, WEEKLY_REPORT-digest, PLAN_WELCOME-new-plan):
//    every variable is read from the contact, where the server wrote it (`mail/service/BrevoLetters`,
//    `EngagementService.forBrevo`), the language is {{ contact.MAIL_LANG }}. An engagement day holds its played and its
//    new letter (chosen by {{ contact.PLAYED }}: the automation's API has no branches); its attributes are
//    E<day>_<NAME>, with _P / _N for what the two say differently. MANAGE_URL is shared.
// Once in Brevo the owner may edit it there: this script carries the source over only when asked.
//   node scripts/brevo-templates.mjs --build         — writes email-templates/brevo/ only (no key needed)
//   node scripts/brevo-templates.mjs                 — builds brevo/, shows what differs from Brevo, changes nothing there
//   node scripts/brevo-templates.mjs --apply         — creates or updates what differs (active), then reads it back
//   --only DEMO-started,WEEKLY_REPORT-digest         — just these (the default: every template)
//   --prune                                          — lists Brevo's templates no letter uses (the old <name>-<lang>,
//   --prune --apply                                    auto-…); with --apply deletes them — only on the owner's yes
// Its last line is «changes: N», or on failure «error: <why, in words the owner can act on>» (exit 1); exit 3 — no key. The key: BREVO_API_KEY in the environment or in
// WonderKids/.secrets/brevo.env — outside git, never printed.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const SOURCE = path.join(here, '..', 'pulsar-kids-mail-templates', 'email-templates');
const KEY_FILE = path.join(here, '..', '..', '.secrets', 'brevo.env');
const API = process.env.BREVO_ENDPOINT || 'https://api.brevo.com/v3';
const SOURCES = JSON.parse(fs.readFileSync(path.join(SOURCE, 'templates.json'), 'utf8'));
const SENDER = { name: 'Pulsar Kids', email: 'hello@pulsarkids.com' };

/** The order the languages are asked in: the last is what any other language gets. */
const LANGS = ['pl', 'en', 'uk'];
export { LANGS };

/**
 * The letters Brevo's automations send: the prefix of their contact attributes (`mail/service/BrevoLetters.Letter`),
 * and whether the subject is written on the contact too (else it is the template's own, by language). A variable fits
 * one attribute: the API keeps each under 2000 characters (`Mail.MAX_VARIABLE`), Brevo takes 10 000.
 */
export const AUTOMATED = {
  'DEMO-started': { prefix: 'DEMO_', subject: true },
  'WEEKLY_REPORT-digest': { prefix: 'WEEK_', subject: true },
  'PLAN_WELCOME-new-plan': { prefix: 'PLAN_', subject: true },
};

/** The engagement letters Brevo's automation sends: day and variant of each (null — one letter that day). */
export const DAYS = { zero: '0', one: '1', three: '3', seven: '7', fourteen: '14' };
/** What the played and the new letter of a day say differently: their attributes carry _P / _N (`EngagementService.BY_VARIANT`). */
const BY_VARIANT = new Set(['SUBJECT', 'INTRO', 'YEAR_URL', 'MONTH_URL']);

export function engagementOf(name) {
  const m = /^ENGAGEMENT-day-([a-z]+)(?:-(played|new))?$/.exec(name);
  if (!m || !DAYS[m[1]]) return null;
  return { day: DAYS[m[1]], variant: m[2] === 'played' ? 'P' : m[2] === 'new' ? 'N' : null };
}

/** The contact attribute of a variable of an engagement letter (`EngagementService.attributeOf`). */
export function attributeOf(name, variable) {
  if (variable === 'MANAGE_URL') return variable;
  const { day, variant } = engagementOf(name);
  const base = `E${day}_${variable}`;
  return variant && BY_VARIANT.has(variable) ? `${base}_${variant}` : base;
}

/** The name of the template of a letter in Brevo: an engagement day's two letters share one. */
export const brevoName = (name) => {
  const e = engagementOf(name);
  return e ? `ENGAGEMENT-day-${Object.keys(DAYS).find((k) => DAYS[k] === e.day)}` : name;
};
/** The template of an engagement day (`EngagementService`, scripts/brevo-workflow.mjs). */
export const autoName = (day) => `ENGAGEMENT-day-${Object.keys(DAYS).find((k) => DAYS[k] === day)}`;

/** The scenario of a template — the keyword its name starts with (`START_PROGRAM-first-game` → START_PROGRAM): Brevo
 *  shows it as the template's tag, and every letter sent of it carries it as its tag too (`core/brevo/Mail`, brevo-workflow.mjs). */
export const scenarioOf = (name) => /^([A-Z][A-Z_]*)-/.exec(name)?.[1] ?? null;

/** Resend's triple braces → Brevo's parameters, put in as they are (the API escapes them). */
export const toBrevo = (html) => html.replace(/\{\{\{\s*([A-Z0-9_]+)\s*\}\}\}/g, '{{ params.$1 | safe }}');

/** A variable of an automation's letter, read from the contact: <prefix><NAME>, MANAGE_URL shared (`BrevoLetters`). */
/** A letter of news: a Brevo campaign sends it, every variable from the contact. */
export const isNews = (name) => name.startsWith('NEWS-');

function fromContact(name, variable) {
  if (isNews(name)) return `{{ contact.${variable} | safe }}`;
  if (engagementOf(name)) return `{{ contact.${attributeOf(name, variable)} | safe }}`;
  return `{{ contact.${variable === 'MANAGE_URL' ? variable : AUTOMATED[name].prefix + variable} | safe }}`;
}

/** `{% if <by> == "pl" %}…{% elif <by> == "en" %}…{% else %}…{% endif %}` — Ukrainian for any other language. */
function byLanguage(by, part) {
  return `{% if ${by} == "pl" %}\n${part('pl')}\n{% elif ${by} == "en" %}\n${part('en')}\n{% else %}\n${part('uk')}\n{% endif %}\n`;
}
const inline = (text) => text.replace(/\n/g, '');

/** One letter in its three languages, every variable as `fill` reads it. */
function languages(t, by, fill) {
  return byLanguage(by, (lang) => fill(fs.readFileSync(path.join(SOURCE, lang, `${t.name}.html`), 'utf8')));
}
const subjects = (t, by) => inline(byLanguage(by, (lang) => t.subject[lang]));

const automatedFill = (t) => (html) => html.replace(/\{\{\{\s*([A-Z0-9_]+)\s*\}\}\}/g, (_, v) => fromContact(t.name, v));
const CONTACT_LANG = 'contact.MAIL_LANG';
const PARAMS_LANG = 'params.LANG';

/** An engagement day: its one letter, or its played and new letters chosen by the contact's PLAYED. */
function day(letters) {
  const played = letters.find((t) => engagementOf(t.name).variant === 'P');
  const fresh = letters.find((t) => engagementOf(t.name).variant === 'N');
  const subject = (t) => `{{ contact.${attributeOf(t.name, 'SUBJECT')} }}`;
  const html = (t) => languages(t, CONTACT_LANG, automatedFill(t));
  const templateName = brevoName(letters[0].name);
  if (!played || !fresh) return { templateName, subject: subject(letters[0]), htmlContent: html(letters[0]) };
  return {
    templateName,
    subject: `{% if contact.PLAYED %}${subject(played)}{% else %}${subject(fresh)}{% endif %}`,
    htmlContent: `{% if contact.PLAYED %}\n${html(played)}{% else %}\n${html(fresh)}{% endif %}\n`,
  };
}

/** Every template of the letters as Brevo gets it: `only` — letters by their source name (or their Brevo name). */
export function local(only = SOURCES.map((t) => t.name)) {
  for (const name of only) if (!SOURCES.some((t) => t.name === name || brevoName(t.name) === name)) throw new Error(`no template «${name}» in templates.json`);
  const chosen = SOURCES.filter((t) => only.includes(t.name) || only.includes(brevoName(t.name)));
  const out = [];
  const days = new Map();
  for (const t of chosen) {
    if (!LANGS.every((l) => t.subject[l])) throw new Error(`«${t.name}» lacks a language`);
    if (engagementOf(t.name)) {
      days.set(brevoName(t.name), SOURCES.filter((s) => brevoName(s.name) === brevoName(t.name)));
    } else if (isNews(t.name)) {
      const note = `<!-- ${t.name}: ${(t.description ?? '').replace(/--/g, '—')} -->\n`;
      out.push({ templateName: t.name, subject: subjects(t, CONTACT_LANG), htmlContent: note + languages(t, CONTACT_LANG, automatedFill(t)) });
    } else if (AUTOMATED[t.name]) {
      const { prefix, subject } = AUTOMATED[t.name];
      out.push({ templateName: t.name, subject: subject ? `{{ contact.${prefix}SUBJECT }}` : subjects(t, CONTACT_LANG), htmlContent: languages(t, CONTACT_LANG, automatedFill(t)) });
    } else {
      const note = t.description ? `<!-- ${t.name}: ${t.description.replace(/--/g, '—')} -->\n` : '';
      out.push({ templateName: t.name, subject: subjects(t, PARAMS_LANG), htmlContent: note + languages(t, PARAMS_LANG, toBrevo) });
    }
  }
  for (const letters of days.values()) out.push(day(letters));
  return out.map((t) => ({ ...t, tag: scenarioOf(t.templateName) }));
}

/** The generated folder: each template as Brevo gets it. */
export const GENERATED = path.join(SOURCE, 'brevo');
const SUBJECTS = 'subjects.json';
/** The tag of each template in Brevo: its scenario's keyword (`scenarioOf`). */
const TAGS = 'tags.json';
const NOTE = '# Generated — never edit\n\nEach letter exactly as Brevo gets it: `<template>.html` (its three languages inside), `subjects.json` and `tags.json` (each template’s scenario, Brevo’s tag).\nBuilt by `node scripts/brevo-templates.mjs --build` (deploy.sh runs it) from `../<lang>/<name>.html` and `../templates.json`.\n';

/** Writes email-templates/brevo/ from the sources: returns how many files changed. */
export function build() {
  fs.mkdirSync(GENERATED, { recursive: true });
  const all = local();
  const want = new Map(all.map((t) => [`${t.templateName}.html`, t.htmlContent]));
  want.set(SUBJECTS, JSON.stringify(Object.fromEntries(all.map((t) => [t.templateName, t.subject]).sort()), null, 2) + '\n');
  want.set(TAGS, JSON.stringify(Object.fromEntries(all.filter((t) => t.tag).map((t) => [t.templateName, t.tag]).sort()), null, 2) + '\n');
  want.set('README.md', NOTE);
  let changed = 0;
  for (const file of fs.readdirSync(GENERATED)) if (!want.has(file)) { fs.unlinkSync(path.join(GENERATED, file)); changed++; }
  for (const [file, text] of want) {
    const at = path.join(GENERATED, file);
    if (fs.existsSync(at) && fs.readFileSync(at, 'utf8') === text) continue;
    fs.writeFileSync(at, text);
    changed++;
  }
  return changed;
}

/** The templates as the generated folder holds them: what is carried over to Brevo. */
export function generated(only) {
  const subjects = JSON.parse(fs.readFileSync(path.join(GENERATED, SUBJECTS), 'utf8'));
  const tagsFile = path.join(GENERATED, TAGS);
  const tags = fs.existsSync(tagsFile) ? JSON.parse(fs.readFileSync(tagsFile, 'utf8')) : {};
  return Object.keys(subjects)
    .filter((name) => !only || only.some((o) => o === name || brevoName(o) === name))
    .map((name) => ({ templateName: name, subject: subjects[name], htmlContent: fs.readFileSync(path.join(GENERATED, `${name}.html`), 'utf8'), ...(tags[name] ? { tag: tags[name] } : {}) }));
}

/** The names of every template the letters use in Brevo. */
export const BREVO_TEMPLATES = [...new Set(SOURCES.map((t) => brevoName(t.name)))];

const lines = (s) => (s ?? '').replace(/\r\n/g, '\n').split('\n').map((l) => l.trim()).filter(Boolean).join('\n');

export function differences(ours, remote) {
  if (!remote) return ['new'];
  const out = [];
  if ((remote.subject ?? '') !== ours.subject) out.push('subject');
  if (lines(remote.htmlContent) !== lines(ours.htmlContent)) out.push('html');
  if (!remote.isActive) out.push('inactive');
  if (ours.tag && (remote.tag ?? '') !== ours.tag) out.push('tag');
  return out;
}

export function key() {
  if (process.env.BREVO_API_KEY) return process.env.BREVO_API_KEY;
  if (!fs.existsSync(KEY_FILE)) return null;
  const line = fs.readFileSync(KEY_FILE, 'utf8').split('\n').find((l) => l.startsWith('BREVO_API_KEY='));
  return line ? line.slice('BREVO_API_KEY='.length).trim().replace(/^["']|["']$/g, '') : null;
}

export async function call(apiKey, method, url, body) {
  const res = await fetch(API + url, {
    method,
    headers: { 'api-key': apiKey, accept: 'application/json', ...(body ? { 'content-type': 'application/json' } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`${method} ${url}: ${res.status} ${text.slice(0, 300)}`);
  return text ? JSON.parse(text) : {};
}

/** A name's template of ours: the oldest — an automation keeps its own copy of a template it sends (same name, a newer id, not editable). */
const ourOf = (remote, name) => remote.filter((t) => t.name === name).sort((a, b) => a.id - b.id)[0];

async function main() {
  const args = process.argv.slice(2);
  const apply = args.includes('--apply');
  const at = args.indexOf('--only');
  const only = at >= 0 ? args[at + 1].split(',') : SOURCES.map((t) => t.name);
  const rebuilt = build();
  console.log(`brevo/: ${rebuilt ? `${rebuilt} file(s) rebuilt` : 'up to date'}`);
  if (args.includes('--build')) return;
  const apiKey = key();
  if (!apiKey) {
    console.log('No BREVO_API_KEY (environment or WonderKids/.secrets/brevo.env)');
    process.exit(3);
  }
  const remote = (await call(apiKey, 'GET', '/smtp/templates?limit=1000')).templates ?? [];
  if (args.includes('--prune')) {
    const unused = remote.filter((t) => !BREVO_TEMPLATES.includes(t.name));
    let deleted = 0;
    for (const t of unused) {
      console.log(`- ${t.name} (${t.id})`);
      if (!apply) continue;
      // Brevo deletes only a template that is not active.
      try {
        if (t.isActive) await call(apiKey, 'PUT', `/smtp/templates/${t.id}`, { isActive: false });
        await call(apiKey, 'DELETE', `/smtp/templates/${t.id}`);
        deleted++;
      } catch (err) {
        // An automation's own copy of a template: Brevo lets it go only in its editor (404 / 405 here).
        if (!/: 40[45] /.test(err.message)) throw err;
        console.log(`  ~ ${t.name} (${t.id}) — a copy an automation keeps: only Brevo's editor deletes it`);
      }
    }
    console.log(`${apply ? 'deleted' : 'unused'}: ${apply ? deleted : unused.length}`);
    return;
  }
  let changes = 0;
  for (const ours of generated(only)) {
    const theirs = ourOf(remote, ours.templateName);
    const diff = differences(ours, theirs);
    if (!diff.length) {
      console.log(`= ${ours.templateName}`);
      continue;
    }
    changes++;
    console.log(`${theirs ? '~' : '+'} ${ours.templateName}: ${diff.join(', ')}`);
    if (!apply) continue;
    const body = { templateName: ours.templateName, subject: ours.subject, htmlContent: ours.htmlContent, sender: SENDER, replyTo: SENDER.email, isActive: true, ...(ours.tag ? { tag: ours.tag } : {}) };
    if (theirs) await call(apiKey, 'PUT', `/smtp/templates/${theirs.id}`, body);
    else await call(apiKey, 'POST', '/smtp/templates', body);
  }
  if (apply && changes) {
    const after = (await call(apiKey, 'GET', '/smtp/templates?limit=1000')).templates ?? [];
    for (const ours of generated(only)) {
      const left = differences(ours, ourOf(after, ours.templateName));
      if (left.length) console.log(`! ${ours.templateName} still differs: ${left.join(', ')}`);
    }
  }
  console.log(`changes: ${changes}`);
}

/** A failed run's result line: what went wrong and what to do, not Brevo's raw answer (that stays on stderr). */
export function failure(err) {
  const msg = String(err?.message ?? err);
  const ip = msg.match(/unrecognised IP address ([0-9a-fA-F.:]*[0-9a-fA-F])/);
  if (ip) return `Brevo не приймає ключ з IP ${ip[1]} — додай його в https://app.brevo.com/security/authorised_ips (або підтвердь листом від Brevo) і повтори`;
  if (/: 401 /.test(msg)) return 'Brevo не прийняв ключ (401) — перевір BREVO_API_KEY у WonderKids/.secrets/brevo.env';
  if (/: 429 /.test(msg)) return 'Brevo: забагато запитів (429) — повтори за хвилину';
  if (/fetch failed|ENOTFOUND|ECONNRESET|ETIMEDOUT/.test(msg)) return 'немає зв’язку з api.brevo.com — перевір інтернет і повтори';
  return `Brevo: ${msg}`;
}

/** Ends a script on failure: the raw error to stderr, the readable result as the last stdout line. */
export function fail(err) {
  console.error(String(err?.message ?? err));
  console.log(`error: ${failure(err)}`);
  process.exit(1);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main().catch(fail);
