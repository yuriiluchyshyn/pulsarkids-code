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

/** Placeholder for the time the content last changed: writeAll() puts it in (kept while the version is the same). */
export const STAMP = '{{UPDATED}}';
const stampOf = (text) => text.match(/Оновлено: ([0-9-]+ [0-9:]+ UTC)/)?.[1] ?? null;
const nowUtc = () => `${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC`;

const plain = (s) => s.replace(/<!--.*?-->/g, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[*_`]/g, '').replace(/\s+/g, ' ').trim();
const clip = (s, n) => (s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : s);

/** A document's title and one line about it, for the navigation map. */
function aboutDoc(text, label) {
  let title = '';
  let line = '';
  const fm = text.match(/^---\n([\s\S]*?)\n---/); // a skill's frontmatter
  if (fm) {
    title = fm[1].match(/^name:\s*(.+)$/m)?.[1]?.trim() ?? '';
    line = fm[1].match(/^description:\s*(.+)$/m)?.[1]?.trim() ?? '';
  }
  let fence = false;
  for (const l of text.slice(fm ? fm[0].length : 0).split('\n')) {
    if (/^\s*(```|~~~)/.test(l)) { fence = !fence; continue; }
    if (fence || !l.trim()) continue;
    if (/^#{1,6}\s/.test(l)) { if (!title) title = l.replace(/^#+\s*/, ''); continue; }
    if (!line && !/^\s*(>|\||<|-{3}|\[|!\[|Feature:|Функціонал:|@)/.test(l)) line = l.replace(/^\s*[-*]\s+/, '');
    if (title && line) break;
  }
  title = clip(plain(title) || path.basename(label), 90);
  line = clip(plain(line.replace(/^['"]|['"]$/g, '')), 150);
  return { title, line };
}

/** The navigation map: section → documents, each with its title, one line and the file (part) it is in. */
function navMap({ sections, partOf, of, notebookTitle }) {
  const out = [`## 🧭 Мапа навігації

Як шукати: кожен документ у цьому блокноті починається заголовком \`📄 <шлях файлу>\` (рівень 2), розділи — заголовки рівня 1, власні заголовки документа опущено на два рівні (його \`#\` тут \`###\`). Знайдіть потрібний документ у мапі, потім шукайте в тексті рядок \`📄 <шлях>\`.${of > 1 ? ` «ч. N» — у якій частині («${notebookTitle}», «${notebookTitle}_2»…) лежить документ.` : ''}
`];
  sections.forEach((s, si) => {
    const parts = [...new Set(s.docs.map((d) => partOf(d)))];
    const where = of > 1 ? ` · ${parts.length > 1 ? `ч. ${parts[0]}–${parts[parts.length - 1]}` : `ч. ${parts[0]}`}` : '';
    out.push(`\n### ${si + 1}. ${s.title} — ${s.docs.length}${where}\n`);
    for (const d of s.docs) {
      out.push(`- \`${d.label}\` — **${d.about.title}**${d.about.line ? `: ${d.about.line}` : ''}${parts.length > 1 ? ` · ч. ${partOf(d)}` : ''}`);
    }
  });
  return out.join('\n') + '\n';
}

// parts: [{ title, docs: [{ label, text, note }] }] → [text of file 1, file 2, …] (+ .meta for the Gemini skill)
function render({ title, intro, parts, extra = '' }) {
  const sections = [];
  const chunks = [];
  let at = 0;
  for (const part of parts) {
    if (!part.docs.length) continue;
    const s = { title: part.title, docs: [] };
    sections.push(s);
    const h = `\n\n# ${part.title}\n`;
    chunks.push(h);
    at += h.length;
    for (const d of part.docs) {
      const c = `\n\n## 📄 ${d.label}\n\n${d.note ?? ''}${demote(d.text, 2)}\n`;
      s.docs.push({ label: d.label, about: aboutDoc(d.text, d.label), offset: at + 2 });
      chunks.push(c);
      at += c.length;
    }
  }
  const body = chunks.join('');
  const hash = createHash('sha256').update(body).digest('hex').slice(0, 12);
  const banner = '<!-- Зібрано скриптом scripts/docs-notebook.mjs. НЕ РЕДАГУВАТИ ВРУЧНУ: перезбирається перед кожним комітом. -->';
  const head = (n, of) => `${banner}

# Pulsar Kids — ${title}${of > 1 ? ` (частина ${n} з ${of})` : ''}

${intro}
- Як працювати з блокнотами — джерело «Gemini Skill Pulsar Kids».
- Версія вмісту: \`${hash}\` · Оновлено: ${STAMP}.${of > 1 ? `\n- Документ розбито на ${of} файли, бо в один Google Doc він не вміщається: підключіть до блокнота Gemini всі частини. Мапа навігації — однакова в кожній частині.` : ''}
${extra}
`;
  // Every file carries the whole map; its room (with the widest «ч. NN» marks) is kept out of the pieces.
  const widest = navMap({ sections, partOf: () => 99, of: 99, notebookTitle: title });
  const room = head(99, 99).length + widest.length + 500;
  const pieces = cut(body, PART_MAX - room);
  const ends = [];
  pieces.reduce((n, p) => (ends.push(n + p.length), n + p.length), 0);
  const partOf = (d) => ends.findIndex((e) => d.offset < e) + 1;
  const map = navMap({ sections, partOf, of: pieces.length, notebookTitle: title });
  const out = pieces.map((piece, i) => head(i + 1, pieces.length) + '\n' + map + piece + '\n');
  out.meta = { sections: sections.map((s) => ({ title: s.title, count: s.docs.length })), hash };
  return out;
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
  { title: 'Архітектура: гайд по коду', dirs: ['architecture/code-guide'] },
  { title: 'Ігри', dirs: ['games/implemented'], skip: ['games/implemented/ПРАВИЛА_ІГОР.md'] },
  { title: 'Бізнес-специфікації (Gherkin)', dirs: ['specs'], ext: /\.(md|feature)$/i },
  { title: 'Тест-кейси', dirs: ['test-cases'] },
  { title: 'RFC', dirs: ['rfc'] },
  // Whatever living document no part above names (a new folder under architecture/, a new top folder): never lost.
  { title: 'Інші документи', rest: true },
];
// Top folders of docs/ that stay out of the notebook (see the head of this file).
const OUT_OF_NOTEBOOK = new Set(['archive', 'inbox', 'future', 'env-aws-prod']);

const isNotebookFile = (name) => /^(docs|skills|skill)-gemini-notebook(_\d+)?(\.changelog)?\.md$/.test(name) || name === 'gemini-notebook.md';

export function buildDocs() {
  const seen = new Set();
  const data = [];
  const parts = DOC_PARTS.map((part) => {
    const files = part.rest
      ? mdFiles(DOCS, { ext: /\.(md|feature)$/i }).filter((p) => !OUT_OF_NOTEBOOK.has(path.relative(DOCS, p).split(path.sep)[0]))
      : [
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
- Новий документ, створений у Gemini, зберігайте в папку Google Диска \`Pulsar Kids/inbox_NotebookLM\`: він прийде в \`docs/inbox/\`, і Claude Code його опрацює (скіл \`inbox-processor\`).`,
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
- Щоб змінити скіл, опишіть зміну в документі й покладіть його в \`Pulsar Kids/inbox_NotebookLM\` на Диску.`,
    parts,
  });
}

// ---------- Gemini Skill: how Gemini works with the notebooks ----------

// Where to look for a typical question (only rows whose document exists go in).
const LOOKUP = [
  ['Що таке Pulsar Kids, для кого, цілі, модель', ['product/00-business-overview.md']],
  ['Ціни, плани, paywall, оплата Stripe', ['product/Специфікація_ Paywall, Прайсинг, Stripe Native & Java Backend.md', 'architecture/code-guide/pricing-and-stripe.md', 'architecture/api-code-implementation/billing.md']],
  ['Правила, спільні для всіх ігор (підказки, тексти, без «не»)', ['games/implemented/ПРАВИЛА_ІГОР.md', 'architecture/code-guide/content-rules.md']],
  ['Конкретна гра: механіка, етапи, завдання', ['games/implemented/']],
  ['Технічне рішення (індекс усіх рішень)', ['architecture/README.md']],
  ['Як улаштований код гри, сайту, API', ['architecture/code-guide/', 'architecture/game-code-implementation/', 'architecture/website-code-implementation/', 'architecture/api-code-implementation/']],
  ['Точна поведінка фічі (правила, ліміти, стани)', ['specs/features/']],
  ['Як перевірити руками', ['test-cases/']],
  ['Великі технічні зміни з рішеннями власника', ['rfc/']],
  ['Озвучка й голос', ['product/voice-guide.md', 'architecture/code-guide/voice.md']],
  ['Документи ↔ Google Диск ↔ Gemini', ['architecture/docs-sync.md']],
];

export function buildGuide() {
  const docs = buildDocs();
  const skills = buildSkills();
  const parts = (n, t) => (n > 1 ? `${n} частини: «${t}», ${Array.from({ length: n - 1 }, (_, i) => `«${t}_${i + 2}»`).join(', ')}` : `один файл «${t}»`);
  const sections = (b) => b.meta.sections.map((s, i) => `   ${i + 1}. ${s.title} — ${s.count}`).join('\n');
  const lookup = LOOKUP.map(([q, ps]) => [q, ps.filter((p) => fs.existsSync(path.join(DOCS, p)))])
    .filter(([, ps]) => ps.length)
    .map(([q, ps]) => `| ${q} | ${ps.map((p) => `\`docs/${p}\``).join(', ')} |`)
    .join('\n');
  const body = `## 1. Хто ти тут і що в джерелах

Ти — помічник власника Pulsar Kids у блокноті Gemini. Pulsar Kids — навчальні ігри для дітей 4–10 років: сайт pulsarkids.com, гра (портал дитини, кабінет батьків) і API; три мови — українська, англійська, польська. Власник обговорює з тобою продукт, ігри й технічні рішення і готує нові документи, які потім реалізує Claude Code.

Джерела блокнота:

- **«Docs Gemini Notebook»** — уся чинна документація (${parts(docs.length, 'Docs Gemini Notebook')}). Розділи:
${sections(docs)}
- **«Skills Gemini Notebook»** — наші скіли: як Claude Code виконує роботу (ігри, документи, голос, інтерфейс, маркетинг) — ${parts(skills.length, 'Skills Gemini Notebook')}. Розділи:
${sections(skills)}
- **«Gemini Skill Pulsar Kids»** — цей документ.
- На Диску в папці «Pulsar Kids» є ще дзеркала \`docs/\` і \`.claude/\` — кожен документ окремим файлом, зокрема історія (\`docs/archive/\`) і плани (\`docs/future/\`), яких у блокноті немає.

## 2. Як знайти потрібне

1. На початку кожної частини блокнота — **🧭 Мапа навігації**: розділ → документ (шлях, назва, про що) → у якій частині він лежить. Починай з неї.
2. Кожен документ починається заголовком \`📄 <шлях файлу>\`, наприклад \`📄 docs/product/00-business-overview.md\`. Розділи — заголовки рівня 1. Власні заголовки документа опущено на два рівні, тож його «#» у блокноті — «###».
3. Шукай за шляхом файлу, назвою гри (папки ігор названо українською: \`games/implemented/котра_година/\`) або id механіки (\`math:compare\`).
4. Великий блокнот розбито на частини лише через розмір Google Doc: це один документ, читай частини разом.

| Питання | Де шукати |
|---|---|
${lookup}

## 3. Як відповідати

- **Документи описують лише те, що вже є в коді.** Чого в них немає — того в продукті немає (або воно лише в планах, \`docs/future/\`). Не вигадуй ігор, цін, функцій чи екранів.
- Називай шлях документа, на який спираєшся (\`docs/…\`), щоб власник і Claude Code знайшли його.
- Документи суперечать один одному — скажи про це, назви обидва шляхи; не обирай мовчки.
- Відповідай українською, якщо власник не просить іншої мови. Терміни й назви — як у документах.
- Тексти для дітей — за правилами з \`docs/games/implemented/ПРАВИЛА_ІГОР.md\` і \`docs/architecture/code-guide/content-rules.md\`: жодної агресії й програшу, дитина не чує «не» / «неправильно» (неправильний вибір спершу називається: «Це X. Шукаймо далі!»).
- Перевір версію: у заголовку кожного блокнота є «Версія вмісту» й «Оновлено». Якщо частини одного блокнота мають різні версії, джерела в Gemini оновилися не всі — попроси власника синхронізувати джерела.

## 4. Як підготувати новий документ для Claude Code

Документ, який власник погодив у Gemini, Claude Code реалізує (скіл \`inbox-processor\` у «Skills Gemini Notebook»). Щоб він ліг без зайвих питань:

1. **Назва** — що змінюємо (\`Котра година — нові етапи\`, \`Оплата — річний план\`).
2. **Частини.** Документ може містити кілька змін, але кожна — окремим розділом із позначкою типу й цільового документа з мапи:
   - *Гра — нова* (нова папка \`docs/games/implemented/<гра>/\`) або *Гра — оновлення «<гра>»* (\`docs/games/implemented/<гра>/README.md\`);
   - *Правило для всіх ігор* (\`ПРАВИЛА_ІГОР.md\`);
   - *Технічне рішення — нове / оновлення* (\`docs/architecture/<тема>.md\`);
   - *Баг* — що відбувається, що мало б, де (екран, гра, мова);
   - *Продукт / ціни* — лише рішення власника.
3. **Поведінка — сценаріями** «Дано / Коли / Тоді», як у \`docs/specs/features/*.feature\`: з них Claude Code спершу пише специфікацію й погоджує її з власником.
4. Для гри — етапи, приклади завдань, тексти й підказки трьома мовами (uk, en, pl) або позначка, що переклад зробить Claude Code.
5. Без коду: як це реалізувати, вирішує Claude Code за документами архітектури.

Збережи готовий документ як Google Doc у папку Диска **\`Pulsar Kids/inbox_NotebookLM\`**. Звідти його копіює шлюз у \`docs/inbox/\`, Claude Code розкладає його на частини, погоджує план із власником, реалізує, а оригінал кладе в \`docs/archive/<дата>/\`. Після наступного оновлення блокнота зміни видно тут.

Блокноти й дзеркала на Диску не редагуй: наступне оновлення їх перезапише. Змінити можна лише через новий документ у \`inbox_NotebookLM\`.
`;
  const hash = createHash('sha256').update(body).digest('hex').slice(0, 12);
  return [`<!-- Зібрано скриптом scripts/docs-notebook.mjs. НЕ РЕДАГУВАТИ ВРУЧНУ: перезбирається перед кожним комітом. -->

# Pulsar Kids — Gemini Skill: як працювати з блокнотами

Інструкція для Gemini: що в джерелах блокнота, як у них шукати, як відповідати і як готувати нові документи. Прочитай її першою.

- Версія вмісту: \`${hash}\` · Оновлено: ${STAMP}.

${body}`];
}

// ---------- all notebooks ----------

export const NOTEBOOKS = [
  { id: 'docs', title: 'Docs Gemini Notebook', dir: DOCS, base: 'docs-gemini-notebook', build: buildDocs },
  { id: 'skills', title: 'Skills Gemini Notebook', dir: path.join(ROOT, '.claude'), base: 'skills-gemini-notebook', build: buildSkills },
  { id: 'guide', title: 'Gemini Skill Pulsar Kids', dir: DOCS, base: 'skill-gemini-notebook', build: buildGuide },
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
    const before = [];
    for (let n = 1; fs.existsSync(partFile(nb, n)); n++) before.push(fs.readFileSync(partFile(nb, n), 'utf8'));
    // «Оновлено» — when the content last changed: kept while the version is the same, so a rebuild changes nothing.
    const built = nb.build();
    const same = before.length && versionOf(before[0]) === versionOf(built[0]) && stampOf(before[0]);
    const stamp = same ? stampOf(before[0]) : nowUtc();
    const texts = built.map((t) => t.replace(STAMP, stamp));
    const files = texts.map((text, i) => ({ file: partFile(nb, i + 1), title: partTitle(nb, i + 1), text }));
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
