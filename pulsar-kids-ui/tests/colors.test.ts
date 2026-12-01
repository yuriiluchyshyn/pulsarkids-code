import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { cssVarOf, PULSAR, type PulsarColor } from '../src/colors.ts';

const css = readFileSync(new URL('../src/styles/night-sky.css', import.meta.url), 'utf8');
const vars = new Map([...css.matchAll(/(--pulsar-[a-z0-9-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));

test('every colour of PULSAR is the same CSS variable in night-sky.css', () => {
  for (const name of Object.keys(PULSAR) as PulsarColor[]) assert.equal(vars.get(cssVarOf(name)), PULSAR[name], cssVarOf(name));
});

test('night-sky.css has no colour PULSAR lacks', () => {
  const known = new Set((Object.keys(PULSAR) as PulsarColor[]).map(cssVarOf));
  for (const name of vars.keys()) assert.ok(known.has(name), name);
});
