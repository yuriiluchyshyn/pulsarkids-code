import { fill } from '@/core/language/fill';
import type { ShopTexts } from './types';

/** A thing of the shop in one language: Ukrainian and Polish give its cases and gender, English two numbers. */
export interface ShopItemWords {
  one: string;
  acc?: string;
  few?: string;
  many: string;
  g?: string;
}

/** The words of «Магазин» in one language's `math.json` (`shop`). */
export interface ShopJson {
  pay: string;
  basket: string;
  basketPay: string;
  change: string;
  changeTray: string;
  basketChange: string;
  /** «і» / «and» / «i» — between the last two things of a basket. */
  and: string;
  /** «{count} по {price}» — several of one thing, with the price of one (TRS 2.6). */
  each: string;
  /** «{item} за {price}» — one thing with its price. */
  for: string;
  /** «Копійка — це дрібна частина гривні…», by currency: the first hint where small change comes in. */
  minorWhat: Record<string, string>;
  /** What each stage of the path brings, by stage (1–5). */
  intros: Record<string, string>;
  hints: Record<'payBox' | 'payBoxMinor' | 'payParts' | 'payGhost' | 'basketRow' | 'basketHops' | 'basketMinor' | 'basketDone' | 'changeNote' | 'changeHops' | 'changeDone' | 'basketChangeRow' | 'more', string>;
  items: Record<string, ShopItemWords>;
}

/** What differs between languages: how a thing is named alone, after «за» / «for», and in a count («3 яблука»). */
export interface ShopLanguage {
  /** The thing as the subject of a sentence: «Гітара», «The guitar» is the sentence's own job. */
  one(w: ShopItemWords): string;
  /** The thing after «за» / «for», one of it: «гітару», «the guitar». */
  acc(w: ShopItemWords): string;
  /** «3 яблука» — the number marked with how it is said. */
  count(n: number, w: ShopItemWords): string;
}

const upper = (s: string): string => (s ? s[0].toLocaleUpperCase() + s.slice(1) : s);

/** The same machine for every language: a language brings its words (`ShopJson`) and how it names and counts (`ShopLanguage`). */
export function shopTexts(J: ShopJson, how: ShopLanguage): ShopTexts {
  const words = (id: string): ShopItemWords => {
    const w = J.items[id];
    if (!w) throw new Error(`shop: no words for «${id}»`);
    return w;
  };
  // Every thing with what one of it costs: «3 пінгвіни по 25 гривень і машинку за 40 гривень» (TRS 2.6).
  const list = (lines: readonly { id: string; count: number; price?: string }[]): string => {
    const named = (l: { id: string; count: number }) => (l.count > 1 ? how.count(l.count, words(l.id)) : how.acc(words(l.id)));
    const parts = lines.map((l) => (l.price === undefined ? named(l) : l.count > 1 ? fill(J.each, { count: named(l), price: l.price }) : fill(J.for, { item: named(l), price: l.price })));
    return parts.length < 2 ? parts.join('') : `${parts.slice(0, -1).join(', ')} ${J.and} ${parts[parts.length - 1]}`;
  };
  const H = J.hints;
  return {
    pay: (id, price) => upper(fill(J.pay, { item: how.one(words(id)), price })),
    basket: (lines) => fill(J.basket, { list: list(lines) }),
    basketPay: (lines) => fill(J.basketPay, { list: list(lines) }),
    change: (id, price, paid) => upper(fill(J.change, { item: how.one(words(id)), price, paid })),
    changeTray: (id, price, paid) => upper(fill(J.changeTray, { item: how.one(words(id)), price, paid })),
    basketChange: (lines, paid) => fill(J.basketChange, { list: list(lines), paid }),
    minorWhat: (currency) => J.minorWhat[currency] ?? '',
    introAt: (stage) => J.intros[String(stage)],
    hints: {
      payBox: (price) => fill(H.payBox, { price }),
      payBoxMinor: (whole, small) => fill(H.payBoxMinor, { whole, small }),
      payParts: (parts) => upper(fill(H.payParts, { parts: parts.join(` ${J.and} `) })),
      payGhost: H.payGhost,
      basketRow: H.basketRow,
      basketHops: (from, hops) => fill(H.basketHops, { from, hops: hops.map((n) => fill(H.more, { n })).join(', ') }),
      basketMinor: (whole, small) => fill(H.basketMinor, { whole, small }),
      basketDone: H.basketDone,
      changeNote: (paid, price) => fill(H.changeNote, { paid, price }),
      changeHops: (price, paid, hops) => fill(H.changeHops, { price, paid, hops: hops.map((n) => fill(H.more, { n })).join(', ') }),
      changeDone: H.changeDone,
      basketChangeRow: (paid) => fill(H.basketChangeRow, { paid }),
    },
  };
}
