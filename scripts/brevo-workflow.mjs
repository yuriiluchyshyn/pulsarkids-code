#!/usr/bin/env node
// Brevo's automations as code. Each starts when a contact joins its list; the server puts the contact in the list and
// writes the letter's words on it first (`mail/service/BrevoLetters`, `BrevoSync`, `EngagementService.forBrevo`):
//  - the engagement letters of a free family, days 0–14: a chain of five automations «Залучення · день N», one a
//    letter, each started by its own list. Each waits, sends its letter (the played / new letter chosen inside the
//    template by contact.PLAYED), writes the stage into the contact's ENGAGEMENT_LETTER_STATUS (day_N_sent) and puts
//    the contact into the next letter's list. The day-3 one instead waits on and writes day_7_code_needed: the server
//    then makes the family's personal codes in Stripe, writes them and puts the contact into «день 7» itself (no code —
//    day_7_no_code, nothing goes). Taken out of the lists (the programme off, a plan bought), a family keeps its
//    status, and the server puts it back into the next letter's list when it may get letters again.
//  - «Лист демо», «Звіт тижня», «Новий план» — one letter each (demo-started, digest, plan-welcome), sent as the
//    contact joins; then the contact leaves the list, so the next letter starts it again.
// Brevo copies a template into the automation: a letter put in anew takes a fresh copy (run after brevo-templates.mjs
// --apply); the waits keep their ids, and the families waiting on them stay where they are.
// What only Brevo's editor can do is printed as «MANUAL: …» lines with what to do (deploy.sh shows them in orange):
// an engagement automation's exit condition (the contact removed from its list), switching an automation on, and
// removing the old single automation «Програма залучення» with its list.
//   node scripts/brevo-workflow.mjs                       — builds them and has Brevo validate them, changes nothing
//   node scripts/brevo-workflow.mjs --apply               — creates each (a draft) or updates the one of its name
//   node scripts/brevo-workflow.mjs --activate            — switches them on (only on the owner's yes)
//   --stale                                               — only those that differ from what Brevo has: their steps,
//                                                           trigger or wait, or a letter's copy (deploy.sh, after brevo-templates.mjs)
//   --only "Лист демо"                                    — just this one
// The key: BREVO_ADMIN_API_KEY, else BREVO_API_KEY — a full key (Brevo refuses restricted keys here), in the
// environment or in WonderKids/.secrets/brevo.env — outside git, never printed. Exit 3 — no key.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { autoName, scenarioOf } from './brevo-templates.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const KEY_FILE = path.join(here, '..', '..', '.secrets', 'brevo.env');
const API = process.env.BREVO_ENDPOINT || 'https://api.brevo.com/v3';
/** The single automation the chain replaced, and its list: removed by hand once the chain is on. */
export const OLD = 'Програма залучення';
/** The folder of our lists (`BrevoList.FOLDER`). */
const FOLDER = 'Pulsar Kids';
/** The contact attribute holding where the family is in the engagement letters (`BrevoAttribute.ENGAGEMENT_LETTER_STATUS`). */
export const STATUS = 'ENGAGEMENT_LETTER_STATUS';

/** The engagement letters and the wait before each, counted from the previous one (`EngagementStep`: days 0, 1, 3, 7, 14). */
export const SCHEDULE = [
  { day: '0', wait: 'PT15M' },
  { day: '1', wait: 'P1D' },
  { day: '3', wait: 'P2D' },
  { day: '7', wait: 'P4D' },
  { day: '14', wait: 'P7D' },
];
/** The server makes the day-7 personal codes this many days before that letter: the day-3 automation waits the rest. */
export const CODE_LEAD_DAYS = 1;

/** An engagement automation's and its list's name (`BrevoList.ENGAGEMENT_*`). */
export const stage = (day) => `Залучення · день ${day}`;
/** A value of the status attribute (`EngagementStatus`). */
export const status = (day, what) => `day_${day}_${what}`;
const daysOf = (iso) => {
  const m = /^P(\d+)D$/.exec(iso);
  if (!m) throw new Error(`a wait in whole days expected: ${iso}`);
  return Number(m[1]);
};

const need = (templates, name) => {
  const id = templates[name];
  if (!id) throw new Error(`no template «${name}» in Brevo: run node scripts/brevo-templates.mjs --apply`);
  return id;
};

const setStatus = (id, value, next) => ({ id, type: 'update_contact_attribute', update_contact_attribute: { attribute: STATUS, action: 'set', type: 'text', value }, next });

/** One engagement automation's body: `lists` — {id, name} by name. */
export function engagement(day, templates, lists) {
  const i = SCHEDULE.findIndex((s) => s.day === day);
  const next = SCHEDULE[i + 1];
  const own = lists[stage(day)];
  const wait = day === '7' ? `P${CODE_LEAD_DAYS}D` : SCHEDULE[i].wait;
  const steps = [
    { id: 'wait', type: 'time_delay', time_delay: { duration: wait }, next: 'letter' },
    { id: 'letter', type: 'send_email', send_email: { template_id: need(templates, autoName(day)), tags: ['ENGAGEMENT', `day-${day}`] }, next: 'sent' },
  ];
  if (day === '3') {
    steps.push(setStatus('sent', status(day, 'sent'), 'until_codes'));
    steps.push({ id: 'until_codes', type: 'time_delay', time_delay: { duration: `P${daysOf(next.wait) - CODE_LEAD_DAYS}D` }, next: 'codes' });
    steps.push(setStatus('codes', status(next.day, 'code_needed'), 'leave'));
  } else if (next) {
    steps.push(setStatus('sent', status(day, 'sent'), 'onward'));
    steps.push({ id: 'onward', type: 'add_to_list', add_to_list: { lists: [lists[stage(next.day)]] }, next: 'leave' });
  } else {
    steps.push(setStatus('sent', status(day, 'sent'), 'leave'));
  }
  steps.push({ id: 'leave', type: 'remove_from_list', remove_from_list: { lists: [own] }, next: null });
  return {
    name: stage(day),
    description: `Лист залучення дня ${day}. Будує scripts/brevo-workflow.mjs; у список «${stage(day)}» кладе сервер (BrevoSync) або попередній сценарій.`,
    reentry: { allowed: true },
    triggers: [{ type: 'added_to_lists', lists: [own] }],
    // Taken out of its list (a plan bought, the programme off), the family leaves; if Brevo drops this, check() says so.
    exit_conditions: [{ type: 'removed_from_lists', lists: [own] }],
    steps,
  };
}

/** An automation of one letter: sent as the contact joins the list, then the contact leaves it (`BrevoLetters`). */
export function single(workflow, templates, list) {
  return {
    name: workflow.name,
    description: `${workflow.about} Будує scripts/brevo-workflow.mjs; у список кладе сервер (BrevoLetters).`,
    reentry: { allowed: true },
    triggers: [{ type: 'added_to_lists', lists: [list] }],
    steps: [
      { id: 'letter', type: 'send_email', send_email: { template_id: need(templates, workflow.template), tags: [scenarioOf(workflow.template)] }, next: 'leave' },
      { id: 'leave', type: 'remove_from_list', remove_from_list: { lists: [list] }, next: null },
    ],
  };
}

/** Every automation: its name, its list (`BrevoList`), how its body is built, and whether it must leave on its list's loss. */
export const WORKFLOWS = [
  ...SCHEDULE.map(({ day }) => ({ name: stage(day), list: stage(day), exits: true, build: (templates, lists) => engagement(day, templates, lists) })),
  ...[
    { name: 'Лист демо', list: 'Лист демо', template: 'DEMO-started', about: 'Лист «Демо відкрито» одразу, як почали демо.' },
    { name: 'Звіт тижня', list: 'Звіт тижня', template: 'WEEKLY_REPORT-digest', about: 'П’ятничний звіт про дитину, о 18:30 за часом родини.' },
    { name: 'Новий план', list: 'Новий план', template: 'PLAN_WELCOME-new-plan', about: 'Привітання з купленим чи зміненим планом: що він відкриває.' },
  ].map((w) => ({ ...w, exits: false, build: (templates, lists) => single(w, templates, lists[w.list]) })),
];

/** A body reduced to what it does, in the order its steps run: what two bodies are compared by. */
export function shape(body) {
  const steps = new Map((body.steps ?? []).map((s) => [s.id, s]));
  const targets = new Set((body.steps ?? []).map((s) => s.next).filter((n) => n != null));
  let at = (body.steps ?? []).find((s) => !targets.has(s.id));
  const out = [];
  const lists = (l) => (l?.lists ?? []).map((x) => x.id).sort();
  while (at && out.length <= steps.size) {
    const one = { type: at.type };
    if (at.type === 'time_delay') one.wait = at.time_delay?.duration;
    if (at.type === 'send_email') Object.assign(one, { template: at.send_email?.template_id, tags: at.send_email?.tags ?? [] });
    if (at.type === 'add_to_list') one.lists = lists(at.add_to_list);
    if (at.type === 'remove_from_list') one.lists = lists(at.remove_from_list);
    if (at.type === 'update_contact_attribute') Object.assign(one, { attribute: at.update_contact_attribute?.attribute, value: at.update_contact_attribute?.value });
    out.push(one);
    at = at.next == null ? null : steps.get(at.next);
  }
  const trigger = (body.triggers ?? []).find((t) => t.type === 'added_to_lists');
  return JSON.stringify({ trigger: lists(trigger), reentry: Boolean(body.reentry?.allowed), description: body.description ?? '', steps: out });
}

/** An update keeps the stored waits (and the families waiting on them) where the stored chain has the same types; the
 *  letters come in anew, each with a fresh copy of its template. */
export function keepIds(ours, stored) {
  const kept = new Map();
  (stored?.steps ?? []).forEach((s, i) => {
    if (ours.steps[i] && ours.steps[i].type === s.type && s.type === 'time_delay' && Number.isInteger(s.id)) kept.set(ours.steps[i].id, s.id);
  });
  const id = (label) => (label == null ? null : kept.get(label) ?? label);
  const trigger = stored?.triggers?.find((t) => t.type === 'added_to_lists');
  return {
    ...ours,
    triggers: ours.triggers.map((t) => (trigger && Number.isInteger(trigger.id) ? { ...t, id: trigger.id } : t)),
    steps: ours.steps.map((s) => ({ ...s, id: id(s.id), next: id(s.next) })),
  };
}

/** BREVO_ADMIN_API_KEY, else BREVO_API_KEY (when that key is a full one): environment first, then the key file. */
function key() {
  const file = fs.existsSync(KEY_FILE) ? fs.readFileSync(KEY_FILE, 'utf8').split('\n') : [];
  for (const name of ['BREVO_ADMIN_API_KEY', 'BREVO_API_KEY']) {
    if (process.env[name]) return process.env[name];
    const line = file.find((l) => l.startsWith(name + '='));
    if (line) return line.slice(name.length + 1).trim().replace(/^["']|["']$/g, '');
  }
  return null;
}

async function call(apiKey, method, url, payload) {
  const res = await fetch(API + url, {
    method,
    headers: { 'api-key': apiKey, accept: 'application/json', ...(payload ? { 'content-type': 'application/json' } : {}) },
    body: payload ? JSON.stringify(payload) : undefined,
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`${method} ${url}: ${res.status} ${text.slice(0, 1500)}`);
  return text ? JSON.parse(text) : {};
}

const report = (what, answer) => {
  for (const e of answer.errors ?? []) console.log(`! ${what}: ${e.path ?? ''} ${e.code}: ${e.message}`);
  for (const w of answer.warnings ?? []) console.log(`~ ${what}: ${w.path ?? ''} ${w.code}: ${w.message ?? ''}`);
};

async function main() {
  const args = process.argv.slice(2);
  const apiKey = key();
  if (!apiKey) {
    console.log('No BREVO_ADMIN_API_KEY (environment or WonderKids/.secrets/brevo.env)');
    process.exit(3);
  }
  const at = args.indexOf('--only');
  const chosen = at >= 0 ? WORKFLOWS.filter((w) => w.name === args[at + 1]) : WORKFLOWS;
  if (!chosen.length) throw new Error(`no automation «${args[at + 1]}»: ${WORKFLOWS.map((w) => w.name).join(', ')}`);
  // A name's oldest template is ours; the newer ones of the same name are the automations' own copies of it.
  const templates = Object.fromEntries(((await call(apiKey, 'GET', '/smtp/templates?limit=1000')).templates ?? []).sort((a, b) => b.id - a.id).map((t) => [t.name, t.id]));
  const lists = (await call(apiKey, 'GET', '/contacts/lists?limit=50')).lists ?? [];
  if (args.includes('--apply') && !args.includes('--activate')) await statusAttribute(apiKey);
  for (const workflow of chosen) await one(apiKey, args, workflow, templates, lists);
  if (at < 0) await old(apiKey, lists);
}

/** The status attribute the engagement automations write: made as text where Brevo lacks it. */
async function statusAttribute(apiKey) {
  const known = ((await call(apiKey, 'GET', '/contacts/attributes')).attributes ?? []).map((a) => a.name);
  if (known.includes(STATUS)) return;
  await call(apiKey, 'POST', `/contacts/attributes/normal/${STATUS}`, { type: 'text' });
  console.log(`+ attribute ${STATUS}`);
}

/** The single automation the chain replaced: only the editor removes it, by hand. */
async function old(apiKey, lists) {
  const found = ((await call(apiKey, 'GET', `/automation/workflows?name=${encodeURIComponent(OLD)}`)).workflows ?? []).find((w) => w.name === OLD);
  const list = lists.find((l) => l.name === OLD);
  if (found) manual(`старий сценарій «${OLD}» (id ${found.id}) більше не потрібен: його замінили п'ять сценаріїв «${stage('…')}». Brevo → Automations → «${OLD}» → ⋯ → Delete (він вимкнений; сервер у нього вже нікого не кладе).`);
  if (list) manual(`старий список «${OLD}» (id ${list.id}) більше не потрібен: Brevo → Contacts → Lists → «${OLD}» → ⋯ → Delete (видаляє лише список, контакти лишаються).`);
}

/** Something only Brevo's editor does: deploy.sh prints these lines in orange. */
const manual = (what) => console.log(`MANUAL: ${what}`);

async function one(apiKey, args, workflow, templates, lists) {
  const found = (await call(apiKey, 'GET', `/automation/workflows?name=${encodeURIComponent(workflow.name)}`)).workflows ?? [];
  const existing = found.find((w) => w.name === workflow.name);
  if (args.includes('--activate')) {
    if (!existing) throw new Error(`no automation «${workflow.name}»: run --apply first`);
    if (existing.status === 'active') {
      console.log(`= ${workflow.name}: already on (${existing.id})`);
      return;
    }
    await call(apiKey, 'PUT', `/automation/workflows/${existing.id}/status`, { status: 'active' });
    console.log(`${workflow.name}: activated (${existing.id})`);
    if (workflow.exits) await reenter(apiKey, existing.id, lists.find((l) => l.name === workflow.list));
    return;
  }
  // The lists the automation names: its own, and the next letter's for an engagement one. Made here with --apply.
  const names = [workflow.list];
  const i = SCHEDULE.findIndex((s) => stage(s.day) === workflow.name);
  if (i >= 0 && SCHEDULE[i + 1]) names.push(stage(SCHEDULE[i + 1].day));
  const byName = {};
  for (const name of names) {
    let list = lists.find((l) => l.name === name);
    if (!list && args.includes('--apply')) {
      const folders = (await call(apiKey, 'GET', '/contacts/folders?limit=50')).folders ?? [];
      const folder = folders.find((f) => f.name === FOLDER) ?? (await call(apiKey, 'POST', '/contacts/folders', { name: FOLDER }));
      const made = await call(apiKey, 'POST', '/contacts/lists', { name, folderId: folder.id });
      list = { id: made.id, name };
      lists.push(list);
      console.log(`+ list «${name}» (${made.id})`);
    }
    if (!list) {
      console.log(`! ${workflow.name}: no list «${name}» in Brevo yet (--apply makes it)`);
      return;
    }
    byName[name] = { id: list.id, name: list.name };
  }
  let ours = workflow.build(templates, byName);
  let stored = null;
  if (existing) {
    stored = await call(apiKey, 'GET', `/automation/workflows/${existing.id}?format=request`);
    ours = keepIds(ours, stored.request);
  }
  const changed = !existing || shape(ours) !== shape(stored.request);
  const stale = existing ? await staleLetters(apiKey, existing.id, templates) : [];
  if (existing && args.includes('--stale') && !changed && !stale.length) {
    console.log(`= ${workflow.name}: as built here, its letters are copies of our templates as they are`);
    await check(apiKey, workflow, existing.id, byName[workflow.list]);
    return;
  }
  if (existing && changed) console.log(`~ ${workflow.name}: its steps, trigger or wait changed`);
  if (stale.length) console.log(`~ ${workflow.name}: stale copies — ${stale.join(', ')}`);
  const checked = await call(apiKey, 'POST', `/automation/workflows/validate${existing ? `?workflow_id=${existing.id}` : ''}`, existing ? { ...ours, version: stored.version } : ours);
  report(workflow.name, checked);
  console.log(`${workflow.name}: ${existing ? `~ ${existing.id} (${existing.status})` : '+ new'}, ${checked.valid ? 'valid' : 'NOT valid'}`);
  if (!args.includes('--apply')) {
    if (existing) await check(apiKey, workflow, existing.id, byName[workflow.list]);
    return;
  }
  if (!checked.valid) throw new Error(`${workflow.name}: Brevo finds it not valid (above)`);
  const saved = existing
    ? await call(apiKey, 'PUT', `/automation/workflows/${existing.id}`, { ...ours, version: stored.version })
    : await call(apiKey, 'POST', '/automation/workflows', ours);
  report(workflow.name, saved);
  const id = saved.id ?? existing.id;
  console.log(`${workflow.name}: saved ${id}${existing ? '' : ' (a draft — --activate switches it on)'}`);
  await check(apiKey, workflow, id, byName[workflow.list]);
}

/**
 * An automation starts a contact only as it joins the list: the families the server put in while it was off are taken
 * out and put back once it is on (Brevo switches it on a moment later).
 */
async function reenter(apiKey, id, list) {
  if (!list) return;
  for (let i = 0; i < 30; i++) {
    if ((await call(apiKey, 'GET', `/automation/workflows/${id}`)).status === 'active') break;
    await new Promise((done) => setTimeout(done, 2000));
  }
  const emails = [];
  for (let offset = 0; ; offset += 500) {
    const page = (await call(apiKey, 'GET', `/contacts/lists/${list.id}/contacts?limit=500&offset=${offset}`)).contacts ?? [];
    emails.push(...page.map((c) => c.email));
    if (page.length < 500) break;
  }
  for (let i = 0; i < emails.length; i += 150) {
    const part = emails.slice(i, i + 150);
    await call(apiKey, 'POST', `/contacts/lists/${list.id}/contacts/remove`, { emails: part });
    await call(apiKey, 'POST', `/contacts/lists/${list.id}/contacts/add`, { emails: part });
  }
  if (emails.length) console.log(`  ${list.name}: ${emails.length} famil${emails.length === 1 ? 'y' : 'ies'} put in again — the automation starts for them now`);
}

/** What the API cannot do for an automation: said as MANUAL lines with what to do in Brevo. */
async function check(apiKey, workflow, id, list) {
  const stored = await call(apiKey, 'GET', `/automation/workflows/${id}`);
  const url = stored.editor_url ?? `https://app.brevo.com/automation/edit/${id}`;
  const exits = (stored.exit_conditions ?? []).some((c) => c.type === 'removed_from_lists' && (c.lists ?? []).some((l) => l.id === list.id));
  if (workflow.exits && !exits) {
    manual(`«${workflow.name}» без умови виходу: відкрийте ${url} → Settings (шестерня вгорі) → Exit conditions → Add → «Contact removed from a list» → список «${list.name}» → Save. Без неї родина, що купила план чи відписалась, ще отримає лист, на який уже чекала.`);
  }
  if (stored.status !== 'active') {
    manual(`«${workflow.name}» вимкнений (${stored.status}): коли будете готові слати ці листи, увімкніть — node scripts/brevo-workflow.mjs --activate (усі) або ${url} → Activate.`);
  }
}

/** The letters of a stored automation whose copy is not our template as it is now (`message.template_id` — the copy,
 *  `source_template_id` — the template it was taken from). */
async function staleLetters(apiKey, workflowId, templates) {
  const stored = await call(apiKey, 'GET', `/automation/workflows/${workflowId}`);
  const stale = [];
  for (const step of stored.steps ?? []) {
    const message = step.message;
    if (!message?.template_id) continue;
    const copy = await call(apiKey, 'GET', `/smtp/templates/${message.template_id}`);
    const source = templates[copy.name];
    if (!source || source !== message.source_template_id) {
      stale.push(`${copy.name} (another template)`);
      continue;
    }
    const ours = await call(apiKey, 'GET', `/smtp/templates/${source}`);
    if (ours.subject !== copy.subject || ours.htmlContent !== copy.htmlContent) stale.push(copy.name);
  }
  return stale;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
