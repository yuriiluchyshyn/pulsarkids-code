import assert from 'node:assert/strict';
import { test } from 'node:test';
import { featureParts, featuresOf, fillCounts, firstView, formatPrice, totalOf, visitorRegion, yearAgainstMonths, type Catalog } from '../src/index.ts';

const catalog: Catalog = {
  country: 'UA',
  region: 'UA',
  regions: [{ id: 'UA', currency: 'UAH', countries: ['UA'], fallback: false, langs: ['uk'] }],
  plans: [
    { id: 'basic', kind: 'free', name: { uk: 'Базовий' }, tagline: {}, badge: {}, features: {}, facts: { dailyMinutes: 15 }, prices: [], extraChild: [] },
    {
      id: 'family', kind: 'paid', name: { uk: 'Family' }, tagline: {}, badge: {}, features: {}, facts: { trialDays: 7, childrenIncluded: 2 },
      prices: [{ region: 'UA', period: 'month', amount: 7900, currency: 'UAH' }, { region: 'UA', period: 'year', amount: 59900, currency: 'UAH' }],
      extraChild: [{ region: 'UA', period: 'month', amount: 1900, currency: 'UAH' }, { region: 'UA', period: 'year', amount: 13900, currency: 'UAH' }],
    },
  ],
};

test('a choice of period and children costs the plan and every child beyond those included', () => {
  const view = firstView(catalog)!;
  assert.deepEqual(view, { region: 'UA', period: 'year', children: 2 });
  assert.equal(totalOf(catalog, view)?.amount, 59900);
  assert.equal(totalOf(catalog, { ...view, children: 4 })?.amount, 59900 + 2 * 13900);
  assert.deepEqual(yearAgainstMonths(catalog, view), { full: 7900 * 12, saving: 37 });
  assert.equal(formatPrice(7900, 'UAH', 'uk'), '79 ₴');
  assert.equal(formatPrice(899, 'CAD', 'en'), 'CA$8.99');
});

test('the paid plan says only what it adds to the free one, each line as a title and its detail', () => {
  const free = { ...catalog.plans[0], features: { en: ['One child profile', 'Every game and every step of the path'] } };
  const paid = { ...catalog.plans[1], features: { en: ['No 15-minute cap: you set the screen time', 'every game and every step of the path ', '3 kids included; add more any time'] } };
  assert.deepEqual(featuresOf(paid, 'en', free), ['No 15-minute cap: you set the screen time', '3 kids included; add more any time']);
  assert.deepEqual(featuresOf(paid, 'uk'), featuresOf(paid, 'en'));
  assert.deepEqual(featureParts('No 15-minute cap: you set the screen time'), ['No 15-minute cap', 'You set the screen time']);
  assert.deepEqual(featureParts('3 kids included; add more any time — +$1.49 per month'), ['3 kids included', 'Add more any time — +$1.49 per month']);
  assert.deepEqual(featureParts('Every game and every step of the path'), ['Every game and every step of the path', '']);
});

test('the prices are the visitor\'s country\'s, never the language\'s: unknown country → the fallback region', () => {
  const regions = [
    { id: 'UA', currency: 'UAH', countries: ['UA'], fallback: false, langs: ['uk'] },
    { id: 'PL', currency: 'PLN', countries: ['PL'], fallback: false, langs: ['pl'] },
    { id: 'US', currency: 'USD', countries: ['US'], fallback: true, langs: ['en'] },
  ];
  assert.equal(firstView({ ...catalog, country: 'UA', region: 'UA', regions })?.region, 'UA');
  assert.equal(firstView({ ...catalog, country: null, region: null, regions })?.region, 'US');
  assert.equal(visitorRegion({ ...catalog, country: 'PL', region: 'PL', regions }), 'PL');
});

test('the holes of a line are filled with the words of the counts', () => {
  assert.equal(fillCounts('Усі {games}: {topics} — математика, мова', { games: '56 ігор', topics: '10 тем' }), 'Усі 56 ігор: 10 тем — математика, мова');
  assert.equal(fillCounts('All {games}', { games: '', topics: '' }), 'All {games}');
});
