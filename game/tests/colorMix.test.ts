import assert from 'node:assert/strict';
import { test } from 'node:test';
import { deltaE, directionTo, isMixed, MAX_DROPS, mixColor, MIX_ACCEPT, MixSlips, sameRatio } from '../src/core/game/templates/colorMix.ts';
import { TUBES } from '../src/games/art/content/data.ts';
import { TASKS } from '../src/games/art/content/mixer.ts';

const goalOf = (t: (typeof TASKS)[number]) => ({ recipe: t.recipe, color: t.hex, glitter: (t.glitter ?? null) as never });
const times = (recipe: Record<string, number>, k: number) => Object.fromEntries(Object.entries(recipe).map(([id, n]) => [id, n * k]));

test('colour mixer: every recipe mixes to exactly its sample', () => {
  for (const t of TASKS) assert.equal(mixColor(t.recipe, TUBES), t.hex, t.id);
});

test('colour mixer: one paint is its own colour, paints mix like pigments', () => {
  assert.equal(mixColor({}, TUBES), null);
  assert.equal(mixColor({ red: 3 }, TUBES), TUBES.red);
  // Yellow and blue give green, not the grey of an RGB average.
  const green = mixColor({ yellow: 1, blue: 1 }, TUBES)!;
  assert.ok(deltaE(green, '#808080') > 0.1);
});

test('colour mixer: the ready tubes are the very mixes the child made', () => {
  assert.equal(mixColor({ yellow: 1, blue: 1 }, TUBES), TUBES.green);
  assert.equal(mixColor({ yellow: 2, red: 1 }, TUBES), TUBES.orange);
  assert.equal(mixColor({ red: 1, blue: 1, white: 1 }, TUBES), TUBES.violet);
  assert.equal(mixColor({ black: 2, red: 1, yellow: 1 }, TUBES), TUBES.brown);
});

test('colour mixer: a multiple of the recipe is right, a drop short is not, another glitter is not', () => {
  assert.equal(sameRatio({ red: 1, white: 3 }, { red: 2, white: 6 }), true);
  assert.equal(sameRatio({ red: 1, white: 3 }, { red: 1, white: 2 }), false);
  assert.equal(sameRatio({ red: 1, white: 3 }, { red: 1, white: 3, blue: 1 }), false);
  for (const t of TASKS) {
    const goal = goalOf(t);
    const glitter = goal.glitter;
    assert.equal(isMixed({ drops: t.recipe, glitter }, goal, TUBES), true, t.id);
    const sum = Object.values(t.recipe).reduce((a, b) => a + b, 0);
    if (sum * 2 <= MAX_DROPS) assert.equal(isMixed({ drops: times(t.recipe, 2), glitter }, goal, TUBES), true, `${t.id} ×2`);
    const other = glitter ? null : 'gold';
    assert.equal(isMixed({ drops: t.recipe, glitter: other }, goal, TUBES), false, `${t.id} glitter`);
    // A drop short of a long recipe (7–8 drops of nearly white) may still be the same colour to the eye — and is taken.
    if (sum > 6) continue;
    for (const [tube, n] of Object.entries(t.recipe)) {
      if (Object.keys(t.recipe).length === 1) continue;
      const short = { ...t.recipe, [tube]: n - 1 };
      if (short[tube] === 0) delete short[tube];
      assert.equal(isMixed({ drops: short, glitter }, goal, TUBES), false, `${t.id} without a drop of ${tube}`);
    }
  }
});

test('colour mixer: no two colours of the game are within twice the threshold', () => {
  const plain = TASKS.filter((t) => !t.glitter);
  for (let i = 0; i < plain.length; i++) {
    for (let j = i + 1; j < plain.length; j++) {
      assert.ok(deltaE(plain[i].hex, plain[j].hex) > MIX_ACCEPT * 2 - 1e-9, `${plain[i].id} ~ ${plain[j].id}`);
    }
  }
});

test('colour mixer: the arrow of the compare hint', () => {
  assert.equal(directionTo(null, '#FF822F'), null);
  assert.equal(directionTo('#FF822F', '#FF822F'), null);
  assert.equal(directionTo('#1F3FBF', mixColor({ blue: 1, white: 2 }, TUBES)), 'lighter');
  assert.equal(directionTo('#FFD800', '#FF822F'), 'warmer');
  assert.equal(directionTo(mixColor({ yellow: 1, blue: 1 }, TUBES), mixColor({ yellow: 1, blue: 1, black: 1 }, TUBES)), 'darker');
});

test('colour mixer: slips are counted quietly, and only these', () => {
  const slips = new MixSlips({ red: 1, white: 3 });
  // A paint the recipe has not got — once for that tube.
  assert.equal(slips.dropped('blue', { blue: 1 }), true);
  assert.equal(slips.dropped('blue', { blue: 2 }), false);
  assert.equal(slips.dropped('white', { blue: 2, white: 1 }), false);
  // Recipe 4 drops: the sixth drop is a slip, then every third.
  assert.equal(slips.dropped('white', { blue: 2, white: 3 }), false);
  assert.equal(slips.dropped('white', { blue: 2, white: 4 }), true);
  assert.equal(slips.dropped('white', { blue: 2, white: 5 }), false);
  assert.equal(slips.dropped('white', { blue: 2, white: 7 }), true);
  // Pouring out a bowl that could have been it is one; a nearly empty one is not.
  assert.equal(slips.emptied({ red: 1, white: 3 }), true);
  assert.equal(slips.emptied({ red: 1 }), false);
});

test('colour mixer: what the table and shelf hold', () => {
  for (const t of TASKS) {
    for (const tube of t.tubes) assert.ok(TUBES[tube], `${t.id}: unknown tube ${tube}`);
    for (const tube of Object.keys(t.recipe)) assert.ok(t.tubes.includes(tube), `${t.id}: ${tube} is not on the table`);
    if (t.glitter) assert.ok(t.glitters.includes(t.glitter), `${t.id}: ${t.glitter} is not on the shelf`);
    assert.ok(Object.values(t.recipe).reduce((a, b) => a + b, 0) <= (t.maxDrops ?? MAX_DROPS), t.id);
  }
});
