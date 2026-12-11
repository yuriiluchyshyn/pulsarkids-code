#!/usr/bin/env node
/**
 * One table out of the layout check's results (test-results-layout/json/*.json): every problem once, with the
 * devices it shows on — the text Claude reads after `npm run e2e:layout` (skill qa-ui-layout).
 *
 *   node e2e/layout/summary.mjs            # errors + axe serious/critical
 *   node e2e/layout/summary.mjs --all      # and the warnings
 */
import { readdirSync, readFileSync } from 'node:fs';

const DIR = 'test-results-layout/json';
const all = process.argv.includes('--all');
const rows = new Map();
let files = [];
try {
  files = readdirSync(DIR).filter((f) => f.endsWith('.json'));
} catch {
  console.error(`no ${DIR}/ — run npm run e2e:layout first`);
  process.exit(1);
}
for (const f of files) {
  const r = JSON.parse(readFileSync(`${DIR}/${f}`, 'utf8'));
  const add = (key, text) => {
    const row = rows.get(key) ?? { text, devices: new Set() };
    row.devices.add(`${r.device} ${r.viewport?.width ?? '?'}`);
    rows.set(key, row);
  };
  for (const v of r.geometry) {
    if (v.severity === 'warn' && !all) continue;
    add(`${r.page}|${v.severity}|${v.rule}|${v.where}`, `${r.page}  ${v.severity.toUpperCase()} ${v.rule}  ${v.where}  (${v.detail})`);
  }
  for (const v of r.access) {
    if (!all && v.impact !== 'serious' && v.impact !== 'critical') continue;
    add(`${r.page}|axe|${v.rule}`, `${r.page}  AXE ${v.impact} ${v.rule} ×${v.count}  ${v.help}  [${v.where.slice(0, 3).join(', ')}]`);
  }
}
const sorted = [...rows.values()].sort((a, b) => a.text.localeCompare(b.text));
for (const row of sorted) console.log(`${row.text}\n    on: ${[...row.devices].sort().join(', ')}`);
console.log(`\n${sorted.length} problems in ${files.length} page×device runs`);
