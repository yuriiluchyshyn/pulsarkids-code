// node --test scripts/brevo-templates.test.mjs — the templates as Brevo gets them (scripts/brevo-templates.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { local, generated, toBrevo, attributeOf, BREVO_TEMPLATES, AUTOMATED } from './brevo-templates.mjs';

const PROGRAMME_PREFIXES = ['START_PROGRAM-', 'RETURN_PROGRAM-', 'DISCOVER-', 'PLAN_RHYTHM-'];

const ENGAGEMENT = ['ENGAGEMENT-day-fourteen', 'ENGAGEMENT-day-one', 'ENGAGEMENT-day-seven', 'ENGAGEMENT-day-three', 'ENGAGEMENT-day-zero'];

test('one template a letter, its three languages inside, no Resend braces', () => {
  const all = local();
  assert.deepEqual(all.map((t) => t.templateName).sort(), [...BREVO_TEMPLATES].sort());
  assert.deepEqual(BREVO_TEMPLATES.filter((n) => n.startsWith('ENGAGEMENT-')).sort(), ENGAGEMENT);
  assert.equal(toBrevo('<a href="{{{CABINET_URL}}}">'), '<a href="{{ params.CABINET_URL | safe }}">');
  for (const one of all) {
    assert.ok(!/\{\{\{/.test(one.htmlContent), `${one.templateName} keeps Resend's braces`);
    assert.ok(!/-(uk|en|pl)$/.test(one.templateName), `${one.templateName} names a language`);
    assert.match(one.htmlContent, /\{% if (params\.LANG|contact\.MAIL_LANG) == "pl" %\}[\s\S]*\{% elif \1 == "en" %\}[\s\S]*\{% else %\}/, one.templateName);
  }
});

test('every source and subject is in three languages and uses exactly the variables templates.json declares', () => {
  const dir = new URL('../pulsar-kids-mail-templates/email-templates/', import.meta.url);
  // {{{ NAME }}} in the letter, {{ params.NAME }} in its subject.
  const variablesIn = (html, subject) => [...new Set([...html.matchAll(/\{\{\{\s*([A-Z0-9_]+)\s*\}\}\}/g), ...subject.matchAll(/\{\{\s*params\.([A-Z0-9_]+)\s*\}\}/g)].map((m) => m[1]))].sort();
  for (const t of JSON.parse(fs.readFileSync(new URL('templates.json', dir), 'utf8'))) {
    assert.deepEqual(Object.keys(t.subject).sort(), ['en', 'pl', 'uk'], t.name);
    for (const lang of Object.keys(t.subject)) {
      assert.deepEqual(variablesIn(fs.readFileSync(new URL(`${lang}/${t.name}.html`, dir), 'utf8'), t.subject[lang]), [...t.variables].sort(), `${lang}/${t.name}`);
    }
  }
});

test('a letter of the server reads params and chooses its language by params.LANG', () => {
  for (const name of ['WITHDRAWAL-receipt', 'LOCKED_GAMES-evening', 'INACTIVE-account-deletion', 'NOTICE-terms-change']) {
    const one = local([name])[0];
    assert.ok(!/contact\./.test(one.htmlContent), name);
    assert.match(one.subject, /^\{% if params\.LANG == "pl" %\}[^{]+\{% elif params\.LANG == "en" %\}[^{]+\{% else %\}[^{]+\{% endif %\}$/, name);
  }
});

test('a letter of an automation reads everything from the contact', () => {
  for (const [name, { prefix, subject }] of Object.entries(AUTOMATED)) {
    const one = local([name])[0];
    assert.ok(!/params\./.test(one.htmlContent + one.subject), name);
    assert.match(one.htmlContent, new RegExp(`contact\\.${prefix}[A-Z]`), name);
    if (subject) assert.equal(one.subject, `{{ contact.${prefix}SUBJECT }}`);
    else assert.match(one.subject, /^\{% if contact\.MAIL_LANG == "pl" %\}/);
  }
});

test('an engagement day: played and new by PLAYED, three languages each', () => {
  for (const one of local().filter((t) => ENGAGEMENT.includes(t.templateName))) {
    assert.ok(!/params\./.test(one.htmlContent), one.templateName);
    const zero = one.templateName.endsWith('zero');
    assert.equal((one.htmlContent.match(/\{% if contact\.MAIL_LANG == "pl" %\}/g) ?? []).length, zero ? 1 : 2, one.templateName);
    if (zero) assert.equal(one.subject, '{{ contact.E0_SUBJECT }}');
    else {
      assert.match(one.htmlContent, /^\{% if contact\.PLAYED %\}[\s\S]*_P \| safe[\s\S]*\{% else %\}[\s\S]*\{% endif %\}\s*$/);
      assert.match(one.subject, /^\{% if contact\.PLAYED %\}\{\{ contact\.E\d+_SUBJECT_P \}\}\{% else %\}\{\{ contact\.E\d+_SUBJECT_N \}\}\{% endif %\}$/);
    }
  }
});

test('attribute names match EngagementService.attributeOf', () => {
  assert.equal(attributeOf('ENGAGEMENT-day-zero', 'SUBJECT'), 'E0_SUBJECT');
  assert.equal(attributeOf('ENGAGEMENT-day-seven-played', 'INTRO'), 'E7_INTRO_P');
  assert.equal(attributeOf('ENGAGEMENT-day-three-new', 'YEAR_URL'), 'E3_YEAR_URL_N');
  assert.equal(attributeOf('ENGAGEMENT-day-fourteen-new', 'YEAR_PRICE'), 'E14_YEAR_PRICE');
  assert.equal(attributeOf('ENGAGEMENT-day-one-played', 'MANAGE_URL'), 'MANAGE_URL');
});

test('the engagement automations take a day\'s template each, and the waits are kept on update', async () => {
  const { engagement, keepIds, stage, SCHEDULE } = await import('./brevo-workflow.mjs');
  const ids = { 'ENGAGEMENT-day-zero': 10, 'ENGAGEMENT-day-one': 11, 'ENGAGEMENT-day-three': 13, 'ENGAGEMENT-day-seven': 17, 'ENGAGEMENT-day-fourteen': 24 };
  const lists = Object.fromEntries(SCHEDULE.map(({ day }, i) => [stage(day), { id: 50 + i, name: stage(day) }]));
  assert.deepEqual(SCHEDULE.map(({ day }) => engagement(day, ids, lists).steps.find((s) => s.type === 'send_email').send_email.template_id), [10, 11, 13, 17, 24]);
  const b = engagement('1', ids, lists);
  assert.deepEqual(b.triggers, [{ type: 'added_to_lists', lists: [lists[stage('1')]] }]);
  assert.deepEqual(b.reentry, { allowed: true });
  const stored = { triggers: [{ id: 5, type: 'added_to_lists' }], steps: b.steps.map((s, i) => ({ id: 100 + i, type: s.type })) };
  const kept = keepIds(b, stored);
  assert.equal(kept.triggers[0].id, 5);
  assert.deepEqual(kept.steps.slice(0, 2).map((s) => [s.id, s.next]), [[100, 'letter'], ['letter', 'sent']]);
  assert.throws(() => engagement('0', {}, lists), /ENGAGEMENT-day-zero/);
});

test('the automations of one letter: sent on joining, then the contact leaves the list', async () => {
  const { WORKFLOWS } = await import('./brevo-workflow.mjs');
  const singles = WORKFLOWS.filter((w) => !w.exits);
  assert.deepEqual(singles.map((w) => w.name), ['Лист демо', 'Звіт тижня', 'Новий план']);
  const list = { id: 9, name: 'Лист демо' };
  const demo = singles[0].build({ 'DEMO-started': 40 }, { 'Лист демо': list });
  assert.deepEqual(demo.triggers, [{ type: 'added_to_lists', lists: [list] }]);
  assert.deepEqual(demo.steps.map((s) => s.type), ['send_email', 'remove_from_list']);
  assert.equal(demo.steps[0].send_email.template_id, 40);
  assert.deepEqual(demo.steps[1].remove_from_list, { lists: [list] });
  for (const w of singles) assert.ok(BREVO_TEMPLATES.includes(w.template), w.template);
});

test('every template the API names (mail/model/MailTemplate) is built here, and nothing else', () => {
  const java = fs.readFileSync(new URL('../api/src/main/java/com/pulsarkids/api/mail/model/MailTemplate.java', import.meta.url), 'utf8');
  const named = [...java.matchAll(/^\s+[A-Z_]+\("([A-Za-z_-]+)", /gm)].map((m) => m[1]);
  assert.deepEqual([...named].sort(), BREVO_TEMPLATES.filter((n) => !PROGRAMME_PREFIXES.some((p) => n.startsWith(p)) && !n.startsWith('NEWS-')).sort());
  for (const [name, { prefix }] of Object.entries(AUTOMATED)) assert.ok(java.includes(`("${name}", "${prefix}", `), `${name}: prefix ${prefix} as in MailTemplate`);
});

test('every template starts with the keyword of its scenario: upper case, then a dash; the keyword is its tag in Brevo', () => {
  for (const name of BREVO_TEMPLATES) assert.match(name, /^[A-Z][A-Z_]*-[a-z0-9-]+$/, name);
  for (const one of local()) assert.equal(one.tag, one.templateName.split('-')[0], one.templateName);
});

test('the information programmes and DISCOVER: a template a topic, named with the prefix InfoProgramme or Discover gives, a letter of the server with its description', () => {
  const java = fs.readFileSync(new URL('../api/src/main/java/com/pulsarkids/api/mail/model/programmes/InfoProgramme.java', import.meta.url), 'utf8');
  const prefixes = [...java.matchAll(/^\s+[A-Z]+\("([A-Z_]+-)", /gm)].map((m) => m[1]);
  const discover = fs.readFileSync(new URL('../api/src/main/java/com/pulsarkids/api/mail/core/Discover.java', import.meta.url), 'utf8');
  prefixes.push(/PREFIX = "([A-Z_]+-)"/.exec(discover)[1]);
  const rhythm = fs.readFileSync(new URL('../api/src/main/java/com/pulsarkids/api/mail/core/Rhythm.java', import.meta.url), 'utf8');
  prefixes.push(/PREFIX = "([A-Z_]+-)"/.exec(rhythm)[1]);
  assert.deepEqual(prefixes.sort(), [...PROGRAMME_PREFIXES].sort());
  const ours = local().filter((t) => PROGRAMME_PREFIXES.some((p) => t.templateName.startsWith(p)));
  assert.ok(ours.length >= 70, `${ours.length} letters`);
  for (const one of ours) {
    assert.match(one.templateName, /^((START|RETURN)_PROGRAM|DISCOVER|PLAN_RHYTHM)-[a-z0-9-]+$/);
    assert.match(one.subject, /^\{% if params\.LANG == "pl" %\}/, one.templateName);
    assert.ok(one.htmlContent.startsWith(`<!-- ${one.templateName}: `), `${one.templateName}: the description opens the HTML`);
    assert.match(one.htmlContent, /params\.MANAGE_URL/, one.templateName);
  }
  // Every personal topic of DISCOVER (mail/model/DiscoverTopic) has its letter; those a plan may lack show the note.
  const topics = fs.readFileSync(new URL('../api/src/main/java/com/pulsarkids/api/mail/model/programmes/DiscoverTopic.java', import.meta.url), 'utf8');
  for (const [, slug, , right] of topics.matchAll(/^\s+[A-Z_]+\("([a-z-]+)", ("[a-z-]+"|null), ([^,]+|\([^)]*\)[^,]*), /gm)) {
    const one = ours.find((t) => t.templateName === `DISCOVER-${slug}`);
    assert.ok(one, `DISCOVER-${slug}: no letter`);
    assert.equal(/params\.PLAN_NOTE/.test(one.htmlContent), right !== 'null', `DISCOVER-${slug}: the plan note`);
  }
});

test('PLAN_RHYTHM: a letter a game of the catalogue, the hook under its heading and before its subject', () => {
  const catalog = JSON.parse(fs.readFileSync(new URL('../packages/catalog/src/uk.json', import.meta.url), 'utf8'));
  const games = new Set(catalog.flatMap((galaxy) => galaxy.games.map((game) => game.id.replace(':', '-').replaceAll('_', '-'))));
  const ours = local().filter((t) => t.templateName.startsWith('PLAN_RHYTHM-'));
  assert.ok(ours.length >= 15, `${ours.length} letters`);
  for (const one of ours) {
    assert.ok(games.has(one.templateName.slice('PLAN_RHYTHM-'.length)), `${one.templateName}: no such game`);
    assert.match(one.htmlContent, /params\.HOOK/, one.templateName);
    assert.equal((one.subject.match(/\{\{ params\.SUBJECT_HOOK \}\} · /g) ?? []).length, 3, one.templateName);
  }
});

test('email-templates/brevo/ is built from the sources as they are (node scripts/brevo-templates.mjs --build)', () => {
  const built = new Map(generated().map((t) => [t.templateName, t]));
  const want = local();
  assert.deepEqual([...built.keys()].sort(), want.map((t) => t.templateName).sort());
  for (const t of want) {
    assert.equal(built.get(t.templateName).htmlContent, t.htmlContent, `${t.templateName}: run node scripts/brevo-templates.mjs --build`);
    assert.equal(built.get(t.templateName).subject, t.subject, t.templateName);
  }
});

test('a letter of news: every variable and its language read from the contact, so a Brevo campaign can send it', async () => {
  const { letterOf } = await import('./brevo-campaign.mjs');
  const news = local().filter((t) => t.templateName.startsWith('NEWS-'));
  assert.ok(news.length >= 1);
  for (const one of news) {
    assert.match(one.subject, /^\{% if contact\.MAIL_LANG == "pl" %\}/, one.templateName);
    assert.doesNotMatch(one.htmlContent, /params\./, one.templateName);
    assert.match(one.htmlContent, /contact\.MANAGE_URL/, one.templateName);
    const letter = letterOf(one.templateName);
    for (const lang of ['uk', 'en', 'pl']) {
      const html = letter.html(lang);
      assert.match(html, /\{\{ unsubscribe \}\}/, `${one.templateName} ${lang}: Brevo's unsubscribe link`);
      assert.ok(letter.preheader(lang).length > 20, `${one.templateName} ${lang}: preheader`);
    }
  }
});
