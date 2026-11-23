# Імплементація 2026-11-13

## Документи
- `1/IMG_2445–2449.jpg` (скріншоти з позначками + текст власника в чаті) — реалізовано повністю
- `Склади Карту/` (паспорт `code_artifact (4).md` + 9 файлів етапів, 300 завдань) — реалізовано повністю; власник обрав «усе одразу»
- `2/` — веде паралельна сесія (сайт: шапка, аркуші, футер FAQ); вона ж додала редирект зі сторінки видаленої гри `/games/geography/time/` на `/games/geography/` (`site/vercel.json`, `scripts/aws/Caddyfile`)
- `analytics-ads-visibility/README.md` — аудит із діями для власника й бекенду; не чіпав

## Що зроблено
- Шапка гри: намальована планета галактики (`GalaxyIcon`, як у хабі) замість емодзі; назва до 1.55rem, переноситься на 2 рядки → `components/game/GameScreen/GameHeader.{tsx,module.css}`, `GameScreen.tsx`, `components/journal/JournalScreen.tsx`
- Більший текст на картках відповідей (2 в ряд / 1 в ряд — 1.12–1.45rem, 3×3 — 0.88–1.08rem) → `components/templates/Templates.module.css` (`.faceLabel`)
- Прапори без динаміка й назви на картках → `games/geography/tasks.ts` (`flagTask`)
- Порожня смуга під дошкою після відповіді: висота факту тепер — нижній відступ екрана (`--dock-h`), не блок у дошці → `GameScreen/BoardDock.tsx`, `GameScreen.module.css`
- Видалено гру «День і ніч та різниця в часі» (`geography:time`) → `games/geography/config.ts`, `tasks.ts`; `packages/catalog` переписано (57 ігор)
- «Знайди сузір'я»: зірки з'єднуються по порядку лінії; зірка не по черзі чи чужа — трясеться, червоніє, не засвічується, звук помилки → `components/templates/DotToDotLayout.tsx`, `Templates.module.css` (`.skyStarShake`)
- «Погода»: одне спостереження на день (кнопки «Змінити сьогоднішнє» нема, текст `journal.tomorrow` у 3 мовах); кожна частина результату читається вголос на дотик → `components/journal/JournalScreen.tsx`, `JournalOutcomeView.tsx`, `Journal.module.css`, `locales/app/*/common.json`

### «Склади Карту» — перебудова гри `geography:continents`
- Пакет злито в один файл `Docs/games/implemented/склади_карту/geography_continents.md` (паспорт + 9 етапів); `pack.mjs` перевіряє й імпортує механіку `UI_MAP_OUTLINE_PUZZLE` → `game/src/games/geography/content/continents.ts` + `continents.tasks` у трьох `geography.json`
- Нова механіка `Mechanics.MapOutlinePuzzle`, дошка `components/templates/MapOutlineLayout.tsx` + `MapOutline.module.css`: контури на справжній карті, лоток деталей своєї форми, перетягування або тап-тап, помилка — трясіння й звук, три кроки підказки на дошці (світіння, стрілка, привиди)
- Геометрія всіх 298 карт (1136 деталей) — з Natural Earth збирачем `Docs/games/implemented/склади_карту/build/geometry.py` за описами `specs1–4.txt` → `game/src/core/game/templates/mapArt/s1…s9.json` (1,3 МБ, по етапу 23–113 КБ стиснуто, вантажиться ліниво); Крим — Україна; полярні карти — згори; дрібні деталі — круглі місця, розсунуті
- Вигляд деталей — `games/geography/content/mapLooks.ts` (кольори, смуги прапорів з `flagDesign`, картинки пам'яток)
- Картка гри (назва, опис, вступ у трьох мовах, 50 кроків, 1–3 зірки), фраза дошки для сайту `catalog.mechanics.UI_MAP_OUTLINE_PUZZLE` (uk/en/pl), `check:content` перевіряє контур для кожної деталі, адмінка — назва механіки
- Скіли `game-task-pack` (таблиця дошок) і `game-pack-import` (крок імпорту) знають нову механіку

## Відхилення від документа
- «Склади Карту»: регіони без чітких меж у даних (частини материків, «Центральні Анди», райони України, Бразилії, Китаю) розрізано за опорними точками (комірки Вороного), а не за справжніми адмінмежами; пам'ятки й дрібні острови — круглі місця на справжніх координатах; сцени (розріз Землі, вулкан, водоспади, шари лісу, каньйон) — схеми з комірок і кілець, без малюнків.
- На сторінці гри на сайті зразки завдань — список назв деталей (малюнка карти там поки немає).
- Тексти старої гри «Материки» (`map.*` у `geography.json`, `CONTINENT_ANIMALS`, `MAP_COUNTRIES`) лишились у коді, не використовуються грою «Склади Карту».
- Тексти гри «День і ніч» у `games/geography/grammar/*` і `content/data.ts` (`DAY_NIGHT`, `TIME_SHIFTS`) лишились — їх не використовує жодна гра; можна прибрати окремо.

## Перевірки
- `npm run build` ✅ (гра й сайт) · `npm test` ✅ (сайт 31, гра 134, пакети) · `npm run check:content` ✅ — 266 100 завдань, 0 проблем · `npm run catalog` — переписано · збирач карт — 298 карт, 0 проблем
- У браузері (localhost, пробна гра): «Склади Карту» крок 1 — карта, лоток, тап-тап, нагорода й факт працюють; прапори без динаміків і без порожньої смуги. Перехід до наступного завдання в тестовому браузері зависає після факту — так само в «Прапорах» (голос браузера), не через ці зміни
- `mvn test` — не запускався: API не змінювався

## Оновлена документація
- Тест-кейси: `app/docs/test-cases/games/geo_flags_quiz.md` (TC-FLAGS-004), нові `platform/game-screen.md` (TC-SCREEN-001…003), `games/astro_space_navigator.md` (TC-SKY-001…003), `games/observation_weather.md` (TC-WEATHER-001…002)
- Ігри: `Docs/games/implemented/вгадай_прапор/README.md`, нова папка `Docs/games/implemented/склади_карту/` (README, пакет, збирач)
- Тест-кейси: `app/docs/test-cases/games/geo_continent_puzzle.md` (TC-MAP-001…006)
- Код-документи: `app/docs/journal-games.md`, `app/CLAUDE.md` (BoardDock, «Знайди сузір'я», прапори без динаміка, «Склади Карту»); скіли `app/.claude/skills/game-task-pack`, `game-pack-import`

---

## Документи `2/` — сайт: шапка, аркуші, футер запитань, іконки, мова Auth0
- `2/image*.png` (6 скріншотів із позначками + 10 пунктів власника в чаті) — реалізовано повністю

### Що зроблено
- Аркуші (`/worksheets/`): прибрано речення «Скануйте QR-код…» з низу аркуша, розділ «Готові аркуші за темами», рядок «Вік …» з описом рівня і «Розташування» (приклади завжди в рядок); дії по одній в рядок без переносу, по дві в ряд → `site/build/extras.ts`, `site/src/scripts/printables/page.ts`, `site/src/styles/printables.css`, `site/src/locales/pages/*.json`
- Шапка: кнопка «🖨 Аркуші» / «Karty» / «Printables» (`header.printablesShort`, повна назва — aria-label); логотип в один рядок; до 720 px — лише логотип, «Увійти» і ☰ з панеллю (розділи головної, аркуші, усі ігри, запитання, мови кнопками; закривається тапом, поза ним, Esc) → `site/{index,games,legal,pricing}.html`, `site/src/styles/menu.css`, `site/src/scripts/language.ts`, `site/src/locales/*.json`
- Іконки карток головної («Для чого», «Кабінет батьків») — намальовані планети в стилі іконок галактик замість емодзі → `site/build/featureIcons.ts`, `site/build/pages.ts` (`{{@feat…}}`)
- Футер сторінки запитань без логотипа, місії й галактик → `games.html` (`data-page="{{@pageKind}}"`), `site/src/styles/sections.css`
- Auth0 польською: у тенанті Pulsar Kids була вимкнена `pl` (Auth0 падав на українську за замовчуванням) — додано `pl` до `enabled_locales` і польські тексти екранів login / signup (як в uk/en). Код (`ui_locales`) уже був правильний.
- Попутно (на прохання сесії, що прибрала гру geography:time): постійні редиректи `/games/geography/time/` → `/games/geography/` у `site/vercel.json` і `scripts/aws/Caddyfile`.

### Відхилення
- Іконки галактик не перемальовано: їх перемалювали в попередньому коміті; «всі іконки» — це 10 емодзі карток.
- Сторінки тем `/worksheets/<topic>/` лишились (на них ведуть сторінки ігор і sitemap), лише не перелічені на `/worksheets/`.
- Листи Auth0 (підтвердження пошти, скидання пароля) досі лише українською — не входило в запит.

### Тест-кейси
- `app/docs/test-cases/site/faq-header-footer.md` — TC-SITE-HEAD-001…002, TC-SITE-FOOT-001, TC-SITE-HOME-001, TC-SITE-LANG-001
- `app/docs/test-cases/parents/printables.md` — TC-PRINT-001…003

### Перевірка
- `npm test` (усі воркспейси) — зелений; `npm run build` сайту — успішно; скриншоти телефона 393 px і десктопа; запит до `auth.pulsarkids.com/authorize?ui_locales=pl` повертає `lang="pl"`, «Panel rodzica».
