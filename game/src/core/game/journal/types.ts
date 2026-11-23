import type { LangCode } from '../../language/types.ts';

/**
 * Journal games — the second kind of game next to task games (`../docs/architecture/game-code-implementation/journal-games.md`).
 *
 * A task game asks questions that have right answers and climbs a path. A journal game
 * asks the child what they SEE today (the weather, the moon, a plant on the sill) — no
 * answer is right or wrong, there are no levels and no steps. The child adds one entry a
 * day by walking through the game's steps, and looks back at the days before.
 *
 * Like the task games, a journal game is data: it lists its steps and says what an entry
 * means. The screens (the step-by-step wizard, the history, the result) are shared —
 * `components/journal` — and so is the keeping of entries (the child's `journals` in the
 * store, `wk_child_journal` on the server). Nothing here knows about the weather.
 */

/** What a clock step records: the time the child set on the clock, 24 h (`h` 0–23). */
export interface ClockAnswer {
  h: number;
  m: number;
}

/** One answer of an entry: a choice, several choices, a number or a time. */
export type JournalAnswer = string | string[] | number | ClockAnswer;

/** One day of a journal: what the child noted, by step id, and when (`at`, ISO 8601 — the device's clock). */
export interface JournalEntry {
  at: string;
  answers: Record<string, JournalAnswer>;
}

/** A journal: its entries by local day, `YYYY-MM-DD`. */
export type Journal = Record<string, JournalEntry>;

/** Every journal of a child, by game: `observation:weather`. */
export type Journals = Record<string, Journal>;

/** A picture: `art:<id>` — a drawing of the shared set (`components/journal/art`); anything else is an emoji. */
export type JournalIcon = string;

/** A card of a choice step. */
export interface JournalOption {
  id: string;
  icon: JournalIcon;
  label: string;
  /** How the voice names it, when that differs from the label. */
  speak?: string;
}

/** A stretch of the clock face painted as a part of the day (minutes from midnight). */
export interface DialPhase {
  from: number;
  to: number;
  tone: 'night' | 'dawn' | 'day' | 'dusk';
  icon: JournalIcon;
  /** What the clock says under the face while its hands stand in this part of the day. */
  label: string;
}

interface StepBase {
  /** The answer's key in the entry. */
  id: string;
  /** The question, shown and read aloud. */
  ask: string;
  /** How the voice says the question, when that differs. */
  speak?: string;
  /** A short line under the question (how to answer). */
  note?: string;
}

/** Tap one card (`multiple`: several; `none` is the card that stands alone — «nothing falls»). */
export interface ChoiceStep extends StepBase {
  kind: 'choice';
  options: JournalOption[];
  multiple?: boolean;
  none?: string;
}

/** A number on a slider with − / + and typing (`step` 0.5 → halves). `color` paints the value. */
export interface NumberStep extends StepBase {
  kind: 'number';
  min: number;
  max: number;
  step: number;
  initial: number;
  unit: string;
  color?: (value: number) => string;
  /** The picture beside the number (a thermometer). */
  gauge?: 'thermometer';
}

/** Set the hands of a clock. `phases` paint the face (night → dawn → day) and name the part of the day. */
export interface ClockStep extends StepBase {
  kind: 'clock';
  minuteStep: number;
  initial: ClockAnswer;
  /** The face is read as morning (0:00–11:59) — what the child sets is a.m. */
  morning?: boolean;
  phases?: DialPhase[];
}

export type JournalStep = ChoiceStep | NumberStep | ClockStep;

/** A line of what an entry means: «🧤 Теплі рукавиці — пальчики не змерзнуть». */
export interface OutcomeLine {
  icon: JournalIcon;
  text: string;
  /** A smaller line under it. */
  why?: string;
}

/** What an entry means, shown after the last step and when an earlier day is opened. */
export interface JournalOutcome {
  title: string;
  /** The title for a day gone by («Як одягнутися в такий день»). */
  pastTitle?: string;
  /** The day in one sentence: «Сьогодні морозно і падає сніг». */
  headline: string;
  lines: OutcomeLine[];
  /** Small notes at the end: «Ще темно — світловідбивач допоможе тебе побачити». */
  notes: OutcomeLine[];
  /** How the voice tells it, in whole sentences (a list read out line by line sounds like a list). Without it the lines are read. */
  speech?: string;
}

/** How a day looks in the list of days: its pictures and its one number. */
export interface EntrySummary {
  icons: JournalIcon[];
  value?: { text: string; color?: string };
  /** The time noted, as the child set it. */
  time?: string;
}

/** A number of the history: «🥶 −12,5° — найхолодніше». */
export interface JournalStat {
  icon: JournalIcon;
  value: string;
  label: string;
  color?: string;
}

/** A bar of the chart of the last days. */
export interface ChartPoint {
  day: string;
  value: number;
  color?: string;
}

/** What makes a journal game: all of it is pure and made in a language. */
export interface JournalGame {
  /**
   * The steps of an entry, in order. `draft` is what has been noted so far: a step may
   * change with an earlier answer (the sky shows the moon when the clock says it is night).
   */
  steps(lang: LangCode, draft: Record<string, JournalAnswer>, day: Date): JournalStep[];
  /** What is derived on saving (the part of the day from the clock), added to the answers. */
  complete?(answers: Record<string, JournalAnswer>, day: Date): Record<string, JournalAnswer>;
  outcome(entry: JournalEntry, lang: LangCode, day: string): JournalOutcome;
  summary(entry: JournalEntry, lang: LangCode): EntrySummary;
  /** The numbers of the history, over all days kept. */
  stats?(journal: Journal, lang: LangCode): JournalStat[];
  /** The bars of the chart, oldest first. */
  chart?(journal: Journal): ChartPoint[];
  /** Entries are made only before this hour of the local day (11 — before 11:00). Absent — all day. */
  opensUntil?: number;
  /** Artifacts for the first entry of a day. */
  reward: number;
}
