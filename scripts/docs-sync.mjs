#!/usr/bin/env node
//
// Pulsar Kids documents ↔ the owner's Google Drive, so Gemini reads our documentation and
// what the owner approves in Gemini lands in docs/inbox/ (docs/architecture/docs-sync.md).
//
// On Drive everything lives in ONE folder (DRIVE_ROOT, the owner's «Pulsar Kids» folder):
//   Docs Gemini Notebook   Google Docs built from docs/docs-gemini-notebook.md (+ _2, _3… when it outgrows one
//   Skills Gemini Notebook   Google Doc) and .claude/skills-gemini-notebook.md — the sources of the Gemini notebook
//                          Nothing else of the repository goes to Drive: the documents live on GitHub.
//   inbox/                   Gemini → docs/inbox/; what was taken is moved into inbox/synced/
//
//   pull   Drive inbox/ → docs/inbox/  (a Google Doc is exported as .md, a Sheet as .csv)
//   push   the notebooks are rebuilt (scripts/docs-notebook.mjs) and sent, one Google Doc per file.
//   login  once: sign in with the owner's Google account (the browser opens)
//   share <email>   another Google account (Gemini's): reads the folder, writes into inbox/
//   status          signed in?, the folder's link
//   hook            what the SessionStart hook runs: pull only (push is a production deploy's job);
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
// Drive gets only the Gemini notebooks (and the inbox flow back): the documents themselves live on GitHub —
// docs/ and .claude/skills/ of this repository; the team reads them in pulsar-kids-team/projects/.
const NOTEBOOK_FILE = /gemini-notebook(_\d+)?\.md$/;
const NEW_NAME = 'inbox';
const SYNCED_NAME = 'synced';
// The shared inbox of the second account (NotebookLM, Gemini): it may add files there and nothing more of ours.
// What it adds is copied by THIS (the owner's) account into the private inbox/ — the copy is the owner's, the second
// account cannot see it, let alone delete it — and the original goes into inbox_NotebookLM/taken/.
const SHARED_INBOX_NAME = 'inbox_NotebookLM';
const TAKEN_NAME = 'taken';
// Drive keeps an app property only while its key and value are at most 124 bytes of UTF-8.
const PROP_MAX = 124;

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
  const inbox = await ensure('inbox', NEW_NAME, DRIVE_ROOT);
  const synced = await ensure('synced', SYNCED_NAME, inbox);
  const shared = await ensure('shared', SHARED_INBOX_NAME, DRIVE_ROOT);
  const taken = await ensure('taken', TAKEN_NAME, shared);
  if (changed && !DRY) writeJson(STATE_FILE, state);
  return { root: DRIVE_ROOT, inbox, synced, shared, taken };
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

// ---------- push: the Gemini notebooks → Drive ----------

// One live line for scripts/deploy.sh (PULSAR_LIVE_PROGRESS=1): what every part of the push is on, «▶ …», printed at
// most every 0.7 s; deploy.sh shows the last such line of its log beside the step's time.
const LIVE = process.env.PULSAR_LIVE_PROGRESS === '1';
/** «1 файл», «3 файли», «12 файлів». */
const many = (n, [one, few, lots]) => {
  const m10 = n % 10, m100 = n % 100;
  return `${n} ${m10 === 1 && m100 !== 11 ? one : m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14) ? few : lots}`;
};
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

const clock = (ms) => {
  const s = Math.round(ms / 1000);
  return s < 60 ? `${s} с` : `${Math.floor(s / 60)} хв ${String(s % 60).padStart(2, '0')} с`;
};

async function push() {
  const { root } = await folders();
  try {
    await pushNotebooks(root);
  } catch (e) {
    if (e instanceof NoLogin) throw e;
    console.log(`\n⚠️  Не надіслано на Диск: Gemini notebooks: ${e.message.split('\n')[0]}`);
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

/** One request with the file's metadata and its bytes (Drive's multipart upload, up to 5 MB). */
function multipart(meta, buf, type) {
  const b = `pulsar${Date.now().toString(36)}`;
  const body = Buffer.concat([
    Buffer.from(`--${b}\r\ncontent-type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(meta)}\r\n--${b}\r\ncontent-type: ${type}\r\n\r\n`),
    buf,
    Buffer.from(`\r\n--${b}--`),
  ]);
  return { body, headers: { 'content-type': `multipart/related; boundary=${b}` } };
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
  // Reads everything (the notebooks); adds only to the shared inbox — never to the private inbox/.
  const { root, shared } = await folders();
  for (const [id, role] of [[root, 'reader'], [shared, 'writer']]) {
    await drive('POST', `${API}/files/${id}/permissions`, {
      query: { sendNotificationEmail: 'false', fields: 'id' },
      json: { type: 'user', role, emailAddress: email },
    });
  }
  console.log(`${email}: reads the Pulsar Kids folder (the notebooks), writes into «${SHARED_INBOX_NAME}» only.`);
}

async function status() {
  const { root, inbox, shared } = await folders();
  console.log(`Signed in to Google Drive.\n  Pulsar Kids (Gemini notebooks + inbox/): ${link(root)}`);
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
  // No push here: the documents are built and sent to Drive only by a production deploy (scripts/deploy.sh).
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
