import { test } from 'node:test';
import assert from 'node:assert/strict';
import { refillIfRested } from '../src/core/child/time/refill.ts';

const MIN = 60_000;
const tc = { sessionDurationMinutes: 15, cooldownMinutes: 45, maxDailyMinutes: 60 };
const T0 = 1_000_000_000_000;
const away = (elapsedMin: number, restFromAt: number | null) => ({
  dayKey: '2026-10-22',
  minutesUsedToday: 0,
  sessionStartedAt: null,
  sessionElapsedMs: elapsedMin * MIN,
  cooldownUntil: null,
  lastSessionEndedAt: null,
  restFromAt,
});

test('a short break is the same play going on, not a rest', () => {
  const st = away(6, T0);
  assert.equal(refillIfRested(tc, st, T0 + 60_000), st);
});

test('time away gives the tank back in proportion to the rest', () => {
  // Nine of the 45 minutes: a fifth of a session — three minutes — moves to the day's total.
  const back = refillIfRested(tc, away(6, T0), T0 + 9 * MIN);
  assert.equal(back.sessionElapsedMs, 3 * MIN);
  assert.equal(back.minutesUsedToday, 3);
});

test('never more than was played', () => {
  const back = refillIfRested(tc, away(6, T0), T0 + 60 * MIN);
  assert.equal(back.sessionElapsedMs, 0);
  assert.equal(back.minutesUsedToday, 6);
});

test('nothing is given back while playing, or when no rest is under way', () => {
  const playing = { ...away(6, T0), sessionStartedAt: T0 };
  assert.equal(refillIfRested(tc, playing, T0 + 30 * MIN), playing);
  const unknown = away(6, null);
  assert.equal(refillIfRested(tc, unknown, T0 + 30 * MIN), unknown);
  const full = away(0, T0);
  assert.equal(refillIfRested(tc, full, T0 + 30 * MIN), full);
});
