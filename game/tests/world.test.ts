import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  GRAND_ID,
  PLANET_COUNT,
  SPACEPORT_ID,
  balanceOf,
  isRetiredWorldKey,
  itemCost,
  lossKey,
  ownedKey,
  parseOwned,
  planetItems,
  planetResidents,
  residentCount,
  residentKey,
  residentKindOf,
  residentsNeeded,
  residentsOn,
  sellPrice,
  shopState,
  solarSystem,
  spentOn,
} from '../src/core/child/world/world.ts';

const statusOf = (state: ReturnType<typeof shopState>, id: string) => state.find((s) => s.item.id === id)!;
const LANGS = ['uk', 'en', 'pl'] as const;

test('every planet has its own things, in its own number, named in every language', () => {
  const shapes = new Set<string>();
  const lengths = new Set<number>();
  for (let planet = 1; planet <= PLANET_COUNT; planet += 1) {
    const items = planetItems(planet);
    lengths.add(items.length);
    shapes.add(items.map((i) => i.shape).join());
    assert.equal(new Set(items.map((i) => i.id)).size, items.length, `planet ${planet}: two things share an id`);
    assert.ok(items.some((i) => i.id === SPACEPORT_ID) && items.some((i) => i.id === GRAND_ID), `planet ${planet}: the spaceport and the grand build`);
    assert.ok(items.filter((i) => i.kind === 'decor').length >= 5, `planet ${planet}: too few decorations`);
    for (const lang of LANGS) {
      const named = planetItems(planet, lang);
      assert.ok(named.every((i) => i.name.trim() && i.name !== i.id), `planet ${planet} (${lang}): a thing has no name in world.json`);
      assert.equal(new Set(named.map((i) => i.name)).size, named.length, `planet ${planet} (${lang}): two things share a name`);
      assert.ok(planetResidents(planet, lang).every((r) => r.name.trim() && r.name !== r.kind), `planet ${planet} (${lang}): a resident has no name`);
    }
  }
  assert.equal(shapes.size, PLANET_COUNT, 'two planets are built of the same things');
  assert.ok(lengths.size > 1, 'every planet has as many things as the others');
});

test('prices grow along a planet and from planet to planet', () => {
  assert.equal(itemCost('b0', 1), 30);
  assert.equal(itemCost(GRAND_ID, 1), 800);
  assert.equal(itemCost(SPACEPORT_ID, 1), 650);
  assert.equal(itemCost('d0', 1), 12);
  assert.equal(itemCost('b0', 5), 60, 'a quarter dearer on every next planet');
  assert.equal(itemCost('b99', 1), 0);
  assert.equal(itemCost('x1', 1), 0);
  for (let planet = 1; planet <= PLANET_COUNT; planet += 1) {
    const total = planetItems(planet).reduce((sum, i) => sum + i.cost, 0);
    assert.ok(total >= 2800, `planet ${planet}: the whole planet is a long project, but costs only ${total}`);
  }
});

test('a purchase names its planet and no theme', () => {
  assert.equal(ownedKey('b3', 3), 'build:p3:b3');
  assert.deepEqual(parseOwned('build:p3:b3'), { planet: 3, id: 'b3' });
  assert.equal(parseOwned('lego:crown'), null);
  assert.equal(parseOwned('world:lego:b3'), null, 'the old theme worlds count for nothing');
  assert.ok(isRetiredWorldKey('world:lego:p3:b3') && isRetiredWorldKey('worldloss:40:x') && !isRetiredWorldKey('build:p1:b0'));
  assert.equal(spentOn([ownedKey('b0', 1), ownedKey('b0', 5), 'unicorns:crown', 'world:lego:b9']), 30 + 60);
  assert.equal(balanceOf(10, [ownedKey('b0', 1)]), 0, 'never negative');
});

test('items are affordable, being saved for, or owned; the grand build waits for everything else', () => {
  const items = planetItems(1);
  const state = shopState(items, new Set(['b0']), 60);
  assert.equal(statusOf(state, 'b0').status, 'owned');
  assert.equal(statusOf(state, 'd0').status, 'affordable');
  assert.equal(statusOf(state, 'b3').status, 'saving');
  const others = new Set(items.filter((i) => i.kind === 'building' && i.id !== GRAND_ID).map((i) => i.id));
  assert.equal(statusOf(shopState(items, new Set(['b0']), 9999), GRAND_ID).status, 'locked');
  others.delete(SPACEPORT_ID);
  assert.equal(statusOf(shopState(items, others, 9999), GRAND_ID).status, 'locked', 'the spaceport too');
  assert.equal(statusOf(shopState(items, new Set([...others, SPACEPORT_ID]), 9999), GRAND_ID).status, 'affordable');
});

test('selling returns 80% of the price and the rest is lost for good', () => {
  const cost = itemCost('b3', 1);
  assert.equal(sellPrice('b3', 1), Math.floor(cost * 0.8));
  assert.equal(balanceOf(1000, [ownedKey('b3', 1)]), 1000 - cost);
  const loss = cost - sellPrice('b3', 1);
  assert.equal(balanceOf(1000, [lossKey(loss, 'a')]), 1000 - loss);
  assert.equal(balanceOf(1000, [lossKey(loss, 'a'), lossKey(loss, 'b')]), 1000 - 2 * loss);
});

test('residents: a few kinds a planet, many of each, the grown ones apart', () => {
  assert.equal(residentKindOf('math'), 'num');
  assert.equal(residentKindOf('language'), 'word');
  assert.equal(residentKindOf('geography'), 'nature');
  assert.equal(residentKindOf('a-galaxy-to-come'), 'star', 'a new galaxy joins a group, it needs no resident of its own');
  const progress = { [residentKey(2, 'num')]: 7, [residentKey(2, 'num', true)]: 2, [residentKey(2, 'star')]: 1, [residentKey(1, 'word')]: 4, 'math:add': 30 };
  assert.equal(residentCount(progress, 2), 10);
  assert.equal(residentCount(progress, 1), 4);
  assert.deepEqual(residentsOn(progress, 2).map((g) => [g.resident.kind, g.big, g.count]), [['num', false, 7], ['num', true, 2], ['star', false, 1]]);
  for (let planet = 1; planet <= PLANET_COUNT; planet += 1) assert.equal(planetResidents(planet).length, 4);
  assert.equal(residentsNeeded(1), 5);
  assert.equal(residentsNeeded(8), 15);
});

test('how far the child has flown comes from the save alone, and residents keep a planet open', () => {
  const system = (treasures: string[], progress: Record<string, number> = {}) =>
    solarSystem({ treasures, progress, treasuresFound: 8, treasuresTotal: 8, itemsOf: (planet) => planetItems(planet) });
  assert.equal(system([]).frontier, 1);
  const stations = Array.from({ length: 6 }, (_, i) => `know:p1:k${i}`);
  const planet1 = [...planetItems(1).map((i) => ownedKey(i.id, 1)), ...stations];
  assert.equal(system(planet1).frontier, 1, 'no residents yet');
  assert.equal(system(planet1, { [residentKey(1, 'num')]: 5 }).frontier, 2);
  assert.equal(system([], { [residentKey(3, 'word')]: 1 }).frontier, 1, 'a planet further on opens only after the ones before it');
  assert.equal(system([], { [residentKey(2, 'word')]: 1 }).frontier, 2, 'somebody already lives on planet 2');
});

test('keys lie on a path every 6th step, always on the same steps of a game', async () => {
  const { keySteps, keyStepsOnPath, hasKey, keysOnPath, KEY_GAP } = await import('../src/core/child/progress/keySteps.ts');
  const { isPlainStep } = await import('../src/core/child/progress/pathStops.ts');
  for (const game of ['math:clock', 'art:mixer', 'language:uk-words', 'geography:flags']) {
    const at = keySteps(game, 199);
    assert.ok(at[0] >= KEY_GAP.min && at[0] <= KEY_GAP.max, `${game}: the first key at ${at[0]}`);
    at.slice(1).forEach((s, i) => {
      const gap = s - at[i];
      assert.ok(gap >= KEY_GAP.min && gap <= KEY_GAP.max, `${game}: a gap of ${gap}`);
    });
    // The same game, the same steps — the draw is the game's id, not chance.
    assert.deepEqual(keySteps(game, 199), at);

    // On a path the drawn keys step aside onto the plain steps: a key's badge never covers a gift or a chest.
    const laid = keyStepsOnPath(game, 200);
    assert.deepEqual(keyStepsOnPath(game, 200), laid, `${game}: the same path, the same key steps`);
    assert.ok(laid.length >= at.length - 1, `${game}: hardly a key is dropped (${laid.length} of ${at.length})`);
    assert.equal(new Set(laid).size, laid.length, `${game}: no two keys on one step`);
    assert.ok(laid.every((s) => isPlainStep(s, 200)), `${game}: every key stands on a step with nothing drawn on it`);
    // And none has wandered off: a key moves by three steps at most.
    laid.forEach((step) => assert.ok(at.some((drawn) => Math.abs(step - drawn) <= 3), `${game}: a key on ${step} is far from every drawn one`));
    assert.ok(laid.every((s) => hasKey(game, s, 200)));
    // Passing a key's step earns it; standing on it does not yet.
    assert.equal(keysOnPath(game, laid[0], 200), 0);
    assert.equal(keysOnPath(game, laid[0] + 1, 200), 1);
  }
  // Every sixth step: a path of 30 steps holds five keys.
  assert.deepEqual(keySteps('math:clock', 30), [6, 12, 18, 24, 30]);
  assert.ok(keyStepsOnPath('math:clock', 31).length >= 4);
});

test('what waits on a step is said in one place', async () => {
  const { giftTierOf, isGiftStep, hasChest, isPlainStep } = await import('../src/core/child/progress/pathStops.ts');
  const total = 30;
  assert.equal(giftTierOf(30, total), 'biggest');
  assert.equal(giftTierOf(20, total), 'big');
  assert.equal(giftTierOf(25, total), 'small');
  assert.equal(giftTierOf(26, total), null);
  // A chest on every third step, never on a gift's and never on the first.
  assert.equal(hasChest(1, total), false);
  assert.equal(hasChest(3, total), true);
  assert.equal(hasChest(15, total), false, 'step 15 is a gift');
  // A plain step is one with neither.
  for (let step = 1; step <= total; step += 1) assert.equal(isPlainStep(step, total), !isGiftStep(step, total) && !hasChest(step, total));
  assert.deepEqual([1, 2, 4, 7, 8].filter((s) => isPlainStep(s, total)), [1, 2, 4, 7, 8]);
});

test('a key of knowledge is earned on the key steps of any game, and stations are opened with them', async () => {
  const keyStepsOnPath30 = () => keysLaid('math:clock', 30);
  const { keyStepsOnPath: keysLaid } = await import('../src/core/child/progress/keySteps.ts');
  const { keysEarned, keyBalance, keysSpent, stationCost, stationKey, parseStation, KEYS_PER_FREE_GAME } = await import('../src/core/child/world/world.ts');
  const { keySteps } = await import('../src/core/child/progress/keySteps.ts');
  const path = (step: number, steps = 30) => ({ id: 'math:clock', free: false, steps, step, plays: 99 });
  const keys = keySteps('math:clock', 29);
  // Never opened and still on the first step: nothing yet; replays earn nothing.
  assert.equal(keysEarned([path(0), path(1)]), 0);
  assert.equal(keysEarned([path(11)]), keyStepsOnPath30().filter((s) => s <= 10).length);
  // The frontier never passes the end of a path, whose last step carries no key.
  const { keyStepsOnPath } = await import('../src/core/child/progress/keySteps.ts');
  assert.equal(keysEarned([path(40, 30)]), keyStepsOnPath('math:clock', 30).length);
  assert.equal(keys.length, Math.floor(29 / 6));
  // A free-play game hands keys out over its levels the same way, up to its limit.
  const free = (plays: number) => ({ id: 'ecology:sort', free: true, steps: 1, step: 1, plays });
  assert.equal(keysEarned([free(2)]), 0);
  assert.equal(keysEarned([free(6)]), keySteps('ecology:sort', 100).filter((s) => s <= 6).length);
  assert.equal(keysEarned([free(5000)]), KEYS_PER_FREE_GAME);

  assert.equal(stationKey('k2', 3), 'know:p3:k2');
  assert.deepEqual(parseStation('know:p3:k2'), { planet: 3, id: 'k2' });
  assert.equal(parseStation('build:p1:b3'), null);
  assert.equal(stationCost('k0'), 2);
  assert.equal(stationCost('k9'), 6);
  assert.equal(stationCost('k0', 5), 3);
  assert.equal(stationCost('b0'), 0);
  // Stations take keys, never artifacts — and the other way round.
  const owned = [stationKey('k0'), stationKey('k1', 5), ownedKey('b0', 1)];
  assert.equal(keysSpent(owned), 2 + 3);
  assert.equal(keyBalance(20, owned), 15);
  assert.equal(keyBalance(2, owned), 0);
  assert.equal(spentOn(owned), 30);
});

test('a planet lets the child fly on only when nearly everything on it is done', async () => {
  const { planetNeeds, frontierPlanet } = await import('../src/core/child/world/world.ts');
  const base = { planet: 2, itemsOwned: 19, itemsTotal: 19, spaceport: true, stationsOpen: 6, residents: 6, treasuresFound: 8, treasuresTotal: 12 };
  assert.equal(planetNeeds(base).done, true);
  assert.equal(planetNeeds({ ...base, spaceport: false }).done, false, 'no spaceport');
  assert.equal(planetNeeds({ ...base, itemsOwned: 18 }).done, false, 'something not built');
  assert.equal(planetNeeds({ ...base, stationsOpen: 5 }).done, false, 'too few stations of knowledge');
  assert.equal(planetNeeds({ ...base, residents: 5 }).done, false, 'too few residents');
  assert.equal(planetNeeds({ ...base, treasuresFound: 7 }).done, false, 'too few treasures');
  const none = Array(8).fill(false);
  assert.equal(frontierPlanet(none, none), 1);
  assert.equal(frontierPlanet([true, true, ...none.slice(2)], none), 3);
  // Something already stands on planet 2: it stays open even if planet 1 is no longer complete.
  assert.equal(frontierPlanet(none, [true, true, ...none.slice(2)]), 2);
});

test('every planet has its own stations of knowledge, named in every language', async () => {
  const { stationsOf } = await import('../src/core/child/world/stations.ts');
  const { PLANET_COUNT, stationCost, stationsToOpen } = await import('../src/core/child/world/world.ts');
  const names = new Set<string>();
  for (let planet = 1; planet <= PLANET_COUNT; planet += 1) {
    const stations = stationsOf(planet);
    assert.ok(stations.length >= stationsToOpen(planet), `planet ${planet}: fewer stations than it asks to open`);
    assert.equal(new Set(stations.map((s) => s.id)).size, stations.length, `planet ${planet}: two stations share an id`);
    assert.equal(new Set(stations.map((s) => s.glyph)).size, stations.length, `planet ${planet} repeats an emblem`);
    assert.ok(stations.every((s) => stationCost(s.id, planet) > 0), `planet ${planet}: a station costs nothing`);
    for (const s of stations) {
      assert.ok(!names.has(s.name), `«${s.name}» stands on two planets`);
      names.add(s.name);
    }
    for (const lang of LANGS) {
      assert.ok(stationsOf(planet, lang).every((s) => s.name !== s.id && s.about.trim()), `planet ${planet} (${lang}): a station has no name in world.json`);
    }
  }
});

test('the galaxy config: every reward has an id of its own, a price, and the planet asks only for what it has', async () => {
  const { GALAXY } = await import('../src/core/child/world/galaxies/index.ts');
  for (const p of GALAXY.planets) {
    const ids = [...p.buildings.map((b) => b.id), SPACEPORT_ID, GRAND_ID, ...p.decor.map((d) => d.id)];
    assert.equal(new Set(ids).size, ids.length, `${p.id}: two things share an id`);
    assert.ok([...p.buildings, ...p.decor, ...p.stations, p.grand].every((r) => Number.isFinite(r.cost) && r.cost > 0) && p.spaceport > 0, `${p.id}: a price is missing`);
    assert.ok(p.needs.stations <= p.stations.length, `${p.id}: asks for more stations than stand on it`);
    assert.ok(p.needs.residents > 0 && p.needs.treasures > 0 && p.needs.treasures <= 1, `${p.id}: odd needs`);
  }
});

test('one reward a step: a gift, a chest, a key or a resident — never two', async () => {
  const { pathRewards } = await import('../src/core/child/progress/keySteps.ts');
  const { isPlainStep } = await import('../src/core/child/progress/pathStops.ts');
  for (const game of ['math:add', 'logic:clock', 'language:uk-words', 'geography:flags', 'art:mixer']) {
    for (const total of [30, 50, 100, 240]) {
      const { keys, residents } = pathRewards(game, total);
      const all = [...keys, ...residents];
      assert.equal(new Set(all).size, all.length, `${game}/${total}: a key and a resident share a step`);
      assert.ok(all.every((s) => isPlainStep(s, total) && s < total), `${game}/${total}: a reward on a gift, a chest or the last step`);
      // A key about every sixth step (the last step carries none), a resident about one in seven.
      assert.ok(keys.length >= total / 8 && keys.length <= total / 6, `${game}/${total}: ${keys.length} keys`);
      assert.ok(residents.length >= total / 10 && residents.length <= total / 5, `${game}/${total}: ${residents.length} residents`);
    }
  }
});

test('a resident comes once, with the first pass of its step', async () => {
  const { residentOfLevel, residentsOfGame } = await import('../src/core/child/world/world.ts');
  const { residentStepsOnPath } = await import('../src/core/child/progress/keySteps.ts');
  const [first, , later] = residentStepsOnPath('math:add', 100);
  const level = (playedStep: number, frontier: number) => residentOfLevel({ game: 'math:add', free: false, steps: 100, playedStep, frontier, plays: 1 });
  assert.deepEqual(level(first, first), { big: first >= 10 });
  assert.equal(level(first, first + 1), null, 'a replay brings nobody');
  assert.equal(level(first + 1, first + 1), null, 'a step without a resident');
  assert.deepEqual(level(later, later), { big: true });
  // What a save from before gets: one resident per resident step passed.
  assert.equal(residentsOfGame({ id: 'math:add', free: false, steps: 100, step: later + 1, plays: 0 }).length, 3);
  const free = residentsOfGame({ id: 'ecology:sort', free: true, steps: 1, step: 1, plays: 70 }).length;
  assert.ok(free >= 5 && free <= 12, `a free game: ${free} residents in 70 levels`);
});

test('keys spent under older key rules are credited, so the next key on a path is not swallowed by a debt', async () => {
  const { keyCredit, keyBalance, keysSpent, stationKey } = await import('../src/core/child/world/world.ts');
  // Six stations of planet 1 opened with the old, more frequent keys: 2+2+2+3+3+3 = 15 keys.
  const owned = ['k0', 'k1', 'k2', 'k3', 'k4', 'k5'].map((id) => stationKey(id, 1));
  assert.equal(keysSpent(owned), 15);
  // The current rules count only 5 for the same paths: 10 are credited, never a negative credit.
  const credit = keyCredit(5, owned);
  assert.equal(credit, 10);
  assert.equal(keyCredit(20, owned), 0);
  // Without the credit a new key left the balance at 0 (the bug); with it the key shows at once.
  assert.equal(keyBalance(5 + 1, owned), 0);
  assert.equal(keyBalance(5 + credit, owned), 0);
  assert.equal(keyBalance(5 + 1 + credit, owned), 1);
});

test('a key or a resident of a step is handed out once, even if the frontier was moved back', async () => {
  const { residentOfLevel, keysEarned } = await import('../src/core/child/world/world.ts');
  const { residentStepsOnPath, keyStepsOnPath } = await import('../src/core/child/progress/keySteps.ts');
  const game = 'math:add';
  const at = residentStepsOnPath(game, 50)[0];
  const base = { game, free: false, steps: 50, plays: 1 };
  // First pass of the resident step at the frontier: the resident comes.
  assert.ok(residentOfLevel({ ...base, playedStep: at, frontier: at, reached: at }));
  // A replay below the frontier: nobody.
  assert.equal(residentOfLevel({ ...base, playedStep: at, frontier: at + 3, reached: at + 3 }), null);
  // A parent moved the frontier back onto that step: it was passed before, so nobody comes again.
  assert.equal(residentOfLevel({ ...base, playedStep: at, frontier: at, reached: at + 3 }), null);
  // Keys are counted from the furthest step reached: moving back neither takes a key away nor gives it twice.
  const key = keyStepsOnPath(game, 50)[0];
  const earned = keysEarned([{ id: game, free: false, steps: 50, step: key + 1, plays: 0 }]);
  assert.equal(earned, keyStepsOnPath(game, 50).filter((s) => s <= key).length);
});

test('every planet has as many different residents as it asks for, all named in every language', async () => {
  const { planetFolk, residentsNeeded, PLANET_COUNT } = await import('../src/core/child/world/world.ts');
  for (let planet = 1; planet <= PLANET_COUNT; planet++) {
    for (const lang of ['uk', 'en', 'pl'] as const) {
      const folk = planetFolk(planet, lang);
      assert.equal(folk.length, residentsNeeded(planet));
      assert.equal(new Set(folk.map((r) => r.id)).size, folk.length);
      for (const r of folk) assert.notEqual(r.name, r.id, `${lang} name of ${r.planet}:${r.id}`);
    }
  }
});

test('the n-th resident brought is the n-th face; the rest still wait', async () => {
  const { folkOn, nextFolk, residentKey, planetFolk } = await import('../src/core/child/world/world.ts');
  const progress = { [residentKey(1, 'num')]: 2, [residentKey(1, 'star', true)]: 1 };
  const state = folkOn(progress, 1, 'uk');
  const folk = planetFolk(1, 'uk');
  assert.deepEqual(state.here.map((h) => h.resident.id), folk.slice(0, 3).map((r) => r.id));
  assert.deepEqual(state.here.map((h) => h.big), [false, false, true]);
  assert.equal(state.waiting.length, folk.length - 3);
  assert.equal(nextFolk(progress, 1, 'uk').id, folk[3].id);
  const many = folkOn({ [residentKey(1, 'num')]: folk.length + 4 }, 1, 'uk');
  assert.equal(many.extra, 4);
  assert.equal(many.waiting.length, 0);
});

test('a path shows only the faces the planet still needs, and a passed step keeps the face it brought', async () => {
  const { nextFolk, folkWanted, residentKey, planetFolk, residentAtKey, residentAtValue, residentFoundAt } = await import('../src/core/child/world/world.ts');
  const folk = planetFolk(1, 'uk');
  const some = { [residentKey(1, 'num')]: folk.length - 1 };
  assert.equal(nextFolk(some, 1, 'uk', 0)?.id, folk[folk.length - 1].id);
  assert.equal(nextFolk(some, 1, 'uk', 1), undefined);
  assert.equal(folkWanted(some, 1), true);
  const full = { [residentKey(1, 'num')]: folk.length };
  assert.equal(nextFolk(full, 1, 'uk'), undefined);
  assert.equal(folkWanted(full, 1), false);
  const saved = { [residentAtKey('math:add', 7)]: residentAtValue(1, 2) };
  assert.equal(residentFoundAt(saved, 'math:add', 7, 'uk')?.id, folk[1].id);
  assert.equal(residentFoundAt(saved, 'math:add', 14, 'uk'), undefined);
});
