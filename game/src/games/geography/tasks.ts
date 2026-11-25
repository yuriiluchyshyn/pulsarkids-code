import { beat } from '@/core/game/hints/script';
import { Mechanics } from '@/core/game/kernel/mechanics';
import type { TaskConfig, TaskInstance } from '@/core/game/kernel/types';
import type { TemplatePayload } from '@/core/game/templates/types';
import { shuffle } from '@/core/utils/random';
import { card, templateTask, unlocked, withDistractors, type GameTasks } from '../shared/templateModule';
import { COUNTRIES, type Country } from './content/countries';
import type { PackMapPuzzle } from '@/core/game/content/pack';
import { own } from '@/core/language/marks';
import { TASKS as PUZZLES } from './content/continents';
import { paintOf } from './content/mapLooks';
import { BIOMES, BIOME_ANIMALS, CAPITAL_OF, LANDMARKS, type Biome, type BiomeAnimal, type BiomeId } from './content/data';
import { MORE_BIOME_ANIMALS } from './content/moreAnimals';
import { RECALL_WINDOW, composeLevel, oneFromEach } from '@/core/game/engine/recall';
import { STREAK_UNLOCK } from '@/core/game/engine/streak';
import { taskKey } from '@/core/game/engine/LevelEngine';
import { asCue } from '@/core/game/cues/cues';
import { factPool } from '../shared/facts';
import { GLOBE_TASKS, type GlobeTask } from './content/globe';
import { geographyTexts } from './grammar';
import type { GeographyTexts } from './grammar/types';

type Config = Pick<TaskConfig, 'lang' | 'country'>;
type Tasks = TaskInstance<TemplatePayload>[];
const byId = <T extends { id: string }>(a: T, b: T) => a.id === b.id;

/** «Вгадай прапор» (PRD & Game Spec v2.5 §8): six flags are met on the first step, one more on every next one. */
const FIRST_FLAGS = 6;
/** The step on which the last flag is met. */
const LAST_NEW_STEP = COUNTRIES.length - FIRST_FLAGS + 1;
/** The marathon at the end of the path: every flag met, the look-alikes asked side by side. */
export const EXPERT_STEPS = 23;
export const FLAG_STEPS = LAST_NEW_STEP + EXPERT_STEPS;
/** The first step of the marathon. */
export const FLAG_EXPERT_FROM = LAST_NEW_STEP + 1;

/** Flags easy to take for one another — asked together in the marathon, and offered side by side there. */
// prettier-ignore
const LOOKALIKES: string[][] = [
  ['ro', 'td', 'ad', 'md'], ['id', 'mc', 'pl', 'sg'], ['ie', 'ci', 'it', 'ne', 'in'], ['no', 'is', 'dk', 'fi', 'se'],
  ['nl', 'lu', 'fr', 'py', 'hr'], ['au', 'nz', 'tv', 'fj'], ['ve', 'ec', 'co'], ['sn', 'ml', 'gn', 'cm'], ['ht', 'li'],
  ['ae', 'kw', 'jo', 'sd'], ['qa', 'bh'], ['ye', 'eg', 'sy', 'iq'], ['ni', 'hn', 'sv', 'gt', 'ar'], ['cz', 'ph', 'bs', 'cu'],
  ['my', 'us', 'lr'], ['gh', 'bo', 'et', 'gw'], ['sk', 'si', 'rs'], ['be', 'de'], ['tr', 'tn'], ['lt', 'mm'],
];
const lookalikesOf = (id: string) => LOOKALIKES.find((group) => group.includes(id)) ?? [];

/** How many flags are met by a step. */
const metBy = (step: number) => Math.min(COUNTRIES.length, FIRST_FLAGS + Math.max(0, step - 1));
/** The flags a step meets for the first time: six on the first, one on every next, none in the marathon. */
const newAt = (step: number): Country[] =>
  step < 1 ? [] : step === 1 ? COUNTRIES.slice(0, FIRST_FLAGS) : step <= LAST_NEW_STEP ? [COUNTRIES[FIRST_FLAGS + step - 2]] : [];

type FlagConfig = Pick<TaskConfig, 'lang' | 'streaks'>;
/** Countries whose flag was found three times in a row, on three steps — their flag can be asked the other way round. */
const backOpen = (config: FlagConfig) => (country: Country) => (config.streaks?.[country.id] ?? 0) >= STREAK_UNLOCK;

/** Six answers: the right one, then (in the marathon) its look-alikes, then any others met so far. */
function sixOf(country: Country, known: readonly Country[], step: number): Country[] {
  const alike = step >= FLAG_EXPERT_FROM ? shuffle(known.filter((c) => c.id !== country.id && lookalikesOf(country.id).includes(c.id))) : [];
  const rest = shuffle(known.filter((c) => c.id !== country.id && !alike.includes(c)));
  return shuffle([country, ...[...alike, ...rest].slice(0, 5)]);
}

/** Type A (§6.1): the name is said, the child finds its flag among six. Its answer counts towards the streak. */
function flagTask(country: Country, known: readonly Country[], step: number, T: GeographyTexts): TaskInstance<TemplatePayload> {
  const task = templateTask(
    `flag:${country.id}`,
    T.flags.ask(country.id),
    {
      template: Mechanics.GridChoice,
      cols: 3,
      // No name and no speaker on a flag: saying it would give the answer away.
      options: sixOf(country, known, step).map((c) => card(c.id, c.flag)),
      correctId: country.id,
      hint: T.flags.hint(country.id),
      // Three rungs, one more with every slip: the capital, then the land, the continent, the language and the
      // flag's look — every flag still on the board — and only on the third two flags are left.
      hints: T.flags.worldHelp(country.id).map((text) => beat(text)),
      hintsAfter: 1,
      hintsTrim: [null, null, 'two'],
    },
    step,
    factPool(T.flags.worldStories(country.id)),
  );
  return { ...task, streak: country.id };
}

/** Type B (§6.2): a flag is shown, the child picks its country among six names, each with its own speaker. */
function backTask(country: Country, known: readonly Country[], step: number, T: GeographyTexts): TaskInstance<TemplatePayload> {
  return templateTask(
    `flagback:${country.id}`,
    T.flags.backAsk,
    {
      template: Mechanics.GridChoice,
      cols: 2,
      stimulus: { emoji: country.flag },
      options: sixOf(country, known, step).map((c) => card(c.id, undefined, T.country(c.id))),
      correctId: country.id,
      hints: T.flags.backHelp(country.id).map((text) => beat(text)),
      hintsAfter: 1,
      hintsTrim: [null, null, 'two'],
    },
    step,
    factPool(T.flags.worldStories(country.id)),
  );
}

/** By the last steps every flag is in play; the first steps still offer a full board. */
const flagsKnownAt = (step: number) => COUNTRIES.slice(0, Math.max(FIRST_FLAGS, metBy(step)));

/**
 * One level of «Вгадай прапор» (§8): half new — the flag this step meets, the other way round for flags whose streak
 * was just reached, the flags of the two steps before —, half recalled — one flag met on each of the five steps
 * behind, asked the other way round now and then where it may be. In the marathon the new half is a group of
 * look-alike flags. Every direct answer counts towards its flag's streak; until it is reached, a flag is asked
 * directly, so the child can win it on a new step.
 */
function flagsLevel(step: number, count: number, config: FlagConfig): Tasks {
  const T = geographyTexts(config.lang);
  const known = flagsKnownAt(step);
  const open = backOpen(config);
  const direct = (c: Country) => flagTask(c, known, step, T);
  const back = (c: Country) => backTask(c, known, step, T);
  /** Either way round for a flag whose streak is reached, else directly. */
  const anyWay = (c: Country) => (open(c) && Math.random() < 0.5 ? back(c) : direct(c));
  const opened = shuffle(known.filter(open));

  let fresh: Tasks;
  if (step >= FLAG_EXPERT_FROM) {
    const group = LOOKALIKES[(step - FLAG_EXPERT_FROM) % LOOKALIKES.length].map((id) => COUNTRIES.find((c) => c.id === id)).filter((c): c is Country => Boolean(c));
    fresh = shuffle([...group.map(direct), ...group.filter(open).map(back)]);
  } else {
    fresh = [...newAt(step).map(direct), ...opened.slice(0, 2).map(back), ...newAt(step - 1).map(direct), ...newAt(step - 2).map(direct)];
  }
  // One flag from each of the steps behind, the nearest first (ПРАВИЛА_ІГОР.md, rule 1); older ones only to top up.
  const behind = Array.from({ length: RECALL_WINDOW }, (_, i) => newAt(step - 1 - i).map(anyWay)).filter((list) => list.length > 0);
  const older = shuffle(known.filter((c) => !newAt(step).includes(c))).map(anyWay);
  return composeLevel(fresh, [...oneFromEach(behind, taskKey, count - Math.ceil(count / 2)), ...older], count, taskKey);
}

/** Every task a step can ask — what the extra tasks of a level and the endless mode draw from. */
function flags(step: number, config: FlagConfig): Tasks {
  const T = geographyTexts(config.lang);
  const known = flagsKnownAt(step);
  const open = backOpen(config);
  return [...known.map((c) => flagTask(c, known, step, T)), ...known.filter(open).map((c) => backTask(c, known, step, T))];
}

/** «Склади Карту» by the path step a task is new on. */
const PUZZLES_BY_STEP = new Map<number, PackMapPuzzle[]>();
for (const task of PUZZLES) PUZZLES_BY_STEP.set(task.level, [...(PUZZLES_BY_STEP.get(task.level) ?? []), task]);

/** The puzzle's path: as long as its content pack. */
export const PUZZLE_STEPS = Math.max(...PUZZLES_BY_STEP.keys());

/** The first step of each of the path's nine stages — the drawings are loaded a stage at a time (`mapArt/s<n>.json`). */
const PUZZLE_STAGES = [1, 4, 11, 16, 21, 26, 31, 41, 47];
const stageOf = (level: number) => PUZZLE_STAGES.filter((first) => level >= first).length;

/**
 * «Склади Карту» (UI_MAP_OUTLINE_PUZZLE): the content pack's 300 maps (`content/continents.ts`,
 * 50 steps in nine stages — the globe and the poles, continents, oceans and seas, islands, mountains
 * and rivers, natural wonders, countries in their flags, capitals, the great atlases), 2 to 8 pieces
 * each. The pool of a step is every map opened so far; the shell splits it into new and recalled.
 * Each task brings its ladder of three hints, each also a picture on the board, and three facts.
 */
function continents(step: number, config: Config): Tasks {
  const T = geographyTexts(config.lang);
  return PUZZLES.filter((task) => task.level <= step).map((task) => {
    const words = T.puzzle(task.id);
    return templateTask(
      task.key,
      task.own ? own(words.prompt) : words.prompt,
      {
        template: Mechanics.MapOutlinePuzzle,
        outline: task.outline,
        stage: stageOf(task.level),
        // The tray's order is shuffled; the board keeps every outline where the map has it.
        pieces: shuffle(task.pieces.map(([id, look]) => ({ id, label: words.pieces[id], paint: paintOf(look) }))),
        boards: task.board,
        hint: words.hints[0],
        // The board draws each rung itself (`boards`, by `hintRung`): the outline glows, an arrow, the ghosts.
        hints: words.hints.map((text) => beat(text)),
      },
      step,
      words.facts.map((fact, i) => (task.ownFacts?.includes(i) ? own(fact) : fact)),
    );
  });
}

const cap = (text: string) => `${text[0].toUpperCase()}${text.slice(1)}`;

/** «Моря та океани»: the length of its path on the globe. */
export const OCEAN_STEPS = 200;
export const CAPITAL_STEPS = 50;

/** Every dweller of the zones, in the order the path meets them. */
export const ZONE_ANIMALS: BiomeAnimal[] = [...BIOME_ANIMALS, ...MORE_BIOME_ANIMALS];
/** What is told about an animal once it is placed: its own facts, never its zone's. */
/** Six ways to recognise a zone. */

/** Answers on a board of this game: the right one and five others. */
const ZONE_CHOICES = 6;
/** The first twelve animals open the game; the last arrive on this step. */
const ALL_ANIMALS_BY = 40;
/** Steps after meeting an animal on which each further question about it opens. */
const WHO_AFTER = 3;
const RIDDLE_AFTER = 6;
const ODD_AFTER = 9;
/** The step on which each of a zone's six descriptions opens. */
const SIGN_STEPS = [5, 12, 19, 26, 33, 40];
/**
 * «Тварини та Природні Зони» ends where its content does (`docs/architecture/path-length.md`): the last animal arrives on
 * `ALL_ANIMALS_BY`, and its last question opens `ODD_AFTER` steps later — or the last zone description, if later.
 */
export const BIOME_STEPS = Math.max(ALL_ANIMALS_BY + ODD_AFTER, ...SIGN_STEPS);

/** Animals met up to this step. */
const animalsAt = (step: number) => (step < 1 ? [] : unlocked(ZONE_ANIMALS, step, ALL_ANIMALS_BY, 12));
const livesIn = (a: BiomeAnimal, zone: BiomeId) => a.home === zone || Boolean(a.also?.includes(zone));

/**
 * Game 9 — «Тварини та Природні Зони». Fifty steps: two new animals on almost
 * every one, and four questions about each animal that open one after another
 * (so a step always brings something new to ask, to the very end of the path):
 *   where does this animal live                    UI_SORTER_BINS, six zones
 *   +3 steps  who lives in this zone               UI_GRID_CHOICE, six animals
 *   +6 steps  «Хто це?» — the animal by a riddle
 *   +9 steps  «Хто тут зайвий?» — five neighbours and a stranger
 * plus «Яка це природна зона?» by six descriptions of every zone.
 */
function biomes(step: number, config: Config): Tasks {
  const T = geographyTexts(config.lang);
  const factsOf = (a: BiomeAnimal) => T.animal(a.id).facts;
  const animals = animalsAt(step);
  const wrongSay = Object.fromEntries(BIOMES.map((b) => [b.id, T.zone(b.id).no]));
  const zoneOf = (a: BiomeAnimal) => BIOMES.find((b) => b.id === a.home) as Biome;
  const zoneCard = (b: Biome) => card(b.id, b.emoji, T.zone(b.id).name);
  const animalCard = (a: BiomeAnimal) => card(a.id, a.emoji, cap(T.animal(a.id).name));
  /** The right zone plus up to five wrong ones, always in the same order. */
  const zoneChoices = (right: Biome, wrong: readonly Biome[]) => {
    const picked = new Set([right.id, ...shuffle(wrong).slice(0, ZONE_CHOICES - 1).map((b) => b.id)]);
    return BIOMES.filter((b) => picked.has(b.id)).map(zoneCard);
  };

  const whereLives: Tasks = animals.map((a) =>
    templateTask(
      `biome:${a.id}`,
      T.zones.whereAsk(a.id),
      {
        template: Mechanics.SorterBins,
        item: card(a.id, a.emoji),
        // Never a zone the animal could arguably live in too.
        bins: zoneChoices(zoneOf(a), BIOMES.filter((b) => !livesIn(a, b.id))),
        correctBinId: a.home,
        wrongSay,
        hint: T.zones.whereHint(a.id),
      },
      step,
      factsOf(a),
    ),
  );

  const whoLives: Tasks = animalsAt(step - WHO_AFTER).map((a) => {
    const zone = zoneOf(a);
    const others = shuffle(animals.filter((o) => !livesIn(o, zone.id))).slice(0, ZONE_CHOICES - 1);
    return templateTask(
      `biome:who:${a.id}`,
      T.zones.whoAsk(zone.id),
      {
        template: Mechanics.GridChoice,
        cols: 3,
        stimulus: { emoji: zone.emoji, caption: T.zone(zone.id).name },
        options: shuffle([a, ...others]).map(animalCard),
        correctId: a.id,
        hint: T.zones.whoHint(zone.id),
      },
      step,
      factsOf(a),
    );
  });

  const riddles: Tasks = animalsAt(step - RIDDLE_AFTER).map((a) =>
    templateTask(
      `biome:riddle:${a.id}`,
      T.zones.riddleAsk(a.id),
      {
        template: Mechanics.GridChoice,
        cols: 3,
        options: withDistractors(a, animals, ZONE_CHOICES, byId).map(animalCard),
        correctId: a.id,
        hint: T.zones.riddleHint(a.id, a.home),
      },
      step,
      factsOf(a),
    ),
  );

  // The stranger among neighbours: asked once the zone has enough dwellers to stand beside it.
  const oddOnes: Tasks = animalsAt(step - ODD_AFTER).flatMap((a) => {
    const zones = shuffle(BIOMES.filter((z) => !livesIn(a, z.id) && animals.filter((o) => o.home === z.id).length >= 3));
    if (zones.length === 0) return [];
    const zone = zones[0];
    const neighbours = shuffle(animals.filter((o) => o.home === zone.id)).slice(0, ZONE_CHOICES - 1);
    return [
      templateTask(
        `biome:odd:${a.id}`,
        T.zones.oddAsk,
        {
          template: Mechanics.GridChoice,
          cols: 3,
          options: shuffle([a, ...neighbours]).map(animalCard),
          correctId: a.id,
          hint: T.zones.oddHint(zone.id),
        },
        step,
        factsOf(a),
      ),
    ];
  });

  const whichZone: Tasks = BIOMES.flatMap((zone) =>
    T.zone(zone.id).signs
      .filter((_, i) => step >= SIGN_STEPS[i])
      .map((_, i) => {
        const dwellers = animals.filter((a) => a.home === zone.id).slice(0, 3);
        return templateTask(
          `biome:zone:${zone.id}:${i}`,
          T.zones.zoneAsk(zone.id, i),
          {
            template: Mechanics.GridChoice,
            cols: 3,
            options: zoneChoices(zone, BIOMES.filter((b) => b.id !== zone.id)),
            correctId: zone.id,
            hint: T.zones.zoneHint(zone.id, dwellers.map((a) => a.id)),
          },
          step,
          // This very description, and one more thing about the zone that no other question tells.
          factPool(T.zones.zoneYes(zone.id, i), T.zone(zone.id).facts[i]),
        );
      }),
  );

  return [...whereLives, ...whoLives, ...riddles, ...oddOnes, ...whichZone];
}

/** The step a globe task opens on: sooner where the water is home. */
const globeStep = (task: GlobeTask, home: string) => task.levelOverrides[home] ?? task.level;

/** The pack's tasks by the step they open on, for each language (home waters move). */
const GLOBE_BY_STEP = new Map<string, GlobeTask[][]>();
/**
 * The child's country (`TaskConfig.country`) — the parent's choice or where the account signed up — opens its own
 * waters sooner. Not the language: a task is made in the language of the screen and once more in the voice's, and
 * both must be the same task.
 */
function globeSteps(country: string | undefined): GlobeTask[][] {
  const code = (country ?? '').toUpperCase();
  let steps = GLOBE_BY_STEP.get(code);
  if (!steps) {
    steps = Array.from({ length: OCEAN_STEPS + 1 }, () => []);
    for (const t of GLOBE_TASKS) {
      // A water of one country (the Southern Bug, Svitiaz, Śniardwy) is asked only of a child from there.
      if (t.only && !t.only.includes(code)) continue;
      steps[Math.min(OCEAN_STEPS, globeStep(t, code))].push(t);
    }
    GLOBE_BY_STEP.set(code, steps);
  }
  return steps;
}

function globeTask(task: GlobeTask, step: number, T: GeographyTexts): TaskInstance<TemplatePayload> {
  const words = T.globe.task(task.key);
  return templateTask(
    task.key,
    words.prompt,
    {
      template: Mechanics.GlobeExplorer,
      mode: task.mode,
      targetId: task.target,
      focus: task.focus,
      zoom: task.zoom,
      near: task.near,
      layer: task.layer,
      labels: task.labels,
      start: task.start,
      // Every water's name (one shared object): a water tapped by mistake is named on the globe and aloud.
      names: T.globe.names(),
      hints: words.hints.map((text) => beat(text)),
      // The owner, 2026-11-21: the help opens after the third wrong tap, not the first.
      hintsAfter: 3,
    },
    step,
    factPool(words.facts),
  );
}

/**
 * «Водойми» (formerly «Моря та океани») on the 3D globe (`content/globe.ts`, the pack `docs/games/implemented/моря_та_океани/`):
 * 200 steps — the five oceans, the history of their discovery, the famous seas, rivers and lakes and where they flow,
 * straits and gulfs, the far seas, the little-known waters; which ocean a sea is part of, whose shores a water washes,
 * which of two is bigger. The waters of one country — its small rivers and lakes — only for a child from there. A level: what this step opens, and one from each of the five steps behind.
 */
function oceansLevel(step: number, count: number, config: Config): Tasks {
  const T = geographyTexts(config.lang);
  const steps = globeSteps(config.country);
  const at = (s: number) => (s >= 1 ? shuffle(steps[s] ?? []) : []);
  const behind = Array.from({ length: RECALL_WINDOW }, (_, i) => at(step - 1 - i)).filter((list) => list.length > 0);
  // Every step further back, nearest first: where the steps behind ask about one water, the older ones bring others.
  const older = Array.from({ length: Math.max(0, step - 1 - RECALL_WINDOW) }, (_, i) => at(step - 1 - RECALL_WINDOW - i)).flat();
  const fresh = at(step);
  const recall = [...oneFromEach(behind, answerOf, count - Math.ceil(count / 2)), ...older];
  return levelOfDifferentAnswers(fresh, recall, count).map((t) => globeTask(t, step, T));
}

/** What a globe task is answered with — the water tapped. */
const answerOf = (t: GlobeTask) => t.target;

/**
 * A level of the globe in which no water is the answer twice while there are others to ask (the owner, 2026-11-21:
 * five tasks in a row were all «the Atlantic» — steps 4–9 each open one «which ocean washes …», and most of them are
 * the Atlantic). First every answer once (`composeLevel` keyed by the water); only when the game has fewer waters
 * than places, a water comes again — with another question, and never right after itself.
 */
function levelOfDifferentAnswers(fresh: readonly GlobeTask[], recall: readonly GlobeTask[], count: number): GlobeTask[] {
  const level = composeLevel(fresh, recall, count, answerOf);
  const taken = new Set(level.map((t) => t.key));
  for (const t of [...fresh, ...recall]) {
    if (level.length >= count) break;
    if (taken.has(t.key) || level.filter((x) => x.target === t.target).length >= 2) continue;
    // Put it where neither neighbour has the same answer.
    const at = [...level.keys(), level.length].find((i) => level[i - 1]?.target !== t.target && level[i]?.target !== t.target);
    if (at === undefined) continue;
    level.splice(at, 0, t);
    taken.add(t.key);
  }
  return level;
}

/** What a step can ask: its own and the five steps' behind — for the extra tasks of a level and the endless mode. */
function oceans(step: number, config: Config): Tasks {
  const T = geographyTexts(config.lang);
  const steps = globeSteps(config.country);
  return Array.from({ length: RECALL_WINDOW + 1 }, (_, i) => steps[step - i] ?? []).flat().map((t) => globeTask(t, step, T));
}

/** The countries whose capital is asked about, in the order of the flags. */
export const CAPITALS: Country[] = COUNTRIES.filter((c) => CAPITAL_OF[c.id]);

/**
 * «Столиці»: fifty steps. A capital or two arrives on every step (asked as
 * «Яка столиця …?»), two steps later the same capital is asked the other way
 * round («… — столиця якої країни?»), and every few steps a famous landmark
 * joins. What is told after an answer: the capital's own facts first.
 */
function capitals(step: number, config: Config): Tasks {
  const T = geographyTexts(config.lang);
  const C = T.capitals;
  const told = (id: string) => {
    const [yes, ...more] = C.stories(id);
    return factPool(yes, C.facts(id), more);
  };
  const landmarks = unlocked(LANDMARKS, step, CAPITAL_STEPS, 6);
  const landmarkTasks: Tasks = landmarks.map((l) => {
    const words = C.landmark(l.id);
    return templateTask(
      `capital:${l.id}`,
      words.ask,
      {
        template: Mechanics.GridChoice,
        cols: 2,
        stimulus: { emoji: l.emoji, art: l.id, caption: words.name },
        options: withDistractors(l, landmarks, 4, byId).map((o) => card(o.id, undefined, C.landmark(o.id).capital)),
        correctId: l.id,
        hint: words.hint,
      },
      step,
      words.facts,
    );
  });

  const known = unlocked(CAPITALS, step, CAPITAL_STEPS, 8);
  const capitalOf: Tasks = known.map((c) =>
    templateTask(
      `capital:of:${c.id}`,
      C.ask(c.id),
      {
        template: Mechanics.GridChoice,
        cols: 2,
        stimulus: { emoji: c.flag, caption: T.country(c.id) },
        options: withDistractors(c, known, 4, byId).map((o) => card(o.id, undefined, C.capital(o.id))),
        correctId: c.id,
        hint: C.hint(c.id),
      },
      step,
      told(c.id),
    ),
  );

  // «X — столиця якої країни?» comes two steps after the capital itself was
  // met, and catches up by the last step: every capital is asked both ways.
  const familiar = step >= 3 ? unlocked(CAPITALS, step - 2, CAPITAL_STEPS - 2, 8) : [];
  const countryOf: Tasks = familiar.map((c) =>
    templateTask(
      `capital:where:${c.id}`,
      C.countryAsk(c.id),
      {
        template: Mechanics.GridChoice,
        cols: 2,
        options: withDistractors(c, known, 4, byId).map((o) => asCue(card(o.id, o.flag, T.country(o.id)))),
        correctId: c.id,
        hint: C.countryHint(c.id),
      },
      step,
      told(c.id),
    ),
  );

  return [...landmarkTasks, ...capitalOf, ...countryOf];
}

export const TASKS: Record<string, GameTasks> = {
  flags: { pool: flags, level: flagsLevel },
  continents: { pool: continents },
  biomes: { pool: biomes },
  oceans: { pool: oceans, level: oceansLevel },
  capitals: { pool: capitals },
};
