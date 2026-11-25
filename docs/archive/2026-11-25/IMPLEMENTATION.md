# Імплементація 2026-11-25

План погоджено власником («робити, як ти пропонуєш»): контрольні рівні — для всіх ігор-шляхів; вміст — на наявних
постатях і винаходах плюс 20 завдань паків, повні паки — промптом для Gemini; факти — як і були (налаштування дитини);
юридичні тексти — лише точкові доповнення; хвилі: рушій → дошки → історія → банер cookie.

## Документи і розкладання

- `[PK] ARCH_Checkpoint_Review_Levels_v1.md` — реалізовано
  - правило для всіх ігор «кожен 5-й рівень — контрольний» (оновлення) → `docs/games/implemented/ПРАВИЛА_ІГОР.md` §1а, `docs/architecture/game-code-implementation/level-design.md` §2а
  - технічне «контрольні рівні» (нове) → `docs/architecture/checkpoint-review-levels.md`
  - скіли (оновлення) → `.claude/skills/game-task-pack/SKILL.md` (питання 3, §2, паспорт), `.claude/skills/game-implementation/SKILL.md`
- `[PK] ARCH_History_Interactive_Boards_v1.md` — реалізовано
  - технічне «UI_TILE_PUZZLE, UI_MYSTERY_CASE, паки, що змішують дошки» (нове) → `docs/architecture/history-interactive-boards.md`, `game-authoring-guide.md`
  - зображення в `public/history_*/` з `pack.mjs images` → не взято: картинки паків — наявні файли `public/people/`, `public/things/` (`PICTURES` у `games/history/boards.ts`); завантаження з Commons — разом із повними паками
- `[PK] ARCH_Child_Country_Game_Filtering_v1.md` — реалізовано
  - технічне «ігри за країною дитини» (нове) → `docs/architecture/child-country-game-filtering.md`; посилання з `child-country.md`
  - питання про країну в інтерв’ю (оновлення) → скіли `game-task-pack` (питання 9), `game-implementation`
- `[PK] SPEC_History_250_Upgrade_v1.md` — реалізовано (поведінка), кроки Playwright — ні
  - бізнес-специфікація → `docs/specs/features/games/history_250_upgrade.feature` (`@ui @wip`)
- `[PK] GAME_history_world_figures_v1.md`, `…_inventions_v1.md`, `…_home_figures_v1.md`, `…_home_inventions_v1.md` — реалізовано частково
  - гра «Історія» (оновлення: 6 карток країн → 4 гри) → `docs/games/implemented/історія/README.md`
  - рівень 1 (по 5 завдань) → `game/src/games/history/content/pack_<гра>.ts` + `pack_<гра>.tasks` у `history.json`
  - решта 200 навчальних кроків (≈ 1 000 завдань на гру, ігри країни — на кожну країну) → `docs/future/games/history-gemini-prompt.md`
- `[PK] FIX_History_Interactive_250_TestCases_v1.md` — реалізовано → `docs/test-cases/games/history.md` (TC-HIST-001…010, переписано під те, що є), `docs/test-cases/platform/checkpoints.md`
- `[PK] SPEC_Legal_Docs_And_Cookie_Banner_v1 (2).md` — реалізовано частково
  - банер cookie (частина 1) → `website/src/scripts/consent.ts`, `website/src/consent.ts`, `#consent` у чотирьох шаблонах, `docs/test-cases/site/consent.md`
  - політика (частина 2) → лише §5 (окремий вибір, ключ `pulsar-consent-v2`) у `website/src/legal/<мова>/privacy.md`
  - решта текстів політики й умов → `docs/future/product/legal-docs-v1.md` (чому — там)
- `google_drive_pulsar_kids (2).md` — дублікат `docs/archive/2026-11-23/google_drive_pulsar_kids (2).md` (відрізняється обрізаним заголовком); не взято ще тоді — `docs/future/architecture/drive-vault-cloud-run.md`

## Що зроблено

- **Контрольні рівні (усі ігри-шляхи).** `game/src/core/game/engine/recall.ts`: `CHECKPOINT_EVERY`, `isCheckpointStep`, `contentStepFor`, `pathLengthFor`, `pathStepOfContent`, `checkpointSteps`. `core/child/progress/path.ts`: `subSteps` = довжина шляху, `contentSteps`, `taskStepOf`, `CHECKPOINTS_KEY`. `components/game/useGameSession.ts`: навчальний крок генераторам, `checkpointLevel` (`drawCandidates(…, checkpointAt)`), `session.checkpoint`. `GameScreen/useTaskIntro.ts`: вступ «Рівень закріплення…» і `getIntro` за навчальним кроком. `components/hub/PathModal.tsx` + `.module.css`: значок `CheckpointMark`, пунктирне коло, `data-checkpoint`. Перенесення збережень `withCheckpoints` у `core/child/store/useGameStore.ts`. Тексти `game.checkpoint.*`, `path.checkpoint` у `common.json` трьох мов. `pages/admin/GamesPage.tsx`, `game/scripts/catalog.mjs` — навчальні кроки / рівні.
- **Дошки.** `core/game/kernel/mechanics.ts` (`TilePuzzle`, `MysteryCase`), `core/game/templates/types.ts` (`TilePuzzlePayload`, `MysteryCasePayload`), `core/game/templates/jigsaw.ts`, `components/templates/TilePuzzleLayout.tsx`, `TilePuzzle.module.css`, `MysteryCaseLayout.tsx`, `MysteryCase.module.css`, реєстрація в `TemplateGameView.tsx`, назви в адмінці, `tpl.*` у `common.json`, опис механік на сайті (`website/src/locales/*.json`).
- **Паки.** `game/scripts/pack.mjs`: дошки на верхньому рівні завдання (`BOARD_MECHANICS`, `checkBoard`, тексти будь-де, без заперечень у підказках, `only`), `--partial`, імпорт `PackBoardTask` (`boardRow`, `boardWords`); тип `PackBoardTask` у `core/game/content/pack.ts`.
- **Історія.** `games/history/config.ts` (4 гри-шляхи: `world_figures`, `inventions`, `home_figures`, `home_inventions`; набори «Світ» і «Моя країна»; `countryTitle`, `countries`, `hintAnswersLeft: 4`), `tasks.ts` (`ranked`, `homeFirst`, пазли кожної постаті й винаходу, завдання паків), `boards.ts` (`puzzleTask`, `packTask`, `PICTURES`, `puzzleShape`), тексти карток і `boards` у `history.json` трьох мов. Країна в картках: `subFor`/`titleFor` (`core/game/kernel/types.ts`), `ModuleRegistry` (`countryTitle` мовами), `components/hub/catalog.ts`, `HubPage`, `GamePage`, `ParentDashboard`. Перенесення прогресу `MOVED_GAMES` (`ua_*`, `pl_*` → `home_*`) і `GROWN_GAMES`. 301 зі старих сторінок — `scripts/aws/Caddyfile`.
- **Банер cookie.** `website/src/consent.ts` (`ConsentPrefs`, `readPrefs`, `allowedBy`, `CONSENT_PREFS_KEY`), `website/src/scripts/consent.ts` (аналітика й маркетинг окремо), розмітка `#consent` у `index.html`, `games.html`, `legal.html`, `pricing.html`, стилі `website/src/styles/consent.css`, тексти `consent.*` у `website/src/locales/{uk,en,pl}.json`, `privacy.md` §5 трьома мовами.
- **Перевірки в коді.** `game/tests/checkpoints.test.ts` (новий), `game/tests/content.check.mjs` (дошки пазла й валізи, кожен контрольний рівень), `website/tests/consent.test.ts` (вибір за видами, розмітка), `game/playwright.config.ts` (`not @wip`).

## Відхилення від документа

- **Довжина шляхів.** 250 рівнів — мета паспортів; зараз «Постаті Світу» — 20 навчальних кроків (25 рівнів), «Винаходи Світу» — 13 (16), «Постаті країни» — 10 (12), «Винаходи країни» — 8 (10). Решта — паками з Gemini.
- **`contentStepFor`.** Формула документа `step − ⌊(step−1)/5⌋` дає рівню 5 крок 5 (а рівню 250 — 201); узято `step − ⌊step/5⌋`: рівень 5 → 4, 250 → 200, як і описано словами.
- **Пріоритет помилок на контрольних рівнях** — не зроблено: рушій не знає історії помилок за завданням; вибір рівномірний.
- **`gameId`** лишились `hist_*` (`hist_world_figures`…), нові — `hist_home_figures`, `hist_home_inventions` (документ: `history_*`) — щоб не рвати аналітику.
- **`PathMap.tsx`** документа — це `PathModal.tsx`. Подарунки 🎀/🎁 на кожному 5-му рівні лишились поруч зі значком закріплення.
- **Пазл після складання** називає картинку через `outro` (оболонка показує й читає), а не сам.
- **На полі (`board_shuffle`)** помилок немає, тож підказки відкриває довга тиша (`hintsOnIdle`).
- **Країни без вмісту** (`us`, `ca`, невідома) — картки ігор країни не показано; пряма адреса грає запасний пул світу.
- **Сторінки сайту ігор країни** показують приклади Польщі на польських сторінках і України на решті; назва на сайті — загальна («Видатні Постаті Країни»).
- **Бізнес-специфікація** — `@ui @wip`: кроків Playwright немає (і `npm run e2e` уже падав до цієї роботи — 31 відсутній крок інших фіч, зокрема майстра першої дитини); правила перевіряють модульні тести й `check:content`. Тег `@api` документа не взято: API цього не стосується.
- **Факти** лишились у постатей і винаходів як були; пазл фактів не має.
- **Юридичні тексти** — лише §5 політики; ключ `pulsar-consent-v2`, старий `v1` читається й ведеться в лад.

## Перевірки

- `npm test` (усі воркспейси) ✅ — гра 169/169, сайт 34/34, пакети ✅
- `npm run build` ✅ (гра й сайт)
- `npm run check:content` ✅ — 317 147 завдань, 0 проблем (з контрольними рівнями кожної гри-шляху)
- `(cd game && npm run catalog)` ✅ — `packages/catalog/src/*.json` оновлено (uk 56, en 55, pl 56 ігор)
- `(cd api && mvn test)` ✅
- `npm run e2e -w @pulsar/game` ❌ — падає й без цих змін: 31 відсутній крок Playwright у наявних фічах (майстер першої дитини та ін.); історична фіча — `@wip`, у прогін не потрапляє.

## Оновлена документація

- Архітектура: `docs/architecture/checkpoint-review-levels.md`, `history-interactive-boards.md`, `child-country-game-filtering.md` (нові), `README.md`, `child-country.md`, `testing.md`, `game-code-implementation/level-design.md`, `game-authoring-guide.md`; `CLAUDE.md` (spaced recall, піксель і GA)
- Ігри: `docs/games/implemented/історія/README.md` (новий), `ПРАВИЛА_ІГОР.md` §1а
- Специфікації: `docs/specs/features/games/history_250_upgrade.feature`, `docs/specs/README.md` (`@wip`)
- Тест-кейси: `docs/test-cases/games/history.md` (TC-HIST-001…010), `platform/checkpoints.md` (TC-CHECK-001…003), `site/consent.md` (TC-CONSENT-001, 002)
- Скіли: `.claude/skills/game-task-pack/SKILL.md`, `.claude/skills/game-implementation/SKILL.md`
- Future: `docs/future/games/history-gemini-prompt.md`, `docs/future/product/legal-docs-v1.md`

## Що зробити власнику

- Деплой (сайт, гра; API не змінювався) — після перевірки на телефоні: пазли, валіза, значок закріплення.
- Дати Gemini промпт `docs/future/games/history-gemini-prompt.md` частинами; відповіді — у `inbox` на Диску.
- У щотижневому листі за тиждень переходу кроки дітей «виростуть» на чверть (перенесення на рівні з контрольними).

---
# Того ж дня: вміст «Видатних Постатей Світу», кроки 1–10 (запит власника: «нагенерувати замість Gemini»)

- `docs/games/implemented/історія/build/world_figures.mjs` (дані 28 постатей трьома мовами) → `pack/pack_world_figures.md` (55 завдань: валізи, з’єднання, часові лінії, сортування) → `game/src/games/history/content/pack_world_figures.ts` + `pack_world_figures.tasks` у `history.json`.
- `boards.ts`: картинка пака `people/<id>` / `things/<id>` → файл `public/`; картка гри має ще `UI_SORTER_BINS`.
- Перевірки: `pack.mjs check --partial` ✅, `tsc` ✅, `check:content` ✅ (0 проблем), `npm test` ✅, `catalog` ✅.

---
# Того ж дня: «Постаті Світу» кроки 11–40 і «Винаходи Світу» кроки 1–31

- Постаті: `build/world_figures_more.mjs` (30 постатей, по одній на крок: валіза, «Про кого це», з’єднання, часова лінія, сортування) → 205 завдань у паку, шлях — 40 навчальних кроків (50 рівнів).
- Винаходи: `build/inventions_data.mjs` (40 винаходів 1-го ступеня) + `build/inventions.mjs` → `pack/pack_inventions.md`, 160 завдань, 31 крок (38 рівнів); `content/pack_inventions.ts`, `pack_inventions.tasks` у `history.json`.
- `tasks.ts`: довжина шляху = останній крок пака (`stepsOf`); картка «Винаходів Світу» має `UI_SORTER_BINS`.
- Перевірки: `pack.mjs check --partial` ✅ (обидва), `tsc` ✅, `check:content` ✅ (320 657 завдань, 0 проблем), `npm test` ✅, `catalog` ✅.

---
# Того ж дня: ігри країни — постаті й винаходи України та Польщі

- `build/home_figures_data.mjs` + `build/home_figures.mjs` → `pack/pack_home_figures.md`: 215 завдань, по 30 постатей на країну, 21 крок (26 рівнів).
- `build/home_inventions_data.mjs` + `build/home_inventions.mjs` → `pack/pack_home_inventions.md`: 75 завдань, 15 винаходів України (кроки 1–6) і 17 Польщі (1–8).
- Картки ігор країни мають `UI_SORTER_BINS` (і `UI_DRAG_MATCH` — винаходи).
- Перевірки: `pack.mjs check --partial` ✅, `tsc` ✅, `check:content` ✅ (321 678 завдань, 0 проблем), `npm test` гри й сайту ✅, `catalog` ✅.
---
# Того ж дня: 2-й ступінь світових ігор і ігри країни для США й Канади
- Постаті Світу: `build/world_figures_stage2.mjs` (40 постатей, кроки 41–80) → 405 завдань, 80 кроків (100 рівнів). Спільний короткий запис даних — `build/compact.mjs`.
- Винаходи Світу: `build/inventions_stage2.mjs` (30 винаходів, кроки 32–61) → 310 завдань, 61 крок (76 рівнів). `inventions.mjs` перевіряє, що підписи «хто чи де придумав» різні (фонограф — «перший запис голосу, 1877», абак — «купці давньої Месопотамії»).
- Ігри країни: `build/home_figures_us_ca.mjs` (25 постатей США, 25 Канади, кроки 1–16) → 375 завдань; `build/home_inventions_us_ca.mjs` (по 15 винаходів, кроки 1–6) → 135 завдань. Кошики сортування: «Правителі, герої й громадські діячі», «Дім, побут і дозвілля».
- `tasks.ts`: країна з завданнями пака й без пулу в коді грає лише пак (`FIGURE_PACK_COUNTRIES`, `INVENTION_PACK_COUNTRIES`); `HOME_COUNTRIES` = ua, pl, us, ca. `content.check.mjs` перебирає й us, ca.
- Не взято: Менделєєв (чутливо для української аудиторії), Скотт (історія про загибель), фонограф у США (неоднозначний підпис).
- Перевірки: `pack.mjs check --partial` ✅ (усі чотири), `tsc` ✅, `check:content` ✅ (328 126 завдань, 0 проблем), `npm test` гри (169) і сайту (34) ✅, `catalog` ✅, `build` ✅.
---
# Того ж дня: правки за перевіркою Gemini (`gemini-review/`)
Три звіти Gemini про `csv/history_facts.csv` і `csv/history_tasks.csv` (два з них — повтори з частковим охопленням) → дані паків історії (`docs/games/implemented/історія/build/`), паки, гра.

## Прийнято
- Мешко I: доказ «Білий орел» (герб пізніший) → «Княгиня Добрава, його дружина».
- Княгиня Ольга: рік народження бл. 890 → бл. 920.
- Міцкевич: «народився біля Новогрудка / near Navahrudak» → «на землях давньої Литви».
- Нестор: «Йому приписують літопис…» → «Вважають, що саме він уклав…» (простіше, але без твердження, якого історики не мають).
- Пенфілд: «Цей канадський хірург…». Гедфілд: «пісня під гітару на космічній станції».
- Гавайська піца: «Ресторан у Чатемі» → «Маленький ресторан в Онтаріо».
- Ан-2: «Літак Ан-2 «Кукурудзник»» → «Біплан Ан-2», як в en/pl.
- Паровоз: підказка 2 тепер про 1825 рік (рік картки), а не про «Ракету» 1829-го.
- T0001–T0005 усіх паків (з оригіналів): підписи карток — з даних за id (`build/originals.mjs`): Моцарт, артиклі в en, «Електрична лампочка», «Друкарський верстат», «Казимир III Великий», «Літак «Мрія»», «Гасова лампа Лукасевича», «Метод Чохральського» (і підказка 3), «Перший електричний трамвай Києва» замість «Електричний трамвай (1880)» (трамвай у Києві — 1892). Картки, яких немає в паку країни: супутник → кіноапарат Тимченка; плеограф → рація Магнуського; склоочисники → щеплення Вайгля.
- «пазл 2x2» українською в en/pl — це текст скрипту вивантаження, у грі його немає; у CSV тепер «puzzle 2x2».

## Не змінено
- Данило Галицький «заснував Львів» — традиційна шкільна версія, Gemini теж радить лишити.
- Сократ, Платон, Конфуцій, Геродот у скриньці «Правителі й мислителі», Заменгоф у «Письменниках» — так влаштовані скриньки; Gemini позначив без помилки.
- Решта рядків, які Gemini переглянув і підтвердив (Табмен, Едсон, Брікі, Робертсон, Косацький, Жеглень, Щепаник, Копровський, Тимченко, Пулюй, Кондратюк, GPS, «Сатурн-5» тощо).
---
# Того ж дня: «Постаті Світу», 3-й ступінь (кроки 81–120)
- `build/world_figures_stage3.mjs`: 40 постатей, по 10 у кожній скриньці → `pack_world_figures` 605 завдань, 120 кроків (150 рівнів).
- Перевірки: `pack.mjs check --partial` ✅, `tsc` ✅, `npm test` (169) ✅, `catalog` ✅, `check:content` ✅ (331 829 завдань, 0 проблем).
---
# Того ж дня: «Винаходи країни» — відкриття, споруди й рекорди (варіант 2, погоджено власником)
- `build/home_inventions_more.mjs` (🇺🇦 24, 🇵🇱 23) і `build/home_inventions_more_us_ca.mjs` (🇺🇸 20, 🇨🇦 19) → `pack_home_inventions` 565 завдань, 31 крок (38 рівнів); нове: ua до 30-го кроку, pl до 31-го, us до 26-го, ca до 25-го.
- `build/home_inventions.mjs`: п’ята скринька «Споруди й чудеса» (`build`, категорія `home_buildings`); слова завдань загальні (валіза «на що вказують…», «Що з цього пов’язане…», «Розстав скарби …», «Роки появи», «Ця картка — у скриньці…»).
- «Руслан»: «хто чи де» — «вантажний велетень Антонова, 1982 рік» (був однаковий з «Мрією», з’єднання мало б дві однакові підписи).
- Назва гри лишилась «Видатні Винаходи {Країна}».
- Перевірки: `pack.mjs check --partial` ✅, `tsc` ✅, `catalog` ✅, `check:content` ✅ (333 941 завдань, 0 проблем); `npm test` — 153 ✅, 1 ✖ `tests/world.test.ts` (`SPACEPORT_COST` у `core/child/world/world.ts` — незавершена паралельна робота над світами планет, ця зміна її не торкається).
---
# Того ж дня: світові ігри за алгоритмом ігор країни
- «Винаходи Світу»: `build/inventions_stage3.mjs` — 22 споруди й чудеса, 4 шляхи й рекорди, 14 відкриттів і винаходів (кроки 62–101) → 510 завдань, 101 крок (126 рівнів). У `build/inventions.mjs` — п’ята скринька «Споруди й чудеса» (`build`, категорія `wonders_buildings`) і загальні слова завдань, як у грі країни. Колізей: «хто чи де» — «імператори Веспасіан і Тит, Рим» (було однаково з акведуком).
- «Постаті Світу»: `build/world_figures_stage4.mjs` — 40 постатей, по 10 у скриньці (кроки 121–160) → 805 завдань, 160 кроків (200 рівнів). У `build/world_figures.mjs` — перевірка, що «чим відомі» в усіх постатей різне.
- Перевірки: `pack.mjs check --partial` ✅ (обидва), `tsc` ✅, `catalog` ✅, `npm test` 170 ✅, `check:content` ✅ (341 339 завдань, 0 проблем). CSV для перевірки фактів оновлено: 546 карток, 35 частин завдань.
---
# Того ж дня: довжина шляху з вмісту, глибина за відомістю, нові порції ігор країни
## Довжина шляху — з вмісту, для кожної країни своя (`docs/architecture/path-length.md`)
- `SubCategory.stepsFor(country)` і `reviewSteps` (`core/game/kernel/types.ts`); `contentSteps`, `subSteps`, `taskStepOf` приймають країну (`core/child/progress/path.ts`); `childCountryOf` у сторі.
- Країну передають: `TaskCard`, `PathModal`, `HubPage`, `GamePage`, `useGameSession`, `useLevelEnd`, `useTaskIntro`, `ParentDashboard`, `ProfileBar`, `useWorld`, `gamesProgress`/`keysOf` (ключі й мешканці — на шляху країни), `migrateChild` (міграції й кредит ключів).
- Історія: `ranked()` рахує `stepsFor` з паку країни; фіксовані `*_STEPS` прибрано. «Читайко» — `readingSteps(lang)`; «Природні зони» — `BIOME_STEPS` з темпу вмісту (49); прапори — `reviewSteps: 23`.
- `content.check.mjs`: кожна країна — свій шлях; шлях закінчується там, де вміст (останній крок приносить нове, крок після кінця — ні); `steps` = найдовший шлях країн. `taskKeysAt` приймає країну.
## Глибина за відомістю (правило 12 `ПРАВИЛА_ІГОР.md`)
- `build/depth.mjs`: `extrasOf` (до 9 додаткових питань з даних картки: «Чия це річ», «Про кого ця підказка», століття, «Що з цього належить», «Яка — від когось іншого»), `layExtras` (на рівнях s+2, s+4…, ≤ 3 на рівень), `depthOf` (10 / 8 / 6 / 5 за місцем у порядку відомості), `FAMOUS`.
- Скіл `game-task-pack`: питання інтерв’ю № 11 (глибина й маловідоме), рядок паспорта `глибина`, довжина шляху — з вмісту.
## Вміст
- Зняті маловідомі картки — `build/retired.mjs` (список у README історії).
- Постаті країни: +30 на країну (`build/home_figures_more.mjs`, `build/home_figures_more_us_ca.mjs`); винаходи й скарби країни: +8–10 добре відомих (`build/home_inventions_more2.mjs`).
- Паки: світові постаті 1 132 завдання, винаходи світу 733, постаті країни 1 423, винаходи країни 1 158.
## Перевірки
- `pack.mjs check --partial` ✅ (усі чотири), `tsc` ✅, `catalog` ✅, `npm test` 170 ✅, `check:content` ✅ (349 455 завдань, 0 проблем). CSV для Gemini: 648 карток, 68 частин завдань.
