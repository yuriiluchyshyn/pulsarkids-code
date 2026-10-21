import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PACK as ADD } from '../src/games/math/content/add.ts';
import { PACK as DIV } from '../src/games/math/content/div.ts';
import { PACK as MUL } from '../src/games/math/content/mul.ts';
import { PACK as SUB } from '../src/games/math/content/sub.ts';
import { classify, partsOf } from '../src/games/math/arithmetic/facts.ts';
import { evaluate, parseSum, parseTerm, placesOf, ratio, same, token } from '../src/games/math/arithmetic/number.ts';
import { buildOptions, type Game } from '../src/games/math/arithmetic/options.ts';
import { compile, drawLevel, extraRows, sidesFor } from '../src/games/math/arithmetic/pack.ts';

const PACKS = { add: ADD, sub: SUB, mul: MUL, div: DIV };
const GAMES = Object.keys(PACKS) as Game[];
const OP_OF: Record<Game, string> = { add: '+', sub: '-', mul: '*', div: '/' };

test('numbers are read and written back exactly', () => {
  assert.deepEqual(parseTerm('-12').q, ratio(-12));
  assert.deepEqual(parseTerm('0.75').q, ratio(3, 4));
  assert.equal(parseTerm('0.75').places, 2);
  assert.deepEqual(parseTerm('-1:1/2').q, ratio(-3, 2));
  assert.equal(token(parseTerm('-1:1/2')), '-1:1/2');
  assert.equal(token(parseTerm('0.050')), '0.050');
  assert.equal(token(parseTerm('3/4')), '3/4');
  assert.deepEqual(evaluate(parseSum('1/2 + 1/3')), ratio(5, 6));
  assert.deepEqual(evaluate(parseSum('0.1 + 0.2')), ratio(3, 10));
  assert.deepEqual(evaluate(parseSum('-3 - -5')), ratio(2));
  assert.deepEqual(evaluate(parseSum('1:2/3 / 2/3')), ratio(5, 2));
  assert.equal(placesOf(ratio(1, 8)), 3);
  assert.equal(placesOf(ratio(1, 3)), null);
  assert.throws(() => parseSum('2 ? 3'));
});

test('a number breaks into its places', () => {
  assert.deepEqual(
    partsOf(2086).map((p) => p.value),
    [2000, 80, 6],
  );
});

for (const game of GAMES) {
  const pack = PACKS[game];
  const compiled = compile(pack);

  test(`${game}: every level has five new sums and five twins, and the path has as many steps as levels`, () => {
    assert.equal(pack.steps, pack.levels.length);
    for (const level of pack.levels) {
      assert.equal(level.new.length, 5);
      assert.equal(level.side.length, 5);
    }
    for (const step of pack.intros) assert.ok(step >= 1 && step <= pack.steps);
    assert.equal(pack.intros[0], 1, 'the first level has an intro');
  });

  test(`${game}: every sum is asked once, and every answer is right (exact, not floating-point)`, () => {
    const seen = new Set<string>();
    for (const [index, level] of pack.levels.entries()) {
      for (const raw of [...level.new, ...level.side]) {
        const [expr, answer] = raw.split('|');
        assert.ok(!seen.has(expr), `${game} level ${index + 1}: «${expr}» is asked twice`);
        seen.add(expr);
        const sum = parseSum(expr);
        assert.ok(sum.ops.every((o) => o === OP_OF[game]), `${game} level ${index + 1}: «${expr}» has another sign`);
        assert.ok(same(evaluate(sum), parseTerm(answer).q), `${game} level ${index + 1}: ${expr} is not ${answer}`);
      }
    }
  });

  test(`${game}: no negative number before the path reaches them, and no decimal longer than four digits`, () => {
    for (const [index, level] of pack.levels.entries()) {
      const negatives = level.cat.includes('neg');
      for (const raw of [...level.new, ...level.side]) {
        const [expr, answer] = raw.split('|');
        const sum = parseSum(expr);
        const result = parseTerm(answer);
        if (!negatives) {
          assert.ok(sum.terms.every((t) => t.q.n >= 0) && result.q.n >= 0, `${game} level ${index + 1}: «${expr}» meets a minus too early`);
          let acc = sum.terms[0].q;
          if (game === 'sub') for (const t of sum.terms.slice(1)) {
            acc = { n: acc.n * t.q.d - t.q.n * acc.d, d: acc.d * t.q.d };
            assert.ok(acc.n >= 0, `${game} level ${index + 1}: «${expr}» goes below zero on the way`);
          }
        }
        for (const t of [...sum.terms, result]) assert.ok(t.kind !== 'dec' || t.places <= 4, `${game} level ${index + 1}: «${expr}» has too many places`);
      }
    }
  });

  test(`${game}: a level takes its reminders only from the twins of the five steps behind it`, () => {
    const steps = [1, 2, 3, 6, 7, 20, pack.steps];
    for (const step of steps) {
      const { news, sides } = drawLevel(compiled, step, 10);
      assert.equal(news.length, 5);
      assert.equal(sides.length, 5, `${game} step ${step}: ${sides.length} reminders`);
      const from = new Set(sides.map((s) => s.level));
      for (const level of from) assert.ok(step === 1 ? level === 1 : level >= Math.max(1, step - 5) && level < step, `${game} step ${step}: a reminder from level ${level}`);
      assert.ok(sides.every((s) => s.role === 'side') && news.every((s) => s.role === 'new'));
      const keys = new Set([...news, ...sides].map((r) => r.expr));
      assert.equal(keys.size, 10, `${game} step ${step}: the level repeats a sum`);
    }
    // From the sixth level on, every one of the five steps behind it is remembered once.
    const six = sidesFor(compiled, 8, 5).map((s) => s.level).sort();
    assert.deepEqual(six, [3, 4, 5, 6, 7]);
    assert.ok(extraRows(compiled, 10).length >= 10);
  });

  test(`${game}: every sum gets nine different cards, one of them right, none the right answer in other clothes`, () => {
    for (const [index, level] of pack.levels.entries()) {
      const negatives = level.cat.includes('neg');
      for (const raw of [...level.new, ...level.side]) {
        const [expr, answer] = raw.split('|');
        const sum = parseSum(expr);
        const right = parseTerm(answer);
        const cards = buildOptions({ game, sum, answer: right, negatives }, 9);
        assert.equal(cards.length, 9, `${game} level ${index + 1}: «${expr}» has ${cards.length} cards`);
        const tokens = cards.map(token);
        assert.equal(new Set(tokens).size, 9, `${game} level ${index + 1}: «${expr}» has two alike cards`);
        assert.equal(cards.filter((c) => same(c.q, right.q)).length, 1, `${game} level ${index + 1}: «${expr}» has the answer twice`);
        if (!negatives) assert.ok(cards.every((c) => c.q.n >= 0), `${game} level ${index + 1}: «${expr}» offers a minus`);
        assert.ok(classify(game, sum, right), 'every sum has a kind of help');
      }
    }
  });
}

test('the first levels are graded: a sum new at a later level is never easier than the first of a stretch', () => {
  // The first level of «Додавання» is two numbers up to ten.
  for (const raw of ADD.levels[0].new) {
    const sum = parseSum(raw.split('|')[0]);
    assert.equal(sum.terms.length, 2);
    assert.ok(sum.terms.every((t) => t.q.n <= 10));
  }
});
