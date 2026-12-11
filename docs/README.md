# docs — документація Pulsar Kids

Уся документація сайту pulsarkids.com і гри лежить тут, у git-репозиторії `pulsar-kids/` поруч із кодом (`../website/`, `../game/`, `../api/`, `../packages/`) і скриптами (`../scripts/`). З 2026-11-23 інших папок документів у проєкті немає: `app/docs/` і `WonderKids/Docs/` злито сюди.

- Вхід у код — `../CLAUDE.md`; скрипти й сервер — `../scripts/README.md`.
- Маркетинг (стратегія, скіли, SMM Webportal, рушій роликів) — окремий проєкт `../../wonderkids-marketing-handoff/` (вхід — його `CLAUDE.md`).
- **`docs-gemini-notebook.md`** (тут) і **`../.claude/skills-gemini-notebook.md`** (поруч зі скілами), + `_2`, `_3`…, якщо не вміщаються в один Google Doc, — зібрані джерела для блокнота Gemini: уся чинна документація й усі наші скіли. Їх не редагують: `../scripts/docs-notebook.mjs` збирає їх заново перед кожним комітом, а `../scripts/docs-sync.mjs` кладе на Google Диск — з Mac і з GitHub Actions після кожного push у `main` (`architecture/docs-sync.md`).

| Папка | Що там | Чинне? |
| --- | --- | --- |
| `product/` | **`00-business-overview.md` — бізнес-документ: хто ми, що робимо, цілі, модель (почати звідси)**; специфікація Paywall/Stripe; `voice-guide.md` — озвучка | так |
| `architecture/` | **Технічні рішення**: `modules.md`, `environment.md`, по документу на рішення (`<тема>.md`); індекс — `architecture/README.md` | так |
| `architecture/api-code-implementation/` | **Код API**: оплата Stripe, зовнішні сервіси | так |
| `architecture/game-code-implementation/` | **Код гри**: архітектура гри, гайд гри, рівні, ігри-журнали, «Мій світ», браузери й анімація | так |
| `architecture/website-code-implementation/` | **Код сайту**: будова сайту, аналітика, аудит видимості в LLM | так |
| `games/implemented/` | **Живий опис кожної гри** (`<гра>/README.md`), `ПРАВИЛА_ІГОР.md` — правила всіх ігор; пакети вмісту, з яких скрипти гри імпортують завдання (`pack/`, `build/`, `*.md` з `<!-- game-task-pack v1 -->`) | так |
| `testing/` | **Усе про тестування**: рівні перевірок і команди (`testing/README.md`), бізнес-специфікації й запобіжники коду, розкладка на телефонах/планшеті/десктопах, дослідження інструментів, скіли `qa-*` | так |
| `test-cases/` | Тест-кейси застосунку в Markdown (формат — `test-cases/README.md`) | так |
| `specs/` | **Виконувані бізнес-специфікації**: `features/*.feature` (Gherkin українською). Пишуться й погоджуються до коду; їх виконують Cucumber (`@api`) і Playwright-BDD (`@ui`) — `specs/README.md`, `testing/business-specs-and-code.md` | так |
| `legal/` | Юридичні документи: політика зберігання й програма захисту даних дітей (COPPA) | так |
| `rfc/` | Технічні специфікації великих змін (RFC) з рішеннями власника | так |
| `inbox/` | **Вхідні документи** (PRD, TRS, оновлення ігор, баги). «Переглянь нові документи» → скіл `inbox-processor`. Затверджене в Gemini приходить сюди з Google Диска сам. Після прогону порожня | у черзі |
| `games/talk/` | Що батьки можуть запитати й зробити з дитиною після тижня гри — блоки по 5 рівнів, 5 наборів по 5 речень (п'ятничний лист). Генерує `npm run talk` з `game/src/games/<галактика>/talk.ts`, руками не правити | так |
| `future/` | Непогоджене й відкладене з `inbox/`: `games/`, `architecture/`, `product/` | ні, план |
| `archive/` | **Історія**: `<дата>/` — оригінали опрацьованих документів з `IMPLEMENTATION.md`; `legacy/` — застарілі матеріали (до 2026-11-23 тут були дві папки, `old/` і `archive/`) | ні, історія |
| `env-aws-prod/` | Сервер AWS: як влаштовано, ціни, наступні кроки. **Поза git** (`.gitignore`) і поза Google Диском: IP сервера й номери акаунтів | так, лише локально |

## Скіли — по рівнях

| Рівень | Де | Що |
| --- | --- | --- |
| 1. Загальні | `WonderKids/.agents/skills/` (+ ярлики в `WonderKids/.claude/skills/`) | Сторонні скіли для всіх проєктів: SEO, тексти, екрани, вимірювання, Stripe, React |
| 2. Pulsar Kids | `pulsar-kids/.claude/skills/` (у git) | `game-task-pack`, `game-implementation`, `architecture-docs`, `pulsar-ui-rules`, `inbox-processor`, `pulsar-voice`; тестування — `qa-*` (`testing/README.md`) |
| 2. Маркетинг | `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/` | Соцмережі, пости, картинки, відео, реклама Meta |

Щоб кожну сесію Claude Code бачила всі рівні, `../scripts/skills-sync.sh` (SessionStart hook) робить ярлики на скіли проєктів у `WonderKids/.claude/skills/` і `.kiro/skills/`. Справжня папка скіла — одна. Куди класти новий скіл — `WonderKids/.claude/skills/README.md`.

Секрети (`.aws/`, `.secrets/`, `.gcloud/`) лежать у `WonderKids/`, поза репозиторієм, і сюди не потрапляють.
