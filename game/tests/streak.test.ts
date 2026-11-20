import { test } from 'node:test';
import assert from 'node:assert/strict';
import { STREAK_UNLOCK, nextStreak, readStreak, streakKey, streakReached, streaksOf } from '../src/core/game/engine/streak.ts';

/** Play answers one after another from nothing and return the value kept. */
function play(answers: { clean: boolean; step: number }[]): number | undefined {
  let value: number | undefined;
  for (const answer of answers) value = nextStreak(value, answer) ?? value;
  return value;
}

test('three right answers on three different steps reach the streak', () => {
  const value = play([{ clean: true, step: 4 }, { clean: true, step: 5 }, { clean: true, step: 7 }]);
  assert.equal(readStreak(value).count, STREAK_UNLOCK);
  assert.equal(streakReached(value), true);
});

test('the same step twice counts once', () => {
  const value = play([{ clean: true, step: 4 }, { clean: true, step: 4 }, { clean: true, step: 5 }]);
  assert.equal(readStreak(value).count, 2);
  assert.equal(nextStreak(value, { clean: true, step: 5 }), null);
});

test('a slip puts an unreached streak back to nothing, and the next win counts on any step', () => {
  const value = play([{ clean: true, step: 4 }, { clean: true, step: 5 }, { clean: false, step: 6 }]);
  assert.deepEqual(readStreak(value), { count: 0, last: null });
  assert.equal(readStreak(play([{ clean: true, step: 4 }, { clean: false, step: 4 }, { clean: true, step: 4 }])).count, 1);
});

test('a reached streak is never taken away', () => {
  const value = play([{ clean: true, step: 1 }, { clean: true, step: 2 }, { clean: true, step: 3 }]);
  assert.equal(nextStreak(value, { clean: false, step: 4 }), null);
});

test('a slip on nothing writes nothing, and no value is ever 0', () => {
  assert.equal(nextStreak(undefined, { clean: false, step: 3 }), null);
  const back = play([{ clean: true, step: 1 }, { clean: false, step: 2 }]);
  assert.ok(back !== undefined && back > 0);
});

test('streaksOf reads one game only', () => {
  const progress = {
    [streakKey('geography', 'flags', 'ua')]: play([{ clean: true, step: 1 }, { clean: true, step: 2 }, { clean: true, step: 3 }])!,
    [streakKey('geography', 'flags', 'pl')]: play([{ clean: true, step: 2 }])!,
    [streakKey('geography', 'capitals', 'ua')]: play([{ clean: true, step: 2 }])!,
    'geography:flags': 5,
  };
  assert.deepEqual(streaksOf(progress, 'geography', 'flags'), { ua: 3, pl: 1 });
});
