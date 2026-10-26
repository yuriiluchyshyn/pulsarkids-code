import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PACK } from '../src/games/math/content/balance.ts';
import { parseExpr, solveExpr } from '../src/games/math/arithmetic/expr.ts';
import { parseTerm, same, value, type Ratio } from '../src/games/math/arithmetic/number.ts';
import { buildOptions } from '../src/games/math/arithmetic/options.ts';
import { compile, drawLevel } from '../src/games/math/arithmetic/pack.ts';
import { panValue, scaleTilt } from '../src/core/game/templates/validate.ts';

/** `kind|left|right|answer`, as `generators/balance.ts` reads it. */
const rows = PACK.levels.flatMap((l, i) => [...l.new, ...l.side].map((raw) => ({ level: i + 1, cat: l.cat, raw, parts: raw.split('|') })));
const weigh = (text: string): Ratio => {
  const solved = solveExpr(parseExpr(text));
  assert.ok(solved, `«${text}» cannot be worked out`);
  return solved.answer.q;
};
/** The first level each kind of task is met on (`Docs/games/not_implemented/математичні_ваги`, «Як складається рівень»). */
const OPENS = { find: 1, fill: 6, tilt: 11, both: 16 } as const;
/** The first levels of the groups of numbers: only `find` there. */
const GROUP_STARTS = [1, 51, 81, 111, 126, 156, 171, 191, 201];

test('the pack is 240 levels of five new tasks and five twins, none asked twice', () => {
  assert.equal(PACK.steps, 240);
  assert.equal(PACK.levels.length, 240);
  for (const level of PACK.levels) {
    assert.equal(level.new.length, 5);
    assert.equal(level.side.length, 5);
  }
  const keys = rows.map((r) => r.parts.slice(0, 3).join('|'));
  assert.equal(new Set(keys).size, keys.length);
});

test('every scale balances — or tips the way its answer says — worked out again from the line', () => {
  for (const { raw, parts } of rows) {
    const [kind, left, right, answer] = parts;
    const L = weigh(left);
    if (kind === 'tilt') {
      const R = weigh(right);
      const side = same(L, R) ? '=' : value(L) > value(R) ? 'L' : 'R';
      assert.equal(side, answer, raw);
      assert.equal(scaleTilt(value(L), value(R)), { L: -1, '=': 0, R: 1 }[answer], raw);
      continue;
    }
    // The weight put into the gap makes the right pan weigh what the left one does.
    const R = weigh(right.replace('?', answer));
    assert.ok(same(L, R), `${raw}: ${L.n}/${L.d} vs ${R.n}/${R.d}`);
    assert.notEqual(parseTerm(answer).q.n, 0, `${raw}: a weight of nothing`);
  }
});

test('the kinds of task come in on their levels; a new group of numbers starts with «find» only', () => {
  for (const { level, raw, parts } of rows) assert.ok(level >= OPENS[parts[0] as keyof typeof OPENS], `level ${level}: ${raw}`);
  for (const start of GROUP_STARTS) for (const raw of PACK.levels[start - 1].new) assert.ok(raw.startsWith('find|'), `level ${start}: ${raw}`);
  // From level 16 on, a level has every kind.
  for (let level = 16; level <= 240; level += 1) {
    if (GROUP_STARTS.includes(level)) continue;
    const kinds = new Set(PACK.levels[level - 1].new.map((raw) => raw.split('|')[0]));
    assert.equal(kinds.size, 4, `level ${level}: ${[...kinds].join(' ')}`);
  }
});

test('no number below zero before the balloons, nor in the groups without them', () => {
  for (const { cat, raw, parts } of rows) {
    if (cat.includes('neg')) continue;
    assert.ok(!/(^| )-\d/.test(`${parts[1]} ${parts[2]}`), raw);
    if (parts[0] !== 'tilt') assert.ok(!parts[3].startsWith('-'), raw);
  }
  assert.ok(rows.some((r) => r.level >= 51 && r.level <= 80 && r.parts[0] !== 'tilt' && r.parts[3].startsWith('-')), 'the balloons never come');
});

test('the tray has four weights and exactly one of them balances', () => {
  for (const { raw, cat, parts } of rows) {
    const [kind, left, right, answer] = parts;
    if (kind === 'tilt') continue;
    const L = weigh(left);
    const a = parseTerm(answer);
    const words = right.split(' ');
    const slot = words.length === 3 ? { op: words[1] as '+' | '-' | '*' | '/', known: value(parseTerm(words[0] === '?' ? words[2] : words[0]).q), first: words[0] === '?' } : undefined;
    // As `generators/balance.ts` lays the tray: six drawn, a zero left out, four kept.
    const drawn = buildOptions({ game: 'add', sum: { terms: [a, a], ops: ['+'] }, answer: a, negatives: cat.includes('neg'), plain: true, first: kind === 'find' ? [] : [L] }, 6);
    const slips = drawn.filter((w) => w.q.n !== 0 && !same(w.q, a.q)).slice(0, 3);
    const weights = drawn.filter((w) => same(w.q, a.q) || slips.includes(w));
    assert.equal(weights.length, 4, raw);
    assert.ok(weights.every((w) => w.q.n !== 0), `${raw}: a weight of nothing`);
    const balancing = weights.filter((w) => Math.abs(panValue(slot, value(w.q)) - value(L)) < 1e-9);
    assert.equal(balancing.length, 1, raw);
  }
});

test('the pan weighs what its line says with the weight in its gap', () => {
  assert.equal(panValue(undefined, 7), 7);
  assert.equal(panValue({ op: '+', known: 4, first: false }, 8), 12);
  assert.equal(panValue({ op: '-', known: 20, first: false }, 8), 12);
  assert.equal(panValue({ op: '-', known: 3, first: true }, 15), 12);
  assert.equal(panValue({ op: '*', known: 3, first: true }, 4), 12);
  assert.equal(panValue({ op: '/', known: 36, first: false }, 3), 12);
  assert.ok(Number.isNaN(panValue({ op: '/', known: 36, first: false }, 0)));
});

test('a level is the step’s five new tasks and five twins of the steps behind it', () => {
  const pack = compile(PACK);
  const { news, sides } = drawLevel(pack, 30, 10);
  assert.equal(news.length, 5);
  assert.equal(sides.length, 5);
  assert.ok(sides.every((r) => r.level >= 25 && r.level < 30));
});
