import { test } from 'node:test';
import assert from 'node:assert/strict';
import { layoutPath, roadPath, visibleRange, visibleSteps, PADDING_X, STEP_GAP } from '../src/core/child/progress/pathLayout.ts';

const base = { gameId: 'math:add', totalSteps: 40, currentStep: 12, bestStep: 12, residents: true, viewportWidth: 390 };

test('the same game winds the same way every time', () => {
  const a = layoutPath(base);
  const b = layoutPath({ ...base, currentStep: 3 });
  assert.deepEqual(a.nodes.map((n) => [n.x, n.y]), b.nodes.map((n) => [n.x, n.y]));
});

test('different games wind differently', () => {
  const a = layoutPath(base).nodes.map((n) => n.x).join();
  const b = layoutPath({ ...base, gameId: 'geography:flags' }).nodes.map((n) => n.x).join();
  assert.notEqual(a, b);
});

test('stars, rewards and the avatar stay on a 360 px screen', () => {
  for (const gameId of ['math:add', 'math:sub', 'geography:flags', 'nature:clock', 'language:letters']) {
    for (const totalSteps of [15, 37, 262]) {
      const m = layoutPath({ ...base, gameId, totalSteps, currentStep: Math.min(12, totalSteps), viewportWidth: 360 });
      assert.equal(m.nodes.length, totalSteps);
      for (const n of m.nodes) {
        assert.ok(n.x >= PADDING_X - 1 && n.x <= 360 - PADDING_X + 1, `${gameId} step ${n.step} x=${n.x}`);
        assert.ok(n.aside.x >= 20 && n.aside.x <= 340, `${gameId} step ${n.step} aside x=${n.aside.x}`);
        assert.ok(n.y > 0 && n.y < m.totalHeight);
      }
      assert.ok(m.avatarAnchor.x >= 20 && m.avatarAnchor.x <= 340);
    }
  }
});

test('step 1 is at the bottom, the stars climb, evenly spaced along the road', () => {
  const m = layoutPath(base);
  assert.ok(m.nodes[0].y > m.nodes[m.nodes.length - 1].y);
  for (let i = 1; i < m.nodes.length; i += 1) {
    assert.equal(m.nodes[i].along - m.nodes[i - 1].along, STEP_GAP);
    const gap = Math.hypot(m.nodes[i].x - m.nodes[i - 1].x, m.nodes[i].y - m.nodes[i - 1].y);
    assert.ok(gap > STEP_GAP * 0.6, `steps ${i} and ${i + 1} too close: ${gap}`);
  }
});

test('every fifth step is a checkpoint; one reward per step at most; states follow the child', () => {
  const m = layoutPath(base);
  for (const n of m.nodes) {
    assert.equal(n.isCheckpoint, n.step % 5 === 0);
    assert.equal(n.state, n.step < 12 ? 'done' : n.step === 12 ? 'current' : 'future');
    if (n.reward) assert.equal(n.reward.collected, n.step < 12);
  }
  assert.equal(m.nodes[4].reward?.kind, 'gift');
  assert.equal(m.nodes[39].reward?.tier, 'biggest');
  assert.equal(m.avatarAnchor.step, 12);
});

test('the avatar never stands on the reward of its own step', () => {
  for (let current = 1; current <= 40; current += 1) {
    const m = layoutPath({ ...base, currentStep: current });
    const here = m.nodes[current - 1];
    if (here.reward) assert.notDeepEqual({ x: m.avatarAnchor.x, y: m.avatarAnchor.y }, here.aside);
  }
});

test('a long path draws only a window of steps', () => {
  const m = layoutPath({ ...base, totalSteps: 262 });
  const range = visibleRange(m, m.nodes[100].y - 400, 800);
  assert.ok(range.fromStep > 80 && range.toStep < 125, JSON.stringify(range));
  const part = roadPath(m, m.nodes[range.fromStep - 1].along, m.nodes[range.toStep - 1].along);
  assert.ok(part.length < roadPath(m).length / 5);
});

test('far away: true perspective above the line, flat below it', async () => {
  const { project, ribbonPath } = await import('../src/core/child/progress/pathLayout.ts');
  // 800 px screen, the road goes away from 45 % up (y0 = 440), half size at the top edge.
  assert.deepEqual(project(600, 800, 0.45, 0.5), { y: 600, s: 1 });
  const top = project(-440, 800, 0.45, 0.5); // d = 880 = D → s = 0.5, y = 0
  assert.ok(Math.abs(top.s - 0.5) < 1e-9 && Math.abs(top.y) < 1e-9);
  // Further points: smaller and bunched closer together.
  const a = project(200, 800, 0.45, 0.5);
  const b = project(100, 800, 0.45, 0.5);
  const c = project(0, 800, 0.45, 0.5);
  assert.ok(a.s > b.s && b.s > c.s);
  assert.ok(a.y - b.y < 100 && b.y - c.y < a.y - b.y);
  assert.deepEqual(project(0, 800, 1, 0.5), { y: 0, s: 1 });
  assert.match(ribbonPath([{ x: 0, y: 0, w: 10 }, { x: 0, y: 10, w: 10 }]), /^M.*Z$/);
});

test('the road is not the same wave over and over', () => {
  const m = layoutPath({ ...base, totalSteps: 120 });
  // Swing of each bend: the widest x between two crossings of the middle.
  const swings: number[] = [];
  let widest = 0;
  let side = 0;
  for (const p of m.road) {
    const off = p.x - m.width / 2;
    const now = Math.sign(off);
    if (now !== side && side !== 0) {
      swings.push(Math.round(widest));
      widest = 0;
    }
    side = now || side;
    widest = Math.max(widest, Math.abs(off));
  }
  assert.ok(new Set(swings).size > swings.length / 2, `swings ${swings.join(',')}`);
});

test('perspective shows more steps up the screen, never the whole long path', () => {
  const m = layoutPath({ ...base, totalSteps: 262 });
  const top = 400 - m.nodes[100].y; // step 100 at 400 px of an 800 px screen
  const flat = visibleSteps(m, top, 800, 1, 1);
  const far = visibleSteps(m, top, 800, 0.45, 0.5);
  assert.ok(far.toStep > flat.toStep);
  assert.ok(far.toStep - far.fromStep < 60, JSON.stringify(far));
});
