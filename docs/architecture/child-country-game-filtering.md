# Ігри за країною дитини

Як гра бере вміст і назву від країни дитини (2026-11-25). Звідки береться сама країна — `child-country.md`:
країна родини (`wk_parents.country`, за IP при реєстрації) або дитини в кабінеті (`wk_child_settings.country`,
«Як у родини» — `null`). У грі це `TaskConfig.country` = `settings.country ?? parentCountry`, малими (`ua`, `pl`).

## Три способи

1. **Окремий вміст країни (`only`).** Завдання чи елемент — лише для дитини названих країн. Пак: `"only": ["ua"]`
   (`PackBoardTask.only`, перевіряє `pack.mjs`: `ua`, `pl`, `us`, `ca`); у коді — `forCountry(task, country)`
   (`games/history/boards.ts`), у «Водоймах» — `GlobeTask.only`.
2. **Свої — раніше (`levelOverrides`, порядок).** Спільний пул світу, але знайоме дитині з’являється на перших
   кроках. «Водойми» — `GlobeTask.levelOverrides[країна]`; історія — порядок `order(country)`: свої постаті чи
   винаходи йдуть одна на кожні дві світові (`homeFirst` у `games/history/tasks.ts`), решта — після.
3. **Картка країни (`countryTitle`, `countries`).** `SubCategory.countryTitle` — назва картки для країни
   («Видатні Постаті України» / «… Польщі»), мовами — у `GameTexts.countryTitle` (`ModuleRegistry` бере їх з
   `texts[мова]`). `SubCategory.countries` — країни, для яких у гри є вміст: дитині іншої країни чи без країни картку
   не показано. Читається через `subFor(sub, country)` і `titleFor(sub, country)` (`core/game/kernel/types.ts`): хаб
   (`buildCatalog(lang, country)` у `components/hub/catalog.ts` → `HubPage`), «Мій шлях», екран гри (`GamePage`), кабінет
   батьків (рядки ігор). Пряма адреса гри відкривається для будь-якої країни (тоді гра бере запасний пул).

Батьки змінили країну дитини — хаб одразу показує інші назви й картки, наступний рівень складається для нової країни.

## Історія (25.11.2026)

Замість шести карток країн — чотири: `world_figures`, `inventions` (спосіб 2) і `home_figures`, `home_inventions`
(способи 1 і 3, `countries: HOME_COUNTRIES` = `ua`, `pl`, `us`, `ca`). Пули: Україна — `UA_FIGURES`, `UA_INVENTIONS`;
Польща — `PL_FIGURES`, `PL_INVENTIONS`; США й Канада — лише завдання паків з `only: ["us"]` / `["ca"]`
(`FIGURE_PACK_COUNTRIES`, `INVENTION_PACK_COUNTRIES` у `tasks.ts`: країна, що має завдання пака й не має пулу в коді,
грає пак без запасних світових постатей). Країна потрапляє в `HOME_COUNTRIES`, коли має вміст обох ігор країни.
Дитині іншої країни картки не показано.
Подробиці гри — `docs/games/implemented/історія/README.md`.

**Перенесення прогресу** (`MOVED_GAMES` у `core/child/store/useGameStore.ts`): `history:ua_figures`, `history:pl_figures`
→ `history:home_figures` (крок — більший з двох; польський 13-кроковий шлях стиснуто до 10), `history:ua_inventions`,
`history:pl_inventions` → `history:home_inventions` (10 → 8); приховані батьками ігри — так само. Старі сторінки сайту
`/games/history/ua-figures/`, `pl-figures/` → 301 на `/games/history/home-figures/`, `…-inventions/` →
`home-inventions/` (`scripts/aws/Caddyfile`). Сторінки сайту ігор країни показують приклади Польщі на польських сторінках
і України на решті (`game/scripts/catalog.mjs`).

## Нова гра

Скіли `game-task-pack` (питання 9 інтерв’ю: чи прив’язувати гру до країни і як) і `game-implementation` (перевірка
`країна / локація:` паспорта) — `.claude/skills/`. `npm run check:content` грає кожен крок для дитини України, Польщі й без країни.

## Перевірки

- Тест-кейси: `docs/test-cases/games/history.md` (TC-HIST-009), `docs/test-cases/parents/…` (країна дитини — TC-CABINET-013).
- Бізнес-специфікація: `docs/specs/features/games/history_250_upgrade.feature`.
