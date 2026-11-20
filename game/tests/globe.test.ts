import { test } from 'node:test';
import assert from 'node:assert/strict';
import { clipRing, inRing, project, unproject, waterAt, type GlobeWater, type LonLat } from '../src/core/game/templates/globeMath.ts';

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

test('a shape behind the globe is not drawn, a shape in front is drawn whole', () => {
  const square: LonLat[] = [[-10, -10], [10, -10], [10, 10], [-10, 10], [-10, -10]];
  assert.equal(clipRing(square, { lon: 180, lat: 0 }), null);
  assert.equal(clipRing(square, { lon: 0, lat: 0 })?.length, square.length);
});

test('a shape across the horizon is cut there and closed along the rim — never drawn across the disc', () => {
  // A band from the middle of the view to well behind its right edge.
  const band: LonLat[] = [[0, -20], [150, -20], [150, 20], [0, 20], [0, -20]];
  const pts = clipRing(band, { lon: 0, lat: 0 })!;
  assert.ok(pts.length > 4);
  for (const [x, y] of pts) assert.ok(Math.hypot(x, y) <= 1 + 1e-9, 'inside the disc');
  // Nothing of it lies on the left half of the disc: the hidden part is not smeared over the near side.
  assert.ok(pts.every(([x]) => x > -1e-9), 'all of it on the right');
  // The cut follows the rim on the right.
  assert.ok(pts.some(([x, y]) => near(Math.hypot(x, y), 1, 1e-6) && x > 0.9));
});

test('a lake too small for the map is a dot a finger can still hit', () => {
  const waters: Record<string, GlobeWater> = { svitiaz: { kind: 'lake', at: [23.85, 51.5], dot: 3 } };
  const view = { lon: 23.85, lat: 51.5 };
  assert.equal(waterAt(0.01, 0, view, waters), 'svitiaz');
  assert.equal(waterAt(0.2, 0, view, waters), null);
});

test('on a question about oceans a sea counts as its ocean', () => {
  const waters: Record<string, GlobeWater> = {
    atlantic: { kind: 'ocean', rings: [[[-40, -40], [40, -40], [40, 40], [-40, 40], [-40, -40]]] },
    med: { kind: 'sea', ocean: 'atlantic', rings: [[[-5, -5], [5, -5], [5, 5], [-5, 5], [-5, -5]]] },
  };
  const view = { lon: 0, lat: 0 };
  assert.equal(waterAt(0, 0, view, waters), 'med');
  assert.equal(waterAt(0, 0, view, waters, 0.035, true), 'atlantic');
});
