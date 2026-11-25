// Вивантажує вміст паків історії у два CSV для перевірки фактів (наприклад, у Gemini):
//   csv/history_facts.csv — по рядку на постать чи винахід: ім'я, чим відомі, рік, три докази, дві підказки (uk, en, pl);
//   csv/history_tasks.csv — по рядку на завдання й мову: питання, правильна відповідь, варіанти, підказки.
// Запуск: node "docs/games/implemented/історія/build/export_csv.mjs"
import { readFileSync, writeFileSync, mkdirSync, rmSync, unlinkSync } from 'node:fs';
import * as HF from './home_figures_data.mjs';
import * as HFX from './home_figures_us_ca.mjs';
import * as HI from './home_inventions_data.mjs';
import * as HIX from './home_inventions_us_ca.mjs';
import * as HIM from './home_inventions_more.mjs';
import * as HIMX from './home_inventions_more_us_ca.mjs';
import * as HIM2 from './home_inventions_more2.mjs';
import * as HFM from './home_figures_more.mjs';
import * as HFMX from './home_figures_more_us_ca.mjs';
import { INVENTIONS } from './inventions_data.mjs';
import { STAGE2_INVENTIONS } from './inventions_stage2.mjs';
import { STAGE3_INVENTIONS } from './inventions_stage3.mjs';

const HERE = new URL('.', import.meta.url);
const PACK = (name) => new URL(`../pack/${name}.md`, HERE);
const OUT = new URL('../csv/', HERE);
const LANGS = ['uk', 'en', 'pl'];

// Постаті кроків 1–10 живуть усередині world_figures.mjs (без export): беремо їх з тимчасової копії без запису файлів.
async function worldPeople() {
  const src = readFileSync(new URL('world_figures.mjs', HERE), 'utf8');
  const end = src.indexOf('\n', src.indexOf('const LAST_STEP'));
  const tmp = new URL('_export_tmp.mjs', HERE);
  writeFileSync(tmp, src.slice(0, end).replace(/^import \{[^}]*\} from 'node:fs';$/m, '') + '\nexport { PEOPLE };\n');
  try {
    return (await import(tmp.href)).PEOPLE;
  } finally {
    unlinkSync(tmp);
  }
}

function tasksOf(name) {
  const s = readFileSync(PACK(name), 'utf8');
  return [...s.matchAll(/```json\n([\s\S]*?)\n```/g)].flatMap((m) => {
    try {
      const v = JSON.parse(m[1]);
      return Array.isArray(v) ? v.filter((t) => t && t.id && t.mechanic) : [];
    } catch {
      return [];
    }
  });
}

const cell = (v) => `"${String(v ?? '').replace(/"/g, '""').replace(/\r?\n/g, ' ')}"`;
const csv = (rows) => '\uFEFF' + rows.map((r) => r.map(cell).join(',')).join('\r\n') + '\r\n';
const L = (o, l) => (o == null ? '' : typeof o === 'string' ? o : o[l] ?? '');

// ---------- facts ----------
const SOURCES = [
  { pack: 'pack_world_figures', country: 'world', data: await worldPeople() },
  { pack: 'pack_inventions', country: 'world', data: { ...INVENTIONS, ...STAGE2_INVENTIONS, ...STAGE3_INVENTIONS } },
  { pack: 'pack_home_figures', country: 'ua', data: { ...HF.UA, ...HFM.UA_MORE } },
  { pack: 'pack_home_figures', country: 'pl', data: { ...HF.PL, ...HFM.PL_MORE } },
  { pack: 'pack_home_figures', country: 'us', data: { ...HFX.US, ...HFMX.US_MORE } },
  { pack: 'pack_home_figures', country: 'ca', data: { ...HFX.CA, ...HFMX.CA_MORE } },
  { pack: 'pack_home_inventions', country: 'ua', data: { ...HI.UA, ...HIM.UA_MORE, ...HIM2.UA_MORE2 } },
  { pack: 'pack_home_inventions', country: 'pl', data: { ...HI.PL, ...HIM.PL_MORE, ...HIM2.PL_MORE2 } },
  { pack: 'pack_home_inventions', country: 'us', data: { ...HIX.US, ...HIMX.US_MORE, ...HIM2.US_MORE2 } },
  { pack: 'pack_home_inventions', country: 'ca', data: { ...HIX.CA, ...HIMX.CA_MORE, ...HIM2.CA_MORE2 } },
];

const PACKS = Object.fromEntries(['pack_world_figures', 'pack_inventions', 'pack_home_figures', 'pack_home_inventions'].map((p) => [p, tasksOf(p)]));
const countryOf = (t) => (t.only?.length ? t.only.join(' ') : 'world');

// Крок, на якому постать чи винахід з'являється вперше: найменший рівень її власних завдань, а коли їх немає
// (частина постатей 1-го кроку живе лише в з'єднаннях і часових лініях) — завдання, де вона є відповіддю чи карткою.
const used = (t) => [t.correctId, t.item?.id, ...(t.items ?? []).map((x) => x.id), ...(t.cards ?? []).map((x) => x.id)];
function stepOf(pack, country, id) {
  const own = new RegExp(`(^|:)(mystery|who|what|sort|puzzle)_${id}$|:${id}$`);
  const mine = PACKS[pack].filter((t) => countryOf(t) === country);
  const first = (list) => (list.length ? Math.min(...list.map((t) => t.level)) : '');
  const step = first(mine.filter((t) => own.test(t.key)));
  return step !== '' ? step : first(mine.filter((t) => used(t).includes(id)));
}

const factRows = [];
for (const { pack, country, data } of SOURCES) {
  for (const [id, p] of Object.entries(data)) {
    const step = stepOf(pack, country, id);
    if (step === '') {
      if (process.env.DEBUG) console.log('not in pack:', pack, country, id);
      continue; // у даних, але в пак не потрапило
    }
    factRows.push([
      pack, country, step, id, p.field, p.year, p.approx ? 'приблизно' : '',
      ...LANGS.map((l) => L(p.name, l)),
      ...LANGS.map((l) => L(p.known, l)),
      ...LANGS.map((l) => (p.clues ?? []).map((c) => L(c.label, l)).join('; ')),
      ...LANGS.map((l) => L(p.h1, l)),
      ...LANGS.map((l) => L(p.h2, l)),
    ]);
  }
}
factRows.sort((a, b) => a[0].localeCompare(b[0]) || a[1].localeCompare(b[1]) || a[2] - b[2] || a[3].localeCompare(b[3]));
const factHead = ['pack', 'country', 'step', 'id', 'field', 'year', 'year_note',
  ...LANGS.map((l) => `name_${l}`), ...LANGS.map((l) => `known_for_${l}`), ...LANGS.map((l) => `clues_${l}`),
  ...LANGS.map((l) => `hint1_${l}`), ...LANGS.map((l) => `hint2_${l}`)];

// ---------- tasks ----------
const label = (list, id, l) => L(list?.find((x) => x.id === id)?.label, l);
function answer(t, l) {
  switch (t.mechanic) {
    case 'UI_GRID_CHOICE':
    case 'UI_MYSTERY_CASE':
      return {
        correct: label(t.options, t.correctId, l),
        options: t.options.filter((o) => o.id !== t.correctId).map((o) => L(o.label, l)).join(' | '),
        clues: (t.clues ?? []).map((c) => L(c.label, l)).join('; '),
      };
    case 'UI_DRAG_MATCH':
      return { correct: Object.entries(t.pairs).map(([i, s]) => `${label(t.items, i, l)} — ${label(t.slots, s, l)}`).join('; ') };
    case 'UI_CHRONO_SEQUENCE':
      return { correct: t.cards.map((c) => L(c.label, l)).join(' → ') };
    case 'UI_SORTER_BINS':
      return { correct: `${L(t.item.label, l)} → ${label(t.bins, t.correctBinId, l)}`, options: t.bins.map((b) => L(b.label, l)).join(' | ') };
    case 'UI_TILE_PUZZLE':
      return { correct: L(t.caption, l), options: `${{ uk: 'пазл', en: 'puzzle', pl: 'puzzle' }[l]} ${t.grid}` };
    default:
      return {};
  }
}

const taskRows = [];
for (const [pack, tasks] of Object.entries(PACKS)) {
  for (const t of tasks) {
    for (const l of LANGS) {
      const a = answer(t, l);
      const hint = (n) => L(t.hints?.find((h) => h.n === n)?.text, l);
      taskRows.push([pack, t.id, t.key, countryOf(t), t.level, t.mechanic, l, L(t.prompt, l), a.correct ?? '', a.options ?? '', a.clues ?? '', hint(1), hint(2), hint(3)]);
    }
  }
}
const taskHead = ['pack', 'task_id', 'key', 'country', 'step', 'mechanic', 'lang', 'question', 'correct_answer', 'other_options', 'clues', 'hint1', 'hint2', 'hint3'];

// Наскрізний номер рядка: щоб у відповіді перевірки було видно, які рядки модель переглянула.
const numbered = (head, rows) => [['row', ...head], ...rows.map((r, i) => [i + 1, ...r])];
const facts = numbered(factHead, factRows);
const tasks = numbered(taskHead, taskRows);

mkdirSync(OUT, { recursive: true });
writeFileSync(new URL('history_facts.csv', OUT), csv(facts));
writeFileSync(new URL('history_tasks.csv', OUT), csv(tasks));

// Частини для перевірки порціями (.txt із вмістом CSV, заголовок у кожній частині). Три мови одного завдання —
// завжди в одній частині: 66 завдань × 3 = 198 рядків; факти — по 170 рядків.
const PARTS = new URL('parts/', OUT);
rmSync(PARTS, { recursive: true, force: true });
mkdirSync(PARTS, { recursive: true });
const plain = (rows) => rows.map((r) => r.map(cell).join(',')).join('\r\n') + '\r\n';
function split(name, [head, ...rows], size) {
  const count = Math.ceil(rows.length / size);
  const pad = (n) => String(n).padStart(2, '0');
  const list = [];
  for (let i = 0; i < count; i++) {
    const part = rows.slice(i * size, (i + 1) * size);
    const file = `${name}_part${pad(i + 1)}_of${pad(count)}.txt`;
    writeFileSync(new URL(file, PARTS), plain([head, ...part]));
    list.push(`${file} — рядки ${part[0][0]}–${part.at(-1)[0]}`);
  }
  return list;
}
const taskParts = split('history_tasks', tasks, 66 * LANGS.length);
const factParts = split('history_facts', facts, 170);
writeFileSync(new URL('README.txt', PARTS), [
  'Частини для перевірки вмісту ігор історії Pulsar Kids. Кожен файл — CSV (UTF-8, кома, лапки) із заголовком.',
  'Колонка row — наскрізний номер рядка у повному файлі (../history_tasks.csv, ../history_facts.csv).',
  'У history_tasks кожне завдання має три рядки: lang = uk, en, pl.',
  '',
  'Порядок надсилання:',
  ...taskParts,
  ...factParts,
  '',
  'Запит до кожної частини:',
  'Це частина N з M. Перевір кожен рядок цієї частини, нічого не пропускаючи: чи правильні факти (роки, хто що зробив,',
  'докази, підказки), чи правильна відповідь і чи немає серед інших варіантів ще однієї правильної, чи збігаються',
  'за змістом переклади uk/en/pl, чи текст зрозумілий дитині 6–10 років. Поверни таблицю лише з проблемними рядками:',
  'row, task_id або id, колонка, що не так, як виправити, джерело. В останньому рядку напиши: «Перевірено рядки X–Y,',
  'проблем: K» — X і Y мають збігатися з першим і останнім row цієї частини.',
  '',
].join('\r\n'));

console.log(`facts: ${factRows.length} rows (${factParts.length} parts), tasks: ${taskRows.length} rows = ${taskRows.length / 3} tasks × 3 languages (${taskParts.length} parts)`);
