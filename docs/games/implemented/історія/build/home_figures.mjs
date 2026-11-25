// «Видатні Постаті {Країна}» — вміст паку, складений із `home_figures_data.mjs`: Україна і Польща (кожне завдання — `only`).
//
//   node docs/games/implemented/історія/build/home_figures.mjs
//
// Пише `../pack/pack_home_figures.md`: паспорт і T0001–T0005 з оригіналу, далі — завдання України, потім Польщі.
// Потім: `node game/scripts/pack.mjs import <файл> --partial --subject history --game pack_home_figures`.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { PL, PL_NEXT, PL_STEP1, PORTRAIT_OF as UA_PL_PORTRAITS, UA, UA_NEXT, UA_STEP1 } from './home_figures_data.mjs';
import { CA, CA_NEXT, CA_STEP1, US, US_CA_PORTRAITS, US_NEXT, US_STEP1 } from './home_figures_us_ca.mjs';
import { PL_MORE, PL_MORE_NEXT, UA_MORE, UA_MORE_NEXT } from './home_figures_more.mjs';
import { CA_MORE, CA_MORE_NEXT, US_MORE, US_MORE_NEXT } from './home_figures_more_us_ca.mjs';
import { canonize } from './originals.mjs';
import { FAMOUS, depthOf, extrasOf, layExtras } from './depth.mjs';
import { RETIRED, kept } from './retired.mjs';
const KIND = 'person';
const PORTRAIT_OF = { ...UA_PL_PORTRAITS, ...US_CA_PORTRAITS };

/** A country's people with its next portion — no id twice, no two people sharing what the match slot says. */
const merged = (base, more, cc) => {
  for (const id of Object.keys(more)) if (base[id]) throw new Error(`${cc}: ${id} is already in the data`);
  const all = { ...base, ...more };
  const seen = new Map();
  for (const [id, p] of Object.entries(all)) {
    if (seen.has(p.known.uk)) throw new Error(`${cc}: ${id} and ${seen.get(p.known.uk)} share «${p.known.uk}»`);
    seen.set(p.known.uk, id);
  }
  return all;
};
const UA_ALL = merged(UA, UA_MORE, 'ua');
const PL_ALL = merged(PL, PL_MORE, 'pl');
const US_ALL = merged(US, US_MORE, 'us');
const CA_ALL = merged(CA, CA_MORE, 'ca');

const HERE = new URL('.', import.meta.url);
const ORIGINAL = new URL('../../../../archive/2026-11-25/[PK] GAME_history_home_figures_v1.md', HERE);
const OUT = new URL('../pack/pack_home_figures.md', HERE);

const t = (uk, en, pl) => ({ uk, en, pl });
const fill = (tpl, map) => Object.fromEntries(Object.entries(tpl).map(([l, s]) => [l, s.replace(/\{(\w+)\}/g, (_, k) => map[k][l])]));

const BINS = [
  { id: 'rule', emoji: '👑', label: t('Правителі, герої й громадські діячі', 'Leaders, heroes and public figures', 'Władcy, bohaterowie i działacze') },
  { id: 'word', emoji: '📖', label: t('Письменники й поети', 'Writers and poets', 'Pisarze i poeci') },
  { id: 'art', emoji: '🎨', label: t('Митці й музиканти', 'Artists and musicians', 'Artyści i muzycy') },
  { id: 'science', emoji: '🔬', label: t('Учені, винахідники й мандрівники', 'Scientists, inventors and explorers', 'Uczeni, wynalazcy i podróżnicy') },
];
const CATEGORY = { rule: 'home_rulers_heroes', word: 'home_literature_word', art: 'home_art_music', science: 'home_science_space' };

const MYSTERY_ASK = {
  lab: t('Відкрий валізу дослідника: кому належать ці три предмети?', 'Open the explorer’s case: who do these three items belong to?', 'Otwórz walizkę badacza: do kogo należą te trzy przedmioty?'),
  suitcase: t('Відкрий валізу мандрівника: кому належать ці три речі?', 'Open the traveller’s case: whose are these three things?', 'Otwórz walizkę podróżnika: do kogo należą te trzy rzeczy?'),
};
const NARROW = t('Залишилося чотири картки — серед них {name}.', 'Four cards are left — {name} is among them.', 'Zostały cztery karty — jest wśród nich {name}.');
const WHO_ASK = t('Про кого це: {known}?', 'Who is this about: {known}?', 'O kim to jest: {known}?');
const MATCH_ASK = t('З’єднай кожну постать із тим, чим вона прославилася', 'Match each person with what they are famous for', 'Połącz każdą postać z tym, z czego zasłynęła');
const MATCH_H1 = t('Згадай, хто з них правитель, хто письменник, хто митець, а хто вчений.', 'Think who is a ruler, who is a writer, who is an artist and who is a scientist.', 'Pomyśl, kto jest władcą, kto pisarzem, kto artystą, a kto uczonym.');
const MATCH_H3 = t('Перша пара світиться: {name} — {known}.', 'The first pair is glowing: {name} — {known}.', 'Pierwsza para świeci: {name} — {known}.');
const CHRONO_ASK = {
  ua: t('Розстав постаті історії України на часовій лінії: від найдавнішої до найновішої', 'Place figures of Ukrainian history on the timeline from earliest to latest', 'Ułóż postaci historii Ukrainy na osi czasu: od najdawniejszej do najnowszej'),
  pl: t('Розстав постаті історії Польщі на часовій лінії: від найдавнішої до найновішої', 'Place figures of Polish history on the timeline from earliest to latest', 'Ułóż postaci historii Polski na osi czasu: od najdawniejszej do najnowszej'),
  us: t('Розстав постаті історії США на часовій лінії: від найдавнішої до найновішої', 'Place figures of US history on the timeline from earliest to latest', 'Ułóż postaci historii USA na osi czasu: od najdawniejszej do najnowszej'),
  ca: t('Розстав постаті історії Канади на часовій лінії: від найдавнішої до найновішої', 'Place figures of Canadian history on the timeline from earliest to latest', 'Ułóż postaci historii Kanady na osi czasu: od najdawniejszej do najnowszej'),
};
const CHRONO_ENDS = { uk: ['Найдавніше', 'Найновіше'], en: ['Earliest', 'Latest'], pl: ['Najdawniej', 'Najnowsze'] };
const CHRONO_H1 = t('Подумай, хто з них жив найдавніше, а хто — найближче до нас.', 'Think who lived longest ago and who lived closest to our time.', 'Pomyśl, kto z nich żył najdawniej, a kto najbliżej naszych czasów.');
const CHRONO_H2 = t('Роки народження: {years}.', 'Years of birth: {years}.', 'Lata urodzenia: {years}.');
const CHRONO_H3 = t('Перша картка на осі — {name}.', 'The first card on the timeline is {name}.', 'Pierwsza karta na osi to {name}.');
const SORT_ASK = t('У яку скриньку покласти картку «{name}»?', 'Which box does the card “{name}” go in?', 'Do którego pudełka włożyć kartę „{name}”?');
const SORT_H3 = t('Ця постать — у скриньці «{bin}».', 'This person goes in the box “{bin}”.', 'Ta postać trafia do pudełka „{bin}”.');
const yearOf = (y) => (y < 0 ? t(`${-y} р. до н. е.`, `${-y} BC`, `${-y} p.n.e.`) : t(`${y}`, `${y}`, `${y}`));

let seed = 20261127;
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
  const card = (id) => ({ id, ...(PORTRAIT_OF[id] ? { img: `people/${PORTRAIT_OF[id]}` } : {}), emoji: P[id].emoji, label: P[id].name });
  const others = (id, step) => shuffle(knownBy(step).filter((x) => x !== id)).sort((a, b) => stepOf(b) - stepOf(a)).slice(0, 8);
  const base = (kind, id, step, mechanic) => ({ key: `home_fig:${cc}:${kind}_${id}`, only: [cc], level: step, category: CATEGORY[P[id.split('_')[0]]?.field ?? 'rule'] ?? 'home_rulers_heroes', mechanic });

  const mystery = (id, step) => {
    const p = P[id];
    const theme = p.field === 'science' ? 'lab' : 'suitcase';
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
      key: `home_fig:${cc}:match_${[...ids].sort().join('_')}`, only: [cc], level: step, category: CATEGORY[P[lead].field], mechanic: 'UI_DRAG_MATCH', prompt: MATCH_ASK,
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
      key: `home_fig:${cc}:chrono_${cards.join('_')}`, only: [cc], level: step, category: 'home_rulers_heroes', mechanic: 'UI_CHRONO_SEQUENCE', prompt: CHRONO_ASK[cc], timelineTheme: 'history_portal', ends: CHRONO_ENDS,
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
        if (ys[1] - ys[0] >= 60 && ys[2] - ys[1] >= 60 && !used.has(key)) {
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
const R = RETIRED.home_figures;
const ua = country('ua', UA_ALL, stepsOf(UA_STEP1, kept([...UA_NEXT, ...UA_MORE_NEXT], R.ua)), new Set(['yaroslav_khmelnytsky_kadenyuk']), (f) => [
  f.mystery('shevchenko', 1), f.mystery('yaroslav', 1), f.match(['lesia', 'franko', 'skovoroda'], 1), f.sorter('lysenko', 1), f.chrono(f.trioAround('olha', 1), 1),
]);
const pl = country('pl', PL_ALL, stepsOf(PL_STEP1, kept([...PL_NEXT, ...PL_MORE_NEXT], R.pl)), new Set(), (f) => [
  f.mystery('chopin', 1), f.mystery('mieszko', 1), f.match(['mickiewicz', 'kosciuszko', 'korczak'], 1), f.sorter('copernicus', 1), f.chrono(f.trioAround('jadwiga', 1), 1),
]);

const us = country('us', US_ALL, stepsOf(US_STEP1, kept([...US_NEXT, ...US_MORE_NEXT], R.us)), new Set(), (f) => [
  f.mystery('washington', 1), f.mystery('armstrong', 1), f.match(['tubman', 'twain', 'edison'], 1), f.sorter('franklin', 1), f.chrono(f.trioAround('franklin', 1), 1),
]);
const ca = country('ca', CA_ALL, stepsOf(CA_STEP1, kept([...CA_NEXT, ...CA_MORE_NEXT], R.ca)), new Set(), (f) => [
  f.mystery('banting', 1), f.mystery('naismith', 1), f.match(['montgomery', 'gretzky', 'hadfield'], 1), f.sorter('carr', 1), f.chrono(f.trioAround('cartier', 1), 1),
]);

const original = readFileSync(ORIGINAL, 'utf8');
const head = original.slice(0, original.indexOf('## Рівень 1'));
const level1 = original.slice(original.indexOf('## Рівень 1'));
const first = canonize(JSON.parse(level1.slice(level1.indexOf('['), level1.lastIndexOf(']') + 1)), (task) => ({ ua: UA, pl: PL })[task.only[0]]);
let n = first.length;
const number = (task) => ({ id: `T${String(++n).padStart(4, '0')}`, ...task });
const block = (list) => '```json\n' + JSON.stringify(list, null, 2) + '\n```\n';
let out = head + '## Рівень 1 — Перші великі імена країни (`ua`, `pl`)\n' + block(first) + '\n';
for (const [label, c] of [['🇺🇦', ua], ['🇵🇱', pl], ['🇺🇸', us], ['🇨🇦', ca]]) {
  out += `## Рівень 1 — ${label} перші великі імена\n` + block(c.tasks[1].map(number)) + '\n';
  for (let step = 2; step <= c.last; step += 1) if (c.tasks[step]?.length) out += `## Рівень ${step} — ${label} ${c.title(step)}\n` + block(c.tasks[step].map(number)) + '\n';
}
mkdirSync(new URL('.', OUT), { recursive: true });
writeFileSync(OUT, out);
console.log(`wrote ${decodeURIComponent(OUT.pathname)}: ${n} tasks, ua 1–${ua.last}, pl 1–${pl.last}, us 1–${us.last}, ca 1–${ca.last}`);
