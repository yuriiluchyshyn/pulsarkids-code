# RFC-002: Поділ pulsar-kids на окремі репозиторії

* **Статус:** погоджено 2026-12-14, виконується
* **Автор:** Claude, 2026-12-14
* **Мета:** замість одного репозиторію `pulsar-kids` — сім окремих (`pulsar-kids-web`, `-game`, `-parent`, `-api`, `-admin`, `-ui`, `-platform`); база поки одна спільна, той самий сервер AWS. Поділ бази — наступний крок (TODO).

## 1. Навіщо

Зараз сайт, гра, кабінет батьків, адмінка, API і спільний код живуть в одному репозиторії й деплояться разом. Доступ можна дати лише до всього одразу; адмінка й гра в одному SPA і в одній базі з даними дітей; документи й скіли — одна купа для всіх частин.

## 2. Що є зараз

| Що | Де | Розмір |
|---|---|---|
| Сайт | `website/` | статичні сторінки |
| Гра + кабінет батьків + адмінка | `game/` (одне SPA, `/play`, `/parents`, `/app/admin`) | адмінка 52 файли / 7,3 тис. рядків; кабінет `pages/parent` + `components/parent` ≈ 4 тис.; спільне `core/account` 2,9 тис. |
| API | `api/` — один Spring Boot, одна база (31 таблиця) | `/api/admin/*` — 12 контролерів з `@AdminOnly`; `mail/` — 114 класів |
| Спільне | `pulsar-kids-ui/`, `pulsar-kids-mail-templates/`, `packages/*` (i18n, platform, plans, analytics, orbit, catalog) | |
| Сервер | EC2 `pulsarkids-1` t4g.small (2 GB + 2 GB swap): Caddy, Postgres 18, `pulsar-api` (-Xmx384m), `pulsar-api-dev` (-Xmx256m) | |

## 3. Що пропонується

### 3.1 Репозиторії (GitHub-організація `pulsar-kids`, приватні)

| Репозиторій | Що в ньому | Адреса | Процес на сервері |
|---|---|---|---|
| `pulsar-kids-ui` | `@pulsar/ui` — **лише те, що ділять дві й більше частини**: тема (кольори, шрифти, іконки, лоадер — одна на всі частини) + спільний код як підшляхи: `@pulsar/core/i18n`, `/platform`, `/plans`, `/analytics`, `/orbit`, `/catalog`, `/app/*` (ядро фронтенду гри, кабінету й адмінки: акаунт, мови, модель дитини, теми, UI-компоненти); файл, яким користується одна частина, лежить у ній (`scripts/split-repos/usage.py`) | — (бібліотека) | — |
| `pulsar-kids-web` | публічний сайт (`website/`) | `pulsarkids.com/` | статика |
| `pulsar-kids-game` | дитячий портал: хаб, ігри, шлях, «Мій світ», вхід дитини | `/play/…` | статика |
| `pulsar-kids-parent` | кабінет батьків (SPA) | `/parents/…` (файли `/cabinet/`) | статика |
| `pulsar-kids-api` | API (Java, Spring Boot) — один для гри, кабінету, сайту й адмінки, разом із поштою `mail/`; BDD-специфікації `@api` читає з `docs/specs` гри, кабінету й адмінки | `api.pulsarkids.com` | `pulsar-api` |
| `pulsar-kids-admin` | адмінка (SPA), шаблони листів (`mail-templates/`), скрипти Brevo | `admin.pulsarkids.com` (noindex) | статика; кличе `api.pulsarkids.com/api/admin/*` |
| `pulsar-kids-platform` | усе спільне без коду застосунків: Caddyfile, `server-setup.sh`, systemd, Terraform `infra/`, `product/`, `legal/`, RFC, `testing/`, QA-скіли, `architecture-docs`, `inbox-processor`, `tests/smoke` | — | — |

Спільний код підключається git-тегом: `"@pulsar/ui": "github:pulsar-kids/pulsar-kids-ui#v1.0.0"` — без реєстру пакетів (правило «no corporate artifactory»). Зміна в `ui` → новий тег → оновлення залежності в потрібних репозиторіях. `catalog` генерує гра (`npm run catalog`) і записує в `pulsar-kids-ui`.

Історія git зберігається: кожен репозиторій вирізається з `pulsar-kids` через `git filter-repo` (лише коміти його файлів). Старий `yuriiluchyshyn/wonderkids` після перемикання — архів (read-only).

Локально: `WonderKids/pulsar-kids-web`, `-game`, `-parent`, `-api`, `-admin`, `-ui`, `-platform` поруч з нинішнім `pulsar-kids/` (той лишається до кінця перемикання, потім — архів).

### 3.2 База — поки одна

Усі частини працюють з однією базою `wonderkids` через один API (`pulsar-api` з `pulsar-kids-api`). Код розділяється зараз, база — пізніше: пошта (114 класів) напряму читає батьків, дітей, прогрес, статистику, факти й екранний час, тож поділ бази тягне переписування пошти на внутрішній API — це окрема велика робота.

**TODO (наступний RFC):** розділити базу на `pulsar_kids_game` (гра + батьки) і `pulsar_kids_admin` (пошта, посилання, відвідування, відгуки, якість озвучки — `wk_mail_outbox`, `wk_mail_log`, `wk_mail_suppressed`, `wk_digest_base`, `wk_digest_log`, `wk_notice_recipients`, `wk_mail_answers`, `wk_links`, `wk_visits`, `wk_feedback`, `wk_feedback_parts`, `wk_task_quality`); разом із цим — окремий адмін-бекенд у `pulsar-kids-admin` і внутрішній API між бекендами. Записано в `TODO.md` платформи.

Діаграма «як буде» після цього RFC (C4, контейнери):

```mermaid
flowchart LR
  child([Дитина]) --> game[pulsar-kids-game<br/>/play]
  parent([Батьки]) --> cab[pulsar-kids-parent SPA<br/>/parents]
  visitor([Відвідувач]) --> web[pulsar-kids-web<br/>/]
  owner([Власник]) --> adm[pulsar-kids-admin SPA<br/>admin.pulsarkids.com]
  game --> api[API pulsar-api<br/>pulsar-kids-api]
  cab --> api
  web --> api
  adm --> api
  api --> db[(wonderkids)]
  api --> brevo[Brevo]
  api --> stripe[Stripe]
  api --> auth0[Auth0]
```

### 3.3 Сервер

Той самий EC2, той самий Caddy (`/` → web, `/play` → game, `/parents` → parent, `api.` → `pulsar-api`, `admin.` → SPA адмінки). Кожен репозиторій має свій `WonderKids/scripts/deploy.sh`, який збирає лише свою частину й кладе її в `/srv/pulsar/<частина>/` (prod і dev, як зараз).

**Пам'ять:** лишається t4g.small (2 GB + 2 GB swap) і один JVM на середовище. Dev жорстко обмежений: `pulsar-api-dev` -Xmx128m + systemd `MemoryMax=256M`, за замовчуванням вимкнений (вмикається лише на перевірку).

### 3.4 Документи й скіли — у репозиторій своєї частини

| Куди | Документи (`docs/`) | Скіли (`.claude/skills/`) |
|---|---|---|
| `pulsar-kids-game` | `games/`, code-guide про ігри (source-layout, micro-kernel, engine, voice, languages, game-rules, content-rules, childs-world, my-world, language-galaxy, star-path, hub-scene, printables, quick-access), `game-code-implementation/`, їхні `.feature` і test-cases | `game-implementation`, `game-task-pack`, `card-art`, `pulsar-voice`, `add-language` |
| `pulsar-kids-parent` | state, sync-and-auth, accounts, account-sources, account-erasure, plans, pricing-and-stripe, promo-codes, referrals, screen-time, demo-access, Stripe, Auth0 (скрипти) | `stripe-changes` |
| `pulsar-kids-admin` | admin-area, emails, mail-templates, site-letters, showcase-themes-and-offers, programmes/листи | `mail-templates`, `showcase-campaigns` |
| `pulsar-kids-web` | public-site, seo, game-pages, `website-code-implementation/` | — |
| `pulsar-kids-ui` | themes, browser-support, browser-cache | `pulsar-ui-rules` |
| `pulsar-kids-api` | `api.md`, `api-code-implementation/`, `specs/` `@api` (крім своїх частин) | — |
| `pulsar-kids-platform` | `product/`, `legal/`, `rfc/`, `env-aws-prod/`, infrastructure, environment, backups, versions, `testing/`, `inbox/`, `future/`, `archive/` | `architecture-docs`, `inbox-processor`, `qa-handoff`, `qa-run-tests`, `qa-ui-layout` |

Кожен репозиторій отримує свій короткий `CLAUDE.md`-зміст (≤ 20 КБ) з посиланнями на свої `docs/`. Gemini-нотатки (`*-gemini-notebook*.md`) генеруються з кожного репозиторію окремо.

## 4. Варіанти й чому цей

| Варіант | Плюси | Мінуси |
|---|---|---|
| **Один API в окремому `pulsar-kids-api`, база спільна, поділ бази потім (обрано)** | код розділено вже зараз; пошта й листи не переписуються; один JVM | адмінка ще ділить базу з даними дітей |
| Два бекенди й дві бази одразу | повна ізоляція адмінки | пошту (60+ звернень до даних родин) треба переписати на внутрішній API — тижні й ризик для живих листів; +2 JVM на 2 GB |
| API разом із кабінетом у `parent` | на один репозиторій менше | доступ до кабінету = доступ до всього бекенду; власник обрав окремий `pulsar-kids-api` |

## 5. Етапи

Кожен етап — окремо, із зупинкою на ваш approve; прод не міняється, доки не пройде етап 6.

- [x] **0. Локальні репозиторії.** `scripts/split-repos/split.py` (правила — `mapping.py`, спільний фронтенд — `shared.txt`) вирізає сім репозиторіїв з історією в `WonderKids/pulsar-kids-*`; `restructure.py` перебудовує кожен (кроки ui, game, parent, api, admin, web, platform); можна перезапустити (`--force`) з новішого `main`.
- [ ] **1. Організація GitHub `pulsar-kids`** (власник — особистий акаунт), 7 приватних репозиторіїв, push.
- [x] **2. `pulsar-kids-ui`.** Вигляд + `packages/*` + спільне ядро фронтенду (`app/`: акаунт, мови, плани, UI-компоненти, paywall — 220 файлів, якими користуються гра, кабінет і адмінка) → один пакет з підшляхами, тести, тег `v1.0.0`.
- [x] **3. `pulsar-kids-web`.** Залежність на `ui#v1.0.0`, свій build/test.
- [x] **4. `pulsar-kids-game`.** Без кабінету, адмінки й спільного ядра (воно з `ui`); маршрути `/play`. Перевірка: `npm test`, `check:content`, e2e `@ui`.
- [x] **5. `pulsar-kids-parent`.** Кабінет батьків як окреме SPA (`/parents`; список ігор — з `@pulsar/core/catalog`, а не з коду ігор) API — окремо в `pulsar-kids-api`. Перевірка: `mvn test` (ArchUnit, `@api`), e2e кабінету.
- [x] **6. `pulsar-kids-admin`.** Адмінка як окреме SPA на `admin.pulsarkids.com` (Auth0: адреса адмінки в дозволених — окремо з вашим «так»), шаблони листів, скрипти Brevo.
- [x] **7. `pulsar-kids-platform`.** Caddyfile (+ `admin.pulsarkids.com`), `server-setup.sh` (ліміт dev), `deploy.sh`, що збирає частини з сусідніх папок; документи й скіли.
- [ ] **8. Перемикання.** Деплой з нових репозиторіїв (запускаєте ви), smoke-тести; старий репозиторій — в архів.

## 6. Ризики й відкат

- **Дані дітей:** база не змінюється взагалі.
- **Вхід:** гра й кабінет лишаються на одному домені (`/play`, `/parents`), тож сесія Auth0 і localStorage спільні як зараз. Адмінка на `admin.` — окремий вхід.
- **Нові коміти в `pulsar-kids` під час поділу:** `split.py --force` перебудовує репозиторії з новішого `main`; ручні зміни поверх — окремими комітами, які переносяться rebase-ом.
- **Розходження версій `ui`:** різні частини можуть стояти на різних тегах; оновлення кольорів чи іконок потребує бампу в кожному репозиторії.
- **GitHub Actions:** безплатні хвилини скінчились до ~28.12 — деплой «звідси».
- **Відкат:** старий репозиторій і `WonderKids/scripts/deploy.sh` лишаються робочими до кінця перемикання.

## 7. Що не входить

Поділ бази й окремий адмін-бекенд (TODO, див. 3.2); зміна вигляду чи поведінки гри; перехід на інший хостинг; більший сервер.

---

## Рішення власника

2026-12-14 — погоджено з правками:
- бази: `pulsar_kids_game` (гра + батьки) і `pulsar_kids_admin` — **того ж дня відкладено**: база поки одна спільна, поділ — у TODO; тому й API поки один;
- шостий репозиторій `pulsar-kids-platform` для всієї спільної конфігурації;
- сервер лишається 2 GB; dev — з жорстким обмеженням пам'яті (тестування зараз на проді);
- організацію GitHub `pulsar-kids` створює Claude;
- адмінка — `admin.pulsarkids.com`.

Того ж дня, другі правки: назви `pulsar-kids-*` → `pulsar-kids-*` (і `pulsar-team` → `pulsar-kids-team`); API — окремий репозиторій `pulsar-kids-api` (сьомий); у `pulsar-kids-ui` лише те, що ділять кілька частин, а тема одна й перевикористовується всюди.

Етапи 2–7 зроблено локально (без комітів на GitHub): типи, модульні тести й збірка кожної частини зелені. Лишаються етап 1 (організація на GitHub — у браузері власника), повний `mvn test` з базою, e2e і етап 8.

## Друга хвиля — незалежні репозиторії (2026-12-14, правки власника)

Власник: шаблони листів — окремий репозиторій; у `ui` — лише спільні компоненти й тема; жоден проєкт не посилається на інший через шляхи файлової системи (кожен має запускатись на іншому комп'ютері сам); у корені `WonderKids/scripts` — запуск і деплой усього стеку.

| Репозиторій | Що змінилось |
|---|---|
| `pulsar-kids-ui` (`@pulsar/ui` 2.0.0) | лише вигляд: тема (`src/styles/`: кольори, розміри, глобальні стилі, шрифти), іконки, лоадер, компоненти без логіки (`components/`: FeatureIcon, GalaxyIcon, GameIcon, GenderIcon, IconTitle, LogoMark, ParentsIcon, SpaceLoader, SpeakerIcon, sheetContext). Генератор іконок бренду й значків листів — `scripts/brand-icons.mjs` |
| `pulsar-kids-core` (`@pulsar/core` 1.0.0, **новий**, з історією з `ui`) | спільна логіка гри, кабінету й адмінки: `packages/*` (i18n, platform, plans, analytics, orbit, catalog) і `app/` (акаунт, мови, дитина, ядро ігор, компоненти з логікою — Button, Modal, Chip… бо вони тягнуть звук, голос, переклад) |
| `pulsar-kids-mail-templates` (`@pulsar/mail-templates` 1.6.0, **новий**, з історією з `admin`) | шаблони, програми, картинки листів (`assets/mail/`), скрипти Brevo, скіл `mail-templates` |
| `pulsar-kids-admin` | лише адмінка, `web/` піднято в корінь; листи бере пакетом `@pulsar/mail-templates` |
| `WonderKids/scripts` (окремий git-репозиторій) | `dev.sh`, `deploy.sh`, `test.sh`, `version.mjs` — перенесені з платформи; `link.sh`, `sync.sh`, `contracts/` — нові |

Як частини беруть одна в одної:
- **Пакети з git-тегом** — `github:pulsar-kids/pulsar-kids-ui#v2.0.0`, `…-core#v1.0.0`, `…-game#game-v1.7.0` (кабінет і адмінка реєструють ігри), `…-mail-templates#mail-v1.6.0` (адмінка). Локально `scripts/link.sh` підставляє сусідні папки в `node_modules`.
- **Копії в репозиторії** — що одна частина пише для іншої: каталог ігор (гра → `core/packages/catalog`), `games.json`/`talk.tsv`/`facts.tsv` (гра → API), бізнес-специфікації й потрібні шаблони листів для тестів API (`src/test/resources/specs`, `…/mail-templates`), картинки листів (ui + mail-templates → сайт `public/brand/mail`). Оновлює `scripts/sync.sh`; генератори гри без нього пишуть у свою `generated/`.
- **Контракти** — перевірки, яким потрібні дві частини одразу (аналітика JS ↔ Java, шаблони ↔ `MailTemplate`, статуси й списки Brevo ↔ API, свіжість копій, жодного трекера в коді дитини): `scripts/contracts/`, ланка `test.sh unit`.
- Node не знімає типи TypeScript у `node_modules`, тож тести й генератори, що імпортують пакети, ідуть через `tsx`.
- API має свій `docker-compose.yml` (локальна база), свій `.env.local`, `scripts/dev-billing.sh`, `scripts/dev-prod.sh`; кабінет — свій `.env.local` для скриптів Stripe/Auth0.

Перевірено локально: типи всіх застосунків і пакетів, модульні тести (ui 2, core 51, сайт 36, гра 213, адмінка 22, листи 14, скрипти 13 + Auth0 10, контракти 13), збірки гри, кабінету, адмінки й сайту, `check:content`, компіляція API і `BddPayingGroupsTest`/`ContractSnapshotTest`. Не перевірено: `npm install` з GitHub-тегів (організації ще немає), повний `mvn test`, e2e.
