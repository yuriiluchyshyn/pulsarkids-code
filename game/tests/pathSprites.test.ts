import { test } from 'node:test';
import assert from 'node:assert/strict';
import { layoutPath } from '../src/core/child/progress/pathLayout.ts';
import { ANIM, buildSprites, starBox, type AtlasMap } from '../src/components/hub/pathGL/sprites.ts';

const model = layoutPath({ gameId: 'math:add', totalSteps: 30, currentStep: 12, bestStep: 12, residents: false, viewportWidth: 390 });
const rect = { u0: 0, v0: 0, u1: 1, v1: 1 };
const atlas: AtlasMap = {
  cell: () => rect,
  glyph: () => ({ rect, w: 60, h: 115, adv: 50 }),
  glyphFont: 96,
};
const opts = { starSize: 1.3, rewardSize: 1, selected: 7 };

test('stars are painted far-first, and what waits beside them over every star', () => {
  const b = buildSprites(model, [], atlas, opts);
  const asides = new Set(model.nodes.filter((n) => n.reward).map((n) => `${Math.fround(n.aside.x)},${Math.fround(n.aside.y)}`));
  const stars: number[] = [];
  let lastStar = -1;
  let firstReward = Infinity;
  for (let i = 0; i < b.count; i += 1) {
    const isStar = b.look[i * 4 + 2] === ANIM.pulse && b.step[i] !== -1;
    const isReward = asides.has(`${b.center[i * 2]},${b.center[i * 2 + 1]}`);
    if (isStar) {
      stars.push(b.step[i]);
      lastStar = i;
    }
    if (isReward) firstReward = Math.min(firstReward, i);
  }
  // Steps ahead cannot be pressed (−1), so only the open stars show their step: 12 … 1, far first.
  assert.deepEqual(stars, [12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1]);
  assert.ok(firstReward > lastStar);
});

test('every star gets its number, a two-digit one in two glyphs', () => {
  const b = buildSprites(model, [], atlas, opts);
  const digitsOf12 = [...Array(b.count).keys()].filter((i) => b.step[i] === 12 && b.look[i * 4 + 2] === ANIM.none && b.size[i * 2] < 60);
  assert.equal(digitsOf12.length, 2);
  assert.ok(b.offset[digitsOf12[0] * 2] < b.offset[digitsOf12[1] * 2], 'the digits stand left to right');
});

test('the star the child is on has a halo, and only a picked passed star a ring', () => {
  const b = buildSprites(model, [], atlas, opts);
  const halos = [...Array(b.count).keys()].filter((i) => b.look[i * 4 + 2] === ANIM.halo);
  assert.equal(halos.length, 1);
  assert.equal(b.step[halos[0]], 12);
  const current = model.nodes[11];
  assert.equal(b.size[halos[0] * 2], Math.fround(starBox(current, 1.3) + 60));
  const rings = [...Array(b.count).keys()].filter((i) => b.look[i * 4] === Math.fround(0.9));
  assert.equal(rings.length, 1);
  assert.equal(b.step[rings[0]], 7);
  assert.equal(buildSprites(model, [], atlas, { ...opts, selected: 12 }).look.filter((v, i) => i % 4 === 0 && v === Math.fround(0.9)).length, 0);
});

test('stars ahead are pale and cannot be pressed; picked-up rewards are quieter', () => {
  const b = buildSprites(model, [], atlas, opts);
  const future = [...Array(b.count).keys()].filter((i) => b.look[i * 4] === Math.fround(0.55));
  assert.ok(future.length > 0);
  assert.ok(future.every((i) => b.step[i] === -1));
  const collected = model.nodes.filter((n) => n.reward && n.reward.kind !== 'resident' && n.reward.collected).length;
  const quiet = [...Array(b.count).keys()].filter((i) => b.look[i * 4] === Math.fround(0.38) && b.look[i * 4 + 1] === 1);
  assert.equal(quiet.length, collected);
});

test('a missing picture is left out, not drawn as garbage', () => {
  const none: AtlasMap = { ...atlas, cell: (id) => (id === 'star' ? undefined : rect) };
  const b = buildSprites(model, [], none, opts);
  const full = buildSprites(model, [], atlas, opts);
  const goldStars = model.nodes.filter((n) => n.state !== 'future' && !n.isCheckpoint).length;
  assert.equal(full.count - b.count, goldStars);
});

test('sparkles twinkle under the stars, in their own beat', () => {
  const b = buildSprites(model, [{ x: 10, y: 20, size: 8, delay: 1.5 }], atlas, opts);
  assert.equal(b.look[2], ANIM.twinkle);
  assert.equal(b.look[3], 1.5);
  assert.equal(b.step[0], -1);
});
