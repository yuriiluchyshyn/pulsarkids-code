#!/usr/bin/env node
//
// Pulsar Kids documents ↔ the owner's Google Drive, so Gemini reads our documentation and
// what the owner approves in Gemini lands in docs/inbox/ (docs/architecture/docs-sync.md).
//
// On Drive everything lives in ONE folder (DRIVE_ROOT, the owner's «Pulsar Kids» folder):
//   Docs Gemini Notebook   Google Docs built from docs/docs-gemini-notebook.md (+ _2, _3… when it outgrows one
//   Skills Gemini Notebook   Google Doc) and .claude/skills-gemini-notebook.md — the sources of the Gemini notebook
//   docs/                  the mirror of docs/: every text document of the project (.md → Google Doc, .svg),
//                          history and plans included, without env-aws-prod/ (server addresses, account numbers)
//                          and inbox/; tool folders (.venv, node_modules) never
//   inbox/                   Gemini → docs/inbox/; what was taken is moved into inbox/synced/
//
//   pull   Drive inbox/ → docs/inbox/  (a Google Doc is exported as .md, a Sheet as .csv)
//   push   the notebooks are rebuilt (scripts/docs-notebook.mjs) and sent, one Google Doc per file; then
//          docs/ → Drive docs/. One way; only changed files are sent; files gone from docs/ are removed on Drive.
//   login  once: sign in with the owner's Google account (the browser opens)
//   share <email>   another Google account (Gemini's): reads the folder, writes into inbox/
//   status          signed in?, the folder's link
//   hook            what the SessionStart hook runs: pull, then push in the background;
//                   silent and harmless without login or network
//
// The owner's own sign-in (OAuth), not a service account: a service account has no space
// on a personal Drive, so every upload of it fails (storageQuotaExceeded).
//
// Files (all in WonderKids/.secrets/google/ — outside the repository):
//   oauth-client.json   OAuth client «Desktop» of the Google Cloud project pulsarkids-512310
//   drive-token.json    the refresh token `login` writes
//   drive-docs.json     ids of the folders inside DRIVE_ROOT (made by the script on first run)
// GDRIVE_ROOT_FOLDER_ID overrides DRIVE_ROOT.
//
//   backup-upload <file>  an encrypted dump of the database → «Pulsar Kids Backups» (db-backup.yml); backup-list
//   node scripts/docs-sync.mjs login | intake | pull [--fresh] | push [--dry-run] [--prebuilt] | share a@b.c | status
//   intake  inbox_NotebookLM (the second account's) → the owner's own copy in inbox/, the original → inbox_NotebookLM/taken/
//           — run by GitHub Actions only (drive-intake.yml): the one place that copies
//   pull --fresh   ask GitHub for that run, wait for it, then pull (the session hook asks without waiting)

import { createHash } from 'node:crypto';
import { spawn, execFile, execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'); // pulsar-kids/
const WS = path.resolve(ROOT, '..'); // WonderKids/: secrets stay outside the repository
const DOCS = path.join(ROOT, 'docs');
const INBOX = path.join(DOCS, 'inbox');
const SECRETS = path.join(WS, '.secrets', 'google');
const CLIENT_FILE = path.join(SECRETS, 'oauth-client.json');
const TOKEN_FILE = path.join(SECRETS, 'drive-token.json');
const STATE_FILE = path.join(SECRETS, 'drive-docs.json');
const LOG_FILE = path.join(ROOT, 'scripts', 'docs-sync.log');

// The owner's folder for every document of the project.
const DRIVE_ROOT = process.env.GDRIVE_ROOT_FOLDER_ID || '1J5ntE2C1pUOdKjh9zO65WhTQ7asHkIgM';
// What is mirrored to Drive: each a folder of the repository → a folder of the same name in DRIVE_ROOT.
const MIRRORS = [
  // docs/: without env-aws-prod/ (server addresses, account numbers) and inbox/ (comes FROM Drive), and without the
  // notebook files at its root (they go to Drive as Google Docs of their own).
  { key: 'mirror', name: 'docs', dir: path.join(ROOT, 'docs'), excludeTop: new Set(['env-aws-prod', 'inbox']) },
  // .claude/: the project's skills (and the skills notebook beside them, sent as its own Google Doc).
  { key: 'claude', name: '.claude', dir: path.join(ROOT, '.claude'), excludeTop: new Set() },
];
const NOTEBOOK_FILE = /gemini-notebook(_\d+)?\.md$/;
const NEW_NAME = 'inbox';
const SYNCED_NAME = 'synced';
// The shared inbox of the second account (NotebookLM, Gemini): it may add files there and nothing more of ours.
// What it adds is copied by THIS (the owner's) account into the private inbox/ — the copy is the owner's, the second
// account cannot see it, let alone delete it — and the original goes into inbox_NotebookLM/taken/.
const SHARED_INBOX_NAME = 'inbox_NotebookLM';
const TAKEN_NAME = 'taken';
const SKIP_DIRS = new Set(['.venv', 'node_modules', '__pycache__', 'dist']); // at any depth
const MIRROR_EXT = new Set(['.md', '.svg', '.feature', '.txt', '.json']);
const MIRROR_PARALLEL = 6; // uploads at a time
const TREE_PARALLEL = 8; // folders listed at a time when reading what Drive has
// Characters a text may have to become a Google Doc. A Doc holds about 1 020 000, but Google converts one of
// 700 000 for minutes or never answers (2026-11-25: the history packs hung the deploy) — a bigger text stays a file.
const DOC_MAX = 300_000;
// Drive keeps an app property only while its key and value are at most 124 bytes of UTF-8.
const PROP_MAX = 124;

async function inParallel(items, width, work) {
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(width, items.length) }, async () => {
    while (next < items.length) await work(items[next++]);
  }));
}

const SCOPE = 'https://www.googleapis.com/auth/drive';
const API = 'https://www.googleapis.com/drive/v3';
const UPLOAD = 'https://www.googleapis.com/upload/drive/v3';
const FOLDER = 'application/vnd.google-apps.folder';
const GDOC = 'application/vnd.google-apps.document';
const GSHEET = 'application/vnd.google-apps.spreadsheet';

const args = process.argv.slice(2);
const cmd = args[0] ?? 'status';
const DRY = args.includes('--dry-run');
// --prebuilt: send the notebooks as committed instead of building them again — what GitHub Actions does: it has no
// marketing folder beside the repository, so a skills notebook built there would miss those skills.
const PREBUILT = args.includes('--prebuilt');
const HOOK = cmd === 'hook' || args.includes('--quiet');

class NoLogin extends Error {}

// ---------- auth ----------

function readJson(file) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return null; }
}
function writeJson(file, data) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n', { mode: 0o600 });
}
// In GitHub Actions the credentials come from the repository's secrets, not from files (docs/architecture/docs-sync.md):
//   GOOGLE_OAUTH_CLIENT         the content of oauth-client.json
//   GOOGLE_DRIVE_REFRESH_TOKEN  the refresh token `login` wrote to drive-token.json
const fromEnv = (name) => {
  try { return process.env[name] ? JSON.parse(process.env[name]) : null; } catch { return null; }
};

function client() {
  const c = fromEnv('GOOGLE_OAUTH_CLIENT') ?? readJson(CLIENT_FILE);
  const k = c && (c.installed ?? c.web);
  if (!k) throw new Error(`No OAuth client in ${path.relative(ROOT, CLIENT_FILE)} (Google Cloud → APIs & Services → Credentials → OAuth client «Desktop app» → Download JSON).`);
  return k;
}

let accessToken = null;
async function token() {
  if (accessToken) return accessToken;
  const t = process.env.GOOGLE_DRIVE_REFRESH_TOKEN ? { refresh_token: process.env.GOOGLE_DRIVE_REFRESH_TOKEN } : readJson(TOKEN_FILE);
  if (!t?.refresh_token) throw new NoLogin('Not signed in to Google Drive: node scripts/docs-sync.mjs login');
  const { client_id, client_secret } = client();
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    body: new URLSearchParams({ client_id, client_secret, refresh_token: t.refresh_token, grant_type: 'refresh_token' }),
  });
  const j = await res.json();
  if (!res.ok) {
    if (j.error === 'invalid_grant') throw new NoLogin('The Google sign-in expired or was revoked: node scripts/docs-sync.mjs login');
    throw new Error(`Google token: ${j.error} ${j.error_description ?? ''}`);
  }
  accessToken = j.access_token;
  return accessToken;
}

async function login() {
  const { client_id, client_secret } = client();
  const server = createServer();
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const redirect = `http://127.0.0.1:${server.address().port}`;
  const url = 'https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({
    client_id, redirect_uri: redirect, response_type: 'code', scope: SCOPE, access_type: 'offline', prompt: 'consent',
  });
  console.log('Opening the browser to sign in to Google. If it does not open, go to:\n' + url);
  execFile('open', [url], () => {});
  const code = await new Promise((resolve, reject) => {
    server.on('request', (req, res) => {
      const q = new URL(req.url, redirect).searchParams;
      if (!q.get('code') && !q.get('error')) { res.end(); return; }
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
      res.end(q.get('code') ? '<p>Pulsar Kids docs: signed in. You can close this tab.</p>' : `<p>${q.get('error')}</p>`);
      server.close();
      q.get('code') ? resolve(q.get('code')) : reject(new Error(`Google sign-in: ${q.get('error')}`));
    });
  });
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    body: new URLSearchParams({ client_id, client_secret, code, redirect_uri: redirect, grant_type: 'authorization_code' }),
  });
  const j = await res.json();
  if (!res.ok || !j.refresh_token) throw new Error(`Google sign-in: ${j.error ?? 'no refresh token'} ${j.error_description ?? ''}`);
  writeJson(TOKEN_FILE, { refresh_token: j.refresh_token, scope: j.scope, created: new Date().toISOString() });
  accessToken = j.access_token;
  console.log(`Signed in. Token saved to ${path.relative(ROOT, TOKEN_FILE)}.`);
  await folders();
  await status();
}

// ---------- Drive REST ----------

const RETRIES = [2_000, 5_000, 15_000]; // ms to wait before asking again after 429 / 5xx / no answer
const REQUEST_TIMEOUT_MS = 90_000; // one Drive request, an upload included

async function drive(method, url, { query, json, body, headers, raw, timeoutMs = REQUEST_TIMEOUT_MS, label, retryTimeout = true } = {}) {
  const u = new URL(url);
  for (const [k, v] of Object.entries({ supportsAllDrives: 'true', ...query })) u.searchParams.set(k, v);
  // Google answers 429 / 5xx now and then (a big Google Doc to convert, too many requests): wait and ask again.
  // A connection Google leaves hanging must not hang the deploy with it (2026-11-25: three uploads stuck for good):
  // every request has a time limit, and a dropped or timed-out one is asked again like a 5xx.
  let res;
  for (let attempt = 0; ; attempt++) {
    try {
      res = await fetch(u, {
        method,
        headers: { authorization: `Bearer ${await token()}`, ...(json ? { 'content-type': 'application/json' } : {}), ...headers },
        body: json ? JSON.stringify(json) : body,
        signal: AbortSignal.timeout(timeoutMs),
      });
    } catch (e) {
      const why = e.name === 'TimeoutError' ? `немає відповіді ${timeoutMs / 1000} с` : (e.cause?.code ?? e.message);
      // A timed-out upload may still be finished by Google: the caller checks instead of sending it again.
      if (e instanceof NoLogin || attempt === RETRIES.length || (e.name === 'TimeoutError' && !retryTimeout)) {
        const err = new Error(`Drive ${method} ${u.pathname}: ${why}`);
        err.timeout = e.name === 'TimeoutError';
        throw err;
      }
      // Said at once, not after every retry has run out (2026-11-26: six silent minutes before the error).
      if (label) console.log(`\n  ⚠️  ${label}: ${why} — спроба ${attempt + 2} з ${RETRIES.length + 1} за ${RETRIES[attempt] / 1000} с`);
      await new Promise((r) => setTimeout(r, RETRIES[attempt]));
      continue;
    }
    if (!(res.status === 429 || res.status >= 500) || attempt === RETRIES.length) break;
    if (label) console.log(`\n  ⚠️  ${label}: Google відповів ${res.status} — спроба ${attempt + 2} з ${RETRIES.length + 1} за ${RETRIES[attempt] / 1000} с`);
    await new Promise((r) => setTimeout(r, RETRIES[attempt]));
  }
  if (!res.ok) {
    const text = await res.text();
    if (text.includes('accessNotConfigured') || text.includes('SERVICE_DISABLED')) {
      throw new Error('Google Drive API is off in the project: https://console.cloud.google.com/apis/library/drive.googleapis.com?project=pulsarkids-512310 → Enable');
    }
    let reason = '';
    try { reason = JSON.parse(text).error?.message ?? ''; } catch { reason = text.slice(0, 200); }
    if (res.status === 403) throw new Error(`немає доступу (403): ${reason} — цей Google-акаунт не має права на файл чи папку (поділіться нею з ним як «Редактор» або увійдіть іншим: node scripts/docs-sync.mjs login)`);
    if (res.status === 404) throw new Error(`не знайдено (404): ${reason} — файл чи папку видалено або вона не доступна цьому акаунту`);
    if (res.status === 401) throw new NoLogin(`вхід Google більше не дійсний (401): node scripts/docs-sync.mjs login`);
    throw new Error(`Drive ${method} ${u.pathname}: ${res.status} ${reason}`);
  }
  if (raw) return Buffer.from(await res.arrayBuffer());
  return res.status === 204 ? null : res.json();
}

async function list(q, fields = 'id,name,mimeType,md5Checksum,appProperties') {
  const out = [];
  let pageToken;
  do {
    const r = await drive('GET', `${API}/files`, {
      query: { q, fields: `nextPageToken,files(${fields})`, pageSize: '1000', ...(pageToken ? { pageToken } : {}) },
    });
    out.push(...r.files);
    pageToken = r.nextPageToken;
  } while (pageToken);
  return out;
}
const esc = (s) => s.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
const children = (id) => list(`'${id}' in parents and trashed=false`);

async function folder(name, parent) {
  const found = await list(`name='${esc(name)}' and mimeType='${FOLDER}' and '${parent}' in parents and trashed=false`);
  if (found[0]) return found[0].id;
  if (DRY) return `dry:${name}`;
  return (await drive('POST', `${API}/files`, { query: { fields: 'id' }, json: { name, mimeType: FOLDER, parents: [parent] } })).id;
}

async function folderExists(id) {
  try {
    const f = await drive('GET', `${API}/files/${id}`, { query: { fields: 'id,trashed' } });
    return !f.trashed;
  } catch (e) {
    if (e instanceof NoLogin) throw e;
    return false;
  }
}

async function folders() {
  let state = readJson(STATE_FILE) ?? {};
  if (state.root !== DRIVE_ROOT) state = { root: DRIVE_ROOT };
  let changed = false;
  if (!await folderExists(DRIVE_ROOT)) throw new Error(`The Drive folder ${link(DRIVE_ROOT)} is not reachable with this sign-in (shared with this account?)`);
  async function ensure(key, name, parent) {
    if (state[key] && await folderExists(state[key])) return state[key];
    state[key] = await folder(name, parent);
    changed = true;
    return state[key];
  }
  const mirrors = {};
  for (const m of MIRRORS) mirrors[m.key] = await ensure(m.key, m.name, DRIVE_ROOT);
  const mirror = mirrors.mirror;
  const inbox = await ensure('inbox', NEW_NAME, DRIVE_ROOT);
  const synced = await ensure('synced', SYNCED_NAME, inbox);
  const shared = await ensure('shared', SHARED_INBOX_NAME, DRIVE_ROOT);
  const taken = await ensure('taken', TAKEN_NAME, shared);
  if (changed && !DRY) writeJson(STATE_FILE, state);
  return { root: DRIVE_ROOT, mirror, mirrors, inbox, synced, shared, taken };
}

const link = (id) => `https://drive.google.com/drive/folders/${id}`;

// ---------- pull: Drive New → docs/inbox ----------

function freeName(dir, name) {
  const ext = path.extname(name);
  const base = name.slice(0, name.length - ext.length);
  let candidate = name;
  for (let i = 2; fs.existsSync(path.join(dir, candidate)); i++) candidate = `${base} (${i})${ext}`;
  return candidate;
}
const safe = (s) => s.replace(/[/\\:*?"<>|\u0000-\u001f]/g, '_').trim() || 'document';

// ---------- intake: inbox_NotebookLM (second account) → inbox/ (the owner's own copy) ----------

async function intake() {
  const { inbox, shared, taken } = await folders();
  const files = (await children(shared)).filter((f) => f.mimeType !== FOLDER);
  let copied = 0, already = 0;
  const problems = [];
  for (const f of files) {
    try {
      // Taken before (a copy that names this original): never copied twice.
      const copies = await list(`appProperties has { key='pulsarSrc' and value='${esc(f.id)}' } and trashed=false`, 'id');
      if (copies.length) already++;
      else if (!DRY) {
        await drive('POST', `${API}/files/${f.id}/copy`, {
          query: { fields: 'id' },
          json: { name: f.name, parents: [inbox], appProperties: { pulsarSrc: f.id } },
        });
        copied++;
      } else copied++;
      if (!DRY) {
        // The original out of the way, so the second account sees it was taken. Not the owner's file: if Drive does
        // not let it be moved, it stays — the copy is safe either way.
        try {
          await drive('PATCH', `${API}/files/${f.id}`, { query: { addParents: taken, removeParents: shared, fields: 'id' }, json: {} });
        } catch (e) {
          if (e instanceof NoLogin) throw e;
          problems.push(`${f.name}: скопійовано, але оригінал лишився в ${SHARED_INBOX_NAME} (${e.message.split('\n')[0]})`);
        }
      }
    } catch (e) {
      if (e instanceof NoLogin) throw e;
      problems.push(`${f.name}: не скопійовано (${e.message.split('\n')[0]})`);
    }
  }
  if (copied || problems.length || !HOOK) {
    console.log(`Google Drive «${SHARED_INBOX_NAME}» → «${NEW_NAME}»${DRY ? ' (dry run)' : ''}: ${copied} скопійовано, ${already} уже були.`);
  }
  for (const p of problems) console.log(`   ⚠️  ${p}`);
  if (problems.length && !HOOK) process.exitCode = 1;
  return copied;
}

// ---------- intake happens in ONE place: GitHub Actions (drive-intake.yml); this side only asks for a run ----------

const REPO = process.env.GITHUB_REPO || 'yuriiluchyshyn/wonderkids';
const GH_USER = process.env.GITHUB_OWNER_USER || 'yuriiluchyshyn';
const INTAKE_WORKFLOW = 'drive-intake.yml';

function gh(argv) {
  // As the account that owns the repository, whichever gh account is active.
  const token = execFileSync('gh', ['auth', 'token', '--user', GH_USER], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  return execFileSync('gh', argv, { encoding: 'utf8', env: { ...process.env, GH_TOKEN: token }, stdio: ['ignore', 'pipe', 'pipe'] }).trim();
}

/** Asks GitHub to run drive-intake.yml; with `wait`, until it is over (so a pull right after sees what it copied). */
async function requestIntake({ wait = false } = {}) {
  const since = new Date(Date.now() - 5_000).toISOString();
  gh(['workflow', 'run', INTAKE_WORKFLOW, '--repo', REPO, '--ref', 'main']);
  if (!wait) return;
  let run = null;
  for (let i = 0; i < 15 && !run; i++) {
    await new Promise((r) => setTimeout(r, 2_000));
    const runs = JSON.parse(gh(['run', 'list', '--repo', REPO, '--workflow', INTAKE_WORKFLOW, '--event', 'workflow_dispatch', '--limit', '5', '--json', 'databaseId,createdAt']));
    run = runs.find((r) => r.createdAt >= since) ?? null;
  }
  if (!run) throw new Error(`GitHub did not start ${INTAKE_WORKFLOW} — is it on main yet?`);
  if (!HOOK) console.log(`GitHub Actions «Drive intake» (run ${run.databaseId}): чекаю…`);
  gh(['run', 'watch', String(run.databaseId), '--repo', REPO, '--exit-status', '--interval', '5']);
}

async function pull() {
  // --fresh: first the one place that copies inbox_NotebookLM → inbox runs (GitHub), and is waited for.
  if (args.includes('--fresh')) {
    try {
      await requestIntake({ wait: true });
    } catch (e) {
      console.log(`⚠️  «Drive intake» на GitHub не відпрацював: ${String(e.message).split('\n')[0]} — беру те, що вже є в inbox`);
    }
  }
  const { inbox, synced } = await folders();
  const files = (await children(inbox)).filter((f) => f.mimeType !== FOLDER);
  const got = [];
  const skipped = [];
  for (const f of files) {
    let data;
    let name = safe(f.name);
    if (f.mimeType === GDOC) {
      data = await drive('GET', `${API}/files/${f.id}/export`, { query: { mimeType: 'text/markdown' }, raw: true });
      if (!name.toLowerCase().endsWith('.md')) name += '.md';
    } else if (f.mimeType === GSHEET) {
      data = await drive('GET', `${API}/files/${f.id}/export`, { query: { mimeType: 'text/csv' }, raw: true });
      if (!name.toLowerCase().endsWith('.csv')) name += '.csv';
    } else if (f.mimeType.startsWith('application/vnd.google-apps.')) {
      skipped.push(`${f.name} (${f.mimeType.split('.').pop()}: save it as a Google Doc or a file)`);
      continue;
    } else {
      data = await drive('GET', `${API}/files/${f.id}`, { query: { alt: 'media' }, raw: true });
    }
    name = freeName(INBOX, name);
    if (DRY) { got.push(name); continue; }
    fs.mkdirSync(INBOX, { recursive: true });
    fs.writeFileSync(path.join(INBOX, name), data);
    await drive('PATCH', `${API}/files/${f.id}`, { query: { addParents: synced, removeParents: inbox, fields: 'id' }, json: {} });
    got.push(name);
  }
  if (got.length) console.log(`docs/inbox: ${got.length} new from Google Drive${DRY ? ' (dry run)' : ''} — ${got.join(', ')}. Say «переглянь нові документи».`);
  else if (!HOOK) console.log('Google Drive «inbox»: nothing new.');
  for (const s of skipped) console.log(`Skipped on Drive: ${s}`);
  return got;
}

// ---------- push: docs/ and .claude/ → Drive ----------

/** Shows how far a long job is: done / all, per cent and about how long is left. One line, redrawn on a terminal. */
// One live line for scripts/deploy.sh (PULSAR_LIVE_PROGRESS=1): what every part of the push is on, «▶ …», printed at
// most every 0.7 s; deploy.sh shows the last such line of its log beside the step's time.
const LIVE = process.env.PULSAR_LIVE_PROGRESS === '1';
/** «1 файл», «3 файли», «12 файлів». */
const many = (n, [one, few, lots]) => {
  const m10 = n % 10, m100 = n % 100;
  return `${n} ${m10 === 1 && m100 !== 11 ? one : m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14) ? few : lots}`;
};
const FILES = ['файл', 'файли', 'файлів'], FOLDERS = ['папка', 'папки', 'папок'];
const liveParts = new Map();
let liveShown = 0, liveTimer = null;
function live(key, text) {
  if (!LIVE) return;
  if (text == null) liveParts.delete(key); else liveParts.set(key, text);
  const print = () => { liveTimer = null; liveShown = Date.now(); if (liveParts.size) console.log(`▶ ${[...liveParts.values()].join(' · ')}`); };
  const wait = 700 - (Date.now() - liveShown);
  if (wait <= 0) print();
  else if (!liveTimer) { liveTimer = setTimeout(print, wait); liveTimer.unref(); }
}

class Progress {
  constructor(label, total) {
    this.label = label;
    this.total = total;
    this.done = 0;
    this.start = Date.now();
    this.shown = 0;
    this.tty = Boolean(process.stdout.isTTY);
  }
  tick() {
    this.done++;
    const now = Date.now();
    // On a terminal every file; in a log (GitHub Actions, the session hook) at most every 10 s.
    if (this.tty || now - this.shown >= 10_000 || this.done === this.total) this.show(now);
  }
  show(now = Date.now()) {
    if (this.total) live(this.label.trim(), `${this.label.trim()}: ${this.done} з ${many(this.total, FILES)}`);
    if (HOOK || !this.total) return;
    this.shown = now;
    const pct = Math.floor((this.done / this.total) * 100);
    const left = this.done ? ((now - this.start) / this.done) * (this.total - this.done) : 0;
    const eta = this.done === this.total ? `за ${clock(now - this.start)}` : this.done ? `лишилось ~${clock(left)}` : 'рахую…';
    const line = `${this.label}: ${this.done}/${this.total} (${pct}%) · ${eta}`;
    if (this.tty) process.stdout.write(`\r${line.padEnd(78)}${this.done === this.total ? '\n' : ''}`);
    else console.log(line);
  }
}
const clock = (ms) => {
  const s = Math.round(ms / 1000);
  return s < 60 ? `${s} с` : `${Math.floor(s / 60)} хв ${String(s % 60).padStart(2, '0')} с`;
};

/** The files of one mirror: relative path → content and md5. A file that cannot be read is told, not skipped silently. */
function localFiles(mirror, unreadable) {
  const out = new Map();
  if (!fs.existsSync(mirror.dir)) return out;
  (function walk(dir, rel) {
    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch (e) {
      unreadable.push(`${mirror.name}/${rel || '.'}: папка не читається (${e.code ?? e.message})`);
      return;
    }
    for (const e of entries) {
      if (e.name.startsWith('.') && e.name !== '.claude') continue;
      const r = rel ? `${rel}/${e.name}` : e.name;
      if (e.isDirectory()) {
        if ((!rel && mirror.excludeTop.has(e.name)) || SKIP_DIRS.has(e.name)) continue;
        walk(path.join(dir, e.name), r);
      } else if (e.isFile() && MIRROR_EXT.has(path.extname(e.name).toLowerCase()) && !(rel === '' && NOTEBOOK_FILE.test(e.name))) {
        try {
          const buf = fs.readFileSync(path.join(dir, e.name));
          out.set(r, { buf, md5: createHash('md5').update(buf).digest('hex') });
        } catch (err) {
          unreadable.push(`${mirror.name}/${r}: немає доступу до файла на диску (${err.code ?? err.message})`);
        }
      }
    }
  })(mirror.dir, '');
  return out;
}

// Remote tree: rel path of the source file → Drive file; folders by rel path.
async function remoteTree(rootId, name = '') {
  const files = new Map();
  const dirs = new Map([['', rootId]]);
  // Level by level: the folders of one level are listed TREE_PARALLEL at a time, then read in the same order a
  // one-by-one walk would read them — the maps (and which copy of a duplicate is «#dup») come out the same.
  let level = [['', rootId]];
  while (level.length) {
    const listed = new Array(level.length);
    await inParallel(level.map((entry, i) => [entry, i]), TREE_PARALLEL, async ([[, id], i]) => { listed[i] = await children(id); });
    const next = [];
    level.forEach(([rel], i) => walkFolder(rel, listed[i], next));
    level = next;
    live(`tree:${name}`, `«${name}»: читаю Диск — ${many(dirs.size, FOLDERS)}, ${many(files.size, FILES)}${level.length ? '…' : ''}`);
  }
  return { files, dirs };

  function walkFolder(rel, list, queue) {
    for (const f of list) {
      if (f.mimeType === FOLDER) {
        const r = rel ? `${rel}/${f.name}` : f.name;
        dirs.set(r, f.id);
        queue.push([r, f.id]);
      } else {
        // No `src` (a path too long to keep): the folder and the name — a Google Doc made of .md lost its extension.
        const name = f.mimeType === GDOC && !f.appProperties?.src && !/\.feature$/i.test(f.name) ? `${f.name}.md` : f.name;
        const src = f.appProperties?.src ?? (rel ? `${rel}/${name}` : name);
        if (files.has(src)) files.set(`${src}#dup:${f.id}`, f); else files.set(src, f);
      }
    }
  }
}

function multipart(meta, buf, type) {
  const b = `pulsar${Date.now().toString(36)}`;
  const body = Buffer.concat([
    Buffer.from(`--${b}\r\ncontent-type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(meta)}\r\n--${b}\r\ncontent-type: ${type}\r\n\r\n`),
    buf,
    Buffer.from(`\r\n--${b}--`),
  ]);
  return { body, headers: { 'content-type': `multipart/related; boundary=${b}` } };
}

const TYPES = { '.md': 'text/markdown', '.feature': 'text/plain', '.txt': 'text/plain', '.json': 'application/json', '.svg': 'image/svg+xml' };

/** One mirror: what changed goes up, what is gone comes down. Returns the problems it met. */
async function pushMirror(mirror, folderId) {
  const problems = [];
  const local = localFiles(mirror, problems);
  if (!HOOK) console.log(`Google Drive «${mirror.name}»: ${local.size} файлів тут, дивлюся, що вже є на Диску…`);
  const remote = DRY && folderId.startsWith('dry:') ? { files: new Map(), dirs: new Map([['', folderId]]) } : await remoteTree(folderId, mirror.name);
  let created = 0, updated = 0, removed = 0, same = 0;

  async function dirId(rel) {
    if (remote.dirs.has(rel)) return remote.dirs.get(rel);
    const parent = await dirId(path.posix.dirname(rel) === '.' ? '' : path.posix.dirname(rel));
    const id = await folder(path.posix.basename(rel), parent);
    remote.dirs.set(rel, id);
    return id;
  }

  // Folders first, one by one (two uploads must not make one folder twice); then the files, a few at a time.
  const todo = [];
  for (const [rel, { buf, md5 }] of local) {
    const have = remote.files.get(rel);
    // Unchanged since it was sent (same md5 as the copy on Drive): not sent again.
    if (have?.appProperties?.md5 === md5) { same++; continue; }
    if (DRY) { have ? updated++ : created++; continue; }
    const dir = path.posix.dirname(rel) === '.' ? '' : path.posix.dirname(rel);
    try {
      todo.push({ rel, buf, md5, have, parent: have ? null : await dirId(dir) });
    } catch (e) {
      problems.push(`${mirror.name}/${rel}: ${e.message.split('\n')[0]}`);
    }
  }
  const gone = [...remote.files].filter(([rel]) => !local.has(rel));
  live(`tree:${mirror.name}`, `«${mirror.name}»: ${many(local.size, FILES)}, ${same} без змін`);
  const progress = new Progress(`  «${mirror.name}» на Диск`, todo.length + gone.length);
  progress.show();

  await inParallel(todo, MIRROR_PARALLEL, async ({ rel, buf, md5, have, parent }) => { // have/parent are reassigned below
    const ext = path.extname(rel).toLowerCase();
    const text = ext === '.md' || ext === '.feature';
    // A Google Doc holds about a million characters: a bigger text (a game's whole task pack) stays a file.
    const asDoc = text && buf.toString('utf8').length <= DOC_MAX;
    const type = TYPES[ext] ?? 'application/octet-stream';
    const props = Buffer.byteLength(`src${rel}`) <= PROP_MAX ? { src: rel, md5 } : { md5 };
    try {
      // A text that was a Google Doc and is now too big for one: the Doc goes, the file is made anew.
      if (have && have.mimeType === GDOC && !asDoc) {
        await drive('DELETE', `${API}/files/${have.id}`);
        have = null;
        parent = await dirId(path.posix.dirname(rel) === '.' ? '' : path.posix.dirname(rel));
      }
      if (have) {
        const { body, headers } = multipart({ appProperties: props }, buf, type);
        await drive('PATCH', `${UPLOAD}/files/${have.id}`, { query: { uploadType: 'multipart', fields: 'id' }, body, headers, label: `${mirror.name}/${rel}` });
        updated++;
      } else {
        const name = asDoc ? path.posix.basename(rel).replace(/\.md$/i, '') : path.posix.basename(rel);
        const meta = { name, parents: [parent], appProperties: props, ...(asDoc ? { mimeType: GDOC } : {}) };
        const { body, headers } = multipart(meta, buf, type);
        await drive('POST', `${UPLOAD}/files`, { query: { uploadType: 'multipart', fields: 'id' }, body, headers, label: `${mirror.name}/${rel}` });
        created++;
      }
    } catch (e) {
      if (e instanceof NoLogin) throw e;
      problems.push(`${mirror.name}/${rel}: ${e.message.split('\n')[0]}`);
    }
    progress.tick();
  });

  for (const [rel, f] of gone) {
    try {
      if (!DRY) await drive('DELETE', `${API}/files/${f.id}`);
      removed++;
    } catch (e) {
      if (e instanceof NoLogin) throw e;
      problems.push(`${mirror.name}/${rel} (видалення): ${e.message.split('\n')[0]}`);
    }
    progress.tick();
  }
  // Folders left empty (longest path first).
  if (!DRY) {
    const keep = new Set(['']);
    for (const rel of local.keys()) for (let d = path.posix.dirname(rel); d !== '.'; d = path.posix.dirname(d)) keep.add(d);
    for (const rel of [...remote.dirs.keys()].sort((a, b) => b.length - a.length)) {
      if (keep.has(rel)) continue;
      try {
        if ((await children(remote.dirs.get(rel))).length === 0) await drive('DELETE', `${API}/files/${remote.dirs.get(rel)}`);
      } catch (e) {
        problems.push(`${mirror.name}/${rel}/ (порожня папка): ${e.message.split('\n')[0]}`);
      }
    }
  }
  if (created + updated + removed || !HOOK) {
    console.log(`Google Drive «${mirror.name}»${DRY ? ' (dry run)' : ''}: ${created} нових, ${updated} змінених, ${removed} видалених, ${same} без змін — не надсилались (${local.size} файлів у дзеркалі).`);
  }
  return problems;
}

async function push() {
  const { root, mirrors } = await folders();
  const problems = [];
  // The notebooks (a few big Docs Google converts slowly) go side by side with the mirrors (many small files).
  const notebooks = pushNotebooks(root).then(() => [], (e) => {
    if (e instanceof NoLogin) throw e;
    return [`Gemini notebooks: ${e.message.split('\n')[0]}`];
  });
  const mirrored = (async () => {
    const out = [];
    for (const m of MIRRORS) out.push(...(await pushMirror(m, mirrors[m.key])));
    return out;
  })();
  const [fromNotebooks, fromMirrors] = await Promise.all([notebooks, mirrored]);
  problems.push(...fromNotebooks, ...fromMirrors);
  if (problems.length) {
    console.log(`\n⚠️  Не надіслано на Диск: ${problems.length}`);
    for (const p of problems) console.log(`   • ${p}`);
    if (!HOOK) process.exitCode = 1;
  }
}

// ---------- the notebooks: docs/*-gemini-notebook*.md → one Google Doc per file in the root folder ----------

/** The notebooks' files as they are on disk (`--prebuilt`): part 1, 2, … while the next one exists. */
function committedNotebooks(notebooks, partFile, partTitle) {
  return notebooks.map((notebook) => {
    const files = [];
    for (let n = 1; fs.existsSync(partFile(notebook, n)); n++) {
      files.push({ file: partFile(notebook, n), title: partTitle(notebook, n), text: fs.readFileSync(partFile(notebook, n), 'utf8') });
    }
    return { notebook, files, changed: false };
  });
}

const NOTEBOOK_TIMEOUT_MS = 300_000; // Google turns a big Markdown into a Google Doc slowly: 1 MB took over 90 s
const NOTEBOOK_SETTLE = [15_000, 30_000, 60_000]; // after a timeout: look whether Google finished it anyway

/** One notebook part → its Google Doc. Says what it sends and how it went, every line at once. */
/** Sends one part; → its Drive id. */
async function sendNotebook({ root, old, title, buf, props, key }) {
  const size = `${(buf.length / 1024 / 1024).toFixed(1)} МБ`;
  const label = `«${title}» (${size})`;
  const t0 = Date.now();
  if (!HOOK) console.log(`  → надсилаю ${label}…`);
  const opts = { query: { uploadType: 'multipart', fields: 'id' }, timeoutMs: NOTEBOOK_TIMEOUT_MS, label, retryTimeout: false };
  let id = old?.id;
  try {
    if (old) {
      const { body, headers } = multipart({ name: title, appProperties: props }, buf, 'text/markdown');
      await drive('PATCH', `${UPLOAD}/files/${old.id}`, { ...opts, body, headers });
    } else {
      const { body, headers } = multipart({ name: title, parents: [root], mimeType: GDOC, appProperties: props }, buf, 'text/markdown');
      id = (await drive('POST', `${UPLOAD}/files`, { ...opts, body, headers }))?.id;
    }
  } catch (e) {
    if (!e.timeout) {
      console.log(`  ✗ ${label}: ${e.message.split('\n')[0]}`);
      throw e;
    }
    // The connection timed out, but Google may still be converting: the Doc carries our md5 once it is done.
    console.log(`  ⚠️  ${label}: Google не відповів за ${NOTEBOOK_TIMEOUT_MS / 1000} с — перевіряю, чи файл таки оновився…`);
    for (const wait of NOTEBOOK_SETTLE) {
      await new Promise((r) => setTimeout(r, wait));
      const now = await list(`'${root}' in parents and trashed=false and appProperties has { key='part' and value='${esc(key)}' }`);
      const done = now.find((f) => f.appProperties?.md5 === props.md5);
      if (done) {
        if (!HOOK) console.log(`  ✓ ${label}: на Диску, Google дописав його сам · ${clock(Date.now() - t0)}`);
        return done.id;
      }
    }
    console.log(`  ✗ ${label}: не завантажено — Google не відповів за ${NOTEBOOK_TIMEOUT_MS / 1000} с і файл на Диску старий`);
    throw new Error(`«${title}» (${size}): Google не відповів за ${NOTEBOOK_TIMEOUT_MS / 1000} с, файл на Диску не оновився — запустіть ще раз: node scripts/docs-sync.mjs push`);
  }
  if (!HOOK) console.log(`  ✓ ${label} · ${clock(Date.now() - t0)}`);
  return id;
}

async function pushNotebooks(root) {
  // Built fresh (and split into _2, _3… by docs-notebook.mjs), so Drive never gets a stale one.
  const { writeAll, NOTEBOOKS, partFile, partTitle, markSynced, versionOf } = await import('./docs-notebook.mjs');
  const built = PREBUILT ? committedNotebooks(NOTEBOOKS, partFile, partTitle) : writeAll({ check: DRY });
  const have = await list(`'${root}' in parents and trashed=false and appProperties has { key='pulsar' and value='notebook' }`);
  const wanted = new Set();
  let sent = 0, total = 0, notebooksDone = 0;
  const links = new Map(); // part → { title, id }: printed at the end, for adding them to Gemini
  // Every part that changed, of every notebook, is sent at once (Google converts each into a Doc for a long while);
  // a notebook is marked as sent in its changelog only once all of its parts are on Drive.
  const sending = built.map(({ notebook, files }) => {
    const parts = [];
    for (let i = 0; i < files.length; i++) {
      const { title, text } = files[i];
      const key = `${notebook.id}:${i + 1}`;
      wanted.add(key);
      total++;
      const buf = Buffer.from(text, 'utf8');
      const md5 = createHash('md5').update(buf).digest('hex');
      const old = have.find((f) => f.appProperties?.part === key);
      if (old) links.set(key, { title, id: old.id });
      // Unchanged since it was sent: not sent again.
      if (old && old.appProperties?.md5 === md5 && old.name === title) continue;
      const props = { pulsar: 'notebook', part: key, md5 };
      sent++;
      if (DRY) continue;
      parts.push(sendNotebook({ root, old, title, buf, props, key }).then((id) => {
        if (id) links.set(key, { title, id });
        notebooksDone++;
        live('notebooks', `блокноти Gemini: ${notebooksDone}/${sent} надіслано`);
      }));
    }
    return Promise.all(parts).then(() => {
      // Every part of this notebook is on Drive now: the changelog says so.
      if (!DRY && files.length && markSynced(notebook, versionOf(files[0].text)) && !HOOK) {
        console.log(`  ${notebook.title}: версію ${versionOf(files[0].text)} позначено в журналі як надіслану`);
      }
    });
  });
  if (sent && !DRY) live('notebooks', `блокноти Gemini: 0/${sent} надіслано`);
  const failed = (await Promise.allSettled(sending)).find((r) => r.status === 'rejected');
  if (failed) throw failed.reason;
  let removed = 0;
  for (const f of have) {
    if (wanted.has(f.appProperties?.part)) continue;
    removed++;
    if (!DRY) await drive('DELETE', `${API}/files/${f.id}`);
  }
  if (!HOOK) {
    // The order of the notebooks and their parts; «✓» so that scripts/deploy.sh shows these lines.
    console.log(`  ✓ Блокноти для Gemini (усі частини підключити як джерела): https://drive.google.com/drive/folders/${root}`);
    const clip = [];
    for (const { notebook, files } of built) {
      files.forEach((_, i) => {
        const l = links.get(`${notebook.id}:${i + 1}`);
        if (!l) return;
        const url = `https://docs.google.com/document/d/${l.id}/edit`;
        console.log(`  ✓ ${l.title}: ${url}`);
        clip.push(`${l.title}\n${url}`);
      });
    }
    // Under scripts/deploy.sh on the Mac: the links are also put on the clipboard — a terminal has no copy buttons.
    if (LIVE && clip.length && process.platform === 'darwin') {
      try {
        execFileSync('pbcopy', { input: `${clip.join('\n\n')}\n` });
        console.log(`  ✓ 📋 Усі ${many(clip.length, ['посилання', 'посилання', 'посилань'])} — у буфері обміну (⌘V)`);
      } catch { /* no clipboard: the lines above are enough */ }
    }
  }
  if (sent || removed || !HOOK) console.log(`Google Drive, Gemini notebooks${DRY ? ' (dry run)' : ''}: ${sent} з ${total} надіслано, ${total - sent} без змін, ${removed} видалено — ${built.map((b) => b.files.map((f) => f.title).join(', ')).join('; ')}.`);
}

// ---------- backups of the database: an encrypted dump → «Pulsar Kids Backups» (the owner's alone) ----------
// Called by .github/workflows/db-backup.yml (docs/architecture/backups.md). The folder is NOT inside «Pulsar Kids»:
// that one is shared with the second account; the backups are nobody's but the owner's.

const BACKUP_FOLDER = process.env.GDRIVE_BACKUP_FOLDER_NAME || 'Pulsar Kids Backups';
const BACKUP_KEEP_DAYS = Number(process.env.BACKUP_KEEP_DAYS || 14);

async function backupFolder() {
  return folder(BACKUP_FOLDER, 'root');
}

/** A big file in one go would not do (multipart stops at 5 MB): a resumable upload, the whole file in one PUT. */
async function uploadResumable(file, parent) {
  const buf = fs.readFileSync(file);
  const start = new URL(`${UPLOAD}/files`);
  start.searchParams.set('uploadType', 'resumable');
  start.searchParams.set('supportsAllDrives', 'true');
  const res = await fetch(start, {
    method: 'POST',
    headers: { authorization: `Bearer ${await token()}`, 'content-type': 'application/json', 'x-upload-content-type': 'application/octet-stream', 'x-upload-content-length': String(buf.length) },
    body: JSON.stringify({ name: path.basename(file), parents: [parent], appProperties: { pulsar: 'db-backup' } }),
  });
  if (!res.ok) throw new Error(`Drive: не почалося завантаження ${path.basename(file)}: ${res.status} ${(await res.text()).slice(0, 200)}`);
  const session = res.headers.get('location');
  for (let attempt = 0; ; attempt++) {
    const put = await fetch(session, { method: 'PUT', headers: { 'content-type': 'application/octet-stream' }, body: buf });
    if (put.ok) return (await put.json()).id;
    if (attempt === RETRIES.length || !(put.status === 429 || put.status >= 500)) {
      throw new Error(`Drive: ${path.basename(file)} не завантажено: ${put.status} ${(await put.text()).slice(0, 200)}`);
    }
    await new Promise((r) => setTimeout(r, RETRIES[attempt]));
  }
}

async function backupUpload(file) {
  if (!file || !fs.existsSync(file)) throw new Error('Usage: node scripts/docs-sync.mjs backup-upload <encrypted dump>');
  const size = fs.statSync(file).size;
  if (size < 1024) throw new Error(`${file}: ${size} байт — замало для дампу бази, щось не так`);
  const parent = await backupFolder();
  const id = await uploadResumable(file, parent);
  console.log(`✓ «${BACKUP_FOLDER}»: ${path.basename(file)} (${(size / 1048576).toFixed(1)} МБ) → https://drive.google.com/file/d/${id}`);
  // Older than BACKUP_KEEP_DAYS — removed; the newest is never removed, whatever its age.
  const all = (await list(`'${parent}' in parents and trashed=false and appProperties has { key='pulsar' and value='db-backup' }`, 'id,name,createdTime'))
    .sort((a, b) => b.createdTime.localeCompare(a.createdTime));
  const cut = Date.now() - BACKUP_KEEP_DAYS * 86_400_000;
  let removed = 0;
  for (const f of all.slice(1)) {
    if (Date.parse(f.createdTime) < cut) {
      await drive('DELETE', `${API}/files/${f.id}`);
      removed++;
    }
  }
  console.log(`  копій на Диску: ${all.length - removed} (зберігаються ${BACKUP_KEEP_DAYS} днів${removed ? `, прибрано старих: ${removed}` : ''})`);
}

async function backupList() {
  const parent = await backupFolder();
  const all = (await list(`'${parent}' in parents and trashed=false`, 'id,name,createdTime,size')).sort((a, b) => b.createdTime.localeCompare(a.createdTime));
  console.log(`«${BACKUP_FOLDER}»: ${link(parent)}`);
  for (const f of all) console.log(`  ${f.createdTime.slice(0, 16).replace('T', ' ')}  ${(Number(f.size || 0) / 1048576).toFixed(1).padStart(7)} МБ  ${f.name}`);
  if (!all.length) console.log('  (порожньо)');
}

// ---------- share / status / hook ----------

async function share(email) {
  if (!/^[^@\s]+@[^@\s]+$/.test(email ?? '')) throw new Error('Usage: node scripts/docs-sync.mjs share <google-account-email>');
  // Reads everything (the notebooks, the mirrors); adds only to the shared inbox — never to the private inbox/.
  const { root, shared } = await folders();
  for (const [id, role] of [[root, 'reader'], [shared, 'writer']]) {
    await drive('POST', `${API}/files/${id}/permissions`, {
      query: { sendNotificationEmail: 'false', fields: 'id' },
      json: { type: 'user', role, emailAddress: email },
    });
  }
  console.log(`${email}: reads the Pulsar Kids folder (notebooks and docs/), writes into «${SHARED_INBOX_NAME}» only.`);
}

async function status() {
  const { root, mirrors, inbox, shared } = await folders();
  console.log(`Signed in to Google Drive.\n  Pulsar Kids (Gemini notebooks + docs/ + .claude/ + inbox/): ${link(root)}`);
  for (const m of MIRRORS) console.log(`  ${m.name}/ (mirror of pulsar-kids/${m.name}/): ${link(mirrors[m.key])}`);
  console.log(`  inbox/ (the owner's own, → docs/inbox): ${link(inbox)}`);
  console.log(`  ${SHARED_INBOX_NAME}/ (the second account adds here → copied into inbox/): ${link(shared)}`);
}

async function hook() {
  if (!readJson(TOKEN_FILE)?.refresh_token) return; // not set up yet: say nothing
  // The shared inbox is taken by GitHub (drive-intake.yml): ask for a run, do not wait — what it copies comes with the
  // next pull (`pull --fresh` waits for it).
  try {
    await requestIntake();
  } catch {
    /* no gh, no network, workflow not on main yet: the session starts anyway */
  }
  await pull();
  // push can take a while on a big change: in the background, output to scripts/docs-sync.log
  const out = fs.openSync(LOG_FILE, 'a');
  fs.writeSync(out, `\n[${new Date().toISOString()}] push\n`);
  spawn(process.execPath, [fileURLToPath(import.meta.url), 'push'], { detached: true, stdio: ['ignore', out, out] }).unref();
}

const commands = { login, intake, pull, push, share: () => share(args[1]), status, hook, 'backup-upload': () => backupUpload(args[1]), 'backup-list': backupList };
const run = commands[cmd];
if (!run) {
  console.error('Usage: node scripts/docs-sync.mjs login | intake | pull [--fresh] | push [--dry-run] [--prebuilt] | share <email> | status | backup-upload <file> | backup-list');
  process.exit(2);
}
try {
  await run();
} catch (e) {
  if (HOOK) {
    // a session must start anyway: one short line, never a failure
    if (!(e instanceof NoLogin)) console.log(`docs-sync: ${e.message.split('\n')[0]}`);
    process.exit(0);
  }
  console.error(e.message);
  process.exit(1);
}
