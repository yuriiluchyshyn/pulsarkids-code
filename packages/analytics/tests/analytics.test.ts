import assert from 'node:assert/strict';
import { test } from 'node:test';
import { AnalyticsEvent, AnalyticsParam, cleanParams, createAnalytics, type Tracker } from '../src/index.ts';

const recorder = () => {
  const seen: [string, Record<string, unknown>][] = [];
  const tracker: Tracker = { name: 'test', track: (event, params) => void seen.push([event, params]) };
  return { seen, tracker };
};

test('only the details on the list are kept, short', () => {
  assert.deepEqual(cleanParams({ game: 'math:add', name: 'Olia', email: 'a@b.c', lang: '', trial: 1, page_path: 'x'.repeat(300) }), {
    game: 'math:add',
    trial: 1,
    page_path: 'x'.repeat(100),
  });
});

test('events counted before the trackers are plugged in reach them', () => {
  const analytics = createAnalytics(() => ({ portal: 'kid' }));
  const { seen, tracker } = recorder();
  analytics.track(AnalyticsEvent.TrialStart, { [AnalyticsParam.Via]: 'site' });
  analytics.install([tracker]);
  analytics.track(AnalyticsEvent.GameSelect, { [AnalyticsParam.Game]: 'math:add' });
  assert.deepEqual(seen, [
    ['trial_start', { portal: 'kid', via: 'site' }],
    ['game_select', { portal: 'kid', game: 'math:add' }],
  ]);
});

test('a tracker that throws does not stop the others', () => {
  const analytics = createAnalytics();
  const { seen, tracker } = recorder();
  analytics.install([{ name: 'broken', track: () => { throw new Error('down'); } }, tracker]);
  analytics.track(AnalyticsEvent.WorldOpen);
  assert.equal(seen.length, 1);
});

test('the API keeps the same lists of events and details (a name missing there is dropped silently)', async () => {
  const { readFile } = await import('node:fs/promises');
  const wires = async (name: string) => {
    const java = await readFile(new URL(`../../../api/src/main/java/com/pulsarkids/api/model/marketing/${name}.java`, import.meta.url), 'utf8');
    return [...java.matchAll(/^\s+[A-Z_]+\("([a-z_]+)"\)/gm)].map((m) => m[1]).sort();
  };
  assert.deepEqual(await wires('AnalyticsEvent'), Object.values(AnalyticsEvent).sort());
  assert.deepEqual(await wires('AnalyticsParam'), Object.values(AnalyticsParam).sort());
});
