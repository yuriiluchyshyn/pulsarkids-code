import { Mechanics } from '@/core/game/kernel/mechanics';
import type { TaskConfig, TaskInstance } from '@/core/game/kernel/types';
import type { TemplatePayload } from '@/core/game/templates/types';
import { shuffle } from '@/core/utils/random';
import { card, templateTask, withDistractors, type GameTasks } from '../shared/templateModule';
import { RECALL_WINDOW, composeLevel, oneFromEach } from '@/core/game/engine/recall';
import { taskKey } from '@/core/game/engine/LevelEngine';
import { asCue } from '@/core/game/cues/cues';
import { UA_FIGURES, UA_INVENTIONS, WORLD_FIGURES, WORLD_INVENTIONS, type Achiever, type Invention, PICTURED, UNPICTURED_INVENTIONS } from './content/data';
import { DINOSAURS } from './content/dinosaurs';
import { PL_FIGURES, PL_INVENTIONS } from './content/poland';
import { EARLIER, EPOCHS, EPOCH_ITEMS, SEQUENCES, WHEN } from './content/timeMachine';
import { historyTexts } from './grammar';
import type { HistoryTexts } from './grammar/types';
import type { PackBoardTask } from '@/core/game/content/pack';
import { boardTexts, forCountry, packAt, packTask, packUpTo, pictureOf, puzzleTask } from './boards';
import { TASKS as PACK_WORLD_FIGURES } from './content/pack_world_figures';
import { TASKS as PACK_INVENTIONS } from './content/pack_inventions';
import { TASKS as PACK_HOME_FIGURES } from './content/pack_home_figures';
import { TASKS as PACK_HOME_INVENTIONS } from './content/pack_home_inventions';

type Tasks = TaskInstance<TemplatePayload>[];
type Config = Pick<TaskConfig, 'lang' | 'country'>;

/** Every person has a portrait; `picture` borrows one drawn for somebody's twin (Kopernik = Copernicus). */
const portrait = (p: Achiever) => `/people/${p.picture ?? p.id}.webp`;
/** What the person is known for: a real picture where there is one, the emoji otherwise. */
const work = (p: Achiever) => {
  const id = p.picture ?? p.id;
  return PICTURED.has(id) ? `/things/${id}.webp` : undefined;
};
const invented = (inv: Invention) => (UNPICTURED_INVENTIONS.has(inv.id) ? undefined : `/things/inv_${inv.id}.webp`);
const inventor = (inv: Invention) => (inv.face ? `/people/${inv.face}.webp` : undefined);
const byId = <T extends { id: string }>(a: T, b: T) => a.id === b.id;

/** A shuffled order that is guaranteed not to be already solved. */
function scramble(ids: string[]): string[] {
  for (let i = 0; i < 12; i += 1) {
    const order = shuffle(ids);
    if (order.some((id, at) => id !== ids[at])) return order;
  }
  return [...ids].reverse();
}

/**
 * Game 13 — «Динозаври»: fifty dinosaurs, two kinds of task each — feed it
 * (meat or plants) and "who is it?" from its most telling feature.
 */
function dinosaurs(step: number, config: Config): Tasks {
  const T = historyTexts(config.lang).dino;
  const bins = [card('meat', '🥩', T.meat), card('plants', '🌿', T.plants)];

  const feeding: Tasks = DINOSAURS.map((d) =>
    templateTask(
      `dino:eat:${d.id}`,
      T.ask(d.id),
      {
        template: Mechanics.SorterBins,
        item: card(d.id, d.eats === 'meat' ? '🦖' : '🦕', T.name(d.id)),
        bins,
        correctBinId: d.eats,
        wrongSay: T.no,
        hint: T.hint(d.id, d.eats),
      },
      step,
      T.feature(d.id),
    ),
  );

  const whoIsIt: Tasks = DINOSAURS.map((d) =>
    templateTask(
      `dino:who:${d.id}`,
      T.who(d.id),
      {
        template: Mechanics.GridChoice,
        cols: 2,
        stimulus: { emoji: d.eats === 'meat' ? '🦖' : '🦕' },
        options: withDistractors(d, DINOSAURS, 6, byId).map((o) => card(o.id, undefined, T.name(o.id))),
        correctId: d.id,
        hint: T.whoHint(d.id, d.eats),
      },
      step,
      T.yes(d.id),
    ),
  );

  return [...feeding, ...whoIsIt];
}

function timeMachine(step: number, config: Config): Tasks {
  const T = historyTexts(config.lang).time;
  const sequences: Tasks = SEQUENCES.map(([, cards], i) => {
    const words = T.sequence(i);
    return templateTask(
      `tm:seq:${i}`,
      words.ask,
      {
        template: Mechanics.ChronoSequence,
        cards: cards.map(([emoji], c) => card(`c${c}`, emoji, words.labels[c])),
        initial: scramble(cards.map((_, c) => `c${c}`)),
        orientation: 'horizontal',
        timelineTheme: 'history_portal',
        hint: T.sequenceHint,
      },
      step,
      words.story,
    );
  });

  const earlier: Tasks = EARLIER.map(([firstEmoji, , laterEmoji], i) => {
    const words = T.earlier(i);
    return templateTask(
      `tm:first:${i}`,
      T.earlierAsk,
      {
        template: Mechanics.GridChoice,
        cols: 2,
        options: shuffle([card('first', firstEmoji, words.first), card('later', laterEmoji, words.later)]),
        correctId: 'first',
        hint: words.hint,
      },
      step,
      words.story,
    );
  });

  const epochBins = EPOCHS.map((e) => card(e.id, e.emoji, T.epoch(e.id).name));
  const epochSay = Object.fromEntries(EPOCHS.map((e) => [e.id, T.epoch(e.id).no]));
  const epochs: Tasks = EPOCH_ITEMS.map(([emoji, , epoch], i) => {
    const words = T.item(i, epoch);
    return templateTask(
      `tm:epoch:${i}`,
      words.ask,
      {
        template: Mechanics.SorterBins,
        item: card(`item${i}`, emoji, words.label),
        bins: epochBins,
        correctBinId: epoch,
        wrongSay: epochSay,
        hint: words.hint,
      },
      step,
      words.story,
    );
  });

  const when: Tasks = WHEN.map(([, emoji], i) => {
    const words = T.when(i);
    return templateTask(
      `tm:when:${i}`,
      words.question,
      {
        template: Mechanics.GridChoice,
        cols: 2,
        stimulus: { emoji },
        options: shuffle([card('right', undefined, words.right), card('a', undefined, words.wrong[0]), card('b', undefined, words.wrong[1])]),
        correctId: 'right',
        hint: words.story,
      },
      step,
      words.story,
    );
  });

  return [...sequences, ...earlier, ...epochs, ...when];
}

/** «Чим прославився …?»: the person's portrait, what four of the people met so far are known for. */
function knownFor(p: Achiever, known: Achiever[], step: number, T: HistoryTexts) {
  return templateTask(
    `figure:${p.id}`,
    T.person(p.id).ask,
    {
      template: Mechanics.GridChoice,
      cols: 2,
      stimulus: { emoji: p.face, image: portrait(p), caption: T.person(p.id).name },
      options: withDistractors(p, known, 4, byId).map((o) => asCue({ ...card(o.id, o.symbol, T.person(o.id).symbol), image: work(o) })),
      correctId: p.id,
      hint: T.person(p.id).fact,
    },
    step,
    T.person(p.id).fact,
  );
}

/** «Хто …?»: what the person is known for, and four portraits. */
function whoIsIt(p: Achiever, known: Achiever[], step: number, T: HistoryTexts) {
  return templateTask(
    `figure:who:${p.id}`,
    T.person(p.id).who,
    {
      template: Mechanics.GridChoice,
      cols: 2,
      stimulus: { emoji: p.symbol, image: work(p), caption: T.person(p.id).symbol },
      options: withDistractors(p, known, 4, byId).map((o) => asCue({ ...card(o.id, o.face, T.person(o.id).name), image: portrait(o) })),
      correctId: p.id,
      hint: T.person(p.id).hint,
    },
    step,
    T.person(p.id).fact,
  );
}

/** Three people met before, each to what they are known for (UI_DRAG_MATCH). */
function connect(trio: Achiever[], step: number, T: HistoryTexts) {
  return templateTask(
    `figures:${trio.map((p) => p.id).sort().join('+')}`,
    T.connectAsk,
    {
      template: Mechanics.DragMatch,
      items: shuffle(trio.map((p) => ({ ...card(p.id, p.face, T.person(p.id).name), image: portrait(p) }))),
      slots: shuffle(trio.map((p) => ({ ...card(`s_${p.id}`, p.symbol, T.person(p.id).symbol), image: work(p) }))),
      pairs: Object.fromEntries(trio.map((p) => [p.id, `s_${p.id}`])),
      hint: T.person(trio[0].id).fact,
    },
    step,
    trio.map((p) => T.person(p.id).fact).join(' '),
  );
}

/** «Хто винайшов …?»: the invention, and four inventors of the inventions met so far. */
function whoMadeIt(inv: Invention, known: Invention[], step: number, T: HistoryTexts) {
  return templateTask(
    `inventor:${inv.id}`,
    // «Хто винайшов автомобіль?», «Хто винайшов гасову лампу?» — never a name glued on after a dash.
    T.invention(inv.id).ask,
    {
      template: Mechanics.GridChoice,
      cols: 2,
      stimulus: { emoji: inv.emoji, image: invented(inv), caption: T.invention(inv.id).name },
      options: withDistractors(inv, known, 4, byId).map((o) => asCue({ ...card(o.id, inventor(o) ? '🧑‍🔬' : undefined, T.invention(o.id).by), image: inventor(o) })),
      correctId: inv.id,
      hint: T.invention(inv.id).fact,
    },
    step,
    T.invention(inv.id).fact,
  );
}

/** «Що винайшов …?»: the inventor, and four inventions. */
function whatDidTheyMake(inv: Invention, known: Invention[], step: number, T: HistoryTexts) {
  return templateTask(
    `invention:${inv.id}`,
    T.invention(inv.id).what,
    {
      template: Mechanics.GridChoice,
      cols: 2,
      options: withDistractors(inv, known, 4, byId).map((o) => asCue({ ...card(o.id, o.emoji, T.invention(o.id).name), image: invented(o) })),
      correctId: inv.id,
      hint: T.invention(inv.id).fact,
    },
    step,
    T.invention(inv.id).fact,
  );
}

/** The pictures a pack already cuts into a puzzle: a person or an invention is not given a second puzzle of it. */
const PACK_PUZZLES = new Set(
  [PACK_WORLD_FIGURES, PACK_INVENTIONS, PACK_HOME_FIGURES, PACK_HOME_INVENTIONS].flat().filter((t) => t.mechanic === Mechanics.TilePuzzle).map((t) => pictureOf(t.image)).filter(Boolean),
);
/** A puzzle of the picture, unless a pack has one of it. */
const ownPuzzle = (image: string | undefined, make: () => Tasks[number]): Tasks => (image && PACK_PUZZLES.has(image) ? [] : [make()]);

/** A person and what is asked of them, as the ranked games make them. */
type Maker<T> = (item: T, known: T[], step: number, T: HistoryTexts, lang: Config['lang'], steps: number) => Tasks;

/**
 * A game whose items (people, inventions) come in an order (`order(country)` — the child's own country's first
 * where the game is the world's, the best known first), the first `atStart` on step 1 and the rest spread over the
 * path: a step teaches its new items — each brings its tasks, a puzzle among them — and recalls one item from each of
 * the five steps behind (ПРАВИЛА_ІГОР.md, rule 1). The pack's tasks (`pack`) are new on their own `level`.
 *
 * The path is as long as the content of the child's country (`stepsFor`): the last level of the pack's tasks that
 * country is asked, or — with no pack for it — one new item a step. Nothing is typed in by hand: a new person in the
 * pack makes the path longer by itself, for that country only.
 */
function ranked<T extends { id: string }>(def: { order: (country?: string) => T[]; atStart: number; make: Maker<T>; connect?: (trio: T[], step: number, T: HistoryTexts) => Tasks[number]; pack: { game: string; tasks: PackBoardTask[] } }) {
  const codeOf = (country?: string) => country?.toLowerCase() || undefined;
  const lengths = new Map<string, number>();
  /** Learning steps of the path of a child of `country`. */
  const stepsFor = (country?: string): number => {
    const code = codeOf(country);
    let made = lengths.get(code ?? '');
    if (made === undefined) {
      const packLast = Math.max(0, ...def.pack.tasks.filter((t) => forCountry(t, code)).map((t) => t.level));
      made = packLast || 1 + Math.max(0, def.order(code).length - def.atStart);
      lengths.set(code ?? '', made);
    }
    return made;
  };
  const fameOf = (country?: string) => {
    const items = def.order(country);
    const steps = stepsFor(country);
    const rest = Math.max(1, items.length - def.atStart);
    return new Map(items.map((item, i) => [item.id, i < def.atStart ? 1 : Math.min(steps, 2 + Math.floor(((i - def.atStart) * (steps - 1)) / rest))]));
  };
  const cache = new Map<string, Map<string, number>>();
  const fame = (country?: string) => {
    const code = codeOf(country) ?? '';
    let made = cache.get(code);
    if (!made) cache.set(code, (made = fameOf(code || undefined)));
    return made;
  };
  const knownAt = (step: number, country?: string) => {
    const f = fame(country);
    return def.order(codeOf(country)).filter((item) => (f.get(item.id) ?? 1) <= step);
  };
  const packOf = (list: PackBoardTask[], step: number, lang: Config['lang']) => list.map((t) => packTask(def.pack.game, t, step, lang));
  /** The countries whose path can differ: those the pack names, the two with people of the code, and none. */
  const countries = [undefined, 'ua', 'pl', ...new Set(def.pack.tasks.flatMap((t) => t.only ?? []))];
  return {
    /** The longest path of all countries — what the catalog and the site count. */
    steps: Math.max(...countries.map((c) => stepsFor(c))),
    stepsFor,
    pool: (step: number, config: Config): Tasks => {
      const T = historyTexts(config.lang);
      const steps = stepsFor(config.country);
      const known = knownAt(step, config.country);
      return [...known.flatMap((item) => def.make(item, known, step, T, config.lang, steps)), ...packOf(packUpTo(def.pack.tasks, step, config.country), step, config.lang)];
    },
    level: (step: number, count: number, config: Config): Tasks => {
      const T = historyTexts(config.lang);
      const steps = stepsFor(config.country);
      const f = fame(config.country);
      const known = knownAt(step, config.country);
      const at = (item: T) => f.get(item.id) ?? 1;
      const all = (item: T) => shuffle(def.make(item, known, step, T, config.lang, steps));
      const fresh = shuffle([...known.filter((item) => at(item) === step).flatMap(all), ...packOf(packAt(def.pack.tasks, step, config.country), step, config.lang)]);
      // One item from each of the steps behind, the nearest first (ПРАВИЛА_ІГОР.md, rule 1).
      const byStep = Array.from({ length: RECALL_WINDOW }, (_, i) => shuffle(known.filter((item) => at(item) === step - 1 - i)).map(all));
      const recent = oneFromEach(byStep, (tasks) => taskKey(tasks[0]), count - Math.ceil(count / 2));
      const older = shuffle(known.filter((item) => at(item) < step - RECALL_WINDOW)).map(all);
      const earlierPack = shuffle(packOf(packUpTo(def.pack.tasks, step - 1, config.country), step, config.lang));
      const trio = def.connect ? shuffle(known.filter((item) => at(item) < step)).slice(0, 3) : [];
      return composeLevel(
        fresh,
        [
          ...(def.connect && trio.length === 3 ? [def.connect(trio, step, T)] : []),
          // One question per recalled item first; their others only if needed.
          ...recent.map((tasks) => tasks[0]),
          ...earlierPack.slice(0, 2),
          ...older.map((tasks) => tasks[0]),
          ...recent.flatMap((tasks) => tasks.slice(1)),
          ...earlierPack.slice(2),
        ],
        count,
        taskKey,
      );
    },
  };
}

/** The child's own country's items first, interleaved with the rest — one of the country's to every two others. */
function homeFirst<T extends { id: string }>(home: readonly T[], others: readonly T[]): T[] {
  const out: T[] = [];
  let h = 0;
  let o = 0;
  while (h < home.length || o < others.length) {
    if (h < home.length) out.push(home[h++]);
    for (let k = 0; k < 2 && o < others.length; k += 1) out.push(others[o++]);
  }
  return out;
}

/** Kopernik and Skłodowska are the world's Copernicus and Curie: one of each in a game, the Polish one for a Polish child. */
const TWINS: Record<string, string> = { kopernik: 'copernicus', sklodowska: 'curie' };
/** Łukasiewicz's lamp is in the lists of Ukraine and of Poland: one in a game. */
const LAMPS = ['kerosene', 'pl_lamp'];

const peopleTasks: Maker<Achiever> = (p, known, step, T, lang, steps) => [
  knownFor(p, known, step, T),
  whoIsIt(p, known, step, T),
  ...ownPuzzle(portrait(p), () => puzzleTask(`figure:puzzle:${p.picture ?? p.id}`, boardTexts(lang).figurePuzzle, { id: p.id, emoji: p.face, image: portrait(p), label: T.person(p.id).name }, step, steps, lang)),
];

/** «Видатні Постаті Світу»: every person of the world, Ukraine and Poland; the child's own country's come early. */
export const worldFigures = ranked<Achiever>({
  atStart: 5,
  order: (country) => {
    if (country === 'ua') return [...homeFirst(UA_FIGURES, WORLD_FIGURES), ...PL_FIGURES.filter((p) => !TWINS[p.id])];
    if (country === 'pl') {
      const twins = new Set(Object.values(TWINS));
      return [...homeFirst(PL_FIGURES, WORLD_FIGURES.filter((p) => !twins.has(p.id))), ...UA_FIGURES];
    }
    return [...WORLD_FIGURES, ...homeFirst(UA_FIGURES, PL_FIGURES.filter((p) => !TWINS[p.id]))];
  },
  make: peopleTasks,
  connect,
  pack: { game: 'pack_world_figures', tasks: PACK_WORLD_FIGURES },
});

/** The people of each country that has its own (`home_figures`, `countries`). */
const HOME_PEOPLE: Record<string, Achiever[]> = { ua: UA_FIGURES, pl: PL_FIGURES };
/** The countries a pack has tasks of (`only`): such a country plays the pack alone, with no people of the code. */
const packCountries = (pack: PackBoardTask[]) => new Set(pack.flatMap((t) => t.only ?? []));
const FIGURE_PACK_COUNTRIES = packCountries(PACK_HOME_FIGURES);
const INVENTION_PACK_COUNTRIES = packCountries(PACK_HOME_INVENTIONS);
/** The countries the games of the child's own country have content for (the card shows only to them). */
export const HOME_COUNTRIES = [...new Set([...Object.keys(HOME_PEOPLE), ...FIGURE_PACK_COUNTRIES])].filter((c) => INVENTION_PACK_COUNTRIES.has(c) || c in HOME_PEOPLE);
/** «Видатні Постаті {Країна}»: the people of the child's country (`only`); for a country without them, the world's best known. */
export const homeFigures = ranked<Achiever>({
  atStart: 4,
  order: (country) => HOME_PEOPLE[country ?? ''] ?? (FIGURE_PACK_COUNTRIES.has(country ?? '') ? [] : WORLD_FIGURES.slice(0, 16)),
  make: (p, known, step, T, lang, steps) => [
    knownFor(p, known, step, T),
    whoIsIt(p, known, step, T),
    ...ownPuzzle(portrait(p), () => puzzleTask(`figure:puzzle:${p.picture ?? p.id}`, boardTexts(lang).figurePuzzle, { id: p.id, emoji: p.face, image: portrait(p), label: T.person(p.id).name }, step, steps, lang)),
  ],
  connect,
  pack: { game: 'pack_home_figures', tasks: PACK_HOME_FIGURES },
});

const inventionTasks: Maker<Invention> = (inv, known, step, T, lang, steps) => [
  whoMadeIt(inv, known, step, T),
  whatDidTheyMake(inv, known, step, T),
  ...ownPuzzle(invented(inv), () => puzzleTask(`invention:puzzle:${inv.id}`, boardTexts(lang).inventionPuzzle, { id: inv.id, emoji: inv.emoji, image: invented(inv), label: T.invention(inv.id).name }, step, steps, lang)),
];

/** «Видатні Винаходи Світу»: every invention of the world, Ukraine and Poland; the child's own country's come early. */
export const worldInventions = ranked<Invention>({
  atStart: 6,
  order: (country) => {
    if (country === 'ua') return [...homeFirst(UA_INVENTIONS, WORLD_INVENTIONS), ...PL_INVENTIONS.filter((i) => !LAMPS.includes(i.id))];
    if (country === 'pl') return [...homeFirst(PL_INVENTIONS, WORLD_INVENTIONS), ...UA_INVENTIONS.filter((i) => !LAMPS.includes(i.id))];
    return [...WORLD_INVENTIONS, ...homeFirst(UA_INVENTIONS, PL_INVENTIONS.filter((i) => i.id !== 'pl_lamp'))];
  },
  make: inventionTasks,
  pack: { game: 'pack_inventions', tasks: PACK_INVENTIONS },
});

const HOME_INVENTIONS: Record<string, Invention[]> = { ua: UA_INVENTIONS, pl: PL_INVENTIONS };
/** «Видатні Винаходи {Країна}»: the inventions of the child's country (`only`). */
export const homeInventions = ranked<Invention>({
  atStart: 4,
  order: (country) => HOME_INVENTIONS[country ?? ''] ?? (INVENTION_PACK_COUNTRIES.has(country ?? '') ? [] : WORLD_INVENTIONS),
  make: inventionTasks,
  pack: { game: 'pack_home_inventions', tasks: PACK_HOME_INVENTIONS },
});

/** Task generators of every game, by game id (the cards are in `config.ts`). */
export const TASKS: Record<string, GameTasks> = {
  dinosaurs: { pool: dinosaurs },
  epochs: { pool: timeMachine },
  world_figures: { pool: worldFigures.pool, level: worldFigures.level },
  inventions: { pool: worldInventions.pool, level: worldInventions.level },
  home_figures: { pool: homeFigures.pool, level: homeFigures.level },
  home_inventions: { pool: homeInventions.pool, level: homeInventions.level },
};
