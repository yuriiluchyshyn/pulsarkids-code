// A pack of an arithmetic game (add, sub, mul, div) — the JSON the planning scripts write
// (`Docs/games/not_implemented/арифметика/pack/<game>.json`: levels of five new sums and their five twins) —
// carried into the code.
//
//   node scripts/arithmetic.mjs import <pack.json> --subject math
//
// `import` writes `src/games/<subject>/content/<game>.ts` (sums as compact rows, no words) and merges the
// intros into `arith.<game>.intros.<level>` of `src/locales/app/<lang>/games/<subject>.json`; the rest of
// the file is kept. The same pack always gives the same files.
import { readFileSync, writeFileSync } from 'node:fs';

const LANGS = ['uk', 'en', 'pl'];
// A sum (`27 + 15`), or a line with brackets (`( 2 + 3 ) * 4`): numbers, signs and brackets apart by one space.
const ROW = /^(?:\(|-?[\d./:]+)(?: (?:[-+*/]|\(|\)|-?[\d./:]+))+\|-?[\d./:]+$/;

/** Reads and checks a pack; returns the problems found. */
export function checkArithmeticPack(pack) {
  const problems = [];
  if (pack.format !== 'arithmetic-pack v1') problems.push('not an arithmetic-pack v1');
  if (!['add', 'sub', 'mul', 'div', 'mixed'].includes(pack.game)) problems.push(`unknown game ${pack.game}`);
  if (pack.levels.length !== pack.steps) problems.push(`${pack.levels.length} levels, steps say ${pack.steps}`);
  const keys = new Set();
  pack.levels.forEach((level, i) => {
    if (level.level !== i + 1) problems.push(`level ${i + 1} is numbered ${level.level}`);
    if (level.new.length !== 5) problems.push(`level ${level.level}: ${level.new.length} new sums, needs 5`);
    if (level.side.length !== 5) problems.push(`level ${level.level}: ${level.side.length} twins, needs 5`);
    for (const row of [...level.new, ...level.side]) {
      if (!ROW.test(row)) problems.push(`level ${level.level}: «${row}» is not a sum`);
      const expr = row.split('|')[0];
      if (keys.has(expr)) problems.push(`level ${level.level}: «${expr}» is asked twice`);
      keys.add(expr);
    }
    if (level.intro) for (const lang of LANGS) if (!level.intro[lang]) problems.push(`level ${level.level}: intro has no ${lang}`);
  });
  return problems;
}

function importPack(pack, subject) {
  const game = pack.game;
  const levels = pack.levels.map((l) => `    { cat: '${l.cat}', new: ${JSON.stringify(l.new).replaceAll('"', "'")}, side: ${JSON.stringify(l.side).replaceAll('"', "'")} },`);
  const intros = pack.levels.filter((l) => l.intro).map((l) => l.level);
  const ts = `import type { PackArithmetic } from '@/core/game/content/pack';

/** «${game}» — made by scripts/arithmetic.mjs from its pack; do not edit by hand. */
export const PACK: PackArithmetic = {
  steps: ${pack.steps},
  intros: [${intros.join(', ')}],
  levels: [
${levels.join('\n')}
  ],
};
`;
  writeFileSync(new URL(`../src/games/${subject}/content/${game}.ts`, import.meta.url), ts);

  for (const lang of LANGS) {
    const file = new URL(`../src/locales/app/${lang}/games/${subject}.json`, import.meta.url);
    const json = JSON.parse(readFileSync(file, 'utf8'));
    const words = Object.fromEntries(pack.levels.filter((l) => l.intro).map((l) => [String(l.level), l.intro[lang]]));
    json.arith = { ...(json.arith ?? {}), [game]: { ...(json.arith?.[game] ?? {}), intros: words } };
    writeFileSync(file, JSON.stringify(json, null, 2) + '\n');
  }
  return { levels: pack.levels.length, intros: intros.length };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [command, file, ...rest] = process.argv.slice(2);
  const at = rest.indexOf('--subject');
  const subject = at < 0 ? 'math' : rest[at + 1];
  if (command !== 'import' || !file) {
    console.error('usage: node scripts/arithmetic.mjs import <pack.json> [--subject math]');
    process.exit(2);
  }
  const pack = JSON.parse(readFileSync(file, 'utf8'));
  const problems = checkArithmeticPack(pack);
  console.log(`${pack.game}: ${pack.levels.length} levels`);
  if (problems.length) {
    console.log(`${problems.length} problem(s):\n- ${problems.slice(0, 30).join('\n- ')}`);
    process.exit(1);
  }
  const done = importPack(pack, subject);
  console.log(`wrote src/games/${subject}/content/${pack.game}.ts (${done.levels} levels, ${done.intros} intros) and the intros of «arith.${pack.game}» in ${LANGS.join(', ')}`);
}
