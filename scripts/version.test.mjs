// node --test scripts/version.test.mjs — how scripts/version.mjs reads a change into major, minor or patch.
import test from 'node:test';
import assert from 'node:assert/strict';
import { bump, judge, read, tagOf, PARTS } from './version.mjs';

const none = () => ({ added: [], removed: [] });
const of = (map) => (file) => map[file] ?? { added: [], removed: [] };

test('a version is raised by its level, the lower numbers start again', () => {
  assert.equal(bump('1.4.2', 'patch'), '1.4.3');
  assert.equal(bump('1.4.2', 'minor'), '1.5.0');
  assert.equal(bump('1.4.2', 'major'), '2.0.0');
  assert.equal(tagOf('api', '1.5.0'), 'api-v1.5.0');
});

test('nothing changed — nothing to release', () => {
  assert.deepEqual(judge('game', [], none), { level: null, reasons: [] });
});

test('a changed file is a patch, a new file a minor', () => {
  assert.equal(judge('game', [{ file: 'game/src/App.tsx', status: 'M' }], none).level, 'patch');
  const minor = judge('game', [{ file: 'game/src/games/new/plugin.ts', status: 'A' }, { file: 'game/src/App.tsx', status: 'M' }], none);
  assert.equal(minor.level, 'minor');
  assert.match(minor.reasons[0], /нові файли: 1 \(plugin\.ts\)/);
});

test('the API: a new endpoint is a minor, one taken away a major', () => {
  const file = 'api/src/main/java/com/pulsarkids/api/http/Routes.java';
  const added = judge('api', [{ file, status: 'M' }], of({ [file]: { added: ['  public static final String NEWS = "/api/news";'], removed: [] } }));
  assert.equal(added.level, 'minor');
  assert.match(added.reasons.join(), /\/api\/news/);
  const gone = judge('api', [{ file, status: 'M' }], of({ [file]: { added: [], removed: ['  public static final String ADMIN_FEEDBACK = "/api/admin/feedback";'] } }));
  assert.equal(gone.level, 'major');
  // A constant renamed, its address kept: no endpoint is gone.
  const renamed = judge('api', [{ file, status: 'M' }], of({ [file]: { added: ['  public static final String FEEDBACK = "/api/admin/feedback";'], removed: ['  public static final String ADMIN_FEEDBACK = "/api/admin/feedback";'] } }));
  assert.equal(renamed.level, 'patch');
});

test('the API: the schema dropping a column is a major, a new table a minor, a comment nothing', () => {
  const file = 'api/src/main/resources/db/schema.sql';
  const at = (added) => judge('api', [{ file, status: 'M' }], of({ [file]: { added, removed: [] } })).level;
  assert.equal(at(['ALTER TABLE wk_parents DROP COLUMN IF EXISTS digest_emails;']), 'major');
  assert.equal(at(['DROP TABLE IF EXISTS wk_feedback_replies;']), 'major');
  assert.equal(at(['CREATE TABLE IF NOT EXISTS wk_news (id BIGSERIAL PRIMARY KEY);']), 'minor');
  assert.equal(at(['ALTER TABLE wk_parents ADD COLUMN IF NOT EXISTS news_at TIMESTAMPTZ;']), 'minor');
  assert.equal(at(['-- DROP TABLE wk_old is done once by hand']), 'patch');
});

test('Terraform: a new resource is a minor', () => {
  const file = 'infra/environments/prod/brevo.tf';
  assert.equal(judge('infra', [{ file, status: 'M' }], of({ [file]: { added: ['resource "aws_route53_record" "brevo" {'], removed: [] } })).level, 'minor');
  assert.equal(judge('infra', [{ file, status: 'M' }], of({ [file]: { added: ['  ttl = 300'], removed: ['  ttl = 3600'] } })).level, 'patch');
});

test('BREAKING in the message or --major makes it a major', () => {
  const changed = [{ file: 'website/src/main.ts', status: 'M' }];
  assert.equal(judge('site', changed, none, { message: 'feat!: BREAKING the old links go' }).level, 'major');
  assert.equal(judge('site', changed, none, { major: ['site'] }).level, 'major');
  assert.equal(judge('site', changed, none, { major: ['api'] }).level, 'patch');
});

test('every part keeps a semantic version in its file', () => {
  for (const part of Object.keys(PARTS)) assert.match(read(part), /^\d+\.\d+\.\d+$/, part);
});
