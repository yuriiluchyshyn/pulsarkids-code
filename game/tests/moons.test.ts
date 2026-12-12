import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { MOONS, moonsOf } from '../src/core/child/world/moons.ts';

test('every moon is told in uk, en and pl, with the same number of facts', () => {
  for (const m of MOONS) {
    const counts = (['uk', 'en', 'pl'] as const).map((l) => {
      const w = m.words[l];
      assert.ok(w.name && w.of, `${m.id} ${l}: name and planet`);
      assert.ok(w.facts.every((f) => f.trim().length > 0), `${m.id} ${l}: empty fact`);
      return w.facts.length;
    });
    assert.ok(counts[0] > 0 && counts.every((c) => c === counts[0]), `${m.id}: facts ${counts}`);
  }
});

test('every moon has its picture, and Venus and Mercury have none', () => {
  for (const m of MOONS) assert.ok(existsSync(new URL(`../public/world/moons/${m.id}.webp`, import.meta.url)), m.id);
  assert.equal(moonsOf('venus').length, 0);
  assert.equal(moonsOf('mercury').length, 0);
  assert.equal(moonsOf('jupiter').length, 4);
});
