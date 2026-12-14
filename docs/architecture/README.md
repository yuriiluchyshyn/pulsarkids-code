# docs/architecture — високорівнева архітектура

Огляд для людей: з чого складається Pulsar Kids і де він працює. Деталі тут не повторюються — кожен розділ посилається на документ, де вони описані.

| Документ | Про що |
|---|---|
| [`code-guide/`](code-guide/) | Подробиці коду, винесені з `CLAUDE.md` 2026-11-27: по файлу на тему (рушій, мови, голос, сайт, ціни й Stripe, API, правила ігор…). Зміст — таблиця «Code guide» у `CLAUDE.md` |
| [`modules.md`](modules.md) | Модулі застосунку: гра, сайт, API, спільні пакети, скрипти, маркетинг — що робить кожен і як ним користуватися |
| [`portals.md`](portals.md) | Адреси: сайт `/`, портали гри `/play` і `/parents`, файли гри `/app/` — один домен; старі піддомени переадресовують; без Vercel |
| [`environment.md`](environment.md) | Середовища (prod, dev, локальне), сервер, зовнішні сервіси, деплой і як перевірити, що все працює |
| [`progress-and-rewards.md`](progress-and-rewards.md) | Прогрес дитини: кроки, нагорода кроку — один раз (повтор без артефактів, подарунка й скрині), серії `streak` для завдань, відкритих знанням |
| [`timeline.md`](timeline.md) | Часова лінія — дошка всіх завдань на порядок: вісь, місця, лоток, два режими перевірки |
| [`hub-scene.md`](hub-scene.md) | Головна сторінка дитини: планети на орбіті (розрахунок `orbitLayout`, сцена `GalaxyOrbitScene`) і вигляд хабу за темою дитини (`sceneFor`); плашка профілю з мешканцями |
| [`star-path.md`](star-path.md) | Екран шляху гри: сторінка `/path/…`, зоряна стежка (`pathLayout`, `StarPathMap`), аватар, нагороди, кнопка ▶, картинки `pathArt` |
| [`game-screen.md`](game-screen.md) | Екран гри: підказки інтерфейсу (вимкнені, перемикач у кабінеті), нове завдання завжди в кадрі |
| [`speech-reading.md`](speech-reading.md) | Читання вголос: запис голосу, розпізнавання Google, оцінка прочитаного, дозвіл батьків на мікрофон і приватність |
| [`globe.md`](globe.md) | 3D-глобус: проєкція без бібліотек, дотик до води, підказки на глобусі, дані Natural Earth |
| [`child-country.md`](child-country.md) | Країна дитини: з геолокації батьків або обрана в кабінеті; що від неї залежить у іграх |
| [`child-country-game-filtering.md`](child-country-game-filtering.md) | Ігри за країною дитини: `only`, свої — раніше, назва й видимість картки (`countryTitle`, `countries`); історія — 4 ігри замість 6, перенесення прогресу |
| [`path-length.md`](path-length.md) | Довжина шляху гри — з вмісту, для кожної країни своя (`stepsFor`, `reviewSteps`, `childCountryOf`); перевірка в `check:content` |
| [`checkpoint-review-levels.md`](checkpoint-review-levels.md) | Контрольні рівні: кожен 5-й рівень шляху — 0 нових + 10 випадкових повторень, іконка на шляху, навчальні кроки й рівні (N → N + ⌊N/4⌋), перенесення збережень |
| [`history-interactive-boards.md`](history-interactive-boards.md) | Дошки `UI_TILE_PUZZLE` (фігурний пазл: лоток або поле зі злипанням) і `UI_MYSTERY_CASE` (детективна валіза); паки, що змішують дошки |
| [`child-avatar.md`](child-avatar.md) | Аватар дитини: шість намальованих героїв її статі, вибір у шторці профілю |
| [`voice-ui.md`](voice-ui.md) | Озвучення інтерфейсу: текст без дії читається тапом, кнопка з текстом має 🔊; вимикачі батьків |
| [`mail-templates.md`](mail-templates.md) | Шаблони листів: джерело в `pulsar-kids-mail-templates/email-templates/`, Resend, приклади даних (`mocks/`), перегляд в адмінці «Пошта» → «Шаблони» з панеллю значень; як додати шаблон — скіл `mail-templates` |
| [`demo-access.md`](demo-access.md) | Демо за email: акаунт без підтвердження, сесії у фрагменті `#demo=`, Auth0 лише перед оплатою, один лист, видалення через 30 днів |
| [`emails.md`](emails.md) | Модуль листів: черга в базі → Resend, щотижневий дайджест у п'ятницю ввечері, «Розсилка» й відписка, SPF/DKIM/DMARC, логотип відправника (акаунт Google на `hello@`; BIMI — ні) |
| [`referrals.md`](referrals.md) | «Подарунки друзів»: 3 подарунки на кожній планеті за запрошення іншої родини, перевірка для дорослого, листи, QR, SMS, адмінка запрошень |
| [`../testing/`](../testing/README.md) | Усе про тестування — окрема папка `docs/testing/` (рівні, команди, розкладка на пристроях, скіли QA) |
| [`backups.md`](backups.md) | Бекапи бази: щоночі GitHub Actions, `pg_dump` по SSH, шифрування паролем власника, приватна папка «Pulsar Kids Backups» на Google Диску, 14 днів; як відновити |
| [`versions.md`](versions.md) | Версії частин (API, гра, сайт, шаблони листів, інфраструктура): де живуть, як `scripts/version.mjs` визначає major/minor/patch, що робить деплой, де видно в продакшні |
| [`browser-cache.md`](browser-cache.md) | Кеш браузера: правила Caddy (сторінки завжди свіжі, скрипти Vite — рік, картинки — тиждень) і версія гри в адресі кожного файлу `public/` (`gameFile` → `?v=1.6.1`), щоб після деплою браузери брали нові картинки |
| [`infrastructure.md`](infrastructure.md) | Terraform для того, що вже є в AWS: `import`, локальний стан поза git, `scripts/terraform.sh` |
| [`docs-sync.md`](docs-sync.md) | Документи ↔ Google Диск ↔ Gemini: `docs-gemini-notebook.md` і `skills-gemini-notebook.md` (зібрані джерела, частини `_2`…), дзеркало `docs/` на Диску, затверджене в Gemini → `docs/inbox/`; `scripts/docs-notebook.mjs`, `scripts/docs-sync.mjs` |
| [`account-erasure.md`](account-erasure.md) | Видалення акаунта: сім кроків (Stripe, Auth0, розсилки, база), стан читається наново, майстер в адмінці з повтором і ручними кроками, `eraseAll` для батьків |
| [`promo-codes.md`](promo-codes.md) | Промокоди й посилання партнерів — це промокоди Stripe (у нашій базі кодів немає; використання рахує Stripe) |
| [`plans.md`](plans.md) | Чотири плани: що в Stripe, що в базі (`wk_plans`), конфігуратор, закриті ігри й вечірній лист, якість завдань, перехід на чотири плани |
| [`showcase-themes-and-offers.md`](showcase-themes-and-offers.md) | Вітрина: тема Classic / Black Friday, стрічка «Знижки до N %», офер кожного періоду Family (вимкнено / звичайний / акційний купон Stripe), розклад акцій за київським часом; у базі лише вибір |

Технічні рішення — по документу на тему (`<тема>.md`), опис **як є зараз** у коді. Нове рішення → новий документ і рядок у таблиці вище; зміна рішення → оновлення його документа. Детальні документи коду лежать у трьох папках: `api-code-implementation/`, `game-code-implementation/`, `website-code-implementation/` (таблиця нижче).

Документи пише Claude, коли розкладає й реалізує документи з `docs/inbox/` (скіл `inbox-processor`).

## Детальні документи коду

**API — `api-code-implementation/`**

| Документ | Про що |
|---|---|
| [`billing.md`](api-code-implementation/billing.md) | Оплата: архітектура (схема й потоки), Stripe і сторінка цін, події вебхуків, згода перед оплатою, листи про оплату, невдале поновлення, ключі й запуск продакшну |
| [`external-services.md`](api-code-implementation/external-services.md) | Зовнішні сервіси та інтеграції |

**Гра — `game-code-implementation/`**

| Документ | Про що |
|---|---|
| [`game-architecture.md`](game-code-implementation/game-architecture.md) | Як влаштовано застосунок гри (про API актуальніше `../../CLAUDE.md` і `modules.md`) |
| [`game-authoring-guide.md`](game-code-implementation/game-authoring-guide.md) | Як реалізувати гру в коді: шаблони, `outro`, чекліст нової гри (читає скіл `game-implementation`) |
| [`level-design.md`](game-code-implementation/level-design.md) | Рівні, складність, правило «5 нових + 5 на повторення» |
| [`journal-games.md`](game-code-implementation/journal-games.md) | Ігри-журнали (галактика «Спостереження») |
| [`world-roadmap.md`](game-code-implementation/world-roadmap.md) | «Мій світ»: Сонячна система |
| [`browser-support.md`](game-code-implementation/browser-support.md) | Браузери, пристрої, правила анімацій (діють і для сайту) |

**Сайт — `website-code-implementation/`**

| Документ | Про що |
|---|---|
| [`site-structure.md`](website-code-implementation/site-structure.md) | Будова сайту pulsarkids.com |
| [`analytics.md`](website-code-implementation/analytics.md) | Аналітика: що рахується і куди йде (сайт і гра) |
| [`pulsar_kids_sso_gemini_adaptation.md`](website-code-implementation/pulsar_kids_sso_gemini_adaptation.md) | Аудит того, як LLM описують pulsarkids.com, і що виправити |

Тест-кейси — у [`../test-cases/`](../test-cases/README.md).
