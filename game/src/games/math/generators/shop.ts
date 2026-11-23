import { Mechanics } from '@/core/game/kernel/mechanics';
import { spoken, written } from '@/core/language';
import { currencyOf, type CurrencyId } from '@/core/game/content/currency';
import type { TaskConfig, TaskInstance } from '@/core/game/kernel/types';
import type { BasketLine, Card, CashTrayPayload, GridChoicePayload, TemplatePayload } from '@/core/game/templates/types';
import type { ShopScene } from '@/core/game/hints/types';
import { beat } from '@/core/game/hints/script';
import { pick, randInt, shuffle, uid } from '@/core/utils/random';
import { mathTexts, type MathTexts } from '../grammar';
import { SHOP_ITEMS, type ShopItem } from '../content/shop';
import { addHops, countUp, hopsOf, payWith, placeParts } from '../arithmetic/money';
import { buildNumberOptions } from './options';

/**
 * «Магазин» — a path of 60 steps in six stages (`docs/games/implemented/магазин`, TRS of 27 October 2026 §2.6;
 * the sixth from PRD v4.1 §2.3), then the endless mode:
 *
 *   1   1–10  buying with whole money, small sums: pay a price (whole), what a basket costs (basket)
 *   2  11–20  the same with kopecks / cents, small sums (minor, basketMinor)
 *   3  21–30  kopecks with big sums — from 100 up (minor, basketMinor)
 *   4  31–40  the change from a note, whole and simple (change)
 *   5  41–50  story problems on change: several of one thing at a price each, big sums (basketChange, change)
 *   6  51–60  the smallest coins — 1, 2, 5 — in exact payments («3 грн 08 коп»: notes 2 + 1, coins 5 + 2 + 1) (fine),
 *             and a whole price made up partly of coins: 100 kopecks are 1 hryvnia («16 грн»: notes 10 + 5 and
 *             coins 50 + 50, no 1 note in the purse) (aggregate)
 *
 * Whole money is always a paper note and small change always a round coin (PRD v4.1 §2.2): the till draws a value
 * under 100 of a `minor` task as a coin and everything else as a note.
 *
 * Every task says what one thing costs («Ти купуєш 3 пінгвіни по 25 гривень. Ти даєш 100 гривень. Скільки
 * здачі?»), and a task with small change first says what it is («Копійка — це дрібна частина гривні…»).
 *
 * The goods are `content/shop.ts`, each sold within its own range of prices; their names are the language's. Every
 * hint is a picture on the board — the money box and the coins on the tray, the basket's prices in a row, the note
 * as a bar, the count up from the price in hops — with a sentence that says it; only the last rung blinks.
 */
type Kind = 'whole' | 'minor' | 'basket' | 'basketMinor' | 'change' | 'basketChange' | 'fine' | 'aggregate';

/** The length of the path. */
export const SHOP_STEPS = 60;

/** What a step asks: its kinds of task (taken in turn), the biggest whole sum, and — for big sums — the smallest. */
export interface ShopPlan {
  stage: 1 | 2 | 3 | 4 | 5 | 6;
  kinds: Kind[];
  cap: number;
  from?: number;
}

/** The plan of a step: sums grow inside a stage, each stage brings in one new thing. */
export function shopPlan(step: number): ShopPlan {
  const s = Math.max(1, Math.min(SHOP_STEPS, Math.round(step)));
  if (s <= 10) return { stage: 1, kinds: ['whole', 'basket'], cap: 15 + (s - 1) * 5 };
  if (s <= 20) return { stage: 2, kinds: ['minor', 'basketMinor'], cap: 5 + (s - 11) * 2 };
  if (s <= 30) return { stage: 3, kinds: ['minor', 'basketMinor'], cap: 120 + (s - 21) * 7, from: 100 };
  if (s <= 40) return { stage: 4, kinds: ['change'], cap: Math.min(100, 20 + (s - 31) * 9) };
  if (s <= 50) return { stage: 5, kinds: ['basketChange', 'basketChange', 'change'], cap: MOST, from: 50 + (s - 41) * 10 };
  // The whole part of a fine price grows 9 → 27; a price gathered with coins 5 → 50.
  return { stage: 6, kinds: ['fine', 'aggregate'], cap: 9 + (s - 51) * 2, from: 5 + (s - 51) * 5 };
}

/** Which stage a step is in, for its intro. */
export const shopStage = (step: number): ShopPlan['stage'] => shopPlan(step).stage;

/** Small change of each currency: the coins, and the step its prices go in (stages 2–3; stage 6 goes down to 1). */
const SMALL: Record<CurrencyId, { coins: number[]; step: number }> = {
  // The kopecks of PRD v4.1 §2.2: 1, 2, 5, 10, 25, 50.
  UAH: { coins: [1, 2, 5, 10, 25, 50], step: 10 },
  EUR: { coins: [1, 2, 5, 10, 20, 50], step: 5 },
  USD: { coins: [1, 5, 10, 25], step: 5 },
  GBP: { coins: [1, 2, 5, 10, 20, 50], step: 5 },
  PLN: { coins: [1, 2, 5, 10, 20, 50], step: 10 },
};
/** Currencies with a 200 note. */
const HAS_200: readonly CurrencyId[] = ['UAH', 'EUR', 'PLN'];
/** Notes a buyer pays with. */
const NOTES = [10, 20, 50, 100, 200];
/** The most a purse holds, and the biggest sum asked. */
const PURSE = 7;
const MOST = 199;
/** Answers on a board of sums. */
const CHOICES = 6;

const card = (item: ShopItem): Card => ({ id: item.id, emoji: item.emoji, image: `/shop/${item.art}.webp` });
const texts = (text: string) => ({ prompt: written(text), speak: spoken(text) });

interface Money {
  id: CurrencyId;
  /** Whole coins and notes, the biggest first. */
  values: number[];
  short: string;
  /** «37 гривень», marked for the voice; `minor` amounts are in kopecks. */
  say(amount: number, minor?: boolean): string;
  /** «37 грн», «10 грн 50 коп» — as a tag. */
  tag(amount: number, minor?: boolean): string;
  /** Small change counted as such, never turned into wholes: «100 копійок» (said), «100 коп» (shown). */
  saySmall(n: number): string;
  tagSmall(n: number): string;
}

function moneyOf(T: MathTexts, id: CurrencyId | undefined): Money {
  const m = currencyOf(id);
  const words = T.money(m.id);
  const values = [...(HAS_200.includes(m.id) ? [200] : []), ...m.values].sort((a, b) => b - a);
  const small = words.measure.small;
  return {
    id: m.id,
    values,
    short: words.short,
    say: (amount, minor = false) => {
      if (!minor) return words.sum(amount);
      const [w, c] = [Math.floor(amount / 100), amount % 100];
      return [w ? words.sum(w) : '', c ? words.measure.smallSaid(c) : ''].filter(Boolean).join(' ');
    },
    tag: (amount, minor = false) => {
      if (!minor) return `${amount} ${words.short}`;
      const [w, c] = [Math.floor(amount / 100), amount % 100];
      return [w ? `${w} ${words.short}` : '', c ? `${c} ${small}` : ''].filter(Boolean).join(' ');
    },
    saySmall: (n) => words.measure.smallSaid(n),
    tagSmall: (n) => `${n} ${small}`,
  };
}

/** A whole price of `item` (or below `cap`) that distinct coins and notes can pay exactly. */
function priceOf(item: ShopItem, values: readonly number[], cap = MOST): number {
  const hi = Math.max(item.min, Math.min(item.max, cap));
  for (let i = 0; i < 60; i += 1) {
    const price = randInt(item.min, hi);
    if (payWith(price, values)) return price;
  }
  // Every range holds a price that can be paid (`tests/shop.test.ts`): the first one from the bottom.
  for (let price = item.min; price <= item.max; price += 1) if (payWith(price, values)) return price;
  return item.min;
}

/** The goods that can be bought for no more than `cap`. */
const cheaperThan = (cap: number): ShopItem[] => SHOP_ITEMS.filter((i) => i.min <= cap);

/**
 * A purse that holds the exact coins and other values beside them — mostly near the sum, so they tempt — every
 * value different, so the child really adds up. Returns the purse, shuffled, and the places of the exact coins in it.
 */
function purseFor(exact: number[], all: readonly number[], amount: number): { wallet: number[]; exact: number[] } {
  const others = shuffle(all.filter((v) => !exact.includes(v)));
  const near = others.filter((v) => v <= Math.max(10, amount * 2));
  const extras = [...near, ...others.filter((v) => !near.includes(v))].slice(0, Math.max(2, PURSE - exact.length));
  const wallet = shuffle([...exact.map((v, i) => ({ v, mine: i })), ...extras.map((v) => ({ v, mine: -1 }))]);
  return { wallet: wallet.map((w) => w.v), exact: wallet.flatMap((w, i) => (w.mine >= 0 ? [i] : [])) };
}

/** The ladder of a payment on the tray: the money box, the price taken apart, the outlines of the coins. */
function payLadder(T: MathTexts, money: Money, amount: number, minor: boolean) {
  const H = T.shop.hints;
  const parts = placeParts(amount, minor);
  // One bar for the whole sum (PRD v4.1 §2.4), whatever it is made of.
  const first = H.payBox(money.say(amount, minor));
  return {
    parts: parts.map((p) => money.tag(p, minor)),
    hints: [beat(first), beat(H.payParts(parts.map((p) => money.say(p, minor)))), beat(H.payGhost)],
  };
}

/** A whole sum from `from` to `cap` that distinct coins and notes can pay. */
function sumBetween(from: number, cap: number, values: readonly number[]): number {
  for (let i = 0; i < 60; i += 1) {
    const n = randInt(from, cap);
    if (payWith(n, values)) return n;
  }
  return from;
}

/** Small change no coarser than `step`, paid with different coins; `fine` — it needs a 1, 2 or 5 (PRD v4.1 §2.3). */
function centsOf(coins: readonly number[], step: number, fine: boolean): number {
  for (let i = 0; i < 60; i += 1) {
    const c = fine ? randInt(1, 99) : randInt(1, Math.floor(99 / step)) * step;
    if (fine && c % 5 === 0) continue;
    if (payWith(c, coins)) return c;
  }
  return fine ? coins.find((c) => c < 5) ?? step : step;
}

/**
 * Pay for one thing — in whole money, or with small change — no dearer than the plan's sums. `fine`: the small change
 * asks for the smallest coins, 1, 2 and 5, and the whole part is a few notes («3 грн 08 коп»).
 */
function payTask(T: MathTexts, money: Money, minor: boolean, plan: ShopPlan, fine = false): TaskInstance<CashTrayPayload> {
  // Big sums are paid for the dearer things; small ones for those that can be had for so little.
  const item = pick(plan.from ? SHOP_ITEMS.filter((i) => i.max >= (plan.from ?? 0)) : cheaperThan(plan.cap));
  const small = SMALL[money.id];
  let amount: number;
  let coins: number[];
  if (!minor) {
    amount = priceOf(item, money.values, plan.cap);
    coins = payWith(amount, money.values) ?? [amount];
  } else {
    // A whole part and a part in small change, each paid with its own coins — every coin a different one.
    const whole = fine ? sumBetween(1, plan.cap, money.values) : plan.from ? sumBetween(plan.from, plan.cap, money.values) : priceOf(item, money.values, plan.cap);
    const cents = centsOf(small.coins, small.step, fine);
    amount = whole * 100 + cents;
    coins = [...(payWith(whole, money.values) ?? []).map((v) => v * 100), ...(payWith(cents, small.coins) ?? [])];
  }
  const all = minor ? [...money.values.filter((v) => v <= 100).map((v) => v * 100), ...small.coins] : money.values;
  const purse = purseFor(coins, all, amount);
  const ladder = payLadder(T, money, amount, minor);
  // Where small change comes in, the first hint says what it is (TRS 2.6).
  const hints = minor ? [beat(T.shop.minorWhat(money.id)), ...ladder.hints] : ladder.hints;
  return {
    id: uid('sh'),
    key: `${fine ? 'fine' : minor ? 'minor' : 'whole'}:${item.id}:${amount}`,
    ...texts(T.shop.pay(item.id, money.say(amount, minor))),
    reward: minor ? 2 : 1,
    payload: {
      template: Mechanics.CashTray,
      item: card(item),
      price: amount,
      wallet: purse.wallet,
      currency: money.id,
      ...(minor ? { minor: true, tag: money.tag(amount, true) } : {}),
      parts: ladder.parts,
      exact: purse.exact,
      hint: written(hints[0].text),
      hints,
    },
  };
}

/**
 * A basket of two to four different things, or two to five of one, costing `from` to `most` in all. `same` — how
 * often it is several of one thing at a price each (the story problems of the last stage).
 */
function basketOf(money: Money, most = MOST, from = 3, same = 0.35): { lines: { item: ShopItem; count: number; price: number }[]; total: number } {
  for (let guard = 0; guard < 80; guard += 1) {
    const lines = Math.random() < same
      ? (() => {
          const count = randInt(2, most < 40 ? 3 : 5);
          const cap = Math.max(2, Math.floor(most / count));
          const item = pick(cheaperThan(cap).filter((i) => i.countable !== false));
          return [{ item, count, price: priceOf(item, money.values, cap) }];
        })()
      : (() => {
          const n = randInt(2, most < 40 ? 2 : 4);
          const cap = Math.max(2, Math.floor(most / n));
          return shuffle(cheaperThan(cap))
            .slice(0, n)
            .map((item) => ({ item, count: 1, price: priceOf(item, money.values, cap) }));
        })();
    const total = lines.reduce((s, l) => s + l.price * l.count, 0);
    if (lines.length && total <= most && total >= from) return { lines, total };
  }
  const item = SHOP_ITEMS[0];
  return { lines: [{ item, count: 2, price: 4 }], total: 8 };
}

/** The basket's prices in a row — one chip for every thing, the same price as often as it is bought. */
const rowOf = (lines: { item: ShopItem; count: number; price: number }[], money: Money): ShopScene['row'] =>
  lines.flatMap((l) => Array.from({ length: l.count }, () => ({ emoji: l.item.emoji, text: money.tag(l.price) })));

/** Adding the basket up, hop by hop: from the first price, every next one in at most two hops. */
function basketHops(lines: { item: ShopItem; count: number; price: number }[]) {
  const prices = lines.flatMap((l) => Array.from({ length: l.count }, () => l.price));
  let at = prices[0];
  const steps: { by: number; to: number }[] = [];
  // The same price again is added whole (+13, +13); a new one in at most two hops (+20, +7).
  const same = prices.every((p) => p === prices[0]);
  for (const p of prices.slice(1)) for (const hop of same ? [p] : addHops(p)) steps.push({ by: hop, to: (at += hop) });
  return { from: prices[0], steps };
}

const basketLines = (lines: { item: ShopItem; count: number; price: number }[], money: Money): BasketLine[] =>
  lines.map((l) => ({ item: card(l.item), count: l.count, tag: money.tag(l.price) }));

/** Cards of sums: six, the right one among near misses, as tags. */
function sumCards(answer: number, money: Money, minor = false) {
  const step = minor ? SMALL[money.id].step : 1;
  const options = [...new Set(buildNumberOptions(answer / step, CHOICES, 6).map((n) => n * step).filter((n) => n > 0))];
  for (let k = 1; options.length < CHOICES; k += 1) if (!options.includes(answer + step * k)) options.push(answer + step * k);
  return options.map((n) => ({ id: `s${n}`, glyphs: [money.tag(n, minor)], speak: spoken(money.say(n, minor)) }));
}

/** The lines of a basket as a sentence names them: each with what one of it costs. */
const named = (lines: { item: ShopItem; count: number; price: number }[], money: Money, minor = false) => lines.map((l) => ({ id: l.item.id, count: l.count, price: money.say(l.price, minor) }));

/** What a basket costs: chosen on the board, or paid on the tray. */
function basketTask(T: MathTexts, money: Money, plan: ShopPlan): TaskInstance<TemplatePayload> {
  const { lines, total } = basketOf(money, plan.cap, Math.min(10, plan.cap));
  const H = T.shop.hints;
  const ids = named(lines, money);
  const hops = basketHops(lines);
  const scene: ShopScene = {
    kind: 'shop',
    row: rowOf(lines, money),
    hops: { from: money.tag(hops.from), steps: hops.steps.map((s) => ({ by: `+${s.by}`, to: money.tag(s.to) })) },
  };
  const key = `basket:${lines.map((l) => `${l.item.id}x${l.count}@${l.price}`).join('+')}`;
  const second = beat(H.basketHops(money.say(hops.from), hops.steps.map((s) => String(s.by))), undefined, { show: 'hops' });
  const coins = payWith(total, money.values);
  if (coins && Math.random() < 0.4) {
    // Paid on the tray: the money box and the coins, with the basket's prices in a row under it.
    const purse = purseFor(coins, money.values, total);
    const ladder = payLadder(T, money, total, false);
    return {
      id: uid('sb'),
      key: `${key}:tray`,
      ...texts(T.shop.basketPay(ids)),
      reward: 2,
      payload: {
        template: Mechanics.CashTray,
        item: card(lines[0].item),
        basket: basketLines(lines, money),
        price: total,
        wallet: purse.wallet,
        currency: money.id,
        parts: ladder.parts,
        exact: purse.exact,
        hint: written(H.basketRow),
        hints: [beat(H.basketRow, undefined, { show: 'row' }), second, ladder.hints[2]],
        hintsScene: scene,
      },
    };
  }
  const options = sumCards(total, money);
  const payload: GridChoicePayload = {
    template: Mechanics.GridChoice,
    cols: 3,
    stimulus: { basket: basketLines(lines, money) },
    options,
    correctId: `s${total}`,
    hint: written(H.basketRow),
    hints: [beat(H.basketRow, undefined, { show: 'row' }), second, beat(H.basketDone, [`choice:s${total}`])],
    hintsScene: scene,
  };
  return { id: uid('sb'), key, ...texts(T.shop.basket(ids)), reward: 2, payload };
}

/** The note a buyer pays `price` with: the smallest that is more, sometimes the next one. */
const noteFor = (price: number, minor: boolean): number => {
  const whole = minor ? price / 100 : price;
  const notes = NOTES.filter((n) => n > whole);
  return (Math.random() < 0.25 && notes[1] ? notes[1] : notes[0] ?? 200) * (minor ? 100 : 1);
};

/** The change from a note: chosen on the board, or counted out on the tray; a third of the time with small change. */
function changeTask(T: MathTexts, money: Money, fromBasket: boolean, plan: ShopPlan): TaskInstance<TemplatePayload> {
  const H = T.shop.hints;
  // The change is counted in whole money (TRS 2.6: simple sums first, then big ones and several things).
  const minor = false;
  const small = SMALL[money.id];
  let price: number;
  let item = pick(cheaperThan(plan.cap));
  let lines: { item: ShopItem; count: number; price: number }[] = [];
  if (fromBasket) {
    // Mostly several of one thing at a price each — «3 пінгвіни по 25 гривень».
    const basket = basketOf(money, Math.min(190, plan.cap), plan.from ?? 3, 0.7);
    lines = basket.lines;
    price = basket.total;
    item = lines[0].item;
  } else {
    price = randInt(Math.max(item.min, plan.from ?? 1), Math.max(Math.max(item.min, plan.from ?? 1), Math.min(item.max, plan.cap, 190)));
  }
  const paid = noteFor(price, minor);
  const change = paid - price;
  const stops = countUp(price, paid, minor);
  const hops = hopsOf(price, stops);
  const scene: ShopScene = {
    kind: 'shop',
    ...(fromBasket ? { row: rowOf(lines, money) } : { note: { paid: money.tag(paid, minor), price: money.tag(price, minor), share: price / paid } }),
    hops: {
      from: money.tag(price, minor),
      steps: stops.map((stop, i) => {
        const coins = payWith(hops[i] % 100 && minor ? hops[i] : minor ? hops[i] / 100 : hops[i], minor && hops[i] % 100 ? small.coins : money.values, 3);
        return { by: `+${money.tag(hops[i], minor)}`, to: money.tag(stop, minor), coins: coins?.map((c) => (minor && hops[i] % 100 ? money.tag(c, true) : money.tag(c))) };
      }),
    },
  };
  const first = fromBasket ? beat(H.basketChangeRow(money.say(paid, minor)), undefined, { show: 'row' }) : beat(H.changeNote(money.say(paid, minor), money.say(price, minor)), undefined, { show: 'note' });
  const second = beat(H.changeHops(money.say(price, minor), money.say(paid, minor), hops.map((h) => money.say(h, minor))), undefined, { show: 'hops' });
  const key = `${fromBasket ? `bchange:${lines.map((l) => `${l.item.id}x${l.count}@${l.price}`).join('+')}` : `change:${item.id}:${price}`}:${paid}`;
  const prompt = fromBasket
    ? T.shop.basketChange(named(lines, money), money.say(paid))
    : T.shop.change(item.id, money.say(price, minor), money.say(paid, minor));

  // Counted out on the tray: the seller's side of the till.
  const coins = minor ? null : payWith(change, money.values);
  if (!fromBasket && coins && Math.random() < 0.5) {
    const purse = purseFor(coins, money.values, change);
    return {
      id: uid('sc'),
      key: `${key}:tray`,
      ...texts(T.shop.changeTray(item.id, money.say(price), money.say(paid))),
      reward: 2,
      payload: {
        template: Mechanics.CashTray,
        item: card(item),
        price: change,
        wallet: purse.wallet,
        currency: money.id,
        ask: [String(paid), '−', String(price)],
        exact: purse.exact,
        parts: placeParts(change).map((p) => money.tag(p)),
        hint: written(first.text),
        hints: [first, second, beat(H.payGhost)],
        hintsScene: scene,
      },
    };
  }
  const payload: GridChoicePayload = {
    template: Mechanics.GridChoice,
    cols: 3,
    stimulus: fromBasket ? { basket: basketLines(lines, money), caption: money.tag(paid) } : { emoji: item.emoji, image: card(item).image, caption: `${money.tag(paid, minor)} − ${money.tag(price, minor)}` },
    options: sumCards(change, money, minor),
    correctId: `s${change}`,
    hint: written(first.text),
    hints: [first, second, beat(H.changeDone, [`choice:s${change}`])],
    hintsScene: scene,
  };
  return { id: uid('sc'), key, ...texts(prompt), reward: fromBasket ? 3 : 2, payload };
}

/** What a basket with small change costs (stages 2 and 3): the big money added up, then the small, on the board. */
function basketMinorTask(T: MathTexts, money: Money, plan: ShopPlan): TaskInstance<TemplatePayload> {
  const H = T.shop.hints;
  const small = SMALL[money.id];
  const n = plan.from ? 2 : randInt(2, plan.cap < 10 ? 2 : 3);
  const items = shuffle(plan.from ? SHOP_ITEMS.filter((i) => i.max >= 40) : cheaperThan(plan.cap)).slice(0, n);
  // Each price a whole part and a part in small change; with big sums the whole parts make 100 or more together.
  const lines = items.map((item) => {
    const whole = plan.from ? randInt(Math.ceil(plan.from / n), Math.floor(plan.cap / n)) : randInt(1, Math.max(1, Math.floor(plan.cap / n)));
    return { item, count: 1, price: whole * 100 + randInt(1, Math.floor(99 / small.step)) * small.step };
  });
  const total = lines.reduce((sum, l) => sum + l.price, 0);
  const wholes = lines.reduce((sum, l) => sum + Math.floor(l.price / 100), 0);
  const cents = lines.reduce((sum, l) => sum + (l.price % 100), 0);
  const scene: ShopScene = { kind: 'shop', row: lines.map((l) => ({ emoji: l.item.emoji, text: money.tag(l.price, true) })) };
  const payload: GridChoicePayload = {
    template: Mechanics.GridChoice,
    cols: 3,
    stimulus: { basket: lines.map((l) => ({ item: card(l.item), count: 1, tag: money.tag(l.price, true) })) },
    options: sumCards(total, money, true),
    correctId: `s${total}`,
    hint: written(T.shop.minorWhat(money.id)),
    hints: [beat(T.shop.minorWhat(money.id)), beat(H.basketMinor(money.say(wholes), money.say(cents, true)), undefined, { show: 'row' }), beat(H.basketDone, [`choice:s${total}`])],
    hintsScene: scene,
  };
  return {
    id: uid('sm'),
    key: `basketMinor:${lines.map((l) => `${l.item.id}@${l.price}`).join('+')}`,
    ...texts(T.shop.basket(named(lines, money, true))),
    reward: 2,
    payload,
  };
}

/** Ways to lay one whole in coins (100 of small change), with repeats: 50 + 50, four 25s… */
const WHOLE_IN_COINS: readonly (readonly number[])[] = [
  [50, 50],
  [25, 25, 25, 25],
  [50, 25, 25],
  [50, 20, 20, 10],
  [20, 20, 20, 20, 20],
];

/** The notes of a purse cannot make `sum` by themselves. */
function notesCannot(sum: number, notes: readonly number[]): boolean {
  let can = new Set([0]);
  for (const v of notes) can = new Set([...can, ...[...can].map((c) => c + v).filter((c) => c <= sum)]);
  return !can.has(sum);
}

/**
 * A whole price paid partly in coins (PRD v4.1 §2.3, the hardest kind): «16 грн» with notes 10 + 5 and coins 50 + 50.
 * The purse has no note that would close the sum, so the child must see that 100 kopecks are 1 hryvnia. The one
 * place a purse holds two coins alike: they are the point.
 */
function aggregateTask(T: MathTexts, money: Money, plan: ShopPlan): TaskInstance<CashTrayPayload> {
  const H = T.shop.hints;
  const small = SMALL[money.id];
  const ways = WHOLE_IN_COINS.filter((way) => way.every((c) => small.coins.includes(c)));
  for (let guard = 0; guard < 80 && ways.length; guard += 1) {
    const total = randInt(3, Math.max(4, plan.from ?? 5));
    // One whole in coins; from 6 up, sometimes two.
    const k = total >= 6 && Math.random() < 0.3 ? 2 : 1;
    const coins = Array.from({ length: k }, () => pick(ways)).flat();
    const notes = payWith(total - k, money.values.filter((v) => v !== 1));
    if (!notes) continue;
    // A couple of other notes (never a 1) and two loose coins that do not help on their own.
    const extraNotes = shuffle(money.values.filter((v) => v !== 1 && !notes.includes(v) && v <= total * 3)).slice(0, 2);
    if (!notesCannot(total, [...notes, ...extraNotes])) continue;
    const looseCoins = shuffle(small.coins.filter((c) => c < 20 && !coins.includes(c))).slice(0, 2);
    const amount = total * 100;
    const all = shuffle([
      ...notes.map((v) => ({ v: v * 100, mine: true })),
      ...coins.map((v) => ({ v, mine: true })),
      ...extraNotes.map((v) => ({ v: v * 100, mine: false })),
      ...looseCoins.map((v) => ({ v, mine: false })),
    ]);
    const items = SHOP_ITEMS.filter((i) => i.min <= total && i.max >= total);
    const item = pick(items.length ? items : cheaperThan(total));
    const hints = [
      beat(T.shop.minorWhat(money.id)),
      beat(H.payBox(money.say(amount, true))),
      beat(H.payParts([money.say((total - k) * 100, true), money.saySmall(k * 100)])),
      beat(H.payGhost),
    ];
    return {
      id: uid('sa'),
      key: `aggregate:${item.id}:${total}:${coins.join('.')}`,
      ...texts(T.shop.pay(item.id, money.say(amount, true))),
      reward: 3,
      payload: {
        template: Mechanics.CashTray,
        item: card(item),
        price: amount,
        wallet: all.map((w) => w.v),
        currency: money.id,
        minor: true,
        tag: money.tag(amount, true),
        parts: [money.tag((total - k) * 100, true), money.tagSmall(k * 100)],
        exact: all.flatMap((w, i) => (w.mine ? [i] : [])),
        hint: written(hints[0].text),
        hints,
      },
    };
  }
  return payTask(T, money, true, plan, true);
}

/**
 * «Магазин»: one task of a step of the path. `index` is the task's place in the level the shell is making, so a level
 * takes the step's kinds in turn.
 */
export function generateShop(config: TaskConfig): TaskInstance<TemplatePayload> {
  const T = mathTexts(config.lang);
  const money = moneyOf(T, config.currency);
  const plan = shopPlan(config.step);
  const kind = plan.kinds[(config.index ?? randInt(0, plan.kinds.length - 1)) % plan.kinds.length];
  switch (kind) {
    case 'whole':
      return payTask(T, money, false, plan);
    case 'minor':
      return payTask(T, money, true, plan);
    case 'basket':
      return basketTask(T, money, plan);
    case 'basketMinor':
      return basketMinorTask(T, money, plan);
    case 'change':
      return changeTask(T, money, false, plan);
    case 'basketChange':
      return changeTask(T, money, true, plan);
    case 'fine':
      return payTask(T, money, true, plan, true);
    case 'aggregate':
      return aggregateTask(T, money, plan);
  }
}
