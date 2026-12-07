#!/usr/bin/env node
// The letters the API sends through Resend templates (`core/Mail.sendTemplate`). Their source is pulsar-kids-mail-templates/resend/:
// templates.json (names, subjects, variables) and <name>.<lang>.html. Resend keeps the copy that is sent; this script
// compares the two and carries the source over: creates, updates and publishes (a draft does not send). It never deletes.
//   node scripts/resend-templates.mjs            — shows what differs, changes nothing
//   node scripts/resend-templates.mjs --apply    — carries over only what differs, then reads it back
//   --only digest,locked-games                   — just these
// Its last line is «changes: N»; exit 3 — no key. deploy.sh («Шаблони листів») reads both.
// The key must have full access (the API's own RESEND_API_KEY may only send, and stays so): RESEND_ADMIN_KEY in the
// environment or in WonderKids/.secrets/resend.env — outside git, never sent to the server, never printed.
// Variables are filled by the API: triple braces, {{{NAME}}} (Resend's syntax).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const SOURCE = path.join(here, '..', 'pulsar-kids-mail-templates', 'resend');
const KEY_FILE = path.join(here, '..', '..', '.secrets', 'resend.env');
const API = 'https://api.resend.com';

export const textOf = (html) => html.replace(/<style[\s\S]*?<\/style>/g, '').replace(/<br\s*\/?>/g, '\n').replace(/<\/(p|h1|tr)>/g, '\n\n').replace(/<[^>]+>/g, '').replace(/[ \t]+/g, ' ').replace(/\n\s*\n\s*\n+/g, '\n\n').trim();

/** The variables an HTML uses, sorted. */
export const variablesIn = (html) => [...new Set([...html.matchAll(/\{\{\{\s*([A-Z0-9_]+)\s*\}\}\}/g)].map((m) => m[1]))].sort();

/** Names Resend keeps for its own contact fields: a template that lists one is refused with 422. */
export const RESERVED = ['FIRST_NAME', 'LAST_NAME', 'EMAIL', 'UNSUBSCRIBE_URL', 'RESEND_UNSUBSCRIBE_URL', 'CONTACT', 'THIS'];

/** Every template of pulsar-kids-mail-templates/resend/, as Resend is to have it. */
export function local(only = null) {
  const list = JSON.parse(fs.readFileSync(path.join(SOURCE, 'templates.json'), 'utf8'));
  for (const t of list) {
    const bad = t.variables.filter((v) => RESERVED.includes(v.toUpperCase()));
    if (bad.length) throw new Error(`${t.name}: ${bad.join(', ')} — зарезервовано в Resend, дайте змінній іншу назву (напр. USER_EMAIL)`);
  }
  for (const name of only ?? []) if (!list.some((t) => t.name === name)) throw new Error(`no template «${name}» in templates.json`);
  return list.filter((t) => !only || only.includes(t.name)).flatMap((t) =>
    Object.entries(t.subject).map(([lang, subject]) => {
      const html = fs.readFileSync(path.join(SOURCE, `${t.name}.${lang}.html`), 'utf8');
      return {
        name: `Pulsar Kids — ${t.name} (${lang})`,
        alias: `${t.name}-${lang}`,
        subject,
        html,
        text: textOf(html),
        variables: t.variables.map((key) => ({ key, type: 'string' })),
      };
    }));
}

const lines = (s) => (s ?? '').replace(/\r\n/g, '\n').split('\n').map((l) => l.trim()).filter(Boolean);
const keys = (t) => (t.variables ?? []).map((v) => `${v.key}:${v.type}`).sort().join(' ');

/** What differs, by name of the part; empty — the same. `remote` null — Resend has none. */
export function differences(ours, remote) {
  if (!remote) return ['new'];
  const out = [];
  for (const part of ['name', 'subject']) if ((remote[part] ?? '') !== ours[part]) out.push(part);
  for (const part of ['html', 'text']) if (lines(remote[part]).join('\n') !== lines(ours[part]).join('\n')) out.push(part);
  if (keys(remote) !== keys(ours)) out.push('variables');
  if (remote.status !== 'published' || remote.has_unpublished_versions) out.push('unpublished');
  return out;
}

/** The lines of the HTML Resend would lose (−) and get (+). */
export function changedLines(ours, remote) {
  const was = lines(remote?.html);
  const now = lines(ours.html);
  return [...was.filter((l) => !now.includes(l)).map((l) => `- ${l}`), ...now.filter((l) => !was.includes(l)).map((l) => `+ ${l}`)];
}

const WORDS = { new: 'новий', name: 'назва', subject: 'тема', html: 'вигляд і слова', text: 'текстова версія', variables: 'змінні', unpublished: 'не опубліковано' };
const said = (parts) => parts.map((p) => WORDS[p]).join(', ');

function keyOf() {
  const fromEnv = process.env.RESEND_ADMIN_KEY?.trim();
  if (fromEnv) return fromEnv;
  if (!fs.existsSync(KEY_FILE)) return null;
  const line = fs.readFileSync(KEY_FILE, 'utf8').match(/^\s*RESEND_ADMIN_KEY\s*=\s*(.*)$/m);
  return line?.[1].trim().replace(/^(["'])(.*)\1$/, '$2') || null;
}

async function main() {
  const apply = process.argv.includes('--apply');
  const at = process.argv.indexOf('--only');
  const only = at < 0 ? null : (process.argv[at + 1] ?? '').split(',').filter(Boolean);
  if (only && !only.length) throw new Error('--only needs names');
  const key = keyOf();
  if (!key) {
    console.error('Немає ключа Resend. Resend → API keys → Create («Full access»), потім рядок RESEND_ADMIN_KEY=re_… у WonderKids/.secrets/resend.env');
    process.exit(3);
  }

  async function call(method, url, body, tries = 4) {
    const res = await fetch(API + url, {
      method,
      signal: AbortSignal.timeout(15_000),
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', 'User-Agent': 'resend-templates' },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (res.status === 429 && tries > 1) {
      await new Promise((done) => setTimeout(done, 1500));
      return call(method, url, body, tries - 1);
    }
    const text = await res.text();
    let json = {};
    try { json = text ? JSON.parse(text) : {}; } catch { /* not JSON: the status tells */ }
    if (res.status === 401 || res.status === 403) throw new Error(`Resend не дає керувати шаблонами (${res.status}): потрібен ключ із «Full access»`);
    return { status: res.status, json };
  }
  const good = (answer, what) => {
    if (Math.floor(answer.status / 100) !== 2) throw new Error(`${what}: ${answer.status} ${JSON.stringify(answer.json)}`);
    return answer.json;
  };
  const read = async (alias) => {
    const answer = await call('GET', `/templates/${encodeURIComponent(alias)}`);
    return answer.status === 404 ? null : good(answer, alias);
  };

  let changes = 0;
  let spoiled = 0;
  for (const ours of local(only)) {
    const remote = await read(ours.alias);
    const parts = differences(ours, remote);
    if (!parts.length) {
      console.log(`  ${ours.alias}: без змін`);
      continue;
    }
    changes += 1;
    console.log(`  ${ours.alias}: ${said(parts)}`);
    if (!apply) {
      if (remote) for (const line of changedLines(ours, remote)) console.log(`      ${line}`);
      continue;
    }
    const saved = remote
      ? good(await call('PATCH', `/templates/${remote.id}`, ours), ours.alias)
      : good(await call('POST', '/templates', ours), ours.alias);
    const id = saved.id ?? remote.id;
    good(await call('POST', `/templates/${id}/publish`), `${ours.alias}: publish`);
    const left = differences(ours, await read(id));
    if (left.length) {
      spoiled += 1;
      console.log(`      ⚠ записано, але Resend віддає інше: ${said(left)}`);
    } else console.log(`      ✓ ${remote ? 'оновлено' : 'створено'} й опубліковано`);
  }

  // Resend may hold what has no source here (made by hand): shown, never touched.
  if (!only) {
    const known = new Set(local().map((t) => t.alias));
    let after = '';
    for (;;) {
      const page = good(await call('GET', `/templates?limit=100${after}`), 'list');
      for (const t of page.data) if (!known.has(t.alias)) console.log(`  ⚠ ${t.alias ?? t.name}: є в Resend, але немає в pulsar-kids-mail-templates/resend (не чіпаю)`);
      if (!page.has_more || !page.data.length) break;
      after = `&after=${page.data.at(-1).id}`;
    }
  }
  console.log(`changes: ${changes}`);
  if (spoiled) process.exitCode = 1;
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((err) => { console.error(err.message); process.exit(1); });
}
