// node balance.mjs  →  пише pack/balance.json і план рівнів у math_balance_scale.md
//
// «Математичні ваги»: 240 рівнів по 5 нових завдань і 5 бічних близнюків. Ліва шалька — приклад того самого виду й
// балу, що на цьому рівні «Усного рахунку» (рецепти `арифметика/build`, свій seed — інші числа). Права — за видом:
//   find  `?`             — одна гиря;
//   fill  `a + ?`         — на шальці вже лежить гиря, бракує однієї;
//   both  `20 - ?`, `? * 3`, `36 / ?` … — приклад із пропуском;
//   tilt  `9 - 2`         — приклад; відповідь — яка шалька опуститься: `L`, `R` або `=`.
// Рядок пака: `вид|ліва|права|відповідь`, числа й знаки — як у паках арифметики (`-12`, `0.75`, `3/4`, `1:1/2`, `+ - * /`).
// Усе рахується точними дробами, а потім перевіряється ще раз звичайними числами JS з тексту рядка.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as L from '../../арифметика/build/lib.mjs';
import { buildMixed } from '../../арифметика/build/build.mjs';
import { INTROS } from '../../арифметика/build/blocks.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(HERE, '..');
const STEPS = 240;
/** At most this many numbers in a pan: a longer line does not fit a pan on a phone. */
const MAX_TERMS = 3;
const NEG_GROUPS = new Set(['An', 'Bn', 'Cn', 'Dn']);
/** Перший рівень кожної нової групи чисел — лише `find`. */
const GROUP_STARTS = new Set([1, 51, 81, 111, 126, 156, 171, 191, 201]);
const I = (uk, en, pl) => ({ uk, en, pl });

// ---------- числа ----------
/** Стисле число пака → точний дріб. */
function qOf(tok) {
  const m = tok.match(/^(-?)(?:(\d+):)?(\d+)(?:\.(\d+))?(?:\/(\d+))?$/);
  if (!m) throw new Error(`не число: ${tok}`);
  const [, sign, whole, int, frac, den] = m;
  let q = frac !== undefined ? L.Q(Number(int + frac), 10 ** frac.length) : den ? L.Q(Number(int), Number(den)) : L.Q(Number(int));
  if (whole) q = L.qadd(L.Q(Number(whole)), q);
  return sign ? L.qneg(q) : q;
}
const kindOf = (tok) => (tok.includes('.') ? 'dec' : tok.includes('/') ? 'frac' : 'int');
/** Точний дріб → стисле число пака того виду, як пишуть такі числа. null — так не запишеш коротко. */
function fmt(q, kind) {
  if (q.d === 1) return String(q.n);
  if (kind === 'int') return null;
  if (kind === 'dec') {
    const p = L.decP(q);
    // До чотирьох знаків після коми, як в «Усному рахунку».
    return p === null || p > 4 ? null : L.compactTerm({ q, kind: 'dec', p });
  }
  return q.d > 24 ? null : L.compactAnswer(q, 'frac');
}

const PREC = { '+': 1, '-': 1, '*': 2, '/': 2 };
const APPLY = { '+': L.qadd, '-': L.qsub, '*': L.qmul, '/': L.qdiv };
/** Рядок виразу з дужками й порядком дій → точний дріб. */
function evalQ(text) {
  const out = [];
  const ops = [];
  const reduce = () => {
    const o = ops.pop();
    const b = out.pop();
    const a = out.pop();
    if (o === '/' && b.n === 0) throw new Error('ділення на 0');
    out.push(APPLY[o](a, b));
  };
  for (const t of text.split(' ')) {
    if (t === '(') ops.push(t);
    else if (t === ')') {
      while (ops[ops.length - 1] !== '(') reduce();
      ops.pop();
    } else if (t in PREC) {
      while (ops.length && ops[ops.length - 1] !== '(' && PREC[ops[ops.length - 1]] >= PREC[t]) reduce();
      ops.push(t);
    } else out.push(qOf(t));
  }
  while (ops.length) reduce();
  return out[0];
}
/** Незалежна перевірка: той самий рядок як звичайний вираз JS. */
function evalJS(text) {
  const js = text
    .split(' ')
    .map((t) => {
      const m = t.match(/^(-?)(\d+):(\d+)\/(\d+)$/);
      if (m) return `(${m[1]}(${m[2]}+${m[3]}/${m[4]}))`;
      if (/^-?\d+\/\d+$/.test(t)) return `(${t})`;
      if (/^-\d/.test(t)) return `(${t})`;
      return t;
    })
    .join(' ');
  return Function(`"use strict"; return (${js});`)();
}
const numbersOf = (text) => text.split(' ').filter((t) => !(t in PREC) && t !== '(' && t !== ')' && t !== '?');

// ---------- права шалька ----------
/** Крок, у якому рахуються числа шальки: 1, 0,1 / 0,01, 1/знаменник. */
function unitOf(V, kind, r) {
  if (kind === 'dec') return L.Q(1, 10 ** Math.max(1, L.decP(V) ?? 1));
  if (kind === 'frac') return L.Q(1, V.d > 1 ? V.d : L.pick(r, [2, 3, 4]));
  return L.Q(1);
}
/** Скільки значущих цифр у числі (без нулів у кінці) — частини беремо не «важчими» за нього. */
const sigOf = (n) => String(Math.abs(n)).replace(/0+$/, '').length || 1;

/** Найбільший круглий крок числа (1, 10, 100…), якого в ньому щонайменше `min`: 864 100 → 100. */
function roundStep(Vu, min = 4) {
  let g = 1;
  while (Vu % (g * 10) === 0 && Math.abs(Vu) / (g * 10) >= min) g *= 10;
  return g;
}
/** Ціле від lo до hi у кроках g, не важче за число, з якого воно взялося (sig значущих цифр). */
function sampleSteps(r, lo, hi, g, sig) {
  const a = Math.max(1, Math.ceil(lo / g));
  const b = Math.floor(hi / g);
  return b < a ? null : L.sampInt(r, a, b, sig) * g;
}

/** Частина числа V тих самих кроків і тієї ж круглості: 0 < x < V; на від’ємних рівнях — будь-якого знака, не 0 і не V. */
function partOf(V, kind, r, neg) {
  let u = unitOf(V, kind, r);
  // 0,1 = 0,05 + ? and 1/4 = 1/8 + ?: a pan of one step is cut into smaller steps of the same kind.
  for (let k = 0; k < 3 && kind !== 'int' && Math.abs(L.qdiv(V, u).n) < 2; k++) {
    const finer = kind === 'dec' ? L.qdiv(u, L.Q(10)) : L.qdiv(u, L.Q(2));
    if ((kind === 'dec' && L.decP(finer) > 4) || (kind !== 'dec' && finer.d > 24)) break;
    u = finer;
  }
  const Vu = L.qdiv(V, u).n;
  const g = roundStep(Vu);
  const sig = Math.min(3, Math.max(1, sigOf(Vu / g)));
  if (neg && r() < 0.45) {
    for (let k = 0; k < 40; k++) {
      const M = Math.max(4 * g, Math.abs(Vu) + 3 * g);
      const xu = (sampleSteps(r, g, M, g, sig) ?? g) * (r() < 0.5 ? -1 : 1);
      if (xu !== 0 && xu !== Vu) return L.qmul(L.Q(xu), u);
    }
  }
  if (Vu < 2) return null;
  // Не дрібніше за десяту частину суми: 864 100 = 352 400 + ?, а не 767 + ?
  const xu = sampleSteps(r, Math.max(1, Math.floor(Vu / 10)), Vu - 1, g, sig) ?? sampleSteps(r, 1, Vu - 1, 1, sig);
  return xu ? L.qmul(L.Q(xu), u) : null;
}
/** Число тієї ж величини й круглості, що й V (для «b − ?», «? − b»). */
function sizeLike(V, kind, r, neg) {
  const u = unitOf(V, kind, r);
  const Vu = Math.max(2, Math.abs(L.qdiv(V, u).n));
  const g = roundStep(Vu);
  const xu = sampleSteps(r, Math.max(1, Math.floor(Vu / 10)), Vu, g, Math.min(3, sigOf(Vu / g))) ?? 1;
  return L.qmul(L.Q(neg && r() < 0.35 ? -xu : xu), u);
}

/**
 * Приклад правої шальки з пропуском, що дорівнює V: { right: 'b op ?' або '? op b', x }. Усі числа — вигляду `kind`,
 * на рівнях без від’ємних — додатні. `forms` — які види пробувати, по черзі від `from`.
 */
const FORMS = ['b-?', '?*b', 'b/?', '?-b', 'b*?', '?/b', '?+b', 'b+?'];
function slotFor(V, kind, r, neg, forms, from) {
  const ok = (q) => q && (neg ? q.n !== 0 : q.n > 0) && fmt(q, kind) !== null && Math.abs(L.qval(q)) < 1e7;
  for (let k = 0; k < forms.length; k++) {
    const form = forms[(from + k) % forms.length];
    for (let tries = 0; tries < 12; tries++) {
      let b;
      let x;
      if (form === 'b+?' || form === '?+b') {
        b = partOf(V, kind, r, neg);
        x = b && L.qsub(V, b);
      } else if (form === 'b-?') {
        x = sizeLike(V, kind, r, neg);
        b = L.qadd(V, x);
      } else if (form === '?-b') {
        b = sizeLike(V, kind, r, neg);
        x = L.qadd(V, b);
      } else if (form === '?*b' || form === 'b*?') {
        // Один множник — від 2 до 9; пропуском буває будь-який із двох.
        const ms = [2, 3, 4, 5, 6, 7, 8, 9].filter((m) => ok(L.qdiv(V, L.Q(m))) && Math.abs(L.qval(L.qdiv(V, L.Q(m)))) >= (kind === 'int' ? 2 : 0));
        if (!ms.length) break;
        const m = L.Q(L.pick(r, ms));
        [b, x] = r() < 0.5 ? [m, L.qdiv(V, m)] : [L.qdiv(V, m), m];
      } else if (form === '?/b') {
        b = L.Q(L.ri(r, 2, kind === 'int' ? 9 : 5));
        x = L.qmul(V, b);
      } else {
        x = L.Q(L.ri(r, 2, kind === 'int' ? 9 : 5));
        b = L.qmul(V, x);
      }
      if (!ok(b) || !ok(x)) continue;
      // Ділене, яке треба поділити в голові, — не більше тисячі або кругле (2 600 ÷ 2, а не 2 613 600 ÷ 6).
      const heavy = (q) => Math.abs(L.qval(q)) > 1000 && sigOf(L.qdiv(q, unitOf(q, kind, r)).n) > 2;
      if (form.includes('/') && heavy(form === '?/b' ? x : b)) continue;
      if (form.includes('*') && (heavy(b) || heavy(x))) continue;
      const op = form.includes('+') ? '+' : form.includes('-') ? '-' : form.includes('*') ? '*' : '/';
      const right = form.startsWith('?') ? `? ${op} ${fmt(b, kind)}` : `${fmt(b, kind)} ${op} ?`;
      return { right, x, form };
    }
  }
  return null;
}

/** «2 + 3 × 4» ⇄ «(2 + 3) × 4»: ті самі числа з дужками й без — для `tilt` у виразах. */
function bracketTwin(left, neg) {
  const t = left.split(' ');
  let right = null;
  if (t.includes('(')) right = t.filter((x) => x !== '(' && x !== ')').join(' ');
  else if (t.length >= 5 && (t[1] === '+' || t[1] === '-') && (t[3] === '*' || t[3] === '/')) right = ['(', t[0], t[1], t[2], ')', ...t.slice(3)].join(' ');
  if (!right || right === left) return null;
  try {
    const W = evalQ(right);
    if (W.d > 24 || (!neg && W.n <= 0) || Math.abs(L.qval(W)) > 1e6) return null;
    return { right, W };
  } catch {
    return null;
  }
}

const sideOf = (V, W) => (L.qcmp(V, W) > 0 ? 'L' : L.qcmp(V, W) < 0 ? 'R' : '=');

/** Одне завдання виду `kind` на ліву шальку `left` (= V). null — цей вид тут не складається. */
function taskOf(kind, left, answer, ctx, r) {
  const V = qOf(answer);
  const { neg, group, p, counter } = ctx;
  const numKind = group === 'D' || group === 'Dn' ? L.pick(r, ['dec', 'frac']) : kindOf(answer) === 'int' && /^(B|Bn)$/.test(group) ? 'dec' : kindOf(answer) === 'int' && /^(C|Cn)$/.test(group) ? 'frac' : kindOf(answer);
  if (kind === 'find') return { kind, left, right: '?', answer };
  if (kind === 'fill') {
    const s = slotFor(V, numKind, r, neg, ['b+?'], 0);
    return s && fmt(s.x, numKind) !== null ? { kind, left, right: s.right, answer: fmt(s.x, numKind) } : null;
  }
  if (kind === 'both') {
    const s = slotFor(V, numKind, r, neg, FORMS.slice(0, 6), counter.both++);
    return s ? { kind, left, right: s.right, answer: fmt(s.x, numKind) } : null;
  }
  // tilt: рівно — приблизно третина; на пізніх рівнях різниця між шальками менша
  const want = ['L', '=', 'R'][counter.tilt++ % 3];
  if (group === 'E' && r() < 0.6) {
    const twin = bracketTwin(left, neg);
    if (twin) return { kind, left, right: twin.right, answer: sideOf(V, twin.W) };
  }
  const u = unitOf(V, numKind, r);
  const Vu = Math.abs(L.qdiv(V, u).n);
  const spread = Math.max(1, Math.round(Vu * (0.35 * (1 - p) + 0.04)));
  const delta = L.qmul(L.Q(L.sampInt(r, 1, spread, 2)), u);
  const W = want === '=' ? V : want === 'L' ? L.qsub(V, delta) : L.qadd(V, delta);
  if (!neg && W.n <= 0) return null;
  const s = slotFor(W, numKind, r, neg, FORMS, counter.tilt);
  if (!s) return null;
  const right = s.right.replace('?', fmt(s.x, numKind));
  if (right === left) return null;
  return { kind, left, right, answer: sideOf(V, W) };
}

/** Які види вже відкриті на рівні n. */
const openedAt = (n) => (n < 6 ? ['find'] : n < 11 ? ['fill', 'find'] : n < 16 ? ['fill', 'tilt', 'find'] : ['fill', 'both', 'tilt', 'find']);

/** Які види завдань у рівні n (5 слотів, від легшого до важчого). */
function kindsOf(n, r) {
  if (GROUP_STARTS.has(n) || n <= 5) return ['find', 'find', 'find', 'find', 'find'];
  if (n <= 10) return ['find', 'fill', 'find', 'fill', 'find'];
  if (n <= 15) return ['find', 'fill', 'tilt', 'find', 'fill'];
  const extra = ['find', 'fill', 'both', 'tilt'][n % 4];
  for (;;) {
    const kinds = L.shuffle(r, ['find', 'fill', 'both', 'tilt', extra]);
    if (!kinds.some((k, i) => i >= 2 && k === kinds[i - 1] && k === kinds[i - 2])) return kinds;
  }
}

// ---------- вступи ----------
const OWN_INTROS = {
  1: I('Терези рівні, коли на обох шальках однаково. Порахуй ліву шальку й поклади праворуч таку саму гирю.', 'The scales are level when both pans hold the same. Work out the left pan and put the same weight on the right.', 'Waga stoi równo, gdy na obu szalkach jest tyle samo. Policz lewą szalkę i połóż po prawej taki sam odważnik.'),
  6: I('Тепер праворуч уже лежить гиря. Докладай ту, якої бракує, щоб терези стали рівно.', 'Now there is already a weight on the right. Add the one that is missing so the scales stand level.', 'Teraz po prawej leży już odważnik. Dołóż ten, którego brakuje, żeby waga stała równo.'),
  11: I('Подивись на обидві шальки й скажи, куди нахиляться терези: важча шалька опускається.', 'Look at both pans and say which way the scales tip: the heavier pan goes down.', 'Spójrz na obie szalki i powiedz, w którą stronę przechyli się waga: cięższa szalka opada.'),
  16: I('Приклади на обох шальках! Знайди число, з яким права шалька важитиме стільки ж, скільки ліва.', 'Problems on both pans! Find the number that makes the right pan weigh the same as the left.', 'Przykłady na obu szalkach! Znajdź liczbę, z którą prawa szalka waży tyle samo, co lewa.'),
  51: I('Від’ємне число — це повітряна кулька: вона не тисне на шальку, а тягне її вгору.', 'A negative number is a balloon: it does not press the pan down, it pulls it up.', 'Liczba ujemna to balonik: nie naciska szalki, tylko ciągnie ją w górę.'),
  81: I('Тепер на гирях числа з комою. Дивись, де стоїть кома.', 'Now the weights have decimals. Watch where the point goes.', 'Teraz na odważnikach są liczby z przecinkiem. Patrz, gdzie stoi przecinek.'),
  111: I('Числа з комою бувають і нижче нуля — це знову кульки.', 'Decimals can be below zero too — those are balloons again.', 'Liczby z przecinkiem bywają też poniżej zera — to znowu baloniki.'),
  126: I('На гирях дроби: половинки, третинки, чвертинки. Однакові частини важать однаково.', 'Fractions on the weights: halves, thirds, quarters. Equal parts weigh the same.', 'Na odważnikach są ułamki: połówki, trzecie, ćwiartki. Równe części ważą tyle samo.'),
  156: I('І дроби бувають нижче нуля — це кульки-частинки.', 'Fractions can be below zero too — little balloon pieces.', 'Ułamki też bywają poniżej zera — to baloniki-kawałki.'),
  171: I('Тепер числа різного вигляду разом: 0,5 і 1/2 важать однаково.', 'Now numbers of different forms together: 0.5 and 1/2 weigh the same.', 'Teraz liczby w różnej postaci razem: 0,5 i 1/2 ważą tyle samo.'),
  191: I('Числа різного вигляду й нижче нуля: гирі й кульки разом.', 'Numbers of different forms, below zero too: weights and balloons together.', 'Liczby w różnej postaci, także poniżej zera: odważniki i baloniki razem.'),
};

// ---------- збирання ----------
function build() {
  const r = L.rng(4242);
  const levels = buildMixed(9001, 'balance', (t) => t.answer !== '0', MAX_TERMS);
  if (levels.length !== STEPS) throw new Error(`${levels.length} рівнів, треба ${STEPS}`);
  const counter = { both: 0, tilt: 0 };
  return levels.map((x) => {
    const n = x.Lv.n;
    const group = x.Lv.g;
    const neg = NEG_GROUPS.has(group) || (group === 'E' && x.Lv.R?.neg === true);
    const p = (n - 1) / (STEPS - 1);
    const kinds = kindsOf(n, r);
    const ctx = { neg, group, p, counter };
    const make = (t, kind) => {
      // Не склався цей вид — наступний за ним по колу; `find` складається завжди.
      const order = [kind, ...openedAt(n).filter((k) => k !== kind)];
      for (const k of order) for (let tries = 0; tries < 6; tries++) {
        const task = taskOf(k, t.expr, t.answer, ctx, r);
        if (task) return task;
      }
      throw new Error(`рівень ${n}: «${t.expr}» не склався`);
    };
    const news = x.news.map((t, k) => make(t, kinds[k]));
    // A kind that did not come together on its slot takes the place of a kind the level has twice.
    for (const kind of n >= 16 && !GROUP_STARTS.has(n) ? openedAt(n) : []) {
      if (news.some((t) => t.kind === kind)) continue;
      for (let k = 0; k < news.length; k++) {
        if (news.filter((t) => t.kind === news[k].kind).length < 2) continue;
        const task = [0, 1, 2, 3, 4, 5].map(() => taskOf(kind, x.news[k].expr, x.news[k].answer, ctx, r)).find(Boolean);
        if (task) {
          news[k] = task;
          break;
        }
      }
    }
    // Близнюк — того самого виду, що його нове завдання.
    const sides = x.sides.map((t, k) => make(t, news[k].kind));
    const intro = OWN_INTROS[n] ?? (group === 'E' && x.Lv.i === 0 ? INTROS.mixed[x.Lv.block.id] : undefined);
    return { level: n, group, block: x.Lv.block.id, cat: `bal-${neg ? 'neg-' : ''}${group === 'E' ? x.Lv.block.cat : group}`, new: news, side: sides, ...(intro ? { intro } : {}) };
  });
}

const rowOf = (t) => `${t.kind}|${t.left}|${t.right}|${t.answer}`;

function check(levels) {
  const problems = [];
  const keys = new Set();
  const close = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
  for (const lv of levels) {
    if (lv.new.length !== 5 || lv.side.length !== 5) problems.push(`рівень ${lv.level}: ${lv.new.length}+${lv.side.length}`);
    const neg = lv.cat.includes('neg');
    for (const t of [...lv.new, ...lv.side]) {
      const row = rowOf(t);
      const key = `${t.kind}:${t.left}|${t.right}`;
      if (keys.has(key)) problems.push(`двічі: ${row}`);
      keys.add(key);
      const L0 = evalJS(t.left);
      if (t.kind === 'tilt') {
        const R0 = evalJS(t.right);
        const side = close(L0, R0) ? '=' : L0 > R0 ? 'L' : 'R';
        if (side !== t.answer) problems.push(`нахил: ${row} (${L0} vs ${R0})`);
      } else {
        const R0 = evalJS(t.right.replace('?', t.answer));
        if (!close(L0, R0)) problems.push(`не рівно: ${row} (${L0} vs ${R0})`);
        if (!neg && evalJS(t.answer) <= 0) problems.push(`гиря ≤ 0 без від’ємних: ${row}`);
        if (evalJS(t.answer) === 0) problems.push(`гиря 0: ${row}`);
      }
      if (!neg && numbersOf(`${t.left} ${t.right}`).some((x) => x.startsWith('-'))) problems.push(`від’ємне без від’ємних: ${row}`);
    }
  }
  return problems;
}

// ---------- запис ----------
const SHOW_OP = { '+': '+', '-': '−', '*': '×', '/': '÷' };
const showNum = (t) => {
  const m = t.match(/^(-?)(\d+):(\d+\/\d+)$/);
  const s = m ? `${m[1]}${m[2]} ${m[3]}` : t;
  return s.replace(/^-/, '−').replace(/(\d)\.(\d)/, '$1,$2');
};
const show = (text) => text.split(' ').map((t) => SHOW_OP[t] ?? (t === '(' || t === ')' || t === '?' ? t : showNum(t))).join(' ').replace(/\( /g, '(').replace(/ \)/g, ')');
const ARROW = { L: '⬅', R: '➡', '=': '⚖' };
const showTask = (t) => `${show(t.left)} ⚖ ${show(t.right)} → ${t.kind === 'tilt' ? ARROW[t.answer] : showNum(t.answer)}`;

function write(levels) {
  const pack = {
    format: 'balance-pack v1',
    game: 'balance',
    steps: STEPS,
    levels: levels.map((lv) => ({ level: lv.level, group: lv.group, block: lv.block, cat: lv.cat, new: lv.new.map(rowOf), side: lv.side.map(rowOf), ...(lv.intro ? { intro: lv.intro } : {}) })),
  };
  fs.mkdirSync(path.join(OUT, 'pack'), { recursive: true });
  fs.writeFileSync(path.join(OUT, 'pack', 'balance.json'), JSON.stringify(pack, null, 1) + '\n');

  const rows = levels.map((lv) => `| ${lv.level} | ${lv.group} | ${lv.new.map((t) => t.kind).join(' ')} | ${lv.new.map((t) => `\`${showTask(t)}\``).join('<br>')} | \`${showTask(lv.side[0])}\` |`);
  const all = levels.flatMap((lv) => [...lv.new, ...lv.side]);
  const count = (kind) => all.filter((t) => t.kind === kind).length;
  const tilts = all.filter((t) => t.kind === 'tilt');
  const plan = [
    '<!-- plan:start -->',
    '### Рівні зі справжніми прикладами',
    '',
    'Порахував `build/balance.mjs`; пак гри — `pack/balance.json`. Бічне — перше з п’яти бічних (близнюк першого нового).',
    '',
    '| Рівень | Група | Види (по порядку) | Нові завдання (5) | Бічне (приклад) |',
    '| --- | --- | --- | --- | --- |',
    ...rows,
    '',
    '<!-- plan:end -->',
  ].join('\n');
  const verify = [
    '<!-- check:start -->',
    '## Перевірка',
    '',
    `- завдань: ${all.length} (нових ${levels.length * 5}, бічних ${levels.length * 5}); унікальних key: ${new Set(all.map((t) => `${t.kind}:${t.left}|${t.right}`)).size} ✔`,
    `- на рівень: 5 нових + 5 бічних у кожному з ${levels.length} рівнів ✔`,
    `- види: find ${count('find')}, fill ${count('fill')}, both ${count('both')}, tilt ${count('tilt')} (⬅ ${tilts.filter((t) => t.answer === 'L').length} · ⚖ ${tilts.filter((t) => t.answer === '=').length} · ➡ ${tilts.filter((t) => t.answer === 'R').length})`,
    '- кожну відповідь перераховано вдруге звичайними числами з тексту рядка ✔; без від’ємних чисел до рівня 51 і в групах A, B, C, D ✔',
    '- вступи: uk, en, pl ✔; підказки складає гра з чисел завдання (розділ «Підказки») ✔',
    '<!-- check:end -->',
  ].join('\n');
  const file = path.join(OUT, 'math_balance_scale.md');
  let md = fs.readFileSync(file, 'utf8');
  const put = (text, name, block, after) => {
    const re = new RegExp(`<!-- ${name}:start -->[\\s\\S]*?<!-- ${name}:end -->`);
    return re.test(text) ? text.replace(re, block) : text.replace(after, (m) => `${m}\n\n${block}`);
  };
  md = put(md, 'plan', plan, /Вступні фрази \(`intros`\)[^\n]*/);
  md = put(md, 'check', verify, /\n## Категорії\n[^\n]*\n[^\n]*/);
  fs.writeFileSync(file, md.replace(/\n{3,}/g, '\n\n'));
  return { tasks: all.length, find: count('find'), fill: count('fill'), both: count('both'), tilt: count('tilt') };
}

const levels = build();
const problems = check(levels);
if (problems.length) {
  console.error(problems.slice(0, 40).join('\n'));
  console.error(`${problems.length} problems`);
  process.exit(1);
}
console.log(JSON.stringify(write(levels)));
