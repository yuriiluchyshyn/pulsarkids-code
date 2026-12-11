# Середовища й сервіси Pulsar Kids

Станом на 2026-11-12. Огляд: де працює застосунок, які сервіси використовує і як перевірити, що все живе. Повна картина сервера (IP, акаунти, DNS, тривоги) — [`docs/env-aws-prod/infra-aws.md`](../env-aws-prod/infra-aws.md); що зробити далі — `aws-next-steps.md`, ціни — `aws-pricing.md`.

## Схема

```
браузер ──DNS Route 53──► EC2 pulsarkids-1 (AWS eu-north-1, t4g.small, Ubuntu ARM)
                            │
                            ├─ Caddy (HTTPS, редіректи, статика, проксі) — scripts/aws/Caddyfile
                            │    prod: pulsarkids.com · play. · parents. · api. → :8080 (pulsar-api)
                            │    dev:  dev.pulsarkids.com · play.dev. · parents.dev. · api.dev. → :8081 (pulsar-api-dev)
                            ├─ 2 × Java 21 (Spring Boot API, systemd)
                            └─ PostgreSQL 18 (бази pulsar / pulsar_dev, лише localhost, нічний дамп)
                                     │
                                     └─► Auth0 · Stripe · Google TTS · Resend · GA4
```

З 26.10.2026 усе на одному сервері AWS. Vercel лише тримає реєстрацію домену (перенос — не раніше 06.12.2026).

## Середовища

| | Локальне | dev | prod |
|---|---|---|---|
| Адреси | `localhost:4321` гра, `:4322` сайт, `:4323` API | `dev.pulsarkids.com`, `play.dev.`, `parents.dev.`, `api.dev.` | `pulsarkids.com`, `play.`, `parents.`, `api.` |
| Звідки | робоча копія, `./scripts/dev.sh [game\|site\|api\|all]` | гілка `development` | гілка `main` |
| База | Docker Postgres `:54329`, або `DATABASE_URL` з `.env.local` (⚠️ може вказувати на реальні дані) | `pulsar_dev` на сервері | `pulsar` на сервері |
| Змінні API | `api/.env.local` або `game/.env.local` | `.secrets/aws/api.dev.env` → `/etc/pulsar/api.dev.env` | `.secrets/aws/api.env` → `/etc/pulsar/api.env` |
| Пошуковики | — | `noindex` | індексують |

### Dev container

`.devcontainer/devcontainer.json`: ті самі інструменти для людини й ШІ-агента — Java 21 + Maven, Node 22 LTS, Terraform 1.17.1, AWS CLI, Docker, Chromium для Playwright. Монтується вся робоча папка `WonderKids/` (не лише репозиторій), тож відносні шляхи скриптів до `../.aws`, `../.secrets`, маркетингу й загальних скілів працюють як на Mac. Відкрити: VS Code / Kiro → «Reopen in Container» на папці `pulsar-kids/`.

### Інфраструктура як код

Те, що вже є в AWS (сервер, IP, SG, роль, тривоги, дашборд, DNS), описано Terraform-ом у `infra/environments/prod/` — лише `import`, нічого нового (`infrastructure.md`).

## Деплой

- **GitHub Actions** (`.github/workflows/deploy.yml`): push у `main` → тести й збірка (разом із бізнес-специфікаціями `@api` і ArchUnit у `mvn verify`) → prod; push у `development` → dev; «Run workflow» — будь-яке середовище й частини. Деплоїться лише змінена частина (API першим), і лише якщо її перевірки зелені.
- **Вручну з Mac:** `./scripts/deploy.sh` (меню) або `./scripts/aws/deploy.sh <dev|prod> <api|site|game|env|caddy|all>`. Змінні середовища й Caddyfile — лише так, Actions їх не чіпає.
- Деплой запускає власник.

## Зовнішні сервіси

| Сервіс | Для чого | Де налаштовано |
|---|---|---|
| AWS (акаунт PulsarKids, лише `eu-north-1`) | Сервер, DNS Route 53, CloudWatch, S3 для медіа маркетингу | `.aws/`, `infra-aws.md` |
| Auth0 (власний тенант Pulsar Kids, `auth.pulsarkids.com`) | Вхід батьків; видалення користувачів разом з акаунтом (Management API, [`account-erasure.md`](account-erasure.md)) | `scripts/auth0/`, `VITE_AUTH0_*`, `AUTH0_MGMT_*` (`scripts/auth0/mgmt-app.sh`) |
| Stripe | Усе про плани й оплати (у нашій базі — лише id клієнта); дві сторони — пісочниця й продакшн; зміни лише в пісочниці, у продакшн — `scripts/stripe-promote.mjs` після апруву власника | `docs/architecture/api-code-implementation/billing.md`, `scripts/stripe-setup.mjs`, `scripts/stripe-promote.mjs`, скіл `.claude/skills/stripe-changes` |
| Google Cloud TTS | Голос у грі (кеш фраз у `wk_tts_cache`) | адмінка → ключі голосу |
| Brevo + ImprovMX | Усі листи (з сайту власнику, батькам — черга модуля `mail/`, звіт, сценарії Brevo), підписки (списки Brevo) і вхідні на `hello@` (Brevo Inbound → адмінка «📬 Пошта»); безкоштовний план — 300 листів на добу; відправник листів родинам — `hello@pulsarkids.com` | `BREVO_API_KEY`, `BREVO_SYNC`, `BREVO_WEBHOOK_TOKEN`, `MAIL_SENDING=on` лише на prod, `MAIL_DAILY_LIMIT`, `MAIL_FROM`, псевдонім `hello` в ImprovMX з двома адресами; [`emails.md`](emails.md) |
| GA4 (`G-F5BL2J4FQP`) | Аналітика сайту й гри | `docs/architecture/website-code-implementation/analytics.md`, `scripts/ga-setup.mjs` |
| Google Drive (Диск власника) | Дзеркало документації для Gemini й вхідні документи з Gemini → `docs/inbox/`; лише з комп'ютера власника, не з сервера | `docs-sync.md`, `scripts/docs-sync.mjs` |
| DB-IP | Країна відвідувача (ціни, доступність) | `GEOIP_DB`, таймер на сервері |

Повний список змінних — `scripts/aws/api.env.example`; сервіси докладно — `docs/architecture/api-code-implementation/external-services.md`.

## Як перевірити

| Що | Як |
|---|---|
| API живий, база доступна, країна визначається | `curl https://api.pulsarkids.com/api/health` (dev: `api.dev.pulsarkids.com`) |
| Сайт і гра відкриваються | `pulsarkids.com`, `pulsarkids.com/play/login`, `pulsarkids.com/parents/parent-login` ([`portals.md`](portals.md)) |
| Стан сервера: CPU, пам'ять, диск, тривоги | CloudWatch → Dashboards → **PulsarKids** (eu-north-1) |
| Логи API | `./scripts/aws/deploy-prod.sh logs` (dev: `deploy-dev.sh logs`) |
| Зайти на сервер | `./scripts/aws/deploy.sh prod ssh` або Session Manager з дашборду |
| База | на сервері: `sudo -u postgres psql pulsar` |
| Бізнес-специфікації в браузері, мутаційні тести | GitHub → Actions → Quality (`quality.yml`); локально `npm run e2e -w @pulsar/game`, `mvn -Ppitest …` ([`testing/business-specs-and-code.md`](../testing/business-specs-and-code.md)) |
| Бекапи бази | GitHub → Actions → Database backup; `node scripts/docs-sync.mjs backup-list` ([`backups.md`](backups.md)) |
| Результат деплою з Actions | GitHub → репозиторій `yuriiluchyshyn/wonderkids` (локально `pulsar-kids/`) → Actions → Deploy |
| Оплата | Stripe Dashboard; адмінка → Billing (`GET /api/admin/billing`) |
| Адмінка локально | `http://localhost:4321/admin` — адмінка є лише в грі (4321); сайт на 4322 на `/admin` віддає свою сторінку. Ключ — `ADMIN_KEY` з `api/.env.local` (його читає бекенд; ключ у `game/.env.local` інший і не підходить). Бекенд читає `.env.local` лише під час старту — після зміни ключа перезапустіть його. Локальний бекенд працює з локальною базою, тож там лише тестові акаунти; продові — у продовій адмінці `pulsarkids.com/parents/admin` |
| Локально на базі продакшну | `scripts/dev-prod.sh`: SSH-тунель `localhost:54330` → PostgreSQL сервера і API на :4323 зі змінними продакшну (`../.secrets/aws/api.env` → `api.local-prod.env`, база через тунель, без `MAIL_SENDING` і `SITE_BUILD_*`, `PARENTS_URL` — localhost); адмінка `localhost:4321/admin` з продовим `ADMIN_KEY`. **Усе, що там зробити, змінює справжні дані**, а старт API застосовує локальний `schema.sql` до бази продакшну. `--check` — лише тунель і кількість акаунтів, `--build` — перезібрати jar, `--close` — закрити тунель |
| Видалення акаунта | адмінка → «Акаунти» → 🗑️: майстер показує стан кожного кроку у Stripe, Auth0 і базі ([`account-erasure.md`](account-erasure.md)) |
| Аналітика | GA4 Realtime |

## Обмеження

- Один сервер на 2 GB: два JVM і Postgres. dev вимикайте, коли не потрібен (`sudo systemctl stop pulsar-api-dev`).
- Бекапи бази лежать на тому самому диску — див. `aws-next-steps.md`.
- Міграцій немає: схема — ідемпотентна `api/src/main/resources/db/schema.sql`.
- Не перезбирайте `api/target/pulsar-api.jar`, поки з нього працює локальний бекенд: JVM довантажує класи з файла, і підмінений jar ламає запущений процес (запити зависають). Спершу зупиніть бекенд або збирайте в іншу папку.
- Листи за розкладом (дайджест, черга) надсилає лише API з `MAIL_SENDING=on` — production. На dev база — копія з реальними адресами, тому там `MAIL_SENDING` не вмикати.
