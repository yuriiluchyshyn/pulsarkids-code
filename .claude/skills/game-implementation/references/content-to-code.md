## Етап 3. Перенести вміст у код — скриптом

Жодного тексту в `.ts` (правило `CLAUDE.md`): тексти — у JSON мов, у коді — лише ідентифікатори,
рівні, emoji, відповіді. `pack.mjs import <file.md> --subject <subject> --game <sub>` пише:

1. **`src/games/<subject>/content/<sub>.ts`** — дані без слів, у порядку `id` (тип `PackTask`
   з `core/game/content/pack.ts`; з `--sides` — `PackComparison` із `sides` і `rel`):
   ```ts
   /** «<Назва>» — made by scripts/pack.mjs from its content pack; do not edit by hand. */
   export const TASKS: PackTask[] = [
     { id: 'T0001', key: 'planet-color:mars', level: 1, options: [{ id: 'a', emoji: '🔴' }, …], correctId: 'a', board: [null, null, 'pulse'] },
   ];
   ```
   Варіант без жодної літери (знак, число) іде в код як `glyph`, а не в JSON.
2. **`src/locales/app/<lang>/games/<subject>.json`** — розділ `<sub>.tasks` у кожній мові паспорта,
   за `id` завдання: `{ "T0001": { "prompt": "…", "options": { "a": "…" }, "hints": ["…","…","…"], "facts": ["…","…","…"] } }`.
   Десяткові дроби українською й польською скрипт пише з комою («0,7», «після коми»).
   Решту файлу не чіпай (скрипт зливає, а не переписує). Текст із `"own": true` обгорни
   `own(...)` у граматиці мови (див. нижче), щоб голос іншої мови його не читав.
3. Скрипт можна запускати знову: той самий документ дає той самий результат.
4а. Пак пазла карти (`UI_MAP_OUTLINE_PUZZLE`, «Склади Карту») іде рядками `PackMapPuzzle` (`outline`, `pieces` [id, style], `board`), слова — `prompt`, `pieces`, `hints`, `facts`. Малюнки карт — окремо: `docs/games/implemented/склади_карту/build/geometry.py ../<pack>.md game/src/core/game/templates/mapArt` за описами `specs*.txt` (Natural Earth); карта без опису або з назвою, якої немає в даних, — помилка збирача.
4. Пак змішувача (`UI_COLOR_MIX`) іде рядками `PackColorMix` (зразок `hex`, `tubes`, `glitters`, `recipe` у краплях,
   `board` кожної сходинки), а слова кожного завдання мають ще `name` — назву кольору. Факти з `"own": true`
   скрипт позначає `ownFacts: [номери]`; гра обгортає їх `own(...)` (див. `games/art/tasks.ts`).

Потім напиши руками (це невелике):

- **`games/<subject>/grammar/`** — для кожної мови функція `pack<Sub>(id)` → тексти завдання з JSON
  (`fill` для `{currency}` та інших дірок; гроші — `currencyOf(config.currency)`). Якщо предмет новий —
  `types.ts`, `uk.ts`, `en.ts`, `pl.ts`, `index.ts` за зразком `games/nature/grammar`.
- **`games/<subject>/tasks.ts`** — `pool(step, config)`:
  - шлях — усі завдання з `level ≤ step`; нові/повторення рушій визначить сам (`recallLevel`);
  - вільна гра — усі завдання;
  - кожне через `templateTask(key, prompt, payload, step, facts)`; payload будується з
    `content/<sub>.ts` + тексти мови: картки `card(id, emoji, label)`, `correctId`, `cols: 3`
    (9 варіантів) або `cols: 2` (6), `hint: hints[0]`, `hints`, `outro` — три факти.
  - якщо в предметі вже є `TASKS` — додай гру під її `id`.
- **`games/<subject>/config.ts`** — картка в `GAMES`: `id`, `gameId` (з паспорта), `label`, `icon`,
  `blurb` (ОДНЕ коротке мотиваційне речення про гру, до ~60 знаків, без кількостей завдань, рівнів чи
  деталей і без переліків — «Складай справжні карти світу з кольорових деталей!»; подробиці — в `intro`),
  `intro`, `langs` (= мови паспорта),
  `steps` (шлях), `progression`, `difficulty` (вік: 4–6 → 1, 6–8 → 2, 8–10 → 3), `publishDate`,
  `tasksPerLevel`, `mechanics`, `hasText`, `hintAnswersLeft` (з паспорта; для «усі» — без поля). Слова картки — у `config` JSON українською
  і в `cards` англійською / польською.

**Нова механіка** (паспорт описує дошку, якої немає в `Mechanics`) — це не вміст, а новий шаблон
у `components/templates` + `core/game/templates`. Зупинись після етапу 1, опиши план шаблону
людині і роби його лише після «так».

---
