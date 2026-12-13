// Збирання рівнів: для кожного рівня вибираються 5 нових і 5 бічних завдань за БАЛОМ СКЛАДНОСТІ.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as L from './lib.mjs';
import { ASBLOCKS, MULBLOCKS, DIVBLOCKS, EBLOCKS, ORDER } from './blocks.mjs';

export const OUT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SUBOVR = { c2: { sumcls: undefined, reduce: 'yes', dmax: 16 } };
const NEGGROUP = new Set(['An', 'Bn', 'Cn', 'Dn']);
export const SYM = { add: '+', sub: L.MINUS, mul: '×', div: '÷' };
/** Стеля складності: вищі завдання в гру не потрапляють (напр. 2 584 ÷ 136 = 8,4 — задалеке для «в голові»). */
export const CAP = { add: 10, sub: 10, mul: 7, div: 7, E: 14 };
/** Стеля росте на 1 бал за кожне число понад два (ланцюжок із п’яти чисел неминуче складніший за пару). */
export const capFor = (pg, n, R) => R?.maxScore ?? CAP[pg] + (pg === 'E' ? 0 : Math.max(0, n - 2));
const POOL_MAX = 220, POOL_TRIES = 2500;

function expand(blocks, game) {
  const levels = [];
  let n = 1;
  for (const b of blocks) {
    for (let i = 0; i < b.lv; i++) levels.push({ n: n++, g: b.g, block: b, i, L: b.lv, R: { ...b.R, ...(game === 'sub' ? SUBOVR[b.id] : {}) } });
  }
  return levels;
}
export const LEVELS = { add: expand(ASBLOCKS, 'add'), sub: expand(ASBLOCKS, 'sub'), mul: expand(MULBLOCKS, 'mul'), div: expand(DIVBLOCKS, 'div') };
export const ELEVELS = expand(EBLOCKS, 'mixed');

const nOf = (R) => [R.nmin ?? 2, R.nmax ?? 2];
const keyOf = (game, text) => `${game}:${text.replace(/[\s\u00a0]/g, '')}`;
const hash = (s) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const prog = (i, Lc) => (Lc > 1 ? i / (Lc - 1) : 0);

function checkTask(t, neg) {
  const a = L.evalText(t.text), b = L.evalText(t.ans);
  if (!(Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a)))) throw new Error(`mismatch ${t.text} = ${t.ans} (${a} vs ${b})`);
  if (/,\d{5,}/.test(t.text) || /,\d{5,}/.test(t.ans)) throw new Error('>4 знаків: ' + t.text);
  if (!neg && (t.ans.includes(L.MINUS) || t.text.includes('(' + L.MINUS))) throw new Error('від’ємне у додатній групі: ' + t.text + ' = ' + t.ans);
}

/** Одне завдання за рецептом блоку (pg — «чия» генерація: add/sub/mul/div або E). */
function genCand(pg, Lv, n, force, r) {
  if (pg === 'E') {
    const x = L.genExpr(Lv.R, r, Lv.i, Lv.L, 0, force);
    return { text: x.text, ans: L.fmtAns(x.val, x.ansKind), expr: x.compact, answer: x.compactAns, n: (x.text.match(/\d+(?:,\d+)?(?: \d+\/\d+|\/\d+)?/g) ?? []).length, kind: x.kind, pat: x.pat, score: x.score };
  }
  const one = pg === 'add' || pg === 'sub' ? L.genAS(pg, Lv.R, n, r, force) : L.genMD(pg, Lv.R, n, r, Lv.i, Lv.L, force);
  const value = L.evalTerms(one.terms, one.ops);
  return {
    text: L.exprOf(one.terms, one.ops),
    ans: L.fmtAns(value, one.ansKind),
    // як пак записує завдання для гри (`scripts/arithmetic.mjs`)
    expr: L.compactExpr(one.terms, one.ops),
    answer: L.compactAnswer(value, one.ansKind),
    n: one.terms.length,
    kind: one.kind,
    pat: one.pat,
    score: one.score,
  };
}

function pickForce(pg, Lv, n, r, slot) {
  const R = Lv.R;
  if (pg === 'E') return { kind: L.pick(r, R.forms), pat: R.sub === 'altdf' ? (slot % 2 === 0 ? 'dec' : 'frac') : R.sub ?? null };
  if (pg === 'add' || pg === 'sub') return { pat: R.neg ? (n === 2 ? L.pick(r, pg === 'add' ? R.pat : R.patSub ?? R.pat) : 'any') : null };
  return { kind: R.kinds ? L.pick(r, R.kinds) : R.kind, pat: R.neg ? (n === 2 ? L.pick(r, R.pat) : 'any') : null };
}

const POOLS = new Map();
/** Усі «однакові за видом» кандидати блоку, відсортовані за складністю. */
function poolFor(pg, Lv, n, force) {
  const key = [pg, Lv.block.id, pg === 'sub' ? 's' : '', n, force.kind ?? '', force.pat ?? ''].join('|');
  if (POOLS.has(key)) return POOLS.get(key);
  const r = L.rng(hash(key));
  const seen = new Set(), list = [];
  let fails = 0;
  for (let t = 0; t < POOL_TRIES && list.length < POOL_MAX && fails < 6; t++) {
    try {
      const c = genCand(pg, { ...Lv, i: L.ri(r, 0, Lv.L - 1) }, n, force, r);
      fails = 0;
      const k = keyOf(pg, c.text);
      if (seen.has(k) || c.score > capFor(pg, c.n, Lv.R)) continue;
      seen.add(k);
      list.push(c);
    } catch { fails++; }
  }
  list.sort((a, b) => a.score - b.score || (a.text < b.text ? -1 : 1));
  POOLS.set(key, list);
  return list;
}

function choose(pool, q, seen, gameKey, skip, accept) {
  const N = pool.length;
  if (!N) return null;
  const c = Math.min(N - 1, Math.max(0, Math.round(q * (N - 1))));
  for (let d = 0; d < N; d++) {
    for (const idx of d === 0 ? [c] : [c - d, c + d]) {
      if (idx < 0 || idx >= N) continue;
      const t = pool[idx];
      const k = keyOf(gameKey, t.text);
      if (!seen.has(k) && k !== skip && (!accept || accept(t))) return { t, idx };
    }
  }
  return null;
}

/**
 * 5 нових + 5 бічних. slots: [{pg, Lv, n}]. Складність нових росте з номером рівня в блоці, а в межах рівня — зі слотом.
 * accept(t) — яке завдання гра може взяти (ваги: без відповіді 0); без нього — будь-яке.
 */
export function fillLevel(gameKey, slots, r, seen, levelN, accept) {
  const news = [], sides = [], picks = [];
  const record = (t, list, s) => { checkTask(t, NEGGROUP.has(s.Lv.g) || s.Lv.g === 'E'); seen.add(keyOf(gameKey, t.text)); list.push(t); };
  slots.forEach((s, k) => {
    const force = pickForce(s.pg, s.Lv, s.n, r, k);
    const pool = poolFor(s.pg, s.Lv, s.n, force);
    const q = clamp01(prog(s.Lv.i, s.Lv.L) * 0.7 + (k / 4) * 0.3 + (r() - 0.5) * 0.08);
    let got = choose(pool, q, seen, gameKey, undefined, accept);
    if (!got) {
      for (let tries = 0; tries < 600 && !got; tries++) {
        const c = genCand(s.pg, s.Lv, s.n, force, r);
        if (c.score <= capFor(s.pg, c.n, s.Lv.R) && !seen.has(keyOf(gameKey, c.text)) && (!accept || accept(c))) got = { t: c, idx: -1 };
      }
    }
    if (!got) throw new Error(`немає унікального завдання: ${gameKey} рівень ${levelN} (${s.Lv.block.id}) слот ${k}`);
    record({ ...got.t, op: s.pg }, news, s);
    picks.push({ pool, idx: got.idx, force });
  });
  slots.forEach((s, k) => {
    const { pool, idx, force } = picks[k];
    const newKey = keyOf(gameKey, news[k].text);
    // бічне — той самий вид і найближчий за балом (різниця не більше 1,5), але інші числа
    let got = null;
    for (const tol of [1.5, 2.5, 4, Infinity]) {
      let bestDiff = tol + 1e-9;
      for (let j = 0; j < pool.length; j++) {
        const t = pool[j];
        const key = keyOf(gameKey, t.text);
        const diff = Math.abs(t.score - news[k].score) + r() * 0.05;
        if (key === newKey || seen.has(key) || diff > bestDiff || (accept && !accept(t))) continue;
        bestDiff = diff;
        got = { t, idx: j };
      }
      if (got) break;
    }
    if (!got) {
      for (let tries = 0; tries < 600 && !got; tries++) {
        const c = genCand(s.pg, s.Lv, s.n, force, r);
        if (c.score <= capFor(s.pg, c.n, s.Lv.R) && Math.abs(c.score - news[k].score) <= 1.5 && !seen.has(keyOf(gameKey, c.text)) && keyOf(gameKey, c.text) !== newKey && (!accept || accept(c))) got = { t: c };
      }
    }
    if (!got) throw new Error(`немає бічного завдання: ${gameKey} рівень ${levelN} (${s.Lv.block.id}) слот ${k}`);
    record({ ...got.t, op: s.pg }, sides, s);
  });
  return { news, sides };
}

export function buildSimple(game) {
  const r = L.rng(hash(game));
  const seen = new Set();
  return LEVELS[game].map((Lv) => {
    const [a, b] = nOf(Lv.R);
    const ns = L.ladder(Lv.i, Lv.L, a, b);
    const { news, sides } = fillLevel(game, ns.map((n) => ({ pg: game, Lv, n })), r, seen, Lv.n);
    return { Lv, ns, news, sides };
  });
}

// ---------- Усний рахунок ----------
const GROUP_LEN = {};
for (const g of ORDER) GROUP_LEN[g] = LEVELS.add.filter((l) => l.g === g).length;
export const MIXED_GROUPS = [...ORDER.map((g) => [g, GROUP_LEN[g]]), ['E', ELEVELS.length]];

/** Рівні «Усного рахунку». Інші ігри з тими самими рівнями («Математичні ваги») беруть свій seed, ключ і фільтр. */
export function buildMixed(seed = 777, gameKey = 'mixed', accept, maxTerms = Infinity) {
  const r = L.rng(seed);
  const seen = new Set();
  const out = [];
  let n = 1;
  for (const [g, len] of MIXED_GROUPS) {
    for (let j = 0; j < len; j++) {
      const lv = n++;
      if (g === 'E') {
        const Lv = { ...ELEVELS[j], n: lv, g: 'E' };
        const { news, sides } = fillLevel(gameKey, Array.from({ length: 5 }, () => ({ pg: 'E', Lv, n: Math.min(maxTerms, 3) })), r, seen, lv, accept);
        out.push({ Lv, ns: [3, 3, 3, 3, 3], news, sides, ops: null, map: null });
        continue;
      }
      const extra = ['add', 'sub', 'mul', 'div'][(lv - 1) % 4];
      const ops = L.shuffle(r, ['add', 'sub', 'mul', 'div', extra]);
      const map = {};
      for (const op of ['add', 'sub', 'mul', 'div']) {
        const list = LEVELS[op].filter((l) => l.g === g);
        map[op] = list[Math.min(list.length - 1, Math.floor((j * list.length) / len))];
      }
      const nsAll = {};
      for (const op of Object.keys(map)) nsAll[op] = L.ladder(map[op].i, map[op].L, ...nOf(map[op].R));
      const slots = ops.map((op, k) => ({ pg: op, Lv: map[op], n: Math.min(maxTerms, nsAll[op][k]) }));
      const Lv = { n: lv, g, i: j, L: len, R: {}, block: { id: 'mix' } };
      const { news, sides } = fillLevel(gameKey, slots, r, seen, lv, accept);
      out.push({ Lv, ns: slots.map((s) => s.n), news, sides, ops, map });
    }
  }
  return out;
}

export { NEGGROUP };
