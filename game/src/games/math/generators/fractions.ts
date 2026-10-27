import { Mechanics } from '@/core/game/kernel/mechanics';
import type { TaskConfig, TaskInstance } from '@/core/game/kernel/types';
import { pick, randInt, shuffle, uid } from '@/core/utils/random';
import type { Card, FractionValue, GridChoicePayload, PiePaintPayload } from '@/core/game/templates/types';
import type { LangCode } from '@/core/language';
import { spoken, written } from '@/core/language/marks';
import { mathTexts } from '../grammar';
import { beat, ids } from '@/core/game/hints/script';

/**
 * «Смачні Дроби», the first two stages of its path (the other five are a content pack, `arithmetic.ts`):
 *
 *   1–10   «Яка частина зафарбована?» — a food cut into slices, some coloured; the child taps the fraction
 *   11–16  the other way round: a fraction is given, the child taps the picture that shows it
 *   17–22  …and colours the picture itself (`UI_PIE_PAINT`)
 *
 * The tasks are drawn one at a time; the shell recalls the five steps behind a step.
 */

/** The foods a slice is cut from; their names are the language's (`fractions.foods`, in this order). */
const FOODS = ['🍕', '🎂', '🍏', '🍉', '🍊', '🥧', '🍫'];

/** Nine answers on the board of fractions, six pictures on the board of pies. */
const FRACTION_OPTIONS = 9;
const PICTURE_OPTIONS = 6;

/** The last step that reads a fraction off a picture, the first that shows a fraction in pictures, the first that colours. */
export const READ_LAST = 10;
export const PICK_FROM = 11;
export const PAINT_FROM = 17;
/** Where the pictures end and the sums begin (`FRACTIONS_PACK_FROM` − 1). */
export const PICTURES_LAST = 22;

/** The largest bottom number at each step: halves, thirds and quarters first, then a slice more at a time. */
const READ_MAX_D = [4, 4, 4, 5, 5, 6, 6, 7, 7, 8];
const PICK_MAX_D: Record<number, number> = { 11: 4, 12: 6, 13: 8, 14: 8, 15: 10, 16: 12 };
const PAINT_MAX_D: Record<number, number> = { 17: 6, 18: 8, 19: 10, 20: 12, 21: 12, 22: 12 };

/** An apple for a task, a few more on a longer path. */
const reward = (step: number): number => 1 + Math.floor((step - 1) / 10);

const equal = (a: FractionValue, b: FractionValue): boolean => a.n * b.d === b.n * a.d;
const idOf = (f: FractionValue): string => `${f.n}/${f.d}`;
const proper = (maxD: number): FractionValue => {
  const d = randInt(2, maxD);
  return { n: randInt(1, d - 1), d };
};

/**
 * The right fraction and eight others that are never equal to it (2/4 is not
 * offered beside 1/2). Fractions of the same denominator come first — the
 * child compares "how many slices" — then neighbours with one slice more or
 * fewer in the whole.
 */
function fractionOptions(answer: FractionValue): FractionValue[] {
  const taken = new Set([idOf(answer)]);
  const out = [answer];
  const offer = (f: FractionValue) => {
    const id = idOf(f);
    if (out.length >= FRACTION_OPTIONS || taken.has(id) || equal(f, answer) || out.some((o) => equal(o, f))) return;
    taken.add(id);
    out.push(f);
  };
  const slices = (d: number) => shuffle(Array.from({ length: d - 1 }, (_, i) => ({ n: i + 1, d })));
  slices(answer.d).forEach(offer);
  for (const d of [answer.d + 1, answer.d - 1, answer.d + 2, answer.d - 2, answer.d + 3]) if (d >= 2) slices(d).forEach(offer);
  return shuffle(out);
}

/**
 * The right picture and five others, never of the same value: the part that is NOT coloured (the slip of looking
 * at the wrong half), the same top over another bottom (`3/8` beside `3/6`), the same bottom with another top, and
 * whatever is left of the fractions the step has met. From step 14 the look-alikes are two of each.
 */
function pictureOptions(answer: FractionValue, maxD: number, sharp: boolean): FractionValue[] {
  const out = [answer];
  const offer = (f: FractionValue): boolean => {
    if (out.length >= PICTURE_OPTIONS || f.n < 1 || f.n >= f.d || f.d < 2 || f.d > maxD || out.some((o) => equal(o, f))) return false;
    out.push(f);
    return true;
  };
  offer({ n: answer.d - answer.n, d: answer.d });
  let sameTop = 0;
  for (const d of shuffle([answer.d + 1, answer.d - 1, answer.d + 2, answer.d - 2, answer.d + 3])) if (sameTop < (sharp ? 2 : 1) && offer({ n: answer.n, d })) sameTop += 1;
  let sameBottom = 0;
  for (const n of shuffle(Array.from({ length: answer.d - 1 }, (_, i) => i + 1))) if (sameBottom < 2 && offer({ n, d: answer.d })) sameBottom += 1;
  const rest: FractionValue[] = [];
  for (let d = 2; d <= maxD; d += 1) for (let n = 1; n < d; n += 1) rest.push({ n, d });
  shuffle(rest).forEach(offer);
  return shuffle(out);
}

/** «Яка частина зафарбована?» — a food is split into `denom` slices, `filled` of them highlighted; the child taps the fraction. */
function generateRead(config: TaskConfig): TaskInstance<GridChoicePayload> {
  const { step } = config;
  const { n: filled, d: denom } = proper(READ_MAX_D[Math.max(0, Math.min(READ_MAX_D.length, step) - 1)]);
  const T = mathTexts(config.lang);
  const food = pick(FOODS);
  const answer: FractionValue = { n: filled, d: denom };
  const [count, all, so] = T.fractions.help(filled, denom);

  return {
    id: uid('fr'),
    // Same fraction on a different food is the SAME task — never ask it twice.
    key: `fraction:${filled}/${denom}`,
    prompt: T.fractions.prompt(T.fractions.foods[FOODS.indexOf(food)]),
    reward: reward(step),
    payload: {
      template: Mechanics.GridChoice,
      cols: 3,
      stimulus: { pie: { food, denom, filled } },
      // Written on one line, with a slash: nine stacked fractions would not fit a phone.
      options: fractionOptions(answer).map((f) => ({ id: idOf(f), glyphs: [idOf(f)] })),
      correctId: idOf(answer),
      // Count the highlighted slices aloud: «Один, два, три — з чотирьох!»
      hint: T.fractions.hint(filled, denom),
      // …and while each beat is said, the slices it counts blink — one after another, as they are counted.
      help: { beats: [beat(count, ids('slice', filled)), beat(all, ids('slice', denom)), beat(so, ids('slice', filled))] },
    },
  };
}

/** «Знайди малюнок, де зафарбовано 3/8» — a fraction is shown; the child taps the one of six pies that shows it. */
function generatePick(config: TaskConfig): TaskInstance<GridChoicePayload> {
  const { step } = config;
  const maxD = PICK_MAX_D[Math.min(step, 16)] ?? 12;
  const answer = proper(maxD);
  const T = mathTexts(config.lang).fractions;
  const food = pick(FOODS);
  const choices = pictureOptions(answer, maxD, step >= 14);
  const options: Card[] = choices.map((f) => ({ id: idOf(f), pie: { food, denom: f.d, filled: f.n } }));
  const prompt = T.pick(answer);
  const hints = T.pickHints(answer);

  return {
    id: uid('fp'),
    key: `pick:${idOf(answer)}`,
    prompt: written(prompt),
    speak: spoken(prompt),
    reward: reward(step),
    payload: {
      template: Mechanics.GridChoice,
      // Six pictures stand three by two, as the clocks and the colours do.
      cols: 3,
      stimulus: { glyphs: [answer] },
      options,
      correctId: idOf(answer),
      hint: written(hints[0]),
      // The fraction blinks and a pie of as many slices is counted round, numbered 1 … N (TRS 2.5); then a way to look
      // (how many slices); then the right picture, and only then.
      hints: [beat(hints[0], ['glyph:0', ...ids('slice', answer.d)]), beat(hints[1]), beat(hints[2], [`choice:${idOf(answer)}`])],
      hintsScene: { kind: 'pie', food, denom: answer.d },
      // Six cards: two wrong taps and little is left to choose — help comes after one.
      hintsAfter: 1,
    },
  };
}

/** «Зафарбуй 3/8 на малюнку» — the child colours the slices of a pie (`UI_PIE_PAINT`). */
function generatePaint(config: TaskConfig): TaskInstance<PiePaintPayload> {
  const { step } = config;
  const answer = proper(PAINT_MAX_D[Math.min(step, 22)] ?? 12);
  const T = mathTexts(config.lang).fractions;
  const prompt = T.paint(answer);
  const hints = T.paintHints(answer);

  return {
    id: uid('fc'),
    key: `paint:${idOf(answer)}`,
    prompt: written(prompt),
    speak: spoken(prompt),
    reward: reward(step),
    payload: {
      template: Mechanics.PiePaint,
      food: pick(FOODS),
      denom: answer.d,
      target: answer.n,
      stimulus: { glyphs: [answer] },
      hint: written(hints[0]),
      // The pie shows each rung itself: the numbers of its slices, how much is coloured, a faint trace to follow.
      hints: hints.map((text) => beat(text)),
      hintsAfter: 1,
    },
  };
}

/** One task of the first two stages of the path. */
export function generateFraction(config: TaskConfig): TaskInstance {
  const { step } = config;
  if (step <= READ_LAST) return generateRead(config);
  if (step < PAINT_FROM) return generatePick(config);
  // The last step of the pictures has both kinds.
  if (step >= PICTURES_LAST && pick([true, false])) return generatePick(config);
  return generatePaint(config);
}

/** What is new at this step of the path, told when it reaches it (the words of every stage: `fractions.intros`). */
export function fractionsIntro(step: number, lang?: LangCode): string | undefined {
  const intros = mathTexts(lang).fractions.intros;
  const begins = Object.keys(intros)
    .map(Number)
    .filter((from) => from <= step)
    .sort((a, b) => a - b)
    .pop();
  return begins === undefined ? undefined : intros[String(begins)];
}
