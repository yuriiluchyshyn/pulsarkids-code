// Генератор прикладів для плану рівнів арифметики. Усі відповіді рахуються точними дробами.
export const MINUS = '−';
export const NBSP = '\u00a0';

export const rng = (seed) => {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
export const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
export const pick = (r, a) => a[Math.floor(r() * a.length)];
export const shuffle = (r, a) => {
  const x = [...a];
  for (let i = x.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [x[i], x[j]] = [x[j], x[i]];
  }
  return x;
};

// ---------- раціональні числа ----------
export const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
export const Q = (n, d = 1) => {
  if (d < 0) { n = -n; d = -d; }
  const g = gcd(n, d) || 1;
  return { n: n / g, d: d / g };
};
export const qadd = (a, b) => Q(a.n * b.d + b.n * a.d, a.d * b.d);
export const qsub = (a, b) => Q(a.n * b.d - b.n * a.d, a.d * b.d);
export const qmul = (a, b) => Q(a.n * b.n, a.d * b.d);
export const qdiv = (a, b) => Q(a.n * b.d, a.d * b.n);
export const qneg = (a) => Q(-a.n, a.d);
export const qcmp = (a, b) => a.n * b.d - b.n * a.d;
export const qval = (a) => a.n / a.d;
export const qabs = (a) => Q(Math.abs(a.n), a.d);

// ---------- доданки ----------
export const T = {
  int: (v) => ({ q: Q(v), kind: 'int' }),
  dec: (q, p) => ({ q, kind: 'dec', p }),
  frac: (q) => ({ q, kind: 'frac' }),
  mixed: (q) => ({ q, kind: 'mixed' }),
};
export const withSign = (t, s) => ({ ...t, q: s < 0 ? qneg(t.q) : t.q });

export const decP = (q) => {
  for (let p = 0; p <= 4; p++) if ((q.n * 10 ** p) % q.d === 0) return p;
  return null;
};

const digits = (n) => String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);

export function fmtTerm(t) {
  const { q } = t;
  const s = q.n < 0 ? MINUS : '';
  const n = Math.abs(q.n);
  const d = q.d;
  if (q.d === 1) return s + digits(n);
  if (t.kind === 'dec') {
    const p = t.p ?? decP(q);
    const scaled = Math.round((n * 10 ** p) / d);
    const ip = Math.floor(scaled / 10 ** p);
    const fp = String(scaled % 10 ** p).padStart(p, '0');
    return s + digits(ip) + (p ? ',' + fp : '');
  }
  if (t.kind === 'mixed') return s + Math.floor(n / d) + ' ' + (n % d) + '/' + d;
  return s + n + '/' + d;
}

export function fmtAns(q, ansKind) {
  if (q.d === 1) return (q.n < 0 ? MINUS : '') + digits(q.n);
  if (ansKind === 'int') throw new Error('not integer');
  if (ansKind === 'dec') {
    const p = decP(q);
    if (p === null) throw new Error('not a short decimal');
    return fmtTerm({ q, kind: 'dec', p });
  }
  return fmtTerm({ q, kind: Math.abs(q.n) > q.d ? 'mixed' : 'frac' });
}

export function exprOf(terms, ops) {
  return terms
    .map((t, i) => {
      const s = fmtTerm(t);
      const wrapped = i > 0 && t.q.n < 0 ? `(${s})` : s;
      return i === 0 ? wrapped : `${ops[i - 1]} ${wrapped}`;
    })
    .join(' ');
}

// Незалежна перевірка: розбираємо ТЕКСТ і обчислюємо як звичайні числа JS.
export function toJS(str) {
  let s = str.replaceAll(NBSP, '').replaceAll(MINUS, '-').replaceAll('×', '*').replaceAll('÷', '/').replace(/(\d),(\d)/g, '$1.$2');
  s = s.replace(/(\d+)\/(\d+)/g, '($1/$2)');
  s = s.replace(/(\d+) \((\d+\/\d+)\)/g, '($1+$2)');
  s = s.replace(/-\((\d+)\+/g, '-($1+');
  return s;
}
export const evalText = (str) => Function(`"use strict"; return (${toJS(str)});`)();

// ---------- цілі ----------
const nd = (n) => String(n).length;
export function sampInt(r, lo, hi, round = 9) {
  for (let k = 0; k < 80; k++) {
    const len = ri(r, nd(lo), nd(hi));
    const m = Math.min(round, len);
    const v = ri(r, 10 ** (m - 1), 10 ** m - 1) * 10 ** (len - m);
    if (v >= lo && v <= hi) return v;
  }
  return ri(r, lo, hi);
}
const carryAdd = (a, b) => { while (a > 0 || b > 0) { if ((a % 10) + (b % 10) >= 10) return true; a = Math.floor(a / 10); b = Math.floor(b / 10); } return false; };
const borrow = (a, b) => { while (b > 0) { if (a % 10 < b % 10) return true; a = Math.floor(a / 10); b = Math.floor(b / 10); } return false; };

// ---------- десяткові ----------
function decT(r, p, ihi, nice) {
  for (;;) {
    const ip = ri(r, 0, ihi);
    const f = ri(r, 1, 10 ** p - 1);
    if (f % 10 === 0) continue;
    if (nice && p >= 3 && f % 10 !== 5) continue;
    if (nice && p === 2 && f % 5 !== 0) continue;
    return T.dec(Q(ip * 10 ** p + f, 10 ** p), p);
  }
}
function decMags(r, R, n) {
  const ps = Array.from({ length: n }, () => (R.mixP ? ri(r, 1, R.p) : R.p));
  if (R.mixP) ps[ri(r, 0, n - 1)] = R.p;
  const wi = R.whole ? ri(r, 0, n - 1) : -1;
  return ps.map((p, i) => (i === wi ? T.int(ri(r, 1, Math.max(1, R.ihi))) : decT(r, p, R.ihi, R.nice)));
}

// ---------- дроби ----------
const COPRIME = [[2, 3], [2, 5], [3, 4], [3, 5], [4, 5], [2, 7], [3, 7], [5, 6], [4, 7], [3, 8]];
export function pickNum(r, d) { for (;;) { const n = ri(r, 1, d - 1); if (gcd(n, d) === 1) return n; } }
export const properFrac = (r, dmax) => { const d = ri(r, 2, dmax); return Q(pickNum(r, d), d); };
function denPlan(r, R, n) {
  if (R.den === 'same') { const d = ri(r, 3, R.dmax ?? 10); return Array(n).fill(d); }
  if (R.den === 'multiple') {
    const b = pick(r, [2, 3, 4, 5]);
    const pool = [b, 2 * b, 3 * b, 4 * b].filter((x) => x <= 12);
    for (;;) { const a = Array.from({ length: n }, () => pick(r, pool)); if (new Set(a).size > 1) return a; }
  }
  const pair = pick(r, COPRIME);
  for (;;) { const a = Array.from({ length: n }, () => pick(r, pair)); if (new Set(a).size > 1) return a; }
}
function fracMags(r, R, n) {
  const dens = denPlan(r, R, n);
  const terms = dens.map((d) => T.frac(Q(pickNum(r, d), d)));
  if (R.wholeFirst) terms[0] = T.int(ri(r, 1, R.wmax ?? 5));
  if (R.mixnum) terms.forEach((t, i) => { terms[i] = T.mixed(qadd(t.q, Q(ri(r, 1, 3)))); });
  return terms;
}

// ---------- різні типи ----------
function mixMags(r, R, n) {
  const kinds = ['dec', 'frac'];
  const arr = ['dec', 'frac'];
  if (R.int && n >= 3) { arr.push('int'); kinds.push('int'); }
  while (arr.length < n) arr.push(pick(r, kinds));
  return shuffle(r, arr).map((k) => {
    if (k === 'dec') return decT(r, ri(r, 1, R.dp ?? 2), R.ihi ?? 5, false);
    if (k === 'frac') { const d = pick(r, R.dens); return T.frac(Q(pickNum(r, d), d)); }
    return T.int(ri(r, 1, R.ihi ?? 9));
  });
}

// ---------- додавання / віднімання ----------
function magsFor(op, R, n, r) {
  if (R.t === 'int') {
    if (op === 'sub' && !R.neg) {
      const M = sampInt(r, Math.max(R.sumMin ?? R.lo, R.lo), R.cap, R.round);
      return [T.int(M), ...Array.from({ length: n - 1 }, () => T.int(sampInt(r, R.lo, R.hi, R.round)))];
    }
    return Array.from({ length: n }, () => T.int(sampInt(r, R.lo, R.hi, R.round)));
  }
  if (R.t === 'dec') return decMags(r, R, n);
  if (R.t === 'frac') return fracMags(r, R, n);
  return mixMags(r, R, n);
}

function okPos(op, R, terms) {
  const v = terms.map((t) => t.q);
  const sameD = terms.every((t) => t.q.d === terms[0].q.d);
  if (op === 'add') {
    const sum = v.reduce(qadd);
    if (R.cap != null && qcmp(sum, Q(R.cap)) > 0) return false;
    if (R.sumMin != null && qcmp(sum, Q(R.sumMin)) < 0) return false;
    if (R.t === 'int' && R.carry && R.carry !== 'any') {
      let acc = v[0].n, c = false;
      for (const x of v.slice(1)) { if (carryAdd(acc, x.n)) c = true; acc += x.n; }
      if ((R.carry === 'yes') !== c) return false;
    }
    if (R.over1) {
      const fl = v.reduce((a, x) => a + Math.floor(qval(x)), 0);
      if ((R.over1 === 'yes') !== Math.floor(qval(sum)) > fl) return false;
    }
    if (R.sumcls === 'lt1' && qcmp(sum, Q(1)) >= 0) return false;
    if (R.sumcls === 'ge1' && qcmp(sum, Q(1)) < 0) return false;
    if (R.noReduce && !(sameD && sum.d === terms[0].q.d)) return false;
    if (R.reduce === 'yes' && !(sameD && sum.d !== terms[0].q.d)) return false;
    return true;
  }
  let acc = v[0];
  let hasBorrow = false;
  for (const x of v.slice(1)) {
    if (R.t === 'int' && borrow(acc.n, x.n)) hasBorrow = true;
    acc = qsub(acc, x);
    if (acc.n < 0) return false;
  }
  if (acc.n === 0 && (v.length > 2 || R.t !== 'int')) return false;
  if (R.cap != null && qcmp(v[0], Q(R.cap)) > 0) return false;
  if (R.sumMin != null && qcmp(v[0], Q(R.sumMin)) < 0) return false;
  if (R.t === 'int' && R.carry && R.carry !== 'any' && (R.carry === 'yes') !== hasBorrow) return false;
  if (R.over1) {
    const fl = Math.floor(qval(v[0])) - v.slice(1).reduce((a, x) => a + Math.floor(qval(x)), 0);
    if ((R.over1 === 'yes') !== Math.floor(qval(acc)) < fl) return false;
  }
  if (R.sumcls === 'lt1' && qcmp(v[0], Q(1)) >= 0) return false;
  if (R.sumcls === 'ge1' && qcmp(v[0], Q(1)) < 0) return false;
  if (R.noReduce && !(sameD && acc.d === terms[0].q.d)) return false;
  if (R.reduce === 'yes' && !(sameD && acc.d !== terms[0].q.d)) return false;
  return true;
}

function applySigns(op, mags, R, r, force) {
  const n = mags.length;
  if (n > 2) {
    const sg = mags.map(() => (r() < 0.5 ? -1 : 1));
    if (!sg.includes(-1)) sg[ri(r, 0, n - 1)] = -1;
    if (op === 'add' && !sg.includes(1)) sg[ri(r, 0, n - 1)] = 1;
    return { terms: mags.map((t, i) => withSign(t, sg[i])), pat: 'any' };
  }
  const pat = force?.pat ?? pick(r, op === 'add' ? R.pat : R.patSub ?? R.pat);
  const [x, y] = mags;
  const c = qcmp(x.q, y.q);
  const big = c >= 0 ? x : y, small = c >= 0 ? y : x;
  if (c === 0 && ['nc', 'cr', 'pp'].includes(pat)) return null;
  const s = withSign;
  const two = (a, b) => ({ terms: [a, b], pat });
  switch (pat) {
    case 'nc': return r() < 0.5 ? two(s(big, -1), s(small, 1)) : two(s(big, 1), s(small, -1));
    case 'cr': return r() < 0.5 ? two(s(small, -1), s(big, 1)) : two(s(small, 1), s(big, -1));
    case 'bn': return two(s(x, -1), s(y, -1));
    case 'pp': return two(small, big);
    case 'np': return two(s(x, -1), y);
    case 'pn': return two(x, s(y, -1));
    case 'nn': return c === 0 ? null : r() < 0.5 ? two(s(big, -1), s(small, -1)) : two(s(small, -1), s(big, -1));
    default: return null;
  }
}

function okNeg(op, R, terms) {
  let acc = terms[0].q;
  if (qcmp(qabs(acc), Q(R.cap)) > 0) return false;
  for (const t of terms.slice(1)) {
    acc = op === 'add' ? qadd(acc, t.q) : qsub(acc, t.q);
    if (qcmp(qabs(acc), Q(R.cap)) > 0) return false;
  }
  return acc.n !== 0;
}

export function genAS(op, R, n, r, force) {
  const sign = op === 'add' ? '+' : MINUS;
  for (let k = 0; k < 8000; k++) {
    let terms = magsFor(op, R, n, r);
    let pat = null;
    if (R.neg) {
      const res = applySigns(op, terms, R, r, force);
      if (!res || !okNeg(op, R, res.terms)) continue;
      terms = res.terms; pat = res.pat;
    } else {
      if (op === 'sub' && R.t !== 'int') terms = [...terms].sort((a, b) => qcmp(b.q, a.q));
      if (!okPos(op, R, terms)) continue;
    }
    const ops = Array(n - 1).fill(sign);
    const ansKind = R.t === 'int' ? 'int' : R.t === 'frac' ? 'frac' : 'dec';
    try { fmtAns(evalTerms(terms, ops), ansKind); } catch { continue; }
    return { terms, ops, ansKind, pat, score: scoreTask(terms, ops) };
  }
  throw new Error('genAS failed: ' + JSON.stringify(R) + ' n=' + n);
}

export function evalTerms(terms, ops) {
  let acc = terms[0].q;
  ops.forEach((o, i) => {
    const q = terms[i + 1].q;
    acc = o === '+' ? qadd(acc, q) : o === MINUS ? qsub(acc, q) : o === '×' ? qmul(acc, q) : qdiv(acc, q);
  });
  return acc;
}

// ---------- множення / ділення ----------
/** Скільки найбільше може бути друге число (частка) при × (÷) 10, 100, 1 000: чим більше нулів, тим менше число при них. */
const POW_BASE = { 1: 99, 2: 12, 3: 9 };
const lerp = (range, i, L) => Math.round(range[0] + (range[1] - range[0]) * (L > 1 ? i / (L - 1) : 0));
const prog = (i, L) => (L > 1 ? i / (L - 1) : 0);
const TENS = [20, 30, 40, 50, 60, 70, 80, 90];
const MIXDEC = [Q(1, 2), Q(3, 2), Q(5, 2), Q(1, 4), Q(3, 4), Q(1, 5), Q(2, 5), Q(3, 5), Q(4, 5), Q(6, 5), Q(1, 10)];

function pat2(r, R, force, a, b) {
  const pat = force?.pat ?? pick(r, R.pat);
  const s = withSign;
  if (pat === 'np') return { terms: [s(a, -1), b], pat };
  if (pat === 'pn') return { terms: [a, s(b, -1)], pat };
  return { terms: [s(a, -1), s(b, -1)], pat: 'nn' };
}
function signN(r, terms) {
  const sg = terms.map(() => (r() < 0.5 ? -1 : 1));
  if (!sg.includes(-1)) sg[ri(r, 0, terms.length - 1)] = -1;
  return terms.map((t, i) => withSign(t, sg[i]));
}
const nz = (r) => { for (;;) { const k = ri(r, 11, 99); if (k % 10) return k; } };
const decOf = (q) => T.dec(q, decP(q) || 1);
const isShortDec = (q) => decP(q) !== null;

function mulInts(kind, n, r, R, i, L) {
  switch (kind) {
    case 'tbl25': return shuffle(r, [ri(r, 2, 5), ri(r, 2, 10)]);
    case 'tbl69': return shuffle(r, [ri(r, 2, 10), ri(r, 6, 9)]);
    case 'tblall': return [ri(r, 2, 10), ri(r, 2, 10)];
    case 'pow10': { const e = ri(r, 1, lerp(R.pmax, i, L)); return shuffle(r, [ri(r, 2, POW_BASE[e] ?? 9), 10 ** e]); }
    case 'd2x1': return shuffle(r, [ri(r, 11, 99), ri(r, 2, lerp(R.bhi, i, L))]);
    case 'd3x1': { const b = ri(r, 2, lerp(R.bhi, i, L)); const a = ri(r, 101, Math.floor(9999 / b)); return a > 999 ? [999, b] : [a, b]; }
    case 'round': for (;;) { const a = sampInt(r, 10, 900, 1), b = sampInt(r, 2, 90, 1); if ((a % 10 === 0 || b % 10 === 0) && a * b <= 1e6 && a * b >= 100) return [a, b]; }
    case 'x1112': return shuffle(r, [ri(r, 12, 99), prog(i, L) < 0.5 ? pick(r, [11, 12]) : pick(r, TENS)]);
    case 'chain3': for (;;) { const f = Array.from({ length: n }, () => ri(r, 2, 9)); if (f.reduce((a, b) => a * b) <= 500) return f; }
    case 'chain45': for (;;) { const f = Array.from({ length: n }, () => pick(r, [2, 3, 5, 10])); if (f.reduce((a, b) => a * b) <= 2000) return f; }
    default: throw new Error('mul kind ' + kind);
  }
}
function divInts(kind, n, r, R, i, L) {
  let d, q;
  switch (kind) {
    case 'tbl25': d = ri(r, 2, 5); q = ri(r, 1, 10); break;
    case 'tbl69': d = ri(r, 6, 9); q = ri(r, 2, 10); break;
    case 'tblall': for (;;) { d = ri(r, 2, 9); q = ri(r, 2, 12); if (d * q <= 100) break; } break;
    case 'pow10': { const e = ri(r, 1, lerp(R.pmax, i, L)); d = 10 ** e; q = ri(r, 2, POW_BASE[e] ?? 9); break; }
    case 'd2x1': d = ri(r, 2, 9); q = ri(r, Math.ceil(20 / d), Math.floor(99 / d)); break;
    case 'd3x1': d = ri(r, 2, lerp(R.bhi, i, L)); q = ri(r, Math.ceil(100 / d), Math.floor(999 / d)); break;
    case 'round': for (;;) { d = sampInt(r, 2, 90, 1); q = sampInt(r, 2, 900, 1); if ((d % 10 === 0 || q % 10 === 0) && d * q >= 100 && d * q <= 1e5) break; } break;
    case 'x1112': d = prog(i, L) < 0.5 ? pick(r, [11, 12]) : pick(r, TENS); q = ri(r, 2, 9); break;
    case 'chain3': for (;;) { const ds = Array.from({ length: n - 1 }, () => ri(r, 2, 5)); q = ri(r, 2, 12); const t = q * ds.reduce((a, b) => a * b); if (t <= 600) return [t, ...ds]; }
    case 'chain45': for (;;) { const ds = Array.from({ length: n - 1 }, () => pick(r, [2, 3])); q = ri(r, 1, 6); const t = q * ds.reduce((a, b) => a * b); if (t <= 600) return [t, ...ds]; }
    default: throw new Error('div kind ' + kind);
  }
  return [d * q, d];
}

function decMD(op, kind, n, r, R, i, L) {
  const P = (x) => Math.round(x * 100) / 100;
  if (op === 'mul') {
    switch (kind) {
      case 'dxd1': return shuffle(r, [T.dec(Q(nz(r), 10), 1), T.int(ri(r, 2, 9))]);
      case 'dx2p': { const k = 10 * ri(r, 0, 9) + 5; return shuffle(r, [T.dec(Q(k + 100 * ri(r, 0, 2), 100), 2), T.int(pick(r, [2, 4, 5, 6, 8]))]); }
      case 'shift': return [decT(r, ri(r, 1, 3), 99, false), T.int(10 ** ri(r, 1, lerp([1, 3], i, L)))];
      case 'dd1': return [T.dec(Q(nz(r), 10), 1), T.dec(Q(ri(r, 2, 9), 10), 1)];
      case 'dd2': {
        const S = [Q(1, 100), Q(2, 100), Q(3, 100), Q(5, 100), Q(1, 10), Q(2, 10), Q(3, 10), Q(4, 10), Q(5, 10), Q(25, 100), Q(15, 10), Q(25, 10), Q(12, 100)];
        for (;;) { const a = pick(r, S), b = pick(r, S); const p = qmul(a, b); if (decP(p) !== null && decP(p) >= 2) return [decOf(a), decOf(b)]; }
      }
      case 'chain': for (;;) {
        const f = Array.from({ length: n }, (_, k) => (k === 0 || r() < 0.4 ? decOf(pick(r, MIXDEC)) : T.int(ri(r, 2, 5))));
        const p = f.map((x) => x.q).reduce(qmul);
        if (f.some((x) => x.kind === 'int') && decP(p) !== null && decP(p) <= 2 && qval(p) <= 1000) return shuffle(r, f);
      }
    }
  } else {
    switch (kind) {
      case 'dxd1': { const q = Q(nz(r), 10), d = ri(r, 2, 9); return [decOf(qmul(q, Q(d))), T.int(d)]; }
      case 'dx2p': { const q = Q(10 * ri(r, 0, 9) + 5 + 100 * ri(r, 0, 1), 100), d = pick(r, [2, 4, 5, 8]); return [decOf(qmul(q, Q(d))), T.int(d)]; }
      case 'shift': for (;;) { const x = decT(r, ri(r, 0, 2) || 1, 999, false); const k = ri(r, 1, lerp([1, 3], i, L)); if (decP(qdiv(x.q, Q(10 ** k))) !== null) return [x, T.int(10 ** k)]; }
      case 'idec': for (;;) { const d = pick(r, [2, 4, 5, 8, 20, 25]); const a = ri(r, 3, 99); if (a % d !== 0 && decP(Q(a, d)) !== null) return [T.int(a), T.int(d)]; }
      case 'dd1': { const d = Q(ri(r, 2, 9), 10), q = ri(r, 2, 12); return [decOf(qmul(d, Q(q))), T.dec(d, 1)]; }
      case 'chain': for (;;) { const ds = Array.from({ length: n - 1 }, () => ri(r, 2, 5)); const q = pick(r, MIXDEC); const t = qmul(q, Q(ds.reduce((a, b) => a * b))); if (decP(t) !== null && qval(t) <= 500) return [decOf(t), ...ds.map(T.int)]; }
    }
  }
  throw new Error('dec kind ' + op + kind);
}

function fracMD(op, kind, n, r, R, i, L) {
  const pf = (m) => T.frac(properFrac(r, m));
  const mx = () => T.mixed(qadd(properFrac(r, 6), Q(ri(r, 1, 3))));
  if (op === 'mul') {
    switch (kind) {
      case 'fw': { const f = pf(8); const w = prog(i, L) < 0.5 ? f.q.d * ri(r, 1, 4) : ri(r, 2, 12); return shuffle(r, [f, T.int(w)]); }
      case 'ff': for (;;) {
        const a = pf(R.dmax ?? 6), b = pf(R.dmax ?? 6);
        const cancel = gcd(a.q.n, b.q.d) > 1 || gcd(b.q.n, a.q.d) > 1;
        if ((R.cancel ? cancel : true) && qmul(a.q, b.q).d > 1) return [a, b];
      }
      case 'mw': return shuffle(r, [mx(), r() < 0.5 ? T.int(ri(r, 2, 6)) : pf(6)]);
      case 'chain': for (;;) {
        const f = Array.from({ length: n }, (_, k) => (k < 2 || r() < 0.5 ? pf(6) : T.int(ri(r, 2, 6))));
        const p = f.map((x) => x.q).reduce(qmul);
        if (p.d <= 24 && qval(p) <= 20 && f.filter((x) => x.kind === 'frac').length >= 2) return shuffle(r, f);
      }
    }
  } else {
    switch (kind) {
      case 'fw': return [pf(8), T.int(ri(r, 2, 6))];
      case 'wf': for (;;) { const f = pf(6), w = ri(r, 2, 9); if (qval(qdiv(Q(w), f.q)) <= 40) return [T.int(w), f]; }
      case 'ff': for (;;) { const a = pf(8), b = pf(8); const q = qdiv(a.q, b.q); if (q.d <= 12 && q.n <= 24) return [a, b]; }
      case 'mixdiv': return r() < 0.5 ? [mx(), T.int(ri(r, 2, 6))] : [mx(), pf(6)];
      case 'chain': for (;;) {
        const first = r() < 0.5 ? pf(8) : T.int(ri(r, 2, 9));
        const rest = Array.from({ length: n - 1 }, (_, k) => (k === 0 && first.kind === 'int' ? pf(6) : T.int(ri(r, 2, 5))));
        const q = [first, ...rest].map((x) => x.q).reduce(qdiv);
        if (q.d <= 40 && qval(q) <= 40 && qval(q) > 0) return [first, ...rest];
      }
    }
  }
  throw new Error('frac kind ' + op + kind);
}

function mixMD(op, kind, n, r) {
  const DENS = [2, 4, 5, 8, 10];
  const fr = () => { const d = pick(r, DENS); return T.frac(Q(pickNum(r, d), d)); };
  if (op === 'mul') {
    for (;;) {
      const f = [decOf(pick(r, MIXDEC)), fr()];
      if (kind === 'chain') f.push(T.int(ri(r, 2, 6)));
      if (kind === 'chain4') { f.push(T.int(ri(r, 2, 6))); f.push(r() < 0.5 ? fr() : decOf(pick(r, MIXDEC))); }
      const p = f.map((x) => x.q).reduce(qmul);
      if (decP(p) !== null && qval(p) <= 100) return shuffle(r, f);
    }
  }
  for (;;) {
    const useFracDivisor = r() < 0.5;
    const d = useFracDivisor ? fr() : decOf(pick(r, MIXDEC));
    const q = ri(r, 2, 12);
    const dividend = qmul(Q(q), d.q);
    const out = [useFracDivisor ? decOf(dividend) : T[Math.abs(dividend.n) > dividend.d ? 'mixed' : 'frac'](dividend), d];
    if (out[0].q.d === 1) continue;
    if (kind !== 'chain' && kind !== 'chain4') return out;
    let cur = Q(q);
    const extra = [];
    for (let c = 0; c < (kind === 'chain4' ? 2 : 1); c++) { const e = ri(r, 2, 4); cur = qdiv(cur, Q(e)); extra.push(T.int(e)); }
    if (decP(cur) !== null) return [...out, ...extra];
  }
}

export function genMD(op, R, n, r, i, L, force) {
  const kind = force?.kind ?? (R.kinds ? pick(r, R.kinds) : R.kind);
  const sign = op === 'mul' ? '×' : '÷';
  let terms, ansKind, pat = null;
  if (R.t === 'int') {
    const nums = (op === 'mul' ? mulInts : divInts)(kind, n, r, R, i, L);
    terms = nums.map(T.int); ansKind = 'int';
  } else if (R.t === 'dec') { terms = decMD(op, kind, n, r, R, i, L); ansKind = 'dec'; }
  else if (R.t === 'frac') { terms = fracMD(op, kind, n, r, R, i, L); ansKind = 'frac'; }
  else { terms = mixMD(op, kind, n, r); ansKind = 'dec'; }
  if (R.neg) {
    if (terms.length === 2) { const p = pat2(r, R, force, terms[0], terms[1]); terms = p.terms; pat = p.pat; }
    else { terms = signN(r, terms); pat = 'any'; }
  }
  const ops = Array(terms.length - 1).fill(sign);
  const ans = evalTerms(terms, ops);
  if (R.t === 'dec' && !isShortDec(ans)) throw new Error('long decimal');
  fmtAns(ans, ansKind);
  return { terms, ops, ansKind, pat, kind, score: scoreTask(terms, ops) };
}

// ---------- вирази з порядком дій і дужками ----------
const PREC = { '+': 1, [MINUS]: 1, '×': 2, '÷': 2 };
function evalTokens(tokens, allowNeg, intOnly, cost) {
  const out = [], st = [];
  const apply = (o) => {
    const b = out.pop(), a = out.pop();
    if (cost) cost.v += stepCost(cost.mode, o, a, b);
    // множити чи ділити на 1 — порожній крок, у виразах таких не беремо
    if ((o === '×' || o === '÷') && ((b.n === 1 && b.d === 1) || (o === '×' && a.n === 1 && a.d === 1))) throw new Error('trivial');
    if (o === '÷') {
      if (b.n === 0) throw new Error('0');
      const q = qdiv(a, b);
      if (intOnly && q.d !== 1) throw new Error('inexact');
      if (q.n === q.d) throw new Error('частка 1 — порожній крок');
      out.push(q);
      return;
    }
    const q = o === '+' ? qadd(a, b) : o === MINUS ? qsub(a, b) : qmul(a, b);
    if (!allowNeg && q.n < 0) throw new Error('neg');
    if (q.n === 0 && cost) throw new Error('проміжний нуль — порожній крок');
    out.push(q);
  };
  for (const t of tokens) {
    if (typeof t === 'object') out.push(t.q);
    else if (t === '(') st.push(t);
    else if (t === ')') { while (st[st.length - 1] !== '(') apply(st.pop()); st.pop(); }
    else { while (st.length && st[st.length - 1] !== '(' && PREC[st[st.length - 1]] >= PREC[t]) apply(st.pop()); st.push(t); }
  }
  while (st.length) apply(st.pop());
  return out[0];
}

/** Чи міняє відповідь кожна пара дужок (знімаємо по одній і рахуємо за звичайним порядком дій). */
function bracketsMatter(tokens, val) {
  for (let a = 0; a < tokens.length; a++) {
    if (tokens[a] !== '(') continue;
    let depth = 0, b = a;
    for (; b < tokens.length; b++) {
      if (tokens[b] === '(') depth++;
      else if (tokens[b] === ')') { depth--; if (depth === 0) break; }
    }
    const without = tokens.filter((_, k) => k !== a && k !== b);
    try { if (qcmp(evalTokens(without, true, false), val) === 0) return false; } catch { /* інакше дія неможлива — дужки точно потрібні */ }
  }
  return true;
}

export function genExpr(R, r, i, L, slot, force) {
  const form = (force?.kind ?? pick(r, R.forms)).split(' ');
  for (let k = 0; k < 12000; k++) {
    const sub = force?.pat ?? (R.sub === 'altdf' ? (slot % 2 === 0 ? 'dec' : 'frac') : R.sub);
    const tokens = form.map((f, idx) => {
      if (f !== 'n') return f === '-' ? MINUS : f;
      const high = (p) => p === '×' || p === '÷';
      const near = high(form[idx - 1]) || high(form[idx + 1]);
      if (sub === 'dec') return near && r() < 0.6 ? T.int(ri(r, 2, 6)) : decOf(pick(r, MIXDEC));
      if (sub === 'frac') return near && r() < 0.5 ? T.int(ri(r, 2, 6)) : T.frac(properFrac(r, 5));
      const asDividend = R.dhi && form[idx + 1] === '÷' && form[idx - 1] !== '×';
      const [lo, hi] = asDividend ? [2, lerp(R.dhi, i, L)] : near ? [R.flo, lerp(R.fhi, i, L)] : [R.alo, lerp(R.ahi, i, L)];
      let v = ri(r, lo, hi);
      if (R.neg && r() < 0.45) v = -v;
      return T.int(v);
    });
    if (R.neg && !tokens.some((t) => typeof t === 'object' && t.q.n < 0)) continue;
    try {
      const nums = tokens.filter((t) => typeof t === 'object');
      const cost = { v: 0, mode: modeOf(nums) };
      const val = evalTokens(tokens, !!R.neg, !sub, cost);
      if (R.cap && Math.abs(qval(val)) > R.cap) continue;
      // кожна пара дужок має справді міняти відповідь: без неї вийшло б інше число
      if (form.includes('(') && !bracketsMatter(tokens, val)) continue;
      if (!R.neg && val.n === 0) continue;
      if (R.neg && val.n === 0) continue;
      if (sub === 'dec' && decP(val) === null) continue;
      if (sub === 'frac' && val.d > 24) continue;
      const ansKind = sub === 'dec' ? 'dec' : sub === 'frac' ? 'frac' : 'int';
      fmtAns(val, ansKind);
      let s = '';
      tokens.forEach((t, idx) => {
        const prev = tokens[idx - 1];
        if (typeof t === 'object') { const f = fmtTerm(t); s += (t.q.n < 0 && typeof prev === 'string' && prev !== '(' ? `(${f})` : f) + ' '; }
        else s += t + ' ';
      });
      s = s.trim().replace(/\( /g, '(').replace(/ \)/g, ')');
      const opsIn = tokens.filter((t) => typeof t === 'string' && t !== '(' && t !== ')');
      const low = opsIn.some((o) => o === '+' || o === MINUS), high = opsIn.some((o) => o === '×' || o === '÷');
      const score = round1(0.5 + cost.v + 0.6 * tokens.filter((t) => t === '(').length + (low && high ? 0.8 : 0) + 0.4 * Math.max(0, nums.length - 3) + (nums.some((t) => t.q.n < 0) ? 0.6 : 0) + (cost.mode === 'mix' ? mixConv(nums) : 0));
      // як пак записує вираз для гри: числа, знаки й дужки через пробіл — `( 2 + 3 ) * 4`, `( -2 + 5 ) * 3`
      const compact = tokens.map((t) => (typeof t === 'object' ? compactTerm(t) : compactOp(t))).join(' ');
      return { text: s, val, ansKind, expr: true, compact, compactAns: compactAnswer(val, ansKind), kind: form.join(' '), pat: sub ?? null, score };
    } catch { /* ще раз */ }
  }
  throw new Error('genExpr failed ' + JSON.stringify(R));
}

// ---------- склад рівня ----------
export function ladder(i, L, nmin, nmax) {
  const p = prog(i, L);
  return Array.from({ length: 5 }, (_, k) => Math.max(nmin, Math.min(nmax, Math.round(nmin + (nmax - nmin) * (p * 0.75 + (p > 0 ? (k / 4) * 0.25 : 0))))));
}

// ---------- складність числа (бали) ----------
// Складність залежить не від кількості цифр, а від роботи, яку треба виконати в голові:
// скільки розрядів реально задіяно (нулі «безкоштовні»), скільки переносів/позичань, які клітинки таблиці,
// скільки кроків ділення і наскільки «некруглий» дільник.
export const round1 = (x) => Math.round(x * 10) / 10;
const tzOf = (n) => { n = Math.abs(n); let z = 0; while (n > 0 && n % 10 === 0) { n /= 10; z++; } return z; };
const lenOf = (n) => String(Math.abs(n)).length;
const isPow10 = (n) => /^10*$/.test(String(Math.abs(n)));
const sgn = (q) => (q.n > 0 ? 1 : q.n < 0 ? -1 : 0);
function colsOf(a, b) { a = Math.abs(a); b = Math.abs(b); let c = 0; while (a > 0 || b > 0) { if (a % 10 || b % 10) c++; a = Math.floor(a / 10); b = Math.floor(b / 10); } return c; }
function carriesOf(a, b) { a = Math.abs(a); b = Math.abs(b); let c = 0, k = 0; while (a > 0 || b > 0 || k) { const s = (a % 10) + (b % 10) + k; k = s >= 10 ? 1 : 0; if (k) c++; a = Math.floor(a / 10); b = Math.floor(b / 10); } return c; }
function borrowsOf(a, b) { a = Math.abs(a); b = Math.abs(b); let c = 0, br = 0; while (b > 0 || br) { const d = (a % 10) - br - (b % 10); if (d < 0) { c++; br = 1; } else br = 0; a = Math.floor(a / 10); b = Math.floor(b / 10); } return c; }
const cAdd = (a, b) => 0.5 * colsOf(a, b) + 1.0 * carriesOf(a, b);
const cSub = (a, b) => { const hi = Math.max(a, b), lo = Math.min(a, b); return 0.5 * colsOf(hi, lo) + 1.0 * borrowsOf(hi, lo); };
function cMul(a, b) {
  a = Math.abs(a); b = Math.abs(b);
  const z = tzOf(a) + tzOf(b);
  const xs = String(a / 10 ** tzOf(a)).split('').map(Number).filter(Boolean);
  const ys = String(b / 10 ** tzOf(b)).split('').map(Number).filter(Boolean);
  let c = Math.min(0.5, 0.1 * z), pairs = 0;
  for (const p of xs) for (const q of ys) { pairs++; c += 0.15 + (p * q) / 60; }
  return c + 0.6 * Math.max(0, pairs - 1);
}
function cDiv(a, b) {
  a = Math.abs(a); b = Math.abs(b);
  const z = Math.min(tzOf(a), tzOf(b));
  a /= 10 ** z; b /= 10 ** z;
  if (isPow10(b)) return 0.3 + 0.1 * (lenOf(b) - 1) + 0.05 * z;
  const ip = Math.floor(a / b);
  const digs = ip > 0 ? String(ip).split('').map(Number) : [];
  let r = a - ip * b, k = 0;
  while (r !== 0 && k < 6) { r *= 10; k++; const d = Math.floor(r / b); digs.push(d); r -= d * b; }
  const Lb = lenOf(b);
  const per = 0.7 + (Lb === 1 ? b / 20 : Lb * 1.0);
  return 0.5 + digs.reduce((acc, d) => acc + (d === 0 ? 0.2 : per), 0);
}
const lcm = (a, b) => (a * b) / gcd(a, b);
const scaled = (q, P) => q.n * (10 ** P / q.d);
/** Ділення додатних скінченних чисел: «ядро» дільника (без нулів і коми) і цифри частки. */
function cDivQ(ax, ay) {
  const py = decP(ay) ?? 4;
  let Y = scaled(ay, py);
  Y /= 10 ** tzOf(Y);
  if (isPow10(Y)) return 0.3 + 0.1 * (lenOf(Y) - 1);
  const res = qdiv(ax, ay);
  const ip = Math.floor(res.n / res.d);
  const digs = ip > 0 ? String(ip).split('').map(Number) : [];
  let r = res.n - ip * res.d, k = 0;
  while (r !== 0 && k < 6) { r *= 10; k++; const d = Math.floor(r / res.d); digs.push(d); r -= d * res.d; }
  const Lb = lenOf(Y);
  const per = 0.7 + (Lb === 1 ? Y / 20 : Lb * 1.0);
  return 0.5 + digs.reduce((acc, d) => acc + (d === 0 ? 0.2 : per), 0);
}

export function modeOf(terms) {
  const kinds = new Set(terms.map((t) => t.kind));
  const dec = kinds.has('dec'), fr = kinds.has('frac') || kinds.has('mixed');
  return dec && fr ? 'mix' : dec ? 'dec' : fr ? 'frac' : 'int';
}
export const mixConv = (terms) => terms.reduce((s, t) => s + (t.kind === 'frac' || t.kind === 'mixed' ? 1.2 + ([2, 4, 5, 10].includes(t.q.d) ? 0 : 0.4) : 0), 0);

export function stepCost(mode, o, x, y) {
  const ax = qabs(x), ay = qabs(y);
  if (mode !== 'frac') {
    const px = decP(ax) ?? 4, py = decP(ay) ?? 4;
    const P = Math.max(px, py);
    const X = scaled(ax, P), Y = scaled(ay, P);
    if (o === '+' || o === MINUS) {
      const ey = o === '+' ? y : qneg(y);
      const same = sgn(x) === 0 || sgn(ey) === 0 || sgn(x) === sgn(ey);
      return (same ? cAdd(X, Y) : cSub(X, Y)) + (P > 0 ? 0.2 * P : 0) + (px !== py ? 0.4 : 0);
    }
    if (o === '×') return cMul(scaled(ax, px), scaled(ay, py)) + (px + py > 0 ? 0.4 + 0.1 * (px + py) : 0);
    const res = qdiv(ax, ay);
    return cDivQ(ax, ay) + (P > 0 || res.d !== 1 ? 0.4 : 0);
  }
  let c = 0;
  const improper = (q) => Math.abs(q.n) > q.d && q.d > 1;
  if (o === '+' || o === MINUS) {
    const dx = x.d, dy = y.d;
    c += (dx === dy ? (dx === 1 ? 0.2 : 0.4) : dx === 1 || dy === 1 ? 0.6 : dx % dy === 0 || dy % dx === 0 ? 1.2 : 2.4) + 0.4;
    c += 0.04 * Math.max(dx, dy) + 0.03 * (Math.abs(x.n) + Math.abs(y.n));
    for (const v of [x, y]) if (improper(v)) c += 0.6;
    const res = o === '+' ? qadd(x, y) : qsub(x, y);
    const Lc = lcm(dx, dy);
    if (res.d !== Lc && res.d !== 1) c += 0.6;
    else if (res.d === 1 && Lc !== 1) c += 0.4;
    if (improper(res)) c += 0.5;
    return c;
  }
  const yy = o === '÷' ? qdiv(Q(1), y) : y;
  if (o === '÷') c += 0.8;
  c += 0.15 + Math.min(1.5, Math.abs(x.n * yy.n) / 60) + 0.15 + Math.min(1.5, (x.d * yy.d) / 60);
  for (const v of [x, y]) if (improper(v)) c += 1.0;
  const res = qmul(x, yy);
  if (res.d !== x.d * yy.d && res.d !== 1) c += 0.5;
  if (improper(res)) c += 0.5;
  return c;
}

/** Скільки цифр у найбільшому числі завдання (операнди й проміжні результати; десяткове — без коми, дріб — більша з частин). */
export function magOf(terms, ops) {
  const digits = (q, kind, p) => {
    const a = qabs(q);
    if (a.d === 1) return lenOf(a.n);
    const places = kind === 'frac' || kind === 'mixed' ? null : (p ?? decP(a));
    return places == null ? Math.max(lenOf(a.n), lenOf(a.d)) : lenOf(Math.round((a.n * 10 ** places) / a.d));
  };
  let acc = terms[0].q;
  let mag = digits(acc, terms[0].kind, terms[0].p);
  ops.forEach((o, i) => {
    const t = terms[i + 1];
    mag = Math.max(mag, digits(t.q, t.kind, t.p));
    acc = o === '+' ? qadd(acc, t.q) : o === MINUS ? qsub(acc, t.q) : o === '×' ? qmul(acc, t.q) : qdiv(acc, t.q);
    mag = Math.max(mag, digits(acc, 'dec'));
  });
  return mag;
}
/** Дії однакові, а числа довші — важче: кожна цифра понад дві додає стільки балів. */
export const DIGIT_COST = 0.3;
export function scoreTask(terms, ops) {
  const mode = modeOf(terms);
  let score = 0.5 + 0.6 * Math.max(0, terms.length - 2);
  if (mode === 'mix') score += mixConv(terms);
  let acc = terms[0].q;
  ops.forEach((o, i) => {
    const y = terms[i + 1].q;
    score += stepCost(mode, o, acc, y);
    if (o === MINUS && y.n < 0) score += 0.8;
    const next = o === '+' ? qadd(acc, y) : o === MINUS ? qsub(acc, y) : o === '×' ? qmul(acc, y) : qdiv(acc, y);
    if ((o === '+' || o === MINUS) && sgn(acc) !== 0 && sgn(next) !== 0 && sgn(acc) !== sgn(next)) score += 0.8;
    acc = next;
  });
  if (terms.some((t) => t.q.n < 0)) score += 0.6;
  score += DIGIT_COST * Math.max(0, magOf(terms, ops) - 2);
  return round1(score);
}

// ---------- стислий запис завдання для пака (його читає гра) ----------
// Числа: `-12`, `0.75`, `3/4`, `1:1/2` (ціле й дріб), `-1:1/2`. Дії: `+ - * /`, між числами, через пробіл.
export function compactTerm(t) {
  const q = t.q;
  const s = q.n < 0 ? '-' : '';
  const n = Math.abs(q.n);
  const d = q.d;
  if (d === 1) return s + n;
  if (t.kind === 'dec') {
    const p = t.p ?? decP(q);
    const scaled = Math.round((n * 10 ** p) / d);
    return `${s}${Math.floor(scaled / 10 ** p)}.${String(scaled % 10 ** p).padStart(p, '0')}`;
  }
  if (t.kind === 'mixed') return `${s}${Math.floor(n / d)}:${n % d}/${d}`;
  return `${s}${n}/${d}`;
}
export function compactAnswer(q, ansKind) {
  if (q.d === 1) return String(q.n);
  if (ansKind === 'dec') return compactTerm({ q, kind: 'dec', p: decP(q) });
  return compactTerm({ q, kind: Math.abs(q.n) > q.d ? 'mixed' : 'frac' });
}
const compactOp = (o) => (o === '(' || o === ')' ? o : o === '+' ? '+' : o === MINUS ? '-' : o === '×' ? '*' : '/');
export const compactExpr = (terms, ops) => terms.map((t, i) => (i ? `${compactOp(ops[i - 1])} ` : '') + compactTerm(t)).join(' ');
