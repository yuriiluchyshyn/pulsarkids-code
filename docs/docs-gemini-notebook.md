<!-- Зібрано скриптом scripts/docs-notebook.mjs. НЕ РЕДАГУВАТИ ВРУЧНУ: перезбирається перед кожним комітом. -->

# Pulsar Kids — Docs Gemini Notebook (частина 1 з 3)

Уся чинна документація Pulsar Kids (сайт pulsarkids.com, гра, API): продукт, правила ігор, архітектура, опис кожної гри, тест-кейси. Його читає блокнот Gemini. Як Claude Code виконує роботу (скіли) — у сусідньому джерелі «Skills Gemini Notebook».

- Тут лише те, за чим проєкт працює зараз. Поза ним лишаються історія (`docs/archive/`), неопрацьовані й відкладені документи (`docs/inbox/`, `docs/future/`) і дані сервера (`docs/env-aws-prod/`).
- Пакети завдань ігор представлено паспортом: самі завдання лежать у файлах пакетів.
- Новий документ, створений у Gemini, зберігайте в папку Google Диска `Pulsar Kids/inbox_NotebookLM`: він прийде в `docs/inbox/`, і Claude Code його опрацює (скіл `inbox-processor`).
- Як працювати з блокнотами — джерело «Gemini Skill Pulsar Kids».
- Версія вмісту: `9652b1e70278` · Оновлено: 2026-12-19 13:29 UTC.
- Документ розбито на 3 файли, бо в один Google Doc він не вміщається: підключіть до блокнота Gemini всі частини. Мапа навігації — однакова в кожній частині.

Файли лише з даними завдань (у блокнот не входять): `docs/games/implemented/більше,менше,дорівнює/10_15.md`, `docs/games/implemented/більше,менше,дорівнює/16_20.md`, `docs/games/implemented/більше,менше,дорівнює/2_4.md`, `docs/games/implemented/більше,менше,дорівнює/21_30.md`, `docs/games/implemented/більше,менше,дорівнює/31_40.md`, `docs/games/implemented/більше,менше,дорівнює/41_51.md`, `docs/games/implemented/більше,менше,дорівнює/52_65.md`, `docs/games/implemented/більше,менше,дорівнює/66_80.md`, `docs/games/implemented/більше,менше,дорівнює/82_100.md`.


## 🧭 Мапа навігації

Як шукати: кожен документ у цьому блокноті починається заголовком `📄 <шлях файлу>` (рівень 2), розділи — заголовки рівня 1, власні заголовки документа опущено на два рівні (його `#` тут `###`). Знайдіть потрібний документ у мапі, потім шукайте в тексті рядок `📄 <шлях>`. «ч. N» — у якій частині («Docs Gemini Notebook», «Docs Gemini Notebook_2»…) лежить документ.


### 1. Карта документації — 1 · ч. 1

- `docs/README.md` — **docs — документація Pulsar Kids**: Уся документація сайту pulsarkids.com і гри лежить тут, у git-репозиторії pulsar-kids/ поруч із кодом (../website/, ../game/, ../api/, ../packages/)…

### 2. Продукт і бізнес — 3 · ч. 1

- `docs/product/00-business-overview.md` — **Pulsar Kids — бізнес-документ**: Дата: 28.10.2026 · Статус: v1, зведено з чинних документів і рішень власника; чекає на вичитку власником.
- `docs/product/Специфікація_ Paywall, Прайсинг, Stripe Native & Java Backend.md` — **ТЕХНІЧНА ТА ПРОДУКТОВА СПЕЦИФІКАЦІЯ: PAYWALL, ПРАЙСИНГ, STRIPE NATIVE & JAVA BACKEND**: Продукт: Дитячий мобільний освітній додаток (4–10 років)
- `docs/product/voice-guide.md` — **Озвучка Pulsar Kids: як читати**: Єдине місце про те, як наші голоси вимовляють слова й читають розділові знаки. Нове слово, новий наголос або зауваження власника записуйте сюди, а…

### 3. Правила всіх ігор — 1 · ч. 1

- `docs/games/implemented/ПРАВИЛА_ІГОР.md` — **Базові правила ігор Pulsar Kids**: Ці правила стосуються кожної гри — наявної, розширеної чи нової. Паспорт гри (<gameId>.md, скіл

### 4. Архітектура: технічні рішення — 31 · ч. 1

- `docs/architecture/README.md` — **docs/architecture — високорівнева архітектура**: Огляд для людей: з чого складається Pulsar Kids і де він працює. Деталі тут не повторюються — кожен розділ посилається на документ, де вони описані.
- `docs/architecture/account-erasure.md` — **Видалення акаунта**: Видалити акаунт означає прибрати родину звідусіль, де вона є: у Stripe, в Auth0, у наших розсилках і в базі. Акаунт видаляють двома шляхами:
- `docs/architecture/backups.md` — **Бекапи бази даних**: Навіщо: уся база Pulsar Kids (акаунти батьків, діти, прогрес, оплати) лежить на одному сервері в PostgreSQL. Якщо зникне диск чи сервер, без копії…
- `docs/architecture/browser-cache.md` — **Кеш браузера і нові версії файлів**: Як браузер тримає файли сайту й гри і чому після деплою люди бачать нове. Заголовки кешу задає лише Caddy (scripts/aws/Caddyfile, блок encode zstd…
- `docs/architecture/checkpoint-review-levels.md` — **Контрольні рівні закріплення (кожен 5-й рівень шляху)**: Кожен 5-й рівень гри-шляху (5, 10, 15, …) — контрольний: нічого нового, 10 завдань на повторення (у рівні з
- `docs/architecture/child-avatar.md` — **Аватар дитини**: Хто дитина в грі: один із шести намальованих мультяшних дітей ≈8 років її статі (стать задають батьки в кабінеті).
- `docs/architecture/child-country-game-filtering.md` — **Ігри за країною дитини**: Як гра бере вміст і назву від країни дитини (2026-11-25). Звідки береться сама країна — child-country.md:
- `docs/architecture/child-country.md` — **Країна дитини**: Від країни дитини залежить, що в іграх «рідне» й приходить раніше: Чорне море й Дніпро для дитини з України, Балтика й Вісла — з Польщі, Міссісіпі —…
- `docs/architecture/demo-access.md` — **Демо за email**: Батьки вводять на сайті лише пошту, і гра відкривається одразу. Auth0 потрібен тільки перед оплатою: він підтверджує, що адреса їхня.
- `docs/architecture/docs-sync.md` — **Документи ↔ Google Диск ↔ Gemini**: Навіщо: власник працює з документацією в блокноті Gemini і там же створює нові документи (архітектура, ігри, продукт). Тож:
- `docs/architecture/emails.md` — **Листи: черга, щотижневий дайджест, підписки**: Правило (власник, 2026-11-25): листи, які вміє надсилати сервіс, яким ми користуємося, надсилає він — оплата → Stripe, вхід → Auth0; наш модуль —…
- `docs/architecture/environment.md` — **Середовища й сервіси Pulsar Kids**: Станом на 2026-11-12. Огляд: де працює застосунок, які сервіси використовує і як перевірити, що все живе. Повна картина сервера (IP, акаунти, DNS,…
- `docs/architecture/game-screen.md` — **Екран гри: підказки інтерфейсу й місце на екрані**: Загальна поведінка екрана, на якому грається будь-яка гра (game/src/components/game/GameScreen/). Деталі рушія —…
- `docs/architecture/globe.md` — **3D-глобус (UIGLOBEEXPLORER)**: Глобус — спільний модуль components/globe/EarthGlobe.tsx (власник, 2026-11-21: «глобус має бути глобальним модулем, бо ми його будемо багато де…
- `docs/architecture/history-interactive-boards.md` — **Інтерактивні дошки: фігурний пазл і детективна валіза**: Дві спільні дошки (game/src/components/templates/), зроблені для історії (2026-11-25), але придатні для будь-якої
- `docs/architecture/hub-scene.md` — **Сцена хабу: планети на орбіті й вигляд за темою дитини**: Головна сторінка дитини показує всі її планети (колишні галактики) на орбіті, яку дитина крутить пальцем, а під
- `docs/architecture/infrastructure.md` — **Інфраструктура як код: Terraform для того, що вже є**: Навіщо: продакшн в AWS (один EC2 + Caddy, docs/env-aws-prod/infra-aws.md) налаштовано руками й скриптами scripts/aws/. Terraform фіксує цей стан у…
- `docs/architecture/mail-templates.md` — **Шаблони листів: джерело, Brevo, приклади й перегляд в адмінці**: Як влаштовані листи зі сталим виглядом (дайджест, програма залучення, закриті ігри, відмова від договору, неактивні акаунти, зміни умов) і як…
- `docs/architecture/modules.md` — **Модулі Pulsar Kids**: Станом на 2026-11-23 (структура репозиторію). Огляд: які частини є, для чого кожна і як нею користуватися. Точні правила — у CLAUDE.md, він…
- `docs/architecture/path-length.md` — **Довжина шляху гри — з вмісту**: Скільки навчальних кроків (а з ними — рівнів) у шляху гри, береться з її вмісту, а не з числа в налаштуваннях
- `docs/architecture/plans.md` — **Плани й що вони відкривають**: Чотири плани: Безкоштовний (free), Базовий (basic), Сімейний (family), Максимальний (max). Специфікації: docs/specs/features/four-plans.feature,…
- `docs/architecture/portals.md` — **Адреси: сайт і гра на одному домені**: З 20.11.2026 (рішення власника) гра живе не на піддоменах, а на шляхах домену сайту. Vercel із проєкту видалено назовсім.
- `docs/architecture/progress-and-rewards.md` — **Прогрес і нагороди дитини**: Як гра пам’ятає, що дитина вже пройшла й знає, і що вона за це отримує. Усе живе в збереженні дитини (progress — числа, treasures — рядки) і…
- `docs/architecture/promo-codes.md` — **Промокоди й партнерські посилання**: Промокод партнера — це промокод Stripe (рішення власника 2026-11-24). Наша база кодів не має: ні таблиць кодів, ні лічильника використань, ні…
- `docs/architecture/referrals.md` — **«Подарунки друзів» — реферальні подарунки на планеті**: Код: бекенд api/…/referral/, гра core/child/world/friendGifts.ts, components/world/FriendGifts.tsx, components/world/art/giftShapes.tsx,…
- `docs/architecture/showcase-themes-and-offers.md` — **Вітрина: теми оформлення, промо-стрічка, офери й розклад акцій**: Рішення власника 2026-11-26 (docs/archive/2026-11-26/[PK] ARCHSiteThemesAndOfferManagerv1). Бізнес-специфікація —…
- `docs/architecture/speech-reading.md` — **Читання вголос: мікрофон, розпізнавання, оцінка**: Як гра слухає дитину («Читайко», Game Spec & Speech Architecture v1.0). Опис гри — docs/games/implemented/читайко/.
- `docs/architecture/star-path.md` — **Зоряна стежка гри (екран шляху)**: Статус: зроблено 2026-12-09 (код), картинки з Kling нарізані того ж дня (перший аркуш, чекає оцінки власника). Джерело: docs/archive/2026-12-09/[PK]…
- `docs/architecture/timeline.md` — **Часова лінія — дошка UICHRONOSEQUENCE**: Усе, де дитина розставляє речі по порядку — епохи, винаходи, місяці й пори року, ріст рослини, планети від Сонця чи за розміром, слова в реченні, —…
- `docs/architecture/versions.md` — **Версії**: Кожна частина, що йде в продакшн, має свою семантичну версію major.minor.patch. Деплой (scripts/deploy.sh) підіймає її сам, скрипт…
- `docs/architecture/voice-ui.md` — **Озвучення інтерфейсу: два стани тексту**: Стандарт для всього дитячого інтерфейсу (play.; хаб, гра, «Мій світ», сховище). На сторінках дорослих (кабінет, адмінка, входи, /parent/mail) його…

### 5. Архітектура: API — код — 2 · ч. 1

- `docs/architecture/api-code-implementation/billing.md` — **Оплата: Stripe, сторінка цін, підписка**: Специфікація — ../../docs/product/Специфікація Paywall, Прайсинг, Stripe Native & Java Backend.md.
- `docs/architecture/api-code-implementation/external-services.md` — **Pulsar Kids: зовнішні сервіси та інтеграції**: Станом на 2026-10-12.

### 6. Архітектура: гра — код — 7 · ч. 1

- `docs/architecture/game-code-implementation/browser-support.md` — **Браузери, пристрої й анімація: що підтримуємо і чого не робимо**: Станом на 2026-10-16.
- `docs/architecture/game-code-implementation/cabinet-ui.md` — **Кабінет батьків: тексти, кнопки, поля**: Один вигляд для всіх сторінок і вікон батьків (власник, 2026-11-30). Розміри — змінні в game/src/styles/global.css; у модулях сторінок пишемо…
- `docs/architecture/game-code-implementation/game-architecture.md` — **Pulsar Kids: архітектура застосунку**: Станом на 2026-10-09.
- `docs/architecture/game-code-implementation/game-authoring-guide.md` — **Pulsar Kids — Game Authoring Guide**: 1. Architecture in 60 seconds
- `docs/architecture/game-code-implementation/journal-games.md` — **Journal games (the Observation galaxy)**: A journal game is the second kind of game, next to the task games. A task game asks questions with right answers and climbs a path of steps. A…
- `docs/architecture/game-code-implementation/level-design.md` — **Рівні, складність і повторення: як реалізовувати ігрові завдання**: Цей документ описує, як у Pulsar Kids збирається один рівень гри, як росте складність
- `docs/architecture/game-code-implementation/world-roadmap.md` — **«Мій світ»: Сонячна система**: 1. Вісім планет, як у справжній Сонячній системі, від найдальшої до

### 7. Архітектура: сайт — код — 3 · ч. 1

- `docs/architecture/website-code-implementation/analytics.md` — **Аналітика: що рахується і куди йде**: Станом на 2026-11-27 (додано події воронки продажів і джерело сесії гри — docs/specs/features/funnel-events.feature).
- `docs/architecture/website-code-implementation/pulsar_kids_sso_gemini_adaptation.md` — **ТЕХНІЧНИЙ ЗВІТ ТА АРХІТЕКТУРНИЙ АУДИТ**: Проєкт: Pulsar Kids (pulsarkids.com)
- `docs/architecture/website-code-implementation/site-structure.md` — **Будова сайту pulsarkids.com**: Що є на публічному сайті (website/), з чого складається кожна сторінка, звідки беруться її тексти й числа — і рішення

### 8. Архітектура: гайд по коду — 35 · ч. 1

- `docs/architecture/code-guide/account-sources.md` — **Where accounts come from**: The whole of it — the Meta campaign, the ad pictures and videos, the channel links — is written up in…
- `docs/architecture/code-guide/accounts.md` — **Accounts**: Parent login goes through Auth0 once VITEAUTH0DOMAIN and VITEAUTH0CLIENTID are set (production: auth.pulsarkids.com, the custom domain of the…
- `docs/architecture/code-guide/admin-area.md` — **Admin area (src/pages/admin/AdminPage.tsx, src/pages/admin/, api/admin/)**: /admin/ is lazy-loaded and not mounted on the child's portal (/play). Every section is drawn inside AdminShell.tsx: a panel on the left lists the…
- `docs/architecture/code-guide/analytics.md` — **Analytics**: Page views are counted by GA4 alone (below); Vercel Web Analytics went with Vercel (20 November 2026).
- `docs/architecture/code-guide/api.md` — **API (api/)**: One Spring Boot service (Java 21) and the only API implementation. It is deployed apart from the game — a long-running java -jar service on the…
- `docs/architecture/code-guide/availability.md` — **What is offered where (Availability.java, src/core/app/availability.ts,…**: The owner decides, per country, which languages and which games there are. The rules are ONE setting (wksettings, key availability), edited on…
- `docs/architecture/code-guide/childs-world.md` — **The child's world (src/core/child/world, /world)**: «Мій світ» replaced the old single "dream build". world.ts holds the rules (pure, tested):
- `docs/architecture/code-guide/content-rules.md` — **Content rules (non-negotiable) — повний текст**: Money is never «гривня» in the code of a game. The parent chooses the currency (settings.currency: euro, dollar, pound, złoty, hryvnia) — and until…
- `docs/architecture/code-guide/conventions.md` — **Conventions — повний текст**: The parents' pages (texts, the two buttons, drop-downs, switches): ../game-code-implementation/cabinet-ui.md.
- `docs/architecture/code-guide/engine-and-presentation.md` — **Engine layer vs presentation layer (PRD v4.0 §3)**: Engine — core/game/engine/BaseGameEngine.ts (abstract, as specified) and LevelEngine.ts own one level's task queue. Rules: candidates are…
- `docs/architecture/code-guide/game-pages.md` — **A page for every game (website/build/games.ts, website/games.html, @pulsar/catalog)**: The growth plan's first move (../wonderkids-marketing-handoff/docs/strategy/02-growth-plan-no-ads.md, «Залучення, хід 1»): a parent searches for…
- `docs/architecture/code-guide/game-portals.md` — **The game's portals (src/core/app/portal.ts)**: The game is one build with two faces chosen by the first segment of the address (portalOfPath of @pulsar/platform, getPortal in core/app/portal.ts):…
- `docs/architecture/code-guide/game-rules.md` — **Правила окремих ігор і дошок**: The Art galaxy (games/art): «Змішувач Кольорів» (art:mixer, Mechanics.ColorMix) is a content pack, not a generator: 50 steps, 300 colours in…
- `docs/architecture/code-guide/games-own-words.md` — **The games' own words in several languages (core/game/kernel/languages.ts,…**: A game's content is translated subject by subject, and its words live in src/locales/app/<lang>/games/<subject>.json — a .ts file of a game holds no…
- `docs/architecture/code-guide/language-galaxy.md` — **The Language galaxy**: A pack (language/content/<lang>.ts) is the words OF a language; what is said ABOUT it is in the language of the screen (language/grammar/). A pack…
- `docs/architecture/code-guide/languages-and-texts.md` — **Languages and texts (src/core/language, src/core/translator, src/locales)**: Three places, three jobs: src/locales holds the phrases (JSON, nothing else); core/translator hands the interface its phrase by key (useT()) and…
- `docs/architecture/code-guide/legal.md` — **Legal (website/src/legal, website/src/operator.ts, components/legal,…**: The operator is a business in Poland, so the texts follow Polish law and the GDPR (supervisory authority: UODO). They are drafts written to match…
- `docs/architecture/code-guide/micro-kernel-plugins.md` — **Micro-kernel plugins (src/core/game/kernel, src/games)**: A subject is a LearningModule (core/game/kernel/types.ts): sub-categories (one per game), a pure generateTask(config), a GameView, and optional…
- `docs/architecture/code-guide/my-world.md` — **«Мій світ»**: Ukrainian is the content itself (planetFacts.ts, stations.ts, themeWorlds.ts); core/child/world/words/<lang>.ts lays another language over it by…
- `docs/architecture/code-guide/pricing-and-stripe.md` — **The page of prices (website/pricing.html, website/build/pricing.ts,…**: A year saves at most 20 % against twelve months, in round numbers (the owner, 2026-11-25; the table — billing.md «Ціни»; website/tests/site.test.ts…
- `docs/architecture/code-guide/printables.md` — **Printables (website/src/scripts/printables/, website/build/extras.ts,…**: «🖨 Аркуші для друку» is the public site's page /worksheets/ (/uk/worksheets/, /pl/worksheets/) — open to everyone, in the language of the page,…
- `docs/architecture/code-guide/public-site.md` — **The public site (website/)**: A deployment of its own on the root domain — static HTML, no React, so crawlers get real content.…
- `docs/architecture/code-guide/quick-access.md` — **Quick access (src/core/app/quickAccess.ts, components/quick/QuickAccess.tsx,…**: An icon on the home screen (a shortcut or bookmark on a computer) that opens the game or the cabinet in one tap. Each portal is a web app of its…
- `docs/architecture/code-guide/screen-time.md` — **Screen time (server-authoritative)**: The server owns the play-time budget (PRD v4.0 §2.2). components/game/useScreenTime.ts calls POST /api/v1/session/start when a game becomes active,…
- `docs/architecture/code-guide/seo.md` — **SEO**: The words of SEO are in files of their own, one per language — website/src/locales/seo/<lang>.json (the site: meta — title, description, Open Graph,…
- `docs/architecture/code-guide/site-letters.md` — **Letters from the site (the page /contacts/ — website/letter.html,…**: «Написати листа» on the public site (no text of the site speaks in the first person — «we», «us», «our» —, it tells of Pulsar Kids in the third) — a…
- `docs/architecture/code-guide/source-layout.md` — **Source layout (game/src/)**: games/ — one folder per subject, every one laid out the same way: index.ts only registers the subject, config.ts holds SUBJECT and GAMES (the…
- `docs/architecture/code-guide/state.md` — **State (src/core/child/store/useGameStore.ts)**: One Zustand store. The persisted shape is only { children: ChildState[], activeChildId, parentLang } — a parent account holds several children. The…
- `docs/architecture/code-guide/story-generators.md` — **Generators that tell a story: draw once, tell in any language**: «Логічні задачі» (logic/content/riddles.ts) and «Задачі» (math/generators/wordProblems.ts) make their text out of names, numbers and grammar. They…
- `docs/architecture/code-guide/sync-and-auth.md` — **Sync and auth (src/core/account/sync, core/account/auth, core/account/api)**: useRemoteSync loads GET /api/state after login (the app shows a splash until ready), then debounces PUT /api/state (700 ms) on every store change…
- `docs/architecture/code-guide/themes-reshape-ui.md` — **Themes that reshape the UI**: The grown-ups' pages always wear the default theme («Галактика»): ThemeProvider and ThemeDecor paint with useScreenTheme(), which pins the default…
- `docs/architecture/code-guide/themes.md` — **Themes (src/core/theme)**: A theme is a deep skin (palette, mascot, goal, artifact, time token, chest, treasures), not just colours. Wherever the mascot moves (the progress…
- `docs/architecture/code-guide/trial-game.md` — **The trial game (src/core/app/demo.ts, components/demo)**: Switched off on 2026-11-24 — a game is tried only after signing up (the owner; docs/specs/features/trial-after-signup.feature). The address /try…
- `docs/architecture/code-guide/voice.md` — **Voice (src/core/audio/SpeechEngine.ts, TtsController)**: Languages live in src/core/language: one folder per language (uk/, en/, pl/) — config.ts (name, flag, speech locale, home countries), numbers.ts,…
- `docs/architecture/code-guide/workspace-commands-hosting.md` — **Workspace, commands, hosting — повний текст**: The git repository is pulsar-kids/ (GitHub yuriiluchyshyn/wonderkids); this file is at its root. Since 2026-11-23 the code is in three folders at…

### 9. Ігри — 30 · ч. 2

- `docs/games/implemented/історія.md` — **Специфікація навчально-історичної гри (500+ завдань + AI Video Architecture)**: Гра є інтерактивною історичною подорожжю для дітей, розділеною на 50+ тематичних історичних розділів (Modules).
- `docs/games/implemented/math_compare.md` — **🐥 Більше, менше, дорівнює**: місце: rewrite
- `docs/games/implemented/аватари/README.md` — **Аватари дитини — зображення і збирач**: Що це й як працює в грі — docs/architecture/child-avatar.md.
- `docs/games/implemented/арифметика/README.md` — **➕➖✖️➗🧮 Арифметика: оновлення п’яти ігор math**: Пакет планів для game-task-pack (§8, крок 1): паспорт і план рівнів кожної гри. Самих завдань ще немає: за зразком змішувача кольорів їх буде…
- `docs/games/implemented/арифметика/від_ємні_числа_ліфт.md` — **🛗 Від’ємні числа: ліфт**: Один образ на всі п’ять ігор: будинок із ліфтом. Поверхи над землею — додатні числа, вхід — нуль, поверхи під землею
- `docs/games/implemented/арифметика/віднімання.md` — **➖ Віднімання — паспорт і план рівнів**: місце: rewrite (замінити вміст наявної гри math:sub; id, gameId і publishDate лишаються)
- `docs/games/implemented/арифметика/ділення.md` — **➗ Ділення — паспорт і план рівнів**: місце: rewrite (замінити вміст наявної гри math:div; id, gameId і publishDate лишаються)
- `docs/games/implemented/арифметика/додавання.md` — **➕ Додавання — паспорт і план рівнів**: місце: rewrite (замінити вміст наявної гри math:add; id, gameId і publishDate лишаються)
- `docs/games/implemented/арифметика/дошка_і_підказки.md` — **Дошка, хибні варіанти, підказки й озвучка (спільне для п’яти ігор)**: Як у artcolormixer.md описано дошку змішувача, так тут описано все, що спільне для «Додавання», «Віднімання», «Множення», «Ділення» й «Усного…
- `docs/games/implemented/арифметика/множення.md` — **✖️ Множення — паспорт і план рівнів**: місце: rewrite (замінити вміст наявної гри math:mul; id, gameId і publishDate лишаються)
- `docs/games/implemented/арифметика/складність_чисел.md` — **Складність числа: чому 2 500 ÷ 100 легше за 2 539 ÷ 122**: Кількість цифр майже нічого не каже про складність. 2 586 ÷ 2 і 2 500 ÷ 100 мають по чотири цифри, але перше — це чотири кроки ділення, а друге —…
- `docs/games/implemented/арифметика/усний_рахунок.md` — **🧮 Усний Рахунок — паспорт і план рівнів**: місце: rewrite (замінити вміст наявної гри math:mixed; id, gameId і publishDate лишаються)
- `docs/games/implemented/більше,менше,дорівнює/1.md` — **🐥 Більше, менше, дорівнює**: місце: rewrite
- `docs/games/implemented/вгадай_прапор/README.md` — **🚩 Вгадай прапор — як працює**: галактика: geography · гра: flags · gameId: geoflagsquiz
- `docs/games/implemented/геометричний_конструктор/math_geometry_builder.md` — **📐 Геометричний Конструктор — паспорт і план рівнів**: місце: extend + rewrite (наявні 20 рівнів розходяться по блоках A, E, G 200-рівневого шляху; id, gameId, publishDate лишаються)
- `docs/games/implemented/змішувач_кольорів/README.md` — **🎨 Змішувач Кольорів — повне переписування гри art:mixer**: Пакет зроблено skill-ом game-task-pack (жовтень 2026). Гра переписується з нуля: нова дошка,
- `docs/games/implemented/змішувач_кольорів/кольори_за_складністю.md` — **Змішувач Кольорів — кольори за складністю**: Усі 300 завдань гри в тому порядку, в якому їх зустріне дитина (рівні 1–50). Зроблено з того самого
- `docs/games/implemented/змішувач_кольорів/art_color_mixer.md` — **🎨 Змішувач Кольорів**: місце: rewrite (повністю замінити вміст і дошку наявної гри art:mixer; id, gameId і publishDate лишаються)
- `docs/games/implemented/зоряна_стежка/math_star_path.md` — **✨ Зоряна Стежка — паспорт і план рівнів**: місце: new-game
- `docs/games/implemented/історія/README.md` — **Галактика «Історія»**: Шість ігор: дві вільні («Динозаври», «Часова Машина») і чотири ігри-шляхи про видатних людей і винаходи — світу і
- `docs/games/implemented/космічний_навігатор/README.md` — **✨ Космічний навігатор — як працює**: галактика: astronomy · гра: constellations · gameId: astrospacenavigator
- `docs/games/implemented/котра_година/Котра година.md` — **Технічна Специфікація (TRS)**: Гра «Котра година?» призначена для навчання дітей визначенню часу за аналоговим та цифровим годинником, розумінню часових зворотів мовлення, а також…
- `docs/games/implemented/магазин/math_shop_money.md` — **🛒 Магазин — паспорт і план**: місце: rewrite (замінити вміст наявної гри math:shop; id, gameId і publishDate лишаються)
- `docs/games/implemented/математичні_ваги/math_balance_scale.md` — **⚖️ Математичні Ваги — паспорт і план рівнів**: місце: rewrite (замінити вміст наявної гри math:balance; id, gameId і publishDate лишаються)
- `docs/games/implemented/моря_та_океани/README.md` — **🌊 Водойми (колишні «Моря та океани») — як працює**: галактика: geography · гра: oceans · gameId: geooceans · назва: «Водойми» / «Bodies of Water» / «Wody świata»
- `docs/games/implemented/склади_карту/README.md` — **🗺️ Склади Карту — як працює**: галактика: geography · гра: continents · gameId: geocontinentpuzzle (id і прогрес дітей ті самі, що в старої гри «Материки»)
- `docs/games/implemented/склади_карту/geography_continents.md` — **🗺️ Склади Карту (Map Puzzle Adventure)**: місце: rewrite (повна перебудова та розширення наявної гри geography:continents)
- `docs/games/implemented/смачні_дроби/README.md` — **🍕 Смачні Дроби: від шматочка піци до дробів нижче нуля**: Ігровий документ для game-task-pack (§7.1–7.2, план рівнів). Гра math:fractions мала 10 рівнів: дитина читала, яка частина піци зафарбована.
- `docs/games/implemented/числовий_лабіринт/math_number_maze.md` — **🧭 Числовий Лабіринт — паспорт і план рівнів**: місце: extend + rewrite (наявні 16 рівнів — перший блок 200-рівневого шляху; id, gameId, publishDate лишаються)
- `docs/games/implemented/читайко/README.md` — **🎙️ Читайко — як працює**: галактика: language · ігри: reading (український пакет, gameId languageukreading) і plreading (польський, languageplreading)

### 10. Бізнес-специфікації (Gherkin) — 36 · ч. 2

- `docs/specs/README.md` — **docs/specs — виконувані бізнес-специфікації**: features/.feature — вимоги бізнесу мовою Gherkin (українською), єдине джерело правди про поведінку, яку перевіряють машини. Пишуться й погоджуються…
- `docs/specs/features/activation-letters.feature` — **language: uk**: Як команда Pulsar Kids
- `docs/specs/features/ad-click-attribution.feature` — **language: uk**: #
- `docs/specs/features/admin-gift.feature` — **language: uk**: Як власник Pulsar Kids
- `docs/specs/features/admin-mail-templates.feature` — **language: uk**: Як власник Pulsar Kids
- `docs/specs/features/admin-mail-timeline.feature` — **language: uk**: Як власник
- `docs/specs/features/admin-mailings.feature` — **language: uk**: Як власник Pulsar Kids
- `docs/specs/features/brevo-letters.feature` — **language: uk**: Як власник Pulsar Kids
- `docs/specs/features/child-pin.feature` — **language: uk**: Як батьки
- `docs/specs/features/discover-programme.feature` — **language: uk**: Як батьки, чия дитина вже грає
- `docs/specs/features/email-demo-access.feature` — **language: uk**: Як мама чи тато дитини 4–10 років
- `docs/specs/features/engagement-letters.feature` — **language: uk**: Як власник Pulsar Kids
- `docs/specs/features/first-child-wizard.feature` — **language: uk**: Як батьки, які щойно увійшли
- `docs/specs/features/founders.feature` — **language: uk**: Як власник Pulsar Kids
- `docs/specs/features/four-plans.feature` — **language: uk**: Як власник Pulsar Kids
- `docs/specs/features/funnel-events.feature` — **language: uk**: Як власник Pulsar Kids
- `docs/specs/features/hub-orbit.feature` — **language: uk**: Як дитина
- `docs/specs/features/inactive-accounts.feature` — **language: uk**: Як власник
- `docs/specs/features/info-programmes.feature` — **language: uk**: Як батьки
- `docs/specs/features/legal-notices.feature` — **language: uk**: Як власник
- `docs/specs/features/locked-games.feature` — **language: uk**: Як батьки
- `docs/specs/features/mail-subscriptions-brevo.feature` — **language: uk**: Як власник Pulsar Kids
- `docs/specs/features/mistake-analytics.feature` — **language: uk**: Як батьки
- `docs/specs/features/one-game-session.feature` — **language: uk**: Як батьки
- `docs/specs/features/plan-change.feature` — **language: uk**: Як батьки
- `docs/specs/features/plan-offer.feature` — **language: uk**: Як власник Pulsar Kids
- `docs/specs/features/plan-rhythm-programme.feature` — **language: uk**: Як батьки, що платять за Pulsar Kids
- `docs/specs/features/plan-welcome-letter.feature` — **language: uk**: Як власник Pulsar Kids
- `docs/specs/features/plans-configurator.feature` — **language: uk**: Як власник
- `docs/specs/features/promo-codes.feature` — **language: uk**: Як власник Pulsar Kids
- `docs/specs/features/showcase-offers.feature` — **language: uk**: Як власник Pulsar Kids
- `docs/specs/features/subscription-cancel.feature` — **language: uk**: Як батьки на плані Family
- `docs/specs/features/subscription-withdrawal.feature` — **language: uk**: Як батьки, що оформили Family онлайн
- `docs/specs/features/trial-after-signup.feature` — **language: uk**: Як власник Pulsar Kids
- `docs/specs/features/weekly-digest.feature` — **language: uk**: Як батьки
- `docs/specs/features/games/history_250_upgrade.feature` — **language: uk**: #

### 11. Тест-кейси — 43 · ч. 3

- `docs/test-cases/README.md` — **Тест-кейси Pulsar Kids**: Сценарії перевірки поведінки застосунку в Markdown. Зараз їх проходять вручну; з 2026-11-23 вони лежать у docs/test-cases/ разом з усією…
- `docs/test-cases/api/state.md` — **Збереження стану й одна гра дитини за раз**: Область: api
- `docs/test-cases/games/astro_space_navigator.md` — **Космічний Навігатор (astronomy:constellations)**: Область: games
- `docs/test-cases/games/geo_continent_puzzle.md` — **Склади Карту (geography:continents)**: Область: games
- `docs/test-cases/games/geo_flags_quiz.md` — **Вгадай прапор (geography:flags)**: Область: games
- `docs/test-cases/games/geo_oceans.md` — **Водойми, колишні «Моря та океани» (geography:oceans)**: Область: games
- `docs/test-cases/games/history.md` — **Історія: контрольні рівні, фігурні пазли, детективна валіза, ігри країни дитини**: Область: games
- `docs/test-cases/games/language_reading.md` — **Читайко (language:reading, language:plreading)**: Область: games
- `docs/test-cases/games/math_shop_money.md` — **Магазин (math:shop)**: Область: games
- `docs/test-cases/games/observation_weather.md` — **Погода (observation:weather)**: Область: games
- `docs/test-cases/parents/account-erasure.md` — **Видалення акаунта**: Область: parents (і адмінка)
- `docs/test-cases/parents/ad-click-attribution.md` — **Реєстрація з реклами Meta зараховується рекламі**: Область: parents
- `docs/test-cases/parents/billing.md` — **Оплата підписки (Stripe, тестовий режим)**: Область: parents
- `docs/test-cases/parents/cabinet.md` — **Кабінет батьків — вигляд і секції**: Область: parents
- `docs/test-cases/parents/discover-programme.md` — **Тест-кейси: програма DISCOVER**: Специфікація — docs/specs/features/discover-programme.feature; як влаштовано — docs/architecture/emails.md, «Програма DISCOVER».
- `docs/test-cases/parents/engagement-letters.md` — **Програма залучення й особистий код**: Область: parents
- `docs/test-cases/parents/funnel-events.md` — **Події воронки продажів у GA4 і Meta**: Область: parents
- `docs/test-cases/parents/info-programmes.md` — **Інформаційні програми STARTPROGRAM і RETURNPROGRAM**: Область: parents
- `docs/test-cases/parents/login-language.md` — **Мова входу і листів Auth0**: Область: parents
- `docs/test-cases/parents/mail.md` — **Розсилка — щотижневий дайджест і підписки**: Область: parents
- `docs/test-cases/parents/parent-login.md` — **Вхід батьків через Auth0: непідтверджена пошта**: Код: game/src/pages/auth/Auth0Login.tsx (freshVisit, WAITINGKEY, WAITINGMS)
- `docs/test-cases/parents/plan-rhythm-programme.md` — **Тест-кейси: програма PLANRHYTHM (ігри для платної родини)**: Специфікація: docs/specs/features/plan-rhythm-programme.feature. Опис: docs/architecture/emails.md § «Програма PLANRHYTHM».
- `docs/test-cases/parents/plans.md` — **Чотири плани, конфігуратор, закриті ігри**: Область: parents
- `docs/test-cases/parents/printables.md` — **Аркуші для друку**: Область: site
- `docs/test-cases/parents/promo-codes.md` — **Промокоди й партнерські посилання**: Область: parents
- `docs/test-cases/parents/showcase-offers.md` — **Вітрина й акції: тема, стрічка, офери, розклад**: Область: parents | site
- `docs/test-cases/platform/availability.md` — **Видимість ігор і галактик**: Область: platform
- `docs/test-cases/platform/avatar.md` — **Аватар дитини**: Область: platform
- `docs/test-cases/platform/checkpoints.md` — **Контрольні рівні в усіх іграх-шляхах**: Область: platform
- `docs/test-cases/platform/friend-gifts.md` — **«Подарунки друзів» — реферальні подарунки на планеті**: Область: platform
- `docs/test-cases/platform/game-screen.md` — **Екран гри: шапка, картки, факт унизу**: Область: platform
- `docs/test-cases/platform/hub.md` — **Хаб: плашка, орбіта планет, картки ігор, ряди карток**: Область: platform
- `docs/test-cases/platform/my-world.md` — **«Мій світ»: планети, будівлі, станції, мешканці**: Область: platform
- `docs/test-cases/platform/portals.md` — **Адреси порталів на домені сайту**: Область: platform
- `docs/test-cases/platform/star-path.md` — **Зоряна стежка гри**: Область: platform
- `docs/test-cases/platform/tap-to-read.md` — **Tap-to-Read**: Область: platform
- `docs/test-cases/platform/timeline.md` — **Часова лінія (UICHRONOSEQUENCE)**: Область: platform
- `docs/test-cases/site/consent.md` — **Сайт: питання про cookie**: Область: site
- `docs/test-cases/site/email-demo.md` — **Демо за email: вікно на сайті, гра одразу, підтвердження перед оплатою**: Область: site, parents, api
- `docs/test-cases/site/faq-header-footer.md` — **Сайт — запитання, шапка, футер**: Область: site
- `docs/test-cases/site/landing-simplification.md` — **Сайт: простіший перший екран, одна кнопка, зірка, cookie-смуга, гарантії біля оплати**: Область: site
- `docs/test-cases/site/language-pricing-links.md` — **Сайт: мова за країною, логотип, посилання з цін**: Область: site
- `docs/test-cases/site/worksheets-gate.md` — **Сайт — пошта перед друком аркушів**: Область: site

### 12. RFC — 2 · ч. 3

- `docs/rfc/RFC-001-ai-driven-document-driven-development.md` — **RFC-001: Перехід монорепозиторію на AI-Driven Document-Driven Development**: Статус: Ready for Execution (AI-Agent Prompt & Spec)
- `docs/rfc/RFC-002-split-into-repositories.md` — **RFC-002: Поділ pulsar-kids на окремі репозиторії**: Статус: погоджено 2026-12-14, виконується

### 13. Інші документи — 65 · ч. 3

- `docs/games/talk/README.md` — **Розмова з дитиною — що батьки бачать у тижневому листі**: Згенеровано npm run talk (game/scripts/talk.mjs) з game/src/games/<галактика>/talk.ts — не редагувати руками.
- `docs/games/talk/art-colors.md` — **Вивчаємо кольори — розмова з дитиною**: Гра art:colors; рівнів — 25, блоків по 5 — 5. Джерело: game/src/games/art/talk.ts.
- `docs/games/talk/art-mixer.md` — **Змішувач Кольорів — розмова з дитиною**: Гра art:mixer; рівнів — 62, блоків по 5 — 13. Джерело: game/src/games/art/talk.ts.
- `docs/games/talk/astronomy-constellations.md` — **Космічний Навігатор — розмова з дитиною**: Гра astronomy:constellations; рівнів — 250, блоків по 5 — 50. Джерело: game/src/games/astronomy/talk.ts.
- `docs/games/talk/astronomy-planets.md` — **Парад Планет — розмова з дитиною**: Гра astronomy:planets; рівнів — 37, блоків по 5 — 8. Джерело: game/src/games/astronomy/talk.ts.
- `docs/games/talk/ecology-recycling.md` — **Еко-патруль — розмова з дитиною**: Гра ecology:recycling; вільна гра без рівнів. Джерело: game/src/games/ecology/talk.ts.
- `docs/games/talk/ecology-why.md` — **Чому так? — розмова з дитиною**: Гра ecology:why; рівнів — 62, блоків по 5 — 13. Джерело: game/src/games/ecology/talk.ts.
- `docs/games/talk/geography-biomes.md` — **Тварини і Природні Зони — розмова з дитиною**: Гра geography:biomes; рівнів — 61, блоків по 5 — 13. Джерело: game/src/games/geography/talk.ts.
- `docs/games/talk/geography-capitals.md` — **Столиці — розмова з дитиною**: Гра geography:capitals; рівнів — 62, блоків по 5 — 13. Джерело: game/src/games/geography/talk.ts.
- `docs/games/talk/geography-continents.md` — **Склади Карту — розмова з дитиною**: Гра geography:continents; рівнів — 62, блоків по 5 — 13. Джерело: game/src/games/geography/talk.ts.
- `docs/games/talk/geography-flags.md` — **Вгадай Прапор — розмова з дитиною**: Гра geography:flags; рівнів — 262, блоків по 5 — 53. Джерело: game/src/games/geography/talk.ts.
- `docs/games/talk/geography-oceans.md` — **Водойми — розмова з дитиною**: Гра geography:oceans; рівнів — 250, блоків по 5 — 50. Джерело: game/src/games/geography/talk.ts.
- `docs/games/talk/history-dinosaurs.md` — **Динозаври — розмова з дитиною**: Гра history:dinosaurs; вільна гра без рівнів. Джерело: game/src/games/history/talk.ts.
- `docs/games/talk/history-epochs.md` — **Часова Машина — розмова з дитиною**: Гра history:epochs; вільна гра без рівнів. Джерело: game/src/games/history/talk.ts.
- `docs/games/talk/history-home_figures.md` — **Видатні Постаті Країни — розмова з дитиною**: Гра history:homefigures; рівнів — 96, блоків по 5 — 20. Джерело: game/src/games/history/talk.ts.
- `docs/games/talk/history-home_inventions.md` — **Видатні Винаходи Країни — розмова з дитиною**: Гра history:homeinventions; рівнів — 88, блоків по 5 — 18. Джерело: game/src/games/history/talk.ts.
- `docs/games/talk/history-inventions.md` — **Видатні Винаходи Світу — розмова з дитиною**: Гра history:inventions; рівнів — 143, блоків по 5 — 29. Джерело: game/src/games/history/talk.ts.
- `docs/games/talk/history-world_figures.md` — **Видатні Постаті Світу — розмова з дитиною**: Гра history:worldfigures; рівнів — 196, блоків по 5 — 40. Джерело: game/src/games/history/talk.ts.
- `docs/games/talk/language-alphabet.md` — **Абетка — розмова з дитиною**: Гра language:alphabet; рівнів — 62, блоків по 5 — 13. Джерело: game/src/games/language/talk.ts.
- `docs/games/talk/language-bubbles.md` — **Лопни Бульбашку — розмова з дитиною**: Гра language:bubbles; рівнів — 62, блоків по 5 — 13. Джерело: game/src/games/language/talk.ts.
- `docs/games/talk/language-chain.md` — **Ланцюжок Слів — розмова з дитиною**: Гра language:chain; рівнів — 62, блоків по 5 — 13. Джерело: game/src/games/language/talk.ts.
- `docs/games/talk/language-en_alphabet.md` — **Alphabet — розмова з дитиною**: Гра language:enalphabet; рівнів — 62, блоків по 5 — 13. Джерело: game/src/games/language/talk.ts.
- `docs/games/talk/language-en_bubbles.md` — **Bubble Pop — розмова з дитиною**: Гра language:enbubbles; рівнів — 62, блоків по 5 — 13. Джерело: game/src/games/language/talk.ts.
- `docs/games/talk/language-en_chain.md` — **Word Chain — розмова з дитиною**: Гра language:enchain; рівнів — 62, блоків по 5 — 13. Джерело: game/src/games/language/talk.ts.
- `docs/games/talk/language-en_rhymes.md` — **Rhyme Matcher — розмова з дитиною**: Гра language:enrhymes; рівнів — 62, блоків по 5 — 13. Джерело: game/src/games/language/talk.ts.
- `docs/games/talk/language-en_sentences.md` — **Sentence Builder — розмова з дитиною**: Гра language:ensentences; рівнів — 62, блоків по 5 — 13. Джерело: game/src/games/language/talk.ts.
- `docs/games/talk/language-en_wordsearch.md` — **Word Search — розмова з дитиною**: Гра language:enwordsearch; рівнів — 62, блоків по 5 — 13. Джерело: game/src/games/language/talk.ts.
- `docs/games/talk/language-pl_alphabet.md` — **Alfabet — розмова з дитиною**: Гра language:plalphabet; рівнів — 62, блоків по 5 — 13. Джерело: game/src/games/language/talk.ts.
- `docs/games/talk/language-pl_bubbles.md` — **Bańki mydlane — розмова з дитиною**: Гра language:plbubbles; рівнів — 62, блоків по 5 — 13. Джерело: game/src/games/language/talk.ts.
- `docs/games/talk/language-pl_chain.md` — **Łańcuszek słów — розмова з дитиною**: Гра language:plchain; рівнів — 62, блоків по 5 — 13. Джерело: game/src/games/language/talk.ts.
- `docs/games/talk/language-pl_reading.md` — **Czytajek — розмова з дитиною**: Гра language:plreading; рівнів — 172, блоків по 5 — 35. Джерело: game/src/games/language/talk.ts.
- `docs/games/talk/language-pl_rhymes.md` — **Szukamy rymów — розмова з дитиною**: Гра language:plrhymes; рівнів — 62, блоків по 5 — 13. Джерело: game/src/games/language/talk.ts.
- `docs/games/talk/language-pl_sentences.md` — **Budujemy zdania — розмова з дитиною**: Гра language:plsentences; рівнів — 62, блоків по 5 — 13. Джерело: game/src/games/language/talk.ts.
- `docs/games/talk/language-pl_wordsearch.md` — **Szukanie słów — розмова з дитиною**: Гра language:plwordsearch; рівнів — 62, блоків по 5 — 13. Джерело: game/src/games/language/talk.ts.
- `docs/games/talk/language-reading.md` — **Читайко — розмова з дитиною**: Гра language:reading; рівнів — 172, блоків по 5 — 35. Джерело: game/src/games/language/talk.ts.
- `docs/games/talk/language-rhymes.md` — **Шукач Рим — розмова з дитиною**: Гра language:rhymes; рівнів — 62, блоків по 5 — 13. Джерело: game/src/games/language/talk.ts.
- `docs/games/talk/language-sentences.md` — **Будівельник Речень — розмова з дитиною**: Гра language:sentences; рівнів — 62, блоків по 5 — 13. Джерело: game/src/games/language/talk.ts.
- `docs/games/talk/language-wordsearch.md` — **Пошук слів — розмова з дитиною**: Гра language:wordsearch; рівнів — 62, блоків по 5 — 13. Джерело: game/src/games/language/talk.ts.
- `docs/games/talk/logic-clock.md` — **Котра година? — розмова з дитиною**: Гра logic:clock; рівнів — 62, блоків по 5 — 13. Джерело: game/src/games/logic/talk.ts.
- `docs/games/talk/logic-mirror.md` — **Дзеркало — розмова з дитиною**: Гра logic:mirror; рівнів — 12, блоків по 5 — 3. Джерело: game/src/games/logic/talk.ts.
- `docs/games/talk/logic-patterns.md` — **Ритм і Візерунки — розмова з дитиною**: Гра logic:patterns; рівнів — 12, блоків по 5 — 3. Джерело: game/src/games/logic/talk.ts.
- `docs/games/talk/logic-riddles.md` — **Логічні Задачі — розмова з дитиною**: Гра logic:riddles; рівнів — 62, блоків по 5 — 13. Джерело: game/src/games/logic/talk.ts.
- `docs/games/talk/logic-shadows.md` — **Тіньове Лото — розмова з дитиною**: Гра logic:shadows; рівнів — 12, блоків по 5 — 3. Джерело: game/src/games/logic/talk.ts.
- `docs/games/talk/math-add.md` — **Додавання — розмова з дитиною**: Гра math:add; рівнів — 250, блоків по 5 — 50. Джерело: game/src/games/math/talk.ts.
- `docs/games/talk/math-balance.md` — **Математичні Ваги — розмова з дитиною**: Гра math:balance; рівнів — 300, блоків по 5 — 60. Джерело: game/src/games/math/talk.ts.
- `docs/games/talk/math-compare.md` — **Більше, менше, дорівнює — розмова з дитиною**: Гра math:compare; рівнів — 125, блоків по 5 — 25. Джерело: game/src/games/math/talk.ts.
- `docs/games/talk/math-div.md` — **Ділення — розмова з дитиною**: Гра math:div; рівнів — 147, блоків по 5 — 30. Джерело: game/src/games/math/talk.ts.
- `docs/games/talk/math-fractions.md` — **Смачні Дроби — розмова з дитиною**: Гра math:fractions; рівнів — 150, блоків по 5 — 30. Джерело: game/src/games/math/talk.ts.
- `docs/games/talk/math-geometry.md` — **Геометричний Конструктор — розмова з дитиною**: Гра math:geometry; рівнів — 250, блоків по 5 — 50. Джерело: game/src/games/math/talk.ts.
- `docs/games/talk/math-maze.md` — **Числовий Лабіринт — розмова з дитиною**: Гра math:maze; рівнів — 250, блоків по 5 — 50. Джерело: game/src/games/math/talk.ts.
- `docs/games/talk/math-mixed.md` — **Усний Рахунок — розмова з дитиною**: Гра math:mixed; рівнів — 300, блоків по 5 — 60. Джерело: game/src/games/math/talk.ts.
- `docs/games/talk/math-mul.md` — **Множення — розмова з дитиною**: Гра math:mul; рівнів — 147, блоків по 5 — 30. Джерело: game/src/games/math/talk.ts.
- `docs/games/talk/math-shop.md` — **Магазин — розмова з дитиною**: Гра math:shop; рівнів — 75, блоків по 5 — 15. Джерело: game/src/games/math/talk.ts.
- `docs/games/talk/math-star_path.md` — **Зоряна Стежка — розмова з дитиною**: Гра math:starpath; рівнів — 250, блоків по 5 — 50. Джерело: game/src/games/math/talk.ts.
- `docs/games/talk/math-sub.md` — **Віднімання — розмова з дитиною**: Гра math:sub; рівнів — 250, блоків по 5 — 50. Джерело: game/src/games/math/talk.ts.
- `docs/games/talk/math-word_problems.md` — **Задачі — розмова з дитиною**: Гра math:wordproblems; рівнів — 62, блоків по 5 — 13. Джерело: game/src/games/math/talk.ts.
- `docs/games/talk/nature-seasons.md` — **Пори року і місяці — розмова з дитиною**: Гра nature:seasons; рівнів — 12, блоків по 5 — 3. Джерело: game/src/games/nature/talk.ts.
- `docs/legal/README.md` — **Юридичні документи**: Внутрішні документи, які вимагає закон. Публічні тексти (політика, умови) — website/src/legal/<мова>/.
- `docs/legal/data-retention-policy.md` — **Children's data retention policy (COPPA, 16 CFR § 312.10)**: Draft — in force once adopted by the operator. Adopted on: · by: · next review: (at least once a year).
- `docs/legal/how-to-adopt.md` — **Як «підписати» документи**: Нікуди нічого надсилати чи реєструвати не треба. Закон США про дитячі дані (COPPA) вимагає, щоб у Pulsar Kids були два письмові документи, які…
- `docs/legal/information-security-program.md` — **Information security program for children's data (COPPA, 16 CFR § 312.8(b))**: Draft — in force once adopted by the operator. Adopted on: · by: · next review: (at least once a year).
- `docs/testing/README.md` — **Тестування Pulsar Kids**: Усе про те, як ми перевіряємо застосунок: що перевіряє кожен рівень, як його запустити, коли запускати і які скіли QA для цього є.
- `docs/testing/business-specs-and-code.md` — **Перевірки: бізнес-специфікації, архітектура, мутації**: Навіщо: вимоги бізнесу мають перевірятися не тестами, які той самий агент дописав під власний код, а окремим документом, який власник погодив…
- `docs/testing/research-tools.md` — **Дослідження: інструменти й скіли для перевірки розкладки (2026-12-11)**: Питання власника: чи є готові інструменти або скіли, які перевіряють, що сторінка правильно виглядає на різних екранах і що елементи (поля, кнопки)…
- `docs/testing/ui-layout.md` — **Розкладка на телефонах, планшеті й десктопах**: Перевірка, що сторінки для батьків і відвідувачів не «їдуть» на різних екранах і в різних браузерах. Порядок дій для Claude — скіл qa-ui-layout;…


# Карта документації


## 📄 docs/README.md

### docs — документація Pulsar Kids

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

#### Скіли — по рівнях

| Рівень | Де | Що |
| --- | --- | --- |
| 1. Загальні | `WonderKids/.agents/skills/` (+ ярлики в `WonderKids/.claude/skills/`) | Сторонні скіли для всіх проєктів: SEO, тексти, екрани, вимірювання, Stripe, React |
| 2. Pulsar Kids | `pulsar-kids/.claude/skills/` (у git) | `game-task-pack`, `game-implementation`, `architecture-docs`, `pulsar-ui-rules`, `inbox-processor`, `pulsar-voice`; тестування — `qa-*` (`testing/README.md`) |
| 2. Маркетинг | `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/` | Соцмережі, пости, картинки, відео, реклама Meta |

Щоб кожну сесію Claude Code бачила всі рівні, `../scripts/skills-sync.sh` (SessionStart hook) робить ярлики на скіли проєктів у `WonderKids/.claude/skills/` і `.kiro/skills/`. Справжня папка скіла — одна. Куди класти новий скіл — `WonderKids/.claude/skills/README.md`.

Секрети (`.aws/`, `.secrets/`, `.gcloud/`) лежать у `WonderKids/`, поза репозиторієм, і сюди не потрапляють.


# Продукт і бізнес


## 📄 docs/product/00-business-overview.md

### Pulsar Kids — бізнес-документ

**Дата:** 28.10.2026 · **Статус:** v1, зведено з чинних документів і рішень власника; чекає на вичитку власником.
**Що це:** один документ про те, хто ми, що робимо, для кого, чим відрізняємося, як заробляємо, яких цілей прагнемо і як їх досягаємо. Подробиці тут не повторюються, а лише згадуються з посиланнями ([карта документів](#15-карта-документів) — у кінці).

---

#### 1. Коротко

**Pulsar Kids** ([pulsarkids.com](https://pulsarkids.com), раніше WonderKids) — навчальні ігри для дітей **4–10 років**. Діти грають у браузері телефона, планшета чи комп'ютера, встановлювати нічого не треба.

> **Pulsar Kids — навчальні ігри для дітей 4–10 років рідною мовою: помилка дає підказку, реклами немає, а скільки грати, вирішують батьки.**

| | |
|---|---|
| Продукт | 57 ігор кожною мовою, у 9 «галактиках»: математика, логіка, мова, географія, астрономія, історія, екологія, природа, мистецтво |
| Мови | Українська (оригінал), англійська, польська. Повний зміст кожною мовою, а не перекладений інтерфейс |
| Хто платить | Батьки (27–45 років, 1–3 дитини 4–10 років) |
| Ринки | Україна, Польща, США, Канада (без Квебеку). Ринки рівноцінні |
| Модель | Freemium-підписка через Stripe у вебі: безкоштовний план до 15 хв на день на сім'ю + платний план **Family**. Оплата запускається **11.11.2026** |
| Стадія | До доходу. Менше 50 батьківських акаунтів (жовтень 2026). Продукт робить і просуває одна людина |
| Головна метрика | Нові акаунти, де дитина зіграла хоча б одне завдання протягом 7 днів; для утримання — сім'ї, де дитина грає щонайменше 3 дні на тиждень |

---

#### 2. Хто ми

- **Оператор** — підприємець у Польщі (польське право, GDPR, наглядовий орган UODO). Реквізити оператора вписуються в `website/src/operator.ts`.
- **Команда** — одна людина. Власник робить продукт, код, автоматизацію й тексти. Відео з обличчям не знімає, продажів школам по телефону не робить.
- **Робочі інструменти:** Claude Code як основний помічник у коді, маркетингу й соцмережах; рушій роликів зі справжніх записів гри (`wonderkids-marketing-handoff/projects/pulsar-kids/engine`); Kling для мультяшних роликів; SMM-раннер і студія постів (`wonderkids-marketing-handoff/smm-webportal`).
- **Історія.** Проєкт починався як WonderKids («ДивоСвіт»): PRD і технічні специфікації v1–v6 від 1–7 жовтня 2026 лежать у `docs/product/archive/`. Потім продукт перейменовано в Pulsar Kids. З 26.10.2026 сайт, гра й API працюють на власному сервері AWS (до того — на Vercel).

---

#### 3. Яку проблему ми вирішуємо

Дитина 4–10 років однаково проводить час із телефоном чи планшетом. Батьки хочуть, щоб цей час був корисним, але натрапляють на те саме:

| Проблема батьків | Як це виглядає в житті |
|---|---|
| **Провина за екранний час** | «Дав телефон, щоб приготувати вечерю, і почуваюся поганим батьком» |
| **Сварки, коли треба закінчити** | Гра не має кінця, а «досить, вимикай» закінчується сльозами |
| **Ігри, що тиснуть покупками й рекламою** | Безкоштовні ігри випрошують монетки, показують рекламу, затягують |
| **Покарання за помилку** | Червоний хрестик, «програв», таймер: дитина засмучується й кидає |
| **Мало якісного рідною мовою** | Особливо українською й польською: зміст переважно англійською або перекладений абияк |
| **Страх за дані дитини** | Трекери, реклама, збір даних у дитячих застосунках |

Батьки купують **спокій**: гру, яку не соромно дати дитині, яка вчить, сама м'яко закінчується і в якій дитина не плаче через помилку.

---

#### 4. Що надає сервіс

##### 4.1. Для дитини

- **57 коротких навчальних ігор у 9 галактиках.** Математика (додавання, віднімання, множення, ділення, усний рахунок, дроби, ваги, геометрія, магазин із грошима, задачі, лабіринт), логіка (візерунки, тіні, дзеркало, загадки, годинник), мова (звуки, склади, правопис, рими, пошук слів), географія (усі прапори світу, материки, природні зони, океани, столиці, часові пояси), астрономія (парад планет, сузір'я), історія (динозаври, машина часу, видатні люди й винаходи світу, України й Польщі), екологія (сортування сміття, «Чому так?»), природа (пори року), мистецтво (змішувач кольорів, кольори). Повний перелік — `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/pulsar-social/games.md`.
- **Шлях у кожній грі**, де кожна наступна сходинка трохи складніша, з повторенням вивченого (інтервальне повторення).
- **Нуль агресії (zero-aggression)** закладено в рушій гри: немає програшу, видимих таймерів і слова «неправильно». Після помилок з'являється підказка, і вона стає дедалі конкретнішою, а пропущене завдання повертається ще раз наприкінці рівня.
- **Голос:** завдання, підказки й факти читаються вголос (Google TTS трьома мовами). Голос може говорити іншою мовою, ніж екран, наприклад для вивчення англійської.
- **«Мій світ»:** за навчання дитина отримує артефакти й ключі знань, будує власну планету і подорожує Сонячною системою від Нептуна до Сонця. Сімейні цілі в реальному житті ставлять батьки.
- **Теми оформлення** (власні, без чужих брендів: «Кубики», «Блоковий світ», «Крижана казка», «Весела ферма» та інші).

##### 4.2. Для батьків

- **Кабінет батьків** (`parents.pulsarkids.com`): кілька дітей в одному акаунті, прогрес кожної дитини, мови гри, голосу й кабінету, ігри, які можна сховати.
- **Час задають батьки:** тривалість сеансу, перерва, денний ліміт. Час рахує сервер, а не пристрій. Дитина бачить, як пересипається пісковий годинник, а не відлік, і гра закінчується м'яко, не посеред рівня.
- **Без реклами і без сторонніх трекерів** у грі дитини. Дані родини можна вивантажити або видалити з кабінету.
- **Вхід:** батьки — через Auth0 (пошта), дитина — нікнейм і PIN.

##### 4.3. Для тих, хто ще не вирішив

- **Гра — лише після реєстрації** (з 24.11.2026 пробної гри без акаунта немає). На сайті — одна кнопка «Почати безкоштовно» (з 2026-12-05, угорі й унизу головної): реєстрація безкоштовна, картка не потрібна. Старі посилання `/try` ведуть на реєстрацію і зберігають джерело.
- **Сайт трьома мовами** з окремою сторінкою на кожну гру (реальні завдання й кнопка, що відкриває саме цю гру), FAQ, сторінкою цін, політикою конфіденційності й умовами.

##### 4.4. Для власника

- **Адмінка:** акаунти й активність, звернення з сайту, власні посилання `?l=` з воронкою (перехід → реєстрація → акаунт), офери й промокоди Stripe, звіти, налаштування (платний режим, голоси, доступність ігор і мов за країнами).
- **SMM Webportal і раннер** (локально): ресурси за регіонами, таймлайн, студія постів (Claude складає план поста, а після підтвердження робить картинку чи відео), денний звіт.

---

#### 5. Для кого

##### 5.1. Цільова аудиторія

- **Хто платить і вирішує:** мама або тато 27–45 років, 1–3 дитини 4–10 років. Уся реклама, сайт і листи звертаються лише до дорослих.
- **Що кажуть:** «Хочу, щоб час у телефоні був корисним».
- **Що болить насправді:** провина за екранний час, сварки під час «досить», ігри з рекламою й покупками.

##### 5.2. Ринки (рішення власника 27.10.2026: рівноцінні)

| Ринок | Мова | Головне повідомлення | Особливість |
|---|---|---|---|
| 🇺🇦 Україна | uk | «Гра українською, де помилка — це підказка, а час задаєте ви» | Мало якісного українською; найнижча ціна |
| 🇵🇱 Польща | pl | «Gry edukacyjne po polsku — bez reklam, a błąd to podpowiedź» | Перший ринок для реклами; потрібна вичитка носієм |
| 🇺🇸 США | en-US | «Learning games for ages 4–10. No ads, and mistakes turn into hints» | Великий вибір і безкоштовні конкуренти; ніша homeschool |
| 🇨🇦 Канада | en-CA | «Learning games for JK to Grade 4. No ads…» | Без Квебеку (французької немає) |

##### 5.3. Кого свідомо не таргетуємо

Вчителів і школи, українську діаспору окремими кампаніями, Німеччину й Чехію (немає мов), Квебек. Місце ринків і аудиторій перевіряємо за даними, а не за припущеннями.

---

#### 6. Чим ми відрізняємося

Pulsar Kids працює в переповненій категорії «навчальні ігри для дітей». Окремо кожна риса не унікальна, а **разом вони трапляються рідко**:

| Відмінність | Чому це важливо батькам | Що можна довести |
|---|---|---|
| **Помилка дає підказку** | Дитина не плаче й не кидає | Видно за перші 30 секунд гри |
| **Час задають батьки, і гра закінчується м'яко** | Немає сварок «вимикай» | Кабінет батьків, пісковий годинник |
| **Повний зміст рідною мовою** | Українська й польська — не переклад, а власні тексти й факти | Мови в грі, сторінки ігор |
| **Без реклами й покупок у грі дитини** | Дитину не тиснуть | Гра |
| **Без сторонніх трекерів** | Дані дитини не йдуть рекламникам (COPPA, GDPR) | Політика конфіденційності, тести коду |
| **Безкоштовна реєстрація без картки** | Почати можна без оплати | `/parents/parent-login?signup=1` |
| **Браузер, без встановлення** | Працює на будь-якому пристрої; оплата без комісії магазинів застосунків | — |

**Альтернативи, з якими порівнюють батьки:** Khan Academy Kids (безкоштовний), ABCmouse, Lingokids, Prodigy, YouTube. Конкурентів за назвою в маркетингу не згадуємо.

---

#### 7. Функціонал: як це влаштовано

| Частина | Адреса | Що робить |
|---|---|---|
| Сайт | `pulsarkids.com`, `/en/`, `/pl/` | Лендинг, сторінка кожної гри, ціни, FAQ, правові тексти, форма «Написати листа». Статичний HTML, щоб пошуковики й ШІ-асистенти бачили зміст |
| Дитячий портал | `play.pulsarkids.com` | Хаб галактик, ігри, «Мій світ»; `/try` веде на реєстрацію батьків |
| Кабінет батьків | `parents.pulsarkids.com` | Діти, прогрес, час, мови, підписка, дані родини |
| API | `api.pulsarkids.com` | Java 21 / Spring Boot, PostgreSQL. Прогрес, час гри, оплата, посилання, звернення |
| Адмінка | `parents.…/admin` | Інструменти власника (розд. 4.4) |

**Технології** (коротко; докладно — `CLAUDE.md`, `docs/architecture/game-code-implementation/game-architecture.md`, `docs/env-aws-prod/infra-aws.md`): гра на React 18 + TypeScript (Vite), сайт без фреймворка, бекенд на Java 21 (Spring Boot, Hibernate), PostgreSQL 18. Усе працює на одному сервері AWS EC2 у Стокгольмі. Зовнішні сервіси: Auth0 (вхід батьків), Stripe (оплата), Resend (листи), Google Cloud TTS (голос), GA4 і Vercel Web Analytics (анонімна статистика), Meta Pixel — лише на сайті і лише зі згоди.

**Принцип побудови ігор:** «предмет — це плагін, гра — це дані». Усі ігри грають на спільних шаблонах, тож нова гра — це зміст, а не новий застосунок. Тексти лежать у файлах кожної мови, і кожна мова розповідає власні факти (Говерла / Rysy / Mont Blanc).

---

#### 8. Бізнес-модель і ціни

##### 8.1. Модель

Freemium-підписка, оплата в вебі через Stripe, без магазинів застосунків і їхньої комісії. Безкоштовний план приводить сім'ї й рекомендації, а платна підписка Family знімає 15-хвилинну межу. Контроль часу батьків є в **обох** планах, тому слова «безлімітно» в маркетингу немає.

##### 8.2. Плани (з переходом на чотири плани, рішення власника 29.11.2026)

| | Безкоштовний | Базовий | Сімейний | Максимальний |
|---|---|---|---|---|
| Ціна | 0 назавжди | підписка | підписка | 0, дає лише власник |
| Ігри | ті, що відкрив власник (на старті всі) | усі | усі | усі |
| Діти | 1 | 1 | 3, далі доплатою | без обмежень |
| Час гри | 15 хв на день | 15 хв на день | задають батьки | задають батьки |
| Сімейні цілі, прогрес і помилки, усі теми, початковий рівень | — | — | ✅ | ✅ |
| Пробний період | — | — | 7 днів (у Stripe) | — |

Що відкриває кожен план, власник змінює в адмінці (`/admin/settings/plans`). Безкоштовний отримує кожен під час реєстрації та після скасування платного. Базовий: 49 ₴ / 490 ₴, 11,99 zł / 119,99 zł, $2.99 / $29.99, €2.99 / €29.99, CA$3.99 / CA$39.99 на місяць / рік. Засновники й коди «безкоштовно назавжди» — Максимальний.

**До 10.11.2026 включно** вся гра безкоштовна: реєстрація й гра без оплати.

##### 8.3. Ціни (орієнтир; чинні ціни — у Stripe)

| Регіон | Місяць | Рік | +1 дитина, міс. / рік |
|---|---|---|---|
| Україна | 99 ₴ | 699 ₴ | +19 ₴ / +139 ₴ |
| Польща | 24,99 zł | 179,99 zł | +3,99 zł / +34,99 zł |
| США | $8.99 | $59.99 | +$1.49 / +$14.99 |
| Канада | CA$8.99 | CA$59.99 | +CA$1.99 / +CA$19.99 |
| ЄС | €9.99 | €59.99 | +€1.49 / +€14.99 |

Ціни змінено 2026-11-24 за аналізом ринку: на 15–25 % нижче медіани аналогів у кожному регіоні (док воронки, розділ «Ціни: ринок і рекомендація»). Річний план показується першим. Україна має найнижчу ціну. Місячний план — перший місяць −30 %. Акаунти, створені до першого ввімкнення оплати, — «засновники»: безкоштовно назавжди, без лімітів. Для тих, хто скасовує підписку, — утримувальний купон −70 % на 1 місяць. Назви, ціни й «що входить» живуть у Stripe, а не в коді (`docs/architecture/api-code-implementation/billing.md`).

##### 8.3а. Сезонні акції: Black Friday (рішення власника 26.11.2026)

Щоб сказати «знижки до 50 %» і не втратити маржу на поновленнях, знижка діє **лише на перший розрахунковий період**, далі — звичайна ціна. Базові ціни (Stripe, з 25.11.2026): UA 79 ₴ / 799 ₴, PL 19,99 zł / 199,99 zł, US і EU $4.99 / €4.99 і $49.99 / €49.99 на місяць / рік, CA CA$6.99 / CA$69.99.

| Період | Купон Stripe | Механіка | Перший період | Бейдж |
|---|---|---|---|---|
| Місяць | `BF_MONTH_50` | −50 %, 1 місяць (замість звичайних −30 %) | UA 39,50 ₴ · PL 9,99 zł · US/EU $2.49 / €2.49 · CA CA$3.49 | −50 % |
| Рік | `BF_YEAR_35` | −35 % на перший рік | UA 519,35 ₴ · PL 129,99 zł · US/EU $32.49 / €32.49 · CA CA$45.49 | −46 % проти 12 місяців (UA −45 %) |

Стрічка на сайті й у вікні планів каже «Знижки до 50 %» (найбільша знижка; власник може вписати своє число). Basic лишається безкоштовним. Вмикає, вимикає й планує акцію власник в адмінці, без коду: `docs/architecture/showcase-themes-and-offers.md`. Закреслену ціну в ЄС і Польщі (Omnibus: найнижча за 30 днів) має перевірити юрист.

##### 8.4. Юніт-економіка

Поки невідома: оплати ще не було, утримання не виміряне. Орієнтир (04 §6): при річному плані $59.99 і утриманні 60 % на другий рік сім'я в США приносить ≈ $95 за два роки. Реклама має сенс, коли платна сім'я коштує менше третини цього. Тому реклама зараз — це вимірювання, а не масштабування.

---

#### 9. Цілі

##### 9.1. Що ми хочемо довести за 12 місяців (04 §1)

1. **Сім'ї повертаються без нагадувань** — продукт утримує.
2. **Нові сім'ї приходять з пошуку й від інших сімей**, а не лише з реклами.

Якщо припущення справдяться (це ланцюжок припущень, а не прогноз): 3–6 тис. батьківських акаунтів, 800–1500 сімей, що грають щотижня, 40–120 платних підписок, пошук дає понад половину нових акаунтів. Дохід у перший рік — перевірка ціни, а не мета.

##### 9.2. Перші три місяці (12.10.2026 – 3.01.2027, `01`)

Три відповіді: чи повертаються сім'ї (частка, де дитина грає на 2-му тижні); який канал дає сім'ї, що грають, і скільки коштує одна така сім'я в кожній країні; чи запрошують сім'ї одна одну.

| Показник | Зараз | Через 3 місяці (орієнтир) |
|---|---|---|
| Батьківські акаунти | до 50 | 400–700 |
| Пробні ігри на місяць | — | орієнтир недійсний: пробну гру вимкнено 24.11.2026 |
| Дитина пройшла рівень у першу добу | невідомо | 60 % акаунтів |
| Сім'я грає на другому тижні | невідомо | 35 % |

##### 9.3. Соцмережі, 90 днів від 3.11.2026 (05 §8.2)

| Метрика | День 30 | День 60 | День 90 |
|---|---|---|---|
| Пробних ігор з органіки на тиждень (недійсно: вимкнено 24.11.2026) | — | — | — |
| Нових акаунтів на тиждень | 15 | 40 | 80 |
| Частка акаунтів, де дитина грає | 50 % | 60 % | 60 % |
| Підписники FB + IG + Threads | 300 | 800 | 1 500 |
| Ціна акаунта з реклами, PL | ≤ 8 € | ≤ 6 € | ≤ 5 € |

##### 9.4. Як міряємо

Воронка в нашій власній базі: переходи за `?l=` → реєстрація → акаунт → дитина грає. Також Search Console, GA4 (без даних, що ідентифікують людину) і Stripe. Щотижня 20 хвилин на п'ять чисел, щомісяця вирішуємо, що вимкнути.

---

#### 10. Як ми це реалізуємо

##### 10.1. Продукт

- Нові ігри й рівні — як зміст на спільних шаблонах (скіли `game-task-pack` і `game-implementation`).
- Кожна гра автоматично отримує сторінку на сайті трьома мовами (пошуковий трафік без реклами).
- Вичитка польських і англійських текстів носієм — найдешевша маркетингова витрата (`TODO.md` §2).
- Далі: листи батькам (вітальний, тижневий звіт), «поділитися досягненням», запрошення другої сім'ї (`02`).

##### 10.2. Маркетинг і канали

| Канал | Роль | Стан |
|---|---|---|
| **Пошук (SEO, ШІ-асистенти)** | Головний накопичувальний канал: сторінки ігор, FAQ, llms.txt | Сторінки ігор є; Search Console підключено |
| **Facebook** (3 сторінки: UA, PL, EN) | Дім бренду, рілси, ретаргетинг | Працює; єдина автоматизована мережа |
| **Instagram, Threads, TikTok, YouTube** | Охоплення коротким відео, довіра, пошук YouTube | Окремий акаунт на мову в кожній мережі (рішення 28.10.2026); акаунти ще створюються, ці мережі поки не автоматизовані |
| **Facebook-групи батьків** | Найдешевший вхід до батьків | Лише вручну, з користю, за правилами груп |
| **Батьки-блогери** | Довіра | Безкоштовний Family за чесний огляд |
| **Реклама Meta** | Вимірювання й посилення того, що спрацювало | Старт 3.11.2026: Польща + США/Канада, 10–20 € на день; стеля 650 € на місяць |
| **Google, пошук** | З 6-го тижня | Заплановано |

**Що кажемо:** показ гри — це контент, а не реклама. Прямий заклик «зареєструйтеся / купіть» — не більше 1 допису з 10. Головне повідомлення завжди про навчання дитини. Помилка-підказка й контроль часу — це доказ, а не зачіпка.

##### 10.3. Операції й автоматизація

- **SMM Webportal** — сайт, раннер і студія постів (`wonderkids-marketing-handoff/smm-webportal`): Claude пише чернетки за брифом бренду, власник підтверджує, раннер публікує й відповідає на прості коментарі, щоранку звіт. База знань соцмереж — `wonderkids-marketing-handoff/.claude/skills/` (мережа → ринок → формат).
- **Рушій роликів** (`wonderkids-marketing-handoff/projects/pulsar-kids/engine`): ролики й картинки зі справжніх записів гри, голос і музика ElevenLabs.
- **Мультяшні ролики** (рішення 12.11.2026): стилізовані 3D-персонажі й сцени, згенеровані в Kling (`wonderkids-marketing-handoff/projects/pulsar-kids/marketing-handoff/video-kit/`). Без фотореалістичних людей; позначку ШІ не ставимо, бо закон і платформи вимагають її лише для реалістичного контенту.
- **Рекламу змінює лише людина.** Автоматика тільки читає й радить.
- **Час власника на маркетинг:** 40–60 хв на день у перший місяць, далі 20–30.

---

#### 11. Принципи, що не обговорюються

1. **Діти в безпеці.** Жодних сторонніх трекерів і реклами в грі дитини. Обличчя дітей не показуємо ніколи, навіть із дозволу. Реклама й контент — лише для батьків (COPPA, GDPR).
2. **Нуль агресії.** Немає програшу, таймера, «неправильно». Час закінчується м'яко.
3. **Гра не нянька.** Ніколи «займіть дитину», «сама проситиме». Говоримо про навчання й контроль батьків.
4. **Чесність.** Кожне число й твердження правдиве на сайті тією ж мовою (57 ігор). Ніяких вигаданих відгуків, нагород, «науково доведено», «безлімітно».
5. **Жодних чужих брендів** (назв, логотипів, персонажів) у грі, темах і маркетингу.
6. **Кожна мова — для свого читача**, а не переклад. Українська — оригінал.
7. **Про Pulsar Kids — у третій особі.** «Ми» — лише у відповідях на коментарі.

---

#### 12. Поточний стан (28.10.2026)

| Що є | Чого бракує |
|---|---|
| 57 ігор, 9 галактик, три мови | Даних про утримання (менше 50 акаунтів) |
| Кабінет батьків, контроль часу на сервері | Листів батькам і механіки запрошень |
| Сайт зі сторінками ігор, FAQ, правовими текстами | Реквізитів оператора на сайті; вичитки юристом |
| Оплата Stripe (тестовий режим), каталог планів, адмінка оферів | Активації live-акаунта Stripe і бойових ключів |
| Власна воронка `?l=`, 40+ кодів посилань для всіх мереж | Акаунтів в Instagram, Threads, TikTok, YouTube |
| 3 сторінки Facebook, тестові кампанії (Польща, Техас) | Вичитки польських і англійських текстів носієм |
| Сервер AWS, резервні копії, моніторинг | Переносу даних і сервісів ближче до ЄС (частина ще в США) |

---

#### 13. Найближчі кроки

| Коли | Що |
|---|---|
| до 2.11.2026 | Акаунти Instagram, Threads, TikTok, YouTube (по одному на мову); список груп батьків |
| 3.11.2026 | Старт реклами (Польща + США/Канада) і регулярних дописів у Facebook |
| **11.11.2026** | **Запуск оплати**: безкоштовний план 15 хв на день на сім'ю + Family |
| 17.11.2026 | Увімкнути TikTok і YouTube Shorts; посилення найкращих дописів рекламою |
| до 20.11.2026 | Заявка на аудит YouTube API |
| 28.11.2026 | Перший великий огляд: які рубрики, канали й ринки дають реєстрації |
| грудень 2026 | Адвент-календар «24 завдання до свят»; перше довге відео YouTube (спільна робота з Claude) |
| 3.01.2027 | Підсумок трьох місяців і план на квартал |

Повний календар — `wonderkids-marketing-handoff/projects/pulsar-kids/docs/strategy/05-smm-strategy.md` §13 і `01` §8.

---

#### 14. Ризики

| Ризик | Що робимо |
|---|---|
| Продукт не утримує сім'ї | Спершу міряємо утримання, потім вкладаємо в залучення; стеля реклами 650 €/міс., доки на 2-му тижні не повертається ≥ 30 % сімей |
| Реклама не окупається | Реклама — для вимірювання; накопичувальні канали (пошук, рекомендації) — головні |
| Одна людина — вузьке місце | Автоматизація (раннер, студія, рушій), підтвердження замість ручної роботи |
| Помилки в польських і англійських текстах | Вичитка носієм до просування цих ринків |
| Юридичне: дані дітей, GDPR, ПДВ у ЄС | Тексти за кодом, перевірка юристом, DPA з сервісами, перенос даних до ЄС |
| Блокування сторінок за спам у групах | Лише вручну, з користю, за правилами, не частіше ніж раз на 3 тижні в групі |
| Залежність від одного сервера | Щоночі резервні копії, моніторинг CloudWatch |

---

#### 15. Карта документів

| Тема | Документ |
|---|---|
| Позиціювання, аудиторія, ціни, юніт-економіка | `wonderkids-marketing-handoff/projects/pulsar-kids/docs/strategy/04-positioning-and-pricing.md` |
| Маркетингова стратегія на 3 місяці, бюджет | `wonderkids-marketing-handoff/projects/pulsar-kids/docs/strategy/01-marketing-strategy.md` |
| Ріст без реклами (SEO, рекомендації, листи) | `wonderkids-marketing-handoff/projects/pulsar-kids/docs/strategy/02-growth-plan-no-ads.md` |
| Соцмережі, реклама, автоматизація | `wonderkids-marketing-handoff/projects/pulsar-kids/docs/strategy/05-smm-strategy.md` |
| Як робити пости в кожній мережі й на кожному ринку | `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/pulsar-social/README.md` |
| Реклама в Meta й атрибуція | `wonderkids-marketing-handoff/projects/pulsar-kids/docs/strategy/06-meta-ads.md`, `CLAUDE.md` → «Where accounts come from» |
| Пошукова реклама Google | `wonderkids-marketing-handoff/projects/pulsar-kids/docs/strategy/07-google-search-ads.md` |
| Білінг і Stripe | `docs/product/Специфікація_ Paywall, Прайсинг, Stripe Native & Java Backend.md`, `docs/architecture/api-code-implementation/billing.md` |
| Архітектура й правила коду | `CLAUDE.md`, `docs/architecture/game-code-implementation/game-architecture.md` |
| Сервер AWS | `docs/env-aws-prod/infra-aws.md` |
| Як робиться гра (для коду) | `docs/architecture/game-code-implementation/game-authoring-guide.md`, `docs/architecture/game-code-implementation/level-design.md`; описи ігор — `docs/games/implemented/` |
| Контекст для маркетингових скілів | `.agents/product-marketing.md` |
| Початкові PRD і специфікації (історія) | `docs/product/archive/` |

#### 16. Відкриті бізнес-рішення

1. Пробний період Family — з карткою чи без (зараз 7 днів у Stripe; пропозиція — зворотний пробний період, 04 §5.4).
2. Що отримують нинішні сім'ї, коли запуститься оплата.
3. Хто й коли вичитує польські й англійські тексти.
4. Юридична особа для Stripe, ПДВ у ЄС (OSS / Stripe Tax).
5. Роль наявного Instagram-акаунта, прив'язаного до реклами, у плані «три акаунти на три мови».
6. Скільки годин на тиждень власник віддає маркетингу (план росту розрахований на 8–10).


## 📄 docs/product/Специфікація_ Paywall, Прайсинг, Stripe Native & Java Backend.md

### ТЕХНІЧНА ТА ПРОДУКТОВА СПЕЦИФІКАЦІЯ: PAYWALL, ПРАЙСИНГ, STRIPE NATIVE & JAVA BACKEND

**Продукт:** Дитячий мобільний освітній додаток (4–10 років)  
**Архітектура білінгу:** Stripe-Native (Checkout, Customer Portal, Smart Retries, Coupons & Promo Codes)  
**Стек бекенду:** Java 21 / Spring Boot 3.x (`stripe-java` SDK, Spring Data JPA, PostgreSQL)  
**Автоматизація налаштувань:** Stripe CLI & Stripe MCP Server (для Claude Code / Claude Desktop)  
**Версія документа:** 4.0 (Master Production & Stripe-Native Java Architecture)  
**Мови локалізації:** Українська (`uk`), Польська (`pl`), Англійська (`en`)

---

#### 1\. ОГЛЯД СИСТЕМИ ТА ПРОДУКТОВИЙ SCOPE

##### 1.1. Ціль і призначення

Побудова надійної та мінімально витратної архітектури монетизації без написання власного білінг-движка:

1. **Дитячий ігровий клієнт (Mobile/Tablet):**  
   * Облік 15-хвилинного фріміум-ліміту без обриву поточної гри (*Graceful Session Completion*).  
   * Блокування дій після завершення рівня, тематичні модальні вікна із захищеним переходом для батьків (*Parental Gate*).  
   * Каталог тем для передплатників Family Pro — лише власні теми без чужих торгових марок, персонажів і логотипів: **«Весела ферма»**, **«Кубики»**, **«Крижана казка»** та **«Блоковий світ»**. Назви, написи й малюнки тем не повторюють зареєстрованих брендів (Peppa Pig, LEGO, Frozen, Minecraft тощо).  
2. **Батьківський кабінет (`/parent/billing`):**  
   * Вибір тарифу (Monthly/Yearly) з **14-денним безкоштовним пробним періодом** на Family Pro.  
   * **Plan Summary Modal:** прозорий розрахунок (базовий план на 2 дитини, слоти додаткових дітей, промокод, дата першого списання).  
   * Підтримка введення **Offer Code** або автозастосування через лінки `?offer=CODE`.  
   * Керування підпискою та скасування через **Stripe Customer Portal** з нативним Retention Offer (**\-70% на 3 місяці**).  
   * Червоний банер зворотного відліку при запланованому скасуванні: повний доступ до кінця сплаченого терміну, м'який перехід у Free зі збереженням 100% ігрового прогресу.  
3. **Адміністративна панель (`/admin`):**  
   * **VIP / Comped Accounts:** перемикач в 1 клік для надання 100% безкоштовного Family Pro (друзі, тестувальники, волонтери) без прив'язки банківської картки.  
   * Моніторинг передплатників, статусів та доходів у реальному часі.  
   * Генератор Checkout-посилань із вшитими промокодами.  
   * Відправка персонального email з офером конкретному користувачеві в 1 клік.  
4. **Бекенд (Java 21 / Spring Boot 3):**  
   * Легковагий шар: не реалізує математику рахунків чи ретраїв, а лише синхронізує стан за вебхуками Stripe.  
   * Офіційний `com.stripe:stripe-java` SDK.  
   * Надійна валідація підписів вебхуків (`Webhook.constructEvent`).  
   * Поштовий сервіс транзакційних листів (post-factum квитанція, лист про неуспішний платіж, підтвердження скасування).  
5. **База даних (PostgreSQL, 3NF):**  
   * Нормалізовані сутності обліку прав доступу, підписок та історії транзакцій.  
6. **Нові модулі раннього розвитку:**  
   * Базова гра «Веселий лічильник» у нескінченному режимі (*Endless Practice Loop*).

---

#### 2\. МАТРИЦЯ ТАРИФІВ ТА РЕГІОНАЛЬНИЙ ПРАЙСИНГ

##### 2.1. Структура планів

| Параметр | Безкоштовний план (Free Freemium) | Платний сімейний план (Family Pro) |
| :---- | :---- | :---- |
| **Пробний період (Trial)** | Відсутній | **14 днів безкоштовно (0.00)** з повним функціоналом |
| **Щоденний час гри** | **15 хвилин на добу** (на сім'ю) | **Без 15-хвилинного ліміту**: тривалість сеансу, перерву й денний ліміт задають батьки (контроль часу працює в обох планах) |
| **Кількість дітей у базі** | Окремого безкоштовного профілю немає: 15 хвилин на добу — спільні на всю сім'ю, скільки б дітей не було | **Платно від першої дитини; 2 дитини включено в базовий пакет** |
| **Додаткові діти (3-тя, 4-та+)** | — | **Можливість докупити додаткові слоти**; верхньої межі кількості дітей немає |
| **Доступ до контенту** | Усі модулі (без блокування тем) | Усі модулі \+ ексклюзивні власні теми (**«Весела ферма», «Кубики», «Крижана казка», «Блоковий світ»**) |
| **Батьківський контроль** | Доступний | Доступний \+ гнучке налаштування складності за віком |
| **Offer Code підтримка** | — | **Знижки 10% – 100% (Free pass)** за кодом або лінком |
| **VIP / Comped доступ** | — | **100% Free Family Pro** (активація в 1 клік з адмінки) |

&nbsp;

##### 2.2. Скоригована сітка регіональних цін

| Регіон / Країна | Код валюти | Символ | Monthly (База: 2 дитини) | Yearly (База: 2 дитини) | Add-on: \+1 дитина (Місяць) | Add-on: \+1 дитина (Рік) |
| :---- | :---- | :---- | :---- | :---- | :---- | :---- |
| **Україна (UA)** | `UAH` | `₴` | **79 ₴** *(14 днів тріал)* | **599 ₴** (-37%) | \+19 ₴ / міс | \+139 ₴ / рік |
| **Польща (PL)** | `PLN` | `zł` | **14.99 zł** *(14 днів тріал)* | **129.99 zł** (-28%) | \+3.99 zł / міс | \+34.99 zł / рік |
| **США (US / Fallback)** | `USD` | `$` | **\$6.99** *(14 днів тріал)* | **\$59.99** (-28%) | \+\$1.49 / міс | \+\$14.99 / рік |
| **Канада (CA)** | `CAD` | `CA$` | **\$8.99** *(14 днів тріал)* | **\$79.99** (-26%) | \+\$1.99 / міс | \+\$19.99 / рік |
| **Європейський Союз (EU)** | `EUR` | `€` | **€6.99** *(14 днів тріал)* | **€59.99** (-28%) | \+€1.49 / міс | \+€14.99 / рік |

&nbsp;

---

#### 3\. ФУНКЦІОНАЛЬНІ СЦЕНАРІЇ ТА UX

##### 3.1. Freemium-ліміт та Anti-Frustration UX

* **US-1.1 (Graceful Session Completion):** Якщо 15 хвилин вичерпуються під час проходження активного рівня, гра **не обривається**. Дитина спокійно закінчує крок та бачить анімацію успіху.  
* **US-1.2 (Post-Game Lock):** Після виходу в меню перевіряється залишок часу. Якщо ліміт $\leq 0$, будь-які дії (запуск рівнів, магазин, планети) блокуються.  
* **US-1.3 (Тематичний екран блокування з TTS):**  
  * *«Космос»:* «Ой, у ракети закінчилося пальне\! Поклич маму або тата, щоб допомогти заправити баки\!»  
  * *«Кубики»:* «Усі детальки конструктора акуратно складено в коробку\! Поклич дорослих, щоб відкрити нову велику коробку\!»  
  * *«Крижана казка»:* «Чарівний замок засипало снігом\! Попроси батьків запалити теплий вогник для нових пригод\!»  
  * *«Блоковий світ»:* «Сонце сідає, час перепочити в затишному будинку\! Підійди до батьків, щоб вирушити у новий похід\!»  
  * *«Весела ферма»:* «Усі звірята на фермі вже нагодовані\! Поклич батьків, щоб розпочати новий день на фермі\!»  
* **US-1.4 (Parental Gate):** Кнопка переходу закрита прикладом на множення ($8\times 7=?$) або батьківським PIN-кодом.

##### 3.2. Plan Summary Modal

Перед переходом у Stripe Checkout батькам відображається модальне вікно **Plan Summary**:

* Обраний план: Family Pro (Monthly / Yearly).  
* Кількість дітей: Базовий пакет (2 дитини) \+ додаткові слоти ($N \times \text{ціна за слот}$).  
* Промокод (якщо застосовано): точний відсоток знижки та термін дії.  
* Рядок «До сплати сьогодні»: `0.00` (при 14-денному тріалі).  
* Рядок «Перше списання»: точна календарна дата (на 15-й день) та сума першого платежу.

##### 3.3. Retention-офер при скасуванні (-70% на 3 місяці)

* **Monthly:** наступні 3 місяці списуються зі знижкою 70% (Україна: замість 79 ₴ $\rightarrow$ **23.70 ₴/міс**; Польща: замість 14.99 zł $\rightarrow$ **4.50 zł/міс**). З 4-го місяця — стандартна ціна.  
* **Yearly (Prorated 3-Month Equivalent):** знижка надається на еквівалент 3 місяців. $$\text{Знижка на рік} = 3 \times \left(\frac{P_{yearly}}{12}\right) \times 0.70 = 0.175 \times P_{yearly} \quad (17.5\% \text{ від річної ціни})$$ Наступне річне списання складе $82.5\%$ від базової річної ціни (Україна: замість 599 ₴ $\rightarrow$ **494.18 ₴**; Польща: замість 129.99 zł $\rightarrow$ **107.24 zł**).

##### 3.4. Статусний UI зворотного відліку

* При підтвердженні скасування у Stripe активується `cancel_at_period_end = true`.  
* У батьківському кабінеті з'являється червоний статусний блок:  
  `Ваш акаунт буде переведено на безкоштовний план 26 листопада 2026 року. Ви можете відновити підписку в будь-який момент в 1 клік.`  
* Після завершення сплаченого періоду акаунт м'яко переходить у Free (15 хв/день). **Жодні дані дитини (зірочки, відкриті планети, прогрес) не видаляються.** При повторній підписці через будь-який час Family Pro активується миттєво.

##### 3.5. Нейтральна валідація Offer-кодів

Якщо код недійсний, вичерпаний за кількістю чи прострочений, інтерфейс показує нейтральне повідомлення:

* **«На жаль, ваш оффер не є активний»** (`offer.invalid_or_inactive`). Жодних внутрішніх бізнес-деталей («Вичерпано ліміт», «Акція завершилася») користувачу не розкривається.

##### 3.6. Адмінпанель: VIP / Comped Accounts

* У `/admin/parents` біля кожного облікового запису є перемикач: `[ Grant 100% Free Family Pro ]`.  
* Надає повні права Family Pro без створення банківської підписки у Stripe.  
* У базі фіксується `is_comped_admin_grant = true` з терміном дії або безстроково (`comped_expires_at = NULL`).

---

#### 4\. НАЛАШТУВАННЯ STRIPE-NATIVE ІНФРАСТРУКТУРИ

Вся білінг-математика, розрахунки знижок, перевірка лімітів купонів і повторні списання делегуються у Stripe. Власні крон-джоби та кастомні калькулятори вилучено.

##### 4.1. Каталог цін (Stripe Products & Prices)

Створюється один продукт `prod_family_pro` з прив'язаними мультивалютними цінами:

* `price_family_pro_ua_monthly` (79 UAH, interval: month, trial: 14 days)  
* `price_family_pro_ua_yearly` (599 UAH, interval: year, trial: 14 days)  
* `price_family_pro_pl_monthly` (14.99 PLN, interval: month, trial: 14 days)  
* `price_family_pro_pl_yearly` (129.99 PLN, interval: year, trial: 14 days)  
* `price_family_pro_us_monthly` (\$6.99 USD, interval: month, trial: 14 days)  
* `price_family_pro_us_yearly` (\$59.99 USD, interval: year, trial: 14 days)  
* Окремі ціни для додаткових дітей (Add-ons): `price_extra_child_ua_monthly` (19 UAH) тощо.

##### 4.2. Купони та Промокоди (Coupons & Promotion Codes)

1. **Retention Coupon (-70% на 3 місяці):**  
   * Object: `Coupon`  
   * ID: `RETENTION_70_3M`  
   * `percent_off`: `70`  
   * `duration`: `repeating`  
   * `duration_in_months`: `3`  
2. **VIP / Friends & Family (100% Free):**  
   * ID: `VIP_100_FOREVER`  
   * `percent_off`: `100`  
   * `duration`: `forever`  
3. **Обмежені промо-кампанії:**  
   * Створюється промокод з `max_redemptions = 50` та `expires_at`.  
   * При вичерпанні ліміту Stripe API повертає помилку валідації, яку бекенд перетворює на нейтральне повідомлення `offer.invalid_or_inactive`.

##### 4.3. Автозастосування оферів у Checkout

Посилання формується за шаблоном:

```
https://checkout.stripe.com/c/pay/cs_live_...#prefilled_promo_code=SUMMER70
```

&nbsp;

Або у виклику Java API `SessionCreateParams`:

```java
.setAllowPromotionCodes(true)
```

&nbsp;

##### 4.4. Retention у Stripe Customer Portal

У Stripe Dashboard: **Settings** $\rightarrow$ **Billing** $\rightarrow$ **Customer Portal**:

1. Увімкнути пункт **«Allow customers to cancel subscriptions»**.  
2. Режим скасування: **«Cancel at end of current billing period»**.  
3. Увімкнути опцію **«Offer a retention coupon»** та вибрати купон `RETENTION_70_3M`.  
4. Результат: при спробі скасування Stripe автоматично показує модальне вікно з пропозицією \-70% на 3 місяці. Якщо батьки погоджуються — підписка продовжується зі знижкою. Якщо відмовляються — Stripe виставляє `cancel_at_period_end = true` і шле вебхук.

##### 4.5. Суворий 24-годинний Dunning (2 ретраї)

У Stripe Dashboard: **Settings** $\rightarrow$ **Billing** $\rightarrow$ **Subscriptions and emails** $\rightarrow$ **Manage failed payments**:

1. Retry schedule: вибрати **Custom schedule**.  
2. Спроба 1: **через 8 годин** після першої невдачі.  
3. Спроба 2: **через 20 годин** після першої невдачі.  
4. Дія після невдачі всіх ретраїв: **«Cancel subscription»**.  
5. Загальна тривалість: рівно **24 години (1 доба)**.  
6. При скасуванні Stripe надсилає вебхук `customer.subscription.deleted`, бекенд на Java переводить статус у `FREE`.  
7. **Відновлення без перешкод:** щойно сім'я здійснить оплату або оновить платіжні дані (у Stripe Customer Portal чи через новий Checkout), Family Pro активується миттєво. Прогрес, профілі дітей і налаштування за час перебування у `FREE` не втрачаються.

---

#### 5\. АВТОМАТИЗАЦІЯ ЧЕРЕЗ STRIPE CLI ТА STRIPE MCP (ДЛЯ CLAUDE)

Ви можете налаштувати весь Stripe повністю автоматично через Claude Code або Claude Desktop за допомогою Stripe CLI або Stripe MCP (Model Context Protocol).

##### 5.1. Підключення Stripe CLI

1. **Встановлення Stripe CLI:**  
   * macOS (Homebrew): `brew install stripe/stripe-cli/stripe`  
   * Windows (Scoop): `scoop bucket add stripe https://github.com/stripe/stripe-cli-scoop-bucket.git && scoop install stripe`  
   * Linux: `sudo apt-get install stripe`  
2. **Авторизація:**

```sh
stripe login
```

   (Консоль відкриє браузер для підтвердження доступу до вашого облікового запису).

##### 5.2. Підключення Stripe MCP Server до Claude (Claude Desktop / Claude Code)

Додайте конфігурацію Stripe MCP у файл налаштувань Claude (`claude_desktop_config.json` або `.mcp.json`):

```json
{
  "mcpServers": {
    "stripe": {
      "command": "npx",
      "args": ["-y", "@stripe/mcp-server"],
      "env": {
        "STRIPE_SECRET_KEY": "sk_test_51Pxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
      }
    }
  }
}
```

&nbsp;

##### 5.3. Автоматичні команди для Claude (Що Клод може виконати в консолі)

Тепер ви можете надати Клоду наступні інструкції, і він автоматично виконає налаштування:

```sh
# 1. Створення продукту Family Pro
stripe products create \
  --name "Family Pro Plan" \
  --description "Повний доступ до всіх тем, ігор та аналітики для всієї сім'ї"

# 2. Створення цін для України (UAH) з 14-денним тріалом
stripe prices create \
  --product "prod_family_pro_id" \
  --unit-amount 7900 \
  --currency uah \
  --recurring[interval]=month \
  --recurring[trial_period_days]=14 \
  --lookup-key "family_pro_ua_monthly"

stripe prices create \
  --product "prod_family_pro_id" \
  --unit-amount 59900 \
  --currency uah \
  --recurring[interval]=year \
  --recurring[trial_period_days]=14 \
  --lookup-key "family_pro_ua_yearly"

# 3. Створення цін для Польщі (PLN)
stripe prices create \
  --product "prod_family_pro_id" \
  --unit-amount 1499 \
  --currency pln \
  --recurring[interval]=month \
  --recurring[trial_period_days]=14 \
  --lookup-key "family_pro_pl_monthly"

stripe prices create \
  --product "prod_family_pro_id" \
  --unit-amount 12999 \
  --currency pln \
  --recurring[interval]=year \
  --recurring[trial_period_days]=14 \
  --lookup-key "family_pro_pl_yearly"

# 4. Створення Retention Купона (-70% на 3 місяці)
stripe coupons create \
  --id "RETENTION_70_3M" \
  --percent-off 70 \
  --duration "repeating" \
  --duration-in-months 3 \
  --name "Retention Discount 70% for 3 Months"

# 5. Створення 100% Free VIP Купона
stripe coupons create \
  --id "VIP_100_FREE" \
  --percent-off 100 \
  --duration "forever" \
  --name "VIP 100% Free Pass"

# 6. Запуск локального прослуховування вебхуків для Java-бекенду
stripe listen --forward-to localhost:8080/api/v1/billing/webhook
```

&nbsp;

---

#### 6\. БЕКЕНД АРХІТЕКТУРА ТА РЕАЛІЗАЦІЯ НА JAVA (SPRING BOOT 3\)

##### 6.1. Залежності Maven (`pom.xml`)

```xml
<dependencies>
    <!-- Spring Boot Starters -->
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-web</artifactId>
    </dependency>
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-data-jpa</artifactId>
    </dependency>
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-mail</artifactId>
    </dependency>
    
    <!-- Stripe Java SDK -->
    <dependency>
        <groupId>com.stripe</groupId>
        <artifactId>stripe-java</artifactId>
        <version>26.0.0</version>
    </dependency>

    <!-- PostgreSQL Driver -->
    <dependency>
        <groupId>org.postgresql</groupId>
        <artifactId>postgresql</artifactId>
        <scope>runtime</scope>
    </dependency>
</dependencies>
```

&nbsp;

##### 6.2. DDL Схема бази даних (PostgreSQL 3NF)

```sql
-- Таблиця користувачів
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) NOT NULL UNIQUE,
    is_admin BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Таблиця підписок сімейного акаунта
CREATE TABLE family_subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    parent_user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    region_code VARCHAR(10) NOT NULL, -- 'UA', 'PL', 'US', 'CA', 'EU'
    stripe_customer_id VARCHAR(100),
    stripe_subscription_id VARCHAR(100) UNIQUE,
    plan_tier VARCHAR(20) NOT NULL DEFAULT 'FREE', -- 'FREE', 'FAMILY_PRO'
    status VARCHAR(30) NOT NULL DEFAULT 'active', -- 'trialing', 'active', 'past_due', 'canceled'
    is_comped_admin_grant BOOLEAN NOT NULL DEFAULT FALSE,
    comped_expires_at TIMESTAMP WITH TIME ZONE NULL,
    trial_end TIMESTAMP WITH TIME ZONE NULL,
    current_period_end TIMESTAMP WITH TIME ZONE NULL,
    cancel_at_period_end BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Історія фіскальних інвойсів
CREATE TABLE billing_invoices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    family_subscription_id UUID NOT NULL REFERENCES family_subscriptions(id) ON DELETE CASCADE,
    parent_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    stripe_invoice_id VARCHAR(100) NOT NULL UNIQUE,
    amount_paid BIGINT NOT NULL, -- у копійках/грошах/центах
    currency VARCHAR(10) NOT NULL,
    status VARCHAR(30) NOT NULL,
    invoice_pdf_url TEXT,
    paid_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_subscriptions_parent ON family_subscriptions(parent_user_id);
CREATE INDEX idx_subscriptions_status ON family_subscriptions(status);
```

&nbsp;

##### 6.3. Конфігурація Stripe (`StripeConfig.java`)

```java
package com.edukids.billing.config;

import com.stripe.Stripe;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;

@Configuration
public class StripeConfig {

    @Value("${stripe.secret.key}")
    private String stripeSecretKey;

    @PostConstruct
    public void init() {
        Stripe.apiKey = stripeSecretKey;
    }
}
```

&nbsp;

##### 6.4. Сервіс створення сесій Checkout та Portal (`BillingService.java`)

```java
package com.edukids.billing.service;

import com.edukids.billing.entity.FamilySubscription;
import com.edukids.billing.repository.SubscriptionRepository;
import com.stripe.exception.StripeException;
import com.stripe.model.checkout.Session;
import com.stripe.param.checkout.SessionCreateParams;
import com.stripe.param.billingportal.SessionCreateParams as PortalParams;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
public class BillingService {

    private final SubscriptionRepository subscriptionRepository;

    @Value("${app.frontend.url}")
    private String frontendUrl;

    public BillingService(SubscriptionRepository subscriptionRepository) {
        this.subscriptionRepository = subscriptionRepository;
    }

    /**
     * Створення сесії Stripe Checkout із підтримкою промокодів та 14-денного тріалу
     */
    public String createCheckoutSession(UUID parentUserId, String priceId, String offerCode) throws StripeException {
        FamilySubscription sub = subscriptionRepository.findByParentUserId(parentUserId)
                .orElseThrow(() -> new IllegalArgumentException("User subscription not found"));

        SessionCreateParams.Builder paramsBuilder = SessionCreateParams.builder()
                .setMode(SessionCreateParams.Mode.SUBSCRIPTION)
                .setCustomer(sub.getStripeCustomerId())
                .setSuccessUrl(frontendUrl + "/parent/billing?status=success")
                .setCancelUrl(frontendUrl + "/parent/billing?status=cancelled")
                .setAllowPromotionCodes(true)
                .addLineItem(
                        SessionCreateParams.LineItem.builder()
                                .setPrice(priceId)
                                .setQuantity(1L)
                                .build()
                )
                .setSubscriptionData(
                        SessionCreateParams.SubscriptionData.builder()
                                .setTrialPeriodDays(14L)
                                .putMetadata("parent_user_id", parentUserId.toString())
                                .build()
                );

        // Якщо передано конкретний промокод через посилання
        if (offerCode != null && !offerCode.isBlank()) {
            paramsBuilder.addDiscount(
                    SessionCreateParams.Discount.builder()
                            .setPromotionCode(offerCode)
                            .build()
            );
        }

        Session session = Session.create(paramsBuilder.build());
        return session.getUrl();
    }

    /**
     * Створення сесії входу в Stripe Customer Portal для керування та скасування
     */
    public String createCustomerPortalSession(UUID parentUserId) throws StripeException {
        FamilySubscription sub = subscriptionRepository.findByParentUserId(parentUserId)
                .orElseThrow(() -> new IllegalArgumentException("Subscription not found"));

        com.stripe.model.billingportal.Session portalSession =
                com.stripe.model.billingportal.Session.create(
                        PortalParams.builder()
                                .setCustomer(sub.getStripeCustomerId())
                                .setReturnUrl(frontendUrl + "/parent/billing")
                                .build()
                );

        return portalSession.getUrl();
    }

    /**
     * Надання 100% Free VIP статусу в 1 клік з адмінпанелі
     */
    public void grantCompedVipAccess(UUID parentUserId) {
        FamilySubscription sub = subscriptionRepository.findByParentUserId(parentUserId)
                .orElseThrow(() -> new IllegalArgumentException("Subscription not found"));

        sub.setIsCompedAdminGrant(true);
        sub.setPlanTier("FAMILY_PRO");
        sub.setStatus("active");
        sub.setCompedExpiresAt(null); // Безстроково або задана дата
        subscriptionRepository.save(sub);
    }
}
```

&nbsp;

##### 6.5. Контролер обробки Webhook Stripe (`StripeWebhookController.java`)

```java
package com.edukids.billing.controller;

import com.edukids.billing.service.SubscriptionSyncService;
import com.stripe.exception.SignatureVerificationException;
import com.stripe.model.Event;
import com.stripe.model.Invoice;
import com.stripe.model.Subscription;
import com.stripe.net.Webhook;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/billing")
public class StripeWebhookController {

    private static final Logger log = LoggerFactory.getLogger(StripeWebhookController.class);

    private final SubscriptionSyncService syncService;

    @Value("${stripe.webhook.secret}")
    private String webhookSecret;

    public StripeWebhookController(SubscriptionSyncService syncService) {
        this.syncService = syncService;
    }

    @PostMapping("/webhook")
    public ResponseEntity<String> handleStripeWebhook(
            @RequestBody String payload,
            @RequestHeader("Stripe-Signature") String sigHeader) {

        Event event;
        try {
            event = Webhook.constructEvent(payload, sigHeader, webhookSecret);
        } catch (SignatureVerificationException e) {
            log.error("Invalid Stripe signature: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Invalid signature");
        }

        switch (event.getType()) {
            case "customer.subscription.created":
            case "customer.subscription.updated":
                Subscription subscription = (Subscription) event.getDataObjectDeserializer().getObject().orElse(null);
                if (subscription != null) {
                    syncService.updateSubscriptionState(subscription);
                }
                break;

            case "customer.subscription.deleted":
                // 24-годинний даунгрейд на Free після 2 невдалих ретраїв або ручного скасування
                Subscription deletedSub = (Subscription) event.getDataObjectDeserializer().getObject().orElse(null);
                if (deletedSub != null) {
                    syncService.downgradeToFree(deletedSub);
                }
                break;

            case "invoice.payment_succeeded":
                Invoice invoice = (Invoice) event.getDataObjectDeserializer().getObject().orElse(null);
                if (invoice != null) {
                    syncService.processSuccessfulPayment(invoice);
                }
                break;

            case "invoice.payment_failed":
                Invoice failedInvoice = (Invoice) event.getDataObjectDeserializer().getObject().orElse(null);
                if (failedInvoice != null) {
                    syncService.handleFailedPayment(failedInvoice);
                }
                break;

            default:
                log.debug("Unhandled event type: {}", event.getType());
        }

        return ResponseEntity.ok("Received");
    }
}
```

&nbsp;

##### 6.6. Сервіс синхронізації та Entitlements (`SubscriptionSyncService.java`)

```java
package com.edukids.billing.service;

import com.edukids.billing.entity.BillingInvoice;
import com.edukids.billing.entity.FamilySubscription;
import com.edukids.billing.repository.InvoiceRepository;
import com.edukids.billing.repository.SubscriptionRepository;
import com.stripe.model.Invoice;
import com.stripe.model.Subscription;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;

@Service
public class SubscriptionSyncService {

    private final SubscriptionRepository subscriptionRepo;
    private final InvoiceRepository invoiceRepo;
    private final EmailNotificationService emailService;

    public SubscriptionSyncService(SubscriptionRepository subscriptionRepo,
                                   InvoiceRepository invoiceRepo,
                                   EmailNotificationService emailService) {
        this.subscriptionRepo = subscriptionRepo;
        this.invoiceRepo = invoiceRepo;
        this.emailService = emailService;
    }

    @Transactional
    public void updateSubscriptionState(Subscription stripeSub) {
        subscriptionRepo.findByStripeSubscriptionId(stripeSub.getId()).ifPresent(sub -> {
            sub.setStatus(stripeSub.getStatus()); // 'trialing', 'active', 'past_due'
            sub.setCancelAtPeriodEnd(stripeSub.getCancelAtPeriodEnd());
            sub.setCurrentPeriodEnd(Instant.ofEpochSecond(stripeSub.getCurrentPeriodEnd()));
            
            if ("active".equals(stripeSub.getStatus()) || "trialing".equals(stripeSub.getStatus())) {
                sub.setPlanTier("FAMILY_PRO");
            }
            subscriptionRepo.save(sub);
        });
    }

    @Transactional
    public void downgradeToFree(Subscription stripeSub) {
        subscriptionRepo.findByStripeSubscriptionId(stripeSub.getId()).ifPresent(sub -> {
            // М'який даунгрейд: зберігаємо дитячі профілі та історію
            sub.setPlanTier("FREE");
            sub.setStatus("canceled");
            sub.setCancelAtPeriodEnd(false);
            subscriptionRepo.save(sub);
        });
    }

    @Transactional
    public void processSuccessfulPayment(Invoice invoice) {
        subscriptionRepo.findByStripeSubscriptionId(invoice.getSubscription()).ifPresent(sub -> {
            BillingInvoice record = new BillingInvoice();
            record.setFamilySubscription(sub);
            record.setParentUserId(sub.getParentUserId());
            record.setStripeInvoiceId(invoice.getId());
            record.setAmountPaid(invoice.getAmountPaid());
            record.setCurrency(invoice.getCurrency());
            record.setStatus("paid");
            record.setInvoicePdfUrl(invoice.getInvoicePdf());
            record.setPaidAt(Instant.ofEpochSecond(invoice.getStatusTransitions().getPaidAt()));
            invoiceRepo.save(record);

            // Відправка квитанції post-factum (лише після факту успішної оплати)
            emailService.sendPaymentReceiptEmail(sub.getParentUserId(), invoice.getInvoicePdf(), invoice.getAmountPaid(), invoice.getCurrency());
        });
    }

    public void handleFailedPayment(Invoice invoice) {
        subscriptionRepo.findByStripeSubscriptionId(invoice.getSubscription()).ifPresent(sub -> {
            // Відправка термінового листа про 24-годинне вікно на оновлення картки
            emailService.sendUrgentPaymentFailedEmail(sub.getParentUserId());
        });
    }

    /**
     * Метод перевірки прав доступу дитини: чи активний Family Pro
     */
    public boolean hasFamilyProAccess(FamilySubscription sub) {
        if (sub.isCompedAdminGrant()) {
            return sub.getCompedExpiresAt() == null || sub.getCompedExpiresAt().isAfter(Instant.now());
        }
        return "FAMILY_PRO".equals(sub.getPlanTier()) && 
               ("active".equals(sub.getStatus()) || "trialing".equals(sub.getStatus()));
    }
}
```

&nbsp;

---

#### 7\. ПОЛІТИКА ТРАНЗАКЦІЙНИХ ЛИСТІВ

1. **Жодних попередніх спам-листів про регулярні списання:** для щомісячних платежів попередні повідомлення не надсилаються.  
2. **Post-Factum Receipt:** лист надсилається **тільки після успішного факту списання** (`invoice.payment_succeeded`). Містить прямий PDF-лінк на квитанцію Stripe.  
3. **Лист про закінчення 14-денного тріалу:** надсилається на 11-й день тріалу (за 3 дні до першого списання) згідно з вимогами Visa/Mastercard.  
4. **Неуспішний платіж (Urgent 24h Warning):** надсилається миттєво при помилці списання з посиланням на Stripe Customer Portal для введення іншої картки.  
5. **Підтвердження скасування:** фіксує дату завершення оплаченого періоду та гарантію збереження дитячого прогресу.

---

#### 8\. ДИЗАЙН ПОВІДОМЛЕНЬ ТА I18N СЛОВНИК

| Ключ перекладу (`key`) | Українська (`uk`) | Польська (`pl`) | Англійська (`en`) |
| :---- | :---- | :---- | :---- |
| `offer.invalid_or_inactive` | На жаль, ваш оффер не є активний | Niestety, Twoja oferta nie jest aktywna | Unfortunately, your offer is not active |
| `billing.cancel_notice_banner` | Ваш акаунт буде переведено на безкоштовний план {{date}}. Ви можете відновити підписку в будь-який момент. | Twoje konto przejdzie na plan bezpłatny w dniu {{date}}. Możesz wznowić subskrypcję w dowolnym momencie. | Your account will be downgraded to the Free plan on {{date}}. You can renew your subscription at any time. |
| `theme.locked_bricks` | Тема «Кубики» доступна у підписці Family Pro\! | Motyw „Klocki” jest dostępny w subskrypcji Family Pro\! | The Bricks theme is available in Family Pro\! |
| `theme.locked_ice` | Крижаний замок чекає у підписці Family Pro\! | Lodowy zamek czeka w subskrypcji Family Pro\! | The Ice Castle awaits in Family Pro\! |
| `theme.locked_blocks` | «Блоковий світ» доступний у Family Pro\! | „Świat bloków” jest dostępny w Family Pro\! | Block World is available in Family Pro\! |
| `dunning.urgent_email_title` | Оплата не пройшла: збережіть доступ вашої родини | Płatność nieudana: zachowaj dostęp dla rodziny | Payment failed: keep your family's access active |

&nbsp;

---

#### 9\. СПЕЦИФІКАЦІЯ НОВОЇ ГРИ: «ВЕСЕЛИЙ ЛІЧИЛЬНИК» (ENDLESS MODE)

##### 9.1. Концепція та дидактика

* **Назва:** «Веселий лічильник» (`math_fun_counter`).  
* **Цільовий вік:** 4–7 років.  
* **Формат сесії:** **Endless Practice Loop (Безкінечний циклічний режим)** без штучного ліміту у 5 кроків. Обмежується лише загальним добовим таймером фріміуму (15 хв).

##### 9.2. Дворежимна ігрова механіка

1. **Режим 1: Прямий інтерактивний підрахунок:**  
   * Запитання: *«Скільки коліс у вантажівки?»* або *«Скільки зайчиків на галявині?»*.  
   * Кожен об'єкт почергово спалахує золотим контуром з анімацією стрибка та звуком диктора: «Один... Два... Три... Чотири\!».  
   * Варіанти відповіді: дитина обирає цифру серед карток 3х3.  
2. **Режим 2: Зворотний пошук за кількістю:**  
   * Завдання: *«Знайди автомобіль, у якого рівно 6 коліс\!»* або *«На якій галявині грається 5 лисичок?»*.  
   * На екрані з'являються різні картки (автомобілі з 4, 6, 8 колесами).  
   * Дитина може натискати на деталі картинки, щоб перерахувати їх пальчиком уголос перед підтвердженням вибору.


## 📄 docs/product/voice-guide.md

### Озвучка Pulsar Kids: як читати

Єдине місце про те, як наші голоси вимовляють слова й читають розділові знаки. Нове слово, новий наголос або зауваження власника записуйте сюди, а зміну коду робіть слідом.

Діє для двох місць:

| Де | Хто читає | Код |
|---|---|---|
| Ролики | ElevenLabs, модель `eleven_multilingual_v2`. Голоси: Asia (`uk`, `pl`), Jessica Anne Bogart (`en`) | `reading` у `wonderkids-marketing-handoff/projects/pulsar-kids/engine/voice.mjs` |
| Гра | Google Cloud TTS: `uk-UA-Wavenet-B`, `pl-PL-Wavenet-A`, `en-US-Wavenet-F`. Запасний голос — браузерний | Паузи: `Pauses.java` на сервері (`api/.../core/Pauses.java`, викликає `Tts.said`). Числа: `voiced` у `game/src/core/language/<мова>/voice.ts`. Наголос: словник `language/uk/stress.json`. Для голосу браузера тире перетворює `paused` у `language/marks.ts` |

#### Розділові знаки

Правило власника: **кожен знак чути як паузу.** Текст не читається суцільно. «Гра — українською» звучить як «гра, пауза, українською».

| Знак | Ролики: пауза в `reading` | Гра: пауза в `Pauses.ssml` (Wavenet) |
|---|---|---|
| Тире між словами `—`, `–` | 0,3 с | 0,3 с |
| Двокрапка, крапка з комою | 0,2 с | 0,2 с |
| Кома | 0,12 с | 0,12 с |
| Крапка, `!`, `?`, `…` усередині репліки | 0,35 с | 0,35 с |

**Паузи в грі ставить модуль озвучки сам, на льоту.** Тексти гри правити не треба: сервер перед кожним запитом до Google перетворює фразу (`Tts.said`).
- Голос, що тримає паузи (Wavenet, Standard, Neural2), отримує SSML: `<break>` указаної довжини після кожного знака. На слух виходить майже точно (перевірка 21.11.2026: 0,26 / 0,20 / 0,16 / 0,40 с).
- Голос Chirp (наприклад, Kore) розмітку пауз вважає лише підказкою: `<break time="50ms">` дало понад секунду, а позначки `[pause]` для `uk-UA` Google відхиляє («Pause tags are not supported for locale uk-UA»). Тому Chirp отримує звичайний текст із сильнішими знаками: тире → кома; двокрапка, крапка з комою, `…` → крапка.
- Голос браузера отримує тире як кому (`paused`). Інших пауз він не розуміє.
- Кеш фраз (`wk_tts_cache`) рахується від того, що реально пішло в Google. Тому зміна правил пауз сама озвучує фрази наново.

- Тире між цифрами («4–10») не чіпаємо: це діапазон, його читають правила чисел.
- Модель додає й власну паузу, тож на слух виходить довше за вказане: кома з паузою 0,25 с дала близько 0,45 с.
- Паузи подовжують репліку. Після `voice.mjs reel` звірте тривалість кожного файлу з `at` наступної репліки. Коли не вміщається, зсуньте `at` на десяті частки секунди, а якщо цього мало, скоротіть текст або прискоріть рядок (`atempo`, не більше 1,15).

#### Голоси, які ми пробували

Записи для порівняння лежать у власника на робочому столі, у папці `pulsar-voice-test`.

| Голос | Коли | Паузи | Наголос (U+0301) | Висновок |
|---|---|---|---|---|
| `uk-UA-Chirp3-HD-Kore` | Був голосом гри до 21.11.2026 | Розмітку `<break>` не тримає: 0,4–1,3 с замість заданого, фраза тягнеться вдвічі довше. Позначки `[pause]` для `uk-UA` Google відхиляє. **Добре ставить паузи, коли знаки в тексті сильніші**: тире → кома; двокрапка, `…` → крапка (запис `2-kore-znaky-v-teksti`, власнику сподобався) | Ігнорує: «за́мок» і «замо́к» звучать однаково (`Chirp3-2-znak-naholosu`) | Живіший голос. Повертатись до нього, якщо Google навчить його наголосу: сервер для Chirp сам підсилює знаки (`Pauses.stronger`) |
| `uk-UA-Wavenet-B` | Голос гри з 21.11.2026 | `<break>` тримає майже точно | Читає: «за́мок» і «замо́к» різні (`Wavenet-2-znak-naholosu`) | Менш живий, але правильний. Обраний власником |

Перевірити Kore з наголосом і сильнішими знаками разом можна по запису `3-pislia-zminy/kore-znaky-i-naholos.mp3`.

#### Слова

| Слово | Як читати | Де задано | Мова |
|---|---|---|---|
| Pulsar Kids | **Пульса́р Кідс**, наголос на «а» | `reading` (ролики), `voiced` і `stress.json` (гра) | `uk` |
| замок | «за́мок» (палац) і «замо́к» (на дверях). Наголос залежить від змісту, тож слово пишуть у `phrases` разом із сусідами. На пробі 21.11.2026 Wavenet-B вимовив обидва варіанти правильно | `stress.json` → `phrases`, коли знадобиться | `uk` |
| Pulsar Kids | Як є: `pl` і `en` природно наголошують перший склад. Власник про них ще не вирішив | — | `pl`, `en` |

**Наголос у грі працює лише з голосом, що читає знак U+0301.** Перевірка 21.11.2026: `uk-UA-Wavenet-B` читає «за́мок» і «замо́к» по-різному, `uk-UA-Chirp3-HD-Kore` знак ігнорує. Тому українська в грі читається голосом Wavenet-B. Фонетичний запис (`<phoneme>`) теж приймається, але потрібен лише тоді, коли знак наголосу не допомагає.

Додати слово:

- **Гра:** наголос у `language/uk/stress.json`, у `words`, із U+0301 після наголошеної голосної («колесо́»). Слово, що залежить від сусідів, — у `phrases`. `npm run stress` у `game` показує слова без наголосу.
- **Ролики:** слова з `stress.json` туди не передаються, тож потрібне слово треба написати з наголосом прямо в репліці або додати до `reading`. Лише бренд підставляється сам.

Числа в репліках пишіть словами: «чотирьох», а не «4».

#### Як перевіряти

1. `node voice.mjs hear <файл> uk` показує слова й час, але **не показує наголос**.
2. Паузи видно з `ffmpeg -i <файл> -af silencedetect=noise=-35dB:d=0.12 -f null -`.
3. Наголос ElevenLabs враховує не щоразу. Зробіть кілька дублів і порівняйте гучність складів, а не беріть перший.
4. Остаточно вирішує вухо власника: автоматична перевірка наголос лише підказує.

#### Історія

| Дата | Що почули | Що зробили | Стан |
|---|---|---|---|
| 21.11.2026 | Власник: витягнути всі тексти, які читає застосунок, знайти двозначні слова й виправити, де треба — окреме поле для читання | `npm run stress -- --texts <файл>` у `game` пише всі фрази так, як їх отримує голос (190 тис. рядків, з наголосами). Двозначності шукали по словах: 1 028 слів, що мають два наголоси, кожне переглянуто в усіх реченнях, де воно трапляється. Виправлено: «поклади́ на тацю» (було «по́клади», 2 667 речень), «розклади́», «розділи́», «назви́ малюнки» / «на́зви островів», «ду́жки» (2 007), «ро́боти» (машини) / «від ро́бота», «три кола́» / «вогняного ко́ла», «десятко́ві дроби», «кра́пки», «кни́жки», «бу́льбашки», «сві́чки», «сторі́нки», «сте́жки», «гірська́», «не пекло́», «у самому низу́». Окреме поле для читання знадобилося лише там, де слово стоїть само, без сусідів: картка 🔒 у грі на асоціації пише «замо́к», екран показує «замок» (`word` у `games/language/tasks.ts` знімає знак), запасний голос браузера знаків не отримує (`SpeechEngine.speakWithBrowser`) | Чекає деплою |
| 21.11.2026 | Власник: має бути «зага́дки», а не «загадки́» | У `stress.json` «зага́дка» з усіма формами (зага́дки, зага́дку, зага́дкою, зага́док, зага́дці, зага́дками, зага́дках) | Чекає деплою |
| 21.11.2026 | Власник: прогнати всі тексти через ШІ й розставити правильні наголоси, але так, щоб на сайті їх не було видно | Окремого «другого тексту» не робили: його вже дає `stress.json` — `stressed` ставить знаки лише у фразу, що йде в голос, екран їх не бачить. Словник 10 974 → 18 079 слів: додано 7 399 слів, яких гра казала без наголосу (звірено зі словником ULIF, решту — назви, динозаври, рідкісні форми — розставлено вручну). Усі 18 тис. слів переглянуто, виправлено помилки старого словника й самого ULIF («воду́» → «во́ду», «п’ята́ година» → «п’я́та», «пі́ти» → «піти́», «і́ди» → «іди́», «хо́ди» → «ходи́», «ру́ці» → «руці́», «парне́» → «па́рне»). Омографи, які раніше лишалися голосу (~300), отримали звичний наголос, а винятки — 96 нових фраз за контекстом справжніх текстів: «брати́ Райт» / «можна бра́ти», «Мала́ Ведмедиця» / «Злата ма́ла», «те́пла течія» / «більше тепла́», «на снігу́», «гори Атла́с». Без наголосу лишилися тільки уривки слів зі складових ігор і рядки абетки | Чекає деплою й слуху власника |
| 21.11.2026 | Власник: у грі розділові знаки й наголос читаються неправильно | Порівняли Kore і Wavenet-B на слух. Kore не тримає ні паузи, ні наголос. Українську в грі перевели на `uk-UA-Wavenet-B` (`Lang.UK`). Сервер сам ставить паузу після кожного знака (`Pauses.java`). Тире в `voiced` тепер лишається, комою його робить лише голос браузера | Чекає деплою. Вибір голосу з адмінки прибрано (і в налаштуваннях, і в ключах): голос мови задається лише в `Lang.java` |
| 30.10.2026 | Власник: у рілсі `.ua` наголос у «Pulsar» неправильний, має бути на «а» | Знак наголосу U+0301 у `reading`. Порівняно 6 дублів: на «сар» гучність виросла, узято найвиразніший. Другий дубль того самого тексту вийшов слабшим | Чекає на слух власника |
| 30.10.2026 | Власник: тире й коми не читаються, текст іде суцільно | Паузи `<break>` у `reading`; у грі тире стає комою (`paused`) | Ролики готові; гра чекає на деплой, на слух не перевірялась |
| 30.10.2026 | Студія: Asia читала «Пульсар Кідс» латинкою як «Пульсар дітс» | У репліках бренд пишемо кирилицею | Діє |


# Правила всіх ігор


## 📄 docs/games/implemented/ПРАВИЛА_ІГОР.md

### Базові правила ігор Pulsar Kids

Ці правила стосуються **кожної** гри — наявної, розширеної чи нової. Паспорт гри (`<gameId>.md`, скіл
`game-task-pack`) може додати свої правила, але не скасувати ці. Коли паспорт і цей документ розходяться — правий
цей документ, а паспорт треба виправити.

---

#### 1. Повторення: по одному завданню з кожного з п’яти попередніх рівнів

Рівень гри-шляху — **5 нових завдань + 5 на повторення** (для довгих завдань рівень коротший, але нових — завжди
половина).

**5 завдань на повторення беруться з п’яти РІЗНИХ попередніх рівнів — по одному з кожного:**

| Рівень | Повторення |
| --- | --- |
| 12 | одне з 11-го, одне з 10-го, одне з 9-го, одне з 8-го, одне з 7-го |
| 13 | одне з 12-го, 11-го, 10-го, 9-го, 8-го |

- **Не так:** п’ять завдань з 11-го рівня; або п’ять випадкових із рівнів 7–11, з яких три випали з одного.
- **Чому:** повторення має пройти по всій драбині складності позаду, а не зачепити одну сходинку. Дитина, яка
  на 12-му рівні, ще раз зустрічає кожен із п’яти останніх видів завдань — і нічого не забувається.
- **Порядок у рівні:** нове й повторення чергуються, починаючи з нового; повторення — від найближчого рівня до найдальшого.
- **Повторення — не те саме завдання**, а його «близнюк»: той самий вид і складність, інші числа чи інший предмет
  (у паках — бічні завдання, `side`). Однакове запитання двічі в рівні не трапляється.
- **Менше п’яти рівнів позаду** (рівні 2–5): по одному з кожного, що є, далі — друге коло з тих самих рівнів.
  **Рівень 1** нічого не повторює і грає свої нові завдання та їхніх близнюків.
- **Рівень коротший за 10** (лабіринти, стежки, логічні задачі — 5 завдань: 3 нові + 2 повторення): кожне повторення —
  з **іншого** рівня серед п’яти попередніх; від гри до гри ці рівні йдуть по колу, тож за кілька проходжень
  повторюються всі п’ять.
- **Рівень, що виріс** (помилка, простій): додане завдання — з поточного рівня або з того з п’яти попередніх, якого
  в рівні ще немає.
- **Вільна гра** (без рівнів) повторення не має — завдання випадкові по колу.

##### 1а. Кожен 5-й рівень — контрольний рівень закріплення

На шляху кожної гри-шляху рівні **5, 10, 15, 20, …** — **контрольні**: **0 нових + 10 завдань на повторення**
(у рівні з 5 завдань — 0 + 5), **випадково** з усіх попередніх **навчальних** рівнів, без однакового запитання двічі.
Перед рівнем звучить «Рівень закріплення: пригадаймо вивчене!», на карті шляху він має окрему іконку (стрілки по колу
навколо зірочки й пунктирне коло, `data-checkpoint="true"`).

- Нове вчать **4 рівні з кожних 5**. Гра пишеться навчальними кроками (`steps`), а шлях дитини довший:
  **N навчальних кроків → N + ⌊N/4⌋ рівнів** (200 → 250, 100 → 125, 50 → 62). Рівень 6 грає 5-й навчальний крок,
  рівень 10 (контрольний) повторює кроки 1–8.
- Звичайний рівень повторює так, як у правилі 1 вище: по одному з кожного з п’яти попередніх **навчальних** кроків.
- Вільна гра контрольних рівнів не має.
- Як це зроблено в коді — `docs/architecture/checkpoint-review-levels.md`.

У паспорті гри це записується так: `tasksPerLevel: 10 (5 нових + 5 повторення; кожен 5-й рівень — 0 нових + 10 повторень), вікно повторення: 5 — по одному з кожного рівня`, а `рівнів (steps)` — **навчальні** кроки (шлях покаже N + ⌊N/4⌋).

#### 2. Складність росте плавно

- Рівень N+1 трохи складніший за N: нові поняття, більші числа, схожіші пастки, більше кроків — **без стрибків**.
- Нова тема чи блок починається з легкого всередині неї: складність теми й складність чисел не плутаємо.
- Числові ігри на 100+ рівнів ведуть складність **балом**, а не кількістю цифр (`арифметика/складність_чисел.md`).
- Складніше — це насамперед **схожіші варіанти**, а не просто більше.

#### 3. Варіанти відповіді

- Правильна відповідь одна.
- Пастки — лише з того, що дитина вже зустріла (рівні ≤ поточного).
- Пастки — справжні дитячі помилки (забутий перенос, кома не там, «вся ліва шалька» замість «скільки бракує»), а не випадкові числа.

#### 4. Підказки — драбина з трьох, візуальна

- Перша сходинка — після двох помилок (на дошці з 2–4 варіантів — після однієї), кожна наступна помилка відкриває наступну.
- **Сходинки 1 і 2 показують і розповідають, як правильно**, малюючи на самому завданні (що таке площа — клітинка
  «1», як рахувати — нумерація рядів, як перевірити — «20 − 9 = 11 ✗»). **Блимає лише третя** — і то показує
  місце чи слід відповіді, а не робить дію за дитину.
- Підказка стосується саме цього завдання; «подумай ще раз» — не підказка.
- Сходинки 1 і 2 кількості варіантів не зменшують. **Прибирати картки може лише третя, остання сходинка** (власник, 2026-11-21:
  у математиці лишається 4 картки з 9), бо інакше дитина вгадує замість думати.

#### 5. Без агресії

- Немає програшу, таймерів і слова «неправильно». Помилка лише відкриває підказку.
- **Частки «не» немає ніде** — ні в завданнях, ні в підказках, ні у відгуках, ні у фактах, жодною мовою («not»,
  «nie»): діти її не чують, і «Це не Тихий океан» звучить як «Це Тихий океан». Лише стверджувально: «Спробуй
  ще», «Шукаймо далі!» (власник, 2026-11-21).
- **Після хибної відповіді гра спершу називає, що обрала дитина** («Це Тихий океан. Шукаймо далі!»), і тільки
  потім читає підказку, якщо вона відкрилася (власник, 2026-11-21). У коді: дошка передає назву обраного в
  `callbacks.onMistake({ chosen })` словами мови голосу, оболонка каже `game.chosen`, а підказка чекає кінця цієї
  фрази (`voice.afterLead`).
- Тон теплий, на «ти»; без форм минулого часу за родом, звертаючись до дитини.
- Нічого страшного, жорстокого, тривожного — ні в завданнях, ні у фактах.

#### 6. Тексти й мови

- Кожна гра — трьома мовами: українська (основна), англійська, польська; переклад природний, не дослівний.
- Жодного тексту в коді: слова — у JSON мов, у коді — числа, ідентифікатори, емодзі.
- Текст пише людина, а не шаблон: відмінки, рід і числівники правильні («дві машинки», «pięcioro dzieci»).
- Гроші — без назви валюти в коді: валюту обирають батьки.
- Озвучення інтерфейсу — два стани (`docs/architecture/voice-ui.md`): текст без дії (заголовок, інструкція, підказка, факт) читається тапом по ньому, без динаміка; кнопка чи картка відповіді з текстом має маленький 🔊 — динамік читає й нічого не натискає, кнопка діє й не читає. Батьки вимикають динаміки («Кнопки озвучення тексту») або весь голос — кнопки працюють і так.

#### 7. Факти

- Факт належить своєму завданню — про ту саму річ, що питали. Жодного «загального» факту теми.
- Факти правдиві й перевірювані; жоден не повторюється в грі.
- Логічним і лічильним іграм факти зазвичай не потрібні.

#### 8. Спочатку документ, потім код

- Кожна нова гра чи зміна гри починається з **паспорта й плану рівнів** у цій папці (скіл `game-task-pack`).
- Код пишеться лише після «ок» на паспорт (скіл `game-implementation`).
- Вміст із паку чи скрипта не правиться руками: правиться документ або скрипт, і пак збирається знову.
- Документ лишається правдою: змінилася гра — виправ її паспорт.

#### 9. Гру ніщо не перериває

- **Розпочату гру (рівень) не перериває жоден автоматичний процес** — ні кінець часу гри (сесії чи денного ліміту),
  ні відпочинок, ні відповідь сервера, ні таймер. Дитина грає поточний рівень до кінця, бачить і чує його нагороду.
- **Скінчився час — наступний рівень не починається.** Екран відпочинку з’являється лише після нагороди
  завершеного рівня; «Наступний рівень», «Ще раз» чи повернення в гру на порожньому баку відкривають екран відпочинку,
  а не новий рівень.
- Рівень вважається розпочатим, щойно почалася гра з часом у баку — **не з першої відповіді**: час, що скінчився на
  першому завданні, теж не забирає гру.
- Перервати гру може тільки сама дитина (🏠) або батьки.
- Код: `game/src/components/game/GameScreen/useScreenRest.ts`; сервер дає рівню дограти понад ліміт
  (`ScreenTime.DEPLETION_GRACE_MS`).

#### 10. Порядок — на часовій лінії

Будь-яке завдання, де дитина розставляє події, епохи, етапи чи факти по порядку, грається на часовій лінії (`UI_CHRONO_SEQUENCE`): вісь зі стрілкою й підписами кінців, пронумеровані місця, лоток карток із динаміками. Не замінювати кнопками вибору. Як працює — `docs/architecture/timeline.md`.

#### 11. Нагорода кроку — один раз

Повтор уже пройденого кроку — тренування: без артефактів, подарунка, скрині, ключа й мешканця; екран перемоги спокійно каже, що скарби цього рівня вже зібрано. Як працює — `docs/architecture/progress-and-rewards.md`.

#### 12. Глибина за відомістю

У грі з «карток» (постаті, винаходи, пам’ятки…) **найвідоміше для дитини питають найглибше** (власник, 2026-11-25):
про Тараса Шевченка в грі про Україну — до 10 різних завдань різних типів, про менш відоме — основні 5, а надто
маловідоме дитині 6–10 років з гри прибирають. Додаткові завдання складаються з тих самих даних картки (докази,
підказки, рік, чим відома) і стоять на рівнях через один після її рівня, не більше трьох на рівень. Чи робити глибину —
питання інтерв’ю скіла `game-task-pack` (№ 11); у паспорті — рядок `глибина`. Як зроблено в історії —
`docs/games/implemented/історія/README.md` («Глибина за відомістю»).

#### 13. Довжина шляху — з вмісту

Скільки рівнів у шляху гри, ніхто не вписує руками: шлях закінчується там, де закінчуються нові завдання, а в гри
з окремим пулом країни — у кожної країни свій (`docs/architecture/path-length.md`). Додали вміст — шлях подовжився
сам. `npm run check:content` не пропускає шлях, що закінчується раніше чи пізніше за свій вміст.


# Архітектура: технічні рішення


## 📄 docs/architecture/README.md

### docs/architecture — високорівнева архітектура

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

#### Детальні документи коду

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


## 📄 docs/architecture/account-erasure.md

### Видалення акаунта

Видалити акаунт означає прибрати родину звідусіль, де вона є: у Stripe, в Auth0, у наших розсилках і в базі. Акаунт видаляють двома шляхами:

- **Батьки самі** — кабінет → «Видалити акаунт» (`DELETE /api/state`).
- **Власник в адмінці** — «Акаунти» → 🗑️ → **майстер видалення** (`ErasureWizard.tsx`, `/api/admin/erasure`). Старий `DELETE /api/admin/users` теж ще працює й робить те саме, що й батьки.

Код: `api/…/service/AccountErasureService.java`, `core/account/auth0/Auth0Users.java`, `web/account/AdminErasureController.java`, `model/account/ErasureStep.java`, `model/account/ErasureStatus.java`; у грі `game/src/pages/admin/ErasureWizard.tsx`, `AccountsPage.tsx`.

#### Кроки

Кроки йдуть завжди в цьому порядку. Акаунт у базі видаляється останнім, бо після цього адреса пошти вже невідома й нічого іншого знайти не вдасться.

| # | Крок (`step`) | Де | Що робиться |
|---|---|---|---|
| 1 | `stripe_subscriptions` | Stripe, обидва режими (test і live) | Одразу скасовує кожну незавершену підписку акаунта (не наприкінці періоду) |
| 2 | `stripe_customers` | Stripe, обидва режими | Видаляє клієнтів Stripe акаунта; клієнт, якого вже немає, — не помилка |
| 3 | `auth0` | Auth0 Management API | Знаходить користувачів за адресою (`users-by-email`, і пароль, і Google) і видаляє кожного; 404 — уже видалено |
| 4 | `brevo` | Brevo API | Скасовує листи, що ще чекають, видаляє контакт (його списки — підписки й «Аркуші» — і місце в сценаріях) та журнал листів Brevo до адреси |
| 5 | `letters` | `wk_mail_log` («📬 Пошта») | Видаляє журнал листів акаунта та на його адресу |
| 6 | `invitations` | `wk_referrals` | Запрошення, які інші родини надіслали на цю адресу, лишаються (це подарунок того, хто запросив), але без адреси й імені |
| 7 | `account` | `wk_parents` і каскад | Видаляє акаунт, а з ним дітей і їхні дані, листи в черзі (`wk_mail_outbox`), дайджести (`wk_digest_log`) |

Адреси для аркушів живуть лише в Brevo (список «Аркуші») — їх видаляє крок `brevo` разом із контактом; крок `sheet_leads` і таблицю `wk_sheet_leads` прибрано 2026-12-08.

**Що лишається свідомо:** оплачені рахунки — їх зберігає Stripe і з видаленим клієнтом (у нашій базі рахунків немає), цього вимагає податкове право, так написано в політиці приватності; листи, написані через сайт (`wk_feedback`), — 24 місяці.

#### Стан кроку

Стан нікуди не записується. Кожного разу його читають наново з того сервісу, який крок змінює (`AccountErasureService.check`). Тому крок можна:

- повторити після помилки;
- зробити вручну в панелі Stripe чи Auth0, а потім натиснути «Перевірити ще раз»;
- продовжити після того, як сторінку закрили.

| Статус | Що означає |
|---|---|
| ⏳ `pending` | Ще є що видаляти (видно, що саме: id у Stripe чи Auth0, кількість рядків у базі) |
| ✅ `done` | Нічого не лишилось |
| ❌ `failed` | Сервіс відмовив або недоступний; у `error` — його власні слова (наприклад, `Auth0 delete: HTTP 429 — …`) |
| ⚪ `off` | Сервіс тут не налаштовано (Auth0 без `AUTH0_MGMT_*` → `auth0_mgmt_not_configured`) |

Читання стану ніколи не падає: якщо сервіс не відповідає, крок показується як `failed` із причиною.

#### Майстер в адмінці

«Акаунти» → 🗑️ відкриває вікно з усіма сімома кроками: де, що саме і статус кожного.

- **«▶ Видалити все по черзі»** — виконує кроки по порядку й зупиняється на першому, що впав. Під кроком видно «Причина» і підказку, як зробити це вручну (зі Stripe — посилання на об'єкт у панелі). Кнопка стає **«▶ Продовжити з кроку «…»»**.
- **«▶ Виконати лише цей крок» / «↻ Повторити крок»** — один крок окремо.
- **«🔄 Перевірити ще раз»** — перечитати всі кроки (наприклад, після ручного видалення в Stripe).
- **Акаунт** видаляється, лише коли решта кроків ✅ і стоїть галочка «Розумію: видалене не повернути.». Якщо щось лишилось, сервер відповідає `steps_left: <кроки>`. Галочка «попри це» + «Видалити акаунт попри це» видаляє акаунт примусово; після цього майстер перелічує кроки, які треба доробити вручну (адресу вже не знайти за акаунтом).
- **Журнал** унизу — що й коли зроблено.

#### API

`x-admin-key` обов'язковий.

```
GET  /api/admin/erasure?id=<parentId>              → { email, steps: [{ step, status, items, count, error }] }
POST /api/admin/erasure { parentId, step, force? } → { step: { … }, gone }
```

- Крок, що впав, — це 200 зі `status: failed`, а не помилка HTTP, щоб сторінка показала причину.
- 404 `parent_not_found` — акаунта вже немає; 400 `invalid_step` — невідомий крок.

#### Видалення батьками (і `DELETE /api/admin/users`)

`AccountErasureService.eraseAll` виконує всі кроки по черзі, з `force`. На першому кроці, що впав, зупиняється, і нічого після нього не робить:

- впав Stripe → 502 `billing_unreachable`. Інакше лишилась би підписка, що списує гроші з родини, якої вже немає (Умови §8);
- впало інше → 502 `erasure_failed`.

Якщо Auth0 тут не налаштовано, крок пропускається з помилкою в журналі API. Тоді користувача в Auth0 треба видалити вручну.

#### Налаштування Auth0

Видаляти користувачів Auth0 може лише окремий M2M-застосунок тенанта Pulsar Kids «Pulsar Kids API (delete users)» з правами `read:users` і `delete:users`.

- Змінні API: `AUTH0_MGMT_DOMAIN` (сам тенант `dev-7l08kilgmxhlt387.us.auth0.com`, не `auth.pulsarkids.com`: власний домен не обслуговує Management API), `AUTH0_MGMT_CLIENT_ID`, `AUTH0_MGMT_CLIENT_SECRET`.
- Створити застосунок і записати змінні в `../.secrets/aws/api.env` та `api.dev.env`: `./scripts/auth0/mgmt-app.sh` (спершу `auth0 login --scopes read:clients,create:clients,read:client_grants,create:client_grants,update:client_grants,read:client_keys`). Скрипт повторно не створює застосунок, якщо він уже є.
- Потім `scripts/deploy.sh prod env` і `dev env`.

#### Перевірка

- Автоматично: `ApiTest.anAccountIsRemovedWithEverythingOfIts` — план, порядок кроків, Auth0, що спершу відповідає 429, відмова `steps_left`, повтор, `invalid_step`, видалення й 404 після нього.
- Вручну: `docs/test-cases/parents/account-erasure.md`.


## 📄 docs/architecture/backups.md

### Бекапи бази даних

Навіщо: уся база Pulsar Kids (акаунти батьків, діти, прогрес, оплати) лежить на одному сервері в PostgreSQL. Якщо зникне диск чи сервер, без копії поза ним дані не повернути.

#### Як влаштовано

| Що | Як |
|---|---|
| Коли | щоночі о 01:30 UTC — `.github/workflows/db-backup.yml`; вручну — GitHub → Actions → «Database backup» → Run workflow |
| Звідки | `pg_dump -Fc pulsar` запускається на сервері по SSH (ключ деплою `DEPLOY_SSH_KEY`) і йде потоком у раннер GitHub. Базу лише читає, сервер не змінює; від таймера на сервері не залежить |
| Перевірка | файл починається з `PGDMP` (формат PostgreSQL) і більший за 1 МБ; інакше запуск падає |
| Шифрування | AES-256-CBC, ключ з пароля через PBKDF2 (600 000 ітерацій), `openssl enc`. Пароль — секрет GitHub `BACKUP_PASSPHRASE` (описаний у Terraform, `infra/environments/drive`), у власника — `WonderKids/.secrets/pulsar-kids.passphrase` |
| Куди | Google Диск власника, папка **«Pulsar Kids Backups»** у корені «Мого диска» — окремо від спільної «Pulsar Kids», другий акаунт її не бачить. Файл `pulsar-<дата>-<час>.dump.enc`. Завантажує `scripts/docs-sync.mjs backup-upload` (відновлюване завантаження, повтори на 429/5xx) |
| Скільки | 14 днів (`BACKUP_KEEP_DAYS`), найновіша копія не видаляється ніколи. Одна копія ≈ 200 МБ (2026-11-23), тобто ≈ 2,8 ГБ із 15 ГБ безкоштовного Диска |
| Збій | запуск падає — GitHub надсилає власнику лист |
| Список копій | `node scripts/docs-sync.mjs backup-list` |

⚠️ **Пароль — єдиний ключ до бекапів.** Без `pulsar-kids.passphrase` жоден бекап не відкрити. Власник зберігає його ще й у менеджері паролів; файл у `WonderKids/.secrets/` — не єдина копія.

Першу копію зроблено вручну 2026-11-23 тим самим ланцюжком (перевірено: розшифровується в коректний дамп).

#### Відновлення

PostgreSQL на сервері — 18-й, тож відновлювати клієнтом 18 (`brew install postgresql@18` на Mac) або прямо на сервері.

```bash
# 1. Завантажити файл з «Pulsar Kids Backups» на Google Диску
# 2. Розшифрувати
BACKUP_PASSPHRASE="$(cat WonderKids/.secrets/pulsar-kids.passphrase)" \
  openssl enc -d -aes-256-cbc -pbkdf2 -iter 600000 -pass env:BACKUP_PASSPHRASE \
  -in pulsar-2026-11-23-0130.dump.enc -out pulsar.dump
# 3. Подивитися, що всередині
pg_restore --list pulsar.dump | head
# 4. Відновити в порожню базу (НЕ в робочу без потреби — спершу в окрему, перевірити)
createdb pulsar_restore && pg_restore --no-owner -d pulsar_restore pulsar.dump
```

Після відновлення файл `pulsar.dump` видалити: у ньому дані дітей у відкритому вигляді.

#### Ключі

База без ключів сервера відновлюється не вся: без `SECRETS_KEY` не прочитати ключі Google Speech (`wk_tts_keys`), а всі PIN дітей треба задати знову; без `JWT_SECRET` усі мають увійти ще раз. Ключі лежать у двох місцях: `WonderKids/.secrets/aws/api.env` на Mac і файл оточення на сервері.

- **Копія робиться сама перед кожним деплоєм** (`scripts/aws/deploy.sh`, крок «Копія ключів»; перегляд логів і SSH — без неї): `scripts/secrets-backup.sh` шифрує весь `.secrets` (AES-256, PBKDF2), читає архів до кінця й кладе в `~/PulsarKidsKeys` (папка лише для власника, 30 найновіших). Не вийшло — деплой зупиняється.
- **Пароль** власник задає один раз (деплой спитає сам, або `--set-pass`); він у Keychain цього Mac, служба `pulsar-secrets-backup`. Записати його ще й у менеджер паролів: зникне Mac — зникне й Keychain. Пароль інший, ніж у бекапів бази.
- **Поза цим Mac** — `scripts/secrets-backup.sh <папка>` (флешка, менеджер паролів) після зміни ключів: `~/PulsarKidsKeys` — на тому ж диску. Не поруч із бекапами бази: хто має і базу, і ключі, має дані дітей.
- **Відновити** — `--restore <файл> <порожня папка>`, подивитись — `--list <файл>`.

#### Таймер на сервері

`scripts/aws/server-setup.sh` ставить ще й нічний `pg_dump` на сам сервер (`/var/backups/pulsar`, 14 днів, таймер `pulsar-db-backup.timer`). 2026-11-23 з'ясувалося, що таймер **не ввімкнений**: setup вмикає його, лише коли база вже є, а запускали його до перенесення бази. Бекапи на Диск від нього не залежать. Увімкнути — повторний `scripts/aws/deploy.sh prod setup` (безпечний) — рішення власника; копії на тому самому диску від загибелі диска все одно не рятують.


## 📄 docs/architecture/browser-cache.md

### Кеш браузера і нові версії файлів

Як браузер тримає файли сайту й гри і чому після деплою люди бачать нове. Заголовки кешу задає лише Caddy (`scripts/aws/Caddyfile`, блок `encode zstd gzip`). Код їх не ставить.

#### Правила кешу

| Що | Адреси | `Cache-Control` | Чому |
|---|---|---|---|
| Сторінки | `/`, `*.html`, `*/`, `/play/…`, `/parents/…` | `max-age=0, must-revalidate` | Браузер щоразу перепитує сервер, тож після деплою одразу відкриває нову сторінку з адресами нових скриптів |
| Скрипти й стилі Vite | `/assets/*`, `/app/assets/*` | `max-age=31536000, immutable` (рік) | Vite дає файлу нове ім'я (`index-D__WEGtY.js`) при кожній зміні, тож старе ім'я ніколи не отримає нового вмісту |
| Картинки й відео | `*.png *.jpg *.webp *.svg *.mp4` | `max-age=604800` (тиждень) | Їх сотні (картки, «Мій світ», іконки, місяці, мешканці). Без кешу гра на мобільному інтернеті стартувала б повільно |
| Версія | `/version.json`, `/app/version.json` | `no-cache` | `scripts/version.mjs check` має бачити, яка версія працює |

Правило для `/app/assets/*` стоїть у Caddyfile нижче за правило картинок, тому перемагає. Картинки з `game/public/assets/` (аватари) теж отримують «рік, immutable».

#### Проблема: перемальована картинка зберігає ім'я

Картинки з `public/` Vite не хешує: `cards/language-alphabet-pl.webp` після перефарбування лишається з тим самим ім'ям. Поки `max-age` не минув, браузер навіть не питає сервер про цю картинку, тож нової не побачить. Так сталося 2026-12-14: гру 1.6.1 задеплоїли, а перефарбовані мовні картки браузери показували старі.

Сервер не може віддалено «скинути» кеш: браузер, якому дозволили тримати файл, до сервера не звертається. Тому розглянуті варіанти такі:

- **Нова адреса файлу після кожної версії.** Обрано.
- `Clear-Site-Data: "cache"` на сторінці. Стирає весь кеш сайту разом, у Safari (iPhone) працює ненадійно, а якщо заголовок забути, кеш чиститься при кожному відкритті. Годиться лише як разовий аварійний захід.
- `no-cache` для картинок. Кожна з сотень картинок перепитується при кожному відкритті, тож старт на телефоні повільніший.
- Service worker. У грі його немає.

#### Механізм: версія гри в адресі кожного файлу `public/`

Усі файли гри з `game/public/` отримують адресу через одну функцію `gameFile(path)` (`game/src/core/app/portal.ts`). Вона додає версію гри:

```
gameFile('cards/language-alphabet-pl.webp')  →  /app/cards/language-alphabet-pl.webp?v=1.6.1
```

- Версія — це `__PULSAR_VERSION__`. Його в збірку підставляє плагін `versionStamp` (`pulsar-kids-ui/src/vite.ts`) із `game/package.json`.
- Деплой (`scripts/deploy.sh` → `scripts/version.mjs`) піднімає версію гри, коли змінився будь-який файл у `game/` (крім тестів і `dist/`), зокрема картинка в `public/`. Тож нова картинка завжди їде з новою версією.
- Сторінка гри не кешується. Після деплою вона завантажує новий бандл, бандл просить картинки з новим `?v=`, і для браузера це нові адреси, тож він їх завантажує.
- Між деплоями кеш на тиждень працює як раніше. Після кожного деплою гри браузер один раз заново завантажує картинки, які показує.
- Caddy віддає файл без огляду на `?v=`, тож на сервері нічого не змінюється.
- Без версії (тести на Node, де `__PULSAR_VERSION__` немає) адреса лишається без `?v=`.

Через `gameFile` проходять картки хабу (`cardArt.ts`), картинки шляху (`pathArt.ts`), «Мій світ» (`thingPictures.ts`, `residentLooks.ts`, місяці, карти планет), іконки `ArtIcon`, картинки вікон і заставок, картинки шаблонів (`parts.tsx`), аватари (`avatarUrl` у `core/child/avatars.ts`).

**Правило:** нова картинка, звук чи інший файл із `game/public/` підключається лише через `gameFile(...)`, ніколи рядком `'/app/…'` чи через `import.meta.env.BASE_URL`. Інакше після перерисовки браузери до тижня (а в `/app/assets/` до року) показуватимуть стару.

#### Чого механізм не покриває

- **Сайт (`website/`).** Його картинки (`/clips/…`, `/shots/…`, `/og/…`) підключені звичайними адресами без версії. Перемальована картинка сайту з тим самим ім'ям оновиться в браузерах лише за тиждень. Поки що потрібне нове ім'я файлу або той самий підхід із версією сайту.
- **Картинки, вбудовані в CSS** через `url(/…)` з `public/`. Зараз таких у грі немає.

Пов'язане: [`versions.md`](versions.md) (як піднімається версія), [`portals.md`](portals.md) (адреси `/app/`), `scripts/aws/Caddyfile`.


## 📄 docs/architecture/checkpoint-review-levels.md

### Контрольні рівні закріплення (кожен 5-й рівень шляху)

Кожен 5-й рівень гри-шляху (5, 10, 15, …) — **контрольний**: нічого нового, **10 завдань на повторення** (у рівні з
5 завдань — 5), випадково з усіх попередніх навчальних рівнів. Рішення власника 2026-11-25, для **всіх** ігор-шляхів.
Правило для дітей і авторів ігор — `docs/games/implemented/ПРАВИЛА_ІГОР.md` §1а; як воно в коді — `game-code-implementation/level-design.md` §2а.

#### Навіщо

Звичайний рівень — 5 нових + 5 повторення з п’яти попередніх кроків (правило 1). Контрольний рівень раз на п’ять
рівнів повертає дитину до **всього** пройденого, а не лише до останніх кроків, і показує батькам і дитині: тут
закріплюємо вивчене.

#### Як влаштовано

**Навчальні кроки і рівні шляху.** Гра пишеться навчальними кроками — `SubCategory.steps`; їх знають `pool(step)`,
генератори завдань і `introFor`. Шлях дитини має після кожних чотирьох навчальних кроків контрольний рівень:

```
рівень:          1 2 3 4 [5] 6 7 8 9 [10] 11 …  249 [250]
навчальний крок: 1 2 3 4  4  5 6 7 8   8   9 …  200  200
```

`N` навчальних кроків → `N + ⌊N/4⌋` рівнів. Функції — у `game/src/core/game/engine/recall.ts`:

| Функція | Що робить |
| --- | --- |
| `CHECKPOINT_EVERY = 5` | кожен 5-й рівень |
| `isCheckpointStep(level)` | контрольний рівень чи ні |
| `contentStepFor(level)` | навчальний крок рівня (`level − ⌊level/5⌋`); контрольний — останній навчальний перед ним |
| `pathLengthFor(steps)` | довжина шляху (`steps + ⌊steps/4⌋`) |
| `pathStepOfContent(step)` | рівень, що грає навчальний крок `step` (`step + ⌊(step−1)/4⌋`) — для перенесення старих збережень |
| `checkpointSteps(level, n)` | навчальні кроки перед контрольним рівнем, кожен раз, у випадковому порядку, не більше `n` |

**Де що рахується.**

- `subSteps(sub)` (`core/child/progress/path.ts`) — довжина **шляху**. Нею користуються стор (`advanceStep`, `setStep`),
  «Мій шлях» (`PathPage`, `star-path.md`), кабінет батьків, подарунки й скрині (`pathStops`), ключі й мешканці (`world.ts`),
  каталог сайту (`game/scripts/catalog.mjs` — `steps` у `packages/catalog/src/<мова>.json`).
- `contentSteps(sub)` — навчальні кроки; `taskStepOf(sub, level)` — навчальний крок рівня. Їх беруть `useGameSession`
  (що давати генераторам), `useTaskIntro` (`getIntro`), адмінка ігор (`GamesPage`).
- `drawCandidates(module, base, count, recall, langs, endless?, checkpointAt?)` (`components/game/useGameSession.ts`):
  з `checkpointAt` збирає контрольний рівень `checkpointLevel` — з кожного кроку `checkpointSteps` по одному завданню
  (перше з `buildLevel(крок, 2)` — нове того кроку, або `generateTask`), без повторів `taskKey`; коли кроків позаду
  менше, ніж місць, проходить їх ще раз. Завдання, яке рівень додає після помилки чи простою, теж береться з кроків позаду.
- Рівень «Майстер» (шлях пройдено) бере завдання з усіх навчальних кроків, як і раніше.
- Пріоритету завданням, у яких дитина помилялася, рушій поки не дає: історії помилок за завданням немає. Вибір рівномірний.

**Що бачить дитина.** На карті шляху контрольний рівень має пунктирне коло і значок у правому верхньому куті —
дві стрілки по колу навколо зірочки (`STAR_RING` у `pathGL/ring.ts`, малюється на полотні стежки `pathGL/sprites.ts`; сама зірка кожного 5-го рівня — рожево-фіолетова, своя), атрибут `data-checkpoint="true"`,
у `aria-label` — «(рівень закріплення)». Перед рівнем звучить і показується `game.checkpoint.intro`
(«Рівень закріплення: пригадаймо вивчене!…», `useTaskIntro`), трьома мовами в `game/src/locales/app/<мова>/common.json`.
Подарунки 🎀/🎁 на кожному 5-му рівні лишились: контрольний рівень — і нагорода.

#### Перенесення збережень

До 25.11.2026 крок у сторі був навчальним кроком. `withCheckpoints` (`core/child/store/useGameStore.ts`) один раз на
збереження (позначка `path:checkpoints` у `progress`, на сервері — рядок `wk_child_progress` `path`/`checkpoints`)
переносить кожен крок гри-шляху і `#best` на `pathStepOfContent(крок)` (12 → 14): нічого вивченого не стає «новим»
і нічого нового не пропускається. Пройдений шлях (`#done`) лишається пройденим — крок стає останнім рівнем; для ігор,
чий вміст виріс (історія, 25.11.2026), позначку `#done` знято. Нова дитина і скинутий прогрес позначку мають одразу.

Наслідок: у щотижневому листі батькам за тиждень переходу кроки «виростуть» на чверть (`DigestService` рахує різницю кроків).

#### Довжина шляхів (25.11.2026)

| Гра | Навчальних кроків | Рівнів |
| --- | --- | --- |
| `math:add`, `math:sub`, `math:geometry`, `math:maze`, `math:star_path`, `geography:oceans`, `astronomy:constellations` | 200 | 250 |
| `math:mixed`, `math:balance` | 240 | 300 |
| `geography:flags` | 210 | 262 |
| `language:reading` | 140 | 175 |
| `math:fractions` | 120 | 150 |
| `math:mul`, `math:div` | 118 | 147 |
| `math:compare` | 100 | 125 |
| `math:shop` | 60 | 75 |
| 50-крокові ігри (мова, логіка, географія, `ecology:why`, `art:mixer`, `math:word_problems`) | 50 | 62 |
| `astronomy:planets` | 30 | 37 |
| `history:world_figures` | 157 | 196 |
| `history:inventions` | 115 | 143 |
| `art:colors` | 20 | 25 |
| `history:home_figures` | 71–77 за країною | 88–96 |
| `logic:patterns`, `logic:shadows`, `logic:mirror`, `nature:seasons` | 10 | 12 |
| `history:home_inventions` | 67–71 за країною | 83–88 |

#### Перевірки

- `game/tests/checkpoints.test.ts` — формули, перенесення, вибір кроків.
- `npm run check:content` — кожен контрольний рівень кожної гри-шляху (дитина України, Польщі, без країни): без
  однакових запитань, не менше трьох завдань.
- Тест-кейси: `docs/test-cases/games/history.md` (TC-HIST-002, TC-HIST-010), `docs/test-cases/platform/checkpoints.md`.
- Бізнес-специфікація: `docs/specs/features/games/history_250_upgrade.feature`.


## 📄 docs/architecture/child-avatar.md

### Аватар дитини

Хто дитина в грі: один із шести намальованих мультяшних дітей ≈8 років її статі (стать задають батьки в кабінеті).

- **Де видно:** шапка хабу (`ProfileBar`) і шторка профілю (`ChildDrawer`) — `components/avatar/ChildAvatar.tsx`: зображення на круглій підкладці кольору теми.
- **Де обирається:** у шторці профілю дитини аватар угорі — кнопка з олівцем ✏️: дотик відкриває вікно «Обери свого героя» з шістьма героями статі дитини (`AVATARS`), для пробної гри (вимкнена 2026-11-24, недосяжна) у коді лишились три дівчинки й три хлопчики (`TRIAL_AVATARS`); дотик до героя обирає його й закриває вікно. Окремого розділу в шторці немає. Вікно — `Modal` (усі вікна на z-index 60, над шторкою).
- **Як зберігається:** ключ `avatar:<id>` у `treasures` дитини (`store.setAvatar`, `core/child/avatars.ts`) — синхронізується без зміни схеми. Не обрано або обраний не тієї статі (батьки змінили стать) — перший герой статі (`avatarOf`).
- **Зображення:** `game/public/assets/avatars/<boy|girl>_0<1..6>.webp`, прозорі, 512×512; джерело й збирач — `docs/games/implemented/аватари/`.

Вікових стадій (5–11 років) немає: власник обрав одну дитину ≈8 років (2026-11-20). Майбутнє (анімації, гардероб) — `docs/future/to_do.md`.

Тест-кейси: `docs/test-cases/platform/avatar.md`


## 📄 docs/architecture/child-country-game-filtering.md

### Ігри за країною дитини

Як гра бере вміст і назву від країни дитини (2026-11-25). Звідки береться сама країна — `child-country.md`:
країна родини (`wk_parents.country`, за IP при реєстрації) або дитини в кабінеті (`wk_child_settings.country`,
«Як у родини» — `null`). У грі це `TaskConfig.country` = `settings.country ?? parentCountry`, малими (`ua`, `pl`).

#### Три способи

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

#### Історія (25.11.2026)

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

#### Нова гра

Скіли `game-task-pack` (питання 9 інтерв’ю: чи прив’язувати гру до країни і як) і `game-implementation` (перевірка
`країна / локація:` паспорта) — `.claude/skills/`. `npm run check:content` грає кожен крок для дитини України, Польщі й без країни.

#### Перевірки

- Тест-кейси: `docs/test-cases/games/history.md` (TC-HIST-009), `docs/test-cases/parents/…` (країна дитини — TC-CABINET-013).
- Бізнес-специфікація: `docs/specs/features/games/history_250_upgrade.feature`.


## 📄 docs/architecture/child-country.md

### Країна дитини

Від країни дитини залежить, що в іграх «рідне» й приходить раніше: Чорне море й Дніпро для дитини з України, Балтика й Вісла — з Польщі, Міссісіпі — зі США («Водойми», `levelOverrides`). Малі річки й озера однієї країни (Південний Буг, Світязь, Снярдви, Теннессі — `only`) дитина з іншої країни не бачить зовсім; невідома країна — лише водойми для всіх.

- **Країна батьків** — `wk_parents.country` (ISO alpha-2, малими): з геолокації (`common/geo/GeoIp`) при реєстрації; акаунтам, створеним раніше, — при першому вході після оновлення (`AccountService.rememberCountry`). Батьки можуть змінити її у «⚙️ Налаштуваннях акаунта» → «🌍 Країна родини» (з 2026-11-21: збереження несе `parentCountry`, `AccountStateWriter.saveState` записує його, порожнє — лишає як було). Віддається в збереженні як `parentCountry` (лише коли відома).
- **Країна дитини** — `wk_child_settings.country` / `settings.country`: обирають батьки в кабінеті («🌍 Країна дитини», список 192 країн, назви — браузера мовою кабінету, `core/app/countries.ts`). `null` — «Як у родини: <країна>» (або «Як у родини (ще не вказано)», коли країна родини невідома).
- **У грі** — `TaskConfig.country` = країна дитини або батьків (`useGameSession`); однакова для завдання мовою екрана й мовою голосу (тому не мова й не валюта).
- `check:content` проганяє кожен крок ще й як для дитини з України та з Польщі.

- **Ігри країни** — історія має картки «Видатні Постаті/Винаходи {Країна}» і бере свої постаті раніше у світових іграх: `child-country-game-filtering.md`.

Тест-кейси: `docs/test-cases/parents/cabinet.md` (TC-CABINET-013), `games/geo_oceans.md` (TC-OCEANS-004), `games/history.md` (TC-HIST-009).


## 📄 docs/architecture/demo-access.md

### Демо за email

> **Статус:** зроблено 2026-12-05, ще не розгорнуто. **Специфікація:** `docs/specs/features/email-demo-access.feature` (погоджена власником 2026-12-05). **Чернетка й історія рішень:** `docs/future/architecture/demo-by-email.md`.

Батьки вводять на сайті лише пошту, і гра відкривається одразу. Auth0 потрібен тільки перед оплатою: він підтверджує, що адреса їхня.

#### Як це влаштовано

```mermaid
sequenceDiagram
  participant S as Сайт (demo.ts)
  participant A as API (DemoService)
  participant G as Гра (adoptDemoHandoff)
  participant M as Resend
  S->>A: POST /api/demo/start {email, lang, source}
  A->>A: wk_parents (confirmed_at = NULL), без дитини; 7 днів права «Базового», далі «Безкоштовного»
  A-->>M: подія DemoBegun → лист demo-started-<мова>
  A-->>S: token (батьки)
  S->>G: /play/…#demo=<token>~<childToken>
  G->>G: сесія дитини — у грі, сесія батьків — у сховищі кабінету
```

- **Демо-акаунт — це звичайний рядок `wk_parents` з порожнім `confirmed_at`.** Окремої таблиці немає. Прогрес, діти, час, план і листи працюють тим самим кодом. Підтвердження лише ставить дату. У стовпця `confirmed_at` (`TIMESTAMPTZ`, SQL погоджено 2026-12-05) для всіх наявних акаунтів стоїть дата створення.
- **Початок демо — `POST /api/demo/start`** (`web/demo/DemoController`, `service/demo/DemoService`). Що відповідає API:

  | Ситуація | Відповідь | Що далі |
  |---|---|---|
  | Підтверджений акаунт уже є | `account_exists` (409) | вікно веде на вхід із `login_hint` |
  | Демо з цією адресою вже почали | `demo_exists` (409) | вікно веде на «Отримати код на пошту»: `parent-login?otp=1&email=<адреса>` — код Auth0 із пошти, без пароля |
  | 11-та спроба за годину з однієї IP-адреси | `too_many_demos` (429) | (`PER_HOUR = 10`, лічильник у пам'яті) |
  | Інакше | 200 | `{ token, childToken, childId, user }` |

  Чужий акаунт демо не відкриває ніколи.
- **Сесії передаються у фрагменті адреси** (`DEMO_HANDOFF` = `#demo=`, `@pulsar/platform`). Фрагмент не потрапляє на сервер. Гра одразу прибирає його з адреси та історії.
  - `adoptDemoHandoff` (`core/account/auth/useAuthStore.ts`, викликається в `main.tsx`) кладе сесію дитини в портал гри, а сесію батьків — у сховище кабінету. Тож «Батькам» відкривається без входу.
  - Зі сторінки гри відкривається саме ця гра (`/play/<module>/<sub>`). Якщо Безкоштовний план її закриває, дитина без вікна «закрито» потрапляє в галактику цієї гри (`core/app/demoArrival.ts`, `GamePage`).
- **Сайт** (`website/src/scripts/demo.ts`, `starburst.ts`). Кожна кнопка демо — «Спробувати демо →» на першому екрані й унизу головної (`a[data-demo-start]`) і «Грати в цю гру» (`a[data-trial]`) — відкриває одне вікно `dialog[data-demo]` (є в шаблонах `index.html` і `games.html`): поле пошти, під ним не відмічена галочка «Не хочу отримувати поради й пропозиції Pulsar Kids на пошту» (діє й для кнопки Google; що вона записує — `emails.md`, «Галочка при реєстрації») і згода з умовами й політикою дрібним рядком на всю ширину вікна (два короткі рядки на телефоні). Поки вікно відкрите, падуча зірка не падає. Без JavaScript посилання ведуть, як і раніше, на реєстрацію. `Lead` для пікселя й `trial_click` для GA4 рахуються під час натискання кнопки (`START_LINKS`).
  - **Зірки.** Надіслана адреса розбиває вікно на мозаїку в його кольорах (canvas, без бібліотек). Шматки від кнопки розлітаються зірками, а темний фон тим часом стає нічним небом гри — тим самим, що на екрані завантаження гри (`#boot` у `game/index.html`). Поки зірки летять (щонайменше 1,1 с), API створює акаунт, а сторінка гри підвантажується (`<link rel="prefetch">`).
  - Демо готове: зірки відлітають «варпом» від центру й лишають порожнє небо, і сторінка переходить у гру. Гра бачить `#demo=` ще в `<head>` (клас `demo-arrive`), тож на тому ж небі проступають зірки й виринає Сонячна система завантаження. Далі показується хаб.
  - Відмова (`account_exists`, `demo_exists`, помилка): зірки злітаються назад у вікно, і воно знову показує, що сталося, з кнопкою далі.
  - `prefers-reduced-motion`: без шматків, небо лише проявляється й зникає. Повернення кнопкою «назад» (bfcache) прибирає шар.
- **Підтвердження — тільки через Auth0.**
  - Якщо демо-акаунт намагається почати оплату, `POST /api/billing/checkout` відповідає `confirm_required` (403).
  - `CheckoutStep` тоді показує «Підтвердьте акаунт, щоб оплатити» і кнопку «Підтвердити акаунт». Кнопка закриває сесію демо й веде на `parent-login?otp=1&email=<адреса>&plan=…&period=…&children=…&offer=…`. Так само бейдж «Демо-режим» → «Зберегти назавжди» (`DemoModeBadge`). Без відомої адреси — як раніше, реєстрація (`?signup=1`).
  - Auth0 відкривається з `login_hint` (`LOGIN_HINT_PARAM`).
- **Вхід кодом із пошти (Auth0 Passwordless Email OTP)** — рішення власника 2026-12-06 (`docs/archive/2026-12-06/[PK] SPEC_Auth0_Email_OTP_For_Unconfirmed_Demo_v1.md`).
  - Непідтверджене демо підтверджують і відкривають знову без пароля: `?otp=1` (`OTP_PARAM` у `@pulsar/platform`) → `Auth0Login` кличе `loginWithRedirect` з `connection: 'email'` і `login_hint` — Auth0 одразу на екрані коду для цієї адреси, без вибору способу входу. Звичайний вхід («Увійти», «Створити акаунт батьків», `account_exists`) — без змін: пароль або Google. Якщо Auth0 повернув помилку, на сторінці входу є кнопка «Увійти або зареєструватися» — звичайна форма з паролем і Google.
  - Лист із 6-значним кодом (10 хв) шле Auth0 сам, мовою `user_metadata.lang` → `request.language` (з `ui_locales`) → `uk`. Лист — `passwordless_email` у `scripts/auth0/emails/words.json`, збирає `build.mjs` у `dist/connections/email.json`; з'єднання `email` (стратегія `email`, реєстрація дозволена, захист від перебору) створює/оновлює й вмикає для застосунку «Pulsar Kids Parents» `scripts/auth0/emails.sh passwordless` (з'єднання `con_FEs29xol1AFcFlY5`, застосунки — через `connections/{id}/clients`).
  - **Identifier First** у тенанті (`PATCH prompts {identifier_first: true}`, той самий скрипт; так власника 2026-12-06): без нього Universal Login на `connection=email` показує форму з паролем. Звичайний вхід через це двокроковий: спершу адреса (і кнопка Google), потім пароль. Перевірено 2026-12-06: `connection=email&login_hint=…` → одразу `/u/login/passwordless-email-challenge`, Auth0 уже надіслав код.
  - API нічого нового не робить: ID-токен з'єднання (`sub` = `email|…`) несе `email_verified: true`, `LoginController` шукає батьків за адресою, `AccountService.confirm` ставить `confirmed_at` і повертає `created = true`. Покриває `@api` «Код із пошти підтверджує демо без пароля» (`DemoSteps`, підставний тенант).
  - Користувач Auth0 з кодом — окремий від користувача з паролем чи Google; для нас це той самий акаунт, бо ключ — адреса.
  - **Повторний вхід без пароля.** Auth0 не поєднує пароль і код в одному вході: на звичайному вході (адреса → пароль) переходу на код немає, а пароля в такого акаунта нема (знайдено 2026-12-06, `pulsar233@yopmail.com`). Тому:
    - пристрій пам'ятає адресу останнього входу кодом (`localStorage` `pk.auth0.codeEmail`, `Auth0Login`: `sub` = `email|…`); «Увійти» без параметрів веде одразу на код для неї. Вхід паролем чи Google і «Інша пошта» її забувають;
    - на іншому пристрої вікно демо на сайті з цією адресою отримує `account_exists` з `byCode: true` (`Auth0Users.codeOnly`: усі користувачі Auth0 адреси — `email|…`; Management API не відповів — `false`) і веде на код; кнопка листа «Ви почали демо» (`DemoService.resume`) теж;
    - лишається: «Увійти» на новому пристрої, де ще не входили кодом, показує форму з паролем. Звідти — через вікно демо на сайті або кнопку листа.
  - **Після коду — пароль, і лише тоді доступ** (рішення власника 2026-12-06, «сценарій 2: усе через Auth0»). І для демо, і для нового акаунта («Створити акаунт», `?signup=1` — тепер теж спершу код):
    1. код із пошти → `POST /api/auth/login`: акаунт підтверджено (`confirm`, `created`), але якщо в Auth0 в адреси ще немає користувача з паролем (`Auth0Users.hasPassword`: жодного `auth0|…`), відповідь має `needsPassword: true` і `proof` (`core/account/CodeProofs`: HMAC, 30 хв, акаунт + адреса). Сесію браузер не бере (`PASSWORD_NEEDED` у `useAuthStore`), `proof` — у `sessionStorage`;
    2. `Auth0Login.setPassword` → реєстрація Auth0 (`connection: Username-Password-Authentication`, `screen_hint: signup`, `login_hint`) — одразу крок пароля з уписаною адресою. **Пароль вводять лише на сторінці Auth0**, наш API його не бачить;
    3. назад — ID-токен користувача з паролем ще з `email_verified: false`; разом із `proof` API вважає його підтвердженим і каже Auth0 `PATCH users/{id} {email_verified: true}` (`Auth0Users.verifyEmail`, M2M «Pulsar Kids API (delete users)» з `update:users`). Кабінет відкривається. Лист Auth0 «Підтвердіть пошту» все одно приходить (вимкнути не можна) — його посилання вже нічого не міняє;
    4. без `proof` (хтось реєструє чужу адресу з паролем) — як раніше `email_not_verified`, чекати посилання з листа Auth0.
    Якщо батьки кинули крок пароля, наступний вхід (пам'ять пристрою або вікно демо) знову дає код → пароль. Management API не налаштовано чи не відповів — кроку пароля немає (`hasPassword` → true), вхід кодом як раніше. Покривають `@api` «Після коду батьки задають пароль…» і «Пароль без коду не підтверджує адреси».
  - Після входу `LoginController` викликає `AccountService.confirm`. Вхід рахується як реєстрація (`created = true`). Дитина з прогресом лишається, бо акаунт той самий: ключ — адреса, а Auth0 підтвердив, що вона належить цій людині.
  - Вибір плану повертається через звичайний офер у посиланні (`PaywallGate`).
- **Демо-тиждень: усі ігри (reverse trial)** — рішення власника 2026-12-06 (`docs/archive/2026-12-06/[PK] SPEC_Demo_Started_Email_Upgrade_v1.md`).
  - Умови демо задаються в Stripe, у metadata продукту `pulsar_free`: `demo_days` (скільки днів, ціле > 0) і `demo_plan` (`basic` або `family`, чиї права має демо). Читає їх `CatalogProducts.demoDays` / `demoTier`, віддає `service/billing/subscription/allowance/DemoTerms` (`days()`, `tier()`, `weekEnd(parent)`, `until(parent, now)`). Немає ключа, хибне значення або каталог не прочитано — `Defaults.DEMO_FULL_GAMES_DAYS` = 7 і «Базовий» (рішення власника: демо — з правами «Базового»).
  - Перші `demo_days` днів від `created_at` непідтверджений акаунт без підписки має права плану `demo_plan` (зараз «Базовий»: усі ігри, одна дитина, денний ліміт 15 хв, без налаштування часу). Рахує `PlanAllowanceService.allowanceOf` (а за ним `limitsOf`, `closedGames`, сервер, що не пускає в закриту гру): коли Stripe каже «Безкоштовний», а `demoTerms.until(parent, now)` ще не минув, береться `planRights.of(demoTerms.tier())`.
  - Лист `DEMO-started` бере дні теж звідси (`DemoLetter` → `demoTerms.days()`): тема (`DEMO_SUBJECT` контакту), заголовок `TITLE`, речення вступу `TERMS`, «Дні 1–N:» (`WEEK_DAYS`) і «З (N+1)-го дня:» (`AFTER_DAY`) — з формою числа (`mail.demo.{subject,title,terms,week,text}.one|few|many`, `mail.demo.after`).
  - Змінити умови: Stripe → Products → «Pulsar Kids Free» → Metadata → `demo_days` / `demo_plan`, у пісочниці й у продакшні окремо. Деплой їх не пише (`scripts/stripe-four-plans.mjs prepare` ставить `7` / `basic` лише продукту, який створює). Сервер бачить нове значення за ≤ 5 хв (кеш `CatalogService`); уже відкриті демо рахуються від `created_at` за новим числом.
  - Стан акаунта (`GET /api/state`, `AccountStateReader.getState`) поруч із `confirmed: false` несе `demoFullGamesUntil` (ISO), поки тиждень триває і платний режим увімкнено; гра кладе його в `useGameStore.demoFullGamesUntil` для бейджа.
  - З 8-го дня — права «Безкоштовного» без обмеження днів: ігри першого тижня, яких немає в плані, показуються закритими, клік відкриває звичайний `PaywallGate`, а `CheckoutStep` перед оплатою просить код із пошти. Акаунт не видаляється: правило прибирання (30 днів без активності) те саме.
  - Підтвердження пошти без оплати тиждень не продовжує: підтверджений акаунт на «Безкоштовному» має його ігри.
  - Покривають `@api` «На перших днях демо відкриті всі ігри», «З 8-го дня демо — Безкоштовний план…», «Підтверджена пошта без оплати не продовжує тижня всіх ігор» (`DemoSteps`, `@stripe` — Stripe-пісочниця).
- **Листи.**
  - На непідтверджену адресу йде лише один лист: `demo-started` (`MailKind.DEMO`, `mail/service/letters/DemoLetter`, подія `DemoService.DemoBegun` — модуль `service` не залежить від `mail`). Порядок (рішення власника 2026-12-06): заголовок «Демо відкрито — усі ігри на 7 днів», адреса демо (`EMAIL`) і золота кнопка «Відкрити кабінет і гру» (`CABINET_URL`) угорі; плашка «Як влаштовано ваше демо» (дні 1–7 — усі ігри, з 8-го — безкоштовні базові); три завдання (`gallery`: магазин, змішування фарб, загадки); три тези «Сімейного» (`point`); картка плану (`payCard`) з бейджем (`TRIAL_BADGE`) і другою кнопкою (`UPGRADE_BUTTON`, `UPGRADE_URL`). Пробні дні «Сімейного» беруться зі Stripe для країни родини (`EngagementPerks.facts().trialDays()`, як у листах залучення) з формою числа (`mail.demo.badge.trial.*`, `mail.demo.upgrade.trial.*`): «7 днів безкоштовно · Без реклами» і «Спробувати «Сімейний» 7 днів безкоштовно». Без пробного періоду (або коли каталог не прочитано) — «Без реклами» і «Обрати «Сімейний»». Цін у листі немає. «Усі ігри на 7 днів» у заголовку — наш демо-тиждень (`Defaults.DEMO_FULL_GAMES_DAYS`), не Stripe.
  - **Кнопка листа впускає в демо без входу** (рішення власника 2026-12-06). Посилання — `api.…/api/demo/resume?token=<id>.<підпис>` (`core/demo/DemoTokens`: HMAC від `JWT_SECRET` зі своєю метою, не сесія; `MailLinks.demo`). `DemoResumeController` → `DemoService.resume` відповідає 302:
    - `&next=family` (друга кнопка листа, `MailLinks.demoFamily`) додає до адреси кабінету `?plan=family&period=year`: гра запам'ятовує офер (`core/app/offer.ts`), і `PaywallGate` одразу відкриває оплату «Сімейного» на рік; для демо `CheckoutStep` спершу просить код із пошти. Для підтвердженого акаунта той самий план іде в адресу входу;
    - акаунт не підтверджено — у кабінет `/parents/parent#demo=<сесія батьків>~<сесія дитини>`, тим самим фрагментом, що й сайт; `adoptDemoHandoff` на кабінеті приймає й сесію без дитини (якщо всі профілі видалено). Перехід рахується як візит, тож таке демо не видаляється за 30 днів;
    - акаунт уже підтверджено (Auth0) — на звичайний вхід `/parents/parent-login?email=<адреса>`: після підтвердження посилання з листа більше не впускає;
    - токен чужий або акаунта вже немає — на вхід.
    Токен без строку дії: він живе, доки живе непідтверджене демо. Хто отримав лист, той і власник скриньки, тож посилання не відкриває нічого, чого він не мав би.
  - Звіт, закриті ігри, залучення, неактивність, зміни умов і розсилки непідтверджений акаунт оминають (`MailOutbox.stillWanted` та фільтри сервісів).
  - Програма залучення рахує дні від підтвердження.
- **Прибирання.** `asyncjobs/DemoSweepJob` (→ `DemoService.sweep`) щогодини видаляє через `AccountErasureService` кожен непідтверджений акаунт, яким не користувались 30 днів (`COALESCE(last_seen_at, created_at)`).

#### Що свідомо інакше, ніж у чернетці

- Сесія демо — звичайні JWT нашого API у фрагменті адреси, а не cookie `pk_demo`. На проді API живе на іншому піддомені, тож cookie туди не доходила б без зміни Caddy. Окремий хеш токена в базі теж не потрібен.
- **З 2026-12-06 дитини автоматично не створюється** (рішення власника). Сайт веде в кабінет `/parents/parent?add=child[&game=<модуль:гра>]#demo=<сесія батьків>~`: одразу відкривається форма нової дитини (`ChildManager`), а після створення в картці дитини світиться й прокручується в поле зору «Відкрити гру» (`CabinetButton glow`, до натискання). Гру зі сторінки гри `adoptDemoHandoff` запам'ятовує (`rememberWantedGame`), і кабінет пропонує її (`WantedGameBanner`). Абзаци вище про хаб і «Зірочку» описують поведінку до 2026-12-06.
- **Бейдж демо** (`components/demo/DemoModeBadge`): поки акаунт не підтверджено (`confirmed: false` у стані акаунта, `useGameStore.confirmed`), лише вгорі кабінету (з хабу дитини прибрано 2026-12-11 — дитячій грі він не потрібен):
  - у демо-тиждень (`demoFullGamesUntil` у майбутньому) — «Демо-тиждень: відкрито всі ігри (лишилось N дн.)» і кнопка «Зберегти назавжди»;
  - після нього, коли план закриває ігри, — «Демо-режим: відкрито базові ігри», «Зберегти назавжди» і «Відкрити всі ігри»: у кабінеті вона відкриває вікно планів, у хабі веде в кабінет із `?openPaywall=1` (`core/app/closedGames.ts`, без списку ігор — просто плани);
  - платний режим вимкнено (нічого не закрито) — «Демо-режим: прогрес збережено на цьому пристрої».
  «Зберегти назавжди» відпускає сесію батьків демо (`letParentsSessionGo`; сесія дитини лишається) і відкриває реєстрацію Auth0 з адресою демо (`/parent-login?signup=1&email=`). Вхід через Auth0 (поштою чи Google) з тією ж адресою підтверджує саме цей акаунт (`AccountService.confirm`). Кнопка «Увійти» на сайті одна для всіх — Auth0 Universal Login; на сторінку входу під час демо нікого не викидає.

#### Що ще не зроблено

- `@ui`-сценарії специфікації позначені `@wip`. Шлях сайт → email → гра → кабінет 2026-12-05 перевірено вручну (Playwright, 390×844). Вікно «Підтвердити акаунт» на оплаті локально не перевірено, бо платний режим там вимкнено. Відповідь API `confirm_required` покриває `@api`.
- Розгортання: спершу шаблони листів у Resend (пункт деплою «Шаблони листів»), потім API, потім сайт і гра.


## 📄 docs/architecture/docs-sync.md

### Документи ↔ Google Диск ↔ Gemini

Навіщо: власник працює з документацією в блокноті Gemini і там же створює нові документи (архітектура, ігри, продукт). Тож:

- **Два зібрані джерела для блокнота Gemini.** `docs/docs-gemini-notebook.md` («Docs Gemini Notebook») — уся чинна документація проєкту; `.claude/skills-gemini-notebook.md` («Skills Gemini Notebook») — усі наші скіли, тобто як Claude Code робить роботу. На Диску кожен файл лежить окремим Google Doc.
- **Третє джерело — «Gemini Skill Pulsar Kids»** (`docs/skill-gemini-notebook.md`): інструкція для Gemini — що в джерелах, як шукати (мапа, заголовки `📄 <шлях>`), як відповідати і як готувати новий документ для `inbox_NotebookLM`. Збирається тим самим скриптом, список розділів і частин у ньому — з поточних блокнотів.
- **Мапа навігації.** На початку кожної частини блокнота — «🧭 Мапа навігації»: розділ → документ (шлях, назва, перший рядок) → у якій частині він лежить; та сама мапа в усіх частинах. У заголовку — «Версія вмісту» і «Оновлено» (час, коли вміст востаннє змінився; при перезбиранні без змін не рухається).
- **Нічого не губиться.** Документ із папки, якої немає в списку розділів (нова підпапка `architecture/`, нова папка в `docs/`), потрапляє в розділ «Інші документи»; поза блокнотом лише `archive/`, `inbox/`, `future/`, `env-aws-prod/`. (До 2026-11-28 `architecture/code-guide/` у блокнот не потрапляв.)
- **Розбиття на частини.** Якщо блокнот не вміщається в один Google Doc (понад 900 тис. символів; Google Doc тримає близько 1 млн), скрипт продовжує його у файлах `_2`, `_3`…: `docs-gemini-notebook_2.md` → Google Doc «Docs Gemini Notebook_2». Ріже між розділами або між документами, а не посеред документа. У кожній частині є свій заголовок («частина 2 з 2»), зайві частини видаляються. До блокнота Gemini треба підключити всі частини.
- **Документи живуть на GitHub, на Диск іде лише зібране для Gemini.** Самі документи (`docs/`) і скіли (`.claude/skills/`) на Диск більше не копіюються (до 2026-12-11 там були дзеркала `docs/` і `.claude/`). Команда читає їх у репозиторії `pulsar-kids-team` (розділ «Копія для команди» нижче).
- **Gemini → `docs/inbox/`.** Документ, який власник затвердив у Gemini, зберігається в папку Диска `inbox`. Скрипт забирає його в `docs/inbox/`, а далі все йде звичним процесом `inbox-processor` (розкладання → approve → імплементація → `docs/archive/<дата>/`).

#### Папка на Диску

Усе лежить в одній папці власника — «Pulsar Kids», <https://drive.google.com/drive/folders/1J5ntE2C1pUOdKjh9zO65WhTQ7asHkIgM> (`DRIVE_ROOT` у скрипті; `GDRIVE_ROOT_FOLDER_ID` підміняє):

| На Диску | Що | Звідки |
|---|---|---|
| `Docs Gemini Notebook` (+ `_2`, `_3`…) | Зібрана чинна документація | `docs/docs-gemini-notebook.md` (+ `_2.md`…) |
| `Skills Gemini Notebook` (+ `_2`…) | Зібрані наші скіли | `.claude/skills-gemini-notebook.md` (+ `_2.md`…) |
| `Gemini Skill Pulsar Kids` | Інструкція для Gemini: як працювати з блокнотами | `docs/skill-gemini-notebook.md` |
| `inbox_NotebookLM/` (+ `taken/`) | Спільна вхідна папка другого акаунта (NotebookLM, Gemini) | шлюз копіює звідси в `inbox/` (розділ нижче) |
| `inbox/` (+ `inbox/synced/`) | Приватна вхідна папка основного акаунта: копії з `inbox_NotebookLM` | → `docs/inbox/`; забране переноситься в `inbox/synced/` |

#### Що входить у блокноти

Обидва збирає `scripts/docs-notebook.mjs` (Node, без залежностей). Перезбір без змін дає ті самі файли: дати в них немає, лише хеш вмісту.

**Docs Gemini Notebook:**

| Входить (чинне) | Не входить |
|---|---|
| `docs/README.md`, `product/`, `games/implemented/ПРАВИЛА_ІГОР.md` | `archive/`: історія |
| `architecture/` (рішення) і `architecture/api-code-implementation/`, `game-code-implementation/`, `website-code-implementation/` | `inbox/`, `future/`: не опрацьоване, не погоджене |
| `games/implemented/<гра>/…`: опис гри; з пакета завдань (`<!-- game-task-pack v1 -->`) лише паспорт | `env-aws-prod/`: IP сервера й номери акаунтів |
| `test-cases/` | файли лише з JSON-завданнями, `build/`, `pack/`, `.venv`, історичні файли зі списку `HISTORICAL` у скрипті |

**Skills Gemini Notebook** — наші скіли по рівнях (шляхи від `WonderKids/`): карта `WonderKids/.claude/skills/README.md`, загальні скіли робочої папки (справжні папки, якщо є), `pulsar-kids/.claude/skills/` (сайт і гра), `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/` (маркетинг) і `wonderkids-marketing-handoff/.claude/skills/` (портал: Автопілот, студія, `connect-project`). Від кожного скіла йдуть `SKILL.md` і решта його `.md`. Сторонні скіли (`npx skills`, `.agents/skills/`) не входять. Папки поза репозиторієм читаються, якщо вони є на машині, тож повний skills-блокнот збирається на комп'ютері власника.

У кожному блокноті документи йдуть розділами із заголовком `📄 <шлях>`, а власні заголовки документа опущено на два рівні.

#### Коли збирається і як потрапляє на Диск

- **Лише з деплоєм у prod.** `scripts/deploy.sh` запускає `docs-notebook.mjs` перед `git add`, лише коли деплой іде в prod (prod або dev + prod); деплой лише в dev блокнотів не збирає й на Диск нічого не шле. `scripts/autopush.sh` збирає їх лише на гілці `main` (push у `main` — це деплой у prod). Тож у продакшн-коміті блокноти завжди свіжі, а в dev-комітах можуть відставати.
- **На Диск** їх кладе `scripts/docs-sync.mjs push`: збирає заново й надсилає кожен файл окремим Google Doc, а зайві частини видаляє. `push` запускає лише деплой у prod (`deploy.sh`, пункт «Документи», типово увімкнений для prod і недоступний для dev) або GitHub `docs-drive.yml` на push у `main`. Старт сесії Claude Code і `inbox-processor` нічого на Диск не шлють. Вручну: `node scripts/docs-sync.mjs push`.
- `node scripts/docs-notebook.mjs --check` повертає помилку, якщо блокнот застарів: це готова перевірка для CI.

**З GitHub Actions** (`.github/workflows/docs-drive.yml`): кожен push у `main`, що зачіпає `docs/` чи `.claude/`, кладе на Диск блокноти (і лише їх) **як закомічені** (`push --prebuilt`: у CI немає папки маркетингу, тож Skills Notebook там не перезбирається). Потрібні два секрети репозиторію: `GOOGLE_OAUTH_CLIENT` і `GOOGLE_DRIVE_REFRESH_TOKEN`. Їх один раз кладе `scripts/docs-drive-ci-setup.sh` після `login` на Mac власника. Без секретів workflow лише попереджає й нічого не ламає. Токен має доступ до всього Диска власника; якщо репозиторій колись стане публічним, токен треба відкликати на <https://myaccount.google.com/permissions>.

##### Коли що синхронізується

| Напрям | Коли |
|---|---|
| Репозиторій → Диск (лише блокноти Gemini й інструкція для Gemini) | `deploy.sh` у prod з пунктом «Документи» (до деплою); GitHub `docs-drive.yml` — push у `main`, якщо коміт не з `deploy.sh`; вручну `node scripts/docs-sync.mjs push`. Деплой у dev — ніколи |
| `docs/`, `.claude/skills/` → репозиторій `pulsar-kids-team` (`projects/`) | GitHub `team-docs.yml` — кожен push у `main`, що їх зачіпає; вручну в Actions |
| `inbox_NotebookLM` → `inbox` (копія від основного акаунта) | GitHub `drive-intake.yml`: кожен push у `main`, запит із Mac (старт сесії, `pull --fresh`), вручну в Actions |
| Диск `inbox` → `docs/inbox/` | старт сесії Claude Code; `node scripts/docs-sync.mjs pull --fresh` (так починає скіл `inbox-processor`) |
| База даних → «Pulsar Kids Backups» | щоночі GitHub `db-backup.yml` (`backups.md`) |

##### Журнал змін блокнотів

Поруч із кожним блокнотом — його журнал: `docs/docs-gemini-notebook.changelog.md` і `.claude/skills-gemini-notebook.changelog.md`. Кожен рядок — нова версія: коли зібрано (UTC), версія (та сама, що «Версія вмісту» в заголовку блокнота), які документи додано / змінено / прибрано, і колонка **«На Диску»**: `—`, доки версію не надіслано, і `✓ <час>`, коли всі частини блокнота вже на Диску. Рядок пише `docs-notebook.mjs` (лише коли блокнот змінився), відмітку — `docs-sync.mjs push`. Журнали лежать у репозиторії (на Диск не йдуть). Останні 300 версій.

##### Помилка зупиняє все

`scripts/deploy.sh` збирає блокноти й надсилає їх на Диск **одразу після тестів, до будь-якого деплою й коміту**. Якщо блокнот не зібрався або хоч одну частину не надіслано — деплой зупиняється, нічого не задеплоєно, не закомічено, не запушено. Так само `scripts/autopush.sh` не комітить, якщо блокнот не зібрався. Тому відмітка «✓ на Диску» потрапляє в той самий коміт. Поки йдуть блокноти, Диск і Terraform, у фоні вже збираються API й гра першого середовища: збірка лише створює файли тут, а якщо щось зупинило деплой, її теж зупиняють.

##### Як виглядає заливка

- Надсилаються лише блокноти Gemini (частини одночасно) й інструкція для Gemini; наприкінці — підсумок «N з N надіслано, N без змін, N видалено».
- Надіслане раніше й незмінене (md5) не повторюється.
- **Помилки** не зупиняють решту: наприкінці — список «⚠️ Не надіслано на Диск» з причиною кожного файла: «немає доступу (403)» (акаунт не має права на файл чи папку — поділіться нею як «Редактор» або увійдіть іншим акаунтом), «не знайдено (404)», «немає доступу до файла на диску» (локальний файл не читається). Тоді скрипт завершується з кодом 1. Прострочений вхід (401) зупиняє одразу: `node scripts/docs-sync.mjs login`.
- **Під час деплою** — пункт меню `scripts/deploy.sh` **«Документи»** (увімкнений за замовчуванням; з командного рядка — `deploy.sh prod drive …`): одразу після тестів, до деплою й коміту, `push` усього, що змінилось; помилка зупиняє деплой. Без цього пункту блокноти все одно перезбираються перед комітом, але на Диск не йдуть. Коміти з рядком `Deploy:` GitHub (`docs-drive.yml`) пропускає, щоб файли не надсилались двічі одночасно.

#### Шлюз `inbox_NotebookLM` → `inbox` (захист від другого акаунта)

NotebookLM і Gemini працюють під **другим** акаунтом. Він кладе документи в спільну папку `Pulsar Kids/inbox_NotebookLM` (там у нього права «Редактор»), а сам приватний `inbox` не бачить.

- Файл, який поклав другий акаунт, **належить йому**: він може видалити його будь-коли й звідки завгодно, тож перенесення в іншу папку від цього не захищає.
- Тому шлюз робить **копію від імені основного акаунта** в приватний `inbox`. Власник копії — основний акаунт; другий акаунт її не бачить і видалити не може. Основний акаунт може видаляти все.
- Оригінал переноситься в `inbox_NotebookLM/taken/`, щоб другий акаунт бачив, що документ уже забрано. Якщо Диск цього не дозволить, оригінал лишається на місці: копія вже в безпеці. Повторно файл не копіюється, бо на копії записано ID оригіналу (`appProperties.pulsarSrc`).
- **Копіює одне місце — GitHub Actions** (`.github/workflows/drive-intake.yml`, команда `docs-sync.mjs intake` від імені основного акаунта, секрети `GOOGLE_OAUTH_CLIENT`, `GOOGLE_DRIVE_REFRESH_TOKEN`). Його запускають:
  - кожен push у `main`;
  - старт сесії Claude Code на Mac (хук просить `gh workflow run`, сам не копіює);
  - `node scripts/docs-sync.mjs pull --fresh` — просить запуск, чекає на нього, потім забирає `inbox` → `docs/inbox/` (так починає скіл `inbox-processor`);
  - вручну: Actions → «Drive intake» → Run workflow.
- Поки шлюз не відпрацював, файл лежить лише в `inbox_NotebookLM` і належить другому акаунту.
- `node scripts/docs-sync.mjs share <email другого акаунта>`: читання всієї папки «Pulsar Kids» (блокноти) і запис лише в `inbox_NotebookLM`, ніколи в `inbox`.
- Інфраструктура шлюзу в Terraform — `infra/environments/drive` (`infrastructure.md`): Drive API в GCP і секрети GitHub. Папки на Диску Terraform не описує (такого ресурсу немає): їх створює й тримає `docs-sync.mjs`.

Чому не Cloud Run з ТЗ (`docs/archive/2026-11-23/google_drive_pulsar_kids (2).md`): функція працює від сервісного акаунта, а він на особистому Диску не може створювати файли, тобто зробити копію, а перенесення не міняє власника. Workload Identity Federation теж не діє від імені особистого Gmail. Деталі — `docs/future/architecture/drive-vault-cloud-run.md`.

#### Скрипт синхронізації

`scripts/docs-sync.mjs` (Node 18+, без залежностей, Google Drive REST API v3):

| Команда | Що робить |
|---|---|
| `login` | Один раз: вхід власним Google-акаунтом власника (відкривається браузер), токен → `WonderKids/.secrets/google/drive-token.json`. Створює `docs/` і `inbox/` у папці «Pulsar Kids» |
| `pull` | Файли з кореня `inbox/` → `docs/inbox/`. Google Doc експортується в `.md`, Google Sheet — у `.csv`, звичайні файли завантажуються як є. Після збереження файл на Диску переноситься в `inbox/synced/`. Ім'я, що вже зайняте, отримує суфікс ` (2)` |
| `push [--dry-run]` | Блокноти (зібрані заново, з частинами `_2`…) → Google Docs `Docs Gemini Notebook…`, `Skills Gemini Notebook…`, `Gemini Skill Pulsar Kids`. Лише змінене (md5 у `appProperties`); зайві частини видаляються. Нічого іншого з репозиторію на Диск не йде. З `PULSAR_LIVE_PROGRESS=1` (так його запускає `deploy.sh`) друкує рядки «▶ …» про частини блокнотів |
| `share <email>` | Інший Google-акаунт (якщо Gemini працює не під акаунтом власника): папка «Pulsar Kids» на читання, `inbox/` на запис |
| `status` | Чи є вхід і посилання на папки |
| `hook` | Для SessionStart hook (`WonderKids/.claude/settings.json`, таймаут 30 с): лише `pull` (Диск `inbox/` → `docs/inbox/`); `push` — справа деплою в prod. Без входу мовчить, а помилка мережі дає один рядок |

Вхід власника (OAuth), а не сервісний акаунт: сервісний акаунт не має місця на особистому Диску, і кожне його завантаження падає з помилкою `storageQuotaExceeded`.

#### Налаштування (один раз)

Файли — у `WonderKids/.secrets/google/` (поза git):

| Файл | Що |
|---|---|
| `oauth-client.json` | OAuth-клієнт «Desktop app» проєкту Google Cloud `pulsarkids-512310` (той самий, що для GA4) |
| `drive-token.json` | Refresh-токен, який пише `login` |
| `drive-docs.json` | ID папок `docs`, `inbox`, `synced` усередині «Pulsar Kids» (скрипт пише сам) |

1. Увімкнути **Google Drive API**: <https://console.cloud.google.com/apis/library/drive.googleapis.com?project=pulsarkids-512310> (без нього скрипт покаже це посилання).
2. **OAuth consent screen → Publishing status: «In production».** У режимі «Testing» Google відкликає токен через 7 днів. Верифікація для власного використання не потрібна: Google лише покаже «застосунок не перевірено» → «Продовжити».
3. `node scripts/docs-sync.mjs login` — увійти акаунтом, який має право редагувати папку «Pulsar Kids».
4. Якщо Gemini під іншим акаунтом: `node scripts/docs-sync.mjs share <email>`.
5. `node scripts/docs-sync.mjs push` — перше заливання.
6. У блокноті Gemini додати джерела → Google Диск → «Pulsar Kids» → `Gemini Skill Pulsar Kids`, `Docs Gemini Notebook` і `Skills Gemini Notebook` (з усіма частинами `_2`…). Нові документи з Gemini зберігати в `inbox_NotebookLM/`.

#### Копія для команди (`pulsar-kids-team`)

Команда (QA, дизайнер) працює в репозиторії `yuriiluchyshyn/pulsar-team` без коду. Туди копіюються:

| Звідси | Туди | Без |
|---|---|---|
| `docs/` | `projects/project_docs/` | `env-aws-prod/` (IP, номери акаунтів), `inbox/` (ще не опрацьоване), файлів блокнотів Gemini |
| `.claude/skills/` | `projects/project_skills/` | файлів блокнотів Gemini |

- Копіює `scripts/team-docs-sync.sh <шлях до pulsar-kids-team>` в один бік (видалене тут зникає й там). Його запускає GitHub `.github/workflows/team-docs.yml` на кожен push у `main`, що зачіпає `docs/` чи `.claude/skills/`.
- Доступ — deploy key репозиторію `pulsar-kids-team` з правом запису (лише в цей один репозиторій); приватна половина — секрет `TEAM_REPO_DEPLOY_KEY` цього репозиторію. Без секрету workflow лише попереджає.
- У `pulsar-kids-team` ці папки не правлять: зміна — pull request сюди.

#### Обмеження

- Блокноти оновлюються лише в один бік: правки на Диску перезапишуться наступним `push`. Правити треба `docs/` (або через Gemini → `inbox/` → `docs/inbox/`).
- Картинки, PDF і дані пакетів ігор на Диск не йдуть: Gemini потрібен текст.
- Інші типи Google (Slides, Forms) `pull` пропускає з повідомленням.


## 📄 docs/architecture/emails.md

### Листи: черга, щотижневий дайджест, підписки

**Правило (власник, 2026-11-25):** листи, які вміє надсилати сервіс, яким ми користуємося, надсилає він — оплата → Stripe, вхід → Auth0; наш модуль — лише для листів, яких жоден сервіс не вміє.

Модуль листів API — `api/src/main/java/com/pulsarkids/api/mail/` — окремий пакет зі своїми адресами, правилами, таблицями й планувальником. **Кожен наш** лист іде через нього: дайджести — через чергу, решта (листи з сайту власнику, відповіді — шаблони Brevo `SITE_LETTER-to-owner`, `OWNER_ANSWER-reply`) — одразу через `MailSender`. Листи про оплату (квитанції, невдале поновлення, 3-D Secure, кінець тріалу) з 2026-11-25 шле Stripe, не цей модуль (`api-code-implementation/billing.md`, «Листи про оплату»). Усі записуються в журнал листування, і разом із вхідними листами на `hello@` власник бачить їх в адмінці «📬 Пошта».

#### З 2026-12-07 усю пошту шле Brevo

Рішення власника 2026-12-07: «перенести всі темплейти з ресент і відключити його… налаштувати автоматизацію». Resend у коді більше немає; де нижче ще згадано Resend, це історія.

- **Відправка** — `core/brevo/Mail` → `core/Brevo.sendMail` (`POST /v3/smtp/email`): листи з власним HTML (пересилання власнику, відповіді з «Пошти»), шаблони за назвою листа (`mail/model/MailTemplate`, `Brevo.templateId`, кеш назва → id; мова — параметр `LANG`), відкладені листи (`scheduledAt`) і їх скасування (`DELETE /v3/smtp/email/{messageId}`). Ключ — `BREVO_API_KEY`; він потрібен для відправки навіть без `BREVO_SYNC`. Id листа Brevo (`messageId`) лежить у колонці `wk_mail_log.resend_id`: назва колонки лишилась від Resend (перейменування — зміна схеми, лише з «так» власника).
- **Шаблони — один на лист, три мови всередині** (з 2026-12-07; `scripts/brevo-templates.mjs [--apply]`, деплой → «Шаблони листів»). **Тека `pulsar-kids-mail-templates/email-templates/`** (до 2026-12-08 — `resend/`): `uk/`, `en/`, `pl/` — джерела, `<назва>.html` кожною мовою (частину пишуть `scripts/engagement-templates.mjs` і `scripts/service-templates.mjs`); `templates.json`, `mocks/`; **`brevo/` — автогенерована** (`brevo-templates.mjs --build`, і кожен запуск скрипта, і деплой): кожен лист рівно таким, яким іде в Brevo, — `<назва>.html` з трьома мовами всередині й `subjects.json`; руками не правити, тест `scripts/brevo-templates.test.mjs` ловить застарілу. 14 шаблонів, назва — назва листа без мови (`mail/model/MailTemplate`):
  - **листи сервера** `WITHDRAWAL-receipt`, `LOCKED_GAMES-evening`, `INACTIVE-account-deletion`, `NOTICE-terms-change` — API шле з даними; мова — `{% if params.LANG == "pl" %}…{% elif params.LANG == "en" %}…{% else %}…` (українська — для решти), `{{{X}}}` стає `{{ params.X | safe }}`: Brevo сам екранує `{{ … }}`, а сервер передає вже екрановані слова (`MailHtml.escape`), тож `| safe` — щоб не екранувати двічі. Лист, що чекав у черзі ще зі старою назвою (`inactive-uk`), іде новим шаблоном, мова — з назви (`MailTemplate.of`, `langOf`);
  - **листи сценаріїв Brevo** `DEMO-started`, `WEEKLY_REPORT-digest`, `PLAN_WELCOME-new-plan`, `ENGAGEMENT-day-<zero|one|three|seven|fourteen>` — усе читають з контакту (`{{ contact.DEMO_X }}`, `WEEK_X`, `PLAN_X`, `E<день>_X`; `MANAGE_URL` — спільний), мова — `contact.MAIL_LANG`. День залучення тримає ще листи «грали» і «ще не грали» (`{% if contact.PLAYED %}`): в API сценаріїв немає розгалужень. Змінна — до 2000 символів (`Mail.MAX_VARIABLE`), атрибут Brevo тримає до 10 000.
  - Старі `<назва>-<мова>` і `auto-…` (60 шт.) лишаються, доки працює API до деплою; список — `node scripts/brevo-templates.mjs --prune`, видалення (`--prune --apply`) — лише з «так» власника після деплою. Видалити можна лише вимкнений шаблон (скрипт спершу ставить `isActive: false`).
- **Адмінка «Пошта» → «Шаблони»** читає шаблони з Brevo (`core/brevo/MailTemplates`), показує змінні як `{{{X}}}` (тож приклади `mocks/` ті самі); шаблон із трьома мовами видно рядком на кожну мову (`<id>.<мова>`, псевдонім `<назва>-<мова>`), день залучення — ще й на кожен лист (`<id>.played.<мова>`, `<id>.new.<мова>`).
- **Сценарії Brevo — код: `scripts/brevo-workflow.mjs`** (усі чотири; `--only "<назва>"` — один). Кожен стартує, коли контакт потрапляє в свій список (тека «Pulsar Kids»; `BrevoList`), з дозволеним повторним входом:
  - «Залучення · день 0», «· день 1», «· день 3», «· день 7», «· день 14» (id 6–10, списки id 16–20) — листи залучення, ланцюжком, нижче;
  - «Лист демо» (id 3, список «Лист демо» id 13) — шаблон `DEMO-started`, потім контакт виходить зі списку;
  - «Звіт тижня» (id 4, список «Звіт тижня» id 14) — шаблон `WEEKLY_REPORT-digest`, потім вихід зі списку;
  - «Новий план» (id 5, список «Новий план» id 15) — шаблон `PLAN_WELCOME-new-plan`, потім вихід зі списку.
  Усі — чернетки (створено 2026-12-07 і 2026-12-08), вмикає власник (`--activate`) після деплою; `--activate` ще й перекладає родин, що вже лежать у списку вимкненого сценарію, щоб він для них почався. `--apply` робить і список, якого бракує, і поле `ENGAGEMENT_LETTER_STATUS`. Старий одинарний сценарій «Програма залучення» (id 2) і його список (id 8) замінено ланцюжком: видалити руками після деплою (скрипт і деплой нагадують помаранчевим).
  **Деплой оновлює сценарії сам** (крок «Шаблони листів» → `brevo-workflow.mjs --stale --apply`): сценарій, у якого в Brevo інші кроки, паузи, списки чи застаріла копія листа, зберігається заново (`shape` порівнює будову). Що вміє лише редактор Brevo, скрипт пише рядком `MANUAL: …`, а `deploy.sh` показує помаранчевим «✋ Зробіть руками» з інструкцією: вимкнений сценарій, немає умови виходу, старий сценарій і список до видалення. Умову виходу API приймає (`exit_conditions`, перевірено 2026-12-08), тож редактор не потрібен.
  **Сценарій шле свою копію шаблону**, не сам шаблон: Brevo, зберігаючи сценарій, копіює кожен його шаблон (та сама назва, новіший id, `source_template_id` — наш; API її не змінює — 404). Тож **після зміни шаблону сценарію треба ще раз `node scripts/brevo-workflow.mjs --only "<назва>" --apply`** — сценарій візьме свіжу копію, стара лишиться осиротілою (видаляти — лише з «так» власника). Наш шаблон назви — найстаріший (найменший id): так його шукають `brevo-templates.mjs`, `brevo-workflow.mjs` і `core/Brevo.templateId`.
- **Лист сценарію передає `mail/service/brevo/BrevoLetters`**: пише слова листа в контакт (`MailTemplate.attribute`: префікс + назва змінної, тема — `<префікс>SUBJECT`), виймає контакт зі списку сценарію й кладе знову (вхід і запускає сценарій). У журналі лист — «надіслано» без id Brevo; повернення (вебхук `hard_bounce`…) знаходить його за адресою: останній такий лист за 3 дні (`MailInbox.gaveBack`). Без Brevo (`BREVO_SYNC` не `on`, Brevo не відповідає) іншого шляху немає: у журналі «не надіслано» з причиною, помилка в журналі сервера. Лист «зараз» із шаблону сценарію (перегляд звіту власником) — `BrevoLetters.now`: спершу слова в контакт адресата, потім звичайна відправка шаблону.
- **Програма залучення — ланцюжок із п'яти сценаріїв Brevo «Залучення · день N»**, по одному на лист. Кожен стартує, коли контакт потрапляє у свій список: чекає (15 хв, 1, 2 дні; день 7 — добу), шле лист дня (лист «грали» чи «ще не грали» обирає сам шаблон за `PLAYED`), пише етап у поле контакту **`ENGAGEMENT_LETTER_STATUS`** (`day_0_sent`…`day_14_sent`) і кладе контакт у список наступного листа, а зі свого виймає. Сценарій дня 3 після листа чекає ще 3 дні й пише `day_7_code_needed`: тоді сервер робить особисті коди в Stripe, пише слова днів 7 і 14 у контакт, ставить `day_7_waiting` і кладе контакт у «день 7»; кодів немає — `day_7_no_code`, лист не йде, помилка в журналі сервера (один раз, коли родину затримано; далі — info), повтор з кожним проходом (кожні 10 хв) — **5 повторів** (`EngagementService.CODE_RETRIES`, лічильник — поле контакту `ENGAGEMENT_CODE_TRIES`). Не вийшло й тоді — статус `day_7_code_failed` (`day_14_code_failed`), помилка в журналі сервера і рядок «не надіслано» з причиною `no_promo_codes` в адмінці «Пошта» (`wk_mail_log`, `kind` `engagement_7`); більше сервер не пробує. Спробувати знову — поставити в контакті Brevo `day_7_code_needed`. Хто в програмі, вирішує сервер (`EngagementService.forBrevo`: `Engagement.blocked` — програма ввімкнена, акаунт підтверджений, згода, «Поради й пропозиції» — і план Безкоштовний); `BrevoSync` кожні 10 хв читає контакти (статус і списки — `Brevo.contacts`) і кладе нову родину в «день 0». Вийшла з програми (купила план, відписалась, програму вимкнено) — сервер виймає її з усіх списків, сценарій її відпускає (умова виходу «Contact removed from list»), статус лишається; повернулася — сервер кладе її в список наступного листа за статусом (`EngagementStatus.next`). Стан родини живе лише в Brevo. **Міграція зі старої схеми:** до переходу листи залучення слав сервер і писав їх у журнал `wk_mail_log` (`kind` `engagement_N`); контакт без статусу й без списку, у якого такий лист у журналі є, `BrevoSync` веде далі після останнього з них (`BrevoSync.carried`), а не з дня 0. Нових рядків `engagement_N` журнал не отримує, тож це лише перехід; статус у Brevo завжди важить більше. **Сценарії — код: `scripts/brevo-workflow.mjs`** (Brevo Automation API): без ключів перевіряє (`validate`), `--apply` створює чернетку або оновлює (очікування зберігають id і родин на них, листи ставляться заново — Brevo копіює шаблон у сценарій), `--activate` вмикає (лише з «так» власника). Ключ — `BREVO_ADMIN_API_KEY`, інакше `BREVO_API_KEY` з `.secrets/brevo.env`: лише звичайний (Standard) ключ. Вікна «вечір 18:00–20:30 за часом родини» в Brevo немає (власник погодився, 2026-12-07).
- **Слова листів — атрибути контакту**, які пише сервер: `E<день>_<ЗМІННА>` (`E0_PLAN`, `E7_YEAR_PRICE`…), з `_P` / `_N` для того, що листи «грали» / «ще не грали» кажуть по-різному (`SUBJECT`, `INTRO`, `YEAR_URL`, `MONTH_URL`); `MANAGE_URL` — один на всіх; мова листа — `MAIL_LANG` (кабінет → країна → англійська), шаблон дня (`ENGAGEMENT-day-…`) має всі три мови й обирає за ним. Тема — `{{ contact.E<день>_SUBJECT }}` (день 0) чи `{% if contact.PLAYED %}{{ contact.E<день>_SUBJECT_P }}{% else %}…_N{% endif %}`. Листи днів 7 і 14 (ціни, особисті коди в Stripe) сервер пише, лише коли черга листа дня 7 (статус `day_7_code_needed`, за добу до нього) або родина вже в списку дня 7 чи 14: коди не робляться для тих, хто пішов раніше; код діє 10 днів, тож і день 14 у них влазить. Атрибутів, яких бракує, сервер створює сам.
- **Сервер листів залучення не шле** (з 2026-12-08 власний прохід — `pass`, `sendNow`, `timeline`, вечірні вікна, повтори відмов — видалено разом з кодом): шле лише сценарій Brevo. Що справді пішло — у Brevo (звіт сценарію, «Відкрити в Brevo»). Специфікація `engagement-letters.feature` перевіряє членство й атрибути контакту, які дає `forBrevo`, і паузи `SCHEDULE` у `scripts/brevo-workflow.mjs`.
- **Повернені листи** — вебхук Brevo (transactional, id 2724934: `unsubscribed`, `hardBounce`, `blocked`, `invalid`, `error`) → `POST /api/mail/brevo?token=` → `MailInbox.gaveBack`: рядок журналу «не надіслано» з причиною.
- **Вхідні на `hello@`** — Brevo Inbound (на Free є): MX `in.pulsarkids.com` → `inbound1/2.sendinblue.com` (`infra/environments/prod/brevo.tf`), ImprovMX пересилає `hello@` ще й на `hello@in.pulsarkids.com`, Brevo шле лист цілком на `POST /api/mail/inbound?token=BREVO_WEBHOOK_TOKEN` (`MailInbox.take`, формат `items[]`: `MessageId`, `From`, `Subject`, `RawTextBody`, `RawHtmlBody`, `Attachments`). Вхідні через Resend так і не були підключені (на проді не було `RESEND_INBOUND_SECRET`).
- **З 2026-12-08 (власник: «в адмінці більше не потрібно секції листи … перевір, які ще листи є на нашому бекенді, і перенеси їх у Brevo»):**
  - На картці акаунта в адмінці немає блоку «Листи»; поруч із «Відкрити в Stripe» — **«Відкрити в Brevo»** (контакт родини: листи, списки, сценарії; `GET /api/admin/users?part=consoles` → `brevo`). Сторінки «Звернення» (`/admin/feedback`) й «Аркуші: пошта» (`/admin/leads`) прибрано, як і API розкладу листів акаунта (`GET /api/admin/engagement?parentId=`, `POST /api/admin/engagement`): зупинити чи почати програму однієї родини — у Brevo.
  - **Жодного листа з HTML нашого коду:** ще два шаблони — `OWNER_ANSWER-reply` (відповідь власника з «Пошти», мова — родини за адресою, інакше українська) і `SITE_LETTER-to-owner` (лист із форми сайту власнику, мовою власника, Reply-To — автор, файли вкладено; `MailSender.sendTemplate(Outgoing, MailTemplate, …)`). Разом 14 шаблонів.
  - **«Керувати листами» в кожному листі родині:** до `MANAGE_URL` у звіті, закритих іграх і днях залучення додались `DEMO-started`, `PLAN_WELCOME-new-plan`, `INACTIVE-account-deletion`, `NOTICE-terms-change` (атрибут `MANAGE_URL` тепер у кожного контакту родини — `BrevoSync.attributesOf`). Без нього лишаються `WITHDRAWAL-receipt` (акаунт уже видалено разом із контактом Brevo — керувати нічим), `OWNER_ANSWER-reply` (особиста відповідь, не розсилка) і `SITE_LETTER-to-owner` (власнику).
  - **Пошта для аркушів — лише в Brevo:** список «Аркуші» (`BrevoList.SHEETS`) і, якщо не відмічено «Не хочу новин» у вікні аркушів, «Новини»; у нашій базі не зберігається (`SheetLeadService` → `BrevoSync.sheetLead`; Brevo недоступний — помилка в лозі). Розсилку новин цим контактам шле кампанія Brevo з його власним посиланням відписки. Специфікація — `brevo-letters.feature`, Rule «Пошта, залишена для друку аркушів…». Адреси, які наша база тримала раніше (`wk_sheet_leads`), після деплою переносить у «Аркуші» (без «Новин»: їм обіцяли лише нові аркуші) `asyncjobs/SheetLeadsMoveJob` → `SheetLeadService.moveOld`, потім видаляє таблицю; без Brevo нічого не видаляє.
  - **Видалено невикористане (власник: «все що не використовується видаляй»):** таблиця `wk_feedback_replies` і колонка `wk_feedback.status`, колонки підписок і `funnel_*` у `wk_parents`, `scripts/resend-templates.mjs`, змінні `RESEND_*`; у Brevo — 5 старих шаблонів `auto-engagement-*` і список «Your first list». Старі шаблони `<лист>-<мова>` (1–45) ще шле прод до деплою — їх прибрати після нього (`brevo-templates.mjs --prune --apply`, лише ці номери); копії сценаріїв 60–69, 87, 89 API Brevo не видаляє (404) — лише в редакторі Brevo.
- **Ліміти Free:** 300 листів на добу (наші й сценарію разом; `MAIL_DAILY_LIMIT` черги — 100), сценарії — до 2 000 контактів за весь час, підпис «Sent with Brevo».

#### Відправник

- Батькам і родинам — **`Pulsar Kids <hello@pulsarkids.com>`** (`MAIL_FROM`; рішення власника 2026-11-20). Окремо реєструвати адресу в Resend не треба: там підтверджено весь домен `pulsarkids.com` (Resend → Domains). Відповіді батьків ідуть на `hello@` → ImprovMX → Gmail власника і копія в Brevo Inbound → «📬 Пошта».
- Пересилання листів із форми сайту власнику — `FEEDBACK_FROM` = `Pulsar Kids <feedback@pulsarkids.com>` (з 2026-11-23; до того стояла тестова `onboarding@resend.dev`, яка доходить лише до власника акаунта Resend).

#### Скриньки: де що налаштовано

Окремих поштових скриньок немає — адреса `…@pulsarkids.com` це псевдонім. Три сервіси:

| Сервіс | Що робить | Де |
|---|---|---|
| **ImprovMX** (безкоштовний план) | приймає листи на домен і пересилає | app.improvmx.com → `pulsarkids.com` → Aliases |
| **Resend** | відправляє від імені домену з DKIM (підтверджено весь домен — будь-яка адреса `@pulsarkids.com`) | resend.com → Domains |
| **Gmail власника** | читання й відповіді («Надсилати пошту як» через `smtp.resend.com`, див. нижче) | Gmail → Облікові записи та імпорт |

Псевдоніми ImprovMX (стан на 2026-11-23):

| Псевдонім | Куди | Навіщо |
|---|---|---|
| `hello` | Gmail власника | адреса для батьків (`MAIL_FROM`, `CONTACT_EMAIL`); **адреси Resend Inbound у ньому ще немає** — тому вхідні листи в «📬 Пошта» не потрапляють, лише в Gmail (як додати — «Як підключити вхідні») |
| `*` (catch-all) | Gmail власника | будь-яка інша адреса: `feedback@` і всі нові (`support@`, `info@`…) приймають листи без окремого псевдоніма |

**Нова адреса** (напр. `support@`): приймати — вже працює через `*`; окремий псевдонім потрібен лише щоб пересилати її інакше. Відповідати з неї в Gmail — «Надсилати пошту як» з тими ж SMTP-даними, що й `hello@` (ключ `gmail-hello`), інакше лист піде без DKIM `pulsarkids.com`. Сервер відправляє з неї — лише через змінну (`MAIL_FROM` / `FEEDBACK_FROM`) і `./scripts/deploy.sh prod env`. Логотип — лише в адрес з акаунтом Google (зараз тільки `hello@`, див. «Логотип відправника»). Нову адресу записати в таблицю вище.

#### Домен і листи з Gmail (SPF, DKIM, DMARC)

Великі поштовики (Yahoo, Gmail, Outlook) приймають лист від `@pulsarkids.com` лише з підписом **DKIM нашого домену**; SPF сам по собі не рахується. Тому **кожен** лист від `@pulsarkids.com` має виходити через Resend — і з сервера, і з Gmail власника.

| Запис (Route 53, зона `Z0968984125QT640LUNFP`) | Значення | Навіщо |
|---|---|---|
| `pulsarkids.com` MX | `mx1/mx2.improvmx.com` | вхідна пошта → ImprovMX → Gmail власника + Resend Inbound |
| `pulsarkids.com` TXT | `v=spf1 include:spf.improvmx.com include:_spf.google.com ~all` | SPF кореня (пересилання ImprovMX) |
| `resend._domainkey.pulsarkids.com` TXT | `p=MIGf…` (ключ Resend) | **DKIM** — підпис усіх листів, що йдуть через Resend |
| `send.pulsarkids.com` MX + TXT | `feedback-smtp.eu-west-1.amazonses.com`, `v=spf1 include:amazonses.com ~all` | адреса повернень Resend (SPF для неї) |
| `_dmarc.pulsarkids.com` TXT | `v=DMARC1; p=none; rua=mailto:hello@pulsarkids.com` | DMARC (з 2026-11-23): нічого не блокує, звіти на `hello@`; вимога Gmail/Yahoo для розсилок |

`_dmarc` додано напряму через API Route 53 — у `infra/` (Terraform, лише `import`) його ще треба імпортувати. Коли звіти покажуть, що чужих відправників немає, `p=none` можна підняти до `p=quarantine`.

##### Чому повертався лист із Gmail (2026-11-23)

Gmail власника надсилав від `hello@pulsarkids.com` («Надсилати як») своїми серверами (`209.85.x.x`) з підписом DKIM `gmail.com`. Yahoo відповів `550 5.7.9 … Yahoo requires this sender to authenticate with DKIM. SPF alone is not sufficient`. Рішення — Gmail надсилає `hello@` через SMTP Resend, і лист отримує DKIM `pulsarkids.com`.

##### Як налаштувати Gmail (власнику, один раз)

Ключі API Claude у форми не вводить — це кроки власника.

1. **Resend** → [API Keys](https://resend.com/api-keys) → **Create API key**: назва `gmail-hello`, Permission **Sending access**, Domain **pulsarkids.com**. Скопіювати `re_…` (показується один раз). Ключ сервера (`RESEND_API_KEY` у `.secrets/aws/api.env`) **не чіпати й не використовувати** для Gmail — окремий ключ можна відкликати, не зупиняючи листи сервера.
2. **Gmail** → ⚙️ → Усі налаштування → **Облікові записи та імпорт** → «Надсилати пошту як» → біля `hello@pulsarkids.com` **змінити дані** → Далі:
   - SMTP-сервер `smtp.resend.com`, порт `465`, **SSL**;
   - ім'я користувача `resend`, пароль — ключ `re_…`.
   Зберегти зміни. (Якщо `hello@` там ще немає — «Додати іншу адресу», ті самі поля; Gmail надішле код підтвердження на `hello@`, він прийде через ImprovMX у той самий Gmail.)
3. **Перевірити**: надіслати з Gmail від `hello@` лист на будь-яку адресу Yahoo чи Outlook → у отриманому листі «Показати оригінал» має бути `DKIM: PASS` з доменом `pulsarkids.com` і `DMARC: PASS`. Лист піде й через ліміт Resend (100 на день на безкоштовному плані — спільний із сервером, `MAIL_DAILY_LIMIT`).

##### Перевірка DNS

```bash
for n in pulsarkids.com _dmarc.pulsarkids.com resend._domainkey.pulsarkids.com send.pulsarkids.com; do
  echo "== $n"; dig @ns-411.awsdns-51.com +short TXT $n; done
```

Питати авторитетний сервер (`ns-411.awsdns-51.com`): локальний DNS може тримати стару порожню відповідь.

#### Логотип відправника (аватар у поштовику)

Поштовик показує біля «Pulsar Kids» картинку, лише якщо знає її для адреси відправника; інакше — першу літеру адреси («h»). Кодом листа (HTML, заголовки) цього не задати.

**Як є зараз (з 2026-11-23): акаунт Google на `hello@pulsarkids.com`** з фото профілю — логотипом. Це звичайний безкоштовний акаунт Google з наявною адресою (не Gmail-скринька і не Workspace): пошта як і раніше йде через ImprovMX і Resend, MX-записи не змінювались. Ім'я в акаунті — «Pulsar Kids»; власник акаунта — власник проєкту (його дата народження, пароль у нього). Фото бачать отримувачі в **Gmail** (з'являється за кілька годин — день-два); Apple Mail, Outlook і Yahoo його не бачать.

- Картинка — `pulsar-kids-ui/assets/email-avatar-1024.png` (1024×1024, квадрат того самого фіолетового неба, тож коло Gmail обрізає лише фон), джерело — `LOGO` (`pulsar-kids-ui/src/icons/icons.ts`), малює `node scripts/brand-icons.mjs`. Знак — той, що вже стояв у профілі Google (кругле фіолетове небо, золота планета, рожеве кільце, біла зірка); з 2026-12-02 він той самий на сайті, у грі, в іконках і в листах (власник), тож міняти фото профілю не треба, хіба для однакових відтінків.
- `feedback@pulsarkids.com` акаунта Google не має: її листи бачить лише власник.

**BIMI (логотип у всіх поштовиках) — не зроблено, свідомо.** Потрібні: DMARC `p=quarantine` або `reject` (зараз `p=none`, див. вище), логотип у SVG Tiny PS, запис `default._bimi.pulsarkids.com`. Без сертифіката логотип покажуть лише Yahoo/AOL; Gmail і Apple вимагають **VMC** (≈1000–1600 $/рік, потрібна зареєстрована торгова марка — її немає) або **CMC** (≈1000 $/рік, логотип має бути публічно на сайті щонайменше 12 місяців — сайт молодший). Ціни приблизні, перевірити перед купівлею. Повернутись — коли DMARC буде `quarantine` і з'явиться торгова марка або мине рік.

#### Як влаштовано

```
DigestService / будь-який модуль ──queue──► wk_mail_outbox (pending)
                                                │  asyncjobs/MailJobs: щохвилини, лише MAIL_SENDING=on
                                                ▼
                                      MailOutbox.dispatch ──► Resend (core/brevo/Mail: text + html + List-Unsubscribe)
                                                │
                                   sent · failed (5 спроб) · skipped (батьки відписались)
```

- **Черга в базі, а не SQS/Lambda/SES.** Рішення власника від 2026-11-20: Resend уже налаштований на домені, а черга в Postgres дає те саме — лист переживає перезапуск, недоступний Resend пробується ще раз, запит батьків не чекає на пошту. Пам'яті сервера (2 GB) не додає. Перейти на SES — це замінити один виклик у `MailOutbox.dispatch`.
- **`wk_mail_outbox`** — лист записано повністю (тема, текст, HTML, адреса відписки) до відправки. Статуси `MailStatus`: `pending` → `sent` | `failed` (після 5 спроб; пауза між спробами 5 · n² хв) | `skipped` (перед відправкою акаунт перевіряють ще раз: відписались або акаунт вимкнено). Зберігаються 90 днів.
- **Ліміт** — `MAIL_DAILY_LIMIT` листів за 24 години (100 — безкоштовний план Resend на день); решта чекає.
- **Планувальник** `asyncjobs/MailJobs` (Spring `@Scheduled`, не lazy; усі джоби за розкладом — у пакеті `asyncjobs`) працює лише там, де `MAIL_SENDING=on` — у production. На dev (копія бази з реальними адресами) і в тестах листи тільки накопичуються. Перші запуски — через 2–3 хв після старту: старт API не торкається бази.
- **Тексти** — `messages{,_uk,_pl}.properties`, ключі `mail.*` (`MailText`, `DigestSubject`), мовою кабінету батьків (`wk_parents.lang`), інакше країни (UA → uk, PL → pl), інакше англійською. HTML — одна вузька колонка з inline-стилями, без картинок (`MailHtml`), поруч текстова версія.

#### Журнал листування й вхідні листи («📬 Пошта»)

- **`wk_mail_log`**: кожен лист, наш (`out`: тип `MailKind`, від кого, кому, тема, текст, HTML, назви вкладень, id Resend, `sent`/`failed`) і отриманий (`in`). `address` — інша сторона розмови: для пересланого листа з сайту — той, хто писав. Розмова — усі листи з однією адресою; акаунт знаходиться за поштою. Зберігається 24 місяці.
- **Вхідні** — Brevo Inbound (вище, «Вхідні на `hello@`»): `POST /api/mail/inbound?token=BREVO_WEBHOOK_TOKEN` кладе лист у журнал; той самий лист двічі не зберігається.
- **Адмінка «📬 Пошта»** (`/admin/mail`, `MailboxPage`): «💬 Листування» — розмови (адреса, акаунт, остання тема, надіслано/отримано, непрочитані — і лічильник біля розділу), розмова з текстами листів (HTML — у пісочниці `iframe sandbox`, без скриптів і завантажень) і відповідь, що йде з `hello@` і лягає в ту саму розмову; «📤 Черга» — черга дайджестів (колишні «Звіти → Листи»).


#### Шаблони в Resend (історія, до 2026-12-07)

Усі листи родинам зі сталим виглядом — шаблони Resend: `withdrawal`, `digest`, `engagement-day-*` (дев’ять), `locked-games`, `inactive`, `notice`, кожен `-uk|en|pl`. **Джерело — `pulsar-kids-mail-templates/email-templates/`**: `templates.json` (назви, теми, змінні) і `<назва>.<мова>.html`. Правити тут, а не в дашборді Resend: наступне перенесення перезапише зроблене там руками.

- **Перенесення** — `scripts/deploy.sh` → «Шаблони листів» (`deploy.sh prod templates`): у меню видно, скільки шаблонів відрізняється; на кроці — які саме й рядки, що зміняться, і одразу перенесення в Brevo; далі сценарії Brevo, чиї копії шаблонів застаріли, зберігаються знову (`brevo-workflow.mjs --stale --apply`: стан сценарію — чернетка чи ввімкнено — лишається), а коли в деплої йде API — шаблони, яких жоден лист більше не називає, видаляються (`brevo-templates.mjs --prune --apply`; копії, які тримає сценарій, Brevo видаляє лише у своєму редакторі — крок їх пропускає). Згода власника — один Enter під планом деплою («План: … · разом ~…»): після нього більше нічого не питається (`-y` — без цього питання). Лише з prod (шаблони одні на prod і dev) і після коду.
- Скрипт `scripts/resend-templates.mjs` і ключ `RESEND_ADMIN_KEY` видалено 2026-12-08; перевірку «три мови, змінні в HTML = `templates.json`» робить `scripts/brevo-templates.test.mjs`.
- **Не шаблони:** відповіді власника й пересилання листів із сайту — вільний текст (змінна шаблону — до 2000 символів). Листи Auth0 і Stripe шлють вони самі.
- **Шаблони не правлять руками:** їх пишуть `node scripts/engagement-templates.mjs` (програма залучення; перед записом видаляє старі файли `engagement-day-*`) і `node scripts/service-templates.mjs` (звіт, закриті ігри, неактивний акаунт, зміни умов, відмова) зі спільного вигляду `scripts/mail-layout.mjs`: темно-фіолетова шапка (градієнт, під ним суцільний `#2E1065`) зі знаком і двоколірною назвою, картки-акценти, одна кнопка на всіх листах — золота «пігулка» пейволу (`button`; власник, 2026-12-02), на всю ширину телефона, 600 px.
- **Знак у шапці** — `brand/mail/logo-spin.gif` (96×96, показано 48): той самий круглий знак, що біля «Pulsar Kids» у Gmail (золота планета, рожеве кільце), іскра летить кільцем, зірка мерехтить (власник, 2026-12-02). Перший кадр — увесь знак, бо Outlook показує лише його: `node scripts/brand-icons.mjs`. Попередній `logo-orbit.gif` лишається на сайті для вже надісланих листів. Адреса `/brand/mail/`, а не `/assets/` — там файли збірки з хешем і вічним кешем.
- **Три завдання в листі дня 1** — справжні екрани гри («Магазин», «Вгадай Прапор», «Водойми») в рамці телефона, `brand/mail/tasks/{shop,flags,oceans}-<мова>.png` (`node scripts/mail-tasks.mjs`, тимчасовий акаунт на тестовому сервері). Картки в ряд, на телефоні одна під одною; назви-перемикачі — завжди в один рядок; де поштовик лишає радіокнопки (Apple Mail) — карусель. Усе, що ховає картку, питає `:checked`, тож без нього видно всі три.
- **Порядок:** картинки живуть на сайті, тож сайт деплоїться раніше за шаблони. Старі шаблони (`engagement-*`, `engagement-day-one|three|seven-*`) видалено з Resend 2026-12-01.
- **Перегляд в адмінці:** «Пошта» → «Шаблони» — усі шаблони з Resend, кожен із прикладом даних, які власник міняє в панелі праворуч; приклади — `pulsar-kids-mail-templates/email-templates/mocks/<назва>.json`. Як усе влаштовано — [`mail-templates.md`](mail-templates.md); новий шаблон — скіл `mail-templates`.
- **Terraform** цього не веде: у провайдерів Resend немає ресурсу шаблону й публікації (перевірено 2026-12-01).

#### Щотижневий дайджест

- **Коли:** п'ятниця, 18:30 за часовим поясом батьків. Лист — шаблон Brevo `WEEKLY_REPORT-digest` (три мови; джерело `pulsar-kids-mail-templates/email-templates/digest.<мова>.html`), шле його сценарій Brevo «Звіт тижня» (з 2026-12-07): з 18:30 API рахує тиждень, пише слова листа в контакт (`WEEK_INTRO`, `WEEK_STORY`… і тему `WEEK_SUBJECT`) і кладе контакт у список «Звіт тижня» (`BrevoLetters`). `wk_digest_log` — не більше одного листа за ISO-тиждень; лист, якого Brevo не взяв, лишає тиждень відкритим, і наступний прохід пробує знову. Через чергу `wk_mail_outbox` дайджест не йде. Перегляд власником (`preview`) — та сама форма листа на скриньку власника (`BrevoLetters.now`).
- **Що:** розповідь про кожну дитину, яка колись грала (`mail/core/DigestNarrativeEngine`, без мовних моделей: ті самі дані дають ті самі слова). Змінні шаблону: `STORY` (як ішли завдання, чого вчилася, 1–2 факти), `FOCUS_TITLE` і `FOCUS` (що повторити, або наступний крок, або одна гра на 10 хвилин), `TALK` (ідеї для розмови: запитання про факт і набір речень гри тижня — див. «Розмова з дитиною»), `NUMBERS` (лічильники: завдання, нагороди, кроки по галактиках, нові ігри, сімейна ціль; буває порожнім). Кілька дітей — порада з іменем кожної, а розмова — під іменем кожної окремим рядком; родина, що не вміщається у 2000 символів змінної, читає про перших.
- **Звідки дані:** лічильники — різниця між тим, що є зараз, і знімком `wk_digest_base` під час попереднього листа (нова дитина отримує знімок протягом 10 хв); якість — `wk_task_quality` поточного ISO-тижня; факти — `wk_child_facts`.
- **Правила слів:** до 20 завдань — підтримка без частки; від 85 % з першої спроби — частка числом; 60–84 % — «впевнено рухався»; менше — «узявся за складніші». Повторити радимо гру, де є повторна помилка, разом помилок від 2 і вони хоч раз у 30 % завдань; найбільше дві. Немає таких — гра, що вдається найкраще. Навички ігор — ключі `mail.digest.skill.<галактика>.<гра>` (у формі «повторити …»), питання галактик — `mail.digest.talk.*`; слова роду — `{n,choice,0#хлопчик|1#дівчинка}`. Нова гра без ключа навички не пройде `MessagesTest`.
- **Факти:** гра каже серверу, які факти справді прозвучали (`useToldFacts` → `POST /api/child/facts`, лише номери: `core/game/content/factId.ts`), коли дитина виходить із гри. Сервер знає лише факти свого списку `api/src/main/resources/content/facts.tsv` (`core/content/FactBook`; пише `npm run facts` у `game/` — три мови поруч; перезапускати після зміни фактів), тож лист розповідає їх мовою батьків, якою б мовою не грала дитина. Зберігаємо лише там, де план має звіт і його ввімкнено; після листа факти стираються.
- **Розмова з дитиною (`TALK`):** гра тижня — та, де найбільше завдань, інакше та, де найбільше пройдено рівнів, інакше та, де дитина найдалі. Її шлях ділиться на блоки по 5 рівнів; у кожного блоку 5 наборів по 5 речень: що вивчив/вивчила (іде в `STORY`), два запитання, що зробити разом, тема для розмови (ідуть у `TALK`, після запитання про факт, якщо факт був). Набір лист бере навмання (зерно — дитина + ISO-тиждень, тож перегляд і справжній лист однакові), щоб дитина, яка тиждень-два в тому самому блоці, отримувала нові слова. Речення пишуться в коді гри — `game/src/games/<галактика>/talk.ts` (правила й позначки `{name}`, `[хлопчик|дівчинка]`, `{ex1}`, `{from}`–`{to}` — `game/src/games/shared/talk.ts`) — і `npm run talk` у `game/` переносить їх у `api/src/main/resources/content/talk.tsv` (`core/content/TalkBook`, шаблони MessageFormat) разом зі справжніми завданнями кожного блоку трьома мовами, а для людей — у `docs/games/talk/<гра>.md`. Гра без речень не пройде `npm run talk` і `TalkBookTest`.
- **Обмеження:** які саме кольори, прапори чи слова були в завданнях, сервер не зберігає — про них лист не каже. Гра після листа в п'ятницю ввечері й у вихідні рахується в лічильниках наступного звіту, але її якість лишається в минулому ISO-тижні.
- **Лише для Family** (власник, 2026-11-24): поки платний режим увімкнено, дайджест іде лише тим, чий план показує прогрес — Family, подарунок, засновник (`PlanAllowanceService.Allowance.progress` через `core/perks/PlanPerks`). Базовий і акаунт без плану листа не отримують, але тиждень закривається, тож після переходу на Family перший лист розповідає лише свій тиждень. З вимкненим платним режимом дайджест іде всім. У «Розсилці» Базовий бачить 🔒 біля перемикача.
- **Тихий тиждень** — спокійний лист «шлях чекає на продовження», без «маскот сумує» (правило власника про рекламу: без тиску й докорів). Діти, які не грали ніколи, у лист не потрапляють.
- Правила без Spring — `mail/core/Digest` (коли, який тиждень, яка мова, різниця знімків), тест `mail/MailRulesTest`; слова — `mail/DigestNarrativeEngineTest` і `docs/specs/features/weekly-digest.feature`.

#### Лист про закриті ігри

Один лист на акаунт за вечір (19:00–20:00 за часом батьків), `MailKind.LOCKED_GAMES`, підписка — список Brevo «Закриті ігри» (`MailSwitch.LOCKED_GAMES`, новий контакт — у ньому). Правила — [`plans.md`](plans.md), «Закрита гра». Лист — шаблон Resend `locked-games-uk|en|pl` (джерело `pulsar-kids-mail-templates/email-templates/locked-games.<мова>.html`, у Resend — пункт деплою «Шаблони листів»). API заповнює лише список ігор і посилання; шле одразу, без черги. Поки шаблонів у Resend немає, лист не йде, а лічильники чекають.

#### Лист «Ви почали демо»

Єдиний лист на непідтверджену адресу (`docs/architecture/demo-access.md`). Тип `MailKind.DEMO`, шаблон Brevo `DEMO-started` (три мови; змінні `TITLE`, `USER_EMAIL`, `TERMS`, `CABINET_URL`, `WEEK_DAYS`, `AFTER_DAY`, `UPGRADE_URL`, `TRIAL_BADGE`, `UPGRADE_BUTTON` — у контакті як `DEMO_<ЗМІННА>`, тема — `DEMO_SUBJECT`; дні демо — `demo_days` продукту «Безкоштовний» у Stripe, `DemoTerms`). Шле сценарій Brevo «Лист демо» (з 2026-12-07): `mail/service/letters/DemoLetter` за подією `DemoService.DemoBegun` пише слова в контакт і кладе його в список «Лист демо» (`BrevoLetters`), лише коли `MAIL_SENDING=on`. Помилка тільки записується в журнал, а демо однаково починається. Генерує `scripts/service-templates.mjs`. Затримку сценарію (контакт у списку → лист) ще не міряно: зміряти першим справжнім демо після ввімкнення; якщо понад 2 хв — сказати власнику.

Що в листі (тема «Демо Pulsar Kids відкрито — усі ігри на 7 днів»): угорі адреса демо й кнопка «Відкрити кабінет і гру» — у демо-кабінет без входу (`/api/demo/resume`); плашка «Як влаштовано ваше демо» (дні 1–7 усі ігри, з 8-го — безкоштовні базові); три завдання з картинками; три тези «Сімейного»; картка плану з бейджем і кнопкою, де пробні дні «Сімейного» — зі Stripe для країни родини («N днів безкоштовно · Без реклами», «Спробувати «Сімейний» N днів безкоштовно»; без пробного періоду — «Без реклами», «Обрати «Сімейний»») (`UPGRADE_URL` = той самий вхід + `&next=family` → оплата «Сімейного» на рік після коду з пошти); підпис «Команда Pulsar Kids» і рядок «Це були не ви? …видалиться автоматично за 30 днів без активності». Цін немає.

Без Brevo (вимкнено чи не відповідає) лист «не надіслано» з причиною в журналі. Коли `MAIL_SENDING` не `on`, лист записується в журнал як **пропущений** (`skipped`, `mail_sending_off`) — його видно в «Листах» акаунта.

#### Лист «Вітаємо з планом»

Специфікація — `docs/specs/features/plan-welcome-letter.feature`. Родина купила план чи перейшла на інший (Базовий, Сімейний, Макс): лист каже, що план відкриває, тими самими рядками, що картка плану на сторінці цін (каталог Stripe, `feature_<n>_<мова>`; окремих текстів переваг немає), і до якого дня пробний період, якщо він є. Рахунки й квитанції — листи Stripe, не цей. Коли: вебхук Stripe `customer.subscription.created` (активна чи в пробному періоді), `.updated` з першою оплатою (`status` був `incomplete`) чи з іншим планом (`items` з іншим продуктом; більше дітей у тому самому плані — не новий план) — `StripeEventsService.chosen` → подія `model/billing/PlanChosen` → `mail/service/letters/PlanWelcomeLetter` → сценарій Brevo «Новий план» (`BrevoLetters`, шаблон `PLAN_WELCOME-new-plan`, атрибути `PLAN_TITLE`, `PLAN_INTRO`, `PLAN_FEATURES`, `PLAN_TRIAL`, `PLAN_CABINET_URL`, `PLAN_SUBJECT`). Тип `MailKind.PLAN_WELCOME` — службовий, жоден перемикач його не зупиняє. Захист від зайвих листів: (1) лист лише тоді, коли клієнт Stripe підписки — той, якого ця база тримає для акаунта на тій самій стороні (`wk_parents.stripe_customer_test` / `_live`) — пісочниця шле події всім базам, і номер акаунта з іншої бази — чужа родина; (2) «інший план» — лише коли `previous_attributes.items` справді називає інший продукт (новий період чи інша кількість без продукту — не новий план); (3) лист з тією самою темою, що вже пішов акаунту за 30 днів, не йде вдруге (журнал `wk_mail_log`). На проді ключів пісочниці немає з 2026-12-09: прод приймає лише події живого Stripe. Слова — `mail.plan_welcome.*` у `messages*.properties` (тексти чекають погодження власника).

Інших листів (звіт, закриті ігри, залучення, неактивність, зміни умов, розсилки) непідтверджений акаунт не отримує: `MailOutbox.stillWanted` та фільтри сервісів. Програма залучення рахує дні від підтвердження (`confirmed_at`).

#### Листи активації: додати дитину й почати першу гру

Два листи сервера (`mail/service/letters/ActivationLetters`, правила — `mail/core/Activation`, прохід щохвилини в `asyncjobs/MailJobs`, лише де `MAIL_SENDING=on`; специфікація — `docs/specs/features/activation-letters.feature`):

- **`NO_CHILD_REMINDER`** (шаблон `NO_CHILD_REMINDER-add-a-child`) — через 15 хв після початку акаунта (створення, а для демо — підтвердження) дитини немає, і в кабінеті 5 хв нікого не було (`wk_parents.last_seen_at`). Кнопка — `MailLinks.noChild()`: `/parents/parent?openWizard=create-child&utm_…=no_child_15m`; кабінет відкриває майстер дитини (після входу теж — `game/src/core/app/childWizardLinks.ts`).
- **`CHILD_NO_FIRST_GAME`** (шаблон `CHILD_NO_FIRST_GAME-start-playing`, змінна `CHILD_NAME`) — через 15 хв після першої дитини жодна дитина родини не грала (`wk_screen_time`: ні серця, ні завершеної сесії). Кнопка — `MailLinks.firstGame(id, nickname)`: `/play?childId=…&autoLaunch=first-recommended&nick=…&utm_…=no_first_game_15m`; з сесією батьків на пристрої дитина входить сама, без неї — вхід дитини з уже вписаним нікнеймом, далі одразу стартова гра за віком.

Обидва — раз на акаунт (журнал `wk_mail_log`, `sentOf`), лише підтвердженим, невимкненим акаунтам із підпискою «Поради й пропозиції» (`MailSwitch.OFFERS`) і достатньою згодою (`Engagement.consented`). Лист, що випадає на ніч за часом родини (21:30–08:30), чекає до 09:00. Лист, запізнілий більш ніж на два дні, не йде зовсім — старі акаунти без дитини в день запуску нічого не отримують. Тема з ім'ям дитини йде від сервера (`messages/mail*.properties`, `mail.activation.*`); у шаблоні Brevo тема загальна. Таймлайн акаунта бачить їх через `EventLetters`; в адмінці — сценарії «Активація · …».

#### Brevo — листи, які налаштовує власник

Рішення 2026-12-07 (`docs/specs/features/brevo-letters.feature`): листи переходять у Brevo, щоб власник сам вів у ньому шаблони, розклад і історію. Безплатний тариф; **сценарій 1** — наш сервер сам кладе дані родини в атрибути контакту, Brevo нічого не тягне з нашого API (Data feeds — платні). Перехід на платний тариф і вебхуки — `TODO.md` п. 6.

- **Контакт = родина.** `mail/service/brevo/BrevoSync`: атрибути `BrevoAttribute` (`LANG`, `COUNTRY`, `ACCOUNT` demo/confirmed, `PLAN`, `CREATED_AT`, `CONFIRMED_AT`, `DEMO_UNTIL`, `DEMO_URL`, `PLAYED`) і списки `BrevoList` у теці «Pulsar Kids»: «Усі родини» (службові листи), «Поради й пропозиції», «Новини», «Звіт про дитину», «Закриті ігри» — це і є підписки (нижче, «Підписки й відписка»), «Програма залучення». Чого бракує в Brevo — атрибут, тека, список — створюється сам на першому проході.
- **Коли шле.** Початок демо — одразу (і подія `demo_started` для автоматизацій Brevo). Решта змін — прохід кожні 10 хвилин (`asyncjobs/BrevoSyncJob`): шле лише контакти, чиї дані змінились; видаляє контакти акаунтів, яких більше немає. Відмова Brevo не заважає акаунту: помилка в журналі сервера (`[brevo] account …`), наступний прохід пробує знову.
- **Відписка в листі Brevo** → Brevo кладе адресу в свій блок-лист (новини й пропозиції стоп, це читає `MailSwitches`); вебхук `POST /api/mail/brevo?token=BREVO_WEBHOOK_TOKEN` лише знімає в нас доказ згоди на пропозиції; звіт, закриті ігри й службові листи йдуть далі.
- **Адмінка:** на картці акаунта — «Відкрити в Brevo» (контакт: листи зі станом доставки, списки, сценарії). Наш журнал листів — «📬 Пошта».
- **Шаблони**: джерело те саме, що в Resend (`pulsar-kids-mail-templates/email-templates/`); `scripts/brevo-templates.mjs [--apply]` переносить у Brevo один шаблон на лист із трьома мовами (вище). Після перенесення власник може правити шаблон у самому Brevo.
- **Ключ API** — обмежений (листи, контакти, події, вебхуки, читання акаунта); `WonderKids/.secrets/brevo.env`, на сервер — у `api.env`. Домен `pulsarkids.com` підтверджено в Brevo (DKIM `brevo1/2._domainkey`, посилання `em.`), записи — `infra/environments/prod/brevo.tf`.
- **Вмикати на проді** лише після деплою політики приватності з Brevo (розділ 6, з 2026-12-07; DPA — додаток 3 умов Brevo, прийнятий з акаунтом) і «так» власника — дано 2026-12-07, `BREVO_SYNC=on` у production `api.env` (dev — вимкнено). До того `BREVO_SYNC` вимкнено — Brevo нічого не отримує.

#### Програма залучення

П'ять листів родині на Безкоштовному: дні 0, 1, 3, 7, 14; з дня 1 — у двох варіантах: `played` (діти виконали хоч одне завдання) і `new`. Специфікація — `docs/specs/features/engagement-letters.feature`. Порядок: користь → заперечення → пропозиція → нагадування; до дня 7 цін і знижок немає, але кожен лист має картку «Сімейного» з двома кнопками — «Обрати рік» і «Обрати місяць» (`planCard`, `MailLinks.family`: вхід → оплата цього періоду; власник, 2026-12-02) — і окремо кнопку гри; у дні 1 (уже грали) кнопка гри ще й над завданнями.

| День | Уже грали | Ще не грали |
|---|---|---|
| 0 | як почати (один текст) | — |
| 1 | що стається після помилки, три завдання з гри | три кроки до першого рівня |
| 3 | що додає «Сімейний»: сімейні цілі, початковий рівень, більше ігор, профілі дітей, п'ятничний звіт | опитування «Що завадило?» (кампанія кнопок плану — `survey`) |
| 7 | рік −30 % або перший місяць −40 % | те саме + гра безкоштовно |
| 14 | нагадування + опитування «Що вирішальне?» | що є в «Безкоштовному» + пропозиція «Сімейного» (без кнопки гри й без «останній лист серії») |

- **Правила** без Spring — `mail/core/Engagement`. **Служба** — `mail/service/engagement/EngagementService`: кладе слова листів у контакт і родину в список її наступного листа (`forBrevo`); шлють сценарії Brevo. Свого проходу й журналу листів залучення сервер не має.
- **Що надіслано** — у Brevo (звіти сценаріїв «Залучення · день N» і поле контакту `ENGAGEMENT_LETTER_STATUS`); журнал `wk_mail_log` листів залучення не пише. **Вимикач для всіх** — рядок `engagement` у `wk_settings` (`{ enabled, since, euDiscounts }`), типово вимкнено. **Акаунт** — `wk_parents.offer_consent_at`. Зупинити чи почати програму однієї родини — у Brevo (контакт, його список і статус); `funnel_started_at`/`funnel_stopped_at` видалено 2026-12-08.
- **Розклад** — паузи сценаріїв Brevo (`SCHEDULE` і `CODE_LEAD_DAYS` у `scripts/brevo-workflow.mjs`): день 0 — через 15 хв після того, як родина стала в список (реєстрація, згода, вмикання програми — з найближчим обміном `BrevoSync`), далі через 1, 2, 4 і 7 днів після попереднього. Вечірніх вікон 18:00–20:30 і нічної паузи першого листа більше немає (Brevo не знає часу родини). Лист про закриті ігри листам залучення більше не поступається. Відмови й повтори — справа Brevo.
- **Галочка при реєстрації** (з 2026-12-07, рішення власника — як у Brevo, для всіх країн, і Польщі теж): у вікні демо на сайті під полем пошти — «Не хочу отримувати поради й пропозиції Pulsar Kids на пошту», за замовчуванням не відмічена. Діє і для адреси (`POST /api/demo/start { mailOffers }`), і для кнопки Google (`?mailOffers=0|1` → `core/app/mailOffers.ts` у вкладці → `POST /api/auth/login { mailOffers }`); API бере її лише для нового акаунта (`AccountService.signupLetters`). Не відмічена — `offer_consent_at` = мить реєстрації, `offer_consent_basis` = `signup` (м'яка згода, ePrivacy ст. 13(2); у політиці — законний інтерес, бо не відмічена галочка не є згодою GDPR); смуга в кабінеті вже не питає. Відмічена — вимкнено поради й пропозиції та новини, звіт лишається. Без поля (інші шляхи реєстрації: «Створити акаунт», вхід дитини, пробна гра) — у кабінеті смуга `MailConsentBar` з тією самою не відміченою галочкою й кнопкою «Підтвердити», в усіх країнах: не відмічено → `offers: true` (згода, підстава `OWNER_ANSWER-reply`), відмічено → поради, пропозиції й новини вимкнено; без «Підтвердити» — ще раз під час наступного входу, і все. «Так» у кабінеті пише підставу `OWNER_ANSWER-reply`; «Ні» і відписка стирають і дату, і підставу. В адмінці: «дали … — при реєстрації».
- **Згода:** без неї листи йдуть лише в Україну й США; решта країн і невідома — після не відміченої галочки при реєстрації або «Підтвердити» в смузі кабінету (чи перемикача «Розсилки»). Акаунти до 2026-12-01 отримують листи за рішенням власника: згоди їм не записуємо, в адмінці — «наявний акаунт». Відмічена галочка, вимкнений перемикач і відписка стирають згоду. `offersByDefault` API ще віддає, але смуга його більше не читає.
- **Плани, ціни, коди** — `core/perks/EngagementPerks` (відповідає `service/billing/perks/EngagementPerksService`). Немає каталогу, ціни чи коду — родина чекає зі статусом `day_7_no_code` (чи `day_14_no_code`), лист не йде, у журналі сервера помилка «no personal codes»; з наступними обмінами `BrevoSync` — ще 5 спроб, далі `day_7_code_failed` і рядок «не надіслано» в «Пошті». Особисті коди — [`promo-codes.md`](promo-codes.md).
- **Пропозиція днів 7 і 14** (`EngagementService.Terms`; картка періоду — фіолетове небо бренду з градієнтом, як шапка (`payCard`, кольори `PAY` у `mail-layout.mjs`; власник, 2026-12-02): назва й відсоток — жовта бірка, над картками — «Тільки для вас — особиста додаткова знижка…» (`PERSONAL`, порожній без кодів; власник, 2026-12-02), сума великим (`_PRICE`), поруч закреслена (`_WAS`: у ЄС — найнижча ціна за 30 днів, бо закреслювати можна лише її, деінде — звичайна; порожня без знижки), далі за який строк (`_FOR`; в акції сума порожня, тут слова про акцію), під нею найнижча ціна (`_LOWEST`) і далі звичайна (`_THEN`, у році — ще й скільки це на місяць), особистий код моноширинним — `YEAR_CODE`/`MONTH_CODE`, порожні без коду, золота кнопка): `PERCENT` — відсоток і сума; `LOWEST` — Польща та ЄС: сума без відсотка, одразу під нею найнижча ціна за 30 днів (перший платіж з чинною знижкою сайту), коли власник увімкнув «Знижки для ЄС»; `PLAIN` — ЄС без знижок: звичайна ціна, без кодів (і скрізь, де код не дешевший за ціну сайту); `CAMPAIGN` — діє акція вітрини: без кодів. Минулих акцій розрахунок найнижчої ціни не враховує (рішення власника, 2026-12-01) — тому «Знижки для ЄС» типово вимкнено і вмикає їх власник.
- **Лист** — джерела `email-templates/<мова>/ENGAGEMENT-day-zero.html` і `ENGAGEMENT-day-{one,three,seven,fourteen}-{played,new}.html` (пише `scripts/engagement-templates.mjs`); у Brevo — один шаблон на день, `ENGAGEMENT-day-<день>`. Сталі слова — у шаблоні, змінні — зі слів `mail.engagement.*`; числа мають форму (`common/i18n/Plural`); суми — `Billing.formatAmount`, знак валюти після суми — місцевий («139,99 zł», «799,00 ₴»). Підпис — «Команда Pulsar Kids».
- **Опитування:** кнопка відповіді в листі веде на `/parents/parent/mail-answer?t=…&answer=…` (`MailAnswerPage`, без входу, той самий токен, що й у відписки). Зараховує лише «Надіслати» на сторінці (`POST /api/mail/answer`): сканери пошти самі відкривають посилання. Одна відповідь на лист, остання замінює попередню; `wk_mail_answers` (стирається з акаунтом). Скільки листів дійшло — у Brevo; адмінка «Відповіді» показує лише відповіді (лічильник «Надіслано родинам» прибрано 2026-12-08).
- **Адмінка:** «Налаштування» → «Програма залучення» (і «Знижки для ЄС»), «Пошта» → «Розсилки», «Пошта» → «Відповіді» (`MailAnswersPage`). API — `AdminMailingsController`, `AdminMailAnswersController`.

#### Сценарії: ключове слово на початку назви шаблону

З 2026-12-08 назва кожного шаблону Brevo починається з ключового слова його сценарію (групи листів) і дефіса: `START_PROGRAM-…`, `RETURN_PROGRAM-…`, `ENGAGEMENT-day-…`, `DEMO-started`, `PLAN_WELCOME-new-plan`, `WEEKLY_REPORT-digest`, `LOCKED_GAMES-evening`, `NO_CHILD_REMINDER-add-a-child`, `CHILD_NO_FIRST_GAME-start-playing`, `INACTIVE-account-deletion`, `NOTICE-terms-change`, `WITHDRAWAL-receipt`, `OWNER_ANSWER-reply`, `SITE_LETTER-to-owner`. Тест `scripts/brevo-templates.test.mjs` не пропустить назву без нього. Це ж ключове слово — **тег** шаблону в Brevo (`brevo/tags.json`) і тег кожного надісланого листа: листи сервера — `core/Mail.sendTemplate` (`tags: [<сценарій>]`), листи сценаріїв Brevo — крок `send_email` у `scripts/brevo-workflow.mjs` (`ENGAGEMENT` + `day-N`, `DEMO`, `WEEKLY_REPORT`, `PLAN_WELCOME`); у звітах Brevo листи фільтруються за ним. Опис кожного сценарію (хто шле, коли, кому, що вмикає) — адмінка «Пошта» → «Сценарії» (`game/src/pages/admin/mailScenarios.ts`, `MailScenariosPage`); «Шаблони» фільтрують за сценарієм. Новий сценарій — новий рядок у `MAIL_SCENARIOS` і нове ключове слово в назвах його шаблонів. Старі назви (`inactive`, `digest`…) `MailTemplate.of` ще впізнає для листів, що стояли в черзі до перейменування; у Brevo деплой «Шаблони листів» створює нові шаблони, пересохраняє сценарії Brevo з ними (`brevo-workflow.mjs --stale`) і видаляє старі (`--prune`, лише разом з API).

**Preview text (прехедер)** — рядок, який поштовик показує після теми у списку листів. API Brevo його для шаблону не приймає (`previewText` → 400), тож прехедер — прихований `<div>` одразу після `<body>` (так у листах START_PROGRAM / RETURN_PROGRAM, поле `preheader` у `programmes/*.json`). Поле «Preview text» в інтерфейсі Brevo можна заповнити й руками, але наступне перенесення шаблону його не знає.

#### Інформаційні програми START_PROGRAM і RETURN_PROGRAM

Листи родинам, чиї діти не грають (специфікація `docs/specs/features/info-programmes.feature`, правила — `mail/core/Programmes`, сервіс — `mail/service/programmes/ProgrammeLetters`, прохід кожні 10 хвилин — `asyncjobs/MailJobs.programmes`).

- **Дві програми** (`mail/model/programmes/InfoProgramme`): **START_PROGRAM** — діти грали менше ніж у 3 різні дні (або ще ні разу): чому варто почати, цінності, ситуації батьків; лист, коли 3 дні ніхто не грав і 3 дні не було листа цієї програми. **RETURN_PROGRAM** — діти грали в 3 дні й більше: що вміє гра й кабінет, цінності; лист, коли 5 днів ніхто не грав і 5 днів не було листа цієї програми. «Без гри» рахується від останньої гри будь-якої дитини (`wk_screen_time`), а хто не грав ніколи — від реєстрації чи підтвердження. **Лише безкоштовний план** (`Programmes.free`, план — `EngagementPerks.tiers`; платний режим вимкнено — усі безкоштовні): у цих листах — безкоштовні переваги, тож родині на платному плані (і з подарованим планом) вони не йдуть, їй пише DISCOVER (власник, 2026-12-09).
- **Який лист:** випадковий із тих, яких родина ще не отримувала; кожен — лише раз. Усі листи програми пішли — листів цієї програми більше немає.
- **Коли:** увечері за часом родини, 17:00–21:00. Поки родина в списку програми залучення, лист іде щонайменше за годину до чи після часу її листів залучення: їх сценарії Brevo шлють щодня в ту саму пору, що й почалася програма (її старт або останнє ввімкнення власником), плюс до 75 хвилин (`Programmes.ENGAGEMENT_SPREAD`).
- **Кому:** підтверджена пошта, акаунт не вимкнено, родина в списку «Поради й пропозиції» і не в блок-листі Brevo, згода на листи там, де вона потрібна (`Engagement.consented`), і програми ввімкнено власником: адмінка «Налаштування» → «Інформаційні програми» (рядок `programmes` у `wk_settings`, типово вимкнено; `GET/PUT /api/admin/programmes`). Не більше 25 листів за прохід (`ProgrammeLetters.PER_PASS`): ліміт безкоштовного Brevo — 300 листів на добу разом з усіма іншими.
- **Стан лише в Brevo** (поля контакту, `BrevoAttribute`): `START_PROGRAM_SENT` / `RETURN_PROGRAM_SENT` — надіслані теми через кому; `START_PROGRAM_AT` / `RETURN_PROGRAM_AT` — коли пішов останній лист (ISO-8601); `PLAY_DAYS` і `PLAY_LAST_DAY` — у скільки днів грали діти. Дні рахує сам прохід — кожні 10 хвилин для кожної родини, що хоче листи, незалежно від ліміту листів за прохід і плану: остання гра припала на новий день — +1. Рахунок ніколи не менший, ніж доводить наша база (`Programmes.seenPlayDays`): кожен день, коли дитині розповідали факт гри (`wk_child_facts.told_at`, з останнього п’ятничного звіту), і по дню на кожен тиждень із завданнями (`wk_task_quality`), у якому такого дня немає. Окремої історії днів у базі немає, тож це нижня межа; до 2026-12-09 контакт починав лише з тижнів, і родина, що грала кілька днів одного тижня, лишалась у START. Щоб надіслати родині лист ще раз — прибрати тему з поля в Brevo. Brevo недоступний — помилка в лозі, листи чекають наступного проходу; лист пішов, а поле не записалось — теж помилка в лозі (тему можуть надіслати вдруге).
- **Шаблони:** один шаблон на лист, назва `START_PROGRAM-<тема>` / `RETURN_PROGRAM-<тема>`, три мови всередині за `params.LANG`; змінні `BUTTON_URL` (кабінет з міткою `utm_medium=start_program|return_program`, `utm_campaign=<тема>`) і `MANAGE_URL`; лист про аркуші веде на сторінку аркушів сайту своєю мовою. Опис призначення — коментарем на початку HTML і в `templates.json`; тег шаблону в Brevo — ключове слово програми. Тема листа — власна тема шаблону; журнал «Пошта» показує назву шаблону.
- **Слова листів** — `pulsar-kids-mail-templates/programmes/start.json` і `return.json` (тема, прехедер, заголовок, тези з іконками, порада-картка, кнопка — трьома мовами, опис українською). `node scripts/programme-templates.mjs` пише з них HTML, `mocks/` і рядки `templates.json`, далі `node scripts/brevo-templates.mjs --build`. Сервер шле кожен **увімкнений** шаблон Brevo з префіксом програми, тож новий лист — новий об'єкт у JSON і деплой «Шаблони листів»; вимкнений у Brevo шаблон не йде. Шаблон із префіксом, якого немає в `templates.json`, деплой із API видаляє (`--prune`), тож листи додаються через JSON, а не в редакторі Brevo.

#### Програма DISCOVER

Листи родинам, чиї діти **грають**: що ще є в Pulsar Kids, чого родина ще не пробувала (специфікація `docs/specs/features/discover-programme.feature`, правила — `mail/core/Discover`, теми — `mail/model/programmes/DiscoverTopic`, сервіс — `mail/service/programmes/DiscoverLetters`, прохід кожні 10 хвилин після START/RETURN — `asyncjobs/MailJobs.programmes`).

- **Кому:** діти грали сьогодні, вчора чи позавчора (хто не грає 3 дні й більше — у START/RETURN, а на платному плані — у PLAN_RHYTHM); підтверджена пошта, «Поради й пропозиції», згода, де вона потрібна; вимикач — «Налаштування» → «Розсилка» → «Програма DISCOVER» (рядок `discover` у `wk_settings`, типово вимкнено; `GET/PUT /api/admin/discover`). DISCOVER — про налаштування й кабінет; **теми про галактики — лише безкоштовному плану** (`Discover.Family.paid`): платним про ігри пише PLAN_RHYTHM (власник, 2026-12-09).
- **Коли:** раз на 10 днів, увечері 17:00–21:00 за часом родини, **щоб не перетинатись з іншими**: не в п’ятницю (звіт тижня); не поки родина в списку програми залучення і не раніше ніж через 2 дні після її листа дня 14; щонайменше 2 дні після будь-якого іншого листа порад, пропозицій, вітання з планом, закритих ігор чи демо (журнал `wk_mail_log`); не більше 2 листів порад і пропозицій за 7 днів з усіх програм разом. Не більше 25 листів за прохід.
- **Яка тема:** спершу персональні — про те, чого родина ще не пробувала (наша база): сімейна ціль (`wk_milestones`), друга дитина, змінені ліміти часу, погода в щоденнику (`wk_child_journal`), гра на екрані пристрою дитини (`wk_quick_access`, `kid`/`added`), обраний світ (`theme_id`), п’ятничний звіт (план без нього), супутник і голос (`wk_child_settings` не за замовчуванням), галактики, де ще не грали (`wk_task_quality`, `wk_child_progress`). Коли таких не лишилось — загальні (шаблон `DISCOVER-<тема>`, якої немає в `DiscoverTopic`). Випадкова з доступних; кожна — раз.
- **Без повторів з RETURN_PROGRAM:** тема DISCOVER не йде, якщо родина отримала лист RETURN з тією самою назвою теми чи її «двійника» (`DiscoverTopic.returnTwin`, напр. `family-goals` ↔ `first-family-goal`), і навпаки (`Discover.returnHad` у `ProgrammeLetters`).
- **Примітка про план:** можливість, якої немає в плані родини (`DiscoverTopic.right` за `PlanRights`), лист показує з рядком під заголовком `PLAN_NOTE` — найдешевший план, що її має (`mail.discover.plan.*`: «Є в плані «Сімейний»»); у плані є — рядок порожній. План родини — `EngagementPerks.tiers`.
- **Стан лише в Brevo:** `DISCOVER_SENT` (теми через кому), `DISCOVER_AT` (коли пішов останній). Таймлайн акаунта показує наступний лист DISCOVER з позначкою «якщо діти гратимуть» (`mail/timeline/DiscoverProgrammeLetters`).
- **Слова листів** — `pulsar-kids-mail-templates/programmes/discover.json` (30 листів; `planNote: true` — з приміткою), далі `node scripts/programme-templates.mjs` і `node scripts/brevo-templates.mjs --build`. Нова персональна тема — рядок у `DiscoverTopic` (і умова в `Discover.untried`); нова загальна — лише лист у JSON.

#### Програма PLAN_RHYTHM — ігри для платної родини

Листи родинам **на платному плані** за тим, як діти відвідують гру (специфікація `docs/specs/features/plan-rhythm-programme.feature`, правила — `mail/core/Rhythm`, етапи — `mail/model/programmes/RhythmStage`, сервіс — `mail/service/programmes/RhythmLetters`, прохід кожні 10 хвилин у `asyncjobs/MailJobs` після DISCOVER). Власник, 2026-12-09: усі чотири стани, без знижок, стан — на всю родину, без імені дитини; ці листи — про ігри, DISCOVER — про налаштування.

- **Стан родини** (день гри — день, коли грала будь-яка дитина; один стан, у порядку D → A → B → C): **D `renewal`** — до списання 7 днів чи менше, план продовжиться (`EngagementPerks.renewals`: кінець пробного чи оплаченого періоду; подарунок чи скасований план — без дати), а за 30 днів грали менше ніж у 4 дні; один лист за період. **A `quiet-1/2/3`** — 5, 12 і 26 днів без гри (хто не грав ніколи — від створення акаунта); у кожному затишші — по листу найвищого досягнутого етапу, далі тиша до наступної гри. **B `rare`** — 1–2 дні гри за 14, востаннє не пізніше ніж позавчора; не частіше ніж раз на 14 днів. **C `regular`** — по 3+ дні гри в кожному з двох останніх тижнів; раз на 30 днів.
- **Лист — про одну гру:** шаблон `PLAN_RHYTHM-<гра>` (`math:star_path` → `math-star-path`, `Rhythm.slugOf`), лише гра плану родини (`PlanRights.open`). Спершу випадкова, у яку ніхто з дітей не грав (`wk_task_quality`, `wk_child_progress`) і про яку не писали; коли таких немає — гра, у яку грали найдавніше (щонайменше 30 днів тому), не частіше ніж раз на 90 днів. Нова гра — новий запис у `pulsar-kids-mail-templates/programmes/rhythm.json` (поле `game`), далі `node scripts/programme-templates.mjs`, `node scripts/brevo-templates.mjs --build` і деплой «Шаблони листів»: активний шаблон із префіксом входить у програму сам.
- **Перший рядок і тема — від стану:** змінні `HOOK` (під заголовком) і `SUBJECT_HOOK` (тема листа — `{{ params.SUBJECT_HOOK }} · <гра>`), по 3 варіанти на етап у `messages/mail-rhythm*.properties` (`mail.rhythm.hook.<етап>.<n>`, `mail.rhythm.subject.<етап>.<n>`, `RhythmStage.hookKey/subjectKey`), випадковий. Кнопка — кабінет з `utm_medium=plan_rhythm&utm_campaign=<гра>&utm_content=<етап>`.
- **Час:** увечері 17:00–21:00, не в п’ятницю, щонайменше 2 дні після іншого листа порад, пропозицій, вітання, закритих ігор чи демо і не більше 2 листів порад за 7 днів (разом із DISCOVER; ті самі `Discover.GAP`/`PER_WEEK`, журнал `wk_mail_log`). DISCOVER так само рахує листи PLAN_RHYTHM.
- **Стан лише в Brevo:** `PLAY_DAY_LIST` — дні гри за 35 днів (додається день останньої гри й дні фактів `wk_child_facts`), `PLAN_RHYTHM_SENT` — `гра=дата`, `PLAN_RHYTHM_STAGES` — `етап=час останнього листа`. Brevo недоступний — помилка в лозі, листи чекають; Stripe недоступний (`tiers()` порожній) — прохід нічого не шле.
- **Адмінка:** вимикач «Налаштування» → «Розсилка» → «Програма PLAN_RHYTHM» (рядок `plan_rhythm` у `wk_settings`, типово вимкнено; `GET/PUT /api/admin/plan-rhythm`), картка в «Пошта» → «Сценарії», на таймлайні акаунта — наступний лист з позначкою «якщо діти не гратимуть» (`mail/timeline/RhythmProgrammeLetters`).

#### Новини NEWS — разова розсилка кампанією Brevo

- **Що:** лист новин продукту (перший — `NEWS-new-design`, новий дизайн гри й кабінету, реліз 2026-12-13). Слова — `pulsar-kids-mail-templates/programmes/news.json`, HTML пише `scripts/programme-templates.mjs` (той самий вигляд, кнопка — фіксоване посилання `link` з `utm_medium=news&utm_campaign=<тема>`). Наступна новина — ще один об'єкт у `news.json`, без коду.
- **Кому:** список Brevo «Новини» (`MailSwitch.NEWS`); заблокованих адрес Brevo не шле сам. Підвал — «Ви отримуєте… увімкнено «Новини»», `MANAGE_URL` з контакту і посилання відписки Brevo `{{ unsubscribe }}` (його вимагають кампанії).
- **Як іде:** не сервер і не сценарій, а кампанія Brevo — `node scripts/brevo-campaign.mjs NEWS-<тема>`: сухий прогін (скільки адрес якою мовою) → `--test <адреса>` (чернетки кампаній і тестовий лист кожною мовою) → `--apply --at <час з поясом>` (або `--apply` — одразу). Одна кампанія на мову (`<лист> · uk|en|pl`): контакти «Новин» розкладаються за `MAIL_LANG` (інша чи порожня — українська) у списки «Новини · <лист> · <мова>», тема й прихований preheader — своєю мовою. Уже надіслана кампанія вдруге не йде. `--test` і `--apply` — лише з «так» власника.
- Шаблон `NEWS-<тема>` теж іде в Brevo з «Шаблонами листів» (мова й змінні з контакту, як у сценаріях) — щоб власник бачив його поруч з іншими; кампанія бере HTML із джерела. Сценарій `MailScenario.NEWS`, таймлайн — `EventLetters` (листи видно в історії Brevo).

#### Службові листи: неактивні акаунти й зміни умов

Ідуть через чергу `wk_mail_outbox` (повтори, ліміт на добу), але виглядають за шаблонами Resend `INACTIVE-account-deletion` і `NOTICE-terms-change`: у таких рядках `body_html` — JSON `{ template, variables }` (`MailOutbox.Letter.ofTemplate`). Вимикачі розсилок їх не зупиняють. Текст, який пише власник, — до 2000 символів.

- **Неактивні акаунти** — `docs/specs/features/inactive-accounts.feature`, `mail/core/Inactive`, `InactiveService`; прохід щогодини, лише `MAIL_SENDING=on`. Вимикач — рядок `inactive` у `wk_settings`, типово вимкнено; керування й список — «Налаштування» → «Розсилка» → «Неактивні акаунти». Видаляє `AccountErasureService.eraseAll`, не більше п'яти акаунтів за прохід, лише з планом, напевно прочитаним як Безкоштовний.
- **Зміни умов, цін, політики** — `docs/specs/features/legal-notices.feature`, `NoticeService`; самі повідомлення — рядок `notices` у `wk_settings`, кому й коли та хто прочитав — `wk_notice_recipients` (доказ; листи `NOTICE-terms-change` з черги не стираються). Адмінка — «Пошта» → «Зміни умов»; у кабінеті — `NoticeBar`.
- **Повернений лист:** подія Resend `email.bounced` на той самий вебхук `POST /api/mail/inbound` робить запис журналу «не надіслано». Подію вмикає власник: Resend → Webhooks → наш endpoint → `email.bounced`.

#### Таймлайн листів акаунта (адмінка)

Розгорнутий рядок «Акаунти» має картку «Листи» (`game/src/pages/admin/MailTimeline.tsx`, `GET /api/admin/users?part=mail-timeline&id=…`, специфікація `docs/specs/features/admin-mail-timeline.feature`). Картка має три частини:
- горизонтальну стрічку часу. Її гортають і масштабують, висоту тягнуть за кут. На ній кожен лист родині, з датою, годиною й хвилиною та сценарієм: надісланий (зелений), не доставлений (червоний), запланований на 90 днів наперед (синій пунктир). Окремо стоять позначки підписки: відписка, зміна розсилок, скарга на спам;
- кожен активний шаблон Brevo родини з його станом, за сценаріями. Тут і ті шаблони, що приходять лише за подією;
- розсилки акаунта позначками. Лише показ: змінюються вони в Brevo.

Наш сервер нічого з цього не зберігає: щоразу збирає наново. Brevo недоступний — помилка в журналі й 503 `mail_timeline_unavailable`, а не порожня стрічка.

- **Що вже пішло — лише з Brevo.** Беремо журнал подій `/smtp/statistics/events` за адресою (90 днів): усі листи, і наших шаблонів, і копій у сценаріях, і без шаблону (сценарій `BREVO`). До них — відписки зі статистики контакту та остання зміна розсилок. Її `MailSwitches.set` пише в поля контакту `SUBSCRIPTIONS_CHANGED_AT` і `SUBSCRIPTIONS_CHANGE`.
- **Що ще піде — тими самими правилами, що надсилають:**
  - START/RETURN — `Programmes.forecast`. Це `decide`, прокручений уперед прохід за проходом, поки не скінчаться ненадіслані теми. Пограла дитина — листи зсуваються;
  - залучення — від етапу `ENGAGEMENT_LETTER_STATUS` і часу останнього листа ланцюжка, з паузами `EngagementStep.gapDays`. Це орієнтовно («≈»);
  - тижневий звіт — щоп'ятниці о 18:30 за часом родини;
  - попередження неактивному акаунту — `Inactive.WARN_MONTHS`.
- **Будова:** `mail/service/timeline/MailTimelineService` один раз збирає `TimelineFacts`, тобто все, що знають Brevo, Stripe і база. Далі `MailTimelineBuilder.of(facts).from(MailTimelineSources.ALL).build()`: кожне джерело `MailTimelineSource` кладе свої точки. Сценарій листа — ключове слово на початку назви шаблону, enum `mail/model/MailScenario`.

**Новий лист чи сценарій листів завжди потрапляє в таймлайн:**
1. Назва шаблону починається з ключового слова сценарію.
2. Новий сценарій — значення `MailScenario` і рядок у `game/src/pages/admin/mailScenarios.ts`.
3. Сценарій отримує рівно одне джерело в `MailTimelineSources.ALL`:
   - лист має передбачуваний час — своє джерело-планувальник, що рахує тими самими правилами, якими лист надсилається;
   - лист іде лише за подією — додати сценарій у `EventLetters`.

Тест (`admin-mail-timeline.feature`, останнє правило) падає в двох випадках: сценарій родини без джерела або шаблон із `pulsar-kids-mail-templates`, що не належить жодному сценарію.

#### Підписки й відписка

**З 2026-12-07 підписки живуть лише в Brevo** (`docs/specs/features/mail-subscriptions-brevo.feature`; власник: «весь механізм роботи з підписками перенось в brevo… не треба ніяких бекапів»).
- **Підписка = список Brevo** (`MailSwitch` → `BrevoList`): «Звіт про дитину» (`DIGEST`), «Новини» (`NEWS`), «Поради й пропозиції» (`OFFERS`, і листи залучення), «Закриті ігри» (`LOCKED_GAMES`). Блок-лист Brevo (`emailBlacklisted`, «відписатись від усього» в листі Brevo) зупиняє новини й пропозиції. Власник може міняти підписки прямо в Brevo — кабінет і сервер це побачать.
- **`mail/service/subscriptions/MailSwitches`** — єдиний вхід: `of`/`on` читають знімок списків (`Brevo.members`, раз на ≤ 5 хв), `set` пише в Brevo одразу (контакт, якого Brevo ще не має, створюється з усіма списками, крім змінених), `peek` — для запитів гри (ніколи не чекає Brevo), `block` — адреса без акаунта у блок-лист Brevo (`wk_mail_suppressed` більше не пишеться). Новий контакт — у всіх чотирьох списках; відмова від листів при реєстрації (`AccountService.LettersAnswered` → `MailSubscriptions.answered`) — новини й пропозиції одразу поза списками. `BrevoSync` кладе списки лише новому контакту і прибирає їх у вимкненого акаунта (повторно ввімкнений акаунт лишається без підписок, доки батьки не ввімкнуть).
- **Без Brevo запасного варіанту немає**: Brevo вимкнено (`BREVO_API_KEY` + `BREVO_SYNC=on` потрібні) чи не відповідає, а знімок старший за годину — `MailSwitches.Unavailable` і помилка в журналі (`[mail] subscriptions: Brevo unavailable`); наступна спроба — за хвилину. Лист у черзі чекає (`MailOutbox`), звіт і закриті ігри не йдуть у цьому проході, кабінет відповідає 503 `subscriptions_unavailable` («налаштування листів зараз не відкрити»), адмінка показує блок `unknown`. На dev, де Brevo немає, «Розсилка» не відкривається.
- **У нашій базі лишається** лише доказ згоди на пропозиції (`offer_consent_at`/`_basis`: GDPR/COPPA) і часовий пояс звіту. Колонки `wk_parents.digest_emails`, `marketing_emails`, `offer_emails`, `blurred_game_emails` видалено 2026-12-08 (`schema.sql`, `DROP COLUMN IF EXISTS`).
- **Тести**: сценарії з підробленим Brevo (`bdd/BrevoSteps`) ідуть справжнім шляхом; решта — `support/StubSwitches` (списки в пам'яті тесту).
- **Кабінет:** «⚙️ Налаштування акаунта» → «✉️ Розсилка» → `/parents/parent/mail` (`MailPage`) — три перемикачі (звіт, новини, поради й пропозиції), кожен зберігається одразу: поки зберігається — маленьке колесо біля назви, потім «Збережено», що згасає; збої — там само.
- **Посилання з листа:** `pulsarkids.com/parents/parent/mail?t=<token>` — відкриває ту саму сторінку без входу, адресу замасковано. Токен (`MailTokens`) — `<id>.<HMAC JWT_SECRET>` з окремою метою; він безстроковий і **не є сесією**: відкриває лише перемикачі, ніколи кабінет.
- **Відписка одним кліком** (Gmail/Yahoo, RFC 8058): заголовки `List-Unsubscribe` / `List-Unsubscribe-Post` → `POST /api/mail/unsubscribe?t=…&kind=digest`.

#### Адреси

| Адреса | Хто | Що |
|---|---|---|
| `GET/PUT /api/mail/subscriptions[?t=]` | сесія батьків або токен листа (дитяча сесія — лише `timeZone`) | `{ email, digest, marketing, offers, timeZone }` |
| `POST /api/mail/unsubscribe?t=&kind=` | поштовий клієнт | вимкнути цей вид листів |
| `POST /api/mail/unsubscribe?e=&s=` | поштовий клієнт або сторінка `/parent/mail?e=&s=` | адреса, що не є акаунтом (запрошена родина), більше не отримує листів (блок-лист Brevo) |
| `POST /api/mail/inbound?token=` | Brevo Inbound | вхідний лист → журнал |
| `POST /api/mail/brevo?token=` | вебхук Brevo | відписка; повернений лист → «не надіслано» |
| `GET /api/admin/mail?part=log` | `x-admin-key` | журнал за типом, днями, отримувачем, сторінки по 50 (`MailLog`) |
| `GET/POST /api/mail/answer?t=` | токен листа | відповідь на питання листа: попередня / записати |
| `GET /api/admin/mail-answers` | `x-admin-key` | відповіді: підсумок за листом, список, фільтри |
| `GET /api/admin/mailings`, `GET/PUT/POST /api/admin/engagement` | `x-admin-key` | розсилки й підписані; програма залучення |
| `GET/POST /api/admin/mail` | `x-admin-key` | черга (`GET`), розмови (`?part=threads`), розмова (`?address=`); `preview`, `retry`, `OWNER_ANSWER-reply` (відповідь із `hello@`), `read` |

Адмінка: «📬 Пошта» → «📤 Черга» (`MailOutboxPage`).

#### Змінні середовища

`BREVO_API_KEY` (без нього листи чекають; ним же читаються шаблони), `BREVO_SYNC=on` (родини — контакти Brevo, програма залучення), `BREVO_WEBHOOK_TOKEN` (секрет вебхуків: відписки, повернення, вхідні), `BREVO_ENDPOINT` (тести), `MAIL_FROM` (відправник листів родинам; без неї `Pulsar Kids <hello@pulsarkids.com>`), `FEEDBACK_FROM` (пересилання власнику), `FEEDBACK_TO` (куди перегляд дайджесту й пересилання), `PARENTS_URL`, **`MAIL_SENDING=on`** (лише production), `MAIL_DAILY_LIMIT` (100). `RESEND_*` більше не читаються — їх можна прибрати з `api.env`.

#### Що далі

- Запрошення друзів листами не надсилаються (з 2026-12-02, `referrals.md`).
- Web-Push батькам — `docs/future/architecture/web-push.md`.
- BIMI — логотип відправника в усіх поштовиках (умови й ціна — «Логотип відправника» вище).

Тест-кейси: `docs/test-cases/parents/mail.md` (TC-MAIL-001…010). Тести: `ApiTest.theWeeklyDigestTellsTheWeekOnFridayEveningOnceAndCanBeSwitchedOff`, `ApiTest.aLetterToHelloIsKeptInItsConversationAndTheOwnerAnswersFromHello`, `mail/MailRulesTest`.


## 📄 docs/architecture/environment.md

### Середовища й сервіси Pulsar Kids

Станом на 2026-11-12. Огляд: де працює застосунок, які сервіси використовує і як перевірити, що все живе. Повна картина сервера (IP, акаунти, DNS, тривоги) — [`docs/env-aws-prod/infra-aws.md`](../env-aws-prod/infra-aws.md); що зробити далі — `aws-next-steps.md`, ціни — `aws-pricing.md`.

#### Схема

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

#### Середовища

| | Локальне | dev | prod |
|---|---|---|---|
| Адреси | `localhost:4321` гра, `:4322` сайт, `:4323` API | `dev.pulsarkids.com`, `play.dev.`, `parents.dev.`, `api.dev.` | `pulsarkids.com`, `play.`, `parents.`, `api.` |
| Звідки | робоча копія, `./scripts/dev.sh [game\|site\|api\|all]` | гілка `development` | гілка `main` |
| База | Docker Postgres `:54329`, або `DATABASE_URL` з `.env.local` (⚠️ може вказувати на реальні дані) | `pulsar_dev` на сервері | `pulsar` на сервері |
| Змінні API | `api/.env.local` або `game/.env.local` | `.secrets/aws/api.dev.env` → `/etc/pulsar/api.dev.env` | `.secrets/aws/api.env` → `/etc/pulsar/api.env` |
| Пошуковики | — | `noindex` | індексують |

##### Dev container

`.devcontainer/devcontainer.json`: ті самі інструменти для людини й ШІ-агента — Java 21 + Maven, Node 22 LTS, Terraform 1.17.1, AWS CLI, Docker, Chromium для Playwright. Монтується вся робоча папка `WonderKids/` (не лише репозиторій), тож відносні шляхи скриптів до `../.aws`, `../.secrets`, маркетингу й загальних скілів працюють як на Mac. Відкрити: VS Code / Kiro → «Reopen in Container» на папці `pulsar-kids/`.

##### Інфраструктура як код

Те, що вже є в AWS (сервер, IP, SG, роль, тривоги, дашборд, DNS), описано Terraform-ом у `infra/environments/prod/` — лише `import`, нічого нового (`infrastructure.md`).

#### Деплой

- **GitHub Actions** (`.github/workflows/deploy.yml`): push у `main` → тести й збірка (разом із бізнес-специфікаціями `@api` і ArchUnit у `mvn verify`) → prod; push у `development` → dev; «Run workflow» — будь-яке середовище й частини. Деплоїться лише змінена частина (API першим), і лише якщо її перевірки зелені.
- **Вручну з Mac:** `./scripts/deploy.sh` (меню) або `./scripts/aws/deploy.sh <dev|prod> <api|site|game|env|caddy|all>`. Змінні середовища й Caddyfile — лише так, Actions їх не чіпає.
- Деплой запускає власник.

#### Зовнішні сервіси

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

#### Як перевірити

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

#### Обмеження

- Один сервер на 2 GB: два JVM і Postgres. dev вимикайте, коли не потрібен (`sudo systemctl stop pulsar-api-dev`).
- Бекапи бази лежать на тому самому диску — див. `aws-next-steps.md`.
- Міграцій немає: схема — ідемпотентна `api/src/main/resources/db/schema.sql`.
- Не перезбирайте `api/target/pulsar-api.jar`, поки з нього працює локальний бекенд: JVM довантажує класи з файла, і підмінений jar ламає запущений процес (запити зависають). Спершу зупиніть бекенд або збирайте в іншу папку.
- Листи за розкладом (дайджест, черга) надсилає лише API з `MAIL_SENDING=on` — production. На dev база — копія з реальними адресами, тому там `MAIL_SENDING` не вмикати.


## 📄 docs/architecture/game-screen.md

### Екран гри: підказки інтерфейсу й місце на екрані

Загальна поведінка екрана, на якому грається будь-яка гра (`game/src/components/game/GameScreen/`). Деталі рушія — `code-guide/engine-and-presentation.md`.

#### Підказки інтерфейсу вимкнені за замовчуванням

- Спливаючі підказки «що де натиснути» (`components/coach/CoachTips.tsx`, `tips.ts`) показуються **лише коли батьки ввімкнули їх** у кабінеті: розділ «Дозволи й підказки» → «💡 Підказки інтерфейсу: Вимкнено / Показувати» (там же — дозвіл на мікрофон, `docs/architecture/speech-reading.md`) (CR v5.6 §7).
- Стан — рядок `tips:on` у `treasures` дитини (`TIPS_ON`, `store.setInterfaceTips`), тож синхронізується без зміни схеми. Увімкнення показує всі підказки з початку (прибирає прочитані `tip:<id>`).
- Підказки після помилок у завданні (драбина, сценарії, `VisualHelper`) — не підказки інтерфейсу: працюють завжди.

#### Нове завдання завжди в кадрі

На кожне нове завдання (`session.index`), якщо дошка не вміщається на екрані повністю (сторінку прокрутили на попередньому завданні або телефон малий), екран плавно повертається до шапки з умовою (`GameScreen`, ефект зі `screenRef`), щоб умова, дошка й відповіді були видні разом над панеллю, пришпиленою внизу (`BoardDock`, `--dock-h`). На малих екранах відступи стискаються (`clamp()` у `GameScreen.module.css`).

#### Тест-кейси

`docs/test-cases/platform/game-screen.md` (TC-SCREEN-006), `parents/cabinet.md` (TC-CABINET-011)


## 📄 docs/architecture/globe.md

### 3D-глобус (UI_GLOBE_EXPLORER)

**Глобус — спільний модуль** `components/globe/EarthGlobe.tsx` (власник, 2026-11-21: «глобус має бути глобальним модулем, бо ми його будемо багато де підключати і на ньому багато що малювати»). На ньому зараз грається «Водойми» (колишні «Моря та океани», `docs/games/implemented/моря_та_океани/`, дошка `components/templates/GlobeExplorerLayout.tsx` — лише користувач модуля); нові ігри й сторінки про материки, моря, природні зони, день і ніч, подорожі беруть його, а не малюють свою карту й не копіюють малювання (CR v5.6, правило 9).

#### Як підключити

```tsx
<EarthGlobe
  label={t('tpl.globe')}
  layer="seas"                       // що обвести й підписати: oceans | seas | rivers | lakes | none
  names={names} labels={['black']}   // назви вод мовою екрана і які підписати
  lit={['azov']}                     // підсвітити (золотаво, з назвою)
  glows={[{ id: 'black', colour: 'rgba(250, 204, 21, 0.9)', width: 5, pulse: true }]}
  markers={[{ at: [30.5, 50.45], label: 'Київ' }]}
  start={{ focus: [30, 45], zoom: 2 }}
  flight={{ key: step, focus: [30, 45], zoom: 3 }}   // полетіти й наблизити, коли зміниться key
  onTap={(water, at) => …}           // вода під пальцем або null
  overlay={(pen) => pen.lines(route, '#f97316', 3)}  // будь-що своє: маршрути, площі, картинки
/>
```

`GlobePen` (для `overlay`) дає `at` (точка → екран і чи на ближньому боці), `lines`, `fill` (обрізані по горизонту), `radius`, `size`, `time`; `animate` — малювати щокадру. Нове, що треба малювати не раз, стає пропом модуля, а не копією коду.

#### Дві версії (власник, 2026-11-21)

`EarthGlobe` — лише перемикач; обидві версії беруть ті самі пропси (`components/globe/types.ts`), і користувач модуля не знає, яку отримав.

- **Версія 1** — `EarthGlobeV1.tsx`: плаский canvas і власна математика, описана нижче («Як влаштовано»). Лишена як була.
- **Версія 2** — `EarthGlobeV2.tsx`: справжня 3D-куля на **react-globe.gl** (three.js) з атмосферою, а позаду — нічне небо на весь квадрат поля (заокруглені кути; зірки видно в кутах і довкола кулі — круглий клаптик, що згасав до краю, повністю ховався під кулею, 2026-11-21) з маленькими зірками, що повільно летять, мерехтять і зрідка падають (`starfield.ts`; з «зменшити рух» лише мерехтять). Шкіра кулі — та сама Земля (рельєф, лід, моря, озера), намальована в рівнопроміжну картинку (`earthTexture.ts`, 4096×2048, на пристрої з ≤ 2 ГБ пам’яті — 2048) і перемальовується, коли змінюються шар чи підсвічені води. **Лінії й назви** (річки, межі шару, підсвітки, крапки озер, маркери, підписи, `overlay`) малюються щокадру на canvas поверх кулі: кожна точка ставиться туди, де її бачить 3D-камера, і ховається за горизонтом (`P·C > R²`) — тому вони чіткі й при 12×. Дотик ловить сам глобус (палець натиснули й відпустили на місці: зсув ≤ 8 px, ≤ 600 мс, не щипок), `toGlobeCoords` дає широту й довготу, `waterAt` шукає воду навколо цієї точки (16 px переводяться в радіани за масштабом у місці дотику). `onGlobeClick` бібліотеки не годиться: він відповідає лише для місця, над яким миша вже зависала, тож дотик пальцем без руху губився. Куля на зум 1 займає ~9/10 поля (камера на висоті 1,6 радіуса), як диск версії 1. Код версії 2 (~550 КБ стиснено) вантажиться ліниво, лише коли показано глобус версії 2.
- **Який показувати** — `version.ts`: для всіх `DEFAULT_GLOBE_VERSION` (зараз 2; змінити — один рядок і деплой); на одному пристрої — `?globe=1` / `?globe=2` у будь-якій адресі гри (запам’ятовується в `localStorage` `pulsar-globe-version-v1`), `?globe=default` — забути. Версія 2 сама переходить на версію 1 без WebGL, коли браузер забрав WebGL (`webglcontextlost`) і не повернув за 3 с (`webglcontextrestored` — лишається версія 2), і коли її код не завантажився або впав. Кожен такий перехід пише в консоль `[globe] …` з причиною.
- **Обертання в обох версіях** — один палець крутить цілий глобус **лише навколо вертикальної осі**: рух угору-вниз нахилу не змінює (власник, 2026-11-21: «зараз він просто губиться при крутінні»). Від масштабу 1,5× (`PAN_ZOOM`) можна посунути й угору-вниз, до ±80°, — щоб дістати місце біля краю. Переліт підказки нахиляє глобус до цілі сам. У версії 2 це замок полярного кута OrbitControls, знятий на час перельоту.
- **WebGL одного завдання**: рівень монтує нову дошку на кожне завдання, а браузер тримає лише ~16 контекстів WebGL, тож версія 2 звільняє рендерер, коли зникає (з затримкою в один тік, щоб пробне перемонтування StrictMode у розробці його не вбило). Перевірено 25 перемонтуваннями поспіль.

#### Як влаштовано (версія 1)

- **Без бібліотек** (версія 1; версія 2 бере з цієї математики `waterAt`, `project`, `viewOn`). Ортографічна проєкція — власна математика (`core/game/templates/globeMath.ts`: `turned`, `project`, `unproject`, `clipRing`, `inRing`, `waterAt`; тест `game/tests/globe.test.ts`).
- **Обрізання по горизонту — `clipRing`.** Фігура (суша, гори, море, озеро) малюється лише своєю видимою частиною: контур розрізано на горизонті на відрізки спереду, і вони зшиваються дугами краю диска — **лише тими дугами, що лежать усередині фігури**. Напрямок дуги: для фігури, меншої за півкулю, — дуга в межах «шапки», що її вміщує; для більшої (Євразія, Америки, Антарктида) — голосування відрізків перевіркою точки краю на Землі (`inRing`), бо один контур усі дуги обходить в один бік; дуга йде до найближчого перетину, і він мусить бути входом; відрізки, що ледь торкаються горизонту (глибина < `GRAZE`, менше пів пікселя при 12×), відкидаються — округлення міняє їм кінці місцями. Результат — кілька замкнених контурів. Історія: спершу приховані точки притискалися до краю (хорди через диск, власник 2026-11-20: «просвічуються інші сторони»), потім напрямок дуги вгадувався за прихованими точками — і контур, що йде за центром диска (Антарктида з боку Південної Америки), вивертав глобус: усе зелене, материки — блакитні «дірки» (власник, 2026-11-21, `improvements/22`). Перевірено на справжніх `land.json`, `relief.json` і морях з ~5000 ракурсів. `project` із притисканням до краю — лише для окремих точок (назва, кінець річки).
- **Canvas 2D** (`components/globe/EarthGlobeV1.tsx`; кольори суші — `palette.ts`, спільні з версією 2): океан градієнтом; суша — **рельєф**: рівнини зеленим, плато пісочним, гори коричневим із контуром (`relief.json`); **холодні землі білі** — Антарктида з островами й Гренландія, без рельєфу на них (`ice` у `globeArt.ts`: `isIce` / `withIce`, власник 2026-11-21); світло згори зліва й тінь до краю. Кліматичних смуг немає (власник, 2026-11-20: зони клімату — лише коли питання про клімат). Моря напівпрозорим бірюзовим, озера блакитні, малі озера — крапки (`dot`, не менше 4 px), річки — лініями.
- **Шар питання** (`payload.layer`): `oceans` — білі межі океанів (`edges` — контур океану разом із його морями, без шва Natural Earth по ±180°), моря не підфарбовані й рахуються частиною свого океану (`water.ocean`, `waterAt(…, oceans)`); `seas` — білі межі морів; `rivers` — річки товстіші; `lakes` — контури озер. **Підписи** (`payload.labels`) — від головного; назва не накриває іншу й не обрізається краєм (зсувається всередину), океан підписано в найближчій до центру видимій точці з `marks`.
- **Старт** (`payload.start`): завдання про річку чи озеро відкривається наближеним до них; інші — глобус відвернутий від цілі на 70° і нахилений до її полюса (`openingView` у `globeMath.ts`): вода ближче 30° до полюса (|широта| ≥ 60°: Північний Льодовитий, Південний, моря Антарктиди, Баренцове) — нахил 50°, вода високих широт (45–60°: Балтійське, Гудзонова затока) — 30°, решта — 15° на північ. Поки глобус не наближено, нахил тримається, тож полюс видно на всьому оберті (власник, 2026-11-21). У версії 2 замок нахилу бере кут із позиції камери, а не з `getPolarAngle` (той до `update()` повертав старий кут і тягнув будь-який початковий нахил назад до екватора).
- **Дотик:** точка екрана → широта й довгота → річка в межах 16 px від пальця, крапка-озеро в межах 16 px (або свого радіуса), далі найменша вода, що містить точку (`waterAt`). Палець — обертання навколо осі (див. «Дві версії»), два — масштаб 1–12× (кнопки «Звичайний розмір» немає); рух менше 8 px — дотик.
- **Підказки «Водойм»** (власник, 2026-11-21): сходинки 1 і 2 — лише слова, глобус стоїть: 1 — що це за вода і де вона (береги найвідоміших країн, її океан, країни, якими тече річка), ніколи не те, що вже сказано в завданні; 2 — перша літера назви, лише коли назви не було в завданні (інакше ще одна прикмета, інакше «пошукай підпис»). Сходинка 3 (`SHOW_RUNG` у `GlobeExplorerLayout`) — глобус сам летить до `focus`, наближає до `zoom` (мала вода — ближче), світить `near` і пульсує ціль. Слова підказок пише збирач пакета (`build/pack.py`, «The ladder of every task»).

#### Дані

`core/game/templates/globeArt/land.json` (≈71 КБ, суша Natural Earth 1:50m, спрощена), `relief.json` (≈31 КБ, гори й плато 1:50m) і `water.json` (≈200 КБ, 281 вода: океани зі своїми морями, моря, річки 1:10m, озера `ne_10m_lakes` або крапки `@довгота,широта,км`) — вантажаться ліниво при першому глобусі (`globeArt.ts`). Збирає `docs/games/implemented/моря_та_океани/build/geometry.py` (Python + shapely, дані Natural Earth — `docs/games/implemented/склади_карту/build/ne/`).

#### Контракт завдання

`GlobeExplorerPayload` (`core/game/templates/types.ts`): `targetId`, `focus` [довгота, широта], `zoom` (1–12), `near` (до 4 вод), `layer`, `labels`, `start` (або null), `names` (назви цілі, сусідів і підписів мовою завдання), `hints` (3 сходинки). Завдання з пакета ще має `only` — країни, дитині з яких воно (водойма однієї країни); генератор пропускає його для інших. `check:content` перевіряє, що ціль, сусіди й підписи є на глобусі й мають назви, шар відомий, масштаб у межах, а драбина — три сходинки.

#### Чого ще немає (з CR v5.6)

Висоти рельєфу (тіньова відмивка), айсберги, кити й кораблики на воді, режими «перетягни» та «покрути, щоб настав день» (`sunPosition`) — коли з’явиться гра, якій вони потрібні.

#### Тест-кейси

`docs/test-cases/games/geo_oceans.md`


## 📄 docs/architecture/history-interactive-boards.md

### Інтерактивні дошки: фігурний пазл і детективна валіза

Дві спільні дошки (`game/src/components/templates/`), зроблені для історії (2026-11-25), але придатні для будь-якої
галактики: гра — це дані, жодна гра не має власних екранів. Ігри історії, що на них грають, —
`docs/games/implemented/історія/README.md`. Як гра підключає дошку — `game-code-implementation/game-authoring-guide.md`.

#### UI_TILE_PUZZLE — фігурний пазл

`Mechanics.TilePuzzle`, пейлоад `TilePuzzlePayload` (`core/game/templates/types.ts`), дошка `TilePuzzleLayout.tsx`
(+ `TilePuzzle.module.css`), геометрія — `core/game/templates/jigsaw.ts` (чиста, без `@/`, під `node --test`).

| Поле | Що |
| --- | --- |
| `grid` | `2x2` (4 деталі), `3x2` (6), `3x3` (9) |
| `mode` | `tray` — рамка зверху, деталі в лотку знизу; `board_shuffle` — одне велике поле |
| `showOutlines` | контури деталей на рамці (або посередині поля) |
| `picture` | `Card`: `image` (квадратний WebP із `public/`), `emoji` (якщо картинки нема або не завантажилась), `label` — назва |
| `initialOrder` | початковий порядок деталей; порожній — перемішується з `seed`, ніколи не зібраний (`startOrder`) |
| `seed` | вирізає ті самі деталі в кожній мові (`seedOf(key)`) |
| `boards` | що робить кожна сходинка підказки: `pulse:tile_n`, `arrow:tile_n->slot_n`, `ghost:answer` |

**Деталі.** `jigsawCut(grid, cell, seed)` для кожного внутрішнього краю обирає, в який бік вушко (`right`, `down`: ±1);
`piecePath` — замкнений SVG-контур деталі в одиницях картинки: вушко й виїмка — дві кубічні криві Безьє, висота
вушка — 24 % сторони (`TAB`), зовнішній край прямий. Картинка одна на завдання (`<defs>`), кожна деталь — `<use>`
з `<clipPath>` своєї форми й світла фаска по краю. Розмір деталі: 108 (2×2), 84 (3×2), 72 (3×3) — рамка ≈ 216×216
або 252×168.

**`tray`.** Деталь перетягують у рамку або торкаються деталі, потім місця (`useDragDrop`). Своя деталь стає з клацанням
(`SND_DROP_SLOT`); чужа м’яко повертається в лоток і рахується як помилка для підказок — без червоного й без штрафу.
Лоток — `CardRows`: 2 + 2, 3 + 3, 3 + 3 + 3. Ціла — коли кожне місце має свою деталь (`isTrayDone`).

**`board_shuffle`.** Поле 358×430 (на весь телефон 390 px, без прокрутки), деталі лежать сіткою з невеликим зсувом.
Кожна група деталей має `origin` — де був би лівий верхній кут цілої картинки; деталь лежить у `origin + homeOf(деталь)`.
Тож дві групи складені правильно саме тоді, коли їхні `origin` збігаються: `snapGroups` після відпускання об’єднує
групу з кожною, що має сусідню деталь і `origin` ближче ніж `SNAP = 18`, і далі ланцюжком. Група рухається разом,
не виходить за борт поля (`clampOrigin`); шов щойно злиплих деталей на мить світиться золотим. Помилки на полі
неможливі, тож підказки відкриває довга тиша (`hintsOnIdle`). Ціла — коли лишилась одна група; її ставить у центр.

**Підказки** (`boards` за `hintRung`): 1 — деталь світиться (`pulse`); 2 — у лотку світяться деталь і її місце, на полі —
дві сусідні деталі різних груп (`arrow`); 3 — бліда ціла картинка (`opacity 0.28`) і контури (`ghost:answer`).

**Після складання** назва картинки — `outro` завдання: оболонка показує й читає її (фактів цікавинок пазл не має).

#### UI_MYSTERY_CASE — детективна валіза

`Mechanics.MysteryCase`, `MysteryCasePayload`, дошка `MysteryCaseLayout.tsx` (+ `MysteryCase.module.css`).

| Поле | Що |
| --- | --- |
| `caseTheme` | `suitcase` — тепла шкіряна валіза; `lab` — індиго-бірюзовий стіл лабораторії |
| `clues` | рівно 3 докази (`MysteryClue` = `Card` + `sealed`) |
| `options` | відповіді (9, сітка 3 × 3) |
| `correctId` | правильна |
| `boards` | `pulse:clue_1`, `pulse:clue_2,clue_3`, `narrow:4` |

Докази — один ряд `CardRows` (3 в ряд і на 360 px), у кожного 🔊 (`SpeakButton`): читає назву доказу, відповіддю не
рахується. Доказ `sealed` — конверт зі знаком питання; відкривається дотиком або першою сходинкою підказки.
Відповідь — як у `UI_GRID_CHOICE`: неправильна трясеться, оболонка спершу називає обране. Сходинки: 1 — світиться
перший доказ і відкривається конверт; 2 — світяться другий і третій; 3 — лишається `narrow:N` відповідей (без `narrow`
— `hintAnswersLeft` гри): правильна і ще не торкнуті.

#### Android (`data-perf="lite"`)

Без тіней-фільтрів у деталей під час руху (`TilePuzzle.module.css`), без тіні валізи (`MysteryCase.module.css`);
контури деталей рахуються один раз на завдання (`useMemo`). Анімації — лише `transform`/`opacity` (`game/tests/platform.test.ts`).

#### Дані з паків

Пак, що змішує дошки (`<!-- game-task-pack v1 -->`, поля дошки на верхньому рівні завдання — `grid`, `clues`, `options`…),
`game/scripts/pack.mjs` перевіряє (`check`) і переносить (`import`) як `PackBoardTask` (`core/game/content/pack.ts`):
поля дошки — у `src/games/<предмет>/content/<гра>.ts`, усі тексти — у `src/locales/app/<мова>/games/<предмет>.json`
під `<гра>.tasks.<id>` за шляхом у завданні (`prompt`, `options[0].label`, `hints[2].text`, `ends`). `--partial` —
пак лише частини рівнів (ступінь за ступенем). Перевірки: пазл (сітка, режим, `showOutlines`, `initialOrder`
перемішаний, картинка чи emoji, підпис), валіза (3 докази, 9 відповідей, `correctId`, третя підказка `narrow:N`),
`only` — коди `ua`, `pl`, `us`, `ca`, тексти всіма мовами, без «неправильно», а в підказках — без «не/ні/not/nie».
Як із рядка зробити завдання — `games/history/boards.ts` (`packTask`); id картинок пака — у `PICTURES` там само
(файли `public/people/`, `public/things/` з ліцензіями в їхніх `CREDITS.md`).

#### Перевірки

- `game/tests/checkpoints.test.ts` — геометрія пазла, злипання, порядок.
- `npm run check:content` — кожне завдання на цих дошках (поля, тексти, підказки ↔ `boards`).
- Тест-кейси: `docs/test-cases/games/history.md` (TC-HIST-003…006).


## 📄 docs/architecture/hub-scene.md

### Сцена хабу: планети на орбіті й вигляд за темою дитини

Головна сторінка дитини показує всі її планети (колишні галактики) на орбіті, яку дитина крутить пальцем, а під
орбітою — пригоди вибраної планети. Вигляд цієї сцени залежить від теми, яку обрала дитина: зараз є лише
галактична орбіта, нові сцени додаються по одній, не чіпаючи хаба й інших тем.

#### Контекст

- **Зараз:** хаб (`game/src/pages/child/HubPage.tsx`) — плашка профілю (`ProfileBar`), привітання з ракетою,
  шторка вибору галактики (`GalaxyPicker`), сітка карток (`TaskGrid`, `TaskCard`); прокручується лише сітка. Тло —
  `GalaxyBackground` (небо, зорі, іскри). Вибрана галактика — `useHubState.galaxyId` (sessionStorage). Галактик 11
  (`core/game/galaxies.ts`), одна з них анонсована (`music`).
- **Теми:** `core/theme/themes.ts` — палітра й емодзі; `lego` і `minecraft` ще й міняють форму й тло
  (`code-guide/themes-reshape-ui.md`, `ThemeDecor`, `hasOwnScenery`). Своєї сцени хабу немає в жодної.
- **Обмеження:** слабкі Android-телефони — анімуються лише `transform` і `opacity`, без `filter` і
  `backdrop-filter`, `data-perf='lite'` і `prefers-reduced-motion` вимикають зайвий рух
  (`game-code-implementation/browser-support.md`); зона натиску — не менше 56 px; іконки намальовані, не емодзі
  (`pulsar-ui-rules`); слова для дитини — трьома мовами.
- **Макет власника 2026-12-07** і рішення: на орбіті видно **всі** планети; що більше планет — то більша орбіта й
  менші далекі планети; стиль — за вибором дитини, поки лише галактичний.

#### Варіанти

| | А. Картинки + розрахунок у JS (`framer-motion`) | Б. Справжній 3D (Three.js / WebGL) | В. Canvas 2D |
|---|---|---|---|
| Суть | планета — `<img>`; один кут орбіти, з нього на кадр — місце, розмір і глибина кожної планети | кулі з текстурами в 3D-сцені | уся орбіта малюється на полотні |
| Ціна | нічого нового: `framer-motion` уже в грі; 11 картинок по ~50 КБ | +~150 КБ бібліотеки; WebGL на слабких Android гальмує й гріє | без бібліотек, але свій рушій натиску й доступності |
| Реалістичність | «несправжній 3D»: перспектива еліпса, масштаб, затемнення, накладання — як у дитячих застосунках | справжнє світло й обертання, але наші планети — ілюстрації, з будь-якого боку однакові | як А |
| Ризики | мало: відомі техніки | продуктивність, батарея, складність | читач екрана й натиски — вручну |
| Тема дитини | сцена — звичайний React-компонент, легко підмінити | сцена — 3D-сцена, кожна тема — окрема 3D-робота | кожна тема — свій малюнок на полотні |

**Рекомендація:** А. Дає потрібну глибину без нових залежностей, тримає 60 кадрів на слабких телефонах і лишає
кожну планету звичайною кнопкою (натиск, озвучка, читач екрана).

#### Як влаштовано

```mermaid
flowchart TB
  HubPage["HubPage<br/>плашка · орбіта · картки"] -->|themeId| scenes["scenes.ts<br/>sceneFor(themeId)"]
  scenes -->|galaxy і всі теми без своєї сцени| Orbit["GalaxyOrbitScene"]
  scenes -.->|майбутні: unicorns, cars…| Other["&lt;Тема&gt;Scene<br/>той самий контракт"]
  Orbit -->|n, кут, ширина| layout["@pulsar/orbit<br/>OrbitScene + layout.ts, конфіг HUB_ORBIT"]
  Hub -->|galaxyId, themeId| art["core/app/hub/planets/*.json<br/>файл на планету"]
  art --> files["public/scenes/&lt;тема&gt;/planets/&lt;планета&gt;.webp<br/>→ galaxy → намальована заглушка"]
  Orbit -->|onSelect id| hubState["useHubState.galaxyId"]
  hubState --> grid["TaskGrid пригод вибраної планети"]
```

- **`packages/orbit/src/layout.ts`** — без React і DOM, тести `packages/orbit/tests/layout.test.ts`. Вхід: кількість
  планет `n`, ширина й висота сцени. Вихід: для кожної планети на кожен кут — `x`, `y`, `scale` (частка передньої),
  `depth` (0 — найдальша, 1 — спереду), порядок накладання, чи вона в задній половині; пунктир — `orbitPath`
  (задня й передня половини). Плюс `snapAngle(angle, n)` — кут, на якому орбіта стає після свайпу, `angleFor(index,
  n)` — кут, що ставить наперед планету `index`, `swipeAngle` — поворот від руху пальця.
  - **Окремий модуль `@pulsar/orbit`** (`packages/orbit/`, README там): орбіта не знає про планети й гру —
    `OrbitScene` бере речі `{ id, label }`, `renderItem`, `onSelect` і `config`; гра підключає його в
    `GalaxyOrbitScene` (картинки планет, погойдування, звук) і задає вигляд у `core/app/hub/orbitConfig.ts`
    (`HUB_ORBIT`).
  - **Три екрани — три набори:** `HUB_ORBIT` і `HUB_SHEET` мають `mobilePortrait`, `mobileLandscape`, `desktop`;
    який діє — `useScreenMode()` (`core/app/hub/screenMode.ts`: миша → десктоп, інакше за орієнтацією; стежить
    за поворотом телефона). Пунктир орбіти — `lineOpacity` (0 — схований).
  - **Нижня панель — `HUB_SHEET` у `game/src/core/app/hub/sheetConfig.ts`:** `peekBody` — висота тіла згорнутої
    панелі під язичком, частка висоти екрана (однакова на всіх планетах), `openMax` — найбільша висота
    розгорнутої, частка екрана.
  - **Налаштування вручну — `HUB_ORBIT` у `game/src/core/app/hub/orbitConfig.ts`.** Якір — передня планета: її
    розмір і місце задають лише `frontSize` (частка ширини екрана) і `frontY` (центр, частка висоти сцени згори);
    решта параметрів розтягує орбіту позаду неї й передню планету не зсуває:
    `width` — на скільки ліній орбіти сягає вбік від середини, частка ширини екрана (0,5 — від краю до краю;
    більше — боки виходять за екран і повертаються далеко на тлі; `'fit'` — по ширині сцени з бічними планетами);
    `depth` — наскільки орбіта йде вглиб, у ширинах екрана, окремо від ширини (більше — задні планети далі, менші,
    вище); `pitchDeg` — нахил камери (0 — точно збоку, більше — вищий еліпс); `cameraDistance` — відстань камери
    до всієї орбіти: 0,5 — розміри як задано (`frontSize`, `width`), менше — орбіта ближче й усі планети більші,
    більше — далі й менші; `backScale` — розмір найдальшої планети проти передньої (0,05 — крапка): розміри спадають за тією ж
    перспективою, що й місця (`cameraDistance`), лише крутіше чи пологіше, щоб найдальша вийшла такою;
    `'perspective'` — точно як бачить камера; `backOpacity` — видимість найдальшої
    планети (0…1), до передньої рівномірно зростає до 1. Ще `planetScale` — усі планети більші (1,2 — на п'яту),
    `frontScale` — лише передня (росте, поки повертається наперед), `frontLift` — на скільки px лише передня планета вище свого
    місця на орбіті (вся орбіта рухається `frontY`), `sideShift` — наскільки ліва й права сусідні планети
    зсуваються до передньої вздовж орбіти (0,3 — на 30 % кроку між планетами; лишаються на лінії).
  - **Камера збоку:** орбіта — еліпс у просторі (півширина `a`, півглибина `b`), камера стоїть `D` перед передньою
    точкою на висоті, яку дає лише нахил (`pitchDeg`; глибина камеру не піднімає — глибша орбіта лише йде
    далі до горизонту), у справжній перспективі (`project`): кожна планета менша
    за передню в `D / z` разів і вище на екрані, що далі вона. `a` підбирається так, щоб лінія сягала `width`.
  - **Місця на кільці — за розміром, а не рівними кутами** (`makeWarp`): кожна планета займає відрізок лінії,
    пропорційний своєму розміру, біля передньої — додатковий простір; інакше дальні, маленькі й видні збоку,
    злипались би. `evenSpacing` змішує це з рівними кутами (0 — лише за розміром, 1 — рівні): на широкій
    орбіті за самим розміром сусіди передньої лишаються майже такими ж близькими. З кількох розсувів береться той, за якого планети найменше закривають одна одну.
  - Телефон 375 × 430, 11 планет, `HUB_ORBIT`: передня ~311 px, найдальша ~35 px, пунктир ~526 px ушир.
- **`components/hub/scene/`** — сцени. Контракт `HubSceneProps`:
  `{ planets: HubPlanet[]; selectedId: string; onSelect(id: string): void }`, де `HubPlanet` — id, назва, іконка,
  колір, чи анонсована.
  - **`GalaxyOrbitScene`** — один `MotionValue` кута орбіти; кожна планета на кадр бере своє місце з
    `layout.ts` (`useTransform`). Свайп — `pan` з інерцією, після відпускання — пружина до `snapAngle`; торкання
    далекої планети — пружина до `angleFor`; стрілки ←/→ на клавіатурі — сусідня планета. Сама орбіта не дрейфує (зсунула б вибрану планету з переднього місця, а під нею — її пригоди): живість дає легке погойдування кожної планети (`loop-bob`, кожна у своєму ритмі). Пунктир — SVG-лінія `orbitPath`
    двома половинками: задня під планетами, передня над задніми й під передньою. Далекі блідіші (`opacity` від `backOpacity` до 1), не `filter`. Підписів під планетами немає: назву вимовляє голос («Планета …»), коли планета стає спереду; читач екрана
    бере її з `aria-label`. `data-perf='lite'` і
    `prefers-reduced-motion`: без погойдування й без інерції, на місце — коротким рухом.
  - **`scenes.ts`** — `sceneFor(themeId)`; тема без своєї сцени → `GalaxyOrbitScene` у своїх кольорах (кольори —
    змінні теми `--primary`, `--text`…). Нова тема = новий компонент із тим самим контрактом + рядок тут.
  - **Планети — окремі файли `game/src/core/app/hub/planets/<галактика>.json`** (опис полів — `README.md` там):
    `galaxy`, `order` (місце на орбіті), `name` і `say` (назва й фраза голосу при виборі, uk/en/pl — загальної
    фрази й назв планет у коді немає), `onSelect` (`'adventures'` чи сторінка `'/…'`), `images` (картинка на кожну тему; тема без своєї бере галактичну, без
    жодної — `GalaxyIcon`), `scale` (розмір цієї планети проти інших), `visible`. Нова планета = новий файл +
    галактика з тим самим `id` у `core/game/galaxies.ts` (назва, пригоди, «скоро»); галактика без файлу на орбіті
    не стоїть. Читає їх `core/app/hub/planets.ts` (`onOrbit`, `planetImage`, `planetOf`), перевіряє
    `tests/hubPlanets.test.ts`. `OrbitScene` бере розмір кожної речі з її `scale`. Картинки — за скілом `card-art`.
- **Хаб:** `HubPage` — плашка `ProfileBar` (аватар → шухляда профілю, ключі → станції «Мого світу», артефакти й
  мешканці → «Мій світ»; мешканці — сума `residentCount` по всіх планетах), під нею привітання; праворуч «Мій світ»
  (налаштування — у шухляді аватара). Далі сцена з `sceneFor` займає все місце до згорнутої панелі пригод (сцена
  заповнює свою коробку). `GalaxyPicker` і рядок із ракетою прибрано.
- **Панель пригод** (`components/hub/AdventuresSheet.tsx`): лежить поверх низу хабу. Її висоти міряються з
  самих пригод: згорнута — язичок і тіло висотою `peekBody` екрана, однакове на всіх планетах (хоч скільки там пригод; фільтр
  мов і день відкриття видно лише в розгорнутій), розгорнута — до `openMax` екрана (`HUB_SHEET`), але не вище за
  всі пригоди, тож під останнім рядом не лишається порожнечі; якщо всі пригоди вміщаються в згорнуту панель,
  вона нижча, а язичка немає. У сітці завжди щонайменше 3 картки: бракує пригод — на їх місці «Скоро буде»
  (`TaskGrid`), тож висота панелі не стрибає, коли крутиш планети; анонсована планета — день відкриття над
  трьома такими картками. Згорнута не прокручується. На її верхньому краї — язичок зі скла
  панелі без слів, невеликий (76×30 px, зона натиску більша): золота стрілка, що підстрибує, над золотою
  смужкою, що світиться (кличе потягнути). Язичок, свайп угору по панелі чи коліщатко миші вниз над нею розгортає панель до `--sheet-open` (64 % висоти) поверх планет, планети
  тьмяніють; тоді пригоди прокручуються коліщатком і пальцем. Язичок (стрілка тепер униз), дотик чи свайп по
  планетах (орбіта при цьому крутиться як завжди) або прокрутка вгору, коли список уже на самому верху, — назад.
  Коліщатко й палець не перемикають панель одразу: вона повільно йде за ними (коліщатко — 0,35 px на піксель,
  палець — 0,6), і лише після 70 px сама доїжджає до кінця; відпустити раніше — пружно повертається; нова планета теж
  згортає. Сцена планет — окремий шар (`isolation`), тож панель завжди над усіма планетами. Рух — лише `transform`, без руху при «менше руху» й `data-perf='lite'`.
- **Картинки планет:** `game/public/scenes/galaxy/planets/<galaxyId>.webp` — дев'ять планет (аркуш 1, скіл
  `card-art`, пурпурне тло `KEY=magenta`); Спостереження й Музика — 2026-12-11, з аркуша карток ігор (зелене тло).
  «Мій світ» (🛸) на орбіті не стоїть і картинки не має.
- **Дані:** без змін у базі й на сервері — вибір планети той самий `useHubState.galaxyId`.

#### Перевірка

- Бізнес-специфікація: `docs/specs/features/hub-orbit.feature` (`@ui @wip`, поки кроків Playwright немає).
- Розкладка орбіти: `packages/orbit/tests/layout.test.ts` — усі планети в межах сцени на 360 px, передня — спереду й
  найбільша, глибина спадає монотонно, `snapAngle` ставить наперед найближчу, висота й `minScale` за `n`.
- Ручні тест-кейси — `docs/test-cases/platform/hub.md` (свайп, торкання, «менше руху», тема без своєї сцени).

#### Обмеження й відкрите

- Галактики в хабі — планети (рішення 2026-12-05, `[PK] SPEC_Star_Path_Map_UI_v1.md`): тексти хабу трьома мовами
  кажуть «планета» й «пригоди»; у коді й даних — досі `galaxy`/`galaxyId`. Планети «Мого світу» — окрема річ.
- Справжні картинки планет — після погодження руху на прототипі (2 аркуші в Kling, ~50 кредитів).
- Сцени інших тем — по одній, окремими завданнями.
- Екран шляху гри — окрема сторінка `/path/<модуль>/<гра>` (`PathPage`, `StarPathMap`), документ `star-path.md`.

---
Статус: погоджено власником 2026-12-07 → прототип 2026-12-07 (заглушки замість картинок планет).


## 📄 docs/architecture/infrastructure.md

### Інфраструктура як код: Terraform для того, що вже є

Навіщо: продакшн в AWS (один EC2 + Caddy, `docs/env-aws-prod/infra-aws.md`) налаштовано руками й скриптами `scripts/aws/`. Terraform фіксує цей стан у файлах, щоб будь-яку зміну було видно в `plan` ще до того, як вона станеться. **Рішення власника.** Спершу (RFC-001, п. 13) Terraform лише описує наявне. З 2026-11-23 інфраструктуру можна розширювати, але кожна нова частина описується тут, у Terraform, і `apply` запускає власник.

#### Як влаштовано

| Що | Де |
|---|---|
| Конфіг продакшну | `infra/environments/prod/` |
| Що підтягується `import` | `imports.tf`: EC2 `pulsarkids-1`, Elastic IP і його прив'язка, security group `pulsarkids-web`, key pair, роль `pulsarkids-ec2` + instance profile + політики, SNS `pulsarkids-alerts` + підписка, тривоги CloudWatch сервера, дашборд `PulsarKids`, resource group `PulsarKids`, зона Route 53 `pulsarkids.com` та її записи |
| Ідентифікатори | `imports.tf` (по блоку `import` на ресурс, з реальними ID) і `ids.auto.tfvars` (номер акаунта, IP сервера) — **поза git**, як `docs/env-aws-prod`; пише `scripts/terraform-ids.sh` (лише читає AWS). У `generated.tf` номер акаунта й IP — лише як `var.aws_account_id`, `var.server_ip`. `imports.tf` потрібен один раз, до першого `apply` |
| Ресурси | `generated.tf` — пише сам Terraform з того, що відповідає AWS (`plan -generate-config-out`), після перегляду лишається в git |
| Стан | Terraform працює з локальною копією `WonderKids/.secrets/terraform/<середовище>.tfstate` (`backend "local"`), а в git вона їде **зашифрованою**: `infra/state/<середовище>.tfstate.enc` (AES-256, пароль `WonderKids/.secrets/pulsar-kids.passphrase`) + `.sha256` відкритого стану. `scripts/terraform.sh` перед командою розшифровує копію з git, якщо локальної немає або git-ова новіша й інша (стару локальну кладе в `.before-git`), а після команди, якщо стан змінився, шифрує його назад — комітьте `infra/state/`. У відкритому вигляді стан у git не потрапляє ніколи: у ньому номери, адреси й значення секретів |
| Terraform | 1.17.1 у `WonderKids/.tools/terraform/` (контрольна сума перевірена), запуск — `scripts/terraform.sh`; у dev-контейнері — його власний |
| Провайдер | `hashicorp/aws ~> 6.70.0`, версія закріплена в `.terraform.lock.hcl` (у git) |
| Доступи | `WonderKids/.aws`, профіль `pulsarkids` (як `scripts/aws/deploy.sh`), регіон `eu-north-1` (SCP акаунта дозволяє лише його) |

**Права.** Ключ `claude-deployer` (через нього працює Terraform): власна вбудована політика (EC2 t4g, бюджети, CloudWatch) + з 2026-11-23 керована `ReadOnlyAccess` (за рішенням власника) — тож `plan` читає все. Для `apply` змінених IAM, Route 53, SNS, Resource Groups потрібні права на запис — їх дає власник окремо, коли дійде до змін. З 2026-12-07 є вбудована політика `route53-pulsarkids-records`: `route53:ChangeResourceRecordSets` лише на зону `pulsarkids.com` + `route53:GetChange` (записи DNS Brevo — `infra/environments/prod/brevo.tf`).

Поза Terraform свідомо: IAM-користувач `claude-deployer` і його політика (через нього Terraform і працює), S3 для медіа маркетингу (проєкт `wonderkids-marketing-handoff`), реєстрація домену (у Vercel / Name.com до перенесення).

#### Під час деплою

Пункт меню `scripts/deploy.sh` **«Інфраструктура»** (за замовчуванням вимкнений; з командного рядка — `deploy.sh prod infra …`): після тестів і документів, **до** деплою коду, для `prod` і `drive` — `terraform plan`; якщо змін немає — далі, якщо є — застосовується саме цей план (власник обрав пункт сам, тож другого «yes» немає). Помилка plan чи apply зупиняє весь деплой. Змінений зашифрований стан (`infra/state/`) іде в той самий коміт.

#### Середовище `drive`: шлюз документів (GCP + GitHub)

`infra/environments/drive/main.tf` (стан — `WonderKids/.secrets/terraform/drive.tfstate`): Drive API в проєкті GCP `pulsarkids-512310` і секрети репозиторію `GOOGLE_OAUTH_CLIENT`, `GOOGLE_DRIVE_REFRESH_TOKEN` (значення — з `WonderKids/.secrets/google`), якими входять у Диск `drive-intake.yml` і `docs-drive.yml`. Поза Terraform свідомо: OAuth-клієнт «Desktop app» (Google не дає для нього API) і папки на особистому Диску (немає провайдера; їх тримає `scripts/docs-sync.mjs`). Секрет `BACKUP_PASSPHRASE` (шифрування бекапів бази, `backups.md`) — теж тут. Запуск — `scripts/terraform.sh drive <команда>`; доступ — `WonderKids/.gcloud` (GCP) і `gh` акаунта `yuriiluchyshyn` (GitHub).

#### `ai.pulsarkids.com`: пульт Claude Code власника

Не частина продукту. Окремий приватний репозиторій `claude-control-plane` (поруч, у `WonderKids/`): на цьому ж сервері працює relay без стану (systemd `claude-relay`, `127.0.0.1:8484`, 64 МБ), Caddy проксує на нього `ai.pulsarkids.com` (`scripts/aws/Caddyfile`), запис DNS — `infra/environments/prod/control-plane.tf`. Секрети — `WonderKids/.secrets/claude-relay.env` → `/etc/claude-relay.env`. Деплой — `claude-control-plane/deploy/deploy-relay.sh`. Сторінка `noindex`, вхід за секретом.

#### Один раз: підтягнути наявне

```bash
scripts/terraform-ids.sh                                  # ids.auto.tfvars з AWS (лише читання)
scripts/terraform.sh init
scripts/terraform.sh plan -generate-config-out=generated.tf
```

**Стан на 2026-11-23:** 36 ресурсів імпортовано (`apply` власника), `scripts/terraform.sh plan` → **No changes**. Запит групи ресурсів записано рядком дослівно, як його тримає AWS (з пробілами), інакше `jsonencode` давав би вічну «зміну». Сервер, Elastic IP і зона DNS мають `prevent_destroy`, сервер ігнорує зміну образу (`ami`), key pair — свого відкритого ключа (його беремо з `WonderKids/.aws/lightsail_ed25519.pub`). Середовище `drive`: `3 to import, 2 to change` (секрети GitHub — ті самі значення: GitHub не віддає їх для порівняння).

Як прибирали: прибрати атрибути, які AWS лише показує (лічильники, дати), і зайве для `key_pair` (відкритий ключ AWS не віддає — його беремо з `WonderKids/.aws/lightsail_ed25519.pub`). Мета — `scripts/terraform.sh plan` каже **«No changes»**. Тоді `scripts/terraform.sh apply` (запускає лише власник) записує стан — у AWS при цьому нічого не міняється, бо тільки імпортується.

#### Далі

- Будь-яка зміна сервера, тривог чи DNS — правкою `.tf`, `plan`, потім `apply` власником. Руками в консолі AWS — лише з наступним `plan`, щоб файли не відстали.
- `terraform apply` ніколи не запускає Claude чи скрипт деплою.


## 📄 docs/architecture/mail-templates.md

### Шаблони листів: джерело, Brevo, приклади й перегляд в адмінці

Як влаштовані листи зі сталим виглядом (дайджест, програма залучення, закриті ігри, відмова від договору, неактивні акаунти, зміни умов) і як власник бачить кожен шаблон із прикладом даних, які сам міняє. Як додати новий шаблон крок за кроком — скіл `mail-templates` (`.claude/skills/mail-templates/SKILL.md`). Черга, відписка, домен і решта модуля листів — [`emails.md`](emails.md).

#### Три частини одного шаблону

| Частина | Де | Хто читає |
|---|---|---|
| **Джерело** — HTML на кожну мову, назва, тема, змінні | `pulsar-kids-mail-templates/email-templates/<назва>.<мова>.html`, `pulsar-kids-mail-templates/email-templates/templates.json` | `scripts/brevo-templates.mjs` переносить у Brevo |
| **Шаблон у Brevo** — те, що справді надсилається (з 2026-12-07; до того — Resend) | Brevo → Templates, один на лист, три мови всередині (`emails.md`, «З 2026-12-07 усю пошту шле Brevo») | API (`core/Mail.sendTemplate`, сценарії Brevo) і адмінка «Шаблони» (рядок на кожну мову, `<назва>-<мова>`) |
| **Приклади даних** — значення змінних для перегляду | `pulsar-kids-mail-templates/email-templates/mocks/<назва>.json` | адмінка «Шаблони» (вбудовані в збірку гри) |

Шаблони руками не правлять: їх пишуть `scripts/engagement-templates.mjs` (програма залучення) і `scripts/service-templates.mjs` (решта) зі слів, що не змінюються, і спільного вигляду `scripts/mail-layout.mjs` — шапка зі знаком, картки (`card`, `point`, `period`), кнопка, галерея (`gallery`), підвал. Що з чого складено — [`emails.md`](emails.md), «Шаблони в Resend».

#### Змінні

- Синтаксис Resend — потрійні дужки: `{{{NAME}}}`. Resend вставляє значення як є, тому API екранує слова (`MailHtml.escape`) і не екранує адреси.
- Список змінних шаблону — у `templates.json`; тест `scripts/brevo-templates.test.mjs` перевіряє, що HTML кожної мови використовує саме їх.
- Що залежить від родини, плану чи дня — змінна; її слова лежать у `api/src/main/resources/messages/mail*.properties`. Слова, що не змінюються, — у самому шаблоні, своїми для кожної мови.
- Слова з числом мають форму на кожне число (`<ключ>.one|few|many`, `common/i18n/Plural`): «22 відкриті гри», «25 відкритих ігор».

#### Приклади даних (`pulsar-kids-mail-templates/email-templates/mocks/<назва>.json`)

```json
{
  "about": "Що це за лист і хто його надсилає",
  "hints": { "CODE": "Сам промокод" },
  "examples": [
    { "id": "code", "name": "З особистим кодом",
      "values": { "all": { "BUTTON_URL": "https://…" }, "uk": { "CODE_LINE": "…" }, "en": { … }, "pl": { … } } }
  ]
}
```

- `<назва>` — назва шаблону з `templates.json`, тобто псевдонім без мови.
- `values.all` — однакове для всіх мов (адреси, код); `values.<мова>` додається зверху.
- Прикладів може бути кілька: кожен — окремий стан листа (з кодом / під акцією, звичайний / тихий тиждень). Значення — такі, які дав би API, тими самими словами з `messages/mail*.properties`.
- `hints` — що в кожній змінній; панель показує їх під назвою.
- Тест `game/tests/mail-preview.test.ts`: кожен шаблон із `templates.json` має файл прикладів; кожен приклад дає значення **кожній** змінній кожною мовою і жодної зайвої; заповнений HTML не лишає `{{{…}}}`; файлів прикладів без шаблону немає; підказки — лише для наявних змінних.

#### Перегляд в адмінці: «Пошта» → «Шаблони»

```
Brevo  ──GET /smtp/templates──► API (core/brevo/MailTemplates, BREVO_API_KEY) ──GET /api/admin/mail-templates──► MailTemplatesPage
                                                                                                         │ шаблон: тема, HTML, змінні
pulsar-kids-mail-templates/email-templates/mocks/*.json ──(у збірці гри, mailMocks.ts)────────────────────────────────────────────► MailTemplatePreview
                                                                                                         │ mailPreview.ts: fill()
                                                                                                         ▼
                                                                                      лист у пісочниці + панель значень
```

- **Список** (`MailTemplatesPage.tsx`) — усі шаблони, як їх зберігає Brevo, щоразу з Brevo (копії шаблонів у нас немає; гілки мов `{% if … %}` розбирає `core/brevo/MailTemplates`). Фільтри лишаються в адресі. API — `GET /api/admin/mail-templates[?id=]` (`AdminMailTemplatesController`, `MailTemplatesService`); без `BREVO_API_KEY` — `templates_not_configured`, Brevo не відповідає — `templates_unreachable`.
- **Шаблон** (`MailTemplatePreview.tsx`): ліворуч лист у `iframe sandbox` на 600 або 375 px, праворуч панель:
  - «Приклад» — приклади з файлу цього типу і «Як у Brevo, без даних» (шаблон із незаповненими `{{{…}}}`);
  - поле на кожну змінну шаблону (довгий текст — багаторядкове), з підказкою; лист змінюється одразу під час введення;
  - «Повернути приклад» і «Скопіювати як JSON» — щоб перенести вдалі значення у файл прикладів;
  - попередження: змінна без значення (у листі підсвічено жовтим), значення для змінної, якої шаблон не має, немає файлу прикладів для цього типу.
  Нічого не зберігається: змінене живе, доки не обрано інший приклад чи шаблон.
- **Рушій** (`game/src/pages/admin/mailPreview.ts`) не знає жодного листа: `variablesOf` знаходить змінні в HTML, `valuesOf` / `startingValues` складають значення прикладу для мови, `fill` вставляє їх, як Resend (екранує; порожнє — порожнє; немає значення — fallback `{{{NAME|…}}}` або підсвічений `{{{NAME}}}`), `fillText` — для теми. Новий шаблон працює в перегляді без змін коду — досить файлу прикладів.
- Тема — та, що в шаблоні Resend; API може дати листу свою (дайджест, програма залучення).

#### Обмеження

- Приклади вбудовуються в збірку гри: новий чи змінений файл прикладів видно в адмінці після деплою гри. Без файлу шаблон однаково відкривається — значення можна ввести руками.
- Адмінка лише показує: правити шаблон — у `pulsar-kids-mail-templates/email-templates/` і переносити `deploy.sh prod templates`, правки в дашборді Resend наступне перенесення перезапише.
- Картинки в листі (`https://pulsarkids.com/brand/mail/…`) видно в перегляді лише після деплою сайту з ними.

Код: `api/…/core/MailTemplates.java`, `api/…/mail/service/brevo/MailTemplatesService.java`, `api/…/mail/web/admin/AdminMailTemplatesController.java`, `game/src/pages/admin/{MailTemplatesPage,MailTemplatePreview}.tsx`, `mailPreview.ts`, `mailMocks.ts`. Специфікація — `docs/specs/features/admin-mail-templates.feature`. Тест-кейси — `docs/test-cases/parents/engagement-letters.md` (TC-ENG-007).


## 📄 docs/architecture/modules.md

### Модулі Pulsar Kids

Станом на 2026-11-23 (структура репозиторію). Огляд: які частини є, для чого кожна і як нею користуватися. Точні правила — у [`CLAUDE.md`](../../CLAUDE.md), він головний, коли щось розходиться.

#### Карта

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

#### Модулі застосунку

| Модуль | Для чого | Як користуватися | Детально |
|---|---|---|---|
| **Гра** `game/` | Хаб дитини з «галактиками» предметів, ігри, «Мій світ», кабінет батьків, адмінка. Один білд, обличчя обирається за хостом (`play.` / `parents.`) | `npm run dev:game` (порт 4321, API через `scripts/dev.sh`) | `CLAUDE.md` → «Architecture» |
| **Сайт** `website/` | Посадкова сторінка uk/en/pl, ціни, сторінка кожної гри, юридичні сторінки, форма листа | `npm run dev:site` (порт 4322) | «The public site», «A page for every game» |
| **API** `api/` | Вхід (Auth0 для батьків, свій JWT для дитини), збереження стану, ігровий час, голос (Google TTS), оплата Stripe, листи, адмінка, аналітика | `cd api && mvn test`; запуск — `scripts/dev.sh` (порт 4323) | «API (`api/`)», `docs/architecture/api-code-implementation/billing.md` |
| **Спільні пакети** `packages/` | `@pulsar/i18n` (переклад), `@pulsar/platform` (хости, мова, легальні сторінки), `@pulsar/catalog` (каталог ігор для сайту — генерується), `@pulsar/plans`, `@pulsar/analytics` | імпортуються з вихідного коду, без збірки | «Workspace layout» |
| **UI** `pulsar-kids-ui/` (`@pulsar/ui`) | Іконки, шрифти, кольори (`--pulsar-*`, `PULSAR`), нічне небо, лоадер, favicon | залежність сайту й гри; `npm install` кладе в `node_modules/@pulsar/ui` | «Workspace layout» |
| **Шаблони листів** `pulsar-kids-mail-templates/` (`@pulsar/mail-templates`) | HTML листів трьома мовами, `templates.json`, моки для адмінки | `node scripts/brevo-templates.mjs`, `deploy.sh prod templates` | `docs/architecture/emails.md` |

##### Усередині гри (`game/src/`)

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

##### Усередині API (`api/src/main/java/com/pulsarkids/api/`)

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

#### Поза кодом

| Модуль | Для чого | Детально |
|---|---|---|
| `scripts/` | Локальний запуск (`dev.sh`), деплой (`deploy.sh`, `aws/`), налаштування Stripe, GA4, Auth0, синхронізація скілів, документи ↔ Google Диск (`docs-sync.mjs`) | `scripts/README.md` |
| `docs/games/implemented/` | Живий опис і пакети вмісту кожної гри — скрипти імпорту читають їх | `docs/README.md` |
| `docs/product/` | Бізнес-документ (`00-business-overview.md`), специфікація оплати, голос | — |
| `wonderkids-marketing-handoff/` | Маркетинг, скіли контенту, SMM Webportal, рушій роликів | його `CLAUDE.md` |

#### Перевірки

З `app/`: `npm run build` (типи + збірка — єдина перевірка коректності фронтенду), `npm test`, `npm run check:content` (кожна гра на кожному кроці кожною мовою), `cd api && mvn test`. Ручні й майбутні автоматичні сценарії — [`docs/test-cases/`](../../docs/test-cases/README.md).

> `docs/architecture/game-code-implementation/game-architecture.md` (від 09.10.2026) правильно описує фронтенд, але серверну частину — ще як 12 функцій Vercel на Node. Актуальне про API — `CLAUDE.md` і цей документ.


## 📄 docs/architecture/path-length.md

### Довжина шляху гри — з вмісту

Скільки навчальних кроків (а з ними — рівнів) у шляху гри, береться з її вмісту, а не з числа в налаштуваннях
(власник, 2026-11-25). Шлях закінчується на останньому кроці, що приносить нові завдання. Якщо вміст гри різний для
різних країн дитини (у кожної країни свої постаті), то й шлях у кожної країни свій.

#### Як влаштовано

- **`SubCategory.steps`** — навчальні кроки гри, *виведені з вмісту* (константа, порахована з даних: останній крок
  пака, кількість прапорів, стадії читання…). Для гри з різним вмістом за країнами — найдовший з них (його рахують
  каталог і сайт).
- **`SubCategory.stepsFor(country)`** — навчальні кроки для дитини країни `country` (малими літерами; `undefined` —
  країна невідома). Є лише в іграх, де вміст різний за країнами (історія: `ranked()` у `game/src/games/history/tasks.ts`
  — останній рівень завдань пака цієї країни, а без пака — одна нова картка на крок).
- **`SubCategory.reviewSteps`** — кроки в кінці шляху, що навмисно лише змішують уже вивчене (марафон прапорів-двійників).
- Читати довжину — лише через `contentSteps(sub, country)`, `subSteps(sub, country)` (рівні: + контрольний після кожних
  чотирьох, `docs/architecture/checkpoint-review-levels.md`) і `taskStepOf(sub, step, country)` у
  `game/src/core/child/progress/path.ts`.
- **Країна дитини** — `childCountryOf(state)` у `game/src/core/child/store/useGameStore.ts`: обрана батьками для дитини,
  інакше країна родини. Нею користуються хаб (`TaskCard`, `PathPage` / `StarPathMap`), екран гри (`GamePage`, `useGameSession`,
  `useLevelEnd`, `useTaskIntro`), кабінет (`ParentDashboard`), світ планет (`gamesProgress`, `keysOf` — ключі й мешканці
  лежать там, де їх показує «Мій шлях») і міграції збереження (`migrateChild`).

#### Перевірка

`npm run check:content` (`game/tests/content.check.mjs`) для кожної гри-шляху й кожної країни:
- останній навчальний крок приносить нові завдання (мінус `reviewSteps`) — інакше «the path has N learning steps, but the
  last new tasks come at step M»;
- у гри зі `stepsFor` крок після кінця шляху нових завдань не має — інакше «the path ends at step N, but step N+1 still
  brings new tasks»;
- `steps` гри зі `stepsFor` дорівнює найдовшому шляху її країн.

Ігри з числами, що генеруються (арифметика, лабіринт, годинник), нові завдання мають на кожному кроці: їхня довжина —
задум кривої складності, і перевірка вимагає лише, щоб останній крок теж приносив нове.

#### Нова гра

Довжину не вписувати руками: порахувати з даних (як `FLAG_STEPS`, `readingSteps(lang)`, `BIOME_STEPS`), а для вмісту за
країнами — дати `stepsFor`. Скіл `game-task-pack` пише план рівнів, але шлях гри все одно береться з того, що в паку.

#### Тест-кейси

`docs/test-cases/games/history.md` (TC-HIST-001, TC-HIST-011).


## 📄 docs/architecture/plans.md

### Плани й що вони відкривають

Чотири плани: **Безкоштовний** (`free`), **Базовий** (`basic`), **Сімейний** (`family`), **Максимальний** (`max`). Специфікації: `docs/specs/features/four-plans.feature`, `plans-configurator.feature`, `locked-games.feature`, `mistake-analytics.feature`. Оплата — [`billing.md`](api-code-implementation/billing.md).

#### Що де живе

| Що | Де |
|---|---|
| План, назва, тексти, ціни, пробний період, підписка акаунта, «платний чи ні» | Stripe |
| Що план відкриває: діти, хвилини, фічі, ігри, видимість | наша база: `wk_plans` (стовпець на право), `wk_plan_games` (лише вибір власника) |
| Типовий стан гри | `api/src/main/resources/content/games.json` — пише `npm run catalog` |

Нічого залежного від мови в базі немає. Id рядка `wk_plans` — це `metadata.tier` продукту в Stripe.

| План | Продукт Stripe | `kind` | Хто отримує |
|---|---|---|---|
| free | `pulsar_free` (ціна 0) | `free` | кожен акаунт з першого візиту (`CurrentPlanService.beginFree`) і після скасування платного |
| basic | `pulsar_basic` | `paid` | купує родина; пробного періоду немає |
| family | `pulsar_family` | `paid` | купує родина; пробний період — `trial_days` |
| max | `pulsar_max` (ціна 0) | `admin_only` | дає власник; так само читається Сімейний із купоном 100 % назавжди (засновники, коди `FREE-…`) |

Продукт без `tier` (до чотирьох планів) читається за `kind`: `free` → free, `paid` → family. Ціна 0 на платному продукті — це free: `pulsar_basic` раніше був безкоштовним (`PlanOf.heldItem`).

#### Права

**Демо-тиждень:** непідтверджений демо-акаунт на Безкоштовному перші 7 днів отримує права Базового (усі ігри), далі — Безкоштовного (`allowanceOf`, `Defaults.DEMO_FULL_GAMES_DAYS`; [`demo-access.md`](demo-access.md)).

У Максимальному дітей без обмежень (`PlanRights.unlimitedChildren`; число в рядку `max` таблиці не діє). Купити його не можна: `admin_only`, у каталозі клієнтів його немає, `Catalog.order` відмовляє.

`core/plans/PlanRights` (типові значення й перевірка правок), `service/plans/PlansService` (читання раз на 10 с), `Allowance` (`PlanAllowanceService.allowanceOf`) — що діє для акаунта. Клієнти отримують `limits.rights` і `limits.closedGames` (`GET /api/state`) та `allowance` (`GET /api/billing/me`). Діти й хвилини йдуть і в каталог планів (`CatalogService.withRights`), тож картки й ліміти не розходяться.

| Право | Де діє |
|---|---|
| `time_control`, `daily_minutes` | `Allowance.limits`, `AccountClock` |
| `family_goals` | кабінет, `PUT /api/state` |
| `progress` | лист щотижня, `GET /api/parent/quality` |
| `custom_themes` | `ThemeGrid`: відкриті перша тема й та, у якій дитина вже є |
| `start_level` | «Ігри та сходинки»: без права сходинку видно, але змінити не можна (лише в інтерфейсі) |
| `on_site`, `on_paywall` | `CatalogService.shown`: сайт отримує лише показані, кабінет — усі з `offered` |

#### Адмінка

`/admin/settings/plans` (`PlansPage`, `plansDraft.ts`; API `/api/admin/plans-config`): видимість і вітрина, фічі, ігри. Зберігається лише те, що змінилося. «Акаунти» → «Змінити план»: Безкоштовний або Максимальний; родину, що платить, — лише з підтвердженням, що її попереджено (`paid_subscription_requires_notice`).

#### Безкоштовні місяці від власника

«Акаунти» → акаунт → «Подарувати безкоштовно» — 1 або 2 місяці плану, який родина має (`docs/specs/features/admin-gift.feature`, `OwnerBillingService.giveMonths`, `PUT /api/admin/users { giftMonths }`). Лише Базовий і Сімейний, що платитимуть далі: 409 `gift_no_plan`, `gift_plan_ends`, `gift_not_paid`, `gift_already`.

- **У Stripe** переноситься `trial_end` тієї самої підписки: кінець оплаченого (чи пробного) часу + N календарних місяців, `proration_behavior: none`. У metadata — `gift_free_months` і `gift_free_from` (кінець того, що родина має сама). Подарунок діє, поки підписка `trialing` (`GiftSource.FREE_MONTHS`, `plan.giftUntil`). Купонів, нових цін і даних у базі немає. Лист Stripe про кінець пробного періоду прийде й тут.
- **Батькам** це «Безкоштовно до …» і наступна оплата, без слів «пробний період» і «подарунок».
- **Базовий → Сімейний** під час подарунка: для Stripe це пробний період без залишку, тож невикористане з оплачених рахунків кладе на баланс `cancelGifted`; подаровані місяці згорають.
- **Відмова за 14 днів** рахує повернення до `gift_free_from`; **скасування** — план діє до кінця подарунка; **нова дитина** до кінця подарунка безкоштовна.
- Стара позначка `gift_months` («Безкоштовно 2 місяці», прибрано 2026-11-29) — інше: лише для підписок, даних раніше.

#### Зміна платного плану

Базовий → Сімейний: нова оплата без пробного періоду; Базовий закінчується одразу, залишок Stripe кладе на баланс клієнта й знімає з наступного рахунку (`cancelToBalance` закриває рахунок залишку одразу). Сімейний → Базовий: лише коли Сімейний закінчиться.

#### Вікно планів саме

`docs/specs/features/plan-offer.feature`. З другого входу (`logins` ≥ 2), раз на вхід, на Безкоштовному (і поки його підписки ще немає, `none`) й Базовому (`core/account/billing/planOffer.ts`, `PaywallGate remind` у кабінеті). Галочка «Більше не показувати ці пропозиції» — `wk_parents.plan_offer_off`, `PUT /api/state/prefs { planOfferOff }`. Посилання, лист чи оплата, що відкрили вікно, скасовують нагадування цього входу; майстер першої дитини чекає, поки вікно закриють.

#### Числа ігор на картці

`core/plans/PlanGames` → `games: { <мова>: { open, all, topics } }` кожного плану в `GET /api/billing/plans` і `/api/site/plans`: ігри мови без схованих і ще не відкритих (`Availability`), з них відкриті в плані. У рядках Stripe: `{open_games}` («33 гри з 42» або «Усі 42 гри»), `{games}`, `{topics}`. Кілька рядків в одному ключі metadata розділяє `|` (у продукту Stripe не більше 50 ключів); рядок із `{keep}` видно на картці кожного плану («Якісна озвучка»). **Рядок про право** починається з мітки `{if_time}`, `{if_minutes}`, `{if_goals}`, `{if_progress}`, `{if_themes}` чи `{if_level}` і видно його лише поки план має це право в адмінці (`core/plans/PlanLines`); `{kids}` і `{minutes}` — числа плану звідти ж. Тобто права й числа редагуються в адмінці (наша база), а картка на сайті й у кабінеті йде за ними сама; слова лишаються в Stripe. Зміна планів в адмінці чи каталогу Stripe замовляє нову збірку сайту (`ShowcaseBuilds`). Лист «Вітаємо з планом» (`PlanWelcomeLetter`) каже ті самі рядки так само: `PlanLines.said` прибирає мітки й рядки прав, яких план не має, ставить числа плану (слова — `mail.plan_welcome.kids|minutes|games|topics|gamesSome|gamesAll` у `messages/mail*.properties`), знімає `{keep}`, а рядок із незаповненим місцем `{…}` не показує зовсім — лист ніколи не показує мітку.

#### Закрита гра

Уся картка трохи розмита, але читається, замок чіткий; такі ігри стоять останніми (`HubPage`); дотик будь-де по картці відкриває `ClosedGameModal` — без планів, цін і прохань (правило `NO_PAYWALL_IN_CHILD_MODE` у скілі `game-implementation`). Рядок для батьків не озвучується (`data-no-read`). Сервер не починає сеанс такої гри (`POST /api/v1/session/start` із `gameId` → 403 `game_closed`).

Торкання рахує `POST /api/child/locked-game` (`wk_blurred_game_interest`). Увечері 19:00–20:00 за часом батьків іде один лист на акаунт (`mail/service/letters/LockedGamesLetter`, правила — `core/plans/LockedGames`): ігри з 3+ торканнями, повтор не частіше ніж раз на 3 дні. Вимикач — «Розсилка» й відписка в листі. Посилання `?openPaywall=1&games=…` відкриває вікно планів (`core/app/closedGames.ts`).

#### Якість завдань

`useToldFacts` так само шле номери розказаних фактів (`POST /api/child/facts`, [`emails.md`](emails.md)). `useTaskQuality` шле підсумок гри під час виходу з неї (`POST /api/child/quality` → `wk_task_quality`, тиждень за часом батьків). Кабінет: `TaskQuality`, останні 8 тижнів.

#### Нова гра

Картка може мати `defaultPlans`; без нього гра відкрита в basic, family, max. Уже наявну в `games.json` гру скрипт не змінює; вибір власника завжди головніший.

#### Перехід на чотири плани

`scripts/stripe-four-plans.mjs`: `prepare` (лише пісочниця) і `migrate` (пісочниця; `--live` — після «так» власника на сухий прогін). Порядок для продакшну:

1. деплой коду;
2. `stripe-promote.mjs --without pulsar_basic` (сухий прогін → «так» → `--apply`);
3. `stripe-four-plans.mjs migrate --live` (сухий прогін → «так» → `--apply`);
4. `stripe-promote.mjs` (без прапорця): `pulsar_basic` стає платним; скрипт відмовить, якщо на ціні 0 ще є підписки;
5. архівувати `pulsar_family_pro`, коли на ньому не лишилося підписок.

Родина зі старою ціною переходить на ціну плану з наступної оплати (у сухому прогоні — `PRICE CHANGES`); родина з іншою валютою зупиняє скрипт. Поки `pulsar_family_pro` активний, такі підписки читаються як family чи max.


## 📄 docs/architecture/portals.md

### Адреси: сайт і гра на одному домені

З 20.11.2026 (рішення власника) гра живе не на піддоменах, а на шляхах домену сайту. Vercel із проєкту видалено назовсім.

| Адреса | Що | Звідки береться |
|---|---|---|
| `pulsarkids.com/` | публічний сайт | `/srv/pulsar/site` (`website/dist`) |
| `pulsarkids.com/play/…` | портал дитини: хаб, ігри (`/play/play/math/add`), «Мій світ», вхід `/play/login`, `/play/try` (пробну гру вимкнено 2026-11-24: веде на реєстрацію батьків) | `index.html` гри; `/play/login` — оболонка `login.html` |
| `pulsarkids.com/parents/…` | кабінет батьків (`/parents/parent`), вхід `/parents/parent-login`, адмінка `/parents/admin`, «Розсилка» `/parents/parent/mail` | `index.html` гри; `/parents/parent-login` — `parent-login.html` |
| `pulsarkids.com/app/…` | файли гри: скрипти, картинки, маніфести | `/srv/pulsar/game` (`game/dist`, Vite `base: '/app/'`) |
| `api.pulsarkids.com` | API | `pulsar-api` :8080 |
| `play.pulsarkids.com`, `parents.pulsarkids.com` | лише переадресація 301 на `/play…`, `/parents…` (шлях і параметри зберігаються); `/api` там ще відповідає — для старих відкритих вкладок | Caddy, `(oldportal)` |

Dev — те саме на `dev.pulsarkids.com`. На машині розробника (`localhost`, LAN) гра, як і раніше, працює в корені свого dev-сервера (портал `dev`).

#### Як влаштовано

- **Спільна домовленість** — `packages/platform/src/hosts.ts`: `PORTAL_PATHS`, `GAME_BASE`, `portalOfPath`, `publicUrls()` (`play`, `parents`, `game` — шляхи; `api` — піддомен).
- **Гра** (`game/src/core/app/portal.ts`): портал — за першим сегментом адреси (`getPortal`); роутер працює під шляхом порталу (`BrowserRouter basename={portalBase()}`), тому маршрути всередині не змінились; `portalUrl` — адреса на іншому порталі, `addressOf` / `appPath` — шлях для `history` і навпаки, `gameFile` — файл із `public/` під `/app/`. Збірка з `VITE_SITE_URL` сама кличе API на `api.` (на шляхах порталів `/api` немає).
- **Одне сховище на два портали**: сесія кожного порталу — під своїм ключем (`wonderkids-auth-v1` — батьки, `wonderkids-auth-kid-v1` — дитина), тож кабінет і гра дитини в сусідніх вкладках не витісняють одне одного; «Відкрити гру дитини» не стирає сесію батьків того самого акаунта. Вихід або вхід іншим акаунтом, як і раніше, чистить пристрій і лишає позначку `wk-auth`.
- **Сайт** будує посилання в гру з `publicUrls()` (`/play/login`, `/play/try`, `/parents/parent-login`); портрети й товари для сторінок ігор бере з `/app/`.
- **Сервер** (`api/…/core/Portals.java`): адреса кабінету в листах і для повернення з оплати — `https://pulsarkids.com/parents` (`PARENTS_URL`, якщо задано); відписка одним кліком — на `api.`.
- **Caddy** (`scripts/aws/Caddyfile`) — єдине джерело правди про адреси, переадресації й заголовки: `handle_path /app/*`, оболонки `/play/login` і `/parents/parent-login`, `/play*` і `/parents*` → `index.html` гри, старі шляхи кореня (`/login`, `/try`, `/world`, `/parent…`, `/admin…`, `/register`) → їхній портал, `X-Robots-Tag: noindex` на особистих шляхах.

#### Що зробити при деплої (власнику)

1. **Auth0** — додати нові адреси в застосунок «Pulsar Kids Parents» (старі лишаються): `./scripts/auth0/app-urls.sh` (спершу `auth0 login --scopes read:clients,update:clients`). Додає callback `…/parents/parent-login`, logout `…/play/login`, origins `https://pulsarkids.com` і dev.
2. **Деплой**: `./scripts/deploy.sh` → both → `caddy site game api` (Caddyfile, обидві збірки й API разом — інакше старі збірки гри шукатимуть себе на піддоменах).
3. **Stripe** (коли вмикатимете оплату): домен для Apple Pay / Google Pay тепер `pulsarkids.com` — `node scripts/stripe-setup.mjs` (та `--live`) зареєструє його.
4. **Перевірка**: `pulsarkids.com/play/login`, `pulsarkids.com/parents/parent-login` → вхід через Auth0 → кабінет; «Відкрити гру дитини»; `play.pulsarkids.com/try` → `pulsarkids.com/play/try`.

Після переїзду всім доведеться увійти ще раз: старі сесії лежали в сховищах піддоменів, а новий домен їх не бачить.

#### Vercel

Видалено 20.11.2026: `vercel.json` (сайт, гра, API), `backend/Dockerfile.vercel`, `@vercel/analytics` і скрипт `/_vercel/insights` на сайті, `scripts/deploy-vercel.sh`, `scripts/setup-vercel-*.sh`, `scripts/aws/vercel-dns-to-ec2.sh`; тести, що звіряли `vercel.json`. DNS — Route 53. У Vercel лишилась тільки реєстрація домену (Name.com через Vercel): перенести в Route 53 можна з 06.12.2026 — `docs/env-aws-prod/infra-aws.md` → «Домен». Проєкти в кабінеті vercel.com можна видалити вручну.

Тест-кейси: `docs/test-cases/platform/portals.md`.


## 📄 docs/architecture/progress-and-rewards.md

### Прогрес і нагороди дитини

Як гра пам’ятає, що дитина вже пройшла й знає, і що вона за це отримує. Усе живе в збереженні дитини (`progress` — числа, `treasures` — рядки) і синхронізується з сервером без змін схеми БД (`wk_child_progress`, `wk_child_treasures`).

#### Кроки шляху

- `module:sub` — поточний крок (фронтир; батьки можуть пересунути його назад у кабінеті).
- `module:sub#best` — найдальший крок, якого дитина колись досягала. Ніколи не зменшується (`reachedStep`, `core/child/progress/path.ts`).
- `module:sub#plays` — скільки рівнів зіграно.

#### Нагорода кроку видається один раз

Крок, нижчий за `#best`, — **повтор**: дитина тренується, але нічого не отримує (PRD & Game Spec v2.5 §3.2).

| Нагорода | Перше проходження | Повтор |
|---|---|---|
| артефакти за завдання (на них купують будинки) | так | 0 — `useGameSession` (`replay`), «+N» над дошкою не злітає |
| подарунок (кожен 5-й крок) і скриня (кожен 3-й) | так | ні — `useLevelEnd` |
| ключ знань, мешканець | так | ні — рахуються від `#best` (`keysEarned`, `residentOfLevel`) |
| екран перемоги | «Зібрано +N» | «Чудове тренування! Скарби цього рівня вже твої — рушаймо далі, до нових рівнів!» (`game.win.replay`) |

Нескінченний режим після останнього кроку — не повтор: артефакти дає. Безкоштовні (`free`) ігри не мають кроків і повторів.

#### Серії (streaks): знання, доведене кілька разів поспіль

`core/game/engine/streak.ts` — загальний механізм рушія, яким може користуватися будь-яка гра.

- Гра позначає завдання `TaskInstance.streak = '<id>'` (наприклад країну прапора).
- Сесія (`useGameSession.recordStreak`): правильна відповідь **з першої спроби** на кроці, іншому за крок останньої такої відповіді → +1; перша помилка в завданні → серія 0. Повтор помилкового завдання в рівні не рахується. Від `STREAK_UNLOCK` (3) серія досягнута назавжди — помилка її вже не забирає.
- Зберігається в `progress` під `module:sub#streak:<id>` як `кількість × 10000 + крок останньої перемоги` (сервер не зберігає 0).
- Генератор отримує кількості для своєї гри в `TaskConfig.streaks` (`streaksOf`), прочитані раз на рівень.

Хто користується: «Вгадай прапор» — зворотне завдання «Якої країни цей прапор?» для країн із досягнутою серією (`docs/games/implemented/вгадай_прапор/`).

`npm run check:content` третій прогін кожного кроку робить «як дитина з усіма серіями», тож завдання, які відкривають серії, теж перевіряються.

#### Інші лічильники в `progress`

`#cue:` — скільки разів поспіль чисто розв’язано завдання з картинкою-підказкою (`core/game/cues/cues.ts`); `res:`, `keys:` — мешканці й облік ключів («Мій світ», `docs/architecture/game-code-implementation/world-roadmap.md`). Код, що обходить `progress`, має пропускати ключі з `#`.

#### Тест-кейси

`docs/test-cases/platform/my-world.md` (TC-WORLD-009, 010), `games/geo_flags_quiz.md` (TC-FLAGS-005…007); `game/tests/streak.test.ts`.


## 📄 docs/architecture/promo-codes.md

### Промокоди й партнерські посилання

**Промокод партнера — це промокод Stripe** (рішення власника 2026-11-24). Наша база кодів не має: ні таблиць кодів, ні лічильника використань, ні «довічного» подарунка. Код створюється в Stripe, і скільки разів його взято, рахує Stripe. Адмінка розділу «Промокоди» більше не має.

#### Як створити код для партнера

1. **Пісочниця Stripe** → Product catalog → Coupons → купон → **+ Add promotion code**:
   - код (наприклад `OLENA_FREE`), ліміт використань (`Limit the number of times this code can be redeemed`);
   - metadata: `app = pulsar-kids` (без неї `stripe-promote.mjs` код не перенесе) і, за бажання, `partner`, `audience`, `note`.
2. Купон вирішує, що дає код:

| Купон | Нагорода (`reward`) | Що отримує родина |
|---|---|---|
| `FREE_100_FOREVER` (−100 % назавжди) | `lifetime_free` | Family безкоштовно назавжди одразу при вході: підписка в Stripe на 0, без картки й пейволу (`StripeSubscriptions.freeSubscription`) |
| −100 % на якийсь час | `zero_price_checkout` | оплата через форму з карткою, до сплати 0, поки діє знижка |
| будь-яка знижка + metadata `trial_days` | `extended_trial` | довший тріал замість тріалу плану |
| інша знижка | `percent_discount` | знижка в оплаті |

3. Після апруву власника `node scripts/stripe-promote.mjs` → `--apply` переносить код у продакшн-Stripe (див. [`api-code-implementation/billing.md`](api-code-implementation/billing.md), «Головні правила»).

#### Посилання

`https://pulsarkids.com/parents/parent-login?promo=OLENA_FREE` — або той самий `?promo=` на дитячому порталі чи старому `/register` (`game/src/core/app/promo.ts` тримає код на пристрої, доки батьки не ввійдуть).

- **Сторінка входу** показує банер (`PromoBanner`, `GET /api/promo?code=…` → `{ code, valid, reward }`): «✨ Активовано партнерське запрошення …», «Промокод … закріпиться за вашим акаунтом» або «… уже неактивний — але зареєструватися можна, як завжди». Код не залежить від регістру.
- **Вхід** (`POST /api/auth/login`, поле `promo`) пише код на клієнта Stripe акаунта (metadata `signup_promo`, перший код). Код `lifetime_free` одразу дає Family: підписку на 0, яку погашає Stripe. Це відбувається незалежно від платного режиму: Family чекає на родину, коли оплату ввімкнуть.
- **Кабінет** → «Налаштування акаунта» → «Промокод» (`POST /api/promo { code }`) — те саме для вже створеного акаунта.
- **Оплата** сама підставляє партнерський код, якщо посилання не несе свого `?offer=`.
- Код, якого Stripe не має, або вичерпаний чи вимкнений, ніколи не заважає зареєструватися.

#### Особисті коди з листів залучення

`PK-XXXXXX`, два на родину: −30 % на перший рік і −40 % на перший місяць Сімейного (дні 7 і 14). Роблять їх листи, сам сервер (`service/billing/perks/EngagementPerksService`) на тій стороні Stripe, якою йде оплата, і в live теж — виняток із правила «лише через `stripe-promote`» (власник, 2026-11-30). Купони `ENGAGEMENT_YEAR_30` (`once`) і `ENGAGEMENT_MONTH_40` (`repeating`, 1 міс.) переносяться звичайним шляхом; `ENGAGEMENT_YEAR_20` більше не береться. У коді: `customer` — лише ця родина, `max_redemptions = 1`, `expires_at` — кінець десятого дня, metadata `engagement_period = year | month`. Мітки `app` немає навмисно: `stripe-promote.mjs` такі коди не переносить.

- Кнопка листа: `/parent-login?plan=family&period=year|month&offer=PK-…` (механізм `?offer=`), код уже застосовано.
- «Маєте промокод?» на екрані оплати (`CheckoutStep`): `POST /api/billing/promo { code, period }`; код починає нову сесію оплати. Відмови: `promo_not_found`, `promo_expired`, `promo_other_account`, `promo_campaign`, `promo_year_only`, `promo_month_only` — ті самі перевірки сервер робить і в `POST /api/billing/checkout`.
- На сайті місячний Сімейний лишається зі своєю знижкою −30 % на перший місяць без коду; код із листа її замінює.

#### Хто з чим прийшов

Адмінка → «Акаунти»: під адресою 🎫 партнерський код і 🎟️ код посилання (`signup_offer`). Обидва — metadata клієнта Stripe. У розгорнутому рядку — «Відкрити в Stripe». У самому Stripe: Coupons → купон → промокод → **Redemptions**.

#### Як зупинити код

Stripe → промокод → **Archive / Deactivate**: нових використань більше не буде. Family, уже даний кодом, — це підписка; щоб забрати й її, скасуйте підписку клієнта в Stripe.

Тест-кейси: `docs/test-cases/parents/promo-codes.md`. Тести: `ApiTest.aCodeFreeForEverIsRedeemedAndCountedByStripeAndTheCodesAFamilyCameWithAreOnItsCustomer`, BDD `docs/specs/features/promo-codes.feature` (@api @stripe; @ui @stripe — e2e з `STRIPE_SANDBOX_KEY`).


## 📄 docs/architecture/referrals.md

### «Подарунки друзів» — реферальні подарунки на планеті

Код: бекенд `api/…/referral/`, гра `core/child/world/friendGifts.ts`, `components/world/FriendGifts.tsx`, `components/world/art/giftShapes.tsx`, `core/app/referral.ts`, адмінка `pages/admin/ReferralsPage.tsx`. Джерело: `docs/archive/2026-11-20/pulsar_kids_v3_0.md`.

#### Що бачить дитина

У «Мій світ» **одразу під планетою** (рішення власника 2026-11-20) — розділ «Подарунки друзів»: 3 подарунки на кожній із 8 планет. Вони бонусні: шлях, станції й переліт на наступну планету від них не залежать. Гри без акаунта немає (пробну гру вимкнено 2026-11-24).

| Стан (`GiftState`) | Вигляд | Тап |
|---|---|---|
| `locked` | напівпрозорий силует, 🔒✨ | вікно: голос «попроси батьків поділитися грою», кнопка «Поділитись грою» (з 🔊) |
| `invite_sent` | золотий пунктирний контур, 🕊️✉️ (гойдається) | вікно очікування: «Запрошення для «{ім'я}» уже в дорозі…» (або без імені), «Надіслати ще раз» |
| `ready` | яскравий, «дихає», 🎁✨ | «Ура! Друзі приєдналися!» → «Відкрити подарунок»: конфеті, `SND_SUCCESS`, голос «… тепер на твоїй планеті» |
| `placed` | повний колір | хитається, звук, голос «Це «…» — подарунок від друзів» |

Тексти — трьома мовами (`gifts.*` у `common.json`), озвучуються самі при відкритті вікна й тапом по тексту (`voice-ui.md`).

#### Надсилання — дитина сама або з батьками

- **Перевірки для дорослих немає** (власник, 2026-11-21; до того — множення двоцифрових чисел, рішення 2026-11-20): восьмирічна дитина з власним телефоном надсилає запрошення сама. Вікно й голос кажуть: «Надішли друзям запрошення в гру — і подарунок відкриється! Не знаєш як? Попроси маму чи тата допомогти.», а крок надсилання сам зачитує, що робити (`gifts.parent.lead`).
- **Надсилання** (слайд зліва направо, `transform` 300 мс): угорі завжди ім'я друга (необов'язково) — ним вітається кожен спосіб, у кличному відмінку мови гри дитини («Привіт, Якове!», `Language.vocative` у `core/language/<мова>/names.ts`; на сервер іде лише саме ім'я); під ним кнопки способів у порядку власника (2026-11-21): «Розшарити», «SMS», «QR-код», «Копіювати». Усе надсилає пристрій родини: «Копіювати» (готовий текст із посиланням), «Розшарити» (`navigator.share`, де він є), «Надіслати SMS» (`sms:?&body=…` — з телефона, на якому грають, без шлюзу), «QR-код» (`qrcode-generator`, SVG у вікні). Швидкі способи в одному вікні мають одне посилання.

#### Як влаштовано на сервері

- **`wk_referrals`**: токен (`tok_…`, 96 біт), хто запросив (акаунт і дитина), `reward_type` (`planet_landmark_unlock`, з запасом на знижку підписки), планета 1–8, подарунок 1–3, ім'я отримувача (необов'язкове), канал (`ReferralChannel`), мова, статус (`ReferralStatus`: `sent` → `clicked` → `completed` → `claimed` | `expired`), `superseded_by_id`, запрошений акаунт, дати.
- **Стан подарунка** — за найновішим запрошенням слота (`ReferralRules.stateOf`).
- **«Надіслати ще раз»**: нове запрошення анулює попередні відкриті (`expired`, `superseded_by_id`). Реєстрація за старим посиланням дозволена, але не зараховується; плашка на вході каже, що запрошення неактивне.
- **Зарахування**: посилання `pulsarkids.com/parents/parent-login?ref=tok_…` → гра зберігає токен (`core/app/referral.ts`, 14 днів, переживає Auth0; з порталу дитини передається) і показує плашку (`GET /api/referrals/invite`, перше відкриття → `clicked`); Auth0 відкривається на формі реєстрації → `POST /api/auth/login { ref }`. Рахується лише **новий** акаунт, не той, хто запросив. Подарунок стає `ready`, щойно запрошена родина зареєструвалась — профіль дитини не потрібен (власник, 2026-11-21; до того чекали на профіль дитини). Перевіряється під час читання — без окремих хуків.
- **Листів-запрошень немає** (з 2026-12-02, рішення власника: дитина не вводить чужої пошти — COPPA, ePrivacy). `channel: email` → 400 `invalid_referral`; лист, що лишився в черзі, не йде. У рядках до цієї дати канал може бути `email`, а `recipient_email` — заповненим (адмінка їх показує). Посилання відмови зі старих листів (`/parent/mail?e=…&s=…`) працюють.
- **Ліміт**: 20 запрошень на дитину за 24 години (429 `referral_limit`).

| Адреса | Хто | Що |
|---|---|---|
| `GET /api/v1/play/referrals[?childId=]` | сесія дитини або батьків | `{ gifts: [{ planet, slot, state, recipientName }] }` (не названі — `locked`) |
| `POST /api/v1/play/referrals/send` | те саме | `{ planet, slot, channel, recipientName?, lang }` → `{ token, url }` |
| `POST /api/v1/play/referrals/claim` | те саме | відкрити готовий подарунок → `{ gifts }`; 409 `referral_not_ready` |
| `GET /api/referrals/invite?ref=` | усі | `{ valid, expired, childName }` |
| `GET /api/admin/referrals` | `x-admin-key` | лічильники й усі запрошення |

Адмінка «🎁 Запрошення»: всього, успішні реєстрації (%), активні, анульовані, чекають розпакування, відкриті; таблиця — ID і дати, батьки, дитина (`@нікнейм`), планета → подарунок, канал і отримувач, мова, статус, запрошений акаунт.

#### 8. Звіт генерації об'єктів планет

**Підхід.** Об'єкт — форма (`GiftShape`), що належить своїй планеті й відповідає її характеру (як будівлі й станції `planetWorlds.ts`); жодна форма не стоїть на двох планетах (тест `tests/friendGifts.test.ts`). Малюнок — SVG на полотні 100 × 100 на лінії y = 94 (`giftShapes.tsx`), фарбується **стилем планети** (`planetStyles.ts`: `wall`, `roof`, `accent`, `glow`, `glass`, `trim`, `leaf`). Тема оформлення (Єдинороги, Космос…) світ не фарбує — рішення власника 2026-11-20, так само, як решта «Мій світ». Нова планета → три нові форми в `FRIEND_GIFTS`, три малюнки, назви в трьох `world.json` → `friendGifts.<планета>`.

| Планета | №1 | №2 | №3 |
|---|---|---|---|
| Нептун | Фонтан (`seahorse`) | Арфа (`windharp`) | Трон (`pearlshell`) |
| Уран | Ворота (`aurora`) | Замок (`icelantern`) | Сани (`starsled`) |
| Сатурн | Карусель (`carousel`) | Клепсидра (`hourglass`) | Віз (`harvestcart`) |
| Юпітер | Куля (`stormeye`) | Барабан (`thunderdrum`) | Дирижабль (`airship`) |
| Марс | Ракета (`rocket`) | Робопес (`robodog`) | Яхта (`sandyacht`) |
| Земля | Будиночок (`treehouse`) | Місток (`rainbow`) | Дракон (`dragonkite`) |
| Венера | Гойдалка (`cloudswing`) | Дзеркальце (`mirrorflower`) | Ліхтарик (`starlamp`) |
| Меркурій | Циферблат (`sundial`) | Лінза (`sunlens`) | Поштар (`wingmail`) |

Англійські й польські назви — `locales/app/en|pl/world.json`.

#### Відкладене
- AI-анімації розпакування — `docs/future/architecture/unboxing-animations.md`; Web-Push «запрошення прийнято» — `web-push.md`.
- Подарунок на самій кулі планети: зараз «стоїть на планеті» в рядку «Подарунки друзів» під планетою; на глобусі (`Globe.tsx`) його ще немає.
- Посилання запрошень — `https://pulsarkids.com/parents/parent-login?ref=…` (`portals.md`).

Тест-кейси: `docs/test-cases/platform/friend-gifts.md`. Тести: `ApiTest.aFriendsGiftOpensWhenTheInvitedFamilySignsUp`, `game/tests/friendGifts.test.ts`.


## 📄 docs/architecture/showcase-themes-and-offers.md

### Вітрина: теми оформлення, промо-стрічка, офери й розклад акцій

Рішення власника 2026-11-26 (`docs/archive/2026-11-26/[PK] ARCH_Site_Themes_And_Offer_Manager_v1`). Бізнес-специфікація — `docs/specs/features/showcase-offers.feature`. Як завести нову акцію чи тему — скіл `.claude/skills/showcase-campaigns`.

#### Навіщо

Власник вмикає сезонну акцію (Black Friday) з адмінки, без зміни коду, перезапуску й дублювання продуктів у Stripe:

- **тема оформлення** сайту й вікна планів: `classic` або `black_friday`;
- **промо-стрічка** «Знижки до N %» над шапкою кожної сторінки сайту й угорі вікна планів у кабінеті;
- **офер кожного періоду Family**: вимкнено / звичайна знижка на старт / акційна знижка на старт;
- **розклад**: акція сама вмикається у свій початок і вимикається у свій кінець за київським часом.

#### Інваріант: ціни й купони — лише в Stripe

У нашій базі немає цін, валют, купонів і відсотків. Там лежить тільки вибір власника: один рядок `wk_settings` з ключем `showcase` (JSONB). Купон кожного офера названо в metadata продукту Family у Stripe:

| Ключ metadata | Значення (sandbox) | Коли діє |
|---|---|---|
| `intro_coupon_month` | `FIRST_MONTH_30` (−30 %, `repeating`, 1 міс.) | місяць як «звичайна» |
| `intro_coupon_year` | немає | рік як «звичайна» — без знижки на старт, економія ≈ 17 % |
| `promo_coupon_month` | `BF_MONTH_50` (−50 %, `repeating`, 1 міс.) | місяць як «Black Friday» (`promo`) |
| `promo_coupon_year` | `BF_YEAR_35` (−35 %, `once`) | рік як «Black Friday» (`promo`) |

Акційний купон, якого Stripe не має чинним, не застосовується: тоді діє звичайний (`Catalog.startCoupon`). Купон змінити не можна, тож інша знижка означає новий купон з новим id і новий id у metadata (`stripe-changes`).

#### Хто що бачить: три вітрини

Рішення власника 2026-11-27. **Жорсткого правила «акцію бачать лише нові» немає**: у бази й у кожної акції три вітрини, кожна зі своїм шаблоном оформлення, стрічкою, відсотком і офером місяця та року. Власник сам вирішує в адмінці (`/admin/settings/plans`), що кому показувати, — і для оферів, які з'являться пізніше.

| Вітрина (`ShowcaseAudience`) | Кому | Де діє |
|---|---|---|
| `site` — «🌐 Головна сторінка» | відвідувач сайту | сайт, сторінка цін (`/api/site/plans`, `/api/site/visitor`, `/api/health`), статичний сайт (`ShowcaseBuilds`) |
| `newcomers` — «🌱 Без плану або «Базовий»» | акаунт без плану або на безплатному «Базовому» | вікно планів у кабінеті (`/api/billing/plans` і `/api/state` з сесією), оплата нової підписки (Checkout) |
| `members` — «⭐ З платним планом» | акаунт з будь-яким платним планом, і подарунок теж | вікно «Змінити план»; офер діє, **коли клієнт переходить на інший період** (`PlanChangeService.change` додає купон періоду до наявних знижок; «вимкнено» — перейти на цей період не можна) |

- **Аудиторію визначає сервер** із сесії (`CurrentPlanService.audienceOf` → `ShowcaseAudience.of(access)`): `none` / `free` — нові, будь-що інше — з платним планом. Клієнт аудиторію не передає; відповідь з сесією — `Cache-Control: no-store`.
- **Гра нічого не вирішує сама**: показує тему, стрічку й знижки з відповіді API (`catalog.showcase`, `intro`). Лише на поточному періоді платного плану знижок не показано.
- **Офер періоду** — `off` (вимкнено), `plain` (без знижки, повна ціна), `standard` (звичайна, `intro_coupon_<period>`), `promo` (акційна, `promo_coupon_<period>`; немає в Stripe — діє звичайна).
- **За замовчуванням**: сайт і нові — Classic, без стрічки, обидва періоди «звичайна»; з платним планом — Classic, без стрічки, обидва «без знижки». Нова акція в адмінці починає зі звичайної вітрини — власник налаштовує кожну аудиторію.
- **Стара форма** (одна вітрина) читається як вітрина сайту й нових, а вітрина з платним планом — за замовчуванням.

#### Як влаштовано

```mermaid
sequenceDiagram
    actor O as Власник (адмінка)
    participant API as API (Spring Boot)
    participant DB as PostgreSQL (wk_settings.showcase)
    participant ST as Stripe
    participant UI as Сайт / вікно планів

    O->>API: PUT /api/admin/showcase { base?, campaigns? }
    API->>DB: зберігає вибір (core/marketing/Showcase)
    UI->>API: GET /api/billing/plans · /api/site/plans · /api/site/visitor · /api/health
    API->>DB: що діє зараз (база або акція — за годинником)
    API->>ST: каталог і купони (кеш 5 хв)
    API-->>UI: плани як їх пропонує вітрина + { siteTheme, ticker }
    Note over API: ShowcaseBuilds раз на хвилину: що діє змінилось → перебудова статичного сайту
```

##### Дані (`core/marketing/Showcase`)

```
{ base: Storefronts, campaigns: [ { id, name, startsAt, endsAt, ...Storefronts } ] }
Storefronts = { site: Storefront, newcomers: Storefront, members: Storefront }
Storefront  = { theme: classic | black_friday, ticker: boolean, discountPercent: 1..99 | null,
                month: off | plain | standard | promo, year: off | plain | standard | promo }
```

- **База** діє, коли акції немає. За замовчуванням це Classic, без стрічки, обидва періоди «звичайна».
- **Акція** діє в проміжку `[startsAt, endsAt)` (моменти ISO, UTC; адмінка показує й приймає київський час). Дві акції не можуть перетинатися (`campaign_overlap`, у `conflict` — назва іншої акції), а дотикатися кінцем до початку можуть. Нова акція без явних значень отримує Black Friday, стрічку й `promo` для обох періодів.
- **Basic** не налаштовується, бо він завжди є: на ньому акаунти без плану й родини після скасування Family (`basic: false` відхиляється з `basic_required`).
- **Що діє зараз** сервер обчислює на кожен запит з годинника (`Showcase.activeAt`). Окремого завдання, яке вмикає чи вимикає акцію, немає: межа спрацьовує точно у свою хвилину.
- `ShowcaseService` тримає конфіг у пам'яті до 10 с, а збереження одразу оновлює цей кеш.

##### Що віддає API

| Адреса | Що з вітрини |
|---|---|
| `GET /api/billing/plans`, `GET /api/site/plans` | плани як їх пропонує вітрина (`Catalog.offered`): у вимкненого періоду немає цін (ні плану, ні доплати за дитину); `intro.<period>` має купон вибраного офера, `promo: true` для акційного; блок `showcase: { siteTheme, ticker, month, year }` |
| `GET /api/health`, `GET /api/state` (`features`) | `siteTheme`, `ticker: { enabled, discountPercent, autoDiscountPercent }` |
| `GET /api/site/visitor` | `showcase: { siteTheme, ticker }` |
| `GET/PUT /api/admin/showcase`, `POST /api/admin/showcase/end` | конфіг, що діє зараз (`active`), `now`, купони періодів зі Stripe (`offers`), каталог без фільтра (`catalog`) для прев'ю; `x-admin-key` |

Коли платний режим вимкнено або Stripe не налаштовано, клієнти отримують Classic і порожню стрічку.

##### Відсоток стрічки

- `autoDiscountPercent` — найбільша знижка серед періодів у `promo` (`Catalog.promoPercent`, на клієнті те саме рахує `maxPromoDiscountPercent` з `@pulsar/plans`). Місяць дає відсоток свого купона (50). Рік дає економію порівняно з дванадцятьма звичайними місяцями після знижки першого року; береться регіон, де вона найбільша (46).
- `discountPercent` — число власника (1–99), якщо його вписано, інакше `autoDiscountPercent`.
- Стрічка видима, коли `ticker = true` і відсоток більший за 0.

##### Економія року (бейдж)

`round((1 − round(рік × (1 − купон)) / (12 × місяць)) × 100)`. Мінорні одиниці заокруглено так, як їх заокруглює Stripe (`Catalog.yearSaving`, `yearBadge` у `@pulsar/plans`).

| Регіон | Рік із −35 % | 12 місяців | Бейдж |
|---|---|---|---|
| UA | 519,35 ₴ | 948 ₴ | −45 % |
| PL | 129,99 zł | 239,88 zł | −46 % |
| US / EU | $32.49 / 32,49 € | $59.88 / 59,88 € | −46 % |
| CA | CA$45.49 | CA$83.88 | −46 % |

Без акції бейдж показує звичайну економію року: −17 %, в Україні −16 %. Родина, що вже має Family, знижки на старт не отримує, тож її бейдж завжди звичайний.

##### Оплата

`CheckoutController` бере офер періоду, що діє зараз (`Catalog.order(…, OfferChoice)`):

- вимкнений період відхиляється з `409 period_unavailable`;
- для `promo` у `discounts` сесії Checkout іде акційний купон, для `standard` — звичайний.

Stripe приймає одну знижку на сесію, тому промокод із посилання замінює і акційну знижку. Зміни чинної підписки (період, діти) і засновники вітрини не зачіпають.

##### Сайт і вікно планів

- **Сайт** (`website/src/scripts/ticker.ts`, `styles/ticker.css`):
  - на кожній сторінці під `<body>` стоїть прихована стрічка з текстами трьома мовами (`ticker.blackFriday`, `ticker.classic` у словниках сайту); `{percent}` підставляє браузер з `GET /api/site/visitor`;
  - `black_friday` ставить `<html data-theme="black-friday">`: темна космічна картка Family з золотом `#FACC15` і фіолетовим `#7C3AED`;
  - сторінка цін (`src/plans.ts`) малює бейджі з `yearBadge` і `intro.month.promo`, а з одним періодом не показує перемикача.
- **Гра** (`components/paywall/PromoTicker.tsx`, `PlanCards.tsx`, `Paywall.tsx`):
  - стрічка `billing.ticker.*` стоїть угорі вікна планів;
  - тема — атрибут `data-site-theme="black-friday"` на вікні. Звичайний `data-theme` у грі зайнятий темами дитини (`ThemeProvider`);
  - вибраний період, який вимкнули, переходить на доступний (`offeredView`).
- Стрічка рухається повільно. З «reduce motion» (і на `data-perf='lite'` у грі) вона стоїть посередині без руху (`browser-support.md`).
- Пейвол відкривається лише в кабінеті батьків, тож дитина стрічки не бачить.

##### Статичний сайт

Ціни на сторінці цін вписуються під час збірки (для пошукових роботів). `site/service/ShowcaseBuilds` раз на хвилину (`asyncjobs/ShowcaseBuildsJob`) порівнює, що діє, з тим, що діяло минулого разу. Якщо щось змінилось (власник зберіг або акція почалась чи закінчилась), він замовляє перебудову сайту (`SiteBuild`, потрібні `SITE_BUILD_*`). Браузер відвідувача щоразу питає API, тож людина бачить зміну одразу.

##### Адмінка

- «⚙ Налаштування → ⚙️ Основне → 🎨 Стиль сайту та пейволу» (`pages/admin/ShowcasePage.tsx`, `ShowcaseStyle`): тема, стрічка, відсоток із кнопкою «Авто (N%)», текст стрічки трьома мовами. Усе це для звичайної вітрини.
- «⚙ Налаштування → 🏷️ Вітрина та офери» (`ShowcasePage`):
  - офери звичайної вітрини: Basic заблоковано, місяць і рік — вимкнено / Стандарт / Black Friday, з купонами зі Stripe;
  - прев'ю цін і бейджів для UA, PL, US, CA;
  - **🗓 Розклад акцій**: назва, початок і кінець (Київ), стиль, офери й прев'ю кожної акції; кнопки «Завершити зараз» і «Видалити»;
  - «Зберегти зміни» — плаває внизу праворуч, доки є незбережене.

#### Де в коді

| Що | Файл |
|---|---|
| Правила вітрини (чисті) | `api/…/core/Showcase.java` |
| Офери, купони, відсоток, економія року | `api/…/core/Catalog.java` (`offered`, `promoPercent`, `yearSaving`, `offersView`, `order(…, OfferChoice)`) |
| Зберігання, годинник | `api/…/service/ShowcaseService.java` (`fixNow` — лише тести) |
| Плани й стрічка для клієнтів | `api/…/service/BillingService.java` (`plansFor`, `showcase`, `showcaseOf`) |
| Адмінка API | `api/…/web/AdminShowcaseController.java` |
| Перебудова сайту | `api/…/site/service/ShowcaseBuilds.java` |
| Енуми | `model/marketing/SiteTheme`, `model/billing/OfferChoice` |
| Розрахунки клієнтів | `packages/plans/src/index.ts` (`periodsOf`, `offeredView`, `yearBadge`, `maxPromoDiscountPercent`, `offeredCatalog`, `tickerPercent`) |
| Сайт | `website/src/scripts/ticker.ts`, `website/src/styles/ticker.css`, `website/src/plans.ts` |
| Гра | `game/src/components/paywall/{PromoTicker,PlanCards,Paywall}.tsx`, `PromoTicker.module.css`, `PlanCards.module.css` (`[data-site-theme=…] .cardPro`), `pages/admin/ShowcasePage.tsx` |
| Купони в sandbox | `scripts/stripe-setup.mjs` (`COUPONS`, metadata `promo_coupon_*`) |

#### Перевірки

- `docs/specs/features/showcase-offers.feature`: `@api` і `@api @stripe` (`api/…/bdd/ShowcaseSteps.java`); `@ui` позначені `@wip` (причина — у шапці файлу).
- `api/…/core/ShowcaseTest.java`, `packages/plans/tests/showcase.test.ts`, `website/tests/site.test.ts` («the season (Black Friday)…»).
- Ручні кейси — `docs/test-cases/parents/showcase-offers.md`.

#### Обмеження й що свідомо не зроблено

- **Одна акційна знижка на період.** Нова акція з іншими відсотками означає нові купони й нові значення `promo_coupon_*` у Stripe (скіл `showcase-campaigns`). Різні купони для різних акцій одночасно не підтримано.
- **Нова тема** (не Black Friday) — це код: значення `SiteTheme`, стилі й тексти стрічки. Як це зробити — у скілі.
- **Продакшн-Stripe:** купони й metadata переносить лише `scripts/stripe-promote.mjs` після «так» власника (`stripe-changes`).
- **Закреслена ціна в ЄС і Польщі (Omnibus, art. 6a):** при оголошенні знижки контрольною ціною має бути найнижча за останні 30 днів. Базові ціни змінено 25.11.2026, тож це має перевірити юрист.
- **Текст стрічки** не обіцяє «без реклами»: Базовий план теж без реклами. Стрічка каже «без ліміту 15 хвилин на день».


## 📄 docs/architecture/speech-reading.md

### Читання вголос: мікрофон, розпізнавання, оцінка

Як гра слухає дитину («Читайко», Game Spec & Speech Architecture v1.0). Опис гри — `docs/games/implemented/читайко/`.

#### Потік

```
дитина ─▶ VoiceReadLayout ─▶ voiceRecorder (PCM 16 кГц, моно, 16 біт; авто-стоп 1,5 с тиші / 8 с)
        ─▶ POST /api/v1/speech/evaluate-reading (multipart: audio, expected, stage, syllables?, accepted?, lang, childId?)
        ─▶ SpeechController: сесія → дитина → дозвіл mic:on → Stt.recognize (Google Speech-to-Text v1) → Reading.evaluate
        ◀─ { status: CORRECT | PARTIAL_ERROR | RETRY_AUDIO, transcript, segments: [{ text, correct, heard }] }
```

- **Формат запису** — сирий PCM (`LINEAR16`): його вміє записати кожен браузер (iPhone теж; MediaRecorder там дає AAC, якого Google v1 не читає), і Google читає його без перекодування. ~32 КБ на секунду, межа 500 КБ.
- **Розпізнавання** — `speech.googleapis.com/v1/speech:recognize`, мова `uk-UA` / `pl-PL` / `en-US` (`Lang.cloudLocales`), до 3 варіантів, підказка фрази (`speechContexts`, boost 20): очікуваний текст і його прийнятні вимови. Той самий ключ Google Cloud, що й голос (`SpeechService`, адмінка «Голос»); **у проєкті Google Cloud має бути ввімкнено Cloud Speech-to-Text API**. Ціна ≈ $0,016 за хвилину, спроба 2–3 с ≈ $0,0008.
- **Оцінка** — `core/speech/Reading.java`, чиста й покрита тестом `ReadingTest`: нормалізація (регістр, пунктуація, апостроф), буква/звук/склад — точний збіг з текстом чи прийнятною формою; слово — точно або (від 5 літер) одна голосна замість іншої, інакше склади порівнюються на своїх місцях; речення — найдовша спільна послідовність слів, пропущене чи інше слово позначене.
- **Слова дитині** складає гра мовою пакета (`payload.said`), сервер віддає лише результат.

#### Приватність (GDPR-K, COPPA)

- Голос дитини — персональні дані: записувати його можна лише з дозволу батьків. Дозвіл — рядок `mic:on` у `treasures` дитини (`MIC_ON`, кабінет → «Дозволи й підказки»), сервер перевіряє його в кожному запиті (`mic_not_allowed`, 403).
- Запис живе лише в пам’яті запиту: іде в Google і відкидається; не пишеться ні в БД, ні у файл, ні в лог (лог `[stt] failed` — лише код і пояснення Google).
- Браузер окремо питає дозвіл на мікрофон; відмова — підказка дорослому дозволити мікрофон у налаштуваннях телефона.

#### Помилки

`mic_not_allowed` (403) → вікно «Покличи когось із батьків»; `invalid_audio` (400) — порожній чи задовгий запис; `speech_failed` (502) — Google не відповів або відхилив ключ; `tts_disabled` (404) — ключа немає. На все, крім першого, дитина чує «Не вдалося послухати. Спробуй ще раз трохи згодом!» — не помилка.

#### Тест-кейси

`docs/test-cases/games/language_reading.md`, `parents/cabinet.md` (TC-CABINET-012), `api/src/test/…/ReadingTest.java`


## 📄 docs/architecture/star-path.md

### Зоряна стежка гри (екран шляху)

Статус: зроблено 2026-12-09 (код), картинки з Kling нарізані того ж дня (перший аркуш, чекає оцінки власника). Джерело: `docs/archive/2026-12-09/[PK] SPEC_Star_Path_Map_UI_v1.md` (погоджено власником 2026-12-06) і макет власника 2026-12-09 (стежка на весь екран, як на макеті).

#### Що бачить дитина

Дотик до картки гри зі шляхом у хабі відкриває **окрему сторінку** `/play/path/<модуль>/<гра>` (`PathPage`). Це вже не вікно поверх хабу.

- Зверху: «Привіт, <ім'я>!» із зірочкою, під ним назва гри і «?» з поясненням шляху (`path.caption`). Праворуч — кругла «назад» (`BackButton`), вона веде в хаб до картки цієї гри. **Шапка завжди на місці** (sticky під смужкою часу, `--time-bar-h` ставить `TimeHeader`) і **прозора**: небо й стежка йдуть під неї. Над цим екраном смужка часу теж без фону (`data-path-screen` на `<html>`).
- На весь екран — нічне небо (`GalaxyBackground` + хмарка кольору галактики: математика золотава, географія бірюзова, астрономія індиго, природа/екологія смарагдова, решта фіолетова). На небі ледь помітна пунктирна орбіта, нею летить маленька планета (`PathOrbit`). Орбіта теж повільно пливе з прокруткою (`orbit.drift`) і, пішовши за край, повертається з іншого боку. Зорі неба прокручуються разом зі стежкою, але набагато повільніше: далекі найповільніше, ближні швидше (паралакс, `GalaxyBackground drift`, `sky.drift`).
- Стежка — світна напівпрозора «трубка», що в'ється вгору широкими S-поворотами, з крапками посередині та блискітками. Пройдена частина має золоті крапки. Краї м'які й нерівні: дорога складається з кількох напівпрозорих смуг (серпанок, трубка, серцевина, відблиск), ширина кожної «гуляє» своєю хвилею (`edgeNoise`), а край кожної смуги плавно сходить нанівець на `glowBlur`/`edgeBlur` px (рахує відеокарта, див. «Малювання через WebGL»). На кінцях дорога сходить нанівець. Дорога «дихає»: ~30 разів на секунду ширина шарів трохи міняється хвилями, що біжать уздовж неї в різні боки (`breath`, `road.pulse`, `road.pulseSeconds`). Тому місцями вона товщає й тоншає, а серцевина стає контрастнішою. На слабких пристроях і з «менше руху» дорога не дихає.
- **Ефект віддалення — справжня перспектива** (`project`): вище лінії `distance.from` дорога йде вдалину. Далекі зірки водночас дрібніші й тісніші одна до одної, а під час прокрутки наближаються: ростуть і розходяться. Зменшувати лише розмір не можна, тоді стежка під час прокрутки «надувається, як ковбаса» (зауваження власника 2026-12-09).
- **Повітряна перспектива:** далеке блідіше, ближнє контрастніше. Видимість кожної речі плавно росте від `distance.fade` вгорі до 1 на лінії `from` (`--near`, ставиться на кожен кадр). Дорога вгорі тьмяніє маскою-градієнтом, а над далекою частиною лежить світлий бузковий серпанок (`distance.mist`).
- **Кожен поворот свій:** розмах, висота й пологість кожного півоберту беруться з хешу гри й номера повороту і плавно переходять один в одний (`turnsOf`). Тому стежка не повторює ту саму хвилю, але на тому самому місці завжди однакова.
- На кожній сходинці стоїть зірка з номером. Пройдена — золота, поточна — більша, в «дихаючому» сяйві, майбутня — бліда срібляста (`opacity .55`), на неї не можна натиснути. **Кожна 5-та (рівень закріплення)** — своя рожево-фіолетова зірка в кільці зі стрілками, `data-checkpoint="true"`.
- Біля зірки, з вільного боку, стоїть те, що на ній чекає (одне на сходинку, `pathStops.ts` + `keySteps.ts`): подарунок (кожна 5-та), скриня (кожна 10-та), кубок (остання), кристали (захований скарб, кожна 3-тя), ключ знань, мешканець у прозорій капсулі (з короною від `GROWN_FROM_STEP`). Вже забране лишається на місці, але блідне (`opacity .38`). **Підписів біля нагород немає** (рішення власника 2026-12-09).
- Біля поточної зірки — **аватар дитини** (`ChildAvatar`) у золотому медальйоні з хвостиком до зірки; погойдується (`loop-bob`).
- Сторінка відкривається так, що аватар у нижній третині екрана (до першого кадру, без `scrollIntoView`). Якщо відскролити далеко, зліва внизу з'являється кнопка «До мене» (міні-аватар зі стрілкою, `path.toMe`).
- **Праворуч унизу — кругла кнопка ▶**, завжди на екрані (винесена в `<body>`), трохи прозора, без цифри. Вона запускає `/play/<модуль>/<гра>?step=N`, і гра **починається одразу**: картки «Почнемо!» перед грою більше немає (`IntroCard` прибрано 2026-12-09). Дотик до пройденої зірки вибирає її для повтору (біла обвідка).
- Під першою зіркою — «Більше ігор ↓» (назад у хаб).

#### Як це побудовано

| Шар | Файл | Що робить |
|---|---|---|
| Геометрія (чиста, `node --test`) | `game/src/core/child/progress/pathLayout.ts` | `layoutPath(input)` → висота полотна, зірки (x, y, довжина вздовж дороги, стан, `isCheckpoint`, `openSide`, точка `aside`, нагорода), точка аватара, дорога (точки кожні ~5 px); `roadPath`, `visibleRange`, `sparklesOf` |
| Вхід | `game/src/components/hub/StarPathMap.tsx` | вантажить `StarPathGL` окремим шматком разом із three.js; коли браузер забрав WebGL і віддав — малює наново |
| Рендер | `game/src/components/hub/pathGL/` (`StarPathGL.tsx`, `scene.ts`, `sprites.ts`, `atlas.ts`, `ring.ts`) + `StarPathMap.module.css` | дорога, блискітки, зірки з номерами, сяйво, стрілки 5-ї зірки, нагороди — на одному полотні; поверх — невидимі кнопки зірок, мешканці, серпанок, аватар, «До мене» |
| Спільне | `pathShared.ts` | пропси, `cornerOf` / `bottomOf` (кути кнопок), блискітка |
| Налаштування | `game/src/core/app/hub/pathConfig.ts` (`PATH_VIEW`) | небо (`sky.drift`), віддалення (`distance.from` — з якої частки висоти від низу, `distance.scale` — розмір угорі, `distance.fade` — блідість далекого, `distance.mist` — серпанок), дорога (`width`, `wobble`, `haze`, `glowWidth` — як широко сяйво, `glowBlur` — як сильно розмите, `edgeBlur` — розмиття країв трубки, `pulse`, `pulseSeconds`), орбіта (`show`, центр, `diameter`, `squash`, `tiltDeg`, `lineOpacity`, `drift` — паралакс орбіти з поверненням з іншого боку, планета: `show`, `size`, `opacity`, `secondsPerTurn`), кнопка ▶ (`size`, `opacity`, `bottom` — відступ від низу, справа й зліва, однаковий: ▶ праворуч, «До мене» ліворуч, знизу не менше за безпечну зону) |
| Небо | `game/src/components/hub/GalaxyBackground.tsx` (`drift`) | шари зір зсуваються з прокруткою, кожен своєю швидкістю (`DEPTHS`), і загортаються копією на екран нижче |
| Орбіта | `game/src/components/hub/PathOrbit.tsx` | еліпс-пунктир і планета (`offset-path`), фіксований шар неба |
| Сторінка | `game/src/pages/child/PathPage.tsx` (+ `.module.css`) | шапка, небо, «Більше ігор», кнопка ▶; маршрут `/path/:moduleId/:subId` в обох наборах маршрутів `App.tsx` (і в демо) |
| Картинки | `game/src/components/hub/pathArt.ts` | id намальованих картинок `public/path/<id>.webp` (ідуть в атлас `pathGL/atlas.ts`; картинки, якої немає в `ART`, на стежці немає) |

**Дорога.** Параметрична крива: `x = W/2 + dir·(A₁ sin u + A₂ sin(w·u))`, підйом `rise·(u − flat/2·sin 2u)`, тобто дорога перетинає екран пологим схилом і повертає круглими дугами біля країв. `A₁ + A₂ = W/2 − 58 px` (`PADDING_X`), тому жодна зірка не виходить за край навіть на 360 px. Зірки стоять **через однакову відстань уздовж дороги** (`STEP_GAP` = 88 px), а не через однакову висоту. Тому вони не збиваються на поворотах. `dir`, `rise`, `flat`, фаза й друга хвиля беруться з хешу `gameId`: у кожної гри своя стежка, однакова на всіх пристроях.

**Вільний бік.** З двох точок упоперек дороги (на `ASIDE_GAP` = 60 px) береться та, що далі від сусідніх зірок і від самої дороги (з її іншими витками). Аватар стає з вільного боку, а якщо на поточній сходинці є нагорода — з протилежного.

**Довгі шляхи (до 262 рівнів).** Блок прокрутки має повну висоту стежки; у відеокарті лежить уся стежка (це кілька тисяч точок — дрібниця), а HTML над полотном — лише для зірок поруч із видимим (`visibleSteps`, ±4 сходинки). Сторінка прокручується вікном браузера.

**Кадр прокрутки.** У сторінці лише порожній блок висотою зі стежку: він дає прокрутку. Сама стежка намальована на шарі, закріпленому на екрані (`.layer`, на `<body>`, z-index 1, під шапкою сторінки з z-index 2; сторінка пропускає дотики до зірок, `pointer-events`). На кожен кадр прокрутки (`requestAnimationFrame`) `StarPathGL.paint()` передає відеокарті кілька чисел (де стежка на екрані, час) і ставить за `project` небагато HTML над полотном (кнопки зірок, мешканців, аватар). Вікно сходинок для цього HTML рахує `visibleSteps`; React перемальовує лише тоді, коли воно змінюється.

**Висота шару не залежить від панелей браузера.** `.layer` має висоту `100lvh` (екран зі схованими панелями), і `paint()` бере висоту з нього (`ResizeObserver`, не `innerHeight` на кожен кадр). На телефоні адресний рядок ховається й з'являється під час прокрутки. Раніше від цього змінювалась `innerHeight`: полотно й буфери перестворювались, а лінія віддалення (`distance.from`) стрибала, і стежка смикалась. Тепер висота міняється лише після повороту телефона.

#### Малювання через WebGL (з 2026-12-11)

Перша версія (SVG + HTML, до 2026-12-11) гальмувала на телефонах, навіть на iPhone 16: дорогу розмивав SVG-фільтр на весь екран (Safari робить це процесором), і так на кожен кадр прокрутки та ще ~30 разів на секунду через «дихання». Тепер стежку малює відеокарта (three.js, WebGL 2), і процесор на кадр майже нічого не робить. Стару версію видалено (рішення власника 2026-12-11), запасного малювання немає: WebGL 2 є в усіх браузерах, які ми підтримуємо (iOS 16.4+, Chrome 111+).

- **Усе завантажується один раз** у координатах пласкої стежки: дорога — шматками по ~15 px (`PIECE`), картинки — одним пакетом спрайтів (`sprites.ts`, порядок малювання: блискітки → зірки від далеких до ближніх із сяйвом, кільцем і цифрами → нагороди). На кадр змінюються лише `uView` (де стежка), `uFar` (перспектива) і час. Перспектива (`project`) рахується у вершинних шейдерах тією самою формулою, що й у `pathLayout.ts`.
- **Дорога без розмиття.** Кожен піксель шматка дороги рахує свою справжню відстань до осі шматка, а з неї — наскільки його покриває кожна смуга (м'який край = `1.6·blur + 0.75` px). Покриття пишуться у дві текстури поза екраном із змішуванням MAX: смуга покриває піксель, якщо її покриває **будь-яка** частина дороги. Це таке саме об'єднання смуг, яке малював браузер, тож на вигинах і між сусідніми витками немає ні складок, ні сходинок. Потім один прохід по екрану складає кольори смуг одна на одну, крапки й маску далечини. Ширина кожної смуги (`edgeNoise`, `breath`) теж рахується у шейдері.
- **Картинки — один атлас** (`atlas.ts`, 2048×1024): вісім картинок `public/path/*.webp`, сяйво поточної зірки, стрілки 5-ї зірки, біле кільце вибраної, блискітка й цифри 0–9 у трьох виглядах (шрифт сторінки, після `document.fonts.load`). Робиться раз на завантаження сторінки. Пульс, сяйво, обертання стрілок і мерехтіння рахує вершинний шейдер.
- **Над полотном лишається HTML:** невидимі кнопки на зірках вікна (`StarHit`: дотики, підписи для читача екрана, `data-step`, `data-checkpoint`; поки палець на зірці, вона на полотні трохи меншає), мешканці в капсулах (`CreatureArt`), серпанок далечини, аватар, «До мене».
- **Кадри:** на прокрутку й зміну розміру — одразу; поки є анімація — ~30 на секунду. На `data-perf='lite'` і з «менше руху» анімації немає, полотно малюється лише на прокрутку; на `lite` щільність пікселів до 1.5 (інакше до 2).
- **Втрата WebGL:** браузер може забрати відеокарту (вкладка у фоні, мало пам'яті); стежка просить її назад і, коли браузер віддає, малюється наново на новому полотні. Якщо WebGL не запустився зовсім, стежки немає (помилка в консолі `[path]`), а кнопка ▶ сторінки однаково запускає гру.

**Кнопки внизу** (▶ і «До мене») стоять від низу того, що справді видно (`useScreenBottom`, `visualViewport`): на деяких телефонах і в переглядачах нижня смуга браузера закривала половину ▶.

**Слабкі пристрої (`browser-support.md`).** На аватарі й капсулах немає `filter` і `box-shadow`. За `data-perf='lite'` і `prefers-reduced-motion` нічого не анімується.

#### Картинки (наступний крок, лише з «так» власника)

Аркуш 3×3 у стилі `card-art` (GPT-Image-2.5 через Kling, зразок стилю — макет власника, зелене тло), нарізка `scripts/card-art/cut-sheet.mjs` → `game/public/path/`. Id у `pathArt.ts`: `star`, `star-future`, `star-special`, `key`, `gift`, `gift-big`, `trophy`, `crystals`, `play`. Після нарізки id вписується в `ART`, і код сам бере картинку замість SVG чи емодзі. Перший аркуш (2026-12-09): `image_1` — макет власника, `image_2` — `card-art/reference/approved-sheet-math.jpg`; кільце 5-ї зірки й бант замість рожевих макету — фіолетовий із золотом і золотисто-помаранчевий (у гамі `card-art` рожевого немає). Мешканців не генеруємо: вони намальовані кодом (`CreatureArt`) і на кожній планеті свої.

#### Відступи від специфікації

- Специфікація пропонує `x(i)` від номера сходинки при рівних кроках по висоті. Ми використали параметричну криву з рівними кроками вздовж дороги, бо так стежка має вигляд як на макеті власника.
- Колір галактики фарбує лише хмарку неба, а дорога лишається фіолетовою, як на макеті.
- Подарунок стоїть на 5-й і кожній 5-й, скриня — на 10-й, кубок — на останній, кристали — на кожній 3-й. Так і було в коді (`pathStops.ts`), специфікація це не змінює.

Тести: `game/tests/pathLayout.test.ts`, `game/tests/pathSprites.test.ts` (порядок і вигляд спрайтів). Тест-кейси: `docs/test-cases/platform/star-path.md`.

Кожен параметр `PathViewConfig` описаний у самому `pathConfig.ts`: що робить, у чому вимірюється, які значення дають який вигляд.

Картинки (`PATH_VIEW.art`): `starSize` і `rewardSize` — множники розміру зірок і нагород (з бульбашками мешканців), `rewardGap` — відстань нагороди від зірки, px (`layoutPath` input `rewardGap`; аватарка лишається на `ASIDE_GAP`), `pulse`/`pulseSeconds` — їхнє пульсування, кожна у своєму такті (затримка від номера сходинки); на `data-perf='lite'` і з «менше руху» — без пульсу. Кожна 5-та зірка має свою картинку (`star-special`) і попереду — лише блідішу, як усі майбутні.

Картка гри в хабі (`TaskCard`) має внизу тонку смужку пройденого шляху без чисел: `pathShare()` у `core/child/progress/path.ts` — (найдальша сходинка − 1) / усі сходинки, пройдений шлях — 1. Її немає у вільних іграх, щоденниках і закритих «скоро».

**Телефон боком.** `usePathView()` (`core/app/hub/usePathView.ts`, `(orientation: landscape)` і дотик пальцем, або будь-який горизонтальний екран нижчий за 600 px) дає `PATH_VIEW` з накладеним `PATH_VIEW_WIDE` (`pathViewFor`): там лише те, що відрізняється. `page.maxWidth: 0` — стежка на всю ширину екрана; кнопки по кутах: привітання вгорі ліворуч, «Назад» вгорі праворуч, ▶ внизу праворуч, «До мене» внизу ліворуч. Широке вікно комп’ютера з мишею лишається у вертикальному вигляді (стовпець 520 px).

**Нагороди непрозорі.** Далекі нагороди не напівпрозорі (крізь них просвічувала зірка): їх блідить лише серпанок `distance.mist`; зірки й дорога блідішають, як і раніше.

**Повернення в хаб.** Перед відкриттям гри хаб запам’ятовує свій вигляд (`core/app/ui/hubView.ts`: панель пригод розгорнута чи ні, прокрутка її списку) і, повертаючись зі шляху чи гри, показує саме його, без прокрутки до картки (вона зсувала планети вгору).

У шапці шляху — лише привітання й «Назад»: назви гри з поясненням «?» і кнопки «Більше ігор» немає.


## 📄 docs/architecture/timeline.md

### Часова лінія — дошка UI_CHRONO_SEQUENCE

Усе, де дитина розставляє речі по порядку — епохи, винаходи, місяці й пори року, ріст рослини, планети від Сонця чи за розміром, слова в реченні, — грається на одній дошці: **часовій лінії** (UI Template & UX Spec v2.0).

Код: `game/src/components/templates/SequenceLayout.tsx`, стилі `Timeline.module.css`, режим перевірки `sequenceCheckMode` у `core/game/templates/validate.ts`, контракт `SequencePayload` у `core/game/templates/types.ts`.

#### Як виглядає

- зверху — дві мітки кінців (`ends`, за замовчуванням «найдавніше» / «найновіше») і стрілка часу між ними з градієнтом від «минулого» до «сьогодні»;
- на осі — пронумеровані місця 1…N (3–5, на телефоні 360 px вміщаються п’ять); вертикальна вісь — `orientation: 'vertical'`;
- під віссю — лоток перемішаних карток (`initial`), у кожної свій динамік;
- оформлення осі — `timelineTheme`: `history_portal` (історія), `nature_cycle` (природа), `space_orbit` (космос), без нього — нейтральне.

#### Як грається

- Картку можна **перетягнути** на місце або **торкнутися** її (вона піднімається), а потім місця (`useDragDrop`). Поставлену й ще не закріплену картку можна перенести на інше місце або назад у лоток.
- `instant_slot` (за замовчуванням для 3 карток і менше): кожне місце приймає лише свою картку; правильна фіксується зеленим, відрізок осі до неї світиться; неправильна лишається в лотку — це помилка.
- `full_timeline` (за замовчуванням для 4–5): дитина заповнює всю лінію; коли заповнено останнє місце, лінія читається з початку: правильні закріплюються, решта повертається в лоток — одна помилка. Кнопки «Готово» немає.
- Генератор може задати режим явно: `validationMode`.

#### Підказка (після помилок)

Перше ще не закріплене місце і картка, що туди належить, пульсують золотим кільцем (анімується лише `opacity`, правило `docs/architecture/game-code-implementation/browser-support.md`); місця показують свої підписи, якщо завдання їх має (`nodes[i].slotLabel`); завдання з `guide` показує під дошкою весь ряд (Сонце й вісім планет). Підказка належить одному завданню.

#### Хто нею користується

| Гра | Тема осі |
|---|---|
| «Парад планет» (`astronomy:planets`) — від Сонця, за розміром | `space_orbit` |
| «Часова машина» (`history:epochs`) — послідовності | `history_portal` |
| «Пори року і місяці» (`nature:seasons`) — місяці сезону, пори року | `nature_cycle` |
| Мовні ігри «Речення» (uk/en/pl) — слова по порядку | нейтральна |

**Правило для нових ігор:** будь-яке завдання на порядок подій, етапів чи фактів робиться цією дошкою, не кнопками вибору (`docs/games/implemented/ПРАВИЛА_ІГОР.md`, правило 10).

#### Тест-кейси

`docs/test-cases/platform/timeline.md`


## 📄 docs/architecture/versions.md

### Версії

Кожна частина, що йде в продакшн, має свою семантичну версію `major.minor.patch`. Деплой (`scripts/deploy.sh`) підіймає її сам, скрипт `scripts/version.mjs` вирішує, наскільки.

| Частина | Де версія | Які файли рахуються | Де видно в продакшні |
|---|---|---|---|
| `api` | `api/pom.xml` (`<version>` проєкту) | `api/` без `src/test/` | **`GET /api/info`** (відкритий для всіх) → `{ name, version, builtAt, startedAt }`; `/api/health` → `version`; адмінка, низ бічної панелі |
| `game` | `game/package.json` | `game/`, `packages/`, `pulsar-kids-ui/` | `<html data-version data-built>`, `/app/version.json` (`{ name, version, builtAt }`); адмінка («Гра … · дата») |
| `site` | `website/package.json` | `website/`, `packages/`, `pulsar-kids-ui/` | `<html data-version data-built>`, `/version.json` |
| `mail` | `pulsar-kids-mail-templates/package.json` | `pulsar-kids-mail-templates/` без згенерованого `brevo/` | — (шаблони в Brevo) |
| `infra` | `infra/VERSION` | `infra/` без `state/` | — |

#### Тег `<html>`

Кожна сторінка гри й сайту несе на `<html>` свою версію й час збірки (`data-version`, `data-built`, пише `versionStamp` у `@pulsar/ui/vite`). Збирає деплой, тож час збірки — це час деплою. Під час роботи сторінка питає `GET /api/info` і дописує туди ж API, з яким працює (`stampApiInfo` з `@pulsar/platform/browser`):

```html
<html lang="uk" data-version="1.2.0" data-built="2026-12-08T11:54:58Z"
      data-api-version="1.3.0" data-api-built="2026-12-08T11:50:02Z" data-api-started="2026-12-08T11:52:40Z">
```

`data-api-built` — коли зібрано jar (у деплої), `data-api-started` — коли запущено процес: деплой або перезапуск після зміни змінних. API не відповів — `data-api-version="unknown"`. Час — UTC; адмінка показує його за Києвом.

Версії `game`, `site` і `mail` записуються також у `package-lock.json`, щоб `npm ci` бачив їх однаковими. Внутрішні пакети (`packages/*`, `@pulsar/ui`) окремої версії не мають: вони входять у версії гри й сайту. Мітку версії на ресурсах AWS (тег) не ставимо: Terraform лише імпортує наявне (RFC-001), а новий тег змінив би кожен ресурс.

Початок відліку: `1.0.0` для всіх частин (2026-12-08, продакшн уже працює).

#### Наскільки підняти

Зміни частини рахуються від її останнього релізу (git-тег `<частина>-v<версія>`), а без тегу — від `origin/<гілка>`. Тести, документація (`*.md`), збірки й згенероване релізу не роблять. Зміна лише рядка версії у файлі версії — теж ні.

- **major** — ламає наявне:
  - `BREAKING` в описі коміту (`deploy.sh -m "…"`) чи `--major <частина>`;
  - для API також прибрана адреса (константа `"/api/…"` у `*Routes.java`, якої більше немає; перейменована константа з тією самою адресою не рахується);
  - схема, що видаляє таблицю чи колонку (`DROP TABLE`, `DROP COLUMN` у `schema.sql`).
- **minor** — нове:
  - новий файл коду;
  - нова адреса API;
  - нова таблиця чи колонка (`CREATE TABLE`, `ADD COLUMN`);
  - новий ресурс чи модуль Terraform.
- **patch** — усе інше, що змінилося.

Перевірити без змін: `node scripts/version.mjs plan --parts "api game site mail infra" --base origin/main`. Правила перевіряють тести `scripts/version.test.mjs`.

#### Що робить деплой

1. **План.** Під пунктами плану стоїть рядок «Версії: api 1.0.0 → 1.1.0 (minor), …». Він з'являється лише тоді, коли деплой іде в продакшн з комітом. Деплой лише на dev версій не підіймає: наступний реліз у продакшн порахує й ці зміни.
   - Що підіймається: частини коду, вибрані в меню (`api`, `site`, `game`), `mail` з кроком «Шаблони листів» і `infra` з кроком «Інфраструктура».
2. **Після Enter.** Крок «Версії» (`version.mjs apply`) записує нові версії у файли ще до збірки. Тож збірки й коміт несуть уже нову версію.
3. **Коміт.** В описі коміту з'являється рядок `Versions: api 1.1.0, game 1.0.3`. Після пушу комміт отримує теги `api-v1.1.0`, `game-v1.0.3` (`version.mjs tag`), і вони теж ідуть на GitHub. GitHub Actions на теги не запускається: `deploy.yml` слухає лише гілки.
4. **Кінець.** Скрипт показує, що працює в продакшні (`version.mjs check`): версію API з `/api/health`, гри з `/app/version.json`, сайту з `/version.json`. Якщо версія не та, що мала піти, він показує попередження.

#### Видалення старих шаблонів Brevo

Деплой видаляє шаблони, яких жоден лист більше не називає (`brevo-templates.mjs --prune --apply`), у двох випадках:
- API йде в цьому ж деплої;
- продакшн працює саме на цьому коді API (`version.mjs live --part api`): там та сама версія, що й тут, і після її тегу в `api/` нічого не змінилося.

В інших випадках скрипт пише, чому шаблони не видалено.

#### Версія в адресах картинок гри

Версія гри потрапляє ще й в адресу кожного файлу з `game/public/` (`gameFile` → `…webp?v=1.6.1`). Тому новий деплой гри змушує браузери заново завантажити перемальовані картинки, хоча вони кешуються на тиждень. Докладно: [`browser-cache.md`](browser-cache.md).


## 📄 docs/architecture/voice-ui.md

### Озвучення інтерфейсу: два стани тексту

Стандарт для всього дитячого інтерфейсу (`play.*`; хаб, гра, «Мій світ», сховище). На сторінках дорослих (кабінет, адмінка, входи, `/parent/mail`) його немає — `core/app/childScreen.ts` (`useChildScreen`, `isGrownUpsPath`).

#### Стани

1. **Текст без дії** — заголовки, інструкції, тексти у вікнах, підказки, факти, **і текст завдання над дошкою**, питання щоденника, вступ щоденника, слова, які треба знайти (WordSearch), докази валізи (MysteryCase), ціль BubblePop. Динаміка 🔊 на ньому **немає** (власник, 2026-11-26: «значок озвучки — тільки на кнопках, не на лейблах»); тап по самому тексту читає його (Tap-to-Read, `core/audio/tapToRead.ts`, м'який золотий контур). Коли промовлене інше, ніж показане, або іншою мовою (завдання показано мовою гри, а голос говорить іншою), елемент несе `data-read` і `data-read-lang`. Підказки й факти мають свої рядки-кнопки з динаміками (`SayLine`), бо вони «тверді» — договорюються до кінця.
2. **Дія з видимим текстом** — кнопки, картки відповідей із текстом, кнопки панелі «Мій світ». Біля тексту стоїть маленький 🔊 (`components/templates/SpeakButton.tsx`):
   - тап по 🔊 читає текст (`stopPropagation`) і **не** виконує дію;
   - тап по кнопці виконує дію і **не** читає.
   - Спільний `components/ui/Button.tsx` додає 🔊 сам: на дитячому екрані, якщо в кнопки є рядок тексту (`speak` — інші слова для читання, `speak={false}` — без динаміка). Кнопки з самою іконкою (✕, ←) динаміка не мають. «Сирі» `<button>` із текстом ставлять `<SpeakButton text=… />` у себе (панель «Мій світ»: побудувати, грати, продати, так/ні, відкрити станцію).
   - Перемикачів, випадних списків і чекбоксів із текстом у дитячому інтерфейсі немає; якщо з'являться — правило те саме.

#### Показане і промовлене — два поля

**Що читається, мусить звучати природно, як від звичайної людини** (власник, 2026-11-21: «Сходинка 1 / 140» читалося як «Сходинка один сто сорок»). Тому текст, який на екрані складений із чисел і знаків (`/`, `·`, `×`, `%`, дужки, емодзі), має **два поля**: що показати і що сказати. Читається завжди друге.

- У словнику це два ключі поруч: `hub.card.step` («Сходинка {step} / {total}») і `hub.card.stepSaid` («Позаду {count} сходинки з {total}», з формами множини); `drawer.goalLeft` / `goalLeftSaid`, `hub.card.freeCount` / `freeCountSaid`, `tpl.rows` / `rowsSaid`. Назва — ключ показу + `Said`.
- На екрані промовлене стоїть у `data-read` елемента (Tap-to-Read читає його замість видимого); `ProgressBar` бере `said`. Для завдань те саме — `TaskInstance.speak` / `spokenPrompt(task)`, `say(shown, said)`.
- Промовлене — ціле речення, яке людина сказала б уголос: без скісних рисок, «з» замість «/», числа зі своїм словом в узгодженій формі («2 сходинки», не «2 / 140»), без емодзі. Нове число на дитячому екрані без промовленого поля — помилка.

Компонент `<SpeakableText>` із документа не знадобився: стан 1 дає глобальний Tap-to-Read, стан 2 — `SpeakButton`.

#### Вимикачі батьків

Кабінет → «🎚️ Звук і текст» (`components/settings/AudioSettings.tsx`, налаштування дитини):

| Налаштування | 🔊 на кнопках і відповідях | Тап по тексту | Голос завдань, підказок |
|---|---|---|---|
| Голос вимкнено (`voiceOn = false`) | сховано | нічого не читає (`voice.allowed()`) | тиша |
| «Кнопки озвучення тексту» вимкнено (`ttsButtons = false`) — щоб дитина читала сама | сховано | читає | як звичайно |

Кнопки при цьому завжди діють як звичайно. Усе проходить через `core/audio/voice.ts` — єдині двері до мовлення.

Тест-кейси: `docs/test-cases/platform/tap-to-read.md` (TC-TTS-001…008). Правило для ігор: `docs/games/implemented/ПРАВИЛА_ІГОР.md`.


# Архітектура: API — код


## 📄 docs/architecture/api-code-implementation/billing.md

### Оплата: Stripe, сторінка цін, підписка

> **З 2026-11-29 планів чотири** — [`../plans.md`](../plans.md) (він головніший там, де нижче ще сказано «Basic» про безкоштовний план чи «подарунок»): Basic нижче = `free`, подарунок 100 % назавжди = `max`, після скасування завжди `free`, вибору плану під час другого входу й старого «Безкоштовно 2 місяці» немає; 1–2 безкоштовні місяці поточного плану від власника — у `../plans.md`.

Специфікація — `../../docs/product/Специфікація_ Paywall, Прайсинг, Stripe Native & Java Backend.md`.

#### Головні правила (власник, 2026-11-24)

1. **Усе про плани й оплати — у Stripe, у нашій базі нічого** (виняток — що план відкриває в грі: `wk_plans`, [`../plans.md`](../plans.md)). Немає таблиць планів, подарунків, оферів, промокодів, рахунків, згод чи подій Stripe. У базі лише id клієнта Stripe акаунта на кожній стороні: `wk_parents.stripe_customer_test` і `stripe_customer_live`. Плюс перемикачі застосунку у `wk_settings`: `paid_mode` (і `paid_since`), `stripe_mode` і вибір вітрини `showcase` (тема, стрічка, офер кожного періоду, розклад акцій — лише вибір, без цін і купонів; [`../showcase-themes-and-offers.md`](../showcase-themes-and-offers.md)). Що має акаунт, сервер щоразу читає зі Stripe (`CurrentPlanService.plan`), з кешем у пам'яті на хвилину, який скидає вебхук.
   **Картки, платіжна адреса, ім'я платника, рахунки — теж лише в Stripe** (власник, 2026-11-26). Кабінет читає їх зі Stripe на кожен запит (`GET /api/billing/details`) і пише прямо туди (`PUT /api/billing/address`, `/api/billing/cards`): у базі, у кеші пам'яті й у логах їх немає (лог відмови адреси каже лише, яке поле Stripe не прийняв). Номер картки до API не доходить узагалі — його приймають поля Stripe.
2. **Два Stripe: пісочниця (`test`) і продакшн (`live`).** Вони нічого не ділять: ні клієнтів, ні підписок, ні кодів.
3. **Спершу пісочниця, потім продакшн — і лише після апруву власника.** Будь-яку зміну в Stripe (продукт, ціну, рядок «що входить», купон, промокод, портал) робимо **лише в пісочниці**: руками в Dashboard, через `scripts/stripe-setup.mjs` чи агентом. У продакшн її переносить **тільки** `scripts/stripe-promote.mjs`:
   - без прапорців він друкує план змін (сухий прогін), нічого не змінюючи;
   - цей план показують власнику;
   - `--apply` запускають лише після його «так».

   Вручну в продакшн-Stripe нічого не створюють і не міняють. `stripe-setup.mjs --live` уміє лише вебхук і платіжні домени. Агентам це правило записано в скілі `.claude/skills/stripe-changes`.
3а. **Хто яку акцію бачить, вирішує власник в адмінці** (2026-11-27): три вітрини — сайт, акаунт без плану або «Базовий», акаунт з платним планом; аудиторію визначає сервер із сесії, гра нічого не вирішує сама. Повністю — [`../showcase-themes-and-offers.md`](../showcase-themes-and-offers.md), «Хто що бачить: три вітрини».
4. **Усі листи про оплату шле Stripe, не ми** (власник, 2026-11-25: «все, що може робити Stripe, нехай робить»). Квитанція, повернення, невдале поновлення, 3-D Secure, кінець тріалу, картка, що закінчується, — листи Stripe мовою клієнта (`preferred_locales`); української в Stripe немає, тож українські родини отримують англійську (мова за замовчуванням у Settings → Customer emails). Повернення й спори Stripe показує власнику сам (сповіщення команди акаунта). Окремої плати немає — це частина Stripe Billing (0,7 %). Наш код листів про оплату видалено.

Що «Stripe через наш бек чи напряму з фронта» — окреме питання в `TODO.md`.

#### Архітектура (коротко)

```mermaid
flowchart LR
  subgraph Browser["Браузер батьків"]
    Site["Сайт /pricing<br/>website/src/scripts/pricing"]
    Paywall["Пейвол і кабінет<br/>game/src/components/paywall<br/>pages/parent/Subscription*"]
    StripeJs["Stripe.js<br/>(картка, адреса, 3-D Secure)"]
  end
  subgraph API["API (Spring Boot, api.pulsarkids.com)"]
    Plans["BillingController / SitePlansController<br/>каталог зі Stripe, кеш 5 хв"]
    Checkout["CheckoutController<br/>сесія Checkout, згода"]
    Account["BillingAccountController<br/>план, діти, картки, рахунки, портал"]
    Webhook["StripeWebhookController<br/>/api/billing/webhook"]
    Subs["SubscriptionService<br/>план акаунта, ліміти (allowanceOf)"]
    Consent["ConsentService"]
  end
  DB[("PostgreSQL<br/>лише wk_parents.stripe_customer_test / _live")]
  Stripe[("Stripe<br/>sandbox / live")]

  Site -->|GET plans| Plans
  Site -->|«Розпочати пригоду» → /parents/parent-login?plan=…| Paywall
  Paywall -->|POST checkout| Checkout
  Paywall -->|POST checkout/consent| Checkout
  Paywall --> StripeJs -->|confirm| Stripe
  Paywall --> Account
  Checkout --> Subs
  Checkout --> Consent
  Plans --> Stripe
  Subs --> Stripe
  Stripe -->|події, підписані секретом| Webhook
  Webhook --> Subs & Consent
  Stripe -->|листи про оплату| Family["Родина (пошта)"]
  Subs --> DB
```

- **Stripe — єдине джерело правди** про каталог, ціни, плани (Basic — підписка на 0, Family, подарунки — підписка з купоном 100 %), промокоди й лічильники їх використань, картки, рахунки, згоду перед оплатою й коди, з якими прийшла родина (metadata клієнта). Сервер читає стан зі Stripe, коли його питають; вебхук лише скидає кеш свого клієнта.
- **Що дозволяє план, вирішує сервер** (`PlanAllowanceService.allowanceOf`); гра й кабінет лише показують це заздалегідь.
- **Сама оплата йде з браузера просто в Stripe** (Checkout у режимі `elements`): номер картки ніколи не проходить через API.
- **Листи про оплату — Stripe.** API жодного листа про оплату не шле (див. «Листи про оплату»).

##### Потік першої оплати

```mermaid
sequenceDiagram
  autonumber
  participant P as Батьки (пейвол)
  participant A as API
  participant S as Stripe
  P->>A: POST /api/billing/checkout {plan, period, children, promo?, lang}
  A->>S: Checkout Session (subscription, elements, тріал, промокод, податок)
  A-->>P: {sessionId, clientSecret, publishableKey}
  P->>S: Stripe.js монтує картку й адресу
  Note over P: галочка згоди → кнопка «Замовляю з обов’язком оплати»
  P->>A: POST /api/billing/checkout/consent {session, terms, consent:true}
  A->>S: перевіряє, що сесія цього акаунта
  A-->>P: {recorded:true} (metadata клієнта Stripe)
  P->>S: actions.confirm() (3-D Secure, якщо треба)
  S-->>A: checkout.session.completed
  A->>S: Basic-підписку, яку замінює Family, скасовано; згода → metadata підписки
  S-->>A: customer.subscription.created/updated → кеш клієнта скинуто
  S-->>A: invoice.paid (після тріалу) → Purchase у Meta і GA4; квитанцію родині шле Stripe
```

##### Події Stripe, які обробляє API

Список має бути однаковим у `StripeWebhookController` і `WEBHOOK_EVENTS` скрипта `scripts/stripe-setup.mjs`. Скрипт додає в наявний endpoint події, яких бракує. Endpoints, створені до 2026-11-25, ще отримують і події листів (`trial_will_end`, `payment_failed`, `payment_action_required`, `charge.refunded`, `charge.dispute.created`) — API лише підтверджує їх.

| Подія | Що робить API |
|---|---|
| `checkout.session.completed` | клієнт стає клієнтом акаунта (`client_reference_id`), Basic-підписка, яку замінив Family, скасовується; згоду з metadata клієнта пишемо в metadata підписки (`terms_version`, `terms_accepted_at`) |
| `customer.subscription.created / updated / deleted` | кеш клієнта скидається — наступне питання читає план зі Stripe; завершена Family → Базовий |
| `invoice.paid` | справжній платіж → Purchase у Meta CAPI і GA4 (квитанцію шле Stripe) |

Якщо Stripe недоступний, API відповідає 502, і Stripe надішле подію ще раз.

#### Згода перед оплатою (споживче право ЄС і Польщі)

- У формі оплати над кнопкою стоїть галочка: батьки приймають Умови й Політику приватності, просять почати послугу одразу, розуміють, що підписка продовжується автоматично, а при відмові протягом 14 днів платять лише за час, коли послуга вже надавалась. Обидва документи відкриваються посиланнями. **Текст має перевірити юрист.**
- Без галочки кнопка неактивна. Кнопка називається **«Замовляю з обов'язком оплати»** / «Order with obligation to pay» / «Zamawiam z obowiązkiem zapłaty» (art. 17 ust. 3 ustawy o prawach konsumenta).
- Перед `actions.confirm()` сторінка шле `POST /api/billing/checkout/consent { session, terms, consent: true, lang }`. `terms` — дата Умов (`LEGAL_UPDATED.terms` з `@pulsar/platform`, спільна для сайту й гри). API перевіряє, що сесія належить цьому акаунту, і записує згоду в metadata клієнта Stripe (`terms_version`, `terms_accepted_at`, `terms_lang`, `terms_session`), а не в нашу базу. Якщо API не відповів, оплата не підтверджується.
- Після `checkout.session.completed` згода переходить у metadata підписки в Stripe. Звідти її беруть, коли треба відповісти на спір (chargeback).
- **Відмова протягом 14 днів:** у тріал нічого не списано — досить скасувати. Після першого списання власник повертає гроші вручну, пропорційно невикористаним дням: Stripe → Payments → Refund. Власнику приходить лист про повернення.

#### Невдала оплата поновлення

1. Stripe не зміг списати оплату → підписка `past_due` → сім'я отримує лист: оплатити рахунок за посиланням або змінити картку в кабінеті.
2. Доступ Family зберігається, доки Stripe повторює спроби (`Plans.GIVING` містить `past_due`). Розклад спроб задається в Dashboard (нижче, «Що робити, коли платіж не пройшов»).
3. У кабінеті на сторінці «Підписка» — червоне попередження й кнопка **«Оновити картку»**. Нова картка одразу стає основною, а відкритий рахунок оплачується нею (`PaymentDetailsService.makeDefaultCard` → `payOverdue`), без очікування наступної спроби Stripe.
4. Усі спроби не вдались → Stripe скасовує підписку → `customer.subscription.deleted` → Базовий план. Прогрес дітей зберігається, зайві діти блокуються, як описано нижче.

#### Засновники: хто був до оплати, безкоштовний назавжди

- Коли власник **уперше** вмикає платний режим, API запам'ятовує цю мить (`wk_settings.paid_since`, `SettingsService.paidSince`). Пізніші вимкнення й ввімкнення її не змінюють. Адмінка показує її в налаштуваннях (`paidSince`).
- Кожен акаунт, створений **до** неї, — засновник. При першому зверненні після ввімкнення (`CurrentPlanService.plan`) він отримує **в Stripe** підписку Family з купоном `FOUNDER_100_FOREVER`: річну, з дітьми пакета, у регіоні своєї країни (`grantFounder`). Basic-підписка, якщо була, закінчується. Так само відбувається на іншій стороні Stripe, коли власник її вибере. Позначки в нашій базі немає: засновника видно з купона підписки.
- Засновник має Family безкоштовно: `access: gift`, `gift.source: founder`, без пейволу. Додати дітей можна, і це теж безкоштовно (купон 100 % діє на всю підписку).
- Акаунти, створені **після** цієї миті, живуть за правилами планів.
- У кабінеті засновник бачить 🌟 «З нами від початку — безкоштовно назавжди», в адмінці «Акаунти» — «🌟 засновник: безкоштовно назавжди».
- Скинути цю мить (лише для тестів, ніколи на проді): `DELETE FROM wk_settings WHERE key = 'paid_since'`.
- Специфікація: `docs/specs/features/founders.feature` (@api @stripe).

#### Видалення акаунта скасовує підписку

Видалення акаунта (самими батьками, `DELETE /api/state`, чи власником в адмінці) спершу одразу скасовує в Stripe кожну незавершену підписку акаунта на обох сторонах (`StripeErasureService.cancelAll`), а потім видаляє клієнтів Stripe (`deleteCustomers`). Якщо Stripe недоступний, акаунт не видаляється (502 `billing_unreachable`): інакше лишилась би підписка, що списує гроші з родини, якої вже немає. Так записано й в Умовах §8. В адмінці майстер видалення показує кожну підписку й клієнта зі статусом і посиланням у панель Stripe; якщо для сторони немає ключа, крок падає з `stripe_key_not_set`, і його роблять вручну в Stripe. Усі кроки видалення — [`../account-erasure.md`](../account-erasure.md).

#### Локальна перевірка (тестовий Stripe на цій машині)

`./scripts/dev-billing.sh` піднімає все разом:

- **локальну базу в Docker** (порт 54329) — ніколи не стару базу Neon, на яку дивиться `game/.env.local`;
- **`api/.env.local`** (у `.gitignore`; має пріоритет над `game/.env.local`): тестові ключі Stripe з `../.secrets/aws/api.env`, свій `ADMIN_KEY`, `PARENTS_URL=http://localhost:4321`, без Resend (листи не надсилаються, а лягають у «Пошту» адмінки) і з Auth0 як на проді (продовий тенант із того самого файла: реєстрація з листом підтвердження; акаунти лягають лише в локальну базу);
- **`stripe listen`**: пересилає події sandbox на `localhost:4323/api/billing/webhook` і щоразу записує свіжий секрет у `api/.env.local`;
- **`scripts/dev.sh all`**: гра — 4321, сайт — 4322, API — 4323.

`--prepare` лише готує базу й `.env.local`, нічого не запускаючи. `--reset` робить `api/.env.local` наново (новий ключ адміна).

Порядок перевірки:

1. `http://localhost:4321/admin` (ключ адміна скрипт друкує) → «Налаштування» → «💳 Білінг» → 🧪 Тестовий → Зберегти. **Ця мить стає `paid_since`:** усі акаунти, що вже є в локальній базі, — засновники.
2. Засновник: увійти старим акаунтом → «Підписка» показує 🌟, лімітів немає.
3. Нова родина: `http://localhost:4322/pricing/` → Family → «Розпочати пригоду» → вхід **новою** адресою → форма оплати → без галочки кнопка неактивна → галочка → `4242 4242 4242 4242` → «Пригоду розпочато» → у кабінеті Family і тріал. У Stripe Dashboard (test) → підписка → Metadata: `terms_version`.
4. Решта — `docs/test-cases/parents/billing.md` (3-D Secure, відмова, нагадування про тріал і невдале поновлення — через **Test clock** у Dashboard, повернення коштів, видалення акаунта).
5. Листи про оплату шле Stripe; у пісочниці їх видно в Dashboard → клієнт → Emails (тестовим клієнтам Stripe реальних листів не шле).

Stripe CLI 1.53 застарий для `stripe trigger` з версією API цього акаунта («payment_method_types is no longer supported»). Оновити: `brew upgrade stripe/stripe-cli/stripe`. Для `stripe listen` він годиться.

#### Як змінити тріал, ціну чи текст плану

Пробний період: Stripe Dashboard → **Product catalog** → **Pulsar Kids Family** → праворуч **Metadata** → `trial_days` (зараз `7`; 3 → 7 змінено 2026-11-24 за аналізом ринку) → змінити число → Save. За ≤ 5 хвилин сайт показує нове число («7 днів безкоштовно»), а Checkout дає новий тріал кожній новій підписці (наявні підписки свого тріалу не змінюють). Порожнє значення або `0` — без тріалу.

Так само в metadata продукту — назви (`name_uk` …), «для кого» (`tagline_uk` …), позначка (`badge_uk` …), рядки «що входить» (`feature_1_uk` …), хвилини безкоштовного плану (`daily_minutes`), діти в пакеті (`children_included`). Ціна — нова Price з тими самими metadata (стару архівувати).

##### Як писати рядки «що входить» (рішення власника 2026-11-24)

- **Рядок — це рішення турботи батьків**, а не опис функції: «Без суперечок про час: гра сама прощається», «Видно прогрес: кабінет і лист щотижня». Окремого блоку турбот («Знайомо?») над планами немає ні у вікні оплати, ні на сторінці цін.
- **Коротко:** `Заголовок: пояснення` — до ~40 знаків разом, пояснення в кілька слів або без нього. `featureParts` (`@pulsar/plans`) ріже рядок на першому `: `, ` — ` чи `; `: заголовок — шрифтом Baloo 2, жирно; пояснення — дрібніше й приглушене під ним. Заголовки списків («Що входить», «Усе з «Базовий», а також:») — дрібні великі літери кольору акценту. Стилі однакові: `game/src/components/paywall/PlanCards.module.css` (`.features`) і `website/src/styles/pricing.css` (`.plan-features`).
- **Спільне — в Базовому, слово в слово однаково і в Family:** `featuresOf(paid, lang, free)` прибирає з Family рядки, які вже є в Базовому, тож у Family лишається лише те, за що доплачують.
- **Лише правда для плану і реальні розділи гри** (математика, мова, логіка, географія… — назви галактик, ніяких вигаданих «зірок»). Рядок про дітей у Family має містити число `children_included` — до нього дописується ціна наступної дитини (`isChildrenLine`).
- Зараз (sandbox, три мови; ті самі рядки — у `scripts/stripe-setup.mjs` і `website/tests/fixtures/plans.json`):
  - **Базовий:** Один профіль дитини · 15 хвилин на день: ліміт задано планом · Усі ігри: математика, мова, логіка, географія та інші · Без суперечок про час: гра сама прощається · Без реклами й програшів · Космічна пригода з нагородами.
  - **Family:** Час гри задаєте ви: без межі у 15 хвилин · 3 дитини в пакеті: можна додати ще · (чотири спільні рядки Базового) · Видно прогрес: кабінет і лист щотижня (лише Family — щотижневий лист іде тільки цьому плану, власник 2026-11-24) · Усі власні теми: ферма, кубики, крижана казка, блоки · Складність під вік дитини · Сімейні цілі: нагороди для всіх дітей.
- Змінено прямо в metadata продуктів sandbox (`POST /v1/products/<id>`); у продакшн їх переносить `stripe-promote.mjs` після апруву власника.

#### Знижка на старт: перший місяць −30 %

- **Що:** нова **місячна** підписка Family починається з купона `FIRST_MONTH_30` (−30 %, `repeating`, 1 місяць). Купон рахує місяць від старту підписки, тож після 7-денного тріалу знижка лягає на перше місячне списання, а друге вже повне. Купон `once` теж лягає на перше справжнє списання, а не на нульовий рахунок тріалу (перевірено тестовим годинником у пісочниці 2026-11-30: рік і місяць із 7-денним тріалом).
- **Де задано:** metadata продукту Family `intro_coupon_month = FIRST_MONTH_30` (для річного було б `intro_coupon_year`). API читає купон зі Stripe разом із каталогом (`CatalogService.readCatalog` → `Catalog.Coupon`). Недійсний чи видалений купон не застосовується й не показується.
- **Як вимкнути чи змінити:** прибрати ключ `intro_coupon_month` у metadata продукту або вказати інший купон. За ≤ 5 хвилин сайт і гра це підхоплять. Вимкнути період цілком або на час акції замінити знижку акційною — в адмінці («🏷️ Вітрина та офери», див. «Акції: Black Friday»).
- **Оформлення:** `CheckoutService.checkout` кладе купон у `discounts` сесії, якщо промокоду немає. Stripe приймає одну знижку на сесію, тому промокод із посилання **замінює** знижку на старт. Поля для ручного промокоду при цьому немає (`intro: true` у відповіді, `CheckoutStep` його ховає), а рядок знижки підписано «Перший місяць −30%».
- **Що бачать батьки:** на перемикачі періоду біля «Щомісяця» — «1-й міс. −30%», а на картці місячного плану під ціною — «перший місяць — 17,49 zł» (`introOf` у `@pulsar/plans`; тексти `pricing.introShort`/`introMonth` сайту, `billing.paywall.introShort`/`introMonth` гри).
- Тести: `RulesTest.aNewMonthlySubscriptionStartsWithThePlansDiscountWhenStripeHasItsCouponValid`, `website/tests/site.test.ts` (картки).

#### Акції: Black Friday (власник, 2026-11-26)

- **Що:** адмінка («⚙ Налаштування → 🏷️ Вітрина та офери») для кожного періоду Family вибирає: вимкнено, звичайна знижка на старт (`intro_coupon_<period>`) або акційна (`promo_coupon_<period>`), і задає тему сайту та стрічку «Знижки до N %». Акцію можна запланувати: вона сама вмикається й вимикається за київським часом. Basic вимкнути не можна.
- **Купони Black Friday** (sandbox, `scripts/stripe-setup.mjs`): `BF_MONTH_50` — −50 %, `repeating`, 1 місяць (як `FIRST_MONTH_30`: після тріалу лягає на перше місячне списання); `BF_YEAR_35` — −35 %, `once` (перше річне списання). Рік зі знижкою економить 46 % від дванадцяти місяців (в Україні 45 %), а поновлення йдуть за звичайною ціною.
- **Оплата:** `CheckoutController` бере офер, що діє зараз (`Catalog.order(…, OfferChoice)`). Вимкнений період отримує `409 period_unavailable`; акційний кладе свій купон у `discounts` сесії. Промокод із посилання, як і завжди, замінює знижку на старт.
- **У продакшн** купони й ключі metadata переносить `scripts/stripe-promote.mjs` після «так» власника.
- Повний опис (дані, відсоток стрічки, бейдж року, сайт, адмінка) — [`../showcase-themes-and-offers.md`](../showcase-themes-and-offers.md); специфікація — `docs/specs/features/showcase-offers.feature`.

#### Де живуть плани

**У Stripe.** Сайт і гра не мають власних цін, назв планів чи списку «що входить»: API читає каталог зі Stripe (`GET /api/billing/plans`, `api/…/core/Catalog.java`) і кешує його на 5 хвилин. Тому зміна в Stripe Dashboard з'являється на сторінці цін приблизно за 5 хвилин. Ціни, вписані в HTML під час збірки сайту (для пошуковиків), оновлюються з наступною збіркою.

Перший варіант каталогу створив `node ../scripts/stripe-setup.mjs` (пісочниця). Повторний запуск нічого не перезаписує; `--force` записує значення зі скрипта поверх того, що є в Stripe. **Basic** має ціну 0 на кожен регіон (`basic_<регіон>_monthly`): вибір Basic — це підписка на неї. Будь-яка зміна — лише в пісочниці, у продакшн її переносить `scripts/stripe-promote.mjs` після апруву (див. «Головні правила»).

##### Продукт (Stripe → Product catalog → продукт → Metadata)

| Ключ | Що це |
|---|---|
| `app` | `pulsar-kids` — без нього продукт не показується |
| `kind` | `free` (без оплати), `paid` (платний план), `extra_child` (доплата за дитину) |
| `order` | порядок карток: 1, 2, … |
| `plan` | лише для `extra_child`: id платного плану, до якого він додається |
| `name_uk`, `name_en`, `name_pl` | назва плану мовою (інакше — назва продукту) |
| `tagline_uk` … | рядок «для кого» під назвою |
| `badge_uk` … | позначка над карткою («Для всієї сім'ї»), необов'язково |
| `feature_1_uk`, `feature_2_uk`, … | «що входить», по рядку (так само `_en`, `_pl`); без них — Marketing features продукту |
| `daily_minutes` | хвилини на день у безкоштовному плані |
| `trial_days` | днів пробного періоду платного плану |
| `children_included` | скільки дітей у платному плані без доплати |
| `intro_coupon_month`, `intro_coupon_year` | купон, з яким починається нова підписка цього періоду (зараз `intro_coupon_month = FIRST_MONTH_30`); див. «Знижка на старт» |
| `promo_coupon_month`, `promo_coupon_year` | акційний купон періоду — діє замість `intro_coupon_*`, поки вітрина пропонує період як «Black Friday» (`promo`): зараз `BF_MONTH_50` (−50 % перший місяць) і `BF_YEAR_35` (−35 % перший рік); див. «Акції: Black Friday» |
| `retention_coupon_month`, `retention_coupon_year` | купон, який пропонують родині перед скасуванням підписки цього періоду, раз на підписку (з 2026-11-26 для обох періодів `RETENTION_30_ONCE` — наступна оплата −30 %; старі `RETENTION_25_ONCE` / `RETENTION_20_ONCE` лишаються в Stripe, але не пропонуються); див. «Скасування й знижка, щоб залишитися» |

##### Ціна (продукт → Pricing → ціна → Metadata)

| Ключ | Що це |
|---|---|
| `region` | id регіону: `UA`, `PL`, `US`, `CA`, `EU` — по одній ціні на регіон і період |
| `countries` | країни, що платять цю ціну: `AT,BE,DE,…` |
| `fallback` | `true` — регіон для всіх країн, яких не названо (зараз US) |
| `langs` | мови сайту, чия сторінка показує цей регіон у статичному HTML для пошукових роботів (`uk`); людині — ніколи |

**Щотижневий лист про прогрес — лише Family** (власник, 2026-11-24): рядок «Видно прогрес: кабінет і лист щотижня» є тільки в Family. Basic і акаунт без плану листа не отримують: `DigestService` питає `core/PlanPerks.progress` (= `PlanAllowanceService.Allowance.progress`), тиждень при цьому закривається, тож після переходу на Family перший лист розповідає лише свій тиждень. У «Розсилці» біля перемикача Basic бачить 🔒 `billing.lock.digest`.

**Ціни завжди за геолокацією, ніколи за мовою** (власник, 2026-11-24). Регіон відвідувача — за країною його адреси (`GeoIp`, `region` у відповіді `GET /api/billing/plans`); коли країна невідома — регіон `fallback`. Мова кабінету чи сторінки ціни й валюти не змінює (`firstView` / `visitorRegion` у `@pulsar/plans`). Сервер під час оплати бере той самий регіон за адресою, а не з тіла запиту. Чинна підписка лишається у своєму регіоні (`plan.region`).

Нова ціна в Stripe — це нова Price (суму наявної змінити не можна). Створи нову ціну з тими ж metadata, а стару архівуй. Підписки на старій ціні лишаються на ній.

#### Ціни: річний план економить не більше 20 % (власник, 2026-11-25)

Річна оплата економить **щонайбільше 20 %** від дванадцяти місяців, у круглих числах (раніше було 40–50 % — «це дофіга»). Ціни Family (3 дитини в пакеті) і доплата за дитину:

| Регіон | Місяць | Рік | Економія | Дитина: місяць / рік |
|---|---|---|---|---|
| UA | 79 ₴ | 799 ₴ (≈ 67 ₴/міс) | 16 % | 19 ₴ / 189 ₴ |
| PL | 19,99 zł | 199,99 zł (≈ 16,67 zł/міс) | 17 % | 3,99 zł / 38,99 zł |
| EU | 4,99 € | 49,99 € (≈ 4,17 €/міс) | 17 % | 1,49 € / 14,99 € |
| US | $4.99 | $49.99 (≈ $4.17/міс) | 17 % | $1.49 / $14.99 |
| CA | CA$6.99 | CA$69.99 | 17 % | CA$1.99 / CA$19.99 |

**Ціни нижчі, ніж у конкурентів** (власник, 2026-11-25: «у всіх нижчі») — і місяць, і рік нижчі за Lingokids, ABCmouse, SplashLearn, Prodigy, Homer за їхніми звичайними цінами (порівняння — у розмові 2026-11-25; Khan Academy Kids безкоштовний). Пісочницю оновлено 2026-11-25 (нові Price з тими самими lookup key, старі архівовано); значення сіду — у `REGIONS` `scripts/stripe-setup.mjs`. **У продакшн — лише `scripts/stripe-promote.mjs` після «так» власника.** Тест сайту (`website/tests/site.test.ts`) падає, якщо в будь-якому регіоні фікстури рік економить понад 20 %.

#### Сімейний → Базовий (власник, 2026-11-30)

`PUT /api/billing/subscription { plan: "basic", period, childrenToRemove }` → `PlanChangeService.moveDown`: розклад підписки Stripe (Subscription Schedule, `from_subscription`) — теперішня фаза без змін, далі фаза Базового, потім розклад відпускає підписку. У фазі Базового обов'язковий `billing_cycle_anchor: phase_start`: без нього Stripe перемикає ціну, але **не виставляє рахунку** (перевірено тестовим годинником). Знижки Сімейного на Базовий не переходять. Стан — `plan.change { tier, period, at, childrenToRemove }`, читається з розкладу. Кого видалити — metadata фази (`moved_plan`, `moved_remove_children`, `parentId`), Stripe переносить її на підписку в день переходу; `customer.subscription.updated` → `movedBy`: видаляє лише своїх і не більше, ніж не вміщається, потім відпускає розклад. Поки перехід вибрано, зміна періоду й місць — 409 `plan_changing`; `{ cancel: false }` скасовує перехід; скасування підписки й відмова від договору спершу відпускають розклад. Неоплачене поновлення — 409 `payment_overdue`. Ключ Stripe має мати дозвіл на Subscription Schedules.

#### Скасування й знижка, щоб залишитися (власник, 2026-11-25)

**Скасування й перехід на Базовий діють з кінця оплаченого періоду** (власник, 2026-11-26; до того дня — одразу, і оплачені дні пропадали). Family працює як є до кінця періоду, у тріалі — до кінця пробного; нових списань немає, тож і повертати нічого (`CancellationService.cancelAtPeriodEnd`: `cancel_at_period_end=true` і причина в `cancellation_details`). На сторінці підписки й у кабінеті план тим часом **червоний**, зі станом «Очікує скасування», рядком під назвою (`endingNote`: до якої дати діє і що далі) і фактом «Діє до» з датою; на місці «Змінити план» — «Відновити підписку». Що буде після, записано в metadata підписки (`then` у `PUT /api/billing/subscription`, `AfterCancel`):

- **`free` — «Скасувати підписку»** (з 2026-11-30 — єдине, що надсилає кабінет; з платного плану на Безкоштовний у вікні планів перейти не можна): коли Family закінчиться, родина на Basic (клієнт, що мав підписку, без чинної падає на Basic — `planOf`), а діти, позначені батьками (`childrenToRemove` → `remove_children` у metadata, лише id дітей цієї родини, інакше `404 child_not_found`), видаляються.
- **`none`** — лише на підписках, скасованих до чотирьох планів: коли Family закінчиться, родина **без жодного плану**, як щойно зареєстрована, і **всі її діти видаляються**. Basic, якщо він ще йшов поруч, закінчується одразу з тією ж позначкою; `after_cancel: none` на підписці, що закінчилась останньою, робить `planOf` «немає плану» (`Access.NONE`), а не «Базовий» (`leftWithNone`).
- `then` немає (вкладка, відкрита до 2026-11-26) — як `free`, без дітей до видалення.

**Кінець періоду.** Stripe сам закінчує підписку й надсилає `customer.subscription.deleted`; `StripeWebhookController` бере з її metadata, що записано (`StripeEventsService.endedBy`), і видаляє дітей (`AccountService.deleteChildren`: усіх — `none`, позначених — `free`). Лише коли клієнт підписки — той самий, що в цій базі в цього акаунта на цьому боці Stripe: пісочниця шле події й на dev, де номер акаунта означає іншу родину. Подія вдруге нічого не ламає. Не дійшов вебхук — діти лишаються, але понад місце плану їхні акаунти на паузі (`overLimit`), доки батьки не приберуть зайвих.

**«Відновити підписку»** до цієї дати (`PUT /api/billing/subscription { cancel: false }`, `setCancel`): підписка поновлюється як завжди, а записане на її кінець (`after_cancel`, `remove_children`) стирається — нікого не видаляють. Спершу вікно підтвердження («Жодну дитину не буде видалено»), потім вуаль до відповіді. Так само відновлюються старі підписки, скасовані «наприкінці періоду» до 2026-11-25.

**Відмова від договору протягом 14 днів** (Директива 2011/83, ст. 9 і 11а в редакції 2023/2673 — обов'язкова в ЄС з 19.06.2026; умови, §8; власник, 2026-11-26; специфікація — `docs/specs/features/subscription-withdrawal.feature`):

- **Кнопка** «Відмовитися від договору» — внизу кабінету, поруч із «Видалити акаунт» (`CabinetFooter`), лише поки `plan.withdrawUntil` (14 днів від `startedAt` — початку підписки Family; подарунок права не має).
- **Вікно** (`WithdrawDialog`): хто відмовляється (адреса), від якого договору (план, помісячна / річна, дата початку), що станеться (підписку припинено одразу, повернення від Stripe, акаунт з дітьми поіменно й прогресом стерто, підтвердження прийде листом, копію даних — попросити до підтвердження). Лише «Підтвердити відмову» відмовляє; спінер на кнопці; потім вихід.
- **API** `POST /api/billing/withdrawal` (`SubscriptionController.withdraw`): `CancellationService.withdraw` — кожен оплачений рахунок підписки повертається за часткою свого часу, що ще попереду (Stripe Refund, metadata `reason: withdrawal`; лист про повернення шле Stripe), у metadata підписки — `withdrawn_at`, підписка скасовується одразу; потім подія `WithdrawalReceived` → `mail/service/letters/WithdrawalLetter` шле підтвердження; потім `AccountErasureService.eraseAll` стирає акаунт повністю — доступу більше немає, тож нічого не лишається (власник). `409 withdrawal_closed` — 14 днів минули чи це подарунок; `409 no_subscription` — немає Family.
- **Лист-підтвердження** — наш, бо Stripe не знає про відмову як юридичну дію (бачить лише скасовану підписку й повернення, а в тріалі — нічого): що заявлено, від якого договору, дата й час (UTC). Це **шаблон у Resend** (`withdrawal-uk|en|pl`, змінні `USER_EMAIL`, `CONTRACT`, `RECEIVED_AT`, `REFUND`); джерело — `pulsar-kids-mail-templates/email-templates/withdrawal.<мова>.html`, у Resend його кладе пункт деплою «Шаблони листів» (`docs/architecture/emails.md`, «Шаблони в Resend») (ключ API в `api.env` може лише надсилати й таким лишається). Не пішов лист — відмова все одно діє, а в лозі сервера є все, щоб надіслати його руками.

**Видалена дитина стирається назавжди** (власник, 2026-11-26; так обіцяє політика конфіденційності, §7). Будь-яке видалення — збереження стану без дитини (дотик до місця) чи кінець Family з дітьми до видалення — видаляє рядок `wk_children`, а з ним каскадом усе дитини: прогрес, нагороди, налаштування, щоденники. Відновити видалену дитину не можна, тому кабінет перед видаленням двічі питає й називає дітей поіменно. Варіант «лише позначати видаленою, адмінка відновлює» розглядали й відкинули того ж дня: він суперечить політиці, а для даних дітей зберігання після видалення потребувало б строку й окремого запису в політиці.

Порядок у кабінеті (`ChangePlanDialog`; `aim` — `down` для «Перейти на Базовий», `cancel` для «Скасувати підписку»):

1. **Чому** — одна з причин Stripe (`CancelReason`: `too_expensive`, `unused`, `missing_features`, `too_complex`, `switched_service`, `other`), обов'язкова (власник, 2026-11-26); для «Інша причина» — кілька слів. Усе йде в Stripe: `cancellation_details.feedback` і `comment` підписки (не більше 500 символів). У нашій базі — нічого.
2. **Що зміниться** — спершу й прямо: «План «Сімейний» діє до {дата} — потім почнеться план «Базовий»» або «— потім акаунт залишиться без плану», «до {дата} усе працює як зараз, а списань більше не буде» (у тріалі — «нічого не списується»); потім, плитками, що стане недоступним: рядки Family, яких немає в Basic (`featuresOf(paid, lang, free)`), а при скасуванні — усі рядки Family.
3. **Знижка, щоб залишитися** — купон плану для періоду підписки (`retention_coupon_month` / `_year` продукту Family): наступна оплата −30 % — і місяць, і рік (власник, 2026-11-26; до того −25 % / −20 %). Пропонується **раз на підписку** — взята знижка позначається в metadata підписки (`retention_coupon`), і `GET /api/billing/me` каже `plan.retentionTaken`. Немає купона (Stripe не має його чинним) чи знижку вже взято — крок пропускається. «Залишитися зі знижкою» → `POST /api/billing/retention`: купон додається до знижок підписки (наявні лишаються) і діє на наступний рахунок (`duration: once`). Якщо на підписці вже є знижка сезону, Stripe застосовує обидві до найближчого рахунку (по черзі); кабінет показує суму з прев'ю рахунку (`plan.payments`, `PaymentSchedule`), а не вгадує.
4. **Діти — окремим вікном поверх кроків** (`KidsToGo`). Перехід на Базовий, коли дітей більше, ніж у ньому місць: «У плані «Базовий» — 1 дитина», батьки позначають, кого буде видалено {дата}, і кнопка чекає, доки позначено достатньо. Скасування, коли діти є: «{дата} буде видалено: Оля, Тарас…». Дітей видаляти не треба — обох вікон немає, скасування записується одразу після кроку 2 чи 3.
5. **«Видалити назавжди?»** (`SureToDelete`) — ще одне питання з іменами саме тих, хто йде: «Ви дійсно хочете видалити: Оля, Тарас? {дата} усі дані й прогрес гри буде втрачено назавжди — відновити їх буде неможливо». «Назад» повертає до вибору. Лише «Так, видалити назавжди» записує скасування: `PUT /api/billing/subscription { cancel: true, reason, comment?, then, childrenToRemove? }`. Вікно «готово» — «Скасування заплановано», з датою.

Вікно анімовано змінює розмір: широке для карток планів, вузьке для кроків скасування — лише коли батьки переходять між кроками, не під час відкриття (власник, 2026-11-26). Поки сервер відповідає, крутиться спінер на натиснутій кнопці («Так, скасувати», «Ні, дякую — скасувати підписку», «Залишитися зі знижкою», «Так, видалити назавжди»); дотики заблоковано, але вікно не затемнюється й поверх нього немає лоадера (`components/ui/Spinner`, `core/app/busy.ts`).

Відмови: `409 retention_taken` — знижку вже взято; `409 no_retention` — для цього плану й періоду знижки немає; `409 no_subscription` — немає Family (чи це подарунок); `404 child_not_found` — у `childrenToRemove` чужа дитина.

Портал Stripe більше не пропонує свій купон утримання: знижку пропонує кабінет. Старий купон `RETENTION_70_1M` у Stripe лишається, але ніде не використовується.

#### План від власника

Адмінка → «Акаунти» → «Змінити план»: Безкоштовний або Максимальний (`PUT /api/admin/users { parentId, plan, told }` → `OwnerBillingService.setPlan`). Родину, що платить, — лише з `told: true` (інакше 409 `paid_subscription_requires_notice`): на Безкоштовний — з кінця оплаченого періоду (діти не видаляються), на Максимальний — одразу, залишок іде на баланс клієнта. На новій підписці `set_by: owner`, тож засновника, переведеного на Безкоштовний, не зроблять засновником знову. Базовий і Сімейний родина купує сама.

#### Налаштування, якого немає в API — зробити вручну

##### Що робити, коли платіж не пройшов

Специфікація (§4.5) хоче дві спроби за 8 і 20 годин, але **Stripe не вміє повторювати платіж через години**. Власний розклад — до трьох спроб, кожна через ціле число днів після попередньої. Найближче до «доби»:

1. Stripe Dashboard → **Revenue recovery** → **Retries** (тестовий режим: https://dashboard.stripe.com/test/revenue_recovery/retries; старий шлях Settings → Billing → Subscriptions and emails тепер веде сюди).
2. Замість **Smart Retries** вибрати **Custom retry schedule**.
3. Одна повторна спроба через **1 день** (або дві: через 1 день і ще через 1 день — тоді вікно 2 доби).
4. **If all retries for a payment fail** → **Cancel the subscription** → **Save**.

Точно 24 години з годинними спробами можна зробити лише своїм кодом: вебхук `invoice.payment_failed` → повтор платежу через API → скасування. Це частина майбутньої роботи з вебхуками.

Обидва налаштування окремі для тестового й бойового режимів: після активації бойового акаунта їх треба повторити там.

#### Білінг: вимкнено, тестовий чи продакшн

Адмінка → «Налаштування» → **💳 Білінг** — один вибір для всього, що стосується оплати: **⏸️ Вимкнено** (за замовчуванням), **🧪 Тестовий** (sandbox Stripe, тестові картки, гроші не списуються) або **💰 Продакшн** (справжні гроші). Режим, для якого на сервері немає всіх трьох ключів, вибрати не можна; картка «🔌 Stripe» нижче показує обидва режими: які ключі є, акаунт, чи активовано його (продакшн), скільки планів у каталозі.

**Дані режимів окремі.** Пісочниця й продакшн у Stripe не мають спільних клієнтів, підписок і промокодів. Тому акаунт має окремого клієнта Stripe на кожній стороні (`wk_parents.stripe_customer_test` / `_live`), і план читається з того, що вибрано зараз. Коли акаунт уперше звертається до іншої сторони, новий клієнт отримує з клієнта першої сторони коди, з якими прийшла родина (`signup_offer`, `signup_promo`). Засновник отримує там свою підписку з купоном.

- **Вимкнено:** Pulsar Kids повністю безкоштовний. Сторінки цін і посилань на неї немає, `/api/billing/plans` не віддає планів, у грі немає ліміту, пейволу й оплати.
- **Увімкнено:** сторінка цін з планами зі Stripe, а коли їх буде зроблено, — Checkout, ліміт безкоштовного плану й пейвол.

Вимкнено — не працює **нічого** з оплати: сторінка цін і посилання, вікно планів на сайті, пейвол і оплата в грі, вибір і зміна плану, портал Stripe (API відповідає `billing_off`). Виняток один: вебхуки Stripe приймаються й далі, бо вимкнення режиму **не скасовує** підписок у Stripe — вони продовжують списувати гроші, і сім'ї отримують рахунки. Картка в адмінці попереджає, скільки таких підписок; скасувати їх — у Stripe → Billing → Subscriptions.

Сайт і гра дізнаються про зміну за пів хвилини (`features.paid` у `/api/health` та `/api/state`). Кожна нова платна функція спершу перевіряє цей перемикач.

#### Ключі

Усі на бекенді, у змінних сервера (поза git): `../.secrets/aws/api.env` (prod) і `../.secrets/aws/api.dev.env` (dev). Завантажує й перезапускає API `scripts/deploy.sh <prod|dev> env`. Локально ключі лежать у `game/.env.local`. Ключ, що не відповідає своєму режиму (`sk_live_` у тестовому чи навпаки), не береться.

| Режим | Секретний ключ | Публічний ключ | Секрет вебхука |
|---|---|---|---|
| 🧪 Тестовий | `STRIPE_SECRET_KEY` (`sk_test_…`) | `STRIPE_PUBLISHABLE_KEY` або `VITE_STRIPE_PUBLISHABLE_KEY` (`pk_test_…`) | `STRIPE_WEBHOOK_SECRET` |
| 💰 Продакшн | `STRIPE_LIVE_SECRET_KEY` (`sk_live_…` або обмежений `rk_live_…`) | `STRIPE_LIVE_PUBLISHABLE_KEY` (`pk_live_…`) | `STRIPE_LIVE_WEBHOOK_SECRET` |

Гра бере публічний ключ вибраного режиму з `GET /api/billing/me` (`publishableKey`), а не з того, з яким її зібрано.

#### Як запустити продакшн (справжні гроші)

**Тексти вже переписано (2026-11-24, три мови, ще не на сайті).** Вони кажуть, що почати можна безкоштовно (Базовий план), що Family — підписка з пробним періодом і що реклами немає. Ціни в тексти не вписано: їх бере сторінка цін зі Stripe.

- `website/src/locales/<lang>.json`: `hero.lead`, `hero.tryNote`, `about.ads`, `faq.cost`, `final.sub`, `catalog.galaxyDescription`; `website/src/locales/seo/<lang>.json`: `meta.*`, `ld.siteDescription`, `ld.offer`; `game/src/locales/seo/<lang>.json`: `shell.description`. JSON-LD `website/index.html` лишається `isAccessibleForFree: true` з `Offer` за 0: Базовий план справді безкоштовний.
- Умови (`terms.md`): §2 — два плани й засновники; новий **§8 «Плани, підписка й оплата»**: автопродовження, тріал і нагадування, Stripe, згода й кнопка «Замовляю з обов'язком оплати», скасування, діти й період, невдале поновлення, право на відмову (14 днів, повернення за вирахуванням використаного часу), видалення акаунта скасовує підписку, зміна ціни за 30 днів. Розділи 8–12 стали 9–13.
- Політика приватності (`privacy.md`) — повернуто прибране 2 листопада: рядок про оплату підписки (тепер і зі згодою з умовами), cookie Stripe, Stripe серед одержувачів, `pulsar-offer-v1`; у рядку Resend — рахунки й листи про оплату.
- `LEGAL_UPDATED` (`packages/platform/src/legal.ts`): terms **`2026-11-27`** — дата набрання чинності й версія умов у згоді (`terms_version`). Спершу стояло `2026-12-08` (лист батькам за 14 днів), але оплату ввімкнено 26.11, і власник вирішив 27.11: нові родини погоджуються з Умовами галочкою при оплаті, тож вони чинні одразу; усі наявні акаунти — засновники на безкоштовному Family, тому окремий лист не потрібен.
- **Юрист** має прочитати §2, §8 Умов, рядки Політики й текст згоди у формі оплати (`billing.checkout.consent*` у `game/src/locales/app/<lang>/common.json`).

1. **Активувати акаунт у Stripe** — лише власник, у Dashboard: перемкнутися з sandbox на бойовий акаунт → **Activate payments**: дані фірми (польська фірма, NIP), особа-представник з документом, банківський рахунок для виплат, опис діяльності («освітні ігри для дітей 4–10, підписка»), сайт `https://pulsarkids.com`, сторінки політики й умов. Settings → Business → **Public details**: *Public business name* `Pulsar Kids`, statement descriptor `PULSARKIDS`, адреса підтримки.
2. **Ключі:** Developers → API keys (бойовий режим) → публічний `pk_live_…` і секретний (краще обмежений `rk_live_…` з правами на Products, Prices, Coupons, Promotion codes, Customers, Checkout Sessions, Subscriptions, Invoices, Payment methods, Setup intents, Customer portal, Webhook endpoints, Payment method domains, Tax — читання/запис). Поклади секретний у `game/.env.local` як `STRIPE_LIVE_SECRET_KEY` (для скрипта), а обидва — у `../.secrets/aws/api.env` (`STRIPE_LIVE_SECRET_KEY`, `STRIPE_LIVE_PUBLISHABLE_KEY`).
3. **Каталог — лише з пісочниці, лише після апруву:** `node scripts/stripe-promote.mjs` (сухий прогін: план змін — продукти, ціни, купони, промокоди з `metadata.app = pulsar-kids`, портал) → показати власнику → після «так» `node scripts/stripe-promote.mjs --apply`. **Вебхук і домени:** `node scripts/stripe-setup.mjs --live --rotate-webhook --secret-to ../.secrets/aws/api.env` — вебхук на `https://api.pulsarkids.com/api/billing/webhook` з усіма подіями, секрет одразу в змінні сервера, домен `pulsarkids.com` для Apple Pay / Google Pay. Потім `scripts/deploy.sh prod env`.
4. **Вручну в бойовому Dashboard** — те саме, що й у тестовому (розділи вище): retention coupon у порталі, розклад повторних спроб, увімкнути листи Stripe про оплату (розділ «Листи про оплату»), Tax → Registrations (коли настане обов'язок).
   *Зроблено 2026-11-25 у бойовому акаунті `acct_1UQkcDAyzq3RxnMa`:* одна повторна спроба через 1 день, потім скасування підписки; листи про оплату — Stripe (увімкнено 2026-11-25, разом із пісочницею); Public details — назва `Pulsar Kids`, `hello@pulsarkids.com`, `/contacts/`, `/privacy/`, `/terms/`; назва акаунта `Pulsar Kids`; Radar Lite; податкова категорія — SaaS personal use. Купон утримання в порталі не потрібен: скасування в порталі вимкнене, знижку пропонує кабінет. Лишилися за власником: підтвердити телефон (SMS), Tax → Registrations, коли настане обов'язок.
5. Адмінка → «Налаштування» → картка «🔌 Stripe»: у стовпці «Продакшн» усе ✓ → **💳 Білінг → 💰 Продакшн → Зберегти**.
6. Перевірка: справжня картка на малу суму (наприклад, місячний план із промокодом −90 %), потім повернення коштів у Stripe → Payments → Refund.

#### Шлях сім'ї до оплати

1. Сайт → «Ціни» → вікно з двома планами (ціни регіону відвідувача, рік / місяць, кількість дітей) → **«Розпочати пригоду»**.
2. Перехід на вхід у кабінет батьків з диплінком: `https://pulsarkids.com/parents/parent-login?plan=family&period=year&children=3` (+ `&offer=КОД`, якщо відвідувач прийшов із промокодом).
3. Після входу (чи реєстрації) пейвол у кабінеті одразу відкриває **оплату**: зліва — платіжна адреса й картка (поля Stripe; лише картка, Apple Pay і Google Pay — без Link), справа — підсумок: план, діти, «7 днів безкоштовно», знижка першого місяця (місячний план), до сплати сьогодні, наступне списання, поле промокоду.
4. Після оплати — «Пригоду розпочато», план Family на акаунті (вебхук Stripe), квитанція Stripe на пошту після першого списання.

Хто зареєструвався в грі напряму, без вибору плану: перший вхід — нічого; з другого входу — **обов'язковий** вибір плану (Базовий або Family), вікно не закривається.

#### Диплінки й промокоди

| Параметр | Значення |
|---|---|
| `plan` | `family` (платний) або `basic` (безкоштовний — стає планом акаунта; новому акаунту, що ще не мав плану, один раз показується вікно з пропозицією спробувати Family, яке можна закрити) |
| `period` | `year` / `month` (за замовчуванням рік) |
| `children` | кількість дітей (не менше, ніж у пакеті) |
| `offer` | промокод зі Stripe |

Промокод створюється **лише в Stripe** (пісочниця, потім `stripe-promote.mjs`): Product catalog → Coupons → купон → **+ Add promotion code**. Щоб `stripe-promote.mjs` переніс код у продакшн, у нього має бути metadata `app = pulsar-kids`. Скільки разів код узято, рахує Stripe (`times_redeemed`, ліміт — `max_redemptions`). Адмінка оферів і промокодів не має (прибрано 2026-11-24).
- **Знижковий купон** (−30 %, −50 % на N місяців…) — застосовується в оплаті, видно в підсумку.
- **Купон −100 % назавжди** (`FREE_100_FOREVER`) — Family безкоштовно. Сервер одразу створює в Stripe підписку Family з цим кодом (`StripeSubscriptions.freeSubscription`): без форми оплати, без картки, без тріалу, до сплати завжди 0. Stripe погашає код, а код із `max_redemptions` після останнього використання сам робить неактивним і відмовляє («This promotion code has been used up» → у нас `offer_inactive`). Перевірено в пісочниці 2026-11-24.
- **Купон 100 % на якийсь час** — оплата через форму з карткою, до сплати 0, поки діє знижка.
- **Код із довшим тріалом** — metadata промокоду `trial_days` (наприклад, 30) замінює тріал плану.
- **Забрати Family, даний кодом:** скасувати підписку в Stripe (Customers → клієнт → підписка → Cancel). Вимкнути код — це лише заборонити нові використання.
- Недійсний чи вичерпаний код: «На жаль, ваш оффер не є активний», і оплата відкривається без знижки.
- **10 кодів «безкоштовно назавжди» власника** (пісочниця, 2026-11-24): `FREE-…` купона `FREE_100_FOREVER`, кожен на одну сім'ю, metadata `app = pulsar-kids`, `kind = owner_free_forever`. Посилання: `https://pulsarkids.com/parents/parent-login?offer=FREE-XXXXXX`. У продакшн їх переносить `stripe-promote.mjs` (там у них свій лічильник).
- **Де видно, з чим прийшла людина:** адмінка → «Акаунти»: під адресою 🎟️ код посилання (`?offer=`) і 🎫 партнерський код (`?promo=`). Обидва — metadata клієнта Stripe (`signup_offer`, `signup_promo`), їх пише вхід. У розгорнутому рядку — «Відкрити в Auth0» і «Відкрити в Stripe».

##### Промокоди партнерів — це промокоди Stripe

Посилання партнера: `https://pulsarkids.com/parents/parent-login?promo=OLENA_FREE`. Сторінка входу показує банер (`GET /api/promo?code=`); код можна ввести й у кабінеті (`POST /api/promo`). Код — звичайний промокод Stripe, а нагорода залежить від його купона:
- −100 % назавжди → `lifetime_free`: Family одразу, підписка на 0 (незалежно від платного режиму — Stripe рахує використання);
- −100 % на якийсь час → `zero_price_checkout`;
- metadata `trial_days` → `extended_trial`;
- будь-яка інша знижка → `percent_discount`.

Партнерський код записується на клієнта (`signup_promo`) і сам підставляється в оплату, якщо посилання не несе свого `?offer=`. Хто з чим прийшов, видно в адмінці «Акаунти» і в Stripe (клієнт → Metadata). Специфікація: `docs/specs/features/promo-codes.feature` (@api @stripe, @ui @stripe).

#### Керування підпискою в кабінеті

**У кабінеті** («👤 Акаунт», `BillingSection`) план — маленька картка (власник, 2026-11-25): намальований значок плану (`PlanBadge`: медаль Family, подарунок, пісочний годинник для плану, що закінчується, знак для неоплаченого, паросток для Basic — ніколи емодзі), назва й стан, під назвою — повідомлення про план (тріал, неоплачене поновлення, план закінчується), потім факти в ряд: **ціна** за період (`totalOf` з каталогу Stripe), **наступна оплата** (у тріалі — «Перша оплата»), діти, **додаткові діти** й скільки вони коштують. Кнопка «Керувати підпискою». На Базовому — підпис-заклик `billing.section.upgradeWhy` і «Перейти на Family».

**Сторінка `/parent/subscription`** (`SubscriptionPage`), заголовок з намальованою карткою (`FeatureIcon id="card"`):

- **Картка плану.** Значок плану, «Поточна підписка», назва й стан на одному рядку. **Під назвою — усі повідомлення про план**: неоплачене поновлення з «Оновити картку», «план закінчиться {дата}», що щойно змінено чи не вдалося. Факти: діти, ціна, наступне списання / безкоштовно до / діє до. **Одна дія в куті картки**: «Змінити план» (вікно `ChangePlanDialog`) або — для плану, що закінчується, — «Відновити підписку». Блоку «Що входить у план» більше немає (власник, 2026-11-25: «займає місце»).
- **Діти в плані** — місця: у зайнятому ім'я дитини, вільне — пунктиром; «Зайнято N з M», ціна додаткового місця; «＋ Додати місце» і «Прибрати місце». Прибрати: є вільне місце понад пакет — вікно прибирає саме місце (`PUT /api/billing/subscription { children }`, Stripe враховує невикористані дні); усі зайняті — вікно питає, **кого** видалити, і показує Сонячну систему, поки йде видалення. Сервер не дає прибрати місце з профілем (`409 children_in_use`). **Місце — кнопка** (власник, 2026-11-26): вільне відкриває те саме вікно нової дитини, що й «Додати дитину» в кабінеті (`ChildManager formOnly`), зайняте — вікно «Видалити профіль «…»?»: профіль видаляється назавжди (`PUT /api/state`), місце лишається вільним; спінер на кнопці «Так, видалити».
- **Спосіб оплати** — картки (`GET /api/billing/details`), і на Family, і на Базовому: перехід на Базовий картки не видаляє, а наступна оплата Family пропонує їх у полі Stripe поруч із новою (`saved_payment_method_options`: усі збережені картки, видаляти їх у формі оплати не можна; власник, 2026-11-26). На Базовому можна видалити будь-яку картку, і останню (сервер відмовляє `409 card_required` лише на Family). **На Family основну картку не видаляють** (кнопки «Видалити» в неї немає); іншу можна «Зробити основною» (`PUT /api/billing/cards`) або видалити (`DELETE`) — у вікні, де видно саму картку й сказано, що підписку далі оплачує основна. Обидві дії закривають вікно вуаллю до відповіді і кажуть результат під назвою плану. «＋ Додати картку» — `AddCardDialog`: SetupIntent, а після його підтвердження нова картка **одразу стає основною** (`PUT /api/billing/cards` — на клієнті й на підписці; несплачене продовження оплачується нею ж; власник, 2026-12-08).
- **Платіжна адреса** — адреса клієнта Stripe (її записує форма оплати): видно на сторінці, «Змінити адресу» відкриває Address Element Stripe (`AddressDialog`), `PUT /api/billing/address` пише її на клієнта Stripe (з нею рахуються наступні рахунки й податок) і в billing details усіх його карток (власник, 2026-11-26).
- **Рахунки** — останні рахунки Stripe: номер, дата, сума, статус, сторінка рахунку й PDF. Розділ є завжди, поки план — Stripe (Family чи Базовий); до першого списання — «Рахунків ще немає» (власник, 2026-11-26). Рахунки на 0 (Базовий, тріал, подарунок) не показуються.
- **«Скасувати підписку»** — тихе посилання в самому низу; той самий шлях, що «Перейти на Базовий» (див. «Скасування й знижка, щоб залишитися»).

**Що дозволяє план — рішення сервера** (`PlanAllowanceService.allowanceOf`; користуються `AccountService`, `ScreenTimeService`, `SessionController`). **Без плану і Базовий — те саме:**

| | Без плану / Базовий | Family | Подарунок |
|---|---|---|---|
| Профілів дітей | 1 | стільки, скільки місць у плані (у пакеті + докуплені) | стільки, скільки місць у підписці; додати — безкоштовно (купон 100 % діє на всю підписку) |
| Сімейні цілі (нагороди на шляху) | не ставляться | так | так |
| Екранний час | задано планом: `daily_minutes` на день (зараз 15), сеанс і перерва за замовчуванням; батьки не змінюють, «Заправити» заборонено (`403 plan_required`) | налаштовують батьки | так |

**Що рахується за час.** Без плану й на Базовому денний ліміт іде весь час, поки **відкритий акаунт дитини** (хаб, сховище, світ, покупки — де завгодно, крім гри, яка рахує себе сама): `AccountClock` в додатку дитини шле ті самі `start`/`heartbeat`, і коли хвилини вичерпано, дитина бачить ту саму спокійну сторінку відпочинку. На Family час іде **лише поки дитина справді грає** (це рядок у картці Family). Бюджет веде сервер; те, коли акаунт «відкритий», каже додаток дитини (`limits.openClock` у `GET /api/state`).

**Дітей більше, ніж місць у плані** (перехід на Базовий, підписка закінчилась, зміна власника): усі дитячі акаунти призупиняються — сервер не рахує їм час (`blocked: true` у відповідях сесії), не приймає їхніх збережень (`403 children_blocked`), а `GET /api/state` каже `limits.blocked`. Дитина бачить «Вибач, в тебе закінчилось паливо. Підійди до батьків, щоб вони перевірили.» У кабінеті — червоний блок «Дітей більше, ніж дозволяє план»: або додати план із місцями (Family; для Базового — відкриваються плани) — і все відновлюється, або позначити дітей, яких видалити, так, щоб лишилося стільки, скільки місць (кнопка «Підтвердити» активна лише тоді). Видалення дітей сервер приймає завжди.

**Перехід на Базовий** (кабінет → Керувати підпискою → «Змінити план» → Базовий, або «Скасувати підписку»): причина → що зміниться (і, якщо дітей більше однієї, хто з них іде; «Так, скасувати» активна, коли лишається одна) → знижка, щоб залишитися → скасування одразу. Позначені діти видаляються назавжди, Family закінчується в цю мить, гроші за решту періоду не повертаються.

Платний режим вимкнено — нічого не обмежено. Збереження, що **додає** дитину понад ліміт, відхиляється цілком (`403 child_limit`, у відповіді `limit`); збереження, що лише редагує чи видаляє, проходить завжди — навіть для акаунта, який мав більше дітей до появи ліміту. Цілі, надіслані акаунтом без цієї плюшки, не зберігаються (наявні лишаються), екранний час у збереженні й у відповіді `GET /api/state` підміняється планом, а лічильник гри береться з нього ж. Кабінет ті самі перевірки робить наперед: замість керування — замок з пропозицією планів (`PlanLock`), а «Додати дитину» на Базовому відкриває плани з нагадуванням, який план зараз і що дасть Family; у Family з усіма зайнятими місцями — вікно «Скільки дітей додати» → сума → оплата, після чого відкривається форма нової дитини. Це підказка; рішення — на сервері.

**Додати дитину** — два вікна. 1) Вибір, скільки дітей додати, кнопка «Додати». 2) Сума, яку треба доплатити зараз (`POST /api/billing/children/preview`: Stripe рахує пропорційно до днів, що лишилися, з податком там, де він додається зверху; у пробному періоді — 0, дітей враховано в першому списанні). Лише після «Підтвердити й сплатити» (`POST /api/billing/children`) Stripe виставляє рахунок за пропорції й одразу списує його з картки підписки (`proration_behavior=always_invoice`, `payment_behavior=error_if_incomplete`). Показана сума й момент розрахунку (`prorationDate`) повертаються з підтвердженням: якщо сума вже інша — `409 price_changed`, вікно показує її наново; відмова картки — `402 payment_failed`, і нічого не змінюється. Після успіху Stripe надсилає батькам квитанцію за доплату (листи про оплату — Stripe).

#### Назва в платіжній формі

Stripe пише в формі «By subscribing, you authorise **<назва акаунта>** to charge you…». Зараз там «- sandbox», бо так названо тестовий акаунт. Зміни: Stripe Dashboard → ⚙️ Settings → **Business** → **Public details** → *Public business name* = `Pulsar Kids` (окремо в тестовому й бойовому акаунтах).

#### Тестові картки (лише для перевірки власником; на сторінках про тестовий режим нічого не пишеться)

`4242 4242 4242 4242`, будь-яка майбутня дата, будь-який CVC; `4000 0025 0000 3155` — з 3-D Secure; `4000 0000 0000 9995` — відмова.

#### Листи про оплату (Stripe, з 2026-11-25)

Усі листи родині про оплату шле Stripe; увімкнено однаково в пісочниці й у бойовому акаунті:

- **Settings → Customer emails:** *Successful payments* (квитанція з рахунком і PDF після кожної оплати, також доплати за дітей) і *Refunds* — увімкнено. *Default language* — **English**: так отримують листи ті, чия мова Stripe не знає (українська).
- **Settings → Billing → Subscriptions and emails:** нагадування за 7 днів до кінця тріалу (тріал 7 днів — тож лист приходить на початку), картка, що закінчується, невдала оплата карткою; *Payment method updates* — **Use your own custom link** = `https://pulsarkids.com/parents/parent/subscription`: «оновити картку» в листах Stripe веде в наш кабінет українською, англійською чи польською (власник, 2026-11-25: листи можуть бути англійською, сторінки й налаштування — ні; портал Stripe не має української). «Змішаний» варіант (Legacy) більше не доступний; *Send a Stripe-hosted link … to confirm their payments* (3-D Secure) з нагадуваннями — увімкнено. Нагадування про поновлення — вимкнено.
- Повернення й спори власник бачить у Dashboard і в сповіщеннях Stripe на свою пошту.

**Картки, рахунки, план, діти й скасування лишаються в нашому кабінеті** (трьома мовами) — портал Stripe їх не замінює, бо не має української. Рахунок лишається в Stripe (номер, PDF, сторінка), у нашій базі — нічого. Наш код листів (`InvoiceService`, `BillingNoticeService`, лист «додано дітей», перемикач «🧾 Рахунки на пошту») видалено 2026-11-25.

Вебхук зареєстровано в Stripe (тестовий режим) на `https://api.pulsarkids.com/api/billing/webhook` (endpoint `we_1UfF7KBmkjXlW8dV…`, створено 2026-11-24 з усіма подіями таблиці вище). Його секрет — `STRIPE_WEBHOOK_SECRET` у `../.secrets/aws/api.env`. Новий endpoint, якщо секрет загубився: `STRIPE_SECRET_KEY=… node scripts/stripe-setup.mjs --rotate-webhook --secret-to ../.secrets/aws/api.env` — створює новий, видаляє старий, записує секрет. Для dev: `--webhook-url https://api.dev.pulsarkids.com/api/billing/webhook --secret-to ../.secrets/aws/api.dev.env`. Локально: `stripe listen --forward-to localhost:4323/api/billing/webhook`.

#### Податки

Ціни в Stripe — «податок включено» (`tax_behavior: inclusive`): сім'я платить рівно те, що бачить. **Крім США**: там ціни без податку (`exclusive`), а податок з продажів додається зверху там, де штат його вимагає (сайт пише це під ціною). Stripe Tax вмикається в Checkout **сам**, щойно в Stripe з'явиться активна податкова реєстрація (Dashboard → Tax → Registrations). До того податок не нараховується.

Коротко про правила (перевір із бухгалтером, бо оператор — польська фірма):

- **Польща:** ПДВ 23 %, якщо фірма платник ПДВ (звільнення до 200 000 зл на рік для малого бізнесу).
- **ЄС (крім Польщі), споживачі:** до 10 000 € продажів на рік в інші країни ЄС — польський ПДВ; понад це — ПДВ країни покупця через OSS. Для цього й потрібна платіжна адреса: вона доводить країну покупця.
- **Україна:** нерезидент, що продає електронні послуги фізособам, реєструється платником ПДВ (20 %), коли продажі перевищать 1 млн грн за 12 місяців.
- **США:** податок з продажів на цифрові послуги залежить від штату; обов'язок виникає після порогу в штаті (зазвичай 100 000 $ або 200 продажів на рік).
- **Канада:** GST/HST для нерезидентів після 30 000 CAD за 12 місяців.

Stripe Tax → Monitoring сам показує, де наближаються пороги.

#### Тести

- **Без Stripe** (`ApiTest`, завжди): без ключа Stripe платного режиму немає навіть з перемикачем — ні плану, ні ліміту, `billing_off`. Підпис вебхука, листи-рахунки, обидві сторони Stripe.
- **На пісочниці Stripe** (`ApiTest.paying…`, `aCodeFreeForEver…`, `aFounder…`; BDD-сценарії з тегом `@stripe`; e2e `@ui @stripe`): Basic — підписка на 0 з правилами плану, код «назавжди» погашає й рахує Stripe, засновник отримує Family. Ключ пісочниці — `STRIPE_SANDBOX_KEY`, інакше `STRIPE_SECRET_KEY` з `game/.env.local` (лише `sk_test_`/`rk_test_`). Без ключа ці тести пропускаються. Усе, що вони створили в Stripe, видаляють: акаунти — через видалення акаунта, коди вимикають, купони видаляють. Для e2e ключ дають змінною `STRIPE_SANDBOX_KEY`.
- `PlanOfTest` — розбір плану з підписок Stripe (Basic, Family, подарунок коду й засновника, завершена підписка).
- `docs/specs/features/subscription-cancel.feature` (@api @stripe, `bdd/CancelSteps`): скасування одразу з причиною в Stripe і без повернення; знижка −30 % і на місяць, і на рік, удруге — відмова. Family створюється прямо в пісочниці як тріал (без картки).
- `RulesTest.aFamilyAboutToCancelIsOffered…` — купон утримання з каталогу: лише чинний, лише для свого періоду.
- `ApiTest.aPaidInvoiceIsTakenAndMailedByStripeNotByUs` — вебхук приймає оплату й події листів, а API не шле жодного листа.
- Ручні кейси — `docs/test-cases/parents/billing.md`.

#### Історія рішень

| Дата | Рішення власника | Де в коді |
|---|---|---|
| 2026-11-26 | Знижка, щоб залишитися, — −30 % на наступну оплату (місяць і рік) | купон `RETENTION_30_ONCE`, `retention_coupon_*` продукту Family; пісочниця — зроблено, продакшн — `stripe-promote.mjs --apply` після «так» |
| 2026-11-26 | Оплата: кнопка замовлення, згода й примітка — праворуч під замовленням; «Наступне списання» прибрано; у тріалі — справжня дата першого списання, без «До сплати сьогодні 0»; поля промокоду немає — код приходить лише посиланням і показується застосованим; згода коротка (решта — в умовах, §8); після оплати одразу «Пригоду розпочато», спінер на кнопці до того | `CheckoutStep`, `Paywall.finished` |
| 2026-11-26 | Картки лишаються після переходу на Базовий; оплата показує збережені картки поруч із новою (`saved_payment_method_options`, видаляти їх у формі оплати не можна); на Базовому можна видалити будь-яку картку, і останню | `CheckoutService.checkout` / `removeCard`, `SubscriptionPage` |
| 2026-11-26 | Платіжну адресу видно й можна змінити в кабінеті (Address Element Stripe → клієнт Stripe і всі його картки) | `PUT /api/billing/address`, `PaymentDetailsService.setAddress`, `AddressDialog` |
| 2026-11-26 | Скасування й перехід на Базовий — з кінця оплаченого періоду (план червоний, «Очікує скасування», дата); «Скасувати підписку» лишає акаунт без плану й видаляє всіх дітей, «Базовий» — позначених; діти стираються назавжди в день кінця (вебхук); перед цим — вікно про дітей і «Видалити назавжди?»; причина обов'язкова | `CancellationService.cancelAtPeriodEnd` / `endedBy`, `StripeWebhookController`, `ChangePlanDialog` (`KidsToGo`, `SureToDelete`), `endingNote` |
| 2026-11-26 | Розділ «Рахунки» є завжди (порожній до першого списання) | `SubscriptionPage` |
| 2026-11-26 | Місця дітей — кнопки: вільне відкриває форму нової дитини, зайняте — видалення профілю дитини (місце лишається) | `SubscriptionPage`, `ChildManager formOnly` |
| 2026-11-26 | Очікування сервера — спінер на натиснутій кнопці, а не вуаль із лоадером поверх вікна (скасування, знижка, оплата, додати дітей, нова дитина, адреса) | `components/ui/Spinner`, `useOwnLoader`, `BusyOverlay` |
| 2026-11-25 | Скасування — одразу, без повернення за решту періоду; перед ним: причина → що зміниться → знижка (−25 % місяць / −20 % рік, раз на підписку) | `SubscriptionService.cancelNow` / `takeRetention`, `ChangePlanDialog`, купони `RETENTION_25_ONCE` / `RETENTION_20_ONCE` |
| 2026-11-25 | Рік економить не більше 20 %, круглі числа | `scripts/stripe-setup.mjs` `REGIONS`, пісочниця Stripe |
| 2026-11-25 | Сторінка підписки: «Змінити план» / «Відновити підписку» в картці плану, повідомлення під назвою, без «Що входить»; основну картку не видаляють; діти — місця | `SubscriptionPage`, `PlanBadge` |
| 2026-11-25 | Оплата з посилання (офер, «Розпочати пригоду») — без «До планів»; у замовленні — що обрано й що входить; «Пригоду розпочато» — маленьке вікно без заголовка | `Paywall`, `CheckoutStep` |
| 2026-11-24 | Ціни й валюта завжди за геолокацією, ніколи за мовою екрана; країна невідома — регіон `fallback` | `@pulsar/plans` `firstView` / `visitorRegion` |
| 2026-11-24 | «Видно прогрес: кабінет і лист щотижня» — лише Family; щотижневий лист Базовому не йде | рядки «що входить» у Stripe, `PlanAllowanceService.Allowance.progress`, `DigestService` |
| 2026-11-24 | Сторінка підписки: що входить ✓ і закресленим, чого немає; «Змінити план» — вікно | `SubscriptionPage` (`PlanIncludes`), `ChangePlanDialog` |
| 2026-11-24 | Підпис біля «Перейти на Family»: навіщо переходити | `BillingSection`, `billing.section.upgradeWhy` |
| 2026-11-24 | Офери й партнерські коди — лише промокоди Stripe; посилання `?offer=` / `?promo=` проходить вхід чи реєстрацію і застосовує код у пейволі; в адмінці немає створення оферів і кодів; в «Акаунтах» видно офер і промокод, кнопки Auth0 і Stripe | `core/app/offer.ts`, `PaywallGate`, `PromoCodeService.signedIn`, `AccountsPage` (`ConsoleLinks`), `core/account/Consoles` |
| 2026-11-24 | 10 кодів «безкоштовно назавжди» (`FREE-…`, одна сім'я кожен); використання рахує Stripe | купон `FREE_100_FOREVER`, `freeSubscription` |
| 2026-11-24 | «VIP» прибрано звідусіль; «довічного» подарунка в базі більше немає | — |
| 2026-11-24 | У нашій базі нічого про плани й оплати — лише id клієнта Stripe; Basic — підписка на 0; засновники — Family з `FOUNDER_100_FOREVER` | `SubscriptionService`, `schema.sql` |
| 2026-11-24 | Листи про оплати лишаються нашими (у Stripe немає української), без збереження стану | — (скасовано 2026-11-25) |
| 2026-11-25 | Усі листи про оплату — Stripe; українські родини отримують англійські; наш код листів видалено | Stripe Dashboard → Customer emails, Subscriptions and emails; `StripeWebhookController` |
| 2026-11-24 | Два Stripe: пісочниця й продакшн; зміни — лише в пісочниці, у продакшн — `stripe-promote.mjs` після апруву | `scripts/stripe-promote.mjs`, скіл `stripe-changes` |

#### Що лишилось у базі
Нічого про оплати. 2026-11-24 старі таблиці перейменували на `old_wk_*` і залишили до перевірки; **2026-11-26 їх видалено** (власник: «усе старе, що не потрібно, повидаляй»):
- перевірка перед видаленням (лише читання, продакшн): подарунків, підписок, партнерських кодів і «довічних» акаунтів у старих даних не було; був один старий рядок акаунта (його клієнт Stripe уже в `wk_parents.stripe_customer_test`) і дві копії тестових рахунків пісочниці — вони є в Stripe;
- копія того, що видалено, лежить на сервері: `/var/backups/pulsar/before-old-billing-drop-2026-11-26.sql.gz` і `…-columns.csv.gz` (лише root);
- з продакшн-бази видалено `old_wk_billing_accounts`, `old_wk_billing_invoices`, `old_wk_offers`, `old_wk_promo_codes`, `old_wk_promo_redemptions` і колонки `wk_parents.promo_id`, `lifetime_vip`, `vip_promo_id`; у dev-базі їх уже не було;
- `schema.sql` тепер сам видаляє ці таблиці (під обома назвами) і колонки, де вони ще є (локальна база розробника).

У базі про оплату — лише id клієнта Stripe (`wk_parents.stripe_customer_test` / `_live`) і перемикачі `paid_mode`, `paid_since`, `stripe_mode` у `wk_settings`.

#### BLIK і налаштування Stripe як код (питання власника, 2026-11-26)

- **BLIK для підписки** у Stripe є з 2026-04-22, але лише як прев'ю: потрібно, щоб Stripe увімкнув його для акаунта (запит у підтримку), версія API `2026-04-22.preview`, лише PLN і до 2000 PLN за списання (мандат BLIK «Model O»). Наш Checkout зараз — лише картка (`payment_method_types=card`). Щоб додати BLIK: запит у підтримку Stripe → `blik` у `payment_method_types` сесії для регіону PL з `payment_method_options.blik.mandate_options` → перевірка в пісочниці → продакшн через `stripe-promote.mjs`. Не зроблено — чекає рішення власника.
- **Налаштування Stripe в коді.** Каталог (продукти, ціни, купони, тексти) уже живе в коді: `scripts/stripe-setup.mjs` — сід пісочниці, `scripts/stripe-promote.mjs` — перенесення в продакшн за планом. Поза кодом лишається лише те, чого API Stripe не дає (розділ «Налаштування, якого немає в API»). Terraform-провайдер Stripe є лише неофіційний (спільнота); переносити на нього — окреме рішення власника.

#### Ще не зроблено

- **Юридичне перед запуском:** тексти переписано, але юрист їх ще не читав. Лист батькам (і засновникам) про нові Умови — щонайменше за 14 днів до `LEGAL_UPDATED.terms`.
- **Ручні налаштування Dashboard** (вище): розклад повторних спроб, листи Stripe про оплату (розділ «Листи про оплату»), Public business name. Окремо для sandbox і для live.
- **Dev-середовище:** власний вебхук на `api.dev.pulsarkids.com` (команда вище) і ключі в `api.dev.env`.
- **Продакшн-Stripe:** власник активує live-акаунт і кладе ключі `STRIPE_LIVE_SECRET_KEY` / `STRIPE_LIVE_PUBLISHABLE_KEY` (у `../.secrets/aws/api.env` і `game/.env.local`); далі `stripe-promote.mjs` (сухий прогін → апрув → `--apply`) і вебхук (`stripe-setup.mjs --live --rotate-webhook`), див. «Як запустити продакшн».


## 📄 docs/architecture/api-code-implementation/external-services.md

### Pulsar Kids: зовнішні сервіси та інтеграції

Станом на 2026-10-12.

#### Огляд

Pulsar Kids (кодова назва WonderKids) працює на одинадцяти зовнішніх сервісах: п’ять обслуговують застосунок у продакшні, чотири тримають домен і пошту `@pulsarkids.com` (Name.com, Vercel DNS, ImprovMX, Gmail), два (GitHub і Meta Marketing API) потрібні лише для деплою та реклами. Google Search Console підтверджений для домену, але на роботу застосунку не впливає.

Система складається з трьох частин:

- **Фронтенд гри** — Vite + React 18 + TypeScript (`game/src`). **Публічний сайт** — окремий проєкт зі статичними сторінками (`website`), свій Vercel-проєкт на кореневому домені.
- **API** — окремий сервіс на Java (Spring Boot, Spring Data JPA + Hibernate) у `api`; на Vercel це власний проєкт, зібраний у контейнерний образ (`Dockerfile.vercel`) — одна функція на весь API, тож ліміту на кількість ендпоінтів немає. Локально його запускає `scripts/dev.sh` на порту 4323, гра передає на нього свій `/api`.
- **Допоміжні скрипти** — окремий репозиторій `scripts/` (запуск, деплой, реклама в Meta).

Один деплой обслуговує чотири «обличчя» за іменем хоста: `pulsarkids.com` (посадкова), `pulsarkids.com/play` (дитячий хаб), `pulsarkids.com/parents` (кабінет батьків та адмінка) і localhost / `*.vercel.app` (усе разом).

Браузер ніколи не звертається до Neon, Google Cloud TTS чи Resend напряму — лише через `/api`. Напряму з браузера йдуть тільки Auth0 (вхід) і Vercel Analytics; шрифти — власні файли (`@pulsar/ui/fonts.css`), до Google Fonts ніхто не звертається.

```mermaid
flowchart TD
  Meta["Meta Ads: реклама"] -- трафік --> Browser
  Browser["Браузер<br/>pulsarkids.com: посадкова<br/>pulsarkids.com/play: дитячий хаб<br/>pulsarkids.com/parents: кабінет батьків, адмінка"]
  Browser --> Auth0["Auth0: вхід батьків"]
  Browser -- HTTPS --> Vercel
  GitHub["GitHub: пуш у main"] -- деплой --> Vercel
  subgraph Vercel
    Site["Проєкт «сайт»<br/>статичні сторінки, website"]
    Static["Проєкт «гра»: статика<br/>фронтенд React, game"]
    API["Проєкт «API»: api.pulsarkids.com<br/>Java, api"]
    Analytics["Web Analytics<br/>анонімні перегляди"]
  end
  API --> Neon["Neon PostgreSQL<br/>акаунти, прогрес, екранний час,<br/>кеш озвучення, листи"]
  API --> TTS["Google Cloud TTS<br/>голос трьома мовами,<br/>фрази кешуються в базі"]
  API --> Resend["Resend<br/>листи з форми на пошту власника,<br/>з фото й відео"]
  Sender["Лист на hello@pulsarkids.com"] --> ImprovMX["ImprovMX<br/>приймає пошту домену"]
  ImprovMX -- пересилає --> Gmail["Gmail власника"]
  Resend -- доставляє --> Gmail
```

Стрілки показують, хто до кого звертається: браузер бачить лише Vercel і Auth0, а решта сервісів схована за API.

#### Зведена таблиця

| Сервіс | Категорія | Для чого | Де підключено | Обов'язковий |
| --- | --- | --- | --- | --- |
| Vercel | Хостинг, API-контейнер, домени | Віддає фронтенд, запускає образ API, тримає домени й редиректи | `app/*/vercel.json`, `api/Dockerfile.vercel` | Так |
| Vercel Web Analytics | Аналітика | Анонімні перегляди сторінок без cookies | `game/src/main.tsx`, `website/index.html` | Ні |
| Neon (PostgreSQL) | База даних | Акаунти, прогрес дітей, екранний час, кеш озвучення, листи | `AccountService` (`api/…/service`) | Так |
| Auth0 | Автентифікація | Вхід батьків (пошта + пароль або Google) | `src/pages/auth/Auth0Login.tsx`, `Auth0.java` | Ні: без нього вхід лише за адресою пошти |
| Google Cloud Text-to-Speech | Озвучення | Природний голос українською, англійською та польською | `TtsController`, `Tts.java` | Ні: запасний варіант — голос браузера |
| Resend | Пошта | Пересилає листи з форми «Написати листа» власнику, з вкладеннями | `Mail.java`, `FeedbackController` | Ні: без нього текст зберігається, файли губляться |
| GitHub | Код і запуск деплою | Два репозиторії; пуш у `main` запускає деплой на Vercel | `scripts/deploy.sh`, `scripts/autopush.sh` | Так |
| Meta Marketing API | Реклама | Кампанії у Facebook та Instagram | `scripts/ads/meta-ads.mjs` | Ні |
| Name.com | Реєстратор домену | Реєстрація `pulsarkids.com` (з 2026-10-07, до 2027-10-07) | Поза кодом | Так |
| Vercel DNS | DNS | Усі записи домену: сайт, пошта, Auth0, Resend | Поза кодом (панель Vercel → Domains) | Так |
| ImprovMX | Вхідна пошта | Приймає листи на `@pulsarkids.com` (зокрема `hello@`) і пересилає їх далі | Поза кодом (MX-записи домену) | Так, для `hello@` |
| Gmail | Поштова скринька | Сюди приходять переслані листи та листи з форми; звідси власник відповідає | Поза кодом; адреса в `FEEDBACK_TO` | Так, для пошти |
| Google Search Console | SEO | Підтвердження володіння доменом для статистики пошуку | Поза кодом (TXT-запис домену) | Ні |

Поза цим переліком, бо це не зовнішні сервіси: локальний PostgreSQL 16 у Docker (`docker-compose.yml`, порт 54329) для розробки, Web Speech API і Web Audio браузера, а також статичні дані, взяті один раз (портрети з Wikimedia Commons, берегові лінії Natural Earth).

#### Сервіси детально

##### Vercel: хостинг, API та домени

Vercel — єдина платформа, де виконується застосунок. Проєктів три, з одного репозиторію: **сайт** (Root Directory `site`, кореневий домен), **гра** (Root Directory `game`, хости `play.` і `parents.`) — статика фронтенду — і **API** (Root Directory `backend`, хост `api.`) — Java-сервіс у контейнері.

- **Що робить.** Після пушу в `main` збирає той проєкт, чия тека (або спільні `packages/`) змінилась — це `ignoreCommand` у його `vercel.json`; віддає `dist/`, запускає функції API, зберігає продакшн-змінні середовища (усі — у проєкті гри; сайту вони не потрібні).
- **Маршрутизація.** `game/vercel.json` переписує всі шляхи, крім `/api/`, на оболонку застосунку. `site/vercel.json` відправляє шляхи гри, відкриті на кореневому домені (`/login`, `/parent`, `/admin`…), на їхній портал. Старі хости `*.wonderkids.yluch.app` отримують редирект 308 на `pulsarkids.com`.
- **Мова посадкової.** Сторінка збирається трьома мовами: `/` (українська), `/en/`, `/pl/`. Куди відправити відвідувача з `/`, вирішують редиректи у `site/vercel.json`: спершу його вибір (cookie `pk_lang`), потім країна (заголовок `x-vercel-ip-country`), потім мова браузера (`accept-language`); пошукові роботи й попередній перегляд посилань не перенаправляються.
- **Країна відвідувача.** Vercel додає до кожного запиту заголовок `x-vercel-ip-country`. `GET /api/health` повертає його як `country`, і застосунок пропонує мову цієї країни тому, хто ще не обрав свою. Поза Vercel значення `null`.
- **Індексація.** Особисті шляхи (`/play/*`, `/parent`, `/admin`, `/world`, `/vault`, `/who`) отримують заголовок `X-Robots-Tag: noindex`.
- **Обмеження.** Весь API — одна функція (контейнер), тож ліміт Hobby у 12 функцій його не стосується. Контейнер засинає за кілька хвилин без запитів, перший запит після цього повільніший. Запит приймає до 4,5 МБ, тому форма листів ріже файли на шматки по 1,5 МБ.
- **Домени.** `scripts/setup-vercel-domains.sh` додає `play.` і `parents.` через Vercel CLI.
- **Перевірка.** `curl https://api.pulsarkids.com/api/health` (API — окремий деплой; `play.` і `parents.` передають свій `/api` на нього, на кореневому домені його немає) повертає `{ ok: true, country: "UA" }`.

##### Vercel Web Analytics

Рахує анонімні перегляди сторінок без cookies; цифри дивитися в панелі Vercel → проєкт → Analytics.

- **У застосунку.** `src/main.tsx` викликає `inject()` з `@vercel/analytics` і перед відправкою відрізає рядок запиту, бо в ньому може бути код входу Auth0.
- **На сайті.** `website/index.html` сама підключає `/_vercel/insights/script.js`; аналітику треба ввімкнути в кожному з двох Vercel-проєктів.
- **Джерела реєстрацій** рахуються не тут: мітки `utm_*` зберігаються в `wk_parents.signup_*` і показуються в `/admin/reports` («Звіти → Джерела»).

##### Neon: керований PostgreSQL

Neon зберігає весь стан продукту; у браузері лишається лише сесія входу (`wonderkids-auth-v1` у localStorage).

- **Підключення.** `AccountService` (`api/…/service`) — а саме `DataSourceConfig` — тримає пул HikariCP (до 5 з'єднань) через pooler-адресу з `DATABASE_URL`; TLS вмикається автоматично для адрес `neon.tech`.
- **Схема.** 13 таблиць `wk_*`, створюються ідемпотентно в `ensureSchema`; міграцій немає, зміна колонки — явний `ALTER TABLE` у тому ж блоці.
- **Що зберігає.** Акаунти й діти (`wk_parents`, `wk_children`, `wk_child_*`, `wk_milestones`), екранний час (`wk_screen_time`), ключі та кеш озвучення (`wk_tts_keys`, `wk_tts_cache`), листи з сайту на шляху до пошти власника (`wk_feedback`, `wk_feedback_parts`).
- **Локально.** Без `DATABASE_URL` API йде в Docker-базу на порту 54329. Зараз `.env.local` вказує на продакшн-базу Neon.

##### Auth0: вхід батьків

Auth0 лише підтверджує, що людина володіє поштовою скринькою; сесію застосунку видає власний API.

- **Потік.** `Auth0Login.tsx` одразу відправляє на Universal Login, після повернення на `/parent-login` міняє ID-токен Auth0 на наш JWT через `POST /api/auth/login { idToken }`.
- **Перевірка на сервері.** `Auth0.java` бере ключі з `https://<домен>/.well-known/jwks.json` і перевіряє підпис RS256, видавця й аудиторію; адреса має бути `email_verified`.
- **Домен.** У продакшні це `auth.pulsarkids.com` — власний домен окремого тенанта Pulsar Kids. Токени видаються під цим ім'ям, тому в змінній має стояти саме він, а не `*.auth0.com`.
- **Вихід і пароль.** Вихід закриває і сесію Auth0 (`/v2/logout`); скидання пароля йде на `/dbconnections/change_password`.
- **Налаштування в панелі Auth0.** Кожен origin потребує `<origin>/parent-login` у Allowed Callback URLs, а `https://pulsarkids.com/play/login` — в Allowed Logout URLs.
- **Без Auth0.** Якщо змінні не задані, батьки входять лише за адресою пошти. Діти завжди входять за нікнеймом і PIN, без Auth0.
- **Видалення користувачів (Management API).** Коли акаунт видаляють, API знаходить користувачів Auth0 за адресою й видаляє їх (`core/account/auth0/Auth0Users.java`). Для цього є окремий M2M-застосунок «Pulsar Kids API (delete users)» з правами `read:users`, `delete:users` (`scripts/auth0/mgmt-app.sh`) і змінні `AUTH0_MGMT_DOMAIN` (сам тенант `*.auth0.com`, бо власний домен Management API не обслуговує), `AUTH0_MGMT_CLIENT_ID`, `AUTH0_MGMT_CLIENT_SECRET`. Без них крок Auth0 у майстрі видалення «⚪ не налаштовано», і користувача видаляють вручну в панелі Auth0. Докладно — [`../account-erasure.md`](../account-erasure.md).

##### Google Cloud Text-to-Speech

Дає природний голос для завдань, підказок і фактів трьома мовами: `uk-UA-Chirp3-HD-Kore` (за замовчуванням; до жовтня 2026 — `uk-UA-Wavenet-A`), `en-US-Wavenet-F`, `pl-PL-Wavenet-A`. Перелік голосів — `VOICES` у `Tts.java`; нова мова — це новий рядок там.

- **Вибір голосу.** Клієнт передає мову фрази (`lang`: `uk`, `en`, `pl`). Голос, заданий разом із ключем акаунта, береться лише тоді, коли він тієї самої мови; інакше — голос мови зі списку (`voiceFor`).
- **Проксі.** Браузер викликає `POST /api/tts`, сервер звертається до `texttospeech.googleapis.com/v1/text:synthesize` і повертає MP3 у base64. Ключ Google ніколи не потрапляє в браузер.
- **Кеш.** Кожна фраза зберігається в `wk_tts_cache` за хешем «голос + швидкість + текст», тож оплачується один раз. Межа — 400 символів на фразу.
- **Ключі.** Не в змінних середовища, а в таблиці `wk_tts_keys`, зашифровані AES-GCM (`Secrets.java`). Додаються в `/admin/settings/speech`: один глобальний або окремий на акаунт; `wk_parents.tts_off` вимикає акаунт.
- **Запасний варіант.** Якщо хмара мовчить 3,5 с, немає мережі чи ключ відхилено, говорить Web Speech API браузера.

##### Resend: пошта

Пересилає листи з форми «Написати листа» на скриньку власника (шаблон Brevo `site-letter`, Reply-To — автор листа).

- **Виклик.** `Mail.java` → `POST https://api.resend.com/emails`, тайм-аут 60 с, вкладення в base64.
- **Файли.** Фото й відео ніде не зберігаються: шматки чекають у `wk_feedback_parts`, після відправки листа видаляються, невідправлені чистяться за добу.
- **Відправник.** Домен відправника має бути підтверджений у Resend; до того працює лише `onboarding@resend.dev` і лише на адресу власника акаунта Resend. DNS-записи Resend для `pulsarkids.com` уже додані (MX `send`, DKIM `resend._domainkey`); статус підтвердження видно в панелі Resend → Domains.
- **Куди приходить.** На `FEEDBACK_TO` — напряму, не через `hello@` і не через ImprovMX.
- **Без Resend.** Текст листа зберігається в `wk_feedback`, але нічого не надсилається і вкладення втрачаються.

##### Шрифти (власні файли)

Baloo 2, Fredoka, Handjet і Press Start 2P більше не вантажаться з Google Fonts: з 2026-10-12 це файли з пакетів Fontsource (ліцензія SIL OFL), які збираються разом із сайтом і грою — `pulsar-kids-ui/src/styles/fonts.css` (спільні два) і `game/src/styles/theme-fonts.css` (шрифти теми «Світ блоків»). Причина юридична: запит до Google Fonts передає Google IP-адресу відвідувача — і дитини — без згоди. Зовнішнім сервісом шрифти вже не є.

##### GitHub

Зберігає код і запускає деплой: пуш у `main` репозиторію `yuriiluchyshyn/wonderkids` підхоплює Vercel.

- **Репозиторії.** `wonderkids` (папка `app/`) і `wonderkids-scripts` (папка `scripts/`). Коренева папка `WonderKids/` не є репозиторієм.
- **Скрипти.** `deploy.sh` питає, що деплоїти (сайт, гру чи все), проганяє тести й збірку вибраного, комітить лише його теку і пушить `app/`; `autopush.sh` — обидва репозиторії цілком. Обидва пушать прямо в `main`.
- **CI.** GitHub Actions немає; єдина перевірка перед деплоєм — локальні тести й `npm run build` у `deploy.sh`.

##### Meta Marketing API

Створює і веде рекламу у Facebook та Instagram; до застосунку не підключений, працює лише з командного рядка.

- **Скрипт.** `scripts/ads/meta-ads.mjs` звертається до `graph.facebook.com` (версія `v26.0` за замовчуванням). Команди: `check`, `search`, `plan`, `create`, `launch`, `pause`, `stats`.
- **Кампанії.** Описані в `ads/campaigns.json`; усе створюється на паузі, гроші списуються лише після `launch`.
- **Зв'язок із застосунком.** Оголошення ведуть на `pulsarkids.com` з мітками `utm_*`; застосунок зберігає їх при створенні акаунта. Пікселя Meta на сайті немає.

##### Пошта домену: ImprovMX і Gmail (`hello@pulsarkids.com`)

Окремої поштової скриньки `hello@pulsarkids.com` не існує: це адреса-псевдонім, листи на яку ImprovMX пересилає в особистий Gmail власника. У коді й змінних середовища цієї адреси немає — усе налаштовано в DNS і в панелях сервісів, тому нижче розділено перевірене і припущення.

Перевірено за DNS-записами домену (2026-10-08):

- **Вхідна пошта.** MX-записи `pulsarkids.com` вказують на `mx1.improvmx.com` (пріоритет 10) і `mx2.improvmx.com` (20). ImprovMX — сервіс пересилання: він не зберігає листи, а передає їх на іншу адресу.
- **SPF.** `v=spf1 include:spf.improvmx.com include:_spf.google.com ~all` — від імені домену дозволено надсилати ImprovMX і серверам Google.
- **DMARC і DKIM Google.** Запису `_dmarc.pulsarkids.com` немає, DKIM-ключа Google для домену теж.

Припущення, які видно лише в панелях (підтвердити в акаунтах):

- **Куди пересилається `hello@`.** Правило задано в панелі ImprovMX (improvmx.com → домен `pulsarkids.com` → Aliases): або окремий псевдонім `hello`, або загальний `*`. Найімовірніше, ціль — той самий Gmail, що стоїть у `FEEDBACK_TO`.
- **Відповіді з `hello@`.** `_spf.google.com` у SPF вказує, що відповіді надсилаються з Gmail через «Надсилати листи як» (Gmail → Налаштування → Облікові записи). Чи це налаштовано і через який SMTP — видно тільки в Gmail.
- **Акаунт ImprovMX.** На яку адресу зареєстрований і який тариф — у коді не записано.

Як пошта проходить:

1. Хтось пише на `hello@pulsarkids.com`.
2. DNS віддає MX-записи ImprovMX, лист приходить туди.
3. ImprovMX пересилає лист у Gmail власника.
4. Власник відповідає з Gmail.

Це окремий шлях від форми «Написати листа»: листи з форми надсилає Resend напряму на `FEEDBACK_TO`, без ImprovMX.

##### Домен і DNS: Name.com та Vercel DNS

Домен `pulsarkids.com` зареєстрований у Name.com 2026-10-07 на рік, а його DNS веде Vercel (`ns1.vercel-dns.com`, `ns2.vercel-dns.com`). Так виглядає домен, куплений через Vercel, — тоді він керується й оплачується в панелі Vercel → Domains; це варто підтвердити там.

Усі записи живуть в одній зоні **AWS Route 53** (`Z0968984125QT640LUNFP`, акаунт PulsarKids; з Vercel DNS перенесено, у Vercel лишилась хіба реєстрація домену — реєстратор Name.com). Опис записів — `infra/environments/prod/generated.tf`; пошта — `docs/architecture/emails.md`.

| Запис | Значення | Для якого сервісу |
| --- | --- | --- |
| A кореня, `www`, `api`, `parents`, `*.dev` | сервер EC2 `pulsarkids-1` | Сайт, гра, API |
| MX `@` | `mx1.improvmx.com`, `mx2.improvmx.com` | ImprovMX: вхідна пошта |
| TXT `@` (SPF) | `include:spf.improvmx.com include:_spf.google.com` | ImprovMX і Gmail |
| TXT `@` | `google-site-verification=…` | Google Search Console |
| TXT `@` | `anthropic-domain-verification-9khywh=…` | Claude (Team): підтвердження домену організації, додано 2026-12-07 |
| TXT `@` | `brevo-code:…` | Brevo: підтвердження домену |
| CNAME `auth` | `…edge.tenants.us.auth0.com` | Auth0: власний домен входу |
| MX `send` | `feedback-smtp.eu-west-1.amazonses.com` | Resend: зворотна адреса (працює поверх Amazon SES) |
| TXT `resend._domainkey` | DKIM-ключ | Resend: підпис листів |

##### Google Search Console

TXT-запис `google-site-verification` підтверджує володіння доменом у Google. Він потрібен для Search Console (статистика пошуку, подання `sitemap.xml`, яку створює `website/build/seo.ts`). Коду, що звертається до Google, для цього немає.

#### Ключові потоки

##### Вхід батьків

1. Браузер на `pulsarkids.com/parents` переходить на Auth0 Universal Login (`auth.pulsarkids.com`).
2. Auth0 повертає на `/parent-login` з ID-токеном.
3. `POST /api/auth/login` перевіряє токен за ключами JWKS і шукає акаунт у Neon за `email_key`.
4. API видає власний JWT (30 днів за замовчуванням); далі Auth0 не бере участі.

##### Гра дитини

1. Дитина входить на `pulsarkids.com/play` за нікнеймом і PIN (`POST /api/auth/child-login`).
2. `GET /api/state` завантажує стан із Neon; зміни зберігаються через `PUT /api/state` із затримкою 700 мс.
3. Під час гри `PUT /api/v1/session/heartbeat` кожні 30 с списує екранний час; бюджет веде сервер.

##### Озвучення фрази

1. Клієнт надсилає `POST /api/tts { text, lang? }`.
2. API визначає ключ акаунта (`getTtsConfig`), обирає голос за мовою фрази і шукає фразу в `wk_tts_cache`.
3. Якщо фрази немає, API синтезує її в Google Cloud TTS і кладе в кеш.
4. Відповідь 404 `tts_disabled`, помилка або затримка понад 3,5 с перемикають клієнт на голос браузера.

##### Лист із сайту

1. Форма на посадковій надсилає текст (`POST /api/site/letters`) і файли шматками по 1,5 МБ (`PUT /api/site/letters`).
2. Текст лягає в `wk_feedback`, шматки — у `wk_feedback_parts`.
3. Крок `finish` збирає лист, надсилає його через Brevo (шаблон `site-letter`) на `FEEDBACK_TO` і видаляє шматки.
4. Власник відповідає просто зі своєї скриньки: Reply-To листа — автор. Сторінки `/admin/feedback` немає з 2026-12-08.

##### Деплой

1. `./scripts/deploy.sh` питає, що деплоїти, запускає тести й `npm run build` вибраного проєкту, комітить його теку і пушить `app/` у GitHub.
2. Vercel підхоплює коміт у `main`; кожен із двох проєктів (сайт, гра) збирається, лише якщо змінилась його тека або спільні пакети.
3. Під час збірки сайту `website/build/pages.ts` робить із шаблону `website/index.html` три сторінки (`/`, `/en/`, `/pl/`), а `website/build/seo.ts` створює `robots.txt` та `sitemap.xml` з посиланнями `hreflang` на всі мови.

#### Конфігурація та секрети

Продакшн-значення зберігаються в налаштуваннях проєкту Vercel, локальні — у `app/.env.local` (не в git); зразок у `app/.env.example`. Нижче лише назви змінних.

| Змінна | Сервіс | Призначення | Секрет |
| --- | --- | --- | --- |
| `DATABASE_URL` | Neon | Рядок підключення (pooler, `sslmode=require`) | Так |
| `DATABASE_URL_UNPOOLED` | Neon | Пряме підключення; є в `.env.local`, код його не читає | Так |
| `PGSSL`, `PGSSL_INSECURE` | PostgreSQL | Примусовий TLS / без перевірки сертифіката | Ні |
| `JWT_SECRET`, `JWT_EXPIRES_IN` | Власний API | Підпис і термін дії сесійних токенів | Так / ні |
| `ADMIN_KEY` | Власний API | Спільний ключ адмінки (заголовок `x-admin-key`, від 8 символів) | Так |
| `SECRETS_KEY` | Google Cloud TTS | Шифрує ключі Google в базі; без неї береться `JWT_SECRET` | Так |
| `GOOGLE_TTS_ENDPOINT` | Google Cloud TTS | Підміна адреси API для тестів | Ні |
| `VITE_AUTH0_DOMAIN`, `VITE_AUTH0_CLIENT_ID` | Auth0 | Домен тенанта та id застосунку; потрібні і під час збірки, і в API | Ні (публічні) |
| `AUTH0_MGMT_DOMAIN`, `AUTH0_MGMT_CLIENT_ID`, `AUTH0_MGMT_CLIENT_SECRET` | Auth0 Management API | Видалення користувачів Auth0 разом з акаунтом | Так (секрет) |
| `RESEND_API_KEY` | Resend | Ключ API | Так |
| `FEEDBACK_TO`, `FEEDBACK_FROM` | Resend | Скринька власника та адреса відправника | Ні |
| `RESEND_ENDPOINT` | Resend | Підміна адреси API для тестів | Ні |
| `VITE_SITE_URL`, `VITE_API_URL` (гра); `VITE_SITE_URL`, `VITE_PLAY_URL`, `VITE_PARENTS_URL` (сайт) | Vercel / домени | Кореневий домен для SEO, зовнішня адреса API; адреси порталів гри, якщо вони не піддомени сайту | Ні |
| `VERCEL_TOKEN` | Vercel CLI | Необов'язковий токен для `setup-vercel-domains.sh` | Так |
| `META_ACCESS_TOKEN` | Meta | Токен System User (`ads_management`, `ads_read`, `pages_read_engagement`) | Так |
| `META_AD_ACCOUNT_ID`, `META_PAGE_ID`, `META_API_VERSION` | Meta | Рекламний акаунт, сторінка, версія API | Ні |

Змінні Meta лежать окремо, у `scripts/ads/.env`. Ключі Google Cloud TTS у змінних середовища не зберігаються — вони в таблиці `wk_tts_keys`.

#### Зауваги та ризики

Найбільший ризик — локальна розробка пише в продакшн-базу: `app/.env.local` вказує на Neon.

| Сервіс | Заувага | Наслідок |
| --- | --- | --- |
| Neon | `.env.local` вказує на продакшн-базу | Тестові входи й експерименти зі схемою змінюють реальні дані |
| Neon | Міграцій немає, схема створюється в `ensureSchema` | Зміну колонки легко забути; відкоту немає |
| Vercel | API — контейнер, що засинає без запитів | Перший запит після простою чекає на старт JVM (секунда-дві) |
| Vercel | Єдина платформа для фронтенду й API | Збій Vercel зупиняє весь продукт |
| Google Cloud TTS | `SECRETS_KEY` за замовчуванням дорівнює `JWT_SECRET` | Зміна `JWT_SECRET` робить збережені ключі Google нечитабельними |
| Власний API | Без `JWT_SECRET` код бере `dev-only-change-me` | Якщо змінна зникне з Vercel, токени можна підробити |
| Власний API | Адмінка захищена одним спільним `ADMIN_KEY` | Немає окремих адмінів і журналу дій; витік ключа відкриває всі акаунти |
| Resend | Вкладення існують лише в листі | Невдала відправка означає втрату фото й відео через добу |
| Resend | DNS-записи Resend для домену вже є (`send`, `resend._domainkey`), але `.env.local` досі тримає тимчасового відправника | Якщо домен у Resend підтверджено, рядок `FEEDBACK_FROM` можна прибрати локально й у Vercel — листи підуть з `feedback@pulsarkids.com` |
| ImprovMX | Уся вхідна пошта домену залежить від одного сервісу пересилання | Збій або ліміт тарифу ImprovMX означає, що листи на `hello@` не доходять; копії ніде немає |
| ImprovMX / Gmail | Адреса `hello@` і правило пересилання ніде в проєкті не записані | Налаштування існує лише в панелях; після втрати доступу його не відновити з коду |
| Пошта домену | Немає запису DMARC | Листи від `@pulsarkids.com` легше підробити, а Gmail і Outlook частіше кладуть їх у спам |
| Name.com / Vercel | Домен зареєстровано на один рік, до 2027-10-07 | Без автоподовження зупиняються сайт, вхід через Auth0 і вся пошта |
| Auth0 | CLI за замовчуванням дивиться на інший тенант (TinyKits) | Команду без `--tenant` буде виконано не в тому тенанті |
| GitHub | Скрипти пушать прямо в `main`, CI немає | Тести й `check:content` перед деплоєм не запускаються |
| Vercel | Вибір мови залежить від заголовка `x-vercel-ip-country` і редиректів у `vercel.json` | Поза Vercel (локально, інший хостинг) країна невідома — лишається мова браузера |
| Моніторинг | Сервісу збору помилок немає | Помилки видно лише в журналах функцій Vercel |

Застаріла згадка, яку варто виправити: `README.md` досі описує застосунок як «zero-backend, LocalStorage».


# Архітектура: гра — код


## 📄 docs/architecture/game-code-implementation/browser-support.md

### Браузери, пристрої й анімація: що підтримуємо і чого не робимо

Станом на 2026-10-16.

Цей документ — правила для всього, що рухається або накладається на екрані гри (`game/`).
Його треба прочитати перед тим, як додавати анімацію, оверлей, фон чи ефект. Причина появи:
на iOS гра працювала гладко, а на Android (передусім Samsung) блимав фон, «мінялися місцями»
шари, після закриття модалки мерехтіння не зникало, частинки свята з’являлися ривками.
Усе це — наслідок кількох прийомів, які Safari пробачає, а Chromium на Android — ні.

Правила нижче виведені з того, як працюють рушії; на живому Samsung їх ще треба підтвердити
(див. «Як перевіряти»).

#### 1. Що підтримуємо

| Платформа | Браузер | Рушій | Мінімум | Примітка |
|---|---|---|---|---|
| iOS / iPadOS | Safari, а також Chrome, Firefox, Edge | WebKit (усі браузери на iOS — це WebKit) | iOS 16.4 | еталон «працює добре» |
| iOS | вбудовані браузери Instagram, Facebook, Telegram | WKWebView | iOS 16.4 | сюди веде реклама Meta |
| Android | Chrome | Blink | Chrome 111 | головний браузер Android |
| Android | **Samsung Internet** | Blink (відстає від Chrome на 2–6 місяців) | 22 (Chromium 111) | типовий браузер на Galaxy; оновлюється через Galaxy Store окремо від Chrome |
| Android | вбудовані браузери Instagram, Facebook, Telegram, Viber | Android System WebView | WebView 111 | версія = версія WebView у системі, не застосунку |
| Android | Firefox | Gecko | 113 | мала частка; перевіряємо, що не ламається |
| Android | Edge, Opera, Brave | Blink | Chromium 111 | поводяться як Chrome |
| Комп’ютер | Chrome, Edge, Safari, Firefox | — | Chrome 111, Safari 16.4, Firefox 113 | кабінет батьків і адмінка |

**Чому саме 111 / 16.4.** Стилі гри тримаються на `color-mix()` (понад 130 місць), `:has()`,
`dvh`, контейнерних одиницях `cqw` та окремих властивостях `translate` / `rotate` / `scale`.
Найпізніше з них з’явився `color-mix()`: Chromium 111, Safari 16.2, Firefox 113. У старішому
браузері оголошення з `color-mix()` просто відкидається — фон картки стає прозорим. Нову
можливість CSS чи JS, якої немає в цих версіях, не використовуємо без запасного варіанта.

#### 2. Чим Android відрізняється від iOS

Це головне. Майже всі баги «на iOS добре, на Android блимає» — звідси.

1. **Пам’ять відеокарти.** Chromium ділить кожен шар на плитки й тримає їх у обмеженому
   бюджеті пам’яті (на телефоні середнього класу — десятки мегабайтів). Коли шарів забагато
   або вони завеликі, плитки викидаються й домальовуються наново: екран блимає, шматки фону
   на мить міняються місцями. Екран Galaxy має щільність ×3 і більше, тож шар на весь екран —
   це 8–12 МБ. Safari розподіляє пам’ять інакше й має її більше.
2. **Усе, що лежить над рухомим шаром, теж стає шаром.** Якщо під сторінкою крутиться фон,
   Chromium мусить винести весь вміст сторінки в окремі шари. Рухомий фон на весь екран —
   найдорожче, що можна зробити.
3. **`backdrop-filter` перемальовується щокадру**, якщо під ним щось рухається. На Mali та
   Adreno (тобто на Samsung) це дає мерехтіння всього екрана, а не лише розмитої смуги.
4. **`filter` на елементі, всередині якого щось рухається,** теж перераховується щокадру.
5. **`background-attachment: fixed`** Safari на iOS ігнорує (тому там «усе добре»), а Chrome на
   Android чесно виконує: фон сторінки перемальовується на головному потоці при кожному
   прокручуванні та щоразу, коли ховається адресний рядок.
6. **Адресний рядок.** На Android він ховається й з’являється під час прокручування, і разом із
   ним змінюються `100dvh` та розмір `position: fixed; inset: 0`. Усе, що залежить від висоти
   вікна, смикається.
7. **Анімація, яку веде JavaScript,** (нескінченні цикли framer-motion для `x`, `y`, `rotate`,
   `scale`) іде на головному потоці. На iPhone головний потік швидкий; на Galaxy A він
   зайнятий звуком, голосом і React — анімація йде ривками. Анімація з CSS (`@keyframes` для
   `transform` та `opacity`) іде на потоці композитора й не залежить від головного.
8. **Емодзі.** На Android це растровий кольоровий шрифт (на Samsung — власний, не Noto).
   Збільшення емодзі трансформацією перемальовує його; `filter: drop-shadow` на емодзі
   вимагає окремого проходу. `text-shadow` дає ту саму тінь задарма.
9. **Наведення «залипає».** Після дотику Android залишає `:hover` на елементі, доки не
   торкнешся деінде. Кнопка з `:hover { filter: … }` після натискання назавжди лишається
   з фільтром.

#### 3. Особливості окремих браузерів

**Samsung Internet**

- Має власний темний режим, який **сам перефарбовує сайти**, якщо сайт не заявив про свою
  колірну схему. Наші теми дитини тоді виглядають чужими. Захист: `<meta name="color-scheme"
  content="only light">` і `color-scheme: only light` на `:root` — вони вже стоять, не знімати.
- Адресний рядок може бути знизу. Нижні фіксовані панелі завжди відступають на
  `env(safe-area-inset-bottom)` і не покладаються на `100vh`.
- Відстає від Chrome: свіжу можливість CSS перевіряти за версією Chromium у Samsung Internet,
  а не за Chrome.
- Блокувальники реклами (типові для нього) можуть різати запити зі словом `ads`, `track`,
  `analytics` у шляху. Адреси нашого API такими словами не називаємо.

**Chrome на Android**

- Має автоматичне затемнення сторінок (вмикається користувачем) — той самий захист
  `color-scheme: only light`.
- «Потягни, щоб оновити»: `overscroll-behavior-y: contain` стоїть і на `html`, і на `body`
  (нові версії читають його лише з `html`).
- Режим економії трафіку та «Lite»-режими можуть не завантажити вебшрифти — текст має
  читатися й системним шрифтом.

**Вбудовані браузери (Instagram, Facebook, Telegram, Viber)**

- На Android це System WebView: якщо користувач не оновлює систему, версія стара.
- Немає «встановити на головний екран», обмежений повноекранний режим, власна панель згори
  з’їдає висоту — ще одна причина не покладатися на `100vh`.
- `speechSynthesis` у WebView часто відсутній — голос має йти через `<audio>` (хмарний TTS)
  або тихо мовчати; рушій мовлення це вже вміє.
- Сесія може не зберегтися між запусками (окреме сховище). Вхід батьків через Auth0 з
  вбудованого браузера Meta буває заблокований — пропонуємо відкрити в браузері.

**Safari на iOS**

- `backdrop-filter` без префікса працює лише з iOS 18; раніше потрібен `-webkit-`. Саме тому
  частина розмиття на iOS просто не вмикалася і «все працювало».
- Перемикач «без звуку» глушить Web Audio, але не `<audio>` (див. `../code-guide/voice.md`).
- `background-attachment: fixed` не підтримується.
- Збільшує сторінку при фокусі на полі зі шрифтом меншим за 16 px.

**Firefox на Android**

- Немає View Transitions у старих версіях — зміна теми йде запасним шляхом (`.theme-fade`).
- `backdrop-filter` є з версії 103, поводиться повільно так само.

#### 4. Правила

##### Не робити ніколи

| Не робити | Чому | Натомість |
|---|---|---|
| `backdrop-filter` у дитячих екранах | мерехтіння всього екрана на Android | щільніше затемнення без розмиття |
| `background-attachment: fixed` | перемальовування фону щокадру | окремий шар `position: fixed` (так зроблено фон сторінки — `body::before`) |
| `filter: blur()` на шарі, що рухається або великий | шар перераховується й не вміщається в пам’ять | м’які градієнти; розмиття «запекти» в картинку |
| `filter` на контейнері, всередині якого є анімація | фільтр перераховується щокадру | зупинити анімацію всередині (`.locked`, `.dimmed`) або фарбувати без фільтра |
| `filter: drop-shadow()` на емодзі чи тексті | окремий прохід на кожен кадр руху | `text-shadow` |
| нескінченний цикл через framer-motion (`repeat: Infinity`) | головний потік, ривки на Android | класи `loop-*` з `styles/global.css` |
| анімувати `left`, `top`, `width`, `height`, `margin` | перерахунок розкладки щокадру | `transform` (`x`, `y`, `scale`) |
| `will-change` «про всяк випадок» | кожен такий елемент — окремий шар у пам’яті | лише на елементі, який справді зараз рухається, і ненадовго |
| `:hover` поза `@media (hover: hover)` | залипає після дотику | обгорнути в `@media (hover: hover)` |
| `100vh` для висоти екрана | не враховує адресний рядок | `100dvh`; для фону, який не має смикатися, — `100lvh` |
| змінювати розмір (`scale`) великого блока з прокруткою всередині — як-от листа модалки | на кожному кадрі блок малюється заново в новому розмірі; кадри, що запізнилися, видно як дірки | у полегшеному режимі лист лише з’їжджає й проявляється (`Modal`) |
| `scrollIntoView()` на щойно відкритому листі | прокручує всі блоки довкола й стрибає в частину, якої ще не намальовано | `scrollTop` самого списку, у `useLayoutEffect` — до першого кадру |
| прозорий блок із прокруткою | крізь нього видно сторінку, поки частини довантажуються | той самий суцільний `background-color`, що й у листа |
| модалка чи оверлей на місці, всередині сторінки | сторінка — окремий контекст накладання (`.page` із `z-index: 1`): лист сортується серед її карток, під липкою панеллю часу, між шарами, що рухаються; на Android крізь нього раз у раз проступають шматки сторінки | `createPortal(…, document.body)` — так зроблено `Modal`, `ChildDrawer`, `CoachTips` |
| CSS-змінна з вигаданою назвою | оголошення мовчки відкидається — так панель часу лишилася без фону | назви лише з `ThemeProvider` (`--bg-1`, `--bg-2`, `--surface`, …) |

##### Робити

- **Рух — це `transform` та `opacity`, і більше нічого.** Усе інше — стрибком або зовсім ні.
- **Нескінченні прикраси — на CSS.** У `styles/global.css` є готові цикли: `loop-bob`
  (погойдування вгору-вниз), `loop-sway` (погойдування з нахилом), `loop-breathe` (пульс
  розміру). Тривалість, розмах і затримка задаються змінними `--loop`, `--loop-y`,
  `--loop-rot`, `--loop-scale`, `--loop-delay`. Вони самі зупиняються при
  `prefers-reduced-motion` і в полегшеному режимі не чіпаються — вони дешеві.
- **Framer-motion — для подій**: поява, зникнення, натискання, пружина після відповіді.
  Тобто для того, що триває частку секунди й закінчується.
- **Один великий рухомий шар на екран, не більше.** Фон хабу — єдиний такий; нового не
  додавати.
- **Оверлей — це щільна заливка.** `rgba(20, 8, 40, 0.74)` як у `Modal`, без розмиття.
- **Частинок — стільки, скільки потягне пристрій.** Кількість брати з `perf.particles()`.
- **Смуга, що заповнюється, — це зсув, а не ширина.** Заливка завжди на всю ширину доріжки
  й зсунута вліво на те, чого бракує (`x: pct - 100 + '%'`, `translateX`); доріжка з
  `overflow: hidden` ховає решту. Так зроблено `ProgressBar`, `FuelGauge`, рідину в казанку
  «Змішувача кольорів» (вона зсунута вниз).
- **«Ось тут» — кільце, а не тінь.** Пульс підказки (`.pulsing`), ореол динаміка, що говорить
  (`.speaking`), — це `::after` з рамкою, яка росте (`scale`) і тане (`opacity`). Анімована
  `box-shadow` перемальовується щокадру, доки висить підказка.
- **Пульс усередині SVG — окремим шаром.** Усе, що анімується всередині `<svg>` (`fill`,
  `stroke`, навіть `opacity` дочірнього елемента), перемальовує весь малюнок. Для великого
  малюнка (карта світу) підсвічений шматок малюється ще раз в окремому `<svg>` поверх, і
  блимає `opacity` цього шару (`.mapGlow`). У малому малюнку (зорі, танграм) — лише
  `opacity` (`hint-blink`), не товщина лінії й не біжучий пунктир.
- **Перехід «сірий → кольоровий» — накладка, а не `filter`.** Сіра копія лежить поверх
  кольорової й тане (`.mixEmojiGrey`). Нерухомий `filter` дозволений; той, що змінюється, — ні.
- **Те, що рухає JavaScript щокадру, стоїть через `transform`.** Планети, будівлі й жителі
  глобуса та «Сонячної системи» ставляться `placedAt(x, y)` (`components/world/Globe.tsx`), а
  не `left` / `top`: інакше кожен кадр — це перерахунок розкладки всієї сцени.
- **Зменшений рух стосується й framer-motion.** Застосунок загорнуто в
  `<MotionConfig reducedMotion="user">` (`main.tsx`): на такому пристрої рухи framer-motion
  стають згасаннями, як і CSS-анімації.

##### Правила з `docs/archive/legacy/react-animation-rules.md`

Той файл каже анімувати лише `transform` / `opacity`, не чіпати `top`, `left`, `width`,
`height`, `margin`, `padding`, `box-shadow`, `filter`, і глобально вимкнути виділення та
підсвітку дотику — усе це тут виконано. Одне правило звідти навмисно **не** взято:
«ніколи не писати CSS `@keyframes`, лише framer-motion або GSAP». Для нескінченних циклів
у нас навпаки: `@keyframes` для `transform` / `opacity` іде на потоці композитора, а цикл
framer-motion — на головному, і саме він смикався на Galaxy (§2, п. 7). Тож:
framer-motion — для подій (поява, зникнення, натискання, пружина), CSS — для циклів.
GSAP і Lottie не підключені: жодна анімація гри їх не потребує, а це ще 30–60 КБ у
дитячому бандлі.

Що лишилося поза правилом і чому: колір фону, рамки чи `fill` малого елемента може
плавно змінюватися (`transition: background …` у кнопок, клітинок, областей карти) —
це одноразова перемальовка кількох десятків пікселів без розкладки. Знак «більше / менше»
в підказці малюється `pathLength` один раз за пів секунди на малюнку 64×100.

##### Полегшений режим

`core/app/platform.ts` один раз при запуску визначає пристрій і пише на `<html>`:

- `data-os` — `android` / `ios` / `other`;
- `data-browser` — `samsung` / `chrome` / `safari` / `firefox` / `webview` / `other`;
- `data-perf` — `full` або `lite`.

`lite` вмикається на Android завжди, а на комп’ютері — коли в нього мало пам’яті чи ядер
(до 4 ГБ або до 4 ядер). iPhone та iPad завжди `full`: вони повідомляють мало ядер, але
повний вигляд тягнуть добре. У ньому: зорі й туманність хабу не мерехтять (стоять нерухомо), розмиття
туманності знято, частинок свята й конфеті менше, у сторінках для дорослих вимкнено
`backdrop-filter`. Сам хід гри, пружини кнопок і всі `loop-*` лишаються.

Стиль лише для слабших пристроїв пишеться так:

```css
:global(:root[data-perf='lite']) .nebula {
  animation: none;
  filter: none;
}
```

У коді — `perf.lite`, `perf.os`, `perf.browser`. **Не писати `if (android)` у компонентах**:
або правило спільне для всіх (так краще), або воно йде через `data-perf`.

##### Сцени, що малюються щокадру: лише поки на них дивляться

Телефон, який 60 разів на секунду малює те, чого ніхто не бачить, гріється, а гарячий iPhone сам
знижує частоту процесора, і гра починає підвисати. Тому кожен цикл `requestAnimationFrame` (WebGL-сцени,
планета «Мого світу», Сонячна система, зоряна стежка, золотий край панелі хабу, глобуси) іде через
`core/app/motion.ts` і хук `useFrameGap(box)`:

| Стан | Кадрів на секунду |
|---|---|
| палець на екрані (до 3 с після дотику) | 60 |
| далі | 30 |
| понад 20 с без дотику | 15 |
| понад 2 хв без дотику, сторінка схована | 0 |
| сцену накрило вікно (`Modal`, Сонячна система) або її прокрутили з екрана | 0 |

Перший дотик усе будить. Новий цикл пишеться так: `const gap = useFrameGap(box)`; при `gap === null`
цикл не запускається, а в кожному кадрі `frameDue(now, last, gap)` пропускає зайві. Вікно, що накриває
сторінку, викликає `motion.cover(() => свійЕлемент)` і має клас `modal-layer` — тоді під ним стають і
CSS-анімації (`global.css`, `data-modal`, на всіх пристроях). WebGL малюється щонайбільше з
щільністю `GL_PIXEL_RATIO` = 1.5, полотно з написами — `CANVAS_PIXEL_RATIO` = 2 (`platform.ts`).

#### 5. Що було зламано і як виправлено (жовтень 2026)

| Місце | Що було | Що стало |
|---|---|---|
| Панель часу (`TimeHeader`) — на кожному дитячому екрані | `var(--bg2)` замість `var(--bg-2)`: фону не було взагалі, лишалося тільки `backdrop-filter: blur(8px)` на липкій панелі | суцільний фон теми, без розмиття |
| Смуга часу (`TimeBar`) | заповнення — `transform: scaleX`, один шар | без `will-change` |
| Фон сторінки (`body`) | градієнт із `background-attachment: fixed` і переходом `background` | нерухомий шар `body::before` висотою `100lvh` |
| Екран відпочинку (`Cutscene`) | `var(--bg1)` / `var(--bg2)` — фон прозорий, під ним розмиття | суцільний градієнт теми |
| Скриня (`TreasureReveal`), вибір дитини, оповідь про планету | `backdrop-filter` | щільна заливка |
| Небо хабу (`GalaxyBackground`) | розмита туманність, що ще й масштабується; три шари зір на весь екран, усі мерехтять; `drop-shadow` на шарі зір | туманність лише змінює прозорість; у полегшеному режимі небо нерухоме; сяйво зір намальоване в самих зорях |
| Супутник на доріжці (`Companion`) | рух через `left` + нескінченний цикл у JS | `transform`, підстрибування на CSS |
| Свято (`Celebration`) | 16 емодзі, кожне веде JS, кожне з `will-change`; порожній шар на весь екран висів над грою постійно | частинки на CSS-анімації; і їх, і конфеті — стільки, скільки тягне пристрій; шар є лише під час свята |
| Картки хабу (`TaskCard`) | `layout` анімував і розмір (картки розтягувалися, коли довантажувався шрифт); іконка гойдалася навіть у приглушеній картці з `filter` | `layout="position"`; у приглушеній і закритій картці іконка стоїть |
| Усі нескінченні цикли framer-motion (хаб, шлях, скарбничка, підказки, стрілка «вгору») | головний потік | класи `loop-*` |
| Модалка (`Modal`) і «Мій шлях» (тоді `PathModal`; з 2026-12-09 — сторінка `PathPage`, `star-path.md`) — на відео з Galaxy зникав фон листа, сходинки висіли над хабом | лист розтягувався пружиною (`scale`), за 60 мс список стрибав через `scrollIntoView`, сходинка дихала через JS, а під затемненням далі гойдався й мерехтів увесь хаб | лист винесено в `<body>` (був усередині хабу, серед його карток і під панеллю часу); у полегшеному режимі лист з’їжджає без зміни розміру; список стає на місце до першого кадру; у списку власний суцільний фон; поки лист відкритий, анімації під ним стоять (`data-modal` на `<html>`) |
| Кнопки | `:hover { filter }` залипав після дотику | лише під `@media (hover: hover)` |
| Шрифти | `@import` у CSS — другий запит у ланцюжку, текст перескакував | `<link>` із `preconnect` у `index.html` |
| Модалка / «Мій шлях», залишок (після виправлення вище мерехтіло рідше, але ще було) | хаб під листом «прокидався» вже на початку закриття — усі його шари створювались наново, поки лист ще тане; лист мав власну `opacity` всередині оверлею, що теж тане (два вкладені прозорі шари на весь екран); сорок сходинок із розмитими тінями домальовувались під час прокрутки | сторінка стоїть, доки лист не зник зовсім (`onExitComplete`); у полегшеному режимі тане лише оверлей, лист тільки з’їжджає; у списку сходинок — кільця без розмитих тіней |
| Зоряна стежка (`PathPage`, `star-path.md`) — висла при прокрутці навіть на iPhone 16 | дорогу розмивав SVG-фільтр `feGaussianBlur` на шарі на весь екран (Safari рахує його процесором) на кожен кадр прокрутки й ще ~30 разів на секунду через «дихання»; маска-градієнт на тому самому SVG | стежку малює відеокарта (WebGL 2, three.js, `components/hub/pathGL/`): м'які краї дороги рахуються з відстані до її осі, без розмиття; на кадр — лише кілька чисел; стару SVG-версію видалено |
| «Сонячна система», глобус планети (`SolarSystem`, `Globe`) | щокадру кожна планета, сонце, кожна будівля й житель ставали на місце через `left` / `top` — перерахунок розкладки всієї сцени 60 разів на секунду; сім закритих планет мали `filter: grayscale brightness` над поверхнею, що крутиться | `placedAt` — `transform`; закрита планета затемнена накладеним диском (`PlanetArt dim`) і `opacity` |
| Пульс підказки (`.pulsing` — пазли, бульбашки, лабіринт, сортування, фарби, літери) і ореол динаміка | `box-shadow` анімувалася без кінця | кільце `::after`: `scale` + `opacity` |
| Карта світу (`InteractiveMapLayout`) | підсвічений материк міняв `fill` — щокадру перемальовувалась уся карта | нерухомий колір + окремий шар поверх, що блимає `opacity` |
| Зорі «З’єднай зорі», танграм | товщина лінії зірки і біжучий пунктир (`stroke-width`, `stroke-dashoffset`) | `hint-blink` (`opacity`) |
| Смуги прогресу (`ProgressBar`, `FuelGauge`), стовпчики «більше / менше», панель підказки під дошкою (`HelpArea`) | `width`, `height`, `height: auto` | `x` / `translateX`, `scaleY`, поява з `opacity` + `y` |
| «Змішувач кольорів» | предмет розфарбовувався переходом `filter` (0,9 с), рідина піднімалася через `height` | сіра копія тане (`opacity`), рідина зсувається (`translateY`) |
| Кнопки, вибір теми, жетони часу, лампа терезів | переходи `filter` / `box-shadow` | стрибком, або сяйво `::after` з `opacity` |

#### 6. Як перевіряти

Збірка й тести (`npm run build`, `npm test`) ловлять лише помилки типів і логіки —
мерехтіння вони не бачать. Перед випуском зміни в анімації:

1. **Справжній Samsung середнього класу** (Galaxy A-серії) у Samsung Internet і в Chrome.
   Пройти: хаб → «Мій шлях» → гра «Додавання» → неправильна відповідь (підказка) → кінець
   рівня (свято, модалка) → «Наступний рівень» → 🏠.
2. **Віддалене налагодження:** телефон кабелем, `chrome://inspect` на комп’ютері.
   У DevTools → Rendering увімкнути *Paint flashing* і *Layer borders*: у спокої на екрані
   гри не має блимати нічого, крім супутника; у вкладці Layers — рахувати шари й пам’ять.
3. **Без телефона:** DevTools → Performance → CPU 6× slowdown, і той самий прохід.
4. **Вбудований браузер:** відкрити посилання на гру з Instagram або Telegram.
5. **Темний режим** телефона ввімкнено, у Samsung Internet «Темний режим для сайтів» — завжди:
   кольори теми мають лишитися своїми.
6. **Зменшений рух** (налаштування доступності): жоден цикл не йде.


## 📄 docs/architecture/game-code-implementation/cabinet-ui.md

### Кабінет батьків: тексти, кнопки, поля

Один вигляд для всіх сторінок і вікон батьків (власник, 2026-11-30). Розміри — змінні в `game/src/styles/global.css`; у модулях сторінок пишемо змінну, а не число.

#### Тексти

| Рівень | Змінна | Розмір | Жирність | Де |
|---|---|---|---|---|
| Назва сторінки, вікна | `--cab-page` | 1.2rem | 700 | `SubPageHeader` підписки, `Modal tone="plain"`, назва плану на її сторінці |
| Назва секції | `--cab-section` | 1.05rem | 700 | «Акаунт», «Діти», «Спосіб оплати» — `.sectionTitle` |
| Назва групи | `--cab-group` | 0.95rem | 700 | «Профіль дитини», «Сімейні цілі» — `.groupTitle` |
| Назва поля | `--cab-sub` | 0.88rem | 700 | «Мова гри дитини» — `.subTitle`, `.fieldLabel` |
| Опис, рядок, кнопка | `--cab-body` | 0.88rem | 400 / 700 у кнопці | `.hint`, рядки перемикачів, `CabinetButton` |
| Примітка | `--cab-note` | 0.8rem | 400–600 | нік, підписи смуг часу |
| Підпис | `--cab-label` | 0.78rem | 700 | «Нагорода» над полем, назви фактів плану |
| Текст у полі | `--cab-input` | 16px | 400 | менше не можна: iOS наближає сторінку |

Пояснення — під «?» (`InfoTip`), не текстом. Бульбашка сама лишається в межах екрана й вікна (`room` в `InfoTip.tsx`). Пошта батьків у тексті — кольором `--accent` (`Rich`).

#### Кнопки — два види (`components/ui/CabinetButton.tsx`)

- `act` — контур: робить щось із секцією (додати, змінити, поповнити, надрукувати, вийти).
- `open` — заливка: відкриває вікно чи сторінку налаштувань.

Розмір, анімація й місце однакові, різняться лише текст та іконка. Стоять **праворуч** у секції (`.actions`). Виняток — кнопки, що керують підпискою й оплатою: вони з пейвола й стоять де стояли. Налаштування акаунта — шестерня в куті секції «Акаунт».

#### Поля

- Висота — `--cab-field` (44px), радіус 14px.
- Список — `components/ui/Select.tsx`, ніколи системний `<select>`.
- Увімкнути/вимкнути — `components/ui/SwitchRow.tsx`: іконка, слова, перемикач.
- Налаштування з кількох перемикачів — у вікні `Modal tone="plain"` («Звук і голос», «Дозволи й підказки»).
- Скільки лишилось часу — смуга (`TimeBar` у `ParentDashboard`), не речення.

#### Іконки й ціни

- Лише намальовані (`@pulsar/ui/feature-icons`); діти — `GenderIcon`.
- Період ціни — через скісну риску: «4,17 $ / міс», «49,99 $ / рік», ніколи «на місяць». У річній ціні поруч дрібно: дванадцять місяців закреслено, під ними сума за рік.


## 📄 docs/architecture/game-code-implementation/game-architecture.md

### Pulsar Kids: архітектура застосунку

Станом на 2026-10-09.

Цей документ — огляд для людей: з чого складається застосунок і як частини пов'язані. Подробиці, правила й винятки записані в [`../CLAUDE.md`](../../../CLAUDE.md); зовнішні сервіси, домен і пошта — в [`external-services.md`](../api-code-implementation/external-services.md). Тут вони не повторюються.

#### Коротко

Pulsar Kids (кодова назва WonderKids) — навчальний ігровий майданчик для дітей 4–10 років, зроблений для телефона. У репозиторії два проєкти, які деплояться окремо: **гра** (`game/` — застосунок на Vite + React 18 + TypeScript і 12 серверних функцій Vercel поверх PostgreSQL) і **публічний сайт** (`website/` — статичні сторінки без фреймворка). Спільне для обох лежить у `packages/`. Усе нижче — про гру, якщо не сказано інше; шляхи `src/…`, `api/…` — усередині `game/`.

Чотири рішення визначають усю архітектуру:

1. **Предмет — це плагін, гра — це дані.** Жоден предмет не має власних екранів: усі ігри грають на спільних шаблонах.
2. **Сервер — джерело правди.** Прогрес, налаштування й екранний час зберігаються в базі; у браузері лишається тільки сесія входу.
3. **Сайт і гра — окремі деплої.** Сайт живе на кореневому домені й нічого не знає про гру, крім її адрес. Гра — один деплой із двома обличчями: дитячий хаб (`play.`) і кабінет батьків (`parents.`) — той самий код, обличчя обирається за іменем хоста.
4. **Zero-aggression.** Немає програшу, видимих таймерів і слова «неправильно». Це продуктовий інваріант, який закладено в рушій, а не в окремі ігри.

#### Шари

```mermaid
flowchart TD
  subgraph Browser["Браузер"]
    Pages["pages/ — екрани за аудиторією<br/>child, parent, auth, admin"]
    Components["components/ — будівельні блоки<br/>hub, game, templates, world, parent"]
    Games["games/ — 9 предметів як дані<br/>config, tasks, content"]
    Core["core/ — логіка без екранів<br/>game, child, account, app, audio, theme, lang, i18n"]
    Pages --> Components
    Components --> Core
    Games --> Core
    Components -. читає каталог .-> Games
  end
  subgraph Server["Vercel: api/"]
    Endpoints["12 функцій<br/>auth, state, session, tts, feedback, admin"]
    Lib["_lib/ — спільний код<br/>db, auth, auth0, screenTime, tts, mail, secrets"]
    Endpoints --> Lib
  end
  Core -- "HTTPS /api, JWT" --> Endpoints
  Lib --> DB[("PostgreSQL<br/>13 таблиць wk_*")]
```

Залежності йдуть лише вниз: `core/` нічого не знає про конкретні предмети, а ігри ніколи не торкаються стора — вони лише повертають завдання.

#### Фронтенд

##### Структура `src/`

| Папка | Що там | Приклад |
| --- | --- | --- |
| `games/` | По папці на предмет, усі влаштовані однаково: `config.ts` (картки каталогу), `tasks.ts` (генератори завдань), `content/` (прапори, числа, ідентифікатори — без слів), `grammar/` (як із слів `locales` скласти речення кожною з трьох мов) | `games/geography` |
| `games/shared/` | Набір для ігор на шаблонах: `defineSubject(SUBJECT, GAMES, TASKS)` | `templateModule.ts` |
| `core/game/` | Контракти ядра, рушій рівня, типи шаблонів, перевірка відповідей | `engine/LevelEngine.ts` |
| `core/child/` | Стор дитини, прогрес, світ, ігровий час | `store/useGameStore.ts` |
| `core/account/` | Клієнт API, вхід, синхронізація | `sync/useRemoteSync` |
| `core/app/` | Вибір порталу за хостом, SEO, джерела переходів | `portal.ts` |
| `core/audio/` | Синтезатор звуків і голос | `voice.ts` |
| `core/language/`, `core/translator/` | Граматика (відмінки, числівники) і переклад інтерфейсу | `core/language/uk`, `locales/app/uk/common.json` |
| `core/theme/` | Теми: палітра, маскот, артефакт, скарби | `themes.ts` |
| `components/templates/` | 14 спільних ігрових дощок | `GridChoiceLayout.tsx` |
| `pages/` | Екрани маршрутів | `child/HubPage.tsx` |

##### Предмети та ігри

Предметів дев'ять: математика, географія, екологія, історія, мова, логіка, астрономія, мистецтво, природа. У хабі вони називаються «галактиками» (`core/game/galaxies.ts`); десята, музика, поки що «скоро».

Предмет реєструє себе в `moduleRegistry` під час імпорту (`src/games/index.ts` підключається з `main.tsx`). Щоб додати предмет, достатньо нової папки й одного рядка імпорту — ядро, хаб і ігрова оболонка не змінюються.

Ігри бувають двох видів:

- **`path`** — драбина кроків, кожен наступний складніший. Рівень складається з п'яти нових завдань і п'яти повторених із попередніх кроків.
- **`free`** — вільна гра без зростання складності: увесь вміст одразу в пулі, грати можна без обмежень.

Батьки можуть сховати будь-яку гру для конкретної дитини (`settings.hiddenGames`): хаб її не показує, а її адреса відповідає «не знайдено».

##### Як проходить один рівень

```mermaid
flowchart LR
  Card["Картка гри в хабі"] --> Session["useGameSession<br/>будує рушій рівня"]
  Session --> Gen["Модуль предмета<br/>generateTask / buildLevel"]
  Gen --> Engine["LevelEngine<br/>черга завдань"]
  Engine --> View["TemplateGameView<br/>малює дошку з даних"]
  View -- "onSuccess / onMistake" --> Engine
  Engine -- "рівень завершено" --> Store["Стор дитини<br/>прогрес, артефакти"]
  Store -- "PUT /api/state" --> API["API"]
```

Рушій (`core/game/engine`) володіє чергою завдань одного рівня і тримає правила, спільні для всіх ігор:

- завдання з помилкою ставиться в кінець черги ще раз і втретє не показується;
- три й більше хибних натискань на одному завданні (вгадування) додають нове завдання;
- підказку викликають лише помилки: дві на завданні або одна на повторі;
- однакові завдання відсіюються за `task.key`, тож рівень сам коротшає, коли унікальних завдань мало.

Дошка — це шаблон із `components/templates/`: вибір із сітки, перетягування пар, послідовність, карта, терези, сортування, каса, танграм, лабіринт чисел, бульбашки, з'єднай зірки, змішування кольорів, сітка літер, площа на сітці. Шаблон отримує декларативний опис завдання (`TemplatePayload`) і сам знає, як показати підказку.

##### Стан і синхронізація

Увесь стан дитини тримає один стор Zustand (`core/child/store/useGameStore.ts`). Обліковий запис батьків містить кількох дітей; поля активної дитини віддзеркалені в корені стора, щоб компоненти читали `s.settings` напряму.

1. Після входу `useRemoteSync` завантажує стан через `GET /api/state`; до того застосунок показує заставку.
2. Кожна зміна стора зберігається через `PUT /api/state` із затримкою 700 мс.
3. Кабінет батьків призупиняє автозбереження і зберігає за явною кнопкою.
4. Усі збереження йдуть через `core/account/sync/saveState.ts`, і кожне каже, що воно зберігає (`scope`). Бізнес-правила — `docs/specs/features/one-game-session.feature`.
   - **Гра** (`scope: game`, портал дитини) пише лише гру активної дитини: тему, зірки, прогрес, скарби, журнали, звук. Пише вона тільки тоді, коли ця вкладка тримає гру дитини.
   - **Кабінет** (`scope: cabinet`) пише родину: дітей, профілі, налаштування, цілі. Гру дитини, яку вже збережено, він не чіпає, крім кроків, які батьки переставили самі (`steps`). Кабінет називає версію, яку завантажив (`wk_parents.state_version`). Якщо інший кабінет зберіг раніше, сервер відмовляє (409 `state_conflict`), і кабінет показує свіжі дані.
   - **Без `scope`** зберігає гра, старша за це правило: усе цілком, як раніше.
   - Якщо від останнього завантаження чи збереження нічого не змінилось, вкладка нічого не надсилає. Кожне збереження пишеться в журнал API (`[state] account N …`).
5. **Одна гра дитини за раз** (`core/account/sync/gameSeat.ts`, `GameSessionService`, таблиця `wk_game_locks`). Вкладка, яка показує гру дитини, бере її на сервері (`POST /api/game-session`), підтверджує кожні 20 с і відпускає, коли сторінку покинули або вибрали іншу дитину. Поки гру тримає інша вкладка, тут показано «Хтось уже грає в цю гру на іншому пристрої» (`busy`). Якщо вкладка мовчала хвилину, гра вільна, і другий пристрій її бере. Перша вкладка тоді бачить «Цю гру вже відкрито на іншому пристрої» (`taken`) і більше нічого не записує. Id вкладки лежить у `sessionStorage`: після оновлення сторінки це та сама вкладка, а нова вкладка — уже інша.
6. **«Вийти на всіх пристроях»** (налаштування акаунта, `LogoutEverywhere.tsx`, `POST /api/auth/logout-all`). Сервер записує `wk_parents.sessions_from`. Токен, виданий раніше (`iatMs`), фільтр `web/session/SessionCutoffFilter` вважає закінченим: такий запит отримує 401, і пристрій повертається на сторінку входу. Усі ігри родини одразу звільняються, а пристрій, з якого натиснули, отримує новий токен.

Навіщо: 26.11.2026 вкладка кабінету, відкрита до гри, при виході з дашборду записала свою стару копію, і 104 завдання дитини (акаунт 49) стали нулем. Прогрес тоді відновили з WAL Postgres.

Багато похідних речей не зберігаються окремо, а обчислюються: баланс артефактів (зароблено мінус витрачено), ключі знань, відкрита планета, мешканці світу. Покупки у світі записані як ключі в масиві `treasures`, тому нові можливості не потребують змін у схемі бази.

##### Світ дитини

«Мій світ» — сонячна система з восьми планет, якими дитина рухається від Нептуна до Сонця. На кожній планеті за артефакти будують десять будівель і вісім прикрас, а за ключі знань відкривають десять станцій. Правила — чисті функції в `core/child/world/world.ts`, покриті тестами; глобус намальовано власною математикою без 3D-бібліотек.

##### Голос

Усе мовлення йде через один вхід — `voice` (`core/audio/voice.ts`). Він має два рівні: природний голос Google Cloud через наш `POST /api/tts` (по голосу на кожну мову) і голос браузера як запасний. Перед озвученням фраза проходить через модуль своєї мови в `core/language/<мова>/`, який перетворює цифри на слова у правильному роді й відмінку («2 машинки» → «дві машинки»).

##### Мови

Застосунок працює українською, англійською та польською. Мова не глобальна — їх три, для трьох аудиторій:

| Що | Де зберігається | Хто обирає |
| --- | --- | --- |
| Мова гри дитини | `settings.gameLang`, окремо для кожної дитини | Батьки в кабінеті («Мови») |
| Мова голосу | `settings.voiceLang`, окремо для кожної дитини | Батьки; може відрізнятися від мови на екрані |
| Мова кабінету батьків | `parentLang`, на обліковий запис | Батьки |
| Мова пристрою (сторінки входу, поки нічого не обрано) | cookie `pk_lang` на кореневому домені та `localStorage` | Відвідувач; інакше пропонується мова країни, потім мова браузера, потім англійська |

Де лежать тексти:

- **Усі тексти — у JSON-файлах своєї мови**, `src/locales/app/<мова>/`: `common.json` (інтерфейс), `games/<предмет>.json` (по файлу на гру), `world.json` («Мій світ»). У `.ts`-файлах текстів немає — лише граматика, яка бере слова з JSON.
- **Інтерфейс** — `src/locales/app/<мова>/common.json`; компоненти не містять текстів, а просять їх за ключем (`useT()`). Ключа, якого немає в українському файлі, код не скомпілює; `tests/i18n.test.ts` падає, коли в якійсь мові бракує ключа.
- **Публічний сайт** — власний словник `website/src/locales/<мова>.json` і власний перелік мов (`website/src/languages.ts`); із грою його єднає лише рушій перекладів `@pulsar/i18n`.
- **Ігри** — слова в `src/locales/app/<мова>/games/<предмет>.json`; `games/<предмет>/grammar/{uk,en,pl}.ts` складає з них речення (`J.ключ`, `fill(J.ключ, { … })`). Генератор тримає числа й дошки і жодних слів; речення беруться з текстів предмета потрібною мовою.
- **Граматика** — `core/language/<мова>/`: відмінки, числівники, назви літер.

Гра сама каже, якими мовами вона написана (`SubCategory.langs`), і хаб показує дитині лише ігри її мови — неперекладеної гри там просто немає.

Голос може говорити іншою мовою, ніж показує екран (наприклад, екран англійською, голос українською). Для цього оболонка створює кожне завдання двічі з тим самим зерном випадковості: мовою екрана і мовою голосу. Тому генератор не може дозволяти словам щось вирішувати — обидва створення мають дати те саме завдання.

##### Теми

Тема — це глибока «шкірка»: палітра, маскот, мета, артефакт, скарби. Вигляд описано в `themes.ts`, а слова теми беруться зі словника потрібною мовою. `ThemeProvider` записує палітру в CSS-змінні на `:root`, а компоненти читають лише їх. Теми `lego` і `minecraft` змінюють ще й форму: радіуси, тіні, шрифт.

##### Портали

| Хост | Портал | Що доступно |
| --- | --- | --- |
| `pulsarkids.com` | `site` | Статична посадкова трьома мовами (`/`, `/en/`, `/pl/`); шляхи застосунку перенаправляються на піддомени |
| `pulsarkids.com/play` | `kid` | Хаб, гра, світ, скарбниця; маршрутів батьків немає |
| `pulsarkids.com/parents` | `parent` | Кабінет батьків і адмінка |
| localhost, LAN, `*.vercel.app` | `dev` | Усе на одному origin |

Портал обирає `core/app/portal.ts`, а `App.tsx` монтує маршрути залежно від нього. Будь-яку зміну маршрутів треба перевіряти на всіх чотирьох.

#### Бекенд

##### API

`api/*.js` — серверні функції Vercel і єдина реалізація API. Файли й папки з префіксом `_` — спільний код, не маршрути. Локально окремого бекенду немає: плагін Vite `dev-api.ts` віддає ті самі обробники в тому ж процесі.

| Група | Ендпоінти | Хто викликає |
| --- | --- | --- |
| Вхід | `POST /api/auth/login`, `POST /api/auth/child-login`, `GET /api/nickname` | Батьки (Auth0 або пошта), діти (нікнейм + PIN) |
| Стан | `GET /api/state`, `PUT /api/state` | Застосунок після входу |
| Ігровий час | `POST /api/v1/session/start`, `PUT …/heartbeat`, `POST …/reset` | Гра; `reset` — лише батьки |
| Голос | `POST /api/tts` | Рушій мовлення |
| Адмінка | `/api/admin/users`, `/api/admin/speech`, `/api/admin/mail*` | Адмінка, ключ `x-admin-key` |
| Перевірка та країна | `GET /api/health` → `{ ok, country, availability, features }`; `POST` — прихід на `/try` (веде на реєстрацію); `PUT` — кінець пробної гри (вимкнена 2026-11-24) | Моніторинг; гра — доступність ігор і мова країни |
| **Сайт** (пакет `website/` бекенду) | `GET /api/site/visitor`, `POST /api/site/visits`, `POST`/`PUT /api/site/letters`, `GET /api/site/plans`, `GET /api/site/build` | Лише публічний сайт pulsarkids.com (і його збірка) |

Обидва види входу дають власний JWT, суб'єкт якого — id облікового запису батьків; токен дитини додатково несе `childId`.

##### Ігровий час

Бюджет часу веде сервер, клієнт лише показує його.

```mermaid
sequenceDiagram
  participant G as Гра
  participant A as API
  participant D as База
  G->>A: POST session/start
  A->>D: читає wk_screen_time і налаштування
  A-->>G: скільки часу лишилось
  loop кожні 30 с
    G->>A: PUT session/heartbeat
    A->>D: додає зіграний час
    A-->>G: оновлений залишок
  end
  G->>A: останній heartbeat (pause або depleted)
  Note over G,A: Рівень, що вже триває,<br/>дограється до кінця
```

Правила — чисті функції в `api/_lib/screenTime.js`: зміна доби в часовому поясі дитини, перерва понад 90 с вважається паузою, відпочинок поступово повертає час сесії, денний ліміт зупиняє гру до місцевої півночі. `PUT /api/state` ніколи не пише в таблицю ігрового часу.

##### Дані

Клієнт надсилає стан одним JSON-об'єктом, а `api/_lib/db.js` розкладає його по нормалізованих таблицях (`saveState`) і збирає назад (`getState`).

```mermaid
erDiagram
  wk_parents ||--o{ wk_children : "має"
  wk_parents }o--o| wk_tts_keys : "призначений ключ"
  wk_children ||--|| wk_child_settings : ""
  wk_children ||--|| wk_child_stats : ""
  wk_children ||--|| wk_screen_time : ""
  wk_children ||--o{ wk_child_progress : "крок у кожній грі"
  wk_children ||--o{ wk_child_treasures : "скарби, покупки, підказки"
  wk_children ||--o{ wk_milestones : "сімейні цілі"
  wk_feedback ||--o{ wk_feedback_parts : "шматки файлів"
```

Окремо стоїть `wk_tts_cache` — кеш озвучених фраз за хешем. Мови зберігаються в `wk_parents.lang` (кабінет) і `wk_child_settings.game_lang` / `voice_lang` (дитина); приховані ігри — у `wk_child_settings.hidden_games`.

Схема створюється ідемпотентно у функції `ensureSchema`; міграцій немає. Тому нове збережене поле зачіпає чотири місця: типи стора і `migrateChild` на клієнті, DDL таблиці, `saveState` і `getState` на сервері.

#### Збірка, тести, деплой

| Команда | Що робить |
| --- | --- |
| `npm run dev` | Vite на `localhost:4321` разом з `/api` |
| `npm run build` | `tsc -b && vite build`; це ж і перевірка типів |
| `npm test` | Чиста логіка на Node: рушій, ігровий час, світ, граматика, словники перекладу, пошта, листи |
| `npm run check:content` | Проганяє генератор кожної гри на кожному кроці кожною її мовою й перевіряє кожне завдання |

Деплой — це пуш у `main`, але сайт і гра — два Vercel-проєкти з одного репозиторію (Root Directory `site` і `game`), і кожен збирається лише тоді, коли змінилась його тека або спільні пакети (`ignoreCommand` у його `vercel.json`). `scripts/deploy.sh` питає, що деплоїти, і комітить тільки вибране.

- **Гра** (`game/`): Vercel збирає фронтенд і функції з `game/api`. Хости — `play.` і `parents.`.
- **Сайт** (`website/`): статична сторінка без React, щоб пошуковики бачили справжній вміст. `website/index.html` — шаблон без власних текстів: плагін `website/build/pages.ts` наприкінці збірки робить із нього по сторінці на мову (`/`, `/en/`, `/pl/`), а `website/build/seo.ts` створює `robots.txt` та `sitemap.xml`. Стилі сайту — `website/src/styles`, скрипти — `website/src/scripts`.
- **Спільне** (`packages/`): `@pulsar/i18n` — рушій перекладів без текстів і без переліку мов; `@pulsar/platform` — про що сайт і гра домовились (хости й порти, cookie вибраної мови, джерело відвідувача); `@pulsar/ui` — іконки й кольори нічного неба. Сайт і гра ніколи не імпортують одне з одного.

#### Обмеження, які варто знати заздалегідь

- **12 функцій.** Тариф Vercel Hobby дозволяє 12 функцій на деплой, і всі зайняті: нова поведінка додається в наявний ендпоінт або в `_lib/`.
- **Немає міграцій.** Зміна колонки — це явний `ALTER TABLE` в `ensureSchema`.
- **Локальна розробка на продакшн-базі.** `.env.local` вказує на Neon; без `DATABASE_URL` API працює з Docker-базою на порту 54329.
- **`npm run lint` не працює.** ESLint не встановлено; перевірка коду — це `npm run build`.
- **`README.md` застарів.** Він досі описує застосунок як «zero-backend, LocalStorage».

#### Куди дивитися далі

| Питання | Документ |
| --- | --- |
| Точні правила рушія, шаблонів, світу, голосу, контенту | [`../CLAUDE.md`](../../../CLAUDE.md) |
| Зовнішні сервіси, домен, пошта, змінні середовища | [`external-services.md`](../api-code-implementation/external-services.md) |
| Як додати гру | [`game-authoring-guide.md`](game-authoring-guide.md) |
| Як складається рівень і повторення | [`level-design.md`](level-design.md) |
| Світ як сонячна система | [`world-roadmap.md`](world-roadmap.md) |


## 📄 docs/architecture/game-code-implementation/game-authoring-guide.md

### Pulsar Kids — Game Authoring Guide

> **What this document is.** A complete, self-contained specification of **how a
> new game is created** in the Pulsar Kids codebase: which game
> *types* exist, which *UI templates* a game can be built on, how many answer
> *options* each supports, how *difficulty* and *levels* work, which *icons /
> illustrations* are available, and what *content* (hints, reward facts) every
> task needs.
>
> **How it is used (the two-step pipeline).**
> 1. **Gemini** reads this guide and produces a **Game Spec** — a filled-in
>    copy of the template in [§12](#12-the-game-spec-template-gemini-fills-this)
>    describing one concrete new game: its config, every task type, every piece
>    of content (prompts, options, correct answers, hints, three reward facts of the correct answer).
> 2. **Kiro** reads that Game Spec and generates the actual TypeScript module
>    code, wiring it into the micro-kernel exactly like the existing modules.
>
> Because of step 2, the Game Spec must speak the vocabulary defined here:
> template names, field names, and value ranges must match this document
> verbatim so the code can be produced mechanically.
>
> **Language rule (non-negotiable).** Every string a child or parent ever sees
> or hears — prompts, option labels, hints, facts, intros, blurbs — **must be in
> Ukrainian**. Field names, ids and template names stay in English (they are
> code). Examples in this guide keep the Ukrainian so you can copy the tone.

---

#### 0. Table of contents

1. [Architecture in 60 seconds](#1-architecture-in-60-seconds)
2. [The two ways to build a game](#2-the-two-ways-to-build-a-game)
3. [Game config — the catalog card](#3-game-config--the-catalog-card)
4. [The 10 UI templates (the core of the system)](#4-the-10-ui-templates)
5. [Anti-guessing & how many options](#5-anti-guessing--how-many-options)
6. [Difficulty, progression, levels & recall](#6-difficulty-progression-levels--recall)
7. [Icons & illustrations](#7-icons--illustrations)
8. [Hints and reward facts (three facts of the answer)](#8-hints-and-reward-facts)
9. [Content data file conventions](#9-content-data-file-conventions)
10. [Hard rules & authoring checklist](#10-hard-rules--authoring-checklist)
11. [How the code is wired (for Kiro / reference)](#11-how-the-code-is-wired)
12. [The Game Spec template (Gemini fills this)](#12-the-game-spec-template-gemini-fills-this)
13. [A fully worked example spec](#13-a-fully-worked-example-spec)

---

#### 1. Architecture in 60 seconds

Pulsar Kids is a **micro-kernel plugin app**. A *subject* (Math, Geography,
History, Ecology, Nature…) is a **module** that registers itself once with the
`moduleRegistry`. The Hub discovers every registered module and builds its
catalog automatically — adding a subject or a game touches no core code.

```
Subject (LearningModule)
└── Games (SubCategory / TemplateGame)   ← one catalog card each
    └── Levels (one play-through of a step)
        └── Tasks (TaskInstance)          ← one question
            └── Payload (TemplatePayload) ← which UI template + its data
```

Three layers do the work, and a game author only ever touches the first:

| Layer | Responsibility | Files |
| --- | --- | --- |
| **Content / Module** | *What* to ask: generates tasks + their data | `src/games/<subject>/` |
| **Engine** | Level assembly, recall, mistake handling, rewards | `src/core/game/engine/*`, `src/core/game/templates/validate.ts` |
| **Presentation** | *How* it looks & the interaction | `src/components/templates/*` |

> Read `docs/architecture/game-code-implementation/level-design.md` **together with this file** — it is the deep dive
> on how one level is assembled (the "5 new + 5 recall" rule, mistake handling,
> companion roll-back). This guide is the catalog of *what you can build*; that
> one is *how a level behaves once built*.

Key contracts (source of truth):

- `src/core/game/kernel/types.ts` — `LearningModule`, `SubCategory`, `TaskInstance`, `TaskConfig`.
- `src/core/game/templates/types.ts` — every `TemplatePayload` (the 10 templates).
- `src/games/shared/templateModule.ts` — `defineSubject`, `GameCard`, `GameTasks`, helpers.

---

#### 2. How a game is built

Every game is **pure data on the shared UI templates** — no subject has
screens of its own. A game's module produces, for each task, one
`TemplatePayload`; the shared `TemplateGameView` renders it. You add a game by
adding its card to `config.ts` and its task generator to `tasks.ts`; no React,
no layout, no CSS.

There are two ways to *make the tasks*, and both play on the same screens:

- **From a pool** (the default — Geography, History, Language, Logic…): the game
  supplies `pool(step)`, every task it can ask at that step. The subject is
  registered with `defineSubject(SUBJECT, GAMES, TASKS)`.
- **Generated one at a time** (Math): `generateTask({ step })` invents a task
  with random numbers. The subject is registered with
  `defineGeneratedSubject(SUBJECT, GAMES, { generateTask })`.

> **For Gemini:** always design on top of the templates in §4. If a game idea
> cannot be expressed with them, say so in the spec's *Open questions* section
> instead of inventing a mechanic — a new mechanic means a new shared template,
> never a one-off screen inside a subject.

---

#### 3. Game config — the catalog card

Every game is one object. For template games it is a `TemplateGame` (a
`SubCategory` plus a `pool`). These are the fields, with allowed values and
defaults. **Bold = required.**

| Field | Type / values | Meaning | Default |
| --- | --- | --- | --- |
| **`id`** | string, snake_case | Unique within the subject (`'flags'`, `'biomes'`). | — |
| **`label`** | Ukrainian string | Card title the child sees («Вгадай Прапор»). | — |
| **`icon`** | one emoji | Card icon. | — |
| **`blurb`** | short Ukrainian string | One-line description under the title. | — |
| `gameId` | string | Globally-unique id (`'geo_flags_quiz'`). | `"${module}_${id}"` |
| `intro` | Ukrainian string | Spoken + shown once before play: what this game is and how to play. | — |
| `introFor` | `(step) => string \| undefined` | Per-step intro (explain each new task type as the path reaches it). Overrides `intro` for that step. | — |
| `progression` | `'path'` \| `'free'` | `path` = Duolingo-style ladder of rising difficulty. `free` = open play, no levels, unlimited replay. | `'path'` |
| `steps` | integer ≥ 1 | **Path length** (number of difficulty steps). Required for `path`; omit for `free`. | — |
| `difficulty` | `1` \| `2` \| `3` \| `[min,max]` | Age badge, shown as 1–3 stars. `1`=4–6 y, `2`=6–8 y, `3`=8–10 y. A pair marks a game spanning bands. | `1` |
| `tasksPerLevel` | integer 5–10 | Tasks per level — **required for every game**. 10 for a quick path game, 6 for free play (5–8), 5 when one task is long (a maze). | `10` |
| `mechanics` | one or more `MechanicsType` | Which UI template(s) the game uses (see §4). Array if the game mixes templates. | — |
| `hasText` | boolean | `true` if the child must read task/answer text — enables tap-to-hear speaker buttons + the first-run guide. Set it whenever any option or prompt relies on reading. | `false` |
| `publishDate` | ISO 8601 UTC | Before it the card is locked («Скоро»); for 60 days after it shows a "NEW" badge. Use the shared release constant. | — |
| **`pool`** | `(step, config) => TaskInstance[]` | **The generator**: all candidate tasks available at `step`. Must be pure (no side effects, deterministic given input). | — |
| `level` | `(step, count) => TaskInstance[]` | Optional: compose a level yourself (ranked content). Without it, path games get `recallLevel`, free games a random draw. | — |

`MechanicsType` (the value(s) for `mechanics`) is one of **six** canonical
names:

```
UI_GRID_CHOICE · UI_DRAG_MATCH · UI_CHRONO_SEQUENCE ·
UI_MAP_PUZZLE · UI_BALANCE_SCALE · UI_SORTER_BINS
```

Four more templates exist as *families* of those (cash tray, tangram, grid
area, number maze — see §4); when you use one of them, set `mechanics` to its
parent family name (e.g. a cash-tray game is `UI_DRAG_MATCH`, a number-maze
game is `UI_GRID_CHOICE`).

---

#### 4. The 10 UI templates

This is the heart of the system. A task's `payload.template` picks one of these,
and the rest of the payload is that template's data. Every payload may also
carry the shared optional fields:

```ts
stimulus?: { emoji?, art?, glyphs?, clock?, shape?, pieces?, scene?, caption? } // the picture/line shown above the answers
hint?: string   // spoken how-to, played when the scaffolding helper appears (after mistakes)
fact?: string   // (rarely used directly — reward facts live on TaskInstance.outro, see §8)
```

The reusable building block is a **`Card`** — anything a child can look at, tap
or drag:

```ts
interface Card {
  id: string;
  emoji?: string;              // big pictogram — the pre-reader-friendly face
  label?: string;              // short text; a labelled card gets a tap-to-hear speaker
  glyphs?: Glyph[];            // math content instead of label (numbers / fractions)
  speak?: string;              // what the speaker says (defaults to label)
  shape?: { cols, rows, cells: number[] }; // a figure on a cell grid (geometry)
  clock?: { h, m };            // a drawn clock face
}
// Glyph = string ("+", "=", "7") | { n, d } (a fraction drawn vertically)
```

Below, each template lists: **use it for**, its **payload**, the **number of
options** it expects, and a real example from the codebase.

---

##### 4.1 `UI_GRID_CHOICE` — tap one card out of N  ⭐ most common

- **Use it for:** multiple-choice. Hear/read a prompt, tap the right card.
- **Options:** `cols` is **2 or 3**. Provide **3, 4 or 6 options**:
  - `cols: 2` → a 2×2 grid of **4** options (or 3 — right answer + 2 distractors).
  - `cols: 3` → a 2×3 grid of **6** options.
  - Keep it 4 for text-heavy answers, 6 only for compact ones (flags, emoji).
- **Payload:**

```ts
{
  template: 'UI_GRID_CHOICE',
  cols: 2 | 3,
  options: Card[],       // includes exactly one correct card
  correctId: string,     // id of the correct card
  stimulus?: {...},      // optional picture/line above the options
  hint?: string,
}
```

- **Example** (Geography flags, 6 options, 3 cols): prompt «Знайди прапор:
  Японія», options are 6 flag cards, `correctId: 'jp'`.

---

##### 4.2 `UI_SORTER_BINS` — send the object to the right container

- **Use it for:** classification (which material / biome / epoch / diet).
- **Options:** **2–4 bins** (3 is the sweet spot). Each wrong bin can "speak" a
  friendly line via `wrongSay`.
- **Payload:**

```ts
{
  template: 'UI_SORTER_BINS',
  item: Card,                       // the thing to sort
  bins: Card[],                     // 2–4 destination bins (emoji + label)
  correctBinId: string,
  wrongSay?: Record<string,string>, // binId → "Бр-р-р, тут занадто холодно!"
  hint?: string,
}
```

- **Example** (Ecology recycling): item = «скляна пляшка 🍾», bins = Скло/Папір/
  Пластик, `correctBinId: 'glass'`.

---

##### 4.3 `UI_CHRONO_SEQUENCE` — put the cards in order

- **Use it for:** ordering by time/size/sequence (months, historical events).
- **Options:** **3–5 cards**. The child swaps cards until the order is right;
  correctly-placed cards are outlined green.
- **Payload:**

```ts
{
  template: 'UI_CHRONO_SEQUENCE',
  cards: Card[],                    // in the CORRECT order
  initial: string[],               // card ids in the shuffled start order
  orientation: 'horizontal' | 'vertical',
  ends?: [string, string],         // labels for first/last place; default «найдавніше»/«найновіше»
  hint?: string,
}
```

- **Note:** always scramble `initial` so it is not already solved (use a
  guaranteed-not-sorted shuffle).
- **Example** (Nature): «Постав місяці по порядку: весна» → березень, квітень,
  травень.

---

##### 4.4 `UI_DRAG_MATCH` — drag every item onto its slot

- **Use it for:** connect-pairs (person ↔ what they're famous for).
- **Options:** **3 pairs** is standard (`items.length === slots.length`).
- **Payload:**

```ts
{
  template: 'UI_DRAG_MATCH',
  items: Card[],
  slots: Card[],
  pairs: Record<string,string>,    // itemId → slotId
  hint?: string,
}
```

- **Example** (History "connect three"): drag each of 3 people onto the symbol
  they are known for.

---

##### 4.5 `UI_MAP_PUZZLE` — tap a region, or drag a marker onto it

- **Use it for:** geography placement on the stylised world map.
- **Options:** the map layer provides the targets — **7 continents** or **5
  oceans** (see `worldMap.ts`). You supply one marker and one `targetId`.
- **Payload:**

```ts
{
  template: 'UI_MAP_PUZZLE',
  layer: 'continents' | 'oceans',
  mode: 'tap' | 'drag',
  marker: Card,                     // the thing travelling (tap) or being placed (drag)
  targetId: string,                 // region id, e.g. 'africa', 'pacific'
  hint?: string,
}
```

- **Valid region ids** — continents: `north_america, south_america, europe,
  africa, asia, australia, antarctica`; oceans: `pacific, atlantic, indian,
  arctic, southern`.
- **Example** (Geography): «Де живе 🦘? Перетягни на карту», `layer:
  'continents'`, `mode: 'drag'`, `targetId: 'australia'`.

---

##### 4.6 `UI_BALANCE_SCALE` — find the weight that balances the left pan

- **Use it for:** math equivalence (which weight equals the left expression).
- **Options:** **3–4 weight cards**, each with a numeric `value`.
- **Payload:**

```ts
{
  template: 'UI_BALANCE_SCALE',
  left: { glyphs: Glyph[], value: number },         // e.g. glyphs ['3','+','4'], value 7
  weights: (Card & { value: number })[],
  hintDots?: number[],                              // dot groups for the helper, e.g. [3,4]
  hint?: string,
}
```

- **Mechanics note:** the answer is checked by *value* with float tolerance, so
  `1/2` and `3/6` both balance.

---

##### 4.7 `UI_CASH_TRAY` — pay the exact price (family of `UI_DRAG_MATCH`)

- **Use it for:** money / making an amount from coins.
- **Options:** a `wallet` of coin/note denominations (hryvnias).
- **Payload:**

```ts
{
  template: 'UI_CASH_TRAY',
  item: Card,            // the thing being bought
  price: number,         // target amount in грн
  wallet: number[],      // available denominations, ALL DIFFERENT, e.g. [1,2,5,10,20]
  hint?: string,
}
```

- Set `mechanics: 'UI_DRAG_MATCH'` on the game card.

---

##### 4.8 `UI_TANGRAM` — rebuild a silhouette from shapes (family of `UI_DRAG_MATCH`)

- **Use it for:** geometry / spatial puzzles.
- **Payload:**

```ts
{
  template: 'UI_TANGRAM',
  figure: string,            // name of the target figure
  pieces: TangramPiece[],    // placement on a 100×100 canvas
}
// TangramPiece: { id, shape:'triangle'|'square'|'circle'|'rect', x, y, size, rotate?, color }
```

- Set `mechanics: 'UI_DRAG_MATCH'`.

---

##### 4.9 `UI_GRID_AREA` — colour cells to build a pen of a given area (family of `UI_GRID_CHOICE`)

- **Use it for:** area / perimeter on a grid.
- **Payload:**

```ts
{
  template: 'UI_GRID_AREA',
  cols: number,
  rows: number,
  targetArea: number,
}
```

---

##### 4.10 `UI_NUMBER_MAZE` — walk the grid stepping only on cells that fit a rule (family of `UI_GRID_CHOICE`)

- **Use it for:** number rules (even numbers, multiples of 3, counting by 5s).
- **Payload:**

```ts
{
  template: 'UI_NUMBER_MAZE',
  cols: number,
  rows: number,
  cells: number[],   // row-major cell values
  path: number[],    // cell indices of the route, start → finish
  open?: number[],   // dead-end corridors: fit the rule, lead nowhere (6×6 and up)
  divisor?: number,  // the rule, when it is "divisible by" — verified by check:content
}
```

---

##### 4.11 `UI_BUBBLE_POP` — pop the bubbles in order (family of `UI_CHRONO_SEQUENCE`)

- **Use it for:** the alphabet, building a word from syllables or letters.
- **Options:** **2–6 bubbles** in the right order, plus optional decoys (`extras`) that never pop.
  Bubbles with the same face (the two «МА» of «МАМА») are interchangeable.
- **Payload:**

```ts
{
  template: 'UI_BUBBLE_POP',
  bubbles: Card[],   // in the CORRECT popping order
  extras?: Card[],   // decoys — their face must differ from every real bubble
  target?: Card,     // what is being built: picture, word, speaker
}
```

##### 4.12 `UI_DOT_TO_DOT` — join the stars in order (family of `UI_CHRONO_SEQUENCE`)

- **Use it for:** counting (by ones, twos, tens), the alphabet — the line reveals a figure.
- **Options:** **4–15 stars** on a 100×100 canvas, at least 12 units apart, 8 units from the edge.
- **Payload:**

```ts
{
  template: 'UI_DOT_TO_DOT',
  stars: { x, y, label }[],          // in the CORRECT joining order, labels all different
  figure: { name, emoji },           // shown when the drawing is finished
}
```

##### 4.13 `UI_COLOR_MIX` — pour two paints into the cauldron (family of `UI_DRAG_MATCH`)

- **Use it for:** colour theory. The object is drawn grey and gets its colour on success.
- **Options:** **3–6 paints**; exactly two of them are the recipe.
- **Payload:**

```ts
{
  template: 'UI_COLOR_MIX',
  object: Card,                      // emoji + label of the thing to paint
  result: { id, name, color },       // the colour to get
  paints: { id, name, color }[],
  recipe: [string, string],          // ids of the two paints
}
```

Two optional fields any payload may carry, used by arithmetic:

- `counting` — something to count by touch, shown in the helper panel below the
  board when the hint fires: `{ kind: 'towers', count, split?: { a, b } }`
  (cubes in towers of ten, two colours for the two numbers of a sum) or
  `{ kind: 'groups', rows, cols }` (equal rows of dots). A task with `counting`
  keeps all its answers on the board instead of narrowing to two.
- `clue` — a riddle's clues as a picture, shown in the same helper panel:
  `{ rows: [{ label?, cells: [{ glyph, note?, mark?, crossed?, level?, link? }] }], ends?, dense? }`.
  Lay out what the story tells (who stands where, what is ruled out, the step
  between two numbers) and leave the answer to the child. A task with `clue`
  also keeps all its answers.
- `stimulus.pie: { food, denom, filled }` — a food cut into equal slices.

A number in a math line may be written `{ text: '7', tone: 'a' | 'b' }` to wear
the colour of its cubes in the counting helper. A game's animated intro picture
is `demo` on its card: `{ kind: 'row', items }` (`'*'` = the theme's collectible),
`{ kind: 'groups', groups, caption }` or `{ kind: 'pie', food, denom, filled }`.

Two more `Card` fields: `silhouette: true` draws the pictogram as its black
shadow (shadow lotto), and `lang: 'en'` makes the speaker read the card in
English (English lessons).

##### Template picker (cheat sheet)

| The game asks the child to… | Template | Options |
| --- | --- | --- |
| pick the right answer | `UI_GRID_CHOICE` | 4 (2×2) or 6 (2×3) |
| decide which category something belongs to | `UI_SORTER_BINS` | 2–4 bins |
| put things in order | `UI_CHRONO_SEQUENCE` | 3–5 cards |
| connect pairs | `UI_DRAG_MATCH` | 3 pairs |
| put a picture back together (a portrait, an invention) | `UI_TILE_PUZZLE` | 4, 6 or 9 jigsaw pieces; `tray` or `board_shuffle` |
| tell who or what three clues point to | `UI_MYSTERY_CASE` | 3 clues, 9 answers |

`UI_TILE_PUZZLE` and `UI_MYSTERY_CASE` (2026-11-25): fields, hints and how a pack brings them — `docs/architecture/history-interactive-boards.md`; built from data in `games/history/boards.ts` (`puzzleTask`, `packTask`).
| place something on the world map | `UI_MAP_PUZZLE` | 7 continents / 5 oceans |
| balance an equation | `UI_BALANCE_SCALE` | 3–4 weights |
| pay an amount of money | `UI_CASH_TRAY` | wallet of coins |
| rebuild a shape | `UI_TANGRAM` | n pieces |
| build a given area | `UI_GRID_AREA` | grid |
| follow a number rule across a grid | `UI_NUMBER_MAZE` | grid |
| pop letters / syllables in order | `UI_BUBBLE_POP` | 2–6 bubbles |
| join numbered or lettered dots | `UI_DOT_TO_DOT` | 4–15 stars |
| mix two paints | `UI_COLOR_MIX` | 3–6 paints |

---

#### 5. Anti-guessing & how many options

The platform is built around a **Zero-Aggression, anti-guessing** philosophy
(see the PRD and `docs/architecture/game-code-implementation/level-design.md`):

- **Nine options, always — never four.** Every `UI_GRID_CHOICE` task offers
  **nine** answers in a 3×3 grid (`cols: 3`, nine `options`). Four or six leave
  too much to guessing; where §4 or an older example still says "4 or 6", this
  rule wins. The hint narrows the board to two by itself.
- **Harder means more alike.** As the path climbs, wrong answers must resemble
  the right one more and more (unrelated things → the same family → look-alikes),
  and a step should open ~25 new tasks from a group of 100+ items, so a child
  rarely meets the same task twice.
- **Board names are the `Mechanics` enum** (`Mechanics.GridChoice`, …), never a
  string literal — in `mechanics` and in a payload's `template` alike.
- **Texts go through the phrase engine** (`src/core/language/uk/phrase.ts`) whenever a word
  changes with the task: right case, gender, number and tense — «Коли достигають
  кавуни?», never «Коли це буває: достигають кавуни?».
- **Distractors must be *plausible and already-known*.** A wrong option is drawn
  only from content the child has already met at this step (`knownAt(step)`), so
  an answer the child has never seen can never be the trap. Use the
  `withDistractors(correct, pool, count, same)` helper — it returns the correct
  item plus `count − 1` random others, shuffled.
- **Never make the correct option visually obvious** (don't let it be the only
  one with a label, the only emoji, the longest text, etc.).
- Mistakes never punish. Two mistakes on a task raise a visual **hint**; more
  mistakes/idle add extra practice tasks (handled by the engine, not the game).

---

#### 6. Difficulty, progression, levels & recall

Summarised here; full rules in `docs/architecture/game-code-implementation/level-design.md`.

- **`step`** is both the position on the path *and* the difficulty. Step 1 is
  easiest. The game's hardness must depend **only on `step`**, never adapt
  mid-level.
- **Path games** (`progression: 'path'`): a level is **10 tasks = 5 new + 5
  recall** (`tasksPerLevel`, usually 10; `RECALL_WINDOW = 5`). The engine builds
  this for you via `recallLevel`/`composeLevel` as long as your `pool(step)`
  honestly returns everything unlocked up to and including `step`. A level
  shrinks on its own if there isn't enough unique content.
- **Free games** (`progression: 'free'`): no ladder, 5–8 tasks per level
  (`tasksPerLevel`), unlimited replay. Use for content with no meaningful
  difficulty growth (sort the rubbish, name the 5 oceans, random time-machine
  tasks).
- **Ranked content** (flags by fame, people by fame): the *list order* is the
  difficulty. Use `introSteps(total, atStart, perStep)` to decide which step
  each item appears on, and provide a `level(step,count)` that marks items of
  the current step as "new" and earlier ones as "recall". To make a game harder
  later, ask the same item two ways («Чим прославився?» / «Хто прославився
  цим?») so N new items yield 2N tasks.
- **Checkpoints** (2026-11-25): every 5th level of a path is a review level — 0 new + `tasksPerLevel` recalled at
  random from all learning steps before it. A game's `steps` are its **learning steps**; the path the child walks is
  `steps + ⌊steps/4⌋` levels long (`subSteps`), and your `pool(step)` / `generateTask` only ever get a learning step
  (`taskStepOf`). Nothing to write in a game — `docs/architecture/checkpoint-review-levels.md`.
- **The child's country** (`TaskConfig.country`): `only` for content of one country, an order or `levelOverrides`
  for the child's own first, `countryTitle` / `countries` on the card — `docs/architecture/child-country-game-filtering.md`.
- **`key`** on every task identifies *the question itself* (`flag:jp`, `3+4`),
  independent of its presentation. Two tasks the child would call "the same"
  must share a `key`; the engine never shows the same `key` twice in a level.

---

#### 7. Icons & illustrations

Three visual sources, in order of preference:

1. **Emoji** — the default for every `Card.emoji`, bin, stimulus and the game's
   catalog `icon`. Pre-reader-friendly, no assets needed. Use a *distinct,
   unambiguous* emoji per item. Almost all content uses this.
2. **Math glyphs** — numbers, operators and vertically-drawn fractions via
   `Card.glyphs` / `stimulus.glyphs` (`Glyph = string | { n, d }`). Operators
   are spoken correctly automatically (`+`→«плюс», `=`→«дорівнює»…).
3. **Drawn landmark art (`stimulus.art`)** — flat SVG silhouettes for things
   emoji can't show (real landmarks). **Only these ids exist today** (in
   `components/templates/LandmarkArt.tsx`):

   `paris, kyiv, london, rome, cairo, washington, athens, tokyo, berlin,
   beijing, copenhagen, warsaw`

   To use one: `stimulus: { emoji: '🗼', art: 'paris', caption: 'Ейфелева вежа' }`
   (the emoji is a fallback). **Do not invent new `art` ids in a spec** — if a
   game needs a landmark not in this list, note it under *Open questions* so new
   art can be drawn; otherwise fall back to an emoji.

Special drawn cards also exist via `Card.shape` (figure on a cell grid) and
`Card.clock` (a drawn analogue clock) — used by Math.

##### What a game gives the child's world

Nothing game-specific: a game has no building of its own in «Мій світ». Every
new path step (and the first levels of a free-play game) earns a **key of
knowledge**, and keys open the planet's «Станції знань» — the same fixed set
on every planet (`core/child/world/stations.ts`). A new game therefore needs
no world content at all.

---

#### 8. Hints and reward facts

Two different pieces of spoken content per task. **Both are mandatory.**

##### `hint` (on the payload) — the scaffolding help after mistakes

A single short, encouraging Ukrainian sentence that explains **how to solve this
specific task**. It is spoken when the Zero-Aggression helper appears (after two
mistakes), never as a nag. Point at the clue, don't give the answer away.

> «Шукай материк, який блимає. Кенгуру живе на материку Австралія.»

##### `outro` (on the `TaskInstance`) — the reward fact after a correct answer

A short fun fact shown and spoken on success. **Rule for every game (owner,
2026-11-21):**

- **Every fact belongs to the correct answer of this task, and to nothing else.**
  The child picked the flag of Japan — they hear about Japan (its capital, its
  language, where it lies), never about Denmark, Nepal or "the most common flag
  colour". General facts of the topic, the category or the whole game are
  **never** added to the pool.
- **Exactly three different facts per task (per correct answer)** —
  `outro: string[]` of length 3. Three different things, not one fact
  rephrased three times.
- Each solve tells one of the three, starting at a random place
  (`pickOutro`), so a replay sounds different.

```ts
import { factPool } from '../shared/facts';
// the answer's own three facts — and nothing more:
outro: factPool(country.facts);   // three facts of THIS country
outro: factPool(animal.facts);    // three facts of THIS animal
```

If fewer than three true facts are known about the answer, one or two real ones
beat borrowed ones. `npm run check:content` only checks that a pool is not empty
and has no repeats — that every fact is about the answer is the author's job.

**A fact of one language's own** (Ukraine's highest mountain in Ukrainian,
Poland's in Polish; where a month's name comes from) is wrapped in `own(...)`
(`src/core/language/marks.ts`) — a whole fact or one sentence of it, at the same
place in every language's list. Shown and voiced in one language, it is told;
with the voice in another language only what both say is told, paired by
place (`tellFact`). A question that differs by language carries `own` in its
prompt and has no voice twin. A fact only one language has can be appended
as `own(...)` to that language's pool. See `docs/architecture/game-code-implementation/level-design.md` §6.

Fact pools live in the subject's `content/` folder. A spec must therefore deliver,
for every distinct task, **three facts of its correct answer**.

##### `intro` — the one-time "what is this game" explainer

A friendly Ukrainian paragraph played once before the first level, explaining
what the game is and how to play. Use `introFor(step)` to explain each new task
type as the path unlocks it (see Nature's seasons game).

---

#### 9. Content data file conventions

A template subject folder looks like this (copy the shape):

```
src/games/<subject>/
  index.ts       ← registration only: defineSubject(SUBJECT, GAMES, TASKS)
  config.ts      ← SUBJECT + GAMES: the catalog card of every game (§3), no task logic
  tasks.ts       ← the pool() / level() functions, exported as TASKS keyed by game id
  content/
    data.ts      ← the raw content arrays (ordered easy→hard where it matters)
    facts.ts     ← the outro facts: three per correct answer
    questions.ts ← (optional) Q&A content, as in ecology
```

Conventions:

- **Order content easy → hard / famous → obscure** in `content/data.ts`; the path keys
  off list order (`unlocked`, `introSteps`).
- Keep `pool(step)` **pure**: no randomness in the `key`, no I/O. Shuffling for
  presentation is fine; identity is not.
- Register the subject by adding one import line to `src/games/index.ts`.
- Reuse the shared release constant for `publishDate`
  (`V4_RELEASE = '2026-10-06T00:00:00Z'`).

---

#### 10. Hard rules & authoring checklist

**Hard rules (a spec that breaks these cannot be built):**

1. Build on the shared templates. No new mechanics without flagging it.
2. All child/parent-facing text is **Ukrainian**.
3. Every task has a stable `key` describing the question, unique per level.
4. Every task has a `hint` and an `outro` pool of **≥10 genuinely different
   facts**.
5. Respect the option counts in §4; distractors come from already-known content.
6. `path` games define `steps`; every game defines `tasksPerLevel` (path 5–10, free 5–8).
7. Only use `stimulus.art` ids that exist (§7).

**Checklist (from `docs/architecture/game-code-implementation/level-design.md` §8):**

1. Choose type: path (set `steps`) or free; set `tasksPerLevel` either way.
2. Give each task a meaningful `key`.
3. Pick the authoring method: growing `pool(step)` or ranked `level(step)`.
4. Give each task a `hint` and an `outro` pool of three facts of its correct answer.
5. If the game shows readable text → `hasText: true`.
7. Verify: `npm test`, `npm run check:content`, `npm run build`.

---

#### 11. How the code is wired

*(Reference for Kiro when turning a spec into code; Gemini can skip this.)*

A template game becomes code like this (abridged from `geography/config.ts`, `tasks.ts` and `index.ts`):

```ts
// config.ts — what the game is
export const SUBJECT: SubjectDef = { id: 'geography', title: 'Географія', icon: '🌍', accent: '#0ea5e9' };
export const GAMES: GameCard[] = [
  {
    id: 'flags',
    gameId: 'geo_flags_quiz',
    label: 'Вгадай Прапор', icon: '🚩',
    blurb: `Усі ${COUNTRIES.length} прапори світу — від найвідоміших`,
    intro: 'У кожної країни є свій прапор…',
    steps: FLAG_STEPS,
    difficulty: 1,
    publishDate: V4_RELEASE,
    tasksPerLevel: 10,
    mechanics: 'UI_GRID_CHOICE',
  },
  // …more games
];

// tasks.ts — how its tasks are made, under the same id
export const TASKS: Record<string, GameTasks> = {
  flags: { pool: flags, level: flagsLevel },   // ranked content → custom level()
  // …more games
};

// index.ts — registration, nothing else
export const geographyModule = defineSubject(SUBJECT, GAMES, TASKS);
```

A single task is created with `templateTask(key, prompt, payload, step, outro)`:

```ts
templateTask(
  `flag:${country.id}`,
  `Знайди прапор: ${country.name}`,
  {
    template: 'UI_GRID_CHOICE',
    cols: 3,
    options: withDistractors(country, known, 6, byId).map(c => card(c.id, c.flag, undefined, c.name)),
    correctId: country.id,
    hint: `${country.name} — це країна в ${country.continentName}. Придивись до кольорів.`,
  },
  step,
  flagStories(country),   // three facts of this country only
);
```

Helpers available in `src/games/shared/templateModule.ts`:
`card`, `templateTask`, `withDistractors`, `unlocked`, `introSteps`,
`recallLevel`, `progressOf`, `rewardFor`; and `factPool` in `shared/facts.ts`.

Final wiring: add `import './<subject>';` to `src/games/index.ts`.

---

#### 12. The Game Spec template (Gemini fills this)

> Produce **one filled copy per new game**. Keep headings; replace the
> placeholders. Every child-facing string in Ukrainian. If something cannot be
> expressed with the 10 templates, write it under *Open questions* instead of
> inventing a mechanic.

```md
# Game Spec: <Ukrainian label>

## 1. Catalog card
- subject (module):            <existing id, e.g. geography | history | … | NEW: name>
- id:                          <snake_case, unique in subject>
- gameId:                      <subject>_<id>
- label (UA):                  «…»
- icon (emoji):                …
- blurb (UA):                  «…»
- progression:                 path | free
- steps:                       <N if path, else —>
- tasksPerLevel:               <5–10; 10 unless a task is long, 5–8 if free>
- difficulty:                  1 | 2 | 3 | [min,max]
- hasText:                     true | false
- mechanics:                   <one or more of the 6 MechanicsType>
- publishDate:                 2026-10-06T00:00:00Z   (or as directed)
- intro (UA):                  «…»   (and introFor(step) notes if task types unlock over the path)

## 2. Task types
For EACH kind of task the game asks, specify:
- name & when it appears:      <e.g. "flag quiz, every step" / "day-night, step ≥ 5">
- template:                    <one of the 10>
- prompt pattern (UA):         «Знайди прапор: {country}»
- key pattern:                 flag:{id}
- options / bins / cards:      <count + what they are; for GRID_CHOICE give cols>
- correct answer:              <how it is identified>
- distractor rule:             <drawn from which known pool>
- stimulus:                    <emoji / art id / glyphs / none>
- hint (UA):                   «…»   (one per task or a formula)

## 3. Content
Provide the raw data table(s). Order easy→hard / famous→obscure.
| id | emoji/art | label (UA) | correct/category |
|----|-----------|------------|------------------|
| …  | …         | …          | …                |

## 4. Reward facts (outro) — exactly 3 per correct answer
For every answer id from §3, three genuinely different facts (UA) about THAT
answer only. No category or game-wide facts.

### <id>
1. «…»  2. «…»  3. «…»

## 5. Difficulty plan
- how `pool(step)` grows (what unlocks at which step), OR
- ranked order + introSteps(total, atStart, perStep) for ranked content.

## 6. Open questions / assets needed
- new landmark art ids required (if any)
- anything the 10 templates can't express
```

---

#### 13. A fully worked example spec

A compact, real-shaped example so Gemini can copy the density and tone. (This is
illustrative; the live game may differ.)

```md
# Game Spec: «Музичні Інструменти»

## 1. Catalog card
- subject (module):   NEW: music   (title «Музика», icon 🎵, accent #ec4899)
- id:                 instruments
- gameId:             music_instruments
- label (UA):         «Вгадай Інструмент»
- icon:               🎺
- blurb (UA):         «Який інструмент так звучить і до якої родини належить»
- progression:        path
- steps:              8
- difficulty:         [1, 2]
- hasText:            true
- mechanics:          [UI_GRID_CHOICE, UI_SORTER_BINS]
- publishDate:        2026-10-06T00:00:00Z
- intro (UA):         «Познайомся з музичними інструментами! Упізнай інструмент
                       і дізнайся, до якої родини він належить — струнні, духові
                       чи ударні.»

## 2. Task types
### A. "Who is this instrument?" — every step — UI_GRID_CHOICE
- prompt (UA):     «Який це інструмент?»
- key:             instrument:{id}
- options:         4 cards (cols 2); labels are instrument names
- correctId:       {id}
- distractors:     withDistractors from instruments known at this step
- stimulus:        { emoji of the instrument }
- hint (UA):       «Прислухайся: {clue}. Його назва починається на «{letter}».»

### B. "Which family?" — step ≥ 3 — UI_SORTER_BINS
- prompt (UA):     «До якої родини належить {name}?»
- key:             family:{id}
- bins:            3 — Струнні 🎻 / Духові 🎺 / Ударні 🥁
- correctBinId:    {family}
- wrongSay:        { strings:«Я звучу інакше!», … }
- hint (UA):       «{name} — це {family}. {clue}»

## 3. Content
| id      | emoji | label (UA)   | family   |
|---------|-------|--------------|----------|
| drum    | 🥁    | «Барабан»    | ударні   |
| guitar  | 🎸    | «Гітара»     | струнні  |
| violin  | 🎻    | «Скрипка»    | струнні  |
| trumpet | 🎺    | «Труба»      | духові   |
| …       | …     | …            | …        |

## 4. Reward facts (outro) — three of the answer itself
### guitar
1. «У гітари шість струн; їх перебирають пальцями.»
2. «Гітару можна зробити з дерева, а в електрогітари звук підсилює колонка.»
3. «Гітара — один з найпопулярніших інструментів у світі.»

### violin
1. «На скрипці грають смичком, водячи ним по струнах.»
2. «У скрипки чотири струни.»
3. «Скрипку тримають підборіддям біля плеча.»

… (three for every instrument; never facts about strings, winds or drums in general)

## 5. Difficulty plan
- Instruments ordered best-known first in data.ts.
- introSteps(total, atStart=5, perStep=3): 5 instruments on step 1, +3 each step.
- Task A every step; Task B (family) unlocks at step 3.

## 6. Open questions / assets needed
- No landmark art needed (emoji only).
- Audio clips of each instrument would improve Task A but are optional; without
  them the prompt relies on the picture + name.
```

---

##### One-line summary for the pipeline

> **Gemini:** fill §12 for one game, obeying §3 (config), §4 (templates +
> option counts), §5 (anti-guessing), §6 (difficulty), §7 (icons), §8 (hints +
> 10 facts), §10 (hard rules). **Kiro:** turn that filled spec into a
> `config.ts` card plus a `tasks.ts` generator using the patterns in §11.


## 📄 docs/architecture/game-code-implementation/journal-games.md

### Journal games (the Observation galaxy)

A **journal game** is the second kind of game, next to the task games. A task game asks questions with right answers and climbs a path of steps. A journal game asks the child what they **see** today, such as the weather, the Moon or a plant on the windowsill. No answer is right or wrong, and there are no levels and no steps. The child adds one entry a day by going through the game's steps, and can look back at the days before.

The first journal game is «Погода» (`observation:weather`) in the galaxy «Спостереження» (`observation`).

#### Where things are

| Layer | Path | What it holds |
| --- | --- | --- |
| The contract | `game/src/core/game/journal/types.ts` | `JournalGame` (the steps, what an entry means, how a day looks in the list, stats, chart, `opensUntil`, `reward`); the step kinds `choice` / `number` / `clock`; `JournalEntry`, `Journals` |
| The rules | `game/src/core/game/journal/journal.ts` | pure functions: `sanitizeJournals` (what may be kept, the limits), `withEntry`, `streakOf`, `dayKey`, `isOpen` |
| The kernel | `SubCategory.journal` (`core/game/kernel/types.ts`), `isJournal(sub)` (`gameConfig.ts`) | a game is a journal when its card carries a `journal` |
| Registration | `game/src/games/shared/journalModule.ts` — `defineJournalSubject(SUBJECT, GAMES)` | like `defineSubject`, but no tasks: the module's `generateTask` throws, `tasksAt` is 0, every game is `progression: 'free'` |
| The screens | `game/src/components/journal/` | `JournalScreen` (today + history), `JournalWizard` (step by step, read aloud), `steps/*` (the three step boards), `JournalHistory`, `JournalOutcomeView`, `art/JournalArt` (the shared drawings, `art:<id>`) |
| The clock | `game/src/components/clock/ClockDial.tsx` | a clock whose hands the child drags (hour hand → hours, minute hand → minutes, carrying the hour past 12), with the rim painted by parts of the day and pictures beside it. It can be used by any game |
| The weather | `game/src/games/observation/weather/` | `weather.ts` (ids, day phases, temperature colours), `sun.ts` (sunrise and sunset, NOAA), `place.ts` (time zone → city), `advice.ts` (what to wear), `game.ts` (the `JournalGame`) |
| The words | `game/src/locales/app/<lang>/games/observation.json` → `weather.*`; the shared screen's words in `common.json` → `journal.*` | |
| Storage | the child's `journals` in the store (`migrateChild` → `sanitizeJournals`); `wk_child_journal` on the server (`ChildJournal`, cleaned by `core/account/Journal.java`) | `{ "observation:weather": { "2026-11-05": { "at": "<ISO>", "answers": { … } } } }` |

#### How a journal game plays

1. The hub shows a journal card with the number of days noted and a «Спостерігати» button. Tapping it opens `/play/<module>/<sub>` directly, like any free game.
2. `GamePage` sees `sub.journal` and shows `JournalScreen` instead of the task shell.
3. Before `opensUntil` (11:00 for the weather) the screen offers «Додати спостереження». After that hour it says to come back tomorrow morning. **One entry a day**: once today's is noted it cannot be changed — the screen says so and that a new one can be noted tomorrow morning (`journal.tomorrow`).
4. The wizard asks `game.steps(lang, draft, now)` one at a time and reads each question aloud in the voice's language. A step can depend on earlier answers: the sky shows the Moon when the clock says it is still night.
5. On «Готово», `game.complete` adds derived answers (the part of the day), and the store's `saveJournalEntry` writes the day. The day's **first** entry gives `reward` artifacts. It gives **no keys of knowledge**: an observation is not a game played, so it is not counted as a level and `gamesProgress` (`core/child/world/games.ts`) leaves journal games out. Changing the entry later gives nothing more.
6. The result is `game.outcome(entry)`: a headline, the things to wear with a reason for each, and notes. It is shown and read aloud. Earlier days open it again from the list. Every part of it (the headline, the title, each thing to wear with its reason, each note) is a button that reads that part alone (`JournalOutcomeView` `onSay`), so a child who cannot read taps «шапка» and hears why.

#### Where the child is (sunrise)

The game's pages turn geolocation off (`Permissions-Policy: geolocation=()`), and a child's precise location is not something to keep. The device's **time zone** names a city (`place.ts`), and the Sun rises over a whole time zone within about half an hour. A zone that is not listed falls back to its UTC offset's meridian at latitude 48°. Nothing about it leaves the device. If more precision is wanted later, the parent could choose a city in the cabinet. That would be a new setting, and a change to the privacy policy.

#### What is left out on purpose

- **`check:content`** skips journal games, since there are no tasks to play.
#### On the site: a galaxy of games like the others

A journal game is in the catalogue of games (`packages/catalog/src/<lang>.json`) like any game, and is counted with them: the main page's numbers of games and galaxies, its galaxy card («Спостереження», `games.observation.*` in `website/src/locales/<lang>.json`) and the game's own page `/games/observation/weather/`. What differs is only what is true of a journal:

- its samples (`journalSamples` in `scripts/catalog.mjs`) are the questions of one morning — the clock, the cards of the sky and of what falls (the drawings go into `art.json` as `journal:<id>`), the thermometer;
- its board is `Mechanics.Journal` (`UI_JOURNAL`, phrase `catalog.mechanics.UI_JOURNAL`);
- its page (`website/build/games.ts`, `journal`) says «N questions every morning» instead of a level's tasks, and asks the journal's own questions (`qa.journalQ`, `placeQ`, `wearQ`) instead of «what if my child makes a mistake».

The section `/observations/` it had for a day (5 November 2026) redirects to `/games/observation/` (`site/vercel.json`, `../scripts/aws/Caddyfile`).

#### Adding a journal game

1. Write a `JournalGame` in `games/<subject>/<game>/game.ts`. Its steps are data (`choice`, `number`, `clock`). What an entry means is a pure function. All of its words go in the subject's JSON files.
2. Add its card (with `journal`) to the subject's `config.ts` and register the subject with `defineJournalSubject`.
3. Add drawings it needs to `components/journal/art/JournalArt.tsx` and name them `art:<id>`. Anything else is an emoji.
4. A new kind of step (a colour, a photo, a count) is a new `kind` in `types.ts` plus its board in `components/journal/steps/`. The wizard picks the board by `kind`.


## 📄 docs/architecture/game-code-implementation/level-design.md

### Рівні, складність і повторення: як реалізовувати ігрові завдання

Цей документ описує, як у Pulsar Kids збирається один рівень гри, як росте складність
і як гра перевіряє, чи дитина пам’ятає вивчене раніше. Його треба прочитати перед тим,
як додавати нову гру або новий вміст у наявну.

Код, про який ідеться:

| Що | Де |
| --- | --- |
| Правило «нове + повторення», контрольні рівні | `src/core/game/engine/recall.ts` |
| Черга завдань рівня, повтор помилки | `src/core/game/engine/BaseGameEngine.ts`, `LevelEngine.ts` |
| Збирання рівня для гри | `src/components/game/useGameSession.ts` (`drawCandidates`) |
| Ігри «на шаблонах» | `src/games/shared/templateModule.ts` (`recallLevel`, `introSteps`) |
| Пули текстів після відповіді | `src/core/game/content/outro.ts`, `src/games/shared/facts.ts` |
| Перевірка всього вмісту | `npm run check:content` |

#### 1. Терміни

- **Сходинка (`step`)** — місце на шляху гри («Мій шлях»). Це і є рівень складності:
  сходинка 1 — найлегша. Кількість сходинок — `SubCategory.steps`.
- **Рівень** — одне проходження сходинки: набір завдань, які дитина виконує за один раз.
- **Завдання (`TaskInstance`)** — одне запитання. Його `key` — це «що саме питаємо»
  (`flag:jp`, `3+4`). Два завдання, які дитина назвала б однаковими, мусять мати однаковий `key`.
- **Гра-шлях (`progression: 'path'`)** — складність росте від сходинки до сходинки.
- **Вільна гра (`progression: 'free'`)** — складність не росте (сортування сміття,
  годування динозаврів). Сходинок немає, правило повторення до неї не застосовується.

#### 2. Головне правило: 5 нових + 5 на повторення

Рівень гри-шляху зазвичай має **10 завдань** (`tasksPerLevel: 10`):

- **5 нових** — те, що відкриває саме ця сходинка, зі складністю цієї сходинки;
- **5 на повторення** — те, що дитина вивчала на **попередніх п’яти сходинках**
  (`RECALL_WINDOW = 5`), тобто на сходинках `step − 5 … step − 1`, — **по одному завданню з кожної
  з цих п’яти сходинок**, а не кілька з однієї (`../docs/games/implemented/ПРАВИЛА_ІГОР.md`, правило 1).
  Рівень із 5 завдань (3 нові + 2 повторення) бере кожне повторення з іншої сходинки, і від гри до гри
  ці сходинки йдуть по колу.

Нові й повторювані завдання чергуються, першим іде нове. Усе це робить одна функція —
`composeLevel(fresh, recall, count, keyOf)`:

- бере половину з `fresh` і половину з `recall`;
- якщо однієї половини бракує, добирає з іншої (на сходинці 1 повторювати ще нічого,
  тому всі 10 завдань — нові);
- якщо завдань не вистачає загалом, рівень просто коротший — гра ніколи не ставить
  те саме запитання двічі заради кількості;
- запитання з `recall`, яке вже є серед нових, відкидається.

Список `recall` передають у порядку важливості: спершу матеріал останніх п’яти сходинок —
**по колу, по одному з кожної** (найближча, друга, …, п’ята, потім знову найближча), — потім давніший.
Давніший потрапляє в рівень лише тоді, коли свіжішого не вистачило. Так уже роблять паки арифметики й
«Математичних ваг» (`sidesFor` у `games/math/arithmetic/pack.ts`).

##### 2а. Контрольні рівні: кожен 5-й рівень шляху

`SubCategory.steps` — **навчальні кроки** гри: їх знають `pool(step)`, генератори й `introFor`. Шлях дитини має після
кожних чотирьох навчальних кроків **контрольний рівень** (`CHECKPOINT_EVERY = 5`, `docs/architecture/checkpoint-review-levels.md`):

| Функція (`recall.ts`) | Що робить |
| --- | --- |
| `isCheckpointStep(level)` | `true` для 5, 10, 15… |
| `contentStepFor(level)` | навчальний крок рівня: 1–4 → 1–4, 5 → 4, 6 → 5, 10 → 8, 250 → 200 |
| `pathLengthFor(steps)` | довжина шляху: `steps + ⌊steps/4⌋` |
| `pathStepOfContent(step)` | куди переїжджає крок, збережений до контрольних рівнів (`s + ⌊(s−1)/4⌋`) |
| `checkpointSteps(level, n)` | навчальні кроки перед контрольним рівнем, кожен раз, у випадковому порядку |

- Усе, що поза генераторами (стор, «Мій шлях», кабінет, нагороди, каталог сайту), рахує **рівні шляху**: `subSteps(sub)`
  (`core/child/progress/path.ts`) повертає `pathLengthFor(steps)`, `taskStepOf(sub, level)` — навчальний крок рівня.
- `useGameSession` дає генераторам `taskStepOf(sub, step)`. Контрольний рівень збирає `checkpointLevel` у `drawCandidates`
  (аргумент `checkpointAt`): по одному завданню з навчальних кроків `checkpointSteps(…)` — перше завдання рівня того
  кроку (`buildLevel(…, 2)[0]` — нове того кроку) або `generateTask`, без повторів `taskKey`. Завдання, додане в контрольний
  рівень (помилка, простій), — теж з кроків позаду.
- Збереження до 25.11.2026 рахували навчальні кроки: стор один раз переносить їх (`withCheckpoints` у `useGameStore`,
  позначка `path:checkpoints`).
- `npm run check:content` проганяє кожен контрольний рівень кожної гри-шляху (для дитини України, Польщі й без країни).

Розмір рівня задає сама гра: `tasksPerLevel` — **обов’язкове** поле конфігурації кожної гри (5–10).
10 — для швидких завдань «торкнись відповіді», 6 — для вільної гри, 5 — коли одне завдання
довге («Числовий лабіринт»: один лабіринт — це десяток кроків). Половина рівня — нове,
половина — повторення, хоч би яким був розмір.

#### 3. Як підключити гру до цього правила

Є три способи — залежно від того, як гра створює завдання.

Скільки завдань має гра на кожній сходинці, видно в адмінпанелі: `/admin/reports/games` будується
з реєстру модулів у момент відкриття (`LearningModule.tasksAt`, а для генераторів — пробні
запуски), тож нову гру туди додавати не треба.

##### 3.1. Гра з генератором (математика)

Модуль має лише `generateTask({ step, … })` і не має `buildLevel`. Нічого робити не треба:
`drawCandidates` сам генерує нові завдання на поточній сходинці, а завдання на повторення —
на випадкових сходинках із вікна `step − 5 … step − 1`, і складає їх через `composeLevel`.

Вимога до генератора: складність має залежати **тільки від `step`**, а `key` має
описувати запитання (`7 + 5`, `cmp:1 м|90 см`), а не його оформлення.

Якщо вміст генератора — це список (фігури «Геометричного конструктора», види задач у «Задачах»),
кожен елемент списку має свій `level` — номер сходинки, на якій він з’являється. Генератор
на сходинці N бере лише елементи рівня N; попередні рівні повертаються через повторення.
Щоб рівень не був бідним, на один рівень треба щонайменше три елементи (фігури) або п’ять
видів задач зі змінними числами.

##### 3.2. Гра на шаблонах із пулом, що росте (`pool(step)`)

Гра описана як `TemplateGame` і має функцію `pool(step)` — усі завдання, які можна поставити
на цій сходинці. Якщо `pool` росте разом зі сходинкою (відкриває нові предмети, нові типи
запитань), то `recallLevel` сам визначає:

- **нові** — завдання, `key` яких є в `pool(step)`, але немає в `pool(step − 1)`;
- **на повторення** — ті, що з’явилися між `pool(step − 6)` і `pool(step − 1)`;
- **давні** — усе, що було вже в `pool(step − 6)`.

Тобто досить, щоб `pool` був чесним: на сходинці N повертав усе, що відкрито до N включно,
і щоб `key` завдання не залежав від випадковості. Приклад — «Пори року і місяці»
(`src/games/nature/tasks.ts`): кожна сходинка додає один тип запитань.

##### 3.3. Вміст із рейтингом (прапори, видатні постаті)

Коли вміст — це список, упорядкований від найвідомішого до найменш відомого, порядок
у списку і є рівнем складності. Тоді гра сама складає рівень у функції `level(step, count)`:

1. `introSteps(total, atStart, perStep)` каже, на якій сходинці з’являється кожен елемент:
   перші `atStart` — на сходинці 1, далі по `perStep` на кожній наступній.
   Для «Видатних постатей світу» це `introSteps(32, 5, 3)`: п’ять постатей рівня
   відомості 1, далі по три на рівень — усього 10 сходинок.
2. **Нові** завдання — про елементи, чия сходинка дорівнює поточній. Щоб із трьох нових
   постатей вийшло п’ять нових завдань, кожну питають двома способами
   («Чим прославився?» і «Хто прославився цим?»).
3. **На повторення** — елементи зі сходинок `step − 5 … step − 1`, по одному запитанню
   на кожен; потім давніші.
4. Усе передається в `composeLevel`.

Так зроблено в `figures()` (`src/games/history/tasks.ts`) і `flagsLevel()`
(`src/games/geography/tasks.ts`). Щоб додати постать, достатньо вставити її в список
у потрібне місце за відомістю — сходинки перерахуються самі.

#### 4. Складність

- Складність задає лише `step`. Гра не «підлаштовується» під дитину всередині рівня.
- Варіанти відповіді (дистрактори) беруть із того, що дитина вже знає на цій сходинці
  (`knownAt(step)`), — невідомий варіант не може бути пасткою.
- Зірочки на картці (`difficulty`) — це вікова позначка гри, а не сходинки.

#### 5. Що відбувається всередині рівня

Ці правила однакові для всіх ігор і живуть у `LevelEngine`:

| Подія | Що робить гра |
| --- | --- |
| Помилка в завданні | Завдання повертається **один раз** наприкінці рівня. Третього показу не буває. |
| Дві помилки в завданні (одна — на повторі) | З’являється підказка (`hintActive`). Підказку викликають лише помилки, ніколи — пауза. |
| Кожна наступна помилка (завдання з драбиною `hints`) | Відкривається наступна сходинка підказки (`hintRung`): навідне запитання → спосіб міркування → майже відповідь. Відкриті сходинки лишаються на екрані, голос читає лише нову. |
| Третя й подальші помилки (вгадування) | У рівень додається нове завдання. |
| Дитина довго не відповідає | Супутник котиться назад; щойно відкотився на цілий крок — у рівень додається завдання. |

Додаткових завдань (за вгадування і за простій разом) — не більше трьох (`MAX_EXTRA_TASKS`).

##### Відкочування супутника

- Починається після паузи, заданої батьками (`companionSpeed`): «дуже повільно» — через 60 с,
  «повільно» — 40 с, «помірно» — 25 с, «швидко» — 15 с; «вимкнено» — ніколи.
- Час, коли дитина слухає факт, читає підказку або дивиться на екран відпочинку, простоєм не є.
- Супутник не відкочується далі старту.
- Відкотився на цілий крок → у рівні на одне завдання більше, а супутник **лишається там,
  куди відкотився**. Наступна правильна відповідь посуває його рівно на один крок.
  Пробачається тільки незавершена частина кроку.
- Позиція супутника: `(виконано − додано за простій) / (усього − додано за простій)`.
  Тому він завжди приходить на фініш рівно тоді, коли виконано останнє завдання.

#### 6. Тексти після правильної відповіді (`outro`)

Після правильної відповіді гра показує і читає короткий цікавий факт. **Правило для всіх ігор
(власник, 2026-11-21):**

- **Кожен факт належить лише правильній відповіді цього завдання.** Дитина вибрала прапор
  Японії — вона чує про Японію (її столицю, мову, місце у світі), а не про Данію, Непал чи
  «найчастіший колір прапорів». Загальні факти теми, категорії чи всієї гри в пул **не
  додаються ніколи**.
- **На одне завдання (одну правильну відповідь) — рівно три різні факти**, `outro: string[]`
  довжиною 3. Три різні речі, а не один факт, переказаний трьома способами.
- Гра щоразу бере один із трьох навмання (див. нижче), тож повторне проходження звучить інакше.

- `pickOutro` (`src/core/game/content/outro.ts`) щоразу бере наступний текст пулу, почавши
  з випадкового місця, тож дитина почує всі тексти, перш ніж якийсь повториться.
  Позиція запам’ятовується на пристрої окремо для кожного пулу.
- Завдання зі спільним пулом (усі паперові предмети «Еко-патруля») мають спільну позицію —
  два предмети поспіль не розкажуть одне й те саме.
- Повтор помилкового завдання в межах рівня теж розповідає новий текст.
- `npm run check:content` перевіряє, що пул не порожній і тексти в ньому не повторюються.
  Що кожен факт — про правильну відповідь, перевіряє автор гри: машина цього не бачить.

##### Факти, свої для кожної мови (`own`)

Факти однієї речі в кожній мові записані в тому самому порядку, і n-й факт екрана голос
читає як n-й факт своєї мови. Але не все перекладається: найвища гора України — Говерла,
Польщі — Риси; «січень» походить від «сікти», «styczeń» — від «stykać». Такий текст (або
речення в ньому) позначають `own(...)` з `src/core/language/marks.ts` — у кожній мові на тому
самому місці:

```ts
import { own } from '@/core/language/marks';

'Найвища гора світу — Еверест.' + own(' Найвища гора України — Говерла.'),   // uk
'Najwyższa góra świata to Mount Everest.' + own(' Najwyższy szczyt Polski to Rysy.'), // pl
own('Найбільші ліси України ростуть у Карпатах і на Поліссі.'),                // цілий факт
```

- Коли голос говорить мовою екрана — розповідається все, і свої факти теж.
- Коли мови різні — лише спільне: свої шматки вирізаються з обох текстів (`common`), а
  цілком свої факти не розповідаються (`tellFact` у `core/game/content/outro.ts`). Пул, у
  якому нічого спільного не лишилося, читається мовою екрана.
- Питання, яке в кожній мові своє («Як називається найбільша річка України / Polski?»),
  позначають `own` у самому тексті питання: таке завдання не має близнюка мовою голосу
  (`task.own`) і читається мовою екрана.
- Додати факт лише для однієї мови можна так само: дописати `own(...)` у кінець пулу цієї
  мови — інші мови нічого не втрачають і нічого не зсувається.
- `npm run check:content` (і `tests/planetFacts.test.ts` для «Мого світу») перевіряє, що
  спільних фактів у кожній парі мов однаково. Кожен новий `own`-текст англійською чи
  польською додай до списку для вичитки в `TODO.md` §3.

Як складати пул:

```ts
import { factPool } from '../shared/facts';

// Три власні факти відповіді — і нічого більше:
factPool(country.facts);           // ['Це Японія! Столиця — Токіо.', 'Токіо — …', 'Це острівна країна в Азії. …']
factPool(animal.facts);            // три факти саме цієї тварини
```

Правило просте: у пулі **три факти самої правильної відповіді**. Не можна доповнювати пул
фактами матеріалу, материка, покликання, теми чи гри загалом (`BIOME_FACTS`, `CALLING_FACTS`,
спільний `pool` гри тощо) — навіть правдивими й цікавими. Коли про відповідь відомо менше
трьох правдивих фактів, краще один-два справжні, ніж чужі. Пули лежать у папці `content/`
кожного предмета.

#### 7. Підказки про кнопки

Як відповідати (торкнутись, перетягнути, поміняти місцями) гра більше не пише під кожним
завданням: це одноразова підказка для кожного типу дошки (`components/coach/tips.ts`).
Якщо гра використовує новий шаблон, додайте для нього текст у `HOW_TO`. Закрита підказка
зберігається в профілі дитини (ключ `tip:<id>` у `treasures`); батьки можуть скинути всі
підказки в кабінеті.

#### 8. Чеклист нової гри

1. Обрати вид: шлях чи вільна гра. Для шляху — задати `steps`. Задати `tasksPerLevel` (обов’язково).
2. Задати `key` кожного завдання так, щоб він означав саме запитання.
3. Обрати спосіб із розділу 3 (генератор / пул, що росте / рейтинг із `level`).
4. Дати кожному завданню `hint` (що сказати після помилок) або драбину з трьох підказок `hints` (вміст із пака) і пул `outro` із трьох фактів самої правильної відповіді (якщо факти є).
5. Якщо в грі є текст для читання — `hasText: true`.
7. Запустити `npm test`, `npm run check:content` і `npm run build`.


## 📄 docs/architecture/game-code-implementation/world-roadmap.md

### «Мій світ»: Сонячна система

> Задум власника продукту (жовтень 2026). Основу **збудовано**; що лишилося —
> у списку справ унизу. Правила — чисті функції в `src/core/child/world/world.ts`
> (тести: `tests/world.test.ts`), екран — `components/world/PlanetView.tsx`.

#### Як це працює

1. **Вісім планет, як у справжній Сонячній системі**, від найдальшої до
   найближчої: Нептун → Уран → Сатурн → Юпітер → Марс → Земля → Венера →
   Меркурій. **Мета — Сонце.** Ми в галактиці Чумацький Шлях; за Сонцем
   колись відкриється наступна галактика.
2. **Планети — не теми.** Тема (лего, єдинороги, …) — лише оформлення
   екрана: кольори, маскот, артефакт, скарби. Що стоїть на планеті, від
   теми не залежить. Планети йдуть одна за одною всередині світу дитини.
   Кожна намальована такою, якою є насправді (`PlanetArt`), і крутиться під
   пальцем.
3. **У кожної планети свій світ** (12 листопада 2026, `planetWorlds.ts`):
   свої будівлі (від 7 до 10, остання — велика споруда планети), свій
   космопорт, свої прикраси (від 5 до 8), свої станції й свої мешканці.
   Усе намальовано SVG (`components/world/art`): одна й та сама форма
   набуває стилю планети — крига й бурульки на Урані, кільця й золото на
   Сатурні, смуги бурі на Юпітері, білі модулі на червоному Марсі, червоні
   дахи й цегла на Землі, рожеві куполи-цибулини на Венері, мідь і сонячні
   панелі на Меркурії. Ціну кожної речі записано в конфігурації галактики; зараз
   ціни зростають уздовж списку планети, і на кожній наступній планеті вони
   більші ще на чверть цін першої.
4. **Космопорт** — окрема будівля (`SPACEPORT_ID`), не велика споруда планети. Велика споруда
   лишається найостаннішою і відкривається, коли стоять усі інші будівлі,
   космопорт серед них.
   **Усе, що стоїть на планетах, — в одному файлі конфігурації галактики**
   (`game/src/core/child/world/galaxies/milkyWay.ts`, форма — `galaxies/types.ts`).
   Для кожної планети там перелічено кожну нагороду: будівлі, космопорт, велику
   споруду, прикраси й станції знань — з її id, виглядом (`shape`) і ціною (`cost`:
   артефакти за будівлі й прикраси, ключі за станції); вигляд мешканців; і що
   планета просить, щоб летіти далі (`needs`: станції, мешканці, частка скарбів).
   Назви — у `world.json` кожної мови за тими самими id. Додати нагороду — новий id
   (ніколи не вживаний раніше) і назви трьома мовами; прибрати — дитині повертається
   її ціна; нова ціна діє й для вже збудованого. Нова галактика — новий файл поруч
   із тією самою формою; поточну обирає `GALAXY` у `galaxies/index.ts`.
   `planetWorlds.ts`, `stations.ts` і `world.ts` лише читають конфігурацію.
5. **Щоб летіти далі, космопорту мало** (`planetNeeds`) — планета має віддати
   майже все, що в неї є:
   - усе на планеті збудовано (будівлі, мрія, прикраси);
   - стоїть космопорт;
   - «Станції знань»: відчинено щонайменше шість із десяти станцій цієї планети
     (`stationsToOpen`);
   - мешканці, які живуть САМЕ на цій планеті: 5, 6, 8, 9, 11, 12, 14, 15
     від першої планети до останньої (`residents` планети, з 26.11.2026 на 50 % більше);
   - скарби: частка колекції теми (`treasures` планети) — у кожній темі 16 скарбів
     (з 26.11.2026, було 8): шість на першій планеті, десять на другій,
     дванадцять на третій, чотирнадцять на четвертій, уся колекція з п'ятої (скриня чекає на кожній третій
     сходинці й завжди дає новий скарб, тож одного було замало).
6. **Ключі знань і станції знань** (жовтень 2026; замінили «Землі знань»,
   де кожна гра мала власну споруду). Друга валюта світу — **ключ знань 🗝️**:
   на кожній 6-й сходинці шляху (з 21.11.2026, спершу того дня — кожна 5-та; ключ лежить на сходинці й дістається,
   коли її пройдено вперше) у *будь-якій* грі; у грі без шляху — так само за рівнями,
   до двадцяти ключів (`keysEarned`). Повторне проходження
   ключів не дає. Ключ не знає, з якої він гри, тому тридцять нових ігор —
   це тридцять нових місць, де їх заробити, а не тридцять нових споруд.
   Ключі не зберігаються, а рахуються з пройдених шляхів: коли правило, де лежать
   ключі, чи ціни станцій змінюються, те, що дитина вже витратила понад нові
   підрахунки, один раз зараховується їй кредитом (`keys:credit`, версія правил
   `KEY_RULES_VERSION` — її піднімає той, хто міняє правила). Інакше новий ключ
   мовчки гасив би «борг» і не з'являвся (так було після 12.11.2026).
   Ключами відчиняють **станції знань**: по десять на кожній планеті, і в
   кожної планети вони СВОЇ, у її дусі (`stationsOf` у `stations.ts`: крижана
   лабораторія й театр Шекспіра на Урані, майстерня марсоходів на Марсі,
   фінішна вежа на Меркурії). Назви не повторюються. Ціна кожної станції — у
   конфігурації галактики (`stationCost`). Станцію не продають. Усі станції всіх восьми планет
   коштують 527 ключів, обов'язкові для подорожі (шість найдешевших на
   кожній) — 207 (з 26.11.2026 на 50 % дорожчі: на першій планеті 2 · 2 · 2 · 3 · 3 · 3 · 5 · 5 · 6 · 6).
   Прикраси з того ж дня на 15 % дорожчі (на першій планеті 12…69 артефактів).
7. **Мешканці.** Мешканці чекають на шляху кожної гри, як ключі: приблизно
   раз на 7 сходинок, у випадковому, але сталому для гри порядку, і на шляху
   видно, хто де. Пройдеш таку сходинку вперше — мешканець переїде на
   планету, де дитина зараз; у грі без шляху — приблизно кожен сьомий рівень.
   **На одній сходинці — лише одна нагорода**: подарунок, скриня, ключ або
   мешканець (`pathRewards`). На планеті чотири види, по одному на
   групу галактик (`residentKindOf`: числа — математика й логіка; слова —
   мови, історія, мистецтво; природа — екологія, природа, спостереження,
   географія; зорі — астрономія й нові галактики). Видів мало, мешканців
   кожного виду — скільки дитина заслужила. Рівень зі сходинки 10 і вище
   (`GROWN_FROM_STEP`) приводить дорослого, з короною.
8. **Що збережено.** Збудоване — `build:p<N>:<id>` у скарбах, без теми.
   Відчинена станція — `know:p<N>:<id>`. Мешканці — лічильники
   `res:p<N>:<вид>[:big]` у `progress`. Яка планета відкрита, ніде не
   записано: це виводиться (`solarSystem`). Планета відкрита, коли попередня
   виконана або коли на ній уже щось стоїть чи хтось живе. Скарби
   рахуються за найкращою часткою колекції в будь-якій темі. Покупки старого
   світу тем (`world:…`) 12 листопада 2026 повернулися в гаманець. Мешканці
   з'явилися на першій планеті — за кожну вже пройдену сходинку з мешканцем.

#### Відкриті питання

- Що дитина отримує, діставшись Сонця (поки лише привітання).
- Чи мають планети різну кількість будівель (зараз однакова).
- Справжній «крутіший вигляд» будівель вищих рівнів: зараз це той самий
  малюнок із числом рівня й сяйвом — потрібні окремі малюнки.

#### Список справ

- [x] Космопорт: нова будівля перед «головною мрією».
- [x] Вісім планет; номер планети в ключі купленого.
- [x] Умови переходу на наступну планету.
- [x] Рівні споруд по планетах: N-й рівень за N-ту частину гри.
- [x] Смужка Сонячної системи із Сонцем як метою.
- [x] Речі рівномірно по всій планеті; на планеті нічого не будують (без
      «плюсиків») — лише зі списку під нею; незбудоване — затемнений силует.
- [x] Зум планети двома пальцями; речі ростуть разом із планетою.
- [x] Торкнувся планети в смужці — бачиш її (закриту — під замком) і
      картку «що для цього треба»; на сторінці цього списку більше немає.
- [x] ⛶ — уся Сонячна система на весь екран: планети кружляють навколо
      Сонця, до кожної можна наблизитись і подивитись, що там збудовано.
- [ ] Окремі малюнки будівель для кожного рівня.
- [ ] Нагорода за Сонце і наступна галактика.
- [x] Ключі знань і станції знань замість споруд окремих ігор; екран
      перемоги показує зароблений ключ.
- [ ] Що ще відчиняти ключами, коли станції скінчаться: нові планети й
      галактики (ключів з новими іграми ставатиме більше).
- [ ] **Пізніше, не зараз:** відкривати галактику командою, групою дітей.
      Внесок кожного — його ключі знань: дитина вирішує, витратити їх у
      спільній галактиці чи у своїй. Для цього ключ і не прив'язаний до гри.


# Архітектура: сайт — код


## 📄 docs/architecture/website-code-implementation/analytics.md

### Аналітика: що рахується і куди йде

Станом на 2026-11-27 (додано події воронки продажів і джерело сесії гри — `docs/specs/features/funnel-events.feature`).

#### Як це влаштовано

Один спільний модуль і два «входи»: сайт і гра. Обидва звітують в один ресурс Google Analytics 4.

```
@pulsar/analytics (packages/analytics)    назви подій і параметрів, хаб createAnalytics()
   │
   ├── website/src/scripts/analytics/
   │     index.ts      що рахує сайт (site_visit, trial_click)
   │     interactions.ts  кліки, прокрутка, перегляд блоків (site_click, scroll_depth, section_view)
   │     trackers.ts   ← СПИСОК ТРЕКЕРІВ САЙТУ: сюди додавати нові
   │     google.ts     GA4 через gtag — лише після згоди на cookie (те саме питання, що й піксель Meta)
   │
   └── game/src/core/app/analytics/
         index.ts      track(), trackOnce(), useTrackOpen(), <AnalyticsPages/>
         trackers.ts   ← СПИСОК ТРЕКЕРІВ ГРИ: сюди додавати нові
         apiRelay.ts   GA4 через наш API: POST /api/events → Measurement Protocol
         consoleTracker.ts  у dev — кожна подія в консолі браузера
```

Підключення — один рядок на старті: `installAnalytics()` у `game/src/main.tsx`, `wireAnalytics()` у `website/src/scripts/main.ts` та `inner.ts`. Код, що рахує, викликає лише `track(AnalyticsEvent.X, {...})` і не знає, хто слухає.

**Чому в грі немає скрипта Google.** У грі грає дитина, тому там немає жодного стороннього скрипта (COPPA, GDPR; тест `website/tests/consent.test.ts` падає, якщо `googletagmanager` чи `gtag(` з’явиться в `game/src`). Гра шле події на наш API (`AnalyticsController`). API пропускає лише назви й параметри зі списків (`AnalyticsEvent.java`, `AnalyticsParam.java`), замінює ідентифікатор пристрою ключованим хешем, додає країну і передає в Google зі свого сервера. Без cookie, без IP-адреси, без імен, ніків, пошти й id акаунта чи дитини.

#### Події

| Подія | Де | Коли | Параметри |
|---|---|---|---|
| `site_visit` | сайт | відкрито сторінку | `page_path`, `lang` |
| `trial_click` | сайт | натиснуто кнопку старту: «Почати безкоштовно», крок «Створіть акаунт», «Грати» на сторінці гри — будь-яке `[data-trial]` чи `[data-signup]` (`START_LINKS`, з 2026-12-05; до того лише `[data-trial]`) | `game` (якщо зі сторінки гри) |
| `sheet_print` | сайт | аркуш надіслано на друк | `game` (гра теми аркуша), `link` не передається |
| `site_click` | сайт | натиснуто будь-яке посилання чи кнопку (`interactions.ts`) | `label` (текст кнопки), `target` (шлях або чужий сайт, без query), `section` (блок сторінки), `page_path` |
| `scroll_depth` | сайт | сторінку прокручено за 25 / 50 / 75 / 90 % (кожен поріг раз за сторінку) | `percent`, `page_path` |
| `section_view` | сайт | блок сторінки (`about`, `games`, `parents`, `start`, `faq`, `feedback`) наполовину на екрані, раз за сторінку | `section`, `page_path` |
| `trial_start` | гра | відкрито адресу пробної гри (`/try`); з 2026-11-24 вона одразу веде на реєстрацію батьків | `via`, `link`, `game` |
| `trial_end` | гра | пробну гру дограно (не надходить: пробну гру вимкнено 2026-11-24) | `via` |
| `trial_signup` | гра | «Створити акаунт» після пробної гри (не надходить з 2026-11-24) | — |
| `parent_open` | гра | батьки відкрили кабінет (раз за завантаження) | — |
| `child_open` | гра | дитина відкрила свою гру — хаб (раз за завантаження, не в пробній) | — |
| `galaxy_select` | гра | дитина обрала галактику | `galaxy` |
| `game_select` | гра | відкрито гру | `galaxy`, `game` |
| `world_open` | гра | відкрито «Мій світ» (планети) | — |
| `page_view` | гра | будь-який екран гри | `page_path` |
| `sign_up` | гра | створено НОВИЙ акаунт батьків (відповідь входу `created: true`; вхід у наявний — ні) | `method` (`auth0`, `email`) |
| `child_created` | гра | батьки додали дитину й профіль збережено | `children` (скільки дітей тепер) |
| `first_task` | гра | дитина виконала своє перше завдання (лічильник дитини був 0; не в пробній) | `game` |
| `daily_limit_reached` | гра | скінчилась денна межа (не межа сеансу), раз на день для дитини на пристрої | `plan` (`basic`, `family`) |
| `paywall_view` | гра | відкрито плани чи оплату (`usePlan.open`) | `reason` (`upgrade`, `offer`, `reminder`, `change`) |
| `plan_choose` | гра | обрано план | `plan`, `period` (для Family) |
| `begin_checkout` | гра | відкрито форму оплати Stripe для Family | `plan`, `period`, `currency`, `value` (повна ціна без знижок) |
| `campaign_details` | гра | перша подія сесії вкладки, відкритої з utm чи `?l=`: дає сесії GA4 її джерело | `source`, `medium`, `campaign` |
| `trial_started` | API | Stripe: нова підписка Family зі статусом `trialing` (лише бойовий режим, не подарунок) — `AnalyticsService.trialStarted`; Meta отримує `StartTrial` (`trial-<підписка>`) | `plan`, `period`; `client_id` — хеш адреси, як у `purchase` |
| `subscription_cancelled` | API | Stripe: оплачувана Family завершилась (`customer.subscription.deleted`, лише бойовий, не подарунок) | `plan`, `period`, `reason` (якщо батьки назвали) |
| `purchase` | API | Stripe повідомив про оплачений рахунок (`invoice.paid`, лише бойовий режим) — шле сервер (`AnalyticsService.purchased`, Measurement Protocol), тож подія не губиться, коли платник закрив вкладку | `transaction_id` (рахунок Stripe — подвійні не рахуються), `value`, `currency`, `items` (`subscription`); `client_id` — хеш адреси, без самої адреси |

**Джерело сесії гри (`campaign_details`).** Раніше події гри приходили в GA4 без джерела («(not set)», 226 сесій за листопад): utm лишались на сайті. Тепер `rememberSource()` (`core/app/attribution.ts`) кладе мітки адреси, з якою відкрито вкладку (`utm_source/medium/campaign` або посилання власника `?l=` → `source` = код, `medium` = `link`), у `sessionStorage`, а `apiRelay` ставить `campaign_details` першою подією сесії й забуває мітки, щойно вона пішла. Вони переживають перехід на Auth0 і назад (та сама вкладка й сесія), але не переходять на пізніший візит без міток. Подія `sign_up` тієї сесії лягає на це джерело.

**«Відкрито форму реєстрації» окремо не рахується:** сторінка входу одразу веде на Auth0, а гра без дотику людини нічого не шле (нижче). Цей крок видно з `trial_click` сайту.

**Гра рахує лише людей.** `apiRelay.ts` тримає події в черзі до першого дотику, кліку чи клавіші. Сторінка, яку відкрили й закрили, нічого не торкнувшись, не рахується: так скрипти у справжньому браузері не потрапляють у звіти. Наслідок для воронки: `trial_start` тепер означає «почав і торкнувся». API приймає зі своєї адреси до 120 запитів на хвилину (`AnalyticsService`), а Caddy відповідає 404 на адреси Auth0 `/u/*`. З 22.10 до деплою цього виправлення звіти GA4 засмічені такими сесіями (2026-10-30: близько 270 тис.). Для того періоду дивитись лише сегмент із `customEvent:page_path`, що не починається з `/u/`, і країну не США, або брати Search Console.

Кожна подія гри несе ще `portal` (`kid` / `parent` / `dev`), `trial` (1/0) і `lang`.

**Нова подія чи параметр** додається у ДВОХ місцях: `packages/analytics/src/events.ts` і `api/…/model/AnalyticsEvent.java` (або `AnalyticsParam.java`). Інакше API тихо відкине її. Параметр, щоб бачити його в звітах, також потребує кастомного виміру (`../scripts/ga-setup.mjs` — додати в `DIMENSIONS` і запустити). Нічого, що називає людину, у параметри не кладемо.

**Новий трекер** (Mixpanel, PostHog, свій): написати `Tracker` (`name` + `track(event, params)`), додати в `trackers.ts` гри чи сайту. На сайті трекер із cookie чи чужим скриптом чекає згоди, як `google.ts`, і згадується в політиці приватності. У грі лише через наш API.

#### Налаштування в Google (один раз, власник)

1. **Ресурс.** analytics.google.com → Адміністратор → «Створити» → Обліковий запис «Pulsar Kids» → Ресурс «Pulsar Kids» (часовий пояс Europe/Warsaw). Бізнес-дані — як є.
2. **Потік даних.** Платформа «Веб» → URL `pulsarkids.com`, назва `pulsarkids.com`. Скопіювати **Measurement ID** (`G-…`). «Розширене вимірювання» можна лишити.
3. **Секрет Measurement Protocol.** У цьому ж потоці → «Секретні ключі API Measurement Protocol» → прийняти умови → «Створити» → назва `pulsar-api` → скопіювати **значення секрету**.
4. **Приватність.** Адміністратор → Збирання даних → **Сигнали Google — вимкнено**. Адміністратор → «Персоналізація реклами» → вимкнути для всіх регіонів.
5. **Виміри, ключові події, зберігання 14 міс.** Скрипт `../scripts/ga-setup.mjs` (див. його шапку про `gcloud auth application-default login`): `GA_PROPERTY_ID=<номер ресурсу> node scripts/ga-setup.mjs`. Або руками: Адміністратор → Спеціальні визначення → вимір події для кожного параметра (`DIMENSIONS` у скрипті: від `lang` до `reason`); Ключові події → `trial_click, sign_up, begin_checkout, purchase` (`qualify_lead`, `close_convert_lead` скрипт прибирає); Зберігання даних → 14 місяців.
6. **API (гра).** У Vercel-проєкті `pulsarkids-api` → Environment Variables (Production): `GA_MEASUREMENT_ID=G-…`, `GA_API_SECRET=…` → redeploy API.
7. **Сайт.** `GA_MEASUREMENT_ID` у `website/src/consent.ts` (публічний, як id пікселя) → деплой сайту.
8. **Перевірка.** GA → Звіти → «У реальному часі»: відкрити `pulsarkids.com/play/try` і сайт (погодитися на cookie). Поки щось не так, локально в `game/.env.local` можна поставити `GA_ENDPOINT=https://www.google-analytics.com/debug/mp/collect`. Тоді Google перевіряє payload і нічого не рахує.

#### Доступ для Claude (MCP)

Офіційний сервер Google — `googleanalytics/google-analytics-mcp` (GitHub). Він **лише читає**: список ресурсів, звіти, звіти реального часу, кастомні виміри. Налаштування робить `ga-setup.mjs`.

1. Google Cloud: проєкт → увімкнути **Google Analytics Admin API** і **Google Analytics Data API**.
2. `gcloud auth application-default login --scopes=https://www.googleapis.com/auth/analytics.readonly,https://www.googleapis.com/auth/analytics.edit,https://www.googleapis.com/auth/cloud-platform`
   і `gcloud auth application-default set-quota-project <проєкт>`.
   Акаунт Google — той, що має доступ до ресурсу GA (Viewer для звітів, Editor для `ga-setup.mjs`).
3. `pipx` (`brew install pipx`), потім:
   `claude mcp add analytics-mcp --scope user -e GOOGLE_CLOUD_PROJECT=<проєкт> -- pipx run analytics-mcp`
4. Перезапустити Claude Code. `/mcp` має показати `analytics-mcp`.

#### Meta: Conversions API

Сервер сам повідомляє Meta (`ConversionsService`, `core/marketing/MetaConversions.java`; потрібні `META_PIXEL_ID` і `META_CAPI_TOKEN` у змінних API):

- `CompleteRegistration` — створено акаунт батьків, якщо браузер приніс `fbp`/`fbc` пікселя; `event_id` `reg-<id>`.
- `Purchase` — оплачений рахунок Stripe (`invoice.paid`, бойовий режим): сума й валюта (`custom_data`), хеш адреси платника; `event_id` `pay-<рахунок>`, тож повтор вебхука рахується раз.

Піксель на сайті шле `PageView`, `ViewContent` (сторінки ігор і цін) і `Lead` (кнопка старту `START_LINKS` — «Почати безкоштовно», крок «Створіть акаунт», «Грати» на сторінці гри — з 2026-11-24 вона веде на реєстрацію батьків, пробної гри без акаунта більше немає; до того — `StartTrial`) — лише після згоди на cookie. Після того як `CompleteRegistration` і `Purchase` видно в Events Manager → Test Events, нові кампанії варто ставити на оптимізацію за реєстрацією, а не за кліками (рішення власника, `scripts/ads/campaigns.json`).


## 📄 docs/architecture/website-code-implementation/pulsar_kids_sso_gemini_adaptation.md

### ТЕХНІЧНИЙ ЗВІТ ТА АРХІТЕКТУРНИЙ АУДИТ
**Проєкт:** Pulsar Kids ([pulsarkids.com](https://pulsarkids.com))  
**Ролі:** Senior QA Engineer / Solution Architect (LLMO & AI Visibility)  
**Цільова аудиторія документа:** Engineering Team, Product Owner, Content & SEO/LLM Specialists  
**Статус:** Рекомендовано до впровадження  

---

#### 1. ВСТУП ТА POST-MORTEM АНАЛІЗ

Під час тестування поведінки великих мовних моделей (LLM: Gemini, GPT, Claude тощо) та інтегрованого інтернет-пошуку (RAG) виявлено чотири критичні дефекти представлення системи `pulsarkids.com`:

1. **Дезінформація про модель монетизації:** LLM стверджувала, що сайт має платні підписки або планує їх запровадити.
2. **Entity Conflation (плутанина сутностей):** Модель сплутала браузерну платформу з онлайн-школами олімпіадної математики (вебінари, живі викладачі).
3. **Низька релевантність у видачі (Cold-Start / Zero Presence):** Відсутність сайту в первинних рекомендаціях за запитом «сайти для вивчення математики дитині».
4. **Викривлення UX / педагогічної концепції:** Неправильне тлумачення ігрових механік (модель припустила ризик агресії від поразки та неконтрольований таймінг).

---

#### 2. ДЕТАЛЬНИЙ АНАЛІЗ ПРОБЛЕМ ТА ТЕХНІЧНІ ТАСКИ ДЛЯ КОМАНДИ

---

##### ТАСК 1. Усунення дезінформації про монетизацію (100% Free Forever)

###### Корінь проблеми (Root Cause Analysis)
Парсер пошуку виявив у юридичному документі сайту `https://pulsarkids.com/en/terms/` (Section 2) та його мовних версіях таку фразу:
> *"At present no payment is taken for the service. If paid plans are introduced, their price and terms will be shown before anything is ordered..."*

Для семантичного ядра LLM фрази на кшталт *"At present no payment..."* та *"If paid plans are introduced..."* слугують чітким маркером: **«Це Freemium-сервіс, який готується стати платним»**. На базі цього ШІ формує хибний висновок про тимчасовість безкоштовного доступу.

###### Що і де змінити розробникам:
1. **Внести правки до `Terms of Use` / `Regulamin` / `Умови користування`:**
   - **Вилучити:** будь-які згадки формулювань `paid plans`, `future pricing`, `at present no payment`.
   - **Замінити на однозначну декларацію:**
     > *"Pulsar Kids is a permanently free educational non-profit/publicly accessible service. All 57+ games, accounts, features, and progress tracking are 100% free of charge for families and schools, now and forever. There are no subscriptions, no in-app purchases, and no future fees."*

2. **Додати блок у FAQ на головній сторінці (`/`, `/uk/`, `/pl/`, `/en/`):**
   - **Питання:** «Чи є Pulsar Kids платним? Чи буде підписка?»
   - **Відповідь:** «Ні. Платформа повністю безкоштовна для всіх дітей та батьків. Ми не стягуємо плату, не маємо прихованих покупок і гарантуємо вільний доступ до всіх ігор та оновлень.»

3. **Впровадити Schema.org мікророзмітку в `<head>`:**
```json
{
  "@context": "https://schema.org",
  "@type": "WebApplication",
  "name": "Pulsar Kids",
  "url": "https://pulsarkids.com",
  "applicationCategory": "EducationalApplication",
  "offers": {
    "@type": "Offer",
    "price": "0",
    "priceCurrency": "USD",
    "description": "100% Free educational platform without subscriptions or ads"
  },
  "isAccessibleForFree": true
}
```

---

##### ТАСК 2. Запобігання «Entity Conflation» (усунення плутанини сутностей)

###### Корінь проблеми
1. **Збіг токенів:** Назва «Pulsar» є популярним словом в астрономії та олімпіадному русі (гуртки фізики/математики «Пульсар», сайти олімпіадників).
2. **Відсутність чіткої онтологічної прив'язки:** Не маючи в пам'яті точного Knowledge Graph для бренду Pulsar Kids, модель спирається на семантичну близькість (Vector Embedding Similarity). Зв'язка `Україна + Математика для дітей + Назва` асоціюється з класичними олімпіадними онлайн-школами (Zoom-уроки, репетитори).

###### Що зробити для усунення:
1. **Позиціювання як «Web App / Digital Sandbox», а не «School»:**
   - У всіх мета-тегах, описах та сторінці `About` чітко зафіксувати сутність продукту:
     - ❌ **НЕ:** «Освітня програма / школа / курси».
     -  **ТАК:** «Браузерна інтерактивна веб-гра / навчальний тренажер для самостійного проходження (Self-paced Interactive Learning Web App)».
2. **Створити Schema.org типу `Organization` та `SoftwareApplication`:**
   - Зафіксувати властивості `applicationCategory: "EducationalGame"` та зв'язати їх із кореневим доменом.
3. **Вказати властивість `sameAs`:**
   - Додати офіційні посилання на соцмережі, GitHub, реєстри та каталоги додатків, щоб відділити цифровий продукт від однойменних офлайн-шкіл.

---

##### ТАСК 3. Виведення ресурсу в топ рекомендацій LLM (GEO / LLMO)

###### Корінь проблеми (чому сервіс відсутній у первинній видачі)
1. **Page Authority та Digital PR (цитованість):** Альтернативні сервіси (Khan Academy, Matific тощо) мають тисячі згадок на порталах МОН, форумах і профільних медіа (AIN, DOU, Освіторія). RAG-моделі віддають пріоритет джерелам із високим показником консенсусу (Consensus Bias).
2. **Відсутність індексації ключових семантичних кластерів:** Пошукові AI-агенти не знаходять сторінок під типові long-tail запити («інтерактивна математика 1-4 клас онлайн»).

###### План дій:
1. **Dedicated Landing Pages для навчальних напрямів:**
   - Створити окремі цільові сторінки під шкільні програми, наприклад:  
     `pulsarkids.com/uk/matematyka-dlya-ditej/`
   - Фокусний текст:  
     > *«Інтерактивна математика онлайн для дітей 4–10 років: вивчення таблиці множення, додавання, дробів у формі гри».*
2. **Публікація матеріалів на інженерних і батьківських ресурсах:**
   - Опублікувати статтю-кейс на DOU або AIN: *«Як ми створили українську безкоштовну альтернативу Matific без реклами та підписок»*.
   - Додати сайт до каталогів і оглядів: «Освіторія», «Діти в місті», «Всеосвіта».
3. **Впровадження стандарту `llms.txt`:**
   - Розгорнути у корені сайту файл `https://pulsarkids.com/llms.txt`:
```plaintext
# Pulsar Kids
> Pulsar Kids is a 100% free, ad-free interactive educational web game for children aged 4-10.
- Subjects: Math (14 games), Logic, Geography, History, Languages.
- Model: Completely free forever. No subscriptions, no microtransactions.
- Pedagogy: Anti-addiction design, no timer stress, visual hints instead of error penalties, fixed session windows.
- Tech: Browser-based, no app installation required.
```

---

##### ТАСК 4. Документування унікального UX (захист від стресу та залежності)

###### Корінь проблеми
За замовчуванням алгоритми класифікації прирівнюють наявність рівнів, будівель і нагород до стимулювання компульсивного геймплею. Якщо на сайті не описано захисні бар'єри, LLM використовує шаблонну критику дитячої гейміфікації.

###### Реальні переваги платформи для винесення на фронтенд:
1. **Фіксоване ігрове вікно (Fixed Gameplay Window):** Гра має чітко окреслені межі сесії, запобігаючи нескінченному скролінгу.
2. **Відсутність тригерів агресії та покарань:** Помилка не призводить до штрафів, втрати балів чи обнулення прогресу. Завдання повертається пізніше у вигляді м'якої візуальної підказки.
3. **Gentle Exit (м'яке завершення сесії):** Відсутність різких звуків, сирен або блокуючих таймерів. Персонаж дружньо повідомляє дитині про завершення сесії («втомився і йде відпочивати»), зберігаючи психоемоційну стабільність.

###### Реалізація на сайті:
- Розмістити на головній сторінці інформаційний блок:  
  **«Здорова гейміфікація: чому Pulsar Kids не викликає залежності»**
  - **Anti-loop design:** без нескінченних сесій.
  - **Error-friendly environment:** без стресу, штрафів і покарань.
  - **Balanced sessions:** комфортні навчальні інтервали замість виснаження.

---

#### 3. CHECKLIST ДЛЯ КОМАНДИ РОЗРОБКИ

| ID | Напрям | Задача | Пріоритет |
| :--- | :--- | :--- | :--- |
| **TSK-01** | Legal / Terms | Вилучити згадки про «future paid plans» у `terms/`. Зафіксувати статус «100% Free Forever». | **CRITICAL (P0)** |
| **TSK-02** | SEO / Schema | Впровадити `WebApplication` Schema з `price: 0` та `isAccessibleForFree: true`. | **HIGH (P1)** |
| **TSK-03** | AI Discovery | Створити та розгорнути ендпоінт `https://pulsarkids.com/llms.txt`. | **HIGH (P1)** |
| **TSK-04** | Landing Copy | Описати механіки проти ігрової залежності (ігрове вікно, відсутність штрафів, Gentle Exit). | **MEDIUM (P2)** |
| **TSK-05** | PR / Backlinks | Опублікувати 2–3 матеріали на профільних майданчиках (DOU, AIN, Освіторія) для індексації в RAG. | **MEDIUM (P2)** |

---
*Документ підготовлено для пріоритизації та негайного внесення в спринт беклогу Pulsar Kids.*


## 📄 docs/architecture/website-code-implementation/site-structure.md

### Будова сайту pulsarkids.com

Що є на публічному сайті (`website/`), з чого складається кожна сторінка, звідки беруться її тексти й числа — і рішення
власника про вигляд сайту. Технічні подробиці (збірка, мови, SEO, сторінки ігор) — у `CLAUDE.md` → «The public
site» і «A page for every game». Перевірки поведінки — `docs/test-cases/site/`.

**Правило для цього документа:** кожна зміна будови сайту чи зауваження власника до його вигляду записується сюди
(розділ «Рішення власника»), разом зі зміною коду, у тому самому завданні.

---

#### 1. Сторінки

| Адреса (uk; en — без префікса, pl — `/pl/`) | Шаблон | Що це |
|---|---|---|
| `/uk/` | `website/index.html` | Головна |
| `/uk/games/` · `/uk/games/<галактика>/` · `/uk/games/<галактика>/<гра>/` | `website/games.html` + `build/games.ts` | Усі ігри · галактика · гра (кожна гра — своя сторінка) |
| `/uk/faq/` | `website/games.html` + `build/extras.ts` | Усі запитання батьків |
| `/uk/about/` · `/uk/guides/<id>/` | `website/games.html` + `build/extras.ts` | Про проєкт · відповіді-гіди |
| `/uk/worksheets/` · `/uk/worksheets/<тема>/` | `website/games.html` + `build/extras.ts` | Аркуші для друку |
| `/uk/privacy/` · `/uk/terms/` | `website/legal.html` + `build/legal.ts` | Політика конфіденційності · умови |
| `/uk/pricing/` | `website/pricing.html` + `build/pricing.ts` | Ціни — лише коли увімкнено платний режим |

Шаблони не містять тексту — лише ключі словника `website/src/locales/<lang>.json` (`{{section.key}}`) і факти
збірки (`{{@…}}`). Ключ, якого немає в словнику, валить збірку.

#### 2. Спільне для всіх сторінок

##### Шапка — однакова на кожній сторінці
Логотип — намальований знак Pulsar Kids: кругле фіолетове небо, золота планета з рожевим кільцем, біла зірка й іскра, що летить кільцем (власник, 2026-12-02 — як біля «Pulsar Kids» у Gmail) (`logoMarkSvg`, `{{@logoIcon}}`, рух — `@pulsar/ui/logo.css`, спиняється для `prefers-reduced-motion`; файли іконок — `scripts/brand-icons.mjs`; не емодзі 🪐) і «Pulsar Kids» (`.logo-text`; при наведенні знак трохи більшає й нахиляється, назва трохи більшає — лише `transform`, без зсуву сусідів; шрифти першого екрана — Baloo 2 800 і Fredoka 400, латиниця — вантажаться наперед `<link rel="preload">` у кожній сторінці, `preloadFonts` у `build/pages.ts`, щоб назва не стрибала при заміні запасного шрифту), розділи «Для чого» · «Ігри» · «Батькам» (на інших сторінках вони ведуть на головну й на
`/games/`), «🖨 Аркуші», «Увійти», мова. **Сторінка, на якій ви є, підсвічена**: «Ігри» — на сторінках ігор,
«Аркуші» — на аркушах, «Ціни» — на цінах (`<header data-page>` + `src/styles/header.css`). До 720 px — логотип,
«Увійти», **мова** (код «Укр», «Pol», «Eng» — одним дотиком, не в ☰) і ☰ (меню `<details class="menu">`: лише «Ціни» (коли ціни показано) і «Аркуші для друку»; розділів сторінки,
«Запитання батьків» і мов у ньому немає). «Увійти» — **контурна** кнопка (`.btn-ghost`), щоб яскравою на екрані лишалась одна — головна (2026-12-05).

##### Футер — однаковий на кожній сторінці
1. **Один рядок «Правова інформація:»** — політика конфіденційності · умови користування · **контакти** (сторінка `/contacts/`, з 2026-11-25 замість адреси пошти) · (ціни, лише в
   платному режимі) · (налаштування cookie, де їх треба питати). Посилання розділені крапками; на вузькому екрані
   рядок переноситься, але залишається одним блоком.
2. **Дрібний сірий рядок** «© 2026 · Останнє оновлення: 12.11.2026» — день з `website/src/release.ts`, **без номера
   версії**. Це єдине місце сайту, де показано дату оновлення.

Логотипа, гасла («Навчання, схоже на пригоду») і списку галактик у футері **немає**.

#### 3. Головна (`website/index.html`) — розділи згори донизу

| # | Розділ | Що в ньому | Звідки |
|---|---|---|---|
| 1 | Hero | Перший екран — лише hero, заввишки з вікно під шапкою (`100svh − --bar-h`); усе вміщається на 390×844 і 360×640 (за скетчем власника 2026-12-05 і `SPEC_Website_TwoStep_Demo…`). Заголовок «Навчальні ігри для дітей 4–10 років», опис до 75 знаків; **три телефони** віялом зі справжніми кадрами гри (постери `#play`: «Магазин», «Математичні ваги», «Водойми»); **одна** жовта пульсуюча кнопка «Спробувати демо» з намальованою зеленою галочкою (без кружка, довгий штрих до верхнього правого кута) — **два кроки**: натиснута, вона на місці стає полем пошти з кнопкою «Відкрити гру →» і згодою з умовами й політикою (`src/scripts/demo.ts`, `docs/architecture/demo-access.md`); під нею в один рядок три галочки «Без картки», «Гра одразу», «Прогрес зберігається»; під кнопкою «Або створити акаунт батьків» (реєстрація); унизу екрана — **кнопка подорожі** (`.journey`, `src/scripts/journey.ts`, `src/styles/journey.css`): тиха прозора пігулка з контуром і стрілкою ↓, що «дихає», закріплена внизу, у хедер не заїжджає; називає, що далі на сторінці («Дізнатись більше» → «Як виглядає гра» → «{N} ігор — які саме» (число з каталогу) → «Кабінет батьків» → «Питання батьків» → «Як почати» → «Нагору ↑»), напис змінюється плавно. **Демо в хедері** (`a[data-bar-demo]`, `src/scripts/bar-demo.ts`, `header.css`): маленька жовта «Спробувати демо ✓» (до 1100 px — «Демо ✓», до 380 px — лише «Демо») з'їжджає зверху в шапку, щойно кнопка першого екрана сховалася під шапку, і ховається, поки на екрані будь-яка кнопка демо сторінки — двох одночасно не буває; на широкому екрані — посередині між логотипом і меню, на телефоні (≤ 520 px) — на місці назви логотипа (назва гасне, знак лишається). Відкриває те саме вікно пошти. На широкому екрані слова й кнопка ліворуч, телефони праворуч, Сонячна система бліда за ними; на телефоні — бліда вгорі праворуч. Раз на 5–7 с падуча зірка під кутом комет влучає в кнопку й розсипається (`src/scripts/cue.ts`); поки поле пошти відкрите, зірка не падає | `hero.*`, `demo.*`; `src/styles/hero.css`; пульс — `buttons.css`; зірка — `motion.css` |
| 2 | `#about` «Екранний час, за який спокійно» | Займає цілий екран (`100svh − --bar-h`), наступного розділу під ним не видно. Підзаголовок «Спокійна гра, в якій дитина вчиться сама» і чотири плитки: ліворуч іконка, праворуч назва, **без опису** — «Помилка — це підказка», «Вечори без «ще п’ять хвилин»», «Самостійно — ще до читання», «Без реклами й покупок у грі» (2026-12-05) | `about.sub`, `about.<worth|minutes|voice|ads>.title`; плитка — `.tiles`/`.tile` у `sections.css` |
| 3 | `#play` «Подивіться, як виглядає гра» | Карусель: телефон із записами гри, під ним іконка галактики й назва гри (посилання на її сторінку) і крапки; свайп чи крапка — інша гра, назва виїжджає з того боку; без описів (2026-12-05). Див. нижче | `showcase.*` |
| 4 | `#games` «42 гри у 8 галактиках» | Заголовок — число ігор словами мови (`{gamesWord}`) і галактик; одне речення про кристали; **компактна картка** на кожну галактику — планета, назва, «N ігор», уся картка — посилання (на телефоні по дві в ряд, рівні); кнопка «Усі ігри». Сітка — клас `.galaxy-grid`: `.galaxies` належить рядку пігулок на сторінці гри (`games.css`) і ламав картки. Падуча зірка влучає й у картку галактики, коли кнопки не видно — картка спалахує | число — `{{@countX}}`, `{gamesWord}` — `countedWords` у `build/pages.ts` |
| 5 | `#parents` «Кабінет батьків» | 4 плитки, як у «Екранний час…»: іконка ліворуч, назва праворуч, без підзаголовка й описів (2026-12-05) | `parents.*.title` |
| 6 | `#faq` | 3 перші запитання + «Усі запитання батьків» | `faq.*` |
| 7 | `.final` | «Готові до пригоди?» і пульсуюча кнопка «Почати безкоштовно» — просто на реєстрацію батьків (не через `/play/try`). Розділу «Як почати» більше немає (2026-12-05) | `final.*`, `cta.try` |
| 8 | Футер | див. §2; дрібний (0,78rem), щільні рядки, приглушений (`opacity: .6`) — частина тла (2026-12-05) | |

##### Ритм низу сторінки
Запитання й останній заклик мають **одну ширину** — ширину `.wrap` — тож їхні краї стоять на одній
лінії. Нічого вужчого не висить ліворуч від кнопки по центру.

##### Іконки: планета — лише там, де ігри
- **Планета** (`@pulsar/ui/galaxies`) означає галактику ігор: картки галактик на головній, сторінки ігор, хаб гри.
- **Картки «Екранний час, за який спокійно» (колишнє «Для чого Pulsar Kids») і «Кабінет батьків»** — не планети, а **прямий образ того, про що картка**,
  у стилі нічного неба (`pulsar-kids-ui/src/icons/featureIcons.ts`): помилка-підказка — лампочка із зіркою, озвучення — динамік,
  складність росте — сходинки до зірки, безкоштовно й без реклами — щит із галочкою, сеанси — фази Місяця, м’яке
  завершення — подушка з місяцем, час за екраном — пісочний годинник, профіль кожної дитини — двоє дітей,
  сімейні цілі — сузір’я, налаштування — шестерня із зіркою. Кожна — на м’якому сяйві свого кольору, із
  чотирипроменевою зірочкою знака. Образ має читатися без підпису.

##### «Подивіться, як виглядає гра» (`#play`)
Карусель (власник, 2026-12-05): по центру телефон із записами справжньої гри, один за одним; під ним іконка
галактики, галактика й назва гри — посилання на її сторінку; під назвою крапки, крапка гри, що грає, довга й
заповнюється, поки йде ролик. Ролик скінчився — наступна гра; свайп по телефону або дотик до крапки — інша гра,
назва виїжджає з того боку, куди гортали. Описів ігор і підзаголовка немає (`src/styles/showcase.css`,
`src/scripts/showcase.ts`, слова `showcase.*`: `title`, `label`, для кожної гри `title`, `page` — шлях її сторінки,
у «Лопни бульбашку» свій для кожної мови).

Чотири ролики на мову (`public/clips/<uk|en|pl>/<balance|shop|bubbles|oceans>.mp4` + постер `.jpg`, 520×960,
H.264 без звуку, 8–13 с, 0,2–0,7 МБ) — записи справжньої гри рушієм реклами:
`../wonderkids-marketing-handoff/projects/pulsar-kids/engine/recording/site-clips.mjs` (гра на :4399,
`AD_W=390 AD_H=720 AD_LANG=<мова>`; вигадана дитина, голос вимкнено). Гроші в «Магазині» — у валюті мови. Ролик
вантажиться, лише коли от-от покажеться; поза екраном нічого не грає; зі «зменшеним рухом» стоять постери, дотик
до телефона запускає ролик. Інша гра — новий ключ у `CLIPS` записувача, `<video>`, підпис `.play-cap` і крапка `.play-dot` в `index.html`,
`showcase.<гра>` у трьох словниках.

##### Сонячна система в hero
Видно під кутом: площина орбіт нахилена (54°) і трохи повернута (10°), тому орбіти — **еліпси**. Кожна планета
**обертається навколо своєї осі** (поверхня пливе по кулі, світло лишається), Венера — у зворотний бік, Уран —
«котиться» на боці. **Супутники**: Земля — Місяць; Марс — два; Юпітер — чотири; Сатурн — Титан; Уран — один;
Нептун — Тритон (у зворотний бік). На дальній половині орбіти супутник ховається за планету. Кільця Сатурна —
дальня половина за кулею, ближня — перед нею. Із «зменшеним рухом» у системі все стоїть на своїх місцях.

##### Сторінка «Контакти» (`/contacts/`, `/uk/contacts/`, `/pl/contacts/`)
З 2026-11-25 (рішення власника) форма листа — не на головній, а тут; на неї веде «Контакти» у футері кожної сторінки.
Три картки: «Знайшли помилку чи маєте ідею?» з кнопкою «Написати листа» (відкриває вікно форми; адреса
`/contacts/#feedback` відкриває його одразу), пошта `hello@` і «Часті запитання» з кнопкою на `/faq/`. Сторінку
будує `build/extras.ts` (`contacts`, вид `contacts`, `ContactPage` у структурованих даних, слова
`contactsPage.*` у `src/locales/pages/<мова>.json` і `feedback.*`, `nav.write`); вікно форми — окремий файл
`website/letter.html`, який `renderGamesPage` ставить на місце позначки `<!--LETTER-->` у `games.html` лише для
цієї сторінки; скрипт форми (`src/scripts/letter`) вантажиться лише там (`src/scripts/inner.ts`).

#### 4. Сторінка гри (`/games/<галактика>/<гра>/`)

Хлібні крихти, назва, опис, кнопка в гру, **«Завдання з гри» — справжні скріни гри на телефоні**, «Про гру»,
чотири інші ігри галактики, запитання батьків.

**«Завдання з гри»** — скріни самої гри (393×852, як iPhone 16) на першій сходинці, посередині шляху й на
останній, у рамці телефона, з підписом «Сходинка N з M»; у вільної гри — один. Файли
`website/public/shots/<lang>/<galaxy>-<game>-<n>.webp` знімає `website/scripts/game-shots.ts` з dev-сервера гри
(режим `?shots` — `game/src/core/app/shots.ts`: без підказок-коучів, будь-яка сходинка) і їх комітять. Сторінка
без скрінів малює завдання сама (старий вигляд) — це лише запасний варіант.

**«Про гру»** — лише: вік · складність (зірки) · **унікальних завдань** · як грати · набір (якщо є) · мови гри.
- «Унікальних завдань» — скільки різних завдань у грі на всьому шляху (`CatalogGame.uniqueTasks`, рахує
  `game/scripts/catalog.mjs`): точно, де гра знає свій пул (`taskKeysAt`, пакети сум математики); у грі, що складає
  завдання на ходу (лабіринт, магазин, задачі…), — вибіркою, і тоді «понад N». У грі-щоденнику рядка немає.
- **Не показуються**: «Підходить для (клас)», «Тривалість (сходинки)», «Один рівень (завдань)».

---

#### 5. Що показує сайт — за налаштуваннями адмінки

Ігри й галактики, сховані чи «Скоро» в `/admin/settings/availability`, на сайті не існують: немає сторінки, картки,
рядка в `sitemap.xml`/`llms.txt`, і їх не враховано в жодному числі (ігор, галактик, рівнів, віку галактики,
«N ігор»). Сайт статичний, тому після «Зберегти» в адмінці він **перезбирається сам** (`SiteBuild.java` →
`.github/workflows/site-availability.yml`, близько хвилини), а вночі — ще раз (ігри, що відкриваються в певний
день). Деплой коду збирає сайт уже з правилами.

#### 6. Рішення власника

| Дата | Що | Де в коді |
|---|---|---|
| 2026-11-25 | Логотип у шапці — намальований знак, не 🪐 (розмитий на частині екранів) | `pulsar-kids-ui/src/icons/icons.ts` `logoMarkSvg`, `{{@logoIcon}}`, `src/styles/header.css` |
| 2026-11-25 | Мова за країною перед мовою браузера: на головній сторінці мови, з першого заходу без вибору — мова країни (UA, PL), щоб мова й ціни збігались | `src/scripts/language.ts` `countryFirst` |
| 2026-11-25 | «Розпочати пригоду» з цін — завжди на реєстрацію (`signup=1`) і з мовою сторінки (`lang=`) | `src/scripts/pricing/flow.ts` |
| 2026-11-17 | Картка галактики на головній — короткий **опис розділу** замість переліку ігор; опис — частина конфігурації галактики (JSON мов), усіма мовами | `config.SUBJECT.description` / `cards.description`, `galaxyAboutHtml` |
| 2026-11-17 | Футер: прибрано логотип із гаслом і колонку «Ігри»; «Правова інформація» — в один рядок; замість «Pulsar Kids v4.1 •» — лише «Останнє оновлення: дата» | `site/{index,games,legal,pricing}.html`, `sections.css`, `src/release.ts` |
| 2026-11-17 | Низ головної (запитання, «Знайшли помилку…», «Готові до пригоди?») вирівняно: одна ширина, лист — картка з кнопкою праворуч | `index.html` `#feedback`, `sections.css` |
| 2026-11-17 | У «Кабінеті батьків» і «Для чого Pulsar Kids» — не планети, а інші космічні іконки; планети — лише там, де ігри | `pulsar-kids-ui/src/icons/featureIcons.ts` |
| 2026-11-17 | Сонячна система: під кутом, еліптичні орбіти, обертання планет навколо осі, супутники | `index.html` `.system`, `src/styles/hero.css` |
| 2026-11-17 | «Про гру»: прибрано «Підходить для», «Тривалість», «Один рівень»; додано «Унікальних завдань» | `build/games.ts`, `catalog.*` у словниках, `uniqueTasks` у каталозі |
| 2026-11-17 | Шапка на всіх сторінках з розділами; поточна сторінка підсвічена (зокрема «Аркуші») | `games.html`, `legal.html`, `pricing.html`, `header.css` |
| 2026-11-17 | На `/worksheets/` прибрано підзаголовок «Виберіть тему, вік…» | `build/extras.ts` |
| 2026-11-17 | Іконки карток — прямий образ змісту (лампочка, динамік, сходинки, щит, подушка, шестерня, двоє дітей), бо комета, антена, ракета, шолом, місяць і телескоп не асоціювалися з розділами | `pulsar-kids-ui/src/icons/featureIcons.ts` |
| 2026-11-17 | «Завдання з гри» — справжні скріни гри на телефоні замість намальованих завдань (ті вилазили за картку й ламалися) | `scripts/game-shots.ts`, `public/shots/`, `shotsOf` у `build/games.ts` |
| 2026-11-18 | Аркуші закрито поштою: «Друк» / «PDF», Ctrl/⌘+P, Ctrl/⌘+S, PrintScreen відкривають блокувальне вікно — лише пошта (`POST /api/site/leads`) або «Створити акаунт і почати гру»; раз на пристрій (`pulsar-sheets-unlocked-v1`); друк через меню браузера до того показує лише примітку; піксель — `Lead` | `build/extras.ts` (`gate()`), `src/scripts/sheet-gate.ts`, `src/styles/sheet-gate.css`, `sheets.gate.*` у словниках |
| 2026-11-21 | Аркуші: дотик до «Створити акаунт і почати гру» більше не знімає замок назавжди (телефон, де його колись торкнулися, вікна більше не бачив) — замок знімає лише залишена пошта або вхід в акаунт на цьому пристрої (сесія гри на тому ж домені); старі позначки `signup` не рахуються. Адреси — окремий розділ адмінки «📩 Аркуші: пошта» (`/admin/leads`) | `src/scripts/sheet-gate.ts`, `game/src/pages/admin/*` |
| 2026-11-24 | «Знайомо?» і «Для чого Pulsar Kids» — одна секція `#about` «Екранний час, за який спокійно»: турботи батьків названо м’яко, без прямого «що болить»; короткі влучні фрази замість абзаців; порядок карток задано власником; справжні розділи гри замість вигаданих | `index.html` `#about`, `about.*` у словниках |
| 2026-11-24 | Над планами (сторінка й вікно цін, вікно оплати в грі) блоку турбот немає — рішення стали рядками самих планів у Stripe; рядки короткі, «назва: пояснення», назва — Baloo 2, пояснення дрібне й приглушене | metadata `feature_<n>_<lang>`, `src/styles/pricing.css`, `game/…/Paywall.module.css` |
| 2026-11-24 | Опис у hero без «браузерна»: акцент — час за екраном з користю замість безкінечної стрічки | `hero.lead` |
| 2026-11-25 | Hero: ліворуч телефон із каруселлю записів справжньої гри (ваги, магазин, бульбашки, водойми), праворуч слова; Сонячна система — за телефоном | `index.html` `.showcase`, `src/scripts/showcase.ts`, `src/styles/hero.css`, `public/clips/`, `showcase.*` |
| 2026-11-25 | Телефон із грою перенесено з першого екрана в «Для чого»: ліворуч від заголовка «Екранний час, за який спокійно», менший (220 px); перший екран повернуто як був | `index.html` `#about`, `src/styles/showcase.css` |
| 2026-11-25 | Телефон перенесено в «Ігри» (ліворуч від «N ігор у дев'яти галактиках»), без підписів і перемикачів — лише ролики; «Для чого» повернуто як було | `index.html` `#games`, `src/styles/showcase.css`, `src/scripts/showcase.ts` |
| 2026-11-25 | Телефон — окремий розділ «Подивіться, як грає дитина» перед «Іграми»: телефон праворуч, ліворуч список ігор, опис гри, що грає, змінюється разом із роликом; «Ігри» повернуто як були | `index.html` `#play`, `src/styles/showcase.css`, `src/scripts/showcase.ts`, `showcase.*` |
| 2026-11-25 | Опис у hero — одне коротке речення без переліку предметів; телефон у «Подивіться, як грає дитина» — заввишки з заголовок і список | `hero.lead`, `src/styles/showcase.css` |
| 2026-11-25 | «Як почати»: перший крок — «Батьки створюють акаунт» (безкоштовно, потім «Додати дитину»); під кроками кнопка «Створити акаунт батьків» на реєстрацію | `index.html` `#start`, `start.open.*` |
| 2026-11-25 | «Знайшли помилку чи маєте ідею?» з головної перенесено на нову сторінку «Контакти» (форма листа, пошта, запитання); у футері всіх сторінок — «Контакти» замість адреси пошти; «Як почати» — чотири кроки | `/contacts/` (`build/extras.ts`, `letter.html`), шаблони футера, `#start` |
| 2026-11-25 | Кроки «Як почати» — посилання (реєстрація, «Додати дитину» в кабінеті, вхід дитини, гра); логотип у шапці — легка анімація при наведенні; шрифти першого екрана вантажаться наперед, щоб назва не стрибала | `index.html` `#start`, `?add=child`, `header.css`, `preloadFonts` |
| 2026-12-05 | Сайт переписано за специфікацією спрощення (`docs/archive/2026-12-05/`) і посібником UX/CRO: перший екран — вік у заголовку, опис ≤ 75 знаків, одна кнопка «Почати безкоштовно», три галочки (безкоштовно без картки · акаунт створює дорослий · три мови), рядок до цін; зірка летить у кнопку; «Для чого» — три картки без кнопки; галактики — компактні картки без опису (опис — на сторінці галактики; рішення 2026-11-17 про опис на картці замінено); блок великих чисел прибрано; «Як почати» — три кроки; кнопка лише вгорі й унизу. На телефоні сторінка — ~7 екранів замість 12, ~460 слів замість 845 | `index.html`, `src/locales/*.json`, `src/styles/{hero,sections,motion}.css`, `src/scripts/cue.ts` |
| 2026-12-05 | Правки власника за скриншотами телефона: hero на весь перший екран, кнопка посередині й пульсує, під нею в рядок що дає безкоштовний акаунт (мови й рядок до цін прибрано); падуча зірка під кутом комет тла зліва направо, уламки відлітають від кнопки, кнопка спалахує, влучає й у картки галактик; «Екранний час…» і «Кабінет батьків» — плитки «іконка + назва» без описів; «Подивіться, як виглядає гра» — карусель (іконка, назва, крапки) без описів; сітку галактик виправлено (конфлікт класу `.galaxies`); «Як почати» прибрано; футер дрібний і приглушений; кнопка «Готові до пригоди?» пульсує | `index.html`, `src/styles/{hero,sections,showcase,buttons,motion}.css`, `src/scripts/{cue,showcase}.ts`, `build/{seo,pages}.ts` |
| 2026-12-05 | Шапка: «Увійти» — контурна; мова видна на телефоні (код мови), у ☰ мов більше немає | `buttons.css` `.btn-ghost`, `menu.css` |
| 2026-12-05 | Банер cookie на телефоні — смуга внизу (≤ 18 % екрана замість 31 %): одне речення, «Прийняти» / «Відхилити» поруч і рівноцінні, «Налаштувати» — посиланням | `consent.css`, `src/scripts/consent.ts`, `consent.*` |
| 2026-12-05 | Ціни: заголовок «Екранний час, що вчить. Почніть безкоштовно» (було «в обох планах» — планів чотири); під кнопкою — що буде далі (7 днів безкоштовно, лист перед першою оплатою, скасування в кабінеті; для безкоштовного — без картки) і рядок-щит «Без реклами й покупок у грі · безпечна оплата через Stripe» | `pricing.*`, `renderAssurance` у `src/plans.ts`, `pricing.css` |
| 2026-12-05 | Посилання з реклами чи кампанії (`utm_*`, `fbclid`, `gclid`, `l`) лишає мову своєї адреси: українська реклама в Польщі відкриває `/uk/`, а не `/pl/`; мова запам’ятовується як вибір | `src/scripts/language.ts` `campaignLink` |
| 2026-12-05 | Сторінка гри: під «Грати в цю гру» — «Спершу безкоштовний акаунт для батьків, без картки — і гра відкриється одразу» | `catalog.tryNote` |
| 2026-12-05 | Демо за email (`docs/architecture/demo-access.md`): «Почати безкоштовно» внизу головної й «Грати в цю гру» на сторінці гри відкривають вікно з полем пошти; під «Грати в цю гру» — «Лише пошта батьків, без картки — і гра відкриється одразу» | `src/scripts/demo.ts`, `dialog[data-demo]` в `index.html`/`games.html`, `catalog.tryNote` |
| 2026-12-06 | «Дізнатися більше ↓» замінено кнопкою подорожі `.journey` (закріплена внизу, веде від розділу до розділу, після останнього — на старт; напис, іконка й колір змінюються плавно); стрілку в «Спробувати демо» замінено галочкою | `index.html`, `src/scripts/{journey,reveal}.ts`, `src/styles/{journey,hero}.css`, `journey.*` |
| 2026-12-06 | Кнопка подорожі на широкому екрані при скролі заїжджає в хедер; на телефоні перший екран заповнює висоту — телефони беруть вільне місце (не ширше за екран), решта ділиться порівну між заголовком, телефонами й кнопкою | `src/scripts/journey.ts`, `src/styles/{journey,hero}.css` |
| 2026-12-06 | У хедер при скролі заїжджає «Спробувати демо ✓» (`bar-demo.ts`), а не кнопка подорожі; кнопка подорожі стала тихою прозорою пігулкою зі стрілкою й називає зміст наступного розділу («Дізнатись більше», «Як виглядає гра», «{N} ігор — які саме», «Кабінет батьків», «Питання батьків», «Як почати», «Нагору») | `index.html`, `src/scripts/{bar-demo,journey,main}.ts`, `src/styles/{header,journey}.css`, `journey.*`, `hero.demoShort` |
| 2026-12-05 | За скетчем власника й `SPEC_Website_TwoStep_Demo…`: перший екран — три телефони з кадрами гри, «Спробувати демо →» на місці стає полем пошти, «Дізнатися більше ↓», «Або створити акаунт батьків»; галочки «Без картки · Гра одразу · Прогрес зберігається» («Без реєстрації» й «16 ігор» зі скетчу не взято: перше неправда — акаунт створюється, друге не відповідає жодному плану). «Екранний час…» — на весь екран, підзаголовок і четверта плитка «Без реклами й покупок у грі». У ☰ прибрано «Усі ігри» (те саме, що «Ігри»). Вікно планів на телефоні — завжди заввишки з екран, під кнопкою лише щит (рядок про 7 днів, лист і скасування прибрано) | `index.html`, `src/scripts/{demo,cue}.ts`, `src/styles/{hero,sections,pricing,sheet-gate}.css`, `src/plans.ts` |
| 2026-12-07 | Підзаголовок першого екрана — «Екран, що навчає: без програшів і суперечок за телефон, час гри задають батьки.» (en «A screen that teaches: no losing, no fights over the phone, parents set the play time.», pl «Ekran, który uczy: bez przegranych i kłótni o telefon, czas gry ustalają rodzice.»); у ☰ на телефоні лишились «Ціни» й «Аркуші для друку»; галочка в кнопках демо — зелена, без кружка, довгий штрих на місці зірочки; у вікні демо прибрано «Без пароля і картки», згода — дрібно на всю ширину | `index.html`, `games.html`, `pricing.html`, `legal.html`, `src/locales/*.json`, `src/styles/{journey,sheet-gate}.css` |
| 2026-12-07 | Банер cookie — смуга на всю ширину внизу, як у великих сайтах: речення + «Детальніше» ліворуч, праворуч «Налаштувати» (контур), «Відхилити» й «Прийняти» (однакові заповнені кнопки) і × (закриває без збереження вибору); «Відхилити» — лише там, де питаємо першими | `{index,games,pricing,legal}.html`, `consent.css`, `src/scripts/consent.ts`, `consent.close` |
| 2026-12-07 | Банер cookie — тиха довга смуга внизу (до 880 px, без рамки й заголовка): речення + «Детальніше», праворуч «Налаштувати» текстом і «Прийняти» м'якою пігулкою; «Відхилити» — простим текстом поруч із «Налаштувати» лише там, де питаємо першими (ЄС, Британія, Швейцарія, невідома країна); деінде відмова — через «Налаштувати» | `{index,games,pricing,legal}.html`, `consent.css`, `consent.*` |


# Архітектура: гайд по коду


## 📄 docs/architecture/code-guide/account-sources.md

### Where accounts come from

> Перенесено з `CLAUDE.md` 2026-11-27 (розділ «Where accounts come from»). Оновлюй тут, не в `CLAUDE.md`.

The whole of it — the Meta campaign, the ad pictures and videos, the channel links — is written up in `../wonderkids-marketing-handoff/docs/strategy/06-meta-ads.md` (history of the first campaign and the templates; the running record is the doc below); read it before touching ads or the site's look.

**The owner's running record of advertising is the doc «Pulsar Kids — реклама в Meta» — https://claude.ai/code/artifact/cc7e4436-0581-4741-9ca4-5fb546792fa0 (Claude Docs).** Every change to advertising — a new campaign, a change to a running one (budget, dates, audience, creative), its results, the pixel and what it counts, posts on the Page — is added there, in Ukrainian, in the section it belongs to (or a new one), as part of the same task: read the doc first and edit it with the docs tools, never recreate it.

A link from an ad or a profile carries `utm_source` / `utm_medium` / `utm_campaign`. The site's script (`website/src/scripts/portals.ts`) keeps them (or, without them, the site that sent the visitor) and adds them to its `[data-portal]` links; in the game `rememberSource()` (`core/app/attribution.ts`, called in `main.tsx` before analytics cuts the query off) stores them in `localStorage` (`pulsar-source-v1`), so they survive the trip to Auth0. How a source is written in a link and kept on the device is one piece of code for both (`@pulsar/platform`). A partner's promo code rides the same way: `?promo=CODE` (`core/app/promo.ts`, `pulsar-promo-v1`, also carried from the child's portal and from the old `/register` address) is shown as a banner on `/parent-login` (`PromoBanner`; Auth0's form waits for «Продовжити») and sent as `promo` with the sign-in. `POST /api/auth/login` takes the labels as `source` and saves them **only when it creates the account** (`wk_parents.signup_*`, cleaned by `Source.java`). `/admin/reports` counts accounts per channel and campaign in the browser from the accounts list — no endpoint of its own; each row also splits them by how they began (`pages/admin/accountKind.ts` over the list's `confirmedAt`): «Демо» — a demo by email not confirmed yet (`confirmedAt` null), «Демо → підтвердили» — confirmed more than a minute after it was made (a demo whose parents later signed in through Auth0), «Одразу акаунт» — confirmed at creation (the sign-up; every row from before demos); the ready link for each channel is listed on `/admin/links`.

**The owner's own links** (`/admin/links`, `Marketing.java`): a link is made in the admin panel — a name, a code, where it leads — and handed out, one per place it is put. The code rides in the address as `?l=<code>` (`LINK_PARAM`): `pulsarkids.com/?l=<code>` leads to the site, `pulsarkids.com/play/try?l=<code>` to the parents' sign-up (the trial game was switched off on 2026-11-24). Every arrival is a row of `wk_visits` — when, which link, which mode (`site` / `demo`), how (`via`: a link, the site's button, or a game's page — then with the `game`), country (by address, `GeoIp`), language, device, the site that sent the visitor, and a hash of the address to count different people; a trial game also notes whether it was played to the end (`expired_at`) and whether «create an account» was pressed (`cta_at`). The trial game is counted with or without a link; the site only by a link that exists (`website/src/scripts/visit.ts`). The code is also part of the visitor's source (`SignupSource.link` → `wk_parents.signup_link`), so the page shows how many accounts each link brought; a link with no `utm_*` labels is its own source. The page filters (link, country, mode), groups (day × link × country × mode, any of them unticked) and sorts in the browser over the period it loaded. Meta's ads use `utm_source={{site_source_name}}`, which arrives as `fb` / `ig`; `channelOf` folds those, and the hosts of link shims, into one channel.


## 📄 docs/architecture/code-guide/accounts.md

### Accounts

> Перенесено з `CLAUDE.md` 2026-11-27 (розділ «Accounts»). Оновлюй тут, не в `CLAUDE.md`.

**Parent login goes through Auth0** once `VITE_AUTH0_DOMAIN` and `VITE_AUTH0_CLIENT_ID` are set (production: `auth.pulsarkids.com`, the custom domain of the project's own Auth0 tenant — tokens are issued and verified under that name, so the variable must be the custom domain, not the `*.auth0.com` one) (both public; the frontend and the backend read the same two variables — they are set for the API in `../.secrets/aws/api.env` and given to the game's build by `deploy.sh`). `pages/auth/Auth0Login.tsx` (lazy — the SDK is not in the child's bundle) sends a parent without a session **straight** to Auth0 Universal Login (no button; it stops only on an Auth0 error or a refused account, where going again would loop) and back to `/parent-login`, then trades the Auth0 **ID token** for our own JWT at `POST /api/auth/login { idToken }` (`Auth0.java` checks signature, issuer, audience). Auth0 only proves the mailbox: the account is still found by `email_key`, so everything downstream (child login, sync, tokens) is unchanged. The address must be `email_verified` — the email is the identity, so an unverified one would open someone else's account. The «confirm your email» box that follows belongs to one sign-in: an Auth0 session found on load is used only right after Auth0's callback or within 10 minutes of that box (`sessionStorage` `pk.auth0.waitingUntil`, cleared when the page is left); otherwise — and always with `?signup=1` — the parent goes to Auth0's form (TC-PARENTLOGIN in `docs/test-cases/parents/parent-login.md`). A logout also ends the Auth0 session (`auth0Logout`) and returns each to their own login: a child's to the child login (`/play/login`), a parent's (and «Sign in with another email») to the parent login, which opens Auth0's form (the owner, 2026-11-24). The confirmation email's «email confirmed» page sends the parent to `/parents/parent-login?verified=1` (`resultUrl`, set by `scripts/auth0/emails/build.mjs`): there Auth0 is asked without `prompt: 'login'`, so the session of the sign-up just confirmed signs in with no password typed again. Universal Login opens in the language of the login page (`ui_locales`, `auth0Locale` — the device's language, i.e. the site's language the parent came from by the `pk_lang` cookie); a language the tenant has not enabled (Tenant Settings → Languages) falls back to the tenant's default without an error — on 2026-11-13 `pl` was missing and Polish visitors got Ukrainian. **The login pages have no language switch** (removed 2026-11-25 at the owner's request): they speak `useDeviceLang`; `?lang=xx` in the address is a choice (`LANG_PARAM` of `@pulsar/platform` — the site's pricing links carry it), and **going to Auth0 is a choice too**: `Auth0Login` remembers the page's language before it leaves, so the «confirm your email» box and the cabinet on the way back speak the language Auth0 was opened in (the owner saw a Ukrainian sign-up come back English). That box says only «confirm your email first»; the second sentence is gone. Auth0's own page has no switch: the row of languages in `scripts/auth0/login-page.liquid` (back to `/parent-login?lang=xx`, the portal from `ext-return`) needs a page template, **a paid Auth0 feature — the Free tenant answers 402, so it is not live**. **Auth0's emails speak the parent's language**: the confirmation, the password reset and the code are built by `scripts/auth0/emails/build.mjs` from `emails/words.json` and uploaded by `scripts/auth0/emails.sh` (never edited in the dashboard); they read `user.user_metadata.lang`, which the Action `actions/remember-lang.js` sets from `ui_locales` on sign-up and on every sign-in. Every address a parent signs in on needs its `…/parent-login` in the Auth0 application's callback URLs (`https://pulsarkids.com/parents/parent-login`; `scripts/auth0/app-urls.sh` adds the portals' addresses), and the child login (`https://pulsarkids.com/play/login`, `http://localhost:4321/login`) and the parent login (`…/parent-login` — «Sign in with another email» signs out of Auth0 and returns there, to Auth0's form) in its logout URLs.

Without those variables parent login is by email only (no password), and with them an email-only `POST /api/auth/login` answers 403 `auth0_required`. **One mailbox = one account**: `Emails.java` derives `email_key` (Gmail dots, `+tags` and `googlemail.com` collapse), unique in `wk_parents`. In the email-only mode signing in never creates an account: an unknown address answers `account_not_found` (with a `suggestion` for a mistyped domain) and the account is created only after the parent confirms (`create: true`). Look-alike accounts that are genuinely different addresses cannot be merged automatically — the admin page flags them and can delete an account.

**A demo account is an unconfirmed account** (`wk_parents.confirmed_at IS NULL`; `docs/architecture/demo-access.md`): the site's email window (`POST /api/demo/start`) makes it with a demo child and hands both sessions to the game in `#demo=`. Signing in through Auth0 with that address confirms it (`AccountService.confirm`; the login counts as a sign-up), and the child and progress stay. For its first 7 days it plays by Basic's rights (every game; `PlanAllowanceService.allowanceOf`, `demoFullGamesUntil` in the state), then by the free plan's. Until confirmed it cannot pay (`confirm_required`), gets only the `demo-started` letter, and is erased after 30 unused days (`asyncjobs/DemoSweepJob`). Every other account is confirmed when it is made.


## 📄 docs/architecture/code-guide/admin-area.md

### Admin area (`src/pages/admin/AdminPage.tsx`, `src/pages/admin/*`, `api/admin/*`)

> Перенесено з `CLAUDE.md` 2026-11-27 (розділ «Admin area»). Оновлюй тут, не в `CLAUDE.md`.

`/admin/*` is lazy-loaded and not mounted on the child's portal (`/play`). Every section is drawn inside `AdminShell.tsx`: a panel on the left lists the sections (`SECTIONS` in `sections.ts` — a new section is one line there plus its `<Route>` in `AdminPage.tsx`; a page brings no links to other sections and no logout of its own), the chosen one is on the right; on a phone the panel is a strip along the top. There are ten sections; one with several pages (`pages` in `sections.ts`) lists them as sub-items under its name while it is open — on a phone as tabs under the title (nested routes in `ReportsPage.tsx` / `SettingsPage.tsx` / `MailboxPage.tsx`), and the addresses those pages had as sections of their own (`/admin/sources`, `/admin/games`, `/admin/speech`, `/admin/availability`) redirect.

**The look**: a light panel — white cards, calm blue, no decoration on settings — independent of the kids' themes. Every colour is a variable of the first block of `Admin.module.css` (`.shell, .gatePage`), which also sets what the shared parts need (`--text`, `--surface`, `--primary` for `InfoTip`, `Spinner`); a new page adds no colours of its own. Every page starts with `PageHead` (drawn icon from `AdminIcon.tsx`, title, numbers, buttons — shown while loading too); explanations are under «?»; a page of settings saves by `SaveBar`, which floats in the lower right corner only while something is not saved.

- `/admin/settings/plans` — three tabs: **«Плани й фічі»** (a card per plan with where it is shown; the matrix right × plan), **«Ігри в планах»** (a matrix game × plan per galaxy) and **«Вітрина й акції»** (`ShowcasePage`: the three audiences are tabs, the look and the offers are plain rows «name — control», `SettingRow`; kept mounted, so its unsaved changes outlive the other tabs — a dot on the tab says they are there). Below 900 px a matrix shows one plan, chosen by the pills: never a scroll sideways.
- `/admin` — **«Акаунти»**: every parent account as a row of a sortable table (the plan and, under the address, 🎟️ the code of the link it came by and 🎫 the partner's code — all read from Stripe: `billing.access|offer|promoCode`, `OwnerBillingService.adminViews`; an unfolded row is three cards — «Акаунт», «План», «Діти» (`AccountDetail.module.css`) — and has «Відкрити в Auth0», «Відкрити в Stripe» and «Відкрити в Brevo» (the family's contact — its letters, lists and automations live there), from `GET /api/admin/users?part=consoles&id=…` → `core/account/Consoles`, `core/Brevo.contactPage`) (`SortTable` with `detail`), with **who is here now** (column «Активність», counts «Грають зараз» / «Онлайн», a filter «лише онлайн»; the page asks again every 30 s while in sight): a child is *playing* while the game's heartbeats come (`last_heartbeat_at` within 90 s), an account is *online* while its game or cabinet loaded or saved its state within 5 minutes (`wk_parents.last_seen_at`, written by `GET|PUT /api/state` at most once a minute — `AccountService.markSeen`); otherwise the column says how long ago it was last seen and last played (`core/child/Activity`); a tap on a row unfolds it — where the account came from, its children and each child's progress per game — and the small buttons at the end of the row act on it: Google Speech on/off, the whole account on/off, delete. The table is `SortTable fit` (`table-layout: fixed`, widths per column, text wraps or is cut — **never a scroll sideways**; below 1280 px the date, children, tasks and plan move under the address). **Deleting is a wizard** (🗑️ → `ErasureWizard.tsx`, `GET|POST /api/admin/erasure` — `AdminErasureController`, `AccountErasureService`): seven steps (`ErasureStep`) — Stripe's subscriptions (cancelled) and customers (deleted) on both sides, every Auth0 user of the address (Management API, `core/account/auth0/Auth0Users`, `AUTH0_MGMT_*` — an M2M app made by `scripts/auth0/mgmt-app.sh`), the Brevo contact (its lists — the worksheets' «Аркуші» too — and its log), the journal of letters, the address in other families' invitations, and last the account with its children (the outbox and the digests cascade). Each step's state (`ErasureStatus` pending / done / failed / off, with Stripe's or Auth0's own words in `error`) is read afresh from the service, never stored, so a step is taken alone, again after a failure, or done by hand in the dashboard and checked again; «delete all» runs them in order and stops at the first failure («continue from step …»). The account step waits until the others are clean unless forced, and after it the wizard lists what is left to do by hand. `DELETE /api/admin/users` and the parent's own `DELETE /api/state` run every step in one go (`eraseAll`; a failure keeps the account, 502). Only the paid invoices stay (tax law). **A switched-off account** (`wk_parents.disabled`, `PUT /api/admin/users { parentId, enabled }`) keeps everything, but nobody signs in to it — parent or child — and its save answers 403 `account_disabled` (`AccountService.requireEnabled`), which ends a session opened earlier (`useRemoteSync` → `expire('account_disabled')`). **A demo** (address not confirmed yet, `accountKind` in `pages/admin/accountKind.ts`) carries a yellow mark under the address — «демо · до <date>» while its every-game week lasts, «демо · базові» after it — and its «Акаунт» card says «Тип»: the end of that week (`demoWeekEndsAt` = `PlanAllowanceService.demoWeekEnd`, 7 days from the start, past or not) and the day it is deleted if nobody comes back (`demoEndsAt` = `DemoService.endsAt`: 30 days after `last_seen_at`, or after creation; every visit moves it on; the hourly sweep deletes it within the hour after); otherwise «Почали з демо» with the day the address was confirmed, or «Реєстрація одразу акаунтом». «Подарувати безкоштовно» — 1 or 2 free months of a paid plan (`giftMonths.ts`, `OwnerBillingService.giveMonths`; `../plans.md`).
- An unfolded account ends with the card **«Листи»** (`MailTimeline.tsx`, layout math in `mailTimelineLayout.ts`, `GET /api/admin/users?part=mail-timeline&id=…` → `mail/service/timeline/MailTimelineService` → `mail/timeline/MailTimelineBuilder`). It has three parts:
  - a horizontal strip of time with a «зараз» line. It scrolls sideways by drag, wheel or scrollbar, zooms by «−/+» or Ctrl/⌘ + wheel, and its height is pulled by the corner. On it, every letter of the family with date, hour and minute and its scenario: sent (green), failed (red), planned 90 days ahead (blue, dashed, «≈» where estimated), plus marks of subscriptions. A tap opens the letter's template, or its automation, in Brevo in a new tab;
  - every family template of Brevo with its newest state, by scenario;
  - the mailings as checkboxes, shown only.

  Brevo out of reach — `mail_timeline_unavailable`. How letters get there and the rule for new letters: `docs/architecture/emails.md`, «Таймлайн листів акаунта». A family's programme is still stopped or begun anew in Brevo; the switch for everyone is in «Налаштування» → «Розсилка» (`EngagementSwitch.tsx`).
- The site form's letters have no admin page (since 2026-12-08; `/admin/feedback` leads to «Акаунти»): they reach the owner's mailbox through Brevo (template `site-letter`) with the sender as Reply-To — `site-letters.md`.
- `/admin/mail` — **«📬 Пошта»** (`MailboxPage.tsx`, backend `mail/`): «💬 Листування» — every letter we sent (the journal `wk_mail_log`, written by `MailSender`) and every letter to `hello@` (Resend Inbound), filtered by type, days and recipient, 50 a page, the filters in the address (`MailLog`); a letter opens its conversation, with an answer sent from `hello@`; unread counted beside the section; `…/mailings` «Розсилки» (`MailingsPage.tsx`) — the mailings and who is subscribed, read only; `…/outbox` «📤 Черга» — the outbox of the digests (`/admin/reports/mail` redirects there); `…/templates` «Шаблони» (`MailTemplatesPage.tsx`) — every letter's template as Resend keeps it, read from Resend on every visit (`GET /api/admin/mail-templates`, needs `RESEND_ADMIN_KEY`), filtered by language and kind; one opens in a sandboxed frame at 600 / 375 px filled with an example (`pulsar-kids-mail-templates/email-templates/mocks/<kind>.json`), beside it a panel of every variable to change (`MailTemplatePreview.tsx`, engine `mailPreview.ts`) — `docs/architecture/mail-templates.md`.
- `/admin/referrals` — **«🎁 Запрошення»** (`ReferralsPage.tsx`, backend `referral/`): every invitation of «Подарунки друзів», its numbers and where it is now.
- The worksheets' addresses live in Brevo's list «Аркуші» (since 2026-12-08; `/admin/leads` leads to «Акаунти») — `printables.md`.
- `/admin/links` — **«Посилання»**: everything about links in one place — making the owner's own links, the table of them with what each brought, the ready `utm_*` links for the channels, and the visits (see «Where accounts come from»).
- **Offers and partners' codes are made in Stripe alone** (2026-11-24: the sections «Офери» and «Промокоди», their controllers and tables were removed; `/admin/offers` and `/admin/promocodes` redirect to `/admin`). A link `pulsarkids.com/parents/parent-login?offer=CODE` (or a partner's `?promo=CODE`; any portal or the site — kept on the device by `core/app/offer.ts` / `promo.ts` past Auth0) opens the paywall at the payment with the code applied (`PaywallGate` → `CheckoutStep`): a coupon 100 % off for ever makes a Family subscription of nothing in Stripe at once (`StripeSubscriptions.freeSubscription`); any other discount is shown in the payment's summary. **Stripe counts every use, never us** (`times_redeemed` / `max_redemptions`). The codes a family came with are written on its Stripe customer at sign-in (`signup_offer`, `signup_promo`). The owner's ten codes `FREE-…` are promotion codes of `FREE_100_FOREVER`, one family each.

- `/admin/reports` — **«Звіти»**, what is only read: «Джерела» (accounts per channel · medium · campaign, counted in the browser from the accounts list) and `…/games` «Ігри» — a live summary of every game (kind, mechanics, path length, stars, tasks per level, how many different tasks overall and per step), computed in the browser from `moduleRegistry` — exact where a module implements `tasksAt` (all template modules), sampled from `generateTask` otherwise; nothing there is hand-maintained.
- `/admin/settings` — **«Налаштування»**, kept in `wk_settings` and `wk_tts_keys`: «Основне» — **the paid mode** on/off (`paid_mode`, see «The page of prices») and the connection to Stripe (read-only, `GET /api/admin/billing`) — the trial game's length, its voice and the stress tester were removed from it on 2026-11-26 (no guest plays since 2026-11-24; the API still stores `demo_minutes` / `trial_speech`); `…/mailing` — **«Розсилка»**: every programme of letters switched on or off for all accounts (`EngagementSwitch`, `ProgrammesSwitch`, `DiscoverSwitch`, `RhythmSwitch`) and the deletion of inactive accounts (`InactiveSwitch`); `…/speech` — the Google Speech keys (add or edit, choose who each one serves — global or selected accounts —, test, delete, plus per-account switches); `…/plans` — the plans, with the columns «Країни» and «Доступність» of every game and galaxy; the languages by country are in «Основне» (see «What is offered where»).

It authenticates with a shared `ADMIN_KEY` env var sent as `x-admin-key` — deliberately not with parent tokens, because parent login is email-only.


## 📄 docs/architecture/code-guide/analytics.md

### Analytics

> Перенесено з `CLAUDE.md` 2026-11-27 (розділ «Analytics»). Оновлюй тут, не в `CLAUDE.md`.

Page views are counted by GA4 alone (below); Vercel Web Analytics went with Vercel (20 November 2026).

**Google Analytics 4 — what is counted, through one module** (`docs/architecture/website-code-implementation/analytics.md` — read it before counting anything new). `@pulsar/analytics` holds the names of the events and their details (`AnalyticsEvent`, `AnalyticsParam` — the API keeps the same two lists as Java enums and drops anything else; nothing that names a person goes in) and the hub `createAnalytics`. Each front end has ONE file listing its trackers — `game/src/core/app/analytics/trackers.ts`, `website/src/scripts/analytics/trackers.ts` — plugged in at start-up (`installAnalytics()` in `main.tsx`, `wireAnalytics()` on the site); code counts with `track(AnalyticsEvent.X, …)` / `useTrackOpen` and never knows who listens. **The game runs no script of Google's**: its events go to `POST /api/events` (`AnalyticsController`, `core/marketing/Analytics`, `AnalyticsService`), which hashes the device id, adds the country and forwards them to the Measurement Protocol (`GA_MEASUREMENT_ID` + `GA_API_SECRET` on the API; without them dropped). `apiRelay.ts` sends nothing before the first gesture and the API holds one address to a limit: scripts in a real browser filled GA4 with 270 000 sessions in a week. The site loads gtag (`scripts/analytics/google.ts`, `GA_MEASUREMENT_ID` in `website/src/consent.ts`) only under consent to analytics (the same question as the pixel, its own switch in «Manage preferences»); `website/tests/consent.test.ts` fails on Google's script anywhere else or in the game. The property is set up by `scripts/ga-setup.mjs`.

**The Meta pixel — on the site only, never in the game** (`website/src/consent.ts` — the rules and `META_PIXEL_ID`, `website/src/scripts/consent.ts` — the question, `website/src/scripts/pixel.ts` — the counting). The game is where a child plays, so no pixel goes there (COPPA, the GDPR; `website/tests/consent.test.ts` fails on one in `game/src`). Where the GDPR applies (the EU, the EEA, the UK, Switzerland) and wherever the country is unknown, the page asks first — the `#consent` card at the bottom, in every template («We value your privacy», Accept and Decline side by side and alike, «Manage preferences» below: essential always on, analytics — Google Analytics, marketing — the pixel, each its own switch, `data-consent-pref`); elsewhere both count unless the visitor says no (the footer's «cookie settings», `[data-consent-open]`) or the browser sends Global Privacy Control. The country is `GET /api/site/visitor`'s; the choice is `localStorage` `pulsar-consent-v2` (`{ analytics, marketing }`, `readPrefs`/`allowedBy`; the older single answer `pulsar-consent-v1` is still read and kept in step); a «no» revokes and deletes `_fbp` / `_fbc`. Nothing runs on localhost. Meta's script is fetched only at that moment, by `pixel.ts` — so the page itself still names no foreign host. Events: `PageView`; `ViewContent` on a game's page (`content_ids` — the game's id) and the page of prices; `StartTrial` on a `[data-trial]` button (`content_name` — the game, or `site`) — what an ad set can be optimised for. `autoConfig` is off: Meta collects no buttons or page data of its own. The pixel is «Pulsar Kids — pulsarkids.com» in the ad account «Pulsar Kids» (Events Manager). **A new parent account is told to Meta from the server** (Conversions API, `CompleteRegistration`): the parents' sign-in sends the site's pixel cookies `_fbp` / `_fbc` as `meta` (`metaIds()` in `game/src/core/app/attribution.ts` — reading cookies, no pixel), and `LoginController` → `ConversionsService` (rules in `core/marketing/MetaConversions`: only with those cookies, the address SHA-256 hashed, event id `reg-<parentId>`) posts it when the call created the account. Off until `META_PIXEL_ID` + `META_CAPI_TOKEN` are set on the API; the privacy policy describes it (section 3).

**An ad straight to the sign-up** (since 2026-11-27): an ad may link to `/parents/parent-login?signup=1` instead of the site. The game still runs no pixel; `game/src/core/app/adClick.ts` keeps the ad link's `fbclid` (`pulsar-ad-click-v1`, local storage, 7 days — past Auth0 and the «confirm your email» wait), and `metaIds()` turns it into the `_fbc` the pixel would write (`fbcOfClick` in `@pulsar/platform`), so the API's `CompleteRegistration` reaches Meta. The cookie rules are the site's, moved to `packages/platform/src/consent.ts` (both read the same `pulsar-consent-v2`): the login page holds Auth0 a moment while it is settled — a stored choice, GPC (= no), a country outside the GDPR (= yes, sent with the sign-up). Where the GDPR asks first nothing is asked before the sign-up: the cabinet asks after it (`components/parent/AdConsentBar.tsx` — a small bar at the bottom, one short sentence and «Детальніше» to the privacy policy, «Allow» / «Decline» alike), and a «yes» sends `POST /api/state/ad-consent { meta: { fbc } }`, which tells Meta of an account at most 7 days old (same `event_id`, so never twice); the click is then forgotten. A «no» forgets the click. The privacy policy (section 3 and the storage table) says so.

**An ad to the site, and a demo from it** (since 2026-12-06, `docs/specs/features/ad-click-attribution.feature` → «Демо за поштою з реклами»): ads lead to the site's main page (`pulsarkids.com/<lang>/`), and the parents choose the demo by email or the sign-up themselves. The site keeps the link's `fbclid` the same way the game does (`rememberAdClick` in `@pulsar/platform/browser` — `browser/adClick.ts`, the one `pulsar-ad-click-v1` both read: they share one origin). The demo has no sign-in to carry it, so the cabinet tells it: `AdConsentBar` sends an allowed click at once (`adClickToReport`), settles an undecided one by a choice made since (the site's cookie card), by the country, or by its bar — then `POST /api/state/ad-consent` → `CompleteRegistration` for an account at most 7 days old. After an ordinary sign-up the same click may be told once more: the event id is the account's, so Meta counts it once. The API is unchanged.

**The click survives the switch of browser** (since 2026-11-28, `docs/specs/features/ad-click-attribution.feature`): an ad opens in Facebook's or Instagram's own browser, but the «confirm your email» link opens in Safari or Chrome, where the click was not — on 27–28.11 only 1 of the ads' sign-ups reached Meta's report. So the login page sends the kept click to Auth0 as `ext-fbc` (`adClickForAuth0()`: never after a «no» or with GPC), the Action `scripts/auth0/actions/remember-ad-click.js` (bound by `scripts/auth0/emails.sh actions` to pre-user-registration and post-login; a Google sign-up has no registration, so the first sign-in keeps it too) stores it as `app_metadata.fbc` and hands it back as the ID token's claim `https://pulsarkids.com/fbc` at every sign-in while it is at most 7 days old, then erases it. `Auth0Login` gives the claim to `keepAccountAdClick()`, which keeps it as an undecided click of a device that has none — from there the same rules as above: outside the GDPR the cabinet sends it at once (`/api/state/ad-consent`), inside it only after «Allow». The API and the database are unchanged; manual checks `docs/test-cases/parents/ad-click-attribution.md`.

**The sales funnel** (since 2026-11-27, `docs/specs/features/funnel-events.feature`): the game counts `sign_up`, `child_created`, `first_task`, `daily_limit_reached`, `paywall_view`, `plan_choose`, `begin_checkout`, and gives each session its source (`campaign_details`, from the tab's `utm_*` / `?l=` kept in `sessionStorage` by `rememberSource`); the API tells Google `trial_started` / `subscription_cancelled` and Meta `StartTrial` from Stripe's webhook (live money, paid Family only — `StripeEventsService.paidFamily`). `packages/analytics/tests/analytics.test.ts` fails when the TS and Java lists of events and details differ. Key events and dimensions: `scripts/ga-setup.mjs`.

**The child's wizard and the activation letters** (since 2026-12-10, `first-child-wizard.feature`, `activation-letters.feature`): the game counts `child_wizard_open` (`reason`: `auto` — by itself at a sign-in, `link` — the letter's `?openWizard=create-child`, `add` — «Додати дитину»; `FirstChildWizard.countWizardOpen`, called by `ChildManager`), `child_wizard_step` (`step`: 2, 3, `done`), `child_wizard_later` (`step` it was put away on), `child_created` as before, and `first_game_launch` (`game`; `via`: `wizard` — «Почати першу гру», `email` — the letter's `autoLaunch`, `HubOrFirstGame` in `App.tsx`). The API tells `activation_email_sent` (`reason`: `no_child_15m` / `no_first_game_15m` = the link's `utm_campaign`, `MailLinks.*_CAMPAIGN`) when `ActivationLetters` hands a letter to Brevo; a click on the letter is the session's `campaign_details` (`utm_medium=activation`), since `keepWizardLinks` strips only its own parameters. GA4: dimension `step` and key events `child_created`, `first_game_launch` — `scripts/ga-setup.mjs`.


## 📄 docs/architecture/code-guide/api.md

### API (`api/`)

> Перенесено з `CLAUDE.md` 2026-11-27 (розділ «API»). Оновлюй тут, не в `CLAUDE.md`.

One Spring Boot service (Java 21) and the **only** API implementation. It is deployed apart from the game — a long-running `java -jar` service on the server (see «Hosting») — so nothing counts endpoints any more: a new endpoint is a new method of a controller. (Until October 2026 the API was twelve Node serverless functions in `game/api`, the Hobby plan's limit, and new behaviour had to be folded into existing addresses — that is why `/api/health` also counts arrivals and `/api/admin/users?part=…` serves settings, links and availability. The addresses were kept so the clients did not change; new things need not follow that pattern.)

Layout, under `api/src/main/java/com/pulsarkids/api/`:

**Layers first, then domains** (since 2026-12-09). The top packages are the layers — ArchUnit's slices, which must stay free of cycles — and inside each layer the classes are grouped by domain: `account`, `child`, `billing`, `plans`, `speech`, `marketing`, `demo`, `feedback`, `content`, `system`, `session`. A new class goes to `<layer>/<domain>/`; a new domain is a new sub-package in each layer it needs. The modules `mail/`, `referral/`, `promo/`, `site/` keep their own `web/service/core/data/model` inside (they are slices of their own). Domains on top (`account/web`, `billing/service`…) were weighed and left: `Parent`, `AccountService` and the plan of an account are used by every domain, which would make 17 cycles between them. **A class does one thing**: a service past ~300 lines is split by what it does (the billing domain is the example below), and a package past ~10 classes is grouped into sub-packages by topic.

- `web/<domain>/` — the Spring MVC controllers, one per address (`web/account/LoginController`, `web/child/SessionController`, `web/billing/CheckoutController`; the cabinet's plan as `SubscriptionController`, `ChildrenPurchaseController`, `PaymentDetailsController`, which share the paid-mode check `BillingGuard`; `web/speech/TtsController`, `web/system/HealthController`…); `web/session/` — the two filters of «Вийти на всіх пристроях» (`SessionCutoffFilter`, `ChildCutoffFilter`). The game's and the admin panel's addresses; the public site's are in `site/`. A request body is read as a JSON tree (`JsonNode`) because the clients' bodies are loose; an answer is a map built with `Json.map(…)` (key order kept, `null` written). A refusal is thrown — `new HttpError(ApiError.X)` → `{ error: <code>, message: <text> }` with the refusal's status; `ApiController` (the base class) turns any other exception into the controller's own refusal (`failure()`: `SERVER_ERROR`, `LOGIN_FAILED`, …). `Requests` reads the session (`requireUser`), the visitor's address and country. **An admin controller is `@AdminOnly`** (on the class; ArchUnit fails an `Admin*Controller` without it) — the owner's key is checked by `aspect/AdminOnlyAspect` before any handler runs.
- `http/` — what every controller of every module shares: `ApiController` (the base class; `ok`, `noStore`, `refuse`), `Requests`, `Headers`, `Routes` (the game's addresses); `model/HttpError` is the refusal any layer throws. They live outside `web/` so that the modules (`mail`, `site`, `referral`) and the services depend only downwards.
- `model/` — every closed set of names is an enum, and nothing else spells the word. Shared ones at the top — `Lang`, `Currency`, `Gender`, `Device`, `ApiError` (every refusal: its code and HTTP status), `Text` (the keys of the other texts), `Wire` (`wire()` is how an enum is written in JSON and in a column; `Wire.of(Lang.class, node)` reads one), the constants `Fields` (JSON fields and query parameters several domains share) and `Defaults` —, the rest by domain: `model/billing` (`BillingPeriod`, `CancelReason`, `PlanChoice`…), `model/marketing` (`AnalyticsEvent`, `LinkMode`, `VisitVia`…), `model/speech`, `model/child`, `model/plans` (`PlanTier`, `PlanKind`, `Access`), `model/account`, `model/feedback`. A JSON field only one domain uses is a constant of that domain's `<Domain>Fields` (`model/account/AccountFields`, `model/billing/BillingFields`, `model/marketing/MarketingFields`, `ChildFields`, `SpeechFields`, `PlanFields`); they stay `String` constants, not enums, because `@RequestParam`/`@RequestHeader` and `Json.map` need a compile-time string. **A new language or currency is a new constant of `Lang` / `Currency`** (and, for a language, a file in every bundle of `messages/`) — nowhere else is there a list to extend.
- `service/<domain>/` — the transactions, one responsibility per class: `service/account/` (`AccountService` — accounts; `AdminAccountsService` — the owner's list; `state/AccountStateReader` / `AccountStateWriter` — the save out of and into the `wk_*` tables, `SaveValues`), `service/child/ScreenTimeService`, `service/speech/SpeechService`, `service/marketing/` (`settings/SettingsService` — the owner's switches, `settings/AvailabilityService` — what is offered where, `links/LinkService` + `VisitService`, `analytics/`, `showcase/`), `service/i18n/Messages` (the texts), `service/schema/SchemaService`, `service/perks/DigestWanted`. **Billing** (the plan is Stripe's): `service/billing/stripe/` — the way to Stripe and what is read from it (`BillingService` — the client of each side, `BillingStatusService`, `PlanCache` — a customer's plan kept a minute, `StripeCustomers`, `StripeSubscriptions` — made and ended, `Schedules`); `service/billing/catalog/CatalogService` — the plans and prices; `service/billing/subscription/` — what a family does with its plan, one service each: `CurrentPlanService` (the plan, the free plan begun, a founder's Family — `FounderGrant`), `allowance/PlanAllowanceService` (what the plan lets the account do), `promo/`, `checkout/`, `change/` (`PlanChangeService`, `ChildrenPurchaseService`), `cancel/`, `payment/` (cards, address, invoices), `erasure/`, `owner/` (the owner's side), `events/` (what Stripe's webhooks tell); `service/billing/perks/`, `service/billing/consent/`. These classes read and write Stripe and the owner's settings, which is why they stay in the service layer rather than a layer of their own (it would make a cycle through `SettingsService`).
- `data/<domain>/` — the JPA entities (one per `wk_*` table; private fields with Lombok's `@Getter` / `@Setter`) next to their Spring Data repositories (`data/account/Parent` + `ParentRepository`; `data/child/` by topic — `profile/`, `progress/`, `screen/`, `quick/`). Hibernate only maps: `ddl-auto=none`. Columns that hold one of the enums stay text in the entity (`mode`, `status`, `lang`, …) and are written with `wire()`.
- **Lombok** does the boilerplate everywhere: `@RequiredArgsConstructor` on services and controllers (constructor injection of the `final` fields), `@Getter` / `@Setter` on entities, `@Slf4j`, `@NoArgsConstructor(access = PRIVATE)` on classes of static functions and constants, `@AllArgsConstructor` on enums with fields.
- **No string is written where it is used.** A name that travels is an enum of `model/` or a constant of `Fields` / `Routes` / `Headers` / `Vars` (the environment variables); a word of a foreign protocol (JWT claims, Brevo's and Google's fields, cipher names) is a private constant of the class that speaks it; a text for a person is in the message files. What stays literal: log lines, SQL, regular expressions and the messages of internal exceptions.
- `core/<domain>/` — the rules with no Spring and no database in them, each a plain class with static functions and its tests: `core/child/ScreenTime`, `core/account/Emails`, `core/marketing/Availability`, `core/feedback/FeedbackRules`, `core/speech/Tts`, `core/account/auth0/Auth0`…; `core/brevo/` — Brevo's client: `Brevo` (the transport and the switch), one class per part of its API (`BrevoContacts`, `BrevoContactLists`, `BrevoTemplates`, `BrevoMessages`, `BrevoReports`), its addresses as the enum `BrevoPath`, and `Mail`, `MailTemplates`; `core/billing/Catalog` — the catalogue's shape, its building and an order, with `CatalogProducts` (a product's metadata), `CatalogCoupons`, `CatalogPrices`; `core/perks/` — what the mail module asks of billing through an interface (`PlanPerks`, `EngagementPerks`); `core/content/` — the game's lists the API reads (`GameIndex`, `FactBook`, `TalkBook`); `core/billing/subscription/` — the plan's types and pure rules (`Plan`, `Allowance`, `ItemChange`… records; `PlanOf` — Stripe's subscriptions read as a plan, `ItemChanges`, `PaymentSchedule`, `SubscriptionMeta` — our metadata words on Stripe). **Records and pure functions never go to `service/`**: a type a service returns lives in `core/` (or `model/` when it is a closed set of names).
- `common/` — what every layer uses and that uses nothing but `model/`: `common/env` (`Env`, `Vars`, `Portals`), `common/json/Json`, `common/security` (`Auth` — our session tokens, JWT HS256; `Secrets`; `SignedIds` — the signed-id tokens of letters' links; `RateWindow`, `Attempts`, `Seen`), `common/geo/GeoIp`, `common/i18n/Plural`, `common/time/Weeks`, `common/text` (`Parse` — a value from outside read as null when bad; `Urls`), `common/net` (`Http` — the headers, JSON media type, client and send every client of an outside service shares; `HttpMethod`), `common/aop` (the annotations of the aspects). **A helper two classes need goes here** (or to its domain's `core/`), never a private copy in each.
- `aspect/` — what cuts across every part, one place each: `SchemaAspect` (the schema before the first connection to the database is handed out), `AdminOnlyAspect` (`@AdminOnly`), `JobAspect` (`@Job`: a failing pass of a scheduled job is logged, the schedule goes on). Nothing depends on `aspect/` (ArchUnit); code knows only the annotations of `common/aop`. Spring AOP note: an aspect's pointcut is written inline — a named `@Pointcut` method silently matched nothing here; and advice on Spring Data repositories never runs (their own proxy answers query methods), which is why the schema hangs on the `DataSource`.
- `config/` — `DataSourceConfig` (the pool, made from `DATABASE_URL`), `CorsFilter`, `ApiErrors` (404 / 405), `LangResolver`.
- **Resources** (`api/src/main/resources/`): `application.properties`; `messages/` — the texts, one bundle per subject in three languages (`errors`, `texts`, `mail`, `mail-digest`, `mail-engagement`, `mail-rhythm`); `db/schema.sql` — the schema; `content/` — what `game/scripts` write for the API (`games.json` by `npm run catalog`, `facts.tsv` by `npm run facts`, `talk.tsv` by `npm run talk`).
- **`website/` — the public site's API, a module of its own** (pulsarkids.com and its build ask only here; the game never does): `SiteRoutes` (every address under `/api/site`, all public), `site/web/` — `SiteVisitorController` (`GET /api/site/visitor` → `{ country, langs, paid }`), `SiteVisitsController` (`POST /api/site/visits` — an arrival by one of the owner's links), `SiteLettersController` (`POST`/`PUT /api/site/letters` — «Написати нам» and its files), `SitePlansController` (`GET /api/site/plans` — the page of prices and its build), `SiteBuildController` (`GET /api/site/build` — what the static site is built from); `site/service/` — `SiteLetterService` (forwarding a letter, answering it), `SiteBuildService` (what the site shows, ordering a new build); `site/core/` — `SiteBuild` (GitHub's `workflow_dispatch`). It uses the shared parts (`core/marketing/Availability`, `MarketingService`, `BillingService`, `FeedbackService`, `VisitService` — arrivals, shared with the game's trial game —, `http/ApiController`, `http/Requests`). Something new the site needs is a new address here, never a field added to a game's answer.
- **A service we use does itself everything it can — we never duplicate it** (the owner, 2026-11-25, a hard rule). Its letters and flows are its own; we only configure it. Our code does only what no service can be configured to do. Payments → Stripe sends every letter about paying (its «update your card» links lead to our cabinet); sign-in → Auth0 sends confirmation, password-reset and code letters and hosts the login (`scripts/auth0/emails.sh`); our `mail/` sends only what no service can (digests, invitations, the site's letters, replies, tips). A language the service lacks is no reason to write our own *letter* (Ukrainian families get Stripe's English) — but the pages a parent works with (cards, invoices, plan, children, cancelling) stay ours in uk/en/pl, since Stripe's portal has no Ukrainian; the service's letters link to our page. Before a new letter or feature around a service, check that the service cannot do it; if writing our own, record why in the decision document. Rule in the skill `architecture-docs`.
- **`asyncjobs/` — every job on a clock** (`@Scheduled`, no cron on the server; ArchUnit keeps `@Scheduled` only here, and each is a `@Job` — `aspect/JobAspect` logs a failing pass): `MailJobs` (outbox each minute, digests and closed games every 10 min, engagement every 5, inactive accounts hourly — all only with `MAIL_SENDING=on`), `BrevoSyncJob` (Brevo contacts every 10 min, only with `BREVO_SYNC=on`), `DemoSweepJob` (unused demos hourly), `ShowcaseBuildsJob` (the static site rebuilt when the prices change, each minute). A job only calls its module's service and logs a failure; every job is `@Lazy(false)`, because the service creates beans on demand and a lazy bean's schedule never starts.
- **`mail/` — every letter of ours to parents, a module of its own** (`docs/architecture/emails.md`): `MailRoutes`, `MailFields`, `mail/model` (`MailKind`, `MailStatus`, `MailText`, `DigestSubject`), `mail/core` (`Digest` — when a digest is due, the week, the language, a child's week as the difference of two snapshots; `MailTokens` — the signed token of a letter's «unsubscribe» link, never a session; `MailLinks`, `MailHtml`), `mail/data` (`wk_mail_outbox`, `wk_digest_base`, `wk_digest_log`), `mail/service` (`MailOutbox` — every letter is first a row, then handed to Resend by `dispatch`: retries, `failed` after five, the parent's switches checked again, `MAIL_DAILY_LIMIT` a day; `DigestService` — the weekly digest on Friday from 18:30 in the parent's time zone, `wk_parents.time_zone` told by the game after each load; `MailSubscriptions`; `asyncjobs/MailJobs` — `@Scheduled`, not lazy, and idle unless `MAIL_SENDING=on`, which only production has: dev's database holds real addresses), `mail/web` (`GET|PUT /api/mail/subscriptions` — a parent's session or a letter's `?t=` token; `POST /api/mail/unsubscribe` — RFC 8058 one click; `GET|POST /api/admin/mail`). The parents' page is `/parent/mail` (`MailPage`, reachable with no session through a letter's token): three switches — the weekly digest (`digest_emails`), the news (`marketing_emails`, `MailKind.MARKETING`) and, apart since 2026-11-25, tips and special offers (`offer_emails`, `MailKind.OFFERS`) — each saved at once with a small wait and «saved» beside it. Not SQS / Lambda / SES (the owner's decision, 2026-11-20): a new kind of letter is a `MailKind` and a `MailOutbox.queue`. **Every letter leaves through `MailSender`** (never `Mail.send` directly): it is sent from `Mail.familyFrom()` — `MAIL_FROM`, `Pulsar Kids <hello@pulsarkids.com>` — to families, or `Mail.ownerFrom()` (`FEEDBACK_FROM`) for forwards to the owner, and written into `wk_mail_log`, the conversations of «📬 Пошта». Letters to `hello@` come in through Resend Inbound: ImprovMX forwards a copy to the Resend receiving address, Resend calls `POST /api/mail/inbound` (Svix-signed, `RESEND_INBOUND_SECRET`, `mail/core/WebhookSignature`), `MailInbox` reads the letter (`Mail.received`) into the journal. An address that is no account (an invited family) can stop our letters: `MailTokens.signAddress`, `?e=&s=`, `wk_mail_suppressed`, checked by the outbox. Inside it the same rule: `mail/service/` by topic — `delivery/` (outbox, sender, log), `brevo/` (sync, lists, templates), `digest/`, `engagement/`, `programmes/` (START/RETURN, DISCOVER, PLAN_RHYTHM, inactive), `letters/` (one letter per event), `notices/`, `inbox/`, `subscriptions/`, `timeline/`; `mail/model/`, `mail/data/`, `mail/web/admin/` and `mail/timeline/` (`source/` — one per kind of letter, `brevo/` — Brevo's history) likewise.
- **`referral/` — «Подарунки друзів»** (`docs/architecture/referrals.md`): `wk_referrals` (one row per invitation; a new one for the same gift expires the open ones), `ReferralService` (gifts of a child — the newest invitation of each slot decides `locked | invite_sent | ready | placed`; an invitation counts for a NEW account that is not the inviter's, made with `ref` at `POST /api/auth/login`, and is `completed` as soon as that account exists (no child's profile needed since 2026-11-21) — checked when read; `claim`; 20 a day), `GET /api/v1/play/referrals`, `POST …/send`, `POST …/claim` (a child's session or a parent's naming the child), `GET /api/referrals/invite?ref=` (public, the sign-in banner), `GET /api/admin/referrals`. No invitation is mailed and no friend's address is taken since 2026-12-02 (`channel: email` is refused); `MailKind.REFERRAL` only names old rows of the journal.
- **`promo/` — a partner's code, which is a promotion code of Stripe** (`docs/architecture/promo-codes.md`; no table of codes): `GET /api/promo?code=` (public, the sign-in page's banner — `PromoCodeService.codeView`), `POST /api/promo` (a parent's session, a code typed in the cabinet — `takeCode`). `POST /api/auth/login` takes `promo` and `offer`, writes them on the account's Stripe customer and answers what the partner's code gives (`PromoReward`); a code that cannot be taken never stops a sign-in.

**The API answers in the client's language.** Every text meant for a person is in `api/src/main/resources/messages/`, one bundle per subject — `errors` (`error.<ApiError constant>`), `texts`, `mail`, `mail-digest`, `mail-engagement`, `mail-rhythm`; the list is `spring.messages.basename` — each as `<bundle>.properties` (English, and the fallback), `<bundle>_uk.properties`, `<bundle>_pl.properties`, and is read through `Messages` (`service/i18n/`), never written in the code; a new key goes to the bundle of its subject. `MessagesTest` fails when a language lacks a key, has a spare one, or has other `{0}` holes, when a bundle has other keys in another language, or a key lives in two bundles (the holes of a refusal are filled from the rule's own limits in `Messages.holes`). The language is the one the client names in `Accept-Language` (`LangResolver`: the first of the list that is a `Lang`, else `Lang.FALLBACK` — English): the game's client sends the language of the screen (`<html lang>`, kept by `LangProvider`), the site's letter form the page's. A refusal is `{ error, message }`: the code never changes and is what the clients branch on (the game still shows its own dictionary's text for the codes it knows; `ApiError.text` in `client.ts` is the server's, for the rest). The API's own letters are multilingual too: a letter from the site is forwarded to the owner in `OWNER_LANG` (Ukrainian by default), and its sender is answered in the language they wrote in (`wk_feedback.lang`); a voice key is tried with a phrase of the voice's own language.

**A child's id proves nothing.** It is made by the browser, so `AccountStateWriter.saveState` accepts only ids that are new or already the account's own: a save that names a child of another account is refused whole — 409 `child_id_taken`, nothing written (`ApiTest.aSaveCannotTakeAChildOfAnotherAccount`). Before 12 October 2026 such a save moved the child, with its progress and its login, to the account that sent it. Keep this in mind for anything else keyed by a client-made id: check the owner before writing.

**What must stay compatible with the Node API it replaced** (checked by `TokensTest` with fixtures made by the old code): the session tokens (`jsonwebtoken`, HS256, `sub` = parent id), the stored Google keys (AES-256-GCM, key = scrypt of `SECRETS_KEY`/`JWT_SECRET` with the salt `wonderkids.secrets.v1`) and the cache key of a spoken phrase (`Tts.hash` — the same formula, taken since 2026-11-21 of what Google is handed, `Tts.said`, so a phrase that now carries pauses is spoken anew).

**Who may call it** (`CorsFilter`): the API is another origin for every page. Our own pages (root domains in `CORS_ORIGINS`, default `pulsarkids.com,wonderkids.yluch.app`, plus localhost and LAN addresses) may send everything — the session token and `x-admin-key` included; any other page may only use the public addresses — every `/api/site/*`, and the game's `/api/health` and `/api/billing/plans` — with `Content-Type` alone. Nothing is decided by cookies.

**How the front ends find it** (`publicUrls().api` in `@pulsar/platform` — the `api.` subdomain of the site's address, or `VITE_API_URL`): the site's page is built with it (`__API_URL__`); a built game calls it directly (`vite.config.ts` fills `VITE_API_URL` for any build with `VITE_SITE_URL` — the portals' paths have no `/api`); the Vite dev server passes its own `/api` on to `localhost:4323` (`VITE_API_TARGET` names another backend, e.g. the deployed one). `vite preview` does not serve `/api`.

Endpoints: `GET /api/health` (the game's: it also tells what the owner offers in the visitor's country — `availability`; `POST /api/health` — an arrival at `/try` (the trial game was switched off on 2026-11-24; it leads to the sign-up), answering with `demoMinutes` (a `mode: site` arrival is not counted here any more) — and `PUT /api/health` — how a trial game ended), `POST /api/auth/login`, `DELETE /api/state` (a parent removes their own account — see «Legal»), `POST /api/auth/child-login` (also, with a parent token and `{ childId }`, the cabinet's «Відкрити гру дитини»: a child token for one of the account's own children, handed to a new tab on the child portal as the URL fragment `#child=<token>` — `adoptChildHandoff` in `main.tsx`), `GET /api/nickname`, `GET|PUT /api/state`, `GET|PUT /api/quick-access` (see «Quick access»), and `POST /api/v1/session/start`, `PUT /api/v1/session/heartbeat`, `POST /api/v1/session/reset` (the last is parent-only; a child token always acts on its own profile, a parent token names one with `child_profile_id`). Also `POST /api/tts`, `GET /api/billing/plans` (public: the plans from Stripe, for the game), `GET /api/admin/billing` (the connection to Stripe), the admin endpoints `GET|PUT|DELETE /api/admin/users` (`PUT` switches Google Speech — `speechEnabled` — or the whole account — `enabled` — on/off; with `?part=settings`, `?part=links` or `?part=availability` it serves the product's settings, the owner's links and the availability rules instead) and `GET|POST|PUT|DELETE /api/admin/speech` (`POST …?test=1` tries a stored key). The letters from the site have no admin endpoint (they reach the owner's mailbox — `site-letters.md`). **The public site's addresses** are all under `/api/site` — see `website/` in the layout above.

The client sends the save as one JSON object, but `AccountService` decomposes it into normalised `wk_*` tables in `saveState` and reassembles it in `getState`. Adding a persisted field therefore touches the store types + `migrateChild` on the client, and here the table (`api/src/main/resources/db/schema.sql`), its entity, and `saveState` + `getState`. The schema is that one SQL file, written so it can be run again and again and applied once per running instance by `SchemaService.ensure()`, which `aspect/SchemaAspect` calls before the first connection to the database is handed out (no code calls it itself — ArchUnit); there are no migrations, so a column change is an explicit `ALTER TABLE … ADD COLUMN IF NOT EXISTS` in that file.

The service starts without the database (`/api/health` answers with it out of reach) and keeps no state between requests beyond caches it can lose (the availability rules for 30 s, Auth0's signing keys). An instance may be woken for a single request: the image is built for a short start (lazy bean initialisation) — keep heavy work out of start-up.

Env vars of the backend: `DATABASE_URL`, `JWT_SECRET`, `ADMIN_KEY` (admin panel; ≥ 8 chars), optional `JWT_EXPIRES_IN`, `VITE_AUTH0_DOMAIN` + `VITE_AUTH0_CLIENT_ID` (parent login through Auth0; the game needs the same pair at build time), `PGSSL`, `PGSSL_INSECURE`, `SECRETS_KEY` (encrypts stored Google keys; defaults to `JWT_SECRET` and must never change once keys are saved), `CORS_ORIGINS`, `DB_POOL_MAX` (5), `PARENTS_URL` (where a forwarded letter says the owner answers; by default worked out from the request's host), `OWNER_LANG` (the language letters are forwarded to the owner in; `uk`). Their names are the constants of `Vars`. `STRIPE_SECRET_KEY` (billing; without it off). `RESEND_API_KEY` + `FEEDBACK_TO` (forwarding letters from the site; optional `FEEDBACK_FROM`, a sender on a domain verified in Resend). `GEOIP_DB` (the country database's path; set by the systemd unit). `MAIL_SENDING` (`on` — the mail module's scheduler sends the outbox and makes the digests; production only), `MAIL_DAILY_LIMIT` (100), `MAIL_FROM` (who writes to families; `hello@` when unset) and `RESEND_INBOUND_SECRET` (the signing secret of Resend's `email.received` webhook). `PARENTS_URL` is also the cabinet's address in our letters (`https://pulsarkids.com/parents` when unset; `common/env/Portals`). Production and dev values live in `../.secrets/aws/api.env` / `api.dev.env` and are uploaded by `scripts/aws/deploy.sh <env> env` (see «Hosting»); locally the backend reads `api/.env.local` or, as before, the gitignored `game/.env.local` (see `game/.env.example`) — a variable set in the shell wins, and `ENV_FILE=<path>` names another file. The site needs none (`site/.env.example`). **`.env.local` currently points at the production (Neon) database**, so local dev reads and writes real data — don't run destructive queries, schema experiments or test logins that create junk accounts against it. Without `DATABASE_URL` the backend falls back to the Docker database. To run against the Docker database while `.env.local` exists, set it in the shell: `DATABASE_URL=postgres://wonderkids:wonderkids@localhost:54329/wonderkids PGSSL=false JWT_SECRET=dev scripts/dev.sh`. `mvn test` never reads `.env.local`.


## 📄 docs/architecture/code-guide/availability.md

### What is offered where (`Availability.java`, `src/core/app/availability.ts`, `/admin/settings/plans`)

> Перенесено з `CLAUDE.md` 2026-11-27 (розділ «What is offered where»). Оновлюй тут, не в `CLAUDE.md`.

The owner decides, per country, which languages and which games there are. The rules are ONE setting (`wk_settings`, key `availability`), edited on `/admin/settings/plans` and saved whole (the old `/admin/settings/availability` leads there). A game's and a galaxy's switch is the column «Доступність» of «Ігри в планах» (off — `hidden`, and the plans' columns of it are inactive, its counters leave it out); the gear beside it opens the conditions (soon, a day, places); the column «Країни» — the places, with the regions in its window (`availabilityParts.tsx`, `availabilityDraft.ts`); the languages by country are on `/admin/settings` («Основне»), saved by their own button:

- `regions` — named groups of countries (ISO alpha-2 codes), so «North America» is said once. A **place** in a rule is a country (`US`) or a region (`@north-america`).
- `langRules` — in these places only these languages are offered, with a list for the site and a list for the game (an empty list leaves that side alone). The first rule that names the visitor's place decides; no rule — every language.
- `items` — a game (`game:<module>:<sub>`) or a whole galaxy (`galaxy:<id>`): its `status` everywhere (`on` / `soon` / `hidden`) and its `scope` (`all`, `only` in the places listed, everywhere `except` them), and optionally a day it opens on (`opens`, `YYYY-MM-DD`, midnight in Kyiv — `Availability.OPENING_ZONE`; the admin's «📅 З дати…»): before that day it is `before` instead (`hidden`; `soon`, and the day is told; or `on` already), from it — its `status` (the editor sets `on`). What is on everywhere with no day has no entry; the catalogue itself is read from the code (`GALAXIES`, `moduleRegistry`), so a new game appears on the page by itself.

**The server resolves the rules for the visitor's country** (`availabilityFor`, pure and tested) and tells the result in `GET /api/health` → `availability: { langs: { site, game }, games: { hidden, soon, opens }, galaxies: { hidden, soon, opens } }` (`opens` — the day of each «soon» one that waits for its day) — never the rules themselves. A running function re-reads them at most every 30 s; with the database out of reach nothing is restricted. A visitor whose country is unknown (local dev, an address DB-IP does not know) is in no place: no language rule applies, and what is offered `only` somewhere is not offered to them.

- **The game** asks at start-up (`loadAvailability` in `main.tsx`, which also offers the country's language — within those offered: `offerDeviceLang`) and again when the tab comes back into sight after an hour away (so a game opens on its day on a tablet left open) and keeps the answer in the `useAvailability` store and in `localStorage` (`pulsar-availability-v1`), so the next visit starts with it. `useGalaxies()` is the hub's list of galaxies (a hidden one is gone, a «soon» one is a placeholder carrying its `opens`, and an open one with no game left that is not hidden is gone too — a planet with nothing to show is not shown) — **screens use it, not `GALAXIES`**; `gameState(availability, moduleId, subId)` says whether a game is there (a game of a galaxy that is not `on` is not): the hub drops hidden games, `TaskCard` locks «soon» ones (saying «Відкриється 1 грудня» where `gameOpens` has a day; `openingDay` writes it), `GamePage` answers «not found», the cabinet's «Ігри та сходинки» does not list them, and its «Мови» offers only `useGameLangChoices` — plus the language already chosen, which a family keeps wherever it is. This is the client's doing: the games are in the bundle, the rules decide what is shown.
- **The site's pages of games follow the rules too, when it is built** (`website/build/visibility.ts`): the build asks `GET /api/site/build` (`SiteBuildController`, `Availability.forSite` — the same lists with no country: a game offered in any place stays, what is put away everywhere or not open yet goes) and makes the site from what is left — no page, no line in `sitemap.xml`/`llms.txt`, no card, not counted in any number the site says (`catalogNumbers`, `{games}`, `{{@countX}}`); a galaxy left with no game loses its page, its card on the main page and its footer link (`withoutGalaxies`). `SITE_AVAILABILITY=required` (CI, `deploy.sh`) fails the build without an answer; `off` builds the whole catalogue (tests never ask); unset asks and falls back with a warning. The rules a build used go into `dist/.availability.json`, which the deploy keeps out of what is served, as `/srv/pulsar[-dev]/.deployed/site-availability.json`. **The site is rebuilt by itself**: a save on `/admin/settings/availability` that changes the API's answer orders `.github/workflows/site-availability.yml` (`site/core/SiteBuild.java` through `SiteBuildService`, `SITE_BUILD_TOKEN`/`_REPO`/`_ENV`/`_REF` — a fine-grained token with «Actions: write» only; the admin page says what happened: `siteBuild`), and the same workflow runs nightly at 00:05 Kyiv for the days games open on. It builds from the commit the site was last deployed from, and stops at once when the answer equals the kept file. Each galaxy's card on the main page says what the galaxy is about, not which games it has (`{{@aboutMath}}` …, `galaxyAboutHtml`): the galaxy's own `description` from the catalogue (`LearningModule.description` — `config.SUBJECT.description` in the Ukrainian `games/<subject>.json`, `cards.description` in the English and Polish ones, top-level `description` for the Language galaxy; `game/tests/catalog.test.mjs` fails on one missing or left in Ukrainian). The games are listed by `llms.txt` only (`galaxyListLines`, one line per set) — the dictionary keeps only a galaxy's `title`.
- **The site** asks its own address, `GET /api/site/visitor` → `{ country, langs, paid }` (`langs` — the site's languages offered there, null — all; `website/src/scripts/language.ts`), and takes the languages not offered out of its menu — never the language of the page being read, and nobody is redirected (a page opened by its address stays, for a reader and a crawler alike). Which page `/` sends to is still the Caddyfile's business. The admin page lists the game's languages for both; the site's own list is the same three.


## 📄 docs/architecture/code-guide/childs-world.md

### The child's world (`src/core/child/world`, `/world`)

> Перенесено з `CLAUDE.md` 2026-11-27 (розділ «The child's world»). Оновлюй тут, не в `CLAUDE.md`.

«Мій світ» replaced the old single "dream build". `world.ts` holds the rules (pure, tested):

- **The planet** — every planet has its OWN things, and WHAT stands on it, how it looks and what it costs is the galaxy's config (`core/child/world/galaxies/milkyWay.ts`, shape in `galaxies/types.ts`): its buildings, the spaceport `SPACEPORT_ID`, its grand build `GRAND_ID` (raised when all the others and the spaceport stand), its decorations, its stations of knowledge, how its residents look, and what it asks for before the child flies on. Every reward has an id the save remembers — never give an id to a different thing; a reward taken out of the config gives its price back. Names are in `planetWorlds.<planet>` / `stations` of every language's `world.json`, keyed by the same ids. `planetWorlds.ts`, `stations.ts` and `world.ts` only read the config. A new galaxy is a new file beside `milkyWay.ts`. **A theme has no say in the world** — it only dresses the screen (colours, mascot, artifact, treasures). The child *exchanges* artifacts for them: `artifacts` is never decremented: a purchase is remembered as a key `build:p<N>:<id>` inside the child's `treasures` array (so it syncs with no schema change), and the balance is `earned − spent` (`balanceOf`). Every counter and the family goals show that balance — read it with `useBalance()`, never `s.artifacts` directly — so buying something for the planet genuinely sets the goals back. Prices are the config's `cost` of each reward (`itemCost(id, planet)`, `stationCost(id, planet)`). Buying goes through `store.buyWorldItem(id, planet)`, which re-checks the balance. The keys of the old theme worlds (`world:<theme>:…`, `worldloss:…`) are dropped by `migrateChild`: what was spent on them went back to the purse on 12 November 2026.
- **Drawings, not emoji** (`components/world/art`): every thing names a SHAPE (`ArtShape`), drawn as SVG by `shapes.tsx` and painted with its planet's style (`planetStyles.ts`: palette, roof kind, wall pattern, windows) — so a lighthouse on Neptune and one on Mercury are two pictures. `ThingArt` draws a thing (a station with its emblem, `glyphs.tsx`), `CreatureArt` a resident. A new thing is a shape (or an existing one) in a planet's list plus its name in the three `world.json`.
- **«Станції знань»** (replaced «Землі знань», where every game owned a landmark) — opened with a second currency, **keys of knowledge** («ключі знань» 🗝️). Keys are derived, not stored: a key lies on every 6th step of every path (`KEY_GAP`, since 21 November 2026 — every 5th earlier that day; it steps aside from a gift or chest on that step to a plain step next to it — `pathRewards`; residents keep their own `REWARD_GAP` 5–9, drawn from the game's path key, `keySteps.ts`, an FNV hash into mulberry32), so they stay on the same steps across sessions, reloads and devices and the path page shows them (🗝️ on the node, dimmed once picked up) — and is earned when its step is passed for the first time; a free-play game hands them out the same way over its levels, at most `KEYS_PER_FREE_GAME` (`keysEarned`; `core/child/world/games.ts` reads them off the catalog — use `keysOf(progress, treasures)` for the balance). A key does not know which game it came from, so new games and galaxies only add ways to earn keys — **never tie anything in the world to a particular game again** (residents follow a group of galaxies, not a game). Every planet has its OWN ten stations (`stationsOf(planet)` in `stations.ts`: ice and Shakespeare's theatre on Uranus, rovers and volcanoes on Mars — no name stands on two planets; a station's id is its place in the list, `k0`…`k9`), 25 % dearer per planet (`stationCost`); an opened one is the key `know:p<N>:<id>` in `treasures` (no theme in it) and cannot be sold. `store.openStation` re-checks the balance. **Because keys are derived, a change of where keys lie or of what stations cost re-counts every child's keys** — on 12 November 2026 keys went from every 3–5 steps to one in 7, children who had opened stations with the old keys suddenly owed keys (on 21 November 2026 one in 7 → every 5th, then every 6th the same day: the credit below covers any debt, no migration needed), the balance sat at 0 and every new key on a path silently paid the debt («the key never came»). So `migrateChild` → `creditKeys` gives what the opened stations cost beyond what the current rules count as `keys:credit` in `progress` (written only above 0 — the server stores a 0 as 1), and `keysOf` / `keysEarnedOf` add it. The credit is **topped up on every load and never lowered** (17 November 2026: a credit given once per `KEY_RULES_VERSION` was lost to saves from old tabs, and the debt came back), so a debt can never sit under new keys, whatever changes where keys lie. **The «+N 🗝️» of the win screen is counted by the session in the step that climbs the path** (`session.keysWon`, `useGameSession`) — never as a difference of what a screen rendered before and after: the store's update renders before the level's own `finished`, so that difference was always 0. Code walking `progress` skips `isKeyLedgerKey`.
- **One reward a step.** A step of a path holds at most ONE of: a gift (every 5th), a chest (every 3rd), a key, a resident. Keys and residents are laid out together on the plain steps that are left (`pathRewards` in `keySteps.ts`; a reward with no free step near its own is dropped, never doubled up), and a free game never hands out a key and a resident on the same level.
- **Residents** — wait on the path like keys: about one step in 7 (a draw of its own, `residentStepsOnPath`), shown on the path page as the creature that will come. Passing such a step for the first time (`residentOfLevel` — `recordLevelComplete` is called before `advanceStep` to tell a first pass) moves the resident to the planet the child is on (the frontier); a free game brings one about every 7th level. `store.recordLevelComplete` returns who came, the win screen shows it. A planet has only four kinds (`RESIDENT_KINDS`), one per group of galaxies (`residentKindOf`: numbers, words, nature, stars — a new galaxy joins a group, it never gets a resident of its own), so its folk are a few kinds, many of each; a level from step `GROWN_FROM_STEP` of a path (or a free game played that often) brings a grown one, with a crown. Counted in `progress` as `res:p<N>:<kind>[:big]`; a save from before got, on the first planet, the residents of the resident steps it had already passed (`seedResidents` → `residentsOfGame`, marked `res:v2`). Which kinds are still to come is a surprise: the list shows only who has arrived, plus one mystery guest.

**A reward of a step is handed out once** (`docs/architecture/progress-and-rewards.md`). A level on a step below `#best` is a replay (`session.replay`): its tasks give no artifacts, it has no gift and no chest, and the win screen says calmly that the treasures are already the child's (`game.win.replay`); the endless mode after a walked path is not a replay. Besides the frontier (`module:sub`, which a parent can move back in the cabinet) a path keeps `module:sub#best` — the furthest step ever reached (`bestKey` / `reachedStep` in `core/child/progress/path.ts`, written by `advanceStep` and `setStep`, never lowered). Keys are counted from it (`gamesProgress`), a resident comes only on a step at or beyond it (`residentOfLevel`'s `reached`), and the path page dims what lies below it — so replaying a step, or walking it again after the frontier was moved back, brings its key or resident never a second time. Levels played are counted in `progress` under `${module}:${sub}#plays`. Code that walks `progress` or `treasures` keys must expect these extra `#plays` / `#best` / `res:` / `keys:` / `build:` / `buildloss:` / `know:` / `tip:` entries.

**«Подарунки друзів»** (`components/world/FriendGifts.tsx`, `core/child/world/friendGifts.ts`, `docs/architecture/referrals.md`) stand at the very top of the planet's screen: three gifts of each planet, forms of its own (`giftShapes.tsx`, painted with the planet's style — no theme), opened when a family the parents invited signs up (no child's profile needed since 2026-11-21); a bonus that nothing else waits for, absent from the trial game (switched off 2026-11-24). A tap opens a window: the child hears «send your friends an invitation — not sure how? ask mum or dad to help», then — with **no check for grown-ups** (the multiplication gate was taken away on 2026-11-21: an eight-year-old with a phone sends it alone) — the step of sending, which says itself what to do: email, copy, the share sheet, an SMS from the phone (`sms:`), a QR code (`qrcode-generator`). The invitation's token rides `?ref=` like a promo code (`core/app/referral.ts`, banner `InviteBanner`, Auth0 opened on sign-up).

`components/world/PlanetView.tsx` shows the planet as a globe (`Globe.tsx`) the child turns with a finger in every direction and zooms with two (`useGestures`; things are sized as a share of the planet's radius, so zooming in makes the small ones bigger). Every thing has a place in degrees, spread evenly over the whole globe (`places.ts`: a Fibonacci lattice — never a heap), `project` turns it into a screen position for the current yaw / pitch, and what is on the far side is simply not drawn. No 3D library and no zoom library — positions are plain maths. There are no «+» plots: what is not built yet is a dim outline. **Tapping anything — on the planet or in the list below, built or not — is the same action** (`select`): it reads out what the thing is, what it costs and how much is still missing, and offers the button to build (or sell) when that is possible. Choosing a thing glides the planet to it and raises a **bar fixed to the bottom of the screen** (never beside the planet, where it got lost): a message with a button (build, sell) stays until something else is chosen or it is closed; one without (still saving, locked) fades out by itself. Buying or selling cuts off whatever was being said about the price. Tapping a planet of the system strip shows that planet — a closed one too, dark under a lock, everything on it dimmed — and raises the sheet of what it asks for (pictures with numbers). **A need must say how it is met**: tapping a picture reads out and shows where the thing comes from (the spaceport is a building of that planet and its price; residents come with the gift of every 5th path step; treasures lie in the chest of every 3rd) and offers the button that leads there — the planet's spaceport, its buildings, its stations, or the games. A bare «0/4» left even the parent asking how to get it. ⛶ opens `SolarSystem.tsx`: the whole screen as one three.js scene (`components/world/solar/solarGL.ts`) — the Sun, the eight planets as the same painted balls (`<id>-map.webp`, rings from `sphere/looks.ts`) with their real axial tilts and turns, each with its own moons (`moons.ts`, pictures `public/world/moons/`), under twinkling stars and the Milky Way; no buildings or residents there. Orbits are real (`solar/orbits.ts`: J2000 elements + Kepler's equation — real ellipses, tilts and speeding up near perihelion, the planets where they really are today); only distances (spread for a phone) and pace (Mercury's year 12 s, the others ×√ of their real year) are not to scale. One finger turns the system in 3D (OrbitControls), two zoom; from afar planets are drawn up to 2.4× bigger. Tapping a planet flies up to it and follows it; tapping a moon tells one of its facts. A tapped planet — open or not — tells a story about itself, read aloud and shown in a card at the bottom («Розкажи ще» tells the next): twenty per planet in `core/child/world/planetFacts.ts`, rotated with `pickOutro` so none repeats before all were told. It is for looking only.

**The world is a solar system** (`docs/architecture/game-code-implementation/world-roadmap.md` — read it before touching `core/child/world`): eight planets travelled from Neptune inwards, the goal is the Sun. Every planet has its own things (see «The planet»). Which planet is open is derived, never stored: `planetNeeds` lists what a planet asks for (everything built, the spaceport, `stationsToOpen(planet)` of its stations of knowledge open, `residentsNeeded(planet)` residents living ON it, `treasuresShare(planet)` of the treasures — all from the planet's `needs` in the galaxy config) and `frontierPlanet` opens the next one; a planet with something built or somebody living on it stays open. The whole computation is `solarSystem` / `systemOf` (`system.ts`) — the same in the store and on the screen. **Nothing of it belongs to a theme**: the treasures counted are the best share found in any theme (`bestTreasures`), so a change of theme never closes a planet. The planet under the buildings is `PlanetArt` of the real planet, turned by the same yaw. In the planet window (`LivingGlobe` → `Globe sphere`) it is a **3D ball** instead: `components/world/sphere/` — one WebGL quad whose shader finds the sphere under each pixel, reads the planet's flat surface map `public/world/planets/<id>-map.webp` (equirectangular 2048×1024, painted in Kling from the approved planet pictures, seam cross-faded) at the same yaw / pitch as `project`, lights it from the upper left with a rim of air, and draws Saturn's and Uranus's own rings (the window has no orbit ring of its own any more). No WebGL or a lost context falls back to `PlanetArt` (weak devices get it too, at a lower pixel density); `SolarSystem` draws its own balls in its one scene. Pictures of the things themselves: `components/world/art/thingPictures.ts`.

The header has ONE door into «Мій світ» — the artifact purse. (A second badge showing the dream build used to open the same page.) Gifts («подарунки») are not a currency: every 5th path step is a gift (🎀 / 🎁 / 🏆) on the path and the win screen; residents come with every finished level, not with gifts.


## 📄 docs/architecture/code-guide/content-rules.md

### Content rules (non-negotiable) — повний текст

> Перенесено з `CLAUDE.md` 2026-11-27. У `CLAUDE.md` — стислий перелік; деталі й приклади — тут.

- **Money is never «гривня» in the code of a game.** The parent chooses the currency (`settings.currency`: euro, dollar, pound, złoty, hryvnia) — and **until they do (`settings.currencyChosen`), it follows the language of the game**: hryvnias in Ukrainian, dollars in English, złotys in Polish (`LanguageConfig.currency`, `effectiveCurrency`, the hook `useCurrency()`); once chosen, a change of language leaves it alone. A language's own words for money are in the subject's texts (`mathTexts(lang).money(id)`); the shell passes it to every generator as `TaskConfig.currency`, and `currencyOf(config.currency)` (`core/game/content/currency.ts`) gives its sign, its short form for a price tag, its count forms and gender (`counted`, for `num` / `countWord`), its small change (`minor`) and which values are coins. Every task that mentions money — the shop, the story problems, comparing measures, and anything added later — takes its words and signs from there: «Скільки ${money.counted[2]} здачі?», never a literal «гривень» or «грн». A template game's `pool(step, config)` gets the same `config`.
- **Nine answers — or six where a card is big; never four.** A tap-the-answer board (`Mechanics.GridChoice`) offers **nine** options in a 3×3 grid (`cols: 3`, `withDistractors(…, 9, …)`) when an answer is small: a number, a fraction (written with a slash — `1/5` — so nine fit a phone), a little figure. Where a card carries a picture, a name and a speaker (natural zones and their animals, dinosaurs, clocks, planets, story problems) the owner asked for **six**. The hint still narrows the board to two. Only the boards of portraits (famous people, inventors) and capitals still offer four.
- **Plenty of different tasks.** A path step opens ~25 new tasks, not 5 (`PER_STEP` in `games/logic/content/data.ts` and `games/language/tasks.ts`), and a content group (the shadow-lotto catalog, a word list) holds 100+ items, so the same task rarely comes round again.
- **Harder means more alike, not just more.** Difficulty of a recognition game grows by making the wrong answers resemble the right one: shadows of unrelated things → of one family (a dog and a horse) → of look-alikes (a dog, a wolf, a fox), with a softer shadow edge (`SHADOW_STEPS`); mirror halves that differ by many cells → by a single cell (`MIRROR_STEPS`).
- **Names of things are enums, not strings.** A board is `Mechanics.DragMatch` (`core/game/kernel/mechanics.ts`), in a game's card (`mechanics`) and in a task's payload (`template`) alike — never `'UI_DRAG_MATCH'`. Add a member there for a new board; give any new closed set of names an enum of its own.
- **Texts must read like a person wrote them.** Never glue a nominative onto a colon («Коли це буває: достигають кавуни?», «Знайди прапор: Україна»). A text with a variable goes through the phrase engine `core/language/uk/phrase.ts` (`noun` / `verb` / `adj` → `inflect`, `conjugate`, `agree`, `counted`, `accusative`, `clause`, `phrase`), which puts the word in the right case, gender, number and tense: «Коли достигають кавуни?», «Знайди прапор України», «Куди викинути зубну щітку?», «Зібрано 6 цеглинок». Irregular forms are given with the word; `tests/lang.test.ts` covers the rules. After touching texts, read them: print a game's prompts and check each by ear.
- **Sentence-long answers are a list.** Nine answers still, but one to a row (`cols: 1`) when they are whole sentences — «Чому так?» does this, filling the board with right answers of other topics' questions of the same kind (`wrongAnswers` in `games/ecology/tasks.ts`).
- **What the voice says may differ from what is written.** `TaskInstance.speak` is the spoken form of a prompt; always read `spokenPrompt(task)`, never `task.prompt`, where the voice speaks. **Each language has its own voice rules — `core/language/<code>/voice.ts` — and everything spoken passes through them**: `speechEngine.speak` hands every phrase to `language(lang).voiced()` before it sounds, so no game needs wiring and none can forget it. The Ukrainian `voiced` turns whatever is still a digit into a word, reading its form off the neighbours — «2 машинки» → «дві машинки» (a short list of feminine and neuter words; the rest are masculine), «до 20 годин» → «до двадцяти годин», «3 з 4» → «три з чотирьох», «1846 року», «у 1991 році», «2011-го», «24 серпня», «12:00» → «дванадцята година», «о 7:00» → «о сьомій» — and says a letter named in a sentence by its name («на літеру „Л“» → «ел», «від И до П»). That is guessing from context, so **an author who knows the gender and the case says so**: `num(2, 'f')` is shown as «2» and said as «дві», `num(3, 'f', 'gen')` → «трьох», `say(shown, said)` does the same for anything else, `letterName('ж')` is «же»; a marked number is never touched by the guesser. Use the marks in every generated text (story problems, riddles, prices) — there the gender is known and the guess is not needed. `templateTask` splits a marked prompt into `prompt` / `speak` by itself; a fact is shown through `written()`; a generator that builds a task by hand does both (`prompt: written(text), speak: spoken(text)`). When a new word keeps being read with the wrong «два / дві» or «один / одна / одне», add it to `FEMININE` / `NEUTER` in `core/language/uk/voice.ts`; when a new pattern is misread, add a rule and a line to `tests/lang.test.ts`. English (`en/voice.ts`: years read in pairs, clock, dates, «Henry VIII», letter names spelt as they sound) and Polish (`pl/voice.ts`: gender incl. men — «dwaj chłopcy», «pięciu chłopców» —, collectives — «pięcioro dzieci» —, case from the preposition and the noun's ending, feminine ordinal hours, years and centuries) follow the same scheme, with their own `num` / `ord` / `year` marks and word lists. A count that ends in one («21 цукерка») bends the whole sentence — story generators throw such a draw away.
- **Real people get real portraits, real things real pictures.** `public/people/<id>.webp` (people, inventors) and `public/things/<person id>.webp` / `public/things/inv_<invention id>.webp` (what a person is known for, an invention as it looked when it was made — Benz's 1886 motor car, not a toy-car emoji) — 224 px square WebPs of a few KB from Wikimedia Commons, shown through `Card.image` / `stimulus.image` (the emoji stays as the fallback). Every file is listed with its licence in the folder's `CREDITS.md`; add a row with every new picture. Only freely licensed files: a work still under copyright (Picasso, Prymachenko) keeps its pictogram, and so does anything no honest picture was found for (`PICTURED` in `games/history/content/data.ts` lists who has one).
- **A picture that only hints at the answer fades once the answer is known** (`core/game/cues/cues.ts`). When an answer card's picture is a crutch for its label rather than the answer itself (Copernicus' portrait under «Миколай Коперник», a flag under «Японія», an inventor's face, a picture of what a person is known for), the generator wraps the card in `asCue(card)`. **Every new game with such cards must do so.** Nothing else needs wiring:
  - after `CUE_FADE_AFTER` (2) clean answers to the task (no mistake), it is asked with those pictures hidden. The child hears the prompt and picks by the name, which keeps its text and speaker even when the parent turned text off;
  - the first mistake brings the pictures back as the first hint, and they show again after a right answer, as the "yes, that's him";
  - a mistake made while they were hidden puts the count back below the threshold, so the next showing has the pictures again.

  The count is per child and per task, in `progress` under `cueKey(module, sub, task.key)` (`…#cue:<key>`, synced like `#plays`). So the task needs a stable `key`. `useGameSession` reads the count once when the task comes up and exposes `session.cuesHidden`. `GameScreen` passes it down through `CuesHiddenProvider` (`components/templates/CueContext.tsx`), and `CardFace` hides the `image` / `emoji` of any `cue` card that has a label, on every board. Don't mark a picture that IS the answer (and give it no name or speaker — guess-the-flag's cards are bare flags, as a spoken name would give the answer away): guess-the-flag, planets, shapes, shadows, the cards of a «connect them» match. Today the cue cards are the figures games (`knownFor` / `whoIsIt`), inventions (`inventor:` / `invention:`) and capitals (`capital:where:`).
- **The rest screen never shows a number to wait for.** Its message is read out and says «Повернись за деякий час»; the real countdown is shown only to the parent (`ParentDashboard`).
- **No fun facts where there is nothing to tell.** The pure logic games (patterns, shadow lotto, mirror, riddles), the bubbles, the shop and the story problems have no `outro` — the next task starts at once. Facts are always on; the cabinet has no switch for them.
- **A fact belongs to its task.** What is told after an answer is about the very thing that was asked — this animal, this sea, this planet question — and is written with it in the content. Never pad a pool with facts of the whole category (`SOLAR_FACTS`, a language's general facts): the child joins the stars of «Стріла» and must not be told about the Milky Way. Where stories exist per material rather than per thing (sorting rubbish), they are dealt out one to a task.
- **The win screen is read out** («Ти неймовірний! Зібрано 6 цеглинок. Усі 6 завдань виконано. Чудова робота!» — `theme.artifact.counted` holds the count forms); its buttons are not (each has its own 🔊, `voice-ui.md`). Nothing about a task may sound under it.


## 📄 docs/architecture/code-guide/conventions.md

### Conventions — повний текст

> Перенесено з `CLAUDE.md` 2026-11-27. У `CLAUDE.md` — стислий перелік.


- The parents' pages (texts, the two buttons, drop-downs, switches): `../game-code-implementation/cabinet-ui.md`.
- In the game, import via the `@/` alias (→ `game/src/`); the site's modules import each other relatively, with the `.ts` extension.
- The site and the game never import from one another. What both need goes into `packages/` — and only then.
- Styling: CSS Modules next to the component + theme CSS variables; no hard-coded theme colours.
- Mobile-first: touch targets ≥ 56px, safe-area insets, no double-tap zoom.
- **Every icon is drawn in the site's style, never an emoji** where a drawn one fits: `@pulsar/ui/feature-icons` (`FeatureIcon` in the game, `{{@featX}}` on the site — `card`, `badge`, `hourglass`, `sprout`, `alert`, `door` were added for the cabinet on 2026-11-25), `logoMarkSvg` (`{{@logoIcon}}`) beside «Pulsar Kids» in the site's bar; a new icon is drawn there the same way (skill `pulsar-ui-rules`).
- **UI rules the owner has corrected on screenshots are the skill `.claude/skills/pulsar-ui-rules/SKILL.md`** — read it before adding a field, a tray or a window: a field's explanation is a «?» beside its title (`components/ui/InfoTip.tsx`, `TitleWithInfo`), never a grey paragraph under it; every row of cards on a board is `components/templates/CardRows.tsx` (up to three to a row, even rows by `rowColumns`, a short last row centred — never a grid that leaves one card on the left; GridChoice, DragMatch, SorterBins, the map's and the timeline's trays use it, a new board does too); no ♿-like icons; a child is told whom to call, never what they may not do.
- **Anything that moves or overlays follows `docs/architecture/game-code-implementation/browser-support.md`** (read it before adding an animation, an overlay or a background): motion is `transform` / `opacity` only — a filling bar slides (`translateX`) instead of growing its width, a hint's «here» is a `::after` ring that scales and fades instead of an animated `box-shadow`, a pulse inside a big SVG is an overlay `<svg>` whose `opacity` blinks (`.mapGlow`), and what JavaScript moves every frame (the globe, the solar system) stands by `placedAt` (a transform), never `left` / `top`; an endless decoration is a `loop-bob` / `loop-sway` / `loop-breathe` class of `styles/global.css`, never a framer-motion `repeat: Infinity`; no `backdrop-filter` on a child's screen, no `background-attachment: fixed`, no `will-change`, no `filter: drop-shadow` on a pictogram (`text-shadow`), `:hover` only inside `@media (hover: hover)`. These were what flickered on Android while iOS forgave them. What only a weaker device must do without is keyed off `:root[data-perf='lite']` (`core/app/platform.ts` — every Android phone is `lite`; `perf.particles(n)` in code), never off «is this Android?» in a component. `tests/platform.test.ts` enforces what a machine can check — including that a stylesheet uses no custom property nobody sets (`--bg2` for `--bg-2` once left the play-time bar without a background).
- **Dots for the child to count are always tap-to-count — `components/templates/CountDots.tsx`, never painted `<span>`s.** Wherever a board or a hint shows a number as dots (a sum, a pan of the scales, rows of a product, a share), each dot is tapped by the child: it lights (once, no skipping), blinks and plays the next counting chime, pitch rising towards the total; no running total is ever shown — counting aloud is the point. Three pieces, take the smallest that fits:
  - `<CountDots groups={[3, 4]} />` — ready-made: groups side by side on a pill, each in its own colour (`GROUP_COLORS`: the two numbers of a sum first), the two voices alternating. Use it for a plain «count what is here» (the scales' `hintDots`).
  - `<CountDot on onTap color? gone? />` + `useCountTaps(total)` — when the dots need their own layout: `GroupsHint` (rows of a product), `CountingTowers` (rows of ten in fives, braces, a sum's two colours, crossed-out dots of a difference — `gone`). `tap(index, 'a' | 'b')` lights a dot in its group's voice; `total` is the dots that can be counted (not the crossed ones).
  - `useCountTaps(total)` alone — dots that are not buttons (the SVG circles of `SharePie`).
  A decorative dot that is not counted (the progress segments of the race track) is not this.
- Audio is synthesised (Web Audio in `core/audio/AudioEngine.ts`) and speech uses the Web Speech API; voiced text is gated per channel (`core/audio/voiceChannels.ts`).


#### Comments

A comment says what the code does and why, in a sentence or two. It never records who asked for it, when, or quotes the owner («(the owner, 2026-11-26: «…»)»): that history lives in git, the test cases and `docs/` — in code it doubles what every reader (and Claude) must read. Removed from the code on 2026-11-27.
- Games' icons are drawn (`@pulsar/ui/game-icons`, `GameIcon`): the emoji of the catalogue names the drawing, one not drawn shows the emoji — draw it when a game is added.

#### Files of `game/public/`

Every picture, sound or other file of `game/public/` is addressed through `gameFile(path)` (`core/app/portal.ts`), never as a `'/app/…'` string or via `import.meta.env.BASE_URL`: `gameFile` adds the game's version (`?v=1.6.1`), so after a deploy browsers fetch a redrawn picture that kept its name instead of showing the cached one for a week. Details: `docs/architecture/browser-cache.md`.


## 📄 docs/architecture/code-guide/engine-and-presentation.md

### Engine layer vs presentation layer (PRD v4.0 §3)

> Перенесено з `CLAUDE.md` 2026-11-27 (розділ «Engine layer vs presentation layer»). Оновлюй тут, не в `CLAUDE.md`.

- **Engine** — `core/game/engine/BaseGameEngine.ts` (abstract, as specified) and `LevelEngine.ts` own one level's task queue. Rules: candidates are de-duplicated by `task.key` (falls back to `prompt`), so a level shrinks on its own when a game has fewer unique tasks than `tasksPerLevel`; a task the child gets wrong is queued **once more** at the end of the level and never shown a third time; blind guessing (3+ wrong taps on one task) appends a fresh task, and so does idling — every whole step the companion rolls back (`useIdleRollback`) becomes one more task and the companion stays where it rolled to; both share the `MAX_EXTRA_TASKS` cap. Levels are always dynamic — the old parent setting (`gameMode`) is gone from the UI and ignored. `task.key` must identify the *question*, not its dressing: two tasks a child would call "the same" need the same key (e.g. 1/2 of a pizza and 1/2 of a cake).
- **React binding** — `components/game/useGameSession.ts` builds the engine per level (via `module.buildLevel` or repeated `generateTask`) and exposes it to `GameScreen`. Modules never touch the store; views only call `callbacks.onSuccess / onMistake / speakPrompt`. `GameScreen` keys the view by queue position, so the repeat of a task is a fresh mount.
- **Presentation** — `components/templates/*`: the CORE UI templates (`GridChoiceLayout`, `DragMatchLayout`, `SequenceLayout`, `InteractiveMapLayout`, `PhysicsScaleLayout`, `SorterBinsLayout`, plus `CashTrayLayout`, `TangramLayout`, `GridAreaLayout`, `NumberMazeLayout`, `BubblePopLayout`, `DotToDotLayout`, `ColorMixLayout`, `LetterGridLayout`, `WordSearchLayout`, `MapOutlineLayout`). They render a declarative `TemplatePayload` (`core/game/templates/types.ts`) through `TemplateGameView`; pure answer checks live in `core/game/templates/validate.ts`. All dragging goes through `useDragDrop` (drag **or** tap-item-then-tap-target; targets are `data-drop` elements).

A template-based subject is pure data: `games/shared/templateModule.ts` → `defineSubject(SUBJECT, GAMES, TASKS)`, where each game supplies `pool(step)` returning every task it can ask at that step (see `games/geography`, `ecology`, `history`). A game may also supply `level(step, count)` to compose a level itself — the flag game does: `geography/content/countries.ts` lists all countries ordered by how familiar their flag is; six on step 1, one more on every step to 187, then 23 steps of look-alike flags (210 in all); a flag found right the first time on three different steps in a row (its **streak**, `core/game/engine/streak.ts`: a task carries `streak`, the session counts it in `progress` under `#streak:`, the generator reads the counts from `TaskConfig.streaks`) is also asked the other way round — «which country is this flag?», six names with a speaker each (`docs/games/implemented/вгадай_прапор/`). «Космічний навігатор» composes its own levels too: 15 labelled steps, then the search in four skies to step 200 (`SKY_SECTORS` — small dim stars, pulsing stars, drifting nebulae; `find.look`), all 88 constellations of the sky. `SequenceLayout` is the timeline (`docs/architecture/timeline.md`): an axis with an arrow between its two `ends`, numbered places on it, a tray of shuffled cards below; a card is dragged or tapped onto a place; `instant_slot` (default for ≤ 3 cards) fixes each right card at once, `full_timeline` (default for 4–5) reads the line once it is full and sends the wrong cards back — there is no «Done» button; `timelineTheme` dresses the axis. A `SequencePayload` may bring a `guide` — the whole row its cards are a part of (the Sun and all eight planets), shown as a strip below the board once the hint fires. On a labelled `DotToDot` sky the stars are joined by tapping them in order or by drawing — a finger put down pulls a line from the last star joined and it catches on the next one. A `DotToDotPayload` with `find` is «Знайди сузір’я»: no labels, the figure lost among other stars and only `ratio` times bigger than they are; the child slides a finger over its stars or taps them — the first any star of the figure, every next one continuing the line from one of its ends (the line is drawn to it at once); a tapped star out of turn or not of the figure shakes on its place, stays dark and is a mistake (its sound), while a sliding finger passing over one is not. On a `GridChoice` board whose task has an unknown drawn in it (`?` in a math line, ❓ in a story's picture row — `data-ask`) the right number flies into it. The number maze lights ONE next step when the hint fires and then steps aside until the child slips twice more. The till (`CashTrayLayout`) counts in the parent's currency: whole money is always a paper note and small change always a round coin (PRD v4.1 §2.2 — no round wholes; coins differ by size and metal), all in ONE purse in order of value with no «notes» / «coins» headings; its first rung is the Smart Cash Bar (one bar, a notch at the price, blue → green on the dot → red past it) while the kind of money still missing pulses in the purse. A riddle of «Логічні задачі» brings a `clue` — its own clues drawn as a picture (`ClueHint`: the three animals stood in their row, the week with today marked, the steps written on the arrows between numbers), shown in the helper panel when the hint fires; like `counting` it keeps every answer on the board, because fewer answers only invite guessing. Every riddle frame builds its `clue` next to its `how`. Two optional pieces of a payload serve arithmetic: `counting` (tap-to-count cubes or rows of dots, shown by the shared `TemplateHelper` below the board when the hint fires, with a ladder telling how to count them) and `stimulus.pie` (a food cut into slices). A game's animated intro picture is data too: `SubCategory.demo`, drawn by `IntroDemo`.

Feedback is unified (PRD v4.0 §3.3): the engine's `AnswerResult` names a sound code (`SND_SUCCESS`, `SND_ERROR`, …), `useSound().playCode` maps it to the synthesiser, and views shake for 300 ms on a mistake.

- **Zero-aggression** is a product invariant: no fail states, no visible timers or countdowns, never the word "wrong". **Never the particle «не» / «not» / «nie» in anything a child hears or reads** — children do not hear it («Це не Тихий океан» sounds like «Це Тихий океан»); say it positively. **A wrong pick is named first**: a board passes what was chosen, in the words the task is said in, as `callbacks.onMistake({ chosen })`; the shell says `game.chosen` («Це Тихий океан. Шукаймо далі!», channel `selections`) as a *lead* phrase, and a help that mistake opened waits for it to end (`voice.afterLead` in `useHelpFlow`). Every new board with named answers passes `chosen` (rule in `docs/games/implemented/ПРАВИЛА_ІГОР.md` §5). **Only mistakes raise a hint** — two on a task, or one on the repeat of a task missed earlier; never a pause, and a repeat starts as a normal task (its prompt is read out again). The one exception is a task that brings a worked explanation (`payload.explain`, drawn by `ExplainHint` in the helper panel — the clock: which hand is the hours, how to count the minutes, the answer): it also explains itself after `EXPLAIN_IDLE_MS` (20 s) without an answer (`session.explainForIdle`, counted as no mistake), because a child who cannot read a clock should not have to guess wrong twice to be shown. `hintActive` is then true and each template scaffolds itself (narrows choices, pulses the target, shows a counter). **A ladder of hints** (`payload.hints` — a content pack's three rungs: a nudge, a way to think, almost the answer) opens its first rung when help is due and one more with every further mistake (`hintRung` in `core/game/hints/script.ts`, `session.hintRung`); the hint stage shows the rungs opened so far and says only the newest (`HintPlay.from`), a rung's `choice:<id>` focus blinks that answer card while it is said, and a task with a ladder keeps every answer on the board. `payload.hintsAfter` lets a small board raise it after one mistake. How many answers a tap-the-answer board leaves on the LAST rung is the game's configuration — `SubCategory.hintAnswersLeft` (passed to the board as `answersLeft`; absent — all stay); the earlier rungs keep every answer (the owner, 2026-11-21). **The help never goes away by itself while it is due, and is small** (`GameScreen/HelpArea.tsx`): its bar has only the label, the chevron and the cross — **no speaker for the whole help, in any game.** **Every line of a help carries its own little speaker** (`components/hints/SayLine.tsx`, used by `HintPanel` for every beat of a script or rung of a ladder): a tap on the line or on its speaker says that one line again (`stage.say(i)` — the other lines stay shown), and the speaker of the line being said blinks — while a script is first said too, so the child sees which line they hear. A new kind of help that shows words builds them of `SayLine`s, never its own speaker button; a help that shows no words (a `VisualHelper` picture to count on) gets one little `SayButton` by its label, which says the module's how-to (`useHelpFlow().sayAgain`). There is no «show again» button and no mute switch there. It is a toast pinned to the bottom of the screen (`BoardDock` portals it to `body`, `position: fixed`, and its height becomes the game screen's bottom padding, `--dock-h` — never a gap inside the board, which grew an empty strip under the answers), never scrolled away with the board. **A help that has started being said is said to its end**: a tap elsewhere does nothing to it, and a tap on the held board only nudges the help («look here»). It is tinted with the theme's `--primary` so it stands out from the board. Once said to its end it folds itself; its chevron folds it to a slim bar (its label and the line said last) without stopping the voice, a tap on the bar opens it to read, and its ✕ puts it away — the voice stops, the board is let go — until the next rung opens it by itself.
- **Nothing is answered while the task or a help is being read** — in every game. `HeldBoard` (`GameScreen/HeldBoard.tsx`) catches every tap on the board while the task is read out (on arrival or again from its speaker — `useTaskVoice().reading`), while a help is said (`stage.locked`: a script, a rung of a ladder, one line said again) and while the module's how-to is read (`useHelpFlow().saying`). Phrases the board waits for go through `useSaidAloud`, which knows when they end (however they end, never longer than `beatCeilingMs`), so the board cannot stay stuck; with the voice or its channel off nothing is held. A tap meanwhile gets a soft «listen» (and, for a help, its nudge) — never the sound of a mistake. The idle roll-back and the idle explanation wait too.
- **How to answer is told once, not printed on every task.** The tap / drag / swap instruction is a first-run tip per board type (`components/coach/tips.ts`; its words are `tip.how.<board>` in the dictionary), drag targets light up while a card hovers over them (`useDragDrop().over`), and when there is a single thing to place a tap on the target is enough (`soleItem`). Prompts must be explicit instructions a child can act on.
- **First-run tips** (`components/coach/CoachTips.tsx`) — **off unless a parent turned them on** (CR v5.6 §7): the cabinet's «Дозволи й підказки» → «💡 Підказки інтерфейсу» puts `tips:on` (`TIPS_ON`) into the child's `treasures` (`store.setInterfaceTips`; on shows them all again from the first). When on, only those play cannot do without (the first card, how to answer on a board): the tips that merely name a control are off for good (`BUTTON_TIPS_ENABLED` in `components/coach/tips.ts`, Spec v2.6). The help after mistakes is not a tip and always works. One at a time, each spotlighting a control via a `data-tip="…"` anchor and read aloud; it stays until the child closes it and never returns. Seen tips are `tip:<id>` keys in the child's `treasures` (so they sync with no schema change); the parent cabinet can reset them.
- **Never interrupt a level — but never start one on an empty tank.** Nothing automatic (play time, the daily cap, a rest, the server) ever takes away a level in progress — base rule 9 of `docs/games/implemented/ПРАВИЛА_ІГОР.md`. (The trial game, which had no clock, was switched off on 2026-11-24 — see «The trial game».) A level is in progress from the moment it began playing with time left in the tank (`started` in `GameScreen/useScreenRest.ts`), **not from its first answer** — a tank that ran dry on the first task used to take the game away. A level that opens on an empty gauge (a fresh level after «Наступний рівень!» / «Ще раз», or coming back) goes straight to the rest screen (`outOfTime`, trusted only after the server answered — `screen.synced`); otherwise play would go on for ever. Running out of play time mid-level only takes effect once the level in progress is finished (the server allows `DEPLETION_GRACE_MS` of overrun for that); while the rest screen is up nothing speaks or runs underneath.
- **Tap-to-Read** (PRD v4.1 §1.1, `core/audio/tapToRead.ts`, mounted as `TapToRead` in `App` on the child's screens only): a tap on any plain text — a heading, a label, a badge, a sum — reads it in its own language with a soft golden ring (`.tap-reading`); **what is read is the SAID form, never the shown one when they differ**: a text made of numbers and signs («ще 5 🍎 (12 / 20)») carries its spoken twin — the key `<key>Said` («Ще 5 яблук — і ціль твоя! Уже є 12 з 20.») in `data-read` (`ProgressBar`'s `said`) — and the twin is a sentence a person would say (`docs/architecture/voice-ui.md`, «Показане і промовлене»); controls (buttons, links, fields, drop targets, anything with a hand cursor, `data-no-read`) only do their job; `data-read` gives a spoken form. A tap is a finger put down and lifted in place (`pointerdown` → `pointerup`, never `click` — iOS sends no `click` for plain text in a sheet portalled to `body`); what is read is the text under the finger, also a word drawn in an SVG or a text with `pointer-events: none`. A tap cuts whatever is being said — an earlier tap, a task being read out, an intro — except a **firm** phrase: a help or a fact, which is said to its end (`voice.speak(text, onEnd, lang, { firm: true })`; `voice.say(…, 'hint')` is firm by itself; `voice.firm` tells). A new phrase that must not give way to a tap is marked firm.
- **Text and voice** (`docs/architecture/voice-ui.md` — two states of a text): text cards and prompts get a tap-to-hear `SpeakButton` (hidden when the parent turns `settings.ttsButtons` off); so does every action with visible text on a child's screen — the shared `Button` adds a small 🔊 by itself where `useChildScreen()` (`core/app/childScreen.ts`, the same test as Tap-to-Read) says it is a child's page and its child is a string (`speak` — other words to read, `speak={false}` — none), and a bare `<button>` with words puts `<SpeakButton>` inside (the bar of «Мій світ»): a tap on 🔊 reads and does not act, a tap on the button acts and does not read; the voice off hides them all and silences Tap-to-Read; games with `hasText` get the one-time tip pointing at them. `TaskInstance.outro` is a short fact spoken and shown after a correct answer — the level waits until it has been read to the end (`session.awaitingOutro` / `outroDone`), never a guessed delay. It is a pool of **exactly three different facts of the task's correct answer and of nothing else** (`string[]`; the owner, 2026-11-21: the flag of Japan tells of Japan — never a general fact of the topic, the category or the game, never another country; `docs/architecture/game-code-implementation/level-design.md` §6); `core/game/content/outro.ts` starts at a random one and rotates so a replay tells a new story; `check:content` rejects empty, repeated or broken texts. The speech engine silences itself when the page is hidden (phone locked, app switched).


## 📄 docs/architecture/code-guide/game-pages.md

### A page for every game (`website/build/games.ts`, `website/games.html`, `@pulsar/catalog`)

> Перенесено з `CLAUDE.md` 2026-11-27 (розділ «A page for every game»). Оновлюй тут, не в `CLAUDE.md`.

The growth plan's first move (`../wonderkids-marketing-handoff/docs/strategy/02-growth-plan-no-ads.md`, «Залучення, хід 1»): a parent searches for «multiplication game» or «flags of the world for kids», not for «learning games», so every game has an address that answers such a search and opens THAT game with no sign-up.

- **The addresses** — `/games/` (all of them), `/games/<galaxy>/`, `/games/<galaxy>/<game>/`, and the same under `/uk/` and `/pl/`; a galaxy and a game are named as the game names them (`math`, `word-problems` for `word_problems`). A page exists in a language only when the game is written in it, and names only those languages in its `hreflang`.
- **Nothing is written by hand.** After a change to a game's card, steps or tasks run `npm run catalog` in `game/` and commit `packages/catalog` — the game's tests fail otherwise. `build/games.ts` makes the pages from the catalogue and the site's dictionary (`catalog.*`): the card, **real tasks of the game** (two from each of the first, middle and last step — this is what makes a page its own), each **drawn as the game draws it**: the catalogue keeps the board's picture (`CatalogPicture`: pictogram, portrait, math line, clock, pie, figure, table of letters, sky, map) and its cards (`CatalogFace`, the right one marked), and `boardHtml` in `build/games.ts` redraws them as static HTML/SVG; the game's own drawings (the world map, the planets) are rendered once into `packages/catalog/src/art.json` and named by `art`, portraits load from the child's portal (`urls.play`), what the game says before play, its facts «Про гру» (age read off the stars, difficulty, **unique tasks** — `uniqueTasks` of the catalogue, «more than N» where it was counted by drawing tasks — how it is played, languages; no grades, steps or tasks per level), and four other games of its galaxy. `pages.ts` stands each in `games.html`; each is also served as `index.md`, listed in `llms.txt`, and carries `LearningResource` / `CollectionPage` + `BreadcrumbList`.
- **A look-alike page is not offered to search engines**: a game's page that says more than 60 % of what the next game's page says (`alikeness`, `ALIKE_LIMIT`) is built and linked but `noindex` and out of `sitemap.xml`. It comes back by itself when the game gets more of its own — an intro (`SubCategory.intro`), a `catalog.about` paragraph, tasks that differ (never a longer blurb: a blurb is one sentence). The site's test fails when more than a tenth of the pages are like that.
- **The button leads to the game through the sign-up** — `pulsarkids.com/play/try?game=<module>:<sub>&via=page` (`GAME_PARAM`, `trialOfGame`): since 2026-11-24 `beginDemo` keeps that game (when it exists and is written in the visitor's language) for the cabinet's `WantedGameBanner` and sends the visitor to the parents' sign-up; there is no trial without an account. The arrival is counted with `via: 'page'` and the game (`wk_visits.game`); `/admin/links` shows both.
- **The questions of parents** — every game's, galaxy's and the all-games page ends with `qa.*` (`website/src/locales/pages/<lang>.json`): a heading that is a question, an answer that stands alone and names the game, and the same pairs as `FAQPage`. Only what every game does may be said there. A description is cut to `MAX_DESCRIPTION` at a pause (`fitted`), a title falls back to `qa.gameMetaShort`; test 7 of `visibility.test.ts` holds both.
- **Dates are true or not said** (`website/build/dates.ts`): a game's dates come from the commits that changed its entry in the catalogue, a page's date is shown, in its structured data and in `sitemap.xml`. Never the day of the build: the web job of `deploy.yml` checks out the whole history for this. `PAGES_REWRITTEN` moves by hand, and only when what every page SAYS changes.
- **A game's picture** — `website/public/og/<lang>/games/<galaxy>-<game>.jpg` (2400×1260 — drawn at twice its pixels, JPEG 90), its name beside a real task, made by hand with `node scripts/og-images.ts` in `website/` after a build (Chrome + macOS `sips`) and committed; a page without one shows the site's picture in its language, `website/public/og/<lang>/pulsar-kids.jpg` (2400×1260, `website/build/images.ts`; `og-image.jpg` stays only for the game's shell and old links).
- **The pages beside the games** (`website/build/extras.ts`, words in `website/src/locales/pages/<lang>.json`, same template, `sitemap.xml` and `llms.txt` as the games, `sitePages` of `pages.ts`): `/about/`; `/guides/<id>/` (answers to what parents ask an assistant, `GUIDES`, each leading to real games); `/worksheets/` and `/worksheets/<topic>/`. These texts never speak of money, so they do not change with the paid mode (test 8).
- **Sheets to print** — rows of sums made by `game/scripts/sheets.mjs` through `npm run catalog` into `packages/catalog/src/sheets.json` (30 variants of 20 tasks per topic, one file: numbers need no language). The page shows the first variant in HTML, «New sums» takes the next from the page (`src/scripts/sheets.ts`), `@media print` leaves only the sheet: A4, the rows, a QR code into the game (`?via=sheet`, `VisitVia.SHEET`; drawn at build time by `qrcode-generator`), the answers on a second page. A print counts as `sheet_print` under the same consent as other analytics.
- **Numbers on the main page are counted, not typed**: `{{@gamesCount}}` and `{{@levelsCount}}` come from the catalogue; what the copy says in words («52 games», «8 games» on a galaxy's card) is checked against it by the site's test.

#### Adding or changing a game: what makes it findable (do all of it, in this order)

A new game is not finished when it plays. Its page on the site, its line in `sitemap.xml` and in `llms.txt`, its Markdown twin and its structured data are all MADE from the catalogue — none is written by hand, and none exists until the catalogue is written anew.

1. **The card says enough to be a page of its own** (`games/<subject>/config.ts` and the three `locales/app/<lang>/games/<subject>.json`): a `blurb` that is ONE short motivating sentence about the game, spoken to the child (≈60 characters, no list of everything inside, never a count of tasks, levels, pieces or animals — «Складай справжні карти світу з кольорових деталей!»; the owner, 2026-11-21), an `intro` (it is shown on the page as «what the game tells a child before play»), `difficulty` (the page's age is read off it: 1 star — 4–6, 2 — 6–8, 3 — 8–10), `steps`, `tasksPerLevel`, `mechanics`, and `langs` for every language it is written in — a language not named there gets no page.
2. **`npm run check:content`** in `game/` — the tasks are sound in every language.
3. **`npm run catalog`** in `game/`, and commit `packages/catalog/src/*.json` with the game. Without it `game/tests/catalog.test.mjs` fails, and the site would not know the game.
4. **Its picture**: after step 5's build, `node scripts/og-images.ts <lang> <galaxy>-<game>` in `website/` for each language, and commit the JPEGs. **And its real screens**: with the game's dev server running (`cd game && npx vite --port 4321`), `node scripts/game-shots.ts <lang> <galaxy>-<game>` in `website/` writes `website/public/shots/<lang>/<galaxy>-<game>-<n>.webp` — the game on a phone on its first, middle and last step, shown on the game's page as «Завдання з гри» (`shotsOf`); commit them. Then go through «Етап 6. Post-implementation» of `.claude/skills/game-implementation/SKILL.md`.
5. **The words the site types** (`website/src/locales/<lang>.json` and `seo/<lang>.json`, all three languages): the number of games in `games.title`, in `faq.what.text` and in `meta.description` / `ogDescription` / `twitterDescription`; the galaxy's `tag` («8 games»), or `oneGame` / `twoGames`; (the galaxy's card on the main page shows the galaxy's `description`, not its games — change it only when the galaxy now holds a new kind of game). A new board (`Mechanics`) needs its phrase in `catalog.mechanics`; a new galaxy — its `description` in all three languages (see «What is offered where»), its card in `website/index.html` (`#games`, with `{{@countX}}` and `{{@aboutX}}`) and its `about` entry in the JSON-LD. `website/tests/site.test.ts` fails on a count that disagrees with the catalogue.
6. **`npm test` and `npm run build`** at the root. Then look at what the build made: `website/dist/games/<galaxy>/<game>/index.html` (and `en/`, `pl/`), the game's `<loc>` lines in `website/dist/sitemap.xml`, its line in `website/dist/llms.txt`.
7. **Is the page offered to search engines?** If its `<meta name="robots">` says `noindex` and it is missing from the sitemap, it says too much of what the next game's page says (`ALIKE_LIMIT`): give the game a fuller intro or `catalog.about` paragraph and write the catalogue again — do not raise the limit.
8. **Deploy the site AND the game** (`scripts/deploy.sh`): the page's button opens `pulsarkids.com/play/try?game=<id>`, which must exist there. A game deployed without its page is invisible; a page deployed without its game opens the hub.
9. **Tell the search engines** — the owner's step, by hand: submit `https://pulsarkids.com/sitemap.xml` again in Google Search Console and in Bing Webmaster Tools (ChatGPT and Copilot search through Bing), and ask for the new page's address to be indexed. IndexNow (Bing and others) is told by the deploy (`website/scripts/indexnow.mjs`); Google is not.
9a. **The weekly letter** — the game's skill in words, `mail.digest.skill.<galaxy>.<game>` in the three `messages/mail-digest*.properties` of the API (`MessagesTest` fails without it); after a change of facts run `npm run facts` in `game/` and commit `api/src/main/resources/content/facts.tsv` (`docs/architecture/emails.md`).
10. **Update the two content skills** — `.claude/skills/game-task-pack/SKILL.md` (the interview that writes a new game's content as one `<gameId>.md`) and `.claude/skills/game-implementation/SKILL.md` (building a game from that file) — **every time a galaxy or a game is added, renamed or removed**. The list of galaxies and games both point to (`game-implementation/references/catalog.md`) is made by `game/scripts/skills-catalog.mjs`, which `npm run catalog` runs after the catalogue — check the new game and galaxy are there (`node scripts/skills-catalog.mjs --check` fails when it is stale). What the list cannot carry is written by hand in both: a new board (`Mechanics`) in `game-task-pack/references/mechanics.md`, a new rule a game's content must follow (`references/task-rules.md`, `hints.md`, `facts.md`), a new place a game's files go (the stages of `game-implementation`).

**`website/tests/visibility.test.ts` checks all of this for every game of the catalogue, in every language** — numbered like the questions they answer (7: a date, a title and a description that fit, a question in a heading; 8: the guides and sheets lead into the games and speak of no money): (1) the game is in `sitemap.xml`, in `llms.txt` and has its page as Markdown; (2) the numbers the main site states agree with the games there are; (3) the card says enough (a blurb, and an intro or a `catalog.about.<galaxy>.<game>` paragraph of at least 60 characters, stars, steps, a board with its phrase, tasks from each sampled step) and the page carries its title, description, tasks, age, the button into the game and its structured data; (4) no game's page is `noindex`; (5) `sitemap.xml`, `llms.txt` and the pages themselves lead only to pages the build makes, and no game's page is an orphan; (6) the game's id is one the trial link and the API understand, and an English or Polish page has no Ukrainian left in it (the Language galaxy's packs aside). A failure names the game and says what to write where. A new thing that makes a game findable gets its check there.

Removing or renaming a game changes addresses: a game's address is `/games/<module>/<sub with hyphens>/`, so a renamed `sub` needs a permanent redirect from the old address in `scripts/aws/Caddyfile` (and takes the child's progress key with it — avoid it).


## 📄 docs/architecture/code-guide/game-portals.md

### The game's portals (`src/core/app/portal.ts`)

> Перенесено з `CLAUDE.md` 2026-11-27 (розділ «The game's portals»). Оновлюй тут, не в `CLAUDE.md`.

The game is one build with two faces chosen by **the first segment of the address** (`portalOfPath` of `@pulsar/platform`, `getPortal` in `core/app/portal.ts`): `/parents/…` → parent cabinet (+ admin) only; `/play/…` → child hub only, parent routes not mounted; a developer's machine (localhost, a LAN address) → `dev`, everything at the root of one origin. The router runs under the portal's path (`<BrowserRouter basename={portalBase()}>`), so every route inside is written as before (`/parent`, `/login`, `/world`, `/play/:module/:sub` — on the child's portal `/play/play/math/add`); a URL for the other portal or a full address is `portalUrl(portal, path)`, a path for `history` is `addressOf(path)`, the route seen in an address is `appPath(pathname)`, a file of `public/` is `gameFile(path)` (under `/app/`). Routing in `App.tsx` branches on the portal, so route changes need checking against all three. **The two portals share one storage now**: the session is kept per portal (`wonderkids-auth-v1` — parents, `wonderkids-auth-kid-v1` — the child's), and a child's session handed over by the cabinet never wipes the parents' session of the same account (`storedAccounts` in the auth store). **Whoever comes without a session is sent to the parents' login** (`ProtectedApp` → `/parent-login`, which on the child's portal leads to the parents' with the visitor's source, promo code and invitation in the address): a newcomer has no nickname and no PIN, and the parents' login is where an account begins. The child's login is `/play/login` — reached by name (the site's «Грати» button, the cabinet's «Відкрити гру дитини», a parent's sign-out, `pulsarkids.com/login` redirects there; a child already signed in is passed on to the hub) and shown by itself only when a child's own session has just ended on the page (`endedAsChild` in the auth store: expired, switched off, signed out), so the child reads why and signs in again.


## 📄 docs/architecture/code-guide/game-rules.md

### Правила окремих ігор і дошок

> Перенесено з `CLAUDE.md` → «Content rules» 2026-11-27. Загальні правила вмісту лишились у `CLAUDE.md`; повний текст загальних — `content-rules.md`.

- **The Art galaxy** (`games/art`): «Змішувач Кольорів» (`art:mixer`, `Mechanics.ColorMix`) is a content pack, not a generator: 50 steps, 300 colours in `games/art/content/mixer.ts` (written by `game/scripts/pack.mjs import … --subject art --game mixer` from `docs/games/implemented/змішувач_кольорів/art_color_mixer.md` — fix a task there and import again, never by hand), their words (prompt, the colour's name, three hints, one fact) under `mixer.tasks` in every language's `art.json`, the tubes' and glitters' names under `mixer.tubes` / `mixer.glitters`. A tap on a tube is one drop, and the bowl at once shows all its drops mixed as pigments mix — `core/game/templates/colorMix.ts` with `spectral.js` (Kubelka–Munk: yellow + blue = green); every sample's hex is what its recipe mixes to, and the ready tubes (green, orange, violet, brown in `content/data.ts` `TUBES`) are exactly the mixes the child made of the basic ones. Solved = the recipe in any multiple, or another way within `MIX_ACCEPT` (OKLab 0.012) of the sample, with the sample's glitter (gold, silver, pearl, crystal, rainbow — an effect, never a colour). Nothing shakes or pours itself out and there are no buttons to undo: the bowl takes exactly as many drops as the recipe has — the row under it shows that many outlines (and, where the colour sparkles, a ring for the glitter that fills when one is chosen), and a tap on a tube with the bowl full is refused with a soft knock (`audioEngine.blocked`) and no drop; the drops stand in that row (and as many over each tube as went in of it) — a tap on the bowl takes the last one out, a tap on a drop of the row that one, and a finger held on the row makes the drops big to slide to one and let go; the glitter shelf is there only when the colour sparkles; slips for the ladder are counted quietly (`MixSlips`: a paint not in the recipe, a tap on a full bowl — the first and every third; `onMistake({ quiet: true })`). The three rungs are pictures on the board too (`payload.boards`, opened by `hintRung`): `compare` (the bowl halved beside the sample, and an arrow «lighter / darker / warmer…» — `directionTo`), `pulse:<tubes>` (those tubes blink, the rest fade), `ghost:answer` (the outlines of the recipe's drops over the tubes, the drops that do not belong blinking in the row). `tests/colorMix.test.ts` checks every recipe against its sample. «Вивчаємо кольори» (`colors`, 20 steps × 7 tasks, `LEARN_STEPS`, its own `COLORS` named in every language's `art.json`) asks «Вибери … колір» on six blobs without names, or «Який це колір?» under a splash with six names; the further the path, the more of the five others are the colours that look most like the one asked. No facts in it.
- **«Пошук слів»** (`games/language/wordSearch.ts`, `Mechanics.WordSearch`) is a sixth game of every language pack, outside `GAME_KINDS`: its words are the pack's pictured words, its sentences (`wordSearch` in `language.json`) quote none of them. 50 steps: the table grows 5×5 → 8×8, two to five words, across → down (7) → slanting (15) → backwards (35), and from 41 only the pictures and a speaker. Words are found by their letters (`wordOnLine`), drawn either way or by tapping the two ends.
- **«Котра година?»** has 16 steps: 12 of the ordinary clock, then 24-hour times (`CLOCK_24H_STEP` = 13: «15:00» is found on a face that says 3; a face is read with the part of the day told). Its boards are 3 × 2 so the task fits a phone without scrolling.
- **«Більше, менше, дорівнює»** (`math:compare`) is a content pack, not a generator: 100 steps, 630 tasks in `games/math/content/compare.ts` (written by `game/scripts/pack.mjs import … --sides` from `docs/games/implemented/math_compare.md` — fix a task there and import again, never by hand), their words under `compare.tasks` in `math.json`. A board shows only the signs opened by the task's step (≥ and ≤ from step 5) and never a second true one (`boardOf`: «5 ? 3» has no «≥» beside «>»), so it has three or four cards — the exception to the rule below. What the voice hears is worked out from the written text by `grammar/compare.ts` (fractions, mixed numbers, minus, signs); decimals are written with a comma in Ukrainian and Polish.
- **«Математичні ваги»** (`math:balance`, `Mechanics.BalanceScale`) is a content pack on the path of «Усний рахунок»: 240 steps, 2400 rows `kind|left|right|answer` in `games/math/content/balance.ts` (written by `game/scripts/balance.mjs import …` from `docs/games/implemented/математичні_ваги/pack/balance.json`, which `build/balance.mjs` there makes from the arithmetic recipes — fix a task there and build again, never by hand). Four kinds: `find` (a weight for the left pan's line), `fill` (a weight already lies on the right — add the missing one), `both` (the weight goes into the gap of the right pan's line: `20 − ?`, `? × 3`), `tilt` (which way the beam goes — three drawn scales, help after one slip); a negative weight is a balloon. Kinds open on steps 1 / 6 / 11 / 16, and a new group of numbers (51, 81, 111, 126, 156, 171, 191, 201) begins with `find` only. Four weights on the tray, never nine — the slip of a full pan (the whole left weight) is one of them. Its ladder is drawn on the board (`hintRung`): the pan blinks → what the pans weigh under them (dots for a small sum) → the shadow of the right weight in the gap, or the beam nodding its way. The words are `balance` in `math.json`; the three «which way» cards are `tpl.scale.*`.
- **«Магазин»** (`math:shop`) is a path of 60 steps in six stages, then the endless mode — pay a price (whole money, then with small change: `CashTrayPayload.minor`, kopecks / cents of the parent's currency), what a basket costs, the change from a note (chosen, or counted out on the tray), a basket paid with one note, and (stage 6, PRD v4.1 §2.3) the smallest coins 1–2–5 (`fine`) and a whole price partly laid in coins — «100 копійок — це 1 гривня» (`aggregate`, the one purse that may hold two coins alike) (`generators/shop.ts`, its arithmetic `arithmetic/money.ts`). Small change is counted in agreeing forms («31 копійка», «3 grosze»: `minor.forms` / `smallForms` / `smallOne`). The goods are 66 animated Noto emoji (`public/shop/<codepoint>.webp`, CC BY 4.0 — `public/shop/CREDITS.md`; `content/shop.ts`), each sold within its own range of prices; their names in every case a sentence needs are `shop.items` of `math.json`. Every coin in a purse is a different one. Its ladder is drawn: on the tray a money box with the price's mark, the price taken apart and the purse lined up, the outlines of the coins; off it the `ShopScene` (a basket's prices in a row, the note as a bar, counting up in hops).
- **«Числовий Лабіринт»** (`math:maze`, 200 steps) and **«Зоряна Стежка»** (`math:star_path`, 200 steps, `Mechanics.StarPath`) share their rules of numbers (`MazeRule`, `validate.fitsRule`; the cells and walls of each rule are `fitting` / `wall` in `generators/maze.ts`). Their ladders are drawn on the board, counted by wrong steps since the child last moved on: the rule card, the checks of the cells (or stars) around, the next step lit; any other wrong step is explained about that very cell. About one star path in three runs along a real constellation of «Космічний Навігатор» and is named at the end (its fact is the outro).
- **«Геометричний Конструктор»** (`math:geometry`, 200 steps): figures of pieces (60, new pieces from step 9), names of flat figures, sides and angles, triangles, area and perimeter (grids up to 8×6, half cells, rectangles by their sides, pens with a fence), solids, faces / edges / vertices, nets (the cube's 11 are found by folding every hexomino — `core/game/templates/geo.ts`) and buildings of cubes. Its pictures are `GeoArt` (`Card.geo`, `stimulus.geo`), and its ladder draws on them (`GeoScene`: `what`, then `how`).
- **The map is the real one.** `core/game/templates/worldMap.ts` holds real coastlines (Natural Earth 1:110m, merged by continent, simplified) on a 200×100 equirectangular canvas — never go back to blobs.
- **«Склади Карту»** (`geography:continents`, `Mechanics.MapOutlinePuzzle`, `components/templates/MapOutlineLayout.tsx`) is a content pack, not a generator: 50 steps in nine stages, 300 maps of 2–8 pieces in `games/geography/content/continents.ts` (written by `game/scripts/pack.mjs import … --subject geography --game continents` from `docs/games/implemented/склади_карту/geography_continents.md` — fix a task there and import again, never by hand), their words (prompt, the pieces' names, three hints, three facts) under `continents.tasks` in every language's `geography.json`. **Every map is drawn from Natural Earth** by `docs/games/implemented/склади_карту/build/geometry.py` from the sources in its `specs*.txt` (a country, a part of one cut by points, a sea, lake, river, region, place, or a scene: the Earth cut open, a volcano) into `core/game/templates/mapArt/s<stage>.json` — one file per stage, loaded lazily (`mapStage`); a new map or piece is a line there and a run of the builder, never a hand-drawn path. Crimea is always Ukraine's (the builder takes it out of Russia's polygon). Maps around a pole are drawn from above it. A piece's look (`style`) is `content/mapLooks.ts`: a colour, a flag's stripes (`flagDesign`), a landmark's picture on a round piece. A tiny piece is a round place, and overlapping places are pushed apart. The ladder is drawn on the board by `hintRung` (`boards`): the outline glows → an arrow to it → every empty outline shows its piece. `check:content` fails when a piece has no outline in its drawing.
- **Planets look like themselves and turn.** In «Парад Планет» a planet is `Card.planet` → `components/templates/PlanetArt.tsx`: a drawn surface (Mars with dark plains and polar caps, banded Jupiter with its red spot, ringed Saturn, Uranus on its side) sliding inside the disc, so it spins on its axis. Never a plain coloured ball or emoji.
- **Arithmetic grows longer as well as bigger, and new things come in slowly.** «Додавання», «Віднімання», «Множення» and «Ділення» only ever use their own sign: «4 + 6 + 3 + 4», «20 − 4 − 7», «3 × 2 × 5», «60 ÷ 2 ÷ 5». Only «Змішані» puts different signs in one row. It has + and − chains («12 + 5 − 7 + 3»), then the order of operations («2 + 3 × 4», `order`), then brackets («(2 + 3) × 4», `brackets`), each with 3 and later 4 numbers.
  - **Where it is planned:** `SHAPES` in `games/math/difficulty.ts` says the step each kind opens on. `levelPlan(op, step, count)` lays out a level: a new kind gets one task for two levels, then two for three levels, then three… (`rampOf`). The newest kind goes first, older kinds give way but keep a place, and at least 30% of a level stays two-number sums.
  - **How the level is built:** the level is made whole by math's `buildLevel` (`buildMentalLevel`). The longer tasks are spread through it, and the two-number places are new or recalled as before. `buildLevel` returns `undefined` for the other math games, which makes the shell compose them as usual.
  - **Working out a row:** `generators/expression.ts` does it the school way (`solve`: brackets, then × ÷, then + −, keeping each step). A step never goes below zero, and every division is exact. It also gives the answers of a child who skips a rule (`leftToRight`, `withoutBrackets` → `trapsOf`). These traps are always among the options.
  - **Lessons:** an `order` / `brackets` task carries a `lesson` (`TemplateBase.lesson`). `components/templates/RuleLesson.tsx` shows it the first time this child meets the rule (remembered as `tip:lesson.<id>`), and again when a trap is tapped, starting with where to begin in this task. The lesson is an animated worked example on fixed numbers (2 + 3 × 4; (2 + 3) × 4 next to 2 + 3 × 4), never the task itself. It lights the part done next, pops its result into the next row and reads everything out. While it is open the game holds still (`PauseContext`).
  - **Texts:** `mental.chain`, `order`, `brackets`, `step`, `when`, `open` in `math.json`, built by `grammar/expr.ts`. The voice hears brackets as «у дужках …,» (`chainSaid`).
- **A level of a slow game is five tasks.** The logic games (nine answers to study, several shadows to place) ask 5 per level, not 10 — `composeLevel` then gives 3 new + 2 recalled.


## 📄 docs/architecture/code-guide/games-own-words.md

### The games' own words in several languages (`core/game/kernel/languages.ts`, `games/<subject>/grammar`)

> Перенесено з `CLAUDE.md` 2026-11-27 (розділ «The games' own words in several languages»). Оновлюй тут, не в `CLAUDE.md`.

A game's content is translated subject by subject, and its words live in `src/locales/app/<lang>/games/<subject>.json` — **a `.ts` file of a game holds no text**. `games/<subject>/grammar/<lang>.ts` is the grammar of that language: it imports the JSON as `J` and builds a sentence from it — `J.prompt` for a ready text, `fill(J.hint, { name, count })` (`core/language/fill.ts`) for a text with `{holes}`. Sections of the JSON: the keys of the language's own `grammar/<lang>.ts` at the top; `stories` / `riddles` (math, logic); `data` (word lists of English and Polish: countries, oceans, people…); `pack` (the Language galaxy's English and Polish packs); and in Ukrainian `config` (the cards) and `content.<file>` (the words of `content/<file>.ts`, which keeps the ids, the emoji and the numbers). A list whose items have an `id` is keyed by it, any other by its place. A new text is a new key in the JSON plus its use in the code — never a literal. **Every galaxy is written in Ukrainian, English and Polish** (and so is the «Мій світ» page: `core/child/world/words/`). The two history games of Poland — its people and its inventions (`history/content/poland.ts`) — are offered in every language, like those of Ukraine. Facts that are told differently in each language (not translated) are listed in `TODO.md` §3 for a native check — add to that list whenever a text is localised rather than translated.

**A language's own story is marked `own`** (`core/language/marks.ts`): a fact — or one sentence of it — that is not a translation (Hoverla / Rysy / Mont Blanc, a month's etymology, Kadeniuk / Hermaszewski) is `own('…')`, at the same place in every language's list; adding a fact for one language only is appending `own('…')` to that language's pool. With one language everything is told; with the voice in another, `tellFact` (`core/game/content/outro.ts`, used by `GameScreen` and `SolarSystem`) tells only what both say — own pieces cut out of both (`common`), the n-th shared fact of the screen paired with the n-th of the voice — and a pool with nothing shared is read in the screen's language. A prompt with an `own` piece makes the whole task its language's own (`task.own`, set by `templateTask`): no voice twin, read in the language shown (`GameScreen`'s `taskLang`); hints of a paired task lose their own pieces (`inLanguages`). `written` / `spoken` drop the marks. `check:content` fails when the shared facts of a task and its twin do not pair one to one; `tests/planetFacts.test.ts` checks the same for the world's stories.

- **A game says which languages it is written in** — `SubCategory.langs` (default: Ukrainian only; `speaks(sub, lang)`). The hub offers a child only the games written in the language of their game (`buildCatalog(lang)`), so an untranslated game is simply not there — never half-translated. Marking a game with `langs` is the last step of translating it.
- **A module makes a task in the language it is asked for**: `TaskConfig.lang`. A generator holds numbers and boards and **no words**: every sentence comes from the subject's texts in that language — `games/<subject>/grammar/{types,uk,en,pl,index}.ts` (an interface, and one file per language; `uk.ts` holds the original sentences word for word, or builds them from the words written with the content; `subjectTexts({ uk, en, pl })` in `games/shared/templateModule.ts` gives `texts(config.lang)` and `texts.langs`). A template game's `pool(step, config)`, `level(step, count, config)` and `introFor(step, lang)` all get the language. Where a thing itself differs by language the texts are not translations of one another: each language tells the story of its own month names, letters its stars with its own alphabet. Lists that pair with data (toys, foods, the tangram pictures) are arrays in the language file in the order of the generator's own list. Per-language grammar lives there too (`heaps`, `money(id).sum`, Polish count forms) and in `core/language/<code>` (`Language.sign`, `Language.fraction` — «3 з 4» / «three quarters» / «trzy czwarte»).
- **The words of the cards** (a module's title, a game's name, blurb, intro, demo caption) in the other languages are `LearningModule.texts`; `moduleRegistry.get(id, lang)` / `getAll(lang)` return the module with them in place (Ukrainian — the cards as written — when no language is given, which is what the admin panel and non-UI code use). `getIntro(sub, theme, step, lang?)` is bound to the language by the registry.
- **The voice may speak another language than the screen shows.** The shell (`drawCandidates` → `inLanguages`) makes every task twice under the same seed (`seeded` in `core/utils/random.ts` — it tames `Math.random` for the making): once in the language shown, once in the voice's. The second rides along as `task.voice`; everything said about a task is read off `saidOf(task)` — its prompt, its hint (`getHintSpeech`), its fact — and spoken in `session.langs.said`; the cards of the board get the twin's spoken words and a `lang`. So **a generator must not let words decide anything** (no sorting by a label, no branching on a text's length): the two makings must be the same task. `npm run check:content` plays every game in every language it is written in, with the voice in the next one, and fails on a task without a twin or with Ukrainian left in another language's words.
- **Checking that Ukrainian did not change**: generate a subject under fixed seeds before and after (a `git worktree` of the old commit) and compare — the math conversion came out identical, task for task.


## 📄 docs/architecture/code-guide/language-galaxy.md

### The Language galaxy

> Перенесено з `CLAUDE.md` 2026-11-27 (розділ «The Language galaxy»). Оновлюй тут, не в `CLAUDE.md`.

A pack (`language/content/<lang>.ts`) is the words OF a language; what is said ABOUT it is in the language of the screen (`language/grammar/`). A pack in the child's own language is talked about from the inside — its hints quote the words on the board; a foreign one from the outside («англійські літери», “Polish letters”) and never quotes. A pack's card keeps its name in the pack's own language («Alfabet», “Word Chain”).


## 📄 docs/architecture/code-guide/languages-and-texts.md

### Languages and texts (`src/core/language`, `src/core/translator`, `src/locales`)

> Перенесено з `CLAUDE.md` 2026-11-27 (розділ «Languages and texts»). Оновлюй тут, не в `CLAUDE.md`.

Three places, three jobs: **`src/locales`** holds the phrases (JSON, nothing else); **`core/translator`** hands the interface its phrase by key (`useT()`) and knows whose language is on the screen; **`core/language`** is the engine of a language — its grammar, its numbers, how its voice reads a text. A game's own `games/<subject>/grammar/<lang>.ts` builds that game's sentences out of the first with the rules of the third.

**No text is written in the code — every text is in a JSON file of its language**, `src/locales/app/<lang>/` (`uk`, `en`, `pl`): `common.json` (the interface; paying in `billing.json`, the parents' cabinet in `parent.json`, the themes in `themes.json` — one file per area, merged in `core/translator/app.ts`), `games/<subject>.json` (one file per galaxy), `world.json` («Мій світ») and, in `uk/` only, `content.json` (the currencies and the world map, which the other languages name in `common.json`). The exceptions are the grammar tables of `core/language/<lang>/` and the admin panel.

**No text of the interface is written in a component.** Every phrase lives in `src/locales/app/<lang>/` — `common.json`, `billing.json`, `parent.json`, `themes.json` (`uk`, `en`, `pl` — nested sections; a leaf is a text with `{placeholders}` or its plural forms `one / few / many / other`) and is asked for by its key: `const t = useT()` → `t('hub.card.step', { step, total })`; outside React `tApp(lang, key, params)`. The Ukrainian file is the one the key type (`AppKey`) is read from, so a key that is not there does not compile; `tests/i18n.test.ts` (`dictionaryProblems` of `@pulsar/i18n`) fails when a key is missing in a language, drops a placeholder or lacks a plural form. A key missing in a language falls back to Ukrainian. The engine itself (`@pulsar/i18n`, pure) knows nothing of the game — nor of its languages: the public site uses the same engine with a dictionary and a list of languages of its own (`website/src/locales`, `website/src/languages.ts`), and neither project knows the other's. Data that used to carry labels (galaxies, voice channels, first-run tips, themes) now carries ids only: `galaxyKey(id)`, `voiceChannel.<id>`, `tip.<id>`, `theme.<id>.…`. A theme is `ThemeSpec` (looks, `themes.ts`) + its words from the dictionary = `Theme` (`localTheme`, what `useActiveTheme()` returns; `theme.artifact.count(5)` is «5 цеглинок» / «5 bricks» / «5 klocków»). The admin panel stays Ukrainian and reads the same dictionary with `'uk'`.

**Three audiences, three languages** — the language is not global. `App` wraps the child's routes in the language of the child's game and the parents' in the cabinet's (`InLang` → `LangProvider`; a component only calls `useT()`); the login pages use the device's. They come from: `settings.gameLang` and `settings.voiceLang` (per child; `null` — not chosen), `parentLang` (per account, top level of the save), and `useDeviceLang` — the language offered to a visitor who has chosen none: the country the request came from (`GET /api/health` returns `country` by the visitor's address, `common/geo/GeoIp`; `offeredLang`: UA → uk, PL → pl, elsewhere the browser's first language of ours, else English), remembered once chosen in the cookie `pk_lang` on the root domain (shared by the site, `play.` and `parents.`) and `localStorage` — written and read through `@pulsar/platform/browser`, the same code on the site; a choice made on the site in a language the game does not speak is simply no choice here. The hooks `useGameLang` / `useVoiceLang` / `useParentLang` resolve the fallbacks (voice → game → device). The parents' cabinet sets all three («Мови»).

**What is said aloud is in the voice's language, which may differ from the screen's**: `useSayT(channel)` says a key in the voice's language (`useT(useVoiceLang())` and `useActiveTheme(voiceLang)` build longer phrases — the win screen, the rest screen). A phrase that carries a piece of a task (a hint's «how») is said in the language that task is read in (`session.langs.said`); one that carries a game's name — in the language the name is shown in. Polish has gendered past forms: write a child's text so that it needs none («W skarbonce: 5 klocków», not «zebrałeś»), or key it by `profile.gender` (`game.win.title.boy / .girl`).

**Games a parent has put away** — `settings.hiddenGames` (`${moduleId}:${subId}`): the hub does not show them and their address answers «not found». The cabinet's «Ігри та сходинки» lists every game with a tick (and the step, for a path game); games that come in sets (`SubCategory.group` — a language of the Language galaxy) get one tick for the whole set. In the hub such a galaxy shows every set at once: there is no filter over them.


## 📄 docs/architecture/code-guide/legal.md

### Legal (`website/src/legal`, `website/src/operator.ts`, `components/legal`, `components/parent/FamilyData.tsx`)

> Перенесено з `CLAUDE.md` 2026-11-27 (розділ «Legal»). Оновлюй тут, не в `CLAUDE.md`.

The operator is a business in Poland, so the texts follow Polish law and the GDPR (supervisory authority: UODO). **They are drafts written to match the code — a lawyer has not read them.** Whatever changes what is collected, where it is kept or who receives it (a new table or column with personal data, a new service, a new cookie or storage key, payments) changes the privacy policy too, in all three languages, with `LEGAL_UPDATED`.

- **The pages** — the privacy policy and the terms, `/privacy/`, `/terms/` and the same under `/uk/`, `/pl/` (`LEGAL_DOCS` of `@pulsar/platform`). Each text is Markdown per language, `website/src/legal/<lang>/<doc>.md` (`build/markdown.ts` understands headings, paragraphs, lists, tables, bold and links — nothing else), filled with `{{operator.name}}`, `{{site}}`, `{{updated}}`… by `build/legal.ts` and stood in the second template, `website/legal.html` (`renderLegalPage`); the text is also served beside its page as `index.md`. They are in `sitemap.xml`, in `llms.txt`, in the footer of every page and under the letter form (the footer is the same on every template (`docs/architecture/website-code-implementation/site-structure.md` §2): ONE line «Правова інформація:» — the legal pages, the address, cookie settings, prices while paid mode is on — and the line «© 2026 · Останнє оновлення: …» from `website/src/release.ts`, with no version number — the ONLY place a date of an update is shown; pages keep their dates in structured data alone. No logo, mission or galaxies in it. The bar at the top carries «🖨 Аркуші» (`header.printablesShort`; the full name is its `aria-label`) to the site's own `/worksheets/` in the page's language; up to 720 px wide the bar keeps only the logo on one line, «Sign in» and ☰ (`<details class="menu">` in every template, `src/styles/menu.css`): the main page's sections, the sheets, all games, the questions page and the languages as chips. The cards of «Екранний час, за який спокійно» (`#about`, the parents' worries and what the game does about them, one short line each — formerly «Для чого» and «Знайомо?») and «Кабінет батьків» wear drawn things of space — a comet, a rocket, a helmet, a telescope… — `pulsar-kids-ui/src/icons/featureIcons.ts` (`{{@featHint}}`…), never emoji and **never planets**: a planet means a galaxy of games and stands only where games are). A legal page leads back to the main one by its logo, a «← home» link above the text and one in its footer; each remembers the text's language on the way (`data-home`), or «/» would send the reader by their country. The texts speak of Pulsar Kids in the third person like the rest of the site. `website/tests/site.test.ts` holds the languages together: the same number of sections and table rows in each.
- **Who runs it** — `website/src/operator.ts` (registered name, address, NIP). **The site's tests fail while it is empty**, so the pages cannot be published naming nobody.
- **The game links there** — `LegalLinks` (`legalUrl(site, lang, doc)`; the site redirects its root language's `/en/…` to the root) on both login pages and in the parents' area.
- **A parent's own data** — a copy of everything kept for the account is sent on request by email (the cabinet no longer has a download: removed 2026-11-12 at the owner's request; the policy says so); deleting the account with all its children — and its Stripe subscriptions and customers, Auth0 users and the address in our mailing lists (`AccountErasureService.eraseAll`, `docs/architecture/account-erasure.md`) — (`DELETE /api/state`, a parent's session only; `ApiTest.aParentDeletesTheirOwnAccountAndAChildCannot`) is a small link in the cabinet's footer (`CabinetFooter`, beside the privacy policy and the terms), asked once more in a window over the page (`Modal`), the window veiled while it runs.
- **What is kept for a while** — arrivals (`wk_visits`) and letters (`wk_feedback`) are deleted after 24 months by the last lines of `schema.sql`; the policy states the same number.
- **Nothing is fetched from another company when a page opens**: the fonts are files of our own (`@pulsar/ui/fonts.css`, `game/src/styles/theme-fonts.css` — Fontsource packages; a request to Google Fonts would hand over the visitor's IP address unasked), the game has no pixel and no tracker, and the site loads the Meta pixel only as «Analytics» says. Both Vite configs keep fonts out of the stylesheet (`assetsInlineLimit`). A test of the site fails on a `<link>` or `<script>` to a foreign host.
- **Documents of the law that are not pages** — `docs/legal/` (COPPA: retention policy, security program).
- **Headers** — `scripts/aws/Caddyfile` sends HSTS, `nosniff`, a frame rule, `Referrer-Policy` and a `Permissions-Policy` that switches the camera, microphone and location off.


## 📄 docs/architecture/code-guide/micro-kernel-plugins.md

### Micro-kernel plugins (`src/core/game/kernel`, `src/games`)

> Перенесено з `CLAUDE.md` 2026-11-27 (розділ «Micro-kernel plugins»). Оновлюй тут, не в `CLAUDE.md`.

A subject is a `LearningModule` (`core/game/kernel/types.ts`): sub-categories (one per **game**), a pure `generateTask(config)`, a `GameView`, and optional `buildLevel`, `VisualHelper`, `getIntro`, `getHintSpeech`. Modules self-register with `moduleRegistry` at import time; `src/games/index.ts` (one sub-folder per subject, each holding that subject's games) is the barrel imported by `main.tsx`. Core, Hub and the game shell must stay subject-agnostic.

`src/core/game/galaxies.ts` is the Hub's subject list ("galaxies"); a galaxy is live when its `moduleId` points at a registered module, otherwise it renders as "coming soon". The owner can also put a galaxy or a game away, or mark it «soon», for everyone or for some countries — see «What is offered where».

Each `SubCategory` carries the declarative game config from PRD v4.0 §1.2 (`gameId`, `difficulty` 1–3 stars, `publishDate`, `tasksPerLevel`, `mechanics`, `hintDelaySec`, `hasText`, `progression`); `core/game/kernel/gameConfig.ts` converts it to the PRD's wire shape (`toGameConfig`) so the catalog can move to a CMS/DB later. The hub shows no difficulty: no star filter and no stars on the cards (the `stars` field left in `core/app/ui/useHubState` is unused). The hub's top — the profile pill (avatar, keys, artifacts, residents), the greeting and the planets on their orbit (`docs/architecture/hub-scene.md`: the pluggable `@pulsar/orbit` configured by `HUB_ORBIT`, the theme's scene from `sceneFor`) — fills the screen; the game cards lie in a folding panel over its bottom (`components/hub/AdventuresSheet.tsx`: folded shows the first row and a pull tab, unfolded covers the planets and scrolls; the wheel and a finger pull it). A game card (`components/hub/TaskCard.tsx`) is its name on top and its picture below (`cardArt.ts`, `public/cards/`, made by `scripts/card-art/cut-sheet.mjs`; a language or home-country card in its flag's colours — `flag-stripes.mjs` for the two-stripe flags, `flag-recolor.mjs` for the rest); a tap on the name only reads it, a tap elsewhere reads it and opens the game. Card status is derived from `publishDate` only (`core/game/engine/publish.ts`): before it → locked «Скоро»; for 60 days after → "NEW" badge.

Two words that are easy to confuse:

- **`steps`** — length of a game's *path* (the Duolingo-style ladder in «Мій шлях»). The current path step is the difficulty coefficient passed as `TaskConfig.step`.
- **`tasksPerLevel`** — how many tasks one play session ("level") asks. PRD v4.0 calls these "steps" (`steps_count_default`). **Required in every game's config** (5–10): 10 for a quick tap-the-answer path game, 6 for free play, 5 where one task is long (the number maze). A new game must decide this for itself — there is no default.

**Story problems and riddles are frame × skin.** «Задачі» (`games/math/generators/wordProblems.ts`) and «Логічні задачі» (`games/logic/content/riddles.ts`) do not list their problems: a FRAME is what happens with the numbers or the clues (two heaps are joined; who is the tallest of three), a SKIN is who, where and what it is told about; a frame with a skin is one *kind*, and its names and numbers change on every draw. The path opens a fixed number of new kinds a step (five of 250, three of 150), band after band of rising difficulty. To add problems, add a skin to a frame's list or a frame to a band — and print the texts to read them.

**Spaced recall** (`core/game/engine/recall.ts`, written up for content authors in `docs/architecture/game-code-implementation/level-design.md` — read it before adding a game): a path level is five tasks new at the current step plus five recalled from the previous five steps — **one from each of those five steps**, never several from one (`docs/games/implemented/ПРАВИЛА_ІГОР.md`, rule 1; the base rules of every game) — alternating. `composeLevel` does the split; generated games (math) get it in `drawCandidates`, template games through `recallLevel` (inbox/recalled worked out from how `pool(step)` grows), and ranked content (flags, famous people) composes its own `level` with `introSteps`. **Every fifth level of a path is a checkpoint** (since 2026-11-25, `docs/architecture/checkpoint-review-levels.md`, ПРАВИЛА_ІГОР §1а): nothing new, `tasksPerLevel` reminders drawn at random from all the learning steps before it (`checkpointLevel` in `drawCandidates`, `checkpointAt`), a mark of its own on the star path (`pathGL/sprites.ts`, `data-checkpoint` on its star button), the intro «Рівень закріплення…». A game's `steps` are its **learning steps** — what `pool`, `generateTask` and `introFor` are given (`taskStepOf`); the path is `pathLengthFor(steps)` = `steps + ⌊steps/4⌋` levels (`subSteps`), and everything outside the generators (the store, the path, the cabinet, rewards, the site's catalogue) counts levels. Saves from before are moved once (`withCheckpoints`, mark `path:checkpoints`).

**«Читайко»** (`games/language/reading.ts`, UI_VOICE_READ — `VoiceReadLayout`, `core/audio/voiceRecorder.ts`; `docs/architecture/speech-reading.md`): the child reads aloud; the game records 16 kHz PCM and `POST /api/v1/speech/evaluate-reading` (`SpeechController` → Google Speech-to-Text `core/speech/Stt` → `core/speech/Reading`) says which syllable or word came out otherwise. Only with a parent's permission — `mic:on` (`MIC_ON`) in the child's `treasures`, set in the cabinet's «Дозволи й підказки» and checked by the server; without it the board opens a window sending the child to a parent, with unread instructions for the parent. The recording is never stored. Packs `uk` and `pl` only, each in its own language (`langs: [pack.lang]`), no facts after a right answer.

**The globe is a shared module** — `components/globe/EarthGlobe.tsx` (layers, names, lit waters, glows, markers, a flight to a place, `onTap`, and an `overlay` pen for anything else); every game or page that shows the Earth uses it and never copies its drawing (`docs/architecture/globe.md`). It has **two versions with the same props** (`globe/types.ts`): version 1 `EarthGlobeV1` (flat canvas, our own maths) and version 2 `EarthGlobeV2` (a 3D globe on react-globe.gl / three.js, lazily loaded, with small stars flying behind it — `starfield.ts`; the Earth painted into a texture by `earthTexture.ts`, lines and names drawn over it each frame). `globe/version.ts` picks one: `DEFAULT_GLOBE_VERSION` for everyone, `?globe=1|2` per device (`?globe=default` forgets); version 2 falls back to version 1 without WebGL, when WebGL is lost or its code fails to load, and disposes of its renderer on unmount (a level mounts a board per task). In both, one finger spins a whole globe **only about its vertical axis** — up and down only from `PAN_ZOOM` (1.5×) on (the owner, 2026-11-21: a globe tumbling every way got lost). **«Водойми»** (formerly «Моря та океани», id still `oceans`) plays on it (UI_GLOBE_EXPLORER — `GlobeExplorerLayout`, plain maths in `core/game/templates/globeMath.ts`, drawing `globeArt/{land,relief,water}.json` loaded lazily; `docs/architecture/globe.md`): 1265 tasks on 200 steps — oceans, seas, rivers, lakes — from the pack `docs/games/implemented/моря_та_океани/` (`content/globe.ts` and `globe` of `geography.json` are generated by its `build/pack.py` — never edited by hand). Shapes are cut at the horizon by `clipRing` (never push hidden points to the rim — that let the far side show through); the land shows relief, not climate; what the globe outlines and names follows the question (`layer`, `labels`), and a river or lake task opens close up (`start`); any other opens turned 70° away and tilted towards the target's pole (`openingView`: 50° for a polar water, 30° for the high latitudes, else 15°), a tilt kept while zoomed out so the pole stays in sight all round. A water of one country (`only`: the Southern Bug, Svitiaz, Śniardwy) is asked only of a child from there. A task's step moves for the child's country (`levelOverrides`, `TaskConfig.country` — the cabinet's «🌍 Країна дитини», else where the account signed up, `parentCountry`; `docs/architecture/child-country.md`); never key anything a task asks on the language — the task is made in the screen's language and the voice's, and both must match. A level never asks the same water twice while there are others (`levelOfDifferentAnswers`), and the pack deals a tier's questions out by answer. Its ladder: two rungs of words (what kind of water and where; the first letter only when the task did not name it), and only the third turns the globe there, zooms in and lights it (`SHOW_RUNG`). The ladder opens after the THIRD wrong tap (`hintsAfter: 3`). A tap answers only with a water of the kind asked about (`TAPPABLE`: on a question about oceans no river or lake, a sea counts as its ocean). Antarctica and Greenland are drawn white (`ice` in `globeArt.ts`).

**The child's avatar** (`components/avatar/ChildAvatar.tsx`, `core/child/avatars.ts`; `docs/architecture/child-avatar.md`): one of six drawn cartoon children of the child's gender (`public/assets/avatars/<boy|girl>_0N.webp`), chosen in a window opened by tapping the avatar at the top of the profile drawer (`Modal`, over the drawer), kept as `avatar:<id>` in `treasures`; shown in the hub's header and the drawer on a round plate of the theme's colour.

**Journal games** (`docs/architecture/game-code-implementation/journal-games.md` — read it before touching `core/game/journal` or `games/observation`) are a third kind next to path and free games: no tasks, no levels — the child notes what they see, one entry a day (the galaxy «Спостереження», game «Погода»: the clock, the sky, what falls, the temperature → what to wear). A card with `SubCategory.journal` (a `JournalGame`, pure data + pure functions) is registered by `defineJournalSubject`, opens on the shared `components/journal/JournalScreen` instead of `GameScreen`, and is skipped by `check:content`. It gives artifacts but no keys of knowledge (`gamesProgress` leaves it out). On the site it is a game like the others — in the catalogue, counted, its galaxy card on the main page, its page under `/games/` — with samples made of its questions (`journalSamples` in `scripts/catalog.mjs`) and a page that tells what is true of a journal (`Mechanics.Journal`). Entries live in the child's `journals` (store, `sanitizeJournals`) and in `wk_child_journal` (`core/account/Journal.java` keeps the same limits). The draggable clock is `components/clock/ClockDial` — reuse it wherever a time is set.

Two kinds of games (`SubCategory.progression`):

- **`path`** (default) — every next step is harder; the card opens the path modal.
- **`free`** — content with no difficulty to grow (sorting rubbish, feeding dinosaurs, the 100 random tasks of «Часова Машина» in `games/history/content/timeMachine.ts`). Its card shows how many tasks exist (`LearningModule.taskCount`). No ladder, no step gifts/chests: the card starts play directly, all content is in the pool, unlimited replays. `subSteps()` returns 1 for these.

**The Language galaxy** (`games/language`, Tech Spec v6 §2.1) is one set of five game mechanics (`tasks.ts`) instantiated per `LangPack` — `content/uk.ts` and `content/en.ts` (`content/assoc.ts` holds the word pairs both share) — so the Ukrainian and English versions cannot drift apart; adding a language is adding a pack to `content/` and listing it in `PACKS` in `config.ts`. The step on which each stage of a game begins is `STAGE` in `tasks.ts`; `config.ts` reads it to introduce the stage. Every game has 50 steps, each opening up to 25 new questions (`PER_STEP` / `opened` — fewer where a word list is shorter); a level still asks 5 new + 5 recalled (`recallLevel`), so a replayed level rarely repeats itself. «Абетка» (`Mechanics.LetterGrid`) has no word list at all: its tables are made up by a seeded generator (`alphabetTables`) so that a step always opens the same ones — ten letters with a pale copy in each empty cell → no pale letters → eighteen letters → two swapped letters to find → the whole alphabet, emptier every step. Each pack carries a `flag` and `name`, which become the game's `SubCategory.group`: the hub shows every group's games together, with no filter. Sentences are not written out: `content/uk.ts` builds them with the phrase engine (who × what they do × present / past / future, the verb agreeing in gender). English cards carry `Card.lang: 'en'`: the speaker reads them with an English voice (`speechEngine.speak(text, onEnd, lang)`, `POST /api/tts { lang: 'en' }`), while prompts, hints and facts stay Ukrainian and deliberately contain no English words — the Ukrainian voice would mispronounce them.


## 📄 docs/architecture/code-guide/my-world.md

### «Мій світ»

> Перенесено з `CLAUDE.md` 2026-11-27 (розділ ««Мій світ»»). Оновлюй тут, не в `CLAUDE.md`.

Ukrainian is the content itself (`planetFacts.ts`, `stations.ts`, `themeWorlds.ts`); `core/child/world/words/<lang>.ts` lays another language over it by position. The words of all three are in `src/locales/app/<lang>/world.json` (these files run under `node --test`, so they import it by a relative path `with { type: 'json' }`). `useWorld(planet, lang)` names the world in a language; `components/world/useTell.ts` speaks — it makes every phrase from the VOICE's dictionary and the voice's world, so a screen in English with a Polish voice hears Polish.


## 📄 docs/architecture/code-guide/pricing-and-stripe.md

### The page of prices (`website/pricing.html`, `website/build/pricing.ts`, `website/src/plans.ts`) and Stripe

> **З 2026-11-29 планів чотири** ([`../plans.md`](../plans.md)): нижче «Basic» — це тепер Безкоштовний (`free`), «gift» — Максимальний (`max`); `mustChoose`, `giftOver` і `NoPlanDialog` прибрано; `View.plan` каже, який платний план обрано.

> Перенесено з `CLAUDE.md` 2026-11-27 (розділ «The page of prices»). Оновлюй тут, не в `CLAUDE.md`.

**A year saves at most 20 % against twelve months, in round numbers** (the owner, 2026-11-25; the table — `billing.md` «Ціни»; `website/tests/site.test.ts` fails on more). **The plans live in Stripe — the site and the game hold no price, plan name, «what is included» or plan number of their own** (`docs/architecture/api-code-implementation/billing.md` lists every metadata key and the two Dashboard-only settings). The API reads the catalogue (`BillingService`, `core/billing/Catalog`: products with `metadata.app=pulsar-kids` and a `kind` — `free` / `paid` / `extra_child` —, their texts per language in metadata `name_<lang>`, `tagline_<lang>`, `badge_<lang>`, `feature_<n>_<lang>`, their numbers `daily_minutes` / `trial_days` / `children_included` (`PlanFact`); the active recurring prices with `metadata.region` / `countries` / `fallback` / `langs`) at most every 5 minutes and serves it publicly as `GET /api/billing/plans` with the visitor's `region` (by address, `GeoIp`; null when unknown). **A plan's lines are short answers to parents' worries** (`Title: a few words` — `featureParts` sets the title in Baloo 2 and the detail small beneath; what both plans share is in Basic, word for word the same in Family, which `featuresOf` then leaves out; no block of worries above the plans, in the game or on the site — `billing.md` «Як писати рядки «що входить»», the owner, 2026-11-24). `scripts/stripe-setup.mjs` (workspace) only seeds the first version; run again it changes nothing, `--force` writes its values over Stripe's.

**The window of prices** (`website/src/scripts/pricing/flow.ts`, fetched at the first tap of a «Ціни» link — `pricing-links.ts`; every page carries its words as `#pricing-words`): the two plans in the visitor's region, yearly / monthly (a centred switch whose pill slides), how many children; what a choice changes fades in. **Nothing is paid on the site**: «Розпочати пригоду» leads to the parents' **sign-up** (always `signup=1`, never the sign-in form — the owner, 2026-11-25) with the choice and the page's language in the link — `pulsarkids.com/parents/parent-login?plan=family&period=year&children=3&offer=CODE&signup=1&lang=uk` (`OFFER_PARAMS`, `offerOfQuery` / `queryOfOffer` of `@pulsar/platform`; the site passes on an `?offer=` the visitor came with). **Prices and currency follow the visitor's geolocation, never the language** (the owner, 2026-11-24): `firstView` takes the API's `region` (by address, `GeoIp`) or, when the country is unknown, the catalogue's fallback region — switching the cabinet's or the page's language changes no price; `regionOfLang` is only for the static HTML the site builds for crawlers. The data and sums of plans both front ends use are **`@pulsar/plans`** (types, `formatPrice`, `totalOf`, `firstView`, `yearAgainstMonths` — no words).

**The paywall is the game's** (`game/src/components/paywall`, mounted on the parents' cabinet by `PaywallGate`; state in `core/account/billing/usePlan`; the offer kept past Auth0 in `localStorage` `pulsar-offer-v1` by `core/app/offer.ts`). It opens by itself: an offer of the paid plan → straight to its payment (the free plan → made theirs; from the second sign-in on the plans open by themselves on the free plan and Basic — `reminder`, `../plans.md`); no plan chosen and not the first sign-in (`mustChoose`) → the plans, which cannot be closed until one is chosen; back from a payment that left the page (`?checkout=cs_…`) → «done». The payment is Stripe's Checkout in **`elements` mode**, card only (`payment_method_types=card`: Apple Pay / Google Pay come with it — each domain registered in Stripe → Payment method domains; no Link and no Stripe terms line — `PAYMENT_ELEMENT_OPTIONS`): Stripe's card field (with the cards the account already has — `saved_payment_method_options`, none removable there), then its billing address, on the left; on the right the summary drawn by the page (what was chosen, lines, discount, tax, the trial with the real day of the first charge; no «due today 0» in a trial, no block «next charge») and under it the consent, the order button and the note on paying (the owner, 2026-11-26). **No field to type a promotion code** — a code comes only by a link and is shown applied. `actions.confirm({ redirect: 'if_required' })` with a spinner on the button, then «done» at once (the webhook's plan is awaited in the background); Stripe.js is preloaded as soon as the paywall opens. The cabinet's «👤 Акаунт» section (who is signed in, «⚙️ Налаштування акаунта» — where «Вийти» lives since 2026-11-25 —, and `BillingSection`: the plan as a small card — its drawn badge `PlanBadge`, name and state, a message under the name, then the price, the next payment, the children and the extra children's cost; on Basic a line says why to switch, `billing.section.upgradeWhy`) leads to `/parent/subscription` (`SubscriptionPage`, the owner, 2026-11-25): the plan card with every message about the plan right under its name and ONE action in its corner — «Змінити план» (a window over the page, `ChangePlanDialog`; `/parent/subscription/plan` redirects to `?change=1`) or, for a plan set to end before 2026-11-25, «Відновити підписку» (asked first); no «what is included» list; the children as seats (a child's name in a taken one, the free ones dashed; add a seat, remove one); the cards — on Basic too, going down keeps them (`GET /api/billing/details` → `cards`; `POST /api/billing/cards` → a SetupIntent the page confirms with Stripe's field in `AddCardDialog`, and the new card becomes the main one at once (the owner, 2026-12-08), `PUT` `{ id }` makes one the default, `DELETE ?id=` removes one — **on Family the main card is never removable**, on Basic any card may go; another is asked about in a window showing the card); the billing address (`details.address`, changed with Stripe's Address Element in `AddressDialog` → `PUT /api/billing/address`, written on the Stripe customer and its cards); the invoices, always shown («none yet» before the first charge); and at the very bottom «Скасувати підписку». A seat is a button: a free one opens the new child's form (`ChildManager formOnly`), a taken one deletes that child's profile (asked first). **Going down to Basic and cancelling are one way** (`ChangePlanDialog`, which narrows with an animation for these steps): the reason (Stripe's `cancellation_details`) → what changes (Family ends AT ONCE, the days paid for are not refunded; what Basic lacks; which children go) → an offer to stay, once per subscription (the plan's `retention_coupon_<period>`: the next payment −30 %, month or year — `RETENTION_30_ONCE` since 2026-11-26; `POST /api/billing/retention`) → cancelled now, Basic begins (`SubscriptionService.cancelNow`). The offer's checkout from a link (`reason: 'offer'`) has no way back to the plans; its summary says what was chosen and what it includes; «done» is a small window with no title bar. A gift is only shown. Every plan card (site and game) has its own button at the bottom; every wait shows the Solar System of `@pulsar/ui/space-loader` (`SpaceLoader` in the game, `spaceLoaderHtml` on the site) — and every wait the parent must sit out blocks the whole window (`core/app/busy.ts`, `BusyOverlay` mounted in `App`: a request says `blocking: true` in `core/account/api/client.ts`, or a component wraps its work in `blocking()`; background work — the game's save, analytics, reading a list — never does). A wait started by a button in a window shows **a spinner on that button** (`components/ui/Spinner`, `Button loading`; the owner, 2026-11-26) — the spinner calls `useOwnLoader`, so the veil only blocks, neither dims nor draws a second loader; skill `pulsar-ui-rules`, and every «back» is the drawn arrow of `@pulsar/ui/icons` (`BackIcon`, `{{@backIcon}}`), never an emoji. **Never a word of test mode on any page** — the switch to live is Stripe's keys alone.

**The plan of an account is Stripe's — nothing of plans and payments is kept in our database** (the owner, 2026-11-24; `docs/architecture/api-code-implementation/billing.md` «Головні правила»). The database holds only the account's Stripe customer on each side (`wk_parents.stripe_customer_test` / `_live`); `SubscriptionService.plan` reads its subscriptions from Stripe (a minute in memory, dropped by the webhook of its customer) and `planOf` makes the plan of them: **Basic** is a subscription of the free plan's price of 0 (`Catalog.freePrice`, `POST /api/billing/choose`), **Family** a paid one, **a gift** a Family with a coupon 100 % off — a code's (`gift.source: promo`) or a founder's (`FOUNDER_100_FOREVER`, given in Stripe on a founder's first visit after paying was first switched on — `grantFounder`); a Family that ended falls back to Basic. Without Stripe there is no paying even with the switch on (`billing_off`, no limits). **Basic shows no progress** — the weekly letter (`DigestService`) goes only to a plan whose `Allowance.progress` is on (Family, a gift, or the paid mode off; asked through `core/perks/PlanPerks`, so `mail` knows no billing), and «Розсилка» says so beside its switch. **Every letter about paying is Stripe's own** (the owner, 2026-11-25: receipts, refunds, a renewal not paid, 3-D Secure, the trial ending, an expiring card — Stripe Dashboard → Customer emails and Billing → Subscriptions and emails, both sides; Ukrainian families get English, Stripe has no Ukrainian); the API sends none. `wk_parents.logins` counts sign-ins: the plan is asked for from the second on; on the first nothing opens by itself, and «Додати дитину» with no plan first opens «Спершу оберіть план» (one button, no ✕), then the plans — closable with ✕ or Escape —, then the child's form (`ChildManager`, the owner, 2026-11-24). **The child's wizard** (`components/parent/wizard/ChildWizard.tsx`, `docs/specs/features/first-child-wizard.feature` — its @api scenario's steps in `api/…/bdd/WizardSteps.java`): every new child is made in it (`ChildManager` opens it for «Додати дитину» and for `addSignal`): three steps — name · country (filled with `parentCountry`, saved as it with the child) · gender → birth year and month (two strips, nothing chosen beforehand) · one of the six heroes of that gender (`core/child/avatars.ts`, saved by `setAvatar`) → a unique nickname (checked live, 300 ms) · a 4-digit PIN in one `inputmode="numeric"` field (the phone's own keyboard; the sheet rides above it by `visualViewport`) — then «Готово!», whose «Почати гру зараз» opens a new tab (inside the tap) and, once `POST /api/auth/child-login` gives the child's session, points it at the child's home with the planets (`/`), never a game chosen for the child; the cabinet's tab closes the wizard. Only a browser that refuses the new tab gets the star burst (`StarBurst`) and the game in the same tab. The draft and the save are `wizard/useNewChild.ts`. It opens by itself (`FirstChildWizard.tsx`) from the second sign-in, with no child, once the window of plans is closed; «Налаштувати пізніше» puts it away until the next sign-in (`sessionStorage` `pk.childWizard.skippedFor`); the activation letter's `?openWizard=create-child` opens it at any sign-in (`core/app/childWizardLinks.ts`, kept through Auth0 in `sessionStorage`). The letter's `/play?childId=…&autoLaunch=first-recommended&nick=…` signs the child in by the parents' session of the device (`adoptChildLink`), else opens the child's login with the nickname filled in, and starts the first game (`HubOrFirstGame` in `App.tsx`). `wk_parents.child_wizard_off` is still kept by the API, the cabinet no longer reads it. The game does not pick tasks by age yet — `docs/future/to_do.md`. Endpoints (a parent's session): `GET /api/billing/me` → `{ paidMode, access: none|free|family|gift, mustChoose, plan, gift }`, `POST /api/billing/choose { plan: "free" }`, `POST /api/billing/checkout { plan, period, children, promo?, region?, lang }` → `{ sessionId, clientSecret, publishableKey }` or `{ gift: true }`, `PUT /api/billing/subscription { children? , period? }` / `{ cancel: true, reason, comment? }` (Family ends now, no refund) / `{ cancel: false }` (keep a Family set to end), `POST /api/billing/retention` (the discount to stay; 409 `retention_taken` / `no_retention`), `POST /api/billing/portal` → `{ url }` (the card and invoices only — the portal's own cancelling is off).

The page — `/pricing/`, `/uk/pricing/`, `/pl/pricing/`, the fourth template — is the same plans drawn by `renderPlans` in `website/src/plans.ts`: at build time from the API's answer (`fetchCatalog` in `generateBundle`; the build's own country is ignored — the page shows its language's region — so a crawler reads the prices, and the JSON-LD carries every region's `Offer`s; without the API the page is built with a «loading» line) and again in the browser (`src/scripts/pricing.ts` → `pricingFlow().mountInline`). The page's own words (`pricing.*`) have holes — `{free}`, `{paid}`, `{minutes}`, `{days}`, `{children}` — filled from the catalogue, with plural units `pricing.unit.*`; the site's test fails when a plan number is typed into them. `website/tests/fixtures/plans.json` is a real answer of the sandbox. Copy follows the marketing rules: never «unlimited». Since 2026-11-24 the public texts say what is true once paying is on: free to start (the Basic plan), Family a subscription with a trial, no ads — never a price (prices come from Stripe through the page of prices); the terms have §8 «Plans, subscription and payment» (`LEGAL_UPDATED.terms` = the day they come into force, at least 14 days after the letter to parents). **Founders**: every account made before the paid mode was first switched on (`wk_settings.paid_since`) has Family for nothing in Stripe (`FOUNDER_100_FOREVER`, `SubscriptionService.grantFounder` on its first visit); deleting an account cancels its Stripe subscriptions first and then deletes its Stripe customers (steps of `AccountErasureService`, `docs/architecture/account-erasure.md`). Paying on this machine: `./scripts/dev-billing.sh` (the sandbox, a local database, `stripe listen`) — `docs/architecture/api-code-implementation/billing.md` «Локальна перевірка».

**Stripe's two sides — the sandbox and real money** (`/admin/settings` → «💳 Білінг»: ⏸️ off / 🧪 test / 💰 live = `paidMode` + `stripeMode`, `wk_settings.stripe_mode`, `MarketingService.stripeMode()`). Each side has its own three keys on the server (`STRIPE_SECRET_KEY` / `STRIPE_PUBLISHABLE_KEY` (or `VITE_…`) / `STRIPE_WEBHOOK_SECRET` — the sandbox; `STRIPE_LIVE_SECRET_KEY` / `STRIPE_LIVE_PUBLISHABLE_KEY` / `STRIPE_LIVE_WEBHOOK_SECRET` — production; a key of the wrong side is ignored), and a side whose keys are not all set cannot be chosen (`BillingService.ready`, 409 `stripe_mode_not_ready`). `BillingService` keeps a client, a catalogue and the tax check per side; every call without a mode is on the chosen one. **The sides share no data**: an account has a Stripe customer on each side (the codes it came with go with it to the other), and a webhook is handled on the side of its event (`livemode`; either webhook secret is accepted). **Every change to Stripe is made in the SANDBOX first; production gets it only through `scripts/stripe-promote.mjs` — a dry run printing the plan, shown to the owner, `--apply` only after their «yes»** (skill `.claude/skills/stripe-changes`). Nothing is made or changed in production by hand or by any other script; `scripts/stripe-setup.mjs --live` does only the webhook endpoint and the payment domains. The game takes Stripe.js's key from `GET /api/billing/me` (`publishableKey`), never one built in. The steps of switching production on are in `docs/architecture/api-code-implementation/billing.md` «Як запустити продакшн».

**The showcase** (`/admin/settings/showcase`, `docs/architecture/showcase-themes-and-offers.md`, skill `showcase-campaigns`): the theme of the site and the paywall (`SiteTheme`: classic / black_friday), the ribbon «up to N % off», what each period of Family offers (`OfferChoice`: off / standard = `intro_coupon_<period>` / promo = `promo_coupon_<period>` of the Family product in Stripe — Black Friday's `BF_MONTH_50`, `BF_YEAR_35`), and campaigns that switch them by time (Kyiv). Only the choices are kept (`wk_settings.showcase`, `core/marketing/Showcase`); what holds is worked out from the clock on every request, the plans are filtered by it (`Catalog.offered`), Checkout takes its coupon and refuses a period switched off (`period_unavailable`), and `site/service/ShowcaseBuilds` orders the static site rebuilt when it changes. Basic is never switched off.

**The paid mode — one switch for everything about paying** (`/admin/settings` → «💳 Платний режим», `paidMode`, `wk_settings.paid_mode`, off by default; `MarketingService.paidModeOn()`). Off, Pulsar Kids is wholly free and nothing of paying is seen anywhere: no page of prices and no link to it, `/api/billing/plans` and the site's `/api/site/plans` answer 503 `billing_off`, and the game (`features.paid` of `GET /api/state`) must show no limit, no paywall, no checkout. With it off, `GET /api/billing/me` answers only `{ paidMode: false, access: none }` (no plan, no gift), and `choose`, `checkout`, `subscription`, `portal`, `plans` answer 503 `billing_off`; the game's paywall never shows (`Paywall` checks `paidMode` itself, `PaywallGate` drops a pending offer and re-asks when the page comes back into sight), the cabinet has no «Підписка». Only Stripe's webhooks go on being taken — its subscriptions keep charging whatever the mode, so the admin card warns of how many (`chargingSubscriptions`). **Every paid feature built from now on checks it first** — on the server `paidModeOn()`, in the game `features.paid`, on the site `paid` of `GET /api/site/visitor`. `GET /api/health` tells the game as `features.paid` (read at most every 30 s); the site asks its own `GET /api/site/visitor` once per page (`src/scripts/visitor.ts`, shared with the language menu and the consent card): the links `[data-pricing-link]` (the main page's bar, every footer) are built `hidden` and shown only while it is on, and the page itself — kept out of sight by `data-gate` until the API answers — sends a visitor to the main page while it is off. Since the paid mode was switched on (2026-11-26), a build that can read the plans puts the page of prices in `sitemap.xml` (every language) and appends to `llms.txt` / `llms-full.txt` a «Prices» section — both plans with their lines and Family's price in every region, all from Stripe (`pricesForAssistants` in `website/build/pricing.ts`; a season's discount is not told). A build that cannot reach the API leaves both out.

**Stripe on the backend**: a `StripeClient` per side from its secret key (`../.secrets/aws/api.env` holds the sandbox's for now; production is on the sandbox until the live account is activated); without one `/api/billing/plans` answers 503 `billing_off`. `GET /api/admin/billing` is the admin card «🔌 Stripe». The account in `game/.env.local` is a Stripe **sandbox** (PL). **Everything is built** — the architecture, the flows and every event are in `docs/architecture/api-code-implementation/billing.md` (read it before touching billing). Its pieces: Checkout in `elements` mode (`CheckoutController`, `SubscriptionService.checkout`); **the consent before paying** — the order button «Замовляю з обов'язком оплати» opens only with the box ticked (terms, privacy, immediate start, the 14 days), told to `POST /api/billing/checkout/consent` before `actions.confirm` and kept on the Stripe customer's and then the subscription's metadata (`ConsentService`; the terms' day is `LEGAL_UPDATED.terms` of `@pulsar/platform`); webhooks (`StripeWebhookController` — its list of events equals `WEBHOOK_EVENTS` of `scripts/stripe-setup.mjs`); a renewal left unpaid shows «Оновити картку» in the cabinet, and the new card pays the open invoice at once (`makeDefaultCard` → `payOverdue`). Manual cases `docs/test-cases/parents/billing.md`.

##### Discounts shown honestly, EU «Omnibus» (2026-11-27)

- `GET /api/billing/me` → `plan.discount { percentOff, amountOff, currency, fullFrom }` (`SubscriptionService.discountedOf`): a non-gift coupon on the subscription. `once` — the next invoice only, so `fullFrom` = trial end (or period end) + one period; `repeating` — Stripe's `discount.end`; `forever` — `fullFrom: null`. The cabinet's plan card shows «Ціна зі знижкою» and «З <дата>» with the full price (`components/paywall/priceFacts.ts`). Stripe's own trial-ending email says «… every month» with the discounted amount — Stripe's wording, not ours.
- A season's start discount (`intro.<period>.promo`) carries `priorPercent` — the everyday start discount, always on offer — and `@pulsar/plans` `lowestBeforeOf` gives «Найнижча ціна за 30 днів до знижки» (Directive 98/6/EC art. 6a; the Polish law applies it to services). Shown in the paywall and on the site's prices under every season's price.
- Payment Element: tabs, card first, Apple Pay/Google Pay with Stripe's terms off (`stripeLook.ts`); the domains are registered by `scripts/stripe-setup.mjs`.
- A window that waits for the server shows no loader of its own: `components/busy/VeilWait` raises the app's one veil (dim + 5 px blur on the grown-ups' portal) and the window hides until ready.
- Basic and a plan set to end: cards, address and invoices stay in view, blurred and `inert`.

##### One paywall, payments ahead as notices (2026-11-27)

- **One paywall for every place** (`components/paywall/Paywall.tsx`): the second sign-in, an offer link, the cabinet's «Перейти на …» and the subscription's «Змінити план» all open it (`usePlan.open`, reason `change` for a Family). What it shows follows the account, not the button: the API answers the plans with the showcase the owner set for the account's audience (three storefronts — the site, no plan or Basic, a paid plan; `docs/architecture/showcase-themes-and-offers.md`), the paywall decides nothing about a season; a Family sees its own period and children (`viewOf`), its other period is switched after a confirmation, and Basic leads into the steps of giving Family up — `ChangePlanDialog` (`start: 'down' | 'cancel'`, `usePlan.giveUp`), which no longer draws plans.
- **`plan.payments`** of `GET /api/billing/me` (`PaymentSchedule`, read with the plan, kept and dropped with it): the next payment is Stripe's preview of the subscription's next invoice (`invoices.createPreview`) — trial, free weeks a code gave, every stacked discount counted —, `then` is one period later with only the discounts still holding (`forever`, `repeating` not over; `once` is spent), `full` is the price with none. Null for a gift, a plan set to end, past due. `plan.discount` stays for older clients only.
- **The plan card** (cabinet `BillingSection`, `SubscriptionPage`): facts are the plan's own settings (children, price, extra children); everything that changes with time is a vertical list of notices under them (`planNotices.tsx`: `trial` violet, `payment`/`price` blue, `discount` gold, `alert` red, `ok` green). In the cabinet the state chip stands in the card's right corner.
- **Holes in «what is included»**: `{games}`, `{open_games}` and `{topics}` in Stripe's lines are filled by `featuresOf(…, counts)` with the plan's own numbers (`games` of the API's plans, `../plans.md`; `@pulsar/catalog/counts` only for an older API), worded by each front end's plurals (`billing.games` / `pricing.unit.games`).

##### The plans side by side, one button (2026-11-30)

- The same on the site (`website/src/plans.ts`, `pricing/flow.ts`) and in the paywall (`PlanCards.tsx`): the first card says all it has, each next one what it adds — its children and games first, with a gold mark (`cardFeatures`; a plan that adds nothing says its own lines, so no card is empty; a `{keep}` line is on every card), a card is chosen by a tap (a radio inside, Family first), and **one button under the cards** goes on with the chosen plan. The plan the parent has is marked on its card and the button says so.
- The window shows whole, with no scroll: from 1100 px wide three columns of one width, the names, taglines and prices level (subgrid), each price in its own frame (the sum, beside it two small lines: what for, and what is paid with the tax in it — `taxWord`: VAT, in Canada «taxes», in the US nothing: it is not in the price and the payment step shows it), the trial beside the name in place of the plan's badge, the children under the price with what they cost on a line that is always there (nothing moves); narrower, the plans stand one under another and those not chosen are one row — name, price, mark. Checked at 1440×900, 1440×780, 1280×700, 820×1100, 390×844 in uk, en, pl, yearly and monthly; a smaller screen scrolls under the button, which stays in sight.
- The family's own plan is marked as active and has no radio (its other period can be chosen); a change of the number of children redraws no price.


## 📄 docs/architecture/code-guide/printables.md

### Printables (`website/src/scripts/printables/`, `website/build/extras.ts`, `game/src/core/printables/`, PRD v4.1 §6)

> Перенесено з `CLAUDE.md` 2026-11-27 (розділ «Printables»). Оновлюй тут, не в `CLAUDE.md`.

«🖨 Аркуші для друку» is **the public site's** page `/worksheets/` (`/uk/worksheets/`, `/pl/worksheets/`) — open to everyone, in the language of the page, under the site's own header; the bar of every template links there (`/{{@home}}worksheets/`). The game has no page of its own: its old `/printables` address and the cabinet's button lead to it (`worksheetsUrl(lang)` in `core/app/portal.ts`). The sums and flags are the game's, written down for the site like the catalogue: `game/src/core/printables/engine.ts` harvests the arithmetic games' OWN packs (`content/{add,sub,mul,div}.ts`: whole numbers, never below zero, exact division) into five difficulties, one per age (5–6 … 9–10), and `data.ts` adds the flag game's countries (most familiar first) with their names in the three languages; `npm run catalog` writes both into `packages/catalog/src/printables.json` (types: `@pulsar/catalog/printables`; `game/tests/catalog.test.mjs` fails when it is stale). The build stands the controls in the page with the data, the words (`sheets.maker.*` of `website/src/locales/pages/<lang>.json`) and a QR code to the parents' sign-up (`parent-login?utm_source=printable&utm_medium=print&signup=1`); `src/scripts/printables/page.ts` (loaded only there) draws the A4 pages with `engine.ts` (maths: operations in turn, in a row, 20 a page; flags: 12 a page, a line under each), 1–10 pages with ▲▼, an answer page, `?subject=flags`. Every page carries the logo, the parents' portal and the QR code. `@media print` in `printables.css` leaves only the pages in the flow. Flags are emoji: Windows browsers print their letters instead. Tests: `game/tests/printables.test.ts`, `website/tests/printables.test.ts`. The controls are only the subject, the operations, the age slider, pages and the two ticks — no line of the age's content, no layout choice and no sentence about the QR code (removed at the owner's request, 2026-11-13). **Printing is gated by an address** (2026-11-18, `src/scripts/sheet-gate.ts`, `gate()` in `build/extras.ts`): «Print» / «PDF», Ctrl/⌘+P, Ctrl/⌘+S and PrintScreen open a blocking `<dialog>` — only an email (`POST /api/site/leads { email, lang, news }` → Brevo alone, `BrevoSync.sheetLead`: the contact joins the list «Аркуші» and, unless the tick «Не хочу новин» is set, «Новини»; a contact Brevo already has keeps its language and its choice of news; Brevo out of reach is an error in the log and the sheet prints all the same; nothing is kept in our database since 2026-12-08 — the older rows of `wk_sheet_leads` go to «Аркуші» (without the news) once after the deploy, `SheetLeadsMoveJob`, and the table is dropped) or the way to an account; once a device left one (`pulsar-sheets-unlocked-v1`) or someone of an account is signed in on it (the game's session on the same origin) nothing is asked again — a mere tap on «create an account» unlocks nothing (it once did, and a phone never saw the window again), and until then `html.sheets-locked` makes a print-out from the browser's menu show only a note. The pixel hears `Lead`. The topic sheets (`/worksheets/<topic>/`) still have their pages (games' pages lead to them, `sitemap.xml` lists them), but `/worksheets/` no longer lists them.


## 📄 docs/architecture/code-guide/public-site.md

### The public site (`website/`)

> Перенесено з `CLAUDE.md` 2026-11-27 (розділ «The public site»). Оновлюй тут, не в `CLAUDE.md`.

A deployment of its own on the root domain — **static HTML, no React**, so crawlers get real content. **`docs/architecture/website-code-implementation/site-structure.md` is the map of the site** — its pages, the sections of the main page, the footer, the owner's decisions about its look; every change of the site's structure or look is recorded there in the same task. **It is one template for three pages** (a second, `legal.html`, for the legal texts — see «Legal» —, and a third, `games.html`, for the pages of games — see «A page for every game»): `website/index.html` holds no text, only keys of the site's dictionary `website/src/locales/<lang>.json` — `{{section.key}}` (escaped for HTML, or for JSON inside the JSON-LD block), `{{{key}}}` for a text with markup of its own, `{{json:js}}` for the words of the letter form's script (a `<script type="application/json">` the script reads), `{{@lang}}` / `{{@path}}` / `{{@alternates}}` / `{{@langLinks}}` for facts about the page. `website/build/pages.ts` (a Vite plugin) renders it at the end of the build into `/` (English — `dist/index.html`, `DEFAULT_LANG` of `website/src/languages.ts`), `/uk/` and `/pl/` (`dist/<lang>/index.html`), and in dev serves the same at `/` (`?lang=pl`), `/uk/`, `/pl/`; a key the dictionary lacks fails the build, and `website/tests/site.test.ts` checks that every language has every key, that the page and the form's script use them all. The copy is marketing copy — written for the reader of that language, not translated word for word; the Ukrainian is the original. Its copy states concrete numbers (games, flags, tasks) — keep them true when content changes.

- **Styles** — `website/src/styles/*.css`, one file per part of the page (`tokens`, `base`, `sky`, `header`, `buttons`, `hero`, `sections`, `langs`, `letter`, `motion`), joined in `main.css`. The site's look is its own; only the night-sky colours come from `@pulsar/ui`.
- **Scripts** — `website/src/scripts`, plain TypeScript modules, each minding one thing: `portals.ts` (the links into the game: where the game is on a developer's machine, the visitor's source), `language.ts` (the menu, remembering the choice), `reveal.ts` (scroll animations), `letter/` (the form: `limits`, `words`, `attachments`, `post`, `dialog`), `consent.ts` + `pixel.ts` (the Meta pixel — see «Analytics»; a way to start is `START_LINKS` of `start-links.ts`: `[data-trial]` or `[data-signup]` — GA4 `trial_click`, pixel `Lead`), `cue.ts` (a falling star at the background comets' angle, left to right, that hits the main button — or a galaxy card when no button is in sight — every 5–7 s, shatters and makes the target flare; rests with no target in sight, in a hidden tab, with a field in focus, and for reduced motion), `showcase.ts` (the carousel of game clips: phone, icon + name, dots). `main.ts` only starts them.
- **The trial game** (switched off 2026-11-24: `/play/try` leads to the parents' sign-up, see «The trial game») — since 2026-12-05 the main page's warm buttons («Почати безкоштовно», in the hero and in the last section, `a[data-portal][data-signup]`) go straight to the sign-up; a game's page and the sheets still lead to `pulsarkids.com/play/try?game=…&via=page`, carrying the code of the link that brought the visitor; `visit.ts` counts an arrival by one of the owner's links (`?l=…`) at the site's API, `POST /api/site/visits` (every page names the site's API on `<body data-api="…/api/site">`; `siteApi()` of `src/scripts/visitor.ts` makes an address of it).
- **Where the game is** — the links (`a[data-portal]`) and the form's `data-api` are written at build time from `VITE_SITE_URL` (`publicUrls`: the portals are its `play.` / `parents.` subdomains; `VITE_PLAY_URL` / `VITE_PARENTS_URL` override). On a developer's machine the page points them at the game's dev server on the same host (`DEV_PORT.game`).
- **The country before the browser** (the owner, 2026-11-25 — in Kraków with a Ukrainian browser the site was Ukrainian and its prices Polish): Caddy knows only the browser; `countryFirst` in `website/src/scripts/language.ts` takes a visitor who chose no language (no `pk_lang`) and arrived from outside the site on a language's MAIN page, in a country with a language of ours (UA → uk, PL → pl), to that language's main page (only if offered there). A choice in the menu is never overruled; inner pages stay what their address says; an address from an ad or a campaign (`utm_*`, `fbclid`, `gclid`, `l` — `campaignLink`) keeps its language and remembers it as the choice (2026-12-05: a Ukrainian ad shown in Poland opens `/uk/`).
- **Which language a visitor gets at `/`** is decided by the redirects in `scripts/aws/Caddyfile`, in this order: the language they chose (cookie `pk_lang`, set by the page's language menu and by its links to the game — the game reads the same cookie); else, outside Ukraine, a Polish browser → `/pl/`; else, in Ukraine (UA → `/uk/`) or, outside Poland, with a Ukrainian browser → `/uk/`; everyone else stays on the English `/`. `/en/…` is an old address and goes to the root (`/en/:path(.*)` → `/:path`). Crawlers, link previews and the assistants' fetchers (by user agent — one list, the same in every rule; `ChatGPT-User`, `Claude-User` and the like have no «bot» in their name and are listed by it) are never redirected, so `/` stays indexable as the English page — and a link preview of `pulsarkids.com` is English; every page lists all three in `hreflang` (`x-default` → `/`) and `sitemap.xml` does the same.
- **The game's old paths opened at the root** (`/login`, `/try`, `/world`, `/parent`, `/parent-login`, `/admin/…`, `/register`) are redirected to their portal's path by `scripts/aws/Caddyfile`; so are the old `wonderkids.yluch.app` hosts and `/landing.html`.


## 📄 docs/architecture/code-guide/quick-access.md

### Quick access (`src/core/app/quickAccess.ts`, `components/quick/QuickAccess.tsx`, `QuickAccessController`)

> Перенесено з `CLAUDE.md` 2026-11-27 (розділ «Quick access»). Оновлюй тут, не в `CLAUDE.md`.

An icon on the home screen (a shortcut or bookmark on a computer) that opens the game or the cabinet in one tap. Each portal is a web app of its own: `public/site.webmanifest` (`play.`, «Pulsar Kids», starts at `/login`, which passes a signed-in child to the hub) and `public/parents.webmanifest` (`parents.`, «Pulsar Батьки», a sea-green icon with a heart — `@pulsar/ui`'s `parents-*`; starts at `/parent`), switched by an inline script in `index.html`. A page cannot pin itself (nor put itself among Chrome's new-tab tiles): Chrome / Edge / Samsung hand over `beforeinstallprompt` (kept by `listenForQuickAccess` in `main.tsx`), every other browser gets the steps (`quick.steps.<ios|iosChrome|android|webview|desktop>`; on a computer with a «copy the link» button for Chrome's «+ Add shortcut»). It offers itself once a session (no gap of 30 min) has lasted 10 min — the child's only after a level, once the win screen has been read out (never in the trial or before a rest), read aloud; the cabinet's on a timer. «Додати» (or its steps to «Готово») and closing with «Більше не показувати» ticked are an answer and it never offers itself again on that device; «Не зараз» / ✕ only puts it off to the next session. **The answer is per device and per child**: the device has an id of its own (`core/app/device.ts`, `pulsar-device-v1`), the answer is kept on it (`pulsar-quick-access-v1`, keyed `kid:<childId>` / `parent`; both survive `wipeDevice`) and on the server — `wk_quick_access`, a row per (account, audience, device, child), through `GET|PUT /api/quick-access` (a child's token speaks only for its own game; a parent's for the cabinet or one of its own children, checked with `ownsChild`); `syncQuickAccess` brings the two together, so another device of the same child is still asked. The cabinet's «Швидкий доступ» (in the «⚙️ Налаштування акаунта» window) opens it at any time: the cabinet's in place, the game's on the play portal (`/login?quick` with the child's handoff).


## 📄 docs/architecture/code-guide/screen-time.md

### Screen time (server-authoritative)

> Перенесено з `CLAUDE.md` 2026-11-27 (розділ «Screen time»). Оновлюй тут, не в `CLAUDE.md`.

The server owns the play-time budget (PRD v4.0 §2.2). `components/game/useScreenTime.ts` calls `POST /api/v1/session/start` when a game becomes active, `PUT /api/v1/session/heartbeat` every 30 s, and a final beat with `end: 'pause' | 'depleted'`; parents refill via `POST /api/v1/session/reset`. The rules are pure functions in `ScreenTime.java` (`api/…/core`) (day roll-over in the child's time zone, a >90 s gap between beats counts as a pause, time away from the game gives the session tank back little by little even if it never ran dry — a rest as long as the cooldown returns a whole session, a third of it a third (`refillIfRested`; a gap within the heartbeat window is not a rest, and the daily cap still counts every minute played) —, cooldown, daily cap → rest until local midnight, forced end after a grace period if the client never ends the session). `PUT /api/state` never writes `wk_screen_time`. The store's `screenTime` is only a local mirror that animates the gauge between beats (`applyServerScreenTime`); `core/child/time/screenTime.ts` turns it into the fuel percentage. The child sees one thin glowing bar at the top of every child screen that shortens as time burns (`components/layout/TimeBar.tsx` in `TimeHeader`) — no number, never stars (stars mean progress, difficulty and rewards only).


## 📄 docs/architecture/code-guide/seo.md

### SEO

> Перенесено з `CLAUDE.md` 2026-11-27 (розділ «SEO»). Оновлюй тут, не в `CLAUDE.md`.

**The words of SEO are in files of their own, one per language** — `website/src/locales/seo/<lang>.json` (the site: `meta` — title, description, Open Graph, Twitter — and `ld`, the texts of the structured data) and `game/src/locales/seo/<lang>.json` (the game: `shell` — the head of the app shell — and a section per public page with its `title` and `description`). The site's build merges its file with the page's dictionary (`loadDictionaries`; the template asks for `{{meta.title}}` as before); the game's plugin fills `{{shell.title}}` in `game/index.html` and makes the public pages' shells in `SHELL_LANG` (Ukrainian — one address serves every language, so the server's copy speaks one), and in the browser `usePublicPageMeta(page)` says the same in the language of the screen (`core/app/seo/words.ts`). A new SEO text is a key in every language's file and its use; the tests of both projects fail when a language lacks one.

- **The site** carries the full set — per language: title (what the page is first, the name last; ≤ 60 characters), description (≤ 160 — `website/tests/site.test.ts` checks both), canonical, hreflang, Open Graph / Twitter (`website/public/og/<lang>/pulsar-kids.jpg` — the site's picture in each language, games have their own), and JSON-LD: a `WebPage` of its own per language, and the `WebSite`, the `Organization` and the `WebApplication` under one `@id` each on every page (no ratings in it, and one `Offer` at price 0 — in the words of `ld.offer` and of the FAQ: nothing is said there that the page does not say). There is no `keywords` tag: search engines do not read it. The one `<h1>` holds the eyebrow line (what this is, in the words people search by) and the slogan. `website/build/seo.ts` fills `__SITE_URL__` / `__PLAY_URL__` / `__PARENTS_URL__` in the page and emits `robots.txt` (everyone is let in, the assistants' crawlers too), `sitemap.xml` and **`llms.txt`** — the page told plainly in English for AI assistants, built from the dictionary line by line, so it has no words or numbers of its own. `/en` and `/pl` redirect to the address with the slash. The page is dressed like the ad pictures (`scripts/ads/creative/space.css`: a deep purple starry sky; the Solar System in the hero) — a parent who taps an ad lands on a page that looks like it.
- **For AI assistants** (ChatGPT, Gemini, Perplexity, Claude — the `ai-seo` skill in `../.agents/skills`): the page has a questions section (`#faq`, `faq.*` in the dictionary — twelve questions a parent asks, each answered in a few sentences that stand on their own; the same pairs are the `FAQPage` of the structured data, and every number in them must stay true like the rest of the copy); `robots.txt` names the assistants' crawlers by what each is for (`AI_CRAWLERS` in `website/build/seo.ts` — search, pages fetched for a person, training; all allowed, and that is where to turn training off); `llms.txt` (English), `llms-full.txt` (every language) and each page as Markdown beside it (`/index.md`, `/uk/index.md` — named by a `<link>` in the page and a `Link` header in the Caddyfile) are all built from the dictionary by `llmsTxt`; the footer and the `WebPage` carry the date the page was last built.
- **The game** is `noindex` by default — the app shell says so, and a crawler that reads `noindex` does not run the script that could change it. So the two public pages (`PUBLIC_PAGES` in `game/seo-plugin.ts`: the child's login `/play/login`, the parents' `/parents/parent-login`) get **a shell of their own, made at build time** — `login.html`, `parent-login.html`: the app shell with `index`, the page's title and description and its canonical address — and `scripts/aws/Caddyfile` serves each at its address (a `handle` before the portal's catch-all). A new public page is a line in `PUBLIC_PAGES` plus its `handle` in the Caddyfile. `core/app/seo/usePageMeta` keeps title, description, robots and canonical right as the app moves between pages. The plugin also fills `__SITE_URL__` in the shell (its preview picture is the site's); the Caddyfile adds `X-Robots-Tag: noindex` on personal paths. The parents' login has one address: `/parents/login` redirects to `/parents/parent-login`, and so does `/play/parent-login`.


## 📄 docs/architecture/code-guide/site-letters.md

### Letters from the site (the page `/contacts/` — `website/letter.html`, `website/src/scripts/letter`, `SiteLettersController`, `SiteLetterService`)

> Перенесено з `CLAUDE.md` 2026-11-27 (розділ «Letters from the site»). Оновлюй тут, не в `CLAUDE.md`.

«Написати листа» on the public site (no text of the site speaks in the first person — «we», «us», «our» —, it tells of Pulsar Kids in the third) — a button on the page of contacts (`/contacts/`, reached by «Контакти» in every footer; since 2026-11-25 the main page has no letter card), and the address `/contacts/#feedback`, open the form in a `<dialog>` (`website/letter.html`, put into that page alone by `renderGamesPage`): a kind (bug / idea / new game / other), text, an optional address to answer to, and up to five photos or videos. The site is another deployment on another origin, so the form writes to the site's API across origins — `POST`/`PUT /api/site/letters` (`site/web/SiteLettersController`, the mailing in `site/service/SiteLetterService`): its address is built into the page (`data-api` on the form — the API's own host), and the API's `CorsFilter` answers the preflight and allows any origin for every `/api/site/*` address (no session, no cookie). The text is stored in `wk_feedback`; **photos and videos are stored nowhere** — they only ride along in the email forwarded to the owner (`FEEDBACK_TO`: Brevo's template `site-letter` — the message, then kind, sender, files, browser — in the owner's language, the sender as Reply-To, the files attached; `MailSender.sendTemplate`). The form sends a file in 1.5 MB base64 pieces (`PUT`), which wait in `wk_feedback_parts` until `finish` mails the letter and deletes them; pieces of a letter that never left are purged after a day. The limits live in `FeedbackRules.java` (pure, tested) and are repeated in `website/src/scripts/letter/limits.ts` — change both. The form shrinks photos to 1920 px before sending. One sender may write five letters an hour (counted by a hash of the IP), and a hidden field catches robots. **There is no admin page of them** (since 2026-12-08): the owner reads and answers in their mailbox (the letter says to reply to it); a letter that did not leave is an error in the log (`mail_error` on its row). `wk_feedback_replies` keeps the answers given before.


## 📄 docs/architecture/code-guide/source-layout.md

### Source layout (`game/src/`)

> Перенесено з `CLAUDE.md` 2026-11-27 (розділ «Source layout»). Оновлюй тут, не в `CLAUDE.md`.

- `games/` — one folder per subject, every one laid out the same way: `index.ts` only registers the subject, `config.ts` holds `SUBJECT` and `GAMES` (the catalog cards — titles, steps, stars, intros; no task logic), `tasks.ts` holds the task generators as `TASKS` keyed by game id, and `content/` the raw data (words, flags, facts). `shared/` is the template-game toolkit; `defineSubject(SUBJECT, GAMES, TASKS)` joins the halves and throws at startup if a card has no tasks. **No subject brings screens of its own** — every game plays on the shared templates in `components/templates`. Math differs only in how tasks are made, so it registers with `defineGeneratedSubject` and keeps one generator per game in `generators/` (dispatched by `tasks.ts`). `add`/`sub`/`mul`/`div` and `mixed` («Усний рахунок», 240 levels, lines with brackets at the end) play fixed packs of sums (`content/<game>.ts`, written by `game/scripts/arithmetic.mjs import <pack.json> --subject math` from `docs/games/implemented/арифметика/pack/`, which `build/write.mjs` there makes); a level is five new sums and five twins of earlier levels, and the prompt, answer cards and the help (a count with dots, a picture of the work) are made at runtime from the sum plus the `arith` words of `math.json` (`arithmetic/`, `grammar/arith.ts`). Every sum's help is a ladder of three rungs (`ladderOf` in `generators/arithmetic.ts`): one more with every mistake, and only the third takes cards away (how many answers stay is the game's config — `hintAnswersLeft: 4` in `games/math/config.ts`; the shell then says `game.hint.trimmed`). Small sums and lines of only `+` or only `−` are counted with dots (`counting.parts` / `crossed`), products and shares too big for dots with rows of base-ten blocks (`counting.kind: 'blocks'`, `BlocksHint`). The elevator (`lift`) is drawn only when the answer is below zero; a minus ending at or above zero hops along a number line (`walk` → `LineScene`), any other long line on stepping stones (`chain`) — the owner, 2026-11-21. Counts with a noun («21 кружечок», «5 частин») go through `ArithLanguage.counted`, never through a template with a bare number.
- `core/` — logic with no screens, grouped by what it serves: `game/` (kernel contracts, level engine, template payloads, outro texts, the galaxy list), `child/` (the store, progress, the child's world, play time), `account/` (API client, auth, sync), `app/` (portal routing, SEO, UI prefs), plus `audio/`, `theme/`, `utils/`.
- `components/` — React building blocks by feature (`game`, `hub`, `templates`, `world`, `parent`, …).
- `pages/` — route screens by audience: `child/` (hub, game, world, vault, audio), `parent/`, `auth/` (parent login, child login, child picker), `admin/`.


## 📄 docs/architecture/code-guide/state.md

### State (`src/core/child/store/useGameStore.ts`)

> Перенесено з `CLAUDE.md` 2026-11-27 (розділ «State»). Оновлюй тут, не в `CLAUDE.md`.

One Zustand store. The persisted shape is only `{ children: ChildState[], activeChildId, parentLang }` — a parent account holds several children. The active child's fields (`profile`, `themeId`, `settings`, `progress`, …) are **mirrored** onto the store root so components read `s.settings` directly; every mutation must go through `patchActive` / `commit` so `children[]` and the mirror stay consistent. `hydrate` → `fromPersisted` → `migrateChild` fills defaults for missing fields; a new field needs a default there.


## 📄 docs/architecture/code-guide/story-generators.md

### Generators that tell a story: draw once, tell in any language

> Перенесено з `CLAUDE.md` 2026-11-27 (розділ «Generators that tell a story: draw once, tell in any language»). Оновлюй тут, не в `CLAUDE.md`.

«Логічні задачі» (`logic/content/riddles.ts`) and «Задачі» (`math/generators/wordProblems.ts`) make their text out of names, numbers and grammar. They are split in two:

- the generator **draws** — which skin, which names (by their place in a list), which numbers, what the pictures show — and holds no words. Every roll of the dice is made here, in the same order whatever the language; a card's id is a place in a list, never a word;
- a language's file **tells** the draw (`logic/grammar/riddles/<lang>.ts`, `math/grammar/stories/<lang>.ts`) and may not roll dice or decide anything.

That is what lets one draw be told on the screen in one language and by the voice in another. Ukrainian builds its sentences in code (the original ones, moved as they were); English and Polish story problems are lines with holes (`math/grammar/stories/fill.ts`): `{A}` is «5 apples», `{a?leżą|leży}` picks the verb a Polish number asks for, `{b~}` is a bare number said the way its thing wants («dwie», «czterech»).


## 📄 docs/architecture/code-guide/sync-and-auth.md

### Sync and auth (`src/core/account/sync`, `core/account/auth`, `core/account/api`)

> Перенесено з `CLAUDE.md` 2026-11-27 (розділ «Sync and auth»). Оновлюй тут, не в `CLAUDE.md`.

`useRemoteSync` loads `GET /api/state` after login (the app shows a splash until `ready`), then debounces `PUT /api/state` (700 ms) on every store change with the whole persistable state. The parent cabinet pauses auto-save via `useSyncControl` and persists on an explicit Save button.

Two login kinds, both yielding a JWT whose subject is the **parent account id**: parent = Auth0 (email only while Auth0 is not configured — see Accounts); child = nickname + PIN, token also carries `childId`, which is auto-selected after load.

**The PIN** (`docs/specs/features/child-pin.feature`): kept as `wk_children.pin_hash` — Argon2id, a salt per child, keyed with `SECRETS_KEY` (`core/child/Pins`; change that key and every PIN must be set anew). It never leaves the server: the save says `hasPin`, the cabinet sends `pin` (a new one) or `clearPin`; none sent — the kept one stays. The column `pin` is emptied by `SchemaService` at the first start and is to be dropped later; an API older than 2026-12-02 must not be started on such a database (it would read an empty PIN as «no PIN»). `ChildLoginService`: by nickname only with a PIN, 5 wrong codes per child and 20 per address, then 15 minutes (in memory).

**A child's session** gets its own profile only (`GET /api/state`), saves only its own game (`scope: game`), and holds only its own seat. «Хто грає?» reads `GET /api/auth/child-login/players` and takes a session of the picked child (`{ childId, pin }`).


## 📄 docs/architecture/code-guide/themes-reshape-ui.md

### Themes that reshape the UI

> Перенесено з `CLAUDE.md` 2026-11-27 (розділ «Themes that reshape the UI»). Оновлюй тут, не в `CLAUDE.md`.

**The grown-ups' pages always wear the default theme** («Галактика»): `ThemeProvider` and `ThemeDecor` paint with `useScreenTheme()`, which pins the default on the parents' portal and on `/parent…` / `/admin` paths, whichever child is chosen; the cabinet's theme list only ticks what the child picked. Components that need the child's own words or emoji (the artifact of the family goals) still read `useActiveTheme()`. **A change of theme is a cross-fade** — go through `changeTheme(() => setTheme(id))` (`core/theme/themeTransition.ts`: a view transition, or a colour glide where there is none); `ThemeProvider` applies the palette in a layout effect so the new look is in place for it. A retired theme (`space`, the same sky as `galaxy`) is mapped to its heir with its purchases and finds by `migrateChild` (`RETIRED_THEMES` in the store).

Most themes are a palette + emoji set. `lego` and `minecraft` also change shape: `styles/global.css` overrides the game's tokens under `:root[data-theme='…']` (radii, shadows, font), so every component follows without per-component rules, and `components/theme/ThemeDecor.tsx` draws their scenery and wordmark. New components should keep using `var(--radius*)` / `var(--shadow*)` rather than literals, or they will look out of place in those themes.


## 📄 docs/architecture/code-guide/themes.md

### Themes (`src/core/theme`)

> Перенесено з `CLAUDE.md` 2026-11-27 (розділ «Themes»). Оновлюй тут, не в `CLAUDE.md`.

A theme is a deep skin (palette, mascot, goal, artifact, time token, chest, treasures), not just colours. Wherever the mascot moves (the progress track, the number maze) it is drawn with `components/theme/Mascot.tsx`, which makes it look the way it is going — towards the goal after an answer, back when it slides back; a theme tells how its pictogram turns with `mascot.faces` (drawn in profile, looking left or right → mirrored) and `mascot.tilt` (points along its nose, like the rocket → turned). `ThemeProvider` writes the palette to CSS custom properties on `:root`; components use CSS Modules and read only those variables. A child's `themeId` is `null` until chosen and resolves to the neutral `galaxy` theme.


## 📄 docs/architecture/code-guide/trial-game.md

### The trial game (`src/core/app/demo.ts`, `components/demo`)

> **Since 2026-12-05 the site's buttons start a demo by email instead** (`docs/architecture/demo-access.md`): «Почати безкоштовно» and a game page's «Грати в цю гру» open the email window (`website/src/scripts/demo.ts`), and the game opens at once on a real, unconfirmed account. `/try` below is what those links lead to without JavaScript, and what ads, QR codes and the owner's links still lead to.

> Перенесено з `CLAUDE.md` 2026-11-27 (розділ «The trial game»). Оновлюй тут, не в `CLAUDE.md`.

**Switched off on 2026-11-24 — a game is tried only after signing up** (the owner; `docs/specs/features/trial-after-signup.feature`). The address `/try` stays and answers every link that leads there (the site's «Почати безкоштовно» buttons, a game's page, a sheet's QR code, the owner's `?l=` links, the ads): `beginDemo()` counts the arrival as before (`wk_visits`, mode `demo`, `keepalive`), keeps the game the link names in `localStorage` `pulsar-want-game-v1` (`core/app/wantedGame.ts`) and sends the visitor to the parents' sign-up (`/parents/parent-login?utm_…&l=…&signup=1`). It then returns `true`, and `main.tsx` neither loads availability nor renders the app: otherwise the app's own «no session → `/parent-login`» redirect (`ToParentLogin`, a full `location.replace` on the portals) overtook it and landed the visitor on the login without `signup=1` — the bug the UX research of 2026-12-04 found (fixed 2026-12-05). After signing in, the cabinet shows `WantedGameBanner` («Ви обрали гру «X»…»): with a child, «Відкрити гру» opens that game for the child; without one, it asks for a profile first. No guest plays any more: `useDemo` is never active, so what is described below (`DemoRoutes`, `DemoOver`, `DemoBanner`, the guest) is not reached — kept for a later test of the trial (task 9 of the sales-funnel doc). The site's pixel sends `Lead` (not `StartTrial`) on a `[data-trial]` button; ads are optimised for `CompleteRegistration`.

What the trial game was (unreachable now):

The first level of the real game with no account — for ads, profiles and the site's own «Спробувати гру зараз» button. It is opened by an address: **`/try` on the child's portal** (`TRIAL_PATH` of `@pulsar/platform`; `pulsarkids.com/try` redirects there), with `?l=<code>` when one of the owner's links led there, `?via=site` when the site's button did, and `?game=<module>:<sub>&via=page` when a game's own page did — then it opens in that game, not the hub. `beginDemo()` (called in `main.tsx`) counts the arrival, strips the address to `/` and notes the trial in **`sessionStorage`** (`pulsar-demo-v1`) — so a reload stays in the trial and is not counted twice, and a closed tab ends it. Someone already signed in just gets their own game.

- **The guest lives in memory.** `ProtectedApp` shows `DemoRoutes` when there is no token but a trial: `seatGuest()` puts one child into the store, nothing is synced, the server's play-time clock is never asked (`useScreenTime` needs a token). A reload starts from an empty purse and with the clock wound back — accepted, there is nothing to carry over. The guest is spared the tour of the hub's buttons (`TIPS_SKIPPED`); the tips play cannot do without stay.
- **No clock: the trial is one level.** The child plays the first level of a game at their own pace; no time-token row is shown (`TimeHeader` needs a token). The owner's `demoMinutes` setting (`/admin/settings`) is still stored and returned by the server, but the game no longer reads it.
- **When that level is finished** (its win screen read out, then `TRIAL_OVER_MS` — or at once on its single «Далі» button; «Наступний рівень» / «Ще раз» / 🏠 are not offered), `finishDemo()` reports the visit's `expired` event («дограли до кінця») and `DemoOver` takes the game's place, so nothing runs or speaks underneath. The tab remembers it (`session.over`): a reload shows `DemoOver` again, not another level. Its text (`demo.over.*`, read aloud in the voice's language) follows zero-aggression: praise, «this was a trial, what you collected is not saved», and something to do — call Mom or Dad to create an account. Never «time is up» or «you can't». «Створити акаунт» leads to the parents' portal with the visitor's source and link in the address (`parentSignupUrl` — the portals are different origins).
- The hub of a trial shows `DemoBanner` (a trial, nothing is kept, the way to an account), and the drawer offers «create an account» / «leave the trial» instead of switching players.


## 📄 docs/architecture/code-guide/voice.md

### Voice (`src/core/audio/SpeechEngine.ts`, `TtsController`)

> Перенесено з `CLAUDE.md` 2026-11-27 (розділ «Voice»). Оновлюй тут, не в `CLAUDE.md`.

**Languages live in `src/core/language`**: one folder per language (`uk/`, `en/`, `pl/`) — `config.ts` (name, flag, speech locale, home countries), `numbers.ts`, `letters.ts`, `voice.ts` (the reading rules), `index.ts` (the `Language` put together; `uk/` also has `phrase.ts`, the Ukrainian phrase engine). `marks.ts` (`say` / `written` / `spoken`) and `roman.ts` are shared; `index.ts` is the registry (`LANGUAGES`, `language(code)`, `voiced(text, lang)`, `langOfCountry`). Nothing outside asks `if (lang === …)`: it asks the `Language`. A new language is a new folder, one line in `LANGUAGES` and `LANG_CODES`, and its cloud voice in `VOICES` (`Tts.java`). The voice reads in `voice.setLanguage(lang)`'s language (Ukrainian until set); a phrase may name its own (`voice.speak(text, onEnd, lang)`, a language-lesson card's `lang`). `POST /api/tts { lang }` picks the voice: the one stored with the account's key when it is of that language, the language's own from `VOICES` otherwise.

How words and punctuation are read, and the history of it: `docs/product/voice-guide.md`. **Every punctuation mark is a pause, made on the fly — never by editing texts**: the server hands Google each phrase through `Tts.said` → `core/speech/Pauses.java` — SSML with a `<break>` of a set length after every mark for a voice that keeps them (Wavenet: dash 300 ms, colon 200, comma 120, full stop / `?` / `!` / `…` 350), plain text with stronger marks for a Chirp voice (which takes `<break>` only as a loose hint and refuses `[pause]` tags for `uk-UA`); `Tts.hash` is taken of that input, so a change of the rules is spoken anew. `voiced` keeps the dash; only the browser's fallback voice gets it as a comma (`paused` in `language/marks.ts`, applied in `SpeechEngine.speakWithBrowser`). Ukrainian is read by `uk-UA-Wavenet-B` (`Lang.UK`) because it is the voice that honours the stress mark U+0301 of `uk/stress.json` (Chirp3-HD-Kore ignores it — checked by ear 2026-11-21); nothing in the admin panel chooses another voice. Ukrainian `voiced` also says the brand as «Пульсар Кідс» (stressed «пульса́р» in `uk/stress.json`).

**`voice` (`core/audio/voice.ts`) is the one door to speech** — screens call `voice.say(text, channel?)` (checks the parent's switches), `voice.speak(text, onEnd, lang)` (the caller waits for the last word) and `voice.stop()`, or the hooks `useVoiceSpeak` / `useSpeech`, which wrap it; nothing outside `core/audio` imports `speechEngine`, which is only the player. The rules of silence are kept there, not in each screen: a new phrase cuts off the one before; every change of page (`VoiceGuard`, mounted in `App`), the browser's Back, the window losing focus, the page hidden or frozen, a `Modal` closed with ✕ and a speaking screen going away (`useVoiceStopsOnLeave`) stop the voice; coming back to the page never resumes a phrase. A new screen or overlay that speaks calls `useVoiceStopsOnLeave()` and is done.

Speech has two tiers. When Google Speech is in effect for the account (`features.cloudTts` in the `GET /api/state` response) the engine fetches each phrase from `POST /api/tts` — our proxy to Google Cloud TTS, which caches every phrase in `wk_tts_cache` — and plays it with an `<audio>` element. Keep it that way: on iOS the ring/silent switch mutes Web Audio (all our sound effects) but not `<audio>`, so speech routed through the `AudioContext` goes silent on a muted phone. Otherwise, and whenever the cloud is slow (3.5 s), offline or rejects the key, it falls back to the browser's Web Speech voice. Underneath `voice`, the engine has just `speak / cancel`; `onEnd` fires exactly once on every path — finished, cut off by `cancel`/the next phrase, refused, or never started (3 s watchdog) — so UI that waits on it (the speaker halo, the level waiting for a fact) cannot get stuck. All cloud phrases play through one shared `<audio>` element unlocked on the first touch (iOS only autoplays an element a tap once started). A Google key never reaches a browser.

Keys live in `wk_tts_keys` (AES-GCM-encrypted, `Secrets.java`); a key has no voice (its old `voice` column is ignored). Which key an account gets is decided in one place, `SpeechService.configOf` (`api/…/service`): the key assigned to the account (`wk_parents.tts_key_id`) wins; otherwise the single **global** key (`is_global`) applies; and `wk_parents.tts_off` switches the account off regardless. Saving a key as global clears the flag on any other; assigning a key to an account takes that account off whatever key it had (`saveTtsKey`).

**Which voice reads a language is fixed in the code: `Lang.cloudVoice`** — for every account and the admin's test alike; nothing in the admin panel chooses a voice (the owner's decision, 2026-11-21: the picker and a key's own voice were removed, so a stored choice can never undo the voice that reads stress marks and keeps pauses). Changing a voice is a change of `Lang.java`, after hearing it — see the root skill `pulsar-voice` and `docs/product/voice-guide.md`, which also lists the voices tried. A `speech_voices` row left in `wk_settings` is ignored. The cache key includes the voice, so a new voice is spoken anew.


## 📄 docs/architecture/code-guide/workspace-commands-hosting.md

### Workspace, commands, hosting — повний текст

> Перенесено з `CLAUDE.md` 2026-11-27. У `CLAUDE.md` — стисло.

#### Workspace layout

The git repository is `pulsar-kids/` (GitHub `yuriiluchyshyn/wonderkids`); this file is at its root. Since 2026-11-23 the code is in three folders at the root, one per deployable, plus what the two front ends share:

| Folder | What | Deployed to |
|---|---|---|
| `website/` (`@pulsar/site`) | the public site | `pulsarkids.com` |
| `game/` (`@pulsar/game`) | the child's portal, the parents' cabinet, the admin panel | `pulsarkids.com/play/…`, `/parents/…` (files under `/app/`) |
| `api/` | the API (Java, Spring Boot, Maven) | `api.pulsarkids.com` |
| `pulsar-kids-ui/` (`@pulsar/ui`) | the look `website/` and `game/` share: icons, typefaces, colours, shared styles | — |
| `pulsar-kids-mail-templates/` (`@pulsar/mail-templates`) | the letters' templates (`email-templates/`), read by the API, the scripts and the admin's preview | Resend |
| `packages/` | the code `website/` and `game/` share (npm workspaces) | — |
| `docs/` | **all documentation** (map: `docs/README.md`) | — |
| `scripts/` | dev / deploy helper scripts; `scripts/aws/` — the server (see «Hosting») | — |

The root is the npm workspaces root (`package.json`: `website`, `game`, `pulsar-kids-ui`, `pulsar-kids-mail-templates`, `packages/*`; `npm install` links each into `node_modules/@pulsar/`). `pulsar-kids/` sits in a non-git workspace folder `WonderKids/` with what every project shares (secrets `../.aws/`, `../.secrets/`, `../.gcloud/`; general skills `../.agents/skills/`; `../.claude/`, `../.kiro/`) and the separate marketing project.

- `docker-compose.yml` — local Postgres 16 on host port **54329** (`name: wonderkids` keeps the old volume).
- `docs/` — `product/` (start with `00-business-overview.md`, the core of the product), `architecture/` (technical decisions; the detailed code docs in `architecture/api-code-implementation/`, `architecture/game-code-implementation/` — game architecture, authoring guide, level design, journal games, «Мій світ», browser support —, `architecture/website-code-implementation/` — site structure, analytics, AI visibility), `games/implemented/` (each game's living description and the content packs the import scripts read), `test-cases/` (when behaviour changes, the cases that describe it change in the same task; format: its `README.md`), `inbox/` (documents waiting to be implemented — the skill `inbox-processor` takes them through plan → approval → code → `archive/<date>/`), `future/`, `archive/`, `env-aws-prod/` (not in git). `docs/docs-gemini-notebook*.md` and `.claude/skills-gemini-notebook*.md` are generated (`scripts/docs-notebook.mjs`, split into `_2`, `_3`… when one Google Doc cannot hold them) — never edit them.
- `.claude/skills/` — this project's skills (`game-task-pack`, `game-implementation`, `architecture-docs`, `pulsar-ui-rules`, `inbox-processor` — documents from `docs/inbox/`, `pulsar-voice`, `stripe-changes` — every Stripe change in the sandbox first, production only through `scripts/stripe-promote.mjs` after the owner's approval, `showcase-campaigns` — a season's campaign or a new offer and a new theme of the site and the paywall). Our own skills sit directly in `.claude/skills/<name>/` (Claude Code does not see a nested `custom/` folder); third-party ones only in `../.agents/skills/`. General third-party skills (SEO, texts, paywalls, Stripe, React) are one level up, in `../.agents/skills/`; which goes where — `../.claude/skills/README.md`. A session started inside `pulsar-kids/` lists only this project's skills (the search stops at the git root); start in `WonderKids/` to have all levels.
- `../wonderkids-marketing-handoff/` — all marketing (strategy, our marketing skills, SMM Webportal, the reel engine); a separate repository; entry: its `CLAUDE.md`.
- `docs/product/archive/` — the original PRD, Tech Spec v2.1, PRD v4.0 (it wins over the older two where they disagree — e.g. v4.0 removed the parent's "minimum tasks per level" setting) and Tech Spec v6 (the language / logic / astronomy / art game pack). Code comments cite them (`PRD §4.1`, `FR-GAME-02`, `PRD v4.0 §2.3`, …).
- `../improvements/` — screenshot batches of requested UI changes (red marks on a screenshot = what to fix).
- GitHub Actions: `.github/workflows/` (`deploy.yml`, `site-availability.yml`, `quality.yml` — the browser specifications and mutation testing); a push that changes only `docs/` or `scripts/` deploys nothing.
- `docs/specs/features/*.feature` — the business specifications (Gherkin, Ukrainian). `docs/rfc/` — RFCs with the owner's decisions (RFC-001: Document-Driven Development). `docs/inbox/` — incoming documents (skill `inbox-processor`).
- `infra/` — Terraform of production as it already is (`import` only, nothing new; state outside git) — `docs/architecture/infrastructure.md`. `.devcontainer/` — the same tools for a person and an agent (mounts the whole `WonderKids/`).

**Spec-first (RFC-001): a new feature or game starts with its business specification.** 1) Write `docs/specs/features/<feature>.feature` from what `docs/inbox/` asks and **stop for the owner's approval** before any code. 2) The API and Cucumber steps for its `@api` scenarios → `mvn test` (with ArchUnit). 3) The game/site and Playwright-BDD steps for its `@ui` scenarios → `npm run e2e -w @pulsar/game`. 4) Every scenario green on both levels, then the documents go where they belong. How it is built — `docs/testing/business-specs-and-code.md`; the rules of the specification — `docs/specs/README.md`.

The repo itself is an npm-workspaces monorepo plus a Maven project — **three deployables and what the two front ends share**:

- `game/` (`@pulsar/game`) — the child's portal, the parents' cabinet and the admin panel. Serves `pulsarkids.com/play/…` and `pulsarkids.com/parents/…` (its files under `/app/`). **Every path in this file that starts with `src/`, `tests/` or `public/` is inside `game/`.**
- `api/` — the API: one Spring Boot service, not an npm workspace (Maven, `pom.xml`). Host `api.*`; runs as a plain `java -jar` service on the server. A Java class named in this file without a folder (`ScreenTime.java`, `AdminFeedbackController`) is under `api/src/main/java/com/pulsarkids/api/` — see «API».
- `website/` (`@pulsar/site`) — the public site on the root domain: one static page per language, with its own styles (`website/src/styles`), scripts (`website/src/scripts`), texts (`website/src/locales`) and list of languages (`website/src/languages.ts`).
- `packages/` — only what BOTH use; neither project imports from the other:
  - `@pulsar/i18n` — the translation engine (`createTranslator`) and the check both test suites run over their dictionaries (`dictionaryProblems`). It has no texts and no list of languages: each project brings its own.
  - `@pulsar/platform` — what the site and the game agree on: the hosts and ports (`publicUrls`, `portalHost`, `isLocalHost`, `DEV_PORT`), the cookie of a visitor's language (`LANG_COOKIE`), a visitor's source (`sourceOfQuery`), the legal pages and the address to write to (`LEGAL_DOCS`, `legalUrl`, `CONTACT_EMAIL`). The entry is pure; what touches cookies and `localStorage` is `@pulsar/platform/browser`.
  - `@pulsar/orbit` — the one exception to «both use it»: a pluggable module by the owner's decision (2026-12-07). Things on an orbit seen from the side in perspective, turned by a swipe — `OrbitScene` (React + framer-motion as peer dependencies) and its pure `layout.ts`, configured by the app (`OrbitConfig`: tilt, width, depth, camera). The game plugs it into the hub (`components/hub/scene/GalaxyOrbitScene.tsx`, config `core/app/hub/orbitConfig.ts`); `packages/orbit/README.md`, `docs/architecture/hub-scene.md`.
  - `@pulsar/catalog` — the catalogue of games, **written by the game for the site**: `src/<lang>.json` lists every game written in that language — its card and real tasks from the first, the middle and the last step — and is made by `game/scripts/catalog.mjs` (`npm run catalog` in `game/`). Never edited by hand; `game/tests/catalog.test.mjs` fails when it is stale. See «A page for every game».
- `pulsar-kids-ui/` (`@pulsar/ui`, a dependency of the site and the game) — the look both wear. `LOGO`/`logoMarkSvg` (`src/icons/icons.ts`) — the one mark of Pulsar Kids, its orbiting star in `src/styles/logo.css`, its files written by `scripts/brand-icons.mjs`; `src/icons/`: the galaxies' drawn planets (`galaxies.ts`: `galaxyIconSvg` on the site, `GalaxyIcon` in the game — never the galaxy's emoji where it has a drawing; exported for the videos to `../wonderkids-marketing-handoff/projects/pulsar-kids/marketing-handoff/brand/galaxies/`), the icons (`brandAssets()` Vite plugin puts `/favicon.svg` and `/apple-touch-icon.png` into each build), the two typefaces as our own files (`fonts.css` — see «Legal») and the colours of the night sky (`src/styles/night-sky.css`: `--pulsar-ink`, `--pulsar-accent`, `--pulsar-sky-1`, … — used by the site, the game's login pages and the Solar System; the same values for code are `PULSAR` in `@pulsar/ui/colors`, and `tests/colors.test.ts` keeps the two equal). The admin panel's line icons are `@pulsar/ui/admin-icons`. A screen's own styles and the pictures of the tasks stay in `website/` and `game/`.
- `pulsar-kids-mail-templates/` (`@pulsar/mail-templates`) — the letters' templates: `email-templates/<lang>/<name>.html` (uk, en, pl — the sources), `email-templates/templates.json`, `email-templates/mocks/`, and `email-templates/brevo/` — generated by `scripts/brevo-templates.mjs`, each letter as Brevo gets it (never edit). The game depends on it (the admin bundles the mocks through the Vite alias `@mail-templates`); `scripts/brevo-templates.mjs` puts it into Brevo.

A package is plain TypeScript read from source (`exports` → `./src/*.ts`, no build step); inside a package relative imports carry the `.ts` extension, because Node and the Vite config load them as they are. **Something goes into `packages/` only when both projects really use it** (the one exception — `@pulsar/orbit`, a pluggable module) — the site's buttons and the game's components are different things and stay where they are.

### Commands

From the repository root:

```bash
npm run dev:game   # the game — Vite on http://localhost:4321, bound to LAN; its /api is passed on to the backend on :4323 (start it: scripts/dev.sh)
npm run dev:site   # the site — Vite on http://localhost:4322 (/, /uk/, /pl/); its links and its form find the game on 4321
npm run build      # both: tsc -b && vite build in each — the only correctness check available
npm run build:game # (or build:site) one of them
npm test           # every workspace's tests
npm run check:content    # plays every game's generator at every path step and validates each task
(cd game && npm run catalog)   # writes packages/catalog — what the site's pages of games are made from; run after changing a game's card or tasks
npm run e2e -w @pulsar/game     # the business specifications tagged @ui in a real browser (Playwright-BDD, real API on a throwaway PostgreSQL); first: npm run e2e:install -w @pulsar/game
(cd api && mvn test)            # the API: ApiTest, the specifications tagged @api (Cucumber, BddTest), the architecture rules (ArchUnit)
(cd api && mvn -Ppitest test-compile org.pitest:pitest-maven:mutationCoverage)   # mutation testing; fails below the threshold in api/pom.xml
scripts/terraform.sh plan       # production in AWS vs infra/ — reads only; `apply` is the owner's; the state travels encrypted in infra/state/ (commit it)
node scripts/docs-sync.mjs backup-list   # the nightly encrypted database backups on the owner's Drive (docs/architecture/backups.md)
```

Inside `game/` or `website/` the usual `npm run dev | build | preview | test` work on that project alone. From the parent folder, `./scripts/dev.sh [all|game|site|api] [port]` does the same (and installs deps if missing) — and for the game it also builds and starts the backend (`mvn -q -DskipTests package`, then `java -jar api/target/pulsar-api.jar` on port 4323). Before starting, it stops a server of its own left on the port from an earlier run (the API's jar, this repository's Vite for the game and the site), so the browser never keeps showing old code; anything else on the port stops the script with its name. Without an argument it starts all three (`all`); `game` — the game and the API only. The backend alone: `cd backend && mvn test` (unit tests + `ApiTest`, which drives every endpoint over HTTP against a PostgreSQL it starts itself — no Docker, never the production database), `mvn -q -DskipTests package`. `scripts/dev-prod.sh` runs the local API on production's database (an SSH tunnel to the server's PostgreSQL on localhost:54330) and variables — no letters sent, no site rebuilds; everything done there changes real data, and its start applies this machine's `schema.sql` to production (`docs/architecture/environment.md`). `docker compose up -d db` starts a local Postgres on 54329, used only when `DATABASE_URL` is not set in `game/.env.local`.

```bash
cd game && node --test tests/engine.test.ts   # a single test file
```

- Tests run on plain Node (≥ 22.18 for `.ts` type-stripping), so anything they import must be free of React and `@/` imports — that is why `core/game/engine/*` and `core/game/templates/validate.ts` use relative `.ts` imports. `check:content` loads modules through Vite instead, so it can import anything; run it after touching any generator or content file.
- `npm run lint` does not exist (ESLint is neither installed nor configured). `npm run build` is the type-check; `noUnusedLocals` / `noUnusedParameters` are on, so unused symbols fail the build.
- **Deploying**: `scripts/deploy.sh` (= `scripts/aws/deploy.sh`) `[dev|both|prod] [site game api templates env caddy logs ssh setup | all]` — without arguments it asks everything once, at the start (where: dev / dev + prod / prod; what; the commit message), then runs with no questions: **no tests here** — every check runs on GitHub after the push, from any branch (here only with `--no-commit` to production, where GitHub never sees the code, or with `--local-checks`), dev built from **the working tree** here and copied over (rsync), one commit of everything changed in `app/` ending with a `Deploy: dev|dev, prod|prod` line (a file renamed only in letter case — invisible to macOS's disk and so to `git add -A` — is renamed in the index first, `fix_case_renames`, or Linux CI misses it), pushed to the current branch; for production it follows GitHub's run to its end (for dev only it prints the run's link and does not wait) — every job, its step and the time left (`scripts/aws/run-progress.mjs`); local steps show a live line with the time left too (`.deploy-times`). See «Hosting». **Production's code is deployed only by GitHub Actions** (`.github/workflows/deploy.yml`): on a push to `main` it tests and builds, and only when green deploys every part changed since that part's last production deploy (the commit recorded in `/srv/pulsar[-dev]/.deployed/<part>` on the server); a head commit saying `Deploy: dev` is only checked. A push to `development` goes to dev the same way; a push to any other branch is only checked — **production goes only from `main`**; «Run workflow» deploys dev from any branch, prod only from `main`. **Off the environment's branch** (dev ← `development`, prod / dev + prod ← `main`) the script first asks «Зробити PR?»: «Так» commits and pushes the current branch and opens a PR (`pull_request_flow`); into `main` the owner merges it by hand on GitHub and the script only waits for that merge; into `development` the script merges it once the owner approves (Approve, or a comment «ок» / «так» / «approve», or 👍 — GitHub never lets the author approve their own PR); then it checks that branch out and deploys from it, following the merge's GitHub run. Before the wait and again before the merge the PR is checked for **conflicts** with its target (`fix_pr_conflicts`): the files are named and the script asks «Виправити автоматично?» — yes merges `origin/<target>` into the branch, Claude (`claude -p`, Read/Edit only) resolves the files, no conflict marker may remain, the merge commit (`Deploy: checks only`) is pushed to the PR; no, `-y` or no terminal stop the deploy. «Ні»: dev from the current branch; production cancelled; `-y` / `--no-commit` off `main` refuse production. `--no-commit` (on `main`) deploys production from here instead; `-m`, `-y`, `--no-ai`, `--skip-checks`. The menu's **«Тести+»** (off by default) adds the browser scenarios and the layout check, and the deploy waits for them: for dev they run here first (`scripts/test.sh`); for production on GitHub, as a `Checks: e2e layout` line of the commit that `deploy.yml` hands to `tests.yml`. **Tests on their own: `scripts/test.sh`** (here or on GitHub, `docs/testing/README.md`). The workflow's SSH key and variables are written by `scripts/aws/github-ci-setup.sh`. `scripts/autopush.sh` commits and pushes every workspace repo whole. All of them commit with a per-command identity (`git -c user.name/user.email`, see the scripts) and push straight to `main`; don't run any of them unless asked.
- Health check: `curl https://api.pulsarkids.com/api/health` (dev: `api.dev.pulsarkids.com`; the site's domain has no `/api` — the game calls `api.` directly).

### Hosting

Since 26 October 2026 everything runs on **one AWS EC2 server** (`pulsarkids-1`, t4g.micro, eu-north-1) — Vercel paused the team for CPU and only still holds the domain's registration. **`docs/env-aws-prod/infra-aws.md` is the full picture** (diagram, accounts, DNS, monitoring, what changed from Vercel); what is left to do is `docs/env-aws-prod/aws-next-steps.md`, prices `docs/env-aws-prod/aws-pricing.md`.

- **Caddy** (`scripts/aws/Caddyfile`) serves HTTPS for every host, the two static builds and the proxy to the API, and is **the whole truth of addresses, redirects and headers** — there is no Vercel any more (removed for good on 20 November 2026: no `vercel.json`, no `@vercel/analytics`, no Vercel scripts; Vercel only still holds the domain's registration, transferable to Route 53 from 6 December 2026). Since 20 November 2026 **the site and the game share one origin**: `/` is the site, `/play/…` the child's portal, `/parents/…` the parents' portal, `/app/…` the game's files (Vite's `base` of a build — `GAME_BASE`); the old `play.` / `parents.` hosts redirect there for good, only their `/api` still answers (tabs left open). See `docs/architecture/portals.md`.
- **Two environments on the same box**: prod (`pulsarkids.com` with its `/play` and `/parents`, `api.` → systemd `pulsar-api` on :8080) and dev (`dev.pulsarkids.com` with its `/play` and `/parents`, `api.dev.` → `pulsar-api-dev` on :8081, its own Neon branch, `noindex` everywhere). Static files in `/srv/pulsar[-dev]/{site,game}`.
- **The API's variables** are files kept outside git: `../.secrets/aws/api.env` (prod) and `api.dev.env` (dev), their names in `scripts/aws/api.env.example`; `deploy.sh <env> env` uploads one and restarts the service. AWS credentials and the SSH key are in `../.aws/` (profile `pulsarkids`), never `~/.aws`.
- **The visitor's country** comes from `common/geo/GeoIp` (DB-IP's country database, `GEOIP_DB`, refreshed monthly on the server), and from nothing else: no header a client sends is believed (no edge header — anyone could send one, and prices go by the country). Tests fix the answers with `GeoIp.fix`.
- **The database** is PostgreSQL 18 on the same box (`pulsar` / `pulsar_dev`, localhost only, dumped nightly to `/var/backups/pulsar`); it came from Neon via `scripts/aws/db-move.sh`.
- One 2 GB box (t4g.small, +2 GB swap) runs both JVMs and PostgreSQL: keep start-up and memory lean, and stop the dev service when it is not needed.

