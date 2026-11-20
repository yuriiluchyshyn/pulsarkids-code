import { test } from 'node:test';
import assert from 'node:assert/strict';
import { inRing, project, unproject, waterAt, type GlobeWater, type LonLat } from '../src/core/game/templates/globeMath.ts';

const near = (a: number, b: number, eps = 1e-6) => Math.abs(a - b) < eps;

test('the middle of the view is the middle of the disc', () => {
  const p = project([30, 50], { lon: 30, lat: 50 });
  assert.ok(near(p.x, 0) && near(p.y, 0) && p.near);
});

test('a tap turns back into the point under it', () => {
  const view = { lon: 20, lat: 40 };
  for (const pt of [[25, 45], [10, 30], [60, 55]] as LonLat[]) {
    const p = project(pt, view);
    const back = unproject(p.x, p.y, view)!;
    assert.ok(near(back[0], pt[0], 1e-6) && near(back[1], pt[1], 1e-6), `${pt} → ${back}`);
  }
  assert.equal(unproject(0.9, 0.9, view), null);
});

test('the far side is pushed to the rim', () => {
  const p = project([-150, 0], { lon: 30, lat: 0 });
  assert.equal(p.near, false);
  assert.ok(near(Math.hypot(p.x, p.y), 1));
});

test('a point in a ring', () => {
  const square: LonLat[] = [[0, 0], [10, 0], [10, 10], [0, 10], [0, 0]];
  assert.equal(inRing([5, 5], square), true);
  assert.equal(inRing([15, 5], square), false);
});

test('a tap means the smallest water under the finger, and a river near it first', () => {
  const waters: Record<string, GlobeWater> = {
    ocean: { kind: 'ocean', rings: [[[-40, -40], [40, -40], [40, 40], [-40, 40], [-40, -40]]] },
    sea: { kind: 'sea', rings: [[[-5, -5], [5, -5], [5, 5], [-5, 5], [-5, -5]]] },
    river: { kind: 'river', lines: [[[20, -10], [20, 10]]] },
  };
  const view = { lon: 0, lat: 0 };
  assert.equal(waterAt(0, 0, view, waters), 'sea');
  const o = project([-20, 20], view);
  assert.equal(waterAt(o.x, o.y, view, waters), 'ocean');
  const r = project([20.3, 0], view);
  assert.equal(waterAt(r.x, r.y, view, waters), 'river');
});
