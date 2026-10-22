import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PACK } from '../src/games/math/content/mixed.ts';
import { leftToRight, needsOrder, parseExpr, solveExpr, withoutBrackets } from '../src/games/math/arithmetic/expr.ts';
import { evaluate, parseSum, parseTerm, ratio, same } from '../src/games/math/arithmetic/number.ts';

test('«Усний рахунок» has the longest path: levels of every group, with lines of brackets at its end', () => {
  assert.equal(PACK.steps, 240);
  assert.equal(PACK.levels.length, 240);
  assert.ok(PACK.levels.every((l) => l.new.length === 5 && l.side.length === 5));
  assert.equal(PACK.intros[0], 1);
  assert.ok(PACK.levels.slice(200).some((l) => l.cat === 'expr-brackets'), 'brackets are on the path');
  assert.ok(PACK.levels.slice(200).some((l) => l.cat === 'expr-nested'), 'brackets in brackets are on the path');
  assert.ok(PACK.levels.some((l) => l.cat === 'mix-neg-An'), 'negative numbers are marked as such');
});

test('every line is worked out exactly the way the pack says, and each is asked once', () => {
  const seen = new Set<string>();
  for (const [index, level] of PACK.levels.entries()) {
    for (const raw of [...level.new, ...level.side]) {
      const [expr, answer] = raw.split('|');
      assert.ok(!seen.has(expr), `level ${index + 1}: «${expr}» is asked twice`);
      seen.add(expr);
      const pieces = parseExpr(expr);
      const want = parseTerm(answer).q;
      if (needsOrder(pieces)) {
        const solved = solveExpr(pieces);
        assert.ok(solved, `level ${index + 1}: «${expr}» cannot be worked out`);
        assert.ok(same(solved.answer.q, want), `level ${index + 1}: «${expr}» is ${solved.answer.q.n}/${solved.answer.q.d}, the pack says ${answer}`);
        assert.ok(solved.steps.length >= 2, `level ${index + 1}: «${expr}» has fewer than two steps`);
      } else {
        assert.ok(same(evaluate(parseSum(expr)), want), `level ${index + 1}: «${expr}» is not ${answer}`);
      }
    }
  }
});

test('the rules of order: brackets first, then × ÷, then + −; the slips of a child who skips them are other numbers', () => {
  const line = parseExpr('( 2 + 3 ) * 4');
  assert.deepEqual(solveExpr(line)?.answer.q, ratio(20));
  assert.deepEqual(leftToRight(line), ratio(20));
  assert.deepEqual(withoutBrackets(line), ratio(14));
  const order = parseExpr('2 + 3 * 4');
  assert.deepEqual(solveExpr(order)?.answer.q, ratio(14));
  assert.deepEqual(leftToRight(order), ratio(20));
  const nested = parseExpr('( ( 2 + 3 ) * 4 - 5 ) / 5');
  assert.deepEqual(solveExpr(nested)?.answer.q, ratio(3));
  assert.deepEqual(solveExpr(nested)?.steps.map((s) => s.result.q.n), [5, 20, 15, 3]);
  const negative = parseExpr('( -8 - -4 ) / 2');
  assert.deepEqual(solveExpr(negative)?.answer.q, ratio(-2));
  const fractions = parseExpr('( 2/5 + 1/5 ) * 4');
  assert.deepEqual(solveExpr(fractions)?.answer.q, ratio(12, 5));
  assert.equal(solveExpr(parseExpr('4 / ( 3 - 3 )')), null, 'a share by nothing is no line');
  assert.equal(needsOrder(parseExpr('10 + 63 - 60')), false);
  assert.equal(needsOrder(parseExpr('5 * 8 / 5')), false);
  assert.equal(needsOrder(parseExpr('16 + 6 / 3')), true);
});
