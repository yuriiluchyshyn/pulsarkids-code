// The pack of «Математичні ваги» — the JSON its planning script writes
// (`Docs/games/not_implemented/математичні_ваги/pack/balance.json`: 240 levels of five new tasks and their five twins,
// each a row `kind|left|right|answer`) — carried into the code.
//
//   node scripts/balance.mjs import <pack.json>
//
// `import` writes `src/games/math/content/balance.ts` (rows only, no words) and merges the intros into
// `balance.intros.<level>` of `src/locales/app/<lang>/games/math.json`; the rest of the file is kept. The same pack
// always gives the same files.
import { readFileSync, writeFileSync } from 'node:fs';

const LANGS = ['uk', 'en', 'pl'];
const KINDS = ['find', 'fill', 'both', 'tilt'];
const NUM = String.raw`-?[\d./:]+`;
// A side: numbers, signs and brackets apart by one space; `?` is where the weight goes.
const SIDE = new RegExp(String.raw`^(?:\(|\?|${NUM})(?: (?:[-+*/]|\(|\)|\?|${NUM}))*$`);

/** Reads and checks a pack; returns the problems found. */
export function checkBalancePack(pack) {
  const problems = [];
  if (pack.format !== 'balance-pack v1') problems.push('not a balance-pack v1');
  if (pack.levels.length !== pack.steps) problems.push(`${pack.levels.length} levels, steps say ${pack.steps}`);
  const keys = new Set();
  pack.levels.forEach((level, i) => {
    if (level.level !== i + 1) problems.push(`level ${i + 1} is numbered ${level.level}`);
    if (level.new.length !== 5) problems.push(`level ${level.level}: ${level.new.length} new tasks, needs 5`);
    if (level.side.length !== 5) problems.push(`level ${level.level}: ${level.side.length} twins, needs 5`);
    for (const row of [...level.new, ...level.side]) {
      const [kind, left, right, answer, more] = row.split('|');
      if (more !== undefined || !KINDS.includes(kind)) problems.push(`level ${level.level}: «${row}» is not a task`);
      else if (!SIDE.test(left) || left.includes('?')) problems.push(`level ${level.level}: «${left}» is not a left pan`);
      else if (!SIDE.test(right) || (kind === 'tilt') === right.includes('?')) problems.push(`level ${level.level}: «${right}» is not a right pan of ${kind}`);
      else if (kind === 'tilt' ? !['L', 'R', '='].includes(answer) : !new RegExp(`^${NUM}$`).test(answer)) problems.push(`level ${level.level}: «${answer}» is not an answer of ${kind}`);
      const key = `${kind}|${left}|${right}`;
      if (keys.has(key)) problems.push(`level ${level.level}: «${key}» is asked twice`);
      keys.add(key);
    }
    if (level.intro) for (const lang of LANGS) if (!level.intro[lang]) problems.push(`level ${level.level}: intro has no ${lang}`);
  });
  return problems;
}

function importPack(pack) {
  const quoted = (rows) => JSON.stringify(rows).replaceAll('"', "'");
  const levels = pack.levels.map((l) => `    { cat: '${l.cat}', new: ${quoted(l.new)}, side: ${quoted(l.side)} },`);
  const intros = pack.levels.filter((l) => l.intro).map((l) => l.level);
  const ts = `import type { PackArithmetic } from '@/core/game/content/pack';

/**
 * «balance» — made by scripts/balance.mjs from its pack; do not edit by hand. A row is \`kind|left|right|answer\`
 * (\`generators/balance.ts\`).
 */
export const PACK: PackArithmetic = {
  steps: ${pack.steps},
  intros: [${intros.join(', ')}],
  levels: [
${levels.join('\n')}
  ],
};
`;
  writeFileSync(new URL('../src/games/math/content/balance.ts', import.meta.url), ts);

  for (const lang of LANGS) {
    const file = new URL(`../src/locales/app/${lang}/games/math.json`, import.meta.url);
    const json = JSON.parse(readFileSync(file, 'utf8'));
    const words = Object.fromEntries(pack.levels.filter((l) => l.intro).map((l) => [String(l.level), l.intro[lang]]));
    json.balance = { ...(json.balance ?? {}), intros: words };
    writeFileSync(file, JSON.stringify(json, null, 2) + '\n');
  }
}

const [cmd, file] = process.argv.slice(2);
if (cmd === 'import' && file) {
  const pack = JSON.parse(readFileSync(file, 'utf8'));
  const problems = checkBalancePack(pack);
  if (problems.length) {
    console.error(problems.join('\n'));
    process.exit(1);
  }
  importPack(pack);
  console.log(`balance: ${pack.steps} levels, ${pack.levels.length * 10} tasks`);
} else if (cmd) {
  console.error('usage: node scripts/balance.mjs import <pack.json>');
  process.exit(1);
}
