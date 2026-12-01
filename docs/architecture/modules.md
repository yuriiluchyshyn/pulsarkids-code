# Модулі Pulsar Kids

Станом на 2026-11-23 (структура репозиторію). Огляд: які частини є, для чого кожна і як нею користуватися. Точні правила — у [`CLAUDE.md`](../../CLAUDE.md), він головний, коли щось розходиться.

## Карта

```
WonderKids/                         (не git — робоча папка: секрети, загальні скіли, налаштування Claude і Kiro)
├── pulsar-kids/                    git: сайт і гра Pulsar Kids
│   ├── website/   pulsarkids.com     публічний сайт, сторінка на мову, ціни, сторінки ігор (статичний)
│   ├── game/      /play, /parents    гра дитини, кабінет батьків, адмінка (Vite + React 18 + TS)
│   ├── api/       api.               єдиний API (Java 21, Spring Boot, PostgreSQL)
│   ├── pulsar-kids-ui/               @pulsar/ui: іконки, шрифти, кольори, спільні стилі сайту й гри
│   ├── pulsar-kids-mail-templates/   @pulsar/mail-templates: шаблони листів для Resend
│   ├── packages/                     спільний код гри й сайту
│   ├── docs/                         уся документація (architecture/{api,game,website}-code-implementation, test-cases…)
│   ├── scripts/                      деплой, сервер (aws/), dev.sh, Stripe, GA4, скіли, документи ↔ Google Диск
│   └── .claude/skills/               скіли саме цього проєкту
└── wonderkids-marketing-handoff/   окремий приватний git: маркетинг, SMM Webportal, рушій роликів
```

## Модулі застосунку

| Модуль | Для чого | Як користуватися | Детально |
|---|---|---|---|
| **Гра** `game/` | Хаб дитини з «галактиками» предметів, ігри, «Мій світ», кабінет батьків, адмінка. Один білд, обличчя обирається за хостом (`play.` / `parents.`) | `npm run dev:game` (порт 4321, API через `scripts/dev.sh`) | `CLAUDE.md` → «Architecture» |
| **Сайт** `website/` | Посадкова сторінка uk/en/pl, ціни, сторінка кожної гри, юридичні сторінки, форма листа | `npm run dev:site` (порт 4322) | «The public site», «A page for every game» |
| **API** `api/` | Вхід (Auth0 для батьків, свій JWT для дитини), збереження стану, ігровий час, голос (Google TTS), оплата Stripe, листи, адмінка, аналітика | `cd api && mvn test`; запуск — `scripts/dev.sh` (порт 4323) | «API (`api/`)», `docs/architecture/api-code-implementation/billing.md` |
| **Спільні пакети** `packages/` | `@pulsar/i18n` (переклад), `@pulsar/platform` (хости, мова, легальні сторінки), `@pulsar/catalog` (каталог ігор для сайту — генерується), `@pulsar/plans`, `@pulsar/analytics` | імпортуються з вихідного коду, без збірки | «Workspace layout» |
| **UI** `pulsar-kids-ui/` (`@pulsar/ui`) | Іконки, шрифти, кольори (`--pulsar-*`, `PULSAR`), нічне небо, лоадер, favicon | залежність сайту й гри; `npm install` кладе в `node_modules/@pulsar/ui` | «Workspace layout» |
| **Шаблони листів** `pulsar-kids-mail-templates/` (`@pulsar/mail-templates`) | HTML листів трьома мовами, `templates.json`, моки для адмінки | `node scripts/resend-templates.mjs`, `deploy.sh prod templates` | `docs/architecture/emails.md` |

### Усередині гри (`game/src/`)

| Шар | Що там |
|---|---|
| `games/<предмет>/` | 10 предметів як дані: math, geography, ecology, history, language, logic, astronomy, art, nature, observation. `config.ts` — картки, `tasks.ts` — генератори, `content/`, `grammar/` |
| `core/game/` | Мікроядро: реєстр модулів, рушій рівня (5 нових + 5 повторень), шаблони, перевірка відповідей |
| `core/child/` | Стор дитини, прогрес, «Мій світ», ігровий час |
| `core/account/` | Клієнт API, вхід, синхронізація |
| `core/app/` | Портал за хостом, SEO, адреса `/try` (веде на реєстрацію; пробну гру вимкнено 2026-11-24), доступність за країною |
| `core/printables/` | «Аркуші для друку»: аркуші A4 з пакетів арифметичних ігор (сторінка `/printables`, без входу) |
| `core/audio/`, `core/language/`, `core/translator/`, `core/theme/` | Голос, граматика трьох мов, переклад інтерфейсу, теми |
| `components/templates/` | Спільні ігрові дошки — жодна гра не має власних екранів |
| `pages/` | Екрани: `child`, `parent`, `auth`, `admin` |

Головне правило: **предмет — це плагін, гра — це дані.** Нова гра = нова папка/конфіг, ядро не змінюється. Як — `docs/architecture/game-code-implementation/game-authoring-guide.md`, `level-design.md`, скіли `app/.claude/skills/game-implementation`, `game-task-pack`.

### Усередині API (`api/src/main/java/com/pulsarkids/api/`)

| Пакет | Що там |
|---|---|
| `web/` | Контролери, по одному на адресу (`StateController`, `SessionController`, `BillingController`, `StripeWebhookController`, `Admin*`…) |
| `service/` | Транзакції: акаунти, ігровий час, голос, листи, маркетинг, оплата й підписки, аналітика |
| `core/` | Чисті правила без Spring і БД: `ScreenTime`, `Auth`, `Availability`, `Plans`, `GeoIp`… |
| `model/` | Усі закриті набори — enum'и (`Lang`, `Currency`, `ApiError`…), константи `Fields`, `Routes` |
| `data/` | JPA-сутності `wk_*` і репозиторії. Схема — одна ідемпотентна `schema.sql`, міграцій немає |
| `website/` | API публічного сайту (`/api/site/*`) — окремий модуль |
| `mail/` | Модуль листів: черга `wk_mail_outbox` → Resend, щотижневий дайджест, підписки й відписка, планувальник (`MAIL_SENDING=on`) — [`emails.md`](emails.md) |
| `referral/` | «Подарунки друзів»: запрошення, стани подарунків, зарахування нової родини — [`referrals.md`](referrals.md) |
| `promo/` | Перевірка й прийняття промокоду партнера — промокоду Stripe (банер входу, код у кабінеті) — [`promo-codes.md`](promo-codes.md) |

Тексти для людей — `messages_{,uk,pl}.properties`. Нове збережене поле дитини зачіпає: стор і `migrateChild` у грі, `schema.sql`, entity, `saveState`/`getState`.

## Поза кодом

| Модуль | Для чого | Детально |
|---|---|---|
| `scripts/` | Локальний запуск (`dev.sh`), деплой (`deploy.sh`, `aws/`), налаштування Stripe, GA4, Auth0, синхронізація скілів, документи ↔ Google Диск (`docs-sync.mjs`) | `scripts/README.md` |
| `docs/games/implemented/` | Живий опис і пакети вмісту кожної гри — скрипти імпорту читають їх | `docs/README.md` |
| `docs/product/` | Бізнес-документ (`00-business-overview.md`), специфікація оплати, голос | — |
| `wonderkids-marketing-handoff/` | Маркетинг, скіли контенту, SMM Webportal, рушій роликів | його `CLAUDE.md` |

## Перевірки

З `app/`: `npm run build` (типи + збірка — єдина перевірка коректності фронтенду), `npm test`, `npm run check:content` (кожна гра на кожному кроці кожною мовою), `cd api && mvn test`. Ручні й майбутні автоматичні сценарії — [`docs/test-cases/`](../../docs/test-cases/README.md).

> `docs/architecture/game-code-implementation/game-architecture.md` (від 09.10.2026) правильно описує фронтенд, але серверну частину — ще як 12 функцій Vercel на Node. Актуальне про API — `CLAUDE.md` і цей документ.
