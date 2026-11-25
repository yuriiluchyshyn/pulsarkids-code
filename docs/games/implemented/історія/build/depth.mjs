// Глибина за відомістю (2026-11-25, `docs/games/implemented/ПРАВИЛА_ІГОР.md`): чим відоміша постать чи винахід для
// дитини, тим більше різних питань про неї — до 10 (Шевченко), а про маловідомих — 2–3. Додаткові питання складаються
// з тих самих даних картки (три докази, дві підказки, рік, чим відома), тож нічого нового вигадувати не треба.
//
// Порядок, у якому картка дістає додаткові питання (`extrasOf`), — від простих до глибших:
//   1. «Чия це річ: <доказ 1>?»            UI_GRID_CHOICE (портрети чи картки)
//   2. «Про кого ця підказка: <підказка 1>?»
//   3. «У якому столітті …?»                 (лише коли рік точний або далеко від межі століття)
//   4. «Що з цього належить …?»             (доказ серед доказів інших карток)
//   5. «Чия це річ: <доказ 2>?»
//   6. «Яка з цих речей від когось іншого?» (три свої докази й один чужий)
//   7. «Про кого ця підказка: <підказка 2>?»
//   8. «Чия це річ: <доказ 3>?»
//   9. «Що з цього належить …?»             (інший доказ)
// Підказки — без «не/ні/not/nie».
const t = (uk, en, pl) => ({ uk, en, pl });
const fill = (tpl, map) => Object.fromEntries(Object.entries(tpl).map(([l, s]) => [l, s.replace(/\{(\w+)\}/g, (_, k) => (typeof map[k] === 'string' ? map[k] : map[k][l]))]));

/**
 * Скільки всього питань про картку дістає дитина — за її місцем `rank` серед `count` карток гри (порядок відомості:
 * найвідоміші спершу), якщо дані не кажуть інакше (`depth`, 1–10). Кожна картка має свої 5 основних завдань (валіза,
 * «Хто це?», сортування, з’єднання, часова лінія); глибина додає до них:
 *   перші 15 % — до 10 питань, наступні 25 % — 8, наступні 30 % — 6, решта — лише основні 5.
 */
export function depthOf(rank, count, explicit) {
  if (explicit) return Math.max(1, Math.min(10, explicit));
  const f = rank / Math.max(1, count);
  if (f < 0.15) return 10;
  if (f < 0.4) return 8;
  if (f < 0.7) return 6;
  return 5;
}

/**
 * Картки, які кожна дитина знає, хоч і стоять на шляху далі (чудеса світу додано після винаходів): глибина 10, де б вони
 * не стояли.
 */
export const FAMOUS = new Set(['pyramids', 'great_wall', 'eiffel', 'colosseum', 'taj_mahal', 'statue_liberty', 'lego', 'penicillin', 'television', 'sophia', 'wawel', 'stanley_cup', 'cn_tower']);

const W = {
  person: {
    clue: t('Чия це річ: «{clue}»?', 'Whose is this: “{clue}”?', 'Do kogo to należy: „{clue}”?'),
    fact: t('Про кого ця підказка: «{fact}»', 'Who is this about: “{fact}”', 'O kim jest ta wskazówka: „{fact}”'),
    century: t('У якому столітті народилася постать «{name}»?', 'In which century was {name} born?', 'W którym wieku urodziła się postać „{name}”?'),
    which: t('Що з цього належить постаті «{name}»?', 'Which of these belongs to {name}?', 'Co z tego należy do postaci „{name}”?'),
    odd: t('Три з цих речей належать постаті «{name}». Яка — від когось іншого?', 'Three of these belong to {name}. Which one comes from someone else?', 'Trzy z tych rzeczy należą do postaci „{name}”. Która pochodzi od kogoś innego?'),
    other: t('Шукай річ, що пасує до іншої постаті.', 'Look for the thing that fits another person.', 'Szukaj rzeczy, która pasuje do innej postaci.'),
    twoLeft: t('Залишилося дві картки — одна з них від когось іншого.', 'Two cards are left — one of them comes from someone else.', 'Zostały dwie karty — jedna z nich pochodzi od kogoś innego.'),
  },
  thing: {
    clue: t('На що вказує ця підказка: «{clue}»?', 'What does this clue point to: “{clue}”?', 'Na co wskazuje ta poszlaka: „{clue}”?'),
    fact: t('Про що ця підказка: «{fact}»', 'What is this clue about: “{fact}”', 'Czego dotyczy ta wskazówka: „{fact}”'),
    century: t('З якого століття картка «{name}»?', 'Which century does “{name}” come from?', 'Z którego wieku pochodzi „{name}”?'),
    which: t('Що з цього пов’язане з карткою «{name}»?', 'Which of these goes with “{name}”?', 'Co z tego wiąże się z kartą „{name}”?'),
    odd: t('Три з цих підказок — про «{name}». Яка — про щось інше?', 'Three of these clues are about “{name}”. Which one is about something else?', 'Trzy z tych poszlak dotyczą „{name}”. Która dotyczy czegoś innego?'),
    other: t('Шукай підказку, що пасує до іншої картки.', 'Look for the clue that fits another card.', 'Szukaj poszlaki, która pasuje do innej karty.'),
    twoLeft: t('Залишилося дві картки — одна з них про щось інше.', 'Two cards are left — one of them is about something else.', 'Zostały dwie karty — jedna z nich dotyczy czegoś innego.'),
  },
};
const NARROW = t('Залишилося чотири картки — серед них {name}.', 'Four cards are left — {name} is among them.', 'Zostały cztery karty — jest wśród nich {name}.');
const NARROW_CLUE = t('Залишилося чотири картки — одна з них пасує до «{name}».', 'Four cards are left — one of them fits “{name}”.', 'Zostały cztery karty — jedna z nich pasuje do „{name}”.');
const REMEMBER = t('Згадай: {name} — {known}.', 'Remember: {name} — {known}.', 'Przypomnij sobie: {name} — {known}.');
const KNOWN_FOR = t('Ще одна підказка: {known}.', 'One more clue: {known}.', 'Jeszcze jedna wskazówka: {known}.');
const CLUE_TOO = t('Згадай ще й це: {clue}.', 'Think of this too: {clue}.', 'Pomyśl też o tym: {clue}.');
const CENTURY_H2 = t('Рік — {year}. Роки 1801–1900 — це XIX століття, 1901–2000 — XX.', 'The year is {year}. The years 1801–1900 are the 19th century, 1901–2000 the 20th.', 'Rok to {year}. Lata 1801–1900 to XIX wiek, 1901–2000 — XX.');
const CENTURY_H3 = t('Залишилося дві картки — серед них {century}.', 'Two cards are left — {century} is among them.', 'Zostały dwie karty — jest wśród nich {century}.');

const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI'];
const ordinal = (n) => `${n}${n % 10 === 1 && n % 100 !== 11 ? 'st' : n % 10 === 2 && n % 100 !== 12 ? 'nd' : n % 10 === 3 && n % 100 !== 13 ? 'rd' : 'th'}`;
/** Століття року (від’ємне — до н. е.): 1814 → 19, −427 → −5. */
const centuryOf = (year) => (year > 0 ? Math.ceil(year / 100) : -Math.ceil(-year / 100) || -1);
const centuryLabel = (c) => (c > 0 ? t(`${ROMAN[c]} століття`, `the ${ordinal(c)} century`, `${ROMAN[c]} wiek`) : t(`${ROMAN[-c]} ст. до н. е.`, `the ${ordinal(-c)} century BC`, `${ROMAN[-c]} wiek p.n.e.`));
const yearText = (y, approx) => {
  const base = y < 0 ? t(`${-y} р. до н. е.`, `${-y} BC`, `${-y} p.n.e.`) : t(`${y}`, `${y}`, `${y}`);
  return approx ? t(`бл. ${base.uk}`, `c. ${base.en}`, `ok. ${base.pl}`) : base;
};

/**
 * The extra questions of one card, best first (see the list at the top). `ctx` is the game's own:
 *   { key(kind, id) → string, base(id, step) → the task's head (key, level, only, category…), P, kind: 'person'|'thing',
 *     card(id) → an answer card, peers(id, step) → ids of other cards the child knows by `step`, shuffle }
 */
export function extrasOf(ctx, id, step) {
  const { P, kind, shuffle } = ctx;
  const p = P[id];
  const w = W[kind];
  const peers = (n) => shuffle(ctx.peers(id, step)).slice(0, n);
  const grid = (kindKey, extra) => ({ ...ctx.base(kindKey, id, step), mechanic: 'UI_GRID_CHOICE', ...extra });
  const out = [];

  const clueWho = (i) => {
    const others = peers(5);
    if (others.length < 3) return null;
    return grid(`clue${i + 1}`, {
      prompt: fill(w.clue, { clue: p.clues[i].label }),
      options: shuffle([id, ...others]).map(ctx.card), correctId: id,
      hints: [
        { n: 1, kind: 'clue', board: null, text: p.h1 },
        { n: 2, kind: 'strategy', board: null, text: p.h2 },
        { n: 3, kind: 'almost', board: 'narrow:4', text: fill(NARROW, { name: p.name }) },
      ],
    });
  };
  const factWho = (which) => {
    const others = peers(5);
    if (others.length < 3) return null;
    return grid(`fact_${which}`, {
      prompt: fill(w.fact, { fact: p[which] }),
      options: shuffle([id, ...others]).map(ctx.card), correctId: id,
      hints: [
        { n: 1, kind: 'clue', board: null, text: fill(KNOWN_FOR, { known: p.known }) },
        { n: 2, kind: 'strategy', board: null, text: fill(CLUE_TOO, { clue: p.clues[which === 'h1' ? 0 : 1].label }) },
        { n: 3, kind: 'almost', board: 'narrow:4', text: fill(NARROW, { name: p.name }) },
      ],
    });
  };
  const century = () => {
    const c = centuryOf(p.year);
    // A guessed year near the turn of a century could be either: such a card skips this question.
    if (p.approx && (((Math.abs(p.year) % 100) + 100) % 100 < 15 || ((Math.abs(p.year) % 100) + 100) % 100 > 85)) return null;
    const near = [c - 1, c + 1, c + 2, c - 2].filter((x) => x !== 0 && Math.abs(x) <= 21 && !(x > 21));
    const choices = [c, ...near.slice(0, 3)];
    if (c > 21 || choices.length < 4) return null;
    const cid = (x) => `c_${x < 0 ? `bc${-x}` : x}`;
    return grid('century', {
      prompt: fill(w.century, { name: p.name }),
      options: shuffle(choices).map((x) => ({ id: cid(x), emoji: '🕰️', label: centuryLabel(x) })), correctId: cid(c),
      hints: [
        { n: 1, kind: 'clue', board: null, text: p.h1 },
        { n: 2, kind: 'strategy', board: null, text: fill(CENTURY_H2, { year: yearText(p.year, p.approx) }) },
        { n: 3, kind: 'almost', board: 'narrow:2', text: fill(CENTURY_H3, { century: centuryLabel(c) }) },
      ],
    });
  };
  /** A clue of another card the child knows, whose words differ from every clue of this one. */
  const foreign = (n) => {
    const own = new Set(p.clues.map((c) => c.label.uk));
    const out2 = [];
    for (const other of shuffle(ctx.peers(id, step))) {
      const clue = shuffle(P[other].clues).find((c) => !own.has(c.label.uk) && !out2.some((o) => o.label.uk === c.label.uk));
      if (clue) out2.push({ id: `c_${other}`, emoji: clue.emoji, label: clue.label });
      if (out2.length === n) break;
    }
    return out2;
  };
  const whichClue = (i) => {
    const others = foreign(5);
    if (others.length < 3) return null;
    const mine = { id: 'c_own', emoji: p.clues[i].emoji, label: p.clues[i].label };
    return grid(`which${i + 1}`, {
      prompt: fill(w.which, { name: p.name }),
      options: shuffle([mine, ...others]), correctId: 'c_own',
      hints: [
        { n: 1, kind: 'clue', board: null, text: p.h1 },
        { n: 2, kind: 'strategy', board: null, text: fill(REMEMBER, { name: p.name, known: p.known }) },
        { n: 3, kind: 'almost', board: 'narrow:4', text: fill(NARROW_CLUE, { name: p.name }) },
      ],
    });
  };
  const oddOne = () => {
    const [stranger] = foreign(1);
    if (!stranger) return null;
    const mine = p.clues.map((c, i) => ({ id: `c_own${i + 1}`, emoji: c.emoji, label: c.label }));
    return grid('odd', {
      prompt: fill(w.odd, { name: p.name }),
      options: shuffle([...mine, stranger]), correctId: stranger.id,
      hints: [
        { n: 1, kind: 'clue', board: null, text: fill(REMEMBER, { name: p.name, known: p.known }) },
        { n: 2, kind: 'strategy', board: null, text: w.other },
        { n: 3, kind: 'almost', board: 'narrow:2', text: w.twoLeft },
      ],
    });
  };

  for (const make of [() => clueWho(0), () => factWho('h1'), century, () => whichClue(0), () => clueWho(1), oddOne, () => factWho('h2'), () => clueWho(2), () => whichClue(1)]) {
    const task = make();
    if (task) out.push(task);
  }
  return out;
}

/**
 * Lays the extra questions of every card on the path: a card new on step `s` with `depth` questions in all gets the
 * extras over and above the `base` it already has, on steps s+2, s+4, … — at most `perStep` extras on a step, so a
 * step stays a step (5 new + 5 recall). Returns { step → tasks }.
 */
export function layExtras({ order, stepOf, baseCount, depth, make, perStep = 3 }) {
  const load = new Map();
  const out = {};
  for (const id of order) {
    const extra = Math.max(0, depth(id) - baseCount(id));
    if (!extra) continue;
    let at = stepOf(id);
    let k = 0;
    while (k < extra) {
      at += 2;
      if ((load.get(at) ?? 0) >= perStep) continue;
      const tasks = make(id, at);
      const task = tasks[k];
      if (!task) break;
      (out[at] ??= []).push(task);
      load.set(at, (load.get(at) ?? 0) + 1);
      k += 1;
    }
  }
  return out;
}
