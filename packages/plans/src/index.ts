/**
 * The plans of Pulsar Kids as the API reads them from Stripe
 * (`GET /api/billing/plans`, `api/…/core/Catalog.java`), and what both
 * front ends make of them — the site's window of prices and the game's
 * paywall: whose prices a visitor pays (their country's, never their language's), what a choice of period and children
 * costs, what a year saves. Stripe is the one place plans are written; nothing
 * here holds a price, a name or a number of a plan.
 *
 * No words and no markup: each project says it in its own dictionary.
 */

export type Period = 'month' | 'year';
export const PERIODS: readonly Period[] = ['year', 'month'];

export interface CatalogPrice {
  region: string;
  period: Period;
  /** Minor units (kopiyky, grosze, cents), as Stripe keeps them. */
  amount: number;
  /** ISO 4217, upper case. */
  currency: string;
  /** False where the tax is added on top (the US: sales tax by state); the price is final everywhere else. */
  taxIncluded?: boolean;
}

export interface CatalogRegion {
  id: string;
  currency: string;
  countries: string[];
  /** The region of every country no region names. */
  fallback: boolean;
  /** The site's languages whose page shows this region before the visitor's country is known. */
  langs: string[];
}

/** The plans of Pulsar Kids; `max` is given by the owner and never in a catalogue. */
export type PlanTier = 'free' | 'basic' | 'family' | 'max';
/** The plans a family can pay for. */
export type PaidTier = 'basic' | 'family';

/** The games of a plan in a language: those it opens, all there are, the subjects of the open ones. */
export interface PlanGames {
  open: number;
  all: number;
  topics: number;
}

export interface CatalogPlan {
  id: string;
  kind: 'free' | 'paid';
  /** Which plan; absent in an answer of an API older than four plans. */
  tier?: PlanTier;
  /** Whether the game's window of plans offers it (`/admin/settings/plans`); the site's answer has only what it offers. */
  offered?: boolean;
  name: Record<string, string>;
  tagline: Record<string, string | null>;
  badge: Record<string, string | null>;
  features: Record<string, string[]>;
  /** How many games it opens in a language of those there are, and their subjects (`/admin/settings/plans`); absent in an answer of an older API. */
  games?: Record<string, PlanGames>;
  facts: { dailyMinutes?: number; trialDays?: number; childrenIncluded?: number };
  /**
   * The discount a NEW subscription of a period starts with, as the showcase offers the period now (a Stripe coupon:
   * `intro_coupon_<period>` — the first month −30 %; `promo: true` — the season's `promo_coupon_<period>`, Black
   * Friday's first month −50 % or first year −35 %). `months: null` — the first payment of the period.
   */
  intro?: Partial<Record<Period, { percent: number; months: number | null; promo?: boolean; priorPercent?: number | null }>>;
  /**
   * The discount offered once to a family about to cancel a subscription of a period, instead of cancelling
   * (`retention_coupon_<period>`): the next month −25 %, the next year −20 %.
   */
  retention?: Partial<Record<Period, { percent: number; months: number | null }>>;
  prices: CatalogPrice[];
  extraChild: CatalogPrice[];
}

/** How the site and the paywall are dressed now (`/admin/showcase`): `classic` or a season's theme. */
export type SiteTheme = 'classic' | 'black_friday';
/**
 * What the showcase offers of a period of Family: nothing (`off`), the full price (`plain`), the everyday discount, or
 * the season's. For an account with a paid plan it is what switching to that period gives.
 */
export type OfferChoice = 'off' | 'plain' | 'standard' | 'promo';
/** Who a storefront of the showcase is for: the site, an account with no plan or on Basic, one with a paid plan. */
export type ShowcaseAudience = 'site' | 'newcomers' | 'members';
export const SHOWCASE_AUDIENCES: readonly ShowcaseAudience[] = ['site', 'newcomers', 'members'];
/** The ticker over the site's header and atop the paywall: «up to N % off» — shown only when `enabled`. */
export interface Ticker {
  enabled: boolean;
  /** The per cent it says: the owner's own, else `autoDiscountPercent`. */
  discountPercent: number | null;
  /** The largest discount the season offers (the month's coupon, or what the year saves against twelve months). */
  autoDiscountPercent: number;
}
/** The showcase the API serves with the plans, and in `features` of `/api/health`, `/api/state`, `/api/site/visitor`. */
export interface ShowcaseState {
  siteTheme: SiteTheme;
  ticker: Ticker;
  month?: OfferChoice;
  year?: OfferChoice;
}
/** What `GET /api/billing/plans` answers. */
export interface Catalog {
  country: string | null;
  /** The visitor's region, by their country; null when the country is not known. */
  region: string | null;
  regions: CatalogRegion[];
  /** The plans as the showcase offers them now: a period switched off has no prices. */
  plans: CatalogPlan[];
  showcase?: ShowcaseState;
}

/** What is chosen: whose prices, the period, and how many children. */
export interface View {
  /** Which paid plan; Family when not said. */
  plan?: PaidTier;
  region: string;
  period: Period;
  children: number;
}

/** The most children one may choose (the API refuses more; a bigger family writes). */
export const MAX_CHILDREN = 20;

/** «79 ₴», «14,99 zł», «$6.99», «CA$8.99», «6,99 €» — a price as a reader of `lang` writes it. */
export function formatPrice(minor: number, currency: string, lang: string): string {
  const amount = minor / 100;
  const digits = Number.isInteger(amount) ? 0 : 2;
  // The hryvnia and the złoty are written after the number in every language.
  const after: Record<string, string> = { UAH: '₴', PLN: 'zł' };
  if (currency in after) return `${new Intl.NumberFormat(lang, { minimumFractionDigits: digits, maximumFractionDigits: 2 }).format(amount)} ${after[currency]}`;
  // A bare «$» would not tell the Canadian dollar from the American one.
  return new Intl.NumberFormat(lang, { style: 'currency', currency, currencyDisplay: currency === 'CAD' ? 'symbol' : 'narrowSymbol', minimumFractionDigits: digits, maximumFractionDigits: 2 })
    .format(amount)
    .replace(/\s/g, ' ');
}

/**
 * Whose prices a page in `lang` shows when NO visitor is there — only the site's pages built for crawlers
 * (`website/build/pricing.ts`). Never for a person: their prices are their country's (`firstView`).
 */
export function regionOfLang(catalog: Catalog, lang: string): string | null {
  return (catalog.regions.find((region) => region.langs.includes(lang)) ?? catalog.regions.find((region) => region.fallback) ?? catalog.regions[0])?.id ?? null;
}

/** A paid plan — Family unless Basic is asked for. */
export const paidPlan = (catalog: Catalog, tier: PaidTier = 'family'): CatalogPlan | undefined =>
  catalog.plans.find((plan) => plan.kind === 'paid' && (plan.tier ?? 'family') === tier);

/** Whether a plan may be offered to the family looking. */
export const isOffered = (plan: CatalogPlan | undefined): plan is CatalogPlan => !!plan && plan.offered !== false;

/** The free plan. */
export const freePlan = (catalog: Catalog): CatalogPlan | undefined => catalog.plans.find((plan) => plan.kind === 'free');

/**
 * What a price says of tax: `vat` / `tax` — it is in the price (Canada has no VAT); null — not in it (the US: the payment
 * step shows the tax a state adds, before the order).
 */
export const taxWord = (total: { taxIncluded: boolean; currency: string }): 'vat' | 'tax' | null => (!total.taxIncluded ? null : total.currency === 'CAD' ? 'tax' : 'vat');

/** How many children a paid plan includes — the fewest that can be chosen. */
export const childrenIncluded = (catalog: Catalog, tier?: PaidTier): number => paidPlan(catalog, tier)?.facts.childrenIncluded ?? 1;

/** A plan's name in a language (English, else its id, when the language has none). */
export const planName = (plan: CatalogPlan, lang: string): string => plan.name[lang] ?? plan.name.en ?? plan.id;

/**
 * Whose prices a visitor pays: their country's region (by address, `GeoIp` on the API), else the fallback region —
 * NEVER the language of the screen. A parent switching the cabinet to Polish in Ukraine still sees hryvnias.
 */
export function visitorRegion(catalog: Catalog): string | null {
  return catalog.region ?? (catalog.regions.find((region) => region.fallback) ?? catalog.regions[0])?.id ?? null;
}

/**
 * The periods of the paid plan a family can take in `region` now, yearly first — the showcase may switch one off
 * (`/admin/showcase`); with one left the switch of periods is not drawn.
 */
export function periodsOf(catalog: Catalog, region: string, tier?: PaidTier): Period[] {
  const plan = paidPlan(catalog, tier);
  return PERIODS.filter((period) => !!plan && !!priceOf(plan.prices, region, period));
}
/** A first choice in `region`: yearly (or the one period offered), the children the plan includes. */
export function viewIn(catalog: Catalog, region: string | null): View | null {
  return region ? { region, period: periodsOf(catalog, region)[0] ?? 'year', children: childrenIncluded(catalog) } : null;
}
/** `view` with its period moved to one the paid plan has now, when the showcase switched the chosen one off. */
export function offeredView(catalog: Catalog, view: View): View {
  const periods = periodsOf(catalog, view.region, view.plan);
  return periods.length && !periods.includes(view.period) ? { ...view, period: periods[0] } : view;
}

/** What is chosen first: the visitor's region by their geolocation (`visitorRegion`), yearly, the children the plan includes. */
export function firstView(catalog: Catalog): View | null {
  return viewIn(catalog, visitorRegion(catalog));
}

export const priceOf = (prices: CatalogPrice[], region: string, period: Period): CatalogPrice | undefined => prices.find((price) => price.region === region && price.period === period);

/** How much a year saves against twelve months of the plan, in whole per cent; null without both. */
export function yearSaving(plan: CatalogPlan, region: string): number | null {
  const month = priceOf(plan.prices, region, 'month');
  const year = priceOf(plan.prices, region, 'year');
  return month && year ? Math.round((1 - year.amount / (month.amount * 12)) * 100) : null;
}

/** What the paid plan costs for the chosen children and period: the plan and every child beyond those included. */
export function totalOf(catalog: Catalog, view: View): { amount: number; currency: string; taxIncluded: boolean; extra: CatalogPrice | undefined } | null {
  const plan = paidPlan(catalog, view.plan);
  const price = plan && priceOf(plan.prices, view.region, view.period);
  if (!plan || !price) return null;
  const extra = priceOf(plan.extraChild, view.region, view.period);
  const beyond = Math.max(0, view.children - childrenIncluded(catalog, view.plan));
  return { amount: price.amount + (extra ? extra.amount * beyond : 0), currency: price.currency, taxIncluded: price.taxIncluded !== false, extra };
}

/**
 * The plan's own price for the period, with the children it includes — the children beyond them are NOT in it: they are
 * said apart (`extraOf`). This is the price a card shows big.
 */
export function baseOf(catalog: Catalog, view: View): ReturnType<typeof totalOf> {
  return totalOf(catalog, { ...view, children: childrenIncluded(catalog, view.plan) });
}

/** What the children beyond those included cost for the chosen period, apart from the plan; null when there are none. */
export function extraOf(catalog: Catalog, view: View): { count: number; amount: number; currency: string } | null {
  const total = totalOf(catalog, view);
  const count = Math.max(0, view.children - childrenIncluded(catalog, view.plan));
  return total?.extra && count > 0 ? { count, amount: total.extra.amount * count, currency: total.extra.currency } : null;
}

/**
 * The words a front end puts into a line of «what is included» for its holes — `{games}` («20 ігор»),
 * `{open_games}` («Усі 50 ігор», or «20 ігор із 50» where the plan has closed games), `{topics}` («8 тем») — of the plan
 * itself (`gamesOf`), `{kids}` («3 дитини») and `{minutes}` («15 хвилин») of its facts, worded in its own language.
 */
export interface FeatureCounts {
  kids: string;
  minutes: string;
  games: string;
  open_games: string;
  topics: string;
}

/** The numbers a plan's lines say: the API's of the plan, else (an older API) the whole catalogue's. */
export const gamesOf = (plan: CatalogPlan, lang: string, catalogue: { games: number; topics: number }): PlanGames =>
  plan.games?.[lang] ?? plan.games?.en ?? { open: catalogue.games, all: catalogue.games, topics: catalogue.topics };

/** A line marked so is said on every plan's card, whatever the lower plan says («Якісна озвучка»); the mark itself is never shown. */
const KEEP = '{keep}';
/** The mark of a line that depends on a right (`{if_themes}…`): the API takes it off as it shows the line (`core/PlanLines`). */
const UNJUDGED = /^\{if_[a-z]+\}/;

/** A line with its holes filled; a hole with no word stays as it is. */
export function fillCounts(line: string, counts: FeatureCounts): string {
  return line.replace(/\{(games|open_games|topics|kids|minutes)\}/g, (hole, name: keyof FeatureCounts) => counts[name] || hole);
}

/** The line of «what is included» that speaks of the children the plan includes («2 дитини в пакеті…»): the one with that number in it. */
export const isChildrenLine = (line: string, included: number): boolean => new RegExp(`(^|\\D)${included}(\\D|$)`).test(line);

/**
 * A plan's lines in a language, without those `base` already says — the paid plan is shown as «everything in
 * Basic, plus:», so what is paid for stands apart. `counts` — each plan's own words, so a line that differs only by its
 * numbers stays. The same on the site and in the game.
 */
export function featuresOf(plan: CatalogPlan, lang: string, base?: CatalogPlan, counts?: (plan: CatalogPlan) => FeatureCounts): string[] {
  const own = (p: CatalogPlan): string[] => {
    const words = counts?.(p);
    // A line of a right the API has not judged (an older one) is left out: neither its mark nor an untrue promise is shown.
    return (p.features[lang] ?? p.features.en ?? []).filter((line) => !UNJUDGED.test(line)).map((line) => (words ? fillCounts(line, words) : line));
  };
  const known = new Set((base ? own(base) : []).map((line) => line.trim().toLowerCase()));
  return own(plan)
    .filter((line) => line.includes(KEEP) || !known.has(line.trim().toLowerCase()))
    .map((line) => line.replace(KEEP, '').trim());
}

/** What a plan is first of all: the raw lines that tell of its children and its games, by the number in them. */
const MAIN = /\{(kids|open_games|games)\}/;

export interface CardLine {
  line: string;
  /** Of the children or the games: first in the list, its mark in a colour of its own. */
  main: boolean;
}

/**
 * The lines of a plan's card: what it has over `base`, its children and games first. A plan that adds nothing to `base`
 * says its own lines, so no card is ever empty (`plus` — whether the lines are what it adds).
 */
export function cardFeatures(plan: CatalogPlan, lang: string, base?: CatalogPlan, counts?: (plan: CatalogPlan) => FeatureCounts): { lines: CardLine[]; plus: boolean } {
  const raw = (p: CatalogPlan) => p.features[lang] ?? p.features.en ?? [];
  const part = (p: CatalogPlan, main: boolean): CatalogPlan => ({ ...p, features: { [lang]: raw(p).filter((line) => MAIN.test(line) === main) } });
  const of = (over?: CatalogPlan): CardLine[] =>
    [true, false].flatMap((main) => featuresOf(part(plan, main), lang, over, counts).map((line) => ({ line, main })));
  const own = of();
  if (!base) return { lines: own, plus: false };
  const known = featuresOf(base, lang, undefined, counts);
  return own.some(({ line }) => !known.includes(line)) ? { lines: of(base), plus: true } : { lines: own, plus: false };
}

/** «No 15-minute cap: you set…» → [«No 15-minute cap», «You set…»] — a line's title and its detail, cut at the first «: », « — » or «; ». */
export function featureParts(line: string): [string, string] {
  const cut = /(: | — |; )/.exec(line);
  if (!cut || cut.index < 3) return [line, ''];
  const detail = line.slice(cut.index + cut[0].length).trim();
  return [line.slice(0, cut.index), detail.charAt(0).toUpperCase() + detail.slice(1)];
}

/**
 * What the year's pill says, in whole per cent: the year against twelve months of the monthly price — for a newcomer
 * with the year's start discount taken off first (Black Friday: −35 % on the first year → −46 %, Ukraine −45 %), as
 * Stripe rounds the minor units. Null without both prices or when it saves nothing.
 */
export function yearBadge(plan: CatalogPlan, region: string, newcomer = true): number | null {
  const month = priceOf(plan.prices, region, 'month');
  const year = priceOf(plan.prices, region, 'year');
  if (!month || !year) return null;
  const off = newcomer ? plan.intro?.year?.percent ?? 0 : 0;
  const paid = afterCoupon(year.amount, off);
  const saving = Math.round((1 - paid / (month.amount * 12)) * 100);
  return saving > 0 ? saving : null;
}
/**
 * The largest discount the season offers, in whole per cent — what «up to N %» says when the owner wrote no number of
 * their own (`/admin/showcase`): the month's season coupon as it is, the year as `yearBadge` in the region where it is
 * most. Only periods on promotion count (`intro.<period>.promo`); 0 when none is. The API works out the same
 * (`Catalog.promoPercent`) for the ticker it serves.
 */
export function maxPromoDiscountPercent(catalog: Catalog): number {
  const plan = paidPlan(catalog);
  if (!plan) return 0;
  let best = plan.intro?.month?.promo ? Math.round(plan.intro.month.percent) : 0;
  if (plan.intro?.year?.promo) for (const region of catalog.regions) best = Math.max(best, yearBadge(plan, region.id) ?? 0);
  return best;
}
/** Each period's two coupons as Stripe has them — the admin panel's `offers` of `GET /api/admin/showcase`. */
export type Offers = Record<Period, Record<'standard' | 'promo', { id: string; percent: number; months: number | null } | null>>;
/**
 * The catalogue as a showcase of `choice` would offer it — the admin panel's preview before saving: the periods
 * switched off without prices, each period's start discount the one chosen (the season's falls back to the everyday
 * one when Stripe has none), as the API does it (`Catalog.offered`).
 */
export function offeredCatalog(catalog: Catalog, offers: Offers, choice: Record<Period, OfferChoice>): Catalog {
  const plans = catalog.plans.map((plan) => {
    if (plan.kind !== 'paid' || (plan.tier ?? 'family') !== 'family') return plan;
    const intro: NonNullable<CatalogPlan['intro']> = {};
    for (const period of PERIODS) {
      if (choice[period] === 'off' || choice[period] === 'plain') continue;
      const promo = choice[period] === 'promo' ? offers[period]?.promo : null;
      const coupon = promo ?? offers[period]?.standard;
      if (coupon) intro[period] = { percent: coupon.percent, months: coupon.months, promo: !!promo };
    }
    const kept = (prices: CatalogPrice[]) => prices.filter((price) => choice[price.period] !== 'off');
    return { ...plan, intro, prices: kept(plan.prices), extraChild: kept(plan.extraChild) };
  });
  return { ...catalog, plans };
}
/** «up to {percent}%»: the ticker's per cent, or null when it is not to be shown. */
export function tickerPercent(showcase: ShowcaseState | null | undefined): number | null {
  return showcase?.ticker?.enabled && showcase.ticker.discountPercent ? showcase.ticker.discountPercent : null;
}
/** A year against twelve months of the same choice: the twelve, and what the year saves in per cent (0 — nothing). */
export function yearAgainstMonths(catalog: Catalog, view: View): { full: number; saving: number } | null {
  const year = totalOf(catalog, { ...view, period: 'year' });
  const month = totalOf(catalog, { ...view, period: 'month' });
  if (!year || !month) return null;
  const full = month.amount * 12;
  return { full, saving: full > year.amount ? Math.round((1 - year.amount / full) * 100) : 0 };
}

/**
 * The start discount of the paid plan for the chosen period, with what the plan's own price comes to while it lasts
 * (the children beyond those included are said apart, as everywhere): `{ percent: 30, months: 1, amount: 2099 }`; null
 * without one. The amount Stripe charges is Stripe's — this is what a card shows beside the price.
 */
export function introOf(catalog: Catalog, view: View): { percent: number; months: number | null; amount: number; currency: string } | null {
  const intro = paidPlan(catalog, view.plan)?.intro?.[view.period];
  const base = baseOf(catalog, view);
  if (!intro || !base || !(intro.percent > 0)) return null;
  return { percent: Math.round(intro.percent), months: intro.months, amount: afterCoupon(base.amount, intro.percent), currency: base.currency };
}
/**
 * EU «Omnibus» (Directive 98/6/EC art. 6a, in Poland for services too): beside a season's reduced price, the lowest
 * price of the 30 days before it — the plan's first payment with the everyday start discount (`intro.priorPercent`,
 * the API's), or its full price when there is none. Null when no season's discount is on.
 */
export function lowestBeforeOf(catalog: Catalog, view: View): { amount: number; currency: string } | null {
  const intro = paidPlan(catalog, view.plan)?.intro?.[view.period];
  const base = baseOf(catalog, view);
  if (!intro?.promo || !base) return null;
  const prior = intro.priorPercent ?? 0;
  return { amount: prior > 0 ? afterCoupon(base.amount, prior) : base.amount, currency: base.currency };
}
/**
 * What is paid once a coupon of `percent` is off `amount` (minor units), as Stripe counts it: the discount rounded to
 * a whole minor unit, then taken away — 19,99 zł −50 % is 9,99 zł, $4.99 −50 % is $2.49.
 */
export function afterCoupon(amount: number, percent: number): number {
  return amount - Math.round((amount * percent) / 100);
}

/** The same choice for another paid plan: its own children at the least — Basic has no places to add. */
export function viewFor(catalog: Catalog, view: View, plan: PaidTier): View {
  const least = childrenIncluded(catalog, plan);
  const extra = (paidPlan(catalog, plan)?.extraChild.length ?? 0) > 0;
  return offeredView(catalog, { ...view, plan, children: extra ? Math.max(least, view.children) : least });
}
