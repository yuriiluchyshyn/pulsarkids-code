import { RECALL_WINDOW, composeLevel, oneFromEach } from '@/core/game/engine/recall';
import { taskKey } from '@/core/game/engine/LevelEngine';
import { Mechanics } from '@/core/game/kernel/mechanics';
import type { TaskConfig, TaskInstance } from '@/core/game/kernel/types';
import type { Card, DotStar, TemplatePayload } from '@/core/game/templates/types';
import { shuffle } from '@/core/utils/random';
import { factPool } from '../shared/facts';
import { card, templateTask, withDistractors, type GameTasks } from '../shared/templateModule';
import { type Planet, PLANETS, LINE_UPS, BY_SIZE, FEATURES, FEATURES_PER_STEP, planet, type Figure, type Labels, SKY_STEPS, FIGURES, findAt, type FindTask } from './content/data';
import { PLANET_QUIZ, QUIZ_PER_STEP } from './content/planetQuiz';
import { astronomyTexts } from './grammar';
import type { AstronomyTexts } from './grammar/types';

type Tasks = TaskInstance<TemplatePayload>[];

/** A planet's card: drawn as it really looks and turning (the emoji is only the stand-in). */
type Texts = AstronomyTexts;
type Config = Pick<TaskConfig, 'lang'>;

const planetCard = (p: Planet, T: Texts): Card => ({ ...card(p.id, p.emoji, T.planet(p.id)), planet: p.id });

/** The step of «Парад Планет» on which the questions about the planets begin. */
export const QUIZ_FROM = 11;

/** A shuffled order that is guaranteed not to be already solved. */
function scramble(ids: string[]): string[] {
  for (let i = 0; i < 12; i += 1) {
    const order = shuffle(ids);
    if (order.some((id, at) => id !== ids[at])) return order;
  }
  return [...ids].reverse();
}

// ------------------------------------------------------------ Planet parade —

function lineUp(kind: 'sun' | 'size', order: Planet[], places: number[], step: number, T: Texts) {
  const row = places.map((i) => order[i]);
  const name = (p: Planet) => T.planet(p.id);
  const names = row.map(name).join(', ');
  const words = T.lineUp[kind];
  return templateTask(
    `${kind}:${row.map((p) => p.id).join('-')}`,
    words.ask,
    {
      template: Mechanics.ChronoSequence,
      cards: row.map((p) => planetCard(p, T)),
      initial: scramble(row.map((p) => p.id)),
      orientation: 'horizontal',
      ends: words.ends,
      timelineTheme: 'space_orbit',
      // The help: the whole row, each planet in its own colours — the Sun first when counting from it.
      guide: kind === 'sun' ? [card('sun', '☀️', T.sun), ...PLANETS.map((p) => planetCard(p, T))] : BY_SIZE.map((p) => planetCard(p, T)),
      hint: kind === 'sun' ? T.lineUp.sun.hint(name(row[0]), PLANETS.map(name).join(', ')) : T.lineUp.size.hint(name(row[0]), name(row[row.length - 1])),
    },
    step,
    // Only what is about these very planets.
    words.fact(names),
  );
}

/**
 * «Парад Планет»: 1–3 the order from the Sun, 4–6 the order by size,
 * 7–10 what each planet is known for, and from 11 on — «На якій планеті…?»:
 * five new questions a step about heat and cold, water, days and years.
 */
function planets(step: number, config: Config): Tasks {
  const T = astronomyTexts(config.lang);
  const tasks: Tasks = [];
  LINE_UPS.slice(0, step).forEach((sets) => sets.forEach((places) => tasks.push(lineUp('sun', PLANETS, places, step, T))));
  LINE_UPS.slice(0, Math.max(0, step - 3)).forEach((sets) => sets.forEach((places) => tasks.push(lineUp('size', BY_SIZE, places, step, T))));

  const known = FEATURES.slice(0, Math.max(0, step - 6) * FEATURES_PER_STEP);
  for (const lead of known) {
    // Three features of three different planets.
    const set = [lead];
    for (const other of shuffle(known)) {
      if (set.length < 3 && !set.some((f) => f[1] === other[1])) set.push(other);
    }
    const slots = set.map((f) => planet(f[1]));
    tasks.push(
      templateTask(
        `feature:${lead[0]}`,
        T.features.ask,
        {
          template: Mechanics.DragMatch,
          items: shuffle(set.map((f) => card(`f:${f[0]}`, f[2], T.feature(f[0])))),
          slots: shuffle(slots.map((p) => planetCard(p, T))),
          pairs: Object.fromEntries(set.map((f) => [`f:${f[0]}`, f[1]])),
          hint: T.features.hint(T.feature(lead[0]), T.planet(lead[1])),
        },
        step,
        T.features.fact(T.feature(lead[0]), T.planet(lead[1])),
      ),
    );
  }
  const planetCards = PLANETS.map((p) => planetCard(p, T));
  for (const q of PLANET_QUIZ.slice(0, Math.max(0, step - QUIZ_FROM + 1) * QUIZ_PER_STEP)) {
    const right = planet(q.planet);
    tasks.push(
      templateTask(
        `quiz:${q.id}`,
        T.quiz(q.id).question,
        {
          template: Mechanics.GridChoice,
          cols: 3,
          options: withDistractors(planetCard(right, T), planetCards, 6, (a, b) => a.id === b.id),
          correctId: right.id,
          hint: T.quizHint(T.planet(right.id), PLANETS.indexOf(right)),
        },
        step,
        T.quiz(q.id).fact,
      ),
    );
  }
  return tasks;
}


// --------------------------------------------------------- Space navigator —

function skyTask(figure: Figure, labels: Labels, step: number, T: Texts) {
  const at = FIGURES.indexOf(figure);
  // An alphabet shorter than the Ukrainian one starts no later than lets the whole figure be lettered.
  const from = labels.kind === 'abc' ? Math.min(labels.start, T.alphabet.length - figure.stars.length) : 0;
  const text = figure.stars.map((_, i) => (labels.kind === 'abc' ? T.alphabet[from + i] : String(labels.start + i * labels.by)));
  const stars: DotStar[] = figure.stars.map(([x, y], i) => ({ x, y, label: text[i] }));
  const last = text[text.length - 1];
  const prompt =
    labels.kind === 'abc'
      ? T.sky.abc(text[0], last)
      : labels.by === 1
        ? T.sky.order(text[0], last)
        : T.sky.skip(labels.by, text.slice(0, 3).join(', '), last);
  return templateTask(
    // What is asked, not how it is lettered: the same in every language.
    `sky:${figure.name}:${labels.kind === 'abc' ? `abc${labels.start}` : `${labels.start}+${labels.by}`}`,
    prompt,
    {
      template: Mechanics.DotToDot,
      stars,
      figure: { name: T.figure(at).name, emoji: figure.emoji },
      hint:
        labels.kind === 'abc'
          ? T.sky.hintAbc(text[0], text.slice(0, 4).join(', '))
          : T.sky.hint(text[0], text.slice(1, 4).join(', ')),
    },
    step,
    // About this very constellation first, then what is true of every star (Bugfix & Game Spec v2.0 §6).
    factPool(T.sky.is(at), T.figure(at).fact, T.find.facts),
  );
}

/** A small generator with a seed: a figure's sky must be the same every time it is drawn. */
function seeded(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

/** Other stars of the sky around a figure: never close to one of its stars or to each other. */
function decoysFor(figure: Figure, count: number, seed: number): { x: number; y: number }[] {
  const random = seeded(seed);
  const taken = figure.stars.map(([x, y]) => ({ x, y, gap: 11 }));
  const out: { x: number; y: number }[] = [];
  for (let tries = 0; out.length < count && tries < 4000; tries += 1) {
    const star = { x: 6 + random() * 88, y: 6 + random() * 88 };
    if (taken.some((t) => Math.hypot(t.x - star.x, t.y - star.y) < t.gap)) continue;
    taken.push({ ...star, gap: 8 });
    out.push(star);
  }
  return out;
}

/** The stars around a figure in one sky are always the same: worked out once. */
const DECOYS = new Map<string, { x: number; y: number }[]>();
function decoysOf(task: FindTask): { x: number; y: number }[] {
  const key = `${task.figure.name}:${task.tier}`;
  let out = DECOYS.get(key);
  if (!out) {
    const at = FIGURES.indexOf(task.figure);
    out = decoysFor(task.figure, task.decoys, (at + 1) * 97 + [...task.tier].reduce((sum, c) => sum * 31 + c.charCodeAt(0), 7));
    DECOYS.set(key, out);
  }
  return out;
}

/** «Знайди сузір’я»: the figure without labels, among other stars, in the sky of its sector. */
function findTask(task: FindTask, step: number, T: Texts) {
  const { figure, ratio, look } = task;
  const at = FIGURES.indexOf(figure);
  return templateTask(
    `find:${figure.name}:${task.tier}`,
    T.find.ask(at),
    {
      template: Mechanics.DotToDot,
      stars: figure.stars.map(([x, y], i) => ({ x, y, label: String(i + 1) })),
      figure: { name: T.figure(at).name, emoji: figure.emoji },
      find: { decoys: decoysOf(task), ratio, look },
      hint: T.find.hint(at, figure.stars.length),
    },
    step,
    factPool(T.sky.is(at), T.figure(at).fact, T.find.facts),
  );
}

/** The tasks a step opens: three labelled constellations on the first steps, three to find after them. */
function openedAt(step: number, T: Texts): Tasks {
  if (step < 1) return [];
  if (step <= SKY_STEPS.length) return SKY_STEPS[step - 1].map(([figure, labels]) => skyTask(figure, labels, step, T));
  return findAt(step).map((task) => findTask(task, step, T));
}

/**
 * «Космічний Навігатор»: every step draws three new constellations — first by
 * the labels on their stars, then (after the last labelled step) by finding
 * them in a sky full of other stars, sector after sector (Bugfix & Game Spec v2.0).
 * A level: what this step opens, and one from each of the five steps behind (ПРАВИЛА_ІГОР.md, rule 1).
 */
function skyLevel(step: number, count: number, config: Config): Tasks {
  const T = astronomyTexts(config.lang);
  const behind = Array.from({ length: RECALL_WINDOW }, (_, i) => shuffle(openedAt(step - 1 - i, T))).filter((list) => list.length > 0);
  const older = shuffle(Array.from({ length: Math.max(0, step - 1 - RECALL_WINDOW) }, (_, i) => step - 1 - RECALL_WINDOW - i).slice(0, 4).flatMap((s) => openedAt(s, T)));
  return composeLevel(shuffle(openedAt(step, T)), [...oneFromEach(behind, taskKey, count - Math.ceil(count / 2)), ...older], count, taskKey);
}

/** What a step can ask: its own tasks and those of the five steps behind — what extra tasks and the endless mode draw from. */
function sky(step: number, config: Config): Tasks {
  const T = astronomyTexts(config.lang);
  return Array.from({ length: RECALL_WINDOW + 1 }, (_, i) => openedAt(step - i, T)).flat();
}

/** Task generators of every game, by game id (the cards are in `config.ts`). */
export const TASKS: Record<string, GameTasks> = {
  planets: { pool: planets },
  constellations: { pool: sky, level: skyLevel },
};
