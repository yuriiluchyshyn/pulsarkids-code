import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cardFeatures, featureParts, featuresOf, fillCounts, firstView, formatPrice, totalOf, visitorRegion, yearAgainstMonths, type Catalog } from '../src/index.ts';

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
  assert.equal(fillCounts('Усі {games}: {topics} — математика, мова', { games: '56 ігор', open_games: '', topics: '10 тем', kids: '', minutes: '' }), 'Усі 56 ігор: 10 тем — математика, мова');
  assert.equal(fillCounts('All {games}', { games: '', open_games: '', topics: '', kids: '', minutes: '' }), 'All {games}');
});

test('a plan with closed games says its own number, so the higher plan keeps its line', () => {
  const plan = (id: string, open: number) => ({ id, kind: 'paid', name: {}, tagline: {}, badge: {}, features: { uk: ['Один профіль', '{open_games}'] }, facts: {}, prices: [], extraChild: [], games: { uk: { open, all: 50, topics: 8 } } }) as never;
  const words = (p: { games?: Record<string, { open: number; all: number }> }) => ({ games: '', topics: '', open_games: p.games!.uk.open < p.games!.uk.all ? `${p.games!.uk.open} із ${p.games!.uk.all}` : 'Усі' });
  assert.deepEqual(featuresOf(plan('free', 20), 'uk', undefined, words as never), ['Один профіль', '20 із 50']);
  assert.deepEqual(featuresOf(plan('basic', 50), 'uk', plan('free', 20), words as never), ['Усі']);
  assert.deepEqual(featuresOf(plan('family', 50), 'uk', plan('basic', 50), words as never), []);
});

test('a line marked {keep} is on every card, without its mark', () => {
  const plan = (id: string) => ({ id, kind: 'paid', name: {}, tagline: {}, badge: {}, features: { uk: ['Один профіль', 'Якісна озвучка{keep}'] }, facts: {}, prices: [], extraChild: [] }) as never;
  assert.deepEqual(featuresOf(plan('basic'), 'uk', plan('free')), ['Якісна озвучка']);
  assert.deepEqual(featuresOf(plan('free'), 'uk'), ['Один профіль', 'Якісна озвучка']);
});

test('a line whose right the API has not judged is never shown', () => {
  const plan = { id: 'free', kind: 'free', name: {}, tagline: {}, badge: {}, features: { uk: ['Без реклами', '{if_themes}Усі теми'] }, facts: {}, prices: [], extraChild: [] } as never;
  assert.deepEqual(featuresOf(plan, 'uk'), ['Без реклами']);
});

test('children and games are told first; a higher plan says what it adds', () => {
  const plan = (id: string, more: string[]) => ({ id, kind: 'paid', name: {}, tagline: {}, badge: {}, features: { uk: ['{minutes} на день', '{kids} у плані', '{open_games}: {topics}', ...more] }, facts: {}, prices: [], extraChild: [] }) as never;
  const words = () => ({ games: '', open_games: 'Усі 47 ігор', topics: '8 тем', kids: '1 дитина', minutes: '15 хвилин' });
  const main = (line: string) => ({ line, main: true });
  const other = (line: string) => ({ line, main: false });
  const all = [main('1 дитина у плані'), main('Усі 47 ігор: 8 тем'), other('15 хвилин на день')];
  assert.deepEqual(cardFeatures(plan('free', []), 'uk', undefined, words), { lines: all, plus: false });
  assert.deepEqual(cardFeatures(plan('basic', ['Теми']), 'uk', plan('free', []), words), { lines: [other('Теми')], plus: true });
  assert.deepEqual(cardFeatures(plan('basic', []), 'uk', plan('free', []), words), { lines: all, plus: false });
});
