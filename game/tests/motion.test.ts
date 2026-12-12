import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BUSY_MS, FRAME_GAP, IDLE_MS, SLEEP_MS, frameDue, motion, paceAt } from '../src/core/app/motion.ts';

test('the pace slows down the longer nobody touches the screen', () => {
  assert.equal(paceAt(0, false), 'busy');
  assert.equal(paceAt(BUSY_MS, false), 'calm');
  assert.equal(paceAt(IDLE_MS, false), 'idle');
  assert.equal(paceAt(SLEEP_MS, false), 'asleep');
  assert.equal(paceAt(0, true), 'asleep');
});

test('no frames when asleep; fewer when idle than when calm', () => {
  assert.equal(FRAME_GAP.asleep, null);
  assert.ok((FRAME_GAP.idle ?? 0) > (FRAME_GAP.calm ?? 0));
  assert.equal(FRAME_GAP.busy, 0);
});

test('a frame is due once the gap has passed, with a little slack', () => {
  assert.equal(frameDue(100, 80, 33), false);
  assert.equal(frameDue(113, 80, 33), true);
  assert.equal(frameDue(16, 0, 0), true);
});

test('a window covers what is outside it, not what is inside', () => {
  const inside = { id: 'in' } as unknown as Element;
  const outside = { id: 'out' } as unknown as Element;
  const layer = { contains: (el: Element) => el === inside } as unknown as Element;
  const marks: Record<string, string> = {};
  (globalThis as { document?: unknown }).document = { documentElement: { dataset: marks }, hidden: false };
  assert.equal(motion.covered(outside), false);
  const release = motion.cover(() => layer);
  assert.equal(motion.covered(outside), true);
  assert.equal(motion.covered(inside), false);
  assert.equal(marks.modal, 'open');
  release();
  assert.equal(motion.covered(outside), false);
  assert.equal(marks.modal, undefined);
});
