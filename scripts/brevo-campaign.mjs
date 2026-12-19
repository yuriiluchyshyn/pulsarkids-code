#!/usr/bin/env node
// A letter of news (NEWS-<slug>, words in pulsar-kids-mail-templates/programmes/news.json) sent once as a Brevo campaign
// to everyone in the list «Новини». Brevo itself skips blocked addresses (unsubscribed from all, bounced).
// One campaign a language: the contacts of «Новини» are copied by their MAIL_LANG (none or another — Ukrainian, as in
// every template) into the lists «Новини · <letter> · uk|en|pl» in the same folder, and each campaign gets that
// language's HTML from email-templates/<lang>/<letter>.html with {{{MANAGE_URL}}} read from the contact, plus Brevo's own
// unsubscribe link. Campaigns are named «<letter> · <lang>»; a run finds the ones it made before and carries on.
//   node scripts/brevo-campaign.mjs NEWS-new-design                 — dry run: who gets which language, subjects; changes nothing
//   node scripts/brevo-campaign.mjs NEWS-new-design --test a@b.com  — draft campaigns (lists filled) and a test of each to a@b.com
//   node scripts/brevo-campaign.mjs NEWS-new-design --apply --at 2026-12-14T19:00:00+01:00   — refill the lists, schedule
//   node scripts/brevo-campaign.mjs NEWS-new-design --apply         — refill the lists, send now
// --test and --apply send letters to people: run them only on the owner's yes. Last line «done: …» or «error: …».
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { call, fail, key } from './brevo-templates.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const TEMPLATES = path.join(here, '..', 'pulsar-kids-mail-templates', 'email-templates');
const LANGS = ['uk', 'en', 'pl'];
const NEWS = 'Новини';
const SENDER = { name: 'Pulsar Kids', email: 'hello@pulsarkids.com' };
const UNSUBSCRIBE = {
  uk: 'Відписатися від усіх розсилок',
  en: 'Unsubscribe from all newsletters',
  pl: 'Wypisz się ze wszystkich newsletterów',
};

/** The letter's row of templates.json and its HTML in one language, as the campaign sends it. */
export function letterOf(name) {
  const row = JSON.parse(fs.readFileSync(path.join(TEMPLATES, 'templates.json'), 'utf8')).find((t) => t.name === name);
  if (!row || !name.startsWith('NEWS-')) throw new Error(`no letter of news «${name}» in templates.json (node scripts/programme-templates.mjs writes them)`);
  const html = (lang) => {
    const source = fs.readFileSync(path.join(TEMPLATES, lang, `${name}.html`), 'utf8');
    const extra = ` · <a href="{{ unsubscribe }}" target="_blank" style="color:inherit; text-decoration:underline;">${UNSUBSCRIBE[lang]}</a>`;
    const filled = source.replace(/\{\{\{\s*MANAGE_URL\s*\}\}\}/g, '{{ contact.MANAGE_URL }}');
    const withLink = filled.replace(/(<a href="\{\{ contact\.MANAGE_URL \}\}"[^>]*>[^<]*<\/a>)/, `$1${extra}`);
    if (withLink === filled || /\{\{\{/.test(withLink)) throw new Error(`${name} (${lang}): its footer has no manage link, or a variable a campaign cannot fill`);
    return withLink;
  };
  const preheader = (lang) => /<div style="display:none;[^>]*>([^<]*)<\/div>/.exec(html(lang))?.[1]?.trim() ?? '';
  return { name, subject: row.subject, html, preheader };
}

const langOf = (contact) => (LANGS.includes(contact.attributes?.MAIL_LANG) ? contact.attributes.MAIL_LANG : 'uk');

async function listsByName(apiKey) {
  const out = [];
  for (let offset = 0; ; offset += 50) {
    const page = await call(apiKey, 'GET', `/contacts/lists?limit=50&offset=${offset}`);
    out.push(...(page.lists ?? []));
    if (!page.lists || page.lists.length < 50) return out;
  }
}

async function membersOf(apiKey, listId) {
  const out = [];
  for (let offset = 0; ; offset += 500) {
    const page = await call(apiKey, 'GET', `/contacts/lists/${listId}/contacts?limit=500&offset=${offset}`);
    out.push(...(page.contacts ?? []));
    if (!page.contacts || page.contacts.length < 500) return out;
  }
}

async function campaignsByName(apiKey) {
  const out = [];
  for (let offset = 0; ; offset += 100) {
    const page = await call(apiKey, 'GET', `/emailCampaigns?limit=100&offset=${offset}&excludeHtmlContent=true`);
    out.push(...(page.campaigns ?? []));
    if (!page.campaigns || page.campaigns.length < 100) return out;
  }
}

/** The language list of a letter, created in «Новини»'s folder if missing, holding exactly `emails`. */
async function fillList(apiKey, lists, folderId, title, emails) {
  let list = lists.find((l) => l.name === title);
  if (!list) list = { id: (await call(apiKey, 'POST', '/contacts/lists', { name: title, folderId })).id, name: title };
  const now = new Set((await membersOf(apiKey, list.id)).map((c) => c.email.toLowerCase()));
  const want = new Set(emails.map((e) => e.toLowerCase()));
  const add = [...want].filter((e) => !now.has(e));
  const drop = [...now].filter((e) => !want.has(e));
  for (let i = 0; i < add.length; i += 150) await call(apiKey, 'POST', `/contacts/lists/${list.id}/contacts/add`, { emails: add.slice(i, i + 150) });
  for (let i = 0; i < drop.length; i += 150) await call(apiKey, 'POST', `/contacts/lists/${list.id}/contacts/remove`, { emails: drop.slice(i, i + 150) });
  return list.id;
}

async function main() {
  const args = process.argv.slice(2);
  const name = args.find((a) => !a.startsWith('--') && !/@/.test(a) && !/^\d{4}-/.test(a));
  const test = args.includes('--test') ? args[args.indexOf('--test') + 1] : null;
  const apply = args.includes('--apply');
  const at = args.includes('--at') ? args[args.indexOf('--at') + 1] : null;
  if (!name) throw new Error('name the letter: node scripts/brevo-campaign.mjs NEWS-<slug>');
  if (test && !/^[^@\s]+@[^@\s]+$/.test(test)) throw new Error('--test needs an address');
  if (at && (Number.isNaN(Date.parse(at)) || Date.parse(at) < Date.now() + 5 * 60_000)) throw new Error('--at needs a time at least 5 minutes ahead, with its offset: 2026-12-14T19:00:00+01:00');
  const letter = letterOf(name);
  for (const lang of LANGS) letter.html(lang);
  const apiKey = key();
  if (!apiKey) { console.log('error: no BREVO_API_KEY'); process.exit(3); }

  const lists = await listsByName(apiKey);
  const news = lists.find((l) => l.name === NEWS);
  if (!news) throw new Error(`no list «${NEWS}» in Brevo`);
  const folderId = (await call(apiKey, 'GET', `/contacts/lists/${news.id}`)).folderId;
  const members = (await membersOf(apiKey, news.id)).filter((c) => !c.emailBlacklisted);
  const byLang = Object.fromEntries(LANGS.map((lang) => [lang, members.filter((c) => langOf(c) === lang).map((c) => c.email)]));
  const campaigns = await campaignsByName(apiKey);

  console.log(`${name}: «${NEWS}» — ${members.length} addresses Brevo will send to`);
  for (const lang of LANGS) {
    const old = campaigns.find((c) => c.name === `${name} · ${lang}`);
    console.log(`  ${lang}: ${byLang[lang].length} · «${letter.subject[lang]}»${old ? ` · campaign ${old.id} (${old.status})` : ''}`);
  }
  if (!test && !apply) { console.log('done: dry run, nothing changed (--test <address> or --apply [--at <time>])'); return; }

  for (const lang of LANGS) {
    if (!byLang[lang].length) continue;
    const listId = await fillList(apiKey, lists, folderId, `${NEWS} · ${name} · ${lang}`, byLang[lang]);
    const title = `${name} · ${lang}`;
    let campaign = campaigns.find((c) => c.name === title);
    if (campaign && !['draft', 'suspended', 'queued'].includes(campaign.status)) throw new Error(`campaign «${title}» is already ${campaign.status}: a letter of news goes once`);
    const body = {
      name: title, subject: letter.subject[lang], previewText: letter.preheader(lang), sender: SENDER, replyTo: SENDER.email,
      htmlContent: letter.html(lang), recipients: { listIds: [listId] }, tag: 'NEWS',
    };
    if (campaign) await call(apiKey, 'PUT', `/emailCampaigns/${campaign.id}`, body);
    else campaign = { id: (await call(apiKey, 'POST', '/emailCampaigns', body)).id };
    if (test) {
      await call(apiKey, 'POST', `/emailCampaigns/${campaign.id}/sendTest`, { emailTo: [test] });
      console.log(`  ${lang}: campaign ${campaign.id} — test sent to ${test}`);
    }
    if (apply && at) {
      await call(apiKey, 'PUT', `/emailCampaigns/${campaign.id}`, { scheduledAt: new Date(at).toISOString() });
      console.log(`  ${lang}: campaign ${campaign.id} — scheduled ${at} for ${byLang[lang].length}`);
    } else if (apply) {
      await call(apiKey, 'POST', `/emailCampaigns/${campaign.id}/sendNow`);
      console.log(`  ${lang}: campaign ${campaign.id} — sending to ${byLang[lang].length}`);
    }
  }
  console.log(`done: ${apply ? (at ? `scheduled for ${at}` : 'sending') : `tests sent to ${test}`}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main().catch(fail);
