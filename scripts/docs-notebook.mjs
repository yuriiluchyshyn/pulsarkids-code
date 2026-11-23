#!/usr/bin/env node
//
// Builds the documents the owner's Gemini notebook reads as sources (docs/architecture/docs-sync.md):
//
//   docs/docs-gemini-notebook.md     «Docs Gemini Notebook»   every document Pulsar Kids works by today
//   .claude/skills-gemini-notebook.md «Skills Gemini Notebook» every skill of our own: how Claude does the work
//                                    (beside the skills it is made of)
//
// A notebook that does not fit one Google Doc (PART_MAX characters) goes on in docs-gemini-notebook_2.md, _3.md…
// — cut between parts or between documents, never inside one when that can be helped; each file has its
// own heading and says which part it is. Parts no longer needed are deleted.
//
// Never edit them by hand: they are rebuilt before every commit (scripts/deploy.sh, scripts/autopush.sh) and
// uploaded to Google Drive by scripts/docs-sync.mjs push, one Google Doc per file. A rebuild with nothing
// changed gives the same files (no date in them, only a hash of the content).
//
// Docs — what goes in (the living documentation):
//   docs/README.md, product/, architecture/ (decisions + api-, game-, website-code-implementation/),
//   games/implemented/ (each game's description; of a task pack only its passport), specs/ (Gherkin), test-cases/, rfc/
// and what stays out: archive/ (history), inbox/ (not processed yet), future/ (not agreed / not built),
//   env-aws-prod/ (server addresses, account numbers), tool folders, files of task data only, HISTORICAL.
//
// Skills — our own, by level (third-party skills from `npx skills` stay out: they are not ours to change):
//   WonderKids/.claude/skills/README.md (where each skill lives), pulsar-kids/.claude/skills/ (site and game),
//   wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/ (marketing of Pulsar Kids),
//   wonderkids-marketing-handoff/.claude/skills/ (the portal's own: autopilot, studio, connect-project).
//   The folders outside this repository are read when they are there (on the owner's machine).
//
//   node scripts/docs-notebook.mjs           # (re)build all; one line per notebook
//   node scripts/docs-notebook.mjs --check   # exit 1 if one is out of date (nothing written)

import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'); // pulsar-kids/
const WS = path.resolve(ROOT, '..'); // WonderKids/
const DOCS = path.join(ROOT, 'docs');
const MARKETING = path.join(WS, 'wonderkids-marketing-handoff');

/** Characters per file: a Google Doc holds about 1 020 000, and the heading of a part needs room too. */
export const PART_MAX = 900_000;

const SKIP_DIRS = new Set(['.venv', 'node_modules', '__pycache__', 'build', 'pack', 'raw_avatars', 'dist', 'synced']);
// Loose files that are history, not how things work now (relative to docs/).
const HISTORICAL = new Set([
  'games/implemented/Оновлення Існуючих Ігор_10.27.2026.md', // TRS of 27.10.2026, implemented; the games' READMEs describe the result
]);
const PACK_MARK = '<!-- game-task-pack v1 -->';
const PACK_MAX = 60_000; // characters of a pack's passport at most

// ---------- reading ----------

const byName = (a, b) => a.localeCompare(b, 'uk');

function mdFiles(dir, { deep = true, first = /readme\.md$/i, ext = /\.md$/i } = {}) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const name of fs.readdirSync(dir).sort(byName)) {
    if (name.startsWith('.')) continue;
    const p = path.join(dir, name);
    let st;
    try { st = fs.statSync(p); } catch { continue; } // a link that leads nowhere
    if (st.isDirectory()) {
      if (deep && !SKIP_DIRS.has(name)) out.push(...mdFiles(p, { deep, first, ext }));
    } else if (ext.test(name)) out.push(p);
  }
  // In each folder its main file first (README.md, or SKILL.md for a skill), then the rest.
  return out.sort((a, b) => {
    const da = path.dirname(a), db = path.dirname(b);
    if (da !== db) {
      // A folder's own files before those of its subfolders.
      if (db.startsWith(da + path.sep)) return -1;
      if (da.startsWith(db + path.sep)) return 1;
      return byName(a, b);
    }
    const ra = first.test(a), rb = first.test(b);
    return ra === rb ? byName(a, b) : ra ? -1 : 1;
  });
}

const read = (p) => fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n').trim();

function passport(text) {
  // Up to the first level of tasks or the first block of task data.
  const lines = text.split('\n');
  let end = lines.length;
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (/^#{1,3}\s*(Рівень|Level|Завдання|Tasks)(\s|$)/i.test(l) && i > 5) { end = i; break; }
    if (/^```json/i.test(l) || /^\[\s*$/.test(l)) { end = i; break; }
  }
  let out = lines.slice(0, end).join('\n');
  if (out.length > PACK_MAX) out = out.slice(0, PACK_MAX).replace(/\n[^\n]*$/, '');
  return out.trim();
}

// A file that is only tasks (levels of JSON, the continuation of a pack): data, not a description.
function isTaskData(text) {
  const json = (text.match(/^\s*[\[{\]}"].*$/gm) ?? []).join('\n').length;
  return /^#{1,3}\s*Рівень\s/.test(text) && json > text.length * 0.5;
}

// Headings one level deeper per depth, outside code blocks, so every document sits under its own title.
function demote(text, by) {
  let fence = false;
  return text.split('\n').map((l) => {
    if (/^\s*(```|~~~)/.test(l)) fence = !fence;
    if (!fence && /^#{1,6}\s/.test(l)) {
      const n = Math.min(6, l.match(/^#+/)[0].length + by);
      return '#'.repeat(n) + l.replace(/^#+/, '');
    }
    return l;
  }).join('\n');
}

// ---------- one notebook → its files ----------

/** Cuts a body into pieces of at most `max` characters: at a part («\n# »), else a document, else a line. */
function cut(body, max) {
  const pieces = [];
  let rest = body;
  while (rest.length > max) {
    const window = rest.slice(0, max);
    let at = window.lastIndexOf('\n\n# ');
    if (at < max / 3) at = window.lastIndexOf('\n\n## 📄');
    if (at < max / 3) at = window.lastIndexOf('\n');
    if (at <= 0) at = max;
    pieces.push(rest.slice(0, at));
    rest = rest.slice(at);
  }
  pieces.push(rest);
  return pieces;
}

// parts: [{ title, docs: [{ label, text, note }] }] → [text of file 1, file 2, …]
function render({ title, intro, parts, extra = '' }) {
  const toc = [];
  const sections = [];
  for (const part of parts) {
    if (!part.docs.length) continue;
    toc.push(`- **${part.title}** — ${part.docs.length}`);
    sections.push(`\n\n# ${part.title}\n`);
    for (const d of part.docs) {
      toc.push(`  - \`${d.label}\``);
      sections.push(`\n\n## 📄 ${d.label}\n\n${d.note ?? ''}${demote(d.text, 2)}\n`);
    }
  }
  const body = sections.join('');
  const hash = createHash('sha256').update(body).digest('hex').slice(0, 12);
  const banner = '<!-- Зібрано скриптом scripts/docs-notebook.mjs. НЕ РЕДАГУВАТИ ВРУЧНУ: перезбирається перед кожним комітом. -->';
  const head = (n, of) => `${banner}

# Pulsar Kids — ${title}${of > 1 ? ` (частина ${n} з ${of})` : ''}

${intro}
- Версія вмісту: \`${hash}\`.${of > 1 ? `\n- Документ розбито на ${of} файли, бо в один Google Doc він не вміщається: підключіть до блокнота Gemini всі частини.` : ''}
`;
  const contents = `\n## Зміст\n\n${toc.join('\n')}\n${extra}`;
  // The first file carries the contents; the room the headings take is kept out of the pieces.
  const room = head(99, 99).length + contents.length + 200;
  const pieces = cut(body, PART_MAX - room);
  return pieces.map((piece, i) => (i === 0 ? head(1, pieces.length) + contents : head(i + 1, pieces.length)) + piece + '\n');
}

// ---------- Docs Gemini Notebook ----------

const DOC_PARTS = [
  { title: 'Карта документації', files: ['README.md'] },
  { title: 'Продукт і бізнес', dirs: ['product'] },
  { title: 'Правила всіх ігор', files: ['games/implemented/ПРАВИЛА_ІГОР.md'] },
  { title: 'Архітектура: технічні рішення', dirs: ['architecture'], deep: false },
  { title: 'Архітектура: API — код', dirs: ['architecture/api-code-implementation'] },
  { title: 'Архітектура: гра — код', dirs: ['architecture/game-code-implementation'] },
  { title: 'Архітектура: сайт — код', dirs: ['architecture/website-code-implementation'] },
  { title: 'Ігри', dirs: ['games/implemented'], skip: ['games/implemented/ПРАВИЛА_ІГОР.md'] },
  { title: 'Бізнес-специфікації (Gherkin)', dirs: ['specs'], ext: /\.(md|feature)$/i },
  { title: 'Тест-кейси', dirs: ['test-cases'] },
  { title: 'RFC', dirs: ['rfc'] },
];

const isNotebookFile = (name) => /^(docs|skills)-gemini-notebook(_\d+)?\.md$/.test(name) || name === 'gemini-notebook.md';

export function buildDocs() {
  const seen = new Set();
  const data = [];
  const parts = DOC_PARTS.map((part) => {
    const files = [
      ...(part.files ?? []).map((f) => path.join(DOCS, f)),
      ...(part.dirs ?? []).flatMap((d) => mdFiles(path.join(DOCS, d), { deep: part.deep !== false, ...(part.ext ? { ext: part.ext } : {}) })),
    ].filter((p) => fs.existsSync(p));
    const docs = [];
    for (const p of files) {
      const r = path.relative(DOCS, p).split(path.sep).join('/');
      if (seen.has(r) || HISTORICAL.has(r) || (part.skip ?? []).includes(r) || isNotebookFile(r)) continue;
      seen.add(r);
      let text = read(p);
      let note = '';
      if (isTaskData(text)) { data.push(r); continue; }
      if (text.startsWith(PACK_MARK) || text.includes(`\n${PACK_MARK}`)) {
        text = passport(text.replace(PACK_MARK, '').trim());
        note = `> Пакет завдань: тут лише паспорт гри. Усі завдання — у \`docs/${r}\`.\n\n`;
      }
      docs.push({ label: `docs/${r}`, text, note });
    }
    return { title: part.title, docs };
  });
  return render({
    title: 'Docs Gemini Notebook',
    intro: `Уся чинна документація Pulsar Kids (сайт pulsarkids.com, гра, API): продукт, правила ігор, архітектура, опис кожної гри, тест-кейси. Його читає блокнот Gemini. Як Claude Code виконує роботу (скіли) — у сусідньому джерелі «Skills Gemini Notebook».

- Тут лише те, за чим проєкт працює зараз. Поза ним лишаються історія (\`docs/archive/\`), неопрацьовані й відкладені документи (\`docs/inbox/\`, \`docs/future/\`) і дані сервера (\`docs/env-aws-prod/\`).
- Пакети завдань ігор представлено паспортом: самі завдання лежать у файлах пакетів.
- Новий документ, створений у Gemini, зберігайте в папку Google Диска \`new\`: він прийде в \`docs/inbox/\`, і Claude Code його опрацює (скіл \`inbox-processor\`).`,
    parts,
    extra: data.length ? `\nФайли лише з даними завдань (у блокнот не входять): ${data.map((d) => `\`docs/${d}\``).join(', ')}.\n` : '',
  });
}

// ---------- Skills Gemini Notebook ----------

function ownSkills(dir, { realOnly = false } = {}) {
  // Our skills in a .claude/skills folder: real folders and links to the claude.ai account's copies —
  // never links into .agents/skills (third-party).
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).sort(byName).filter((n) => {
    const p = path.join(dir, n);
    let link = '';
    try { link = fs.lstatSync(p).isSymbolicLink() ? fs.readlinkSync(p) : ''; } catch { return false; }
    if (link && (realOnly || link.includes('.agents/'))) return false;
    return fs.existsSync(path.join(p, 'SKILL.md'));
  }).map((n) => path.join(dir, n));
}

export function buildSkills() {
  const levels = [
    { title: 'Карта скілів', files: [path.join(WS, '.claude/skills/README.md')] },
    // The workspace's .claude/skills holds links to the projects' skills too: only its real folders are its own.
    { title: 'Загальні скіли WonderKids', skills: ownSkills(path.join(WS, '.claude/skills'), { realOnly: true }) },
    { title: 'Pulsar Kids: сайт, гра, документація', skills: ownSkills(path.join(ROOT, '.claude/skills')) },
    { title: 'Pulsar Kids: маркетинг', skills: ownSkills(path.join(MARKETING, 'projects/pulsar-kids/.claude/skills')) },
    { title: 'SMM Webportal: спільні скіли', skills: ownSkills(path.join(MARKETING, '.claude/skills')) },
  ];
  const parts = levels.map((lv) => {
    const files = [...(lv.files ?? []).filter((f) => fs.existsSync(f)), ...(lv.skills ?? []).flatMap((s) => mdFiles(s, { first: /SKILL\.md$/ }))];
    return { title: lv.title, docs: files.map((p) => ({ label: path.relative(WS, p).split(path.sep).join('/'), text: read(p) })) };
  });
  return render({
    title: 'Skills Gemini Notebook',
    intro: `Усі наші скіли: як Claude Code робить роботу в Pulsar Kids — ігри та їхній імпорт, документацію, голос, правила інтерфейсу, маркетинг і портал. Його читає блокнот Gemini поруч із «Docs Gemini Notebook».

- Скіли — по рівнях: загальні для всіх проєктів (\`WonderKids/\`), скіли сайту й гри (\`pulsar-kids/.claude/skills/\`), маркетингу (\`wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/\`) і порталу. Шляхи нижче — від \`WonderKids/\`.
- Сторонні скіли (встановлені \`npx skills\`, у \`.agents/skills/\`) сюди не входять: вони не наші.
- Щоб змінити скіл, опишіть зміну в документі й покладіть його в \`new\` на Диску; скіли, що живуть в акаунті claude.ai, змінює власник там.`,
    parts,
  });
}

// ---------- all notebooks ----------

export const NOTEBOOKS = [
  { id: 'docs', title: 'Docs Gemini Notebook', dir: DOCS, base: 'docs-gemini-notebook', build: buildDocs },
  { id: 'skills', title: 'Skills Gemini Notebook', dir: path.join(ROOT, '.claude'), base: 'skills-gemini-notebook', build: buildSkills },
];

/** The file of part n (1-based): docs-gemini-notebook.md, docs-gemini-notebook_2.md, … */
export const partFile = (nb, n) => path.join(nb.dir, `${nb.base}${n > 1 ? `_${n}` : ''}.md`);
/** The title of part n on Google Drive: «Docs Gemini Notebook», «Docs Gemini Notebook_2», … */
export const partTitle = (nb, n) => `${nb.title}${n > 1 ? `_${n}` : ''}`;

/**
 * Builds every notebook; writes the files that changed and deletes parts no longer needed (and the single
 * gemini-notebook.md of before). Returns [{ notebook, files: [{ file, title, text }], changed }].
 */
// ---------- the changelog beside each notebook: when, which version, what changed, whether it is on Drive ----------

/** docs-gemini-notebook.changelog.md beside docs-gemini-notebook.md (the same for the skills notebook). */
export const changelogFile = (nb) => path.join(nb.dir, `${nb.base}.changelog.md`);
const NOT_SENT = '—';
const CHANGELOG_ROWS = 300;

/** The version a notebook's text names in its heading («Версія вмісту: `…`»). */
export const versionOf = (text) => text.match(/Версія вмісту: `([0-9a-f]{12})`/)?.[1] ?? null;

/** A notebook's text → { «📄 label»: section text }, so two builds can be told apart document by document. */
function sectionsOf(texts) {
  const map = new Map();
  for (const text of texts) {
    for (const part of text.split('\n## 📄 ').slice(1)) {
      const nl = part.indexOf('\n');
      const label = part.slice(0, nl).trim();
      map.set(label, (map.get(label) ?? '') + part.slice(nl).replace(/\n# [^\n]*\n?$/, '').trim());
    }
  }
  return map;
}

function describe(before, after) {
  const added = [...after.keys()].filter((k) => !before.has(k));
  const removed = [...before.keys()].filter((k) => !after.has(k));
  const changed = [...after.keys()].filter((k) => before.has(k) && before.get(k) !== after.get(k));
  const names = (list) => list.slice(0, 5).map((k) => `\`${k.replace(/^(docs|pulsar-kids)\//, '')}\``).join(', ') + (list.length > 5 ? ` та ще ${list.length - 5}` : '');
  const out = [];
  if (added.length) out.push(`+${added.length}: ${names(added)}`);
  if (changed.length) out.push(`змінено ${changed.length}: ${names(changed)}`);
  if (removed.length) out.push(`−${removed.length}: ${names(removed)}`);
  return out.join('; ') || 'лише оформлення';
}

function changelogHead(nb) {
  return `<!-- Пише scripts/docs-notebook.mjs (рядок — коли блокнот змінився) і scripts/docs-sync.mjs (відмітка «на Диску»). Не редагувати вручну. -->

# ${nb.title} — журнал змін

Кожен рядок — нова версія блокнота: коли зібрано, версія (та сама, що в заголовку блокнота: «Версія вмісту»), які документи додано, змінено чи прибрано, і чи вона вже на Google Диску. Якщо в останньому рядку «—» в колонці «На Диску», остання версія ще не надіслана: \`node scripts/docs-sync.mjs push\`.

| Зібрано (UTC) | Версія | Що змінилось | На Диску (UTC) |
|---|---|---|---|
`;
}

function addChangelogRow(nb, version, what) {
  const file = changelogFile(nb);
  const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
  const old = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const rows = old.split('\n').filter((l) => /^\| \d{4}-/.test(l));
  rows.unshift(`| ${now} | \`${version}\` | ${what.replace(/\|/g, '/')} | ${NOT_SENT} |`);
  fs.writeFileSync(file, changelogHead(nb) + rows.slice(0, CHANGELOG_ROWS).join('\n') + '\n');
}

/** docs-sync.mjs, after a notebook's version is on Drive: «—» → the time, in that version's row. */
export function markSynced(nb, version) {
  const file = changelogFile(nb);
  if (!version || !fs.existsSync(file)) return false;
  const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
  const text = fs.readFileSync(file, 'utf8');
  const next = text.replace(new RegExp(`^(\\| [^|]+ \\| \`${version}\` \\| [^\\n]*\\| )${NOT_SENT}( \\|)$`, 'm'), `$1✓ ${now}$2`);
  if (next === text) return false;
  fs.writeFileSync(file, next);
  return true;
}

export function writeAll({ check = false } = {}) {
  const out = NOTEBOOKS.map((nb) => {
    const texts = nb.build();
    const files = texts.map((text, i) => ({ file: partFile(nb, i + 1), title: partTitle(nb, i + 1), text }));
    const before = [];
    for (let n = 1; fs.existsSync(partFile(nb, n)); n++) before.push(fs.readFileSync(partFile(nb, n), 'utf8'));
    let changed = false;
    for (const f of files) {
      const old = fs.existsSync(f.file) ? fs.readFileSync(f.file, 'utf8') : null;
      if (old !== f.text) { changed = true; if (!check) fs.writeFileSync(f.file, f.text); }
    }
    const keep = new Set(files.map((f) => path.basename(f.file)));
    for (const name of fs.readdirSync(nb.dir)) {
      if (name.startsWith(nb.base) && /^(.+?)(_\d+)?\.md$/.test(name) && name.replace(/(_\d+)?\.md$/, '') === nb.base && !keep.has(name)) {
        changed = true;
        if (!check) fs.rmSync(path.join(nb.dir, name));
      }
    }
    const version = versionOf(texts[0]);
    const fresh = !fs.existsSync(changelogFile(nb));
    if (!check && (changed || fresh)) {
      addChangelogRow(nb, version, fresh || !before.length ? 'перша версія журналу' : describe(sectionsOf(before), sectionsOf(texts)));
    }
    return { notebook: nb, files, changed, version };
  });
  // Where notebooks were before: the single gemini-notebook.md, and the skills notebook in docs/ (until 2026-11-23).
  for (const name of fs.readdirSync(DOCS)) {
    if (!check && (name === 'gemini-notebook.md' || /^skills-gemini-notebook(_\d+)?\.md$/.test(name))) fs.rmSync(path.join(DOCS, name));
  }
  return out;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const check = process.argv.includes('--check');
  let stale = false;
  for (const { notebook, files, changed } of writeAll({ check })) {
    const chars = files.reduce((n, f) => n + f.text.length, 0);
    const what = `${files.map((f) => path.relative(ROOT, f.file)).join(', ')} (${Math.round(chars / 1000)} тис. символів)`;
    if (check) {
      if (changed) { stale = true; console.error(`${notebook.title} застарів: node scripts/docs-notebook.mjs`); } else console.log(`${notebook.title}: актуальний — ${what}.`);
    } else console.log(`${notebook.title}: ${changed ? 'зібрано' : 'без змін'} — ${what}.`);
  }
  if (stale) process.exit(1);
}
