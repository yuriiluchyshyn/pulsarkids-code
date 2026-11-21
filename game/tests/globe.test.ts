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
  assert.equal(clipRing(square, { lon: 0, lat: 0 })?.[0].length, square.length);
});

test('a shape across the horizon is cut there and closed along the rim — never drawn across the disc', () => {
  // A band from the middle of the view to well behind its right edge.
  const band: LonLat[] = [[0, -20], [150, -20], [150, 20], [0, 20], [0, -20]];
  const pts = clipRing(band, { lon: 0, lat: 0 })!.flat();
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

test('a ring round the pole seen from the side never floods the disc (Antarctica from South America)', () => {
  // The coast at 70° S all the way round, closed through the pole like Natural Earth's Antarctica.
  const coast: LonLat[] = [];
  for (let lon = -180; lon <= 180; lon += 5) coast.push([lon, -70]);
  const ring: LonLat[] = [...coast, [180, -90], [-180, -90], [-180, -70]];
  const inPaths = (x: number, y: number, paths: [number, number][][]) => {
    let inside = false;
    for (const p of paths) {
      for (let i = 0, j = p.length - 1; i < p.length; j = i, i += 1) {
        const [xi, yi] = p[i];
        const [xj, yj] = p[j];
        if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
      }
    }
    return inside;
  };
  for (const view of [{ lon: -60, lat: -30 }, { lon: -60, lat: 10 }, { lon: 120, lat: -45 }, { lon: 0, lat: -5 }]) {
    const paths = clipRing(ring, view)!;
    assert.ok(paths, `${view.lon},${view.lat}: something shows`);
    assert.equal(inPaths(0, 0, paths), false, `${view.lon},${view.lat}: the middle of the disc stays sea`);
    const pole = project([0, -89], view);
    if (pole.near) assert.equal(inPaths(pole.x * 0.99, pole.y * 0.99, paths), true, `${view.lon},${view.lat}: the pole is land`);
  }
});

test('on a question about oceans a river or a lake under the finger is passed over', () => {
  const waters: Record<string, GlobeWater> = {
    atlantic: { kind: 'ocean', rings: [[[-40, -40], [40, -40], [40, 40], [-40, 40], [-40, -40]]] },
    nile: { kind: 'river', lines: [[[-1, 0], [1, 0]]] },
    lake: { kind: 'lake', at: [0, 0], dot: 3 },
  };
  const view = { lon: 0, lat: 0 };
  assert.equal(waterAt(0, 0, view, waters), 'nile');
  assert.equal(waterAt(0, 0, view, waters, 0.035, true, ['ocean', 'sea', 'gulf', 'strait']), 'atlantic');
  assert.equal(waterAt(0, 0, view, waters, 0.035, false, ['lake']), 'lake');
});

test('a question about a polar water opens the globe tilted towards that pole', async () => {
  const { openingView, POLAR_TILT, HIGH_TILT, OPENING_TILT, OPENING_TURN } = await import('../src/core/game/templates/globeMath.ts');
  assert.deepEqual(openingView([0, 80.6]), { lon: OPENING_TURN, lat: POLAR_TILT });
  assert.deepEqual(openingView([-60, -77.3]), { lon: -60 + OPENING_TURN, lat: -POLAR_TILT });
  assert.deepEqual(openingView([20, 57]), { lon: 20 + OPENING_TURN, lat: HIGH_TILT });
  assert.deepEqual(openingView([-130, 10]), { lon: -130 + OPENING_TURN, lat: OPENING_TILT });
  assert.deepEqual(openingView([30, -20]), { lon: 30 + OPENING_TURN, lat: OPENING_TILT });
});
