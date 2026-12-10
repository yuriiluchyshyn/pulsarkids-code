import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { planetProblems } from '../src/core/app/hub/planetConfig.ts';

// src/core/app/hub/planets/README.md, docs/architecture/hub-scene.md.

const dir = new URL('../src/core/app/hub/planets/', import.meta.url);
const files = Object.fromEntries(
  readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .map((f) => [f, JSON.parse(readFileSync(new URL(f, dir), 'utf8'))]),
);
const galaxyIds = [...readFileSync(new URL('../src/core/game/galaxies.ts', import.meta.url), 'utf8').matchAll(/\{ id: '([a-z]+)'/g)].map((m) => m[1]);

test('every planet file is right: its galaxy exists, its order is its own', () => {
  assert.ok(Object.keys(files).length > 0);
  assert.deepEqual(planetProblems(files, galaxyIds), []);
});

test("every planet's picture is in public/", () => {
  for (const [name, p] of Object.entries(files) as Array<[string, { images: Record<string, string> }]>) {
    for (const path of Object.values(p.images)) assert.ok(existsSync(new URL(`../public/${path}`, import.meta.url)), `${name}: ${path}`);
  }
});

const TEXTS = { uk: 'а', en: 'a', pl: 'a' };

test('the check catches a planet without a galaxy and a taken order', () => {
  const problems = planetProblems(
    {
      'math.json': { galaxy: 'math', order: 1, name: TEXTS, say: TEXTS, onSelect: 'adventures', images: {}, scale: 1, visible: true },
      'moon.json': { galaxy: 'moon', order: 1, name: { uk: 'Місяць' }, say: TEXTS, onSelect: 'moon', images: {}, scale: 1, visible: true },
    },
    ['math'],
  );
  assert.ok(problems.some((p) => p.includes('no galaxy «moon»')));
  assert.ok(problems.some((p) => p.includes('order 1 is taken')));
  assert.ok(problems.some((p) => p.includes('name.en is a text')));
  assert.ok(problems.some((p) => p.includes('onSelect is')));
  assert.equal(problems.filter((p) => p.startsWith('math.json')).length, 0);
});
