// What parents can talk about with a child after a week of a game (`src/games/<subject>/talk.ts`, rules in
// `src/games/shared/talk.ts`), written out for the weekly letter and for the docs. A path is told in blocks of five
// levels: every game's sets of sentences, and for the games that quote their tasks, real tasks of every block in
// three languages, drawn under a fixed seed.
//
//   npm run talk            writes api/src/main/resources/content/talk.tsv and docs/games/talk/*.md
//   npm run talk -- --check fails when a game has no talk or the files would change
//
// talk.tsv rows (the sentences are java.text.MessageFormat patterns: {0} name, {1} 0 boy / 1 girl, {2} {3} tasks, {4}–{5} levels):
//   L  game  levels                           the path's length (0 — a game with no path)
//   T  game  lang  from  set  5 × sentence    a set, for the levels from `from` on
//   B  game  lang  block  task  task          two real tasks of a block (block 0 = levels 1–5), unquoted: the sentence quotes them
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';

const LANGS = ['uk', 'en', 'pl'];
const SUBJECTS = ['math', 'geography', 'ecology', 'history', 'language', 'logic', 'astronomy', 'art', 'nature'];
const BLOCK = 5;
const SETS = 5;
const SEED = 20261204;
/** A task longer than this is a story, not a question to ask again at dinner. */
const MAX_TASK = 140;
/** A language's quotes, and the ones for a quote inside a quote («Розкажи про завдання: „Знайди прапор Чаду.“»). */
const QUOTES = { uk: ['«', '»'], pl: ['„', '”'], en: ['“', '”'] };
const INNER = { uk: ['„', '“'], pl: ['«', '»'], en: ['‘', '’'] };
const TOKENS = { name: '{0}', ex1: '{2}', ex2: '{3}', from: '{4}', to: '{5}' };
const OUT = new URL('../../api/src/main/resources/content/talk.tsv', import.meta.url);
const DOCS = new URL('../../docs/games/talk/', import.meta.url);
const check = process.argv.includes('--check');

/** A sentence as Java's MessageFormat reads it: quotes and braces of the text escaped, the marks turned into arguments. */
function pattern(text, lang, where) {
  const marks = [];
  const keep = (mark) => `\u0001${marks.push(mark) - 1}\u0001`;
  let s = text.replace(/\{(\w+)\}/g, (all, token, at) => {
    if (!(token in TOKENS)) throw new Error(`${where}: unknown {${token}}`);
    if (!token.startsWith('ex')) return keep(TOKENS[token]);
    // A task is quoted by the sentence: in the language's quotes, or in the inner ones inside a quote the sentence opened.
    const [open, close] = QUOTES[lang];
    const before = text.slice(0, at);
    const inside = open === close ? (before.split(open).length - 1) % 2 === 1 : before.split(open).length > before.split(close).length;
    const [q1, q2] = inside ? INNER[lang] : QUOTES[lang];
    return keep(`${q1}${TOKENS[token]}${q2}`);
  });
  s = s.replace(/\[([^\]|]*)\|([^\]|]*)\]/g, (all, boy, girl) => {
    if (/['{}#]/.test(boy + girl)) throw new Error(`${where}: [${boy}|${girl}] must hold plain words`);
    return keep(`{1,choice,0#${boy}|1#${girl}}`);
  });
  if (/[[\]]/.test(s)) throw new Error(`${where}: an unpaired [ ]`);
  s = s.replaceAll("'", "''").replace(/[{}]/g, (brace) => `'${brace}'`);
  return s.replace(/\u0001(\d+)\u0001/g, (all, i) => marks[Number(i)]);
}

/** A sentence as the docs show it: the marks spelled out. */
const readable = (text) =>
  text
    .replaceAll('{name}', '[ім’я]')
    .replace(/\{ex(\d)\}/g, '[завдання $1]')
    .replaceAll('{from}', '[від]')
    .replaceAll('{to}', '[до]')
    .replace(/\[([^\]|]*)\|([^\]|]*)\]/g, '$1/$2');

const server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error', plugins: [] });
try {
  await server.ssrLoadModule('/src/games/index.ts');
  const { moduleRegistry } = await server.ssrLoadModule('/src/core/game/kernel/ModuleRegistry.ts');
  const { isFreePlay, isJournal } = await server.ssrLoadModule('/src/core/game/kernel/gameConfig.ts');
  const { contentStepFor, isCheckpointStep, pathLengthFor } = await server.ssrLoadModule('/src/core/game/engine/recall.ts');
  const { seeded } = await server.ssrLoadModule('/src/core/utils/random.ts');
  const { written } = await server.ssrLoadModule('/src/core/language/marks.ts');
  const { language } = await server.ssrLoadModule('/src/core/language/index.ts');

  /** Real tasks of a block's levels in a language: distinct questions, short enough to ask again. */
  const tasksOf = (moduleId, sub, lang, block, levels) => {
    const module = moduleRegistry.get(moduleId, lang);
    const found = [];
    for (let level = block * BLOCK + 1; level <= Math.min(levels, (block + 1) * BLOCK); level++) {
      if (isCheckpointStep(level)) continue;
      const request = { subCategoryId: sub.id, choicesCount: 9, lang, step: Math.min(sub.steps ?? 30, contentStepFor(level)), currency: language(lang).currency, ...(sub.countries ? { country: lang === 'pl' ? 'pl' : 'ua' } : {}) };
      let made = [];
      try {
        made = seeded(SEED + level, () => module.buildLevel?.(request, 10) ?? [0, 1, 2].map((index) => module.generateTask({ ...request, index })));
      } catch {
        continue;
      }
      for (const task of made.slice(0, 3)) {
        const text = task?.prompt ? written(task.prompt).trim() : '';
        if (text && text.length <= MAX_TASK && !/[\t\n]/.test(text) && !found.includes(text)) found.push(text);
      }
    }
    return found;
  };
  /** The two tasks of a block worth quoting: the ones the game asks least elsewhere — «Find the flag of Chad», not «Match each person». */
  const pick = (tasks, seen) => [...tasks].sort((a, b) => (seen.get(a) ?? 0) - (seen.get(b) ?? 0)).slice(0, 2);

  const rows = [];
  const docs = new Map();
  const missing = [];
  for (const moduleId of SUBJECTS) {
    const { TALK } = await server.ssrLoadModule(`/src/games/${moduleId}/talk.ts`);
    for (const sub of moduleRegistry.get(moduleId, 'uk').subCategories) {
      if (isJournal(sub)) continue;
      const game = `${moduleId}:${sub.id}`;
      const told = TALK[sub.id];
      if (!told) {
        missing.push(game);
        continue;
      }
      const free = isFreePlay(sub);
      const levels = free ? 0 : pathLengthFor(sub.steps ?? 30);
      rows.push(['L', game, levels]);
      if (told.stages[0]?.from !== 1) throw new Error(`${game}: the first stage starts at level 1`);
      for (const stage of told.stages) {
        for (const lang of LANGS) {
          const sets = stage.sets[lang];
          if (sets?.length !== SETS) throw new Error(`${game} ${lang} from ${stage.from}: ${SETS} sets, not ${sets?.length}`);
          sets.forEach((set, i) => {
            const where = `${game} ${lang} from ${stage.from} set ${i + 1}`;
            if (set.length !== 5 || set.some((text) => !text?.trim())) throw new Error(`${where}: five sentences`);
            if (!told.examples && set.some((text) => /\{ex\d\}/.test(text))) throw new Error(`${where}: quotes tasks, but the game has examples off`);
            if (free && set.some((text) => /\{(from|to)\}/.test(text))) throw new Error(`${where}: a game with no path has no levels to name`);
            rows.push(['T', game, lang, stage.from, i, ...set.map((text) => pattern(text, lang, where))]);
          });
        }
      }
      const blocks = [];
      if (told.examples) {
        const count = Math.ceil(Math.max(levels, 1) / BLOCK);
        const drawn = Object.fromEntries(LANGS.map((lang) => [lang, Array.from({ length: count }, (_, block) => tasksOf(moduleId, sub, lang, block, Math.max(levels, BLOCK)))]));
        const seen = Object.fromEntries(LANGS.map((lang) => [lang, new Map()]));
        for (const lang of LANGS) for (const tasks of drawn[lang]) for (const text of tasks) seen[lang].set(text, (seen[lang].get(text) ?? 0) + 1);
        for (let block = 0; block < count; block++) {
          const byLang = {};
          for (const lang of LANGS) {
            const tasks = pick(drawn[lang][block], seen[lang]);
            if (tasks.length === 0) throw new Error(`${game} ${lang}: no task to quote at levels ${block * BLOCK + 1}–${(block + 1) * BLOCK}`);
            const two = [tasks[0], tasks[1] ?? tasks[0]];
            rows.push(['B', game, lang, block, ...two]);
            byLang[lang] = two.map((text) => `«${text}»`);
          }
          blocks.push(byLang.uk);
        }
      }
      docs.set(game, { sub, told, levels, blocks });
    }
  }
  if (missing.length) throw new Error(`no talk for: ${missing.join(', ')} — write it in src/games/<subject>/talk.ts`);

  const tsv = `${rows.map((row) => row.join('\t')).join('\n')}\n`;
  const pages = new Map();
  const index = ['# Розмова з дитиною — що батьки бачать у тижневому листі', '', 'Згенеровано `npm run talk` (`game/scripts/talk.mjs`) з `game/src/games/<галактика>/talk.ts` — не редагувати руками.', '', 'Шлях гри ділиться на блоки по 5 рівнів; у кожного блоку 5 наборів по 5 речень (що вивчив, два запитання, що зробити разом, тема). Лист бере гру тижня, блок рівня дитини й один набір навмання.', '', '| Гра | Рівнів | Блоків |', '|---|---|---|'];
  for (const [game, { sub, told, levels, blocks }] of docs) {
    const file = `${game.replace(':', '-')}.md`;
    index.push(`| [${sub.label} (${game})](${file}) | ${levels || 'вільна гра'} | ${levels ? Math.ceil(levels / BLOCK) : 1} |`);
    const out = [`# ${sub.label} — розмова з дитиною`, '', `Гра \`${game}\`; ${levels ? `рівнів — ${levels}, блоків по ${BLOCK} — ${Math.ceil(levels / BLOCK)}` : 'вільна гра без рівнів'}. Джерело: \`game/src/games/${game.split(':')[0]}/talk.ts\`.`, ''];
    for (const stage of told.stages) {
      out.push(`## Набори речень${told.stages.length > 1 ? ` з рівня ${stage.from}` : ''}`, '');
      stage.sets.uk.forEach((set, i) => {
        out.push(`### Набір ${i + 1}`, '', ...set.map((text, n) => `${n + 1}. ${readable(text)}`), '');
      });
    }
    if (blocks.length) {
      out.push('## Завдання кожного блоку (uk)', '', '| Рівні | Завдання 1 | Завдання 2 |', '|---|---|---|');
      blocks.forEach(([a, b], block) => out.push(`| ${block * BLOCK + 1}–${Math.min((block + 1) * BLOCK, levels)} | ${a.replaceAll('|', '\\|')} | ${b.replaceAll('|', '\\|')} |`));
      out.push('');
    }
    pages.set(file, out.join('\n'));
  }
  pages.set('README.md', `${index.join('\n')}\n`);

  if (check) {
    const stale = [];
    if (readFileSync(OUT, 'utf8') !== tsv) stale.push('talk.tsv');
    for (const [file, text] of pages) {
      let was = '';
      try {
        was = readFileSync(new URL(file, DOCS), 'utf8');
      } catch {}
      if (was !== text) stale.push(file);
    }
    if (stale.length) throw new Error(`stale, run npm run talk: ${stale.join(', ')}`);
    console.log('talk is up to date');
  } else {
    writeFileSync(OUT, tsv);
    rmSync(DOCS, { recursive: true, force: true });
    mkdirSync(DOCS, { recursive: true });
    for (const [file, text] of pages) writeFileSync(new URL(file, DOCS), text);
    console.log(`${docs.size} games, ${rows.length} rows, ${readdirSync(DOCS).length} pages`);
  }
} finally {
  await server.close();
}
