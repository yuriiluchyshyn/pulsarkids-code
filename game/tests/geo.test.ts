import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CUBE_NETS, NOT_NETS, SHAPE_FACTS, SHAPE_POINTS, SOLID_FACTS, TRIANGLE_BY_ANGLES, angleKind, cornerAngle, cubesIn, foldCube, gridPerimeter, topView, type PlaneShape } from '../src/core/game/templates/geo.ts';

test('a cube has eleven nets, and the other 24 figures of six squares do not fold', () => {
  assert.equal(CUBE_NETS.length, 11);
  assert.equal(NOT_NETS.length, 24);
  // The cross folds; a row of six does not.
  assert.ok(foldCube([[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2]]));
  assert.equal(foldCube([[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0]]), null);
});

test('every figure is drawn as it is said to be: its sides, its right angles, its equal sides', () => {
  for (const [shape, facts] of Object.entries(SHAPE_FACTS) as [PlaneShape, (typeof SHAPE_FACTS)[PlaneShape]][]) {
    const points = SHAPE_POINTS[shape];
    if (facts.round) continue;
    assert.equal(points.length, facts.sides, shape);
    const len = (i: number) => Math.hypot(points[(i + 1) % points.length][0] - points[i][0], points[(i + 1) % points.length][1] - points[i][1]);
    for (const group of facts.equal) for (const i of group) assert.ok(Math.abs(len(i) - len(group[0])) < 1.5, `${shape}: side ${i} is not equal to side ${group[0]}`);
    points.forEach((_, i) => {
      if (shape === 'star') return;
      assert.equal(facts.right.includes(i), angleKind(cornerAngle(points, i)) === 'right', `${shape}: corner ${i} is ${cornerAngle(points, i).toFixed(1)}°`);
    });
  }
  // A triangle's kind by its angles is the one its corners make.
  for (const [shape, kind] of Object.entries(TRIANGLE_BY_ANGLES) as [PlaneShape, string][]) {
    const kinds = SHAPE_POINTS[shape].map((_, i) => angleKind(cornerAngle(SHAPE_POINTS[shape], i)));
    const made = kinds.includes('right') ? 'right' : kinds.includes('obtuse') ? 'obtuse' : 'acute';
    assert.equal(made, kind, shape);
  }
});

test('solids, buildings of cubes and fences count right', () => {
  for (const s of Object.values(SOLID_FACTS)) if (s.flat) assert.equal(s.faces + s.vertices - s.edges, 2);
  assert.equal(cubesIn([[2, 1], [3, 0]]), 6);
  assert.deepEqual(topView([[2, 1], [3, 0]]), [0, 1, 2]);
  assert.equal(gridPerimeter([0, 1, 5, 6], 5), 8);
  assert.equal(gridPerimeter([0, 1, 2], 5), 8);
});
