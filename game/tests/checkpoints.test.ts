import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CHECKPOINT_EVERY, checkpointSteps, contentStepFor, isCheckpointStep, pathLengthFor, pathStepOfContent } from '../src/core/game/engine/recall.ts';
import { homeOf, isTrayDone, jigsawCut, neighbours, piecePath, snapGroups, startOrder, seededRandom, type FieldGroup } from '../src/core/game/templates/jigsaw.ts';

// docs/architecture/checkpoint-review-levels.md, docs/test-cases/games/history.md (TC-HIST-002, TC-HIST-010).

test('every fifth level of a path is a checkpoint', () => {
  assert.equal(CHECKPOINT_EVERY, 5);
  assert.deepEqual([1, 2, 3, 4, 5, 6, 9, 10, 15, 250].map((s) => isCheckpointStep(s)), [false, false, false, false, true, false, false, true, true, true]);
});

test('a level plays its learning step; a checkpoint the one before it', () => {
  assert.deepEqual([1, 2, 3, 4, 5, 6, 9, 10, 11, 12, 249, 250].map((s) => contentStepFor(s)), [1, 2, 3, 4, 4, 5, 8, 8, 9, 10, 200, 200]);
  // No learning step is skipped and none is taught twice on the levels that teach.
  const taught = Array.from({ length: 250 }, (_, i) => i + 1).filter((s) => !isCheckpointStep(s)).map((s) => contentStepFor(s));
  assert.deepEqual(taught, Array.from({ length: 200 }, (_, i) => i + 1));
});

test('N learning steps make N + ⌊N/4⌋ levels (200 → 250)', () => {
  assert.deepEqual([1, 3, 4, 5, 8, 10, 118, 200, 240].map((n) => pathLengthFor(n)), [1, 3, 5, 6, 10, 12, 147, 250, 300]);
  for (const n of [4, 13, 50, 200]) assert.equal(contentStepFor(pathLengthFor(n)), n);
});

test('a step saved before checkpoints moves to the level of the same learning step', () => {
  for (let c = 1; c <= 200; c += 1) {
    const level = pathStepOfContent(c);
    assert.equal(isCheckpointStep(level), false, `learning step ${c} landed on a checkpoint`);
    assert.equal(contentStepFor(level), c);
  }
  assert.equal(pathStepOfContent(12), 14);
});

test('a checkpoint draws from the learning steps before it, each once', () => {
  const steps = checkpointSteps(50, 100, seededRandom(3));
  assert.equal(steps.length, 40);
  assert.deepEqual([...steps].sort((a, b) => a - b), Array.from({ length: 40 }, (_, i) => i + 1));
  assert.equal(checkpointSteps(50, 20, seededRandom(3)).length, 20);
  assert.deepEqual(checkpointSteps(5, 10, seededRandom(1)).sort(), [1, 2, 3, 4]);
});

test('a jigsaw cut: each inner edge is a tab on one side and a blank on the other', () => {
  const cut = jigsawCut('3x3', 72, 42);
  assert.equal(cut.cols * cut.rows, 9);
  for (let i = 0; i < 9; i += 1) assert.match(piecePath(cut, i), /^M[\d. ]+ .*Z$/);
  // The same seed, the same pieces.
  assert.equal(piecePath(jigsawCut('3x3', 72, 42), 4), piecePath(cut, 4));
  // Pieces on the outer edge are straight there: the corner piece has curves on two sides only.
  const curves = (d: string) => (d.match(/C/g) ?? []).length;
  assert.equal(curves(piecePath(cut, 0)), 4);
  assert.equal(curves(piecePath(cut, 4)), 8);
  assert.ok(neighbours(cut, 0, 1) && neighbours(cut, 0, 3) && !neighbours(cut, 0, 4) && !neighbours(cut, 2, 3));
});

test('a tray puzzle is whole only with every piece in its own place', () => {
  assert.equal(isTrayDone([0, 1, 2, 3], 4), true);
  assert.equal(isTrayDone([0, 1, null, 3], 4), false);
  assert.equal(isTrayDone([1, 0, 2, 3], 4), false);
});

test('a starting order is never the solved one', () => {
  assert.deepEqual(startOrder([2, 0, 3, 1], 4, seededRandom(1)), [2, 0, 3, 1]);
  for (let seed = 0; seed < 50; seed += 1) {
    const order = startOrder([0, 1, 2, 3], 4, seededRandom(seed));
    assert.ok(order.some((n, i) => n !== i));
    assert.deepEqual([...order].sort(), [0, 1, 2, 3]);
  }
});

test('on the field neighbours snap when brought together the right way, and stay apart otherwise', () => {
  const cut = jigsawCut('2x2', 108, 7);
  const at = (piece: number, x: number, y: number): FieldGroup => {
    const [hx, hy] = homeOf(cut, piece);
    return { pieces: [piece], origin: [x - hx, y - hy] };
  };
  // Piece 1 lies 5 units off its right place beside piece 0: they snap.
  const close = snapGroups(cut, [at(0, 50, 50), at(1, 50 + 108 + 5, 50), at(3, 300, 300)], 1);
  assert.equal(close.joined, true);
  assert.equal(close.groups.length, 2);
  assert.deepEqual(close.groups.find((g) => g.pieces.includes(0))?.pieces.sort(), [0, 1]);
  // Far away: nothing joins.
  assert.equal(snapGroups(cut, [at(0, 50, 50), at(1, 250, 250)], 1).joined, false);
  // Two pieces that are not neighbours never join, however close.
  assert.equal(snapGroups(cut, [at(0, 50, 50), at(3, 50 + 108, 50 + 108)], 1).joined, false);
  // A chain: 2 joins 0, and then 3 lying right beside them joins too.
  const chain = snapGroups(cut, [at(0, 50, 50), at(3, 50 + 108, 50 + 108), at(2, 50, 50 + 108 + 3)], 2);
  assert.equal(chain.groups.length, 1);
});
