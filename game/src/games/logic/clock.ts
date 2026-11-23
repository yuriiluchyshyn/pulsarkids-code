import { Mechanics } from '@/core/game/kernel/mechanics';
import type { TaskConfig, TaskInstance } from '@/core/game/kernel/types';
import type { Card, ClockTime, GridChoicePayload, HintTrim } from '@/core/game/templates/types';
import type { HintBeat, HintScene } from '@/core/game/hints/types';
import { composeLevel, oneFromEach, recallSteps } from '@/core/game/engine/recall';
import { taskKey } from '@/core/game/engine/LevelEngine';
import { pick, randInt, shuffle, uid } from '@/core/utils/random';
import { say, spoken, written } from '@/core/language/marks';
import type { LangCode } from '@/core/language';
import { logicTexts } from './grammar';
import { digitalTime, faceOf, partOfDay, type ClockIntro, type ClockTexts } from './grammar/clock';

/**
 * «Котра година?» (UI_GRID_CHOICE) — 50 steps in four stages, then the endless mode
 * (`docs/games/implemented/котра_година/Котра година.md`):
 *
 *   1   1–10  whole hours: read a face (3:00), from step 4 also find the face for a time
 *   2  11–20  minutes: half hours → quarters → five-minute steps
 *   3  21–35  the everyday words: «пів на шосту», «п’ятнадцять по п’ятій», «за десять восьма»
 *   4  36–50  12 and 24 hours: «17:00 — це 5:00 вечора», «5:00 вечора — це 17:00», faces read with the part of the day
 *
 * Harder means traps more like the answer (`close`): the next hour where the short hand has passed half-way, the
 * hands swapped, the number under the long hand read as minutes, «17» read as 7. Six answers in a 3 × 2 board.
 *
 * Every task has a ladder of three hints (`hints`), opened by the first mistake (or a long silence) and one rung
 * more with every further mistake, each written and said in the panel under the board with its picture
 * (`hintsScene`): stage 1 — where the short hand points (it pulses), then half the answers hidden, then the answer
 * alone; stage 2 — both hands, then the minutes written round the face, then half hidden; stage 3 — what the
 * words mean, then the long hand moving from the whole hour, then half hidden; stage 4 — the rule of +12, then the
 * strip of the day, then half hidden (`hintsTrim`).
 */
export const CLOCK_STEPS = 50;

/** Answers on the board: the right one and five near misses. */
const OPTIONS = 6;

type Kind = 'read' | 'find' | 'phraseFind' | 'phraseRead' | 'phraseDigital' | 'from24' | 'to24' | 'read24' | 'find24';

interface ClockPlan {
  stage: 1 | 2 | 3 | 4;
  /** The minutes the step asks about. */
  minutes: number[];
  /** What the step has just brought in — asked more often. */
  fresh: number[];
  kinds: Kind[];
  /** 0–1: how like the answer the traps are. */
  close: number;
  intro: ClockIntro;
}

const ALL = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];
const along = (s: number, from: number, to: number): number => (to > from ? (s - from) / (to - from) : 0);

/** The plan of a step of the path. */
export function clockPlan(step: number): ClockPlan {
  const s = Math.max(1, Math.min(CLOCK_STEPS, Math.round(step)));
  if (s <= 10) return { stage: 1, minutes: [0], fresh: [0], kinds: s <= 3 ? ['read'] : ['read', 'read', 'find'], close: along(s, 1, 10), intro: 'hours' };
  if (s <= 20) {
    const close = along(s, 11, 20);
    const kinds: Kind[] = ['read', 'find'];
    if (s <= 12) return { stage: 2, minutes: [0, 30], fresh: [30], kinds, close, intro: 'half' };
    if (s <= 14) return { stage: 2, minutes: [0, 15, 30, 45], fresh: [15, 45], kinds, close, intro: 'quarter' };
    if (s <= 16) return { stage: 2, minutes: [15, 30, 45], fresh: [15, 45], kinds, close, intro: 'quarter' };
    if (s <= 18) return { stage: 2, minutes: [0, 5, 10, 15, 20, 25, 30, 45], fresh: [5, 10, 20, 25], kinds, close, intro: 'minutes' };
    return { stage: 2, minutes: ALL, fresh: [35, 40, 50, 55], kinds, close, intro: 'minutes' };
  }
  if (s <= 35) {
    const close = along(s, 21, 35);
    const kinds: Kind[] = ['phraseFind', 'phraseRead', 'phraseDigital'];
    if (s <= 23) return { stage: 3, minutes: [0, 30], fresh: [30], kinds, close, intro: 'phraseHalf' };
    if (s <= 26) return { stage: 3, minutes: [0, 15, 30], fresh: [15], kinds, close, intro: 'phrasePast' };
    if (s <= 29) return { stage: 3, minutes: [15, 30, 45], fresh: [45], kinds, close, intro: 'phraseTo' };
    if (s <= 32) return { stage: 3, minutes: [5, 10, 15, 20, 25, 30, 45], fresh: [5, 10, 20, 25], kinds, close, intro: 'phrasePast' };
    return { stage: 3, minutes: ALL, fresh: [35, 40, 50, 55], kinds, close, intro: 'phraseTo' };
  }
  const close = along(s, 36, 50);
  if (s <= 38) return { stage: 4, minutes: [0], fresh: [0], kinds: ['from24'], close, intro: 'h24' };
  if (s <= 41) return { stage: 4, minutes: [0, 30], fresh: [0, 30], kinds: ['to24', 'to24', 'from24'], close, intro: 'to24' };
  if (s <= 44) return { stage: 4, minutes: [0, 15, 30, 45], fresh: [15, 45], kinds: ['read24', 'find24'], close, intro: 'face24' };
  if (s <= 47) return { stage: 4, minutes: ALL, fresh: ALL, kinds: ['from24', 'to24', 'read24', 'find24'], close, intro: 'face24' };
  // The last steps mix the whole path: four stages, every kind.
  return { stage: 4, minutes: ALL, fresh: ALL, kinds: ['read', 'find', 'phraseFind', 'phraseRead', 'from24', 'to24', 'read24', 'find24'], close: 1, intro: 'master' };
}

/** What a step tells before play: the intro of its block. */
export function clockIntro(step: number, lang?: LangCode): string {
  return logicTexts(lang).clock.intro(clockPlan(step).intro);
}

// ------------------------------------------------------------------ times —

/** A time of the day: what the face shows (`h` 1–12, `m`) and, in the 24-hour tasks, the hour 0–23. */
interface DayTime extends ClockTime {
  hour24?: number;
}

const wrap = (h: number) => ((((h - 1) % 12) + 12) % 12) + 1;
const at24 = (hour24: number, m: number): DayTime => ({ h: faceOf(hour24), m, hour24: ((hour24 % 24) + 24) % 24 });

/**
 * Near misses for a time on the 12-hour clock, the likeliest first: the hour after (the short hand stands past
 * the middle) and before, the hands swapped, the same hour at other minutes, the number under the long hand read
 * as minutes («3:03» for 3:15 — only where a digit is written, never on a face).
 */
function traps12(t: ClockTime, minutes: number[], close: number, digits: boolean): ClockTime[] {
  const swapped: ClockTime = { h: t.m === 0 ? 12 : t.m / 5, m: (t.h % 12) * 5 };
  const near: ClockTime[] = [
    { h: wrap(t.h + 1), m: t.m },
    { h: wrap(t.h - 1), m: t.m },
    ...(minutes.includes(swapped.m) ? [swapped] : []),
    ...shuffle(minutes.filter((m) => m !== t.m)).map((m) => ({ h: t.h, m })),
    ...(digits && t.m > 0 && close > 0.4 ? [{ h: t.h, m: t.m / 5 }] : []),
  ];
  const far: ClockTime[] = shuffle(Array.from({ length: 12 }, (_, i) => ({ h: i + 1, m: pick(minutes) })));
  const lead = Math.round(1 + close * 3);
  return [...shuffle(near.slice(0, lead + 2)).slice(0, lead), ...shuffle([...near.slice(lead), ...far])];
}

/** Near misses for a 24-hour time: the other half of the day, «17» read as 7 or as 1, an hour either way, other minutes. */
function traps24(t: DayTime, minutes: number[]): DayTime[] {
  const H = t.hour24 ?? t.h;
  const near = [H >= 12 ? H - 12 : H + 12, H % 10, H % 10 + 12, Math.floor(H / 10), H + 1, H - 1, H - 2, H + 2];
  return [
    ...shuffle(near.slice(0, 4)).map((h) => at24(h, t.m)),
    ...near.slice(4).map((h) => at24(h, t.m)),
    ...shuffle(minutes.filter((m) => m !== t.m)).map((m) => at24(H, m)),
    ...shuffle(Array.from({ length: 24 }, (_, h) => at24(h, t.m))),
  ];
}

/** `count` different traps out of `candidates`, none the answer, none showing what another shows. */
function pickTraps<T>(answer: T, candidates: T[], id: (t: T) => string, count: number): T[] {
  const out: T[] = [];
  const seen = new Set([id(answer)]);
  for (const c of candidates) {
    if (out.length >= count) break;
    if (seen.has(id(c))) continue;
    seen.add(id(c));
    out.push(c);
  }
  return out;
}

// ------------------------------------------------------------------ tasks —

/**
 * One task of «Котра година?». A generator holds no words: every sentence is the language's (`grammar/clock.ts`),
 * and the same draw makes the same task in every language.
 */
export function generateClock(config: Pick<TaskConfig, 'step' | 'lang'>): TaskInstance<GridChoicePayload> {
  const T = logicTexts(config.lang).clock;
  const plan = clockPlan(config.step);
  const kind = pick(plan.kinds);
  const m = pick(Math.random() < 0.7 ? plan.fresh.filter((x) => plan.minutes.includes(x)) : plan.minutes);
  const twentyFour = kind === 'from24' || kind === 'to24' || kind === 'read24' || kind === 'find24';
  // The afternoon and evening, where the hour changes, mostly — and midnight and noon once in a while.
  const hour24 = twentyFour ? (Math.random() < 0.75 ? randInt(13, 23) : config.step >= 45 && Math.random() < 0.3 ? pick([0, 12]) : randInt(1, 11)) : undefined;
  const time: DayTime = hour24 === undefined ? { h: randInt(1, 12), m } : at24(hour24, m);
  return makeTask(T, kind, time, plan, config.step);
}

const id12 = (t: ClockTime) => digitalTime(t);
const id24 = (t: DayTime) => digitalTime(t, t.hour24);

function makeTask(T: ClockTexts, kind: Kind, time: DayTime, plan: ClockPlan, step: number): TaskInstance<GridChoicePayload> {
  const told12 = (t: ClockTime) => T.say(t);
  const told24 = (t: DayTime) => T.say24(t.hour24 ?? t.h, t.m);
  // A time on a card or in a hint is written in digits and read in words.
  const marked12 = (t: ClockTime) => say(id12(t), told12(t));
  const marked24 = (t: DayTime) => say(id24(t), told24(t));
  const face = { h: time.h, m: time.m };
  const hour24 = time.hour24 ?? 0;

  const task = (prompt: string, payload: Omit<GridChoicePayload, 'template' | 'hints' | 'hintsScene' | 'hintsTrim' | 'hintsAfter' | 'hintsOnIdle'>, answer: string, key: string): TaskInstance<GridChoicePayload> => {
    const ladder = ladderOf(T, kind, plan.stage, time, answer, payload.correctId, payload.stimulus?.clock !== undefined);
    return {
      id: uid('clk'),
      key: `clock:${key}`,
      prompt: written(prompt),
      speak: spoken(prompt),
      reward: 1 + Math.floor(step / 6),
      outro: T.yes(answer),
      payload: {
        template: Mechanics.GridChoice,
        ...payload,
        hint: ladder.beats.map((b) => b.text).join(' '),
        hints: ladder.beats,
        ...(ladder.scene ? { hintsScene: ladder.scene } : {}),
        hintsTrim: ladder.trim,
        // The first slip opens the ladder (TRS §4.3), and so does a long silence: a child who cannot read a clock should not have to guess.
        hintsAfter: 1,
        hintsOnIdle: true,
      },
    };
  };
  const clockCard = (t: ClockTime): Card => ({ id: id12(t), clock: { h: t.h, m: t.m } });

  switch (kind) {
    case 'read': {
      const others = pickTraps(face, traps12(face, plan.minutes, plan.close, true), id12, OPTIONS - 1);
      const options = shuffle([face, ...others]).map((t) => ({ id: id12(t), label: id12(t), speak: told12(t) }));
      return task(T.read, { cols: 3, stimulus: { clock: face }, options, correctId: id12(face) }, marked12(face), `read:${id12(face)}`);
    }
    case 'find': {
      const others = pickTraps(face, traps12(face, plan.minutes, plan.close, false), id12, OPTIONS - 1);
      // No speaker on these cards: hearing each clock's time would give it away.
      return task(T.find(marked12(face)), { cols: 3, stimulus: { glyphs: [id12(face)] }, options: shuffle([face, ...others]).map(clockCard), correctId: id12(face) }, marked12(face), `find:${id12(face)}`);
    }
    case 'phraseFind': {
      const others = pickTraps(face, traps12(face, plan.minutes, plan.close, false), id12, OPTIONS - 1);
      return task(T.phraseFind(T.phrase(face)), { cols: 3, options: shuffle([face, ...others]).map(clockCard), correctId: id12(face) }, T.phrase(face), `phrase:find:${id12(face)}`);
    }
    case 'phraseRead': {
      const others = pickTraps(face, traps12(face, plan.minutes, plan.close, false), (t) => T.phrase(t), OPTIONS - 1);
      const options = shuffle([face, ...others]).map((t) => ({ id: id12(t), label: T.phrase(t) }));
      return task(T.phraseRead, { cols: 2, stimulus: { clock: face }, options, correctId: id12(face) }, T.phrase(face), `phrase:read:${id12(face)}`);
    }
    case 'phraseDigital': {
      const others = pickTraps(face, traps12(face, plan.minutes, plan.close, true), id12, OPTIONS - 1);
      const options = shuffle([face, ...others]).map((t) => ({ id: id12(t), label: id12(t), speak: told12(t) }));
      return task(T.phraseDigital(T.phrase(face)), { cols: 3, options, correctId: id12(face) }, marked12(face), `phrase:digital:${id12(face)}`);
    }
    case 'from24': {
      const others = pickTraps(time, traps24(time, plan.minutes), (t) => T.ampm(t.hour24 ?? 0, t.m), OPTIONS - 1);
      const options = shuffle([time, ...others]).map((t) => ({ id: id24(t), label: written(T.ampm(t.hour24 ?? 0, t.m)), speak: spoken(T.ampm(t.hour24 ?? 0, t.m)) }));
      return task(T.from24(marked24(time)), { cols: 2, stimulus: { glyphs: [id24(time)] }, options, correctId: id24(time) }, T.ampm(hour24, time.m), `from24:${id24(time)}`);
    }
    case 'to24': {
      const others = pickTraps(time, traps24(time, plan.minutes), id24, OPTIONS - 1);
      const options = shuffle([time, ...others]).map((t) => ({ id: id24(t), label: id24(t), speak: told24(t) }));
      return task(T.to24(T.ampm(hour24, time.m)), { cols: 3, stimulus: { glyphs: [written(T.ampm(hour24, time.m))] }, options, correctId: id24(time) }, marked24(time), `to24:${id24(time)}`);
    }
    case 'read24': {
      const others = pickTraps(time, traps24(time, plan.minutes), id24, OPTIONS - 1);
      const options = shuffle([time, ...others]).map((t) => ({ id: id24(t), label: id24(t), speak: told24(t) }));
      return task(T.read24(hour24), { cols: 3, stimulus: { clock: face, caption: DAY_EMOJI[partOfDay(hour24)] }, options, correctId: id24(time) }, marked24(time), `read24:${id24(time)}`);
    }
    case 'find24': {
      // The faces a child picks by reading «17» as 7 or as 1, an hour either way, the hands swapped.
      const misread = [hour24 % 10, Math.floor(hour24 / 10)].filter((h) => h >= 1 && h !== time.h).map((h) => ({ h, m: time.m }));
      const others = pickTraps(face, [...misread, ...traps12(face, plan.minutes, plan.close, false)], id12, OPTIONS - 1);
      return task(T.find(marked24(time)), { cols: 3, stimulus: { glyphs: [id24(time)] }, options: shuffle([face, ...others]).map(clockCard), correctId: id12(face) }, marked24(time), `find24:${id24(time)}`);
    }
  }
}

/** The part of the day drawn under a clock read in the 24-hour format. */
const DAY_EMOJI = { night: '🌌', morning: '🌅', day: '☀️', evening: '🌙' } as const;

/**
 * The ladder of three hints of a task, by its stage (TRS §4.3), with the picture it is drawn on and which rung
 * takes answers off the board. `boardClock` — the task shows a face of its own, whose hands pulse as a rung names
 * them; without one the picture in the panel brings its own face from the first rung.
 */
function ladderOf(T: ClockTexts, kind: Kind, stage: ClockPlan['stage'], time: DayTime, answer: string, correctId: string, boardClock: boolean): { beats: HintBeat[]; scene?: HintScene; trim: HintTrim[] } {
  const face = { h: time.h, m: time.m };
  const halfHidden: HintTrim[] = [null, null, 'half'];
  if (kind === 'from24' || kind === 'to24' || kind === 'read24' || kind === 'find24') {
    const hour24 = time.hour24 ?? 0;
    return {
      beats: [
        { text: T.hint.formula(hour24, time.m, kind === 'from24' || kind === 'find24'), tone: 'day', ...(boardClock ? { focus: ['hand:hour'] } : {}) },
        { text: T.hint.day(hour24, time.m), tone: 'day', show: 'day' },
        { text: T.hint.half },
      ],
      scene: { kind: 'day', hour24, appear: 'day' },
      trim: halfHidden,
    };
  }
  if (kind === 'phraseFind' || kind === 'phraseRead' || kind === 'phraseDigital') {
    const from = { h: time.h, m: 0 };
    return {
      beats: [
        { text: T.hint.phrase(face, say(digitalTime(face), T.say(face))), tone: 'minute', focus: ['hand:hour', 'hand:minute'] },
        { text: T.hint.move(digitalTime(from), digitalTime(face)), tone: 'minute', focus: ['hand:minute'], show: 'move' },
        { text: T.hint.half },
      ],
      scene: { kind: 'clock', time: face, from, appear: 'move' },
      trim: halfHidden,
    };
  }
  // Stage 1: the short hand alone, then fewer answers, then the answer.
  if (stage === 1) {
    return {
      beats: [
        { text: T.hint.hour(time.h), tone: 'hour', focus: ['hand:hour'] },
        { text: T.hint.fewer, tone: 'hour', focus: ['hand:hour'] },
        { text: T.hint.answer(answer), focus: [`choice:${correctId}`] },
      ],
      ...(boardClock ? {} : { scene: { kind: 'clock', time: face } }),
      trim: [null, 'half', 'answer'],
    };
  }
  // Stage 2 (and the clocks of the last, mixed steps): both hands, then the minutes written round the face.
  return {
    beats: [
      { text: T.hint.hourMinute(face), tone: 'minute', focus: ['hand:hour', 'hand:minute'] },
      { text: T.hint.labels(face), tone: 'minute', focus: ['hand:minute'], show: 'labels' },
      { text: T.hint.half },
    ],
    scene: { kind: 'clock', time: face, ...(boardClock ? { appear: 'labels' } : {}) },
    trim: halfHidden,
  };
}

/**
 * A level of the path: five tasks of the step, and one recalled from each of the five steps behind it, the nearest
 * first (ПРАВИЛА_ІГОР.md, rule 1).
 */
export function clockLevel(step: number, count: number, config: Omit<TaskConfig, 'index'>): TaskInstance<GridChoicePayload>[] {
  const draw = (s: number, n: number) => Array.from({ length: n }, () => generateClock({ ...config, step: s }));
  const fresh = draw(step, count * 4);
  const earlier = oneFromEach(recallSteps(step).reverse().map((s) => draw(s, 4)), taskKey, count - Math.ceil(count / 2));
  return composeLevel(fresh, earlier, count, taskKey);
}
