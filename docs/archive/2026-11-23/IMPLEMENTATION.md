# Імплементація 2026-11-23

## Документи і розкладання
- `pulsar_kids.md` (PRD «Єдина інфраструктура документації та синхронізація GitHub ↔ Google Drive ↔ Claude Code ↔ Gemini») — реалізовано частково (варіант А, погоджено власником)
  - технічне «синхронізація документів із Google Диском для Gemini» (нове) → `Docs/architecture/docs-sync.md`
  - процес «Gemini → Docs/new, дзеркало після прогону» (оновлення) → скіл `.claude/skills/pulsar-new-docs/SKILL.md` (крок 1.0, крок 8.5) замість нового скіла `docs-sync-workflow`
  - відкладено «inbox/draft→ready→docs, нумеровані папки, GitHub Action із сервісним акаунтом, змінні DOCS_*, кореневий package.json, скіл docs-sync-workflow» → `Docs/future/architecture/docs-structure.md` (чому — там)
  - маркетинг `docs/03-marketing-and-seo` → не стосується: маркетинг лишається в `wonderkids-marketing-handoff`

## Що зроблено
- `scripts/docs-sync.mjs` (новий): `login`, `pull`, `push [--dry-run]`, `share <email>`, `status`, `hook`. Node без залежностей, Drive REST v3, OAuth власника (`.secrets/google/oauth-client.json` → `drive-token.json`), ID папок у `.secrets/google/drive-docs.json`.
- `.claude/settings.json`: SessionStart hook `node scripts/docs-sync.mjs hook` (таймаут 30 с; pull, push у фоні → `scripts/docs-sync.log`).
- Документація: `Docs/architecture/docs-sync.md` + рядок у `architecture/README.md`, `environment.md` (Google Drive), `modules.md`, `Docs/README.md`, `Docs/new/README.md`, `scripts/README.md`.

## Відхилення від документа
- Вхід власника (OAuth), а не сервісний акаунт: сервісний акаунт не може писати на особистий Диск (`storageQuotaExceeded`).
- Дзеркало з комп'ютера (hook + скіл), а не GitHub Action: `WonderKids/` і `Docs/` не в git.
- Структура `Docs/` не змінювалась (`docs/` = `Docs/` на macOS), `Docs/new/` виконує роль `inbox/ready/`. Етапу draft немає: на Диск потрапляє вже затверджене.
- У дзеркало йде лише текст (`.md` → Google Doc, `.svg`), без `env-aws-prod/`, `old/`, `archive/`, `new/`.
- Без `googleapis`: Drive REST через `fetch`, тож `npm install` не потрібен.

## Перевірки
- `node --check scripts/docs-sync.mjs` ✅; `hook` без входу мовчить, exit 0 ✅; `push --dry-run` без входу дає зрозуміле повідомлення ✅; JSON `settings.json` валідний ✅.
- Реальний обмін із Диском **не перевірено**: потрібні `login` власника й увімкнений Drive API.
- `app/` не змінювався, тому build/test/mvn не запускались. Тест-кейсів `app/docs/test-cases` не додано: це не код застосунку.

## Оновлена документація
- Архітектура: `Docs/architecture/docs-sync.md` (нове), `README.md`, `environment.md`, `modules.md`
- Процес: `.claude/skills/pulsar-new-docs/SKILL.md`, `Docs/README.md`, `Docs/new/README.md`, `scripts/README.md`
- Future: `Docs/future/architecture/docs-structure.md`

---

# Того ж дня: структура репозиторію, `docs`, Gemini Notebook (запит власника в чаті, без документа в `new/`)

## Що зроблено
- **`app/docs/` → `docs/`**: 11 технічних документів → `docs/architecture/code/` (`architecture.md` → `app-architecture.md`), тест-кейси → `docs/test-cases/`. Посилання оновлено в коді (коментарі), скілах, документах, `scripts/`, handoff.
- **Репозиторій `pulsar-kids/`**: git-репозиторій `app/` (GitHub `yuriiluchyshyn/wonderkids`) став `WonderKids/pulsar-kids/`; код — у `app/`, поруч `docs/` (колишній `WonderKids/Docs`), `scripts/` (історія колишнього репозиторію `wonderkids-scripts` — у `WonderKids/.git-archive/wonderkids-scripts.git`), `.claude/skills/` (скіли Pulsar Kids), `.github/workflows/` (працюють в `app/`), `docker-compose.yml` (`name: wonderkids` зберігає том бази). `docs/env-aws-prod/` — у `.gitignore`.
- **Скрипти**: секрети — з `WonderKids/` (`$WS/.aws`, `$WS/.secrets`); `autopush.sh` — один репозиторій; `skills-*.sh`, `kling` — від `WonderKids/`; хуки в `WonderKids/.claude/settings.json` → `pulsar-kids/scripts/…`.
- **`docs/old/` + `docs/archive/` → `docs/archive/`** (`<дата>/` і `legacy/`).
- **Скіли по рівнях**: загальні — `WonderKids/.agents/skills` (ярлики в `.claude/skills`); Pulsar Kids — `pulsar-kids/.claude/skills/` (`game-task-pack`, `game-pack-import`, `pulsar-ui-rules`, `pulsar-new-docs`, `pulsar-voice`); маркетинг — handoff. `skills-sync.sh` робить ярлики на всі рівні.
- **Gemini Notebook**: `scripts/docs-notebook.mjs` → `docs/gemini-notebook.md` (чинна документація, ≈1 млн символів, 86 документів); збирається в `deploy.sh`/`autopush.sh` перед комітом; `docs-sync.mjs push` кладе його Google Doc-ом (частинами по 900 тис. символів, якщо більший) у папку власника «Pulsar Kids» (`1J5ntE2C1pUOdKjh9zO65WhTQ7asHkIgM`) разом із дзеркалом `docs/` і папкою `new/`.
- **SMM Webportal** (handoff): `StudioClaude`, `AutopilotScripts`, `DiagnosticsTargets` → `pulsar-kids/app/…`, `pulsar-kids/docs/product`.

## Перевірки
- див. підсумок сесії (npm test, build, mvn test, компіляція порталу, посилання в markdown, YAML workflow-ів).

---

# Того ж дня, третій запит: api / website / game, три папки коду в архітектурі, два блокноти Gemini

## Побажання власника (записано дослівно за змістом)
1. У `pulsar-kids/` мають бути три папки: API, вебсайт і ігровий модуль.
2. У `docs/architecture/` — три папки: API Code Implementation, Game Code Implementation, Website Code Implementation.
3. Замість одного Gemini Notebook збирати два: **docs Gemini Notebook** (документи) і **skills Gemini Notebook** (скіли). Обидва підключаються до блокнота Gemini. Процес той самий: збирати перед комітом і класти на Диск.
4. Якщо документ не вміщається в один, продовжувати його в наступних файлах `_2`, `_3`…, і це має враховувати сам скрипт, що збирає обидва блокноти.

## Що зроблено
- `app/` розділено: `app/site` → `website/`, `app/game` → `game/`, `app/backend` → `api/`, `app/packages` → `packages/` (спільне для сайту й гри, без нього вони не збираються). Корінь npm workspaces — `pulsar-kids/` (`package.json`: `website`, `game`, `packages/*`); `app/CLAUDE.md` → `pulsar-kids/CLAUDE.md`, також `README.md`, `TODO.md`, `.gitignore` → корінь. Назви пакетів (`@pulsar/site`, `@pulsar/game`) і артефакт API (`pulsar-api.jar`) не змінювались.
- Дати сторінок сайту з git (`website/build/dates.ts`) читаються під обома назвами (`website/…` і `site/…`), щоб дата публікації не зсунулась.
- Workflow-и працюють від кореня; план деплою вважає `site/`+`website/` сайтом і `backend/`+`api/` API, тож перший пуш після перейменування перевиставить усі три частини. `site-availability.yml` збирає й старі коміти (`site/`). Скрипти (`deploy.sh`, `dev.sh`, `autopush.sh`, `update-catalog.sh`, `stripe-setup.mjs`, `github-ci-setup.sh`) і SMM Webportal (`StudioClaude`, `AutopilotScripts`) — на нові папки.
- `docs/architecture/code/` → `api-code-implementation/` (billing, external-services), `game-code-implementation/` (game-architecture — колишній app-architecture, game-authoring-guide, level-design, journal-games, world-roadmap, browser-support), `website-code-implementation/` (site-structure, analytics, pulsar_kids_sso_gemini_adaptation).
- `scripts/docs-notebook.mjs` збирає `docs/docs-gemini-notebook.md` і `docs/skills-gemini-notebook.md`, кожен ріже на файли до 900 тис. символів (`_2`, `_3`…; між розділами чи документами; зайві частини видаляє). `docs-sync.mjs push` кладе кожен файл окремим Google Doc із тією самою назвою (`Docs Gemini Notebook`, `Docs Gemini Notebook_2`, `Skills Gemini Notebook`). Документи — 2 частини (≈1 млн символів), скіли — 1 (≈0,6 млн).

---

# Того ж дня, четвертий документ: RFC-001 «AI-Driven Document-Driven Development»

## Документ і розкладання
- `docs/inbox/rfc_001_ai_driven_document_driven_development.md` → постійний `docs/rfc/RFC-001-ai-driven-document-driven-development.md` (з рішеннями Етапу 0 внизу). Етап 0 (звірка з репозиторієм, 16 пунктів) — відповіді власника там же.
  - технічне «бізнес-специфікації й перевірки» (нове) → `docs/architecture/testing.md`, `docs/specs/README.md`, `docs/specs/features/promo-codes.feature`
  - технічне «Terraform для наявного» (нове) → `docs/architecture/infrastructure.md`, `infra/`
  - технічне «dev container» (нове) → `docs/architecture/environment.md` → «Dev container»
  - процес «inbox» (оновлення) → `docs/inbox/`, скіл `inbox-processor` (колишній `pulsar-new-docs`)
  - відкладено / не взято: Smithy, jOOQ (відкладено), shadcn/Tailwind, перебудова фронтенду (не взято), застереження про азартні приклади → `docs/future/architecture/rfc-001-deferred.md`
  - Core-скіли `architecture-docs` і `game-implementation` — Етап 7, інтерактивно з власником (ще не зроблено)

## Що зроблено
- `docs/new/` → `docs/inbox/` (+ папка на Диску `inbox`, скрипти, скіл, README, `CLAUDE.md`).
- Скіл `pulsar-new-docs` → `inbox-processor`; маршрутизація з RFC 7.6 (скіли, RFC, `.feature`, TODO і скріншоти).
- Gherkin: `docs/specs/features/promo-codes.feature` (7 `@api`, 3 `@ui`).
- Cucumber 7.34 у `api/` (`bdd/BddTest`, `SpringContext`, `PromoSteps`, `support/TestEnv`), JUnit 5.14 (потрібен Cucumber 7.34). Вбудований PostgreSQL замість Testcontainers.
- Playwright 1.65.0 + playwright-bdd 9.2.1 у `game/` (`playwright.config.ts`, `e2e/pages`, `e2e/steps`, `e2e/support/OwnerApi.ts`); справжній API піднімає `api/…/support/E2eServer` (`mvn -Pe2e test-compile exec:java`).
- ArchUnit 1.5.1: `api/…/architecture/ArchitectureTest.java` (8 правил; заморожено: 1 field injection, 2 `System.err`, цикли модулів) — `src/test/resources/archunit_store/`.
- PITest 1.30.2 (профіль `pitest`): 506 мутантів, 73% знищено, сила тестів 84%; поріг 70%.
- `.github/workflows/quality.yml`: e2e (`@ui`) і мутаційні тести на кожен push / PR.
- Terraform 1.17.1 у `WonderKids/.tools/terraform` (SHA256 перевірено), `infra/environments/prod` (лише `import`, локальний стан у `WonderKids/.secrets/terraform`), `scripts/terraform.sh`, `scripts/terraform-ids.sh`.
- `.devcontainer/devcontainer.json` (Java 21, Node 22, Terraform 1.17.1, AWS CLI, Docker, Chromium).
- `CLAUDE.md`: структура, команди, правило Spec-first. Блокноти Gemini включають `specs/` і `rfc/`; дзеркало Диска — `.feature`.

## Відхилення від документа
- Testcontainers → `embedded-postgres` (уже в проєкті; без Docker).
- Сторінка входу батьків у браузерних тестах — `/parent-login` (dev-сервер тримає все в корені), у продакшні — `/parents/parent-login`.
- Terraform без S3-стану (новий ресурс) і без нових модулів; `generated.tf` ще не згенеровано — потрібен доступ до AWS (MCP просить повторного входу) або запуск `scripts/terraform-ids.sh` власником.

## Перевірки
- `mvn test` (з `BddTest` і `ArchitectureTest`), `npm test`, `npm run build`, `npm run e2e -w @pulsar/game` (3/3), PITest (73% ≥ 70%), `terraform validate` ✅ — підсумок сесії.

## Продовження (той самий день)
- Етап 7 RFC-001 (approve власника): новий скіл `architecture-docs` (документ рішення, RFC, C4 у Mermaid, зміна інфраструктури; шаблони в `templates/`, `references/c4-mermaid.md`; approve завжди до коду); `game-pack-import` → `game-implementation` з «Етапом 0а» (`docs/specs/features/games/<gameId>.feature` до коду) і `npm run e2e` у перевірках; `game/scripts/skills-catalog.mjs` і посилання оновлено.
- Skills Gemini Notebook тепер генерується в `.claude/skills-gemini-notebook.md` (побажання власника).
- Google Диск з GitHub Actions: `.github/workflows/docs-drive.yml` (`docs-sync.mjs push --prebuilt` на push у `main`), секрети `GOOGLE_OAUTH_CLIENT`, `GOOGLE_DRIVE_REFRESH_TOKEN` кладе `scripts/docs-drive-ci-setup.sh`.

---

# Того ж дня, п'ятий документ: `google_drive_pulsar_kids (2).md` — шлюз NotebookLM → Drive Vault

## Розкладання
- технічне «шлюз спільної вхідної папки другого акаунта» (нове) → `docs/architecture/docs-sync.md` («Шлюз `inbox_NotebookLM` → `inbox`»), `infrastructure.md` (середовище `drive`)
- Cloud Run + Workload Identity Federation з ТЗ — не взято → `docs/future/architecture/drive-vault-cloud-run.md`

## Рішення власника
- Захищати від видалення **другим** акаунтом (NotebookLM/Gemini, інший Google-акаунт); основний може видаляти все.
- Копія від основного акаунта (а не перенесення); оригінал → `inbox_NotebookLM/taken/`.
- Копіює одне місце — GitHub Actions (`drive-intake.yml`); Mac лише просить запуск (хук сесії, `pull --fresh`).
- Інфраструктура тепер може розширюватись, але описується в Terraform.

## Що зроблено
- `scripts/docs-sync.mjs`: `intake` (копія з `appProperties.pulsarSrc`, без повторів), `pull --fresh`, хук просить `gh workflow run drive-intake.yml`; `share` — запис лише в `inbox_NotebookLM`.
- `.github/workflows/drive-intake.yml` (push у `main`, ручний запуск, запит з Mac); `docs-drive.yml` — лише документи; `deploy.sh` intake не робить.
- Terraform `infra/environments/drive` (google 8.10, github 6.12): Drive API, два секрети GitHub. `prod`: `imports.tf` (36 ресурсів, поза git), `variables.tf` — `aws_account_id`, `server_ip`.

## Далі в той самий день (рішення власника)
- `claude-deployer` отримав керовану `ReadOnlyAccess` (через AWS MCP); у GCP `pulsarkids-512310` увімкнено Cloud Resource Manager API.
- `infra/environments/prod/generated.tf` згенеровано з AWS і прибрано (номер акаунта, IP, пошта — змінні поза git; `prevent_destroy` на сервер, EIP, зону). `plan`: 36 import, 0 add, 2 безпечні change, 0 destroy. `drive`: 3 import, 2 change (ті самі значення секретів).
- `scripts/terraform.sh apply` (власник): 36 ресурсів AWS у стані, `plan` → No changes; `prod/imports.tf` видалено. Середовище `drive`: `apply` власника, `plan` → No changes; `imports.tf` видалено.
- Шлюз запрацює після першого пушу `drive-intake.yml` у `main`.

---

# Того ж дня: бекапи бази, зашифрований стан Terraform, журнал блокнотів (запит власника в чаті)

- **Бекапи бази** → `docs/architecture/backups.md`: `.github/workflows/db-backup.yml` (щоночі 01:30 UTC, `pg_dump` по SSH, перевірка `PGDMP`, AES-256 + PBKDF2, `docs-sync.mjs backup-upload` у приватну «Pulsar Kids Backups», 14 днів). Секрет `BACKUP_PASSPHRASE` — у Terraform (`drive`), пароль — `WonderKids/.secrets/pulsar-kids.passphrase`. Першу копію (198,5 МБ) зроблено й перевірено вручну. Знайдено: таймер `pulsar-db-backup.timer` на сервері не ввімкнений (бекапів від 26.10 не було).
- **Стан Terraform у git зашифрованим** → `infra/state/*.tfstate.enc` (+ `.sha256`), `scripts/terraform.sh` розшифровує й шифрує сам; перевірено відновлення з git.
- **Журнал змін блокнотів** → `docs/docs-gemini-notebook.changelog.md`, `.claude/skills-gemini-notebook.changelog.md`: версія, що змінилось, «✓ на Диску».
- **Помилка зупиняє все**: `deploy.sh` збирає блокноти й шле на Диск одразу після тестів, до деплою й коміту; `autopush.sh` не комітить без блокнота.
- Відкладено в `docs/future/architecture/infrastructure-next.md`: тривога на падіння сайту/API, ролі й OIDC, закриття SSH (лише після OIDC — через SSH працює деплой), перенос домену. Дашборд CloudWatch — посилання виправлено в Terraform (`apply` — власник).
