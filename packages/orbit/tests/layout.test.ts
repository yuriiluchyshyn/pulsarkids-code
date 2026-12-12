import { test } from 'node:test';
import assert from 'node:assert/strict';
import { angleFor, frontIndex, orbitGeometry, orbitPath, orbitPlaces, orbitStep, planetAt, snapAngle, swipeAngle, type OrbitGeometry } from '../src/layout.ts';

// packages/orbit/README.md, docs/architecture/hub-scene.md, docs/specs/features/hub-orbit.feature.

const close = (a: number, b: number, eps = 1e-9) => assert.ok(Math.abs(a - b) < eps, `${a} ≈ ${b}`);
const SCREENS: Array<[number, number]> = [
  [320, 380],
  [360, 420],
  [390, 500],
  [768, 600],
];
const size = (geo: OrbitGeometry, i: number, angle = 0) => planetAt(geo, i, angle).scale * geo.frontSize;
const front = (geo: OrbitGeometry) => {
  const p = planetAt(geo, 0, 0);
  return { x: p.x, y: p.y, size: size(geo, 0) };
};

test('the front planet stays put: width, depth and tilt only stretch the orbit behind it', () => {
  const anchor = { frontSize: 0.6, frontY: 0.62 };
  const base = front(orbitGeometry(11, 375, 430, anchor));
  for (const change of [{ width: 0.4 }, { width: 1.2 }, { width: 'fit' as const }, { depth: 0.5 }, { depth: 3 }, { pitchDeg: 5 }, { pitchDeg: 45 }]) {
    const f = front(orbitGeometry(11, 375, 430, { ...anchor, ...change }));
    close(f.x, base.x, 1e-6);
    close(f.y, base.y, 1e-6);
    close(f.size, base.size, 1e-6);
  }
  close(base.size, 0.6 * 375, 1e-6);
  close(base.y, 0.62 * 430, 1e-6);
});

test('width: the line reaches that far across the screen', () => {
  for (const w of [0.3, 0.5, 0.9]) {
    const geo = orbitGeometry(11, 375, 430, { width: w });
    const xs = orbitPath(geo, 'front').match(/M([\d.-]+)|L([\d.-]+)/g)!.map((m) => Number(m.slice(1)));
    close(Math.max(...xs.map((x) => Math.abs(x - 187.5))), w * 375, 2);
  }
});

test('a wider orbit reaches farther to the sides; a deeper one goes farther back: its far planets smaller and higher', () => {
  const n = 11;
  const step = orbitStep(n);
  const side = (geo: OrbitGeometry) => Math.max(...orbitPlaces(geo, 0).map((p) => Math.abs(p.x - geo.cx)));
  assert.ok(side(orbitGeometry(n, 375, 430, { width: 0.9 })) > side(orbitGeometry(n, 375, 430, { width: 0.5 })));
  const shallow = orbitGeometry(n, 375, 430, { width: 0.6, depth: 0.5 });
  const deep = orbitGeometry(n, 375, 430, { width: 0.6, depth: 1.5 });
  const far = (geo: OrbitGeometry) => planetAt(geo, 5, -step / 2);
  assert.ok(far(deep).scale < far(shallow).scale);
  assert.ok(far(deep).y < far(shallow).y);
});

test('a wide orbit goes out past the screen and its far planets come back on it', () => {
  const geo = orbitGeometry(11, 375, 430, { width: 0.8 });
  const places = orbitPlaces(geo, orbitStep(11) / 3);
  assert.ok(places.some((p) => p.x < 0 || p.x > 375));
  for (const p of places.filter((q) => q.depth < 0.2)) assert.ok(p.x > 0 && p.x < 375, `far planet at ${p.x}`);
});

test("'fit' keeps the whole orbit across the scene", () => {
  for (const [w, h] of SCREENS) {
    const geo = orbitGeometry(11, w, h, { width: 'fit' });
    for (let k = 0; k < 12; k++) {
      for (const p of orbitPlaces(geo, (k * orbitStep(11)) / 12)) {
        const r = (p.scale * geo.frontSize) / 2;
        if (p.depth > 0.95) continue; // the front planet is as big as the config says
        assert.ok(p.x - r >= -1 && p.x + r <= w + 1, `${w}×${h}: ${p.x} ± ${r}`);
      }
    }
  }
});

test('the front planet is the lowest, the biggest and on top of the stack', () => {
  for (const [w, h] of SCREENS) {
    const geo = orbitGeometry(11, w, h);
    const places = orbitPlaces(geo, 0);
    const f = places[0];
    for (const p of places.slice(1)) {
      assert.ok(f.y >= p.y - 1e-9);
      assert.ok(f.scale > p.scale);
      assert.ok(f.z > p.z);
    }
    assert.ok(geo.minScale > 0.1, `far planets too small: ${geo.minScale}`);
  }
});

test('a higher tilt opens the orbit into a taller ellipse', () => {
  const tall = (geo: OrbitGeometry) => {
    const ys = orbitPlaces(geo, 0).map((p) => p.y);
    return Math.max(...ys) - Math.min(...ys);
  };
  assert.ok(tall(orbitGeometry(11, 375, 430, { pitchDeg: 40 })) > tall(orbitGeometry(11, 375, 430, { pitchDeg: 10 })));
});

test('backOpacity: the farthest planet is that visible, rising evenly to fully visible in front', () => {
  const n = 10;
  const geo = orbitGeometry(n, 375, 430, { backOpacity: 0.3 });
  close(planetAt(geo, 0, 0).opacity, 1, 1e-6);
  close(planetAt(geo, n / 2, 0).opacity, 0.3, 1e-6);
  for (const p of orbitPlaces(geo, 0.2)) close(p.opacity, 0.3 + 0.7 * p.depth, 1e-9);
});

test('depth and size fall the farther a planet goes round from the front', () => {
  const n = 12;
  const geo = orbitGeometry(n, 390, 500);
  const places = orbitPlaces(geo, 0);
  for (let i = 1; i <= n / 2; i++) {
    assert.ok(places[i].depth < places[i - 1].depth);
    assert.ok(places[i].scale < places[i - 1].scale);
    close(places[i].depth, places[n - i].depth, 1e-9);
  }
});

test('the dashed line has a back and a front half', () => {
  const geo = orbitGeometry(11, 390, 500);
  assert.match(orbitPath(geo, 'back'), /^M[\d.]+ [\d.]+( L[\d.]+ [\d.]+){48}$/);
  assert.match(orbitPath(geo, 'front'), /^M[\d.]+ [\d.]+( L[\d.]+ [\d.]+){48}$/);
});

test('a swipe settles on the nearest planet, and that planet is the one in front', () => {
  const n = 11;
  const step = orbitStep(n);
  close(snapAngle(step * 0.4, n), 0);
  close(snapAngle(step * 0.6, n), step);
  close(snapAngle(-step * 2.3, n), -step * 2);
  assert.equal(frontIndex(-step, n), 1);
  assert.equal(frontIndex(step, n), n - 1);
  assert.equal(frontIndex(-step * (n + 3), n), 3);
  const geo = orbitGeometry(n, 390, 500);
  close(planetAt(geo, 1, -step).depth, 1);
});

test('a tapped planet comes to the front the short way round', () => {
  const n = 10;
  const step = orbitStep(n);
  close(angleFor(9, n, 0), step);
  close(angleFor(2, n, 0), -2 * step);
  const from = Math.PI * 6 + 0.1;
  const a = angleFor(4, n, from);
  assert.ok(Math.abs(a - from) <= Math.PI + 1e-9);
  assert.equal(frontIndex(a, n), 4);
});

test('a finger dragging right moves the front planet right', () => {
  const geo = orbitGeometry(8, 360, 420);
  const before = planetAt(geo, 0, 0).x;
  const after = planetAt(geo, 0, swipeAngle(geo, 12)).x;
  assert.ok(after > before);
});

test('frontScale, planetScale and frontLift do what the config says', () => {
  const base = orbitGeometry(11, 375, 430, {});
  const big = orbitGeometry(11, 375, 430, { frontScale: 1.4 });
  const all = orbitGeometry(11, 375, 430, { planetScale: 1.2 });
  const lifted = orbitGeometry(11, 375, 430, { frontLift: 40 });
  const ratio = (geo: OrbitGeometry) => size(geo, 0) / size(geo, 1);
  close(ratio(big) / ratio(base), 1.4, 1e-6);
  close(size(all, 0) / size(base, 0), 1.2, 1e-6);
  // Only the front planet rises by 40 px; the others and the line stay.
  close(planetAt(base, 0, 0).y - planetAt(lifted, 0, 0).y, 40, 1e-6);
  for (const i of [2, 5]) close(planetAt(base, i, 0).y, planetAt(lifted, i, 0).y, 1e-6);
  assert.equal(orbitPath(base, 'back'), orbitPath(lifted, 'back'));
});

test('sideShift moves the front one\'s two neighbours toward it along the orbit, and no other planet', () => {
  const n = 11;
  const step = orbitStep(n);
  const base = orbitGeometry(n, 375, 430, { evenSpacing: 1 });
  const moved = orbitGeometry(n, 375, 430, { evenSpacing: 1, sideShift: 0.3 });
  // Neighbour 1 stands where it would stand 30 % of a step nearer the front: still on the orbit.
  for (const [i, toward] of [[1, -step * 0.3], [n - 1, step * 0.3]] as const) {
    const m = planetAt(moved, i, 0);
    const there = planetAt(base, i, toward);
    close(m.x, there.x, 1e-6);
    close(m.y, there.y, 1e-6);
    close(m.scale, there.scale, 1e-6);
  }
  for (const i of [0, 2, 5]) close(planetAt(moved, i, 0).x, planetAt(base, i, 0).x, 1e-6);
});

test('a desktop shows the same orbit as a phone: sizes count in a phone-like column, centred', () => {
  const c = { frontSize: 0.8, frontY: 0.6, width: 0.7, depth: 1, cameraDistance: 0.25, pitchDeg: 30 };
  const phone = orbitGeometry(11, 400, 600, c);
  const desk = orbitGeometry(11, 1400, 700, c);
  close(front(desk).size / front(phone).size, 460 / 400, 1e-6);
  close(front(desk).x, 700, 1e-6);
  const reach = (geo: OrbitGeometry) => Math.max(...orbitPlaces(geo, 0).map((p) => Math.abs(p.x - geo.cx)));
  close(reach(desk) / reach(phone), 460 / 400, 0.05);
  assert.ok(reach(desk) < 700, 'the orbit stays well inside a wide screen');
});

test('lineOpacity comes from the config', () => {
  assert.equal(orbitGeometry(5, 375, 430, { lineOpacity: 0 }).lineOpacity, 0);
  assert.equal(orbitGeometry(5, 375, 430).lineOpacity, 1);
});

test('depth never lifts the camera: a deeper orbit only goes farther toward the horizon', () => {
  const c = { frontSize: 0.6, frontY: 0.7, width: 0.7, pitchDeg: 25, cameraDistance: 0.3 };
  const top = (depth: number) => {
    const g = orbitGeometry(11, 375, 600, { ...c, depth });
    return Math.min(...orbitPlaces(g, 0).map((p) => p.y));
  };
  const camera = (depth: number) => orbitGeometry(11, 375, 600, { ...c, depth }).space.h;
  close(camera(1), camera(5), 1e-9);
  // Deeper — higher, but the far part stays below the horizon (the camera's height above the front point).
  const g5 = orbitGeometry(11, 375, 600, { ...c, depth: 5 });
  const horizon = g5.frontY - camera(5) * g5.zoom;
  assert.ok(top(5) < top(1));
  assert.ok(top(5) > horizon);
});

test('backScale: the farthest planet is that big; sizes fall in the order of the places; cameraDistance still counts', () => {
  const n = 10;
  const c = { backScale: 0.05, depth: 3, evenSpacing: 1 };
  const geo = orbitGeometry(n, 375, 430, { ...c, cameraDistance: 0.5 });
  const places = orbitPlaces(geo, 0);
  close(places[0].scale, 1, 1e-6);
  close(places[n / 2].scale, 0.05, 1e-6);
  for (let i = 1; i <= n / 2; i++) {
    assert.ok(places[i].scale < places[i - 1].scale);
    assert.ok(places[i].y < places[i - 1].y);
  }
  // Another camera distance moves the planets (the perspective of their places), the farthest one stays that big.
  const far = orbitGeometry(n, 375, 430, { ...c, cameraDistance: 2 });
  assert.ok(Math.abs(planetAt(far, 2, 0).y - places[2].y) > 1);
  close(planetAt(far, n / 2, 0).scale, 0.05, 1e-6);
});

test('cameraDistance brings the whole orbit nearer or farther: every planet bigger or smaller', () => {
  const c = { frontSize: 0.5, width: 0.6, depth: 1, backScale: 'perspective' as const, evenSpacing: 1 };
  const ref = orbitGeometry(11, 375, 430, { ...c, cameraDistance: 0.5 });
  const near = orbitGeometry(11, 375, 430, { ...c, cameraDistance: 0.25 });
  close(size(ref, 0), 0.5 * 375, 1e-6);
  close(size(near, 0), 2 * size(ref, 0), 1e-6);
  for (const i of [1, 2, 4]) assert.ok(size(near, i) > size(ref, i));
  const reach = (g: OrbitGeometry) => Math.max(...orbitPlaces(g, 0).map((p) => Math.abs(p.x - g.cx)));
  assert.ok(reach(near) > reach(ref));
});
