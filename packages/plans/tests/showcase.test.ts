import assert from 'node:assert/strict';
import { test } from 'node:test';
import { firstView, maxPromoDiscountPercent, offeredCatalog, offeredView, paidPlan, periodsOf, tickerPercent, yearBadge, type Catalog, type Offers } from '../src/index.ts';

/** Prices as Stripe's sandbox has them (2026-11-25), every region. */
const regions = [
  { id: 'UA', currency: 'UAH', countries: ['UA'], fallback: false, langs: ['uk'], month: 7900, year: 79900 },
  { id: 'PL', currency: 'PLN', countries: ['PL'], fallback: false, langs: ['pl'], month: 1999, year: 19999 },
  { id: 'US', currency: 'USD', countries: ['US'], fallback: true, langs: ['en'], month: 499, year: 4999 },
  { id: 'CA', currency: 'CAD', countries: ['CA'], fallback: false, langs: [], month: 699, year: 6999 },
];
const catalog: Catalog = {
  country: 'UA',
  region: 'UA',
  regions: regions.map(({ month: _m, year: _y, ...region }) => region),
  plans: [
    { id: 'basic', kind: 'free', name: {}, tagline: {}, badge: {}, features: {}, facts: {}, prices: [], extraChild: [] },
    {
      id: 'family', kind: 'paid', name: {}, tagline: {}, badge: {}, features: {}, facts: { childrenIncluded: 3 },
      intro: { month: { percent: 30, months: 1 } },
      prices: regions.flatMap((r) => [{ region: r.id, period: 'month' as const, amount: r.month, currency: r.currency }, { region: r.id, period: 'year' as const, amount: r.year, currency: r.currency }]),
      extraChild: [],
    },
  ],
};
const offers: Offers = {
  month: { standard: { id: 'FIRST_MONTH_30', percent: 30, months: 1 }, promo: { id: 'BF_MONTH_50', percent: 50, months: 1 } },
  year: { standard: null, promo: { id: 'BF_YEAR_35', percent: 35, months: null } },
};

test('everyday: the year saves 17 % (16 in Ukraine), nothing is on promotion', () => {
  const paid = paidPlan(catalog)!;
  assert.equal(yearBadge(paid, 'US'), 17);
  assert.equal(yearBadge(paid, 'UA'), 16);
  assert.equal(maxPromoDiscountPercent(catalog), 0);
});

test('Black Friday: the first month −50 %, the year −35 % → −46 % against twelve months (Ukraine −45 %)', () => {
  const season = offeredCatalog(catalog, offers, { month: 'promo', year: 'promo' });
  const paid = paidPlan(season)!;
  assert.deepEqual(paid.intro, { month: { percent: 50, months: 1, promo: true }, year: { percent: 35, months: null, promo: true } });
  assert.equal(yearBadge(paid, 'UA'), 45);
  assert.equal(yearBadge(paid, 'PL'), 46);
  assert.equal(yearBadge(paid, 'US'), 46);
  assert.equal(yearBadge(paid, 'CA'), 46);
  // A family already on Family gets no start discount: its pill is the everyday saving.
  assert.equal(yearBadge(paid, 'US', false), 17);
  assert.equal(maxPromoDiscountPercent(season), 50);
  assert.equal(maxPromoDiscountPercent(offeredCatalog(catalog, offers, { month: 'standard', year: 'promo' })), 46);
});

test('a period switched off has no prices; with one period left the first choice is that one', () => {
  const yearOnly = offeredCatalog(catalog, offers, { month: 'off', year: 'promo' });
  assert.deepEqual(periodsOf(yearOnly, 'UA'), ['year']);
  const monthOnly = offeredCatalog(catalog, offers, { month: 'promo', year: 'off' });
  assert.deepEqual(periodsOf(monthOnly, 'UA'), ['month']);
  assert.equal(firstView(monthOnly)?.period, 'month');
  assert.equal(offeredView(monthOnly, { region: 'UA', period: 'year', children: 3 }).period, 'month');
  assert.deepEqual(periodsOf(offeredCatalog(catalog, offers, { month: 'off', year: 'off' }), 'UA'), []);
});

test('the ticker is shown only when it is on and has a per cent', () => {
  assert.equal(tickerPercent({ siteTheme: 'black_friday', ticker: { enabled: true, discountPercent: 50, autoDiscountPercent: 50 } }), 50);
  assert.equal(tickerPercent({ siteTheme: 'black_friday', ticker: { enabled: false, discountPercent: null, autoDiscountPercent: 50 } }), null);
  assert.equal(tickerPercent(undefined), null);
});

test('a coupon is taken off as Stripe counts it: the discount rounded to a whole minor unit', async () => {
  const { afterCoupon } = await import('../src/index.ts');
  assert.equal(afterCoupon(1999, 50), 999); // 19,99 zł → 9,99 zł
  assert.equal(afterCoupon(499, 50), 249); // $4.99 → $2.49
  assert.equal(afterCoupon(699, 50), 349); // CA$6.99 → CA$3.49
  assert.equal(afterCoupon(7900, 50), 3950); // 79 ₴ → 39,50 ₴
  assert.equal(afterCoupon(79900, 35), 51935); // 799 ₴ → 519,35 ₴
  assert.equal(afterCoupon(19999, 35), 12999); // 199,99 zł → 129,99 zł
});
