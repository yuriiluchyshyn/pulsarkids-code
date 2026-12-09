// The facts a child may be told after a right answer, written out for the API: the weekly letter tells parents the ones
// told that week (`api/…/mail/core/FactBook.java`). Every game is played here at every step in three languages at once
// under one seed, so a fact stands beside its translations.
//
//   npm run facts        writes api/src/main/resources/content/facts.tsv: the facts' ids (uk, en, pl), then their texts
//
// Run it after a change of a game's facts. A fact that is not in the file is simply not told in a letter.
import { writeFileSync } from 'node:fs';
import { createServer } from 'vite';

const LANGS = ['uk', 'en', 'pl'];
/** Galaxies whose «outro» is a fact of the world; elsewhere it is praise or an explanation of the sum. */
const MODULES = ['geography', 'ecology', 'history', 'nature', 'astronomy'];
const COUNTRIES = ['ua', 'pl', 'us'];
const SEEDS = 4;
const MIN = 45;
const MAX = 180;
/** Praise, a pointer at the board, a sentence that says «it» of what was on the screen: no story to retell at dinner. */
const NO_FACT = /^(Так тримати|Чудов|Молод|Супер|Клас|Браво|Це (країна|острівна|материк)|Тут |Там |Він |Вона |Воно |Вони |Його |Її |Їхн|У цій |У цьому |На цьому |На ній |Цей |Ця |Ці |Мав |Мала |Має |Мають |Був |Була |Жив |Живе )|Шукай|Знайди|на карті/u;
const OUT = new URL('../../api/src/main/resources/content/facts.tsv', import.meta.url);

const server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error', plugins: [] });
try {
  await server.ssrLoadModule('/src/games/index.ts');
  const { moduleRegistry } = await server.ssrLoadModule('/src/core/game/kernel/ModuleRegistry.ts');
  const { seeded } = await server.ssrLoadModule('/src/core/utils/random.ts');
  const { common } = await server.ssrLoadModule('/src/core/language/marks.ts');
  const { factId, factText } = await server.ssrLoadModule('/src/core/game/content/factId.ts');
  const { language } = await server.ssrLoadModule('/src/core/language/index.ts');

  const make = (moduleId, sub, lang, step, seed, country) => {
    const module = moduleRegistry.get(moduleId, lang);
    const request = { subCategoryId: sub.id, choicesCount: 9, lang, step, currency: language(lang).currency, ...(country ? { country } : {}) };
    return seeded(seed, () => module.buildLevel?.(request, 10) ?? [0, 1, 2].map((index) => module.generateTask({ ...request, index })));
  };
  const pool = (task) => [task?.outro ?? []].flat().map(common).map(factText).filter(Boolean);

  const facts = new Map();
  for (const moduleId of MODULES) {
    for (const sub of moduleRegistry.get(moduleId, 'uk').subCategories) {
      if (sub.journal) continue;
      const before = facts.size;
      for (const country of sub.countries ? COUNTRIES : [null]) {
        for (let step = 1; step <= (sub.steps ?? 30); step++) {
          for (let seed = 1; seed <= SEEDS; seed++) {
            let made;
            try {
              made = LANGS.map((lang) => make(moduleId, sub, lang, step, step * 1000 + seed, country));
            } catch {
              continue;
            }
            made[0].forEach((task, i) => {
              const twins = made.map((level) => level[i]);
              if (!twins.every((t) => t && t.id === task.id && !t.own)) return;
              const pools = twins.map(pool);
              if (!pools.every((p) => p.length === pools[0].length)) return;
              pools[0].forEach((uk, at) => {
                const texts = pools.map((p) => p[at]);
                if (texts.some((text) => text.length < MIN || text.length > MAX || /[\t\n]/.test(text)) || NO_FACT.test(uk)) return;
                if (!facts.has(factId(uk))) facts.set(factId(uk), [...texts.map(factId), ...texts]);
              });
            });
          }
        }
      }
      console.log(`${moduleId}:${sub.id} ${facts.size - before}`);
    }
  }
  const rows = [...facts.values()].sort((a, b) => (a[0] < b[0] ? -1 : 1)).map((row) => row.join('\t'));
  writeFileSync(OUT, `${rows.join('\n')}\n`);
  console.log(`${rows.length} facts`);
} finally {
  await server.close();
}
