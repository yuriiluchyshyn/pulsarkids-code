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
 * «Магазин» — free play, no levels: an endless round of five kinds of task (`Docs/games/not_implemented/магазин`):
 *
 *   whole          pay a price exactly with coins and notes (cash tray)
 *   minor          the same with kopecks / cents: the till counts in small change
 *   basket         what a basket of two to four things costs — chosen on the board, or paid on the tray
 *   change         what is left of the note after paying — chosen on the board, or counted out on the tray
 *   basketChange   a basket paid with one note: the change
 *
 * The goods are `content/shop.ts`, each sold within its own range of prices; their names are the language's. Every
 * hint is a picture on the board — the money box and the coins on the tray, the basket's prices in a row, the note
 * as a bar, the count up from the price in hops — with a sentence that says it; only the last rung blinks.
 */
type Kind = 'whole' | 'minor' | 'basket' | 'change' | 'basketChange';

/** One round of a game of eight: every kind at least once, the busier ones twice. */
const ROUND: Kind[] = ['whole', 'basket', 'minor', 'change', 'whole', 'basketChange', 'basket', 'change'];

/** Small change of each currency: the coins, and the step its prices go in. */
const SMALL: Record<CurrencyId, { coins: number[]; step: number }> = {
  UAH: { coins: [10, 50], step: 10 },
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
  const first = minor && amount % 100 && amount >= 100 ? H.payBoxMinor(money.say(amount - (amount % 100), true), money.say(amount % 100, true)) : H.payBox(money.say(amount, minor));
  return {
    parts: parts.map((p) => money.tag(p, minor)),
    hints: [beat(first), beat(H.payParts(parts.map((p) => money.say(p, minor)))), beat(H.payGhost)],
  };
}

/** Pay for one thing — in whole money, or with small change. */
function payTask(T: MathTexts, money: Money, minor: boolean): TaskInstance<CashTrayPayload> {
  const item = pick(SHOP_ITEMS);
  const small = SMALL[money.id];
  let amount: number;
  let coins: number[];
  if (!minor) {
    amount = priceOf(item, money.values);
    coins = payWith(amount, money.values) ?? [amount];
  } else {
    // A whole part and a part in small change, each paid with its own coins — every coin a different one.
    const whole = priceOf(item, money.values, 99);
    let cents = small.step;
    for (let i = 0; i < 40; i += 1) {
      const c = randInt(1, Math.floor(99 / small.step)) * small.step;
      if (payWith(c, small.coins)) {
        cents = c;
        break;
      }
    }
    amount = whole * 100 + cents;
    coins = [...(payWith(whole, money.values) ?? []).map((v) => v * 100), ...(payWith(cents, small.coins) ?? [])];
  }
  const all = minor ? [...money.values.filter((v) => v <= 100).map((v) => v * 100), ...small.coins] : money.values;
  const purse = purseFor(coins, all, amount);
  const ladder = payLadder(T, money, amount, minor);
  return {
    id: uid('sh'),
    key: `${minor ? 'minor' : 'whole'}:${item.id}:${amount}`,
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
      hint: written(ladder.hints[0].text),
      hints: ladder.hints,
    },
  };
}

/** A basket of two to four different things, or two to five of one. */
function basketOf(money: Money): { lines: { item: ShopItem; count: number; price: number }[]; total: number } {
  for (let guard = 0; guard < 50; guard += 1) {
    const same = Math.random() < 0.35;
    const lines = same
      ? (() => {
          const count = randInt(2, 5);
          const cap = Math.floor(MOST / count / 2);
          const item = pick(cheaperThan(cap).filter((i) => i.countable !== false));
          return [{ item, count, price: priceOf(item, money.values, cap) }];
        })()
      : (() => {
          const n = randInt(2, 4);
          const cap = Math.floor(MOST / n);
          return shuffle(cheaperThan(cap))
            .slice(0, n)
            .map((item) => ({ item, count: 1, price: priceOf(item, money.values, cap) }));
        })();
    const total = lines.reduce((s, l) => s + l.price * l.count, 0);
    if (total <= MOST && total >= 3) return { lines, total };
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

/** What a basket costs: chosen on the board, or paid on the tray. */
function basketTask(T: MathTexts, money: Money): TaskInstance<TemplatePayload> {
  const { lines, total } = basketOf(money);
  const H = T.shop.hints;
  const ids = lines.map((l) => ({ id: l.item.id, count: l.count }));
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
function changeTask(T: MathTexts, money: Money, fromBasket: boolean): TaskInstance<TemplatePayload> {
  const H = T.shop.hints;
  const minor = !fromBasket && Math.random() < 0.33;
  const small = SMALL[money.id];
  let price: number;
  let item = pick(SHOP_ITEMS);
  let lines: { item: ShopItem; count: number; price: number }[] = [];
  if (fromBasket) {
    const basket = basketOf(money);
    lines = basket.lines;
    price = basket.total;
    item = lines[0].item;
  } else if (minor) {
    price = randInt(item.min, Math.min(item.max, 99)) * 100 + randInt(1, Math.floor(99 / small.step)) * small.step;
  } else {
    price = randInt(item.min, Math.min(item.max, 190));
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
    ? T.shop.basketChange(
        lines.map((l) => ({ id: l.item.id, count: l.count })),
        money.say(paid),
      )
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

/**
 * «Магазин»: one task of the endless round. `index` is the task's place in the game the shell is making, so a game of
 * eight goes through every kind (`ROUND`).
 */
export function generateShop(config: TaskConfig): TaskInstance<TemplatePayload> {
  const T = mathTexts(config.lang);
  const money = moneyOf(T, config.currency);
  const kind = ROUND[(config.index ?? randInt(0, ROUND.length - 1)) % ROUND.length];
  switch (kind) {
    case 'whole':
      return payTask(T, money, false);
    case 'minor':
      return payTask(T, money, true);
    case 'basket':
      return basketTask(T, money);
    case 'change':
      return changeTask(T, money, false);
    case 'basketChange':
      return changeTask(T, money, true);
  }
}
