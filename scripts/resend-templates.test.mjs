import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { changedLines, differences, local, variablesIn } from './resend-templates.mjs';

const API = new URL('../api/src/main/java/com/pulsarkids/api/mail/service/', import.meta.url);
const inResend = (ours) => ({ ...ours, id: '1', status: 'published', has_unpublished_versions: false });

test('every template is in three languages and uses exactly the variables it declares', () => {
  const all = local();
  const langs = {};
  for (const t of all) {
    assert.deepEqual(variablesIn(t.html), t.variables.map((v) => v.key).sort(), t.alias);
    const [, name, lang] = t.alias.match(/^(.*)-(..)$/);
    (langs[name] ??= []).push(lang);
  }
  for (const [name, has] of Object.entries(langs)) assert.deepEqual(has.sort(), ['en', 'pl', 'uk'], name);
});

test('every template the API names has a source here, and no source is left unused', () => {
  const names = new Set();
  for (const file of fs.readdirSync(API).filter((f) => f.endsWith('.java'))) {
    for (const m of fs.readFileSync(new URL(file, API), 'utf8').matchAll(/"((?:[a-z]+-)+)"(?= *[;+])/g)) names.add(m[1].slice(0, -1));
  }
  assert.deepEqual([...names].sort(), [...new Set(local().map((t) => t.alias.slice(0, -3)))].sort());
});

test('what differs is named; the same template differs in nothing', () => {
  const ours = local()[0];
  assert.deepEqual(differences(ours, null), ['new']);
  assert.deepEqual(differences(ours, inResend(ours)), []);
  assert.deepEqual(differences(ours, { ...inResend(ours), html: ours.html.replace(/\n/g, '\r\n') }), []);
  assert.deepEqual(differences(ours, { ...inResend(ours), subject: 'x' }), ['subject']);
  assert.deepEqual(differences(ours, { ...inResend(ours), variables: [] }), ['variables']);
  assert.deepEqual(differences(ours, { ...inResend(ours), has_unpublished_versions: true }), ['unpublished']);
  assert.deepEqual(changedLines({ html: 'a\nb' }, { html: 'a\nc' }), ['- c', '+ b']);
});
