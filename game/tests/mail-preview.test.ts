import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { fill, startingValues, valuesOf, variablesOf, type MailMock } from '../src/pages/admin/mailPreview.ts';

const TEMPLATES = new URL('../../pulsar-kids-mail-templates/email-templates/', import.meta.url);
const list: { name: string; subject: Record<string, string>; variables: string[] }[] = JSON.parse(fs.readFileSync(new URL('templates.json', TEMPLATES), 'utf8'));
const mockOf = (name: string): MailMock => JSON.parse(fs.readFileSync(new URL(`mocks/${name}.json`, TEMPLATES), 'utf8'));

test('variables are found once each, in order, with spaces and a fallback too', () => {
  assert.deepEqual(variablesOf('<a href="{{{URL}}}">{{{ NAME }}}</a>{{{URL}}}{{{CODE|—}}}'), ['URL', 'NAME', 'CODE']);
});

test('a value is escaped; an empty one is empty; a missing one stays marked; a fallback fills in', () => {
  const out = fill('<p>{{{A}}}|{{{B}}}|{{{C}}}|{{{D|по замовчуванню}}}</p>', { A: '<b>«Сімейний» & ко</b>', B: '', X: 'зайве' });
  assert.ok(out.html.includes('&lt;b&gt;«Сімейний» &amp; ко&lt;/b&gt;'));
  assert.ok(out.html.includes('||'));
  assert.ok(out.html.includes('{{{C}}}</span>'));
  assert.ok(out.html.includes('по замовчуванню'));
  assert.deepEqual(out.missing, ['C']);
  assert.deepEqual(out.unused, ['X']);
});

test('a language takes the values for all, then its own', () => {
  const example = { id: 'a', name: 'a', values: { all: { URL: 'u', T: 'all' }, uk: { T: 'uk' } } };
  assert.deepEqual(valuesOf(example, 'uk'), { URL: 'u', T: 'uk' });
  assert.deepEqual(valuesOf(example, 'pl'), { URL: 'u', T: 'all' });
  assert.deepEqual(startingValues(['T', 'NONE'], example, 'uk'), { T: 'uk' });
});

test('every template has examples that fill every variable in every language, and nothing more', () => {
  for (const template of list) {
    const mock = mockOf(template.name);
    assert.ok(mock.examples.length > 0, `${template.name}: no example`);
    const ids = new Set<string>();
    for (const example of mock.examples) {
      assert.ok(example.id && example.name, `${template.name}: an example without id or name`);
      assert.ok(!ids.has(example.id), `${template.name}: two examples «${example.id}»`);
      ids.add(example.id);
      for (const lang of Object.keys(template.subject)) {
        const html = fs.readFileSync(new URL(`${lang}/${template.name}.html`, TEMPLATES), 'utf8');
        const values = valuesOf(example, lang);
        assert.deepEqual(Object.keys(values).sort(), [...template.variables].sort(), `${template.name} / ${example.id} / ${lang}`);
        const out = fill(html, startingValues(variablesOf(html), example, lang));
        assert.deepEqual(out.missing, [], `${template.name} / ${example.id} / ${lang}`);
      }
    }
    for (const name of Object.keys(mock.hints ?? {})) assert.ok(template.variables.includes(name), `${template.name}: a hint for «${name}», which it has not`);
  }
});

test('no mock is left without its template', () => {
  const names = new Set(list.map((t) => t.name));
  for (const file of fs.readdirSync(new URL('mocks/', TEMPLATES))) assert.ok(names.has(file.replace(/\.json$/, '')), `mocks/${file}`);
});
