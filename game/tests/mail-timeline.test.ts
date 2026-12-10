import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DAY_MS, clampZoom, rowsOf, spanOf, stamp, ticksOf, widthOf, xOf, zoomAround, MAX_PX_PER_DAY, MIN_PX_PER_DAY } from '../src/pages/admin/mailTimelineLayout.ts';

const now = new Date(2026, 11, 8, 12, 0).getTime();

test('the strip reaches two weeks back and to the end of the plan, whole days', () => {
  const span = spanOf(now, now + 90 * DAY_MS, []);
  assert.equal(new Date(span.from).getHours(), 0);
  assert.equal((now - span.from) / DAY_MS > 14, true);
  assert.equal(span.until >= now + 90 * DAY_MS, true);
  const older = new Date(2026, 9, 1, 9, 0).getTime();
  assert.equal(spanOf(now, now + DAY_MS, [older]).from <= older, true);
});

test('a moment is as far from the start as its days times the zoom', () => {
  const span = { from: now, until: now + 10 * DAY_MS };
  assert.equal(xOf(now + 2 * DAY_MS, span, 50), 100);
  assert.equal(widthOf(span, 50), 500);
});

test('the axis: days when wide, weeks then months as it narrows, hours when a day is very wide', () => {
  const span = { from: new Date(2026, 11, 1).getTime(), until: new Date(2027, 1, 28).getTime() };
  const days = ticksOf(span, 90);
  assert.equal(days[0].label, '01.12');
  assert.equal(days[1].label, '02.12');
  const weeks = ticksOf(span, 20);
  assert.ok(weeks.length < days.length / 5);
  const months = ticksOf(span, 8);
  assert.deepEqual(months.map((t) => t.label), ['01.12', '01.01', '01.02']);
  const hours = ticksOf({ from: span.from, until: span.from + DAY_MS }, 1800);
  assert.equal(hours[1].label, '01:00');
});

test('labels that would overlap go to the next row', () => {
  assert.deepEqual(rowsOf([0, 50, 200, 230, 400], 168), [0, 1, 0, 1, 0]);
});

test('zooming keeps the moment under the pointer where it was, within the limits', () => {
  const z = zoomAround(100, 2, 1000, 300);
  assert.equal(z.pxPerDay, 200);
  assert.equal(z.scrollLeft, (1300 / 100) * 200 - 300);
  assert.equal(clampZoom(1), MIN_PX_PER_DAY);
  assert.equal(clampZoom(1e9), MAX_PX_PER_DAY);
});

test('a stamp has the date, the hour and the minute', () => {
  assert.equal(stamp(new Date(2026, 11, 2, 18, 42).getTime()), '02.12.2026 18:42');
});
