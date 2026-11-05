import type { ClockAnswer, Journal, JournalAnswer, JournalEntry, Journals } from './types.ts';

/**
 * The rules of keeping journals — pure, no React, no store. The server keeps the same
 * limits (`core/Journal.java`): change both together.
 */

/** Days kept per journal; the oldest go first. A little more than a year. */
export const MAX_JOURNAL_DAYS = 400;
/** Journals a child can have. */
export const MAX_JOURNALS = 20;
/** Answers in one entry. */
const MAX_ANSWERS = 24;
/** Choices in one answer, and the length of a choice. */
const MAX_CHOICES = 12;
const MAX_TEXT = 40;

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const KEY = /^[a-z][a-z0-9_]*:[a-z][a-z0-9_]*$/;
const ID = /^[a-zA-Z][a-zA-Z0-9_]*$/;

/** The key of a game's journal: `observation:weather`. */
export const journalKey = (moduleId: string, subId: string): string => `${moduleId}:${subId}`;

/** A local day as the journals keep it: `YYYY-MM-DD` (the device's own calendar). */
export function dayKey(d: Date = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** The day a key names, at local noon (so a change of clocks never moves it to another day). */
export function dayOf(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d, 12);
}

export const isDayKey = (value: unknown): value is string => typeof value === 'string' && DAY.test(value) && !Number.isNaN(dayOf(value).getTime());

const isClock = (value: unknown): value is ClockAnswer =>
  Boolean(value) &&
  typeof value === 'object' &&
  Number.isInteger((value as ClockAnswer).h) &&
  Number.isInteger((value as ClockAnswer).m) &&
  (value as ClockAnswer).h >= 0 &&
  (value as ClockAnswer).h <= 23 &&
  (value as ClockAnswer).m >= 0 &&
  (value as ClockAnswer).m <= 59;

const isChoice = (value: unknown): value is string => typeof value === 'string' && value.length > 0 && value.length <= MAX_TEXT;

/** An answer as it may be kept, or undefined. */
function cleanAnswer(value: unknown): JournalAnswer | undefined {
  if (isChoice(value)) return value;
  if (typeof value === 'number') return Number.isFinite(value) ? Math.round(value * 100) / 100 : undefined;
  if (Array.isArray(value)) {
    return [...new Set(value.filter(isChoice))].slice(0, MAX_CHOICES);
  }
  if (isClock(value)) return { h: value.h, m: value.m };
  return undefined;
}

function cleanEntry(raw: unknown): JournalEntry | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const { at, answers } = raw as Partial<JournalEntry>;
  if (typeof at !== 'string' || Number.isNaN(Date.parse(at)) || !answers || typeof answers !== 'object') return undefined;
  const kept: Record<string, JournalAnswer> = {};
  for (const [id, value] of Object.entries(answers).slice(0, MAX_ANSWERS)) {
    const answer = ID.test(id) ? cleanAnswer(value) : undefined;
    if (answer !== undefined) kept[id] = answer;
  }
  return Object.keys(kept).length > 0 ? { at, answers: kept } : undefined;
}

/** The newest `MAX_JOURNAL_DAYS` days of a journal. */
function trimmed(journal: Journal): Journal {
  const days = Object.keys(journal).sort();
  if (days.length <= MAX_JOURNAL_DAYS) return journal;
  return Object.fromEntries(days.slice(-MAX_JOURNAL_DAYS).map((day) => [day, journal[day]]));
}

/** A child's journals as they may be kept: what is not understood is dropped, never repaired. */
export function sanitizeJournals(raw: unknown): Journals {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out: Journals = {};
  for (const [key, days] of Object.entries(raw as Record<string, unknown>)) {
    if (Object.keys(out).length >= MAX_JOURNALS) break;
    if (!KEY.test(key) || !days || typeof days !== 'object' || Array.isArray(days)) continue;
    const journal: Journal = {};
    for (const [day, entry] of Object.entries(days as Record<string, unknown>)) {
      const clean = isDayKey(day) ? cleanEntry(entry) : undefined;
      if (clean) journal[day] = clean;
    }
    if (Object.keys(journal).length > 0) out[key] = trimmed(journal);
  }
  return out;
}

/** The journals with one day's entry written in (a new one, or the day's again). */
export function withEntry(journals: Journals, key: string, day: string, entry: JournalEntry): Journals {
  return { ...journals, [key]: trimmed({ ...(journals[key] ?? {}), [day]: entry }) };
}

/** The journals with one day's entry taken out; a journal left with no days goes too. */
export function withoutEntry(journals: Journals, key: string, day: string): Journals {
  const journal = journals[key];
  if (!journal?.[day]) return journals;
  const rest = Object.fromEntries(Object.entries(journal).filter(([d]) => d !== day));
  const others = Object.fromEntries(Object.entries(journals).filter(([k]) => k !== key));
  return Object.keys(rest).length > 0 ? { ...others, [key]: rest } : others;
}

/** The days of a journal, newest first. */
export const daysNewestFirst = (journal: Journal | undefined): string[] => Object.keys(journal ?? {}).sort().reverse();

/** How many days in a row end today (or yesterday, while today is still to be noted). */
export function streakOf(journal: Journal | undefined, today: string): number {
  if (!journal) return 0;
  const step = (key: string) => {
    const d = dayOf(key);
    d.setDate(d.getDate() - 1);
    return dayKey(d);
  };
  let day = journal[today] ? today : step(today);
  let count = 0;
  while (journal[day]) {
    count += 1;
    day = step(day);
  }
  return count;
}

/** Can an entry be made now? Before `untilHour` of the local day (none — always). */
export const isOpen = (untilHour: number | undefined, now: Date = new Date()): boolean => untilHour === undefined || now.getHours() < untilHour;
