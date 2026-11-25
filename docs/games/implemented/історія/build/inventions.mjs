// «Видатні Винаходи Світу» — вміст паку (game-task-pack v1), складений із даних `inventions_data.mjs`.
//
//   node docs/games/implemented/історія/build/inventions.mjs
//
// Пише `../pack/pack_inventions.md`: паспорт і T0001–T0005 з оригіналу (`docs/archive/2026-11-25/[PK] GAME_history_inventions_v1.md`),
// далі — завдання з даних. Потім: `node game/scripts/pack.mjs import <файл> --partial --subject history --game pack_inventions`.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { INVENTIONS as BASE, NEXT as BASE_NEXT, PICTURED, STEP1 } from './inventions_data.mjs';
import { STAGE2_INVENTIONS, STAGE2_NEXT } from './inventions_stage2.mjs';
import { STAGE3_INVENTIONS, STAGE3_NEXT } from './inventions_stage3.mjs';
import { canonize } from './originals.mjs';
import { FAMOUS, depthOf, extrasOf, layExtras } from './depth.mjs';
import { RETIRED, kept } from './retired.mjs';
for (const id of Object.keys(STAGE3_INVENTIONS)) if (BASE[id] || STAGE2_INVENTIONS[id]) throw new Error(`stage 3 repeats ${id}`);
const INVENTIONS = { ...BASE, ...STAGE2_INVENTIONS, ...STAGE3_INVENTIONS };
const NEXT = kept([...BASE_NEXT, ...STAGE2_NEXT, ...STAGE3_NEXT], RETIRED.inventions);

const HERE = new URL('.', import.meta.url);
const ORIGINAL = new URL('../../../../archive/2026-11-25/[PK] GAME_history_inventions_v1.md', HERE);
const OUT = new URL('../pack/pack_inventions.md', HERE);

const t = (uk, en, pl) => ({ uk, en, pl });
const fill = (tpl, map) => Object.fromEntries(Object.entries(tpl).map(([l, s]) => [l, s.replace(/\{(\w+)\}/g, (_, k) => map[k][l])]));
const I = INVENTIONS;
// Two inventions never share what the match slot says.
const seenKnown = new Map();
for (const [id, inv] of Object.entries(I)) {
  const k = inv.known.uk;
  if (seenKnown.has(k)) throw new Error(`${id} and ${seenKnown.get(k)} share «${k}»`);
  seenKnown.set(k, id);
}

const STEPS = { 1: STEP1, ...Object.fromEntries(NEXT.map((id, i) => [2 + i, [id]])) };
const LAST_STEP = Math.max(...Object.keys(STEPS).map(Number));

const BINS = [
  { id: 'move', emoji: '🚗', label: t('Транспорт і подорожі', 'Transport and travel', 'Transport i podróże') },
  { id: 'talk', emoji: '📞', label: t('Зв’язок і знання', 'Communication and knowledge', 'Łączność i wiedza') },
  { id: 'see', emoji: '🔬', label: t('Наука й вимірювання', 'Science and measuring', 'Nauka i pomiary') },
  { id: 'home', emoji: '🏠', label: t('Дім і енергія', 'Home and energy', 'Dom i energia') },
  { id: 'build', emoji: '🏛️', label: t('Споруди й чудеса', 'Buildings and wonders', 'Budowle i cuda') },
];
const CATEGORY = { move: 'energy_transport', talk: 'communication_media', see: 'medicine_science_it', home: 'ancient_mechanics', build: 'wonders_buildings' };

// Слова завдань — для будь-якої картки гри: винаходу, відкриття, споруди чи рекорду (як у грі країни).
const MYSTERY_ASK = t('Відкрий валізу дослідника: на що вказують ці три підказки?', 'Open the explorer’s case: what do these three clues point to?', 'Otwórz walizkę badacza: na co wskazują te trzy poszlaki?');
const NARROW = t('Залишилося чотири картки — серед них {name}.', 'Four cards are left — {name} is among them.', 'Zostały cztery karty — jest wśród nich {name}.');
const WHAT_ASK = t('Що з цього пов’язане з цим: {known}?', 'Which of these goes with this: {known}?', 'Co z tego wiąże się z tym: {known}?');
const MATCH_ASK = t('З’єднай кожну картку з тим, хто чи де її створив', 'Match each card with who made it or where it was made', 'Połącz każdą kartę z tym, kto lub gdzie ją stworzył');
const MATCH_H1 = t('Згадай, хто створив кожну річ і в якій країні.', 'Think who made each thing and in which country.', 'Pomyśl, kto stworzył każdą rzecz i w jakim kraju.');
const MATCH_H3 = t('Перша пара світиться: {name} — {known}.', 'The first pair is glowing: {name} — {known}.', 'Pierwsza para świeci: {name} — {known}.');
const CHRONO_ASK = t('Розстав скарби людства на часовій лінії: від найдавнішого до найновішого', 'Place the treasures of humankind on the timeline from the earliest to the latest', 'Ułóż skarby ludzkości na osi czasu: od najdawniejszego do najnowszego');
const CHRONO_ENDS = { uk: ['Найдавніше', 'Найновіше'], en: ['Earliest', 'Latest'], pl: ['Najdawniej', 'Najnowsze'] };
const CHRONO_H1 = t('Подумай, що з’явилося найдавніше, а що — найпізніше.', 'Think which came first and which came last.', 'Pomyśl, co pojawiło się najdawniej, a co najpóźniej.');
const CHRONO_H2 = t('Роки появи: {years}.', 'Years they appeared: {years}.', 'Lata powstania: {years}.');
const CHRONO_H3 = t('Перша картка на осі — {name}.', 'The first card on the timeline is {name}.', 'Pierwsza karta na osi to {name}.');
const SORT_ASK = t('У яку скриньку покласти картку «{name}»?', 'Which box does the card “{name}” go in?', 'Do którego pudełka włożyć kartę „{name}”?');
const SORT_H1 = t('Подумай, що показує картка і для чого це людям.', 'Think what the card shows and what people use it for.', 'Pomyśl, co pokazuje karta i do czego to służy ludziom.');
const SORT_H3 = t('Ця картка — у скриньці «{bin}».', 'This card goes in the box “{bin}”.', 'Ta karta trafia do pudełka „{bin}”.');
const yearOf = (y) => (y < 0 ? t(`${-y} р. до н. е.`, `${-y} BC`, `${-y} p.n.e.`) : t(`${y}`, `${y}`, `${y}`));
const year = (id) => {
  const y = yearOf(I[id].year);
  return I[id].approx ? t(`бл. ${y.uk}`, `c. ${y.en}`, `ok. ${y.pl}`) : y;
};

let seed = 20261126;
const random = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const shuffle = (list) => {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};
const knownBy = (step) => Object.entries(STEPS).filter(([s]) => Number(s) <= step).flatMap(([, ids]) => ids);
const stepOf = (id) => Number(Object.entries(STEPS).find(([, ids]) => ids.includes(id))[0]);
const card = (id) => ({ id, ...(PICTURED[id] ? { img: PICTURED[id] } : {}), emoji: I[id].emoji, label: I[id].name });
const others = (id, step) => shuffle(knownBy(step).filter((x) => x !== id)).sort((a, b) => stepOf(b) - stepOf(a)).slice(0, 8);

function mystery(id, step) {
  const p = I[id];
  return {
    key: `world_inv:mystery_${id}`, level: step, category: CATEGORY[p.field], mechanic: 'UI_MYSTERY_CASE', caseTheme: p.field === 'see' || p.field === 'home' ? 'lab' : 'suitcase', prompt: MYSTERY_ASK,
    clues: p.clues.map((c, i) => ({ id: `clue_${i + 1}`, ...c })),
    options: shuffle([id, ...others(id, step)]).map(card), correctId: id,
    hints: [
      { n: 1, kind: 'clue', board: 'pulse:clue_1', text: p.h1 },
      { n: 2, kind: 'strategy', board: 'pulse:clue_2,clue_3', text: p.h2 },
      { n: 3, kind: 'almost', board: 'narrow:4', text: fill(NARROW, { name: p.name }) },
    ],
  };
}

function what(id, step) {
  const p = I[id];
  return {
    key: `world_inv:what_${id}`, level: step, category: CATEGORY[p.field], mechanic: 'UI_GRID_CHOICE', prompt: fill(WHAT_ASK, { known: p.known }),
    options: shuffle([id, ...others(id, step)]).map(card), correctId: id,
    hints: [
      { n: 1, kind: 'clue', board: null, text: p.h1 },
      { n: 2, kind: 'strategy', board: null, text: p.h2 },
      { n: 3, kind: 'almost', board: 'narrow:4', text: fill(NARROW, { name: p.name }) },
    ],
  };
}

function match(ids, step) {
  const [lead] = ids;
  return {
    key: `world_inv:match_${[...ids].sort().join('_')}`, level: step, category: CATEGORY[I[lead].field], mechanic: 'UI_DRAG_MATCH', prompt: MATCH_ASK,
    items: ids.map((id) => ({ id, emoji: I[id].emoji, label: I[id].name })),
    slots: shuffle(ids).map((id) => ({ id: `slot_${id}`, emoji: I[id].clues[0].emoji, label: I[id].known })),
    pairs: Object.fromEntries(ids.map((id) => [id, `slot_${id}`])),
    hints: [
      { n: 1, kind: 'clue', board: null, text: MATCH_H1 },
      { n: 2, kind: 'strategy', board: null, text: I[lead].h1 },
      { n: 3, kind: 'almost', board: `pulse:${lead},slot_${lead}`, text: fill(MATCH_H3, { name: I[lead].name, known: I[lead].known }) },
    ],
  };
}

function chrono(ids, step) {
  const cards = [...ids].sort((a, b) => I[a].year - I[b].year);
  let initial = shuffle(cards);
  if (initial.every((c, i) => c === cards[i])) initial = [...cards].reverse();
  const years = Object.fromEntries(['uk', 'en', 'pl'].map((l) => [l, initial.map((id) => `${I[id].name[l]} — ${year(id)[l]}`).join(', ')]));
  return {
    key: `world_inv:chrono_${cards.join('_')}`, level: step, category: 'ancient_mechanics', mechanic: 'UI_CHRONO_SEQUENCE', prompt: CHRONO_ASK, timelineTheme: 'history_portal', ends: CHRONO_ENDS,
    cards: cards.map((id) => ({ id, emoji: I[id].emoji, label: I[id].name })), initial,
    hints: [
      { n: 1, kind: 'clue', board: null, text: CHRONO_H1 },
      { n: 2, kind: 'strategy', board: null, text: fill(CHRONO_H2, { years }) },
      { n: 3, kind: 'almost', board: `pulse:slot_1,${cards[0]}`, text: fill(CHRONO_H3, { name: I[cards[0]].name }) },
    ],
  };
}

function sorter(id, step) {
  const p = I[id];
  const bin = BINS.find((b) => b.id === p.field);
  return {
    key: `world_inv:sort_${id}`, level: step, category: CATEGORY[p.field], mechanic: 'UI_SORTER_BINS', prompt: fill(SORT_ASK, { name: p.name }),
    item: { id, emoji: p.emoji, label: p.name }, bins: BINS, correctBinId: p.field,
    hints: [
      { n: 1, kind: 'clue', board: null, text: SORT_H1 },
      { n: 2, kind: 'strategy', board: null, text: p.h1 },
      { n: 3, kind: 'almost', board: null, text: fill(SORT_H3, { bin: bin.label }) },
    ],
  };
}

/** Три винаходи (серед них `withId`), що з’явилися щонайменше за 60 років один від одного. */
function trioAround(withId, step, used) {
  const pool = shuffle(knownBy(step).filter((x) => x !== withId));
  for (let a = 0; a < pool.length; a += 1)
    for (let b = a + 1; b < pool.length; b += 1) {
      const ids = [withId, pool[a], pool[b]];
      const ys = ids.map((id) => I[id].year).sort((x, y) => x - y);
      const key = [...ids].sort((x, y) => I[x].year - I[y].year).join('_');
      if (ys[1] - ys[0] >= 60 && ys[2] - ys[1] >= 60 && !used.has(key)) {
        used.add(key);
        return ids;
      }
    }
  throw new Error(`no timeline around ${withId}`);
}

const used = new Set(['wheel_printing_press_airplane']);
const tasks = { 1: [mystery('telephone', 1), mystery('steam_train', 1), match(['paper', 'internet', 'wheel'], 1), sorter('light_bulb', 1), chrono(trioAround('paper', 1, used), 1)] };
// Глибина за відомістю (`depth.mjs`): про найвідоміші — до 10 різних питань, про менш відомі — основні 5.
const ORDER = Object.keys(STEPS).map(Number).sort((a, b) => a - b).flatMap((s) => STEPS[s]);
const RANK = new Map(ORDER.map((id, i) => [id, i]));
const depth = (id) => depthOf(RANK.get(id), ORDER.length, I[id].depth ?? (FAMOUS.has(id) ? 10 : undefined));
const baseCount = (id) => (stepOf(id) === 1 ? 1 : 5);
for (let step = 2; step <= LAST_STEP; step += 1) {
  const [a] = STEPS[step];
  const [e1, e2] = shuffle(knownBy(step - 1));
  tasks[step] = baseCount(a) === 5 ? [mystery(a, step), what(a, step), match([a, e1, e2], step), chrono(trioAround(a, step, used), step), sorter(a, step)] : [mystery(a, step), what(a, step), sorter(a, step)];
}
const DEPTH_CTX = { P: I, kind: 'thing', shuffle, card, peers: (id, step) => knownBy(step).filter((x) => x !== id), base: (kind, id, step) => ({ key: `world_inv:${kind}_${id}`, level: step, category: CATEGORY[I[id].field] }) };
for (const [s, list] of Object.entries(layExtras({ order: ORDER, stepOf, baseCount, depth, make: (id, at) => extrasOf(DEPTH_CTX, id, at) }))) tasks[s] = [...(tasks[s] ?? []), ...list];
const PATH_LAST = Math.max(...Object.keys(tasks).map(Number));

const original = readFileSync(ORIGINAL, 'utf8');
const head = original.slice(0, original.indexOf('## Рівень 1'));
const level1 = original.slice(original.indexOf('## Рівень 1'));
const first = canonize(JSON.parse(level1.slice(level1.indexOf('['), level1.lastIndexOf(']') + 1)), () => INVENTIONS);
let n = first.length;
const number = (task) => ({ id: `T${String(++n).padStart(4, '0')}`, ...task });
const block = (list) => '```json\n' + JSON.stringify(list, null, 2) + '\n```\n';
let out = head + '## Рівень 1 — Перші великі винаходи людства\n' + block([...first, ...tasks[1].map(number)]) + '\n';
for (let step = 2; step <= PATH_LAST; step += 1) if (tasks[step]?.length) out += `## Рівень ${step} — ${STEPS[step] ? I[STEPS[step][0]].name.uk : 'глибші питання'}\n` + block(tasks[step].map(number)) + '\n';
mkdirSync(new URL('.', OUT), { recursive: true });
writeFileSync(OUT, out);
console.log(`wrote ${decodeURIComponent(OUT.pathname)}: ${n} tasks, steps 1–${LAST_STEP}`);
