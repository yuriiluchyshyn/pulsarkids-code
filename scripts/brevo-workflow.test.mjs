// The engagement chain of scripts/brevo-workflow.mjs: what each automation does, as the server expects it
// (`EngagementStatus`, `BrevoList.ENGAGEMENT_*`), and how a stored automation is told from ours.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { SCHEDULE, CODE_LEAD_DAYS, STATUS, WORKFLOWS, engagement, shape, stage, keepIds } from './brevo-workflow.mjs';

const templates = { 'ENGAGEMENT-day-zero': 1, 'ENGAGEMENT-day-one': 2, 'ENGAGEMENT-day-three': 3, 'ENGAGEMENT-day-seven': 4, 'ENGAGEMENT-day-fourteen': 5 };
const lists = Object.fromEntries(SCHEDULE.map(({ day }, i) => [stage(day), { id: 100 + i, name: stage(day) }]));
const steps = (day) => JSON.parse(shape(engagement(day, templates, lists))).steps;
const days = (iso) => (iso.startsWith('PT') ? 0 : Number(/^P(\d+)D$/.exec(iso)[1]));

test('each letter waits, is sent, writes its status and hands the family to the next list', () => {
  for (const [i, { day }] of SCHEDULE.entries()) {
    const run = steps(day);
    assert.equal(run[0].type, 'time_delay', day);
    assert.equal(run[1].type, 'send_email', day);
    assert.deepEqual(run[2], { type: 'update_contact_attribute', attribute: STATUS, value: `day_${day}_sent` }, day);
    assert.deepEqual(run.at(-1), { type: 'remove_from_list', lists: [lists[stage(day)].id] }, day);
    const next = SCHEDULE[i + 1];
    if (day === '3') {
      assert.deepEqual(run[4], { type: 'update_contact_attribute', attribute: STATUS, value: 'day_7_code_needed' });
      assert.ok(!run.some((s) => s.type === 'add_to_list'), 'the server puts the family into day 7, with its codes');
    } else if (next) {
      assert.deepEqual(run[3], { type: 'add_to_list', lists: [lists[stage(next.day)].id] }, day);
    }
  }
});

test('the waits between the letters add up to the schedule', () => {
  assert.equal(steps('7')[0].wait, `P${CODE_LEAD_DAYS}D`);
  assert.equal(days(steps('3')[3].wait) + days(steps('7')[0].wait), days(SCHEDULE.find((s) => s.day === '7').wait));
  for (const day of ['0', '1', '3', '14']) assert.equal(steps(day)[0].wait, SCHEDULE.find((s) => s.day === day).wait);
});

test('every status the automations write is one the server knows', () => {
  const java = fs.readFileSync(new URL('../api/src/main/java/com/pulsarkids/api/mail/model/engagement/EngagementStatus.java', import.meta.url), 'utf8');
  const known = [...java.matchAll(/^\s+(DAY_\d+_[A-Z_]+)\(/gm)].map((m) => m[1].toLowerCase());
  for (const { day } of SCHEDULE) for (const s of steps(day)) if (s.type === 'update_contact_attribute') assert.ok(known.includes(s.value), s.value);
});

test('the lists are the server\'s', () => {
  const java = fs.readFileSync(new URL('../api/src/main/java/com/pulsarkids/api/mail/model/brevo/BrevoList.java', import.meta.url), 'utf8');
  for (const { day } of SCHEDULE) assert.ok(java.includes(`("${stage(day)}")`), stage(day));
  assert.deepEqual(WORKFLOWS.filter((w) => w.exits).map((w) => w.name), SCHEDULE.map(({ day }) => stage(day)));
});

test('a stored automation is the same when only its ids differ, and differs when a wait does', () => {
  const ours = engagement('1', templates, lists);
  const stored = { ...ours, steps: ours.steps.map((s, i) => ({ ...s, id: i + 10, next: s.next == null ? null : ours.steps.findIndex((x) => x.id === s.next) + 10 })) };
  assert.equal(shape(keepIds(ours, stored)), shape(stored));
  const longer = { ...stored, steps: stored.steps.map((s) => (s.type === 'time_delay' ? { ...s, time_delay: { duration: 'P2D' } } : s)) };
  assert.notEqual(shape(ours), shape(longer));
});
