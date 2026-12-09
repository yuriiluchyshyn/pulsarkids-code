// The catalogue of games, written out for the public site.
//
// The site and the game never import one another, and a game's card lives in
// `src/games/<subject>/config.ts` behind `@/` imports — so what the site needs
// to know about the games is GENERATED from the game itself: this script loads
// every registered module through Vite (as `tests/content.check.mjs` does) and
// writes `packages/catalog/src/<lang>.json`, one file per language, each
// listing only the games written in that language. The files are committed;
// `tests/catalog.test.ts` runs this again and fails when they are stale, so
// the site cannot drift from the game.
//
//   npm run catalog          write the files
//   node scripts/catalog.mjs --check   fail if they would change
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { buildSheets } from './sheets.mjs';

const LANGS = ['uk', 'en', 'pl'];
/** Sample tasks are drawn under a fixed seed: the same catalogue every run. */
const SEED = 20261012;
/** How many answers of a board a page shows — and how long one may be: a board of whole sentences is told by its right answer alone. */
const MAX_ANSWERS = 9;
const MAX_ANSWER_LENGTH = 32;
const MAX_BOARD = 12;
/** How many different tasks a page shows from each step it samples — and from a game with no steps. */
const PER_STEP = 1;
const PER_FREE_GAME = 4;
/** A game that makes its tasks as it goes is counted by drawing this many tasks a step: the count is a floor, said as «more than». */
const UNIQUE_SAMPLES_PER_STEP = 30;

/** The API's list of games and the plans each is open in (`core/content/GameIndex`). */
const API_GAMES = new URL('../../api/src/main/resources/content/games.json', import.meta.url);
/** Where a game new to the list is open when its card says nothing: the owner opens it in the free plan in the admin panel. */
const DEFAULT_PLANS = ['basic', 'family', 'max'];
const out = (name) => new URL(`../../packages/catalog/src/${name}.json`, import.meta.url);
/** The drawings the pages share — the world map, the planets — written once, beside the languages, and named from a card by `art`. */
const ART = 'art';

export async function buildCatalog() {
  const server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error', plugins: [] });
  try {
    await server.ssrLoadModule('/src/games/index.ts');
    const { moduleRegistry } = await server.ssrLoadModule('/src/core/game/kernel/ModuleRegistry.ts');
    const { difficultyRange, isFreePlay, tasksPerLevel } = await server.ssrLoadModule('/src/core/game/kernel/gameConfig.ts');
    const { speaks } = await server.ssrLoadModule('/src/core/game/kernel/types.ts');
    const { GALAXIES } = await server.ssrLoadModule('/src/core/game/galaxies.ts');
    const { drawCandidates } = await server.ssrLoadModule('/src/components/game/useGameSession.ts');
    const { seeded } = await server.ssrLoadModule('/src/core/utils/random.ts');
    const { contentStepFor, pathLengthFor } = await server.ssrLoadModule('/src/core/game/engine/recall.ts');
    const { written } = await server.ssrLoadModule('/src/core/language/marks.ts');
    const { language } = await server.ssrLoadModule('/src/core/language/index.ts');
    const { CURRENCIES } = await server.ssrLoadModule('/src/core/game/content/currency.ts');
    const { panValue } = await server.ssrLoadModule('/src/core/game/templates/validate.ts');
    const { PlanetArt, hasPlanetArt } = await server.ssrLoadModule('/src/components/templates/PlanetArt.tsx');
    const { CONTINENTS, OCEANS } = await server.ssrLoadModule('/src/core/game/templates/worldMap.ts');
    const { printablesData } = await server.ssrLoadModule('/src/core/printables/data.ts');
    const { taskKey } = await server.ssrLoadModule('/src/core/game/engine/LevelEngine.ts');
    /** The packs of sums of the Math galaxy, by game: every row is a task of its own (`content/<game>.ts`). */
    const MATH_PACKS = {};
    for (const game of ['add', 'sub', 'mul', 'div', 'mixed', 'balance']) MATH_PACKS[`math:${game}`] = (await server.ssrLoadModule(`/src/games/math/content/${game}.ts`)).PACK;
    const { TASKS: COMPARE_TASKS } = await server.ssrLoadModule('/src/games/math/content/compare.ts');
    const { createElement } = await import('react');
    const { renderToStaticMarkup } = await import('react-dom/server');

    /** Every drawing a page names, by its name: drawn once, whatever number of tasks show it. */
    const art = {};
    const drawOnce = (name, draw) => {
      art[name] ??= draw();
      return name;
    };
    /** A planet as the game draws it, held still (a page has none of the game's styles to turn it): the same picture, without its classes and with ids of its own. */
    const planetArt = (id) =>
      drawOnce(`planet:${id}`, () =>
        renderToStaticMarkup(createElement(PlanetArt, { id, turned: 0.25 }))
          .replace(/ class="[^"]*"/g, '')
          .replaceAll(/«[^»]*»|:[^:"#)]*:/g, `pk-${id}`),
      );
    /** The world map of the map games (`InteractiveMapLayout`): the sea, the land, and on the oceans' map the oceans to tap. */
    const mapArt = (layer) =>
      drawOnce(`map:${layer}`, () => {
        const region = (r, attrs) => (r.path ? `<path d="${r.path}" ${attrs}/>` : r.rects.map((x) => `<rect x="${x.x}" y="${x.y}" width="${x.w}" height="${x.h}" rx="3" ${attrs}/>`).join(''));
        const land = CONTINENTS.map((r) => region(r, layer === 'continents' ? 'fill="#86c98a" stroke="#fff" stroke-width="0.35" stroke-linejoin="round"' : 'fill="#d9c9a3" stroke="#bfae86" stroke-width="0.5"')).join('');
        const seas = layer === 'oceans' ? OCEANS.map((r) => region(r, 'fill="rgba(255,255,255,0.28)" stroke="rgba(255,255,255,0.85)" stroke-width="0.7" stroke-dasharray="2 1.6"')).join('') : '';
        return `<svg viewBox="0 0 200 100" aria-hidden="true"><rect width="200" height="100" rx="6" fill="#7dd3fc"/>${land}${seas}</svg>`;
      });

    const glyph = (piece) => (typeof piece === 'string' ? piece : 'd' in piece ? `${piece.n}/${piece.d}` : String(piece.text ?? ''));
    /** A card as plain words: its pictogram and its label, or the number written on it — or nothing, when it is a drawing. */
    const face = (card) => [card.emoji, card.label ?? card.glyphs?.map(glyph).join(' ')].filter(Boolean).join(' ').trim();

    /** Tasks of one step as a page can show them: the question, and the answers where they are words or pictograms. */
    // `step` is a level of the path (a checkpoint after every four learning steps); the game is asked for its learning step.
    const samples = (module, sub, step, lang, count) => {
      const learn = isFreePlay(sub) ? step : Math.min(sub.steps ?? 30, contentStepFor(step));
      // A game of the child's own country shows the page's country: Poland on the Polish pages, Ukraine on the others.
      const country = lang === 'pl' ? 'pl' : 'ua';
      const drawn = seeded(SEED + step, () => drawCandidates(module, { subCategoryId: sub.id, step: learn, choicesCount: 9, currency: language(lang).currency, ...(sub.countries ? { country } : {}) }, tasksPerLevel(sub), false, { shown: lang, said: lang }));
      // Different questions only: a page that asks the same thing twice tells nothing new.
      const asked = new Set();
      return drawn
        .filter((task) => task?.prompt && !asked.has(task.prompt) && asked.add(task.prompt))
        .slice(0, count)
        .map((task) => told(task, step, lang));
    };

    /** A star's place on the sky to a tenth: the page needs no more. */
    const round = (n) => Math.round(n * 10) / 10;
    /** Only what is set: a page's JSON carries no empty keys. */
    const kept = (object) => Object.fromEntries(Object.entries(object).filter(([, value]) => value !== undefined && value !== false && !(Array.isArray(value) && value.length === 0)));

    /** A card as the game draws it (`CardFace`), cut down to what a static page can draw (`CatalogFace`). */
    const drawn = (card, extra = {}) =>
      kept({
        emoji: card.emoji,
        image: card.image,
        label: card.label ? written(card.label) : undefined,
        glyphs: card.glyphs,
        clock: card.clock,
        swatch: card.swatch,
        shape: card.shape,
        pie: card.pie,
        silhouette: card.silhouette,
        art: card.planet && hasPlanetArt(card.planet) ? planetArt(card.planet) : undefined,
        ...extra,
      });

    /** The task's own picture (`Stimulus`) — and what stands on a board that has no choice of answers. */
    const pictureOf = (board) => {
      const s = board.stimulus ?? {};
      const own = kept({
        emoji: s.emoji,
        image: s.image,
        glyphs: s.glyphs,
        clock: s.clock,
        swatch: s.swatch,
        shape: s.shape,
        pie: s.pie,
        pieces: s.pieces?.map(({ shape, x, y, size, color, rotate }) => kept({ shape, x, y, size, color, rotate })),
        scene: s.scene?.map(({ emoji, label }) => kept({ emoji, label: label ? written(label) : undefined })),
        caption: s.caption ? written(s.caption) : undefined,
      });
      switch (board.template) {
        case 'UI_SORTER_BINS':
          return { ...own, ...drawn(board.item) };
        case 'UI_MAP_PUZZLE':
          return { ...own, emoji: board.marker.emoji, art: mapArt(board.layer) };
        case 'UI_CASH_TRAY':
          return { ...own, emoji: board.item.emoji, caption: `${board.price} ${CURRENCIES[board.currency ?? 'UAH'].sign}` };
        case 'UI_BALANCE_SCALE':
          // Both pans in one line: «7 + 5 ⚖ 4 + ?», or «7 + 5 ⚖ ?» when the right one is empty.
          return { ...own, emoji: '⚖️', glyphs: [...board.left.glyphs, '⚖', ...(board.right?.glyphs ?? ['?'])] };
        case 'UI_COLOR_MIX':
          return { ...own, swatch: kept({ color: board.target.color, shine: Boolean(board.target.glitter) }), caption: written(board.target.name) };
        case 'UI_DOT_TO_DOT':
          return { ...own, stars: [...board.stars.map(({ x, y, label }) => kept({ x: round(x), y: round(y), label: board.find ? undefined : label })), ...(board.find?.decoys ?? []).map(({ x, y }) => ({ x: round(x), y: round(y) }))] };
        case 'UI_LETTER_GRID':
          return { ...own, grid: { cols: board.cols, cells: board.cells.map((cell, i) => (board.gaps.includes(i) ? '' : cell.label)) } };
        case 'UI_WORD_SEARCH':
          return { ...own, grid: { cols: board.cols, cells: board.letters } };
        case 'UI_VOICE_READ':
          return { ...own, caption: board.display };
        case 'UI_GLOBE_EXPLORER':
          return { ...own, emoji: '🌍', caption: board.names[board.targetId] };
        case 'UI_NUMBER_MAZE':
          return { ...own, grid: { cols: board.cols, cells: board.cells.map(String) } };
        case 'UI_STAR_PATH': {
          // The way across the sky, fitted into the picture's 100×100 square, its stars numbered as on the board.
          const way = board.path.map((id) => board.stars.find((s) => s.id === id));
          const xs = way.map((s) => s.x);
          const ys = way.map((s) => s.y);
          const span = Math.max(1, Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
          const fit = (v, lo) => round(10 + ((v - lo) / span) * 80);
          return { ...own, stars: way.map((s) => kept({ x: fit(s.x, Math.min(...xs)), y: fit(s.y, Math.min(...ys)), label: s.label.map((g) => (typeof g === 'string' ? g : 'text' in g ? g.text : `${g.n}/${g.d}`)).join('') })) };
        }
        default:
          return own;
      }
    };

    /** The cards of a board, as the game lays them out; on a board of pairs, the places they go as well. */
    const cardsOf = (board, lang) => {
      const money = CURRENCIES[board.currency ?? language(lang).currency] ?? CURRENCIES.UAH;
      switch (board.template) {
        case 'UI_GRID_CHOICE':
          return { cards: board.options.map((option) => drawn(option, { right: option.id === board.correctId })) };
        case 'UI_DRAG_MATCH':
          return { cards: board.items.map((card) => drawn(card)), targets: board.slots.map((card) => drawn(card)) };
        case 'UI_SORTER_BINS':
          return { cards: board.bins.map((bin) => drawn(bin, { right: bin.id === board.correctBinId })) };
        case 'UI_CHRONO_SEQUENCE': {
          const byId = new Map(board.cards.map((card) => [card.id, card]));
          return { cards: board.initial.map((id) => drawn(byId.get(id))) };
        }
        case 'UI_BALANCE_SCALE': {
          // «Which way?»: the beam drawn three ways, the one the pans make marked.
          if (board.tilt !== undefined) return { cards: [['⬅️', -1], ['⚖️', 0], ['➡️', 1]].map(([emoji, tilt]) => kept({ emoji, right: tilt === board.tilt })) };
          const right = board.weights.find((weight) => Math.abs(panValue(board.right?.slot, weight.value) - board.left.value) < 1e-9);
          return { cards: board.weights.map((weight) => drawn(weight, { right: weight === right })) };
        }
        case 'UI_CASH_TRAY':
          return { cards: [...new Set(board.wallet)].sort((a, b) => a - b).map((value) => ({ label: `${value} ${money.sign}`, money: money.coins.includes(value) ? 'coin' : 'note' })) };
        case 'UI_COLOR_MIX':
          return { cards: board.tubes.map((tube) => kept({ swatch: { color: tube.color }, label: written(tube.name), right: tube.id in board.recipe })) };
        case 'UI_BUBBLE_POP':
          return { cards: [...board.bubbles, ...(board.extras ?? [])].map((card) => drawn(card)) };
        case 'UI_WORD_SEARCH':
          return { cards: board.words.map((word) => kept({ emoji: word.emoji, label: word.shown ? word.word : undefined })) };
        default:
          return {};
      }
    };

    /** What the board looks like: its picture and its cards. */
    const drawing = (board, lang) => {
      if (!board) return {};
      const picture = pictureOf(board);
      return kept({ picture: Object.keys(picture).length > 0 ? picture : undefined, ...cardsOf(board, lang) });
    };

    const told = (task, step, lang) => {
      const entry = { step, prompt: written(task.prompt), ...drawing(task.payload, lang) };
      const board = task.payload;
      if (board?.template === 'UI_GRID_CHOICE') {
        const answers = board.options.map(face);
        const right = face(board.options.find((option) => option.id === board.correctId));
        if (right) entry.right = right;
        if (right && answers.every((answer) => answer && answer.length <= MAX_ANSWER_LENGTH) && answers.length <= MAX_ANSWERS) entry.answers = answers;
      } else if (board) {
        // Any other board: the things laid out on it — the words to rhyme, the letters to place, the cards to put in order.
        const things = [...new Set(Object.values(board).flatMap((part) => (Array.isArray(part) ? part : [])).filter((thing) => thing && typeof thing === 'object').map(face).filter((thing) => thing && thing.length <= MAX_ANSWER_LENGTH))];
        if (things.length >= 2) entry.board = things.slice(0, MAX_BOARD);
      }
      return entry;
    };

    const { JournalArt, hasJournalArt } = await server.ssrLoadModule('/src/components/journal/art/JournalArt.tsx');
    /** A picture of a journal game as a card's face: a drawing of its own (`journal:<id>` in art.json), or an emoji. */
    const journalFace = (icon, label) => {
      const id = icon.startsWith('art:') ? icon.slice(4) : null;
      if (!id || !hasJournalArt(id)) return { emoji: icon, label };
      const name = drawOnce(`journal:${id}`, () => renderToStaticMarkup(createElement(JournalArt, { id })).replace(/ class="[^"]*"/g, ''));
      return { art: name, label };
    };
    /** The questions of one morning, each as a task: its cards, the clock, the thermometer. Nothing read from the clock or the place. */
    const journalSamples = (sub, lang) =>
      sub.journal.steps(lang, {}, new Date(2026, 10, 5, 12)).map((step) => ({
        step: 1,
        prompt: written(step.ask),
        ...(step.kind === 'choice' ? { cards: step.options.map((o) => journalFace(o.icon, o.label)), answers: step.options.map((o) => o.label) } : {}),
        ...(step.kind === 'clock' ? { picture: { clock: { h: 7, m: 40 } } } : {}),
        ...(step.kind === 'number' ? { picture: { emoji: '🌡️', label: `${step.min}…+${step.max} ${step.unit}` } } : {}),
      }));

    /**
     * How many different tasks a game has — the same in every language (a task is made of numbers and ids, its words
     * are added after), so counted once, in Ukrainian. Exact where the game knows its pool (`taskKeysAt` over the whole path, a pack of
     * sums); a game that makes its tasks as it goes is sampled under the fixed seed, and the count is only a floor
     * (`uniqueAtLeast`). A journal asks no tasks and has none.
     */
    const uniqueCounts = new Map();
    const uniqueOf = (module, sub, steps) => {
      const id = `${module.id}:${sub.id}`;
      if (uniqueCounts.has(id)) return uniqueCounts.get(id);
      let made;
      if (sub.journal) made = {};
      else if (module.taskKeysAt) made = { uniqueTasks: seeded(SEED, () => new Set(Array.from({ length: steps }, (_, i) => module.taskKeysAt(sub.id, i + 1)).flat()).size) };
      else if (MATH_PACKS[id]) made = { uniqueTasks: new Set(MATH_PACKS[id].levels.flatMap((level) => [...level.new, ...level.side])).size };
      else if (id === 'math:compare') made = { uniqueTasks: new Set(COMPARE_TASKS.map((task) => task.key)).size };
      else {
        const keys = new Set();
        seeded(SEED, () => {
          for (let step = 1; step <= steps; step += 1)
            for (let index = 0; index < UNIQUE_SAMPLES_PER_STEP; index += 1) keys.add(taskKey(module.generateTask({ subCategoryId: sub.id, step, index, choicesCount: 9, currency: language('uk').currency, lang: 'uk' })));
        });
        made = { uniqueTasks: keys.size, uniqueAtLeast: true };
      }
      uniqueCounts.set(id, made);
      return made;
    };

    const catalogs = {};
    const plansOf = {};
    for (const lang of LANGS) {
      const galaxies = [];
      for (const galaxy of GALAXIES) {
        const module = galaxy.moduleId ? moduleRegistry.get(galaxy.moduleId, lang) : undefined;
        if (!module) continue;
        const games = module.subCategories
          .filter((sub) => speaks(sub, lang))
          .map((sub) => {
            const free = isFreePlay(sub);
            // Learning steps (what the game's generators know) and the levels of its path, a checkpoint every fifth.
            const learnSteps = free ? 1 : (sub.steps ?? 30);
            const steps = free ? 1 : pathLengthFor(learnSteps);
            // The first, the middle and the last level: what the game asks, and how it grows.
            const at = free ? [1] : [...new Set([1, Math.ceil(steps / 2), steps])];
            const mechanics = [sub.mechanics ?? []].flat();
            if (sub.defaultPlans) plansOf[`${module.id}:${sub.id}`] = sub.defaultPlans;
            return {
              id: `${module.id}:${sub.id}`,
              sub: sub.id,
              icon: sub.icon,
              title: sub.label,
              blurb: sub.blurb,
              intro: sub.intro ?? '',
              ...(sub.group ? { set: `${sub.group.icon} ${sub.group.label}` } : {}),
              stars: difficultyRange(sub),
              kind: free ? 'free' : 'path',
              steps,
              tasksPerLevel: tasksPerLevel(sub),
              mechanics,
              ...(free && module.taskCount ? { tasks: module.taskCount(sub.id) } : {}),
              ...uniqueOf(module, sub, learnSteps),
              // A journal game (the Observation galaxy) asks no tasks: its page shows the questions of one morning.
              samples: sub.journal ? journalSamples(sub, lang) : at.flatMap((step) => samples(module, sub, step, lang, free ? PER_FREE_GAME : PER_STEP)),
            };
          });
        if (games.length > 0) galaxies.push({ id: module.id, icon: galaxy.icon, title: module.title, description: module.description, games });
      }
      catalogs[lang] = galaxies;
    }
    return {
      catalogs,
      plansOf,
      art: Object.fromEntries(Object.entries(art).sort(([a], [b]) => a.localeCompare(b))),
      sheets: buildSheets(seeded, SEED),
      printables: printablesData(),
    };
  } finally {
    await server.close();
  }
}

/** A game already on the list keeps its plans; a new one takes its card's `defaultPlans`; one gone from the game leaves the list. */
function apiGames(catalogs, plansOf) {
  let known = [];
  try {
    known = JSON.parse(readFileSync(API_GAMES, 'utf8'));
  } catch {
    // The first run: every game is new.
  }
  const kept = new Map(known.map((game) => [game.id, game.plans]));
  const ids = [...new Set(LANGS.flatMap((lang) => catalogs[lang].flatMap((galaxy) => galaxy.games.map((game) => game.id))))];
  const titleOf = (id) => Object.fromEntries(LANGS.flatMap((lang) => catalogs[lang].flatMap((galaxy) => galaxy.games).filter((game) => game.id === id).map((game) => [lang, game.title])));
  return `[\n${ids.map((id) => JSON.stringify({ id, plans: kept.get(id) ?? plansOf[id] ?? DEFAULT_PLANS, title: titleOf(id) })).join(',\n')}\n]\n`;
}

const text = (catalog) => `${JSON.stringify(catalog, null, 1)}\n`;

if (import.meta.url === `file://${process.argv[1]}`) {
  const { catalogs, plansOf, art, sheets, printables } = await buildCatalog();
  const games = apiGames(catalogs, plansOf);
  // How many games and subjects each language has — a small file the plans' «what is included» lines read
  // (`{games}`, `{topics}` in Stripe's texts), so neither front end loads the whole catalogue for two numbers.
  const counts = Object.fromEntries(LANGS.map((lang) => [lang, { games: catalogs[lang].reduce((n, galaxy) => n + galaxy.games.length, 0), topics: catalogs[lang].length }]));
  const files = { ...catalogs, [ART]: art, sheets, printables, counts };
  const stale = Object.keys(files).filter((name) => {
    try {
      return readFileSync(out(name), 'utf8') !== text(files[name]);
    } catch {
      return true;
    }
  });
  if (!existsSync(API_GAMES) || readFileSync(API_GAMES, 'utf8') !== games) stale.push('api games.json');
  if (process.argv.includes('--check')) {
    if (stale.length > 0) {
      console.error(`packages/catalog is stale (${stale.join(', ')}): run «npm run catalog» in game/ and commit the result`);
      process.exit(1);
    }
  } else {
    for (const [name, file] of Object.entries(files)) writeFileSync(out(name), text(file));
    writeFileSync(API_GAMES, games);
    for (const lang of LANGS) console.log(`${lang}: ${catalogs[lang].reduce((n, galaxy) => n + galaxy.games.length, 0)} games in ${catalogs[lang].length} galaxies`);
  }
  process.exit(0);
}
