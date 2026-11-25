// «Видатні Винаходи {Країна}» — вміст паку, складений із `home_inventions_data.mjs`: Україна і Польща (кожне завдання — `only`).
//
//   node docs/games/implemented/історія/build/home_inventions.mjs
//
// Пише `../pack/pack_home_inventions.md`: паспорт і T0001–T0005 з оригіналу, далі — завдання України, потім Польщі.
// Потім: `node game/scripts/pack.mjs import <файл> --partial --subject history --game pack_home_inventions`.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { PICTURE_OF as UA_PL_PICTURES, PL, PL_NEXT, PL_STEP1, UA, UA_NEXT, UA_STEP1 } from './home_inventions_data.mjs';
import { CA, CA_NEXT, CA_STEP1, US, US_CA_PICTURES, US_NEXT, US_STEP1 } from './home_inventions_us_ca.mjs';
import { PL_MORE, PL_MORE_NEXT, UA_MORE, UA_MORE_NEXT } from './home_inventions_more.mjs';
import { CA_MORE, CA_MORE_NEXT, US_MORE, US_MORE_NEXT } from './home_inventions_more_us_ca.mjs';
import { canonize } from './originals.mjs';
import { CA_MORE2, CA_NEXT3, PL_MORE2, PL_NEXT3, UA_MORE2, UA_NEXT3, US_MORE2, US_NEXT3 } from './home_inventions_more2.mjs';
import { FAMOUS, depthOf, extrasOf, layExtras } from './depth.mjs';
import { RETIRED, kept } from './retired.mjs';
const KIND = 'thing';
const PICTURE_OF = { ...UA_PL_PICTURES, ...US_CA_PICTURES };

const HERE = new URL('.', import.meta.url);
const ORIGINAL = new URL('../../../../archive/2026-11-25/[PK] GAME_history_home_inventions_v1.md', HERE);
const OUT = new URL('../pack/pack_home_inventions.md', HERE);

const t = (uk, en, pl) => ({ uk, en, pl });
const fill = (tpl, map) => Object.fromEntries(Object.entries(tpl).map(([l, s]) => [l, s.replace(/\{(\w+)\}/g, (_, k) => map[k][l])]));

const BINS = [
  { id: 'move', emoji: '🚗', label: t('Транспорт і подорожі', 'Transport and travel', 'Transport i podróże') },
  { id: 'talk', emoji: '📞', label: t('Зв’язок і знання', 'Communication and knowledge', 'Łączność i wiedza') },
  { id: 'see', emoji: '🔬', label: t('Наука й медицина', 'Science and medicine', 'Nauka i medycyna') },
  { id: 'home', emoji: '🏠', label: t('Дім, побут і дозвілля', 'Home, everyday life and fun', 'Dom, życie codzienne i rozrywka') },
  { id: 'build', emoji: '🏛️', label: t('Споруди й чудеса', 'Buildings and wonders', 'Budowle i cuda') },
];
const CATEGORY = { move: 'home_aviation_space', talk: 'home_communication', see: 'home_medicine_chemistry', home: 'home_everyday', build: 'home_buildings' };

// Слова завдань — для будь-якої картки гри: винаходу, відкриття, споруди чи рекорду.
const ASK = t('Відкрий валізу дослідника: на що вказують ці три підказки?', 'Open the explorer’s case: what do these three clues point to?', 'Otwórz walizkę badacza: na co wskazują te trzy poszlaki?');
const MYSTERY_ASK = { lab: ASK, suitcase: ASK };
const NARROW = t('Залишилося чотири картки — серед них {name}.', 'Four cards are left — {name} is among them.', 'Zostały cztery karty — jest wśród nich {name}.');
const WHO_ASK = t('Що з цього пов’язане з цим: {known}?', 'Which of these goes with this: {known}?', 'Co z tego wiąże się z tym: {known}?');
const MATCH_ASK = t('З’єднай кожну картку з тим, хто чи де її створив', 'Match each card with who made it or where it was made', 'Połącz każdą kartę z tym, kto lub gdzie ją stworzył');
const MATCH_H1 = t('Згадай, хто створив кожну річ і в якому місті.', 'Think who made each thing and in which city.', 'Pomyśl, kto stworzył każdą rzecz i w jakim mieście.');
const MATCH_H3 = t('Перша пара світиться: {name} — {known}.', 'The first pair is glowing: {name} — {known}.', 'Pierwsza para świeci: {name} — {known}.');
const CHRONO_ASK = {
  ua: t('Розстав скарби України на часовій лінії: від найдавнішого до найновішого', 'Place the treasures of Ukraine on the timeline from the earliest to the latest', 'Ułóż skarby Ukrainy na osi czasu: od najdawniejszego do najnowszego'),
  pl: t('Розстав скарби Польщі на часовій лінії: від найдавнішого до найновішого', 'Place the treasures of Poland on the timeline from the earliest to the latest', 'Ułóż skarby Polski na osi czasu: od najdawniejszego do najnowszego'),
  us: t('Розстав скарби США на часовій лінії: від найдавнішого до найновішого', 'Place the treasures of the USA on the timeline from the earliest to the latest', 'Ułóż skarby USA na osi czasu: od najdawniejszego do najnowszego'),
  ca: t('Розстав скарби Канади на часовій лінії: від найдавнішого до найновішого', 'Place the treasures of Canada on the timeline from the earliest to the latest', 'Ułóż skarby Kanady na osi czasu: od najdawniejszego do najnowszego'),
};
const CHRONO_ENDS = { uk: ['Найдавніше', 'Найновіше'], en: ['Earliest', 'Latest'], pl: ['Najdawniej', 'Najnowsze'] };
const CHRONO_H1 = t('Подумай, що з’явилося найдавніше, а що — найпізніше.', 'Think which came first and which came last.', 'Pomyśl, co pojawiło się najdawniej, a co najpóźniej.');
const CHRONO_H2 = t('Роки появи: {years}.', 'Years they appeared: {years}.', 'Lata powstania: {years}.');
const CHRONO_H3 = t('Перша картка на осі — {name}.', 'The first card on the timeline is {name}.', 'Pierwsza karta na osi to {name}.');
const SORT_ASK = t('У яку скриньку покласти картку «{name}»?', 'Which box does the card “{name}” go in?', 'Do którego pudełka włożyć kartę „{name}”?');
const SORT_H3 = t('Ця картка — у скриньці «{bin}».', 'This card goes in the box “{bin}”.', 'Ta karta trafia do pudełka „{bin}”.');
const yearOf = (y) => (y < 0 ? t(`${-y} р. до н. е.`, `${-y} BC`, `${-y} p.n.e.`) : t(`${y}`, `${y}`, `${y}`));

let seed = 20261128;
const random = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const shuffle = (list) => {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};

/** Завдання однієї країни: `cc` — код (`only`), `P` — постаті, `steps` — хто новий на якому кроці. */
function country(cc, P, steps, used, step1) {
  const knownBy = (step) => Object.entries(steps).filter(([s]) => Number(s) <= step).flatMap(([, ids]) => ids);
  const stepOf = (id) => Number(Object.entries(steps).find(([, ids]) => ids.includes(id))[0]);
  const year = (id) => {
    const y = yearOf(P[id].year);
    return P[id].approx ? t(`бл. ${y.uk}`, `c. ${y.en}`, `ok. ${y.pl}`) : y;
  };
  const card = (id) => ({ id, ...(PICTURE_OF[cc][id] ? { img: PICTURE_OF[cc][id] } : {}), emoji: P[id].emoji, label: P[id].name });
  const others = (id, step) => shuffle(knownBy(step).filter((x) => x !== id)).sort((a, b) => stepOf(b) - stepOf(a)).slice(0, 8);
  const base = (kind, id, step, mechanic) => ({ key: `home_inv:${cc}:${kind}_${id}`, only: [cc], level: step, category: CATEGORY[P[id]?.field] ?? 'home_everyday', mechanic });

  const mystery = (id, step) => {
    const p = P[id];
    const theme = p.field === 'see' || p.field === 'home' ? 'lab' : 'suitcase';
    return {
      ...base('mystery', id, step, 'UI_MYSTERY_CASE'), category: CATEGORY[p.field], caseTheme: theme, prompt: MYSTERY_ASK[theme],
      clues: p.clues.map((c, i) => ({ id: `clue_${i + 1}`, ...c })), options: shuffle([id, ...others(id, step)]).map(card), correctId: id,
      hints: [
        { n: 1, kind: 'clue', board: 'pulse:clue_1', text: p.h1 },
        { n: 2, kind: 'strategy', board: 'pulse:clue_2,clue_3', text: p.h2 },
        { n: 3, kind: 'almost', board: 'narrow:4', text: fill(NARROW, { name: p.name }) },
      ],
    };
  };
  const who = (id, step) => {
    const p = P[id];
    return {
      ...base('who', id, step, 'UI_GRID_CHOICE'), category: CATEGORY[p.field], prompt: fill(WHO_ASK, { known: p.known }),
      options: shuffle([id, ...others(id, step)]).map(card), correctId: id,
      hints: [
        { n: 1, kind: 'clue', board: null, text: p.h1 },
        { n: 2, kind: 'strategy', board: null, text: p.h2 },
        { n: 3, kind: 'almost', board: 'narrow:4', text: fill(NARROW, { name: p.name }) },
      ],
    };
  };
  const match = (ids, step) => {
    const [lead] = ids;
    return {
      key: `home_inv:${cc}:match_${[...ids].sort().join('_')}`, only: [cc], level: step, category: CATEGORY[P[lead].field], mechanic: 'UI_DRAG_MATCH', prompt: MATCH_ASK,
      items: ids.map((id) => ({ id, emoji: P[id].emoji, label: P[id].name })),
      slots: shuffle(ids).map((id) => ({ id: `slot_${id}`, emoji: P[id].clues[0].emoji, label: P[id].known })),
      pairs: Object.fromEntries(ids.map((id) => [id, `slot_${id}`])),
      hints: [
        { n: 1, kind: 'clue', board: null, text: MATCH_H1 },
        { n: 2, kind: 'strategy', board: null, text: P[lead].h1 },
        { n: 3, kind: 'almost', board: `pulse:${lead},slot_${lead}`, text: fill(MATCH_H3, { name: P[lead].name, known: P[lead].known }) },
      ],
    };
  };
  const chrono = (ids, step) => {
    const cards = [...ids].sort((a, b) => P[a].year - P[b].year);
    let initial = shuffle(cards);
    if (initial.every((c, i) => c === cards[i])) initial = [...cards].reverse();
    const years = Object.fromEntries(['uk', 'en', 'pl'].map((l) => [l, initial.map((id) => `${P[id].name[l]} — ${year(id)[l]}`).join(', ')]));
    return {
      key: `home_inv:${cc}:chrono_${cards.join('_')}`, only: [cc], level: step, category: 'home_everyday', mechanic: 'UI_CHRONO_SEQUENCE', prompt: CHRONO_ASK[cc], timelineTheme: 'history_portal', ends: CHRONO_ENDS,
      cards: cards.map((id) => ({ id, emoji: P[id].emoji, label: P[id].name })), initial,
      hints: [
        { n: 1, kind: 'clue', board: null, text: CHRONO_H1 },
        { n: 2, kind: 'strategy', board: null, text: fill(CHRONO_H2, { years }) },
        { n: 3, kind: 'almost', board: `pulse:slot_1,${cards[0]}`, text: fill(CHRONO_H3, { name: P[cards[0]].name }) },
      ],
    };
  };
  const sorter = (id, step) => {
    const p = P[id];
    const bin = BINS.find((b) => b.id === p.field);
    return {
      ...base('sort', id, step, 'UI_SORTER_BINS'), category: CATEGORY[p.field], prompt: fill(SORT_ASK, { name: p.name }),
      item: { id, emoji: p.emoji, label: p.name }, bins: BINS, correctBinId: p.field,
      hints: [
        { n: 1, kind: 'clue', board: null, text: p.h1 },
        { n: 2, kind: 'strategy', board: null, text: p.h2 },
        { n: 3, kind: 'almost', board: null, text: fill(SORT_H3, { bin: bin.label }) },
      ],
    };
  };
  const trioAround = (withId, step) => {
    const pool = shuffle(knownBy(step).filter((x) => x !== withId));
    for (let a = 0; a < pool.length; a += 1)
      for (let b = a + 1; b < pool.length; b += 1) {
        const ids = [withId, pool[a], pool[b]];
        const ys = ids.map((id) => P[id].year).sort((x, y) => x - y);
        const key = [...ids].sort((x, y) => P[x].year - P[y].year).join('_');
        if (ys[1] - ys[0] >= 25 && ys[2] - ys[1] >= 25 && !used.has(key)) {
          used.add(key);
          return ids;
        }
      }
    throw new Error(`no timeline around ${withId}`);
  };

  const tasks = { 1: step1({ mystery, match, sorter, chrono, trioAround }) };
  const itemsLast = Math.max(...Object.keys(steps).map(Number));
  // Глибина за відомістю (`depth.mjs`): про найвідоміших — до 10 різних питань, про менш відомих — основні 5.
  const order = Object.keys(steps).map(Number).sort((a, b) => a - b).flatMap((s) => steps[s]);
  const rank = new Map(order.map((id, i) => [id, i]));
  const depth = (id) => depthOf(rank.get(id), order.length, P[id].depth ?? (FAMOUS.has(id) ? 10 : undefined));
  const baseCount = (id) => (stepOf(id) === 1 ? 1 : 5);
  for (let step = 2; step <= itemsLast; step += 1) {
    const [a] = steps[step];
    const [e1, e2] = shuffle(knownBy(step - 1));
    tasks[step] = baseCount(a) === 5 ? [mystery(a, step), who(a, step), match([a, e1, e2], step), chrono(trioAround(a, step), step), sorter(a, step)] : [mystery(a, step), who(a, step), sorter(a, step)];
  }
  const ctx = { P, kind: KIND, shuffle, card, peers: (id, step) => knownBy(step).filter((x) => x !== id), base: (kind, id, step) => ({ ...base(kind, id, step, 'UI_GRID_CHOICE'), category: CATEGORY[P[id].field] }) };
  const extra = layExtras({ order, stepOf, baseCount, depth, make: (id, at) => extrasOf(ctx, id, at) });
  for (const [s, list] of Object.entries(extra)) tasks[s] = [...(tasks[s] ?? []), ...list];
  const last = Math.max(...Object.keys(tasks).map(Number));
  return { tasks, last, title: (step) => (steps[step] ? P[steps[step][0]].name.uk : 'глибші питання') };
}

const stepsOf = (first, next) => ({ 1: first, ...Object.fromEntries(next.map((id, i) => [2 + i, [id]])) });
/** Винаходи країни + розширення (відкриття, споруди, рекорди) — без повторів id. */
const merged = (base, more, cc) => {
  for (const id of Object.keys(more)) if (base[id]) throw new Error(`${cc}: ${id} is already in the data`);
  return { ...base, ...more };
};
const UA_ALL = merged(merged(UA, UA_MORE, 'ua'), UA_MORE2, 'ua');
const PL_ALL = merged(merged(PL, PL_MORE, 'pl'), PL_MORE2, 'pl');
const US_ALL = merged(merged(US, US_MORE, 'us'), US_MORE2, 'us');
const CA_ALL = merged(merged(CA, CA_MORE, 'ca'), CA_MORE2, 'ca');
const R = RETIRED.home_inventions;
/** Step 1 of a country holds ten cards: the case of the first step shows nine. Short of them, the next ones move in. */
const stepsOfTen = (first, next) => stepsOf([...first, ...next.slice(0, Math.max(0, 10 - first.length))], next.slice(Math.max(0, 10 - first.length)));
const ua = country('ua', UA_ALL, stepsOfTen(kept(UA_STEP1, R.ua), kept([...UA_NEXT, ...UA_MORE_NEXT, ...UA_NEXT3], R.ua)), new Set(['kerosene_lamp_tram_mriya']), (f) => [
  f.mystery('welding', 1), f.mystery('mriya', 1), f.match(['tram', 'beehive', 'xray_tube'], 1), f.sorter('mesm', 1), f.chrono(f.trioAround('beehive', 1), 1),
]);
const pl = country('pl', PL_ALL, stepsOfTen(kept(PL_STEP1, R.pl), kept([...PL_NEXT, ...PL_MORE_NEXT, ...PL_NEXT3], R.pl)), new Set(), (f) => [
  f.mystery('vitamins', 1), f.mystery('enigma', 1), f.match(['esperanto', 'mine_detector', 'lunar_rover_wheels'], 1), f.sorter('walkie_talkie', 1), f.chrono(f.trioAround('esperanto', 1), 1),
]);

const us = country('us', US_ALL, stepsOfTen(kept(US_STEP1, R.us), kept([...US_NEXT, ...US_MORE_NEXT, ...US_NEXT3], R.us)), new Set(), (f) => [
  f.mystery('model_t', 1), f.mystery('cookie', 1), f.match(['telegraph', 'crayons', 'ferris_wheel'], 1), f.sorter('elevator', 1), f.chrono(f.trioAround('lightning_rod', 1), 1),
]);
const ca = country('ca', CA_ALL, stepsOfTen(kept(CA_STEP1, R.ca), kept([...CA_NEXT, ...CA_MORE_NEXT, ...CA_NEXT3], R.ca)), new Set(), (f) => [
  f.mystery('insulin', 1), f.mystery('basketball', 1), f.match(['snowmobile', 'canadarm', 'imax'], 1), f.sorter('peanut_butter', 1), f.chrono(f.trioAround('time_zones', 1), 1),
]);

const original = readFileSync(ORIGINAL, 'utf8');
const head = original.slice(0, original.indexOf('## Рівень 1'));
const level1 = original.slice(original.indexOf('## Рівень 1'));
// Оригінал: у валізі Сікорського були «Штучний супутник Землі» (світовий, у пак України він не входить), у валізі
// Чохральського — «Кіноапарат плеограф» і «Автомобільні склоочисники» (у пак Польщі вони не входять): на їхні місця
// стають винаходи 1-го кроку тієї ж країни. Підказка 3 Чохральського — з новою назвою картки.
const first = canonize(JSON.parse(level1.slice(level1.indexOf('['), level1.lastIndexOf(']') + 1)), (task) => ({ ua: UA_ALL, pl: PL_ALL })[task.only[0]], {
  replace: { satellite: 'sophia', pleograph: 'walkie_talkie', wipers: 'typhus_vaccine', liquid_air: 'esperanto' },
  text: [
    ['T0004', 'обери вирощування монокристалів кремнію', 'обери метод Чохральського'],
    ['T0004', 'pick growing silicon single crystals', 'pick the Czochralski method'],
    ['T0004', 'wybierz hodowlę monokryształów krzemu', 'wybierz metodę Czochralskiego'],
  ],
});
let n = first.length;
const number = (task) => ({ id: `T${String(++n).padStart(4, '0')}`, ...task });
const block = (list) => '```json\n' + JSON.stringify(list, null, 2) + '\n```\n';
let out = head + '## Рівень 1 — Перші великі винаходи країни (`ua`, `pl`)\n' + block(first) + '\n';
for (const [label, c] of [['🇺🇦', ua], ['🇵🇱', pl], ['🇺🇸', us], ['🇨🇦', ca]]) {
  out += `## Рівень 1 — ${label} перші великі винаходи\n` + block(c.tasks[1].map(number)) + '\n';
  for (let step = 2; step <= c.last; step += 1) if (c.tasks[step]?.length) out += `## Рівень ${step} — ${label} ${c.title(step)}\n` + block(c.tasks[step].map(number)) + '\n';
}
mkdirSync(new URL('.', OUT), { recursive: true });
writeFileSync(OUT, out);
console.log(`wrote ${decodeURIComponent(OUT.pathname)}: ${n} tasks, ua 1–${ua.last}, pl 1–${pl.last}`);
