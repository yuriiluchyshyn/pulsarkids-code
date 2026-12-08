#!/usr/bin/env node
// The versions of what Pulsar Kids deploys (docs/architecture/versions.md): each part has its own semantic version,
// raised by scripts/aws/deploy.sh when that part goes to production. How much it is raised is read from the change
// itself, since the part's last release (its git tag `<part>-v<version>`, else the base given):
//   major — breaks what was there: «BREAKING» in the commit message, `--major <part>`; for the API also an endpoint
//           taken away (a `"/api/…"` route constant removed) or the schema dropping a table or a column;
//   minor — something new: a new source file, a new endpoint, a new table or column, a new Terraform resource;
//   patch — anything else that changed; tests, docs and generated files alone release nothing.
//
//   node scripts/version.mjs                                  — every part's version
//   node scripts/version.mjs plan  --parts "api game" [--base origin/main] [--message "…"] [--major api]
//                                                             — what a release would raise, and why (changes nothing)
//   node scripts/version.mjs apply --parts "api game" …       — the same, written into the version files
//   node scripts/version.mjs tag   --parts "api game"         — tags HEAD `<part>-v<version>` (those not tagged yet)
//   node scripts/version.mjs check --parts "api game site" [--site https://pulsarkids.com] [--api https://api.pulsarkids.com]
//                                                             — what production runs of each part beside this copy's;
//                                                               exit 1 when one differs
//   node scripts/version.mjs live  --part api --url https://api.pulsarkids.com/api/health
//                                                             — exit 0: production runs this very code of the part
//                                                               (its version, and nothing changed in it since its tag)
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SHARED = ['packages/', 'pulsar-kids-ui/'];

/** Each part: where its code lives, where its version is kept, what in it is not released. */
export const PARTS = {
  api: { title: 'API', paths: ['api/'], file: 'api/pom.xml', ignore: [/^api\/src\/test\//, /^api\/target\//] },
  game: { title: 'гра', paths: ['game/', ...SHARED], file: 'game/package.json', lock: 'game', ignore: [/^game\/(tests|e2e|test-results|dist)\//] },
  site: { title: 'сайт', paths: ['website/', ...SHARED], file: 'website/package.json', lock: 'website', ignore: [/^website\/(tests|dist)\//] },
  mail: { title: 'шаблони листів', paths: ['pulsar-kids-mail-templates/'], file: 'pulsar-kids-mail-templates/package.json', lock: 'pulsar-kids-mail-templates', ignore: [/\/email-templates\/brevo\//] },
  infra: { title: 'інфраструктура', paths: ['infra/'], file: 'infra/VERSION', ignore: [/^infra\/state\//] },
};
// Never a release on their own: tests, docs, build output, notes of the tools.
const NEVER = [/(^|\/)(tests?|e2e|__tests__|node_modules|dist|build-output)\//, /\.(test|spec)\.[cm]?[jt]sx?$/, /\.md$/, /\.tsbuildinfo$/, /(^|\/)package-lock\.json$/, /(^|\/)packages\/catalog\/.*\.generated\./];

const LEVELS = ['patch', 'minor', 'major'];

function git(...args) {
  return execFileSync('git', ['-C', ROOT, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 64 * 1024 * 1024 });
}

function gitOrNull(...args) {
  try {
    return git(...args);
  } catch {
    return null;
  }
}

/** The version kept in a part's file. */
export function read(part) {
  const text = fs.readFileSync(path.join(ROOT, PARTS[part].file), 'utf8');
  if (part === 'api') return text.match(/<artifactId>pulsar-api<\/artifactId>\s*<version>([^<]+)<\/version>/)[1];
  if (part === 'infra') return text.trim();
  return JSON.parse(text).version;
}

function write(part, version) {
  const file = path.join(ROOT, PARTS[part].file);
  const text = fs.readFileSync(file, 'utf8');
  if (part === 'api') fs.writeFileSync(file, text.replace(/(<artifactId>pulsar-api<\/artifactId>\s*<version>)[^<]+(<\/version>)/, `$1${version}$2`));
  else if (part === 'infra') fs.writeFileSync(file, `${version}\n`);
  else fs.writeFileSync(file, text.replace(/("version":\s*")[^"]+(")/, `$1${version}$2`));
  // npm keeps the workspaces' versions in the lock too: `npm ci` wants the two alike.
  if (PARTS[part].lock) {
    const lockFile = path.join(ROOT, 'package-lock.json');
    const lock = JSON.parse(fs.readFileSync(lockFile, 'utf8'));
    if (lock.packages?.[PARTS[part].lock]) {
      lock.packages[PARTS[part].lock].version = version;
      fs.writeFileSync(lockFile, `${JSON.stringify(lock, null, 2)}\n`);
    }
  }
}

export function bump(version, level) {
  const [major, minor, patch] = version.split('.').map(Number);
  if (level === 'major') return `${major + 1}.0.0`;
  if (level === 'minor') return `${major}.${minor + 1}.0`;
  return `${major}.${minor}.${patch + 1}`;
}

export const tagOf = (part, version) => `${part}-v${version}`;

/** The files of a part changed since `base` (committed, in the working tree, or new): [{ status, file }]. */
function changes(part, base) {
  const { paths, ignore } = PARTS[part];
  const out = new Map();
  for (const line of (git('diff', '--name-status', '--no-renames', base, '--', ...paths) || '').split('\n')) {
    const [status, file] = line.split('\t');
    if (file) out.set(file, status[0]);
  }
  for (const file of (git('ls-files', '--others', '--exclude-standard', '--', ...paths) || '').split('\n')) if (file) out.set(file, 'A');
  return [...out]
    .map(([file, status]) => ({ file, status }))
    .filter(({ file }) => !NEVER.some((re) => re.test(file)) && !ignore.some((re) => re.test(file)))
    .filter(({ file }) => file !== PARTS[part].file || !onlyVersion(lines(base, file)));
}

const VERSION_LINE = /^\s*(<version>[^<]*<\/version>|"version":\s*"[^"]*",?|\d+\.\d+\.\d+)\s*$/;

/** A version file whose only change is its version: raising it is no change of the part. */
function onlyVersion({ added, removed }) {
  return [...added, ...removed].every((l) => !l.trim() || VERSION_LINE.test(l));
}

/** The lines a file gained and lost since `base`. */
function lines(base, file) {
  const diff = gitOrNull('diff', '--no-color', '-U0', base, '--', file) ?? '';
  const added = [];
  const removed = [];
  for (const line of diff.split('\n')) {
    if (line.startsWith('+++') || line.startsWith('---')) continue;
    if (line.startsWith('+')) added.push(line.slice(1));
    else if (line.startsWith('-')) removed.push(line.slice(1));
  }
  if (!added.length && !removed.length && fs.existsSync(path.join(ROOT, file)) && gitOrNull('cat-file', '-e', `${base}:${file}`) === null) {
    added.push(...fs.readFileSync(path.join(ROOT, file), 'utf8').split('\n'));
  }
  return { added, removed };
}

const ROUTE = /static final String [A-Z0-9_]+ = "\/api\//;

/**
 * How much a part's change raises its version, and why: { level, reasons } — level null, nothing to release.
 * `changed` — [{ status, file }]; `linesOf(file)` — { added, removed }.
 */
export function judge(part, changed, linesOf, { message = '', major = [] } = {}) {
  if (!changed.length) return { level: null, reasons: [] };
  const reasons = { major: [], minor: [], patch: [] };
  if (/\bBREAKING\b/.test(message)) reasons.major.push('BREAKING в описі коміту');
  if (major.includes(part)) reasons.major.push('--major');
  const added = changed.filter((c) => c.status === 'A');
  if (added.length) reasons.minor.push(`нові файли: ${added.length} (${added.slice(0, 3).map((c) => path.basename(c.file)).join(', ')}${added.length > 3 ? '…' : ''})`);
  for (const { file } of changed) {
    if (part === 'api' && /Routes\.java$/.test(file)) {
      const { added: plus, removed: minus } = linesOf(file);
      const key = (l) => l.match(/"(\/api\/[^"]*)"/)?.[1];
      const now = new Set(plus.filter((l) => ROUTE.test(l)).map(key));
      const gone = minus.filter((l) => ROUTE.test(l)).map(key).filter((p) => !now.has(p));
      const fresh = [...now].filter((p) => !minus.some((l) => key(l) === p));
      if (gone.length) reasons.major.push(`прибрано адреси API: ${gone.join(', ')}`);
      if (fresh.length) reasons.minor.push(`нові адреси API: ${fresh.join(', ')}`);
    }
    if (part === 'api' && /schema\.sql$/.test(file)) {
      const { added: plus } = linesOf(file);
      const live = plus.filter((l) => !/^\s*--/.test(l));
      if (live.some((l) => /\bDROP\s+(TABLE|COLUMN)\b/i.test(l) || /\bALTER\s+TABLE\b.*\bDROP\b/i.test(l))) reasons.major.push('схема видаляє таблицю чи колонку');
      if (live.some((l) => /\bCREATE\s+TABLE\b/i.test(l) || /\bADD\s+COLUMN\b/i.test(l))) reasons.minor.push('нова таблиця чи колонка');
    }
    if (part === 'infra' && /\.tf$/.test(file)) {
      const { added: plus, removed: minus } = linesOf(file);
      if (plus.some((l) => /^\s*(resource|module)\s+"/.test(l))) reasons.minor.push(`новий ресурс Terraform (${path.basename(file)})`);
      if (minus.some((l) => /^\s*(resource|module)\s+"/.test(l)) && !plus.some((l) => /^\s*(resource|module)\s+"/.test(l))) reasons.patch.push(`прибрано ресурс (${path.basename(file)})`);
    }
  }
  reasons.patch.push(`змінено файлів: ${changed.length}`);
  const level = [...LEVELS].reverse().find((l) => reasons[l].length);
  return { level, reasons: reasons[level] };
}

/** What a release of `parts` raises: [{ part, from, to, level, reasons, base }]. */
export function plan(parts, { base: fallback, message, major }) {
  return parts.map((part) => {
    const from = read(part);
    const tag = tagOf(part, from);
    const base = gitOrNull('rev-parse', '-q', '--verify', `refs/tags/${tag}`) ? tag : fallback;
    const { level, reasons } = judge(part, changes(part, base), (file) => lines(base, file), { message, major });
    return { part, from, to: level ? bump(from, level) : from, level, reasons, base };
  });
}

function arg(name, fallback = null) {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 && i + 1 < process.argv.length ? process.argv[i + 1] : fallback;
}

function partsArg() {
  const parts = (arg('parts', '') || '').split(/[\s,]+/).filter(Boolean);
  for (const p of parts) if (!PARTS[p]) throw new Error(`unknown part: ${p} (${Object.keys(PARTS).join(', ')})`);
  return parts;
}

/** Where production tells each part's version. */
const LIVE_AT = { api: (urls) => `${urls.api}/api/health`, game: (urls) => `${urls.site}/app/version.json`, site: (urls) => `${urls.site}/version.json` };

async function running(url) {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(10_000), headers: { 'cache-control': 'no-cache' } });
    if (!response.ok) return null;
    return (await response.json()).version ?? null;
  } catch {
    return null;
  }
}

async function live(part, url) {
  const there = await running(url);
  const here = read(part);
  if (there !== here) return { ok: false, why: `у продакшні ${there ?? 'версія невідома'}, тут ${here}` };
  const tag = tagOf(part, here);
  if (!gitOrNull('rev-parse', '-q', '--verify', `refs/tags/${tag}`)) return { ok: false, why: `немає тегу ${tag}` };
  const changed = changes(part, tag);
  if (changed.length) return { ok: false, why: `після ${tag} змінено файлів: ${changed.length}` };
  return { ok: true, why: `у продакшні ${here}, як тут` };
}

async function main() {
  const command = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : 'show';
  if (command === 'show') {
    for (const part of Object.keys(PARTS)) console.log(`${part}\t${read(part)}`);
    return;
  }
  if (command === 'live') {
    const result = await live(arg('part'), arg('url'));
    console.log(result.why);
    process.exitCode = result.ok ? 0 : 1;
    return;
  }
  const parts = partsArg();
  if (command === 'check') {
    const urls = { site: arg('site', 'https://pulsarkids.com'), api: arg('api', 'https://api.pulsarkids.com') };
    let same = true;
    for (const part of parts.filter((p) => LIVE_AT[p])) {
      const there = await running(LIVE_AT[part](urls));
      const here = read(part);
      same &&= there === here;
      console.log(`${part}\t${here}\t${there ?? '-'}\t${there === here ? 'ok' : 'differs'}`);
    }
    process.exitCode = same ? 0 : 1;
    return;
  }
  if (command === 'tag') {
    for (const part of parts) {
      const tag = tagOf(part, read(part));
      if (gitOrNull('rev-parse', '-q', '--verify', `refs/tags/${tag}`)) continue;
      git('tag', tag);
      console.log(tag);
    }
    return;
  }
  const options = { base: arg('base', 'HEAD'), message: arg('message', ''), major: (arg('major', '') || '').split(/[\s,]+/).filter(Boolean) };
  const releases = plan(parts, options);
  for (const r of releases) {
    if (!r.level) console.log(`${r.part}\t${r.from}\t=\t-\tбез змін з ${r.base}`);
    else console.log(`${r.part}\t${r.from}\t${r.to}\t${r.level}\t${r.reasons.join('; ')}`);
  }
  if (command === 'apply') for (const r of releases) if (r.level) write(r.part, r.to);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  main().catch((err) => {
    console.error(`✗ ${err.message}`);
    process.exit(2);
  });
}
