// A game's content pack — the one Markdown file the `game-task-pack` skill
// writes (`<!-- game-task-pack v1 -->`: a passport, `## Рівень N` sections of
// ```json tasks, `## Перевірка`) — read, checked and carried into the code.
//
//   node scripts/pack.mjs check <file.md>
//   node scripts/pack.mjs import <file.md> --subject <subject> --game <sub> [--sides]
//
// `import` writes `src/games/<subject>/content/<sub>.ts` (ids, levels, answers,
// glyphs — no words) and merges the words into the `<sub>.tasks` section of
// `src/locales/app/<lang>/games/<subject>.json` (the rest of the file is kept).
// The same pack always gives the same files. A pack of the colour mixer
// (UI_COLOR_MIX) is written as `PackColorMix` rows — the sample, the tubes,
// the recipe in drops — and each task's words carry the colour's `name`.
//
// `--sides` is for comparisons: the two sides of «a ___ b» in the main
// language's prompt are kept as `sides`, and `rel` says how they compare —
// worked out here exactly (fractions, decimals, mixed numbers, + − × ÷), so a
// board can show only the one sign that is true.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const MARK = '<!-- game-task-pack v1 -->';
const CYRILLIC = /[А-Яа-яЇїІіЄєҐґ]/;
const BROKEN = /undefined|TODO|…/;
// «błąd» only as a word of its own: «wielbłąd» (a camel) is no mistake
const HARSH = /неправильн|помилк|програв|wrong|mistake|(?<![\p{L}])błęd|(?<![\p{L}])błąd|(?<![\p{L}])źle/iu;
/** A text with no letters at all (a sign, a number) is the same in every language: it goes into the code as a glyph. */
const LETTERLESS = /^[^\p{L}]+$/u;

// ------------------------------------------------------------------ read —

/** Every JSON array of the file, fenced or not. */
function arrays(text) {
  const out = [];
  let i = 0;
  while ((i = text.indexOf('\n[', i)) !== -1) {
    const start = i + 1;
    let depth = 0;
    let inString = false;
    let escaped = false;
    let j = start;
    for (; j < text.length; j++) {
      const c = text[j];
      if (inString) {
        if (escaped) escaped = false;
        else if (c === '\\') escaped = true;
        else if (c === '"') inString = false;
      } else if (c === '"') inString = true;
      else if (c === '[' || c === '{') depth++;
      else if (c === ']' || c === '}') if (--depth === 0) break;
    }
    out.push(text.slice(start, j + 1));
    i = j;
  }
  return out;
}

/** The passport's `- name: value` lines. */
function passportOf(text) {
  const head = text.slice(0, text.indexOf('\n## '));
  const fields = {};
  for (const m of head.matchAll(/^- ([^:]+): (.+)$/gm)) fields[m[1].trim()] = m[2].trim();
  const langs = (fields['мови'] ?? 'uk').split(/[,(]/).map((s) => s.trim()).filter((s) => /^[a-z]{2}$/.test(s));
  const steps = Number(fields['progression']?.match(/рівнів \(steps\): (\d+)/)?.[1] ?? 0);
  const perLevel = Number(fields['progression']?.match(/tasksPerLevel: (\d+)/)?.[1] ?? 10);
  // «факти: так, по N на завдання» — N фактів (за замовчуванням 3); «ні» — без фактів
  const facts = /^так/.test(fields['факти'] ?? '') ? Number(fields['факти'].match(/по (\d+)/)?.[1] ?? 3) : 0;
  return { fields, langs, main: langs[0], steps, perLevel, facts };
}

export function readPack(file) {
  const text = readFileSync(file, 'utf8');
  const problems = [];
  if (!text.startsWith(MARK)) problems.push(`the first line is not ${MARK}`);
  const passport = passportOf(text);
  const tasks = [];
  for (const block of arrays('\n' + text)) {
    try {
      tasks.push(...JSON.parse(block));
    } catch (e) {
      problems.push(`a JSON block does not parse: ${e.message}`);
    }
  }
  return { passport, tasks, problems };
}

// ------------------------------------------------------------------ exact numbers —

const gcd = (a, b) => {
  a = a < 0n ? -a : a;
  b = b < 0n ? -b : b;
  while (b) [a, b] = [b, a % b];
  return a;
};
const ratio = (n, d = 1n) => {
  if (d < 0n) [n, d] = [-n, -d];
  const k = gcd(n, d) || 1n;
  return [n / k, d / k];
};
const ops = {
  '+': (x, y) => ratio(x[0] * y[1] + y[0] * x[1], x[1] * y[1]),
  '-': (x, y) => ratio(x[0] * y[1] - y[0] * x[1], x[1] * y[1]),
  '×': (x, y) => ratio(x[0] * y[0], x[1] * y[1]),
  '÷': (x, y) => ratio(x[0] * y[1], x[1] * y[0]),
};
const decimal = (s) => {
  const [whole, part = ''] = s.replace(',', '.').split('.');
  return ratio(BigInt(whole + part), 10n ** BigInt(part.length));
};

/** The value of a side as a child reads it: «-1 1/4», «3/4 + 0.25», «2 + 3 × 4», «-5 °C». */
export function valueOf(source) {
  const s = source.replace(/°\s*C/g, '').replace(/[−–]/g, '-').replace(/\*/g, '×').replace(/:/g, '÷').trim();
  const mixed = s.match(/^(-?)(\d+)\s+(\d+)\/(\d+)$/);
  if (mixed) {
    const v = ops['+'](ratio(BigInt(mixed[2])), ratio(BigInt(mixed[3]), BigInt(mixed[4])));
    return mixed[1] ? [-v[0], v[1]] : v;
  }
  const tokens = s.match(/\d+(?:[.,]\d+)?|[-+×÷/()]/g) ?? [];
  if (tokens.join('') !== s.replace(/\s+/g, '')) throw new Error(`cannot read «${source}»`);
  let i = 0;
  const primary = () => {
    const t = tokens[i++];
    if (t === '-') return ops['×']([-1n, 1n], primary());
    if (t === '(') {
      const v = sum();
      i++;
      return v;
    }
    if (!/^\d/.test(t ?? '')) throw new Error(`cannot read «${source}»`);
    let v = decimal(t);
    if (tokens[i] === '/' && /^\d/.test(tokens[i + 1] ?? '')) {
      i++;
      v = ops['÷'](v, decimal(tokens[i++]));
    }
    return v;
  };
  const product = () => {
    let v = primary();
    while (tokens[i] === '×' || tokens[i] === '÷' || tokens[i] === '/') {
      const op = tokens[i++];
      v = ops[op === '/' ? '÷' : op](v, primary());
    }
    return v;
  };
  const sum = () => {
    let v = product();
    while (tokens[i] === '+' || tokens[i] === '-') v = ops[tokens[i++]](v, product());
    return v;
  };
  const v = sum();
  if (i !== tokens.length) throw new Error(`cannot read «${source}»`);
  return v;
}

const compare = (x, y) => Math.sign(Number(x[0] * y[1] - y[0] * x[1]));

/** «a ___ b» in a prompt; or «між числами a і b», «a і b» in the first tasks of a pack. */
export function sidesOf(prompt) {
  let m = prompt.match(/([^:?!]*)___(.*)$/);
  if (m) return [m[1].trim(), m[2].replace(/\(.*\)|\?|\.$/g, '').trim()];
  m = prompt.match(/(?:числами|числа:|для)\s+(.+?)\s+і\s+([^?.]+)/);
  if (m) return [m[1].trim(), m[2].trim()];
  throw new Error(`no «a ___ b» in «${prompt}»`);
}

/** Which signs are true of two sides that compare as `rel` (1, 0, −1). */
const TRUE_SIGNS = { 1: ['gt', 'gte', 'neq'], 0: ['eq', 'gte', 'lte'], '-1': ['lt', 'lte', 'neq'] };

// ------------------------------------------------------------------ check —

/**
 * The boards a pack of many mechanics may mix (the history games: `docs/architecture/history-interactive-boards.md`).
 * Their tasks keep the board's fields at the top level of the task (`options`, `clues`, `grid`…), the words as
 * `{ uk, en, pl }` objects wherever they stand.
 */
export const BOARD_MECHANICS = new Set(['UI_GRID_CHOICE', 'UI_DRAG_MATCH', 'UI_CHRONO_SEQUENCE', 'UI_SORTER_BINS', 'UI_TILE_PUZZLE', 'UI_MYSTERY_CASE']);
/** A board task: one with its board's fields at the top level, not under `payload`. */
const isBoardTask = (t) => BOARD_MECHANICS.has(t.mechanic) && !t.payload;
/** The countries a task may be kept for (`only`) — `docs/architecture/child-country-game-filtering.md`. */
export const COUNTRIES = new Set(['ua', 'pl', 'us', 'ca']);
// A hint helps by saying what is, never what is not (`docs/architecture/history-interactive-boards.md` §6.1).
const NEGATION = /(?<![\p{L}])(не|ні|not|nie)(?![\p{L}])/iu;
const GRIDS = { '2x2': 4, '3x2': 6, '3x3': 9 };

/** Whether a value is a text in the pack's languages: `{ uk: …, en: … }` (a string or a list of strings each). */
const isWords = (v, langs) => v && typeof v === 'object' && !Array.isArray(v) && langs.some((l) => l in v) && Object.keys(v).every((k) => /^[a-z]{2}$/.test(k));

/** Every text of a board task, with where it stands: `[path, { uk, en, pl }]`. */
function wordsOf(value, langs, path = '') {
  if (isWords(value, langs)) return [[path, value]];
  if (Array.isArray(value)) return value.flatMap((v, i) => wordsOf(v, langs, `${path}[${i}]`));
  if (value && typeof value === 'object') return Object.entries(value).flatMap(([k, v]) => (k === 'images' ? [] : wordsOf(v, langs, path ? `${path}.${k}` : k)));
  return [];
}

/** The board's own rules of a board task (beyond words, hints and facts). */
function checkBoard(t, say) {
  const ids = (list) => (list ?? []).map((x) => x.id);
  if (t.only && (!Array.isArray(t.only) || !t.only.every((c) => COUNTRIES.has(c)))) say(t.id, `only ${JSON.stringify(t.only)}: countries are ${[...COUNTRIES].join(', ')}`);
  switch (t.mechanic) {
    case 'UI_TILE_PUZZLE': {
      const n = GRIDS[t.grid];
      if (!n) say(t.id, `grid ${t.grid}: one of ${Object.keys(GRIDS).join(', ')}`);
      if (!['tray', 'board_shuffle'].includes(t.mode)) say(t.id, `mode ${t.mode}: tray or board_shuffle`);
      if (typeof t.showOutlines !== 'boolean') say(t.id, 'showOutlines is not true or false');
      const order = t.initialOrder ?? [];
      if (n && (order.length !== n || new Set(order).size !== n || order.some((x) => !Number.isInteger(x) || x < 0 || x >= n))) say(t.id, `initialOrder is not a mix of 0…${(n ?? 1) - 1}`);
      else if (order.every((x, i) => x === i)) say(t.id, 'initialOrder is already solved');
      if (!t.image && !t.fallbackEmoji) say(t.id, 'no image and no fallbackEmoji');
      if (!t.caption) say(t.id, 'no caption');
      break;
    }
    case 'UI_MYSTERY_CASE': {
      if ((t.clues ?? []).length !== 3) say(t.id, `${(t.clues ?? []).length} clues, needs 3`);
      if ((t.options ?? []).length !== 9) say(t.id, `${(t.options ?? []).length} options, needs 9`);
      if (!ids(t.options).includes(t.correctId)) say(t.id, `correctId ${t.correctId} is not an option`);
      if (new Set(ids(t.options)).size !== ids(t.options).length) say(t.id, 'two options share an id');
      if (!/^narrow:\d+$/.test(t.hints?.[2]?.board ?? '')) say(t.id, 'the third hint does not narrow the answers (narrow:4)');
      break;
    }
    case 'UI_GRID_CHOICE':
      if (!ids(t.options).includes(t.correctId)) say(t.id, `correctId ${t.correctId} is not an option`);
      break;
    case 'UI_DRAG_MATCH': {
      const items = ids(t.items);
      const slots = ids(t.slots);
      if (items.length < 2 || items.length !== slots.length) say(t.id, `${items.length} items for ${slots.length} slots`);
      for (const [item, slot] of Object.entries(t.pairs ?? {})) if (!items.includes(item) || !slots.includes(slot)) say(t.id, `pair ${item} → ${slot} is not on the board`);
      if (Object.keys(t.pairs ?? {}).length !== items.length) say(t.id, 'not every item has its slot');
      break;
    }
    case 'UI_CHRONO_SEQUENCE': {
      const cards = ids(t.cards);
      if (cards.length < 3 || cards.length > 5) say(t.id, `${cards.length} cards on the timeline, needs 3–5`);
      const start = t.initial ?? [];
      if (start.length !== cards.length || !cards.every((c) => start.includes(c))) say(t.id, 'initial is not a mix of the cards');
      else if (start.every((c, i) => c === cards[i])) say(t.id, 'initial is already in order');
      break;
    }
    case 'UI_SORTER_BINS': {
      const bins = ids(t.bins);
      if (bins.length < 2) say(t.id, `${bins.length} bins, needs at least 2`);
      if (!bins.includes(t.correctBinId)) say(t.id, `correctBinId ${t.correctBinId} is not a bin`);
      break;
    }
  }
}

export function checkPack({ passport, tasks, problems }, { sides = false, partial = false } = {}) {
  const say = (id, what) => problems.push(`${id}: ${what}`);
  const { langs, steps, perLevel, facts } = passport;
  tasks.forEach((t, i) => {
    const want = `T${String(i + 1).padStart(4, '0')}`;
    if (t.id !== want) say(t.id ?? `#${i + 1}`, `expected id ${want}`);
  });
  const keys = new Map();
  for (const t of tasks) {
    if (keys.has(t.key)) say(t.id, `key ${t.key} is also ${keys.get(t.key)}`);
    keys.set(t.key, t.id);
  }
  // `--partial`: a part of a long pack (one degree of difficulty at a time) — only the levels it has are counted.
  if (steps && !partial) {
    const per = {};
    for (const t of tasks) per[t.level] = (per[t.level] ?? 0) + 1;
    for (let level = 1; level <= steps; level++) {
      const need = level === 1 ? perLevel : Math.ceil(perLevel / 2);
      if ((per[level] ?? 0) < need) problems.push(`level ${level}: ${per[level] ?? 0} tasks, needs at least ${need}`);
    }
  }
  for (const t of tasks) {
    if (isBoardTask(t)) {
      // Every text of the task, wherever it stands, in every language; a hint without a «не».
      for (const [where, text] of wordsOf(t, langs)) {
        for (const lang of langs) {
          const s = text[lang];
          const all = Array.isArray(s) ? s : [s];
          if (s === undefined || all.some((x) => typeof x !== 'string' || !x || BROKEN.test(x))) say(t.id, `${where} has no ${lang} text`);
          else if (lang !== 'uk' && all.some((x) => CYRILLIC.test(x))) say(t.id, `${where} (${lang}) has Cyrillic: ${all.join(' / ')}`);
          else if (all.some((x) => HARSH.test(x))) say(t.id, `${where} (${lang}) is harsh: ${all.join(' / ')}`);
          else if (where.startsWith('hints') && all.some((x) => NEGATION.test(x))) say(t.id, `${where} (${lang}) says what is not: ${all.join(' / ')}`);
        }
      }
      checkBoard(t, say);
      const hints = t.hints ?? [];
      if (hints.length !== 3) say(t.id, `${hints.length} hints, needs 3`);
      if (new Set(hints.map((h) => h.text?.[passport.main])).size !== hints.length) say(t.id, 'two hints say the same');
      if (facts && (t.facts ?? []).length !== facts) say(t.id, `${(t.facts ?? []).length} facts, needs ${facts}`);
      continue;
    }
    const texts = [['prompt', t.prompt], ...(t.payload?.target?.name ? [['target name', t.payload.target.name]] : []), ...(t.payload?.options ?? []).map((o) => [`option ${o.id}`, o.text]), ...(t.mechanic === 'UI_MAP_OUTLINE_PUZZLE' ? (t.payload?.items ?? []).map((it) => [`piece ${it.id}`, it.label]) : []), ...(t.hints ?? []).map((h) => [`hint ${h.n}`, h.text]), ...(t.facts ?? []).map((f, i) => [`fact ${i + 1}`, f.text])];
    for (const [what, text] of texts) {
      for (const lang of langs) {
        const s = text?.[lang];
        if (!s || BROKEN.test(s)) say(t.id, `${what} has no ${lang} text`);
        else if (lang !== 'uk' && CYRILLIC.test(s)) say(t.id, `${what} (${lang}) has Cyrillic: ${s}`);
        else if (HARSH.test(s)) say(t.id, `${what} (${lang}) is harsh: ${s}`);
      }
    }
    if (t.mechanic === 'UI_COLOR_MIX') {
      // the child builds the answer: no options — the recipe must be makeable from what is on the table
      const { recipe = {}, tubes = [], glitter = null, glitters = [], maxDrops = 12 } = t.payload ?? {};
      for (const tube of Object.keys(recipe)) if (!tubes.includes(tube)) say(t.id, `recipe tube ${tube} is not on the table`);
      if (glitter && !glitters.includes(glitter)) say(t.id, `glitter ${glitter} is not on the shelf`);
      const drops = Object.values(recipe).reduce((a, b) => a + b, 0);
      if (!drops || drops > maxDrops) say(t.id, `recipe has ${drops} drops, the bowl holds ${maxDrops}`);
      if (!/^#[0-9A-F]{6}$/i.test(t.payload?.target?.hex ?? '')) say(t.id, 'target has no hex');
    } else if (t.mechanic === 'UI_MAP_OUTLINE_PUZZLE') {
      // every piece has its slot, and the hints' boards name pieces of this map
      const { slots = [], items = [], outline } = t.payload ?? {};
      if (!outline) say(t.id, 'no outline');
      const ids = items.map((it) => it.id);
      if (ids.length < 2) say(t.id, `${ids.length} pieces, needs at least 2`);
      if (new Set(ids).size !== ids.length) say(t.id, 'two pieces share an id');
      if (slots.length !== ids.length || slots.some((sl) => !ids.includes(sl))) say(t.id, 'slots and pieces differ');
      for (const h of t.hints ?? []) {
        const named = h.board?.match(/^(?:pulse:|arrow:)([^-]+)/)?.[1];
        if (named && !ids.includes(named)) say(t.id, `hint ${h.n} names ${named}, not a piece`);
      }
    } else if (!t.payload?.options?.some((o) => o.id === t.payload.correctId)) say(t.id, `correctId ${t.payload?.correctId} is not an option`);
    const hints = t.hints ?? [];
    if (hints.length !== 3) say(t.id, `${hints.length} hints, needs 3`);
    if (new Set(hints.map((h) => h.text?.[passport.main])).size !== hints.length) say(t.id, 'two hints say the same');
    if (facts && (t.facts ?? []).length !== facts) say(t.id, `${(t.facts ?? []).length} facts, needs ${facts}`);
    if (sides) {
      try {
        const [l, r] = sidesOf(t.prompt[passport.main]);
        const rel = compare(valueOf(l), valueOf(r));
        if (!TRUE_SIGNS[rel].includes(t.payload.correctId)) say(t.id, `«${l} ${t.payload.correctId} ${r}» is not true`);
      } catch (e) {
        say(t.id, e.message);
      }
    }
  }
  return problems;
}

// ------------------------------------------------------------------ import —

/** Decimals as the language writes them: «0,7» in Ukrainian and Polish, «0.7» in English. */
const DECIMAL_COMMA = new Set(['uk', 'pl']);
const POINT_WORDS = { uk: [[/після крапки/g, 'після коми'], [/крапки/g, 'коми']], pl: [[/kropką/g, 'przecinkiem'], [/kropce/g, 'przecinku'], [/kropki/g, 'przecinka']] };
export function localNumbers(text, lang) {
  if (!DECIMAL_COMMA.has(lang)) return text;
  let out = text.replace(/(\d)\.(\d)/g, '$1,$2').replace(/(^|[\s(])\.(\d)/g, '$1,$2');
  for (const [from, to] of POINT_WORDS[lang] ?? []) out = out.replace(from, to);
  return out;
}

/** A value as the code base writes one: `{ id: 'T0001', level: 1 }`. Texts of a pack have no quotes of their own. */
const literal = (v) => {
  if (Array.isArray(v)) return `[${v.map(literal).join(', ')}]`;
  if (v && typeof v === 'object') {
    const fields = Object.entries(v).map(([k, x]) => `${/^[A-Za-z_]\w*$/.test(k) ? k : `'${k}'`}: ${literal(x)}`);
    return fields.length ? `{ ${fields.join(', ')} }` : '{}';
  }
  return typeof v === 'string' ? `'${v}'` : JSON.stringify(v);
};

/** Which of a task's facts are its language's own (`"own": true`) — told only where the language is the same. */
const ownFactsOf = (t) => (t.facts ?? []).flatMap((f, i) => (f.own ? [i] : []));

/**
 * A task of the colour mixer (UI_COLOR_MIX) in the code: the sample, what is
 * on the table, the recipe in drops, and what each hint does on the board
 * (`compare`, `pulse:<tube>,…[,glitter:<id>]`, `ghost:answer`).
 */
function mixRow(t) {
  const { target, tubes, glitters, recipe, glitter, maxDrops } = t.payload;
  const row = { id: t.id, key: t.key, level: t.level, color: target.color, hex: target.hex.toUpperCase(), emoji: target.emoji, tubes, glitters, recipe };
  if (glitter) row.glitter = glitter;
  if (maxDrops && maxDrops !== 12) row.maxDrops = maxDrops;
  row.board = t.hints.map((h) => h.board);
  if (t.own) row.own = true;
  const ownFacts = ownFactsOf(t);
  if (ownFacts.length) row.ownFacts = ownFacts;
  return row;
}

/**
 * A task of the map puzzle (UI_MAP_OUTLINE_PUZZLE) in the code: the map it is
 * laid on (`outline` — its drawing is made apart, from Natural Earth), its
 * pieces with their looks (`style`), and what each hint does on the board
 * (`pulse:<piece>`, `arrow:<piece>-><slot>`, `ghost:answer`).
 */
function puzzleRow(t) {
  const row = { id: t.id, key: t.key, level: t.level, outline: t.payload.outline, pieces: t.payload.items.map((it) => [it.id, it.style]) };
  row.board = t.hints.map((h) => h.board);
  if (t.own) row.own = true;
  const ownFacts = ownFactsOf(t);
  if (ownFacts.length) row.ownFacts = ownFacts;
  return row;
}

/**
 * A board task in the code (`PackBoardTask`): the task as the pack has it, every text taken out (its words go to the
 * subject's JSON under the same path — `prompt`, `options[0].label`, `hints[2].text`), the images' list left out
 * (the picture is the task's `image` / an option's `img`, resolved by the game to a file of `public/`).
 */
export function boardRow(t, langs) {
  const strip = (v) => {
    if (Array.isArray(v)) return v.map(strip);
    if (v && typeof v === 'object') {
      const out = {};
      for (const [k, x] of Object.entries(v)) {
        if (k === 'images' || k === 'facts' || isWords(x, langs)) continue;
        out[k] = strip(x);
      }
      return out;
    }
    return v;
  };
  const row = strip(t);
  row.board = (t.hints ?? []).map((h) => h.board ?? null);
  delete row.hints;
  const ownFacts = ownFactsOf(t);
  if (ownFacts.length) row.ownFacts = ownFacts;
  return row;
}

/** The words of a board task in one language, by their path in the task. */
export function boardWords(t, langs, lang) {
  const words = Object.fromEntries(wordsOf(t, langs).map(([path, text]) => [path, Array.isArray(text[lang]) ? text[lang].map((s) => localNumbers(s, lang)) : localNumbers(text[lang], lang)]));
  if (t.facts?.length) words.facts = t.facts.map((f) => localNumbers(f.text[lang], lang));
  return words;
}

function importPack(pack, { subject, game, sides }) {
  const { passport, tasks } = pack;
  const title = readFileSync(process.argv[3], 'utf8').match(/^# (.+)$/m)?.[1] ?? game;
  if (tasks.length && tasks.every(isBoardTask)) return importBoards(pack, { subject, game, title });
  const mixer = tasks.every((t) => t.mechanic === 'UI_COLOR_MIX');
  const puzzle = tasks.every((t) => t.mechanic === 'UI_MAP_OUTLINE_PUZZLE');
  const rows = tasks.map((t) => {
    if (mixer) return `  ${literal(mixRow(t))},`;
    if (puzzle) return `  ${literal(puzzleRow(t))},`;
    const options = t.payload.options.map((o) => (LETTERLESS.test(o.text[passport.main]) ? { id: o.id, glyph: o.text[passport.main] } : { id: o.id, ...(o.emoji ? { emoji: o.emoji } : {}) }));
    const board = t.hints.map((h) => (h.board === `pulse:${t.payload.correctId}` || h.board === 'pulse:answer' ? 'pulse' : h.board === 'narrow' ? 'narrow' : null));
    const row = { id: t.id, key: t.key, level: t.level, options, correctId: t.payload.correctId, board };
    if (sides) {
      const s = sidesOf(t.prompt[passport.main]);
      row.sides = s;
      row.rel = compare(valueOf(s[0]), valueOf(s[1]));
    }
    if (t.own) row.own = true;
    const ownFacts = ownFactsOf(t);
    if (ownFacts.length) row.ownFacts = ownFacts;
    return `  ${literal(row)},`;
  });
  const type = mixer ? 'PackColorMix' : puzzle ? 'PackMapPuzzle' : sides ? 'PackComparison' : 'PackTask';
  const ts = `import type { ${type} } from '@/core/game/content/pack';

/** «${title.replace(/^[\p{Extended_Pictographic}\uFE0F\s]*/u, '')}» — made by scripts/pack.mjs from its content pack; do not edit by hand. */
export const TASKS: ${type}[] = [
${rows.join('\n')}
];
`;
  const tsFile = new URL(`../src/games/${subject}/content/${game}.ts`, import.meta.url);
  mkdirSync(new URL('.', tsFile), { recursive: true });
  writeFileSync(tsFile, ts);

  for (const lang of passport.langs) {
    const file = new URL(`../src/locales/app/${lang}/games/${subject}.json`, import.meta.url);
    const json = JSON.parse(readFileSync(file, 'utf8'));
    const words = {};
    for (const t of tasks) {
      const entry = { prompt: localNumbers(t.prompt[lang], lang) };
      if (t.payload.target?.name) entry.name = t.payload.target.name[lang];
      if (puzzle) entry.pieces = Object.fromEntries(t.payload.items.map((it) => [it.id, localNumbers(it.label[lang], lang)]));
      const options = Object.fromEntries((t.payload.options ?? []).filter((o) => !LETTERLESS.test(o.text[passport.main])).map((o) => [o.id, localNumbers(o.text[lang], lang)]));
      if (Object.keys(options).length) entry.options = options;
      entry.hints = t.hints.map((h) => localNumbers(h.text[lang], lang));
      if (t.facts?.length) entry.facts = t.facts.map((f) => localNumbers(f.text[lang], lang));
      words[t.id] = entry;
    }
    json[game] = { ...(json[game] ?? {}), tasks: words };
    writeFileSync(file, JSON.stringify(json, null, 2) + '\n');
  }
  return { tasks: tasks.length, langs: passport.langs };
}

/** A pack of board tasks: `src/games/<subject>/content/<game>.ts` (`PackBoardTask` rows) and the words by path. */
function importBoards(pack, { subject, game, title }) {
  const { passport, tasks } = pack;
  const ts = `import type { PackBoardTask } from '@/core/game/content/pack';

/** «${title.replace(/^[\p{Extended_Pictographic}\uFE0F\s]*/u, '')}» — made by scripts/pack.mjs from its content pack; do not edit by hand. */
export const TASKS: PackBoardTask[] = [
${tasks.map((t) => `  ${literal(boardRow(t, passport.langs))},`).join('\n')}
];
`;
  const tsFile = new URL(`../src/games/${subject}/content/${game}.ts`, import.meta.url);
  mkdirSync(new URL('.', tsFile), { recursive: true });
  writeFileSync(tsFile, ts);
  for (const lang of passport.langs) {
    const file = new URL(`../src/locales/app/${lang}/games/${subject}.json`, import.meta.url);
    const json = JSON.parse(readFileSync(file, 'utf8'));
    json[game] = { ...(json[game] ?? {}), tasks: Object.fromEntries(tasks.map((t) => [t.id, boardWords(t, passport.langs, lang)])) };
    writeFileSync(file, JSON.stringify(json, null, 2) + '\n');
  }
  return { tasks: tasks.length, langs: passport.langs };
}

// ------------------------------------------------------------------ cli —

if (import.meta.url === `file://${process.argv[1]}`) {
  const [command, file, ...rest] = process.argv.slice(2);
  const flag = (name) => {
    const at = rest.indexOf(`--${name}`);
    return at < 0 ? undefined : rest[at + 1] && !rest[at + 1].startsWith('--') ? rest[at + 1] : true;
  };
  if (!['check', 'import'].includes(command) || !file) {
    console.error('usage: node scripts/pack.mjs check|import <file.md> [--subject s --game g] [--sides] [--partial]');
    process.exit(2);
  }
  const pack = readPack(file);
  const problems = checkPack(pack, { sides: Boolean(flag('sides')), partial: Boolean(flag('partial')) });
  console.log(`${pack.tasks.length} tasks, languages ${pack.passport.langs.join(', ')}, ${pack.passport.steps || 'no'} steps`);
  if (problems.length) {
    console.log(`${problems.length} problem(s):\n- ${problems.join('\n- ')}`);
    process.exit(1);
  }
  console.log('no problems');
  if (command === 'import') {
    const subject = flag('subject');
    const game = flag('game');
    if (typeof subject !== 'string' || typeof game !== 'string') {
      console.error('import needs --subject and --game');
      process.exit(2);
    }
    const done = importPack(pack, { subject, game, sides: Boolean(flag('sides')) });
    console.log(`wrote src/games/${subject}/content/${game}.ts and the «${game}.tasks» words in ${done.langs.join(', ')}`);
  }
}
