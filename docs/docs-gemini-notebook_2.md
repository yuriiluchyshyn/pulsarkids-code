<!-- Зібрано скриптом scripts/docs-notebook.mjs. НЕ РЕДАГУВАТИ ВРУЧНУ: перезбирається перед кожним комітом. -->

# Pulsar Kids — Docs Gemini Notebook (частина 2 з 3)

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


# Ігри


## 📄 docs/games/implemented/історія.md

### Специфікація навчально-історичної гри (500+ завдань + AI Video Architecture)

#### 📜 1. Загальна концепція та дидактична структура

Гра є інтерактивною історичною подорожжю для дітей, розділеною на **50+ тематичних історичних розділів (Modules)**.

* **Загальний обсяг:** **500–600 завдань/кроків** (по 10–12 завдань на кожен розділ).
* **Відео-інтро:** Перед кожним розділом дитина дивиться коротке навчальне відео (15–30 секунд) про обрану історичну епоху чи подійний контекст (доступно трьома мовами: UA, EN, PL).

---

##### 🎓 3 Градації складності механіки (Fading Prompts)

1. **Розділи 1–15 (Завдання 1–150) — Початковий рівень:**
   * **Візуальні підказки 100%:** Запитання супроводжується портетом/картинкою постаті чи події + текст + аудіосупровід.
   * *Приклад:* На зображенні Ньютон. Запитання: «Хто відкрив закон всесвітнього тяжіння?» (Варіанти з картинками).

2. **Розділи 16–35 (Завдання 151–350) — Середній рівень:**
   * **Зникають картинки з варіантів відповідей:** Дитина бачить портрет у запитанні, але відповіді подано у вигляді текстових/аудіо кнопок без зображень.
   * *Приклад:* Зображено Цільковського або Корольова. Текстові варіанти: «Сергій Корольов», «Альберт Ейнштейн».

3. **Розділи 36–50+ (Завдання 351–500+) — Просунутий (Аудіо-режим):**
   * **Повне вимкнення картинок:** Дитина не бачить зображення постаті чи події. Гра виголошує дикторський текст або програє звук, а дитина має відповісти на слух.
   * *Приклад:* Аудіо: «Цей видатний композитор написав симфонію, будучи глухим. Про кого мова?» (Тільки аудіо/текст відповідей).

---

#### 🗺 2. Карта 50 історичних розділів (Приклад структури)

| № Розділу | Історична Епоха / Тема | Видатні Постаті & Події | К-сть завдань | Режим підказок |
| :--- | :--- | :--- | :--- | :--- |
| **1** | Стародавній Єгипет | Фараони, Піраміди, Тутанхамон | 10–12 | 🖼 Картинки + Текст + Аудіо |
| **2** | Антична Греція | Сократ, Арістотель, Олімпійські ігри | 10–12 | 🖼 Картинки + Текст + Аудіо |
| **3** | Древній Рим | Юлій Цезар, Колізей, Гладиатори | 10–12 | 🖼 Картинки + Текст + Аудіо |
| **...** | ... | ... | ... | ... |
| **16** | Доба Відродження | Леонардо да Вінчі, Мікеланджело | 10–12 | 🚫 Без картинок у відповідях |
| **25** | Велика наукова революція | Ісаак Ньютон, Галілео Галілей | 10–12 | 🚫 Без картинок у відповідях |
| **36** | Ера Електрики та Радіо | Нікола Тесла, Томас Едісон | 10–12 | 🎧 Тільки Аудіо / На слух |
| **45** | Освоєння Космосу | Юрій Гагарін, Ніл Армстронг, Сергій Корольов | 10–12 | 🎧 Тільки Аудіо / На слух |
| **50** | Цифрова Ера та Майбутнє | Алан Тюрінг, Стів Джобс, Штучний Інтелект | 10–12 | 🎧 Тільки Аудіо / На слух |

---

#### 🏗 3. Технічна архітектура та рішення по реалізації

Для забезпечення роботи **500+ історичних завдань** та **150+ відеороликів** (50 розділів × 3 мови: UA, EN, PL) розроблено автодеплой-пайплайн і хмарну інфраструктуру.

```
                   ┌─────────────────────────────────────────┐
                   │        AI Video Generation Pipeline     │
                   │ (GPT-4o Script -> ElevenLabs -> Sora)   │
                   └────────────────────┬────────────────────┘
                                        │
                                        ▼
                   ┌─────────────────────────────────────────┐
                   │         Cloud Blob Storage (S3)         │
                   │   /history_videos/{lang}/mod_{id}.mp4   │
                   └────────────────────┬────────────────────┘
                                        │
                                        ▼
                   ┌─────────────────────────────────────────┐
                   │       CDN (Cloudflare / Fastly)         │
                   │     HLS Adaptive Video Streaming        │
                   └────────────────────┬────────────────────┘
                                        │
                                        ▼
┌──────────────────┐       ┌─────────────────────────┐       ┌──────────────────┐
│  REST API / DB   │ ◄───► │   Historical Game App   │ ◄───► │ Offline Storage  │
│ (JSON Manifest)  │       │ (Preload & Stream Logic)│       │  (SQLite Cache)  │
└──────────────────┘       └─────────────────────────┘       └──────────────────┘
```

##### 3.1. Генерація відеоконтенту (Batch Video Generation)

Для генерації 150+ історичних відео-інтро використовується автоматизована сцена з використанням AI API:

1. **Генерація сценаріїв:** GPT-4o створює короткі історичні адаптовані сценарії (15–20 сек.) трьома мовами.
2. **Озвучення (TTS):** **ElevenLabs API** відповідає за голос диктора (нейромережевий голос з виразною емоційністю для дітей) + створення файлу сінхронізації субтитрів (.vtt).
3. **Генерація відео ряду:** **Runway Gen-3 / OpenAI Sora / Luma Dream Machine** за підказками (prompts) генерує 2-3 коротких кліпи у стильній історичній анімації.
4. **Автоматичний монтаж (Python + FFmpeg):**
   * Об'єднання відеофрагментів.
   * Накладання мовної аудіодоріжки та фонової музики.
   * Рендеринг у підсумковий формат `.mp4` (H.264, 1080p).

---

##### 3.2. Сховище та доставка відео (Storage & CDN)

* **Primary Storage:** AWS S3 або Cloudflare R2 (вибір R2 рекомендований через відсутність комісії за вихідний трафік / Egress Fees).
  * *Структура папок:* `/history/videos/v1/{lang}/module_{module_id}.mp4`
* **Content Delivery Network (CDN):** Cloudflare Stream або Fastly CDN.
  * Використання протоколу **HLS (HTTP Live Streaming)** для авто-підлаштування якості відео під швидкість інтернет-з'єднання дитини.
* **Client Caching (Кешування на пристрої):**
  * **Pre-fetching:** Додаток фоново завантажує відео-інтро для *наступного* історичного розділу, поки дитина проходить поточні 10 завдань.
  * **Offline Mode:** Усі пройдені або поточні завантажені відео зберігаються в локальному кеші смартфона/планшета.

---

##### 3.3. Структура даних гри (JSON Schema)

Всі 500+ історичних завдань та посилання на медіа зберігаються в базі даних у наступному форматі:

```json
{
  "module_id": 25,
  "theme_key": "scientific_revolution",
  "title": {
    "ua": "Наукова революція",
    "en": "Scientific Revolution",
    "pl": "Rewolucja Naukowa"
  },
  "intro_video": {
    "ua": "https://cdn.historygame.com/videos/ua/module_25.mp4",
    "en": "https://cdn.historygame.com/videos/en/module_25.mp4",
    "pl": "https://cdn.historygame.com/videos/pl/module_25.mp4"
  },
  "ui_mode": "NO_IMAGES_IN_OPTIONS",
  "tasks": [
    {
      "task_id": 241,
      "question_audio": {
        "ua": "https://cdn.historygame.com/audio/ua/q241.mp3",
        "en": "https://cdn.historygame.com/audio/en/q241.mp3"
      },
      "question_text": {
        "ua": "Хто відкрив закон всесвітнього тяжіння завдяки яблуку?",
        "en": "Who discovered the law of gravity thanks to an apple?"
      },
      "question_image": "https://cdn.historygame.com/images/newton_portrait.jpg",
      "options": [
        { "id": 1, "text": "Ісаак Ньютон", "is_correct": true },
        { "id": 2, "text": "Вольфганг Моцарт", "is_correct": false },
        { "id": 3, "text": "Христофор Колумб", "is_correct": false }
      ]
    }
  ]
}
```

---

#### 💡 4. UX/UI та Оптимізація для дитячого додатка

1. **Модульне завантаження (Dynamic Bundles):** Початкова інсталяція додатка містить лише **Розділи 1–5** (близько 60 Мб). Решта розділів завантажується за запитом у фоновому режимі, щоб не перевантажувати пам'ять пристрою.
2. **Fallback без відео:** Якщо мережа повністю відсутня або з'єднання надто повільне, гра автоматично замінює відео-інтро на красиву анімовану картку-обкладинку з аудіо-розповіддю диктора.


## 📄 docs/games/implemented/math_compare.md

> Пакет завдань: тут лише паспорт гри. Усі завдання — у `docs/games/implemented/math_compare.md`.

### 🐥 Більше, менше, дорівнює

- місце: rewrite
- галактика: math
- гра: compare
- gameId: math_compare, вік: 6–10, зірочки: 1–3
- progression: path, рівнів (steps): 100, tasksPerLevel: 10 (5 нових + 5 повторення), вікно повторення: 5 — по одному з кожного рівня (`ПРАВИЛА_ІГОР.md`, правило 1)
- механіка: UI_GRID_CHOICE, hasText: true
- мови: uk, en, pl (основна — uk)
- зображення: ні
- підказки: драбина з 3 (навідне запитання -> спосіб міркування -> підказка/майже відповідь)
- факти: ні

#### Математика
U₀ = 500, запас 20 % → U = 600; є: 630; підказок: 1890; фактів: 0; мов: 3

#### План рівнів (1–100)

| Рівні | Нових | Шкільна тема та відкриття вмісту |
| :--- | :--- | :--- |
| **1** | 10 | Числа від 0 до 10: базові знаки >, <, = |
| **2** | 6 | Числа від 10 до 20: розряд десятків та одиниць |
| **3** | 6 | Додавання і віднімання в межах 20 проти чисел (наприклад, 10 + 4 проти 15) |
| **4** | 6 | Круглі десятки до 100 (20, 50, 90) |
| **5** | 6 | Двоцифрові числа до 100 (порівняння за десятками та одиницями) |
| **6** | 6 | Введення нестрогого знака: ≥ (більше або дорівнює) у межах 100 |
| **7** | 6 | Введення нестрогого знака: ≤ (менше або дорівнює) у межах 100 |
| **8** | 6 | Порівняння арифметичних виразів на додавання в межах 100 |
| **9** | 6 | Порівняння виразів на віднімання в межах 100 |
| **10** | 6 | Порівняння двох виразів між собою в межах 100 (наприклад, 25 + 5 ___ 40 - 10) |
| **11–15** | 30 | Круглі сотні до 1 000 (100, 200... 1 000) та порівняння трицифрових чисел |
| **16–20** | 30 | Трицифрові числа: розрядний склад (сотні, десятки, одиниці) та знаки ≥, ≤ |
| **21–25** | 30 | Арифметичні вирази в межах 1 000 (додавання і віднімання круглих чисел) |
| **26–30** | 30 | Множення і ділення простих чисел проти результатів (таблиця множення) |
| **31–35** | 30 | Знайомство з термометром: від'ємні числа від -10 до 10 проти 0 |
| **36–40** | 30 | Від'ємні числа від -50 до 50: порівняння двох від'ємних чисел (чим далі від 0, тим менше) |
| **41–45** | 30 | Цілі числа від -500 до 500: порівняння додатних, нуля та від'ємних |
| **46–50** | 30 | Великі цілі числа від -10 000 до 10 000 (порівняння тисяч та розрядів) |
| **51–55** | 30 | Десяткові дроби: поняття десятих (0.1...0.9) та порівняння з цілими |
| **56–60** | 30 | Десяткові дроби (десяті) з від'ємними значеннями від -50.0 до 50.0 |
| **61–65** | 30 | Десяткові дроби: соті частки (0.01...0.99), еквівалентність нулів (0.5 проти 0.50) |
| **66–70** | 30 | Десяткові дроби: соті й тисячні від -1 000.00 до 1 000.00 |
| **71–75** | 30 | Звичайні правильні дроби з однаковими знаменниками (наприклад, 2/7 проти 5/7) |
| **76–80** | 30 | Від'ємні звичайні дроби з однаковими знаменниками (-3/8 проти -1/8) та мішані числа |
| **81–85** | 30 | Звичайні дроби з різними знаменниками: порівняння половин та одиниці (1/2 проти 3/8) |
| **86–90** | 30 | Звичайні дроби з різними знаменниками: зведення до спільного знаменника (додатні й від'ємні) |
| **91–95** | 30 | Змішані типи: звичайні дроби проти десяткових (наприклад, 1/2 проти 0.5; 3/4 проти 0.7) |
| **96–100** | 30 | Складні вирази: дроби, десяткові, від'ємні числа та порядок дій |

#### Категорії
- `small-numbers`: Числа від 0 до 20.
- `two-digit`: Числа від 20 до 100.
- `inequalities-intro`: Введення знаків ≥ та ≤.
- `three-digit`: Трицифрові числа до 1 000.
- `large-integers`: Числа від 1 000 до 10 000.
- `intro-negative`: Від'ємні числа від -50 до 50.
- `full-integers`: Цілі числа від -10 000 до 10 000.
- `decimals-tenths`: Десяткові дроби (десяті).
- `decimals-full`: Соті та тисячні від -10 000.0 до 10 000.0.
- `fractions-same`: Звичайні дроби з однаковими знаменниками.
- `fractions-diff`: Звичайні дроби з різними знаменниками.
- `mixed-advanced`: Перемішані типи (дроби проти десяткових і вирази).

---


## 📄 docs/games/implemented/аватари/README.md

### Аватари дитини — зображення і збирач

Що це й як працює в грі — `docs/architecture/child-avatar.md`.

- `raw_avatars/sheet_a.png`, `sheet_b.png`, `sheet_c.png` — три квадратні аркуші з Kling (Kling Image 4.0, image-to-image зі старих аркушів як референсів, 1:1, 2K, сітка 2×2; перегенеровано 2026-11-21 за згодою власника, бо на аркушах 21:9 волосся було обрізане краями колонок). А — дівчатка 1 2 / 3 4, Б — хлопчики 1 2 / 3 4, В — дівчатка 5 6 / хлопчики 5 6. Мультяшні діти ≈8 років по груди. Типажі (`mvp.md`): 1 — світле волосся, блакитні очі, синій; 2 — темна шкіра, кучеряве волосся (у дівчинки — два пучки), жовтий; 3 — пряме чорне волосся, м’ятний; 4 — смаглява шкіра, хвилясте каштанове, помаранчевий; 5 — руде волосся, веснянки, зелений; 6 — каштанове волосся, фіолетовий (хлопчик) / червоний (дівчинка).
- `raw_avatars/_try1_boy_01.png` — перша спроба (один хлопчик у 6 віках), відкинута власником: ріст не видно, і вікові стадії більше не потрібні.
- `prompts.json` — описи тієї спроби (не використовуються).
- `slice.py` — нарізка: клітинки 2×2 за чорними лініями посередині аркуша, фон прибирається від верхнього й бічних країв клітинки, прозорі WebP 512×512 → `game/public/assets/avatars/<boy|girl>_0<1..6>.webp` (≈444 КБ усі 12). Якщо фігура торкається верху чи боку клітинки, скрипт попереджає «hair may be cut».

```
python3.14 -m venv .venv && .venv/bin/pip install pillow   # один раз
.venv/bin/python slice.py
```

Замкнені просвіти фону всередині фігури (між косами й шиєю, між кучерями, біля хвилястого волосся) теж прибираються. Лишаються лише білки очей (смуга посередині обличчя) і білий одяг (низ фігури під шиєю) — `clear_holes` у `slice.py`.


## 📄 docs/games/implemented/арифметика/README.md

### ➕➖✖️➗🧮 Арифметика: оновлення п’яти ігор `math`

Пакет планів для `game-task-pack` (§8, крок 1): паспорт і план рівнів кожної гри. Самих завдань ще немає: за зразком змішувача кольорів їх буде згенеровано
наступним кроком, коли ви скажете «ок». Усі п’ять ігор переписуємо (`місце: rewrite`): `id`, `gameId`, `publishDate` лишаються.

#### Що змінилося проти першої версії

- **50 / 30 / 30 / 20 — це рівні**, а не завдання. Кожен рівень — 5 нових унікальних завдань + 5 бічних на повторення.
- **Бічні завдання** — повторення з попередніх п’яти рівнів, **по одному з кожного рівня**, але **не ті самі**: той самий вид, інші числа.
- **Від’ємні числа** — окремі рівні в кожній групі, з поясненням на **ліфті** (`від_ємні_числа_ліфт.md`, схема `ліфт_схема.svg`).
- Таблиці рівнів тепер **покрокові, зі справжніми прикладами** (їх порахував і незалежно перевірив скрипт), а не загальні слова.
- **Складність залежить не лише від кількості чисел, а й від самих чисел**: кожне завдання має бал (`складність_чисел.md`). `2 500 ÷ 100` = 0,8 бала, `2 586 ÷ 2` = 4,2, а `2 584 ÷ 136` = 8,4 (вище стелі, у гру не потрапляє).

#### Файли

| Файл | Що в ньому |
| --- | --- |
| `додавання.md` | паспорт, картка гри, математика, 200 рівнів (кожен: склад, 5 нових прикладів, бічний приклад), вступи трьома мовами, категорії, формат, тести |
| `віднімання.md` | те саме, 200 рівнів |
| `множення.md` | те саме, 118 рівнів |
| `ділення.md` | те саме, 118 рівнів |
| `усний_рахунок.md` | те саме, 240 рівнів: чотири дії вперемішку, потім вирази з дужками |
| `складність_чисел.md` | **модель складності**: що додає бали в кожній дії, приклади з балами, стеля, як рівні добирають завдання |
| `дошка_і_підказки.md` | спільне: екран, хибні варіанти («пастки»), підказки за видами чисел, нові сцени, озвучка чисел |
| `від_ємні_числа_ліфт.md` | ліфт: правила руху для всіх дій, масштаби, урок, підказки, дані сцени |
| `ліфт_схема.svg` | картинка-схема для `2 + (−5)` |
| `build/` | скрипт, що генерує таблиці (`node build/write.mjs`); див. «Як це перегенерувати» |

#### Підсумок за іграми

| Гра | Було рівнів | Стало | Нових завдань | Бічних | Завдань у пакі |
| --- | --- | --- | --- | --- | --- |
| ➕ Додавання | 40 | **200** | 1 000 | 1 000 | 2 000 |
| ➖ Віднімання | 40 | **200** | 1 000 | 1 000 | 2 000 |
| ✖️ Множення | 30 | **118** | 590 | 590 | 1 180 |
| ➗ Ділення | 25 | **118** | 590 | 590 | 1 180 |
| 🧮 Усний Рахунок | 60 | **240** | 1 200 | 1 200 | 2 400 |
| | 195 | **876** | 4 380 | 4 380 | **8 760** |

#### Рівні за групами

Порядок груп однаковий скрізь: цілі → цілі від’ємні → десяткові → десяткові від’ємні → дроби → дроби від’ємні → різні типи → різні типи від’ємні.

| Група | Додавання, віднімання, усний рахунок | Множення, ділення |
| --- | --- | --- |
| A. Цілі числа (до мільйона) | **50** | 30 |
| A−. Цілі від’ємні (ліфт) | 30 | 12 |
| B. Десяткові (до 4 знаків після коми) | **30** | 20 |
| B−. Десяткові від’ємні | 15 | 8 |
| C. Звичайні дроби | **30** | 20 |
| C−. Дроби від’ємні | 15 | 8 |
| D. Різні типи разом (ціле, десяткове, дріб) | **20** | 15 |
| D−. Різні типи від’ємні | 10 | 5 |
| E. Вирази: порядок дій і дужки (лише усний рахунок) | 40 | |
| **Разом** | **200** (усний рахунок 240) | **118** |

Жирним позначено ваші числа 50 / 30 / 30 / 20. Кількість від’ємних рівнів (30 / 15 / 15 / 10) я підібрав сам: приблизно половина відповідної додатної групи.

**Складність усередині групи** росте за кількістю чисел у прикладі: 2 → 3 → 4 → 5 (для множення й ділення п’ять чисел лише в цілих, у решті груп максимум 4).
Це видно в колонці **Склад** кожної таблиці. «Ціле + дробове» (ваш пункт «між тим»): ціле + десяткове лежить у групі B (`3 + 0,5`), ціле + звичайний дріб і мішані числа —
наприкінці групи C (блоки C6a, C6b); поєднання з десятковими — у групі D.

#### Рівень: 5 нових + 5 бічних

- На рівні N гра дає **5 нових** завдань (унікальних на всю гру) і **5 бічних** (повторення).
- **Бічне завдання** береться з рівнів `N−5 … N−1` і є «близнюком» нового завдання того рівня: той самий вид (кількість чисел, розряд, перехід через десяток,
  знаки), але інші числа. Бічне ніколи не збігається ні з одним новим. Приклад: нове `27 + 15` → бічне `38 + 24`.
- Для цього в пакі кожен рівень має 5 `new` і 5 `side` завдань (поле `role`). Рушій має брати нові з `new` рівня N, а повторення лише з `side` попередніх (§ «Рушій»).
- Рівень 1 нічого не повторює, тому грає свої 5 нових і 5 бічних.
- На початку нової групи (десяткові, дроби…) повторення природно виходять з кінця попередньої.

#### Складність: кількість чисел і складність самих чисел

Рівень росте двома незалежними способами:

1. **Скільки чисел у прикладі**: 2 → 3 → 4 → 5 (колонка «Склад»).
2. **Наскільки важкі самі числа**: кожне завдання має **бал складності**. Однакова кількість цифр не означає однакову складність: нулі майже безкоштовні,
   а переноси, позичання, «некруглі» цифри, різні знаменники й особливо багатоцифровий дільник коштують дорого.

| Приклад | Бали |
| --- | --- |
| `2 500 ÷ 100` | 0,8 |
| `56 ÷ 7` | 2,1 |
| `2 586 ÷ 2` | 4,2 |
| `132 ÷ 12` | 6,4 |
| `2 584 ÷ 136` (аналог `2 586 ÷ 136`, `2 539 ÷ 122`) | 8,4, вище стелі 7, **у гру не потрапляє** |
| `300 + 400` / `345 + 678` | 1,0 / 5,0 |
| `30 × 40` / `236 × 8` / `236 × 154` | 1,1 / 3,6 / 8,5 (останнє вище стелі) |

Рівні добирають завдання **за балом**: у межах блоку бал нових завдань росте від рівня до рівня, а в межах рівня п’ять завдань ідуть від легшого до важчого. Бічне завдання має
близький бал (різниця до 1,2 у перевірці) і той самий вид. Нова тема починається з легких чисел, тож бали знову падають на першому рівні нового блоку.
У кожній таблиці рівнів є колонка **Бали** (п’ять балів у порядку прикладів) і складність блоку. Повний опис моделі — `складність_чисел.md`.

Перевірено на готових таблицях: у жодному блоці середній бал не просідає більше ніж на 0,4, жодне завдання не перевищує стелю, бічні відрізняються від нових не більше ніж на 1,2 бала.

#### Межі розумного для множення й ділення

Це ті самі межі, але тепер їх не треба тримати в голові як список: їх задає стеля складності (`складність_чисел.md` §3). `236 × 154` і `3 158 341 ÷ 296` **не беремо**. Дозволено:

| Дія | Можна | Не можна |
| --- | --- | --- |
| Множення цілих | таблиця до 10×10; багатоцифрове × **одну цифру** (`236 × 8`); × 10, 100, 1 000; круглі числа (`30 × 40`, `1 500 × 2`); × 11, 12 або × круглий десяток; добуток не більший за 9 999 (з круглих до 1 000 000) | трицифрове × двоцифрове (`236 × 154`) |
| Ділення цілих | **націло**, без залишку; дільник 2–9, 10, 100, 1 000, 11, 12 або круглий десяток; ділене не довше 4 цифр (довше — лише круглі числа); завдання будується від відповіді | дільник із кількох «некруглих» цифр, залишок, ділене з мільйонами |
| Десяткові ×, ÷ | десяткове × цифру; × / ÷ 10, 100, 1 000; два числа з 1–2 знаками; ціле ÷ ціле з десятковою відповіддю (`9 ÷ 2`); у відповіді ≤ 4 знаки | довгі десяткові одне на одне |
| Дроби ×, ÷ | знаменники до 10; ціле × дріб, дріб × дріб, ціле ÷ дріб, мішані числа | великі чисельники й знаменники |

Додавання й віднімання великих чисел теж без «важких» цифр: від 10 000 до 1 000 000 кожне число має не більше двох значущих цифр (`25 000 + 40 000`),
від 1 000 до 10 000 — спершу тисячі й сотні, у кінці блоку допускаємо будь-які чотирицифрові (`3 465 + 2 876`).

#### Усний Рахунок

Гра **вперемішку**: у кожному рівні груп A–D п’ять нових завдань — по одному на `+ − × ÷` і ще одне (додаткова дія по колу). Складність кожної дії бере правила
її власної гри на пропорційному місці шляху (формула і колонка «Правила рівнів» у `усний_рахунок.md`). Числа нові, не з паків інших ігор.
Група E (40 рівнів) — вирази з кількома діями, і **дужки в ній окрема, більш складна лінійка**. Спершу порядок дій без дужок (`2 + 3 × 4`), потім дужки, які цей порядок змінюють:
`(2 + 3) × 4`, дужки при діленні (`(8 + 4) ÷ 3` і ділення **на суму в дужках** `24 ÷ (2 + 4)`), чотири числа з дужками, дужки в дужках (`((2 + 3) × 4 − 5) ÷ 5`), дужки з десятковими й дробами
і з від’ємними числами. У кожному завданні з дужками **кожна пара дужок справді міняє відповідь** (скрипт це перевіряє: без дужки вийшло б інше число), тож дужки не бувають «для краси».
Бали дужок рахуються в моделі складності (+0,6 за пару, +0,8 за змішані дії), тому дужки з'являються як складніший крок на певному рівні, а не з першого рівня групи.

#### Підказки

Механіка й тон ті самі: драбина з трьох візуальних сходинок з коротким реченням голосом («скільки чого є» → «що додаємо/забираємо» → «майже відповідь»).
Таблиці підказок за видом чисел — `дошка_і_підказки.md` §3. Потрібні **нові сцени**: розрядні стовпчики (числа понад 40), десяті й соті, площа для дробів, ліфт для від’ємних.

#### Рушій: що треба змінити

1. **Генератор → вибір із пака.** Зараз ці гри випадково генерують приклад (`generators/mentalMath.ts`). За планом крок N бере завдання рівня N з пака;
   повторення — `side`-завдання попередніх п’яти рівнів. `composeLevel`/`drawCandidates` для цього треба дорозуміти: зараз повторення беруться з тих самих завдань,
   що й нові, а нам потрібні «близнюки».
2. **Рівнів багато більше** (`steps`: 200 / 200 / 118 / 118 / 240). Це перевірити: ліміти шляху в хабі, «Мій шлях», `check:content`, час обчислення, розмір пакета.
3. **Прогрес дітей.** Усі п’ять ігор *зростають* за кількістю рівнів, тож дитину, яка вже дійшла до сходинки N, шлях не «викидає» (той самий `id`, прогрес зберігається).
   Але **вміст сходинки N зміниться**: на ній будуть інші завдання, ніж зараз (наприклад, нинішня 20-та сходинка «Додавання» стане 20-ю з нового плану). Чи це прийнятно, чи
   треба скинути прогрес цих п’яти ігор, потрібно вирішити перед імпортом. Як рушій тримає прогрес, я не перевіряв.
4. **Усний рахунок:** розставити завдання рівня так, щоб однакова дія не йшла поспіль більше двох разів.
5. **Нові сцени підказок** (§ «Підказки»).
6. Після імпорту: `npm test`, `npm run check:content`, `npm run build`, `npm run catalog`.

Код гри я не змінював. Читав лише `generators/mentalMath.ts`, `difficulty.ts`, `tasks.ts`, `config.ts`, `generators/compare.ts` і правила обох skill-ів; рушій (`useGameSession`, `recall.ts`) не читав, тому пункти 1–3 вище — висновки з документації, а не перевірені факти.

#### Відхилення від skill-а (потрібне ваше «ок»)

`game-task-pack` вимагає для кожного завдання **три підказки, написані текстом, трьома мовами**. Для 4 380 нових + 4 380 бічних завдань це було б понад
78 000 рядків арифметики. Тому я пропоную: **пак зберігає числа, знаки й рецепт, а текст підказок — це шаблони** за видом завдання (таблиці в `дошка_і_підказки.md` §3),
у які гра підставляє числа. Саме так працюють нинішні ігри (`T.mental.hint`). Вступи й шаблони підказок пишуться вручну трьома мовами один раз.

#### Що я припустив і що вирішити вам

1. **Від’ємних рівнів 30 / 15 / 15 / 10** (додавання, віднімання, усний рахунок) і 12 / 8 / 8 / 5 (множення, ділення). Скільки хочете: більше чи менше?
2. **Усього 876 рівнів** замість 195. Це в 4,5 раза більше. Якщо багато, найпростіше скоротити від’ємні групи.
3. **Бічні = «близнюки» з іншими числами** (8 760 завдань у пакі). Альтернатива: повторювати саме ті самі завдання минулих рівнів (рушій це вже вміє), тоді пак удвічі менший. Ви просили не такі самі, тож я зробив близнюків.
4. Група E (вирази й дужки, 40 рівнів) збережена й розширена; без неї було б 200 рівнів. Дужки з'являються лише з виразами з кількома діями, тобто в групі E; якщо хочете, щоб перші прості дужки були ще серед цілих чисел групи A, скажіть, і я вставлю кілька рівнів раніше.
5. **Запас 20 %** (за `game-task-pack` §2) не додавався: ваші числа вважаю остаточними.
6. **Нульова відповідь.** У прикладах з трьома й більше числами й у всіх десяткових, дробових та від’ємних групах відповідь `0` не беремо; у цілих додатних парах (`7 − 7`) вона можлива.

#### Як це перегенерувати

```bash
cd docs/games/not_implemented/арифметика/build
node write.mjs
```

`blocks.mjs` — блоки рівнів (рецепти, вступи); `lib.mjs` — генератор (точні дроби); `build.mjs` — збирання й перевірка; `write.mjs` — запис документів.
Кожне завдання перевіряється двічі: відповідь рахується точними дробами, а потім ще раз обчислюється з **тексту** прикладу, і результати мають збігтися.
У додатних групах скрипт зупиняється, якщо з’являється від’ємне число, а в десяткових — якщо знаків після коми більше чотирьох.

#### Порядок робіт

1. Ви читаєте плани й відповідаєте на питання вище.
2. Пишемо шаблони підказок і вступи трьома мовами; погоджуємо вигляд нових сцен (`columns`, `tenths`, `area`, `lift`).
3. Генеруємо паки (`math_add.md` тощо) тим самим скриптом, `game-implementation` переносить їх у гру.

#### Розмова з дитиною

Що батьки бачать у п'ятничному листі після тижня цієї гри: на кожен блок із 5 рівнів — 5 наборів по 5 речень (що вивчив/вивчила, два запитання, що зробити разом, тема) трьома мовами, зі справжніми завданнями блоку. Джерело — `talk.ts` галактики в `game/src/games/`, згенерований опис — [`math:add`](../../talk/math-add.md), [`math:sub`](../../talk/math-sub.md), [`math:mul`](../../talk/math-mul.md), [`math:div`](../../talk/math-div.md), [`math:mixed`](../../talk/math-mixed.md). Змінювати там і запускати `npm run talk` у `game/`.


## 📄 docs/games/implemented/арифметика/від_ємні_числа_ліфт.md

### 🛗 Від’ємні числа: ліфт

Один образ на всі п’ять ігор: **будинок із ліфтом**. Поверхи над землею — додатні числа, вхід — нуль, поверхи під землею
(підвал, парковка) — від’ємні. Дія — це поїздка ліфта. Схема нижче показує приклад `2 + (−5)`.

![Ліфт: 2 + (−5)](ліфт_схема.svg)

Образ вибрано, бо дитина 4–10 років знає ліфт і кнопки «вгору/вниз», а поверх із мінусом — це підвал. Ні боргів, ні бідності (правило `game-task-pack`
§3); температуру й гроші не беремо.

#### 1. Де від’ємні числа з’являються

| Гра | Перший «ліфтовий» рівень | Скільки рівнів з від’ємними |
| --- | --- | --- |
| ➕ Додавання | 51 (блок N1) | 70 з 200: цілі 30, десяткові 15, дроби 15, різні типи 10 |
| ➖ Віднімання | 51 (блок N1) | 70 з 200 |
| ✖️ Множення | 31 (блок MN1) | 33 зі 118: цілі 12, десяткові 8, дроби 8, різні типи 5 |
| ➗ Ділення | 31 (блок VN1) | 33 зі 118 |
| 🧮 Усний Рахунок | 51 | 70 із 240 у групах A…D, ще 5 у групі E (рівні 236–240: дужки з від’ємними числами) |

Перед першим таким рівнем у кожній грі показується **урок ліфта** (§6), далі на кожному новому виді — вступ із таблиці «Вступи» гри.

#### 2. Що бачить дитина

Дошка лишається тією самою (`UI_GRID_CHOICE`, 9 карток). Новий лише малюнок у «допомозі» під дошкою: сцена `lift`. Вона з’являється
**лише коли настала допомога** (як стовпчики кубиків тепер) і лишається до кінця завдання. Сам приклад вгорі пишеться як завжди: `2 + (−5) = ?`.

Сцена складається з:

1. **Шахта ліфта** — вертикальна шкала поверхів. Нульовий поверх («вхід») зелений, над ним небо (світло-блакитний фон), під ним
   ґрунт (сіро-синій). Поверхи підписані числами: `5, 4 … 1, 0, −1 … −5`. Чергуються кольори рядків для читання.
2. **Кабіна** з пасажиром (🐥; можна замінити на супутника теми) стоїть на стартовому поверсі.
3. **Стрілка поїздки**: вгору — помаранчева ▲, вниз — синя ▼. Підпис: `+3` або `−5`. На стрілці кружечки-лічильники 1, 2, 3 …,
   по одному на поверх.
4. **Місце відповіді**: пунктирна кабіна з `?` на поверсі, де ліфт зупиниться. Це **не** підказка відповіді: пунктир з’являється лише на 3-й сходинці.
5. **Колір не єдиний носій змісту**: напрям завжди дублюється значком ▲/▼ і словами «вгору»/«вниз» (доступність).

Місць на екрані телефону без прокрутки: шахта до 11 поверхів видно повністю; більше — шкала збільшується/зсувається (§5).

#### 3. Правила руху

Усі випадки — це поїздка стрілкою. «Мінус перед числом» — напрям вниз; «мінус-дія» — те, що ми робимо з поїздкою.

| Приклад | Образ | Що робить сцена | Голос (uk) |
| --- | --- | --- | --- |
| `3 + 2` | додати додатне | ліфт на 3, їде ▲ на 2 | «Ліфт на третьому поверсі. Їдемо вгору на два.» |
| `3 + (−2)` | додати від’ємне | ліфт на 3, їде ▼ на 2 | «Додати мінус два — це поїхати вниз на два.» |
| `3 − 2` | відняти додатне | ліфт на 3, їде ▼ на 2 | «Відняти два — це поїхати вниз на два.» |
| `3 − (−2)` | відняти від’ємне | показується стрілка ▼ на 2, потім **розвертається** на ▲ (анімація 400 мс) | «Забрати спуск на два — це піднятися на два.» |
| `−3 + 5` | старт під землею | ліфт на −3, їде ▲ на 5, **перетинає нуль** | «Піднімаємося з підвалу. Проїжджаємо вхід і їдемо далі.» |
| `2 + (−5)` | перетин нуля вниз | ліфт на 2, їде ▼ на 5, перетинає нуль | «Спускаємося: вхід, мінус один, мінус два, мінус три.» |
| `−3 + (−4)` | два спуски | ліфт на −3, їде ▼ на 4 | «Ще чотири вниз від мінус трьох.» |
| `3 − 5` | відняти більше | ліфт на 3, їде ▼ на 5, перетинає нуль | «Три мінус п’ять: з’їжджаємо за вхід, у підвал.» |

**Перетин нуля** помітний: при проїзді повз поверх 0 кабіна коротко «дзенькає» (звук `ding` на вході), вхід підсвічується. Це головний момент уроку:
дитина бачить, що число змінило знак.

**Лічба поверхів:** кружечки на стрілці світяться по одному, а голос називає поверх, повз який їдемо (`1, 0, мінус один…`). Темп
~450 мс на поверх; при `reduce motion` — лише результат і стрілка без анімації.

#### 4. Множення й ділення

Тут образ інший, але в тому самому ліфті: **поїздки однакової довжини**.

| Приклад | Образ | Сцена |
| --- | --- | --- |
| `4 × 3` | чотири поїздки по три поверхи вгору | чотири ▲ стрілки по 3, одна за одною; результат 12 |
| `4 × (−3)` | чотири поїздки по три поверхи **вниз** | чотири ▼ стрілки; результат −12 |
| `(−4) × 3` | від перестановки множників добуток не змінюється: `(−4) × 3 = 3 × (−4)`, тобто три поїздки по чотири поверхи вниз | сцена спершу міняє множники місцями, потім усе як у попередньому рядку; результат −12 |
| `(−4) × (−3)` | **перемотка**: запис «чотири поїздки по 3 вниз» програється назад, ліфт їде вгору | чотири ▼ стрілки відтворюються з анімацією зворотної перемотки (значок ⏪), результат +12 |
| `12 ÷ 3` | 12 поверхів ділимо на 3 однакові поїздки | шлях ▲ 12 розрізається на 3 рівні частини по 4 |
| `(−12) ÷ 3` | 12 поверхів вниз за 3 однакові поїздки → по 4 вниз | розрізається ▼ шлях; результат −4 |
| `(−12) ÷ (−3)` | **скільки** спусків по 3 поміщається в 12 вниз? | ▼ шлях 12 накривається ▼ відрізками по 3; результат +4 |
| `12 ÷ (−3)` | шлях 12 вгору накривається поїздками по 3 вниз, програними у **перемотці** (⏪); таких поїздок −4 | ▲ шлях 12 накривається перемотаними ▼ відрізками; результат −4 |

Правило знаків не вимовляється як голе правило («мінус на мінус дає плюс») до другого блоку (MN2, VN2). Спершу дитина бачить картинку,
потім вступ називає правило словами: «Мінус на мінус: перемотай запис назад — ліфт, що їхав униз, їде вгору».

#### 5. Масштаби

| Діапазон | Що малює сцена |
| --- | --- |
| −10…10 | Усі 21 поверхи; кабіна рухається по одному поверху. |
| −100…100 | Шахта «стислива»: поверхи позначені через **десять** (`−100, −90 … 0 … 90, 100`), між ними короткі поділки. Вступ: «Поверхи тепер рахуємо десятками». |
| від −1 000…1 000 до −10 000…10 000 | Поверхи через 100/1 000. Образ той самий, на стіні підписано масштаб `1 поверх = 100`. |
| до ±1 000 000 | **Інший вигляд, та сама шкала**: праворуч гора (над землею), ліворуч океан (під водою); висота над морем / глибина (`1 клітинка = 100 000`). Вступ: «Ліфт замінила гора і глибина океану». |
| десяткові (−5…5 із комою) | Між сусідніми поверхами лупа: «збільшуємо шматок між 0 і 1» з поділками по 0,1; для сотих — ще раз збільшуємо. |
| дроби | Поверх розбитий на 2, 3, 4 … рівні частини (кабіна їде «по півповерха»); дріб — на смужці поруч (`strips`). |
| мішані числа | Ціла частина — повні поверхи, дрібна — частина наступного поверху. |

Для груп C−, D− стрілка поїздки підписана дробом, десятковим числом або обома разом (`−1/2` або `−0,5`), залежно від завдання.

#### 6. Урок ліфта (перед першим від’ємним рівнем)

`lesson` — вже наявна в грі структура (як «порядок дій» в Усному рахунку). Тут три кроки по 3–5 секунд з голосом, потім міні-завдання «натисни поверх −2».

| Крок | Що відбувається | uk | en | pl |
| --- | --- | --- | --- | --- |
| 1 | Будинок, кабіна їде з 0 на 3 | Це ліфт. Нуль — це вхід. Угору поверхи 1, 2, 3. | This is an elevator. Zero is the entrance. Going up: floors 1, 2, 3. | To winda. Zero to wejście. W górę są piętra 1, 2, 3. |
| 2 | Кабіна їде вниз, шахта продовжується під землю | А ось поверхи під землею. Їх називають із мінусом: мінус один, мінус два. | And here are floors under the ground. They have a minus: minus one, minus two. | A oto piętra pod ziemią. Mają minus: minus jeden, minus dwa. |
| 3 | Кабіна їде з 2 вниз на 3 | Їдемо вниз — число стає меншим. Вийшло мінус один! | Going down makes the number smaller. We get minus one! | Jedziemy w dół, liczba robi się mniejsza. Wyszło minus jeden! |
| 4 | Міні-завдання | Торкнись поверху мінус два. | Tap floor minus two. | Dotknij piętra minus dwa. |

Для множення й ділення перед першим від’ємним рівнем урок коротший: лише кроки 1–3, а правило поїздок («чотири поїздки по три поверхи вниз») подає вступ MN1/VN1.

#### 7. Підказки для від’ємних (драбина з 3)

**Ліфт — лише коли відповідь від’ємна** (власник, 2026-11-21): `3 − 8 = −5`, `−6 + 2 = −4`, `2 + (−5) = −3`. Якщо від’ємне
число є, а відповідь нуль чи більша (`−5 + 8 = 3`), — числова пряма (`line`): точка на −5, дуга-стрибок «+8»
вправо (більше) чи вліво (менше), нуль зелений, «?» там, де стрибок закінчився; сходинки — «Почнімо з числа −5.» → «Додати 8:
крокуємо вгору на 8.» → «Перейдемо через нуль і зупинимося вище нуля.» (`hints.walk` у `math.json`). Довгий рядок без
від’ємної відповіді (`43 + 3 + 3`) — камінці (`chain`), не ліфт.

На ліфті кожна поїздка підписана числом («+3», «−8») біля стрілки, а кожен поверх, де кабіна зупиняється, — пронумерований
(окрім останнього: це відповідь). Сходинки — драбина (`ПРАВИЛА_ІГОР.md` §4): кожна помилка відкриває наступну, і лише третя
прибирає картки: лишається 4 з 9.

Тексти — шаблони з числами (uk).

##### Додавання і віднімання, цілі (та десяткові/дробові: ті самі слова)

| Шаблон | 1 `look` · `lift:start` | 2 `tool` · `lift:move` | 3 `ghost` · `ghost:answer` + `pulse:<id>` |
| --- | --- | --- | --- |
| `nc` (не через нуль, +) | «Ліфт стоїть на поверсі {a}.» | «Їдемо {вгору/вниз} на {b}.» | «Зупинка — на поверсі між {x} і {y}.» (звужує, не називає) |
| `cr` (через нуль, +) | «Ліфт стоїть на поверсі {a}.» | «Їдемо {вгору/вниз} на {b}. Проїдемо вхід — нуль.» | «Після входу лишилося ще {rest} поверхів.» |
| `bn` (два від’ємні) | «Спочатку ліфт на {a}: це під землею.» | «Додати від’ємне — їхати вниз ще на {|b|}.» | «Ще глибше, ніж {a}.» |
| `pp` (віднімання більшого) | «Ліфт на {a}.» | «Забираємо {b}: їдемо вниз на {b}. Нуль вже позаду.» | «Після входу лишилося {rest} вниз.» |
| `np` (від’ємне мінус додатне) | «Ліфт під землею, на {a}.» | «Віднімаємо {b}: їдемо вниз.» | «Ще на {b} глибше.» |
| `pn` (мінус від’ємне) | «Ліфт на {a}. Нам треба забрати спуск на {|b|}.» | «Забрати спуск — це їхати **вгору**. Стрілка розвертається.» | «Підіймаємося на {|b|}.» |
| `nn` (від’ємне мінус від’ємне) | «Ліфт на {a}, під землею. Забираємо спуск на {|b|}.» | «Забрати спуск — вгору на {|b|}.» | «Це ближче до входу, ніж {a}.» |

##### Множення і ділення

| Шаблон | 1 | 2 | 3 |
| --- | --- | --- | --- |
| `np`/`pn` (мінус×плюс) | «Ось одна поїздка: {|a|} поверхів вниз.» | «Робимо {|b|} таких поїздок.» | «Усього вийшло вниз: {|r|} поверхів.» |
| `nn` (мінус×мінус) | «Спершу запис: {|b|} поїздок по {|a|} вниз.» | «Тепер перемотаємо запис назад: усе навпаки.» | «Ліфт їде вгору на {r}.» |
| ділення, мінус | «Весь шлях — {|a|} поверхів {вгору/вниз}.» | «Ділимо шлях на {|b|} однакові поїздки.» | «Кожна поїздка — по {|r|}.» |

`{rest}` підказки 3 ніколи не дорівнює самій відповіді (у «ghost» кабіна лише частково видна: контур у діапазоні двох поверхів, одна з яких правильна).
Дитина ще торкається картки сама.

#### 8. Дані сцени

```json
{
  "scene": "lift",
  "start": "2",
  "moves": [{ "by": "−5", "arrow": "down", "flip": false }],
  "scale": 1,
  "skin": "building",
  "mark": { "answer": "−3" }
}
```

- `start`, `by` і `answer` — числа як у завданні (цілі, десяткові, дроби); `scale` — ціна поверху (1, 10, 100, …); `skin` — `building` | `sea` (гора й океан) | `zoom` (лупа для десяткових/дробів).
- `flip: true` — стрілка «відняти від’ємне» (спершу ▼, потім розвертається).
- Для множення й ділення: `"moves": [{"by":"−3","times":4}]`, `"rewind": true` для `(−4) × (−3)`.
- `mark.answer` показується тільки на 3-й сходинці (`ghost`).

Сцена будується з самого завдання — окремих даних у паку не зберігаємо.

#### 9. Звук і доступність

- Підйом: звук із висхідною висотою, спуск: низхідною; кожен поверх — легке «тік»; перетин нуля — `ding`.
- Озвучка читає поверхи словами («мінус два»), див. `дошка_і_підказки.md` §5.
- Режим `reduce motion`: без анімації, показується лише стрілка і початковий/кінцевий поверх.
- Контраст стрілок і поверхів не менше 4.5:1; ▲/▼ дублюють колір.

#### 10. Що перевірити тестом

- для кожного завдання, де є від’ємні числа, `scene` будується без помилки і її кінцевий поверх дорівнює правильній відповіді;
- перетин нуля позначається рівно тоді, коли знак проміжного результату змінюється;
- `flip` увімкнено лише для `pn`/`nn`; `rewind` — лише для `nn` у множенні/діленні;
- межі шахти охоплюють і старт, і відповідь (жодне число не виходить за екран);
- `reduce motion`: сцена без анімацій дає ті самі кінцеві стани.


## 📄 docs/games/implemented/арифметика/віднімання.md

### ➖ Віднімання — паспорт і план рівнів

> Перший крок `game-task-pack` (§8): паспорт і план рівнів. Завдань ще не згенеровано. Таблиці й приклади нижче
> порахував скрипт, тож вони точні. Інші файли папки: `README.md` (загальне), `дошка_і_підказки.md`, `від_ємні_числа_ліфт.md`.

- місце: rewrite (замінити вміст наявної гри `math:sub`; `id`, `gameId` і `publishDate` лишаються)
- галактика: math
- гра: sub
- gameId: math_sub, вік: 4–10, зірочки: 1–3
- progression: path, рівнів (steps): 200 (було 40), tasksPerLevel: 10 (5 нових + 5 бічних на повторення), вікно повторення: 5 — по одному з кожного рівня (`ПРАВИЛА_ІГОР.md`, правило 1)
- механіка: UI_GRID_CHOICE (9 варіантів, 3×3), без змін, hasText: true
- мови: uk, en, pl (основна — uk)
- зображення: ні (усе малюється кодом: стовпчики, ліфт, смужки)
- підказки: драбина з 3 візуальних сходинок + коротка фраза; сходинки за видом чисел — у `дошка_і_підказки.md`, ліфт для від’ємних — у `від_ємні_числа_ліфт.md`
- факти: ні

#### Картка гри (`config` / `cards`)

| | uk | en | pl |
| --- | --- | --- | --- |
| label | Віднімання | Subtraction | Odejmowanie |
| blurb | Забирай потрошку: від малих чисел до мільйона, числа з комою, дроби й числа нижче нуля — на ліфті | Take away bit by bit: from small numbers to a million, decimals, fractions and numbers below zero — on an elevator | Odejmuj po trochu: od małych liczb do miliona, liczby z przecinkiem, ułamki i liczby poniżej zera — w windzie |
| intro | Забираємо потрошку! Було п’ять, забрали два: скільки лишилося? | Take away a little at a time! There were five, two were taken: how many are left? | Zabieramy po trochu! Było pięć, zabrano dwa: ile zostało? |

#### Математика

| Група | Рівні | Рівнів | Нових (×5) | Бічних (×5) | Складність нових, бали |
| --- | --- | --- | --- | --- | --- |
| A. Цілі числа | 1–50 | 50 | 250 | 250 | 1,0–13,0 (середня 4,3) |
| A−. Цілі числа: від’ємні (ліфт) | 51–80 | 30 | 150 | 150 | 1,6–12,6 (середня 5,5) |
| B. Десяткові числа | 81–110 | 30 | 150 | 150 | 1,2–16,0 (середня 6,7) |
| B−. Десяткові числа: від’ємні | 111–125 | 15 | 75 | 75 | 2,3–16,0 (середня 8,2) |
| C. Звичайні дроби | 126–155 | 30 | 150 | 150 | 1,5–11,8 (середня 5,3) |
| C−. Звичайні дроби: від’ємні | 156–170 | 15 | 75 | 75 | 2,4–11,0 (середня 6,5) |
| D. Різні типи разом | 171–190 | 20 | 100 | 100 | 2,4–12,9 (середня 7,5) |
| D−. Різні типи: від’ємні | 191–200 | 10 | 50 | 50 | 3,0–13,0 (середня 8,7) |
| **Разом** | 1–200 | **200** | **1000** | **1000** | 1,0–16,0 (середня 6,0) |

У пакі 2000 завдань (1000 нових + 1000 бічних). Підказок у грі 6000 (по 3 на кожне), але їхній текст не пишеться
окремо для кожного завдання: це шаблони за видом чисел, у які підставляються числа (`дошка_і_підказки.md` §3). Тож письмового тексту
потрібно лише на шаблони та вступи, а не 18000 рядків.

#### Як складається рівень

Рівень гри — це **10 завдань: 5 нових + 5 на повторення**.

- **5 нових** — унікальні, їх немає в жодному іншому рівні гри (`key` не повторюється в усій грі).
- **5 бічних** — повторення вивченого з попередніх п’яти рівнів (`step − 5 … step − 1`) — **по одному з кожного рівня**, а не кілька з одного. Бічне завдання — **не те саме**,
  що було в тому рівні: той самий вид (кількість чисел, розряд, переходи, знаки), але **інші числа**. У пакі кожне
  нове завдання має бічного «близнюка» (`role: "side"`) з тим самим `category`. Бічне ніколи не збігається ні з одним новим (`key` інший).
- На початку нової групи (десяткові, дроби…) повторення природно беруться з кінця попередньої групи.
- Рівень 1 нічого не повторює, тому грає свої 5 нових і 5 бічних.
- Складність залежить лише від номера рівня і складається з двох речей: **скільки чисел** у прикладі (2 → 3 → 4 → 5) і **наскільки важкі самі числа**.
  Друге рахується в балах (`складність_чисел.md`): `2 500 ÷ 100` — це 0,8 бала, а `2 586 ÷ 2` — 4,2, хоча цифр однаково. Усередині блоку бали нових завдань ростуть від рівня до рівня,
  а в межах одного рівня п’ять завдань розставлені від легшого до важчого. Бічне завдання має той самий вид і близький бал, що й його нове.

Приклади в таблицях нижче — **справжні**, їх порахував скрипт (`build/`), відповіді перевірені другим, незалежним обчисленням.
Остаточні числа пакета будуть згенеровані тим самим скриптом, із тим самим рецептом рівня.

#### План рівнів

Колонка **Склад** — скільки чисел у прикладі: `2:3, 3:2` означає «3 завдання з двох чисел і 2 з трьох».

##### A. Цілі числа


###### A1. Числа до 10 (рівні 1–5)

числа 1…9, результат не більший за 10; від двох до чотирьох чисел. Категорія: `int-10`.

Складність блоку: 1,0–4,7 (середня 2,6).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 1 | 2:5 | 1,0 · 1,0 · 1,0 · 1,0 · 1,0 | 2 − 1 = 1; 4 − 1 = 3; 4 − 4 = 0; 5 − 5 = 0; 6 − 4 = 2 | 8 − 3 = 5 |
| 2 | 2:1, 3:4 | 1,0 · 2,1 · 2,1 · 2,1 · 2,1 | 4 − 3 = 1; 7 − 2 − 4 = 1; 8 − 1 − 6 = 1; 8 − 4 − 2 = 2; 9 − 1 − 1 = 7 | 9 − 1 = 8 |
| 3 | 3:5 | 2,1 · 2,1 · 2,1 · 2,1 · 2,1 | 8 − 3 − 1 = 4; 8 − 4 − 1 = 3; 8 − 6 − 1 = 1; 9 − 2 − 5 = 2; 9 − 3 − 4 = 2 | 9 − 6 − 2 = 1 |
| 4 | 3:3, 4:2 | 2,1 · 2,1 · 2,1 · 4,7 · 4,7 | 9 − 1 − 3 = 5; 9 − 4 − 1 = 4; 9 − 4 − 3 = 2; 10 − 1 − 4 − 2 = 3; 10 − 2 − 3 − 1 = 4 | 9 − 2 − 6 = 1 |
| 5 | 4:5 | 4,7 · 4,7 · 4,7 · 4,7 · 4,7 | 10 − 1 − 2 − 1 = 6; 10 − 2 − 2 − 1 = 5; 10 − 2 − 5 − 1 = 2; 10 − 4 − 2 − 1 = 3; 10 − 5 − 1 − 3 = 1 | 10 − 2 − 1 − 4 = 3 |

###### A2. 11–20 без переходу через десяток (рівні 6–7)

десяток + одиниці: 12 + 5, 18 − 3. Категорія: `int-20`.

Складність блоку: 1,5–1,5 (середня 1,5).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 6 | 2:5 | 1,5 · 1,5 · 1,5 · 1,5 · 1,5 | 11 − 10 = 1; 12 − 12 = 0; 13 − 11 = 2; 15 − 10 = 5; 15 − 2 = 13 | 18 − 5 = 13 |
| 7 | 2:5 | 1,5 · 1,5 · 1,5 · 1,5 · 1,5 | 18 − 17 = 1; 18 − 8 = 10; 19 − 12 = 7; 19 − 18 = 1; 19 − 8 = 11 | 13 − 2 = 11 |

###### A3. 11–20 із переходом через десяток (рівні 8–9)

одиниці виходять за 9: 8 + 7, 15 − 8. Категорія: `int-carry`.

Складність блоку: 2,5–2,5 (середня 2,5).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 8 | 2:5 | 2,5 · 2,5 · 2,5 · 2,5 · 2,5 | 11 − 2 = 9; 11 − 5 = 6; 11 − 8 = 3; 12 − 6 = 6; 12 − 5 = 7 | 16 − 7 = 9 |
| 9 | 2:5 | 2,5 · 2,5 · 2,5 · 2,5 · 2,5 | 15 − 9 = 6; 17 − 9 = 8; 20 − 3 = 17; 20 − 6 = 14; 20 − 8 = 12 | 20 − 5 = 15 |

###### A4. Круглі десятки (рівні 10–11)

числа 10…90 з однією значущою цифрою, результат до 100. Категорія: `int-100`.

Складність блоку: 1,0–2,8 (середня 1,5).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 10 | 2:5 | 1,0 · 1,0 · 1,0 · 1,0 · 1,0 | 30 − 10 = 20; 20 − 20 = 0; 40 − 30 = 10; 50 − 40 = 10; 60 − 30 = 30 | 90 − 90 = 0 |
| 11 | 2:5 | 1,0 · 1,0 · 2,8 · 2,8 · 2,8 | 90 − 30 = 60; 90 − 80 = 10; 100 − 20 = 80; 100 − 40 = 60; 100 − 70 = 30 | 50 − 50 = 0 |

###### A5. 10–100 без переходу (рівні 12–15)

десятки до десятків, одиниці до одиниць; два-три числа. Категорія: `int-100`.

Складність блоку: 1,0–3,1 (середня 2,4).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 12 | 2:5 | 1,0 · 1,5 · 1,5 · 1,5 · 1,5 | 90 − 70 = 20; 29 − 29 = 0; 36 − 4 = 32; 46 − 35 = 11; 53 − 40 = 13 | 29 − 4 = 25 |
| 13 | 2:4, 3:1 | 1,5 · 1,5 · 1,5 · 1,5 · 3,1 | 43 − 3 = 40; 51 − 1 = 50; 58 − 6 = 52; 64 − 1 = 63; 75 − 42 − 1 = 32 | 39 − 4 = 35 |
| 14 | 3:5 | 3,1 · 3,1 · 3,1 · 3,1 · 3,1 | 68 − 23 − 3 = 42; 76 − 2 − 1 = 73; 83 − 2 − 40 = 41; 83 − 10 − 3 = 70; 89 − 2 − 26 = 61 | 46 − 4 − 1 = 41 |
| 15 | 3:5 | 3,1 · 3,1 · 3,1 · 3,1 · 3,1 | 86 − 4 − 2 = 80; 88 − 6 − 50 = 32; 94 − 42 − 1 = 51; 98 − 1 − 3 = 94; 99 − 1 − 41 = 57 | 24 − 2 − 1 = 21 |

###### A6. 10–100 із переходом через десяток (рівні 16–20)

у розряді одиниць виходить більше 9; два-три числа. Категорія: `int-carry`.

Складність блоку: 2,5–5,1 (середня 3,5).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 16 | 2:5 | 2,5 · 2,5 · 2,5 · 2,5 · 2,5 | 22 − 6 = 16; 27 − 9 = 18; 33 − 9 = 24; 41 − 7 = 34; 44 − 9 = 35 | 42 − 9 = 33 |
| 17 | 2:5 | 2,5 · 2,5 · 2,5 · 2,5 · 2,5 | 40 − 8 = 32; 42 − 7 = 35; 51 − 2 = 49; 53 − 6 = 47; 61 − 6 = 55 | 34 − 7 = 27 |
| 18 | 2:2, 3:3 | 2,5 · 2,5 · 4,1 · 4,1 · 4,1 | 50 − 8 = 42; 54 − 17 = 37; 76 − 4 − 39 = 33; 85 − 65 − 4 = 16; 90 − 3 − 4 = 83 | 70 − 69 = 1 |
| 19 | 3:5 | 4,1 · 4,1 · 4,1 · 4,1 · 4,1 | 76 − 9 − 5 = 62; 85 − 4 − 72 = 9; 89 − 17 − 7 = 65; 98 − 4 − 67 = 27; 98 − 73 − 8 = 17 | 86 − 9 − 3 = 74 |
| 20 | 3:5 | 4,1 · 4,1 · 5,1 · 5,1 · 5,1 | 92 − 2 − 5 = 85; 97 − 6 − 3 = 88; 53 − 7 − 7 = 39; 80 − 9 − 44 = 27; 95 − 18 − 8 = 69 | 88 − 58 − 22 = 8 |

###### A7. 10–100: три-п’ять чисел (рівні 21–23)

довгий ланцюжок у межах 100. Категорія: `int-chain`.

Складність блоку: 3,1–9,3 (середня 6,3).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 21 | 3:5 | 3,1 · 3,1 · 4,1 · 4,1 · 4,1 | 47 − 3 − 4 = 40; 77 − 5 − 2 = 70; 26 − 5 − 7 = 14; 32 − 4 − 2 = 26; 42 − 7 − 33 = 2 | 58 − 32 − 6 = 20 |
| 22 | 4:5 | 5,7 · 5,7 · 6,7 · 6,7 · 6,7 | 94 − 14 − 3 − 2 = 75; 99 − 8 − 3 − 8 = 80; 40 − 8 − 2 − 29 = 1; 54 − 3 − 9 − 28 = 14; 64 − 4 − 25 − 7 = 28 | 99 − 4 − 5 − 6 = 84 |
| 23 | 5:5 | 8,3 · 8,3 · 9,3 · 9,3 · 9,3 | 94 − 43 − 38 − 2 − 3 = 8; 96 − 7 − 7 − 5 − 22 = 55; 64 − 6 − 7 − 9 − 8 = 34; 73 − 8 − 7 − 16 − 3 = 39; 83 − 8 − 8 − 9 − 35 = 23 | 99 − 3 − 5 − 45 − 8 = 38 |

###### A8. Сотні: круглі й майже круглі (рівні 24–26)

числа 100…900 не більш як з двома значущими цифрами: 300 + 400, 250 + 130. Категорія: `int-1000`.

Складність блоку: 1,3–4,6 (середня 2,4).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 24 | 2:5 | 1,3 · 1,8 · 1,8 · 1,8 · 1,8 | 400 − 300 = 100; 340 − 210 = 130; 590 − 280 = 310; 680 − 440 = 240; 770 − 200 = 570 | 400 − 400 = 0 |
| 25 | 2:5 | 1,8 · 1,8 · 1,8 · 2,8 · 2,8 | 850 − 210 = 640; 880 − 570 = 310; 950 − 420 = 530; 200 − 190 = 10; 440 − 260 = 180 | 840 − 310 = 530 |
| 26 | 2:5 | 2,8 · 2,8 · 2,8 · 2,8 · 4,6 | 530 − 360 = 170; 740 − 170 = 570; 830 − 680 = 150; 850 − 670 = 180; 1 000 − 820 = 180 | 770 − 690 = 80 |

###### A9. 100–1 000 без переходу (рівні 27–30)

трицифрові числа, два-три числа. Категорія: `int-1000`.

Складність блоку: 1,8–4,4 (середня 3,4).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 27 | 2:5 | 1,8 · 1,8 · 2,3 · 2,3 · 2,3 | 106 − 1 = 105; 606 − 6 = 600; 258 − 35 = 223; 338 − 7 = 331; 427 − 1 = 426 | 406 − 3 = 403 |
| 28 | 2:4, 3:1 | 2,3 · 2,3 · 2,3 · 2,3 · 4,4 | 312 − 2 = 310; 375 − 2 = 373; 457 − 52 = 405; 527 − 515 = 12; 599 − 11 − 364 = 224 | 534 − 3 = 531 |
| 29 | 3:5 | 4,4 · 4,4 · 4,4 · 4,4 · 4,4 | 479 − 7 − 2 = 470; 558 − 10 − 46 = 502; 679 − 2 − 73 = 604; 697 − 5 − 70 = 622; 789 − 71 − 2 = 716 | 515 − 1 − 4 = 510 |
| 30 | 3:5 | 4,4 · 4,4 · 4,4 · 4,4 · 4,4 | 699 − 35 − 3 = 661; 785 − 2 − 121 = 662; 885 − 404 − 1 = 480; 972 − 441 − 10 = 521; 989 − 5 − 4 = 980 | 442 − 1 − 20 = 421 |

###### A10. 100–1 000 із переходом (рівні 31–34)

перехід через десяток і/або сотню; два-чотири числа. Категорія: `int-carry`.

Складність блоку: 3,3–11,5 (середня 6,5).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 31 | 2:5 | 3,3 · 3,3 · 3,3 · 3,3 · 3,3 | 110 − 8 = 102; 124 − 71 = 53; 292 − 6 = 286; 420 − 4 = 416; 544 − 60 = 484 | 673 − 9 = 664 |
| 32 | 3:5 | 5,4 · 5,4 · 5,4 · 6,4 · 6,4 | 518 − 54 − 2 = 462; 787 − 9 − 4 = 774; 965 − 72 − 310 = 583; 150 − 1 − 99 = 50; 264 − 8 − 18 = 238 | 549 − 2 − 8 = 539 |
| 33 | 3:4, 4:1 | 5,9 · 6,4 · 6,4 · 6,4 · 9,5 | 672 − 629 − 6 = 37; 329 − 6 − 175 = 148; 521 − 80 − 8 = 433; 735 − 63 − 3 = 669; 706 − 487 − 6 − 4 = 209 | 144 − 44 − 8 = 92 |
| 34 | 4:5 | 9,5 · 9,5 · 9,5 · 10,5 · 11,5 | 413 − 92 − 141 − 72 = 108; 551 − 4 − 247 − 36 = 264; 765 − 8 − 496 − 52 = 209; 330 − 4 − 85 − 84 = 157; 624 − 199 − 75 − 277 = 73 | 935 − 9 − 78 − 5 = 843 |

###### A11. Тисячі й сотні (рівні 35–37)

числа до 10 000 не більш як з двома значущими цифрами: 2 500 + 1 300. Категорія: `int-10000`.

Складність блоку: 1,6–4,9 (середня 2,5).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 35 | 2:5 | 1,6 · 2,1 · 2,1 · 2,1 · 2,1 | 8 000 − 3 000 = 5 000; 3 200 − 2 200 = 1 000; 4 900 − 2 200 = 2 700; 6 500 − 6 400 = 100; 6 900 − 6 000 = 900 | 7 300 − 6 100 = 1 200 |
| 36 | 2:5 | 2,1 · 2,1 · 2,1 · 2,1 · 2,1 | 6 900 − 4 000 = 2 900; 7 700 − 7 700 = 0; 8 900 − 7 400 = 1 500; 9 700 − 7 600 = 2 100; 9 800 − 2 200 = 7 600 | 9 500 − 8 400 = 1 100 |
| 37 | 2:5 | 3,1 · 3,1 · 3,1 · 3,1 · 4,9 | 5 300 − 3 400 = 1 900; 7 100 − 1 700 = 5 400; 7 700 − 2 800 = 4 900; 8 600 − 7 900 = 700; 10 000 − 6 700 = 3 300 | 7 000 − 3 800 = 3 200 |

###### A12. 1 000–10 000: три значущі цифри (рівні 38–40)

3 450 + 200, 1 250 + 2 300 + 400; два-три числа. Категорія: `int-10000`.

Складність блоку: 2,6–10,7 (середня 6,8).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 38 | 2:5 | 2,6 · 2,6 · 3,6 · 3,6 · 4,1 | 1 150 − 130 = 1 020; 6 870 − 1 640 = 5 230; 4 270 − 3 800 = 470; 7 340 − 6 910 = 430; 3 690 − 402 = 3 288 | 6 750 − 3 530 = 3 220 |
| 39 | 2:2, 3:3 | 4,1 · 4,6 · 8,7 · 8,7 · 9,2 | 7 910 − 906 = 7 004; 7 310 − 4 770 = 2 540; 5 020 − 264 − 243 = 4 513; 7 730 − 861 − 2 550 = 4 319; 1 830 − 470 − 799 = 561 | 1 370 − 314 = 1 056 |
| 40 | 3:5 | 9,2 · 9,7 · 9,7 · 10,2 · 10,7 | 7 170 − 1 980 − 878 = 4 312; 4 830 − 896 − 483 = 3 451; 6 740 − 557 − 536 = 5 647; 6 130 − 3 550 − 787 = 1 793; 9 360 − 758 − 758 = 7 844 | 7 710 − 4 990 − 382 = 2 338 |

###### A13. 1 000–10 000: будь-які числа (рівні 41–43)

чотирицифрові числа без обмежень, два-чотири числа. Категорія: `int-10000`.

Складність блоку: 2,6–11,8 (середня 7,8).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 41 | 2:5 | 2,6 · 3,1 · 3,1 · 4,1 · 4,1 | 6 970 − 1 230 = 5 740; 4 987 − 3 776 = 1 211; 8 988 − 8 524 = 464; 2 345 − 127 = 2 218; 5 950 − 145 = 5 805 | 9 620 − 200 = 9 420 |
| 42 | 3:5 | 7,7 · 8,7 · 8,7 · 8,7 · 8,7 | 9 943 − 455 − 4 336 = 5 152; 3 502 − 377 − 710 = 2 415; 5 746 − 469 − 1 743 = 3 534; 7 703 − 136 − 4 667 = 2 900; 7 920 − 172 − 7 088 = 660 | 9 787 − 266 − 7 444 = 2 077 |
| 43 | 4:5 | 11,3 · 11,3 · 11,3 · 11,8 · 11,8 | 8 569 − 505 − 224 − 1 597 = 6 243; 8 945 − 364 − 2 061 − 136 = 6 384; 9 742 − 4 321 − 2 367 − 212 = 2 842; 5 787 − 258 − 4 524 − 606 = 399; 9 831 − 228 − 3 894 − 5 209 = 500 | 4 069 − 2 941 − 327 − 407 = 394 |

###### A14. 10 000–1 000 000: круглі (рівні 44–46)

числа до мільйона не більш як з двома значущими цифрами: 25 000 + 40 000. Категорія: `int-big`.

Складність блоку: 2,4–5,2 (середня 3,7).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 44 | 2:5 | 2,4 · 2,4 · 2,4 · 2,7 · 2,7 | 46 000 − 40 000 = 6 000; 66 000 − 65 000 = 1 000; 84 000 − 14 000 = 70 000; 640 000 − 630 000 = 10 000; 950 000 − 400 000 = 550 000 | 86 000 − 40 000 = 46 000 |
| 45 | 2:5 | 3,4 · 3,4 · 3,7 · 3,7 · 4,2 | 52 000 − 34 000 = 18 000; 82 000 − 45 000 = 37 000; 910 000 − 860 000 = 50 000; 980 000 − 290 000 = 690 000; 790 000 − 83 000 = 707 000 | 74 000 − 45 000 = 29 000 |
| 46 | 2:5 | 4,2 · 5,2 · 5,2 · 5,2 · 5,2 | 830 000 − 13 000 = 817 000; 250 000 − 92 000 = 158 000; 520 000 − 37 000 = 483 000; 900 000 − 29 000 = 871 000; 940 000 − 71 000 = 869 000 | 580 000 − 47 000 = 533 000 |

###### A15. 10 000–1 000 000: ланцюжки (рівні 47–50)

два-п’ять чисел від тисячі до мільйона, не більш як з двома значущими цифрами. Категорія: `int-big`.

Складність блоку: 2,4–13,0 (середня 8,5).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 47 | 2:5 | 2,4 · 2,4 · 2,7 · 2,7 · 3,7 | 39 000 − 12 000 = 27 000; 76 000 − 21 000 = 55 000; 150 000 − 130 000 = 20 000; 760 000 − 350 000 = 410 000; 960 000 − 70 000 = 890 000 | 96 000 − 83 000 = 13 000 |
| 48 | 3:4, 4:1 | 6,8 · 7,0 · 7,3 · 7,3 · 10,9 | 460 000 − 430 000 − 6 800 = 23 200; 87 000 − 4 900 − 56 000 = 26 100; 550 000 − 420 000 − 9 900 = 120 100; 780 000 − 65 000 − 73 000 = 642 000; 310 000 − 12 000 − 120 000 − 6 500 = 171 500 | 680 000 − 270 000 − 92 000 = 318 000 |
| 49 | 4:5 | 10,4 · 10,9 · 10,9 · 11,4 · 11,4 | 790 000 − 75 000 − 57 000 − 23 000 = 635 000; 670 000 − 290 000 − 2 100 − 44 000 = 333 900; 900 000 − 30 000 − 8 200 − 450 000 = 411 800; 610 000 − 82 000 − 95 000 − 16 000 = 417 000; 980 000 − 34 000 − 89 000 − 94 000 = 763 000 | 970 000 − 7 000 − 47 000 − 230 000 = 686 000 |
| 50 | 4:2, 5:3 | 11,4 · 11,4 · 13,0 · 13,0 · 13,0 | 610 000 − 83 000 − 9 000 − 44 000 = 474 000; 700 000 − 3 500 − 1 300 − 4 000 = 691 200; 620 000 − 290 000 − 150 000 − 90 000 − 5 700 = 84 300; 650 000 − 500 000 − 13 000 − 5 300 − 9 700 = 122 000; 990 000 − 190 000 − 1 100 − 81 000 − 300 000 = 417 900 | 320 000 − 44 000 − 58 000 − 86 000 = 132 000 |

##### A−. Цілі числа: від’ємні (ліфт)


###### N1. Ліфт: не перетинаємо нуль (рівні 51–52)

числа −10…10; відповідь з тим самим знаком, що й більше за модулем число: −5 + 3, 6 + (−2). Категорія: `neg-10`.

Складність блоку: 1,8–1,8 (середня 1,8).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 51 | 2:5 | 1,8 · 1,8 · 1,8 · 1,8 · 1,8 | 1 − 2 = −1; 1 − 4 = −3; 1 − 7 = −6; 2 − 3 = −1; 2 − 7 = −5 | 7 − 8 = −1 |
| 52 | 2:5 | 1,8 · 1,8 · 1,8 · 1,8 · 1,8 | 4 − 7 = −3; 5 − 7 = −2; 6 − 8 = −2; 6 − 9 = −3; 8 − 9 = −1 | 3 − 5 = −2 |

###### N2. Ліфт: через нуль (рівні 53–55)

ліфт перетинає перший поверх: 2 + (−7), −3 + 5; три числа з третього рівня блоку. Категорія: `neg-10`.

Складність блоку: 1,6–6,1 (середня 3,5).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 53 | 2:5 | 1,8 · 1,6 · 1,8 · 1,8 · 1,8 | 1 − 3 = −2; −1 − 6 = −7; 1 − 6 = −5; 2 − 4 = −2; 2 − 5 = −3 | 3 − 7 = −4 |
| 54 | 2:2, 3:3 | 1,6 · 1,8 · 4,3 · 4,3 · 4,3 | −3 − 1 = −4; 2 − 8 = −6; 2 − (−1) − 5 = −2; −5 − (−5) − (−9) = 9; −8 − (−8) − (−3) = 3 | −4 − 2 = −6 |
| 55 | 3:5 | 5,1 · 5,1 · 5,1 · 5,3 · 6,1 | 2 − 4 − (−8) = 6; −2 − (−3) − 9 = −8; −4 − (−5) − (−7) = 8; 7 − (−2) − (−1) = 10; −5 − (−9) − (−6) = 10 | −9 − (−6) − (−8) = 5 |

###### N3. Два спуски поспіль; мінус на мінус (рівні 56–58)

додаємо два від’ємні: −3 + (−4); віднімаємо від’ємне: 4 − (−2). Категорія: `neg-10`.

Складність блоку: 2,4–6,1 (середня 3,7).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 56 | 2:5 | 2,4 · 2,4 · 2,4 · 2,4 · 2,4 | 1 − (−1) = 2; −5 − (−2) = −3; −6 − (−2) = −4; −7 − (−1) = −6; 2 − (−6) = 8 | 2 − (−3) = 5 |
| 57 | 2:2, 3:3 | 2,4 · 2,4 · 4,3 · 4,3 · 4,5 | 3 − (−2) = 5; 3 − (−6) = 9; 2 − (−1) − (−2) = 5; −1 − (−8) − 3 = 4; −2 − (−1) − 9 = −10 | 1 − (−6) = 7 |
| 58 | 3:5 | 4,5 · 5,1 · 5,1 · 5,1 · 6,1 | −9 − (−7) − 8 = −10; 5 − 6 − (−8) = 7; −4 − (−6) − (−3) = 5; −9 − (−4) − (−7) = 2; −4 − (−6) − (−8) = 10 | 6 − 1 − (−5) = 10 |

###### N4. −100…100: круглі десятки (рівні 59–61)

ліфт зі «стрибками» по десять поверхів. Категорія: `neg-100`.

Складність блоку: 1,6–3,7 (середня 2,3).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 59 | 2:5 | 1,6 · 2,4 · 1,6 · 1,8 · 1,6 | −10 − 10 = −20; 10 − (−60) = 70; −10 − 60 = −70; 20 − 40 = −20; −20 − 70 = −90 | −40 − 40 = −80 |
| 60 | 2:5 | 1,8 · 1,6 · 3,2 · 1,6 · 2,4 | 20 − 70 = −50; −30 − 50 = −80; −10 − (−30) = 20; −40 − 30 = −70; 50 − (−30) = 80 | 60 − 90 = −30 |
| 61 | 2:5 | 1,8 · 3,2 · 3,2 · 3,7 · 3,7 | 40 − 80 = −40; −30 − (−90) = 60; −40 − (−90) = 50; 70 − (−30) = 100; 90 − (−10) = 100 | 30 − 70 = −40 |

###### N5. −100…100: двоцифрові (рівні 62–64)

двоцифрові від’ємні й додатні, з перетином нуля. Категорія: `neg-100`.

Складність блоку: 1,8–8,1 (середня 4,7).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 62 | 2:5 | 1,8 · 1,8 · 2,9 · 2,1 · 2,1 | 3 − 6 = −3; 3 − 8 = −5; −52 − (−11) = −41; −33 − 61 = −94; −52 − 44 = −96 | 4 − 6 = −2 |
| 63 | 2:2, 3:3 | 2,9 · 3,7 · 5,8 · 6,0 · 6,3 | 50 − (−3) = 53; −31 − (−41) = 10; −3 − 4 − (−70) = 63; 7 − (−9) − 8 = 8; 43 − (−7) − (−3) = 53 | 45 − (−3) = 48 |
| 64 | 3:5 | 6,3 · 6,3 · 6,5 · 7,3 · 8,1 | 63 − (−8) − (−6) = 77; −92 − (−7) − (−35) = −50; −73 − (−24) − 9 = −58; 37 − (−9) − (−9) = 55; −3 − (−21) − (−4) = 22 | 5 − 76 − (−16) = −55 |

###### N6. −100…100: три-п’ять чисел (рівні 65–66)

довгі ланцюжки з різними знаками. Категорія: `neg-chain`.

Складність блоку: 2,7–12,6 (середня 8,1).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 65 | 3:5 | 2,7 · 4,3 · 4,5 · 4,7 · 5,0 | −3 − 4 − 2 = −9; 2 − (−2) − (−2) = 6; −58 − (−8) − 44 = −94; −33 − 8 − 5 = −46; −6 − (−3) − 47 = −50 | 6 − (−3) − 3 = 6 |
| 66 | 5:5 | 11,1 · 11,5 · 12,1 · 12,1 · 12,6 | −6 − 29 − (−33) − (−5) − (−9) = 12; 60 − 29 − 16 − 55 − (−3) = −37; 17 − (−3) − (−8) − (−3) − (−7) = 38; −4 − (−44) − 8 − (−29) − (−2) = 63; 5 − 9 − (−22) − 9 − 12 = −3 | −6 − (−48) − 60 − (−7) − 33 = −44 |

###### N7. −1 000…1 000: круглі (рівні 67–69)

сотні та майже круглі числа. Категорія: `neg-1000`.

Складність блоку: 2,4–9,6 (середня 5,3).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 67 | 2:5 | 3,2 · 2,4 · 3,2 · 2,4 · 4,0 | −180 − (−120) = −60; −110 − 580 = −690; 200 − (−720) = 920; −310 − 380 = −690; −130 − (−490) = 360 | −780 − (−140) = −640 |
| 68 | 2:2, 3:3 | 2,6 · 3,2 · 6,4 · 6,6 · 6,6 | 410 − 760 = −350; 430 − (−120) = 550; −450 − (−330) − (−450) = 330; 100 − (−160) − (−360) = 620; −420 − (−760) − 270 = 70 | 850 − 890 = −40 |
| 69 | 3:5 | 6,8 · 6,8 · 7,4 · 7,6 · 9,6 | 340 − (−260) − 380 = 220; 780 − (−160) − 470 = 470; −690 − (−330) − (−810) = 450; −160 − 380 − (−700) = 160; −850 − 150 − (−380) = −620 | −660 − (−480) − 270 = −450 |

###### N8. −1 000…1 000: будь-які (рівні 70–72)

трицифрові числа, два-чотири числа. Категорія: `neg-1000`.

Складність блоку: 1,8–12,0 (середня 7,0).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 70 | 2:5 | 1,8 · 2,4 · 2,3 · 3,2 · 3,4 | 40 − 60 = −20; −9 − (−7) = −2; 3 − 85 = −82; 280 − (−10) = 290; 6 − (−5) = 11 | 23 − 86 = −63 |
| 71 | 3:5 | 6,1 · 6,8 · 6,8 · 7,1 · 7,6 | −688 − (−601) − (−5) = −82; 586 − (−6) − 1 = 591; −138 − (−9) − 650 = −779; 94 − (−3) − (−812) = 909; 5 − (−370) − (−9) = 384 | 43 − 46 − (−77) = 74 |
| 72 | 4:5 | 10,7 · 11,2 · 11,5 · 11,7 · 12,0 | −9 − 829 − (−1) − (−576) = −261; −38 − 18 − (−576) − 75 = 445; −38 − (−9) − (−94) − (−9) = 74; 6 − 537 − (−62) − 4 = −473; −83 − (−345) − 53 − (−9) = 218 | 3 − 868 − (−9) − 7 = −863 |

###### N9. −10 000…10 000 (рівні 73–76)

не більш як три значущі цифри. Категорія: `neg-10000`.

Складність блоку: 3,7–12,0 (середня 8,7).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 73 | 2:5 | 3,7 · 4,0 · 4,5 · 3,7 · 3,9 | 345 − (−124) = 469; −4 760 − (−3 120) = −1 640; 1 310 − (−164) = 1 474; −8 010 − 357 = −8 367; −534 − 156 = −690 | 130 − (−439) = 569 |
| 74 | 3:5 | 8,2 · 8,6 · 9,1 · 9,3 · 9,3 | −262 − (−496) − (−1 620) = 1 854; −314 − (−183) − (−112) = −19; 4 040 − (−342) − 858 = 3 524; −438 − 239 − 455 = −1 132; −479 − 8 350 − 735 = −9 564 | −484 − 143 − 516 = −1 143 |
| 75 | 3:4, 4:1 | 9,1 · 9,4 · 9,7 · 10,1 · 11,7 | −935 − 5 140 − (−3 670) = −2 405; −7 770 − (−3 920) − (−105) = −3 745; −190 − (−3 880) − 5 700 = −2 010; 823 − (−4 930) − 861 = 4 892; 7 740 − (−852) − 352 − 224 = 8 016 | 5 440 − (−714) − 312 = 5 842 |
| 76 | 4:5 | 11,7 · 11,7 · 11,9 · 12,0 · 12,0 | 5 400 − 143 − 5 150 − (−7 620) = 7 727; −560 − (−393) − 619 − (−160) = −626; −3 080 − 572 − 981 − 5 360 = −9 993; 1 280 − 190 − 6 710 − (−5 340) = −280; −8 120 − (−410) − (−7 420) − 428 = −718 | −363 − 609 − 619 − (−210) = −1 381 |

###### N10. −1 000 000…1 000 000 (рівні 77–80)

круглі числа, висота гір і глибина океану. Категорія: `neg-big`.

Складність блоку: 3,0–11,9 (середня 8,2).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 77 | 2:5 | 3,0 · 3,8 · 3,5 · 3,8 · 4,5 | −80 000 − 4 000 = −84 000; 1 000 − (−98 000) = 99 000; 170 000 − 580 000 = −410 000; −32 000 − 740 000 = −772 000; 670 000 − 860 000 = −190 000 | −32 000 − 46 000 = −78 000 |
| 78 | 3:5 | 7,4 · 7,7 · 8,2 · 8,5 · 8,5 | −41 000 − 6 300 − 370 000 = −417 300; 5 700 − (−850 000) − 710 000 = 145 700; −26 000 − (−4 200) − 840 000 = −861 800; −1 800 − (−5 600) − (−25 000) = 28 800; −7 900 − (−9 600) − (−75 000) = 76 700 | 25 000 − (−8 900) − 20 000 = 13 900 |
| 79 | 3:4, 4:1 | 8,5 · 8,7 · 8,9 · 9,2 · 11,5 | 64 000 − 190 000 − (−16 000) = −110 000; −2 000 − (−71 000) − 3 300 = 65 700; −94 000 − 7 900 − 4 200 = −106 100; 52 000 − (−6 100) − (−3 900) = 62 000; −350 000 − 2 500 − 39 000 − 63 000 = −454 500 | 5 200 − (−64 000) − (−60 000) = 129 200 |
| 80 | 4:5 | 11,3 · 11,5 · 11,6 · 11,6 · 11,9 | 90 000 − 1 000 − (−830 000) − 580 000 = 339 000; −320 000 − 5 700 − 3 700 − 8 300 = −337 700; 1 400 − (−1 000) − (−17 000) − 75 000 = −55 600; 460 000 − (−120 000) − (−30 000) − 56 000 = 554 000; −470 000 − (−720 000) − 12 000 − (−11 000) = 249 000 | −3 000 − 87 000 − 10 000 − (−52 000) = −48 000 |

##### B. Десяткові числа


###### B1. Десяті, менше одиниці (рівні 81–83)

числа 0,1…0,9, результат менший за 1. Категорія: `dec-1`.

Складність блоку: 1,2–2,5 (середня 1,9).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 81 | 2:5 | 1,2 · 1,2 · 1,2 · 1,2 · 1,2 | 0,2 − 0,1 = 0,1; 0,4 − 0,1 = 0,3; 0,5 − 0,1 = 0,4; 0,5 − 0,3 = 0,2; 0,6 − 0,3 = 0,3 | 0,9 − 0,3 = 0,6 |
| 82 | 2:2, 3:3 | 1,2 · 1,2 · 2,5 · 2,5 · 2,5 | 0,6 − 0,2 = 0,4; 0,7 − 0,2 = 0,5; 0,8 − 0,2 − 0,2 = 0,4; 0,8 − 0,3 − 0,2 = 0,3; 0,8 − 0,4 − 0,3 = 0,1 | 0,4 − 0,2 = 0,2 |
| 83 | 3:5 | 2,5 · 2,5 · 2,5 · 2,5 · 2,5 | 0,8 − 0,6 − 0,1 = 0,1; 0,9 − 0,3 − 0,1 = 0,5; 0,9 − 0,4 − 0,4 = 0,1; 0,9 − 0,5 − 0,1 = 0,3; 0,9 − 0,7 − 0,1 = 0,1 | 0,9 − 0,2 − 0,1 = 0,6 |

###### B2. Десяті через ціле (рівні 84–86)

дробові частини разом дають більше за 1: 0,8 + 0,7; 2,5 + 1,7. Категорія: `dec-1`.

Складність блоку: 2,7–2,7 (середня 2,7).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 84 | 2:5 | 2,7 · 2,7 · 2,7 · 2,7 · 2,7 | 1,1 − 0,4 = 0,7; 2,1 − 0,7 = 1,4; 2,6 − 0,8 = 1,8; 3,1 − 2,6 = 0,5; 3,2 − 2,9 = 0,3 | 3,3 − 1,8 = 1,5 |
| 85 | 2:5 | 2,7 · 2,7 · 2,7 · 2,7 · 2,7 | 3,4 − 0,5 = 2,9; 3,7 − 1,9 = 1,8; 4,1 − 3,7 = 0,4; 4,3 − 2,7 = 1,6; 4,6 − 3,7 = 0,9 | 5,1 − 0,6 = 4,5 |
| 86 | 2:5 | 2,7 · 2,7 · 2,7 · 2,7 · 2,7 | 5,1 − 2,9 = 2,2; 5,1 − 4,6 = 0,5; 5,4 − 0,6 = 4,8; 5,6 − 2,7 = 2,9; 5,8 − 4,9 = 0,9 | 4,4 − 1,5 = 2,9 |

###### B3. Ціле та десяткове (рівні 87–90)

3 + 0,5; 2,5 + 4 − 1,2; один знак після коми. Категорія: `dec-1`.

Складність блоку: 2,1–5,9 (середня 3,7).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 87 | 2:5 | 2,1 · 2,1 · 2,1 · 2,1 · 2,1 | 2,2 − 2 = 0,2; 5,4 − 1 = 4,4; 6,1 − 5 = 1,1; 7,2 − 7 = 0,2; 8,4 − 1 = 7,4 | 3,7 − 2 = 1,7 |
| 88 | 2:4, 3:1 | 2,1 · 2,1 · 2,1 · 2,1 · 4,9 | 7,5 − 2 = 5,5; 8,4 − 8 = 0,4; 9,3 − 3 = 6,3; 9,6 − 1 = 8,6; 6 − 2,5 − 2,4 = 1,1 | 3,4 − 3 = 0,4 |
| 89 | 3:5 | 4,4 · 4,9 · 4,9 · 4,9 · 4,9 | 9 − 8,2 − 0,6 = 0,2; 4,7 − 3 − 0,8 = 0,9; 6,4 − 5 − 0,5 = 0,9; 8 − 6,1 − 0,9 = 1; 8,4 − 3 − 2,6 = 2,8 | 8 − 7,2 − 0,2 = 0,6 |
| 90 | 3:5 | 4,9 · 4,9 · 4,9 · 5,9 · 5,9 | 8,3 − 4,8 − 2 = 1,5; 8,5 − 1,6 − 1 = 5,9; 9,4 − 4,7 − 2 = 2,7; 6 − 3,2 − 0,9 = 1,9; 8 − 6,8 − 0,7 = 0,5 | 9,1 − 7,3 − 1 = 0,8 |

###### B4. Соті (рівні 91–94)

1–2 знаки, коми одна під одною: 0,25 + 0,5; 1,45 + 2,3. Категорія: `dec-2`.

Складність блоку: 2,7–9,6 (середня 5,6).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 91 | 2:5 | 2,7 · 2,7 · 2,7 · 2,7 · 3,1 | 2,33 − 0,32 = 2,01; 3,54 − 3,32 = 0,22; 4,97 − 0,91 = 4,06; 5,99 − 3,45 = 2,54; 5,73 − 4,1 = 1,63 | 5,98 − 3,71 = 2,27 |
| 92 | 2:4, 3:1 | 2,9 · 3,3 · 3,7 · 3,7 · 7,2 | 0,82 − 0,08 = 0,74; 0,6 − 0,26 = 0,34; 2,81 − 0,36 = 2,45; 4,39 − 0,73 = 3,66; 4,65 − 3,02 − 0,98 = 0,65 | 5,94 − 2,4 = 3,54 |
| 93 | 3:5 | 7,0 · 7,2 · 7,6 · 7,6 · 7,6 | 4,45 − 1,7 − 0,4 = 2,35; 5,31 − 1,27 − 1,12 = 2,92; 3,1 − 1,33 − 1,25 = 0,52; 3,94 − 0,67 − 0,6 = 2,67; 5,7 − 2,61 − 1,55 = 1,54 | 5,6 − 3,04 − 0,4 = 2,16 |
| 94 | 3:5 | 7,6 · 7,7 · 7,7 · 8,2 · 9,6 | 5,52 − 1,9 − 0,15 = 3,47; 4,72 − 3,89 − 0,68 = 0,15; 5,23 − 4,35 − 0,79 = 0,09; 4,29 − 1,93 − 1,87 = 0,49; 5,2 − 2,36 − 1,97 = 0,87 | 4,32 − 1,7 − 1,44 = 1,18 |

###### B5. Соті з цілими, три-чотири числа (рівні 95–97)

різна кількість знаків, цілі в прикладі. Категорія: `dec-2`.

Складність блоку: 4,7–12,0 (середня 9,2).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 95 | 3:5 | 4,7 · 5,9 · 6,4 · 6,8 · 7,3 | 15,8 − 5 − 0,8 = 10; 9 − 3,9 − 0,6 = 4,5; 13,86 − 11 − 0,36 = 2,5; 19,2 − 10 − 5,02 = 4,18; 6,2 − 2 − 0,77 = 3,43 | 18,9 − 14 − 0,8 = 4,1 |
| 96 | 3:2, 4:3 | 7,6 · 7,8 · 10,9 · 11,3 · 11,3 | 9,25 − 6 − 2,66 = 0,59; 20,91 − 11 − 6,2 = 3,71; 18,64 − 3,17 − 2 − 1,12 = 12,35; 16 − 8,4 − 6,2 − 0,58 = 0,82; 17,2 − 8 − 4,13 − 0,23 = 4,84 | 9,32 − 6 − 2,56 = 0,76 |
| 97 | 4:5 | 11,3 · 11,7 · 11,7 · 11,9 · 12,0 | 20,78 − 10,33 − 3,6 − 1 = 5,85; 17,23 − 6,2 − 4 − 2,1 = 4,93; 19 − 10,9 − 2,55 − 0,2 = 5,35; 17,77 − 8 − 5,99 − 2,34 = 1,44; 19,4 − 5 − 2,56 − 1,2 = 10,64 | 20,5 − 12 − 6,34 − 0,62 = 1,54 |

###### B6. Тисячні (рівні 98–100)

до трьох знаків, «зручні» кінцівки: 0,125 + 0,375. Категорія: `dec-3`.

Складність блоку: 2,9–11,0 (середня 7,2).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 98 | 2:5 | 2,9 · 3,7 · 3,7 · 4,1 · 4,3 | 0,765 − 0,115 = 0,65; 2,975 − 2,705 = 0,27; 3,775 − 0,205 = 3,57; 1,955 − 1,3 = 0,655; 0,835 − 0,35 = 0,485 | 0,995 − 0,005 = 0,99 |
| 99 | 2:2, 3:3 | 4,7 · 5,0 · 9,2 · 9,3 · 9,3 | 1,865 − 0,195 = 1,67; 0,1 − 0,085 = 0,015; 2,6 − 1,65 − 0,045 = 0,905; 1,8 − 0,245 − 0,145 = 1,41; 3,585 − 2,135 − 0,175 = 1,275 | 3,135 − 0,215 = 2,92 |
| 100 | 3:5 | 9,6 · 9,8 · 10,3 · 10,7 · 11,0 | 3,7 − 1,8 − 0,925 = 0,975; 2,455 − 1,755 − 0,515 = 0,185; 3,05 − 1,475 − 1,245 = 0,33; 2,55 − 1,175 − 0,65 = 0,725; 3,3 − 1,35 − 1,255 = 0,695 | 3,15 − 1,15 − 0,765 = 1,235 |

###### B7. Тисячні з цілими, три-чотири числа (рівні 101–103)

різна кількість знаків, цілі в прикладі. Категорія: `dec-3`.

Складність блоку: 4,7–12,0 (середня 9,9).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 101 | 3:5 | 4,7 · 6,7 · 7,8 · 8,5 · 9,0 | 16,8 − 13 − 1,8 = 2; 12,1 − 4,6 − 2 = 5,5; 18,6 − 13 − 3,95 = 1,65; 14,955 − 12 − 0,15 = 2,805; 12 − 11,3 − 0,145 = 0,555 | 18,9 − 16 − 1,6 = 1,3 |
| 102 | 3:2, 4:3 | 8,8 · 9,5 · 11,3 · 11,3 · 11,6 | 10,75 − 1 − 0,8 = 8,95; 13,885 − 7 − 5,5 = 1,385; 16,1 − 8,1 − 3,85 − 3 = 1,15; 8,355 − 2,1 − 2 − 0,1 = 4,155; 11,4 − 3,1 − 1 − 0,095 = 7,205 | 11,45 − 6 − 0,8 = 4,65 |
| 103 | 4:5 | 11,6 · 11,7 · 11,9 · 11,9 · 12,0 | 20,9 − 11 − 7,1 − 0,055 = 2,745; 19,95 − 7 − 1,9 − 0,9 = 10,15; 11,895 − 5,215 − 3 − 1,85 = 1,83; 19,515 − 3,135 − 2 − 0,35 = 14,03; 17,625 − 9 − 4,015 − 1,6 = 3,01 | 19,8 − 15 − 0,8 − 0,275 = 3,725 |

###### B8. Чотири знаки після коми (рівні 104–106)

найбільша точність: 0,0125 + 0,0375. Категорія: `dec-4`.

Складність блоку: 3,9–7,7 (середня 5,8).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 104 | 2:5 | 3,9 · 4,7 · 4,7 · 4,9 · 5,2 | 0,6975 − 0,6135 = 0,084; 1,6985 − 0,1955 = 1,503; 2,6395 − 1,1005 = 1,539; 0,9135 − 0,5935 = 0,32; 2,7305 − 2,4705 = 0,26 | 0,7585 − 0,5215 = 0,237 |
| 105 | 2:5 | 5,7 · 5,7 · 5,7 · 5,7 · 5,9 | 1,6245 − 0,8245 = 0,8; 1,9925 − 1,9785 = 0,014; 2,5605 − 2,2115 = 0,349; 2,7155 − 0,1335 = 2,582; 0,3115 − 0,1755 = 0,136 | 1,1115 − 1,0715 = 0,04 |
| 106 | 2:5 | 6,7 · 6,7 · 6,7 · 7,7 · 7,7 | 1,1045 − 0,8315 = 0,273; 2,1225 − 1,8145 = 0,308; 2,5335 − 2,2555 = 0,278; 2,0165 − 0,1175 = 1,899; 2,4605 − 0,9695 = 1,491 | 1,4635 − 0,9345 = 0,529 |

###### B9. Усе разом: до чотирьох знаків (рівні 107–110)

1–4 знаки, цілі, три-п’ять чисел. Категорія: `dec-4`.

Складність блоку: 5,6–16,0 (середня 13,3).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 107 | 3:5 | 5,6 · 7,3 · 9,4 · 9,7 · 9,9 | 8,55 − 2 − 0,35 = 6,2; 8 − 5,6 − 1,35 = 1,05; 6,4405 − 3 − 1,15 = 2,2905; 6,9 − 4,475 − 2 = 0,425; 3,945 − 3 − 0,2925 = 0,6525 | 8,95 − 5 − 0,85 = 3,1 |
| 108 | 4:5 | 13,7 · 14,1 · 14,3 · 14,7 · 14,8 | 7,9895 − 3,2 − 2,15 − 1 = 1,6395; 5 − 3,1 − 1,245 − 0,3305 = 0,3245; 6,4935 − 2 − 1,85 − 1,6105 = 1,033; 7,3215 − 3,15 − 2 − 1,05 = 1,1215; 9,55 − 2 − 1,1205 − 1,05 = 5,3795 | 7,9555 − 4,5 − 2 − 0,4 = 1,0555 |
| 109 | 4:4, 5:1 | 14,6 · 14,7 · 15,2 · 15,2 · 15,4 | 4,455 − 3 − 0,795 − 0,1305 = 0,5295; 9,6075 − 5,5 − 2 − 0,665 = 1,4425; 7,2075 − 2,7 − 1,35 − 1 = 2,1575; 9,05 − 3,0095 − 2,4 − 1 = 2,6405; 9,55 − 3,25 − 2 − 1,195 − 1,05 = 2,055 | 10,8 − 5 − 3,7 − 0,1395 = 1,9605 |
| 110 | 5:5 | 15,2 · 15,4 · 15,7 · 15,9 · 16,0 | 8,8925 − 4,1975 − 2,205 − 2 − 0,3 = 0,19; 9,8205 − 4 − 1,8005 − 1,25 − 1,1 = 1,67; 5,7 − 2 − 1,7 − 1,05 − 0,6765 = 0,2735; 8,865 − 1,4 − 1,15 − 1 − 0,9 = 4,415; 9,785 − 4,55 − 3 − 1,25 − 0,155 = 0,83 | 10,65 − 4,85 − 2,05 − 1 − 0,3 = 2,45 |

##### B−. Десяткові числа: від’ємні


###### BN1. Від’ємні десяті (рівні 111–114)

ліфт зі шкалою в десятих: −0,5 + 0,3. Категорія: `dec-neg`.

Складність блоку: 2,3–4,6 (середня 3,1).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 111 | 2:5 | 2,6 · 2,3 · 2,3 · 2,5 · 2,3 | −0,7 − (−0,6) = −0,1; −1,1 − 2,6 = −3,7; −2,2 − 2,2 = −4,4; 1,2 − 4,9 = −3,7; −3,5 − 0,3 = −3,8 | −0,9 − (−0,1) = −0,8 |
| 112 | 2:5 | 3,1 · 2,5 · 3,1 · 3,3 · 2,5 | −5,5 − (−4,2) = −1,3; 2,2 − 2,5 = −0,3; 4,5 − (−1,3) = 5,8; −0,6 − 3,8 = −4,4; 4,7 − 5,7 = −1 | −4,5 − (−0,1) = −4,4 |
| 113 | 2:5 | 2,5 · 3,9 · 2,5 · 4,1 · 3,5 | 3,6 − 5,7 = −2,1; −1,6 − (−1,8) = 0,2; 5,5 − 5,8 = −0,3; −2,2 − (−0,8) = −1,4; 1,5 − 5,1 = −3,6 | 1,2 − 3,4 = −2,2 |
| 114 | 2:5 | 4,1 · 3,3 · 3,5 · 3,5 · 4,6 | −2,5 − (−0,6) = −1,9; −3,7 − 0,8 = −4,5; 1,9 − 2,4 = −0,5; 2,9 − 4,5 = −1,6; −5,9 − 4,8 = −10,7 | −5,2 − (−1,9) = −3,3 |

###### BN2. Від’ємні соті (рівні 115–118)

різна кількість знаків, три числа. Категорія: `dec-neg`.

Складність блоку: 3,3–11,0 (середня 7,7).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 115 | 2:5 | 4,1 · 3,3 · 3,9 · 4,3 · 5,1 | −6,47 − (−2,05) = −4,42; −6,22 − 2,61 = −8,83; 2,1 − 6,37 = −4,27; −0,63 − 2,91 = −3,54; −8,94 − (−1,45) = −7,49 | −5,27 − (−3,01) = −2,26 |
| 116 | 2:4, 3:1 | 4,9 · 5,3 · 5,5 · 5,5 · 9,6 | −6,05 − (−9,96) = 3,91; −1,1 − (−3,76) = 2,66; −3,65 − (−1,7) = −1,95; −8,42 − (−3,5) = −4,92; −6,04 − 8,22 − 6,14 = −20,4 | −3,01 − (−5,41) = 2,4 |
| 117 | 3:5 | 9,6 · 9,8 · 10,0 · 10,1 · 10,3 | 2,19 − (−3,46) − 4,78 = 0,87; 4,82 − 8,7 − (−3,46) = −0,42; −1,53 − 6,87 − (−2,15) = −6,25; 0,7 − (−7,66) − (−9,12) = 17,48; 7,6 − (−10,46) − 10,24 = 7,82 | −9,67 − 0,53 − 1,8 = −12 |
| 118 | 3:5 | 10,2 · 10,3 · 10,6 · 10,8 · 11,0 | −6,37 − (−1,01) − (−7,25) = 1,89; −9,89 − 1,2 − (−4,02) = −7,07; −1,94 − 9,95 − 4,44 = −16,33; 9,2 − (−1,61) − 8,44 = 2,37; −7,5 − 7,04 − 7,87 = −22,41 | −6,56 − 4,1 − (−3,5) = −7,16 |

###### BN3. Від’ємні тисячні (рівні 119–121)

«зручні» кінцівки. Категорія: `dec-neg`.

Складність блоку: 4,3–10,9 (середня 8,0).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 119 | 2:5 | 4,3 · 4,5 · 4,7 · 4,9 · 5,5 | −0,275 − (−0,065) = −0,21; 0,215 − 1,725 = −1,51; −2,6 − 2,055 = −4,655; 0,55 − 3,685 = −3,135; 0,615 − 1,465 = −0,85 | −0,995 − (−0,505) = −0,49 |
| 120 | 2:2, 3:3 | 6,3 · 5,7 · 10,0 · 10,3 · 10,3 | −1,25 − (−1,665) = 0,415; −0,55 − 3,185 = −3,735; 2,285 − (−2,105) − 1,5 = 2,89; 0,425 − 3,725 − (−3,585) = 0,285; −1,55 − 0,535 − 2,85 = −4,935 | −2,4 − (−2,775) = 0,375 |
| 121 | 3:5 | 10,5 · 10,7 · 10,8 · 10,9 · 10,9 | 0,425 − 3,125 − (−3,1) = 0,4; 1,655 − (−3,845) − (−2,3) = 7,8; 1,275 − (−3,345) − (−2,3) = 6,92; 0,3 − 3,655 − (−0,55) = −2,805; −3,825 − (−0,3) − (−0,35) = −3,175 | 0,5 − 3,985 − (−1,705) = −1,78 |

###### BN4. Від’ємні до чотирьох знаків (рівні 122–125)

три-чотири числа. Категорія: `dec-neg`.

Складність блоку: 8,5–16,0 (середня 14,0).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 122 | 3:5 | 8,5 · 11,2 · 11,9 · 12,3 · 12,7 | −3,6 − 0,1 − 0,4795 = −4,1795; 1,5025 − (−5,0035) − 1,35 = 5,156; 1,35 − (−4,265) − 5,7175 = −0,1025; 2,5045 − (−4,8335) − 1,835 = 5,503; 1,9 − (−5,4015) − (−0,0855) = 7,387 | −0,9495 − (−0,6175) − 5,4 = −5,732 |
| 123 | 3:4, 4:1 | 12,4 · 12,8 · 13,1 · 13,2 · 15,3 | 0,8945 − (−1,735) − 0,6155 = 2,014; 4,7 − (−1,4) − 2,1805 = 3,9195; −1,705 − 5,15 − (−5,1995) = −1,6555; 5,8 − (−3,7635) − (−0,4225) = 9,986; −0,5345 − 1,7 − 3,205 − 2,35 = −7,7895 | 2,95 − (−1,9965) − 1,5015 = 3,445 |
| 124 | 4:5 | 15,0 · 15,3 · 15,4 · 15,6 · 15,7 | −2,4 − 2,9865 − (−5,2225) − 3,1 = −3,264; −2,6435 − 4,2005 − (−3,45) − 0,4 = −3,794; −3,215 − 2,25 − (−5,1505) − 1,65 = −1,9645; −4,1 − 0,6905 − 5,195 − (−1,6) = −8,3855; −3,1 − 1,45 − 2,9015 − (−1,55) = −5,9015 | −4,55 − 1,145 − 3,2945 − (−4,5605) = −4,429 |
| 125 | 4:5 | 15,7 · 15,7 · 15,8 · 15,9 · 16,0 | 1,15 − 2,75 − (−3,6815) − (−3,6) = 5,6815; −0,4865 − (−0,3675) − 2,755 − 2,385 = −5,259; −4,5335 − 1,9 − 1,0095 − 1,445 = −8,888; 2,6135 − (−4,9) − 1,0235 − 2,85 = 3,64; −5,5 − (−2,4) − (−3,4295) − (−2,105) = 2,4345 | −2,915 − 4,3 − (−1,8) − 0,4205 = −5,8355 |

##### C. Звичайні дроби


###### C1. Однакові знаменники (рівні 126–129)

чисельники додаємо (віднімаємо), знаменник той самий; відповідь не скорочується. Категорія: `frac-same`.

Складність блоку: 1,5–2,3 (середня 2,0).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 126 | 2:5 | 1,5 · 1,7 · 1,8 · 1,8 · 1,9 | 2/3 − 1/3 = 1/3; 4/5 − 1/5 = 3/5; 4/7 − 3/7 = 1/7; 5/7 − 1/7 = 4/7; 3/11 − 2/11 = 1/11 | 3/5 − 1/5 = 2/5 |
| 127 | 2:5 | 1,8 · 1,9 · 1,9 · 1,9 · 2,0 | 5/7 − 3/7 = 2/7; 3/11 − 1/11 = 2/11; 5/9 − 4/9 = 1/9; 8/9 − 1/9 = 7/9; 6/11 − 3/11 = 3/11 | 5/9 − 1/9 = 4/9 |
| 128 | 2:5 | 2,0 · 2,0 · 2,0 · 2,1 · 2,1 | 5/11 − 4/11 = 1/11; 6/11 − 4/11 = 2/11; 7/11 − 3/11 = 4/11; 7/11 − 4/11 = 3/11; 7/11 − 6/11 = 1/11 | 7/11 − 1/11 = 6/11 |
| 129 | 2:5 | 2,1 · 2,1 · 2,2 · 2,2 · 2,3 | 10/11 − 1/11 = 9/11; 8/11 − 5/11 = 3/11; 10/11 − 4/11 = 6/11; 9/11 − 6/11 = 3/11; 10/11 − 7/11 = 3/11 | 9/11 − 3/11 = 6/11 |

###### C2. Однакові знаменники: скорочення (рівні 130–133)

додавання: сума ≥ 1, показуємо мішане число; віднімання: відповідь скорочується. Категорія: `frac-same`.

Складність блоку: 2,2–6,6 (середня 4,6).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 130 | 2:5 | 2,2 · 2,4 · 2,5 · 2,6 · 2,7 | 3/4 − 1/4 = 1/2; 5/8 − 1/8 = 1/2; 7/8 − 3/8 = 1/2; 7/8 − 5/8 = 1/4; 8/9 − 5/9 = 1/3 | 3/8 − 1/8 = 1/4 |
| 131 | 2:4, 3:1 | 2,6 · 2,7 · 2,8 · 2,8 · 6,2 | 9/10 − 1/10 = 4/5; 7/12 − 5/12 = 1/6; 9/10 − 7/10 = 1/5; 9/14 − 3/14 = 3/7; 11/12 − 1/12 − 1/12 = 3/4 | 7/10 − 3/10 = 2/5 |
| 132 | 3:5 | 5,5 · 5,9 · 6,3 · 6,4 · 6,3 | 5/6 − 1/6 − 1/6 = 1/2; 7/10 − 1/10 − 1/10 = 1/2; 7/15 − 2/15 − 2/15 = 1/5; 11/14 − 3/14 − 1/14 = 1/2; 9/14 − 1/14 − 1/14 = 1/2 | 14/15 − 7/15 − 4/15 = 1/5 |
| 133 | 3:5 | 6,5 · 6,5 · 6,6 · 6,6 · 6,6 | 13/14 − 3/14 − 3/14 = 1/2; 13/14 − 5/14 − 1/14 = 1/2; 13/15 − 7/15 − 1/15 = 1/3; 13/15 − 4/15 − 4/15 = 1/3; 14/15 − 4/15 − 4/15 = 2/5 | 14/15 − 4/15 − 1/15 = 3/5 |

###### C3. Один знаменник кратний іншому (рівні 134–139)

1/2 + 1/4, 5/6 − 1/3; два-три дроби. Категорія: `frac-multiple`.

Складність блоку: 2,3–9,3 (середня 5,2).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 134 | 2:5 | 2,3 · 2,7 · 2,6 · 2,8 · 3,0 | 1/2 − 1/4 = 1/4; 2/3 − 1/12 = 7/12; 5/9 − 1/3 = 2/9; 3/4 − 1/8 = 5/8; 3/4 − 5/8 = 1/8 | 3/4 − 1/2 = 1/4 |
| 135 | 2:5 | 2,7 · 2,8 · 2,8 · 3,1 · 3,4 | 2/3 − 5/9 = 1/9; 7/12 − 1/6 = 5/12; 9/10 − 1/5 = 7/10; 5/6 − 1/2 = 1/3; 7/12 − 1/3 = 1/4 | 7/9 − 1/3 = 4/9 |
| 136 | 2:4, 3:1 | 2,9 · 3,0 · 3,4 · 3,6 · 6,9 | 11/12 − 1/3 = 7/12; 7/8 − 1/4 = 5/8; 2/3 − 5/12 = 1/4; 11/12 − 3/4 = 1/6; 5/6 − 1/3 − 1/9 = 7/18 | 5/8 − 1/4 = 3/8 |
| 137 | 2:1, 3:4 | 3,4 · 6,8 · 6,9 · 7,2 · 7,2 | 5/12 − 1/4 = 1/6; 1/2 − 1/6 − 1/8 = 5/24; 7/12 − 1/6 − 1/9 = 11/36; 2/3 − 5/12 − 2/9 = 1/36; 5/6 − 2/9 − 2/9 = 7/18 | 9/10 − 2/5 = 1/2 |
| 138 | 3:5 | 6,9 · 7,0 · 7,2 · 7,7 · 8,0 | 3/4 − 3/8 − 1/12 = 7/24; 5/6 − 1/3 − 2/9 = 5/18; 5/6 − 7/12 − 1/6 = 1/12; 5/6 − 4/9 − 1/6 = 2/9; 5/6 − 3/8 − 1/8 = 1/3 | 7/8 − 1/4 − 1/6 = 11/24 |
| 139 | 3:5 | 7,4 · 7,8 · 7,9 · 8,4 · 9,3 | 5/12 − 1/8 − 1/12 = 5/24; 11/12 − 3/8 − 1/12 = 11/24; 8/9 − 1/6 − 1/6 = 5/9; 7/9 − 1/6 − 1/12 = 19/36; 11/12 − 1/9 − 1/12 = 13/18 | 5/6 − 3/8 − 1/6 = 7/24 |

###### C4. Різні знаменники, спільний — добуток (рівні 140–144)

1/2 + 1/3, 3/4 − 2/3; два-три дроби. Категорія: `frac-unlike`.

Складність блоку: 3,5–8,3 (середня 5,6).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 140 | 2:5 | 3,5 · 3,6 · 3,6 · 3,6 · 3,6 | 1/2 − 1/3 = 1/6; 1/2 − 1/5 = 3/10; 2/3 − 2/5 = 4/15; 2/5 − 1/6 = 7/30; 3/5 − 1/4 = 7/20 | 2/3 − 1/2 = 1/6 |
| 141 | 2:5 | 3,6 · 3,6 · 3,7 · 3,7 · 3,7 | 2/5 − 1/4 = 3/20; 3/4 − 1/3 = 5/12; 1/2 − 2/7 = 3/14; 2/3 − 2/7 = 8/21; 2/7 − 1/4 = 1/28 | 1/5 − 1/6 = 1/30 |
| 142 | 2:2, 3:3 | 3,7 · 3,7 · 7,0 · 7,2 · 7,4 | 1/2 − 3/7 = 1/14; 2/3 − 3/7 = 5/21; 2/3 − 3/7 − 1/7 = 2/21; 3/7 − 1/4 − 1/7 = 1/28; 3/4 − 3/7 − 1/7 = 5/28 | 4/5 − 1/3 = 7/15 |
| 143 | 3:5 | 7,0 · 7,1 · 7,4 · 7,6 · 7,7 | 4/7 − 1/3 − 1/7 = 2/21; 5/7 − 1/3 − 2/7 = 2/21; 5/6 − 3/5 − 1/5 = 1/30; 5/6 − 2/5 − 1/5 = 7/30; 6/7 − 1/4 − 1/7 = 13/28 | 2/3 − 2/7 − 1/7 = 5/21 |
| 144 | 3:5 | 7,4 · 7,5 · 7,8 · 8,0 · 8,3 | 7/8 − 1/3 − 1/3 = 5/24; 5/7 − 1/4 − 1/7 = 9/28; 2/3 − 3/8 − 1/8 = 1/6; 7/8 − 1/3 − 1/8 = 5/12; 6/7 − 1/4 − 1/4 = 5/14 | 3/4 − 4/7 − 1/7 = 1/28 |

###### C5. Три-чотири дроби (рівні 145–148)

кратні знаменники. Категорія: `frac-chain`.

Складність блоку: 4,3–11,8 (середня 8,4).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 145 | 3:5 | 4,3 · 5,2 · 5,3 · 5,6 · 5,9 | 3/5 − 2/5 − 1/10 = 1/10; 1/2 − 1/4 − 1/8 = 1/8; 11/12 − 5/12 − 1/4 = 1/4; 5/6 − 1/2 − 1/6 = 1/6; 11/12 − 1/3 − 1/6 = 5/12 | 2/5 − 1/5 − 1/10 = 1/10 |
| 146 | 3:4, 4:1 | 5,5 · 5,9 · 6,4 · 6,6 · 9,7 | 5/6 − 5/12 − 1/12 = 1/3; 7/8 − 1/8 − 1/12 = 2/3; 5/6 − 2/3 − 1/9 = 1/18; 7/9 − 1/3 − 1/6 = 5/18; 11/12 − 5/12 − 1/8 − 1/12 = 7/24 | 7/10 − 2/5 − 1/5 = 1/10 |
| 147 | 4:5 | 9,7 · 9,9 · 10,1 · 10,7 · 10,9 | 11/12 − 1/6 − 1/12 − 1/12 = 7/12; 11/12 − 1/4 − 1/4 − 1/12 = 1/3; 7/12 − 1/4 − 1/12 − 1/12 = 1/6; 5/12 − 1/8 − 1/8 − 1/12 = 1/12; 7/8 − 7/12 − 1/8 − 1/12 = 1/12 | 7/10 − 1/5 − 1/5 − 1/5 = 1/10 |
| 148 | 4:5 | 10,7 · 11,0 · 11,2 · 11,7 · 11,8 | 3/4 − 3/8 − 1/6 − 1/8 = 1/12; 2/3 − 4/9 − 1/12 − 1/12 = 1/18; 11/12 − 3/8 − 3/8 − 1/12 = 1/12; 5/8 − 1/6 − 1/8 − 1/8 = 5/24; 11/12 − 3/8 − 1/4 − 1/8 = 1/6 | 5/6 − 1/3 − 2/9 − 1/6 = 1/9 |

###### C6A. Ціле та дріб (рівні 149–151)

2 + 1/3, 1 − 1/4. Категорія: `frac-whole`.

Складність блоку: 1,7–2,7 (середня 2,3).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 149 | 2:5 | 1,7 · 1,8 · 1,8 · 2,2 · 2,3 | 1 − 2/3 = 1/3; 1 − 2/5 = 3/5; 1 − 3/4 = 1/4; 2 − 2/3 = 1 1/3; 2 − 1/5 = 1 4/5 | 1 − 1/3 = 2/3 |
| 150 | 2:5 | 2,3 · 2,3 · 2,4 · 2,4 · 2,4 | 3 − 2/3 = 2 1/3; 5 − 1/3 = 4 2/3; 3 − 2/5 = 2 3/5; 4 − 1/5 = 3 4/5; 4 − 3/5 = 3 2/5 | 2 − 1/6 = 1 5/6 |
| 151 | 2:5 | 2,4 · 2,5 · 2,6 · 2,6 · 2,7 | 5 − 1/6 = 4 5/6; 2 − 5/6 = 1 1/6; 2 − 1/4 = 1 3/4; 3 − 1/4 = 2 3/4; 4 − 3/4 = 3 1/4 | 4 − 1/6 = 3 5/6 |

###### C6B. Мішані числа (рівні 152–155)

1 1/2 + 2 1/4; два-три числа. Категорія: `frac-mixed`.

Складність блоку: 3,8–10,9 (середня 7,9).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 152 | 2:5 | 3,8 · 4,4 · 4,8 · 4,9 · 5,2 | 2 1/2 − 1 3/4 = 3/4; 2 1/3 − 1 7/9 = 5/9; 2 2/5 − 2 3/10 = 1/10; 3 1/8 − 2 1/4 = 7/8; 2 1/4 − 1 5/12 = 5/6 | 2 1/2 − 2 1/4 = 1/4 |
| 153 | 2:4, 3:1 | 5,0 · 5,2 · 5,3 · 5,4 · 9,9 | 2 9/10 − 2 3/5 = 3/10; 3 1/2 − 1 5/6 = 1 2/3; 3 7/10 − 3 2/5 = 3/10; 2 4/5 − 2 3/10 = 1/2; 3 7/10 − 1 3/5 − 1 1/10 = 1 | 1 4/5 − 1 3/10 = 1/2 |
| 154 | 3:5 | 9,8 · 9,9 · 10,2 · 10,3 · 10,4 | 2 1/2 − 1 1/4 − 1 1/6 = 1/12; 3 3/4 − 2 3/8 − 1 1/4 = 1/8; 3 5/8 − 1 3/4 − 1 5/8 = 1/4; 3 2/9 − 1 7/9 − 1 1/6 = 5/18; 2 4/5 − 1 3/10 − 1 1/10 = 2/5 | 3 1/4 − 1 3/8 − 1 1/4 = 5/8 |
| 155 | 3:5 | 10,3 · 10,4 · 10,6 · 10,8 · 10,9 | 3 4/5 − 1 1/10 − 1 1/10 = 1 3/5; 3 3/4 − 1 3/8 − 1 1/8 = 1 1/4; 3 3/4 − 1 1/2 − 1 1/6 = 1 1/12; 3 9/10 − 1 3/5 − 1 1/5 = 1 1/10; 3 9/10 − 1 4/5 − 1 3/5 = 1/2 | 3 5/12 − 1 1/3 − 1 1/12 = 1 |

##### C−. Звичайні дроби: від’ємні


###### CN1. Від’ємні дроби: однакові знаменники (рівні 156–159)

−1/5 + 3/5, 2/7 − 5/7. Категорія: `frac-neg`.

Складність блоку: 2,4–4,7 (середня 3,5).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 156 | 2:5 | 2,9 · 3,1 · 2,4 · 2,5 · 3,3 | −2/3 − (−1/3) = −1/3; 3/7 − (−1/7) = 4/7; −1/9 − 4/9 = −5/9; 3/5 − 4/5 = −1/5; −8/9 − (−1/9) = −7/9 | −3/5 − (−1/5) = −2/5 |
| 157 | 2:5 | 3,3 · 3,5 · 3,6 · 2,7 · 3,8 | −6/7 − (−5/7) = −1/7; 4/5 − (−1/5) = 1; 3/5 − (−3/5) = 1 1/5; 4/7 − 6/7 = −2/7; 1/10 − (−1/10) = 1/5 | −7/9 − (−2/9) = −5/9 |
| 158 | 2:5 | 3,9 · 2,7 · 4,0 · 3,8 · 3,9 | −7/10 − (−1/10) = −3/5; 5/7 − 6/7 = −1/7; −2/7 − (−6/7) = 4/7; 5/7 − (−6/7) = 1 4/7; 5/9 − (−5/9) = 1 1/9 | −5/8 − (−3/8) = −1/4 |
| 159 | 2:5 | 3,0 · 4,3 · 4,5 · 4,7 · 4,0 | −5/7 − 4/7 = −1 2/7; −7/9 − (−8/9) = 1/9; 5/8 − (−7/8) = 1 1/2; −1/8 − (−7/8) = 3/4; −7/8 − 7/8 = −1 3/4 | −1/9 − 2/9 = −1/3 |

###### CN2. Від’ємні дроби: кратні знаменники (рівні 160–163)

−1/2 + 1/4; два-три дроби. Категорія: `frac-neg`.

Складність блоку: 3,7–11,0 (середня 7,1).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 160 | 2:5 | 3,7 · 4,1 · 4,2 · 4,4 · 4,8 | −1/2 − (−1/4) = −1/4; 3/10 − (−2/5) = 7/10; 1/3 − (−7/12) = 11/12; 1/6 − (−1/2) = 2/3; −2/9 − (−2/3) = 4/9 | −1/3 − (−1/6) = −1/6 |
| 161 | 2:4, 3:1 | 4,6 · 3,7 · 4,7 · 5,0 · 8,4 | −1/3 − (−1/12) = −1/4; 3/8 − 3/4 = −3/8; 3/5 − (−7/10) = 1 3/10; 1/2 − (−5/6) = 1 1/3; −1/8 − (−1/4) − (−1/4) = 3/8 | −1/6 − (−1/3) = 1/6 |
| 162 | 3:5 | 8,1 · 8,5 · 8,7 · 9,0 · 9,6 | −1/4 − 7/8 − 1/8 = −1 1/4; −1/4 − (−5/8) − (−1/4) = 5/8; −1/6 − 1/4 − (−1/2) = 1/12; −7/12 − 7/12 − 1/9 = −1 5/18; −5/12 − (−1/8) − (−1/4) = −1/24 | 1/4 − 1/8 − (−1/12) = 5/24 |
| 163 | 3:5 | 9,4 · 9,7 · 10,0 · 10,0 · 11,0 | 1/12 − (−2/3) − 5/6 = −1/12; 11/12 − 7/9 − (−5/9) = 25/36; 7/8 − (−3/4) − (−5/8) = 2 1/4; 7/12 − (−5/6) − 7/9 = 23/36; −11/12 − 5/6 − (−1/9) = −1 23/36 | 1/6 − (−3/4) − (−1/2) = 1 5/12 |

###### CN3. Від’ємні дроби: різні знаменники (рівні 164–167)

−1/2 + 1/3; два-три дроби. Категорія: `frac-neg`.

Складність блоку: 4,1–11,0 (середня 7,5).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 164 | 2:5 | 4,1 · 4,4 · 5,0 · 5,1 · 5,1 | −1/2 − 1/3 = −5/6; 1/3 − 3/5 = −4/15; −3/4 − (−2/3) = −1/12; 1/3 − (−1/8) = 11/24; 1/6 − (−3/5) = 23/30 | −1/4 − 1/3 = −7/12 |
| 165 | 2:4, 3:1 | 5,0 · 5,1 · 5,2 · 4,3 · 9,0 | 3/5 − (−1/4) = 17/20; 1/3 − (−3/7) = 16/21; −2/3 − (−3/8) = −7/24; −3/7 − 1/4 = −19/28; −1/4 − 1/5 − 4/5 = −1 1/4 | 1/6 − (−1/5) = 11/30 |
| 166 | 3:5 | 8,4 · 8,9 · 9,2 · 9,5 · 9,9 | −4/5 − (−1/2) − 1/2 = −4/5; −1/4 − 1/5 − (−1/4) = −1/5; 2/3 − (−2/3) − (−1/8) = 1 11/24; −1/8 − 1/3 − (−1/3) = −1/8; 1/4 − 1/3 − (−1/3) = 1/4 | −3/5 − (−4/5) − (−1/2) = 7/10 |
| 167 | 3:5 | 9,5 · 9,8 · 10,1 · 10,9 · 11,0 | −3/7 − (−1/2) − (−1/7) = 3/14; 1/3 − 3/7 − (−1/3) = 5/21; −1/5 − (−1/3) − (−2/3) = 4/5; 2/3 − (−6/7) − 1/3 = 1 4/21; 2/7 − (−3/4) − 1/4 = 11/14 | 1/8 − 2/3 − (−1/3) = −5/24 |

###### CN4. Від’ємні мішані числа (рівні 168–170)

−1 1/2 + 2 1/4; два-три числа. Категорія: `frac-neg`.

Складність блоку: 5,3–11,0 (середня 8,5).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 168 | 2:5 | 5,9 · 5,3 · 6,5 · 5,7 · 5,9 | 1 1/3 − (−1 5/6) = 3 1/6; 1 3/5 − 1 7/10 = −1/10; −3 3/8 − (−2 3/4) = −5/8; 3 2/9 − 3 2/3 = −4/9; −2 3/10 − 2 2/5 = −4 7/10 | 2 2/3 − (−1 1/6) = 3 5/6 |
| 169 | 2:2, 3:3 | 6,0 · 7,1 · 10,2 · 10,3 · 10,5 | 3 3/10 − 3 3/5 = −3/10; 1 1/2 − (−3 7/8) = 5 3/8; 2 1/2 − (−1 1/4) − 3 1/2 = 1/4; 1 1/4 − (−2 3/4) − (−3 5/12) = 7 5/12; 2 3/4 − 1 1/2 − (−3 1/2) = 4 3/4 | 1 1/8 − 3 1/2 = −2 3/8 |
| 170 | 3:5 | 10,6 · 10,6 · 10,7 · 10,9 · 11,0 | −2 1/6 − (−1 2/3) − 1 11/12 = −2 5/12; −2 4/5 − (−1 4/5) − (−2 1/10) = 1 1/10; −3 9/10 − (−3 3/5) − 1 1/10 = −1 2/5; −1 3/5 − 2 4/5 − 3 1/10 = −7 1/2; −3 7/8 − 2 5/8 − 1 1/4 = −7 3/4 | 1 3/8 − (−1 1/8) − 1 1/4 = 1 1/4 |

##### D. Різні типи разом


###### D1. Десяткове та дріб (рівні 171–175)

знаменники 2, 4, 5, 10: 0,5 + 1/4; відповідь десятковим. Категорія: `mix-dec-frac`.

Складність блоку: 2,4–6,3 (середня 3,7).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 171 | 2:5 | 2,4 · 2,4 · 2,9 · 2,9 · 2,9 | 0,4 − 1/5 = 0,2; 2/5 − 0,3 = 0,1; 1,5 − 1/5 = 1,3; 2,9 − 7/10 = 2,2; 3,9 − 1/2 = 3,4 | 7/10 − 0,2 = 0,5 |
| 172 | 2:5 | 2,9 · 2,9 · 2,9 · 2,9 · 3,9 | 1,7 − 2/5 = 1,3; 3,4 − 1/5 = 3,2; 3,8 − 3/10 = 3,5; 4,6 − 1/5 = 4,4; 1,1 − 1/2 = 0,6 | 5,7 − 3/10 = 5,4 |
| 173 | 2:5 | 2,9 · 2,9 · 3,9 · 3,9 · 3,9 | 4,5 − 2/5 = 4,1; 4,9 − 1/5 = 4,7; 1,3 − 1/2 = 0,8; 2,6 − 9/10 = 1,7; 4,1 − 3/5 = 3,5 | 1,7 − 1/2 = 1,2 |
| 174 | 2:5 | 3,9 · 3,9 · 3,9 · 3,9 · 5,3 | 2,2 − 3/10 = 1,9; 3,2 − 1/2 = 2,7; 4,1 − 1/2 = 3,6; 5,2 − 2/5 = 4,8; 2,9 − 3/4 = 2,15 | 3,1 − 3/5 = 2,5 |
| 175 | 2:5 | 3,9 · 3,9 · 5,3 · 6,3 · 6,3 | 4,4 − 1/2 = 3,9; 5,5 − 7/10 = 4,8; 4,8 − 1/4 = 4,55; 2,1 − 1/4 = 1,85; 5,3 − 3/4 = 4,55 | 2,3 − 1/2 = 1,8 |

###### D2. Знаменники 8, 20, 25 (рівні 176–179)

0,25 + 3/8 = 0,625. Категорія: `mix-dec-frac`.

Складність блоку: 3,5–8,7 (середня 5,9).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 176 | 2:5 | 3,5 · 3,9 · 4,5 · 4,5 · 5,3 | 12/25 − 0,11 = 0,37; 19/20 − 0,3 = 0,65; 0,82 − 11/20 = 0,27; 19/20 − 0,87 = 0,08; 2,06 − 9/20 = 1,61 | 19/20 − 0,63 = 0,32 |
| 177 | 2:5 | 4,9 · 5,3 · 5,3 · 5,3 · 5,7 | 7/8 − 0,56 = 0,315; 2,05 − 9/20 = 1,6; 3,29 − 8/25 = 2,97; 3,84 − 23/25 = 2,92; 2,8 − 2/25 = 2,72 | 7/8 − 0,72 = 0,155 |
| 178 | 2:5 | 5,3 · 6,3 · 6,7 · 6,7 · 6,7 | 3,93 − 7/20 = 3,58; 2,31 − 23/25 = 1,39; 1,34 − 1/8 = 1,215; 2,3 − 13/20 = 1,65; 3,2 − 17/20 = 2,35 | 1,19 − 23/25 = 0,27 |
| 179 | 2:5 | 6,7 · 6,9 · 7,7 · 8,4 · 8,7 | 3,1 − 11/20 = 2,55; 0,6 − 1/8 = 0,475; 2,21 − 1/8 = 2,085; 1,5 − 7/8 = 0,625; 3,61 − 7/8 = 2,735 | 2,6 − 13/20 = 1,95 |

###### D3. Ціле, десяткове й дріб (рівні 180–183)

три числа різних видів. Категорія: `mix-all`.

Складність блоку: 5,1–10,9 (середня 8,2).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 180 | 3:5 | 5,1 · 6,1 · 6,7 · 6,7 · 7,2 | 7,5 − 2 − 2/5 = 5,1; 5,4 − 2 − 1/2 = 2,9; 3,46 − 3 − 1/25 = 0,42; 6,7 − 6 − 1/4 = 0,45; 6,51 − 4 − 1/2 = 2,01 | 9,7 − 3 − 1/10 = 6,6 |
| 181 | 3:5 | 6,7 · 7,1 · 7,8 · 8,1 · 8,8 | 7,52 − 7 − 3/10 = 0,22; 9 − 4,7 − 7/10 = 3,6; 9,61 − 8 − 1/4 = 1,36; 7 − 6,1 − 9/25 = 0,54; 5,2 − 5 − 1/8 = 0,075 | 6,3 − 6 − 1/4 = 0,05 |
| 182 | 3:5 | 8,2 · 8,3 · 8,9 · 9,2 · 9,2 | 7,83 − 3 − 16/25 = 4,19; 3,02 − 1 − 3/4 = 1,27; 9 − 3,4 − 9/20 = 5,15; 9 − 0,37 − 3/25 = 8,51; 9,42 − 2 − 24/25 = 6,46 | 7,74 − 5 − 2/25 = 2,66 |
| 183 | 3:5 | 9,2 · 9,2 · 10,2 · 10,2 · 10,9 | 6 − 4,31 − 7/20 = 1,34; 9,34 − 7 − 9/20 = 1,89; 6 − 1,51 − 4/5 = 3,69; 7 − 3,38 − 18/25 = 2,9; 9,4 − 7 − 7/8 = 1,525 | 5,11 − 2 − 6/25 = 2,87 |

###### D4. Чотири числа різних видів (рівні 184–187)

2 + 0,5 + 1/4 + 1,25. Категорія: `mix-all`.

Складність блоку: 6,7–11,9 (середня 10,3).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 184 | 4:5 | 6,7 · 7,9 · 8,9 · 9,3 · 9,6 | 2 − 1 − 1/2 − 0,1 = 0,4; 7,6 − 2,4 − 2 − 3/5 = 2,6; 8,12 − 5,22 − 1 − 3/5 = 1,3; 6 − 3,7 − 1 − 1/2 = 0,8; 8,34 − 7,2 − 1 − 3/25 = 0,02 | 8 − 5 − 2,1 − 1/2 = 0,4 |
| 185 | 4:5 | 9,6 · 9,9 · 10,1 · 10,3 · 10,7 | 5,72 − 3 − 2 − 1/2 = 0,22; 7,2 − 5 − 1,5 − 3/20 = 0,55; 9 − 8,1 − 0,45 − 1/25 = 0,41; 8,1 − 3 − 1,1 − 1/4 = 3,75; 9,74 − 4 − 2,52 − 1/2 = 2,72 | 2,48 − 1 − 1 − 6/25 = 0,24 |
| 186 | 4:5 | 10,6 · 10,9 · 11,1 · 11,1 · 11,3 | 5,13 − 4 − 0,8 − 3/10 = 0,03; 8,75 − 6 − 3/10 − 1/4 = 2,2; 6,2 − 2 − 2 − 24/25 = 1,24; 9,54 − 6,2 − 1 − 4/25 = 2,18; 8,64 − 2 − 1/2 − 1/10 = 6,04 | 9,58 − 8 − 0,6 − 1/2 = 0,48 |
| 187 | 4:5 | 11,2 · 11,4 · 11,6 · 11,7 · 11,9 | 8 − 5,02 − 2/5 − 0,18 = 2,4; 6,58 − 5 − 3/4 − 3/5 = 0,23; 9 − 3,06 − 1/2 − 0,1 = 5,34; 8,66 − 6 − 0,89 − 11/25 = 1,33; 9 − 2 − 1,76 − 3/4 = 4,49 | 6,4 − 3,41 − 2 − 3/4 = 0,24 |

###### D5. П’ять чисел різних видів (рівні 188–190)

усе разом. Категорія: `mix-all`.

Складність блоку: 8,3–12,9 (середня 11,6).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 188 | 5:5 | 8,3 · 10,1 · 10,7 · 10,9 · 11,0 | 8 − 1 − 1 − 3/5 − 0,3 = 5,1; 8,5 − 3 − 2 − 1,4 − 1/5 = 1,9; 12,8 − 9 − 3,2 − 3/10 − 1/10 = 0,2; 10,9 − 8 − 1 − 0,5 − 2/5 = 1; 11 − 8 − 1,7 − 0,9 − 1/10 = 0,3 | 9 − 4 − 2 − 1,1 − 1/2 = 1,4 |
| 189 | 5:5 | 11,5 · 11,5 · 11,9 · 12,1 · 12,3 | 10 − 5 − 1,1 − 0,7 − 3/5 = 2,6; 11 − 6,5 − 3 − 1 − 3/10 = 0,2; 12,5 − 2,6 − 2 − 1 − 1/2 = 6,4; 9 − 4,2 − 3 − 1 − 1/4 = 0,55; 8,3 − 2,6 − 1 − 7/10 − 3/5 = 3,4 | 11 − 4 − 2,1 − 1,4 − 7/10 = 2,8 |
| 190 | 5:5 | 12,5 · 12,7 · 12,7 · 12,9 · 12,9 | 8 − 5,8 − 1 − 1 − 2/25 = 0,12; 12 − 4 − 2,1 − 4/5 − 3/10 = 4,8; 7 − 3 − 2,8 − 9/25 − 0,14 = 0,7; 7 − 2,4 − 7/10 − 0,5 − 1/2 = 2,9; 8,8 − 3 − 1 − 0,9 − 17/20 = 3,05 | 6 − 2,1 − 1,3 − 1,3 − 6/25 = 1,06 |

##### D−. Різні типи: від’ємні


###### DN1. Від’ємні різних видів (рівні 191–195)

знаменники 2, 4, 5, 10; два-три числа. Категорія: `mix-neg`.

Складність блоку: 3,0–11,0 (середня 6,8).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 191 | 2:5 | 3,0 · 3,2 · 4,3 · 4,3 · 4,8 | −0,2 − 1/2 = −0,7; 2/5 − 0,8 = −0,4; 2,2 − (−3/10) = 2,5; 3,1 − (−1/10) = 3,2; 0,3 − (−7/10) = 1 | −1/2 − 0,4 = −0,9 |
| 192 | 2:5 | 4,3 · 3,5 · 3,7 · 5,1 · 5,3 | −3,7 − (−1/10) = −3,6; −4,4 − 1/5 = −4,6; 1/5 − 4,5 = −4,3; −1/5 − (−4,5) = 4,3; −1,2 − (−1/2) = −0,7 | −3,6 − (−1/5) = −3,4 |
| 193 | 2:2, 3:3 | 4,8 · 5,3 · 7,9 · 8,5 · 8,6 | 0,4 − (−7/10) = 1,1; 1,4 − (−4/5) = 2,2; −3/10 − (−3,7) − 1,9 = 1,5; −1/10 − 2,9 − (−0,3) = −2,7; −1,6 − (−7/10) − (−2/5) = −0,5 | 1/5 − (−0,8) = 1 |
| 194 | 3:5 | 8,3 · 8,4 · 9,1 · 9,3 · 9,6 | −1/4 − 0,2 − 1/4 = −0,7; 0,6 − (−7/10) − 3,1 = −1,8; 1/2 − (−5,9) − (−1/5) = 6,6; −1/2 − 3,7 − (−4/5) = −3,4; 4,6 − (−2/5) − (−5,5) = 10,5 | 2/5 − (−5,9) − 3/10 = 6 |
| 195 | 3:5 | 8,9 · 9,3 · 9,6 · 10,0 · 11,0 | 2,9 − (−7/10) − (−4,4) = 8; 0,7 − (−3,6) − (−1/4) = 4,55; 7/10 − (−4/5) − 4,3 = −2,8; −3/4 − 1,6 − 1/10 = −2,45; −3,8 − 3/4 − 1/2 = −5,05 | 1,8 − (−0,9) − (−4/5) = 3,5 |

###### DN2. Від’ємні: усе разом (рівні 196–200)

будь-які знаменники до 25; три-п’ять чисел. Категорія: `mix-neg`.

Складність блоку: 5,7–13,0 (середня 10,5).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 196 | 3:5 | 5,7 · 7,0 · 8,0 · 8,2 · 8,6 | −1 − 1/2 − 7,2 = −8,7; −1/5 − (−1,2) − (−5) = 6; −2,8 − 4/5 − 7 = −10,6; −7 − 0,87 − (−3/4) = −7,12; 3/5 − 0,9 − (−7) = 6,7 | −1/2 − 7 − 0,4 = −7,9 |
| 197 | 3:1, 4:4 | 8,1 · 9,7 · 10,2 · 10,5 · 10,5 | 3,34 − 3/10 − (−2) = 5,04; 5 − 1,1 − (−5) − 1/2 = 8,4; −1,8 − 4 − 4 − 2/5 = −10,2; 5 − 9,3 − 1 − (−4/5) = −4,5; −2 − 7 − 4/5 − 0,87 = −10,67 | −1,4 − 3 − 3/4 = −5,15 |
| 198 | 4:5 | 10,2 · 10,5 · 10,8 · 11,3 · 11,4 | 3 − 9 − 9,6 − (−3/5) = −15; 4 − 2 − (−6,11) − (−3/5) = 8,71; −9 − 3 − 1/4 − 2,71 = −14,96; 1 − (−0,9) − (−2/5) − (−4) = 6,3; 19/20 − 0,85 − (−1/2) − 8 = −7,4 | −1/2 − 7 − 1 − 9,6 = −18,1 |
| 199 | 4:3, 5:2 | 11,0 · 11,3 · 11,5 · 12,6 · 12,7 | −4 − (−7) − 9,2 − (−3/5) = −5,6; −1/2 − (−8,6) − 6 − 6 = −3,9; 4,1 − (−3) − (−9/10) − 4,4 = 3,6; 1/2 − (−0,3) − 2/5 − (−1/2) − (−9) = 9,9; 5 − (−1) − 6 − (−4,3) − (−3/4) = 5,05 | −7/10 − 4,4 − 5 − 1/2 = −10,6 |
| 200 | 5:5 | 12,6 · 12,6 · 12,8 · 12,9 · 13,0 | 3 − 2 − (−4/5) − 5,2 − 3,04 = −6,44; −5 − 1/2 − (−0,5) − 7 − 5,44 = −17,44; 3 − (−7) − 5 − (−7/10) − (−4,1) = 9,8; 2,88 − 21/25 − 2 − (−4) − 1 = 3,04; −2/5 − 3/10 − (−8,4) − 1 − 4 = 2,7 | −1/5 − (−0,2) − 2/5 − 7,8 − (−4) = −4,2 |

#### Вступи (`introFor(step)`)

Показуються, коли шлях доходить до нового виду завдань.

| Рівень | uk | en | pl |
| --- | --- | --- | --- |
| 1 | Забираємо потрошку! Було п’ять, забрали два: скільки лишилося? | Take away a little at a time! There were five, two were taken: how many are left? | Zabieramy po trochu! Było pięć, zabrano dwa: ile zostało? |
| 8 | Коли одиниць не вистачає, беремо один десяток і розмінюємо його на десять одиниць. | When there are not enough ones, take a ten and swap it for ten ones. | Gdy brakuje jedności, bierzemy dziesiątkę i wymieniamy ją na dziesięć jedności. |
| 10 | Числа стали більшими: десятки віднімаємо від десятків. | The numbers are bigger now: we subtract tens from tens. | Liczby są już większe: dziesiątki odejmujemy od dziesiątek. |
| 24 | Тепер сотні! Віднімай сотні від сотень, а десятки від десятків. | Now hundreds! Subtract hundreds from hundreds and tens from tens. | Teraz setki! Odejmuj setki od setek, a dziesiątki od dziesiątek. |
| 35 | Тисячі! Дивись на розряди: тисячі, сотні, десятки, одиниці. | Thousands! Look at the places: thousands, hundreds, tens, ones. | Tysiące! Patrz na rzędy: tysiące, setki, dziesiątki, jedności. |
| 44 | Дуже великі числа, але правило те саме: розряд від розряду. | Very big numbers, but the rule is the same: place from place. | Bardzo duże liczby, ale zasada ta sama: rząd od rzędu. |
| 51 | Якщо забрати більше, ніж було, вийде число менше за нуль. Уяви ліфт: нуль — перший поверх, мінус один — підвал. | If you take away more than you had, the answer is below zero. Picture an elevator: zero is the ground floor and minus one is the basement. | Jeśli odejmiesz więcej, niż było, wynik będzie mniejszy od zera. Wyobraź sobie windę: zero to parter, a minus jeden to piwnica. |
| 53 | Віднімання — це їзда вниз. Були під землею — і їдемо ще глибше. | Subtracting is riding down. If you are underground, you go even deeper. | Odejmowanie to jazda w dół. Jesteś pod ziemią, więc zjeżdżasz jeszcze głębiej. |
| 56 | Віднімаємо від’ємне — ліфт їде у протилежний бік: «забрати спуск» — це піднятися. | Subtracting a negative flips the ride: taking away a trip down means going up. | Odejmowanie liczby ujemnej odwraca jazdę: zabrać zjazd w dół to pojechać w górę. |
| 59 | Поверхи тепер рахуємо десятками, а ліфт стає вищим. | We count floors in tens now, and the elevator gets taller. | Piętra liczymy teraz dziesiątkami, a winda robi się wyższa. |
| 77 | Ліфт замінила гора і глибина океану: рахуємо висоту над морем і під водою. | The elevator is now a mountain and an ocean deep: we count height above the sea and below the water. | Windę zastąpiła góra i głębia oceanu: liczymy wysokość nad morzem i pod wodą. |
| 81 | Віднімаємо числа з комою: десяті від десятих. | Subtracting decimals: tenths from tenths. | Odejmujemy liczby z przecinkiem: dziesiąte od dziesiątych. |
| 91 | Соті — ще менші шматочки. Став коми одну під одною. | Hundredths are even smaller pieces. Line the decimal points up one under another. | Setne to jeszcze mniejsze kawałki. Ustaw przecinki jeden pod drugim. |
| 104 | Чотири знаки після коми: рахуй розряд за розрядом. | Four digits after the point: count place by place. | Cztery cyfry po przecinku: licz rząd po rzędzie. |
| 126 | Коли внизу однакове число, віднімаємо лише верхні. | When the bottom numbers match, we subtract only the top ones. | Gdy dolne liczby są takie same, odejmujemy tylko górne. |
| 134 | Шматочки різного розміру? Поріж їх так, щоб вони стали однакові. | Pieces of different sizes? Cut them so they become equal. | Kawałki różnej wielkości? Pokrój je tak, żeby stały się równe. |
| 149 | Від цілого можна відняти дріб: одну піцу розріж на шматочки. | You can take a fraction from a whole: cut one pizza into pieces. | Od całości można odjąć ułamek: pokrój jedną pizzę na kawałki. |
| 171 | Тепер числа в різному вигляді разом: з комою і дроби. Подумай, як записати їх однаково. | Now numbers in different forms together: decimals and fractions. Think how to write them the same way. | Teraz liczby w różnej postaci razem: z przecinkiem i ułamki. Pomyśl, jak zapisać je tak samo. |

#### Категорії

- `int-10` — 5 рівнів
- `int-20` — 2 рівнів
- `int-carry` — 11 рівнів
- `int-100` — 6 рівнів
- `int-chain` — 3 рівнів
- `int-1000` — 7 рівнів
- `int-10000` — 9 рівнів
- `int-big` — 7 рівнів
- `neg-10` — 8 рівнів
- `neg-100` — 6 рівнів
- `neg-chain` — 2 рівнів
- `neg-1000` — 6 рівнів
- `neg-10000` — 4 рівнів
- `neg-big` — 4 рівнів
- `dec-1` — 10 рівнів
- `dec-2` — 7 рівнів
- `dec-3` — 6 рівнів
- `dec-4` — 7 рівнів
- `dec-neg` — 15 рівнів
- `frac-same` — 8 рівнів
- `frac-multiple` — 6 рівнів
- `frac-unlike` — 5 рівнів
- `frac-chain` — 4 рівнів
- `frac-whole` — 3 рівнів
- `frac-mixed` — 4 рівнів
- `frac-neg` — 15 рівнів
- `mix-dec-frac` — 9 рівнів
- `mix-all` — 11 рівнів
- `mix-neg` — 10 рівнів

#### Формат завдання

Мова не потрібна: завдання — це числа й знаки; слова («Скільки буде…?», підказки) беруться з граматики мови за шаблоном.
Приклад із пака (справжні числа з таблиць вище):

```json
[
  {
    "id": "T0151",
    "key": "sub:22−6",
    "level": 16,
    "role": "new",
    "category": "int-carry",
    "expr": "22 − 6",
    "answer": "16",
    "shape": {
      "numbers": 2,
      "kind": null,
      "signs": null
    }
  },
  {
    "id": "T0551",
    "key": "sub:1−(−1)",
    "level": 56,
    "role": "new",
    "category": "neg-10",
    "expr": "1 − (−1)",
    "answer": "2",
    "shape": {
      "numbers": 2,
      "kind": null,
      "signs": "pn"
    }
  },
  {
    "id": "T1331",
    "key": "sub:1/2−1/4",
    "level": 134,
    "role": "new",
    "category": "frac-multiple",
    "expr": "1/2 − 1/4",
    "answer": "1/4",
    "shape": {
      "numbers": 2,
      "kind": null,
      "signs": null
    }
  }
]
```

- `expr` — як приклад бачить дитина; `answer` — правильна відповідь у тому ж вигляді (десяткові з комою, дроби `a/b`, мішані `1 1/2`).
- `shape` — рецепт, з якого генерується бічний «близнюк»: скільки чисел, вид, знаки (`np`, `pn`, `nn`, `nc`, `cr`, `bn`, `pp`).
- Хибні варіанти (8 штук) будує гра за правилами пасток (`дошка_і_підказки.md` §2), у пакі вони не зберігаються.

#### Що перевірити тестом

- кожне завдання: відповідь, порахована з `terms`/`ops`, дорівнює `answer` (точними дробами, не float);
- `key` унікальний у всій грі; бічне завдання не збігається з жодним новим;
- у додатних групах жодна відповідь і жоден проміжний крок не від’ємні;
- у десяткових не більше 4 знаків після коми — і в умові, і у відповіді;
- рівно одна правильна картка серед 9; усі хибні відповіді різні й не дорівнюють правильній;
- хибні варіанти не залежать від знань з майбутніх рівнів (немає від’ємних у додатних групах, немає дробів у цілих);
- сходинки підказок різні, лише остання світить відповідь;
- рівень збирається з рівно 5 нових і 5 бічних, бічні — лише з `role: side` рівнів `step − 5 … step − 1`, по одному з кожного з цих п’яти рівнів.


## 📄 docs/games/implemented/арифметика/ділення.md

### ➗ Ділення — паспорт і план рівнів

> Перший крок `game-task-pack` (§8): паспорт і план рівнів. Завдань ще не згенеровано. Таблиці й приклади нижче
> порахував скрипт, тож вони точні. Інші файли папки: `README.md` (загальне), `дошка_і_підказки.md`, `від_ємні_числа_ліфт.md`.

- місце: rewrite (замінити вміст наявної гри `math:div`; `id`, `gameId` і `publishDate` лишаються)
- галактика: math
- гра: div
- gameId: math_div, вік: 6–10, зірочки: 2–3
- progression: path, рівнів (steps): 118 (було 25), tasksPerLevel: 10 (5 нових + 5 бічних на повторення), вікно повторення: 5 — по одному з кожного рівня (`ПРАВИЛА_ІГОР.md`, правило 1)
- механіка: UI_GRID_CHOICE (9 варіантів, 3×3), без змін, hasText: true
- мови: uk, en, pl (основна — uk)
- зображення: ні (усе малюється кодом: стовпчики, ліфт, смужки)
- підказки: драбина з 3 візуальних сходинок + коротка фраза; сходинки за видом чисел — у `дошка_і_підказки.md`, ліфт для від’ємних — у `від_ємні_числа_ліфт.md`
- факти: ні

#### Картка гри (`config` / `cards`)

| | uk | en | pl |
| --- | --- | --- | --- |
| label | Ділення | Division | Dzielenie |
| blurb | Ділимо порівну: від таблиці до чисел з комою, дробів і від’ємних чисел | Sharing equally: from the times table to decimals, fractions and negative numbers | Dzielimy po równo: od tabliczki do liczb z przecinkiem, ułamków i liczb ujemnych |
| intro | Ділимо порівну: дванадцять печив на три тарілки. | Sharing equally: twelve cookies on three plates. | Dzielimy po równo: dwanaście ciastek na trzy talerze. |

#### Математика

| Група | Рівні | Рівнів | Нових (×5) | Бічних (×5) | Складність нових, бали |
| --- | --- | --- | --- | --- | --- |
| A. Цілі числа | 1–30 | 30 | 150 | 150 | 0,8–9,9 (середня 3,2) |
| A−. Цілі числа: від’ємні (ліфт) | 31–42 | 12 | 60 | 60 | 1,4–9,0 (середня 3,7) |
| B. Десяткові числа | 43–62 | 20 | 100 | 100 | 1,5–9,0 (середня 3,8) |
| B−. Десяткові числа: від’ємні | 63–70 | 8 | 40 | 40 | 2,4–9,0 (середня 4,6) |
| C. Звичайні дроби | 71–90 | 20 | 100 | 100 | 1,7–9,0 (середня 3,3) |
| C−. Звичайні дроби: від’ємні | 91–98 | 8 | 40 | 40 | 2,3–9,0 (середня 4,3) |
| D. Різні типи разом | 99–113 | 15 | 75 | 75 | 2,4–9,0 (середня 6,1) |
| D−. Різні типи: від’ємні | 114–118 | 5 | 25 | 25 | 3,0–7,9 (середня 5,6) |
| **Разом** | 1–118 | **118** | **590** | **590** | 0,8–9,9 (середня 4,0) |

У пакі 1180 завдань (590 нових + 590 бічних). Підказок у грі 3540 (по 3 на кожне), але їхній текст не пишеться
окремо для кожного завдання: це шаблони за видом чисел, у які підставляються числа (`дошка_і_підказки.md` §3). Тож письмового тексту
потрібно лише на шаблони та вступи, а не 10620 рядків.

#### Як складається рівень

Рівень гри — це **10 завдань: 5 нових + 5 на повторення**.

- **5 нових** — унікальні, їх немає в жодному іншому рівні гри (`key` не повторюється в усій грі).
- **5 бічних** — повторення вивченого з попередніх п’яти рівнів (`step − 5 … step − 1`) — **по одному з кожного рівня**, а не кілька з одного. Бічне завдання — **не те саме**,
  що було в тому рівні: той самий вид (кількість чисел, розряд, переходи, знаки), але **інші числа**. У пакі кожне
  нове завдання має бічного «близнюка» (`role: "side"`) з тим самим `category`. Бічне ніколи не збігається ні з одним новим (`key` інший).
- На початку нової групи (десяткові, дроби…) повторення природно беруться з кінця попередньої групи.
- Рівень 1 нічого не повторює, тому грає свої 5 нових і 5 бічних.
- Складність залежить лише від номера рівня і складається з двох речей: **скільки чисел** у прикладі (2 → 3 → 4 → 5) і **наскільки важкі самі числа**.
  Друге рахується в балах (`складність_чисел.md`): `2 500 ÷ 100` — це 0,8 бала, а `2 586 ÷ 2` — 4,2, хоча цифр однаково. Усередині блоку бали нових завдань ростуть від рівня до рівня,
  а в межах одного рівня п’ять завдань розставлені від легшого до важчого. Бічне завдання має той самий вид і близький бал, що й його нове.

Приклади в таблицях нижче — **справжні**, їх порахував скрипт (`build/`), відповіді перевірені другим, незалежним обчисленням.
Остаточні числа пакета будуть згенеровані тим самим скриптом, із тим самим рецептом рівня.

#### План рівнів

Колонка **Склад** — скільки чисел у прикладі: `2:3, 3:2` означає «3 завдання з двох чисел і 2 з трьох».

##### A. Цілі числа


###### V1. Ділення на 2–5 (рівні 1–3)

дільник 2–5, ділене до 50. Категорія: `table-small`.

Складність блоку: 1,8–2,2 (середня 1,9).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 1 | 2:5 | 1,8 · 1,8 · 1,8 · 1,8 · 1,9 | 10 ÷ 2 = 5; 14 ÷ 2 = 7; 2 ÷ 2 = 1; 8 ÷ 2 = 4; 16 ÷ 4 = 4 | 12 ÷ 2 = 6 |
| 2 | 2:5 | 1,9 · 1,9 · 1,9 · 1,9 · 1,9 | 21 ÷ 3 = 7; 24 ÷ 4 = 6; 28 ÷ 4 = 7; 36 ÷ 4 = 9; 8 ÷ 4 = 2 | 12 ÷ 3 = 4 |
| 3 | 2:5 | 2,0 · 2,0 · 2,0 · 2,0 · 2,2 | 20 ÷ 2 = 10; 20 ÷ 5 = 4; 30 ÷ 5 = 6; 5 ÷ 5 = 1; 50 ÷ 5 = 10 | 35 ÷ 5 = 7 |

###### V2. Ділення на 6–9 (рівні 4–6)

дільник 6–9, ділене до 90. Категорія: `table-big`.

Складність блоку: 2,0–2,3 (середня 2,1).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 4 | 2:5 | 2,0 · 2,0 · 2,0 · 2,0 · 2,1 | 12 ÷ 6 = 2; 24 ÷ 6 = 4; 36 ÷ 6 = 6; 54 ÷ 6 = 9; 21 ÷ 7 = 3 | 30 ÷ 6 = 5 |
| 5 | 2:5 | 2,1 · 2,1 · 2,1 · 2,1 · 2,1 | 24 ÷ 8 = 3; 40 ÷ 8 = 5; 49 ÷ 7 = 7; 56 ÷ 8 = 7; 72 ÷ 8 = 9 | 16 ÷ 8 = 2 |
| 6 | 2:5 | 2,2 · 2,2 · 2,2 · 2,3 · 2,3 | 18 ÷ 9 = 2; 45 ÷ 9 = 5; 72 ÷ 9 = 8; 70 ÷ 7 = 10; 90 ÷ 9 = 10 | 81 ÷ 9 = 9 |

###### V3. Уся таблиця (рівні 7–8)

ділене до 100. Категорія: `table-big`.

Складність блоку: 1,8–3,3 (середня 2,3).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 7 | 2:5 | 1,8 · 1,9 · 1,9 · 1,9 · 2,0 | 16 ÷ 2 = 8; 24 ÷ 3 = 8; 27 ÷ 3 = 9; 32 ÷ 4 = 8; 25 ÷ 5 = 5 | 9 ÷ 3 = 3 |
| 8 | 2:5 | 2,2 · 2,2 · 2,7 · 2,9 · 3,3 | 54 ÷ 9 = 6; 60 ÷ 6 = 10; 33 ÷ 3 = 11; 55 ÷ 5 = 11; 99 ÷ 9 = 11 | 42 ÷ 7 = 6 |

###### V4. ÷ 10 і ÷ 100 (рівні 9–10)

нулі «забираємо». Категорія: `int-pow10`.

Складність блоку: 0,8–1,4 (середня 1,1).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 9 | 2:5 | 0,8 · 0,8 · 1,1 · 1,1 · 1,1 | 40 ÷ 10 = 4; 70 ÷ 10 = 7; 200 ÷ 10 = 20; 280 ÷ 10 = 28; 350 ÷ 10 = 35 | 50 ÷ 10 = 5 |
| 10 | 2:5 | 1,1 · 1,1 · 1,1 · 1,1 · 1,4 | 700 ÷ 100 = 7; 800 ÷ 10 = 80; 850 ÷ 10 = 85; 980 ÷ 10 = 98; 1 200 ÷ 100 = 12 | 870 ÷ 10 = 87 |

###### V5. Двоцифрове ÷ цифру (рівні 11–15)

84 ÷ 4 = 21, націло. Категорія: `int-2digit`.

Складність блоку: 2,0–3,1 (середня 2,6).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 11 | 2:5 | 2,0 · 2,0 · 2,0 · 2,1 · 2,1 | 40 ÷ 2 = 20; 60 ÷ 2 = 30; 80 ÷ 2 = 40; 60 ÷ 3 = 20; 80 ÷ 4 = 20 | 90 ÷ 3 = 30 |
| 12 | 2:5 | 2,6 · 2,6 · 2,6 · 2,6 · 2,6 | 22 ÷ 2 = 11; 24 ÷ 2 = 12; 28 ÷ 2 = 14; 30 ÷ 2 = 15; 52 ÷ 2 = 26 | 62 ÷ 2 = 31 |
| 13 | 2:5 | 2,6 · 2,6 · 2,6 · 2,6 · 2,7 | 34 ÷ 2 = 17; 36 ÷ 2 = 18; 70 ÷ 2 = 35; 90 ÷ 2 = 45; 54 ÷ 3 = 18 | 46 ÷ 2 = 23 |
| 14 | 2:5 | 2,6 · 2,6 · 2,7 · 2,7 · 2,8 | 64 ÷ 2 = 32; 94 ÷ 2 = 47; 72 ÷ 3 = 24; 99 ÷ 3 = 33; 76 ÷ 4 = 19 | 38 ÷ 2 = 19 |
| 15 | 2:5 | 2,7 · 2,8 · 2,9 · 2,9 · 3,1 | 51 ÷ 3 = 17; 44 ÷ 4 = 11; 70 ÷ 5 = 14; 80 ÷ 5 = 16; 98 ÷ 7 = 14 | 66 ÷ 3 = 22 |

###### V6. Трицифрове ÷ цифру (рівні 16–19)

636 ÷ 6 = 106; дільник від 3 росте до 9. Категорія: `int-3digit`.

Складність блоку: 2,9–4,4 (середня 3,6).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 16 | 2:5 | 2,9 · 3,0 · 3,1 · 3,2 · 3,4 | 138 ÷ 2 = 69; 231 ÷ 3 = 77; 500 ÷ 2 = 250; 365 ÷ 5 = 73; 434 ÷ 7 = 62 | 154 ÷ 2 = 77 |
| 17 | 2:5 | 3,2 · 3,2 · 3,4 · 3,7 · 3,7 | 903 ÷ 3 = 301; 930 ÷ 3 = 310; 581 ÷ 7 = 83; 226 ÷ 2 = 113; 486 ÷ 2 = 243 | 160 ÷ 5 = 32 |
| 18 | 2:5 | 3,6 · 3,7 · 3,7 · 3,9 · 3,9 | 783 ÷ 9 = 87; 308 ÷ 2 = 154; 960 ÷ 8 = 120; 444 ÷ 3 = 148; 768 ÷ 3 = 256 | 702 ÷ 9 = 78 |
| 19 | 2:5 | 3,9 · 3,9 · 4,1 · 4,3 · 4,4 | 564 ÷ 3 = 188; 984 ÷ 3 = 328; 635 ÷ 5 = 127; 798 ÷ 6 = 133; 987 ÷ 7 = 141 | 576 ÷ 3 = 192 |

###### V7. Круглі числа (рівні 20–22)

2 400 ÷ 6 = 400, 560 ÷ 80 = 7. Категорія: `int-round`.

Складність блоку: 1,4–3,5 (середня 2,7).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 20 | 2:5 | 1,4 · 2,2 · 2,3 · 2,4 · 2,4 | 2 000 ÷ 10 = 200; 270 ÷ 30 = 9; 400 ÷ 20 = 20; 360 ÷ 4 = 90; 360 ÷ 90 = 4 | 9 000 ÷ 10 = 900 |
| 21 | 2:5 | 2,5 · 2,6 · 2,8 · 2,9 · 2,9 | 360 ÷ 6 = 60; 630 ÷ 7 = 90; 1 000 ÷ 50 = 20; 2 000 ÷ 5 = 400; 5 600 ÷ 70 = 80 | 180 ÷ 6 = 30 |
| 22 | 2:5 | 2,9 · 3,1 · 3,2 · 3,2 · 3,5 | 6 400 ÷ 80 = 80; 3 500 ÷ 7 = 500; 24 000 ÷ 40 = 600; 6 300 ÷ 9 = 700; 81 000 ÷ 90 = 900 | 1 600 ÷ 80 = 20 |

###### V8. ÷ 11, ÷ 12, ÷ круглий десяток (рівні 23–25)

132 ÷ 12 = 11. Категорія: `int-2digit`.

Складність блоку: 1,8–4,0 (середня 2,5).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 23 | 2:5 | 1,8 · 1,9 · 2,2 · 2,2 · 2,3 | 40 ÷ 20 = 2; 90 ÷ 30 = 3; 120 ÷ 30 = 4; 210 ÷ 30 = 7; 140 ÷ 70 = 2 | 60 ÷ 20 = 3 |
| 24 | 2:5 | 2,3 · 2,3 · 2,3 · 2,3 · 2,4 | 210 ÷ 70 = 3; 350 ÷ 50 = 7; 420 ÷ 70 = 6; 630 ÷ 70 = 9; 160 ÷ 80 = 2 | 180 ÷ 60 = 3 |
| 25 | 2:5 | 2,4 · 2,4 · 3,7 · 3,7 · 4,0 | 450 ÷ 90 = 5; 640 ÷ 80 = 8; 24 ÷ 12 = 2; 66 ÷ 11 = 6; 108 ÷ 12 = 9 | 270 ÷ 90 = 3 |

###### V9. Три числа (рівні 26–27)

48 ÷ 2 ÷ 4. Категорія: `int-chain`.

Складність блоку: 3,8–6,2 (середня 4,8).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 26 | 3:5 | 3,8 · 3,8 · 4,0 · 4,1 · 4,5 | 12 ÷ 3 ÷ 2 = 2; 18 ÷ 3 ÷ 3 = 2; 40 ÷ 4 ÷ 2 = 5; 60 ÷ 3 ÷ 4 = 5; 120 ÷ 4 ÷ 5 = 6 | 27 ÷ 3 ÷ 3 = 3 |
| 27 | 3:5 | 4,8 · 5,1 · 5,5 · 5,8 · 6,2 | 96 ÷ 4 ÷ 4 = 6; 135 ÷ 3 ÷ 5 = 9; 88 ÷ 2 ÷ 4 = 11; 108 ÷ 3 ÷ 3 = 12; 275 ÷ 5 ÷ 5 = 11 | 60 ÷ 4 ÷ 3 = 5 |

###### V10. Чотири-п’ять чисел (рівні 28–30)

малі дільники 2 і 3: 96 ÷ 2 ÷ 2 ÷ 3. Категорія: `int-chain`.

Складність блоку: 5,6–9,9 (середня 7,9).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 28 | 4:5 | 5,6 · 5,6 · 5,7 · 6,1 · 6,1 | 12 ÷ 3 ÷ 2 ÷ 2 = 1; 8 ÷ 2 ÷ 2 ÷ 2 = 1; 18 ÷ 2 ÷ 3 ÷ 3 = 1; 60 ÷ 2 ÷ 3 ÷ 2 = 5; 90 ÷ 3 ÷ 3 ÷ 2 = 5 | 24 ÷ 3 ÷ 2 ÷ 2 = 2 |
| 29 | 4:2, 5:3 | 6,4 · 6,5 · 9,1 · 9,2 · 9,2 | 32 ÷ 2 ÷ 2 ÷ 2 = 4; 36 ÷ 3 ÷ 2 ÷ 2 = 3; 48 ÷ 2 ÷ 2 ÷ 3 ÷ 2 = 2; 96 ÷ 2 ÷ 3 ÷ 2 ÷ 2 = 4; 96 ÷ 3 ÷ 2 ÷ 2 ÷ 2 = 4 | 24 ÷ 2 ÷ 2 ÷ 2 = 3 |
| 30 | 5:5 | 9,6 · 9,6 · 9,6 · 9,7 · 9,9 | 108 ÷ 2 ÷ 3 ÷ 3 ÷ 2 = 3; 144 ÷ 2 ÷ 3 ÷ 3 ÷ 2 = 4; 162 ÷ 3 ÷ 2 ÷ 3 ÷ 3 = 3; 162 ÷ 3 ÷ 3 ÷ 3 ÷ 2 = 3; 96 ÷ 2 ÷ 2 ÷ 2 ÷ 3 = 4 | 144 ÷ 3 ÷ 3 ÷ 2 ÷ 2 = 4 |

##### A−. Цілі числа: від’ємні (ліфт)


###### VN1. Мінус на плюс (рівні 31–33)

−12 ÷ 3; ліфт опустився на 12 поверхів за 3 однакові поїздки. Категорія: `neg-table`.

Складність блоку: 2,4–2,9 (середня 2,6).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 31 | 2:5 | 2,6 · 2,4 · 2,6 · 2,4 · 2,5 | 12 ÷ (−6) = −2; −18 ÷ 2 = −9; −54 ÷ 6 = −9; −8 ÷ 2 = −4; 16 ÷ (−4) = −4 | 24 ÷ (−6) = −4 |
| 32 | 2:5 | 2,5 · 2,7 · 2,7 · 2,5 · 2,7 | −16 ÷ 4 = −4; −40 ÷ 8 = −5; 49 ÷ (−7) = −7; −32 ÷ 4 = −8; −72 ÷ 8 = −9 | −28 ÷ 4 = −7 |
| 33 | 2:5 | 2,8 · 2,6 · 2,6 · 2,9 · 2,9 | 36 ÷ (−9) = −4; 20 ÷ (−2) = −10; 30 ÷ (−5) = −6; 80 ÷ (−8) = −10; −90 ÷ 9 = −10 | 27 ÷ (−9) = −3 |

###### VN2. Мінус на мінус (рівні 34–36)

−12 ÷ (−3) = 4: скільки спусків по 3 поміщається в 12 вниз. Категорія: `neg-table`.

Складність блоку: 2,4–3,9 (середня 2,8).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 34 | 2:5 | 2,4 · 2,4 · 2,5 · 2,5 · 2,6 | −14 ÷ (−2) = 7; −8 ÷ (−2) = 4; −24 ÷ (−4) = 6; −36 ÷ (−4) = 9; −15 ÷ (−5) = 3 | −10 ÷ (−2) = 5 |
| 35 | 2:5 | 2,6 · 2,6 · 2,7 · 2,7 · 2,7 | −24 ÷ (−6) = 4; −40 ÷ (−5) = 8; −30 ÷ (−3) = 10; −28 ÷ (−7) = 4; −64 ÷ (−8) = 8 | −54 ÷ (−6) = 9 |
| 36 | 2:5 | 2,8 · 2,8 · 3,2 · 3,7 · 3,9 | −18 ÷ (−9) = 2; −81 ÷ (−9) = 9; −24 ÷ (−2) = 12; −84 ÷ (−7) = 12; −99 ÷ (−9) = 11 | −27 ÷ (−9) = 3 |

###### VN3. Усі знаки: більші числа (рівні 37–39)

−840 ÷ 4, 4 500 ÷ (−100). Категорія: `neg-int`.

Складність блоку: 1,4–3,6 (середня 2,5).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 37 | 2:5 | 1,4 · 1,7 · 1,7 · 2,7 · 2,7 | 20 ÷ (−10) = −2; 140 ÷ (−10) = −14; −150 ÷ 10 = −15; −40 ÷ (−8) = 5; −90 ÷ 3 = −30 | 50 ÷ (−10) = −5 |
| 38 | 2:5 | 3,2 · 3,2 · 3,2 · 3,2 · 1,7 | −24 ÷ 2 = −12; −22 ÷ 2 = −11; −58 ÷ (−2) = 29; 86 ÷ (−2) = −43; 650 ÷ (−10) = −65 | −96 ÷ 2 = −48 |
| 39 | 2:5 | 1,7 · 3,4 · 1,7 · 3,6 · 2,0 | 700 ÷ (−10) = −70; −72 ÷ (−4) = 18; −830 ÷ (−10) = 83; −78 ÷ (−6) = 13; −1 000 ÷ 100 = −10 | 420 ÷ (−10) = −42 |

###### VN4. Три-чотири числа зі знаками (рівні 40–42)

−48 ÷ 2 ÷ (−4). Категорія: `neg-chain`.

Складність блоку: 4,4–9,0 (середня 6,7).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 40 | 3:5 | 4,4 · 4,4 · 4,5 · 4,8 · 4,8 | 18 ÷ 3 ÷ (−3) = −2; 32 ÷ (−4) ÷ (−2) = 4; −24 ÷ 3 ÷ (−4) = 2; 80 ÷ (−4) ÷ 5 = −4; −90 ÷ 3 ÷ 3 = −10 | 16 ÷ (−4) ÷ (−2) = 2 |
| 41 | 3:2, 4:3 | 5,1 · 5,2 · 8,0 · 8,2 · 8,3 | −100 ÷ 5 ÷ (−2) = 10; −70 ÷ (−2) ÷ 5 = 7; 350 ÷ (−5) ÷ (−5) ÷ 2 = 7; −450 ÷ (−3) ÷ (−3) ÷ (−5) = 10; −168 ÷ 3 ÷ 2 ÷ 4 = −7 | 24 ÷ 2 ÷ (−2) = −6 |
| 42 | 4:5 | 8,4 · 8,6 · 8,6 · 8,8 · 9,0 | −288 ÷ 3 ÷ (−3) ÷ (−4) = −8; 216 ÷ (−2) ÷ 4 ÷ 3 = −9; 88 ÷ (−2) ÷ (−2) ÷ (−2) = −11; 420 ÷ (−4) ÷ (−3) ÷ (−5) = −7; −525 ÷ 5 ÷ 5 ÷ 3 = −7 | −224 ÷ 4 ÷ 2 ÷ (−4) = 7 |

##### B. Десяткові числа


###### VB1. Десяткове ÷ цифру (рівні 43–46)

4,8 ÷ 2 = 2,4. Категорія: `dec-whole`.

Складність блоку: 3,0–4,0 (середня 3,6).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 43 | 2:5 | 3,0 · 3,1 · 3,3 · 3,3 · 3,4 | 4,6 ÷ 2 = 2,3; 7,8 ÷ 3 = 2,6; 11 ÷ 5 = 2,2; 16 ÷ 5 = 3,2; 10,2 ÷ 3 = 3,4 | 6,6 ÷ 2 = 3,3 |
| 44 | 2:5 | 3,3 · 3,4 · 3,4 · 3,5 · 3,6 | 38 ÷ 5 = 7,6; 14,7 ÷ 3 = 4,9; 24,6 ÷ 3 = 8,2; 38,8 ÷ 4 = 9,7; 46,5 ÷ 5 = 9,3 | 11,6 ÷ 2 = 5,8 |
| 45 | 2:5 | 3,6 · 3,6 · 3,7 · 3,8 · 3,8 | 11,5 ÷ 5 = 2,3; 8,8 ÷ 8 = 1,1; 15,6 ÷ 6 = 2,6; 23,1 ÷ 7 = 3,3; 54,6 ÷ 7 = 7,8 | 44,5 ÷ 5 = 8,9 |
| 46 | 2:5 | 3,8 · 3,9 · 3,9 · 4,0 · 4,0 | 13,3 ÷ 7 = 1,9; 28,8 ÷ 8 = 3,6; 55,2 ÷ 8 = 6,9; 43,2 ÷ 9 = 4,8; 86,4 ÷ 9 = 9,6 | 69,3 ÷ 7 = 9,9 |

###### VB2. Соті ÷ цифру (рівні 47–49)

1,25 ÷ 5 = 0,25. Категорія: `dec-whole`.

Складність блоку: 2,4–5,0 (середня 3,8).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 47 | 2:5 | 2,4 · 3,0 · 3,2 · 3,2 · 3,2 | 0,1 ÷ 2 = 0,05; 1,1 ÷ 2 = 0,55; 0,6 ÷ 4 = 0,15; 2,6 ÷ 4 = 0,65; 3,8 ÷ 4 = 0,95 | 0,2 ÷ 4 = 0,05 |
| 48 | 2:5 | 3,6 · 3,6 · 3,6 · 4,1 · 4,1 | 2,75 ÷ 5 = 0,55; 4,75 ÷ 5 = 0,95; 7,6 ÷ 8 = 0,95; 2,9 ÷ 2 = 1,45; 3,5 ÷ 2 = 1,75 | 3,6 ÷ 8 = 0,45 |
| 49 | 2:5 | 4,4 · 4,6 · 4,6 · 5,0 · 5,0 | 5,4 ÷ 4 = 1,35; 6,75 ÷ 5 = 1,35; 8,75 ÷ 5 = 1,75; 10,8 ÷ 8 = 1,35; 15,6 ÷ 8 = 1,95 | 5,8 ÷ 4 = 1,45 |

###### VB3. ÷ 10, 100, 1 000 (рівні 50–52)

кома «їде» ліворуч. Категорія: `dec-shift`.

Складність блоку: 1,5–2,1 (середня 1,9).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 50 | 2:5 | 1,5 · 1,5 · 1,8 · 1,8 · 1,8 | 33,3 ÷ 100 = 0,333; 55,4 ÷ 100 = 0,554; 214,2 ÷ 100 = 2,142; 294,6 ÷ 100 = 2,946; 387,6 ÷ 100 = 3,876 | 6,25 ÷ 10 = 0,625 |
| 51 | 2:5 | 1,8 · 1,8 · 1,8 · 1,8 · 1,8 | 385,2 ÷ 100 = 3,852; 446,7 ÷ 100 = 4,467; 569,2 ÷ 100 = 5,692; 736,6 ÷ 10 = 73,66; 847,6 ÷ 10 = 84,76 | 657,2 ÷ 10 = 65,72 |
| 52 | 2:5 | 2,1 · 2,1 · 2,1 · 2,1 · 2,1 | 115,13 ÷ 10 = 11,513; 439,24 ÷ 10 = 43,924; 482,17 ÷ 100 = 4,8217; 827,18 ÷ 100 = 8,2718; 994,45 ÷ 10 = 99,445 | 264,18 ÷ 10 = 26,418 |

###### VB4. Ціле ÷ ціле = десяткове (рівні 53–56)

9 ÷ 2 = 4,5; 3 ÷ 4 = 0,75. Категорія: `dec-result`.

Складність блоку: 2,2–6,8 (середня 4,3).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 53 | 2:5 | 2,2 · 3,0 · 3,0 · 3,2 · 3,6 | 6 ÷ 20 = 0,3; 11 ÷ 20 = 0,55; 68 ÷ 20 = 3,4; 30 ÷ 4 = 7,5; 36 ÷ 8 = 4,5 | 10 ÷ 20 = 0,5 |
| 54 | 2:5 | 3,3 · 3,5 · 4,1 · 4,1 · 4,1 | 43 ÷ 5 = 8,6; 81 ÷ 20 = 4,05; 45 ÷ 2 = 22,5; 75 ÷ 20 = 3,75; 91 ÷ 2 = 45,5 | 21 ÷ 5 = 4,2 |
| 55 | 2:5 | 4,1 · 4,1 · 4,6 · 4,6 · 5,0 | 87 ÷ 2 = 43,5; 97 ÷ 20 = 4,85; 64 ÷ 5 = 12,8; 69 ÷ 5 = 13,8; 66 ÷ 8 = 8,25 | 57 ÷ 20 = 2,85 |
| 56 | 2:5 | 4,9 · 5,6 · 6,4 · 6,4 · 6,8 | 83 ÷ 4 = 20,75; 67 ÷ 4 = 16,75; 15 ÷ 8 = 1,875; 67 ÷ 8 = 8,375; 8 ÷ 25 = 0,32 | 81 ÷ 4 = 20,25 |

###### VB5. Десяткове ÷ десяткове (рівні 57–59)

0,6 ÷ 0,2 = 3. Категорія: `dec-dec`.

Складність блоку: 2,2–3,6 (середня 2,6).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 57 | 2:5 | 2,2 · 2,3 · 2,3 · 2,3 · 2,4 | 0,6 ÷ 0,2 = 3; 0,8 ÷ 0,4 = 2; 1,8 ÷ 0,3 = 6; 2,8 ÷ 0,4 = 7; 1,2 ÷ 0,6 = 2 | 1,8 ÷ 0,2 = 9 |
| 58 | 2:5 | 2,4 · 2,4 · 2,4 · 2,5 · 2,5 | 2,5 ÷ 0,5 = 5; 3,6 ÷ 0,6 = 6; 4,9 ÷ 0,7 = 7; 3,2 ÷ 0,8 = 4; 5,6 ÷ 0,8 = 7 | 4,2 ÷ 0,6 = 7 |
| 59 | 2:5 | 2,6 · 2,6 · 3,2 · 3,3 · 3,6 | 3,6 ÷ 0,9 = 4; 8,1 ÷ 0,9 = 9; 4,4 ÷ 0,4 = 11; 6 ÷ 0,5 = 12; 9,6 ÷ 0,8 = 12 | 4,5 ÷ 0,9 = 5 |

###### VB6. Три-чотири числа (рівні 60–62)

7,2 ÷ 2 ÷ 3. Категорія: `dec-chain`.

Складність блоку: 4,1–9,0 (середня 6,6).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 60 | 3:5 | 4,1 · 4,3 · 4,6 · 4,7 · 4,9 | 2 ÷ 2 ÷ 2 = 0,5; 4 ÷ 2 ÷ 5 = 0,4; 0,8 ÷ 4 ÷ 2 = 0,1; 1,6 ÷ 4 ÷ 4 = 0,1; 15 ÷ 3 ÷ 2 = 2,5 | 4 ÷ 4 ÷ 2 = 0,5 |
| 61 | 3:2, 4:3 | 4,9 · 5,3 · 7,7 · 7,8 · 8,0 | 6 ÷ 2 ÷ 2 = 1,5; 18 ÷ 3 ÷ 5 = 1,2; 6,4 ÷ 2 ÷ 4 ÷ 2 = 0,4; 5,4 ÷ 3 ÷ 3 ÷ 3 = 0,2; 6,4 ÷ 4 ÷ 4 ÷ 4 = 0,1 | 10 ÷ 2 ÷ 2 = 2,5 |
| 62 | 4:5 | 8,1 · 8,4 · 8,6 · 8,8 · 9,0 | 48 ÷ 4 ÷ 2 ÷ 5 = 1,2; 9 ÷ 3 ÷ 4 ÷ 3 = 0,25; 60 ÷ 5 ÷ 5 ÷ 3 = 0,8; 90 ÷ 3 ÷ 4 ÷ 5 = 1,5; 48 ÷ 5 ÷ 4 ÷ 4 = 0,6 | 54 ÷ 3 ÷ 3 ÷ 5 = 1,2 |

##### B−. Десяткові числа: від’ємні


###### VBN1. Від’ємні ÷ цифру (рівні 63–64)

−4,8 ÷ 2. Категорія: `dec-neg`.

Складність блоку: 3,6–4,6 (середня 4,2).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 63 | 2:5 | 3,6 · 3,7 · 3,9 · 3,9 · 4,0 | −13 ÷ 2 = −6,5; −8,7 ÷ 3 = −2,9; −14,6 ÷ 2 = −7,3; −8 ÷ 5 = −1,6; −25,2 ÷ 3 = −8,4 | −3,6 ÷ 2 = −1,8 |
| 64 | 2:5 | 4,4 · 4,4 · 4,5 · 4,6 · 4,6 | −46,9 ÷ 7 = −6,7; 51,1 ÷ (−7) = −7,3; −70,4 ÷ 8 = −8,8; −37,8 ÷ 9 = −4,2; 87,3 ÷ (−9) = −9,7 | −44,1 ÷ 7 = −6,3 |

###### VBN2. Від’ємне ÷ від’ємне (рівні 65–66)

−0,6 ÷ (−0,2). Категорія: `dec-neg`.

Складність блоку: 2,8–4,6 (середня 3,3).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 65 | 2:5 | 2,8 · 2,8 · 2,9 · 2,9 · 3,0 | −0,8 ÷ (−0,2) = 4; −1,8 ÷ (−0,2) = 9; −1,2 ÷ (−0,3) = 4; −3,2 ÷ (−0,4) = 8; −1,5 ÷ (−0,5) = 3 | −1 ÷ (−0,2) = 5 |
| 66 | 2:5 | 3,1 · 3,3 · 3,7 · 4,0 · 4,6 | −7,2 ÷ (−0,8) = 9; −8 ÷ (−0,8) = 10; −3,6 ÷ (−0,3) = 12; −6,6 ÷ (−0,6) = 11; −10,8 ÷ (−0,9) = 12 | −4,2 ÷ (−0,7) = 6 |

###### VBN3. Усі знаки: зсув коми й соті (рівні 67–68)

−35 ÷ 100. Категорія: `dec-neg`.

Складність блоку: 2,4–5,6 (середня 4,3).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 67 | 2:5 | 3,0 · 3,6 · 3,6 · 3,8 · 2,4 | −0,1 ÷ (−2) = 0,05; 0,9 ÷ (−2) = −0,45; 1,7 ÷ (−2) = −0,85; 3,8 ÷ (−4) = −0,95; −403,4 ÷ 1 000 = −0,4034 | −0,2 ÷ (−4) = 0,05 |
| 68 | 2:5 | 5,0 · 5,0 · 5,1 · 5,6 · 5,6 | −4,6 ÷ (−4) = 1,15; −7,4 ÷ (−4) = 1,85; −7,25 ÷ 5 = −1,45; −14 ÷ (−8) = 1,75; 15,6 ÷ (−8) = −1,95 | −6,6 ÷ (−4) = 1,65 |

###### VBN4. Три-чотири числа зі знаками (рівні 69–70)

ланцюжок із від’ємними, знак за кількістю мінусів. Категорія: `dec-neg`.

Складність блоку: 4,8–9,0 (середня 6,9).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 69 | 3:5 | 4,8 · 4,9 · 5,1 · 5,1 · 5,3 | −4 ÷ (−4) ÷ (−2) = −0,5; −6 ÷ 3 ÷ (−4) = 0,5; 0,8 ÷ 2 ÷ (−2) = −0,2; −2,4 ÷ (−3) ÷ 2 = 0,4; 4 ÷ (−5) ÷ 2 = −0,4 | −4 ÷ 4 ÷ (−2) = 0,5 |
| 70 | 4:5 | 8,5 · 8,6 · 8,6 · 8,7 · 9,0 | 4,8 ÷ 4 ÷ (−3) ÷ 2 = −0,2; 36 ÷ (−2) ÷ 3 ÷ 5 = −1,2; −7,5 ÷ 3 ÷ 5 ÷ (−5) = 0,1; −96 ÷ 4 ÷ 4 ÷ (−4) = 1,5; 36 ÷ 3 ÷ (−5) ÷ 3 = −0,8 | −36 ÷ 2 ÷ 3 ÷ 4 = −1,5 |

##### C. Звичайні дроби


###### VC1. Дріб ÷ ціле (рівні 71–74)

3/4 ÷ 3 = 1/4. Категорія: `frac-whole`.

Складність блоку: 1,7–3,3 (середня 2,2).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 71 | 2:5 | 1,7 · 1,8 · 1,9 · 1,9 · 2,0 | 1/2 ÷ 2 = 1/4; 3/5 ÷ 2 = 3/10; 3/7 ÷ 2 = 3/14; 5/7 ÷ 2 = 5/14; 2/7 ÷ 3 = 2/21 | 1/3 ÷ 2 = 1/6 |
| 72 | 2:5 | 1,9 · 2,0 · 2,1 · 2,1 · 2,2 | 5/6 ÷ 2 = 5/12; 5/7 ÷ 3 = 5/21; 1/4 ÷ 2 = 1/8; 4/5 ÷ 5 = 4/25; 1/8 ÷ 2 = 1/16 | 4/5 ÷ 3 = 4/15 |
| 73 | 2:5 | 2,1 · 2,2 · 2,3 · 2,3 · 2,5 | 5/8 ÷ 3 = 5/24; 1/8 ÷ 4 = 1/32; 2/5 ÷ 2 = 1/5; 6/7 ÷ 5 = 6/35; 3/4 ÷ 4 = 3/16 | 5/6 ÷ 4 = 5/24 |
| 74 | 2:5 | 2,4 · 2,5 · 2,7 · 2,8 · 3,3 | 1/8 ÷ 6 = 1/48; 4/5 ÷ 4 = 1/5; 3/5 ÷ 6 = 1/10; 3/7 ÷ 6 = 1/14; 3/8 ÷ 6 = 1/16 | 5/7 ÷ 6 = 5/42 |

###### VC2. Ціле ÷ дріб (рівні 75–78)

3 ÷ 1/2 = 6: скільки половинок у трьох. Категорія: `whole-frac`.

Складність блоку: 1,7–3,5 (середня 2,3).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 75 | 2:5 | 1,7 · 1,8 · 1,8 · 1,9 · 1,9 | 2 ÷ 1/2 = 4; 3 ÷ 1/3 = 9; 4 ÷ 1/2 = 8; 3 ÷ 3/5 = 5; 8 ÷ 1/2 = 16 | 3 ÷ 1/2 = 6 |
| 76 | 2:5 | 1,9 · 1,9 · 2,0 · 2,1 · 2,2 | 6 ÷ 2/3 = 9; 7 ÷ 1/2 = 14; 8 ÷ 1/3 = 24; 6 ÷ 1/5 = 30; 7 ÷ 1/5 = 35 | 3 ÷ 3/4 = 4 |
| 77 | 2:5 | 2,1 · 2,2 · 2,3 · 2,4 · 2,7 | 6 ÷ 3/4 = 8; 6 ÷ 3/5 = 10; 8 ÷ 4/5 = 10; 2 ÷ 5/6 = 2 2/5; 7 ÷ 3/5 = 11 2/3 | 5 ÷ 1/6 = 30 |
| 78 | 2:5 | 2,4 · 2,5 · 2,8 · 3,1 · 3,5 | 9 ÷ 3/5 = 15; 5 ÷ 3/4 = 6 2/3; 2 ÷ 4/5 = 2 1/2; 7 ÷ 4/5 = 8 3/4; 9 ÷ 4/5 = 11 1/4 | 5 ÷ 2/3 = 7 1/2 |

###### VC3. Дріб ÷ дріб (рівні 79–82)

1/2 ÷ 1/4 = 2. Категорія: `frac-frac`.

Складність блоку: 1,7–4,0 (середня 2,5).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 79 | 2:5 | 1,7 · 1,8 · 1,9 · 1,9 · 2,3 | 1/2 ÷ 1/2 = 1; 1/7 ÷ 1/7 = 1; 1/2 ÷ 5/7 = 7/10; 2/5 ÷ 2/5 = 1; 1/5 ÷ 1/6 = 1 1/5 | 1/5 ÷ 1/2 = 2/5 |
| 80 | 2:5 | 1,9 · 2,3 · 2,4 · 2,4 · 2,5 | 2/3 ÷ 3/4 = 8/9; 1/2 ÷ 3/4 = 2/3; 2/3 ÷ 3/5 = 1 1/9; 2/3 ÷ 1/8 = 5 1/3; 6/7 ÷ 2/7 = 3 | 3/4 ÷ 1/4 = 3 |
| 81 | 2:5 | 2,5 · 2,5 · 2,7 · 2,7 · 3,0 | 1/6 ÷ 3/8 = 4/9; 4/7 ÷ 4/7 = 1; 1/7 ÷ 4/7 = 1/4; 3/8 ÷ 3/4 = 1/2; 3/4 ÷ 2/3 = 1 1/8 | 1/6 ÷ 3/4 = 2/9 |
| 82 | 2:5 | 2,8 · 3,0 · 3,2 · 3,5 · 4,0 | 1/4 ÷ 1/6 = 1 1/2; 5/6 ÷ 1/4 = 3 1/3; 3/7 ÷ 2/7 = 1 1/2; 5/8 ÷ 1/6 = 3 3/4; 5/7 ÷ 4/7 = 1 1/4 | 1/7 ÷ 5/7 = 1/5 |

###### VC4. Мішане число ÷ (рівні 83–86)

1 1/2 ÷ 3. Категорія: `frac-mixed`.

Складність блоку: 2,8–5,6 (середня 3,8).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 83 | 2:5 | 2,8 · 2,9 · 3,1 · 3,2 · 3,3 | 1 2/3 ÷ 2 = 5/6; 2 1/2 ÷ 6 = 5/12; 2 4/5 ÷ 3 = 14/15; 1 5/6 ÷ 4 = 11/24; 2 1/6 ÷ 5 = 13/30 | 1 1/2 ÷ 5 = 3/10 |
| 84 | 2:5 | 3,2 · 3,4 · 3,5 · 3,6 · 3,7 | 1 3/5 ÷ 5 = 8/25; 2 1/2 ÷ 5 = 1/2; 2 1/4 ÷ 3 = 3/4; 2 2/5 ÷ 1/2 = 4 4/5; 3 4/5 ÷ 3 = 1 4/15 | 1 1/6 ÷ 5 = 7/30 |
| 85 | 2:5 | 3,6 · 3,6 · 3,9 · 4,0 · 4,1 | 2 5/6 ÷ 2 = 1 5/12; 3 5/6 ÷ 6 = 23/36; 1 2/5 ÷ 1/6 = 8 2/5; 1 2/3 ÷ 2/3 = 2 1/2; 3 3/4 ÷ 6 = 5/8 | 1 1/3 ÷ 3/5 = 2 2/9 |
| 86 | 2:5 | 4,1 · 4,3 · 4,4 · 4,7 · 5,6 | 2 1/3 ÷ 2/3 = 3 1/2; 2 1/4 ÷ 2/3 = 3 3/8; 3 3/4 ÷ 3 = 1 1/4; 3 1/6 ÷ 1/3 = 9 1/2; 3 5/6 ÷ 5/6 = 4 3/5 | 3 2/3 ÷ 1/5 = 18 1/3 |

###### VC5. Три-чотири числа (рівні 87–90)

дріб ÷ ціле ÷ ціле, ціле ÷ дріб ÷ ціле. Категорія: `frac-chain`.

Складність блоку: 3,5–9,0 (середня 5,9).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 87 | 3:5 | 3,5 · 3,6 · 3,9 · 3,9 · 4,2 | 2 ÷ 1/2 ÷ 4 = 1; 4 ÷ 1/2 ÷ 2 = 4; 4 ÷ 2/5 ÷ 2 = 5; 8 ÷ 1/2 ÷ 2 = 8; 3/5 ÷ 2 ÷ 4 = 3/40 | 2 ÷ 2/3 ÷ 3 = 1 |
| 88 | 3:4, 4:1 | 4,0 · 4,1 · 4,3 · 4,4 · 6,8 | 5 ÷ 5/6 ÷ 2 = 3; 5 ÷ 1/4 ÷ 4 = 5; 7 ÷ 1/4 ÷ 4 = 7; 3/4 ÷ 5 ÷ 2 = 3/40; 4/7 ÷ 4 ÷ 2 ÷ 2 = 1/28 | 8 ÷ 2/3 ÷ 3 = 4 |
| 89 | 4:5 | 6,5 · 6,6 · 7,1 · 7,4 · 7,7 | 9 ÷ 1/4 ÷ 3 ÷ 4 = 3; 8 ÷ 1/3 ÷ 3 ÷ 5 = 1 3/5; 9 ÷ 3/5 ÷ 3 ÷ 4 = 1 1/4; 2 ÷ 1/2 ÷ 3 ÷ 2 = 2/3; 2 ÷ 1/4 ÷ 3 ÷ 4 = 2/3 | 7 ÷ 1/2 ÷ 2 ÷ 4 = 1 3/4 |
| 90 | 4:5 | 7,3 · 7,9 · 8,2 · 8,4 · 9,0 | 8 ÷ 1/5 ÷ 2 ÷ 3 = 6 2/3; 3 ÷ 3/5 ÷ 4 ÷ 4 = 5/16; 6 ÷ 3/5 ÷ 3 ÷ 5 = 2/3; 6 ÷ 2/3 ÷ 2 ÷ 4 = 1 1/8; 8 ÷ 2/5 ÷ 3 ÷ 2 = 3 1/3 | 4/7 ÷ 2 ÷ 4 ÷ 2 = 1/28 |

##### C−. Звичайні дроби: від’ємні


###### VCN1. Від’ємний дріб ÷ ціле (рівні 91–92)

−3/4 ÷ 3. Категорія: `frac-neg`.

Складність блоку: 2,3–3,9 (середня 2,9).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 91 | 2:5 | 2,3 · 2,4 · 2,5 · 2,5 · 2,6 | −1/2 ÷ 2 = −1/4; 1/3 ÷ (−4) = −1/12; 1/6 ÷ (−3) = −1/18; 5/6 ÷ (−2) = −5/12; 1/8 ÷ (−3) = −1/24 | −1/3 ÷ 2 = −1/6 |
| 92 | 2:5 | 3,0 · 3,1 · 3,3 · 3,4 · 3,9 | 3/4 ÷ (−3) = −1/4; −5/8 ÷ 6 = −5/48; −4/5 ÷ 6 = −2/15; 5/7 ÷ (−5) = −1/7; 3/8 ÷ (−6) = −1/16 | 5/7 ÷ (−6) = −5/42 |

###### VCN2. Від’ємний дріб ÷ від’ємний (рівні 93–94)

−1/2 ÷ (−1/4). Категорія: `frac-neg`.

Складність блоку: 2,3–4,5 (середня 3,2).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 93 | 2:5 | 2,3 · 2,4 · 2,4 · 2,5 · 2,9 | −1/2 ÷ (−1/2) = 1; −1/3 ÷ (−3/5) = 5/9; −2/3 ÷ (−1/3) = 2; −2/3 ÷ (−3/4) = 8/9; −1/3 ÷ (−1/7) = 2 1/3 | −1/2 ÷ (−2/3) = 3/4 |
| 94 | 2:5 | 3,4 · 3,5 · 3,8 · 4,0 · 4,5 | −3/4 ÷ (−1/7) = 5 1/4; −1/7 ÷ (−6/7) = 1/6; −3/7 ÷ (−6/7) = 1/2; −3/4 ÷ (−3/5) = 1 1/4; −7/8 ÷ (−3/8) = 2 1/3 | −1/4 ÷ (−1/6) = 1 1/2 |

###### VCN3. Мішані числа зі знаками (рівні 95–96)

−1 1/2 ÷ 3. Категорія: `frac-neg`.

Складність блоку: 3,3–6,0 (середня 4,4).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 95 | 2:5 | 3,3 · 3,5 · 3,6 · 3,7 · 3,9 | −1 1/2 ÷ 1/2 = −3; −3 1/2 ÷ (−1/2) = 7; −2 1/3 ÷ (−6) = 7/18; −2 3/4 ÷ 5 = −11/20; −3 1/6 ÷ (−4) = 19/24 | −1 1/2 ÷ 5 = −3/10 |
| 96 | 2:5 | 4,6 · 4,9 · 5,2 · 5,7 · 6,0 | 2 2/5 ÷ (−2) = −1 1/5; −1 3/4 ÷ (−3/4) = 2 1/3; −1 3/4 ÷ 5/6 = −2 1/10; −3 3/4 ÷ (−2/5) = 9 3/8; 3 5/6 ÷ (−3/4) = −5 1/9 | 1 1/3 ÷ (−2/5) = −3 1/3 |

###### VCN4. Три-чотири числа зі знаками (рівні 97–98)

ланцюжок дробів зі знаками. Категорія: `frac-neg`.

Складність блоку: 4,1–9,0 (середня 6,5).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 97 | 3:5 | 4,1 · 4,2 · 4,6 · 4,6 · 4,8 | 2 ÷ (−1/2) ÷ 2 = −2; −1/2 ÷ 3 ÷ 2 = −1/12; 1/2 ÷ 5 ÷ (−3) = −1/30; −1/2 ÷ 4 ÷ 2 = −1/16; 2/3 ÷ (−2) ÷ (−5) = 1/15 | 2 ÷ (−1/2) ÷ 4 = −1 |
| 98 | 4:5 | 8,1 · 8,4 · 8,6 · 8,6 · 9,0 | 2 ÷ (−1/3) ÷ (−4) ÷ (−5) = −3/10; −7 ÷ (−1/2) ÷ (−4) ÷ 5 = −7/10; −6 ÷ (−2/3) ÷ (−2) ÷ 2 = −2 1/4; −8 ÷ (−1/2) ÷ (−3) ÷ 3 = −1 7/9; −7 ÷ 1/2 ÷ 3 ÷ 2 = −2 1/3 | −4 ÷ 2/3 ÷ 4 ÷ (−2) = 3/4 |

##### D. Різні типи разом


###### VD1. Десяткове й дріб (рівні 99–103)

0,5 ÷ 1/4 = 2; 3/4 ÷ 0,25 = 3. Категорія: `mix-dec-frac`.

Складність блоку: 2,4–7,0 (середня 4,2).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 99 | 2:5 | 2,4 · 2,4 · 3,4 · 3,5 · 3,6 | 0,2 ÷ 1/10 = 2; 1 1/5 ÷ 0,1 = 12; 0,8 ÷ 1/5 = 4; 2,8 ÷ 2/5 = 7; 1,4 ÷ 7/10 = 2 | 0,7 ÷ 1/10 = 7 |
| 100 | 2:5 | 3,5 · 3,5 · 3,6 · 3,6 · 3,7 | 1 3/5 ÷ 0,4 = 4; 2,4 ÷ 2/5 = 6; 1,2 ÷ 3/5 = 2; 4 1/5 ÷ 0,6 = 7; 2,4 ÷ 4/5 = 3 | 1,6 ÷ 2/5 = 4 |
| 101 | 2:5 | 3,6 · 3,6 · 3,7 · 4,4 · 4,4 | 3,5 ÷ 7/10 = 5; 5,4 ÷ 3/5 = 9; 4 4/5 ÷ 0,8 = 6; 4 2/5 ÷ 0,4 = 11; 4,8 ÷ 2/5 = 12 | 2,8 ÷ 7/10 = 4 |
| 102 | 2:5 | 3,7 · 4,5 · 5,3 · 5,3 · 5,3 | 3,2 ÷ 4/5 = 4; 5 1/2 ÷ 0,5 = 11; 0,75 ÷ 1/4 = 3; 1,5 ÷ 3/4 = 2; 6 3/4 ÷ 0,75 = 9 | 2 2/5 ÷ 0,8 = 3 |
| 103 | 2:5 | 4,9 · 5,3 · 5,3 · 5,6 · 7,0 | 9,9 ÷ 9/10 = 11; 10 4/5 ÷ 1,2 = 9; 8 2/5 ÷ 1,2 = 7; 2,25 ÷ 3/4 = 3; 5,25 ÷ 7/8 = 6 | 9,6 ÷ 4/5 = 12 |

###### VD2. Три числа різних видів (рівні 104–108)

3 ÷ 0,5 ÷ 1/2. Категорія: `mix-all`.

Складність блоку: 4,3–8,0 (середня 6,3).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 104 | 3:5 | 4,3 · 5,3 · 5,4 · 5,5 · 5,5 | 0,6 ÷ 1/10 ÷ 2 = 3; 1,6 ÷ 1/5 ÷ 2 = 4; 1 3/5 ÷ 0,2 ÷ 4 = 2; 1 3/5 ÷ 0,4 ÷ 4 = 1; 5 2/5 ÷ 0,6 ÷ 3 = 3 | 4/5 ÷ 0,1 ÷ 2 = 4 |
| 105 | 3:5 | 5,4 · 5,5 · 5,5 · 5,7 · 6,5 | 3 3/5 ÷ 0,4 ÷ 3 = 3; 1,6 ÷ 2/5 ÷ 4 = 1; 5,4 ÷ 3/5 ÷ 3 = 3; 3/5 ÷ 0,1 ÷ 4 = 1,5; 7 1/5 ÷ 0,6 ÷ 2 = 6 | 0,8 ÷ 2/5 ÷ 2 = 1 |
| 106 | 3:5 | 5,6 · 6,1 · 6,5 · 6,7 · 6,7 | 3,2 ÷ 4/5 ÷ 2 = 2; 1,4 ÷ 7/10 ÷ 4 = 0,5; 1,5 ÷ 3/10 ÷ 2 = 2,5; 5 2/5 ÷ 0,6 ÷ 2 = 4,5; 8,4 ÷ 7/10 ÷ 4 = 3 | 3,6 ÷ 9/10 ÷ 2 = 2 |
| 107 | 3:5 | 6,5 · 6,7 · 6,9 · 7,0 · 7,2 | 7,2 ÷ 3/5 ÷ 2 = 6; 1,8 ÷ 3/5 ÷ 2 = 1,5; 1 1/2 ÷ 0,5 ÷ 4 = 0,75; 2,4 ÷ 4/5 ÷ 4 = 0,75; 1/2 ÷ 0,25 ÷ 2 = 1 | 1,4 ÷ 1/5 ÷ 2 = 3,5 |
| 108 | 3:5 | 6,9 · 7,0 · 7,3 · 7,9 · 8,0 | 9/10 ÷ 0,1 ÷ 4 = 2,25; 4,8 ÷ 4/5 ÷ 4 = 1,5; 2 1/4 ÷ 0,75 ÷ 3 = 1; 1 4/5 ÷ 0,2 ÷ 4 = 2,25; 2,8 ÷ 2/5 ÷ 4 = 1,75 | 6,3 ÷ 9/10 ÷ 2 = 3,5 |

###### VD3. Чотири числа різних видів (рівні 109–113)

усе разом. Категорія: `mix-all`.

Складність блоку: 6,2–9,0 (середня 7,9).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 109 | 4:5 | 6,2 · 6,6 · 7,3 · 7,5 · 7,6 | 0,4 ÷ 1/10 ÷ 2 ÷ 2 = 1; 1/5 ÷ 0,1 ÷ 2 ÷ 2 = 0,5; 2,4 ÷ 2/5 ÷ 3 ÷ 2 = 1; 4 4/5 ÷ 0,6 ÷ 4 ÷ 2 = 1; 0,9 ÷ 1/10 ÷ 3 ÷ 4 = 0,75 | 1,2 ÷ 1/10 ÷ 2 ÷ 2 = 3 |
| 110 | 4:5 | 7,3 · 7,5 · 7,6 · 7,7 · 7,8 | 2 2/5 ÷ 0,4 ÷ 3 ÷ 2 = 1; 4,5 ÷ 1/2 ÷ 3 ÷ 3 = 1; 1/5 ÷ 0,1 ÷ 2 ÷ 4 = 0,25; 4/5 ÷ 0,4 ÷ 2 ÷ 2 = 0,5; 1,2 ÷ 3/10 ÷ 2 ÷ 4 = 0,5 | 1 3/5 ÷ 0,2 ÷ 2 ÷ 4 = 1 |
| 111 | 4:5 | 7,6 · 7,7 · 7,9 · 8,1 · 8,5 | 1,2 ÷ 1/10 ÷ 2 ÷ 4 = 1,5; 4/5 ÷ 0,2 ÷ 2 ÷ 4 = 0,5; 2 2/5 ÷ 0,6 ÷ 4 ÷ 2 = 0,5; 2 2/5 ÷ 0,2 ÷ 4 ÷ 3 = 1; 7 1/5 ÷ 0,6 ÷ 4 ÷ 3 = 1 | 1 1/5 ÷ 0,1 ÷ 2 ÷ 4 = 1,5 |
| 112 | 4:5 | 7,9 · 8,1 · 8,4 · 8,6 · 8,7 | 3 1/5 ÷ 0,4 ÷ 4 ÷ 4 = 0,5; 6,4 ÷ 4/5 ÷ 4 ÷ 4 = 0,5; 4 4/5 ÷ 0,4 ÷ 4 ÷ 3 = 1; 0,6 ÷ 1/5 ÷ 3 ÷ 4 = 0,25; 3,6 ÷ 2/5 ÷ 3 ÷ 4 = 0,75 | 1 4/5 ÷ 0,6 ÷ 3 ÷ 2 = 0,5 |
| 113 | 4:5 | 8,5 · 8,6 · 8,8 · 9,0 · 9,0 | 2,7 ÷ 3/10 ÷ 3 ÷ 2 = 1,5; 9 3/5 ÷ 0,8 ÷ 2 ÷ 2 = 3; 1,2 ÷ 3/5 ÷ 2 ÷ 4 = 0,25; 1 1/5 ÷ 0,2 ÷ 4 ÷ 3 = 0,5; 3,6 ÷ 9/10 ÷ 4 ÷ 4 = 0,25 | 8,4 ÷ 7/10 ÷ 2 ÷ 3 = 2 |

##### D−. Різні типи: від’ємні


###### VDN1. Різні види зі знаками (рівні 114–118)

від’ємні десяткові та дроби, два-три числа. Категорія: `mix-neg`.

Складність блоку: 3,0–7,9 (середня 5,6).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 114 | 2:5 | 4,9 · 3,0 · 6,0 · 4,1 · 4,1 | 0,8 ÷ (−1/10) ÷ 2 = −4; 3/5 ÷ (−0,1) = −6; 2,4 ÷ 2/5 ÷ (−3) = −2; −1,5 ÷ 3/10 = −5; 3,2 ÷ (−2/5) = −8 | 0,6 ÷ (−1/10) ÷ 2 = −3 |
| 115 | 2:5 | 6,0 · 4,1 · 4,1 · 6,2 · 6,9 | −4/5 ÷ 0,2 ÷ (−4) = 1; −1,5 ÷ 1/2 = −3; −3,2 ÷ (−2/5) = 8; −6 2/5 ÷ (−0,8) ÷ (−2) = −4; 3,6 ÷ (−3/10) ÷ 4 = −3 | 3,6 ÷ (−2/5) ÷ 3 = −3 |
| 116 | 2:2, 3:3 | 4,2 · 4,2 · 4,3 · 7,2 · 5,1 | −1,4 ÷ 7/10 = −2; 3 3/5 ÷ (−0,6) = −6; −3,2 ÷ (−4/5) = 4; −8,4 ÷ (−7/10) ÷ 3 = 4; −5 1/2 ÷ (−0,5) = 11 | −2,1 ÷ 7/10 = −3 |
| 117 | 3:5 | 7,1 · 7,2 · 5,0 · 7,4 · 7,5 | 3/5 ÷ (−0,2) ÷ 2 = −1,5; 7 1/5 ÷ 0,6 ÷ (−4) = −3; −4,8 ÷ (−2/5) = 12; 1 1/5 ÷ 0,4 ÷ (−4) = −0,75; −1 1/10 ÷ 0,1 ÷ (−4) = 2,75 | −2,1 ÷ 3/10 ÷ (−2) = 3,5 |
| 118 | 3:5 | 5,2 · 5,9 · 5,9 · 7,9 · 6,2 | −6 3/5 ÷ (−0,6) = 11; −0,5 ÷ (−1/4) = 2; −10 1/2 ÷ (−1,5) = 7; 1 1/2 ÷ (−0,25) ÷ (−3) = 2; −3,75 ÷ (−3/4) = 5 | −7 1/5 ÷ (−0,6) = 12 |

#### Вступи (`introFor(step)`)

Показуються, коли шлях доходить до нового виду завдань.

| Рівень | uk | en | pl |
| --- | --- | --- | --- |
| 1 | Ділимо порівну: дванадцять печив на три тарілки. | Sharing equally: twelve cookies on three plates. | Dzielimy po równo: dwanaście ciastek na trzy talerze. |
| 9 | Ділити на 10 — забрати нуль: кожна десятка стає одиницею. | Dividing by 10 takes away a zero: every ten becomes a one. | Dzielenie przez 10 to zabranie zera: każda dziesiątka staje się jedynką. |
| 11 | Розбий число на зручні частини й поділи кожну. | Split the number into easy parts and divide each one. | Rozbij liczbę na wygodne części i podziel każdą. |
| 20 | Нулі можна скоротити: 2 400 ÷ 6 — це 24 ÷ 6 і ще два нулі. | Zeros can be cut: 2,400 ÷ 6 is 24 ÷ 6 and two more zeros. | Zera można skrócić: 2 400 ÷ 6 to 24 ÷ 6 i jeszcze dwa zera. |
| 31 | Мінус на плюс: дванадцять поверхів униз за три однакові поїздки — це по чотири вниз. | Minus divided by plus: twelve floors down in three equal rides is four down each. | Minus podzielić przez plus: dwanaście pięter w dół w trzech równych zjazdach to po cztery w dół. |
| 34 | Мінус на мінус: скільки спусків по три поверхи вміщується в дванадцять поверхів униз? Чотири. | Minus by minus: how many rides of three floors fit into twelve floors down? Four. | Minus przez minus: ile zjazdów po trzy piętra mieści się w dwunastu piętrach w dół? Cztery. |
| 43 | Десяткове число ділимо як ціле, а кому ставимо над комою ділимого. | Divide a decimal like a whole number and keep the point right above the point. | Liczbę z przecinkiem dzielimy jak całkowitą, a przecinek zostaje nad przecinkiem. |
| 53 | Ціле на ціле не завжди ціле: дев’ять порівну на двох — це чотири з половиною. | Whole divided by whole is not always whole: nine shared by two is four and a half. | Całość przez całość nie zawsze jest całością: dziewięć podzielone na dwoje to cztery i pół. |
| 71 | Дріб на ціле: ділимо шматочок ще на кілька менших. | Fraction divided by whole: cut the piece into more smaller pieces. | Ułamek podzielony przez całość: kroimy kawałek na mniejsze. |
| 75 | Скільки разів частинка вміститься в цілому? У трьох цілих — шість половинок. | How many times does a piece fit into a whole? Three wholes hold six halves. | Ile razy kawałek mieści się w całości? W trzech całościach jest sześć połówek. |

#### Категорії

- `table-small` — 3 рівнів
- `table-big` — 5 рівнів
- `int-pow10` — 2 рівнів
- `int-2digit` — 8 рівнів
- `int-3digit` — 4 рівнів
- `int-round` — 3 рівнів
- `int-chain` — 5 рівнів
- `neg-table` — 6 рівнів
- `neg-int` — 3 рівнів
- `neg-chain` — 3 рівнів
- `dec-whole` — 7 рівнів
- `dec-shift` — 3 рівнів
- `dec-result` — 4 рівнів
- `dec-dec` — 3 рівнів
- `dec-chain` — 3 рівнів
- `dec-neg` — 8 рівнів
- `frac-whole` — 4 рівнів
- `whole-frac` — 4 рівнів
- `frac-frac` — 4 рівнів
- `frac-mixed` — 4 рівнів
- `frac-chain` — 4 рівнів
- `frac-neg` — 8 рівнів
- `mix-dec-frac` — 5 рівнів
- `mix-all` — 10 рівнів
- `mix-neg` — 5 рівнів

#### Формат завдання

Мова не потрібна: завдання — це числа й знаки; слова («Скільки буде…?», підказки) беруться з граматики мови за шаблоном.
Приклад із пака (справжні числа з таблиць вище):

```json
[
  {
    "id": "T0151",
    "key": "div:138÷2",
    "level": 16,
    "role": "new",
    "category": "int-3digit",
    "expr": "138 ÷ 2",
    "answer": "69",
    "shape": {
      "numbers": 2,
      "kind": "d3x1",
      "signs": null
    }
  },
  {
    "id": "T0331",
    "key": "div:−14÷(−2)",
    "level": 34,
    "role": "new",
    "category": "neg-table",
    "expr": "−14 ÷ (−2)",
    "answer": "7",
    "shape": {
      "numbers": 2,
      "kind": "tblall",
      "signs": "nn"
    }
  },
  {
    "id": "T0741",
    "key": "div:2÷1/2",
    "level": 75,
    "role": "new",
    "category": "whole-frac",
    "expr": "2 ÷ 1/2",
    "answer": "4",
    "shape": {
      "numbers": 2,
      "kind": "wf",
      "signs": null
    }
  }
]
```

- `expr` — як приклад бачить дитина; `answer` — правильна відповідь у тому ж вигляді (десяткові з комою, дроби `a/b`, мішані `1 1/2`).
- `shape` — рецепт, з якого генерується бічний «близнюк»: скільки чисел, вид, знаки (`np`, `pn`, `nn`, `nc`, `cr`, `bn`, `pp`).
- Хибні варіанти (8 штук) будує гра за правилами пасток (`дошка_і_підказки.md` §2), у пакі вони не зберігаються.

#### Що перевірити тестом

- кожне завдання: відповідь, порахована з `terms`/`ops`, дорівнює `answer` (точними дробами, не float);
- `key` унікальний у всій грі; бічне завдання не збігається з жодним новим;
- у додатних групах жодна відповідь і жоден проміжний крок не від’ємні;
- у десяткових не більше 4 знаків після коми — і в умові, і у відповіді;
- рівно одна правильна картка серед 9; усі хибні відповіді різні й не дорівнюють правильній;
- хибні варіанти не залежать від знань з майбутніх рівнів (немає від’ємних у додатних групах, немає дробів у цілих);
- сходинки підказок різні, лише остання світить відповідь;
- рівень збирається з рівно 5 нових і 5 бічних, бічні — лише з `role: side` рівнів `step − 5 … step − 1`, по одному з кожного з цих п’яти рівнів.


## 📄 docs/games/implemented/арифметика/додавання.md

### ➕ Додавання — паспорт і план рівнів

> Перший крок `game-task-pack` (§8): паспорт і план рівнів. Завдань ще не згенеровано. Таблиці й приклади нижче
> порахував скрипт, тож вони точні. Інші файли папки: `README.md` (загальне), `дошка_і_підказки.md`, `від_ємні_числа_ліфт.md`.

- місце: rewrite (замінити вміст наявної гри `math:add`; `id`, `gameId` і `publishDate` лишаються)
- галактика: math
- гра: add
- gameId: math_add, вік: 4–10, зірочки: 1–3
- progression: path, рівнів (steps): 200 (було 40), tasksPerLevel: 10 (5 нових + 5 бічних на повторення), вікно повторення: 5 — по одному з кожного рівня (`ПРАВИЛА_ІГОР.md`, правило 1)
- механіка: UI_GRID_CHOICE (9 варіантів, 3×3), без змін, hasText: true
- мови: uk, en, pl (основна — uk)
- зображення: ні (усе малюється кодом: стовпчики, ліфт, смужки)
- підказки: драбина з 3 візуальних сходинок + коротка фраза; сходинки за видом чисел — у `дошка_і_підказки.md`, ліфт для від’ємних — у `від_ємні_числа_ліфт.md`
- факти: ні

#### Картка гри (`config` / `cards`)

| | uk | en | pl |
| --- | --- | --- | --- |
| label | Додавання | Addition | Dodawanie |
| blurb | Збирай усе докупи: цілі числа до мільйона, числа з комою, дроби, а ще числа нижче нуля — на ліфті | Put it all together: whole numbers up to a million, decimals, fractions, and even numbers below zero — on an elevator | Zbieraj wszystko razem: liczby całkowite do miliona, liczby z przecinkiem, ułamki, a nawet liczby poniżej zera — w windzie |
| intro | Збирай усе докупи! Скільки буде, якщо до двох додати ще три? | Put it all together! How many is it if you add three more to two? | Zbierz wszystko razem! Ile będzie, gdy do dwóch dodasz jeszcze trzy? |

#### Математика

| Група | Рівні | Рівнів | Нових (×5) | Бічних (×5) | Складність нових, бали |
| --- | --- | --- | --- | --- | --- |
| A. Цілі числа | 1–50 | 50 | 250 | 250 | 1,0–13,0 (середня 4,1) |
| A−. Цілі числа: від’ємні (ліфт) | 51–80 | 30 | 150 | 150 | 1,6–12,0 (середня 5,0) |
| B. Десяткові числа | 81–110 | 30 | 150 | 150 | 1,2–16,0 (середня 7,1) |
| B−. Десяткові числа: від’ємні | 111–125 | 15 | 75 | 75 | 2,3–16,0 (середня 7,9) |
| C. Звичайні дроби | 126–155 | 30 | 150 | 150 | 1,5–11,9 (середня 5,5) |
| C−. Звичайні дроби: від’ємні | 156–170 | 15 | 75 | 75 | 2,2–11,0 (середня 6,0) |
| D. Різні типи разом | 171–190 | 20 | 100 | 100 | 2,4–13,0 (середня 7,5) |
| D−. Різні типи: від’ємні | 191–200 | 10 | 50 | 50 | 3,0–13,0 (середня 8,3) |
| **Разом** | 1–200 | **200** | **1000** | **1000** | 1,0–16,0 (середня 5,9) |

У пакі 2000 завдань (1000 нових + 1000 бічних). Підказок у грі 6000 (по 3 на кожне), але їхній текст не пишеться
окремо для кожного завдання: це шаблони за видом чисел, у які підставляються числа (`дошка_і_підказки.md` §3). Тож письмового тексту
потрібно лише на шаблони та вступи, а не 18000 рядків.

#### Як складається рівень

Рівень гри — це **10 завдань: 5 нових + 5 на повторення**.

- **5 нових** — унікальні, їх немає в жодному іншому рівні гри (`key` не повторюється в усій грі).
- **5 бічних** — повторення вивченого з попередніх п’яти рівнів (`step − 5 … step − 1`) — **по одному з кожного рівня**, а не кілька з одного. Бічне завдання — **не те саме**,
  що було в тому рівні: той самий вид (кількість чисел, розряд, переходи, знаки), але **інші числа**. У пакі кожне
  нове завдання має бічного «близнюка» (`role: "side"`) з тим самим `category`. Бічне ніколи не збігається ні з одним новим (`key` інший).
- На початку нової групи (десяткові, дроби…) повторення природно беруться з кінця попередньої групи.
- Рівень 1 нічого не повторює, тому грає свої 5 нових і 5 бічних.
- Складність залежить лише від номера рівня і складається з двох речей: **скільки чисел** у прикладі (2 → 3 → 4 → 5) і **наскільки важкі самі числа**.
  Друге рахується в балах (`складність_чисел.md`): `2 500 ÷ 100` — це 0,8 бала, а `2 586 ÷ 2` — 4,2, хоча цифр однаково. Усередині блоку бали нових завдань ростуть від рівня до рівня,
  а в межах одного рівня п’ять завдань розставлені від легшого до важчого. Бічне завдання має той самий вид і близький бал, що й його нове.

Приклади в таблицях нижче — **справжні**, їх порахував скрипт (`build/`), відповіді перевірені другим, незалежним обчисленням.
Остаточні числа пакета будуть згенеровані тим самим скриптом, із тим самим рецептом рівня.

#### План рівнів

Колонка **Склад** — скільки чисел у прикладі: `2:3, 3:2` означає «3 завдання з двох чисел і 2 з трьох».

##### A. Цілі числа


###### A1. Числа до 10 (рівні 1–5)

числа 1…9, результат не більший за 10; від двох до чотирьох чисел. Категорія: `int-10`.

Складність блоку: 1,0–4,2 (середня 2,5).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 1 | 2:5 | 1,0 · 1,0 · 1,0 · 1,0 · 1,0 | 1 + 2 = 3; 1 + 5 = 6; 1 + 7 = 8; 2 + 1 = 3; 2 + 6 = 8 | 4 + 3 = 7 |
| 2 | 2:1, 3:4 | 1,0 · 2,1 · 2,1 · 2,1 · 2,1 | 1 + 8 = 9; 1 + 6 + 2 = 9; 2 + 2 + 2 = 6; 2 + 5 + 2 = 9; 3 + 4 + 1 = 8 | 6 + 2 = 8 |
| 3 | 3:5 | 2,1 · 2,1 · 2,1 · 2,1 · 2,1 | 2 + 4 + 3 = 9; 2 + 5 + 1 = 8; 3 + 2 + 4 = 9; 4 + 4 + 1 = 9; 6 + 1 + 2 = 9 | 4 + 2 + 3 = 9 |
| 4 | 3:3, 4:2 | 2,1 · 2,1 · 3,1 · 4,2 · 4,2 | 3 + 4 + 2 = 9; 4 + 1 + 4 = 9; 1 + 1 + 8 = 10; 2 + 1 + 1 + 6 = 10; 2 + 4 + 3 + 1 = 10 | 5 + 2 + 2 = 9 |
| 5 | 4:5 | 4,2 · 4,2 · 4,2 · 4,2 · 4,2 | 1 + 4 + 1 + 4 = 10; 2 + 1 + 5 + 2 = 10; 3 + 1 + 4 + 2 = 10; 3 + 5 + 1 + 1 = 10; 5 + 2 + 1 + 2 = 10 | 5 + 1 + 3 + 1 = 10 |

###### A2. 11–20 без переходу через десяток (рівні 6–7)

десяток + одиниці: 12 + 5, 18 − 3. Категорія: `int-20`.

Складність блоку: 1,0–1,5 (середня 1,4).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 6 | 2:5 | 1,0 · 1,5 · 1,5 · 1,5 · 1,5 | 10 + 10 = 20; 1 + 16 = 17; 10 + 8 = 18; 11 + 1 = 12; 12 + 3 = 15 | 1 + 14 = 15 |
| 7 | 2:5 | 1,5 · 1,5 · 1,5 · 1,5 · 1,5 | 2 + 16 = 18; 4 + 12 = 16; 5 + 11 = 16; 5 + 14 = 19; 7 + 12 = 19 | 5 + 12 = 17 |

###### A3. 11–20 із переходом через десяток (рівні 8–9)

одиниці виходять за 9: 8 + 7, 15 − 8. Категорія: `int-carry`.

Складність блоку: 2,0–2,0 (середня 2,0).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 8 | 2:5 | 2,0 · 2,0 · 2,0 · 2,0 · 2,0 | 3 + 8 = 11; 4 + 7 = 11; 4 + 9 = 13; 5 + 8 = 13; 6 + 6 = 12 | 8 + 3 = 11 |
| 9 | 2:5 | 2,0 · 2,0 · 2,0 · 2,0 · 2,0 | 8 + 6 = 14; 8 + 8 = 16; 9 + 3 = 12; 9 + 6 = 15; 9 + 8 = 17 | 9 + 9 = 18 |

###### A4. Круглі десятки (рівні 10–11)

числа 10…90 з однією значущою цифрою, результат до 100. Категорія: `int-100`.

Складність блоку: 1,0–2,3 (середня 1,4).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 10 | 2:5 | 1,0 · 1,0 · 1,0 · 1,0 · 1,0 | 10 + 20 = 30; 10 + 30 = 40; 10 + 60 = 70; 20 + 40 = 60; 20 + 50 = 70 | 30 + 40 = 70 |
| 11 | 2:5 | 1,0 · 1,0 · 2,3 · 2,3 · 2,3 | 50 + 40 = 90; 70 + 20 = 90; 30 + 70 = 100; 50 + 50 = 100; 90 + 10 = 100 | 40 + 40 = 80 |

###### A5. 10–100 без переходу (рівні 12–15)

десятки до десятків, одиниці до одиниць; два-три числа. Категорія: `int-100`.

Складність блоку: 1,5–3,1 (середня 2,4).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 12 | 2:5 | 1,5 · 1,5 · 1,5 · 1,5 · 1,5 | 1 + 22 = 23; 1 + 83 = 84; 10 + 72 = 82; 2 + 97 = 99; 21 + 1 = 22 | 2 + 47 = 49 |
| 13 | 2:4, 3:1 | 1,5 · 1,5 · 1,5 · 1,5 · 3,1 | 2 + 84 = 86; 21 + 3 = 24; 30 + 21 = 51; 37 + 52 = 89; 3 + 70 + 2 = 75 | 22 + 5 = 27 |
| 14 | 3:5 | 3,1 · 3,1 · 3,1 · 3,1 · 3,1 | 25 + 11 + 2 = 38; 30 + 27 + 1 = 58; 33 + 4 + 1 = 38; 40 + 5 + 24 = 69; 44 + 2 + 1 = 47 | 3 + 60 + 6 = 69 |
| 15 | 3:5 | 3,1 · 3,1 · 3,1 · 3,1 · 3,1 | 43 + 3 + 3 = 49; 45 + 2 + 1 = 48; 61 + 1 + 10 = 72; 7 + 50 + 1 = 58; 95 + 2 + 2 = 99 | 7 + 60 + 1 = 68 |

###### A6. 10–100 із переходом через десяток (рівні 16–20)

у розряді одиниць виходить більше 9; два-три числа. Категорія: `int-carry`.

Складність блоку: 2,5–6,4 (середня 3,5).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 16 | 2:5 | 2,5 · 2,5 · 2,5 · 2,5 · 2,5 | 16 + 8 = 24; 18 + 9 = 27; 3 + 19 = 22; 34 + 8 = 42; 38 + 8 = 46 | 77 + 8 = 85 |
| 17 | 2:5 | 2,5 · 2,5 · 2,5 · 2,5 · 2,5 | 3 + 68 = 71; 3 + 88 = 91; 39 + 3 = 42; 44 + 8 = 52; 5 + 49 = 54 | 57 + 8 = 65 |
| 18 | 2:2, 3:3 | 2,5 · 2,5 · 4,1 · 4,1 · 4,1 | 45 + 9 = 54; 5 + 56 = 61; 5 + 35 + 22 = 62; 51 + 26 + 14 = 91; 64 + 8 + 6 = 78 | 53 + 18 = 71 |
| 19 | 3:5 | 4,1 · 4,1 · 4,1 · 4,1 · 4,6 | 50 + 5 + 7 = 62; 6 + 47 + 3 = 56; 7 + 78 + 2 = 87; 8 + 71 + 4 = 83; 8 + 9 + 9 = 26 | 66 + 8 + 4 = 78 |
| 20 | 3:5 | 4,1 · 4,1 · 4,6 · 5,1 · 6,4 | 75 + 4 + 3 = 82; 79 + 3 + 6 = 88; 9 + 5 + 19 = 33; 5 + 28 + 59 = 92; 89 + 3 + 8 = 100 | 15 + 34 + 5 = 54 |

###### A7. 10–100: три-п’ять чисел (рівні 21–23)

довгий ланцюжок у межах 100. Категорія: `int-chain`.

Складність блоку: 3,1–10,6 (середня 6,3).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 21 | 3:5 | 3,1 · 3,6 · 3,6 · 4,1 · 4,1 | 2 + 44 + 2 = 48; 2 + 5 + 56 = 63; 2 + 7 + 12 = 21; 12 + 9 + 26 = 47; 22 + 16 + 9 = 47 | 6 + 31 + 20 = 57 |
| 22 | 4:5 | 5,7 · 5,7 · 6,2 · 6,2 · 6,2 | 41 + 2 + 4 + 35 = 82; 5 + 31 + 6 + 36 = 78; 6 + 6 + 7 + 21 = 40; 7 + 9 + 2 + 8 = 26; 9 + 4 + 5 + 9 = 27 | 22 + 7 + 8 + 2 = 39 |
| 23 | 5:5 | 8,3 · 8,8 · 8,8 · 9,3 · 10,6 | 8 + 14 + 42 + 27 + 7 = 98; 6 + 9 + 33 + 8 + 4 = 60; 9 + 7 + 4 + 45 + 5 = 70; 35 + 4 + 8 + 25 + 8 = 80; 9 + 12 + 5 + 17 + 57 = 100 | 2 + 37 + 8 + 7 + 5 = 59 |

###### A8. Сотні: круглі й майже круглі (рівні 24–26)

числа 100…900 не більш як з двома значущими цифрами: 300 + 400, 250 + 130. Категорія: `int-1000`.

Складність блоку: 1,3–4,1 (середня 2,3).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 24 | 2:5 | 1,3 · 1,8 · 1,8 · 1,8 · 1,8 | 200 + 200 = 400; 120 + 460 = 580; 150 + 530 = 680; 320 + 150 = 470; 340 + 120 = 460 | 500 + 100 = 600 |
| 25 | 2:5 | 1,8 · 1,8 · 1,8 · 1,8 · 2,8 | 360 + 120 = 480; 410 + 430 = 840; 530 + 240 = 770; 710 + 170 = 880; 170 + 540 = 710 | 310 + 180 = 490 |
| 26 | 2:5 | 2,8 · 2,8 · 2,8 · 2,8 · 4,1 | 230 + 370 = 600; 260 + 190 = 450; 350 + 150 = 500; 670 + 160 = 830; 280 + 720 = 1 000 | 190 + 130 = 320 |

###### A9. 100–1 000 без переходу (рівні 27–30)

трицифрові числа, два-три числа. Категорія: `int-1000`.

Складність блоку: 1,8–4,4 (середня 3,4).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 27 | 2:5 | 1,8 · 2,3 · 2,3 · 2,3 · 2,3 | 1 + 204 = 205; 1 + 320 = 321; 11 + 178 = 189; 11 + 643 = 654; 234 + 162 = 396 | 10 + 450 = 460 |
| 28 | 2:4, 3:1 | 2,3 · 2,3 · 2,3 · 2,3 · 4,4 | 111 + 84 = 195; 221 + 2 = 223; 310 + 179 = 489; 390 + 4 = 394; 2 + 920 + 42 = 964 | 338 + 330 = 668 |
| 29 | 3:5 | 4,4 · 4,4 · 4,4 · 4,4 · 4,4 | 105 + 42 + 1 = 148; 2 + 970 + 14 = 986; 212 + 512 + 51 = 775; 302 + 23 + 44 = 369; 412 + 1 + 2 = 415 | 2 + 122 + 4 = 128 |
| 30 | 3:5 | 4,4 · 4,4 · 4,4 · 4,4 · 4,4 | 3 + 684 + 1 = 688; 4 + 234 + 11 = 249; 523 + 4 + 2 = 529; 613 + 80 + 1 = 694; 791 + 2 + 3 = 796 | 371 + 2 + 3 = 376 |

###### A10. 100–1 000 із переходом (рівні 31–34)

перехід через десяток і/або сотню; два-чотири числа. Категорія: `int-carry`.

Складність блоку: 2,8–11,0 (середня 6,3).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 31 | 2:5 | 2,8 · 2,8 · 3,3 · 3,3 · 3,3 | 101 + 9 = 110; 8 + 605 = 613; 119 + 1 = 120; 2 + 589 = 591; 303 + 68 = 371 | 50 + 83 = 133 |
| 32 | 3:5 | 5,4 · 5,4 · 5,4 · 5,9 · 5,9 | 4 + 975 + 8 = 987; 6 + 73 + 86 = 165; 72 + 181 + 132 = 385; 29 + 2 + 394 = 425; 69 + 71 + 1 = 141 | 25 + 67 + 60 = 152 |
| 33 | 3:4, 4:1 | 5,9 · 5,9 · 5,9 · 6,4 · 9,5 | 12 + 85 + 397 = 494; 77 + 31 + 27 = 135; 87 + 7 + 562 = 656; 375 + 119 + 71 = 565; 131 + 95 + 34 + 79 = 339 | 29 + 6 + 438 = 473 |
| 34 | 4:5 | 9,0 · 9,5 · 9,5 · 9,5 · 11,0 | 596 + 151 + 56 + 6 = 809; 265 + 90 + 66 + 7 = 428; 53 + 240 + 573 + 99 = 965; 9 + 75 + 67 + 9 = 160; 37 + 67 + 519 + 78 = 701 | 9 + 31 + 757 + 8 = 805 |

###### A11. Тисячі й сотні (рівні 35–37)

числа до 10 000 не більш як з двома значущими цифрами: 2 500 + 1 300. Категорія: `int-10000`.

Складність блоку: 1,6–4,4 (середня 2,6).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 35 | 2:5 | 1,6 · 2,1 · 2,1 · 2,1 · 2,1 | 5 000 + 2 000 = 7 000; 1 200 + 7 500 = 8 700; 2 100 + 4 200 = 6 300; 2 800 + 7 000 = 9 800; 3 200 + 5 600 = 8 800 | 7 200 + 1 000 = 8 200 |
| 36 | 2:5 | 2,1 · 2,1 · 2,1 · 2,1 · 3,1 | 3 800 + 2 100 = 5 900; 5 100 + 3 100 = 8 200; 6 300 + 2 500 = 8 800; 7 100 + 1 000 = 8 100; 1 700 + 7 500 = 9 200 | 2 600 + 1 000 = 3 600 |
| 37 | 2:5 | 3,1 · 3,1 · 3,1 · 3,1 · 4,4 | 2 800 + 1 200 = 4 000; 3 300 + 3 900 = 7 200; 4 900 + 2 900 = 7 800; 7 800 + 1 300 = 9 100; 5 500 + 4 500 = 10 000 | 3 900 + 2 100 = 6 000 |

###### A12. 1 000–10 000: три значущі цифри (рівні 38–40)

3 450 + 200, 1 250 + 2 300 + 400; два-три числа. Категорія: `int-10000`.

Складність блоку: 2,6–10,2 (середня 6,2).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 38 | 2:5 | 2,6 · 2,6 · 3,1 · 3,1 · 3,6 | 120 + 7 570 = 7 690; 8 220 + 230 = 8 450; 302 + 4 440 = 4 742; 7 070 + 407 = 7 477; 3 210 + 2 490 = 5 700 | 4 100 + 3 520 = 7 620 |
| 39 | 2:2, 3:3 | 3,6 · 3,6 · 7,7 · 8,2 · 8,2 | 5 120 + 2 780 = 7 900; 978 + 521 = 1 499; 7 740 + 815 + 351 = 8 906; 157 + 208 + 1 840 = 2 205; 488 + 685 + 304 = 1 477 | 847 + 451 = 1 298 |
| 40 | 3:5 | 8,7 · 8,7 · 8,7 · 9,7 · 10,2 | 1 180 + 493 + 795 = 2 468; 4 580 + 276 + 860 = 5 716; 5 060 + 639 + 567 = 6 266; 379 + 177 + 757 = 1 313; 458 + 599 + 177 = 1 234 | 5 900 + 263 + 854 = 7 017 |

###### A13. 1 000–10 000: будь-які числа (рівні 41–43)

чотирицифрові числа без обмежень, два-чотири числа. Категорія: `int-10000`.

Складність блоку: 2,6–11,8 (середня 7,9).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 41 | 2:5 | 2,6 · 3,1 · 3,6 · 4,1 · 4,1 | 530 + 3 450 = 3 980; 3 403 + 1 266 = 4 669; 3 600 + 407 = 4 007; 194 + 7 025 = 7 219; 2 624 + 357 = 2 981 | 883 + 2 112 = 2 995 |
| 42 | 3:5 | 8,2 · 8,2 · 8,7 · 8,7 · 8,7 | 735 + 741 + 640 = 2 116; 941 + 875 + 6 035 = 7 851; 254 + 1 753 + 933 = 2 940; 357 + 3 607 + 229 = 4 193; 8 458 + 645 + 361 = 9 464 | 490 + 646 + 692 = 1 828 |
| 43 | 4:5 | 11,3 · 11,8 · 11,8 · 11,8 · 11,8 | 615 + 1 606 + 931 + 4 712 = 7 864; 256 + 430 + 3 827 + 745 = 5 258; 265 + 745 + 448 + 5 234 = 6 692; 716 + 520 + 374 + 5 939 = 7 549; 994 + 123 + 3 835 + 535 = 5 487 | 5 520 + 514 + 290 + 507 = 6 831 |

###### A14. 10 000–1 000 000: круглі (рівні 44–46)

числа до мільйона не більш як з двома значущими цифрами: 25 000 + 40 000. Категорія: `int-big`.

Складність блоку: 2,4–4,7 (середня 3,6).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 44 | 2:5 | 2,4 · 2,7 · 2,7 · 3,2 · 3,2 | 21 000 + 45 000 = 66 000; 110 000 + 70 000 = 180 000; 170 000 + 200 000 = 370 000; 15 000 + 440 000 = 455 000; 230 000 + 16 000 = 246 000 | 31 000 + 27 000 = 58 000 |
| 45 | 2:5 | 3,2 · 3,2 · 3,4 · 3,7 · 3,7 | 540 000 + 42 000 = 582 000; 700 000 + 12 000 = 712 000; 19 000 + 46 000 = 65 000; 65 000 + 92 000 = 157 000; 91 000 + 45 000 = 136 000 | 670 000 + 28 000 = 698 000 |
| 46 | 2:5 | 4,2 · 4,2 · 4,2 · 4,7 · 4,7 | 43 000 + 660 000 = 703 000; 53 000 + 350 000 = 403 000; 92 000 + 230 000 = 322 000; 46 000 + 66 000 = 112 000; 85 000 + 56 000 = 141 000 | 72 000 + 370 000 = 442 000 |

###### A15. 10 000–1 000 000: ланцюжки (рівні 47–50)

два-п’ять чисел від тисячі до мільйона, не більш як з двома значущими цифрами. Категорія: `int-big`.

Складність блоку: 1,9–13,0 (середня 7,9).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 47 | 2:5 | 1,9 · 2,9 · 2,9 · 3,2 · 3,2 | 30 000 + 40 000 = 70 000; 1 100 + 23 000 = 24 100; 72 000 + 6 800 = 78 800; 15 000 + 340 000 = 355 000; 450 000 + 39 000 = 489 000 | 60 000 + 30 000 = 90 000 |
| 48 | 3:4, 4:1 | 5,8 · 6,0 · 6,0 · 6,3 · 9,9 | 43 000 + 600 000 + 2 300 = 645 300; 7 400 + 16 000 + 2 200 = 25 600; 81 000 + 7 100 + 8 100 = 96 200; 470 000 + 3 400 + 6 500 = 479 900; 22 000 + 740 000 + 57 000 + 4 500 = 823 500 | 31 000 + 4 000 + 680 000 = 715 000 |
| 49 | 4:5 | 9,4 · 9,9 · 9,9 · 10,4 · 10,4 | 740 000 + 28 000 + 18 000 + 170 000 = 956 000; 39 000 + 39 000 + 550 000 + 3 000 = 631 000; 5 200 + 3 100 + 850 000 + 78 000 = 936 300; 210 000 + 62 000 + 6 700 + 7 500 = 286 200; 75 000 + 470 000 + 45 000 + 56 000 = 646 000 | 9 100 + 8 800 + 60 000 + 770 000 = 847 900 |
| 50 | 4:2, 5:3 | 10,4 · 10,4 · 13,0 · 13,0 · 13,0 | 44 000 + 550 000 + 6 700 + 52 000 = 652 700; 71 000 + 720 000 + 3 300 + 6 200 = 800 500; 41 000 + 280 000 + 3 300 + 8 600 + 300 000 = 632 900; 7 500 + 24 000 + 130 000 + 73 000 + 5 400 = 239 900; 9 700 + 44 000 + 10 000 + 2 400 + 550 000 = 616 100 | 590 000 + 8 000 + 1 500 + 2 000 = 601 500 |

##### A−. Цілі числа: від’ємні (ліфт)


###### N1. Ліфт: не перетинаємо нуль (рівні 51–52)

числа −10…10; відповідь з тим самим знаком, що й більше за модулем число: −5 + 3, 6 + (−2). Категорія: `neg-10`.

Складність блоку: 1,6–1,6 (середня 1,6).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 51 | 2:5 | 1,6 · 1,6 · 1,6 · 1,6 · 1,6 | 2 + (−1) = 1; 5 + (−1) = 4; 6 + (−2) = 4; 6 + (−4) = 2; 8 + (−3) = 5 | −8 + 2 = −6 |
| 52 | 2:5 | 1,6 · 1,6 · 1,6 · 1,6 · 1,6 | −6 + 2 = −4; −7 + 5 = −2; −8 + 3 = −5; −9 + 5 = −4; −9 + 8 = −1 | 8 + (−6) = 2 |

###### N2. Ліфт: через нуль (рівні 53–55)

ліфт перетинає перший поверх: 2 + (−7), −3 + 5; три числа з третього рівня блоку. Категорія: `neg-10`.

Складність блоку: 1,6–5,2 (середня 3,0).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 53 | 2:5 | 1,6 · 1,6 · 2,4 · 1,6 · 1,6 | 3 + (−1) = 2; 5 + (−2) = 3; 2 + (−5) = −3; 6 + (−3) = 3; 8 + (−2) = 6 | 9 + (−3) = 6 |
| 54 | 2:2, 3:3 | 1,6 · 2,4 · 3,5 · 3,5 · 3,5 | 8 + (−4) = 4; 6 + (−9) = −3; 7 + (−5) + (−8) = −6; −1 + 4 + 3 = 6; −3 + 8 + (−1) = 4 | −7 + 4 = −3 |
| 55 | 3:5 | 3,5 · 3,5 · 4,3 · 4,5 · 5,2 | −5 + 1 + 9 = 5; −8 + 6 + 4 = 2; −1 + 2 + (−5) = −4; −3 + 5 + 8 = 10; −4 + (−6) + 7 = −3 | −7 + 9 + 7 = 9 |

###### N3. Два спуски поспіль; мінус на мінус (рівні 56–58)

додаємо два від’ємні: −3 + (−4); віднімаємо від’ємне: 4 − (−2). Категорія: `neg-10`.

Складність блоку: 1,6–5,2 (середня 3,0).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 56 | 2:5 | 1,6 · 1,6 · 1,6 · 1,6 · 1,6 | −1 + (−1) = −2; −1 + (−6) = −7; −1 + (−7) = −8; −2 + (−2) = −4; −2 + (−7) = −9 | −1 + (−8) = −9 |
| 57 | 2:2, 3:3 | 2,4 · 1,6 · 3,5 · 3,5 · 3,5 | 5 + (−8) = −3; 9 + (−4) = 5; 4 + (−5) + (−5) = −6; 9 + (−7) + (−3) = −1; −4 + 3 + 5 = 4 | −1 + 8 = 7 |
| 58 | 3:5 | 3,5 · 4,3 · 4,3 · 4,5 · 5,2 | −4 + 3 + 8 = 7; 2 + (−4) + 4 = 2; −1 + 2 + (−2) = −1; −1 + 7 + 4 = 10; −8 + (−2) + 9 = −1 | 5 + (−6) + (−1) = −2 |

###### N4. −100…100: круглі десятки (рівні 59–61)

ліфт зі «стрибками» по десять поверхів. Категорія: `neg-100`.

Складність блоку: 1,6–2,4 (середня 1,8).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 59 | 2:5 | 1,6 · 1,6 · 1,6 · 2,4 · 1,6 | 20 + (−10) = 10; 50 + (−10) = 40; 60 + (−30) = 30; 30 + (−70) = −40; 80 + (−10) = 70 | 80 + (−60) = 20 |
| 60 | 2:5 | 1,6 · 1,6 · 2,4 · 1,6 · 1,6 | −20 + (−70) = −90; 90 + (−20) = 70; −10 + 30 = 20; −40 + 10 = −30; −60 + 30 = −30 | −40 + (−50) = −90 |
| 61 | 2:5 | 1,6 · 1,6 · 1,6 · 2,4 · 2,4 | −60 + (−20) = −80; −70 + 40 = −30; −80 + 30 = −50; −50 + 80 = 30; −70 + 80 = 10 | −10 + (−60) = −70 |

###### N5. −100…100: двоцифрові (рівні 62–64)

двоцифрові від’ємні й додатні, з перетином нуля. Категорія: `neg-100`.

Складність блоку: 1,6–6,5 (середня 4,0).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 62 | 2:5 | 1,6 · 1,6 · 2,9 · 2,1 · 2,1 | −3 + (−2) = −5; −4 + (−3) = −7; 3 + (−14) = −11; 45 + (−5) = 40; 85 + (−4) = 81 | −2 + (−3) = −5 |
| 63 | 2:2, 3:3 | 2,1 · 2,1 · 4,7 · 5,2 · 5,5 | −54 + (−2) = −56; −57 + 6 = −51; −89 + 45 + 8 = −36; −7 + (−4) + 4 = −7; 20 + (−46) + (−9) = −35 | −21 + (−5) = −26 |
| 64 | 3:5 | 5,5 · 5,7 · 5,7 · 6,5 · 6,5 | 6 + 58 + (−98) = −34; 69 + 12 + (−72) = 9; 72 + 8 + (−6) = 74; −26 + 9 + 86 = 69; −67 + 94 + 9 = 36 | 7 + (−82) + (−10) = −85 |

###### N6. −100…100: три-п’ять чисел (рівні 65–66)

довгі ланцюжки з різними знаками. Категорія: `neg-chain`.

Складність блоку: 2,7–11,7 (середня 6,9).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 65 | 3:5 | 2,7 · 3,2 · 3,7 · 3,7 · 4,0 | 3 + 5 + (−2) = 6; −8 + 8 + 39 = 39; 12 + 31 + (−2) = 41; −27 + 15 + (−4) = −16; 4 + (−9) + (−31) = −36 | −3 + 2 + (−6) = −7 |
| 66 | 5:5 | 9,7 · 9,9 · 10,0 · 10,7 · 11,7 | 8 + (−45) + 7 + 7 + (−2) = −25; −6 + (−50) + 8 + (−4) + (−9) = −61; 7 + (−44) + (−9) + 6 + 50 = 10; −7 + 37 + (−4) + 5 + (−5) = 26; 7 + (−51) + (−9) + 17 + 7 = −29 | −54 + (−7) + 5 + 54 + 45 = 43 |

###### N7. −1 000…1 000: круглі (рівні 67–69)

сотні та майже круглі числа. Категорія: `neg-1000`.

Складність блоку: 2,4–7,6 (середня 4,6).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 67 | 2:5 | 2,7 · 2,4 · 2,4 · 3,2 · 2,4 | 200 + (−900) = −700; −130 + (−320) = −450; −200 + (−560) = −760; 420 + (−740) = −320; −370 + 130 = −240 | −100 + 200 = 100 |
| 68 | 2:2, 3:3 | 3,2 · 2,4 · 5,6 · 5,8 · 5,8 | −140 + 160 = 20; −440 + (−400) = −840; −210 + 320 + (−470) = −360; 520 + (−480) + (−790) = −750; 700 + (−290) + (−660) = −250 | 120 + (−850) = −730 |
| 69 | 3:5 | 5,8 · 6,0 · 6,6 · 6,8 · 7,6 | −800 + 490 + 650 = 340; −420 + 350 + (−330) = −400; 460 + (−710) + 750 = 500; −690 + 740 + 680 = 730; −380 + 560 + (−820) = −640 | 670 + (−900) + (−520) = −750 |

###### N8. −1 000…1 000: будь-які (рівні 70–72)

трицифрові числа, два-чотири числа. Категорія: `neg-1000`.

Складність блоку: 1,6–11,9 (середня 6,4).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 70 | 2:5 | 1,6 · 2,4 · 2,1 · 2,9 · 2,9 | −1 + (−2) = −3; 3 + (−5) = −2; −4 + (−41) = −45; −74 + 95 = 21; −42 + (−156) = −198 | −4 + (−2) = −6 |
| 71 | 3:5 | 5,6 · 6,0 · 6,0 · 6,5 · 6,8 | −1 + 31 + (−460) = −430; 7 + 7 + (−91) = −77; −467 + 13 + (−9) = −463; 46 + (−9) + 515 = 552; −73 + 692 + (−15) = 604 | 6 + (−71) + 2 = −63 |
| 72 | 4:5 | 9,9 · 10,1 · 10,4 · 11,1 · 11,9 | −5 + 778 + (−5) + (−590) = 178; −35 + (−859) + 3 + (−79) = −970; −3 + (−2) + 802 + 15 = 812; 823 + 80 + (−87) + (−709) = 107; −89 + (−455) + 783 + 308 = 547 | −406 + 95 + 703 + (−81) = 311 |

###### N9. −10 000…10 000 (рівні 73–76)

не більш як три значущі цифри. Категорія: `neg-10000`.

Складність блоку: 2,9–11,9 (середня 8,3).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 73 | 2:5 | 2,9 · 4,0 · 3,4 · 3,2 · 3,9 | −312 + (−607) = −919; 1 010 + (−7 210) = −6 200; −302 + (−108) = −410; −7 940 + 7 400 = −540; 826 + (−146) = 680 | −105 + (−150) = −255 |
| 74 | 3:5 | 7,3 · 7,8 · 8,3 · 8,8 · 8,8 | −5 820 + (−820) + 2 730 = −3 910; 2 420 + (−250) + 344 = 2 514; 8 260 + (−615) + 330 = 7 975; 346 + (−294) + 6 990 = 7 042; 5 460 + (−2 620) + (−662) = 2 178 | 626 + 4 730 + (−1 000) = 4 356 |
| 75 | 3:4, 4:1 | 8,8 · 9,1 · 9,3 · 9,6 · 11,9 | 1 470 + 8 430 + (−594) = 9 306; 408 + (−3 390) + 731 = −2 251; −6 260 + 859 + 5 030 = −371; 1 720 + (−3 720) + 934 = −1 066; 1 440 + (−621) + 7 110 + 1 970 = 9 899 | 641 + (−547) + (−329) = −235 |
| 76 | 4:5 | 11,7 · 11,7 · 11,9 · 11,9 · 11,9 | 2 680 + (−4 250) + (−4 210) + 745 = −5 035; −7 460 + 6 960 + 5 640 + (−931) = 4 209; −1 810 + (−699) + 491 + (−6 420) = −8 438; −5 200 + 4 390 + (−285) + (−7 760) = −8 855; −8 940 + (−229) + 7 080 + (−707) = −2 796 | −3 640 + 4 260 + 629 + 132 = 1 381 |

###### N10. −1 000 000…1 000 000 (рівні 77–80)

круглі числа, висота гір і глибина океану. Категорія: `neg-big`.

Складність блоку: 3,0–12,0 (середня 7,9).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 77 | 2:5 | 3,0 · 3,3 · 4,1 · 3,3 · 3,8 | −1 000 + 7 000 = 6 000; −550 000 + (−240 000) = −790 000; 140 000 + (−290 000) = −150 000; 390 000 + (−90 000) = 300 000; −29 000 + (−400 000) = −429 000 | −5 000 + 8 000 = 3 000 |
| 78 | 3:5 | 6,9 · 7,2 · 7,6 · 7,9 · 8,4 | −5 000 + (−290 000) + 58 000 = −237 000; 8 400 + (−7 400) + (−380 000) = −379 000; −61 000 + 1 400 + 6 000 = −53 600; −810 000 + 71 000 + 300 000 = −439 000; 42 000 + 4 100 + (−56 000) = −9 900 | 8 500 + 450 000 + (−5 300) = 453 200 |
| 79 | 3:4, 4:1 | 7,9 · 8,1 · 8,4 · 8,9 · 11,3 | 640 000 + 8 600 + (−150 000) = 498 600; −34 000 + (−47 000) + 2 500 = −78 500; −510 000 + 68 000 + (−4 200) = −446 200; 800 000 + (−94 000) + 49 000 = 755 000; −290 000 + 450 000 + (−83 000) + 110 000 = 187 000 | 86 000 + 850 000 + (−92 000) = 844 000 |
| 80 | 4:5 | 11,0 · 11,3 · 11,5 · 11,7 · 12,0 | −900 000 + (−85 000) + 590 000 + (−48 000) = −443 000; −22 000 + 7 000 + 680 000 + 83 000 = 748 000; 890 000 + 5 600 + (−31 000) + 57 000 = 921 600; −29 000 + 5 400 + (−7 600) + (−9 500) = −40 700; −780 000 + 57 000 + (−2 300) + 28 000 = −697 300 | −560 000 + (−54 000) + (−7 100) + 300 000 = −321 100 |

##### B. Десяткові числа


###### B1. Десяті, менше одиниці (рівні 81–83)

числа 0,1…0,9, результат менший за 1. Категорія: `dec-1`.

Складність блоку: 1,2–2,5 (середня 1,9).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 81 | 2:5 | 1,2 · 1,2 · 1,2 · 1,2 · 1,2 | 0,1 + 0,1 = 0,2; 0,1 + 0,5 = 0,6; 0,1 + 0,4 = 0,5; 0,1 + 0,8 = 0,9; 0,2 + 0,4 = 0,6 | 0,4 + 0,4 = 0,8 |
| 82 | 2:2, 3:3 | 1,2 · 1,2 · 2,5 · 2,5 · 2,5 | 0,2 + 0,7 = 0,9; 0,2 + 0,6 = 0,8; 0,2 + 0,4 + 0,1 = 0,7; 0,2 + 0,4 + 0,3 = 0,9; 0,3 + 0,1 + 0,5 = 0,9 | 0,5 + 0,2 = 0,7 |
| 83 | 3:5 | 2,5 · 2,5 · 2,5 · 2,5 · 2,5 | 0,3 + 0,4 + 0,1 = 0,8; 0,4 + 0,1 + 0,1 = 0,6; 0,4 + 0,4 + 0,1 = 0,9; 0,5 + 0,2 + 0,1 = 0,8; 0,6 + 0,2 + 0,1 = 0,9 | 0,1 + 0,2 + 0,1 = 0,4 |

###### B2. Десяті через ціле (рівні 84–86)

дробові частини разом дають більше за 1: 0,8 + 0,7; 2,5 + 1,7. Категорія: `dec-1`.

Складність блоку: 2,2–4,0 (середня 2,8).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 84 | 2:5 | 2,2 · 2,7 · 2,7 · 2,7 · 2,7 | 0,5 + 0,6 = 1,1; 0,2 + 5,8 = 6; 1,4 + 4,7 = 6,1; 1,5 + 5,6 = 7,1; 1,9 + 1,7 = 3,6 | 0,9 + 0,2 = 1,1 |
| 85 | 2:5 | 2,7 · 2,7 · 2,7 · 2,7 · 2,7 | 2,3 + 2,8 = 5,1; 2,6 + 2,4 = 5; 2,8 + 5,9 = 8,7; 3,7 + 5,8 = 9,5; 4,4 + 0,7 = 5,1 | 3,8 + 2,7 = 6,5 |
| 86 | 2:5 | 2,7 · 2,7 · 2,7 · 3,7 · 4,0 | 4,7 + 1,6 = 6,3; 4,8 + 1,6 = 6,4; 5,5 + 1,8 = 7,3; 5,4 + 4,6 = 10; 5,9 + 4,2 = 10,1 | 3,7 + 3,3 = 7 |

###### B3. Ціле та десяткове (рівні 87–90)

3 + 0,5; 2,5 + 4 − 1,2; один знак після коми. Категорія: `dec-1`.

Складність блоку: 2,1–7,7 (середня 4,6).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 87 | 2:5 | 2,1 · 2,1 · 2,1 · 2,1 · 2,1 | 0,2 + 7 = 7,2; 1 + 7,7 = 8,7; 2 + 1,5 = 3,5; 2,7 + 2 = 4,7; 3,6 + 2 = 5,6 | 4,7 + 5 = 9,7 |
| 88 | 2:4, 3:1 | 2,1 · 2,1 · 2,1 · 2,1 · 6,2 | 3 + 4,4 = 7,4; 3,6 + 3 = 6,6; 4,7 + 4 = 8,7; 8 + 0,8 = 8,8; 1,7 + 4,7 + 6 = 12,4 | 3 + 2,1 = 5,1 |
| 89 | 3:5 | 6,2 · 6,2 · 6,2 · 6,2 · 6,7 | 1,3 + 3 + 5,8 = 10,1; 3 + 5,7 + 4,7 = 13,4; 4,7 + 5 + 6,7 = 16,4; 7,9 + 1,9 + 8 = 17,8; 4,7 + 8,7 + 6 = 19,4 | 7,4 + 1 + 2,8 = 11,2 |
| 90 | 3:5 | 6,7 · 6,7 · 6,7 · 7,7 · 7,7 | 3 + 8,8 + 7,3 = 19,1; 5,7 + 6,9 + 7 = 19,6; 9 + 1,9 + 8,7 = 19,6; 5,3 + 7 + 9,8 = 22,1; 7 + 5,3 + 7,7 = 20 | 8 + 4,6 + 5,6 = 18,2 |

###### B4. Соті (рівні 91–94)

1–2 знаки, коми одна під одною: 0,25 + 0,5; 1,45 + 2,3. Категорія: `dec-2`.

Складність блоку: 2,2–10,5 (середня 6,1).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 91 | 2:5 | 2,2 · 2,7 · 3,1 · 3,1 · 3,1 | 3,03 + 0,03 = 3,06; 4,13 + 5,85 = 9,98; 0,74 + 3,2 = 3,94; 1,2 + 0,74 = 1,94; 3,12 + 1,5 = 4,62 | 1,05 + 0,01 = 1,06 |
| 92 | 2:4, 3:1 | 3,1 · 3,1 · 3,7 · 3,7 · 7,6 | 1,6 + 4,13 = 5,73; 2,7 + 3,14 = 5,84; 0,64 + 5,41 = 6,05; 0,69 + 4,05 = 4,74; 3,5 + 2,63 + 1,96 = 8,09 | 2,44 + 0,1 = 2,54 |
| 93 | 3:5 | 7,6 · 7,6 · 8,2 · 8,2 · 8,6 | 1,81 + 2,8 + 4,55 = 9,16; 2,4 + 2,24 + 2,79 = 7,43; 0,48 + 1,15 + 2,89 = 4,52; 4,99 + 1,19 + 3,16 = 9,34; 2,5 + 3,95 + 1,68 = 8,13 | 2,29 + 2,98 + 1,2 = 6,47 |
| 94 | 3:5 | 8,3 · 8,6 · 8,9 · 9,5 · 10,5 | 5,66 + 5,2 + 0,8 = 11,66; 3,28 + 4,8 + 2,82 = 10,9; 3,91 + 0,21 + 5,9 = 10,02; 0,67 + 5,08 + 5,47 = 11,22; 5,79 + 2,94 + 1,98 = 10,71 | 2,3 + 2,58 + 5,8 = 10,68 |

###### B5. Соті з цілими, три-чотири числа (рівні 95–97)

різна кількість знаків, цілі в прикладі. Категорія: `dec-2`.

Складність блоку: 5,3–12,0 (середня 9,6).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 95 | 3:5 | 5,3 · 6,8 · 7,0 · 7,3 · 7,6 | 9,1 + 3,9 + 10 = 23; 10,03 + 12 + 4,6 = 26,63; 4 + 4,34 + 0,7 = 9,04; 17,19 + 1 + 10,4 = 28,59; 7 + 14,2 + 15,76 = 36,96 | 1 + 10,2 + 10,7 = 21,9 |
| 96 | 3:2, 4:3 | 7,8 · 7,9 · 11,3 · 11,4 · 11,6 | 7 + 6,15 + 10,4 = 23,55; 3 + 11,69 + 0,28 = 14,97; 18,3 + 10,12 + 7 + 10,11 = 45,53; 5 + 9,9 + 17,2 + 2,39 = 34,49; 18 + 1,2 + 16,63 + 0,91 = 36,74 | 4,3 + 7,37 + 2 = 13,67 |
| 97 | 4:5 | 11,6 · 11,8 · 11,9 · 12,0 · 12,0 | 6,3 + 17 + 12,26 + 2,71 = 38,27; 12,01 + 20,09 + 2,62 + 9 = 43,72; 19,9 + 20 + 0,3 + 17,99 = 58,19; 1,5 + 19 + 6,27 + 20,4 = 47,17; 9 + 12,8 + 6,61 + 0,5 = 28,91 | 6,8 + 11,2 + 4,69 + 15 = 37,69 |

###### B6. Тисячні (рівні 98–100)

до трьох знаків, «зручні» кінцівки: 0,125 + 0,375. Категорія: `dec-3`.

Складність блоку: 3,3–10,7 (середня 7,3).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 98 | 2:5 | 3,3 · 4,1 · 4,1 · 4,1 · 4,7 | 0,015 + 0,85 = 0,865; 0,3 + 1,595 = 1,895; 3,35 + 0,125 = 3,475; 3,6 + 1,125 = 4,725; 2,205 + 3,475 = 5,68 | 0,2 + 0,745 = 0,945 |
| 99 | 2:2, 3:3 | 4,7 · 5,1 · 9,3 · 9,6 · 9,7 | 2,705 + 0,065 = 2,77; 1,25 + 3,575 = 4,825; 2,3 + 3,475 + 2,175 = 7,95; 1,685 + 3,735 + 0,1 = 5,52; 3,65 + 1,545 + 0,55 = 5,745 | 3,155 + 0,735 = 3,89 |
| 100 | 3:5 | 9,8 · 10,3 · 10,3 · 10,3 · 10,7 | 0,45 + 0,965 + 3,255 = 4,67; 0,895 + 1,015 + 0,955 = 2,865; 2,355 + 1,8 + 0,245 = 4,4; 3,65 + 2,975 + 1,165 = 7,79; 1,85 + 2,615 + 2,55 = 7,015 | 0,755 + 0,7 + 0,085 = 1,54 |

###### B7. Тисячні з цілими, три-чотири числа (рівні 101–103)

різна кількість знаків, цілі в прикладі. Категорія: `dec-3`.

Складність блоку: 6,1–12,0 (середня 10,1).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 101 | 3:5 | 6,1 · 7,6 · 8,1 · 8,4 · 9,0 | 16,5 + 14,5 + 3 = 34; 2,6 + 15 + 14,35 = 31,95; 4,2 + 2 + 17,255 = 23,455; 1,25 + 1 + 18,35 = 20,6; 10,45 + 15,035 + 12 = 37,485 | 0,2 + 17,3 + 5 = 22,5 |
| 102 | 3:2, 4:3 | 9,0 · 9,5 · 11,3 · 11,4 · 11,7 | 20,2 + 4,625 + 20 = 44,825; 16,235 + 10,8 + 2 = 29,035; 2,215 + 1 + 4,3 + 1,15 = 8,665; 3 + 8,6 + 20,3 + 6,335 = 38,235; 11 + 1,25 + 13,4 + 10,015 = 35,665 | 20,785 + 4 + 11,1 = 35,885 |
| 103 | 4:5 | 11,7 · 11,9 · 11,9 · 11,9 · 12,0 | 2,35 + 18 + 4,5 + 13,1 = 37,95; 13,3 + 13,8 + 2 + 8,585 = 37,685; 3,8 + 17,5 + 14 + 1,045 = 36,345; 7 + 10,4 + 15,7 + 6,575 = 39,675; 20,3 + 2 + 4,05 + 17,505 = 43,855 | 1,05 + 2,8 + 9 + 20,7 = 33,55 |

###### B8. Чотири знаки після коми (рівні 104–106)

найбільша точність: 0,0125 + 0,0375. Категорія: `dec-4`.

Складність блоку: 4,9–8,7 (середня 7,1).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 104 | 2:5 | 4,9 · 5,7 · 5,9 · 6,7 · 6,7 | 0,5355 + 0,3005 = 0,836; 1,8105 + 0,0255 = 1,836; 0,2275 + 0,6435 = 0,871; 1,0375 + 0,3595 = 1,397; 1,6705 + 2,0865 = 3,757 | 2,4085 + 2,3005 = 4,709 |
| 105 | 2:5 | 6,7 · 6,7 · 6,9 · 7,7 · 7,7 | 1,7705 + 0,1715 = 1,942; 2,7425 + 2,5465 = 5,289; 0,8055 + 0,5895 = 1,395; 0,6775 + 2,3505 = 3,028; 1,4395 + 2,2915 = 3,731 | 1,0055 + 2,6145 = 3,62 |
| 106 | 2:5 | 7,7 · 7,7 · 7,9 · 8,7 · 8,7 | 1,8415 + 2,2815 = 4,123; 2,5595 + 2,7175 = 5,277; 0,8695 + 0,7655 = 1,635; 1,9895 + 0,6675 = 2,657; 2,8235 + 1,6975 = 4,521 | 1,0445 + 0,7855 = 1,83 |

###### B9. Усе разом: до чотирьох знаків (рівні 107–110)

1–4 знаки, цілі, три-п’ять чисел. Категорія: `dec-4`.

Складність блоку: 5,2–16,0 (середня 13,4).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 107 | 3:5 | 5,2 · 8,6 · 9,5 · 9,6 · 10,4 | 10,2 + 1,6 + 10 = 21,8; 1,5 + 7 + 7,1815 = 15,6815; 3 + 1,1505 + 5,6435 = 9,794; 2 + 10,6 + 0,9835 = 13,5835; 3 + 5,9435 + 0,85 = 9,7935 | 2,2 + 6 + 8,7 = 16,9 |
| 108 | 4:5 | 13,1 · 13,8 · 14,2 · 14,7 · 15,0 | 10,15 + 0,75 + 1 + 2,6275 = 14,5275; 5,25 + 5 + 7,9 + 9,45 = 27,6; 0,9 + 4 + 5,0325 + 5,7335 = 15,666; 4 + 5,65 + 6,7 + 0,2715 = 16,6215; 3,6 + 4,1205 + 10 + 7,075 = 24,7955 | 6,095 + 1 + 8,105 + 5,4 = 20,6 |
| 109 | 4:4, 5:1 | 14,7 · 14,9 · 15,2 · 15,2 · 15,5 | 0,6 + 2,195 + 9,955 + 5 = 17,75; 2,45 + 8 + 3,155 + 5,2435 = 18,8485; 2,35 + 6 + 6,4105 + 2,9045 = 17,665; 6,3255 + 1 + 1,255 + 1,25 = 9,8305; 1,65 + 4,7 + 9,25 + 9,4 + 9 = 34 | 0,8525 + 4 + 4,3 + 0,4 = 9,5525 |
| 110 | 5:5 | 15,4 · 15,7 · 15,7 · 16,0 · 16,0 | 6,5 + 9 + 3,1 + 4,15 + 4,45 = 27,2; 1 + 1,05 + 0,8 + 6,35 + 5,7405 = 14,9405; 8 + 9,2 + 4,7 + 10,1 + 10,1515 = 42,1515; 2,9 + 10 + 7,05 + 4,15 + 0,05 = 24,15; 8,55 + 7 + 0,85 + 2,2 + 6,7 = 25,3 | 10 + 9,8 + 0,7 + 5,25 + 2,5 = 28,25 |

##### B−. Десяткові числа: від’ємні


###### BN1. Від’ємні десяті (рівні 111–114)

ліфт зі шкалою в десятих: −0,5 + 0,3. Категорія: `dec-neg`.

Складність блоку: 2,3–4,1 (середня 2,9).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 111 | 2:5 | 2,3 · 2,3 · 3,1 · 2,3 · 2,3 | −0,2 + (−3,4) = −3,6; −0,2 + (−5,5) = −5,7; 1,4 + (−3,6) = −2,2; −3,1 + (−5,2) = −8,3; 5,5 + (−0,5) = 5 | −5,8 + (−2,1) = −7,9 |
| 112 | 2:5 | 3,1 · 2,3 · 2,3 · 3,3 · 3,1 | 2,3 + (−5,8) = −3,5; −3,3 + (−5,4) = −8,7; −1,4 + 1,3 = −0,1; −0,5 + (−3,7) = −4,2; −2,3 + 3,8 = 1,5 | 1,3 + (−2,6) = −1,3 |
| 113 | 2:5 | 2,3 · 2,3 · 3,3 · 3,3 · 4,1 | −4,2 + 3,1 = −1,1; −4,8 + 0,6 = −4,2; 1,2 + (−0,3) = 0,9; 3,7 + (−2,8) = 0,9; 1,8 + (−4,1) = −2,3 | 1,5 + (−1,1) = 0,4 |
| 114 | 2:5 | 3,3 · 3,3 · 3,3 · 3,3 · 3,3 | 4,1 + (−2,2) = 1,9; −3,7 + (−5,5) = −9,2; 5,8 + (−4,9) = 0,9; −5,8 + (−3,8) = −9,6; −5,6 + 3,9 = −1,7 | −5,1 + 2,9 = −2,2 |

###### BN2. Від’ємні соті (рівні 115–118)

різна кількість знаків, три числа. Категорія: `dec-neg`.

Складність блоку: 3,3–11,0 (середня 7,3).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 115 | 2:5 | 3,3 · 4,1 · 4,3 · 4,5 · 4,3 | −1,22 + (−4,15) = −5,37; 6,51 + (−8,76) = −2,25; −0,19 + 0,26 = 0,07; −7,6 + 7,87 = 0,27; 2,19 + (−0,63) = 1,56 | −0,54 + (−2,33) = −2,87 |
| 116 | 2:4, 3:1 | 4,0 · 5,1 · 4,3 · 5,1 · 8,9 | −10,56 + 0,4 = −10,16; −0,48 + 2,08 = 1,6; −6,84 + 1,07 = −5,77; −7,05 + 9,81 = 2,76; −3,59 + 5,61 + 8,15 = 10,17 | −10,92 + 0,5 = −10,42 |
| 117 | 3:5 | 8,6 · 9,0 · 9,0 · 9,6 · 9,8 | −9,3 + 6,23 + 1,1 = −1,97; 2,18 + 6,59 + (−8,8) = −0,03; −7,67 + (−8,9) + 4,07 = −12,5; 9,34 + 6,75 + (−5,79) = 10,3; −3,8 + (−3,72) + 10,96 = 3,44 | −7,9 + 5,22 + (−0,5) = −3,18 |
| 118 | 3:5 | 9,6 · 9,7 · 10,3 · 11,0 · 11,0 | 6,18 + (−9,02) + (−0,71) = −3,55; −10,1 + 4,57 + (−1,02) = −6,55; 8,8 + 4,4 + (−0,26) = 12,94; 3,96 + 1,38 + (−7,3) = −1,96; −8,9 + (−9,63) + 0,86 = −17,67 | −1,47 + 8,05 + (−0,67) = 5,91 |

###### BN3. Від’ємні тисячні (рівні 119–121)

«зручні» кінцівки. Категорія: `dec-neg`.

Складність блоку: 3,9–11,0 (середня 7,7).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 119 | 2:5 | 3,9 · 5,1 · 4,7 · 4,7 · 4,7 | −0,245 + (−0,65) = −0,895; 2,215 + (−2,615) = −0,4; −1,1 + (−1,435) = −2,535; −3,4 + (−0,015) = −3,415; −3,5 + (−3,035) = −6,535 | −0,365 + (−0,2) = −0,565 |
| 120 | 2:2, 3:3 | 5,3 · 5,7 · 9,7 · 9,8 · 9,9 | 3,235 + (−0,425) = 2,81; −0,905 + (−1,35) = −2,255; −0,525 + 0,865 + 0,785 = 1,125; −2,175 + (−2,375) + 3,75 = −0,8; −1,695 + 0,4 + (−3,685) = −4,98 | −3,915 + 0,035 = −3,88 |
| 121 | 3:5 | 10,0 · 10,4 · 10,6 · 10,7 · 11,0 | −0,95 + (−1,55) + 2,935 = 0,435; −1,905 + 3,455 + (−3,25) = −1,7; 3,9 + (−2,25) + 2,675 = 4,325; −1,255 + 1,515 + 1,805 = 2,065; −3,245 + 2,995 + 2,9 = 2,65 | 1,85 + (−2,155) + 1,305 = 1 |

###### BN4. Від’ємні до чотирьох знаків (рівні 122–125)

три-чотири числа. Категорія: `dec-neg`.

Складність блоку: 9,9–16,0 (середня 13,5).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 122 | 3:5 | 9,9 · 10,3 · 10,4 · 11,4 · 11,6 | −3,8975 + 1,8415 + (−2,55) = −4,606; −1,875 + 0,25 + (−1,0675) = −2,6925; −4,85 + 2,7 + 3,8225 = 1,6725; −1,1 + 2,5845 + 4,1025 = 5,587; 4,6255 + 3,95 + (−3,4475) = 5,128 | 1,3 + (−5,75) + (−3,9205) = −8,3705 |
| 123 | 3:4, 4:1 | 11,0 · 11,5 · 11,7 · 12,3 · 15,1 | −1,6 + 2,1 + (−0,1085) = 0,3915; −0,0555 + (−0,1015) + 1,425 = 1,268; −1,4795 + 1,0305 + 3,15 = 2,701; 4,755 + (−1,15) + (−1,4855) = 2,1195; 2,4005 + (−3,6005) + 5,6265 + (−0,3355) = 4,091 | −4,545 + 3,4415 + (−5,65) = −6,7535 |
| 124 | 4:5 | 15,0 · 15,1 · 15,2 · 15,3 · 15,5 | 1,8 + (−4,65) + (−0,015) + (−4,7315) = −7,5965; −4,8 + (−1,195) + 0,1945 + 3,75 = −2,0505; −5,7 + 2,5 + 5,7915 + 0,8475 = 3,439; 4,2265 + 0,4 + 5,1 + (−0,05) = 9,6765; −2,75 + (−1,815) + 1,375 + (−4,1265) = −7,3165 | 5,05 + 4,8 + (−0,765) + 1,0135 = 10,0985 |
| 125 | 4:5 | 15,3 · 15,7 · 15,8 · 15,8 · 16,0 | −1,8275 + 3,9865 + 0,3 + 0,6 = 3,059; 1,0085 + 0,7 + (−1,2) + (−4,1625) = −3,654; 5,85 + (−3,15) + 4,4825 + 4,245 = 11,4275; −5,25 + 3,95 + (−4,175) + 1,4835 = −3,9915; −4,2775 + 1,265 + 5,4915 + 5,15 = 7,629 | 5,015 + (−5,3415) + 0,5895 + 2,4 = 2,663 |

##### C. Звичайні дроби


###### C1. Однакові знаменники (рівні 126–129)

чисельники додаємо (віднімаємо), знаменник той самий; відповідь не скорочується. Категорія: `frac-same`.

Складність блоку: 1,5–2,0 (середня 1,9).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 126 | 2:5 | 1,5 · 1,6 · 1,7 · 1,7 · 1,8 | 1/3 + 1/3 = 2/3; 2/5 + 2/5 = 4/5; 1/9 + 1/9 = 2/9; 3/7 + 2/7 = 5/7; 3/7 + 3/7 = 6/7 | 1/5 + 1/5 = 2/5 |
| 127 | 2:5 | 1,8 · 1,8 · 1,8 · 1,9 · 1,9 | 1/11 + 1/11 = 2/11; 2/9 + 2/9 = 4/9; 4/7 + 2/7 = 6/7; 2/11 + 2/11 = 4/11; 4/11 + 2/11 = 6/11 | 4/9 + 1/9 = 5/9 |
| 128 | 2:5 | 1,9 · 1,9 · 2,0 · 2,0 · 2,0 | 1/9 + 7/9 = 8/9; 5/9 + 2/9 = 7/9; 1/11 + 7/11 = 8/11; 2/11 + 8/11 = 10/11; 4/11 + 3/11 = 7/11 | 2/9 + 5/9 = 7/9 |
| 129 | 2:5 | 2,0 · 2,0 · 2,0 · 2,0 · 2,0 | 2/11 + 7/11 = 9/11; 4/11 + 4/11 = 8/11; 6/11 + 2/11 = 8/11; 7/11 + 1/11 = 8/11; 9/11 + 1/11 = 10/11 | 5/11 + 5/11 = 10/11 |

###### C2. Однакові знаменники: скорочення (рівні 130–133)

додавання: сума ≥ 1, показуємо мішане число; віднімання: відповідь скорочується. Категорія: `frac-same`.

Складність блоку: 1,9–7,7 (середня 4,5).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 130 | 2:5 | 1,9 · 2,2 · 2,2 · 2,3 · 2,4 | 1/3 + 2/3 = 1; 1/7 + 6/7 = 1; 4/7 + 3/7 = 1; 4/9 + 5/9 = 1; 5/7 + 5/7 = 1 3/7 | 2/3 + 1/3 = 1 |
| 131 | 2:4, 3:1 | 2,3 · 2,4 · 2,4 · 2,6 · 5,4 | 5/8 + 3/8 = 1; 5/7 + 4/7 = 1 2/7; 7/10 + 3/10 = 1; 10/11 + 2/11 = 1 1/11; 11/12 + 1/12 + 7/12 = 1 7/12 | 6/7 + 2/7 = 1 1/7 |
| 132 | 3:5 | 5,2 · 5,4 · 5,8 · 6,2 · 6,6 | 7/12 + 5/12 + 1/12 = 1 1/12; 1/8 + 7/8 + 3/8 = 1 3/8; 5/9 + 1/9 + 7/9 = 1 4/9; 5/8 + 1/8 + 3/8 = 1 1/8; 7/10 + 1/10 + 7/10 = 1 1/2 | 3/5 + 4/5 + 4/5 = 2 1/5 |
| 133 | 3:5 | 6,1 · 7,0 · 7,1 · 7,7 · 7,7 | 2/11 + 10/11 + 7/11 = 1 8/11; 8/9 + 4/9 + 4/9 = 1 7/9; 8/9 + 7/9 + 1/9 = 1 7/9; 7/8 + 7/8 + 5/8 = 2 3/8; 9/10 + 3/10 + 3/10 = 1 1/2 | 7/9 + 7/9 + 8/9 = 2 4/9 |

###### C3. Один знаменник кратний іншому (рівні 134–139)

1/2 + 1/4, 5/6 − 1/3; два-три дроби. Категорія: `frac-multiple`.

Складність блоку: 2,3–10,3 (середня 5,7).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 134 | 2:5 | 2,3 · 2,7 · 2,7 · 3,2 · 3,2 | 1/2 + 1/4 = 3/4; 3/10 + 2/5 = 7/10; 7/10 + 1/5 = 9/10; 1/10 + 2/5 = 1/2; 1/6 + 1/12 = 1/4 | 1/4 + 1/2 = 3/4 |
| 135 | 2:5 | 2,8 · 2,9 · 3,2 · 3,4 · 3,5 | 1/3 + 7/12 = 11/12; 5/8 + 1/4 = 7/8; 4/5 + 3/10 = 1 1/10; 1/4 + 7/12 = 5/6; 11/12 + 2/3 = 1 7/12 | 1/6 + 5/12 = 7/12 |
| 136 | 2:4, 3:1 | 3,2 · 3,3 · 3,6 · 3,8 · 7,4 | 1/4 + 1/12 = 1/3; 7/10 + 2/5 = 1 1/10; 1/6 + 1/4 = 5/12; 1/4 + 7/8 = 1 1/8; 4/5 + 3/10 + 4/5 = 1 9/10 | 5/9 + 2/3 = 1 2/9 |
| 137 | 2:1, 3:4 | 3,3 · 6,9 · 7,2 · 7,9 · 8,3 | 9/10 + 2/5 = 1 3/10; 3/10 + 1/5 + 1/5 = 7/10; 1/5 + 9/10 + 3/10 = 1 2/5; 1/12 + 3/4 + 7/8 = 1 17/24; 1/8 + 7/12 + 3/4 = 1 11/24 | 7/10 + 3/5 = 1 3/10 |
| 138 | 3:5 | 7,5 · 7,8 · 7,9 · 8,8 · 9,3 | 1/6 + 1/3 + 7/9 = 1 5/18; 1/6 + 1/12 + 8/9 = 1 5/36; 7/8 + 3/4 + 3/4 = 2 3/8; 4/9 + 2/3 + 11/12 = 2 1/36; 1/4 + 7/8 + 11/12 = 2 1/24 | 5/8 + 1/2 + 5/8 = 1 3/4 |
| 139 | 3:5 | 8,0 · 8,5 · 9,0 · 9,9 · 10,3 | 2/3 + 5/6 + 5/6 = 2 1/3; 5/6 + 1/2 + 3/4 = 2 1/12; 5/12 + 3/4 + 3/8 = 1 13/24; 5/8 + 5/6 + 5/6 = 2 7/24; 11/12 + 1/8 + 1/8 = 1 1/6 | 1/6 + 1/4 + 5/6 = 1 1/4 |

###### C4. Різні знаменники, спільний — добуток (рівні 140–144)

1/2 + 1/3, 3/4 − 2/3; два-три дроби. Категорія: `frac-unlike`.

Складність блоку: 3,5–10,5 (середня 6,4).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 140 | 2:5 | 3,5 · 3,6 · 3,6 · 3,7 · 3,7 | 1/2 + 1/3 = 5/6; 1/3 + 1/5 = 8/15; 1/5 + 1/3 = 8/15; 1/2 + 2/7 = 11/14; 1/3 + 3/7 = 16/21 | 1/4 + 1/3 = 7/12 |
| 141 | 2:5 | 3,6 · 3,6 · 3,7 · 3,7 · 3,7 | 2/3 + 1/4 = 11/12; 3/5 + 1/4 = 17/20; 1/4 + 3/7 = 19/28; 3/4 + 1/7 = 25/28; 4/7 + 1/3 = 19/21 | 1/3 + 1/7 = 10/21 |
| 142 | 2:2, 3:3 | 3,7 · 3,7 · 7,7 · 8,4 · 8,7 | 1/7 + 3/4 = 25/28; 4/5 + 1/6 = 29/30; 2/7 + 1/3 + 4/7 = 1 4/21; 2/3 + 1/2 + 1/2 = 1 2/3; 1/8 + 2/3 + 5/8 = 1 5/12 | 3/7 + 1/2 = 13/14 |
| 143 | 3:5 | 8,0 · 8,4 · 8,7 · 8,9 · 9,4 | 1/5 + 1/6 + 1/6 = 8/15; 3/5 + 1/6 + 1/6 = 14/15; 5/7 + 1/2 + 3/7 = 1 9/14; 3/4 + 1/3 + 1/4 = 1 1/3; 2/3 + 5/7 + 2/3 = 2 1/21 | 1/5 + 1/4 + 3/4 = 1 1/5 |
| 144 | 3:5 | 8,7 · 8,9 · 9,3 · 10,3 · 10,5 | 1/2 + 4/7 + 5/7 = 1 11/14; 5/8 + 1/3 + 5/8 = 1 7/12; 3/5 + 2/3 + 2/5 = 1 2/3; 3/4 + 6/7 + 5/7 = 2 9/28; 7/8 + 2/3 + 3/8 = 1 11/12 | 4/5 + 2/3 + 2/3 = 2 2/15 |

###### C5. Три-чотири дроби (рівні 145–148)

кратні знаменники. Категорія: `frac-chain`.

Складність блоку: 4,4–11,9 (середня 8,7).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 145 | 3:5 | 4,4 · 4,9 · 4,9 · 5,6 · 6,5 | 1/6 + 5/6 + 1/2 = 1 1/2; 1/4 + 1/4 + 1/12 = 7/12; 5/8 + 3/8 + 3/4 = 1 3/4; 5/6 + 5/6 + 1/3 = 2; 1/4 + 5/8 + 1/4 = 1 1/8 | 1/2 + 1/2 + 5/6 = 1 5/6 |
| 146 | 3:4, 4:1 | 5,6 · 6,6 · 6,7 · 7,0 · 10,3 | 7/12 + 5/12 + 1/8 = 1 1/8; 8/9 + 2/3 + 4/9 = 2; 3/5 + 1/10 + 4/5 = 1 1/2; 1/3 + 1/12 + 5/6 = 1 1/4; 1/4 + 3/8 + 1/2 + 1/4 = 1 3/8 | 1/5 + 3/5 + 7/10 = 1 1/2 |
| 147 | 4:5 | 10,1 · 10,3 · 10,7 · 10,9 · 11,5 | 1/2 + 1/8 + 1/2 + 5/8 = 1 3/4; 1/12 + 3/4 + 1/12 + 1/4 = 1 1/6; 5/6 + 1/6 + 5/8 + 5/6 = 2 11/24; 4/5 + 9/10 + 9/10 + 4/5 = 3 2/5; 1/3 + 5/6 + 5/12 + 1/3 = 1 11/12 | 1/5 + 2/5 + 9/10 + 1/10 = 1 3/5 |
| 148 | 4:5 | 10,8 · 11,4 · 11,6 · 11,8 · 11,9 | 2/5 + 7/10 + 3/5 + 3/10 = 2; 5/8 + 1/2 + 1/4 + 1/8 = 1 1/2; 9/10 + 9/10 + 1/10 + 1/5 = 2 1/10; 1/12 + 7/12 + 3/4 + 3/4 = 2 1/6; 7/10 + 7/10 + 9/10 + 2/5 = 2 7/10 | 7/8 + 3/8 + 1/4 + 1/8 = 1 5/8 |

###### C6A. Ціле та дріб (рівні 149–151)

2 + 1/3, 1 − 1/4. Категорія: `frac-whole`.

Складність блоку: 2,2–2,7 (середня 2,4).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 149 | 2:5 | 2,2 · 2,2 · 2,3 · 2,3 · 2,3 | 1 + 1/3 = 1 1/3; 3 + 1/3 = 3 1/3; 1 + 1/6 = 1 1/6; 3 + 2/3 = 3 2/3; 4 + 2/3 = 4 2/3 | 1 + 2/3 = 1 2/3 |
| 150 | 2:5 | 2,4 · 2,4 · 2,4 · 2,4 · 2,4 | 1 + 4/5 = 1 4/5; 3 + 1/6 = 3 1/6; 4 + 1/5 = 4 1/5; 4 + 1/6 = 4 1/6; 4 + 4/5 = 4 4/5 | 4 + 2/5 = 4 2/5 |
| 151 | 2:5 | 2,4 · 2,5 · 2,6 · 2,6 · 2,7 | 5 + 3/5 = 5 3/5; 4 + 5/6 = 4 5/6; 1 + 3/4 = 1 3/4; 5 + 1/4 = 5 1/4; 5 + 3/4 = 5 3/4 | 4 + 3/5 = 4 3/5 |

###### C6B. Мішані числа (рівні 152–155)

1 1/2 + 2 1/4; два-три числа. Категорія: `frac-mixed`.

Складність блоку: 4,6–11,0 (середня 8,1).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 152 | 2:5 | 4,6 · 5,0 · 5,1 · 5,3 · 5,3 | 1 2/3 + 1 2/9 = 2 8/9; 1 1/12 + 1 5/6 = 2 11/12; 2 3/5 + 1 7/10 = 4 3/10; 1 1/4 + 1 5/8 = 2 7/8; 2 7/12 + 1 1/3 = 3 11/12 | 1 3/4 + 2 1/2 = 4 1/4 |
| 153 | 2:4, 3:1 | 5,2 · 5,3 · 5,5 · 5,6 · 10,0 | 2 5/9 + 3 1/3 = 5 8/9; 2 3/10 + 2 3/5 = 4 9/10; 2 1/4 + 1 1/12 = 3 1/3; 2 7/8 + 3 1/2 = 6 3/8; 2 7/8 + 1 3/8 + 3 1/4 = 7 1/2 | 2 1/6 + 2 1/3 = 4 1/2 |
| 154 | 3:5 | 9,8 · 10,1 · 10,3 · 10,4 · 10,5 | 3 1/4 + 2 1/2 + 3 3/4 = 9 1/2; 3 1/4 + 3 1/4 + 1 3/8 = 7 7/8; 1 1/10 + 1 4/5 + 2 2/5 = 5 3/10; 1 3/4 + 2 7/8 + 1 3/8 = 6; 3 1/10 + 3 1/10 + 2 3/5 = 8 4/5 | 2 7/12 + 2 5/12 + 3 5/8 = 8 5/8 |
| 155 | 3:5 | 10,4 · 10,6 · 10,8 · 10,9 · 11,0 | 3 1/4 + 1 1/2 + 2 3/8 = 7 1/8; 2 8/9 + 1 1/3 + 1 1/3 = 5 5/9; 1 1/4 + 1 7/8 + 3 1/8 = 6 1/4; 3 1/3 + 1 7/9 + 3 2/3 = 8 7/9; 3 5/8 + 3 5/8 + 1 1/2 = 8 3/4 | 1 1/2 + 1 1/8 + 2 5/8 = 5 1/4 |

##### C−. Звичайні дроби: від’ємні


###### CN1. Від’ємні дроби: однакові знаменники (рівні 156–159)

−1/5 + 3/5, 2/7 − 5/7. Категорія: `frac-neg`.

Складність блоку: 2,2–4,0 (середня 3,1).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 156 | 2:5 | 2,9 · 2,2 · 2,3 · 3,1 · 3,2 | 1/3 + (−2/3) = −1/3; −2/5 + 1/5 = −1/5; −3/5 + 2/5 = −1/5; −3/5 + 4/5 = 1/5; 2/7 + (−6/7) = −4/7 | −1/3 + 2/3 = 1/3 |
| 157 | 2:5 | 2,4 · 2,7 · 2,8 · 3,3 · 3,4 | 4/9 + (−2/9) = 2/9; −1/4 + (−1/4) = −1/2; −3/5 + (−4/5) = −1 2/5; −1/9 + 8/9 = 7/9; 5/9 + (−7/9) = −2/9 | −6/7 + 2/7 = −4/7 |
| 158 | 2:5 | 2,5 · 3,3 · 3,0 · 3,8 · 3,1 | −6/7 + 3/7 = −3/7; −4/7 + 6/7 = 2/7; −3/10 + (−1/10) = −2/5; 1/10 + (−3/10) = −1/5; 5/8 + (−3/8) = 1/4 | −6/7 + 4/7 = −2/7 |
| 159 | 2:5 | 3,0 · 3,1 · 3,9 · 4,0 · 3,9 | −3/10 + 1/10 = −1/5; −7/10 + (−1/10) = −4/5; −3/8 + 5/8 = 1/4; −2/9 + 8/9 = 2/3; −5/8 + (−5/8) = −1 1/4 | 5/8 + (−1/8) = 1/2 |

###### CN2. Від’ємні дроби: кратні знаменники (рівні 160–163)

−1/2 + 1/4; два-три дроби. Категорія: `frac-neg`.

Складність блоку: 3,2–10,0 (середня 6,4).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 160 | 2:5 | 3,7 · 3,2 · 3,4 · 4,2 · 3,9 | 1/4 + (−1/2) = −1/4; 2/5 + (−1/10) = 3/10; −1/2 + (−1/8) = −5/8; −3/5 + 7/10 = 1/10; −2/3 + (−5/12) = −1 1/12 | −1/4 + 1/2 = 1/4 |
| 161 | 2:4, 3:1 | 3,8 · 3,9 · 4,0 · 4,8 · 7,6 | −3/4 + (−1/2) = −1 1/4; −2/3 + (−1/12) = −3/4; −7/12 + (−5/6) = −1 5/12; 1/4 + (−7/12) = −1/3; −1/4 + 1/6 + (−3/4) = −5/6 | −4/5 + (−3/10) = −1 1/10 |
| 162 | 3:5 | 7,5 · 7,8 · 7,9 · 8,5 · 8,6 | 3/5 + (−3/10) + (−4/5) = −1/2; 1/2 + (−1/8) + 5/6 = 1 5/24; 9/10 + 2/5 + (−1/10) = 1 1/5; 1/2 + (−5/6) + 5/6 = 1/2; −1/12 + 3/4 + (−3/8) = 7/24 | −11/12 + 3/4 + (−1/12) = −1/4 |
| 163 | 3:5 | 8,4 · 9,0 · 9,2 · 9,4 · 10,0 | 1/4 + (−7/8) + (−1/12) = −17/24; 3/10 + (−4/5) + (−4/5) = −1 3/10; −11/12 + 5/8 + (−1/12) = −3/8; 3/4 + 5/8 + (−7/12) = 19/24; −3/4 + 5/6 + (−3/8) = −7/24 | 3/8 + (−1/4) + (−7/12) = −11/24 |

###### CN3. Від’ємні дроби: різні знаменники (рівні 164–167)

−1/2 + 1/3; два-три дроби. Категорія: `frac-neg`.

Складність блоку: 4,1–10,9 (середня 6,7).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 164 | 2:5 | 4,1 · 4,2 · 4,2 · 4,2 · 4,2 | 2/3 + (−1/2) = 1/6; −1/3 + (−1/5) = −8/15; −1/5 + (−2/3) = −13/15; −2/3 + 1/5 = −7/15; −2/5 + 1/6 = −7/30 | −1/2 + 1/3 = −1/6 |
| 165 | 2:4, 3:1 | 4,2 · 5,0 · 5,1 · 4,3 · 7,9 | −3/5 + (−1/4) = −17/20; −1/7 + 1/4 = 3/28; 1/6 + (−3/5) = −13/30; 4/5 + (−1/6) = 19/30; 5/7 + (−1/2) + 6/7 = 1 1/14 | −1/4 + (−2/5) = −13/20 |
| 166 | 3:5 | 7,7 · 7,9 · 8,3 · 8,4 · 8,6 | 1/2 + 2/5 + (−1/2) = 2/5; 1/5 + 3/4 + (−3/5) = 7/20; 3/8 + (−7/8) + 2/3 = 1/6; −1/5 + 3/4 + (−1/5) = 7/20; 1/8 + 1/3 + (−2/3) = −5/24 | −3/4 + (−3/4) + 3/5 = −9/10 |
| 167 | 3:5 | 8,4 · 8,7 · 9,0 · 9,3 · 10,9 | −3/5 + (−1/6) + 2/5 = −11/30; 3/4 + (−6/7) + (−3/7) = −15/28; −1/7 + (−3/4) + 1/4 = −9/14; −4/5 + (−1/6) + 5/6 = −2/15; −6/7 + (−3/4) + 3/4 = −6/7 | −1/3 + (−1/7) + 2/3 = 4/21 |

###### CN4. Від’ємні мішані числа (рівні 168–170)

−1 1/2 + 2 1/4; два-три числа. Категорія: `frac-neg`.

Складність блоку: 4,7–11,0 (середня 8,3).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 168 | 2:5 | 5,1 · 4,7 · 5,2 · 6,2 · 6,4 | −1 1/4 + 1 1/2 = 1/4; 2 1/6 + (−1 1/3) = 5/6; −2 1/10 + 1 4/5 = −3/10; 2 3/10 + (−2 3/5) = −3/10; 2 7/10 + (−3 2/5) = −7/10 | −2 1/4 + 2 1/2 = 1/4 |
| 169 | 2:2, 3:3 | 6,7 · 6,2 · 10,0 · 10,3 · 10,3 | 1 2/5 + (−3 1/10) = −1 7/10; −1 1/6 + (−1 1/4) = −2 5/12; −1 4/5 + (−2 4/5) + 1 7/10 = −2 9/10; 3 3/5 + (−1 4/5) + (−2 7/10) = −9/10; −2 3/4 + 3 3/4 + (−2 3/8) = −1 3/8 | −1 11/12 + 2 1/4 = 1/3 |
| 170 | 3:5 | 10,6 · 10,7 · 10,9 · 10,9 · 11,0 | 2 4/5 + (−2 7/10) + (−3 2/5) = −3 3/10; −2 5/12 + 1 7/12 + (−1 3/4) = −2 7/12; 1 1/5 + (−1 3/5) + 3 9/10 = 3 1/2; 2 3/4 + (−3 1/4) + 1 7/8 = 1 3/8; −2 7/10 + 3 3/5 + 3 4/5 = 4 7/10 | −1 1/2 + 2 1/4 + 3 1/6 = 3 11/12 |

##### D. Різні типи разом


###### D1. Десяткове та дріб (рівні 171–175)

знаменники 2, 4, 5, 10: 0,5 + 1/4; відповідь десятковим. Категорія: `mix-dec-frac`.

Складність блоку: 2,4–5,3 (середня 3,6).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 171 | 2:5 | 2,4 · 2,4 · 2,9 · 2,9 · 2,9 | 0,1 + 3/10 = 0,4; 3/10 + 0,6 = 0,9; 1/2 + 2,2 = 2,7; 2,3 + 1/2 = 2,8; 4,2 + 7/10 = 4,9 | 1/10 + 0,7 = 0,8 |
| 172 | 2:5 | 2,9 · 2,9 · 2,9 · 3,4 · 3,9 | 1/5 + 1,2 = 1,4; 3,7 + 1/10 = 3,8; 5,1 + 1/2 = 5,6; 3/10 + 0,9 = 1,2; 1/2 + 5,5 = 6 | 1/5 + 2,2 = 2,4 |
| 173 | 2:5 | 2,9 · 3,5 · 3,9 · 3,9 · 3,9 | 5,5 + 2/5 = 5,9; 0,3 + 1/4 = 0,55; 1/2 + 3,8 = 4,3; 2,8 + 2/5 = 3,2; 5,6 + 1/2 = 6,1 | 5,3 + 2/5 = 5,7 |
| 174 | 2:5 | 3,9 · 3,9 · 3,9 · 3,9 · 4,3 | 2,8 + 9/10 = 3,7; 3,3 + 9/10 = 4,2; 4,9 + 3/5 = 5,5; 5,9 + 1/2 = 6,4; 4,3 + 1/4 = 4,55 | 7/10 + 4,3 = 5 |
| 175 | 2:5 | 3,9 · 4,3 · 4,8 · 5,3 · 5,3 | 5,8 + 1/2 = 6,3; 1,2 + 1/4 = 1,45; 0,4 + 3/4 = 1,15; 3,3 + 3/4 = 4,05; 5,4 + 3/4 = 6,15 | 1/10 + 3,9 = 4 |

###### D2. Знаменники 8, 20, 25 (рівні 176–179)

0,25 + 3/8 = 0,625. Категорія: `mix-dec-frac`.

Складність блоку: 3,5–7,7 (середня 5,5).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 176 | 2:5 | 3,5 · 4,3 · 4,3 · 4,5 · 5,2 | 0,02 + 24/25 = 0,98; 1,01 + 17/20 = 1,86; 1/25 + 3,13 = 3,17; 11/20 + 0,29 = 0,84; 0,4 + 18/25 = 1,12 | 0,12 + 19/25 = 0,88 |
| 177 | 2:5 | 4,7 · 4,9 · 5,2 · 5,7 · 5,7 | 1,3 + 8/25 = 1,62; 0,17 + 5/8 = 0,795; 9/20 + 0,8 = 1,25; 1,84 + 1/8 = 1,965; 11/25 + 2,7 = 3,14 | 1,3 + 9/20 = 1,75 |
| 178 | 2:5 | 5,7 · 5,7 · 5,7 · 6,2 · 6,2 | 1,11 + 5/8 = 1,735; 17/25 + 3,6 = 4,28; 2,8 + 13/20 = 3,45; 0,9 + 1/8 = 1,025; 7/8 + 0,5 = 1,375 | 3,4 + 3/8 = 3,775 |
| 179 | 2:5 | 5,7 · 6,3 · 6,7 · 6,7 · 7,7 | 3/8 + 3,1 = 3,475; 2,96 + 14/25 = 3,52; 1/8 + 2,09 = 2,215; 3/8 + 1,28 = 1,655; 7/8 + 1,38 = 2,255 | 1,7 + 17/20 = 2,55 |

###### D3. Ціле, десяткове й дріб (рівні 180–183)

три числа різних видів. Категорія: `mix-all`.

Складність блоку: 4,6–11,0 (середня 8,1).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 180 | 3:5 | 4,6 · 6,1 · 6,8 · 6,9 · 7,3 | 1/2 + 0,4 + 5 = 5,9; 1/2 + 1 + 5,9 = 7,4; 4,62 + 4 + 1/4 = 8,87; 6 + 8,1 + 3/5 = 14,7; 1/4 + 3,83 + 5 = 9,08 | 7,5 + 1/2 + 1 = 9 |
| 181 | 3:5 | 6,9 · 7,4 · 7,5 · 7,9 · 8,1 | 6 + 8,8 + 1/10 = 14,9; 4/5 + 8 + 9,9 = 18,7; 1/2 + 8 + 0,96 = 9,46; 1 + 2,8 + 11/25 = 4,24; 1/4 + 9 + 9,22 = 18,47 | 0,2 + 9 + 13/20 = 9,85 |
| 182 | 3:5 | 7,8 · 8,2 · 8,2 · 9,0 · 9,1 | 3 + 1/4 + 5,48 = 8,73; 0,79 + 5 + 1/2 = 6,29; 7/20 + 1,27 + 3 = 4,62; 1/20 + 2 + 8,76 = 10,81; 6,93 + 4 + 1/4 = 11,18 | 1 + 3/10 + 9,36 = 10,66 |
| 183 | 3:5 | 8,9 · 9,5 · 9,6 · 10,3 · 11,0 | 9/25 + 4 + 9,3 = 13,66; 17/20 + 5,64 + 7 = 13,49; 6 + 6,53 + 3/4 = 13,28; 3 + 3/8 + 3,27 = 6,645; 9,56 + 24/25 + 6 = 16,52 | 5 + 8/25 + 5,3 = 10,62 |

###### D4. Чотири числа різних видів (рівні 184–187)

2 + 0,5 + 1/4 + 1,25. Категорія: `mix-all`.

Складність блоку: 7,6–12,0 (середня 10,5).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 184 | 4:5 | 7,6 · 8,9 · 9,1 · 9,7 · 10,0 | 1 + 1 + 7/10 + 0,12 = 2,82; 0,1 + 0,8 + 4/25 + 2 = 3,06; 9 + 1/2 + 5,3 + 3 = 17,8; 4/5 + 4 + 8,3 + 6,6 = 19,7; 9/20 + 0,1 + 3 + 5 = 8,55 | 1/2 + 2,3 + 3 + 3 = 8,8 |
| 185 | 4:5 | 9,7 · 9,9 · 10,5 · 10,7 · 10,7 | 9,1 + 1/2 + 8 + 3,3 = 20,9; 4 + 7 + 3,6 + 1/4 = 14,85; 12/25 + 3,4 + 3 + 3 = 9,88; 1/5 + 6 + 2,77 + 7 = 15,97; 5 + 0,81 + 3,36 + 3/10 = 9,47 | 4 + 1,11 + 4,17 + 3/10 = 9,58 |
| 186 | 4:5 | 10,7 · 10,9 · 11,0 · 11,2 · 11,4 | 1,51 + 2 + 2/5 + 2,52 = 6,43; 2/5 + 3,9 + 8 + 3/10 = 12,6; 2 + 1/5 + 6 + 7,92 = 16,12; 4 + 1/10 + 7,12 + 8 = 19,22; 8 + 1/4 + 1,4 + 5 = 14,65 | 8,2 + 1/2 + 6 + 8,8 = 23,5 |
| 187 | 4:5 | 11,2 · 11,4 · 11,5 · 11,8 · 12,0 | 4 + 1/5 + 4,89 + 8 = 17,09; 4 + 1,4 + 11/20 + 0,77 = 6,72; 6,51 + 1/2 + 5 + 5,07 = 17,08; 3/5 + 8 + 3/10 + 2,58 = 11,48; 9 + 6 + 13/20 + 7,2 = 22,85 | 2,4 + 6 + 8,28 + 1/5 = 16,88 |

###### D5. П’ять чисел різних видів (рівні 188–190)

усе разом. Категорія: `mix-all`.

Складність блоку: 9,1–13,0 (середня 11,8).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 188 | 5:5 | 9,1 · 10,3 · 10,9 · 11,2 · 11,4 | 3/10 + 6,2 + 1/2 + 1 + 1 = 9; 2 + 11 + 0,2 + 6,4 + 1/10 = 19,7; 0,2 + 1/2 + 3,6 + 10 + 4 = 18,3; 4,8 + 3,2 + 2 + 3/10 + 8 = 18,3; 1,7 + 5 + 1/2 + 1,1 + 9 = 17,3 | 1 + 6 + 5 + 6,4 + 1/10 = 18,5 |
| 189 | 5:5 | 11,7 · 11,8 · 11,9 · 12,2 · 12,3 | 3 + 9/10 + 5 + 10,1 + 6 = 25; 2/5 + 6 + 1 + 12,2 + 12 = 31,6; 9,2 + 3 + 1/5 + 7 + 10,2 = 29,6; 7 + 2 + 11 + 12,12 + 1/2 = 32,62; 3 + 1/2 + 11 + 1,3 + 6 = 21,8 | 0,4 + 3 + 3 + 3/10 + 1/4 = 6,95 |
| 190 | 5:5 | 12,5 · 12,6 · 12,8 · 12,8 · 13,0 | 3/10 + 10,4 + 1,2 + 3,8 + 7 = 22,7; 3 + 3/10 + 3/5 + 2,3 + 6 = 12,2; 10 + 12,2 + 3/5 + 2 + 3,12 = 27,92; 6 + 4,2 + 10 + 11,2 + 1/4 = 31,65; 5 + 1 + 1,8 + 2/5 + 22/25 = 9,08 | 9 + 11 + 1/2 + 0,9 + 1/10 = 21,5 |

##### D−. Різні типи: від’ємні


###### DN1. Від’ємні різних видів (рівні 191–195)

знаменники 2, 4, 5, 10; два-три числа. Категорія: `mix-neg`.

Складність блоку: 3,0–10,6 (середня 6,3).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 191 | 2:5 | 3,0 · 3,8 · 3,5 · 3,5 · 3,5 | −0,1 + (−3/5) = −0,7; 1/2 + (−0,6) = −0,1; −2,5 + (−2/5) = −2,9; −3,5 + (−2/5) = −3,9; 5,6 + (−1/2) = 5,1 | −3/10 + (−0,1) = −0,4 |
| 192 | 2:5 | 3,5 · 3,5 · 3,5 · 3,5 · 4,5 | −3,2 + (−3/10) = −3,5; 4,9 + (−1/2) = 4,4; −2,5 + 2/5 = −2,1; −2,9 + 3/5 = −2,3; −2,5 + (−1/2) = −3 | −2/5 + (−1,1) = −1,5 |
| 193 | 2:2, 3:3 | 4,0 · 4,5 · 7,3 · 7,5 · 8,3 | −0,8 + (−4/5) = −1,6; −1/2 + (−1,5) = −2; −9/10 + (−5,4) + 0,4 = −5,9; 2,7 + (−3/5) + (−1/2) = 1,6; 1/5 + (−4,1) + 4/5 = −3,1 | −3/5 + (−0,9) = −1,5 |
| 194 | 3:5 | 7,5 · 7,6 · 8,5 · 8,7 · 9,7 | 4,2 + (−3/5) + 3/10 = 3,9; 1/10 + (−3/10) + 3,4 = 3,2; 3,7 + (−4/5) + 9/10 = 3,8; 1/5 + (−4,2) + 1/10 = −3,9; −2,7 + (−2,6) + 3/4 = −4,55 | −2,7 + 3/10 + (−3/5) = −3 |
| 195 | 3:5 | 8,5 · 8,7 · 9,9 · 10,3 · 10,6 | −3,1 + 1/2 + (−3/5) = −3,2; −1/5 + 4,7 + 1/4 = 4,75; −5,8 + 7/10 + 3/4 = −4,35; 3/4 + (−3/10) + (−4,8) = −4,35; −3/4 + 5,2 + (−4,4) = 0,05 | −3,1 + 1/2 + (−2/5) = −3 |

###### DN2. Від’ємні: усе разом (рівні 196–200)

будь-які знаменники до 25; три-п’ять чисел. Категорія: `mix-neg`.

Складність блоку: 5,7–13,0 (середня 10,3).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 196 | 3:5 | 5,7 · 5,7 · 6,7 · 7,8 · 8,0 | 1,9 + (−2/5) + 8 = 9,5; −9,7 + 2 + 1/2 = −7,2; 9 + 0,3 + (−3/5) = 8,7; −13/20 + (−8,11) + 4 = −4,76; −8 + 1/2 + (−7,1) = −14,6 | −2/5 + (−8) + 0,3 = −8,1 |
| 197 | 3:1, 4:4 | 7,0 · 9,7 · 10,0 · 10,6 · 10,7 | 8 + 2,8 + (−3/5) = 10,2; 6,08 + (−6) + 2/5 + 2 = 2,48; 4,6 + (−1/2) + 6 + 7/10 = 10,8; 3 + 6 + (−3,8) + 1/8 = 5,325; 9 + (−9/10) + 2,1 + 8 = 18,2 | −8 + (−2,8) + 3/10 = −10,5 |
| 198 | 4:5 | 10,3 · 10,5 · 10,7 · 10,9 · 11,1 | −1 + (−1,57) + 1/20 + (−5,06) = −7,58; −3/5 + 3,9 + (−2) + (−6) = −4,7; −5 + (−0,95) + (−4) + 1/2 = −9,45; −2/5 + 6,4 + (−9/10) + 4 = 9,1; 5,3 + 4,7 + 9 + (−9/10) = 18,1 | 7,69 + (−1) + (−5,01) + (−1/2) = 1,18 |
| 199 | 4:3, 5:2 | 10,7 · 11,0 · 11,2 · 12,5 · 12,7 | −6,2 + 9 + 3 + 1/5 = 6; 9 + (−3) + (−3/10) + (−6,44) = −0,74; −9 + (−8,4) + 1/2 + (−3) = −19,9; −9 + 1/2 + 8 + 8,3 + 0,1 = 7,9; 6 + 4,8 + (−1/5) + (−1/2) + 3 = 13,1 | −8 + (−3,4) + 5 + (−1/2) = −6,9 |
| 200 | 5:5 | 12,3 · 12,5 · 12,7 · 12,9 · 13,0 | −7 + (−4) + (−2,3) + 5 + (−1/2) = −8,8; 6,6 + (−1,4) + (−8) + (−2) + (−1/2) = −5,3; −1/2 + 1/2 + (−4,6) + (−4) + (−2,6) = −11,2; 4,7 + (−6,1) + (−1,1) + 8 + (−1/2) = 5; 6 + (−2) + 0,23 + 7/10 + (−3/10) = 4,63 | −2 + (−9) + (−1/10) + 4,1 + (−1,5) = −8,5 |

#### Вступи (`introFor(step)`)

Показуються, коли шлях доходить до нового виду завдань.

| Рівень | uk | en | pl |
| --- | --- | --- | --- |
| 1 | Збирай усе докупи! Скільки буде, якщо до двох додати ще три? | Put it all together! How many is it if you add three more to two? | Zbierz wszystko razem! Ile będzie, gdy do dwóch dodasz jeszcze trzy? |
| 8 | Коли одиниць стає більше за дев’ять, вони збираються в новий десяток. | When there are more than nine ones, they make a new ten. | Gdy jedności jest więcej niż dziewięć, tworzą nową dziesiątkę. |
| 10 | Числа стали більшими: десятки додаємо до десятків. | The numbers are bigger now: we add tens to tens. | Liczby są już większe: dziesiątki dodajemy do dziesiątek. |
| 24 | Тепер сотні! Додавай сотні до сотень, а десятки до десятків. | Now hundreds! Add hundreds to hundreds and tens to tens. | Teraz setki! Dodawaj setki do setek, a dziesiątki do dziesiątek. |
| 35 | Тисячі! Дивись на розряди: тисячі, сотні, десятки, одиниці. | Thousands! Look at the places: thousands, hundreds, tens, ones. | Tysiące! Patrz na rzędy: tysiące, setki, dziesiątki, jedności. |
| 44 | Дуже великі числа, але правило те саме: розряд до розряду. | Very big numbers, but the rule is the same: place to place. | Bardzo duże liczby, ale zasada ta sama: rząd do rzędu. |
| 51 | Є числа менші за нуль! Уяви ліфт: нуль — це перший поверх, а мінус один — підвал. | There are numbers below zero! Picture an elevator: zero is the ground floor and minus one is the basement. | Są liczby mniejsze od zera! Wyobraź sobie windę: zero to parter, a minus jeden to piwnica. |
| 53 | Іноді ліфт їде через нуль: був угорі, а опинився під землею. | Sometimes the elevator rides through zero: it starts above ground and ends below. | Czasem winda jedzie przez zero: startuje nad ziemią, a kończy pod ziemią. |
| 56 | Додати від’ємне число — це поїхати вниз. Два спуски поспіль — ще глибше. | Adding a negative number means going down. Two rides down take you deeper. | Dodać liczbę ujemną to zjechać w dół. Dwa zjazdy z rzędu to jeszcze głębiej. |
| 59 | Поверхи тепер рахуємо десятками, а ліфт стає вищим. | We count floors in tens now, and the elevator gets taller. | Piętra liczymy teraz dziesiątkami, a winda robi się wyższa. |
| 77 | Ліфт замінила гора і глибина океану: рахуємо висоту над морем і під водою. | The elevator is now a mountain and an ocean deep: we count height above the sea and below the water. | Windę zastąpiła góra i głębia oceanu: liczymy wysokość nad morzem i pod wodą. |
| 81 | Числа з комою: десята частина — це один із десяти рівних шматочків цілого. | Numbers with a decimal point: a tenth is one of ten equal pieces of a whole. | Liczby z przecinkiem: jedna dziesiąta to jeden z dziesięciu równych kawałków całości. |
| 91 | Соті — це ще менші шматочки. Став коми одну під одною. | Hundredths are even smaller pieces. Line the decimal points up one under another. | Setne to jeszcze mniejsze kawałki. Ustaw przecinki jeden pod drugim. |
| 104 | Чотири знаки після коми: тисячні й десятитисячні. Рахуй розряд за розрядом. | Four digits after the point: thousandths and ten-thousandths. Count place by place. | Cztery cyfry po przecinku: tysięczne i dziesięciotysięczne. Licz rząd po rzędzie. |
| 111 | Шкала ліфта тепер із десятими: між поверхами є ще дрібніші поділки. | The elevator scale now has tenths: there are even finer marks between the floors. | Skala windy ma teraz dziesiąte: między piętrami są jeszcze drobniejsze kreski. |
| 126 | Дріб показує частинки цілого. Коли внизу однакове число, додаємо лише верхні. | A fraction shows pieces of a whole. When the bottom numbers match, we add only the top ones. | Ułamek pokazuje części całości. Gdy dolne liczby są takie same, dodajemy tylko górne. |
| 134 | Шматочки різного розміру? Поріж їх так, щоб вони стали однакові. | Pieces of different sizes? Cut them so they become equal. | Kawałki różnej wielkości? Pokrój je tak, żeby stały się równe. |
| 149 | Ціле число й дріб разом — це мішане число: цілі та ще шматочок. | A whole number and a fraction together make a mixed number: wholes and a piece. | Liczba całkowita i ułamek razem to liczba mieszana: całości i kawałek. |
| 156 | Дроби теж бувають від’ємними: це шматочки поверху під нулем. | Fractions can be negative too: they are pieces of a floor below zero. | Ułamki też bywają ujemne: to kawałki piętra pod zerem. |
| 171 | Тепер числа в різному вигляді разом: з комою і дроби. Подумай, як записати їх однаково. | Now numbers in different forms together: decimals and fractions. Think how to write them the same way. | Teraz liczby w różnej postaci razem: z przecinkiem i ułamki. Pomyśl, jak zapisać je tak samo. |
| 191 | Від’ємні числа в різному вигляді — ліфт знає їх усі. | Negative numbers in different forms: the elevator knows them all. | Liczby ujemne w różnej postaci: winda zna je wszystkie. |

#### Категорії

- `int-10` — 5 рівнів
- `int-20` — 2 рівнів
- `int-carry` — 11 рівнів
- `int-100` — 6 рівнів
- `int-chain` — 3 рівнів
- `int-1000` — 7 рівнів
- `int-10000` — 9 рівнів
- `int-big` — 7 рівнів
- `neg-10` — 8 рівнів
- `neg-100` — 6 рівнів
- `neg-chain` — 2 рівнів
- `neg-1000` — 6 рівнів
- `neg-10000` — 4 рівнів
- `neg-big` — 4 рівнів
- `dec-1` — 10 рівнів
- `dec-2` — 7 рівнів
- `dec-3` — 6 рівнів
- `dec-4` — 7 рівнів
- `dec-neg` — 15 рівнів
- `frac-same` — 8 рівнів
- `frac-multiple` — 6 рівнів
- `frac-unlike` — 5 рівнів
- `frac-chain` — 4 рівнів
- `frac-whole` — 3 рівнів
- `frac-mixed` — 4 рівнів
- `frac-neg` — 15 рівнів
- `mix-dec-frac` — 9 рівнів
- `mix-all` — 11 рівнів
- `mix-neg` — 10 рівнів

#### Формат завдання

Мова не потрібна: завдання — це числа й знаки; слова («Скільки буде…?», підказки) беруться з граматики мови за шаблоном.
Приклад із пака (справжні числа з таблиць вище):

```json
[
  {
    "id": "T0151",
    "key": "add:16+8",
    "level": 16,
    "role": "new",
    "category": "int-carry",
    "expr": "16 + 8",
    "answer": "24",
    "shape": {
      "numbers": 2,
      "kind": null,
      "signs": null
    }
  },
  {
    "id": "T0551",
    "key": "add:−1+(−1)",
    "level": 56,
    "role": "new",
    "category": "neg-10",
    "expr": "−1 + (−1)",
    "answer": "−2",
    "shape": {
      "numbers": 2,
      "kind": null,
      "signs": "bn"
    }
  },
  {
    "id": "T1331",
    "key": "add:1/2+1/4",
    "level": 134,
    "role": "new",
    "category": "frac-multiple",
    "expr": "1/2 + 1/4",
    "answer": "3/4",
    "shape": {
      "numbers": 2,
      "kind": null,
      "signs": null
    }
  }
]
```

- `expr` — як приклад бачить дитина; `answer` — правильна відповідь у тому ж вигляді (десяткові з комою, дроби `a/b`, мішані `1 1/2`).
- `shape` — рецепт, з якого генерується бічний «близнюк»: скільки чисел, вид, знаки (`np`, `pn`, `nn`, `nc`, `cr`, `bn`, `pp`).
- Хибні варіанти (8 штук) будує гра за правилами пасток (`дошка_і_підказки.md` §2), у пакі вони не зберігаються.

#### Що перевірити тестом

- кожне завдання: відповідь, порахована з `terms`/`ops`, дорівнює `answer` (точними дробами, не float);
- `key` унікальний у всій грі; бічне завдання не збігається з жодним новим;
- у додатних групах жодна відповідь і жоден проміжний крок не від’ємні;
- у десяткових не більше 4 знаків після коми — і в умові, і у відповіді;
- рівно одна правильна картка серед 9; усі хибні відповіді різні й не дорівнюють правильній;
- хибні варіанти не залежать від знань з майбутніх рівнів (немає від’ємних у додатних групах, немає дробів у цілих);
- сходинки підказок різні, лише остання світить відповідь;
- рівень збирається з рівно 5 нових і 5 бічних, бічні — лише з `role: side` рівнів `step − 5 … step − 1`, по одному з кожного з цих п’яти рівнів.


## 📄 docs/games/implemented/арифметика/дошка_і_підказки.md

### Дошка, хибні варіанти, підказки й озвучка (спільне для п’яти ігор)

Як у `art_color_mixer.md` описано дошку змішувача, так тут описано все, що спільне для «Додавання», «Віднімання», «Множення», «Ділення» й «Усного рахунку».
Механіка гри **не змінюється**: `UI_GRID_CHOICE`, дев’ять карток, тапнув правильну, помилка лише відкриває підказку. Змінюється вміст і те, що малює допомога.

#### 1. Екран і запитання

1. **Приклад** вгорі, великими цифрами: числа за чергою двох кольорів (як зараз). `2 + (−5) = ?`, `3/4 + 1/2 = ?` (дроби — стовпчиком, чисельник над знаменником),
   `0,75 × 4 = ?`. Для виразів із дужками дужки чорні, числа за чергою двох кольорів.
2. **Запитання** з 🔊: «Скільки буде {приклад}?» Голос читає приклад словами (§5).
3. **Дев’ять карток** 3×3 з відповідями. Правильна одна (див. §2).
4. **Допомога** під дошкою — драбина з трьох сходинок (§3), коли дитина помилилась двічі (на повторі — один раз). Відкриті сходинки лишаються на екрані.

| Мова | Запитання |
| --- | --- |
| uk | Скільки буде {приклад}? |
| en | What is {приклад}? |
| pl | Ile to jest {приклад}? |

#### 2. Хибні варіанти («пастки»)

Дев’ять карток = 1 правильна + 8 хибних. Правила:

- Хибні варіанти — **типові помилки** цього виду завдання, а не випадкові числа (список нижче); ними заповнюють до восьми, решту — сусідніми значеннями.
- **Лише з відомого на цьому рівні**: у додатних групах немає від’ємних карток, у цілих немає дробів, у десяткових немає звичайних дробів.
- **Одна правильна відповідь. Жодного еквівалента правильної**: не `1/2` і `2/4` разом, не `0,5` і `1/2`, не `3` і `3,0`. Якщо пастка збігається з правильною — відкидається.
- Усі картки одного вигляду: цілі з цілими, десяткові з тією самою кількістю знаків, дроби з дробами, мішані числа з мішаними.
- З ростом рівня пастки ближчі до правильної (`optionSpread`), як у поточній грі.

| Дія / вид | Типові пастки |
| --- | --- |
| `+` цілі | забутий перенос (−10, −100…); зайвий перенос (+10); ±1 у розряді; перестановка цифр; різниця замість суми; сума без одного доданку (в ланцюжку); зсув на розряд (×10, ÷10) |
| `−` цілі | менше від більшого (b − a); забутий «позичений» десяток (+10 / −10); сума замість різниці; відняли не все (ланцюжок); зсув на розряд |
| `×` цілі | сусідня клітинка таблиці (±a чи ±b); сума замість добутку; зсув нулів (×10, ÷10); забутий частковий добуток (236 × 8: взяли 1 600 + 24, забули 240); перенос додано не туди |
| `÷` цілі | добуток замість частки; частка ±1; частка з нулем більше/менше; поділили не на те число (ланцюжок) |
| десяткові | кома не там (×10, ÷10); відкинутий нуль (0,05 → 0,5); додали як цілі (0,3 + 0,4 → 0,07); при множенні кому поставили за кількістю знаків одного числа |
| дроби | додали й чисельники, і знаменники (1/2 + 1/3 → 2/5); лише чисельники; перевернутий дріб; при множенні шукали спільний знаменник; не скоротили до кінця (такого дробу серед варіантів **немає**, якщо він дорівнює правильній) |
| різні типи | відповідь не в тому записі (дріб замість десяткового); неправильно переведений дріб (1/4 → 0,4) |
| від’ємні | відкинутий знак (3 замість −3); додали модулі (−3 + 5 → −8); обернений знак (−2 замість 2); при мінус на мінус лишили мінус; при діленні порушено правило знаків |
| вирази (група E) | рахунок зліва направо (обов’язково); **дужки проігноровано** (завдання підібране так, що без дужок виходить інше число, тож ця пастка завжди є); поділили суму, а не на суму (`24 ÷ (2 + 4)` → `24 ÷ 2 + 4`); не той порядок у вкладених дужках |

#### 3. Підказки

Драбина з трьох, кожна — **дія на дошці + одне коротке речення** (до ~12 слів). Перша сходинка показує, куди дивитися; друга — чим діяти; третя —
майже готовий слід. Дошка **не ставить відповідь за дитину**.

**Як відкривається** (власник, 2026-11-21): перша сходинка — після двох помилок, кожна наступна помилка відкриває ще одну; відкриті
лишаються. Сходинки 1 і 2 карток **не забирають**; лише третя (остання) лишає 4 картки — правильну й три хибні. Скільки лишити, задає конфігурація гри: `hintAnswersLeft: 4` у
`games/math/config.ts`; дошка з відповідями лише виконує це число. Коли картки зникли, після третьої сходинки гра
каже: «Частина зайвих карток зникла — переглянь ті, що лишилися.» (`game.hint.trimmed`, додає оболонка гри — для будь-якої
гри з `hintAnswersLeft`).

**Що рахує дитина** (власник, 2026-11-22):
- кульки — малі приклади, також ланцюжки лише з `+` чи лише з `−` (`43 + 3 + 3`: 43 одного кольору, 3 іншого, 3 знову
  першого; `9 − 1 − 3`: 9 кульок, 4 закреслено), до 100 кульок;
- блоки «квадрат — сотня, смужка — десяток, кубик — одиниця» рядами — `×` і `÷`, для яких кульок забагато: `28 × 4`
  (4 ряди по 28), `138 ÷ 2` (розкладено на 2 ряди), `24 ÷ 12` (ряди по 12); до 10 рядів, до 999 у ряду;
- `×10`, `÷10`, `×100`… — правило нулів (`shift`), без блоків;
- мінус із відповіддю нуль чи більше (`−5 + 8`, `2 − (−3)`) — числова пряма зі стрибком (`line`), від’ємна відповідь — ліфт.,
і на ній блимає правильна. Якщо малюнок має більше трьох етапів (ланцюжок із 4–5 чисел), усе між першим і останнім складається в
другу сходинку (`ladderOf` у `generators/arithmetic.ts`) — одним коротким рядком, не реченням на кожен крок: «Далі по черзі:
−6,2 + 9 = 2,8; 2,8 + 3 = 5,8.», «Їдемо по черзі: вгору на 11, вгору на 3, вниз на 55, вгору на 9.». Вираз (група E) з двома
діями починається сходинкою «куди дивитися»: «Дужки кажуть: те, що в них, рахуємо найперше.» / «Тут є множення чи ділення: їх
рахуємо спершу.» (`hints.exprLook`). Знаки (× ÷ з мінусом), третя: «Порахуй 10 × 6 і шукай таку картку з мінусом.» Ділення з
однією цифрою в частці (`24 ÷ 12`) — сходинки «порівну на групи». Кубики й крапки для малих прикладів (`counting`) стоять під дошкою, а
драбина розповідає, як їх рахувати.

| Сходинка | `kind` | `board` | Що бачить дитина |
| --- | --- | --- | --- |
| 1 | `look` | `count:<n>` / `columns:start` / `lift:start` / `strips:start` | кількість, з якою працюємо: стовпчик першого числа, або розряди, або поверх ліфта, або смужка |
| 2 | `tool` | `split` / `columns:move` / `lift:move` / `groups` / `strips:move` | сама дія: додаємо стовпчик, забираємо, перетягуємо перенос, ліфт їде, ділимо порівну |
| 3 | `ghost` | `ghost:answer` + `pulse:<id>` | напівпрозорий слід результату; потрібна картка блимає |

Нові `board`, яких у грі ще немає (їх треба зробити в шаблонах, `game-implementation` етап 2): `columns:*`, `lift:*`, `tenths:*`, `area:*`, `convert:*`, `strips:*` для ×/÷ і від’ємних.
Уже є: `count`, `groups`, `split`, `pulse`, `ghost`, `strips` для `+` і `−`.

**Підказки не пишуться по одній на завдання.** Текст сходинки — шаблон за видом завдання (таблиці нижче) з числами. Шаблони написані українською (`uk`);
`en` і `pl` пишуться на етапі пакета. Позначки: `{a}`, `{b}` — числа, `{s}` — проміжна сума, `{r}` — відповідь (лише в 3-й сходинці, і то часткова).

##### 3.1. Додавання

| Вид | 1 look | 2 tool | 3 ghost |
| --- | --- | --- | --- |
| до 40 (кубики) · `count:{a}` | «Ось {a} кубиків.» (синя башта) | «Додаємо ще {b}.» (помаранчева башта поруч) | «Порахуй усі кубики разом.» |
| перехід через десяток | «Ось {a} і {b} по розрядах.» (`columns:start`) | «Одиниць більше за дев’ять — збираємо новий десяток.» (стрілка-перенос) | «Скільки десятків і скільки одиниць?» |
| сотні, тисячі, більше (`columns`) | «Числа по розрядах: тисячі, сотні, десятки, одиниці.» | «Спершу одиниці, далі десятки, далі сотні.» (колонки підсвічуються по черзі) | «Залишилося скласти розряд {k}.» |
| три-п’ять чисел (`chain`, камінці; ліфт — лише при від’ємній відповіді) | «Усі числа в один ряд.» (перші два підсвічені) | «Спершу {a} + {b} = {s}.» (перший крок згортається) | «Тепер до {s} додай решту.» |
| від’ємні | див. `від_ємні_числа_ліфт.md` §7 | | |
| десяткові (`tenths`) | «Ось {a}: цілі і десяті.» (смужки з десятьох клітинок) | «Додаємо {b}: десяті до десятих, коми одна під одною.» | «Скільки десятих разом?» |
| дроби, однакові знаменники (`strips`) | «Ось {a} — смужка з {d} частин.» | «Додаємо ще {n2} частин на цій самій смужці.» | «Скільки частин зафарбовано?» |
| різні знаменники (`strips`) | «Шматки різного розміру.» (дві смужки) | «Поріж обидві на однакові частини.» (`strips:same`) | «Тепер порахуй частини.» |
| ціле й дріб, мішані числа | «Ось цілі піци і шматочок.» | «Цілі до цілих, шматочки до шматочків.» | «Шматочків набралося більше за піцу? Збери в цілу.» |
| різні типи (`convert`) | «Числа в різному вигляді.» | «Запиши все десятковими: {дріб} — це {дес}.» (картка переводу) | «Тепер додай десяткові.» |

##### 3.2. Віднімання

| Вид | 1 look | 2 tool | 3 ghost |
| --- | --- | --- | --- |
| до 40 | «Було {a}.» | «Забираємо {b}.» (верхні кубики блякнуть) | «Порахуй, скільки лишилося.» |
| позичаємо десяток | «Ось {a} по розрядах. Одиниць мало.» | «Розміняємо один десяток на десять одиниць.» (стрілка-позика) | «Тепер можна забрати {b}.» |
| сотні, тисячі | «Числа по розрядах.» | «Віднімай розряд за розрядом, справа наліво.» | «Лишилося відняти розряд {k}.» |
| ланцюжок (`split`) | «Забираємо по черзі.» | «Спершу {a} − {b} = {s}.» | «Тепер з {s} забери решту.» |
| десяткові | «Було {a}.» | «Забираємо {b}: десяті від десятих.» | «Скільки десятих лишилося?» |
| дроби | «Ось {a} на смужці.» | «Забираємо {b} (при різних знаменниках — спершу переріж на однакові).» | «Скільки частин лишилося?» |

##### 3.3. Множення

| Вид | 1 look | 2 tool | 3 ghost |
| --- | --- | --- | --- |
| таблиця (`groups`) | «Це {a} груп.» | «У кожній групі по {b}.» (крапки з’являються рядами) | «Порахуй усі крапки.» |
| ×10, ×100, ×1 000 | «Ось число {a} по розрядах.» | «Кожна цифра зсувається на розряд вліво.» (цифри «їдуть») | «Тепер допиши нулі.» |
| двоцифрове, трицифрове × цифру (`columns`) | «{a} — це {h} сотні, {t} десятків і {o} одиниць.» | «Помнож кожну частину на {b}, потім додай.» (часткові добутки по черзі) | «Залишилося скласти {x} і {y}.» |
| круглі числа | «У {a} і {b} є нулі.» | «Спершу без нулів: {a0} × {b0}.» | «Тепер допиши всі нулі.» |
| ланцюжок (`split`) | «Множимо по черзі.» | «Спершу {a} × {b} = {s}.» | «Тепер {s} × {c}.» |
| десяткові (`tenths`) | «Спершу без коми: {a'} × {b'}.» | «Скільки знаків після коми було в обох?» (підсвічує) | «Постав кому так, щоб було стільки ж знаків.» |
| дроби (`area`) | «Ось {a}: прямокутник, поділений на {d1} частин.» | «Ділимо його ще на {d2} в інший бік. Беремо {n2} з них.» | «Скільки малих клітинок із {total}?» |
| від’ємні | `від_ємні_числа_ліфт.md` §7 | | |

##### 3.4. Ділення

| Вид | 1 look | 2 tool | 3 ghost |
| --- | --- | --- | --- |
| таблиця (`groups`) | «Ось {a}.» (крапки) | «Розкладаємо порівну на {b} груп.» | «У кожній групі однаково — скільки?» |
| ÷10, ÷100 | «Число {a} по розрядах.» | «Кожна цифра зсувається на розряд вправо.» | «Скільки цифр лишилося?» |
| ділення за розрядами (`columns`) | «{a} — це {h} сотні, {t} десятків і {o} одиниць.» | «Ділимо кожен розряд на {b}.» | «Збери частки разом.» |
| круглі числа | «У {a} і {b} однакова кількість нулів?» | «Скоротимо нулі.» | «Поділи те, що лишилося.» |
| ціле ÷ ціле = десяткове | «Ділимо {a} на {b}.» (кубики) | «Ціле не ділиться — дроби на допомогу: розріж один кубик на десяті.» (`tenths`) | «Скільки вийшло в кожній групі?» |
| дроби (`strips`) | «Ось {a} на смужці.» | «Скільки разів {b} вміщається в {a}?» (накладання) | «Порахуй, скільки разів вмістилося.» |
| від’ємні | `від_ємні_числа_ліфт.md` §7 | | |

##### 3.5. Усний рахунок

Сходинки такі самі, як у відповідної дії. Для виразів (група E):

| Вид виразу | 1 `look` | 2 `split` / `tool` | 3 `ghost` |
| --- | --- | --- | --- |
| порядок дій без дужок (`2 + 3 × 4`) | «Тут є множення і додавання.» (`×` підсвічено) | «Спершу множення: {a} × {b} = {s}.» (крок згортається у число) | «Тепер додай {c} до {s}.» |
| дужки при множенні (`(2 + 3) × 4`) | «Дужки кажуть: рахуй спершу це.» (дужки світяться, решта блякне) | «У дужках {a} + {b} = {s}.» | «Тепер {s} × {c}.» |
| дужки при діленні (`24 ÷ (2 + 4)`) | «Ділимо на ціле, що в дужках.» (дужки світяться) | «Спершу дужки: {a} + {b} = {s}. Ділимо не на {a}, а на {s}.» | «Тепер {d} ÷ {s}.» |
| дужки в дужках | «Спершу найглибші дужки.» (внутрішня пара світиться) | «Внутрішні дужки: {a} − {b} = {s}. Тепер зовнішні.» | «Лишилося одне дійство.» |
| дужки з десятковими, дробами, від’ємними | як вище; число береться своїм видом (смужка, ліфт) | | |

**Контраст «з дужками / без дужок».** Для кожного завдання з дужками гра має вміти показати поруч два однакових набори чисел: із дужками й без (`(2 + 3) × 4 = 20` і `2 + 3 × 4 = 14`).
Це друга сходинка для всіх завдань з дужками і основа вступів до блоків E4, E5 і E7. Порядок дій і дужки лишаються окремими уроками (`lesson`), як у поточній грі.

##### 3.6. Нові сцени (опис для розробки)

| Сцена | Що малює | Обмеження |
| --- | --- | --- |
| `columns` | Розрядні стовпчики: тисячі · сотні · десятки · одиниці. Одиниці — кубики, десятки — смужки з десяти, сотні — квадрати, тисячі — великі кубики. Два числа різних кольорів. Додавання: колонки складаються, при ≥ 10 десять кубиків «злітають» у наступну колонку стрілкою-переносом. Віднімання: верхній ряд блякне, при нестачі десяток «розмінюється» на десять кубиків. Множення: часткові добутки рядками. Ділення: колонка ділиться на рівні групи. | Для чисел від 10 000: замість кубиків — цифри у клітинках із підписом розряду (`25 000 = 2 десятки тисяч + 5 тисяч`). |
| `tenths` | Десяті — смужка з 10 клітинок; соті — сітка 10×10; тисячні — одна клітинка сотих «збільшується» і ділиться на 10. Коми одна під одною, колонка коми підсвічена. | До 4 знаків: збільшення двічі. |
| `area` | Прямокутник: ділиться вертикально на знаменник першого дробу та горизонтально на знаменник другого; перетин зафарбований. Для ділення — смужка, що розрізається на рівні частини і накривається дільником. | Знаменники до 10. |
| `strips` | Є для `+` і `−`; розширити: мішані числа (смужки з цілими піцами), від’ємні дроби (смужка малюється вниз від нуля). | |
| `convert` | Картка «дріб ↔ десятковий» зі смужкою: `1/2 = 0,5`, `1/4 = 0,25`, `3/4 = 0,75`, `1/5 = 0,2`, `1/8 = 0,125`, `1/20 = 0,05`, `1/25 = 0,04`. | Лише знаменники 2, 4, 5, 8, 10, 20, 25. |
| `lift` | Ліфт — окремий документ `від_ємні_числа_ліфт.md`. | Лише коли відповідь від’ємна. |

#### 4. Дані завдання

Завдання зберігає **числа й знаки**, а не слова (`дошка` будує текст з граматики мови):

```json
{
  "id": "T0501",
  "key": "add:2+(−5)",
  "level": 51,
  "role": "new",
  "category": "neg-10",
  "expr": "2 + (−5)",
  "answer": "−3",
  "shape": { "numbers": 2, "kind": null, "signs": "cr" }
}
```

- `role`: `new` — нове завдання рівня, `side` — бічне (повторення). На рівні `N` грають 5 `new` рівня `N` і 5 `side` рівнів `N−5 … N−1`.
- `shape` — рецепт, з якого генерується бічний «близнюк»: кількість чисел, вид, комбінація знаків.
- Картки відповідей (`options`) гра будує за правилами §2; у пакі їх немає.

#### 5. Озвучка чисел і знаків

Голос читає приклад словами, а екран показує знаками. Ключові випадки:

| Запис | uk | en | pl |
| --- | --- | --- | --- |
| `5 − 3` | п’ять мінус три | five minus three | pięć minus trzy |
| `−3` | мінус три | negative three (або minus three) | minus trzy |
| `4 + (−2)` | чотири плюс мінус два | four plus negative two | cztery plus minus dwa |
| `6 × 7` | шість помножити на сім | six times seven | sześć razy siedem |
| `56 ÷ 7` | п’ятдесят шість поділити на сім | fifty-six divided by seven | pięćdziesiąt sześć podzielić przez siedem |
| `0,75` | нуль цілих сімдесят п’ять сотих | zero point seven five | zero przecinek siedemdziesiąt pięć |
| `0,0125` | нуль цілих сто двадцять п’ять десятитисячних | zero point zero one two five | zero przecinek zero jeden dwa pięć |
| `3/4` | три чверті | three quarters | trzy czwarte |
| `2/3` | дві третіх | two thirds | dwie trzecie |
| `5/8` | п’ять восьмих | five eighths | pięć ósmych |
| `1 1/2` | одна ціла і одна друга | one and one half | jeden i jedna druga |
| `(2 + 3) × 4` | у дужках два плюс три, помножити на чотири | in brackets two plus three, times four | w nawiasie dwa plus trzy, razy cztery |
| `12 500` | дванадцять тисяч п’ятсот | twelve thousand five hundred | dwanaście tysięcy pięćset |

Дробове число українською й польською пишеться з комою, англійською з крапкою; групи розрядів — нерозривний пробіл (`12 500`), англійською кома (`12,500`).
Відмінки й числівники («дві третіх» / «dwie trzecie») — у граматиці мови, не в шаблонах пака.

#### 6. Що перевірити тестом (спільне)

Окрім перевірок у планах кожної гри:

- відповідь у кожній картці сформована за правилами §2: одна правильна, жодних еквівалентів, один вигляд;
- у групах без від’ємних усі картки невід’ємні;
- кожна сцена підказки (`columns`, `tenths`, `area`, `strips`, `lift`) будується з будь-якого завдання свого виду без помилки;
- текст голосу кожного завдання вимовляється всіма трьома мовами без цифр і знаків, що голос не вміє;
- сходинки різні; лише остання містить частину відповіді.


## 📄 docs/games/implemented/арифметика/множення.md

### ✖️ Множення — паспорт і план рівнів

> Перший крок `game-task-pack` (§8): паспорт і план рівнів. Завдань ще не згенеровано. Таблиці й приклади нижче
> порахував скрипт, тож вони точні. Інші файли папки: `README.md` (загальне), `дошка_і_підказки.md`, `від_ємні_числа_ліфт.md`.

- місце: rewrite (замінити вміст наявної гри `math:mul`; `id`, `gameId` і `publishDate` лишаються)
- галактика: math
- гра: mul
- gameId: math_mul, вік: 6–10, зірочки: 2–3
- progression: path, рівнів (steps): 118 (було 30), tasksPerLevel: 10 (5 нових + 5 бічних на повторення), вікно повторення: 5 — по одному з кожного рівня (`ПРАВИЛА_ІГОР.md`, правило 1)
- механіка: UI_GRID_CHOICE (9 варіантів, 3×3), без змін, hasText: true
- мови: uk, en, pl (основна — uk)
- зображення: ні (усе малюється кодом: стовпчики, ліфт, смужки)
- підказки: драбина з 3 візуальних сходинок + коротка фраза; сходинки за видом чисел — у `дошка_і_підказки.md`, ліфт для від’ємних — у `від_ємні_числа_ліфт.md`
- факти: ні

#### Картка гри (`config` / `cards`)

| | uk | en | pl |
| --- | --- | --- | --- |
| label | Множення | Multiplication | Mnożenie |
| blurb | Однакові купки: від таблиці множення до чисел з комою, дробів і від’ємних чисел | Equal groups: from the times table to decimals, fractions and negative numbers | Równe grupki: od tabliczki mnożenia do liczb z przecinkiem, ułamków i liczb ujemnych |
| intro | Однакові купки: 3 × 4 — це три купки по чотири. | Equal groups: 3 × 4 means three groups of four. | Równe grupki: 3 × 4 to trzy grupki po cztery. |

#### Математика

| Група | Рівні | Рівнів | Нових (×5) | Бічних (×5) | Складність нових, бали |
| --- | --- | --- | --- | --- | --- |
| A. Цілі числа | 1–30 | 30 | 150 | 150 | 0,7–8,6 (середня 2,5) |
| A−. Цілі числа: від’ємні (ліфт) | 31–42 | 12 | 60 | 60 | 1,3–7,4 (середня 2,7) |
| B. Десяткові числа | 43–62 | 20 | 100 | 100 | 1,3–9,0 (середня 3,5) |
| B−. Десяткові числа: від’ємні | 63–70 | 8 | 40 | 40 | 2,0–9,0 (середня 4,4) |
| C. Звичайні дроби | 71–90 | 20 | 100 | 100 | 0,9–8,8 (середня 2,6) |
| C−. Звичайні дроби: від’ємні | 91–98 | 8 | 40 | 40 | 1,5–9,0 (середня 3,3) |
| D. Різні типи разом | 99–113 | 15 | 75 | 75 | 2,5–9,0 (середня 5,7) |
| D−. Різні типи: від’ємні | 114–118 | 5 | 25 | 25 | 3,1–8,0 (середня 5,4) |
| **Разом** | 1–118 | **118** | **590** | **590** | 0,7–9,0 (середня 3,4) |

У пакі 1180 завдань (590 нових + 590 бічних). Підказок у грі 3540 (по 3 на кожне), але їхній текст не пишеться
окремо для кожного завдання: це шаблони за видом чисел, у які підставляються числа (`дошка_і_підказки.md` §3). Тож письмового тексту
потрібно лише на шаблони та вступи, а не 10620 рядків.

#### Як складається рівень

Рівень гри — це **10 завдань: 5 нових + 5 на повторення**.

- **5 нових** — унікальні, їх немає в жодному іншому рівні гри (`key` не повторюється в усій грі).
- **5 бічних** — повторення вивченого з попередніх п’яти рівнів (`step − 5 … step − 1`) — **по одному з кожного рівня**, а не кілька з одного. Бічне завдання — **не те саме**,
  що було в тому рівні: той самий вид (кількість чисел, розряд, переходи, знаки), але **інші числа**. У пакі кожне
  нове завдання має бічного «близнюка» (`role: "side"`) з тим самим `category`. Бічне ніколи не збігається ні з одним новим (`key` інший).
- На початку нової групи (десяткові, дроби…) повторення природно беруться з кінця попередньої групи.
- Рівень 1 нічого не повторює, тому грає свої 5 нових і 5 бічних.
- Складність залежить лише від номера рівня і складається з двох речей: **скільки чисел** у прикладі (2 → 3 → 4 → 5) і **наскільки важкі самі числа**.
  Друге рахується в балах (`складність_чисел.md`): `2 500 ÷ 100` — це 0,8 бала, а `2 586 ÷ 2` — 4,2, хоча цифр однаково. Усередині блоку бали нових завдань ростуть від рівня до рівня,
  а в межах одного рівня п’ять завдань розставлені від легшого до важчого. Бічне завдання має той самий вид і близький бал, що й його нове.

Приклади в таблицях нижче — **справжні**, їх порахував скрипт (`build/`), відповіді перевірені другим, незалежним обчисленням.
Остаточні числа пакета будуть згенеровані тим самим скриптом, із тим самим рецептом рівня.

#### План рівнів

Колонка **Склад** — скільки чисел у прикладі: `2:3, 3:2` означає «3 завдання з двох чисел і 2 з трьох».

##### A. Цілі числа


###### M1. Таблиця на 2–5 (рівні 1–3)

один множник 2–5, другий 2–10. Категорія: `table-small`.

Складність блоку: 0,8–1,3 (середня 1,0).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 1 | 2:5 | 0,8 · 0,8 · 0,8 · 0,8 · 0,9 | 10 × 2 = 20; 10 × 3 = 30; 2 × 3 = 6; 5 × 10 = 50; 2 × 7 = 14 | 3 × 3 = 9 |
| 2 | 2:5 | 0,9 · 0,9 · 0,9 · 1,0 · 1,0 | 3 × 4 = 12; 4 × 3 = 12; 8 × 2 = 16; 6 × 3 = 18; 9 × 2 = 18 | 7 × 2 = 14 |
| 3 | 2:5 | 1,1 · 1,1 · 1,2 · 1,3 · 1,3 | 4 × 6 = 24; 8 × 3 = 24; 5 × 6 = 30; 5 × 8 = 40; 9 × 4 = 36 | 5 × 5 = 25 |

###### M2. Таблиця на 6–9 (рівні 4–6)

один множник 6–9. Категорія: `table-big`.

Складність блоку: 0,9–1,9 (середня 1,2).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 4 | 2:5 | 0,9 · 0,9 · 0,9 · 1,0 · 1,0 | 10 × 8 = 80; 10 × 9 = 90; 2 × 8 = 16; 2 × 9 = 18; 7 × 3 = 21 | 2 × 6 = 12 |
| 5 | 2:5 | 1,1 · 1,1 · 1,2 · 1,2 · 1,4 | 3 × 8 = 24; 6 × 4 = 24; 5 × 7 = 35; 7 × 5 = 35; 5 × 9 = 45 | 4 × 7 = 28 |
| 6 | 2:5 | 1,3 · 1,5 · 1,6 · 1,6 · 1,9 | 6 × 6 = 36; 6 × 8 = 48; 9 × 6 = 54; 8 × 7 = 56; 9 × 8 = 72 | 9 × 5 = 45 |

###### M3. Уся таблиця (рівні 7–8)

множники 2–10. Категорія: `table-big`.

Складність блоку: 0,7–2,0 (середня 1,2).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 7 | 2:5 | 0,7 · 0,8 · 0,8 · 0,9 · 0,9 | 2 × 2 = 4; 2 × 5 = 10; 3 × 2 = 6; 10 × 6 = 60; 5 × 3 = 15 | 10 × 5 = 50 |
| 8 | 2:5 | 1,2 · 1,4 · 1,5 · 1,7 · 2,0 | 10 × 10 = 100; 7 × 6 = 42; 8 × 6 = 48; 7 × 9 = 63; 9 × 9 = 81 | 9 × 3 = 27 |

###### M4. × 10 і × 100 (рівні 9–10)

нулі «дописуємо». Категорія: `int-pow10`.

Складність блоку: 1,2–2,1 (середня 1,7).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 9 | 2:5 | 1,2 · 1,2 · 1,3 · 1,3 · 1,9 | 10 × 20 = 200; 10 × 30 = 300; 10 × 90 = 900; 80 × 10 = 800; 10 × 24 = 240 | 40 × 10 = 400 |
| 10 | 2:5 | 2,0 · 2,0 · 2,0 · 2,1 · 2,1 | 28 × 10 = 280; 72 × 10 = 720; 68 × 10 = 680; 10 × 69 = 690; 98 × 10 = 980 | 10 × 57 = 570 |

###### M5. Двоцифрове × цифру (рівні 11–15)

множник від 3 росте до 9. Категорія: `int-2digit`.

Складність блоку: 0,9–3,8 (середня 2,3).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 11 | 2:5 | 0,9 · 1,5 · 1,7 · 1,7 · 2,0 | 2 × 30 = 60; 6 × 40 = 240; 23 × 4 = 92; 4 × 90 = 360; 5 × 22 = 110 | 30 × 2 = 60 |
| 12 | 2:5 | 1,6 · 1,7 · 2,1 · 2,1 · 2,2 | 41 × 2 = 82; 80 × 5 = 400; 2 × 75 = 150; 3 × 62 = 186; 4 × 44 = 176 | 2 × 23 = 46 |
| 13 | 2:5 | 2,1 · 2,2 · 2,3 · 2,3 · 2,4 | 35 × 3 = 105; 31 × 7 = 217; 4 × 63 = 252; 94 × 3 = 282; 96 × 3 = 288 | 5 × 23 = 115 |
| 14 | 2:5 | 2,3 · 2,4 · 2,4 · 2,6 · 2,7 | 4 × 81 = 324; 56 × 4 = 224; 95 × 3 = 285; 54 × 6 = 324; 48 × 5 = 240 | 99 × 2 = 198 |
| 15 | 2:5 | 2,6 · 2,7 · 2,9 · 3,2 · 3,8 | 5 × 92 = 460; 4 × 87 = 348; 66 × 6 = 396; 8 × 65 = 520; 9 × 77 = 693 | 72 × 6 = 432 |

###### M6. Трицифрове × цифру (рівні 16–19)

236 × 2, 236 × 8; добуток не більший за 9 999. Категорія: `int-3digit`.

Складність блоку: 1,9–5,5 (середня 3,8).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 16 | 2:5 | 1,9 · 2,7 · 2,9 · 3,2 · 3,4 | 102 × 3 = 306; 230 × 7 = 1 610; 455 × 2 = 910; 850 × 5 = 4 250; 242 × 5 = 1 210 | 104 × 4 = 416 |
| 17 | 2:5 | 3,2 · 3,3 · 3,4 · 3,7 · 3,8 | 715 × 2 = 1 430; 156 × 4 = 624; 963 × 2 = 1 926; 218 × 5 = 1 090; 758 × 3 = 2 274 | 195 × 3 = 585 |
| 18 | 2:5 | 3,7 · 3,8 · 4,1 · 4,1 · 4,4 | 999 × 2 = 1 998; 768 × 3 = 2 304; 482 × 6 = 2 892; 975 × 4 = 3 900; 182 × 9 = 1 638 | 585 × 3 = 1 755 |
| 19 | 2:5 | 4,3 · 4,6 · 4,7 · 5,1 · 5,5 | 779 × 4 = 3 116; 813 × 9 = 7 317; 665 × 7 = 4 655; 785 × 7 = 5 495; 999 × 6 = 5 994 | 891 × 5 = 4 455 |

###### M7. Круглі числа (рівні 20–22)

30 × 40, 1 500 × 2, 200 × 30. Категорія: `int-round`.

Складність блоку: 1,2–3,1 (середня 1,9).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 20 | 2:5 | 1,2 · 1,3 · 1,3 · 1,6 · 1,7 | 10 × 40 = 400; 10 × 60 = 600; 50 × 3 = 150; 20 × 50 = 1 000; 100 × 90 = 9 000 | 20 × 20 = 400 |
| 21 | 2:5 | 1,7 · 1,7 · 1,8 · 1,9 · 2,1 | 100 × 80 = 8 000; 400 × 4 = 1 600; 500 × 4 = 2 000; 800 × 3 = 2 400; 400 × 30 = 12 000 | 30 × 50 = 1 500 |
| 22 | 2:5 | 2,1 · 2,2 · 2,4 · 2,7 · 3,1 | 90 × 40 = 3 600; 90 × 50 = 4 500; 600 × 9 = 5 400; 900 × 8 = 7 200; 900 × 80 = 72 000 | 40 × 90 = 3 600 |

###### M8. × 11, × 12, × круглий десяток (рівні 23–25)

14 × 11, 23 × 20. Категорія: `int-2digit`.

Складність блоку: 1,8–4,3 (середня 3,0).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 23 | 2:5 | 1,8 · 2,0 · 2,1 · 2,6 · 2,7 | 20 × 90 = 1 800; 14 × 20 = 280; 32 × 30 = 960; 12 × 90 = 1 080; 90 × 22 = 1 980 | 50 × 40 = 2 000 |
| 24 | 2:5 | 2,7 · 2,9 · 3,2 · 3,3 · 3,4 | 90 × 13 = 1 170; 80 × 24 = 1 920; 50 × 76 = 3 800; 50 × 95 = 4 750; 50 × 87 = 4 350 | 40 × 72 = 2 880 |
| 25 | 2:5 | 3,5 · 3,6 · 3,7 · 3,8 · 4,3 | 11 × 72 = 792; 17 × 12 = 204; 12 × 56 = 672; 38 × 90 = 3 420; 12 × 96 = 1 152 | 41 × 12 = 492 |

###### M9. Три множники (рівні 26–27)

множники 2–9, добуток до 500. Категорія: `int-chain`.

Складність блоку: 1,7–4,4 (середня 3,2).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 26 | 3:5 | 1,7 · 2,1 · 2,4 · 2,6 · 2,8 | 2 × 2 × 4 = 16; 2 × 3 × 6 = 36; 4 × 5 × 7 = 140; 2 × 6 × 4 = 48; 3 × 6 × 2 = 36 | 2 × 5 × 2 = 20 |
| 27 | 3:5 | 3,9 · 4,0 · 4,1 · 4,1 · 4,4 | 4 × 7 × 6 = 168; 6 × 6 × 6 = 216; 7 × 4 × 7 = 196; 9 × 7 × 4 = 252; 9 × 8 × 5 = 360 | 5 × 5 × 9 = 225 |

###### M10. Чотири-п’ять множників (рівні 28–30)

множники 2, 3, 5, 10, добуток до 2 000. Категорія: `int-chain`.

Складність блоку: 2,6–8,6 (середня 4,7).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 28 | 4:5 | 2,6 · 3,0 · 3,1 · 3,1 · 3,2 | 2 × 2 × 10 × 2 = 80; 2 × 5 × 2 × 5 = 100; 2 × 10 × 10 × 3 = 600; 2 × 3 × 10 × 10 = 600; 10 × 3 × 10 × 2 = 600 | 5 × 2 × 2 × 2 = 40 |
| 29 | 4:2, 5:3 | 3,2 · 3,3 · 5,1 · 5,3 · 5,5 | 3 × 10 × 10 × 2 = 600; 2 × 3 × 5 × 10 = 300; 3 × 2 × 2 × 5 × 5 = 300; 5 × 2 × 5 × 5 × 3 = 750; 2 × 2 × 3 × 10 × 5 = 600 | 3 × 3 × 10 × 2 = 180 |
| 30 | 5:5 | 5,7 · 5,9 · 6,4 · 6,9 · 8,6 | 2 × 2 × 3 × 10 × 10 = 1 200; 3 × 2 × 3 × 10 × 3 = 540; 3 × 5 × 3 × 2 × 5 = 450; 5 × 3 × 5 × 2 × 2 = 300; 3 × 5 × 5 × 3 × 5 = 1 125 | 5 × 10 × 5 × 2 × 3 = 1 500 |

##### A−. Цілі числа: від’ємні (ліфт)


###### MN1. Мінус на плюс (рівні 31–33)

таблиця: −3 × 4, 5 × (−6); ліфт їде вниз кілька разів. Категорія: `neg-table`.

Складність блоку: 1,4–2,4 (середня 1,7).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 31 | 2:5 | 1,5 · 1,5 · 1,5 · 1,4 · 1,5 | 10 × (−6) = −60; −2 × 7 = −14; 2 × (−9) = −18; 3 × (−3) = −9; 8 × (−2) = −16 | 2 × (−7) = −14 |
| 32 | 2:5 | 1,5 · 1,7 · 1,5 · 1,8 · 1,7 | −3 × 4 = −12; 4 × (−7) = −28; 7 × (−2) = −14; −8 × 4 = −32; −4 × 6 = −24 | −2 × 8 = −16 |
| 33 | 2:5 | 1,7 · 1,7 · 1,8 · 2,3 · 2,4 | 5 × (−5) = −25; −7 × 4 = −28; 5 × (−6) = −30; 7 × (−9) = −63; −8 × 9 = −72 | 8 × (−3) = −24 |

###### MN2. Мінус на мінус (рівні 34–36)

−3 × (−4): «перемотка» назад, ліфт їде вгору. Категорія: `neg-table`.

Складність блоку: 1,3–2,6 (середня 1,7).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 34 | 2:5 | 1,3 · 1,4 · 1,4 · 1,5 · 1,5 | −2 × (−2) = 4; −2 × (−10) = 20; −3 × (−3) = 9; −2 × (−7) = 14; −3 × (−5) = 15 | −2 × (−5) = 10 |
| 35 | 2:5 | 1,5 · 1,5 · 1,6 · 1,7 · 1,7 | −5 × (−3) = 15; −7 × (−2) = 14; −3 × (−7) = 21; −5 × (−5) = 25; −7 × (−4) = 28 | −8 × (−2) = 16 |
| 36 | 2:5 | 1,8 · 1,9 · 2,0 · 2,3 · 2,6 | −5 × (−6) = 30; −6 × (−6) = 36; −7 × (−6) = 42; −8 × (−8) = 64; −9 × (−9) = 81 | −4 × (−8) = 32 |

###### MN3. Усі знаки: більші числа (рівні 37–39)

−23 × 3, 15 × (−10), −4 × (−12). Категорія: `neg-int`.

Складність блоку: 1,4–3,8 (середня 2,7).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 37 | 2:5 | 1,4 · 2,2 · 1,8 · 2,3 · 2,5 | −20 × (−2) = 40; 2 × (−41) = −82; −4 × 100 = −400; 3 × (−23) = −69; 10 × (−13) = −130 | −3 × (−30) = 90 |
| 38 | 2:5 | 2,7 · 2,7 · 2,5 · 2,8 · 3,1 | −2 × (−56) = 112; −61 × 3 = −183; −71 × 10 = −710; −91 × 3 = −273; −3 × (−69) = 207 | −43 × (−3) = 129 |
| 39 | 2:5 | 3,0 · 2,6 · 3,5 · 3,8 · 2,9 | 44 × (−5) = −220; −67 × 10 = −670; −27 × 8 = −216; −9 × 82 = −738; 100 × (−12) = −1 200 | 3 × (−95) = −285 |

###### MN4. Три-чотири множники зі знаками (рівні 40–42)

парність мінусів визначає знак. Категорія: `neg-chain`.

Складність блоку: 2,3–7,4 (середня 4,8).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 40 | 3:5 | 2,3 · 2,7 · 3,1 · 3,2 · 3,3 | 2 × (−2) × 3 = −12; −2 × 2 × (−9) = 36; 5 × (−6) × (−4) = 120; 7 × (−3) × 2 = −42; −4 × 3 × (−7) = 84 | 5 × (−2) × 4 = −40 |
| 41 | 3:2, 4:3 | 3,5 · 3,7 · 5,7 · 5,9 · 6,0 | 8 × (−5) × (−6) = 240; −7 × (−3) × (−6) = −126; −7 × (−5) × (−3) × (−2) = 210; 4 × (−2) × (−9) × (−5) = −360; 8 × (−4) × 5 × (−3) = 480 | 3 × 3 × (−9) = −81 |
| 42 | 4:5 | 6,1 · 6,2 · 6,5 · 6,6 · 7,4 | 7 × 5 × (−6) × 2 = −420; −4 × 9 × (−3) × (−4) = −432; −7 × 4 × 2 × (−6) = 336; −8 × (−2) × (−7) × 3 = −336; −9 × 3 × (−7) × (−2) = −378 | −3 × 4 × 3 × (−8) = 288 |

##### B. Десяткові числа


###### MB1. Десяткове × цифру (рівні 43–46)

1,2 × 3; одна кома — у відповіді та сама кількість знаків. Категорія: `dec-whole`.

Складність блоку: 2,1–4,2 (середня 3,0).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 43 | 2:5 | 2,1 · 2,2 · 2,5 · 2,6 · 2,8 | 2 × 3,2 = 6,4; 1,4 × 3 = 4,2; 4 × 3,1 = 12,4; 5,8 × 2 = 11,6; 3,6 × 4 = 14,4 | 2 × 2,4 = 4,8 |
| 44 | 2:5 | 2,6 · 2,7 · 2,8 · 2,9 · 3,0 | 5 × 4,4 = 22; 6 × 3,5 = 21; 8,4 × 3 = 25,2; 6 × 5,5 = 33; 6 × 2,6 = 15,6 | 7 × 2,1 = 14,7 |
| 45 | 2:5 | 2,9 · 3,1 · 3,2 · 3,4 · 3,5 | 7,1 × 5 = 35,5; 4 × 7,6 = 30,4; 4 × 9,6 = 38,4; 4,4 × 9 = 39,6; 5 × 9,7 = 48,5 | 7 × 2,4 = 16,8 |
| 46 | 2:5 | 3,2 · 3,4 · 3,8 · 3,9 · 4,2 | 7,5 × 5 = 37,5; 5,9 × 5 = 29,5; 3,9 × 8 = 31,2; 9,2 × 9 = 82,8; 9 × 4,9 = 44,1 | 6 × 8,5 = 51 |

###### MB2. Соті × цифру (рівні 47–49)

0,25 × 4, 1,75 × 8. Категорія: `dec-whole`.

Складність блоку: 1,4–5,2 (середня 3,5).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 47 | 2:5 | 1,4 · 2,4 · 2,6 · 2,9 · 3,2 | 0,05 × 2 = 0,1; 0,15 × 4 = 0,6; 0,45 × 4 = 1,8; 0,25 × 8 = 2; 8 × 0,45 = 3,6 | 4 × 0,05 = 0,2 |
| 48 | 2:5 | 3,3 · 3,5 · 3,6 · 3,9 · 3,9 | 0,85 × 6 = 5,1; 1,85 × 2 = 3,7; 1,95 × 2 = 3,9; 2,55 × 4 = 10,2; 5 × 1,45 = 7,25 | 2 × 1,15 = 2,3 |
| 49 | 2:5 | 4,0 · 4,3 · 4,3 · 4,6 · 5,2 | 4 × 1,85 = 7,4; 2,25 × 8 = 18; 6 × 1,65 = 9,9; 5 × 2,85 = 14,25; 8 × 2,95 = 23,6 | 1,55 × 5 = 7,75 |

###### MB3. × 10, 100, 1 000 (рівні 50–52)

кома «їде» праворуч. Категорія: `dec-shift`.

Складність блоку: 1,4–6,1 (середня 4,1).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 50 | 2:5 | 1,4 · 2,6 · 3,3 · 3,3 · 3,4 | 0,6 × 10 = 6; 0,26 × 100 = 26; 24,8 × 10 = 248; 55,7 × 10 = 557; 67,9 × 10 = 679 | 4,1 × 10 = 41 |
| 51 | 2:5 | 3,6 · 3,8 · 4,5 · 4,5 · 4,7 | 8,75 × 100 = 875; 64,09 × 10 = 640,9; 33,41 × 100 = 3 341; 83,71 × 10 = 837,1; 34,98 × 100 = 3 498 | 26,1 × 100 = 2 610 |
| 52 | 2:5 | 4,7 · 5,0 · 5,1 · 5,8 · 6,1 | 96,49 × 10 = 964,9; 98,12 × 1 000 = 98 120; 78,53 × 1 000 = 78 530; 46,174 × 100 = 4 617,4; 48,946 × 1 000 = 48 946 | 65,58 × 100 = 6 558 |

###### MB4. Десяткове × десяткове (рівні 53–56)

0,3 × 0,4: знаків у відповіді стільки, скільки в обох разом. Категорія: `dec-dec`.

Складність блоку: 2,2–4,3 (середня 3,1).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 53 | 2:5 | 2,2 · 2,3 · 2,4 · 2,7 · 2,8 | 1,5 × 0,2 = 0,3; 4,5 × 0,2 = 0,9; 4,8 × 0,2 = 0,96; 4,1 × 0,5 = 2,05; 2,6 × 0,4 = 1,04 | 1,1 × 0,7 = 0,77 |
| 54 | 2:5 | 2,7 · 2,8 · 2,8 · 3,0 · 3,1 | 6,7 × 0,2 = 1,34; 5,4 × 0,3 = 1,62; 7,9 × 0,2 = 1,58; 8,3 × 0,4 = 3,32; 3,5 × 0,8 = 2,8 | 5,5 × 0,4 = 2,2 |
| 55 | 2:5 | 3,0 · 3,1 · 3,3 · 3,4 · 3,5 | 9,1 × 0,4 = 3,64; 7,8 × 0,3 = 2,34; 3,9 × 0,5 = 1,95; 9,2 × 0,6 = 5,52; 3,6 × 0,8 = 2,88 | 7,4 × 0,4 = 2,96 |
| 56 | 2:5 | 3,5 · 3,5 · 3,8 · 4,2 · 4,3 | 2,7 × 0,8 = 2,16; 6,3 × 0,8 = 5,04; 9,2 × 0,8 = 7,36; 7,7 × 0,8 = 6,16; 7,8 × 0,8 = 6,24 | 6,6 × 0,6 = 3,96 |

###### MB5. Соті та тисячні (рівні 57–59)

0,01 × 0,01 = 0,0001; не більше чотирьох знаків. Категорія: `dec-dec`.

Складність блоку: 1,3–4,8 (середня 2,2).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 57 | 2:5 | 1,3 · 1,3 · 1,4 · 1,4 · 1,5 | 0,1 × 0,4 = 0,04; 0,5 × 0,1 = 0,05; 0,3 × 0,2 = 0,06; 0,3 × 0,3 = 0,09; 0,03 × 0,3 = 0,009 | 0,4 × 0,1 = 0,04 |
| 58 | 2:5 | 1,5 · 1,6 · 2,1 · 2,3 · 2,3 | 0,5 × 0,02 = 0,01; 0,02 × 0,05 = 0,001; 2,5 × 0,1 = 0,25; 0,01 × 0,25 = 0,0025; 0,12 × 0,02 = 0,0024 | 0,4 × 0,4 = 0,16 |
| 59 | 2:5 | 2,3 · 2,5 · 2,6 · 4,5 · 4,8 | 0,3 × 0,12 = 0,036; 0,3 × 0,25 = 0,075; 0,03 × 0,25 = 0,0075; 2,5 × 1,5 = 3,75; 0,25 × 0,25 = 0,0625 | 1,5 × 0,3 = 0,45 |

###### MB6. Три-чотири множники (рівні 60–62)

цілі та десяткові разом. Категорія: `dec-chain`.

Складність блоку: 2,1–9,0 (середня 5,3).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 60 | 3:5 | 2,1 · 2,4 · 2,6 · 3,0 · 3,3 | 2 × 0,5 × 4 = 4; 4 × 0,5 × 5 = 10; 5 × 4 × 0,8 = 16; 0,2 × 0,2 × 5 = 0,2; 3 × 4 × 0,8 = 9,6 | 2 × 3 × 0,1 = 0,6 |
| 61 | 3:2, 4:3 | 3,7 · 3,8 · 6,0 · 6,5 · 6,7 | 2,5 × 2 × 0,4 = 2; 2 × 4 × 0,25 = 2; 0,1 × 4 × 0,75 × 0,8 = 0,24; 3 × 0,8 × 5 × 0,8 = 9,6; 3 × 0,5 × 5 × 4 = 30 | 0,8 × 2 × 2 = 3,2 |
| 62 | 4:5 | 6,8 · 7,6 · 7,7 · 8,6 · 9,0 | 0,25 × 2 × 0,8 × 1,5 = 0,6; 0,2 × 0,75 × 3 × 4 = 1,8; 1,2 × 3 × 2 × 0,6 = 4,32; 0,6 × 0,6 × 4 × 0,5 = 0,72; 5 × 5 × 2,5 × 0,2 = 12,5 | 4 × 0,5 × 0,6 × 1,5 = 1,8 |

##### B−. Десяткові числа: від’ємні


###### MBN1. Від’ємні × цифру (рівні 63–64)

−1,2 × 3. Категорія: `dec-neg`.

Складність блоку: 2,6–5,3 (середня 3,7).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 63 | 2:5 | 2,6 · 2,9 · 3,2 · 3,2 · 3,3 | 2 × (−2,1) = −4,2; 2,4 × (−4) = −9,6; −2 × 8,4 = −16,8; 6,5 × (−4) = −26; −8 × 1,5 = −12 | 2,1 × (−2) = −4,2 |
| 64 | 2:5 | 3,9 · 4,1 · 4,2 · 4,4 · 5,3 | 8 × (−1,7) = −13,6; −3,7 × 8 = −29,6; −5 × 8,9 = −44,5; −7,9 × 6 = −47,4; 9,8 × (−9) = −88,2 | 4,3 × (−9) = −38,7 |

###### MBN2. Від’ємне × від’ємне (рівні 65–66)

−0,3 × (−0,4). Категорія: `dec-neg`.

Складність блоку: 2,7–5,4 (середня 3,8).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 65 | 2:5 | 2,7 · 2,9 · 3,1 · 3,3 · 3,4 | −1,1 × (−0,3) = 0,33; −1,7 × (−0,2) = 0,34; −1,9 × (−0,3) = 0,57; −4,4 × (−0,5) = 2,2; −3,4 × (−0,4) = 1,36 | −3,1 × (−0,2) = 0,62 |
| 66 | 2:5 | 4,1 · 4,2 · 4,4 · 4,5 · 5,4 | −1,7 × (−0,9) = 1,53; −9,7 × (−0,5) = 4,85; −9,2 × (−0,8) = 7,36; −5,9 × (−0,7) = 4,13; −8,9 × (−0,9) = 8,01 | −5,9 × (−0,5) = 2,95 |

###### MBN3. Усі знаки: зсув коми й соті (рівні 67–68)

−3,5 × 100, 0,25 × (−4). Категорія: `dec-neg`.

Складність блоку: 2,0–6,4 (середня 4,4).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 67 | 2:5 | 2,0 · 3,8 · 3,4 · 3,5 · 3,8 | 0,05 × (−2) = −0,1; −23,4 × 10 = −234; −0,75 × 4 = −3; 0,45 × (−6) = −2,7; −0,45 × 8 = −3,6 | 2 × (−0,05) = −0,1 |
| 68 | 2:5 | 5,7 · 4,6 · 6,4 · 5,2 · 5,8 | 49,029 × (−100) = −4 902,9; −6 × 2,25 = −13,5; 61,777 × (−10) = −617,77; 6 × (−2,95) = −17,7; −8 × (−2,95) = 23,6 | 50,859 × (−10) = −508,59 |

###### MBN4. Три-чотири множники зі знаками (рівні 69–70)

знак за кількістю мінусів. Категорія: `dec-neg`.

Складність блоку: 2,7–9,0 (середня 5,7).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 69 | 3:5 | 2,7 · 2,8 · 3,2 · 3,5 · 3,8 | 0,5 × (−2) × (−2) = 2; −3 × 2 × 0,2 = −1,2; 0,1 × (−3) × (−0,1) = 0,03; −4 × 0,2 × (−0,2) = 0,16; 3 × (−0,2) × 0,6 = −0,36 | −2 × 3 × 0,1 = −0,6 |
| 70 | 4:5 | 7,4 · 7,6 · 8,0 · 8,6 · 9,0 | 2 × 3 × (−0,75) × 3 = −13,5; 4 × 2,5 × 2,5 × (−5) = −125; −2 × (−3) × (−0,6) × (−0,25) = 0,9; −4 × (−0,6) × (−1,5) × (−0,1) = 0,36; 2 × 1,5 × 0,75 × (−3) = −6,75 | 0,8 × (−3) × 3 × 4 = −28,8 |

##### C. Звичайні дроби


###### MC1. Дріб × ціле (рівні 71–74)

3/4 × 8 = 6; далі відповідь може бути дробом. Категорія: `frac-whole`.

Складність блоку: 0,9–3,1 (середня 1,6).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 71 | 2:5 | 0,9 · 1,0 · 1,0 · 1,3 · 1,4 | 1/2 × 2 = 1; 1/3 × 6 = 2; 8 × 1/4 = 2; 21 × 1/7 = 3; 1/2 × 5 = 2 1/2 | 1/2 × 4 = 2 |
| 72 | 2:5 | 1,2 · 1,4 · 1,4 · 1,5 · 1,6 | 1/6 × 18 = 3; 28 × 1/7 = 4; 4 × 1/3 = 1 1/3; 7 × 1/3 = 2 1/3; 8 × 5/8 = 5 | 2/7 × 7 = 2 |
| 73 | 2:5 | 1,5 · 1,6 · 1,8 · 1,8 · 1,9 | 7 × 1/2 = 3 1/2; 4/7 × 3 = 1 5/7; 3/5 × 8 = 4 4/5; 5/7 × 5 = 3 4/7; 7/8 × 8 = 7 | 2 × 3/8 = 3/4 |
| 74 | 2:5 | 1,9 · 2,0 · 2,3 · 2,4 · 3,1 | 5/7 × 6 = 4 2/7; 3/4 × 7 = 5 1/4; 14 × 6/7 = 12; 5/6 × 18 = 15; 5/8 × 10 = 6 1/4 | 15 × 4/5 = 12 |

###### MC2. Дріб × дріб (рівні 75–78)

знаменники до 6: 1/2 × 1/3. Категорія: `frac-frac`.

Складність блоку: 0,9–2,3 (середня 1,4).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 75 | 2:5 | 0,9 · 1,0 · 1,0 · 1,2 · 1,2 | 1/2 × 1/3 = 1/6; 1/3 × 1/3 = 1/9; 3/5 × 1/2 = 3/10; 1/3 × 5/6 = 5/18; 1/5 × 1/5 = 1/25 | 1/2 × 1/2 = 1/4 |
| 76 | 2:5 | 1,1 · 1,2 · 1,3 · 1,3 · 1,4 | 4/5 × 1/3 = 4/15; 1/5 × 1/4 = 1/20; 1/5 × 2/5 = 2/25; 3/4 × 3/5 = 9/20; 4/5 × 2/5 = 8/25 | 1/5 × 2/3 = 2/15 |
| 77 | 2:5 | 1,3 · 1,4 · 1,5 · 1,6 · 1,7 | 5/6 × 1/4 = 5/24; 1/6 × 1/6 = 1/36; 1/4 × 2/3 = 1/6; 1/3 × 3/4 = 1/4; 1/4 × 4/5 = 1/5 | 1/5 × 4/5 = 4/25 |
| 78 | 2:5 | 1,7 · 1,7 · 1,8 · 2,0 · 2,3 | 1/4 × 2/5 = 1/10; 3/4 × 2/5 = 3/10; 2/5 × 1/6 = 1/15; 2/5 × 5/6 = 1/3; 5/6 × 3/4 = 5/8 | 2/5 × 1/4 = 1/10 |

###### MC3. Дріб × дріб: скорочуємо (рівні 79–82)

знаменники до 10, можна скоротити навхрест. Категорія: `frac-frac`.

Складність блоку: 1,4–3,9 (середня 2,3).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 79 | 2:5 | 1,4 · 1,6 · 1,7 · 1,9 · 2,0 | 1/2 × 2/3 = 1/3; 1/3 × 3/5 = 1/5; 8/9 × 1/2 = 4/9; 3/10 × 2/3 = 1/5; 1/9 × 3/4 = 1/12 | 2/3 × 1/2 = 1/3 |
| 80 | 2:5 | 1,9 · 2,0 · 2,1 · 2,1 · 2,3 | 5/8 × 2/3 = 5/12; 7/10 × 2/3 = 7/15; 2/5 × 5/8 = 1/4; 6/7 × 3/4 = 9/14; 4/9 × 1/6 = 2/27 | 3/10 × 1/3 = 1/10 |
| 81 | 2:5 | 2,1 · 2,3 · 2,4 · 2,5 · 2,7 | 5/6 × 3/5 = 1/2; 5/6 × 3/7 = 5/14; 5/6 × 2/9 = 5/27; 2/7 × 7/8 = 1/4; 5/7 × 3/10 = 3/14 | 3/4 × 6/7 = 9/14 |
| 82 | 2:5 | 2,6 · 2,7 · 2,9 · 3,1 · 3,9 | 3/10 × 5/6 = 1/4; 4/9 × 3/8 = 1/6; 4/7 × 7/10 = 2/5; 9/10 × 5/6 = 3/4; 9/10 × 7/9 = 7/10 | 4/5 × 7/10 = 14/25 |

###### MC4. Мішане число × ціле або дріб (рівні 83–86)

1 1/2 × 4. Категорія: `frac-mixed`.

Складність блоку: 2,0–4,7 (середня 3,0).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 83 | 2:5 | 2,1 · 2,0 · 2,4 · 2,4 · 2,5 | 1 1/2 × 6 = 9; 2/3 × 1 1/2 = 1; 1/6 × 3 1/4 = 13/24; 2 3/5 × 1/4 = 13/20; 6 × 3 1/2 = 21 | 2 2/3 × 1/3 = 8/9 |
| 84 | 2:5 | 2,5 · 2,6 · 2,7 · 2,8 · 2,9 | 4 × 2 1/4 = 9; 2 2/3 × 1/4 = 2/3; 2/3 × 2 1/3 = 1 5/9; 1/2 × 3 2/5 = 1 7/10; 2 2/3 × 4 = 10 2/3 | 1 3/5 × 2/5 = 16/25 |
| 85 | 2:5 | 2,9 · 3,0 · 3,1 · 3,2 · 3,4 | 1 1/4 × 3 = 3 3/4; 3 1/3 × 4 = 13 1/3; 2 1/2 × 5 = 12 1/2; 1/2 × 2 2/5 = 1 1/5; 3/4 × 3 1/2 = 2 5/8 | 5/6 × 2 1/2 = 2 1/12 |
| 86 | 2:5 | 3,2 · 3,4 · 3,9 · 4,4 · 4,7 | 2/3 × 3 4/5 = 2 8/15; 6 × 3 5/6 = 23; 3 1/5 × 3/4 = 2 2/5; 3 5/6 × 4 = 15 1/3; 3 5/6 × 5/6 = 3 7/36 | 5 × 3 1/5 = 16 |

###### MC5. Три-чотири множники (рівні 87–90)

дроби й цілі. Категорія: `frac-chain`.

Складність блоку: 1,9–8,8 (середня 4,6).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 87 | 3:5 | 1,9 · 2,0 · 2,4 · 2,7 · 2,7 | 4 × 1/2 × 1/5 = 2/5; 1/3 × 2 × 1/3 = 2/9; 2/3 × 1/2 × 2 = 2/3; 1/2 × 1/2 × 3/4 = 3/16; 2 × 1/6 × 1/6 = 1/18 | 3 × 1/3 × 1/3 = 1/3 |
| 88 | 3:4, 4:1 | 2,7 · 2,7 · 2,8 · 3,1 · 5,1 | 1/2 × 1/2 × 2/5 = 1/10; 1/6 × 1/2 × 3 = 1/4; 2 × 1/4 × 1/4 = 1/8; 1/2 × 2/3 × 3/4 = 1/4; 1/2 × 3 × 1/2 × 1/3 = 1/4 | 3/4 × 2/3 × 1/5 = 1/10 |
| 89 | 4:5 | 4,9 · 5,1 · 5,5 · 6,1 · 6,1 | 1/2 × 1/6 × 5 × 3 = 1 1/4; 2/5 × 1/2 × 1/3 × 3/4 = 1/20; 1/2 × 3/5 × 5/6 × 5 = 1 1/4; 1/4 × 6 × 1/3 × 2/3 = 1/3; 3/5 × 1/2 × 1/4 × 5/6 = 1/16 | 3 × 2/3 × 4/5 × 1/3 = 8/15 |
| 90 | 4:5 | 5,9 · 6,5 · 6,8 · 7,6 · 8,8 | 2/5 × 1/4 × 3/4 × 5 = 3/8; 2 × 5/6 × 1/2 × 4 = 3 1/3; 6 × 2/3 × 4/5 × 3/4 = 2 2/5; 3/4 × 3/4 × 2 × 1/6 = 3/16; 4 × 2/5 × 6 × 1/4 = 2 2/5 | 1/4 × 5/6 × 2 × 3 = 1 1/4 |

##### C−. Звичайні дроби: від’ємні


###### MCN1. Від’ємний дріб × ціле (рівні 91–92)

−3/4 × 8. Категорія: `frac-neg`.

Складність блоку: 1,5–3,2 (середня 2,3).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 91 | 2:5 | 1,5 · 1,6 · 1,6 · 1,8 · 2,0 | 1/4 × (−4) = −1; 10 × (−1/2) = −5; −6 × 1/6 = −1; 16 × (−1/8) = −2; 1/2 × (−5) = −2 1/2 | 1/3 × (−3) = −1 |
| 92 | 2:5 | 2,6 · 2,8 · 3,0 · 3,1 · 3,2 | 8 × (−4/7) = −4 4/7; 4/5 × (−20) = −16; 28 × (−6/7) = −24; −3/8 × 9 = −3 3/8; −5/6 × 8 = −6 2/3 | 6 × (−1/4) = −1 1/2 |

###### MCN2. Від’ємний дріб × від’ємний (рівні 93–94)

−1/2 × (−1/3). Категорія: `frac-neg`.

Складність блоку: 1,5–2,7 (середня 2,1).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 93 | 2:5 | 1,5 · 1,6 · 1,7 · 1,7 · 1,8 | −1/3 × (−1/2) = 1/6; −2/3 × (−1/3) = 2/9; −2/3 × (−1/5) = 2/15; −1/6 × (−1/3) = 1/18; −3/5 × (−1/4) = 3/20 | −1/2 × (−1/3) = 1/6 |
| 94 | 2:5 | 2,2 · 2,3 · 2,4 · 2,7 · 2,7 | −2/3 × (−3/4) = 1/2; −2/5 × (−1/4) = 1/10; −5/6 × (−5/6) = 25/36; −3/4 × (−1/6) = 1/8; −3/5 × (−5/6) = 1/2 | −1/3 × (−3/5) = 1/5 |

###### MCN3. Мішані числа зі знаками (рівні 95–96)

−1 1/2 × 4. Категорія: `frac-neg`.

Складність блоку: 2,6–4,9 (середня 3,7).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 95 | 2:5 | 2,6 · 2,7 · 3,0 · 3,2 · 3,3 | 2 1/2 × (−1/3) = −5/6; 2 × (−3 1/2) = −7; 3/4 × (−2 2/3) = −2; −1 1/2 × (−1/6) = 1/4; −1/3 × (−3 1/4) = 1 1/12 | 2/3 × (−1 1/2) = −1 |
| 96 | 2:5 | 4,0 · 4,0 · 4,5 · 4,5 · 4,9 | −3 1/4 × 2/3 = −2 1/6; 4/5 × (−3 1/2) = −2 4/5; −3/4 × (−3 1/5) = 2 2/5; −3 1/6 × 5 = −15 5/6; −3 × 3 5/6 = −11 1/2 | −3 5/6 × 6 = −23 |

###### MCN4. Три-чотири множники зі знаками (рівні 97–98)

знак за кількістю мінусів. Категорія: `frac-neg`.

Складність блоку: 2,4–9,0 (середня 5,3).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 97 | 3:5 | 2,4 · 2,6 · 2,9 · 3,1 · 3,2 | 1/2 × 2 × (−1/2) = −1/2; 1/2 × 1/3 × (−1/2) = −1/12; 3 × (−1/4) × 1/2 = −3/8; −2/3 × (−1/2) × (−1/3) = −1/9; 4 × (−1/6) × 2/3 = −4/9 | −2 × 1/2 × (−1/3) = 1/3 |
| 98 | 4:5 | 6,8 · 7,2 · 7,7 · 8,4 · 9,0 | −5/6 × 3/4 × (−2/3) × (−5) = −2 1/12; −5 × 1/3 × (−1/6) × (−3/4) = −5/24; −5 × (−2/3) × (−1/2) × (−6) = 10; −3 × 1/2 × (−5/6) × (−2/3) = −5/6; −4 × (−2/3) × 5 × (−1/4) = −3 1/3 | −1/3 × (−5/6) × (−3/4) × (−4) = 5/6 |

##### D. Різні типи разом


###### MD1. Десяткове × дріб (рівні 99–103)

0,5 × 1/4 = 0,125; відповідь десятковим. Категорія: `mix-dec-frac`.

Складність блоку: 2,5–6,9 (середня 3,9).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 99 | 2:5 | 2,5 · 2,6 · 2,6 · 2,9 · 3,3 | 0,1 × 1/5 = 0,02; 0,6 × 1/10 = 0,06; 1/2 × 0,2 = 0,1; 0,5 × 1/2 = 0,25; 1/10 × 1,5 = 0,15 | 1/2 × 0,1 = 0,05 |
| 100 | 2:5 | 2,8 · 3,0 · 3,3 · 3,4 · 3,6 | 0,5 × 2/5 = 0,2; 0,5 × 7/10 = 0,35; 0,8 × 3/5 = 0,48; 1/4 × 0,1 = 0,025; 2,5 × 3/10 = 0,75 | 0,2 × 9/10 = 0,18 |
| 101 | 2:5 | 3,2 · 3,4 · 3,7 · 3,7 · 4,4 | 9/10 × 0,5 = 0,45; 1/10 × 0,25 = 0,025; 1/5 × 0,75 = 0,15; 2,5 × 2/5 = 1; 0,25 × 7/10 = 0,175 | 7/10 × 0,6 = 0,42 |
| 102 | 2:5 | 3,7 · 4,1 · 4,3 · 4,9 · 5,4 | 0,2 × 3/4 = 0,15; 3/4 × 0,4 = 0,3; 7/10 × 2,5 = 1,75; 0,75 × 4/5 = 0,6; 5/8 × 0,4 = 0,25 | 1,5 × 1/2 = 0,75 |
| 103 | 2:5 | 4,2 · 4,8 · 5,4 · 6,2 · 6,9 | 3/10 × 0,75 = 0,225; 1/8 × 0,2 = 0,025; 1/8 × 0,6 = 0,075; 5/8 × 0,5 = 0,3125; 1/4 × 0,75 = 0,1875 | 0,75 × 3/10 = 0,225 |

###### MD2. Три множники різних видів (рівні 104–108)

4 × 0,5 × 1/4. Категорія: `mix-all`.

Складність блоку: 3,8–7,9 (середня 5,7).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 104 | 3:5 | 3,8 · 3,9 · 4,1 · 4,8 · 4,8 | 1/2 × 2 × 0,2 = 0,2; 1/2 × 0,2 × 2 = 0,2; 6 × 1/2 × 0,1 = 0,3; 3 × 1/2 × 0,1 = 0,15; 5 × 0,2 × 3/4 = 0,75 | 1/5 × 5 × 0,2 = 0,2 |
| 105 | 3:5 | 4,6 · 4,7 · 5,1 · 5,2 · 5,6 | 0,1 × 7/10 × 6 = 0,42; 2 × 1/5 × 1,2 = 0,48; 3/10 × 4 × 0,8 = 0,96; 0,4 × 5 × 3/4 = 1,5; 4 × 3/4 × 0,6 = 1,8 | 1/10 × 6 × 0,8 = 0,48 |
| 106 | 3:5 | 5,1 · 5,3 · 5,6 · 6,1 · 6,3 | 2/5 × 0,25 × 3 = 0,3; 4 × 1,5 × 1/2 = 3; 4 × 0,75 × 4/5 = 2,4; 6 × 0,4 × 9/10 = 2,16; 0,8 × 7/10 × 3 = 1,68 | 1/4 × 0,4 × 3 = 0,3 |
| 107 | 3:5 | 5,9 · 6,0 · 6,4 · 6,5 · 6,9 | 3 × 0,2 × 3/4 = 0,45; 0,8 × 4 × 9/10 = 2,88; 4/5 × 0,75 × 2 = 1,2; 3/4 × 2 × 0,8 = 1,2; 1,2 × 3 × 4/5 = 2,88 | 1,2 × 1/5 × 5 = 1,2 |
| 108 | 3:5 | 6,4 · 6,8 · 7,1 · 7,7 · 7,9 | 3 × 2,5 × 2/5 = 3; 4 × 1,5 × 3/4 = 4,5; 4 × 0,4 × 1/4 = 0,4; 6 × 1/8 × 0,1 = 0,075; 5 × 2,5 × 4/5 = 10 | 9/10 × 0,4 × 6 = 2,16 |

###### MD3. Чотири множники різних видів (рівні 109–113)

усе разом. Категорія: `mix-all`.

Складність блоку: 5,5–9,0 (середня 7,6).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 109 | 4:5 | 5,5 · 5,7 · 6,1 · 7,0 · 7,0 | 0,2 × 1/2 × 5 × 0,2 = 0,1; 5 × 0,2 × 1/2 × 0,6 = 0,3; 4 × 0,2 × 0,1 × 1/2 = 0,04; 0,4 × 3 × 0,1 × 1/10 = 0,012; 1,5 × 2 × 1/2 × 0,1 = 0,15 | 0,5 × 1/10 × 2 × 0,4 = 0,04 |
| 110 | 4:5 | 6,5 · 6,8 · 7,2 · 7,4 · 7,8 | 3 × 0,2 × 0,2 × 1/2 = 0,06; 2 × 0,6 × 0,5 × 1/2 = 0,3; 0,8 × 0,25 × 2 × 2/5 = 0,16; 1/2 × 2 × 0,5 × 0,75 = 0,375; 6 × 1/10 × 2,5 × 0,4 = 0,6 | 2 × 2,5 × 0,6 × 2/5 = 1,2 |
| 111 | 4:5 | 7,2 · 7,5 · 7,8 · 8,0 · 8,1 | 0,1 × 4/5 × 0,4 × 5 = 0,16; 3/5 × 1/2 × 0,2 × 5 = 0,3; 3/10 × 0,4 × 5 × 2,5 = 1,5; 0,1 × 5 × 3/10 × 3/5 = 0,09; 0,75 × 2/5 × 0,5 × 3 = 0,45 | 6 × 0,2 × 0,1 × 1/2 = 0,06 |
| 112 | 4:5 | 7,9 · 8,0 · 8,2 · 8,3 · 8,6 | 0,1 × 4 × 1,2 × 1/2 = 0,24; 1/2 × 1,2 × 1/2 × 4 = 1,2; 5 × 1/2 × 0,2 × 7/10 = 0,35; 0,6 × 0,2 × 7/10 × 3 = 0,252; 0,1 × 1/5 × 3 × 3/4 = 0,045 | 1/2 × 0,5 × 4 × 3/10 = 0,3 |
| 113 | 4:5 | 8,2 · 8,3 · 8,5 · 8,8 · 9,0 | 2/5 × 0,2 × 1,2 × 2 = 0,192; 2 × 7/10 × 1/2 × 0,6 = 0,42; 7/10 × 0,4 × 0,5 × 5 = 0,7; 1/2 × 3/10 × 0,6 × 5 = 0,45; 1,5 × 4/5 × 5 × 3/10 = 1,8 | 0,8 × 0,25 × 1/4 × 2 = 0,1 |

##### D−. Різні типи: від’ємні


###### MDN1. Різні види зі знаками (рівні 114–118)

від’ємні десяткові та дроби. Категорія: `mix-neg`.

Складність блоку: 3,1–8,0 (середня 5,4).

| Рівень | Склад | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 114 | 2:5 | 4,5 · 3,1 · 3,3 · 5,2 · 3,6 | −0,2 × 5 × 9/10 = −0,9; 1/10 × (−0,5) = −0,05; −0,4 × (−2/5) = 0,16; −1/2 × (−0,8) × 4 = 1,6; −7/10 × (−0,5) = 0,35 | −2 × 0,1 × 1/2 = −0,1 |
| 115 | 2:5 | 5,0 · 3,4 · 5,6 · 5,7 · 4,1 | 5 × (−0,6) × 3/5 = −1,8; 2/5 × (−0,5) = −0,2; 4 × 0,25 × (−1/2) = −0,5; −1,2 × (−5) × 1/2 = 3; −2,5 × (−3/10) = 0,75 | −0,1 × (−9/10) × 3 = 0,27 |
| 116 | 2:2, 3:3 | 5,6 · 4,0 · 4,1 · 6,4 · 6,8 | 2 × (−2,5) × (−1/2) = 2,5; 0,1 × (−1/4) = −0,025; −4/5 × (−0,8) = 0,64; −5 × (−1/2) × (−0,8) = −2; 1,5 × 1/2 × (−2) = −1,5 | −0,6 × 2 × (−4/5) = 0,96 |
| 117 | 3:5 | 4,3 · 6,5 · 6,9 · 6,9 · 7,3 | −1/5 × (−0,75) = 0,15; 4 × 1/4 × (−0,25) = −0,25; −0,2 × (−3/4) × (−5) = −0,75; −0,8 × 6 × 1/2 = −2,4; −2 × (−7/10) × 1,2 = 1,68 | −0,75 × (−1/5) = 0,15 |
| 118 | 3:5 | 5,0 · 5,2 · 7,3 · 7,8 · 8,0 | −0,25 × (−7/10) = 0,175; −1/2 × (−0,75) = 0,375; −0,8 × (−3/4) × (−5) = −3; 1/4 × 5 × (−0,1) = −0,125; −5 × (−1/2) × (−1,5) = −3,75 | −1,5 × (−9/10) = 1,35 |

#### Вступи (`introFor(step)`)

Показуються, коли шлях доходить до нового виду завдань.

| Рівень | uk | en | pl |
| --- | --- | --- | --- |
| 1 | Однакові купки: 3 × 4 — це три купки по чотири. | Equal groups: 3 × 4 means three groups of four. | Równe grupki: 3 × 4 to trzy grupki po cztery. |
| 9 | Множити на 10 — це дописати нуль: кожна одиниця стає десяткою. | Multiplying by 10 adds a zero: every one becomes a ten. | Mnożenie przez 10 to dopisanie zera: każda jedność staje się dziesiątką. |
| 11 | Розбий число на десятки й одиниці, помнож кожну частину і додай. | Split the number into tens and ones, multiply each part and add. | Rozbij liczbę na dziesiątki i jedności, pomnóż każdą część i dodaj. |
| 20 | Нулі підуть слідом: 30 × 4 — це 3 × 4 і ще нуль. | The zeros follow along: 30 × 4 is 3 × 4 and one more zero. | Zera idą za liczbą: 30 × 4 to 3 × 4 i jeszcze zero. |
| 31 | Мінус на плюс: чотири спуски ліфта по три поверхи — це дванадцять поверхів униз. | Minus times plus: four rides of three floors down make twelve floors down. | Minus razy plus: cztery zjazdy po trzy piętra to dwanaście pięter w dół. |
| 34 | Мінус на мінус: перемотай запис назад — ліфт, що їхав униз, їде вгору. | Minus times minus: rewind the recording — a lift that went down now goes up. | Minus razy minus: przewiń nagranie — winda, która jechała w dół, jedzie w górę. |
| 43 | Десяткове число множимо як ціле, а кому ставимо так, щоб знаків після неї було стільки ж. | Multiply a decimal like a whole number, then put the point so it has the same digits after it. | Liczbę z przecinkiem mnożymy jak całkowitą, a przecinek stawiamy tak, by cyfr po nim było tyle samo. |
| 53 | Десяткове на десяткове: знаків після коми у відповіді стільки, скільки в обох разом. | Decimal times decimal: the answer has as many digits after the point as both together. | Liczba z przecinkiem razy liczba z przecinkiem: w wyniku jest tyle cyfr po przecinku, ile w obu razem. |
| 71 | Дріб на ціле: бери частинку стільки разів, скільки сказано. | Fraction times whole: take the piece as many times as it says. | Ułamek razy całość: weź kawałek tyle razy, ile mówi liczba. |
| 75 | Дріб від дробу: верхні числа множимо на верхні, нижні на нижні. | A fraction of a fraction: top times top, bottom times bottom. | Ułamek z ułamka: górne razy górne, dolne razy dolne. |

#### Категорії

- `table-small` — 3 рівнів
- `table-big` — 5 рівнів
- `int-pow10` — 2 рівнів
- `int-2digit` — 8 рівнів
- `int-3digit` — 4 рівнів
- `int-round` — 3 рівнів
- `int-chain` — 5 рівнів
- `neg-table` — 6 рівнів
- `neg-int` — 3 рівнів
- `neg-chain` — 3 рівнів
- `dec-whole` — 7 рівнів
- `dec-shift` — 3 рівнів
- `dec-dec` — 7 рівнів
- `dec-chain` — 3 рівнів
- `dec-neg` — 8 рівнів
- `frac-whole` — 4 рівнів
- `frac-frac` — 8 рівнів
- `frac-mixed` — 4 рівнів
- `frac-chain` — 4 рівнів
- `frac-neg` — 8 рівнів
- `mix-dec-frac` — 5 рівнів
- `mix-all` — 10 рівнів
- `mix-neg` — 5 рівнів

#### Формат завдання

Мова не потрібна: завдання — це числа й знаки; слова («Скільки буде…?», підказки) беруться з граматики мови за шаблоном.
Приклад із пака (справжні числа з таблиць вище):

```json
[
  {
    "id": "T0151",
    "key": "mul:102×3",
    "level": 16,
    "role": "new",
    "category": "int-3digit",
    "expr": "102 × 3",
    "answer": "306",
    "shape": {
      "numbers": 2,
      "kind": "d3x1",
      "signs": null
    }
  },
  {
    "id": "T0331",
    "key": "mul:−2×(−2)",
    "level": 34,
    "role": "new",
    "category": "neg-table",
    "expr": "−2 × (−2)",
    "answer": "4",
    "shape": {
      "numbers": 2,
      "kind": "tblall",
      "signs": "nn"
    }
  },
  {
    "id": "T0521",
    "key": "mul:1,5×0,2",
    "level": 53,
    "role": "new",
    "category": "dec-dec",
    "expr": "1,5 × 0,2",
    "answer": "0,3",
    "shape": {
      "numbers": 2,
      "kind": "dd1",
      "signs": null
    }
  }
]
```

- `expr` — як приклад бачить дитина; `answer` — правильна відповідь у тому ж вигляді (десяткові з комою, дроби `a/b`, мішані `1 1/2`).
- `shape` — рецепт, з якого генерується бічний «близнюк»: скільки чисел, вид, знаки (`np`, `pn`, `nn`, `nc`, `cr`, `bn`, `pp`).
- Хибні варіанти (8 штук) будує гра за правилами пасток (`дошка_і_підказки.md` §2), у пакі вони не зберігаються.

#### Що перевірити тестом

- кожне завдання: відповідь, порахована з `terms`/`ops`, дорівнює `answer` (точними дробами, не float);
- `key` унікальний у всій грі; бічне завдання не збігається з жодним новим;
- у додатних групах жодна відповідь і жоден проміжний крок не від’ємні;
- у десяткових не більше 4 знаків після коми — і в умові, і у відповіді;
- рівно одна правильна картка серед 9; усі хибні відповіді різні й не дорівнюють правильній;
- хибні варіанти не залежать від знань з майбутніх рівнів (немає від’ємних у додатних групах, немає дробів у цілих);
- сходинки підказок різні, лише остання світить відповідь;
- рівень збирається з рівно 5 нових і 5 бічних, бічні — лише з `role: side` рівнів `step − 5 … step − 1`, по одному з кожного з цих п’яти рівнів.


## 📄 docs/games/implemented/арифметика/складність_чисел.md

### Складність числа: чому `2 500 ÷ 100` легше за `2 539 ÷ 122`

Кількість цифр майже нічого не каже про складність. `2 586 ÷ 2` і `2 500 ÷ 100` мають по чотири цифри, але перше — це чотири кроки ділення, а друге — «забери два нулі». Тому складність
завдання в цій грі — це **бал**, який рахується з того, яку роботу треба зробити в голові. Бал рахує скрипт (`build/lib.mjs`, `scoreTask`) для **кожного** завдання, і саме за ним рівні
добирають завдання. Він стосується додавання, віднімання, множення й ділення однаково.

#### 1. Що додає бали

| Дія | Що рахуємо | Бали |
| --- | --- | --- |
| Усі | старт (читання прикладу) | 0,5 |
| Усі | кожне число понад два | +0,6 |
| Додавання, віднімання | кожен розряд, у якому є ненульова цифра (нулі «безкоштовні») | 0,5 за розряд |
| Додавання, віднімання | кожен перенос через розряд / «позичання» | +1 |
| Множення | кожна пара ненульових цифр (`2 × 8`, `3 × 8` …) | 0,15 + добуток цифр ÷ 60 (`7 × 8` важче за `2 × 3`) |
| Множення | кожна пара цифр понад першу — додавання часткових добутків | +0,6 |
| Множення | нулі (30 × 40) | до +0,5 |
| Ділення | дільник — степінь десяти (÷ 10, ÷ 100) | 0,3 (майже безкоштовно) |
| Ділення | кожна цифра частки | 0,7 + складність дільника: цифра — `дільник ÷ 20`, кілька цифр — по 1 за кожну |
| Ділення | цифра частки «0» | 0,2 |
| Десяткові | кожен знак після коми; різна кількість знаків у числах | +0,2 за знак; +0,4 |
| Десяткові | множення / ділення: поставити кому | +0,4 (+0,1 за знак) |
| Дроби | спільний знаменник: однакові / один кратний іншому / різні | 0,4 / 1,2 / 2,4 |
| Дроби | скоротити результат; перевести неправильний дріб у мішане число | +0,6; +0,5 |
| Дроби | мішане число як доданок | +0,6 (у множенні +1) |
| Дроби | ділення: перевернути дільник | +0,8 |
| Різні типи | перевести дріб у десятковий (знаменники 2, 4, 5, 10; інші) | +1,2 (+0,4) на дріб |
| Від’ємні | є хоч одне від’ємне; результат перетнув нуль; «мінус від’ємне» | +0,6; +0,8; +0,8 |
| Вирази | кожна пара дужок; порядок дій (+ і × разом) | +0,6; +0,8 |

Шкала: **до 2** — дуже легко; **2–4** — легко; **4–6** — середньо; **6–8** — важко; **понад 8** — дуже важко.

#### 2. Приклади (пораховані скриптом)

##### Ділення

| Що показує | Приклад | Чисел | Бали | У грі? |
| --- | --- | --- | --- | --- |
| дільник — степінь десяти | 2 500 ÷ 100 = 25 | 2 | 1,4 | так |
| табличне ділення | 56 ÷ 7 = 8 | 2 | 2,1 | так |
| чотири кроки на цифру | 2 586 ÷ 2 = 1 293 | 2 | 4,8 | так |
| двоцифровий дільник 12 | 132 ÷ 12 = 11 | 2 | 6,7 | так |
| тризначний дільник | 2 584 ÷ 136 = 19 | 2 | 9,0 | **ні, вище стелі 7** · той самий клас, що й 2 586 ÷ 136 |
| тризначний дільник | 2 562 ÷ 122 = 21 | 2 | 9,0 | **ні, вище стелі 7** · аналог `2 539 ÷ 122` |

##### Множення

| Що показує | Приклад | Чисел | Бали | У грі? |
| --- | --- | --- | --- | --- |
| маленька таблиця | 2 × 3 = 6 | 2 | 0,8 | так |
| велика таблиця | 6 × 7 = 42 | 2 | 1,4 | так |
| круглі числа | 30 × 40 = 1 200 | 2 | 1,7 | так |
| трицифрове × 2 | 236 × 2 = 472 | 2 | 2,8 | так |
| трицифрове × 8 | 236 × 8 = 1 888 | 2 | 4,2 | так |
| двоцифрове × 11 | 14 × 11 = 154 | 2 | 3,4 | так |
| трицифрове × трицифрове | 236 × 154 = 36 344 | 2 | 9,4 | **ні, вище стелі 7** |

##### Додавання

| Що показує | Приклад | Чисел | Бали | У грі? |
| --- | --- | --- | --- | --- |
| круглі | 300 + 400 = 700 | 2 | 1,3 | так |
| без переносу | 345 + 124 = 469 | 2 | 2,3 | так |
| один перенос | 27 + 15 = 42 | 2 | 2,5 | так |
| три переноси | 345 + 678 = 1 023 | 2 | 5,6 | так |
| великі, але круглі | 25 000 + 40 000 = 65 000 | 2 | 2,4 | так |
| чотирицифрові | 3 465 + 2 876 = 6 341 | 2 | 6,1 | так |

##### Віднімання

| Що показує | Приклад | Чисел | Бали | У грі? |
| --- | --- | --- | --- | --- |
| круглі | 700 − 300 = 400 | 2 | 1,3 | так |
| один «позичений» десяток | 52 − 17 = 35 | 2 | 2,5 | так |
| кілька позичань | 703 − 478 = 225 | 2 | 4,3 | так |
| чотирицифрові | 6 465 − 2 876 = 3 589 | 2 | 6,1 | так |

##### Десяткові, дроби, від’ємні, змішані типи

| Що показує | Приклад | Чисел | Бали | У грі? |
| --- | --- | --- | --- | --- |
| десяті | 0,3 + 0,4 = 0,7 | 2 | 1,2 | так |
| соті, різна кількість знаків | 0,25 + 1,45 = 1,7 | 2 | 3,7 | так |
| чотири знаки | 0,0125 + 0,0375 = 0,05 | 2 | 5,1 | так |
| дроби, однакові знаменники | 1/5 + 2/5 = 3/5 | 2 | 1,6 | так |
| дроби, один знаменник кратний | 1/2 + 1/4 = 3/4 | 2 | 2,3 | так |
| дроби, різні знаменники | 1/2 + 1/3 = 5/6 | 2 | 3,5 | так |
| дроби, великі знаменники | 7/8 + 1/3 = 1 5/24 | 2 | 4,4 | так |
| десяткове + дріб | 0,5 + 1/4 = 0,75 | 2 | 3,5 | так |
| через нуль | 2 + (−5) = −3 | 2 | 2,4 | так |
| мінус від’ємне | 3 − (−2) = 5 | 2 | 2,4 | так |

#### 3. Стеля складності

Завдання, що важчі за стелю, **у гру не потрапляють**, навіть якщо вони «в межах розряду». Стеля росте на 1 бал за кожне число понад два (ланцюжок із п’яти чисел неминуче важчий за пару).

| Гра | Стеля для двох чисел | Для чотирьох |
| --- | --- | --- |
| Додавання, віднімання | 10 | 12 |
| Множення | 7 | 9 |
| Ділення | 7 | 9 |
| Вирази (усний рахунок, група E) | 14 | 14 |

Так «розумні межі» множення й ділення (README) перестають бути списком «можна / не можна» і стають однією вимогою: *не вище стелі*. Десяткові з 4 знаками після коми та сумісні групи мають
власну стелю (`maxScore` у рецепті блоку): наприклад, блок B9 («усе разом до чотирьох знаків») — до 16.

#### 4. Як рівні добирають завдання

1. У кожного блоку є **пул кандидатів**: усі завдання, які дозволяє рецепт блоку, не вище стелі, відсортовані за балом.
2. Для рівня номер `i` з `L` у блоці береться **позиція в пулі** (квантиль) `0,7 · i/(L−1) + 0,3 · k/4`, де `k` — номер завдання на рівні (0…4):
   чим далі в блоці, тим важчі числа; у межах рівня п’ять завдань ідуть від легшого до важчого.
3. Кількість чисел (2 → 3 → 4 → 5) росте окремо і разом з балами: рівень, де з’являється третє число, має інший пул і не «збиває» складність чисел.
4. **Бічне завдання** береться з того самого пулу в тій самій позиції (бал майже такий самий), але з іншими числами.
5. Нова тема (наприклад, початок групи десяткових) починається з легких чисел — складність теми і складність чисел не плутаються: це видно в таблицях, де бали знову падають на першому рівні блоку.

У таблицях рівнів колонка **Бали** показує бал кожного з п’яти нових завдань у тому порядку, у якому записані приклади.

#### 5. Що перевірити тестом

- `scoreTask` для відомих прикладів вище дає ті самі бали (щоб модель не «попливла» при правках);
- усі завдання пака не вище стелі свого блоку;
- у межах блоку середній бал нових завдань не падає від рівня до рівня більш як на 1,0 (на малих пулах трапляються дрібні «просідання»);
- `2 500 ÷ 100` < `2 586 ÷ 2` < `2 584 ÷ 136` (порядок за складністю);
- бічне завдання відрізняється від нового балом не більше ніж на 1,5.


## 📄 docs/games/implemented/арифметика/усний_рахунок.md

### 🧮 Усний Рахунок — паспорт і план рівнів

> Перший крок `game-task-pack` (§8): паспорт і план рівнів. Завдань ще не згенеровано. Таблиці й приклади нижче
> порахував скрипт, тож вони точні. Інші файли папки: `README.md`, `дошка_і_підказки.md`, `від_ємні_числа_ліфт.md`.

- місце: rewrite (замінити вміст наявної гри `math:mixed`; `id`, `gameId` і `publishDate` лишаються)
- галактика: math
- гра: mixed
- gameId: math_mixed, вік: 4–10, зірочки: 1–3
- progression: path, рівнів (steps): 240 (було 60), tasksPerLevel: 10 (5 нових + 5 бічних на повторення), вікно повторення: 5 — по одному з кожного рівня (`ПРАВИЛА_ІГОР.md`, правило 1)
- механіка: UI_GRID_CHOICE (9 варіантів, 3×3), без змін, hasText: true
- мови: uk, en, pl (основна — uk)
- зображення: ні (усе малюється кодом: стовпчики, ліфт, смужки)
- підказки: драбина з 3 візуальних сходинок + коротка фраза; сходинки за видом чисел — у `дошка_і_підказки.md`, ліфт для від’ємних — у `від_ємні_числа_ліфт.md`
- факти: ні
- відмінність від решти ігор: у кожному рівні йдуть **вперемішку** приклади на додавання, віднімання, множення й ділення

#### Картка гри (`config` / `cards`)

| | uk | en | pl |
| --- | --- | --- | --- |
| label | Усний Рахунок | Mental Math | Liczenie w pamięci |
| blurb | Усе разом: додавання, віднімання, множення й ділення вперемішку, а далі приклади з дужками | Everything together: adding, subtracting, multiplying and dividing mixed up, then problems with brackets | Wszystko razem: dodawanie, odejmowanie, mnożenie i dzielenie na przemian, a potem przykłady z nawiasami |
| intro | Тепер усі чотири дії вперемішку: дивись на знак і не поспішай. | Now all four operations are mixed together: look at the sign and take your time. | Teraz wszystkie cztery działania razem: patrz na znak i nie śpiesz się. |

#### Математика

| Група | Рівні | Рівнів | Нових (×5) | Бічних (×5) | Складність нових, бали |
| --- | --- | --- | --- | --- | --- |
| A. Цілі числа | 1–50 | 50 | 250 | 250 | 0,7–13,0 (середня 3,5) |
| A−. Цілі числа: від’ємні (ліфт) | 51–80 | 30 | 150 | 150 | 1,4–12,3 (середня 4,1) |
| B. Десяткові числа | 81–110 | 30 | 150 | 150 | 1,2–16,0 (середня 5,3) |
| B−. Десяткові числа: від’ємні | 111–125 | 15 | 75 | 75 | 2,1–15,9 (середня 6,1) |
| C. Звичайні дроби | 126–155 | 30 | 150 | 150 | 1,0–12,0 (середня 4,1) |
| C−. Звичайні дроби: від’ємні | 156–170 | 15 | 75 | 75 | 1,5–11,0 (середня 5,0) |
| D. Різні типи разом | 171–190 | 20 | 100 | 100 | 2,4–13,0 (середня 6,7) |
| D−. Різні типи: від’ємні | 191–200 | 10 | 50 | 50 | 3,1–12,8 (середня 7,0) |
| E. Вирази: порядок дій і дужки | 201–240 | 40 | 200 | 200 | 2,0–10,8 (середня 5,5) |
| **Разом** | 1–240 | **240** | **1200** | **1200** | 0,7–16,0 (середня 4,9) |

У пакі 2400 завдань. Рівні груп A…D мають стільки ж, скільки «Додавання» (50 / 30 / 30 / 20 + від’ємні 30 / 15 / 15 / 10), група E (40 рівнів) — вирази, у тому числі з дужками.

#### Ідея гри

Усний рахунок — це **повторення всіх чотирьох дій разом**. Кожен рівень груп A–D містить п’ять нових завдань: **по одному на + − × ÷ і ще одне**
(додаткова дія по колу: + − × ÷ …). Порядок дій у рівні перемішаний, тож однакова дія не стоїть поспіль більше двох разів.

Складність кожної дії бере **правила з її власної гри** («Додавання», «Віднімання», «Множення», «Ділення») на відповідному місці шляху:
для рівня `j` групи з `Lm` рівнів і дії, що в цій групі має `Lo` рівнів, береться її рівень `⌊j · Lo / Lm⌋` (від нуля). Наприклад, у групі A
(50 рівнів) множення повторює свої 30 рівнів: рівень 25 усного рахунку = рівень 15 множення. Числа в завданнях **нові**, не з паків інших ігор.

Колонка **Правила рівнів** у таблицях нижче показує саме це: `+ 17 · − 17 · × 10 · ÷ 10` означає «додавання за правилами 17-го рівня “Додавання”, множення за правилами 10-го рівня “Множення”» тощо.

#### Як складається рівень

Рівень гри — це **10 завдань: 5 нових + 5 на повторення**.

- **5 нових** — унікальні, їх немає в жодному іншому рівні гри (`key` не повторюється в усій грі).
- **5 бічних** — повторення вивченого з попередніх п’яти рівнів (`step − 5 … step − 1`) — **по одному з кожного рівня**, а не кілька з одного. Бічне завдання — **не те саме**,
  що було в тому рівні: той самий вид (кількість чисел, розряд, переходи, знаки), але **інші числа**. У пакі кожне
  нове завдання має бічного «близнюка» (`role: "side"`) з тим самим `category`. Бічне ніколи не збігається ні з одним новим (`key` інший).
- На початку нової групи (десяткові, дроби…) повторення природно беруться з кінця попередньої групи.
- Рівень 1 нічого не повторює, тому грає свої 5 нових і 5 бічних.
- Складність залежить лише від номера рівня і складається з двох речей: **скільки чисел** у прикладі (2 → 3 → 4 → 5) і **наскільки важкі самі числа**.
  Друге рахується в балах (`складність_чисел.md`): `2 500 ÷ 100` — це 0,8 бала, а `2 586 ÷ 2` — 4,2, хоча цифр однаково. Усередині блоку бали нових завдань ростуть від рівня до рівня,
  а в межах одного рівня п’ять завдань розставлені від легшого до важчого. Бічне завдання має той самий вид і близький бал, що й його нове.

Приклади в таблицях нижче — **справжні**, їх порахував скрипт (`build/`), відповіді перевірені другим, незалежним обчисленням.
Остаточні числа пакета будуть згенеровані тим самим скриптом, із тим самим рецептом рівня.

#### План рівнів

##### A. Цілі числа

| Рівень | Дії (порядок у рівні) | Правила рівнів: + · − · × · ÷ | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- | --- |
| 1 | − × + + ÷ | 1 · 1 · 1 · 1 | 1,0 · 0,8 · 1,0 · 1,0 · 1,9 | 2 − 2 = 0; 10 × 5 = 50; 1 + 7 = 8; 2 + 4 = 6; 16 ÷ 4 = 4 | 6 − 6 = 0 |
| 2 | × ÷ + − − | 2 · 2 · 1 · 1 | 0,8 · 1,8 · 2,1 · 2,1 · 2,1 | 10 × 3 = 30; 14 ÷ 2 = 7; 2 + 2 + 3 = 7; 8 − 3 − 2 = 3; 9 − 1 − 4 = 4 | 3 × 10 = 30 |
| 3 | × − + × ÷ | 3 · 3 · 2 · 2 | 0,9 · 2,1 · 2,1 · 1,0 · 1,9 | 3 × 4 = 12; 8 − 3 − 3 = 2; 3 + 4 + 1 = 8; 7 × 3 = 21; 8 ÷ 4 = 2 | 4 × 4 = 16 |
| 4 | × ÷ + − ÷ | 4 · 4 · 2 · 2 | 0,9 · 1,9 · 2,1 · 4,7 · 1,9 | 2 × 8 = 16; 24 ÷ 3 = 8; 5 + 2 + 1 = 8; 10 − 1 − 4 − 2 = 3; 4 ÷ 4 = 1 | 3 × 5 = 15 |
| 5 | + × − + ÷ | 5 · 5 · 3 · 3 | 4,2 · 1,1 · 4,7 · 4,2 · 2,1 | 1 + 7 + 1 + 1 = 10; 8 × 3 = 24; 10 − 3 − 1 − 1 = 5; 4 + 3 + 2 + 1 = 10; 30 ÷ 3 = 10 | 1 + 5 + 1 + 3 = 10 |
| 6 | − − + ÷ × | 6 · 6 · 4 · 4 | 1,0 · 1,5 · 1,5 · 2,1 · 1,0 | 20 − 10 = 10; 12 − 11 = 1; 10 + 5 = 15; 14 ÷ 7 = 2; 6 × 3 = 18 | 14 − 11 = 3 |
| 7 | − + ÷ × × | 7 · 7 · 4 · 4 | 1,5 · 1,5 · 2,0 · 0,9 · 1,0 | 18 − 15 = 3; 3 + 15 = 18; 36 ÷ 6 = 6; 8 × 10 = 80; 3 × 7 = 21 | 16 − 11 = 5 |
| 8 | ÷ + − × ÷ | 8 · 8 · 5 · 5 | 2,1 · 2,0 · 2,5 · 1,2 · 2,1 | 32 ÷ 8 = 4; 3 + 9 = 12; 11 − 7 = 4; 5 × 7 = 35; 63 ÷ 7 = 9 | 48 ÷ 8 = 6 |
| 9 | ÷ × − + + | 9 · 9 · 5 · 5 | 2,1 · 1,1 · 2,5 · 2,0 · 2,0 | 28 ÷ 7 = 4; 4 × 7 = 28; 18 − 9 = 9; 9 + 5 = 14; 9 + 9 = 18 | 21 ÷ 7 = 3 |
| 10 | + − ÷ × − | 10 · 10 · 6 · 6 | 1,0 · 1,0 · 2,2 · 1,7 · 1,0 | 10 + 20 = 30; 30 − 20 = 10; 63 ÷ 9 = 7; 9 × 7 = 63; 60 − 30 = 30 | 70 + 10 = 80 |
| 11 | × − + ÷ × | 11 · 11 · 7 · 7 | 0,8 · 1,0 · 2,3 · 1,9 · 0,9 | 10 × 2 = 20; 90 − 40 = 50; 10 + 90 = 100; 36 ÷ 4 = 9; 4 × 3 = 12 | 4 × 2 = 8 |
| 12 | × ÷ − ÷ + | 12 · 12 · 7 · 7 | 0,7 · 1,8 · 1,5 · 1,9 · 1,5 | 2 × 2 = 4; 8 ÷ 2 = 4; 36 − 1 = 35; 28 ÷ 4 = 7; 26 + 41 = 67 | 2 × 4 = 8 |
| 13 | + ÷ × + − | 13 · 13 · 8 · 8 | 1,5 · 2,2 · 1,5 · 1,5 · 3,1 | 2 + 30 = 32; 54 ÷ 9 = 6; 6 × 8 = 48; 31 + 3 = 34; 76 − 42 − 3 = 31 | 1 + 82 = 83 |
| 14 | + − × − ÷ | 14 · 14 · 8 · 8 | 3,1 · 3,1 · 1,6 · 3,1 · 3,3 | 23 + 61 + 10 = 94; 76 − 50 − 4 = 22; 6 × 9 = 54; 86 − 20 − 61 = 5; 99 ÷ 9 = 11 | 3 + 50 + 5 = 58 |
| 15 | × × − + ÷ | 15 · 15 · 9 · 9 | 0,8 · 0,9 · 3,1 · 3,1 · 1,1 | 2 × 10 = 20; 6 × 10 = 60; 94 − 42 − 1 = 51; 65 + 2 + 12 = 79; 320 ÷ 10 = 32 | 4 × 10 = 40 |
| 16 | + − ÷ × ÷ | 16 · 16 · 10 · 10 | 2,5 · 2,5 · 1,1 · 2,1 · 1,4 | 15 + 6 = 21; 23 − 6 = 17; 900 ÷ 10 = 90; 78 × 10 = 780; 1 000 ÷ 100 = 10 | 7 + 54 = 61 |
| 17 | + − ÷ × + | 17 · 17 · 10 · 10 | 2,5 · 2,5 · 1,1 · 2,0 · 2,5 | 3 + 48 = 51; 41 − 5 = 36; 880 ÷ 10 = 88; 94 × 10 = 940; 52 + 8 = 60 | 18 + 58 = 76 |
| 18 | + ÷ − − × | 18 · 18 · 11 · 11 | 2,5 · 2,0 · 4,1 · 4,1 · 1,9 | 4 + 77 = 81; 20 ÷ 5 = 4; 78 − 5 − 67 = 6; 83 − 10 − 7 = 66; 5 × 15 = 75 | 3 + 49 = 52 |
| 19 | − ÷ × × + | 19 · 19 · 11 · 11 | 4,1 · 2,0 · 1,6 · 1,8 · 4,6 | 77 − 5 − 6 = 66; 20 ÷ 2 = 10; 33 × 2 = 66; 38 × 2 = 76; 9 + 5 + 19 = 33 | 59 − 4 − 6 = 49 |
| 20 | ÷ ÷ − + × | 20 · 20 · 12 · 12 | 2,0 · 2,1 · 5,1 · 5,1 · 2,2 | 54 ÷ 6 = 9; 40 ÷ 8 = 5; 46 − 9 − 9 = 28; 16 + 29 + 7 = 52; 95 × 2 = 190 | 45 ÷ 5 = 9 |
| 21 | − × ÷ + + | 21 · 21 · 13 · 13 | 3,1 · 2,2 · 2,6 · 3,6 · 4,1 | 24 − 12 − 2 = 10; 2 × 88 = 176; 72 ÷ 2 = 36; 6 + 2 + 46 = 54; 17 + 5 + 2 = 24 | 95 − 20 − 5 = 70 |
| 22 | × − ÷ + − | 22 · 22 · 13 · 13 | 2,0 · 5,7 · 2,6 · 6,2 · 6,7 | 81 × 2 = 162; 99 − 4 − 5 − 6 = 84; 54 ÷ 2 = 27; 7 + 6 + 44 + 7 = 64; 60 − 6 − 9 − 2 = 43 | 64 × 2 = 128 |
| 23 | ÷ × + × − | 23 · 23 · 14 · 14 | 2,6 · 2,4 · 9,3 · 2,6 · 9,3 | 62 ÷ 2 = 31; 3 × 78 = 234; 19 + 4 + 7 + 5 + 45 = 80; 72 × 6 = 432; 82 − 8 − 3 − 26 − 9 = 36 | 82 ÷ 2 = 41 |
| 24 | × + − ÷ ÷ | 24 · 24 · 14 · 14 | 2,3 · 1,8 · 1,8 · 2,7 · 2,9 | 63 × 4 = 252; 140 + 700 = 840; 560 − 160 = 400; 81 ÷ 3 = 27; 60 ÷ 5 = 12 | 56 × 3 = 168 |
| 25 | ÷ + + × − | 25 · 25 · 15 · 15 | 2,7 · 1,8 · 1,8 · 3,1 · 2,8 | 57 ÷ 3 = 19; 410 + 430 = 840; 550 + 340 = 890; 7 × 66 = 462; 500 − 350 = 150 | 69 ÷ 3 = 23 |
| 26 | − ÷ × + − | 26 · 26 · 16 · 16 | 2,8 · 3,0 · 2,9 · 2,8 · 4,6 | 550 − 360 = 190; 108 ÷ 3 = 36; 483 × 2 = 966; 760 + 180 = 940; 1 000 − 820 = 180 | 440 − 260 = 180 |
| 27 | × + ÷ − × | 27 · 27 · 16 · 16 | 2,1 · 1,8 · 3,1 · 2,3 · 3,3 | 102 × 7 = 714; 4 + 302 = 306; 300 ÷ 4 = 75; 267 − 3 = 264; 803 × 7 = 5 621 | 104 × 4 = 416 |
| 28 | − ÷ + × ÷ | 28 · 28 · 17 · 17 | 2,3 · 3,2 · 2,3 · 3,8 · 3,7 | 296 − 72 = 224; 990 ÷ 3 = 330; 310 + 179 = 489; 519 × 4 = 2 076; 394 ÷ 2 = 197 | 178 − 23 = 155 |
| 29 | − + ÷ × + | 29 · 29 · 17 · 17 | 4,4 · 4,4 · 3,4 · 3,6 · 4,4 | 486 − 5 − 1 = 480; 2 + 122 + 4 = 128; 520 ÷ 5 = 104; 764 × 3 = 2 292; 441 + 6 + 50 = 497 | 469 − 35 − 1 = 433 |
| 30 | ÷ × + − − | 30 · 30 · 18 · 18 | 3,6 · 3,9 · 4,4 · 4,4 · 4,4 | 840 ÷ 7 = 120; 548 × 4 = 2 192; 541 + 5 + 2 = 548; 899 − 26 − 33 = 840; 999 − 60 − 4 = 935 | 702 ÷ 9 = 78 |
| 31 | ÷ + × × − | 31 · 31 · 19 · 19 | 3,9 · 2,8 · 4,9 · 5,1 · 3,3 | 414 ÷ 3 = 138; 81 + 45 = 126; 774 × 7 = 5 418; 639 × 8 = 5 112; 470 − 61 = 409 | 882 ÷ 3 = 294 |
| 32 | × − + ÷ ÷ | 32 · 32 · 19 · 19 | 4,1 · 5,4 · 5,4 · 4,1 · 4,4 | 999 × 3 = 2 997; 865 − 82 − 1 = 782; 831 + 9 + 29 = 869; 935 ÷ 5 = 187; 987 ÷ 7 = 141 | 493 × 5 = 2 465 |
| 33 | + × ÷ + − | 33 · 33 · 20 · 20 | 5,9 · 1,2 · 2,3 · 6,4 · 9,5 | 36 + 81 + 48 = 165; 40 × 10 = 400; 140 ÷ 2 = 70; 3 + 745 + 193 = 941; 604 − 264 − 71 − 4 = 265 | 29 + 6 + 438 = 473 |
| 34 | − × ÷ + − | 34 · 34 · 20 · 20 | 9,5 · 1,3 · 2,3 · 9,5 · 10,5 | 426 − 86 − 3 − 80 = 257; 10 × 60 = 600; 240 ÷ 60 = 4; 87 + 124 + 9 + 46 = 266; 711 − 461 − 6 − 87 = 157 | 433 − 1 − 37 − 7 = 388 |
| 35 | + − × ÷ × | 35 · 35 · 21 · 21 | 2,1 · 2,1 · 1,8 · 2,8 · 2,1 | 1 000 + 4 800 = 5 800; 3 200 − 2 200 = 1 000; 300 × 7 = 2 100; 4 000 ÷ 20 = 200; 200 × 80 = 16 000 | 3 100 + 1 800 = 4 900 |
| 36 | + − ÷ × ÷ | 36 · 36 · 22 · 22 | 2,1 · 2,1 · 3,2 · 2,5 · 3,5 | 3 800 + 2 100 = 5 900; 7 700 − 1 600 = 6 100; 16 000 ÷ 40 = 400; 90 × 70 = 6 300; 81 000 ÷ 90 = 900 | 4 400 + 4 100 = 8 500 |
| 37 | × ÷ + + − | 37 · 37 · 22 · 22 | 2,1 · 3,1 · 3,1 · 3,1 · 4,9 | 400 × 30 = 12 000; 3 500 ÷ 7 = 500; 4 600 + 1 600 = 6 200; 6 800 + 1 600 = 8 400; 10 000 − 1 800 = 8 200 | 80 × 50 = 4 000 |
| 38 | ÷ − × − + | 38 · 38 · 23 · 23 | 1,8 · 2,6 · 2,2 · 4,1 · 3,6 | 40 ÷ 20 = 2; 8 490 − 5 390 = 3 100; 70 × 12 = 840; 2 580 − 202 = 2 378; 5 480 + 3 160 = 8 640 | 80 ÷ 20 = 4 |
| 39 | × ÷ × − + | 39 · 39 · 23 · 23 | 1,3 · 2,1 · 2,1 · 8,7 · 8,2 | 20 × 30 = 600; 160 ÷ 20 = 8; 19 × 20 = 380; 8 210 − 373 − 530 = 7 307; 880 + 417 + 326 = 1 623 | 30 × 20 = 600 |
| 40 | × ÷ + ÷ − | 40 · 40 · 24 · 24 | 2,8 · 2,3 · 8,7 · 2,3 · 10,7 | 40 × 92 = 3 680; 350 ÷ 50 = 7; 919 + 3 370 + 328 = 4 617; 630 ÷ 70 = 9; 9 000 − 771 − 635 = 7 594 | 67 × 30 = 2 010 |
| 41 | + × ÷ − + | 41 · 41 · 25 · 25 | 3,1 · 3,6 · 3,7 · 4,1 · 4,1 | 264 + 4 413 = 4 677; 80 × 92 = 7 360; 48 ÷ 12 = 4; 3 624 − 181 = 3 443; 4 173 + 283 = 4 456 | 452 + 5 245 = 5 697 |
| 42 | × − ÷ − + | 42 · 42 · 25 · 25 | 3,5 · 8,7 · 3,7 · 8,7 · 8,7 | 53 × 11 = 583; 1 752 − 743 − 199 = 810; 55 ÷ 11 = 5; 7 388 − 548 − 4 172 = 2 668; 8 186 + 546 + 747 = 9 479 | 41 × 12 = 492 |
| 43 | − + ÷ × × | 43 · 43 · 26 · 26 | 11,3 · 11,3 · 4,1 · 2,7 · 2,7 | 8 266 − 120 − 1 125 − 496 = 6 525; 929 + 1 070 + 7 063 + 736 = 9 798; 30 ÷ 3 ÷ 5 = 2; 3 × 4 × 6 = 72; 7 × 3 × 3 = 63 | 9 704 − 2 123 − 511 − 5 946 = 1 124 |
| 44 | + ÷ × − ÷ | 44 · 44 · 26 · 26 | 2,4 · 3,8 · 2,4 · 2,7 · 4,5 | 16 000 + 63 000 = 79 000; 32 ÷ 4 ÷ 2 = 4; 4 × 5 × 7 = 140; 370 000 − 230 000 = 140 000; 150 ÷ 5 ÷ 5 = 6 | 70 000 + 23 000 = 93 000 |
| 45 | − + + ÷ × | 45 · 45 · 27 · 27 | 3,4 · 3,4 · 3,7 · 5,9 · 4,6 | 61 000 − 25 000 = 36 000; 19 000 + 46 000 = 65 000; 30 000 + 83 000 = 113 000; 132 ÷ 4 ÷ 3 = 11; 7 × 7 × 6 = 294 | 86 000 − 67 000 = 19 000 |
| 46 | + − − ÷ × | 46 · 46 · 28 · 28 | 3,7 · 5,2 · 5,2 · 6,0 · 3,2 | 91 000 + 45 000 = 136 000; 240 000 − 89 000 = 151 000; 530 000 − 56 000 = 474 000; 40 ÷ 2 ÷ 2 ÷ 2 = 5; 10 × 3 × 3 × 10 = 900 | 82 000 + 95 000 = 177 000 |
| 47 | ÷ × + × − | 47 · 47 · 28 · 28 | 5,6 · 2,8 · 2,9 · 3,1 · 3,4 | 12 ÷ 2 ÷ 3 ÷ 2 = 1; 2 × 2 × 2 × 3 = 24; 3 900 + 33 000 = 36 900; 2 × 10 × 5 × 2 = 200; 81 000 − 77 000 = 4 000 | 24 ÷ 3 ÷ 2 ÷ 2 = 2 |
| 48 | + − ÷ ÷ × | 48 · 48 · 29 · 29 | 5,8 · 7,0 · 9,1 · 9,2 · 5,4 | 8 100 + 2 000 + 570 000 = 580 100; 75 000 − 9 800 − 31 000 = 34 200; 64 ÷ 2 ÷ 2 ÷ 2 ÷ 2 = 4; 72 ÷ 2 ÷ 3 ÷ 2 ÷ 2 = 3; 2 × 3 × 2 × 10 × 2 = 240 | 850 000 + 24 000 + 5 200 = 879 200 |
| 49 | + − × + ÷ | 49 · 49 · 29 · 29 | 9,6 · 10,9 · 5,0 · 10,4 · 9,3 | 6 200 + 4 900 + 3 200 + 7 400 = 21 700; 670 000 − 290 000 − 2 100 − 44 000 = 333 900; 5 × 3 × 2 × 10 × 2 = 600; 2 100 + 82 000 + 690 000 + 90 000 = 864 100; 72 ÷ 3 ÷ 2 ÷ 2 ÷ 3 = 2 | 1 600 + 8 400 + 8 600 + 3 300 = 21 900 |
| 50 | − − × + ÷ | 50 · 50 · 30 · 30 | 11,4 · 11,9 · 6,2 · 13,0 · 9,9 | 610 000 − 83 000 − 9 000 − 44 000 = 474 000; 210 000 − 60 000 − 1 100 − 67 000 = 81 900; 2 × 3 × 3 × 10 × 5 = 900; 7 000 + 2 600 + 8 900 + 97 000 + 14 000 = 129 500; 96 ÷ 2 ÷ 2 ÷ 2 ÷ 2 = 6 | 640 000 − 76 000 − 39 000 − 55 000 = 470 000 |

##### A−. Цілі числа: від’ємні (ліфт)

| Рівень | Дії (порядок у рівні) | Правила рівнів: + · − · × · ÷ | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- | --- |
| 51 | × − × + ÷ | 51 · 51 · 31 · 31 | 1,5 · 1,8 · 1,5 · 1,6 · 2,5 | −10 × 6 = −60; 1 − 6 = −5; 3 × (−6) = −18; 6 + (−4) = 2; 15 ÷ (−3) = −5 | −10 × 7 = −70 |
| 52 | ÷ − × ÷ + | 52 · 52 · 31 · 31 | 2,6 · 1,8 · 1,5 · 2,5 · 1,6 | 18 ÷ (−6) = −3; 5 − 6 = −1; −6 × 2 = −12; −12 ÷ 4 = −3; −9 + 8 = −1 | 12 ÷ (−6) = −2 |
| 53 | + × − + ÷ | 53 · 53 · 31 · 31 | 2,4 · 1,4 · 1,6 · 1,6 · 2,7 | 1 + (−5) = −4; −10 × 5 = −50; −1 − 8 = −9; 7 + (−4) = 3; 28 ÷ (−7) = −4 | 3 + (−8) = −5 |
| 54 | ÷ − − + × | 54 · 54 · 32 · 32 | 2,5 · 1,6 · 4,3 · 3,5 · 1,9 | −20 ÷ 4 = −5; −3 − 5 = −8; 3 − (−5) − (−1) = 9; −1 + 4 + 3 = 6; −9 × 4 = −36 | −18 ÷ 3 = −6 |
| 55 | + − ÷ × × | 55 · 55 · 32 · 32 | 3,5 · 5,1 · 2,7 · 1,8 · 1,7 | −6 + 7 + 6 = 7; −2 − (−7) − 6 = −1; 48 ÷ (−8) = −6; −6 × 5 = −30; −4 × 6 = −24 | 5 + (−8) + (−4) = −7 |
| 56 | ÷ + − ÷ × | 56 · 56 · 33 · 33 | 2,5 · 1,6 · 2,4 · 2,9 · 2,0 | −9 ÷ 3 = −3; −1 + (−4) = −5; 1 − (−6) = 7; −70 ÷ 7 = −10; −9 × 5 = −45 | −8 ÷ 4 = −2 |
| 57 | × ÷ − + + | 57 · 57 · 33 · 33 | 2,0 · 2,6 · 4,3 · 3,5 · 3,5 | 5 × (−9) = −45; −20 ÷ 2 = −10; 4 − (−2) − (−2) = 8; 7 + (−2) + (−6) = −1; −2 + (−2) + 6 = 2 | 9 × (−5) = −45 |
| 58 | ÷ − + × − | 58 · 58 · 33 · 33 | 2,8 · 5,1 · 4,3 · 2,3 · 6,1 | 27 ÷ (−9) = −3; −2 − (−9) − 9 = −2; 6 + (−7) + 5 = 4; −7 × 9 = −63; −4 − (−6) − (−8) = 10 | 63 ÷ (−9) = −7 |
| 59 | ÷ × − + × | 59 · 59 · 34 · 34 | 2,4 · 1,4 · 2,4 · 2,4 · 1,5 | −16 ÷ (−2) = 8; −2 × (−4) = 8; −60 − (−20) = −40; 30 + (−60) = −30; −3 × (−5) = 15 | −18 ÷ (−2) = 9 |
| 60 | − ÷ ÷ + × | 60 · 60 · 34 · 34 | 1,8 · 2,4 · 2,5 · 2,4 · 1,5 | 20 − 80 = −60; −8 ÷ (−2) = 4; −24 ÷ (−3) = 8; −10 + 60 = 50; −3 × (−4) = 12 | 10 − 60 = −50 |
| 61 | − ÷ × + + | 61 · 61 · 35 · 35 | 1,8 · 2,6 · 1,7 · 2,9 · 2,4 | 40 − 80 = −40; −36 ÷ (−6) = 6; −3 × (−8) = 24; −60 + (−40) = −100; −60 + 90 = 30 | 10 − 90 = −80 |
| 62 | ÷ + × − − | 62 · 62 · 35 · 35 | 2,6 · 2,1 · 1,6 · 2,9 · 2,3 | −24 ÷ (−6) = 4; −11 + (−24) = −35; −3 × (−7) = 21; 34 − (−3) = 37; 4 − 79 = −75 | −40 ÷ (−5) = 8 |
| 63 | × ÷ − + × | 63 · 63 · 35 · 35 | 1,5 · 2,6 · 5,8 · 5,0 · 1,8 | −4 × (−4) = 16; −42 ÷ (−6) = 7; 9 − (−6) − 36 = −21; 5 + (−10) + (−4) = −9; −5 × (−7) = 35 | −2 × (−6) = 12 |
| 64 | − + × ÷ ÷ | 64 · 64 · 36 · 36 | 6,3 · 5,5 · 2,1 · 3,4 · 3,9 | 9 − (−34) − 47 = −4; −8 + 75 + (−4) = 63; −7 × (−7) = 49; −48 ÷ (−4) = 12; −99 ÷ (−9) = 11 | 70 − (−9) − (−2) = 81 |
| 65 | ÷ − + × + | 65 · 65 · 36 · 36 | 2,8 · 4,3 · 3,5 · 2,3 · 4,0 | −36 ÷ (−9) = 4; 2 − (−2) − (−5) = 9; −9 + 7 + 4 = 2; −7 × (−9) = 63; 8 + (−6) + (−25) = −23 | −50 ÷ (−5) = 10 |
| 66 | + − ÷ − × | 66 · 66 · 37 · 37 | 9,5 · 11,5 · 2,6 · 12,3 · 2,5 | −56 + 57 + (−9) + (−6) + 7 = −7; 41 − 6 − (−2) − (−4) − 23 = 18; −80 ÷ (−2) = 40; −2 − (−58) − 7 − (−11) − 6 = 54; 28 × (−3) = −84 | −15 + 32 + (−9) + (−5) + (−6) = −3 |
| 67 | − ÷ × × + | 67 · 67 · 37 · 37 | 1,9 · 2,5 · 2,2 · 2,3 · 2,4 | −100 − 700 = −800; −36 ÷ (−4) = 9; 3 × (−22) = −66; −4 × 13 = −52; −300 + (−640) = −940 | −200 − 100 = −300 |
| 68 | + − ÷ × ÷ | 68 · 68 · 37 · 37 | 2,4 · 4,0 · 1,7 · 2,4 · 2,7 | −320 + (−210) = −530; −320 − (−450) = 130; −180 ÷ (−10) = 18; −15 × 4 = −60; −64 ÷ (−8) = 8 | −760 + (−210) = −970 |
| 69 | − ÷ × + + | 69 · 69 · 38 · 38 | 6,8 · 1,7 · 2,8 · 6,8 · 7,6 | 600 − 170 − (−170) = 600; −480 ÷ 10 = −48; 4 × (−26) = −104; −690 + 770 + 890 = 970; −380 + 560 + (−820) = −640 | 260 − (−550) − 370 = 440 |
| 70 | ÷ − × + − | 70 · 70 · 38 · 38 | 1,7 · 2,3 · 2,8 · 2,1 · 3,4 | 350 ÷ (−10) = −35; 1 − 54 = −53; −47 × 3 = −141; 97 + (−92) = 5; 7 − (−9) = 16 | 560 ÷ (−10) = −56 |
| 71 | + × × ÷ − | 71 · 71 · 39 · 39 | 5,8 · 2,6 · 2,6 · 3,6 · 7,4 | 6 + 5 + (−956) = −945; 58 × (−10) = −580; −92 × 10 = −920; −66 ÷ (−6) = 11; −6 − (−1) − (−812) = 807 | −3 + 7 + 578 = 582 |
| 72 | ÷ − × ÷ + | 72 · 72 · 39 · 39 | 1,7 · 11,1 · 2,6 · 1,7 · 11,4 | −690 ÷ 10 = −69; −3 − (−16) − 69 − (−961) = 905; −73 × (−10) = 730; −940 ÷ (−10) = 94; −9 + 36 + 766 + 67 = 860 | −810 ÷ 10 = −81 |
| 73 | − ÷ + × + | 73 · 73 · 39 · 39 | 2,4 · 3,3 · 3,2 · 3,9 · 4,7 | −220 − 650 = −870; 93 ÷ (−3) = −31; −6 480 + 5 380 = −1 100; 66 × (−8) = −528; −444 + 717 = 273 | −221 − 476 = −697 |
| 74 | − ÷ − + × | 74 · 74 · 40 · 40 | 8,2 · 4,4 · 8,9 · 8,4 · 3,4 | −262 − (−496) − (−1 620) = 1 854; −18 ÷ (−3) ÷ (−3) = −2; 1 320 − (−315) − (−962) = 2 597; −248 + 989 + (−1 860) = −1 119; −5 × 3 × 4 = −60 | −289 − 4 360 − 2 170 = −6 819 |
| 75 | × + − × ÷ | 75 · 75 · 40 · 40 | 2,3 · 9,1 · 9,6 · 3,2 · 5,1 | 2 × (−2) × 3 = −12; 425 + (−2 760) + (−308) = −2 643; 399 − (−246) − 661 = −16; 6 × (−5) × (−6) = 180; 100 ÷ (−2) ÷ 5 = −10 | 5 × (−2) × 4 = −40 |
| 76 | + ÷ × ÷ − | 76 · 76 · 41 · 41 | 11,4 · 5,2 · 5,7 · 8,3 · 12,0 | −731 + 223 + (−5 680) + 903 = −5 285; −42 ÷ (−3) ÷ (−2) = −7; 5 × (−3) × 3 × 4 = −180; 144 ÷ (−3) ÷ 2 ÷ 3 = −8; −4 270 − (−1 450) − 5 740 − (−5 830) = −2 730 | 8 370 + 652 + (−8 620) + 513 = 915 |
| 77 | × − ÷ + + | 77 · 77 · 41 · 41 | 3,5 · 3,2 · 8,0 · 4,5 · 4,0 | −8 × 4 × 3 = −96; 25 000 − 79 000 = −54 000; 450 ÷ 5 ÷ 5 ÷ (−3) = −6; 3 700 + (−4 600) = −900; 21 000 + (−14 000) = 7 000 | 8 × (−5) × (−6) = 240 |
| 78 | ÷ + − − × | 78 · 78 · 41 · 41 | 5,1 · 7,1 · 8,2 · 8,5 · 6,0 | −100 ÷ 5 ÷ (−4) = 5; −5 400 + (−7 000) + 4 000 = −8 400; 98 000 − (−30 000) − 31 000 = 97 000; −5 000 − (−6 100) − 22 000 = −20 900; −7 × 5 × 4 × 3 = −420 | −160 ÷ (−4) ÷ 5 = 8 |
| 79 | − ÷ + × × | 79 · 79 · 42 · 42 | 8,3 · 8,5 · 8,4 · 6,7 · 7,2 | 150 000 − 210 000 − (−75 000) = 15 000; −256 ÷ (−4) ÷ (−4) ÷ (−2) = 8; −1 200 + 20 000 + 20 000 = 38 800; −6 × 7 × (−3) × 3 = 378; −8 × 7 × (−4) × (−2) = −448 | −250 000 − (−720 000) − 680 000 = −210 000 |
| 80 | × ÷ − + ÷ | 80 · 80 · 42 · 42 | 6,1 · 8,5 · 11,5 · 12,0 · 8,9 | −4 × 3 × (−3) × (−8) = −288; −180 ÷ (−5) ÷ 2 ÷ (−3) = −6; −96 000 − 48 000 − 260 000 − 59 000 = −463 000; 2 100 + 52 000 + 890 000 + (−65 000) = 879 100; 480 ÷ 4 ÷ (−5) ÷ 3 = −8 | 3 × (−6) × (−4) × (−4) = −288 |

##### B. Десяткові числа

| Рівень | Дії (порядок у рівні) | Правила рівнів: + · − · × · ÷ | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- | --- |
| 81 | + ÷ + × − | 81 · 81 · 43 · 43 | 1,2 · 3,1 · 1,2 · 2,7 · 1,2 | 0,1 + 0,1 = 0,2; 3,9 ÷ 3 = 1,3; 0,1 + 0,7 = 0,8; 4 × 5,3 = 21,2; 0,6 − 0,3 = 0,3 | 0,7 + 0,2 = 0,9 |
| 82 | − ÷ + × − | 82 · 82 · 43 · 43 | 1,2 · 3,0 · 2,5 · 2,6 · 2,5 | 0,6 − 0,2 = 0,4; 6,6 ÷ 2 = 3,3; 0,2 + 0,4 + 0,1 = 0,7; 5 × 2,3 = 11,5; 0,8 − 0,4 − 0,3 = 0,1 | 0,7 − 0,4 = 0,3 |
| 83 | × × + ÷ − | 83 · 83 · 44 · 44 | 2,7 · 2,7 · 2,5 · 3,5 · 2,5 | 4 × 4,4 = 17,6; 5,3 × 4 = 21,2; 0,4 + 0,1 + 0,4 = 0,9; 29,2 ÷ 4 = 7,3; 0,9 − 0,6 − 0,2 = 0,1 | 4 × 5,2 = 20,8 |
| 84 | ÷ ÷ − × + | 84 · 84 · 45 · 45 | 3,6 · 3,6 · 2,7 · 3,4 · 2,7 | 11,5 ÷ 5 = 2,3; 20 ÷ 8 = 2,5; 2,5 − 0,6 = 1,9; 3,9 × 6 = 23,4; 1,9 + 1,5 = 3,4 | 60 ÷ 8 = 7,5 |
| 85 | × + − ÷ + | 85 · 85 · 45 · 45 | 2,9 · 2,7 · 2,7 · 3,8 · 2,7 | 6,6 × 5 = 33; 2,8 + 1,9 = 4,7; 4,2 − 0,8 = 3,4; 16,1 ÷ 7 = 2,3; 4,3 + 4,9 = 9,2 | 3 × 8,6 = 25,8 |
| 86 | − + − ÷ × | 86 · 86 · 46 · 46 | 2,7 · 2,7 · 2,7 · 4,0 · 4,2 | 4,7 − 0,9 = 3,8; 4,9 + 4,9 = 9,8; 5,3 − 4,7 = 0,6; 31,5 ÷ 9 = 3,5; 9 × 4,9 = 44,1 | 5,1 − 2,2 = 2,9 |
| 87 | × + × ÷ − | 87 · 87 · 47 · 47 | 1,4 · 2,1 · 2,7 · 3,2 · 2,1 | 0,05 × 2 = 0,1; 1,6 + 6 = 7,6; 6 × 0,25 = 1,5; 1,4 ÷ 4 = 0,35; 8,4 − 8 = 0,4 | 0,05 × 4 = 0,2 |
| 88 | × + ÷ ÷ − | 88 · 88 · 47 · 47 | 1,6 · 2,1 · 3,0 · 3,2 · 4,9 | 4 × 0,05 = 0,2; 4 + 1,8 = 5,8; 1,3 ÷ 2 = 0,65; 2,2 ÷ 4 = 0,55; 3,5 − 2 − 0,9 = 0,6 | 0,05 × 5 = 0,25 |
| 89 | × + − + ÷ | 89 · 89 · 48 · 48 | 3,2 · 6,2 · 4,9 · 6,2 · 4,1 | 8 × 0,45 = 3,6; 3 + 5,7 + 4,7 = 13,4; 7 − 3,5 − 3,1 = 0,4; 7,5 + 1,7 + 9 = 18,2; 3,7 ÷ 2 = 1,85 | 0,45 × 8 = 3,6 |
| 90 | − + − × ÷ | 90 · 90 · 49 · 49 | 4,9 · 6,7 · 4,9 · 4,7 · 5,0 | 8 − 4,3 − 2,5 = 1,2; 5,8 + 6 + 3,6 = 15,4; 9,3 − 4 − 1,9 = 3,4; 5 × 2,95 = 14,75; 15,6 ÷ 8 = 1,95 | 7,1 − 3 − 0,9 = 3,2 |
| 91 | × − ÷ × + | 91 · 91 · 49 · 49 | 4,1 · 2,7 · 4,6 · 4,6 · 3,1 | 1,45 × 6 = 8,7; 4,54 − 4,44 = 0,1; 8,75 ÷ 5 = 1,75; 5 × 2,85 = 14,25; 3,12 + 1,5 = 4,62 | 6 × 1,45 = 8,7 |
| 92 | × ÷ ÷ + − | 92 · 92 · 50 · 50 | 2,1 · 1,5 · 1,8 · 3,7 · 7,1 | 2,6 × 10 = 26; 56,3 ÷ 100 = 0,563; 170,3 ÷ 10 = 17,03; 1,22 + 3,84 = 5,06; 4,22 − 3,84 − 0,1 = 0,28 | 4,1 × 10 = 41 |
| 93 | − ÷ + × + | 93 · 93 · 51 · 51 | 7,0 · 1,8 · 8,2 · 4,5 · 8,5 | 4,92 − 2,5 − 0,9 = 1,52; 451,7 ÷ 10 = 45,17; 0,76 + 4,37 + 0,07 = 5,2; 33,41 × 100 = 3 341; 3,55 + 5,61 + 5,77 = 14,93 | 3,93 − 0,6 − 0,4 = 2,93 |
| 94 | − × ÷ − + | 94 · 94 · 51 · 51 | 7,6 · 3,9 · 1,8 · 8,6 · 9,9 | 5,37 − 0,59 − 0,2 = 4,58; 99,7 × 100 = 9 970; 567,3 ÷ 1 000 = 0,5673; 3,03 − 1,5 − 0,57 = 0,96; 5,79 + 3,96 + 4,9 = 14,65 | 2,9 − 1,09 − 0,06 = 1,75 |
| 95 | ÷ × × − + | 95 · 95 · 52 · 52 | 1,8 · 5,1 · 5,7 · 6,8 · 7,8 | 969,7 ÷ 10 = 96,97; 46,65 × 1 000 = 46 650; 32,963 × 10 = 329,63; 13,8 − 10 − 3,43 = 0,37; 4,2 + 8,38 + 4 = 16,58 | 319,4 ÷ 100 = 3,194 |
| 96 | ÷ + ÷ − × | 96 · 96 · 53 · 53 | 2,2 · 7,9 · 3,0 · 11,3 · 2,8 | 10 ÷ 20 = 0,5; 7,33 + 12,65 + 18 = 37,98; 92 ÷ 20 = 4,6; 13,51 − 6 − 0,32 − 0,1 = 7,09; 2,8 × 0,5 = 1,4 | 16 ÷ 20 = 0,8 |
| 97 | ÷ + + − × | 97 · 97 · 53 · 53 | 2,2 · 11,8 · 11,9 · 11,9 · 2,7 | 12 ÷ 20 = 0,6; 5,09 + 5,5 + 15,33 + 12 = 37,92; 14,21 + 8,62 + 7,06 + 4 = 33,89; 18 − 12,31 − 1,85 − 0,61 = 3,23; 9,4 × 0,2 = 1,88 | 18 ÷ 20 = 0,9 |
| 98 | × ÷ − − + | 98 · 98 · 54 · 54 | 2,7 · 3,7 · 3,7 · 4,1 · 4,7 | 5,5 × 0,4 = 2,2; 82 ÷ 4 = 20,5; 3,475 − 0,145 = 3,33; 2,275 − 1,15 = 1,125; 0,645 + 1,005 = 1,65 | 5,7 × 0,2 = 1,14 |
| 99 | × ÷ − × + | 99 · 99 · 55 · 55 | 3,1 · 4,1 · 9,2 · 3,3 · 9,7 | 4,1 × 0,9 = 3,69; 89 ÷ 20 = 4,45; 3,715 − 2,95 − 0,1 = 0,665; 9,6 × 0,5 = 4,8; 2,955 + 2,7 + 2,4 = 8,055 | 3,2 × 0,9 = 2,88 |
| 100 | ÷ ÷ + × − | 100 · 100 · 55 · 55 | 4,1 · 4,4 · 10,3 · 3,5 · 10,7 | 69 ÷ 20 = 3,45; 5 ÷ 4 = 1,25; 2,125 + 3,95 + 3,445 = 9,52; 2,8 × 0,7 = 1,96; 3,5 − 1,525 − 0,65 = 1,325 | 91 ÷ 2 = 45,5 |
| 101 | × + + ÷ − | 101 · 101 · 56 · 56 | 3,4 · 7,6 · 8,3 · 6,8 · 8,5 | 8,9 × 0,4 = 3,56; 5,7 + 3 + 5,235 = 13,935; 14,6 + 7,15 + 14 = 35,75; 11 ÷ 25 = 0,44; 17,485 − 13,15 − 2 = 2,335 | 4,3 × 0,9 = 3,87 |
| 102 | + − ÷ − × | 102 · 102 · 57 · 57 | 9,0 · 9,5 · 2,3 · 11,3 · 1,5 | 20,785 + 4 + 11,1 = 35,885; 10,795 − 7,65 − 1 = 2,145; 2 ÷ 0,4 = 5; 9,565 − 6,1 − 1 − 0,35 = 2,115; 0,02 × 0,4 = 0,008 | 10,45 + 15,035 + 12 = 37,485 |
| 103 | + − × × ÷ | 103 · 103 · 57 · 57 | 11,8 · 11,7 · 1,4 · 1,4 · 2,4 | 12,035 + 1,015 + 5,2 + 1 = 19,25; 19,95 − 7 − 1,9 − 0,9 = 10,15; 0,1 × 0,02 = 0,002; 0,3 × 0,3 = 0,09; 1,4 ÷ 0,7 = 2 | 12,05 + 3 + 17,35 + 10,05 = 42,45 |
| 104 | ÷ ÷ − + × | 104 · 104 · 58 · 58 | 2,4 · 2,4 · 4,7 · 6,7 · 2,3 | 2,5 ÷ 0,5 = 5; 4 ÷ 0,5 = 8; 2,4995 − 2,2075 = 0,292; 0,8075 + 2,1885 = 2,996; 0,12 × 0,3 = 0,036 | 4,8 ÷ 0,6 = 8 |
| 105 | ÷ + + − × | 105 · 105 · 59 · 59 | 2,5 · 6,7 · 7,7 · 5,7 · 4,8 | 6,4 ÷ 0,8 = 8; 2,7325 + 1,5005 = 4,233; 0,3335 + 2,9495 = 3,283; 2,7095 − 2,6355 = 0,074; 0,25 × 0,25 = 0,0625 | 2,4 ÷ 0,8 = 3 |
| 106 | ÷ − + − × | 106 · 106 · 59 · 59 | 2,6 · 6,7 · 7,9 · 7,7 · 4,7 | 5 ÷ 0,5 = 10; 2,0255 − 1,5065 = 0,519; 0,9775 + 0,5235 = 1,501; 2,0475 − 1,7585 = 0,289; 2,5 × 0,25 = 0,625 | 6,3 ÷ 0,9 = 7 |
| 107 | + ÷ × − × | 107 · 107 · 60 · 60 | 7,3 · 4,4 · 2,7 · 9,4 · 3,5 | 10,1 + 3,05 + 1 = 14,15; 16 ÷ 4 ÷ 5 = 0,8; 2 × 0,5 × 0,5 = 0,5; 9,5185 − 5 − 0,5 = 4,0185; 0,1 × 2 × 1,5 = 0,3 | 10,5 + 4,15 + 4 = 18,65 |
| 108 | ÷ × ÷ + − | 108 · 108 · 61 · 61 | 5,1 · 3,8 · 7,7 · 14,5 · 14,9 | 12 ÷ 2 ÷ 4 = 1,5; 4 × 0,25 × 0,2 = 0,2; 4,8 ÷ 2 ÷ 4 ÷ 3 = 0,2; 5,645 + 7,035 + 6 + 6,4 = 25,08; 7,35 − 3 − 0,5 − 0,3545 = 3,4955 | 2 ÷ 2 ÷ 4 = 0,25 |
| 109 | + + − × ÷ | 109 · 109 · 61 · 61 | 14,5 · 14,9 · 15,2 · 6,5 · 8,1 | 2,3 + 3 + 10,65 + 6,0765 = 22,0265; 2,45 + 8 + 3,155 + 5,2435 = 18,8485; 6,5095 − 3,8 − 1,45 − 1 = 0,2595; 0,8 × 2 × 0,5 × 0,8 = 0,64; 45 ÷ 3 ÷ 5 ÷ 4 = 0,75 | 1 + 4,9 + 0,95 + 5,2565 = 12,1065 |
| 110 | ÷ + × − − | 110 · 110 · 62 · 62 | 8,1 · 15,7 · 8,2 · 16,0 · 16,0 | 10 ÷ 4 ÷ 5 ÷ 5 = 0,1; 1 + 1,05 + 0,8 + 6,35 + 5,7405 = 14,9405; 0,6 × 3 × 0,8 × 2 = 2,88; 8,55 − 3,55 − 1,8 − 1 − 0,1855 = 2,0145; 9,615 − 3,795 − 2,75 − 1,6 − 1 = 0,47 | 7,5 ÷ 5 ÷ 3 ÷ 5 = 0,1 |

##### B−. Десяткові числа: від’ємні

| Рівень | Дії (порядок у рівні) | Правила рівнів: + · − · × · ÷ | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- | --- |
| 111 | × × − ÷ + | 111 · 111 · 63 · 63 | 2,6 · 2,8 · 3,1 · 3,9 · 2,3 | −2,1 × 2 = −4,2; 1,1 × (−9) = −9,9; −3,9 − (−3,2) = −0,7; 18 ÷ (−5) = −3,6; 5,4 + (−2,3) = 3,1 | −2 × 2,1 = −4,2 |
| 112 | ÷ + × ÷ − | 112 · 112 · 63 · 63 | 3,6 · 2,3 · 3,0 · 4,0 · 2,5 | 11 ÷ (−2) = −5,5; 5,5 + (−3,5) = 2; 2 × (−5,1) = −10,2; −11,4 ÷ 3 = −3,8; 4,2 − 5,5 = −1,3 | 9,4 ÷ (−2) = −4,7 |
| 113 | + × − ÷ + | 113 · 113 · 64 · 64 | 2,3 · 4,0 · 3,5 · 4,6 · 3,3 | −5,8 + (−2,1) = −7,9; 7 × (−9,1) = −63,7; 0,4 − 3,1 = −2,7; 28,8 ÷ (−9) = −3,2; −3,7 + (−5,5) = −9,2 | −5,2 + (−3,5) = −8,7 |
| 114 | × − ÷ − + | 114 · 114 · 64 · 64 | 3,9 · 4,1 · 4,5 · 4,9 · 3,3 | −9 × 3,4 = −30,6; 3,4 − (−1,7) = 5,1; 45,6 ÷ (−8) = −5,7; −1,6 − (−4,1) = 2,5; −5,7 + 1,9 = −3,8 | −6,3 × 7 = −44,1 |
| 115 | × − ÷ × + | 115 · 115 · 65 · 65 | 2,7 · 3,7 · 2,9 · 3,3 · 4,3 | −1,1 × (−0,3) = 0,33; −0,2 − 2,38 = −2,58; −1,5 ÷ (−0,3) = 5; −5,6 × (−0,2) = 1,12; −4,73 + (−4,43) = −9,16 | −3,1 × (−0,2) = 0,62 |
| 116 | − × ÷ + ÷ | 116 · 116 · 65 · 65 | 5,1 · 2,9 · 2,9 · 5,5 · 3,0 | 3,96 − (−3,42) = 7,38; −3,6 × (−0,2) = 0,72; −1,2 ÷ (−0,4) = 3; 3,12 + (−7,9) = −4,78; −2 ÷ (−0,2) = 10 | 4,72 − (−4,72) = 9,44 |
| 117 | + − × ÷ + | 117 · 117 · 66 · 66 | 8,6 · 9,6 · 4,3 · 4,0 · 9,9 | 4,6 + (−1,18) + 3,6 = 7,02; −10,74 − (−4,23) − (−3,5) = −3,01; −5,7 × (−0,7) = 3,99; −6,6 ÷ (−0,6) = 11; −9,55 + 2,6 + (−6,6) = −13,55 | 6,11 + (−8,82) + (−5,89) = −8,6 |
| 118 | − ÷ − + × | 118 · 118 · 66 · 66 | 10,0 · 3,4 · 10,6 · 10,5 · 5,4 | −9,71 − 1,2 − 2,89 = −13,8; −9 ÷ (−0,9) = 10; −10,98 − (−3,36) − (−5,8) = −1,82; 10,5 + 6,53 + (−6,35) = 10,68; −8,9 × (−0,9) = 8,01 | 1,18 − (−9,6) − (−9,2) = 19,98 |
| 119 | ÷ × + − × | 119 · 119 · 67 · 67 | 3,1 · 3,5 · 4,7 · 5,7 · 3,8 | −0,2 ÷ 4 = −0,05; 80,6 × (−100) = −8 060; 1,195 + (−0,15) = 1,045; −0,905 − (−0,15) = −0,755; 2,05 × (−5) = −10,25 | −0,1 ÷ 2 = −0,05 |
| 120 | ÷ + − × ÷ | 120 · 120 · 67 · 67 | 2,1 · 6,1 · 9,9 · 4,0 · 4,1 | 82,2 ÷ (−100) = −0,822; −1,765 + 2,475 = 0,71; −0,25 − 1,425 − 1,815 = −3,49; −28,9 × 10 = −289; 2,1 ÷ (−2) = −1,05 | 9,64 ÷ (−10) = −0,964 |
| 121 | − ÷ + + × | 121 · 121 · 68 · 68 | 10,5 · 2,7 · 10,7 · 10,7 · 6,7 | 0,5 − 3,985 − (−1,705) = −1,78; −182,43 ÷ 10 = −18,243; −0,05 + (−3,05) + 2,775 = −0,325; −0,265 + 2,65 + (−1,365) = 1,02; −87,429 × 1 000 = −87 429 | 0,425 − 3,125 − (−3,1) = 0,4 |
| 122 | − ÷ − + × | 122 · 122 · 68 · 68 | 8,5 · 5,0 · 11,9 · 11,0 · 6,8 | −3,6 − 0,1 − 0,4795 = −4,1795; 7,4 ÷ (−4) = −1,85; −2,6805 − 5,05 − (−0,3095) = −7,421; −4,545 + 3,4415 + (−5,65) = −6,7535; 47,979 × (−1 000) = −47 979 | −0,9495 − (−0,6175) − 5,4 = −5,732 |
| 123 | × − × ÷ + | 123 · 123 · 69 · 69 | 2,7 · 12,8 · 3,3 · 5,3 · 15,1 | 0,5 × (−2) × (−2) = 2; −5,0005 − (−5,1965) − 0,4 = −0,204; 0,1 × (−5) × (−0,1) = 0,05; 1,2 ÷ 3 ÷ (−4) = −0,1; −4,8755 + 2,5895 + (−3,7) + (−0,005) = −5,991 | −5 × 0,2 × (−2) = 2 |
| 124 | − ÷ ÷ × + | 124 · 124 · 69 · 69 | 15,1 · 4,9 · 4,9 · 3,4 · 15,7 | −0,3375 − 4,35 − (−1,45) − 0,5 = −3,7375; 16 ÷ (−4) ÷ 5 = −0,8; −6 ÷ 3 ÷ 5 = −0,4; −2 × 3 × 0,8 = −4,8; 1,0085 + 0,7 + (−1,2) + (−4,1625) = −3,654 | 1,7 − 5,95 − 5,5045 − (−4,1845) = −5,57 |
| 125 | − + × + ÷ | 125 · 125 · 70 · 70 | 15,7 · 15,6 · 8,2 · 15,9 · 9,0 | 1,15 − 2,75 − (−3,6815) − (−3,6) = 5,6815; −5,45 + 2,225 + (−4,3035) + 0,35 = −7,1785; −0,25 × (−3) × 4 × 1,5 = 4,5; 0,35 + (−3,1) + (−1,95) + (−3,0445) = −7,7445; −6,4 ÷ (−2) ÷ 2 ÷ (−2) = −0,8 | −4,9 − (−2,05) − (−0,95) − 0,6785 = −2,5785 |

##### C. Звичайні дроби

| Рівень | Дії (порядок у рівні) | Правила рівнів: + · − · × · ÷ | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- | --- |
| 126 | + − × − ÷ | 126 · 126 · 71 · 71 | 1,5 · 1,7 · 1,1 · 1,8 · 2,0 | 1/3 + 1/3 = 2/3; 4/5 − 2/5 = 2/5; 1/3 × 12 = 4; 6/7 − 1/7 = 5/7; 3/5 ÷ 4 = 3/20 | 1/5 + 3/5 = 4/5 |
| 127 | − ÷ × + × | 127 · 127 · 71 · 71 | 1,8 · 1,8 · 1,1 · 1,9 · 1,4 | 5/9 − 1/9 = 4/9; 1/4 ÷ 3 = 1/12; 1/4 × 16 = 4; 2/11 + 2/11 = 4/11; 1/2 × 3 = 1 1/2 | 4/9 − 2/9 = 2/9 |
| 128 | ÷ + × ÷ − | 128 · 128 · 72 · 72 | 2,0 · 1,9 · 1,5 · 2,1 · 2,1 | 1/4 ÷ 5 = 1/20; 5/11 + 1/11 = 6/11; 1/2 × 7 = 3 1/2; 4/5 ÷ 5 = 4/25; 7/11 − 5/11 = 2/11 | 1/4 ÷ 6 = 1/24 |
| 129 | + × − ÷ + | 129 · 129 · 73 · 73 | 2,0 · 1,7 · 2,1 · 2,3 · 2,0 | 2/11 + 8/11 = 10/11; 16 × 3/8 = 6; 9/11 − 4/11 = 5/11; 7/8 ÷ 4 = 7/32; 8/11 + 1/11 = 9/11 | 4/11 + 6/11 = 10/11 |
| 130 | ÷ + − − × | 130 · 130 · 73 · 73 | 2,1 · 2,2 · 2,6 · 2,6 · 2,0 | 7/8 ÷ 3 = 7/24; 3/7 + 4/7 = 1; 5/14 − 1/14 = 2/7; 8/9 − 2/9 = 2/3; 3/7 × 11 = 4 5/7 | 2/5 ÷ 5 = 2/25 |
| 131 | − ÷ × + × | 131 · 131 · 74 · 74 | 2,7 · 2,5 · 2,2 · 2,5 · 3,3 | 4/15 − 1/15 = 1/5; 7/8 ÷ 6 = 7/48; 5/7 × 9 = 6 3/7; 5/11 + 6/11 = 1; 7/8 × 11 = 9 5/8 | 7/15 − 1/15 = 2/5 |
| 132 | + × − ÷ ÷ | 132 · 132 · 75 · 75 | 5,4 · 1,0 · 6,3 · 1,9 · 1,9 | 2/7 + 6/7 + 1/7 = 1 2/7; 1/3 × 2/3 = 2/9; 7/15 − 2/15 − 2/15 = 1/5; 3 ÷ 1/6 = 18; 8 ÷ 1/2 = 16 | 4/7 + 5/7 + 1/7 = 1 3/7 |
| 133 | + − ÷ + × | 133 · 133 · 75 · 75 | 6,2 · 6,4 · 1,8 · 7,6 · 1,2 | 5/12 + 5/12 + 7/12 = 1 5/12; 11/15 − 1/15 − 1/15 = 3/5; 4 ÷ 1/3 = 12; 11/12 + 7/12 + 11/12 = 2 5/12; 1/5 × 1/4 = 1/20 | 1/12 + 7/12 + 11/12 = 1 7/12 |
| 134 | × − + − ÷ | 134 · 134 · 76 · 76 | 1,2 · 2,6 · 2,7 · 2,8 · 2,2 | 1/3 × 5/6 = 5/18; 2/3 − 1/9 = 5/9; 7/10 + 1/5 = 9/10; 8/9 − 2/3 = 2/9; 5 ÷ 5/6 = 6 | 5/6 × 1/3 = 5/18 |
| 135 | × × − ÷ + | 135 · 135 · 77 · 77 | 1,3 · 1,4 · 2,9 · 2,4 · 3,6 | 3/5 × 1/5 = 3/25; 4/5 × 2/5 = 8/25; 5/8 − 1/2 = 1/8; 9 ÷ 3/5 = 15; 1/2 + 5/6 = 1 1/3 | 3/5 × 2/5 = 6/25 |
| 136 | ÷ + − ÷ × | 136 · 136 · 77 · 77 | 2,1 · 3,3 · 3,4 · 2,4 · 1,7 | 9 ÷ 1/3 = 27; 3/4 + 1/12 = 5/6; 2/3 − 5/12 = 1/4; 4 ÷ 3/4 = 5 1/3; 2/3 × 3/5 = 2/5 | 7 ÷ 1/4 = 28 |
| 137 | − + ÷ + × | 137 · 137 · 78 · 78 | 3,4 · 6,8 · 2,8 · 7,8 · 2,1 | 5/12 − 1/4 = 1/6; 1/2 + 1/6 + 5/6 = 1 1/2; 7 ÷ 2/3 = 10 1/2; 1/12 + 3/4 + 3/8 = 1 5/24; 3/5 × 5/6 = 1/2 | 5/6 − 1/12 = 3/4 |
| 138 | + ÷ − × − | 138 · 138 · 79 · 79 | 7,2 · 1,8 · 7,4 · 1,9 · 8,3 | 1/5 + 9/10 + 3/10 = 1 2/5; 1/7 ÷ 1/7 = 1; 5/12 − 1/8 − 1/12 = 5/24; 2/3 × 7/8 = 7/12; 5/6 − 5/9 − 1/12 = 7/36 | 1/6 + 3/4 + 1/2 = 1 5/12 |
| 139 | ÷ × − × + | 139 · 139 · 79 · 79 | 1,7 · 1,6 · 7,9 · 1,9 · 11,0 | 1/2 ÷ 1/2 = 1; 1/3 × 3/4 = 1/4; 8/9 − 1/6 − 1/6 = 5/9; 2/3 × 5/8 = 5/12; 5/6 + 5/8 + 1/6 = 1 5/8 | 1/4 ÷ 1/3 = 3/4 |
| 140 | ÷ × + − ÷ | 140 · 140 · 80 · 80 | 2,1 · 2,0 · 3,6 · 3,6 · 2,5 | 1/4 ÷ 2/3 = 3/8; 1/9 × 3/4 = 1/12; 1/7 + 1/3 = 10/21; 2/5 − 1/6 = 7/30; 3/7 ÷ 1/6 = 2 4/7 | 1/2 ÷ 4/5 = 5/8 |
| 141 | ÷ × + + − | 141 · 141 · 81 · 81 | 2,5 · 2,3 · 3,7 · 3,7 · 3,7 | 1/2 ÷ 7/8 = 4/7; 4/5 × 3/10 = 6/25; 1/4 + 2/7 = 15/28; 2/3 + 1/8 = 19/24; 3/4 − 2/7 = 13/28 | 4/5 ÷ 1/4 = 3 1/5 |
| 142 | − − ÷ × + | 142 · 142 · 81 · 81 | 3,7 · 3,7 · 2,6 · 2,5 · 8,5 | 1/3 − 2/7 = 1/21; 3/4 − 1/7 = 17/28; 1/7 ÷ 3/7 = 1/3; 3/8 × 6/7 = 9/28; 3/4 + 2/3 + 2/3 = 2 1/12 | 4/5 − 1/2 = 3/10 |
| 143 | × − ÷ + × | 143 · 143 · 82 · 82 | 2,6 · 7,1 · 3,2 · 8,9 · 3,8 | 4/5 × 7/10 = 14/25; 5/7 − 1/3 − 2/7 = 2/21; 3/8 ÷ 5/8 = 3/5; 1/2 + 4/5 + 1/2 = 1 4/5; 5/8 × 7/10 = 7/16 | 3/10 × 5/6 = 1/4 |
| 144 | + ÷ − ÷ × | 144 · 144 · 83 · 83 | 8,8 · 3,0 · 7,8 · 3,2 · 2,6 | 5/7 + 1/2 + 6/7 = 2 1/14; 1 2/3 ÷ 6 = 5/18; 7/8 − 2/3 − 1/8 = 1/12; 1 3/5 ÷ 5 = 8/25; 1/2 × 1 1/5 = 3/5 | 1/2 + 5/7 + 5/7 = 1 13/14 |
| 145 | + ÷ × − + | 145 · 145 · 83 · 83 | 4,1 · 2,9 · 2,3 · 5,5 · 6,2 | 1/10 + 1/10 + 3/5 = 4/5; 1 3/4 ÷ 3 = 7/12; 3 2/3 × 1/6 = 11/18; 1/2 − 1/6 − 1/6 = 1/6; 7/10 + 1/5 + 9/10 = 1 4/5 | 3/10 + 1/10 + 1/5 = 3/5 |
| 146 | − ÷ + × − | 146 · 146 · 84 · 84 | 5,5 · 3,4 · 6,8 · 2,9 · 10,0 | 3/4 − 3/8 − 1/4 = 1/8; 1 1/5 ÷ 1/2 = 2 2/5; 1/3 + 5/6 + 2/3 = 1 5/6; 1 1/4 × 3/5 = 3/4; 7/12 − 1/6 − 1/6 − 1/6 = 1/12 | 8/9 − 1/3 − 1/3 = 2/9 |
| 147 | ÷ − × × + | 147 · 147 · 85 · 85 | 3,5 · 9,7 · 3,1 · 3,3 · 11,1 | 3 5/6 ÷ 5 = 23/30; 5/6 − 1/4 − 1/4 − 1/6 = 1/6; 5 × 1 1/4 = 6 1/4; 1 3/4 × 3/5 = 1 1/20; 5/8 + 1/2 + 1/8 + 1/2 = 1 3/4 | 1 1/3 ÷ 6 = 2/9 |
| 148 | × − ÷ ÷ + | 148 · 148 · 85 · 85 | 2,9 · 10,9 · 3,8 · 4,0 · 12,0 | 1/4 × 3 1/5 = 4/5; 11/12 − 7/12 − 1/8 − 1/12 = 1/8; 3 1/2 ÷ 3/5 = 5 5/6; 1 1/2 ÷ 3/5 = 2 1/2; 7/12 + 1/8 + 1/12 + 3/4 = 1 13/24 | 1/2 × 3 5/6 = 1 11/12 |
| 149 | − + ÷ + × | 149 · 149 · 86 · 86 | 1,7 · 2,2 · 4,5 · 2,3 · 4,8 | 1 − 1/3 = 2/3; 3 + 1/3 = 3 1/3; 1 4/5 ÷ 3/4 = 2 2/5; 2 + 1/6 = 2 1/6; 4/5 × 3 5/6 = 3 1/15 | 1 − 1/4 = 3/4 |
| 150 | + − × − ÷ | 150 · 150 · 87 · 87 | 2,3 · 2,3 · 2,3 · 2,4 · 4,2 | 4 + 2/3 = 4 2/3; 5 − 1/3 = 4 2/3; 1/6 × 1/2 × 1/2 = 1/24; 4 − 1/6 = 3 5/6; 4 ÷ 1/2 ÷ 5 = 1 3/5 | 2 + 2/5 = 2 2/5 |
| 151 | × × ÷ + − | 151 · 151 · 87 · 87 | 1,8 · 2,2 · 3,8 · 2,6 · 2,6 | 1/2 × 2 × 1/2 = 1/2; 1/2 × 1/2 × 1/2 = 1/8; 4 ÷ 1/3 ÷ 2 = 6; 5 + 1/4 = 5 1/4; 5 − 1/4 = 4 3/4 | 3 × 1/3 × 3/5 = 3/5 |
| 152 | ÷ − + × ÷ | 152 · 152 · 88 · 88 | 4,1 · 4,4 · 5,1 · 3,1 · 6,6 | 1/4 ÷ 3 ÷ 3 = 1/36; 2 1/3 − 1 7/9 = 5/9; 2 3/5 + 1 7/10 = 4 3/10; 1/6 × 3/4 × 3 = 3/8; 8 ÷ 1/5 ÷ 4 ÷ 2 = 5 | 6 ÷ 3/5 ÷ 2 = 5 |
| 153 | + × + ÷ − | 153 · 153 · 89 · 89 | 5,3 · 5,0 · 5,5 · 7,2 · 9,9 | 1 3/5 + 2 7/10 = 4 3/10; 1/2 × 1/4 × 1/4 × 6 = 3/16; 1 3/10 + 2 1/5 = 3 1/2; 2 ÷ 1/4 ÷ 3 ÷ 5 = 8/15; 3 7/10 − 1 3/5 − 1 1/10 = 1 | 2 3/10 + 2 3/5 = 4 9/10 |
| 154 | × − + − ÷ | 154 · 154 · 89 · 89 | 4,8 · 10,0 · 10,3 · 10,3 · 7,7 | 1/2 × 1/3 × 5/6 × 4 = 5/9; 3 1/6 − 1 5/6 − 1 1/8 = 5/24; 2 1/4 + 3 1/4 + 2 7/8 = 8 3/8; 3 1/6 − 1 2/3 − 1 1/3 = 1/6; 5 ÷ 1/2 ÷ 3 ÷ 3 = 1 1/9 | 5/6 × 3/5 × 1/5 × 6 = 3/5 |
| 155 | × + ÷ − × | 155 · 155 · 90 · 90 | 5,9 · 10,6 · 8,2 · 10,8 · 8,9 | 3 × 3/4 × 1/3 × 1/5 = 3/20; 3 3/5 + 1 3/5 + 3 3/10 = 8 1/2; 4 ÷ 1/4 ÷ 5 ÷ 4 = 4/5; 3 2/5 − 1 9/10 − 1 3/10 = 1/5; 2/5 × 6 × 4 × 1/4 = 2 2/5 | 2/5 × 4 × 5 × 2/3 = 5 1/3 |

##### C−. Звичайні дроби: від’ємні

| Рівень | Дії (порядок у рівні) | Правила рівнів: + · − · × · ÷ | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- | --- |
| 156 | ÷ + × ÷ − | 156 · 156 · 91 · 91 | 2,3 · 2,3 · 1,6 · 2,5 · 2,6 | −1/2 ÷ 2 = −1/4; 2/7 + (−1/7) = 1/7; −3/7 × 2 = −6/7; −5/6 ÷ 2 = −5/12; 2/7 − 4/7 = −2/7 | −1/3 ÷ 2 = −1/6 |
| 157 | − × ÷ + + | 157 · 157 · 91 · 91 | 3,3 · 1,6 · 2,5 · 2,5 · 2,5 | −6/7 − (−5/7) = −1/7; −1/6 × 5 = −5/6; 1/5 ÷ (−3) = −1/15; −5/7 + 4/7 = −1/7; −8/9 + 1/9 = −7/9 | −8/9 − (−1/9) = −7/9 |
| 158 | ÷ − − + × | 158 · 158 · 92 · 92 | 3,0 · 3,7 · 3,8 · 3,8 · 4,2 | −2/3 ÷ 6 = −1/9; 8/9 − (−1/9) = 1; 2/9 − (−4/9) = 2/3; −1/8 + 5/8 = 1/2; −7/8 × 12 = −10 1/2 | −3/4 ÷ 3 = −1/4 |
| 159 | × × + ÷ − | 159 · 159 · 92 · 92 | 2,7 · 2,6 · 3,7 · 3,4 · 5,0 | 14 × (−5/7) = −10; −3/7 × 21 = −9; −5/8 + (−7/8) = −1 1/2; 5/7 ÷ (−5) = −1/7; −7/10 − (−9/10) = 1/5 | 2 × (−5/6) = −1 2/3 |
| 160 | × − ÷ ÷ + | 160 · 160 · 93 · 93 | 1,5 · 3,4 · 2,5 · 2,7 · 3,5 | −1/2 × (−1/3) = 1/6; 4/9 − 2/3 = −2/9; −1/4 ÷ (−3/5) = 5/12; −3/4 ÷ (−1/8) = 6; 9/10 + (−4/5) = 1/10 | −1/2 × (−1/2) = 1/4 |
| 161 | × + − ÷ + | 161 · 161 · 93 · 93 | 1,5 · 3,4 · 4,7 · 2,7 · 7,8 | −1/3 × (−1/2) = 1/6; −7/12 + 1/6 = −5/12; 8/9 − (−2/3) = 1 5/9; −1/8 ÷ (−1/3) = 3/8; 7/12 + (−1/4) + 1/8 = 11/24 | −1/2 × (−1/5) = 1/10 |
| 162 | + × − ÷ − | 162 · 162 · 94 · 94 | 7,5 · 2,3 · 8,8 · 4,0 · 9,5 | −11/12 + 3/4 + (−1/12) = −1/4; −3/4 × (−2/5) = 3/10; −5/6 − (−1/12) − 5/12 = −1 1/6; −6/7 ÷ (−3/4) = 1 1/7; 5/12 − (−1/4) − 7/8 = −5/24 | 3/5 + (−3/10) + (−4/5) = −1/2 |
| 163 | ÷ × × − + | 163 · 163 · 94 · 94 | 3,3 · 2,3 · 2,4 · 10,0 · 11,0 | −3/7 ÷ (−3/4) = 4/7; −2/3 × (−3/5) = 2/5; −5/6 × (−2/3) = 5/9; −1/12 − (−1/4) − 3/4 = −7/12; 5/8 + 7/12 + (−1/8) = 1 1/12 | −1/7 ÷ (−4/7) = 1/4 |
| 164 | + × ÷ ÷ − | 164 · 164 · 95 · 95 | 4,1 · 2,7 · 3,7 · 3,9 · 5,1 | 1/2 + (−1/3) = 1/6; −6 × (−1 1/2) = 9; −1 3/4 ÷ (−5) = 7/20; −2 1/3 ÷ (−2) = 1 1/6; 1/3 − (−1/8) = 11/24 | 2/3 + (−1/4) = 5/12 |
| 165 | × − + + ÷ | 165 · 165 · 95 · 95 | 2,5 · 4,3 · 5,1 · 4,4 · 3,9 | 1 1/2 × (−1/2) = −3/4; −1/3 − 4/7 = −19/21; 1/4 + (−2/7) = −1/28; −5/7 + (−1/4) = −27/28; −1 1/6 ÷ 6 = −7/36 | 1 1/2 × (−2) = −3 |
| 166 | ÷ − + × − | 166 · 166 · 96 · 96 | 4,7 · 8,8 · 8,4 · 4,7 · 9,7 | 2 1/6 ÷ (−1/2) = −4 1/3; −1/5 − 2/3 − (−2/3) = −1/5; 3/4 + (−2/3) + (−3/4) = −2/3; −6 × (−2 1/4) = 13 1/2; −6/7 − (−1/4) − 5/7 = −1 9/28 | 1 1/4 ÷ (−3/4) = −1 2/3 |
| 167 | × + − × ÷ | 167 · 167 · 96 · 96 | 3,9 · 8,9 · 10,3 · 4,5 · 6,2 | −4/5 × 1 1/6 = −14/15; 3/5 + 1/2 + (−1/2) = 3/5; −5/7 − 1/2 − (−5/7) = −1/2; −2 2/5 × 6 = −14 2/5; −3 1/6 ÷ 5/6 = −3 4/5 | −4/5 × 3 2/3 = −2 14/15 |
| 168 | ÷ − ÷ + × | 168 · 168 · 97 · 97 | 4,1 · 6,2 · 4,4 · 6,2 · 3,2 | 2 ÷ (−1/2) ÷ 2 = −2; 1 1/10 − (−1 4/5) = 2 9/10; −1/3 ÷ 2 ÷ 4 = −1/24; −2 1/2 + 2 7/8 = 3/8; −1/4 × 2 × 5/6 = −5/12 | 2 ÷ 1/2 ÷ (−4) = −1 |
| 169 | ÷ × + + − | 169 · 169 · 97 · 97 | 4,1 · 2,7 · 10,2 · 10,3 · 10,4 | 2 ÷ (−1/2) ÷ 4 = −1; −6 × (−1/6) × (−4/5) = −4/5; 2 1/3 + (−3 1/9) + (−2 1/3) = −3 1/9; 3 3/5 + (−1 4/5) + (−2 7/10) = −9/10; −2 3/8 − (−2 1/4) − 2 1/4 = −2 3/8 | −2 ÷ (−1/2) ÷ (−5) = −4/5 |
| 170 | + ÷ − × − | 170 · 170 · 98 · 98 | 10,5 · 8,4 · 10,9 · 8,2 · 11,0 | −3 1/10 + 2 4/5 + (−3 1/5) = −3 1/2; 3 ÷ 1/3 ÷ 5 ÷ (−3) = −3/5; 2 4/5 − 3 2/5 − (−1 7/10) = 1 1/10; 5 × 3 × 5/6 × (−1/6) = −2 1/12; −3 7/8 − 2 5/8 − 1 1/4 = −7 3/4 | −2 9/10 + 1 3/10 + 2 3/5 = 1 |

##### D. Різні типи разом

| Рівень | Дії (порядок у рівні) | Правила рівнів: + · − · × · ÷ | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- | --- |
| 171 | × × ÷ − + | 171 · 171 · 99 · 99 | 2,5 · 2,5 · 3,4 · 2,9 · 2,9 | 0,1 × 1/10 = 0,01; 1/5 × 0,1 = 0,02; 0,6 ÷ 1/5 = 3; 2,7 − 1/2 = 2,2; 5,3 + 2/5 = 5,7 | 2/5 × 0,1 = 0,04 |
| 172 | + ÷ ÷ × − | 172 · 172 · 99 · 99 | 2,9 · 2,4 · 3,4 · 3,0 · 2,9 | 2,1 + 1/2 = 2,6; 7/10 ÷ 0,1 = 7; 1,2 ÷ 1/5 = 6; 0,4 × 4/5 = 0,32; 5,5 − 2/5 = 5,1 | 3/10 + 1,3 = 1,6 |
| 173 | + − + ÷ × | 173 · 173 · 100 · 100 | 3,4 · 2,9 · 3,9 · 3,6 · 3,7 | 0,9 + 1/10 = 1; 5,5 − 1/5 = 5,3; 1/10 + 4,9 = 5; 4,5 ÷ 1/2 = 9; 0,2 × 3/4 = 0,15 | 9/10 + 0,7 = 1,6 |
| 174 | + − − ÷ × | 174 · 174 · 101 · 101 | 3,9 · 3,9 · 3,9 · 4,2 · 4,4 | 2,7 + 1/2 = 3,2; 3,3 − 7/10 = 2,6; 3,4 − 1/2 = 2,9; 2,2 ÷ 1/5 = 11; 1,5 × 9/10 = 1,35 | 1/2 + 4,8 = 5,3 |
| 175 | + × − ÷ × | 175 · 175 · 102 · 102 | 3,9 · 4,0 · 5,3 · 5,3 · 5,4 | 4/5 + 3,6 = 4,4; 1/4 × 0,6 = 0,15; 4,8 − 1/4 = 4,55; 1 1/2 ÷ 0,25 = 6; 1,2 × 3/4 = 0,9 | 3/5 + 4,5 = 5,1 |
| 176 | + − × ÷ ÷ | 176 · 176 · 102 · 102 | 3,5 · 3,5 · 4,2 · 5,3 · 5,3 | 0,02 + 24/25 = 0,98; 19/20 − 0,63 = 0,32; 7/10 × 1,5 = 1,05; 1 1/4 ÷ 0,25 = 5; 3 3/5 ÷ 1,2 = 3 | 0,03 + 11/20 = 0,58 |
| 177 | × + + − ÷ | 177 · 177 · 103 · 103 | 4,6 · 4,7 · 5,3 · 5,7 · 7,0 | 1/2 × 0,75 = 0,375; 7/20 + 3,5 = 3,85; 13/25 + 1,91 = 2,43; 1,7 − 9/20 = 1,25; 0,875 ÷ 1/8 = 7 | 0,5 × 3/4 = 0,375 |
| 178 | ÷ − × + − | 178 · 178 · 104 · 104 | 4,3 · 5,7 · 4,3 · 5,7 · 6,7 | 0,6 ÷ 1/10 ÷ 2 = 3; 3,9 − 13/20 = 3,25; 2 × 1/5 × 0,8 = 0,32; 9/20 + 3,8 = 4,25; 3,19 − 1/8 = 3,065 | 4/5 ÷ 0,1 ÷ 2 = 4 |
| 179 | ÷ × − + × | 179 · 179 · 105 · 105 | 5,5 · 4,8 · 7,7 · 7,2 · 5,7 | 0,7 ÷ 1/10 ÷ 2 = 3,5; 2 × 2,5 × 3/10 = 1,5; 2,6 − 3/8 = 2,225; 7/8 + 0,74 = 1,615; 0,6 × 4 × 3/5 = 1,44 | 5,4 ÷ 3/5 ÷ 3 = 3 |
| 180 | ÷ ÷ + × − | 180 · 180 · 105 · 105 | 5,4 · 5,5 · 6,9 · 5,3 · 7,1 | 1,6 ÷ 2/5 ÷ 2 = 2; 1,5 ÷ 1/2 ÷ 3 = 1; 0,2 + 9 + 13/20 = 9,85; 4 × 3/5 × 0,4 = 0,96; 8 − 2,8 − 3/5 = 4,6 | 2,4 ÷ 2/5 ÷ 2 = 3 |
| 181 | × ÷ + − + | 181 · 181 · 106 · 106 | 5,3 · 5,9 · 7,6 · 8,2 · 8,2 | 1,5 × 4 × 1/2 = 3; 4/5 ÷ 0,4 ÷ 4 = 0,5; 3/20 + 3 + 0,3 = 3,45; 7,74 − 5 − 2/25 = 2,66; 4,47 + 1 + 4/5 = 6,27 | 6 × 0,5 × 1/4 = 0,75 |
| 182 | − ÷ − + × | 182 · 182 · 107 · 107 | 8,2 · 6,7 · 8,9 · 8,9 · 7,0 | 8,44 − 6 − 1/20 = 2,39; 4,2 ÷ 3/5 ÷ 2 = 3,5; 9 − 4,1 − 9/20 = 4,45; 7,6 + 1/25 + 9 = 16,64; 0,4 × 2 × 1/8 = 0,1 | 9,16 − 4 − 3/10 = 4,86 |
| 183 | − × × + ÷ | 183 · 183 · 108 · 108 | 9,2 · 6,9 · 7,4 · 9,9 · 8,0 | 2 − 0,62 − 7/20 = 1,03; 0,4 × 1/8 × 6 = 0,3; 1/2 × 0,25 × 2 = 0,25; 6 + 13/20 + 3,9 = 10,55; 1,5 ÷ 3/10 ÷ 4 = 1,25 | 8 − 5,13 − 4/25 = 2,71 |
| 184 | − × ÷ + ÷ | 184 · 184 · 108 · 108 | 7,2 · 6,7 · 7,3 · 9,6 · 8,0 | 9 − 4 − 1,5 − 1/5 = 3,3; 2,5 × 2 × 3/4 = 3,75; 22 1/2 ÷ 2,5 ÷ 3 = 3; 3,3 + 9/10 + 5 + 7 = 16,2; 2,8 ÷ 2/5 ÷ 4 = 1,75 | 4 − 1 − 1/2 − 0,2 = 2,3 |
| 185 | + × + ÷ − | 185 · 185 · 109 · 109 | 9,6 · 5,7 · 10,3 · 7,5 · 10,7 | 4 + 4,5 + 1/5 + 2,09 = 10,79; 1/2 × 0,4 × 0,1 × 5 = 0,1; 4 + 4 + 2,5 + 17/20 = 11,35; 3 3/5 ÷ 0,6 ÷ 2 ÷ 3 = 1; 9,78 − 4 − 3,86 − 1/2 = 1,42 | 2/5 + 4 + 4 + 5,7 = 14,1 |
| 186 | + ÷ × − − | 186 · 186 · 110 · 110 | 10,7 · 7,5 · 7,1 · 11,1 · 11,3 | 3/4 + 13/20 + 6,4 + 2 = 9,8; 4 4/5 ÷ 0,6 ÷ 4 ÷ 2 = 1; 1/2 × 0,2 × 1/2 × 6 = 0,3; 8,75 − 4 − 18/25 − 0,6 = 3,43; 9,1 − 4 − 9/10 − 0,44 = 3,76 | 5 + 0,81 + 3,36 + 3/10 = 9,47 |
| 187 | + − × × ÷ | 187 · 187 · 111 · 111 | 11,2 · 11,4 · 7,7 · 8,0 · 8,4 | 4/5 + 7 + 4,03 + 8 = 19,83; 6,47 − 5 − 3/4 − 13/25 = 0,2; 2/5 × 5 × 2,5 × 2/5 = 2; 0,2 × 3 × 7/10 × 1/10 = 0,042; 7 1/5 ÷ 0,6 ÷ 2 ÷ 2 = 3 | 4 + 1/10 + 7,12 + 8 = 19,22 |
| 188 | − ÷ + × ÷ | 188 · 188 · 111 · 111 | 8,3 · 7,8 · 10,7 · 8,0 · 8,3 | 8 − 1 − 1 − 3/5 − 0,3 = 5,1; 1,8 ÷ 3/10 ÷ 3 ÷ 4 = 0,5; 9 + 1 + 1/2 + 2,4 + 4 = 16,9; 2/5 × 1,5 × 1/2 × 2 = 0,6; 4,8 ÷ 2/5 ÷ 2 ÷ 3 = 2 | 9 − 4 − 2 − 1,1 − 1/2 = 1,4 |
| 189 | + ÷ − + × | 189 · 189 · 112 · 112 | 11,6 · 8,3 · 11,9 · 12,2 · 8,5 | 4/5 + 1/2 + 1 + 5 + 10,5 = 17,8; 4 4/5 ÷ 0,4 ÷ 3 ÷ 2 = 2; 12,2 − 4,1 − 3 − 1 − 7/10 = 3,4; 2 + 9 + 3,7 + 12 + 2/5 = 27,1; 6 × 1/4 × 0,1 × 0,2 = 0,03 | 3 + 0,2 + 1/2 + 3/5 + 12,6 = 16,9 |
| 190 | × − ÷ − + | 190 · 190 · 113 · 113 | 8,2 · 12,6 · 8,9 · 12,9 · 13,0 | 2/5 × 0,2 × 1,2 × 2 = 0,192; 12,4 − 6 − 5 − 1/2 − 1/2 = 0,4; 0,4 ÷ 1/5 ÷ 4 ÷ 2 = 0,25; 10 − 7 − 1 − 0,48 − 1/5 = 1,32; 1/2 + 6,2 + 4/5 + 1/2 + 5 = 13 | 5 × 1/2 × 0,2 × 7/10 = 0,35 |

##### D−. Різні типи: від’ємні

| Рівень | Дії (порядок у рівні) | Правила рівнів: + · − · × · ÷ | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- | --- |
| 191 | × − + ÷ × | 191 · 191 · 114 · 114 | 3,1 · 3,2 · 3,5 · 6,1 · 5,5 | 1/10 × (−0,1) = −0,01; 0,3 − 7/10 = −0,4; 1,8 + (−7/10) = 1,1; 3/10 ÷ 0,1 ÷ (−2) = −1,5; 3 × (−3/5) × (−0,1) = 0,18 | 1/5 × (−0,2) = −0,04 |
| 192 | − × ÷ ÷ + | 192 · 192 · 114 · 114 | 4,3 · 3,2 · 6,0 · 6,1 · 3,5 | −4,3 − (−1/5) = −4,1; −0,1 × 3/5 = −0,06; 3 3/5 ÷ (−0,4) ÷ 3 = −3; 2 2/5 ÷ 0,6 ÷ (−2) = −2; −5,9 + 1/5 = −5,7 | −4,9 − (−1/2) = −4,4 |
| 193 | + ÷ × − + | 193 · 193 · 115 · 115 | 3,5 · 6,1 · 5,4 · 8,4 · 8,1 | −3,9 + 1/10 = −3,8; 1/2 ÷ 0,1 ÷ (−2) = −2,5; −2 × 0,6 × (−3/10) = 0,36; 0,6 − (−4/5) − 4,2 = −2,8; 1/2 + (−4,4) + (−1,8) = −5,7 | −2,9 + 1/2 = −2,4 |
| 194 | − × − + ÷ | 194 · 194 · 115 · 115 | 8,3 · 5,3 · 8,7 · 8,5 · 7,1 | 3,1 − 1/2 − (−1/10) = 2,7; 2 × (−3/5) × 0,1 = −0,12; −2,2 − (−3,9) − (−1/2) = 2,2; 3/4 + (−1/2) + 4,6 = 4,85; 3/5 ÷ (−0,2) ÷ 2 = −1,5 | −1/4 − 0,2 − 1/4 = −0,7 |
| 195 | × + − × ÷ | 195 · 195 · 116 · 116 | 5,4 · 9,3 · 9,7 · 4,4 · 7,3 | −4 × (−1/2) × (−1,2) = −2,4; 1/2 + (−5,1) + (−9/10) = −5,5; −9/10 − (−2,8) − (−2,9) = 4,8; −0,25 × (−2/5) = 0,1; 2,5 ÷ (−1/2) ÷ 2 = −2,5 | 5 × (−4/5) × (−0,8) = 3,2 |
| 196 | ÷ + − × ÷ | 196 · 196 · 116 · 116 | 4,2 · 6,7 · 7,8 · 4,3 · 4,4 | 1,4 ÷ (−7/10) = −2; 7/10 + 2,9 + (−3) = 0,6; −4,48 − 3/10 − 2 = −6,78; −0,8 × (−9/10) = 0,72; −8,1 ÷ (−9/10) = 9 | 5,6 ÷ (−7/10) = −8 |
| 197 | × + − + ÷ | 197 · 197 · 117 · 117 | 4,1 · 9,9 · 10,2 · 10,5 · 7,5 | −3/4 × (−0,1) = 0,075; −1/5 + (−9) + 1 + (−7,8) = −16; −7 − 6,2 − 1/2 − 6 = −19,7; −3/5 + 3,9 + (−2) + (−6) = −4,7; 4,2 ÷ 7/10 ÷ (−4) = −1,5 | −1/5 × (−0,25) = 0,05 |
| 198 | × + − − ÷ | 198 · 198 · 117 · 117 | 6,4 · 10,6 · 10,8 · 11,2 · 5,9 | −5 × (−1/2) × 0,8 = 2; 1/10 + (−7,5) + 2 + (−6,8) = −12,2; −9 − 3 − 1/4 − 2,71 = −14,96; −2/5 − 1/10 − 3 − (−6,95) = 3,45; −1/2 ÷ (−0,25) = 2 | 1,2 × (−2) × 1/2 = −1,2 |
| 199 | − × ÷ × + | 199 · 199 · 118 · 118 | 11,1 · 5,5 · 5,9 · 6,1 · 12,7 | 4/5 − 6,4 − (−3) − 4,7 = −7,3; −4/5 × (−0,75) = 0,6; −10 1/2 ÷ (−1,5) = 7; −0,5 × (−1/8) = 0,0625; 2 + 1,8 + 4 + 1/4 + (−4) = 4,05 | 1/2 − (−3) − (−3,6) − 4,8 = 2,3 |
| 200 | + × ÷ − ÷ | 200 · 200 · 118 · 118 | 12,5 · 5,0 · 5,9 · 12,8 · 6,2 | 1 + (−4/5) + (−2,9) + (−3,3) + (−3,2) = −9,2; −1,5 × (−9/10) = 1,35; −3 3/4 ÷ (−0,75) = 5; 3 − (−7) − 5 − (−7/10) − (−4,1) = 9,8; −1,75 ÷ (−1/4) = 7 | −9 + 6 + 7,43 + (−4,49) + (−7/10) = −0,76 |

##### E. Вирази: порядок дій і дужки


###### E1. + і − в одному прикладі (рівні 201–203)

три-чотири числа, результат ніколи не нижче нуля. Категорія: `expr-addsub`.

Складність блоку: 2,5–7,0 (середня 4,0).

| Рівень | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- |
| 201 | 2,5 · 2,5 · 2,5 · 2,5 · 3,5 | 10 + 63 − 60 = 13; 19 + 30 − 26 = 23; 25 − 2 + 33 = 56; 28 − 3 + 34 = 59; 10 + 27 − 28 = 9 | 24 + 5 − 15 = 14 |
| 202 | 4,9 · 4,9 · 3,5 · 3,5 · 3,5 | 29 + 15 − 30 + 10 = 24; 7 + 49 − 45 + 34 = 45; 23 − 20 + 28 = 31; 31 − 24 + 22 = 29; 57 − 22 + 35 = 70 | 10 + 26 − 32 + 38 = 42 |
| 203 | 5,9 · 4,5 · 4,5 · 5,0 · 7,0 | 52 + 65 − 6 + 77 = 188; 5 + 27 − 4 = 28; 35 − 28 + 73 = 80; 63 + 64 − 47 = 80; 79 + 49 − 49 = 79 | 15 + 42 − 9 + 22 = 70 |

###### E2. Порядок дій: множення раніше за + і − (рівні 204–207)

2 + 3 × 4; множник росте від 4 до 9. Категорія: `expr-order`.

Складність блоку: 2,0–4,4 (середня 3,2).

| Рівень | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- |
| 204 | 2,0 · 2,6 · 2,7 · 2,7 · 2,8 | 2 + 2 × 2 = 6; 5 × 2 + 3 = 13; 10 + 3 × 4 = 22; 14 − 4 × 3 = 2; 4 × 6 + 11 = 35 | 5 + 2 × 2 = 9 |
| 205 | 2,7 · 2,7 · 2,7 · 2,8 · 3,1 | 4 × 3 + 4 = 16; 18 − 2 × 8 = 2; 46 − 3 × 5 = 31; 44 − 4 × 5 = 24; 3 × 2 + 8 = 14 | 6 × 2 + 36 = 48 |
| 206 | 2,8 · 3,1 · 3,6 · 3,6 · 3,6 | 25 − 6 × 4 = 1; 2 × 4 + 6 = 14; 10 − 2 × 4 = 2; 22 − 4 × 2 = 14; 49 + 3 × 2 = 55 | 35 − 4 × 6 = 11 |
| 207 | 3,2 · 3,8 · 4,0 · 4,1 · 4,4 | 6 × 7 + 2 = 44; 9 × 9 − 41 = 40; 6 × 5 − 27 = 3; 6 × 6 − 17 = 19; 9 × 6 + 37 = 91 | 6 × 7 + 35 = 77 |

###### E3. Порядок дій: ділення раніше за + і − (рівні 208–211)

20 − 12 ÷ 3; ділення націло. Категорія: `expr-order`.

Складність блоку: 2,8–5,6 (середня 4,0).

| Рівень | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- |
| 208 | 3,7 · 3,2 · 3,6 · 3,6 · 3,6 | 3 + 2 × 2 ÷ 2 = 5; 4 − 6 ÷ 3 = 2; 4 ÷ 2 + 22 = 24; 25 + 6 ÷ 2 = 28; 6 ÷ 2 + 25 = 28 | 2 + 2 × 3 ÷ 2 = 5 |
| 209 | 4,4 · 3,6 · 3,6 · 3,7 · 3,7 | 21 + 3 × 3 ÷ 3 = 24; 35 + 4 ÷ 2 = 37; 36 − 8 ÷ 2 = 32; 6 ÷ 3 + 25 = 27; 6 ÷ 3 + 41 = 43 | 33 + 6 × 2 ÷ 3 = 37 |
| 210 | 3,7 · 2,8 · 3,7 · 5,4 · 5,6 | 16 + 6 ÷ 3 = 18; 5 × 8 ÷ 5 = 8; 34 − 6 ÷ 3 = 32; 16 + 6 × 2 ÷ 2 = 22; 30 + 6 × 7 ÷ 2 = 51 | 45 + 8 ÷ 4 = 47 |
| 211 | 3,7 · 4,6 · 4,6 · 4,6 · 4,7 | 9 ÷ 3 + 26 = 29; 4 ÷ 2 + 38 = 40; 27 + 6 ÷ 2 = 30; 46 + 8 ÷ 2 = 50; 50 − 8 ÷ 4 = 48 | 9 ÷ 3 + 15 = 18 |

###### E4. Дужки змінюють порядок: множення (рівні 212–216)

(2 + 3) × 4 замість 2 + 3 × 4; без дужок вийшло б інше число. Категорія: `expr-brackets`.

Складність блоку: 2,8–6,7 (середня 4,5).

| Рівень | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- |
| 212 | 2,8 · 3,7 · 5,4 · 4,0 · 3,3 | (2 + 4) × 2 = 12; (8 + 2) × 4 = 40; (4 + 10) × 2 − 2 = 26; 3 × (10 + 11) = 63; 3 × (16 − 11) = 15 | (2 + 4) × 3 = 18 |
| 213 | 2,8 · 5,8 · 3,5 · 4,3 · 6,5 | (9 − 2) × 2 = 14; (5 + 6) × 3 − 10 = 23; 9 × (14 − 11) = 27; 3 × (17 + 20) = 111; (10 + 7) × 2 − 6 = 28 | (8 − 3) × 3 = 15 |
| 214 | 3,9 · 4,3 · 4,5 · 4,3 · 4,6 | 3 × (15 − 4) = 33; (3 + 12) × 5 = 75; 2 × (7 + 9) = 32; 2 × (10 − 3) = 14; (6 + 8) × 4 = 56 | 2 × (14 − 2) = 24 |
| 215 | 4,4 · 6,7 · 4,4 · 4,6 · 4,6 | (6 + 5) × 3 = 33; (13 + 7) × 4 − 2 = 78; (10 − 5) × 4 = 20; 9 × (9 + 21) = 270; 5 × (13 − 7) = 30 | (2 + 9) × 4 = 44 |
| 216 | 4,6 · 4,5 · 4,6 · 4,9 · 5,9 | (8 + 5) × 4 = 52; (10 − 2) × 3 = 24; (18 − 2) × 7 = 112; (21 − 12) × 6 = 54; 8 × (17 + 9) = 208 | (20 + 19) × 4 = 156 |

###### E5. Дужки й ділення: діли на суму, ділиш суму (рівні 217–221)

(8 + 4) ÷ 3; 24 ÷ (2 + 4); 36 ÷ (9 − 5); дужки обов’язково міняють відповідь. Категорія: `expr-brackets-div`.

Складність блоку: 3,7–7,6 (середня 5,5).

| Рівень | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- |
| 217 | 4,6 · 3,7 · 3,9 · 5,7 · 4,4 | (3 + 5) ÷ 2 + 4 = 8; 8 ÷ (6 − 4) = 4; 18 ÷ (9 − 3) = 3; (8 + 8) ÷ 4 + 5 = 9; (7 + 11) ÷ 6 = 3 | (4 + 2) ÷ 2 + 2 = 5 |
| 218 | 4,3 · 4,3 · 5,0 · 4,4 · 5,0 | (11 + 10) ÷ 3 = 7; (18 − 2) ÷ 4 = 4; 98 ÷ (4 + 3) = 14; (18 − 6) ÷ 6 = 2; 22 ÷ (19 − 17) = 11 | (20 + 4) ÷ 3 = 8 |
| 219 | 4,6 · 6,1 · 5,0 · 6,1 · 7,4 | 108 ÷ (9 − 6) = 36; 39 ÷ (3 + 10) = 3; 90 ÷ (17 − 15) = 45; 68 ÷ (14 + 3) = 4; 7 × 6 ÷ (10 + 4) = 3 | 51 ÷ (8 − 5) = 17 |
| 220 | 5,1 · 6,1 · 5,4 · 5,4 · 7,3 | 105 ÷ (19 − 16) = 35; 76 ÷ (20 + 18) = 2; (14 + 16) ÷ 3 = 10; (18 + 18) ÷ 6 = 6; (9 + 16) ÷ 5 + 8 = 13 | 108 ÷ (14 − 11) = 36 |
| 221 | 7,6 · 5,3 · 7,1 · 7,1 · 7,1 | 4 × 6 ÷ (3 + 9) = 2; (13 − 7) ÷ 3 = 2; 48 ÷ (8 + 16) = 2; 72 ÷ (5 + 19) = 3; 96 ÷ (17 + 7) = 4 | 7 × 8 ÷ (22 + 6) = 2 |

###### E6. Чотири числа з дужками (рівні 222–226)

(2 + 3) × (6 − 4), 2 × (3 + 4) − 5. Категорія: `expr-four`.

Складність блоку: 4,4–10,3 (середня 6,6).

| Рівень | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- |
| 222 | 4,4 · 4,4 · 5,6 · 5,8 · 6,1 | 4 × (5 + 2) − 6 = 22; (5 + 4) × 3 − 2 = 25; (5 + 11) × 3 − 6 = 42; (19 + 10) × 3 − 23 = 64; (7 + 21) × (13 − 11) = 56 | 5 × (2 + 3) − 20 = 5 |
| 223 | 6,4 · 4,6 · 6,3 · 6,4 · 6,5 | (3 + 6) ÷ 3 + 3 × 3 = 12; (8 − 5) × 3 + 4 = 13; (10 + 12) × 2 − 26 = 18; (2 + 13) × 2 − 12 = 18; (2 + 20) × 4 − 19 = 69 | (6 + 3) ÷ 3 + 3 × 3 = 12 |
| 224 | 6,0 · 6,5 · 6,4 · 6,7 · 6,8 | 7 × (5 + 4) − 19 = 44; (4 + 4) × (28 − 10) = 144; 4 × 3 + (18 − 4) × 5 = 82; 2 × 4 + (10 − 8) × 2 = 12; (5 + 7) × 2 − 8 = 16 | 8 × (3 + 8) − 21 = 67 |
| 225 | 6,6 · 7,4 · 7,0 · 6,5 · 7,5 | 7 × 4 + (17 − 3) × 5 = 98; (9 + 9) ÷ 3 + 3 × 3 = 15; (4 + 9) × 4 − 7 = 45; (15 − 2) × 5 + 17 = 82; (19 + 20) × 4 − 19 = 137 | 5 × 5 + (10 − 3) × 2 = 39 |
| 226 | 7,2 · 8,0 · 8,4 · 8,2 · 10,3 | 2 × 7 + (15 − 3) × 4 = 62; (15 + 9) × (10 − 8) = 48; (20 + 28) ÷ 2 + 4 × 7 = 52; 4 × (23 + 2) − 12 = 88; 7 × 7 + (22 − 6) × 6 = 145 | 7 × 5 + (13 − 8) × 8 = 75 |

###### E7. Дужки в дужках (рівні 227–231)

рахуй від внутрішніх: ((2 + 3) × 4 − 5) ÷ 5. Категорія: `expr-nested`.

Складність блоку: 5,8–10,8 (середня 8,3).

| Рівень | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- |
| 227 | 5,9 · 7,7 · 8,6 · 7,9 · 9,0 | ((2 + 4) ÷ 2 + 2) × 2 = 10; ((3 + 11) × 2 − 4) ÷ 3 = 8; ((6 + 7) × 4 − 12) ÷ 4 = 10; (11 + (11 − 9) × 2) ÷ 3 = 5; ((30 + 8) × 4 − 32) ÷ 4 = 30 | ((4 + 4) ÷ 4 + 3) × 3 = 15 |
| 228 | 8,1 · 7,7 · 9,1 · 8,9 · 9,0 | ((10 + 4) ÷ 2 + 4) × 2 = 22; (14 + (9 − 4) × 6) ÷ 4 = 11; ((21 + 26) × 2 − 4) ÷ 6 = 15; ((17 + 3) ÷ 4 + 12) × 2 = 34; ((5 + 19) ÷ 3 + 12) × 4 = 80 | ((4 + 11) ÷ 3 + 6) × 2 = 22 |
| 229 | 5,8 · 5,8 · 5,9 · 10,0 · 10,6 | 2 × (12 − (2 + 4)) = 12; 5 × (15 − (3 + 9)) = 15; 3 × (13 − (5 + 2)) = 18; ((5 + 13) × 3 − 6) ÷ 4 = 12; ((23 + 13) × 8 − 16) ÷ 8 = 34 | 2 × (16 − (2 + 8)) = 12 |
| 230 | 6,0 · 6,1 · 9,5 · 9,8 · 9,9 | 4 × (11 − (3 + 2)) = 24; 5 × (17 − (3 + 8)) = 30; (3 + (32 − 29) × 9) ÷ 3 = 10; (7 + (17 − 4) × 5) ÷ 4 = 18; ((21 + 24) ÷ 5 + 17) × 9 = 234 | 4 × (14 − (3 + 5)) = 24 |
| 231 | 9,4 · 10,8 · 10,0 · 7,2 · 8,1 | ((2 + 28) ÷ 5 + 7) × 4 = 52; ((28 + 2) × 8 − 8) ÷ 4 = 58; ((18 + 36) ÷ 6 + 28) × 2 = 74; 3 × (32 − (4 + 12)) = 48; 7 × (32 − (7 + 16)) = 63 | ((14 + 13) ÷ 3 + 9) × 9 = 162 |

###### E8. Дужки з десятковими й дробами (рівні 232–235)

(0,5 + 1,5) × 4; (1/2 + 1/4) × 2. Категорія: `expr-types`.

Складність блоку: 3,5–10,7 (середня 6,5).

| Рівень | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- |
| 232 | 3,5 · 4,1 · 4,5 · 5,6 · 5,9 | (0,6 + 0,2) × 2 = 1,6; (2/5 + 1/5) × 4 = 2 2/5; (0,5 − 0,4) ÷ 2 = 0,05; 5 × (2/3 + 2/3) = 6 2/3; (0,4 + 2,5) ÷ 0,5 = 5,8 | (0,4 + 0,2) × 2 = 1,2 |
| 233 | 5,4 · 5,9 · 5,0 · 6,6 · 7,0 | (1,5 + 2,5) ÷ 2 = 2; 1/3 × (3/4 + 1/2) = 5/12; (1,2 + 0,4) × 4 = 6,4; (3/4 + 1/2) × 5 = 6 1/4; (0,2 + 0,25) ÷ 0,2 = 2,25 | (0,4 + 0,8) ÷ 3 = 0,4 |
| 234 | 6,2 · 7,6 · 5,6 · 7,1 · 7,2 | (0,25 − 0,1) ÷ 0,2 = 0,75; (1/3 + 1/4) ÷ 1/3 = 1 3/4; (0,5 + 0,25) × 2 = 1,5; (3/4 − 3/5) ÷ 1/2 = 3/10; 3 × (0,75 + 1,2) = 5,85 | (0,8 − 0,1) ÷ 4 = 0,175 |
| 235 | 6,9 · 8,3 · 7,7 · 9,5 · 10,7 | 1,5 × (0,5 + 1,2) = 2,55; (1/2 + 2/3) × 4 = 4 2/3; 6 × (0,75 + 0,5) = 7,5; 5 × (4/5 + 1/3) = 5 2/3; (1,5 − 0,75) ÷ 4 = 0,1875 | 0,25 × (0,6 + 0,5) = 0,275 |

###### E9. Дужки з від’ємними числами (рівні 236–240)

(−2 + 5) × 3; 6 ÷ (−2 + 5). Категорія: `expr-neg`.

Складність блоку: 3,7–8,7 (середня 5,6).

| Рівень | Бали (5 нових) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- |
| 236 | 4,7 · 4,3 · 3,8 · 4,8 · 3,7 | (4 − 6) × (8 + (−9)) = 2; (−8 − (−4)) ÷ 2 = −2; 22 ÷ (16 + (−17)) = −22; (10 − (−6)) ÷ (−2) = −8; (13 + (−14)) × 2 = −2 | (−8 − (−7)) × (−5 + 2) = 3 |
| 237 | 3,8 · 4,3 · 3,8 · 6,7 · 6,8 | 48 ÷ (−13 + 12) = −48; −10 ÷ (6 + (−8)) = 5; −5 × (12 + (−14)) = 10; (−5 − 4) × (8 + 3) = −99; (−10 − (−6)) × (4 + 5) = −36 | −65 ÷ (13 + (−14)) = 65 |
| 238 | 4,5 · 5,0 · 5,0 · 4,8 · 7,3 | −20 ÷ (6 + (−8)) = 10; (2 − 17) ÷ (−5) = 3; −60 ÷ (15 + (−17)) = 30; (7 + (−12)) × (−2) = 10; (14 − 19) × (12 + (−4)) = −40 | −35 ÷ (2 + 3) = −7 |
| 239 | 4,7 · 7,2 · 7,5 · 5,6 · 6,0 | (13 + 10) × (−4) = −92; (7 − 3) × (−9 + (−13)) = −88; (19 − 20) × (−13 + (−3)) = 16; (−10 − 12) ÷ 2 = −11; −42 ÷ (−7 + 13) = −7 | (4 + 13) × (−2) = −34 |
| 240 | 7,8 · 5,9 · 6,1 · 8,7 · 7,2 | (10 − (−4)) × (−12 + 7) = −70; 35 ÷ (12 + (−7)) = 7; 63 ÷ (4 + (−13)) = −7; (−13 − (−6)) × (8 + (−17)) = 63; −48 ÷ (−8 + (−4)) = 4 | (−18 − 13) × (13 + (−19)) = 186 |

#### Вступи (`introFor(step)`)

Показуються, коли шлях доходить до нового виду завдань.

| Рівень | uk | en | pl |
| --- | --- | --- | --- |
| 1 | Тепер усі чотири дії вперемішку: дивись на знак і не поспішай. | Now all four operations are mixed together: look at the sign and take your time. | Teraz wszystkie cztery działania razem: patrz na znak i nie śpiesz się. |
| 51 | Від’ємні числа їздять у ліфті з усіма діями: вгору, вниз, групами й порівну. | Negative numbers ride the elevator with every operation: up, down, in groups and shared equally. | Liczby ujemne jeżdżą windą ze wszystkimi działaniami: w górę, w dół, grupami i po równo. |
| 81 | Числа з комою в усіх чотирьох діях. Дивись, де стоїть кома. | Decimals in all four operations. Watch where the point goes. | Liczby z przecinkiem we wszystkich czterech działaniach. Patrz, gdzie stoi przecinek. |
| 126 | Дроби в усіх чотирьох діях: додати, відняти, помножити й поділити. | Fractions in all four operations: add, subtract, multiply and divide. | Ułamki we wszystkich czterech działaniach: dodawanie, odejmowanie, mnożenie i dzielenie. |
| 171 | Числа різного вигляду в усіх діях: з комою, дроби й цілі. | Numbers of different forms in every operation: decimals, fractions and wholes. | Liczby w różnej postaci we wszystkich działaniach: z przecinkiem, ułamki i całkowite. |
| 201 | Тепер у одному прикладі кілька дій. | Now one problem has several operations. | Teraz w jednym przykładzie jest kilka działań. |
| 204 | Спершу множимо й ділимо, потім додаємо й віднімаємо: 2 + 3 × 4 = 14. | First multiply and divide, then add and subtract: 2 + 3 × 4 = 14. | Najpierw mnożymy i dzielimy, potem dodajemy i odejmujemy: 2 + 3 × 4 = 14. |
| 212 | Дужки йдуть першими: (2 + 3) × 4 = 20. | Brackets come first: (2 + 3) × 4 = 20. | Nawiasy są pierwsze: (2 + 3) × 4 = 20. |
| 217 | Ділити можна й на суму в дужках: спершу порахуй дужки, потім ділення. | You can divide by a sum in brackets too: work out the brackets first, then divide. | Można też dzielić przez sumę w nawiasie: najpierw policz nawias, potem dziel. |
| 227 | Дужки в дужках: рахуй від найвнутрішніх до зовнішніх. | Brackets inside brackets: work from the innermost to the outermost. | Nawiasy w nawiasach: licz od najbardziej wewnętrznych do zewnętrznych. |
| 232 | Дужки бувають і з числами з комою та дробами. | Brackets work with decimals and fractions too. | Nawiasy są też przy liczbach z przecinkiem i ułamkach. |
| 236 | І від’ємні числа бувають у дужках: рахуй дужки, потім решту. | Negative numbers can be inside brackets too: work out the brackets, then the rest. | Liczby ujemne też bywają w nawiasach: policz nawias, potem resztę. |

#### Категорії

- `mix-int`, `mix-neg-int`, `mix-dec`, `mix-dec-neg`, `mix-frac`, `mix-frac-neg`, `mix-types`, `mix-types-neg` — групи A…D (до них додається мітка дії: `op-add`, `op-sub`, `op-mul`, `op-div`)
- `expr-addsub`, `expr-order`, `expr-brackets`, `expr-brackets-div`, `expr-four`, `expr-nested`, `expr-types`, `expr-neg` — група E (вирази, у тому числі з дужками)

#### Формат завдання

Як у решти ігор, плюс поле `op` (`add` / `sub` / `mul` / `div`) і `from` — рівень гри, за чиїми правилами завдання зроблено; у групі E замість `op` поле `form` (форма виразу).

```json
[
  {"id":"T0801","key":"mixed:0,1+0,1","level":81,"role":"new","op":"add","from":"add:81","expr":"0,1 + 0,1","answer":"0,2"},
  {"id":"T2001","key":"mixed:10+63−60","level":201,"role":"new","form":"n + n - n","expr":"10 + 63 − 60","answer":"13"}
]
```

Це справжні завдання з таблиць нижче.

У завданнях групи E серед хибних варіантів обов’язкова «пастка порядку» (відповідь, що вийде, якщо рахувати зліва направо), а в завданнях з дужками ще й «пастка дужок» (відповідь без дужок): кожна пара дужок підібрана так, що без неї вийшло б інше число. Перед першим
завданням нового правила показується **урок** (`lesson`: порядок дій, дужки) — він лишається без змін.

#### Що перевірити тестом

- кожне завдання: відповідь, порахована з `terms`/`ops`, дорівнює `answer` (точними дробами, не float);
- `key` унікальний у всій грі; бічне завдання не збігається з жодним новим;
- у додатних групах жодна відповідь і жоден проміжний крок не від’ємні;
- у десяткових не більше 4 знаків після коми — і в умові, і у відповіді;
- рівно одна правильна картка серед 9; усі хибні відповіді різні й не дорівнюють правильній;
- хибні варіанти не залежать від знань з майбутніх рівнів (немає від’ємних у додатних групах, немає дробів у цілих);
- сходинки підказок різні, лише остання світить відповідь;
- рівень збирається з рівно 5 нових і 5 бічних, бічні — лише з `role: side` рівнів `step − 5 … step − 1`, по одному з кожного з цих п’яти рівнів.


## 📄 docs/games/implemented/більше,менше,дорівнює/1.md

> Пакет завдань: тут лише паспорт гри. Усі завдання — у `docs/games/implemented/більше,менше,дорівнює/1.md`.

### 🐥 Більше, менше, дорівнює

- місце: rewrite
- галактика: math
- гра: compare
- gameId: math_compare, вік: 6–10, зірочки: 1–3
- progression: path, рівнів (steps): 100, tasksPerLevel: 10 (5 нових + 5 повторення), вікно повторення: 5 — по одному з кожного рівня (`ПРАВИЛА_ІГОР.md`, правило 1)
- механіка: UI_GRID_CHOICE, hasText: true
- мови: uk, en, pl (основна — uk)
- зображення: ні
- підказки: драбина з 3 (навідне запитання -> спосіб міркування -> підказка/майже відповідь)
- факти: ні

#### Математика
U₀ = 500, запас 20 % → U = 600; підказок: 1 800; фактів: 0; мов: 3

#### План рівнів (1–100)

| Рівні | Нових | Шкільна тема та відкриття вмісту |
| :--- | :--- | :--- |
| **1** | 10 | Числа від 0 до 10: базові знаки >, <, = |
| **2** | 6 | Числа від 10 до 20: розряд десятків та одиниць |
| **3** | 6 | Додавання і віднімання в межах 20 проти чисел (наприклад, 10 + 4 проти 15) |
| **4** | 6 | Круглі десятки до 100 (20, 50, 90) |
| **5** | 6 | Двоцифрові числа до 100 (порівняння за десятками та одиницями) |
| **6** | 6 | Введення нестрогого знака: ≥ (більше або дорівнює) у межах 100 |
| **7** | 6 | Введення нестрогого знака: ≤ (менше або дорівнює) у межах 100 |
| **8** | 6 | Порівняння арифметичних виразів на додавання в межах 100 |
| **9** | 6 | Порівняння виразів на віднімання в межах 100 |
| **10** | 6 | Порівняння двох виразів між собою в межах 100 (наприклад, 25 + 5 ___ 40 - 10) |
| **11–15** | 30 | Круглі сотні до 1 000 (100, 200... 1 000) та порівняння трицифрових чисел |
| **16–20** | 30 | Трицифрові числа: розрядний склад (сотні, десятки, одиниці) та знаки ≥, ≤ |
| **21–25** | 30 | Арифметичні вирази в межах 1 000 (додавання і віднімання круглих чисел) |
| **26–30** | 30 | Множення і ділення простих чисел проти результатів (таблиця множення) |
| **31–35** | 30 | Знайомство з термометром: від'ємні числа від -10 до 10 проти 0 |
| **36–40** | 30 | Від'ємні числа від -50 до 50: порівняння двох від'ємних чисел (чим далі від 0, тим менше) |
| **41–45** | 30 | Цілі числа від -500 до 500: порівняння додатних, нуля та від'ємних |
| **46–50** | 30 | Великі цілі числа від -10 000 до 10 000 (порівняння тисяч та розрядів) |
| **51–55** | 30 | Десяткові дроби: поняття десятих (0.1...0.9) та порівняння з цілими |
| **56–60** | 30 | Десяткові дроби (десяті) з від'ємними значеннями від -50.0 до 50.0 |
| **61–65** | 30 | Десяткові дроби: соті частки (0.01...0.99), еквівалентність нулів (0.5 проти 0.50) |
| **66–70** | 30 | Десяткові дроби: соті й тисячні від -1 000.00 до 1 000.00 |
| **71–75** | 30 | Звичайні правильні дроби з однаковими знаменниками (наприклад, 2/7 проти 5/7) |
| **76–80** | 30 | Від'ємні звичайні дроби з однаковими знаменниками (-3/8 проти -1/8) та мішані числа |
| **81–85** | 30 | Звичайні дроби з різними знаменниками: порівняння половин та одиниці (1/2 проти 3/8) |
| **86–90** | 30 | Звичайні дроби з різними знаменниками: зведення до спільного знаменника (додатні й від'ємні) |
| **91–95** | 30 | Змішані типи: звичайні дроби проти десяткових (наприклад, 1/2 проти 0.5; 3/4 проти 0.7) |
| **96–100** | 30 | Складні вирази: дроби, десяткові, від'ємні числа та порядок дій |

#### Категорії
- `small-numbers`: Числа від 0 до 20.
- `two-digit`: Числа від 20 до 100.
- `inequalities-intro`: Введення знаків ≥ та ≤.
- `three-digit`: Трицифрові числа до 1 000.
- `large-integers`: Числа від 1 000 до 10 000.
- `intro-negative`: Від'ємні числа від -50 до 50.
- `full-integers`: Цілі числа від -10 000 до 10 000.
- `decimals-tenths`: Десяткові дроби (десяті).
- `decimals-full`: Соті та тисячні від -10 000.0 до 10 000.0.
- `fractions-same`: Звичайні дроби з однаковими знаменниками.
- `fractions-diff`: Звичайні дроби з різними знаменниками.
- `mixed-advanced`: Перемішані типи (дроби проти десяткових і вирази).

---


## 📄 docs/games/implemented/вгадай_прапор/README.md

### 🚩 Вгадай прапор — як працює

> Реалізовано: `game/src/games/geography/tasks.ts` (`flagsLevel`, `flags`, `flagTask`, `backTask`), країни — `content/countries.ts` (порядок за знайомістю прапора), острівна/материкова й розмір — `content/countryGeo.ts`, вигляд прапора — `content/flagDesign.ts`, тексти — `locales/app/<мова>/games/geography.json` (`flags`, `flags.world`: столиця, мова й факт про столицю для кожної з 192 країн), речення — `grammar/shared.ts` (`worldTexts`). Серії — рушій `core/game/engine/streak.ts` (див. `docs/architecture/progress-and-rewards.md`).

- галактика: geography · гра: `flags` · gameId: `geo_flags_quiz`
- механіка: UI_GRID_CHOICE · мови: uk, en, pl · зірочки 1–2 · `hasText: true`
- прогрес: path, **210 кроків**, рівень — 10 завдань (5 нових + по одному з п’яти попередніх кроків)

#### Шлях

| Кроки | Що відкривається |
|---|---|
| 1 | 6 найвідоміших прапорів (лише прямі завдання) |
| 2–187 | по 1 новому прапору на крок, до всіх 192 країн |
| 188–210 | марафон схожих прапорів: на кожному кроці група двійників (Румунія/Чад/Андорра/Молдова, Індонезія/Монако/Польща/Сінгапур, Ірландія/Кот-д’Івуар/Італія, Норвегія/Ісландія/Данія…); у них і дистрактори — двійники |

Після кроку 210 — безкінечний режим: завдання з випадкових кроків усього шляху.

Вступи: крок 1 — «Почнемо з найвідоміших країн!…», крок 188 — «Останні сходинки — для справжніх знавців!…». Загальний вступ пояснює, як відкривається зворотне завдання. З 2026-12-09 картки перед грою немає (`docs/architecture/star-path.md`): вступи зараз не показуються й не читаються.

#### Два типи завдань, уперемішку

**А. Знайди прапор** (`flag:<країна>`) — голос називає країну, на дошці 6 прапорів (3 × 2) без назв і без динаміків (назва підказала б відповідь).

**Б. Якої країни цей прапор?** (`flagback:<країна>`) — зверху великий прапор, внизу 6 назв країн (2 × 3), **у кожної свій динамік**: дотик до динаміка лише озвучує назву, вибір — дотик до картки. Батьківський перемикач «Кнопки озвучення тексту» ховає ці динаміки.

Зворотне завдання для країни відкривається, коли дитина **тричі поспіль з першої спроби знайшла її прапор на трьох різних кроках** (серія `geography:flags#streak:<країна>` у `progress` дитини). Повтор того самого кроку й повтор помилкового завдання в рівні серію не збільшують; помилка в прямому завданні скидає серію до нуля, але відкрите зворотне завдання вже не забирається.

Склад рівня: новий прапор кроку, до 2 зворотних завдань для відкритих країн, прапори двох попередніх кроків; половина на повторення — по одному з п’яти попередніх кроків, для відкритих країн то прямо, то навпаки.

#### Підказки — три сходинки

Підказка відкривається після **першої** помилки й росте з кожною наступною:

| Сходинка | Пряме завдання (знайди прапор) | Зворотне (якої країни) |
|---|---|---|
| 1 | столиця: «Столиця цієї країни — Токіо.» — 6 прапорів | те саме — 6 назв |
| 2 | острівна / на материку / країна-материк, материк, одна з найбільших / найменших, мова + як виглядає прапор (`flagDesign` або власний опис) — 6 прапорів | те саме + перша літера назви — 6 назв |
| 3 | лишається 2 прапори: «Поглянь, тепер вибрати значно простіше! Який із цих двох?» | лишається 2 назви: «Залишилося всього дві назви!…» |

Кнопки «лампочки» немає: допомогу відкривають лише помилки.

#### Факти після правильної відповіді

Три факти — усі лише про відгадану країну (власник, 2026-11-21: жодних загальних фактів про прапори чи інші країни): «Це Японія! Столиця цієї країни — Токіо.»; факт про її столицю («Токіо — одне з найбільших міст світу…»); де вона лежить і якою мовою там говорять («Це острівна країна в Азії. Тут розмовляють японською.»). `pickOutro` бере один навмання й далі чергує, тож повтор розповідає інше.

#### Тест-кейси

`docs/test-cases/games/geo_flags_quiz.md`

#### Розмова з дитиною

Що батьки бачать у п'ятничному листі після тижня цієї гри: на кожен блок із 5 рівнів — 5 наборів по 5 речень (що вивчив/вивчила, два запитання, що зробити разом, тема) трьома мовами, зі справжніми завданнями блоку. Джерело — `talk.ts` галактики в `game/src/games/`, згенерований опис — [`geography:flags`](../../talk/geography-flags.md). Змінювати там і запускати `npm run talk` у `game/`.


## 📄 docs/games/implemented/геометричний_конструктор/math_geometry_builder.md

> Пакет завдань: тут лише паспорт гри. Усі завдання — у `docs/games/implemented/геометричний_конструктор/math_geometry_builder.md`.

### 📐 Геометричний Конструктор — паспорт і план рівнів

> Паспорт і план рівнів (реалізовано: `game/src/games/math/generators/geometry.ts`, малюнки `GeoArt`, дані фігур і тіл `core/game/templates/geo.ts`). Фігури з частин — список (24 наявні + 36 нових); назви
> фігур і тіл — список; площа, периметр, об’єм генерує код за рецептами блоків нижче.

- місце: extend + rewrite (наявні 20 рівнів розходяться по блоках A, E, G 200-рівневого шляху; `id`, `gameId`, `publishDate` лишаються)
- галактика: math
- гра: geometry
- gameId: math_geometry_builder, вік: 4–10, зірочки: 1–3
- progression: path, рівнів (steps): **200** (було 20), tasksPerLevel: 10 (5 нових + 5 повторення), вікно повторення: 5 — по одному з кожного рівня (`ПРАВИЛА_ІГОР.md`, правило 1)
- механіка: UI_TANGRAM, UI_GRID_CHOICE, UI_GRID_AREA — розширені; нові малюнки фігур і тіл (розділ «Механіка»), hasText: true
- мови: uk, en, pl (основна — uk)
- зображення: ні — усі фігури, тіла, розгортки й будиночки з кубиків малює код (SVG); предмети з життя (кубик 🎲, коробка 📦, м’яч ⚽, морозиво 🍦) — емодзі
- підказки: драбина з 3 візуальних сходинок + фраза; **перші дві пояснюють, що це таке і як рахувати, на самому малюнку; блимає лише третя**
- факти: у фігур із частин — по 1 (що це за фігура); у плоских фігур і тіл — по 1 (де вони трапляються в житті); площа, периметр, об’єм — без фактів

#### Картка гри

| | uk | en | pl |
| --- | --- | --- | --- |
| blurb | Склади фігури, впізнай ромб і піраміду, порахуй площу, периметр і кубики | Build figures, spot a rhombus and a pyramid, count area, perimeter and cubes | Składaj figury, rozpoznaj romb i ostrosłup, licz pole, obwód i sześciany |
| intro | Фігури бувають пласкі й об’ємні. Складай їх, називай і рахуй — клітинки, огорожі й кубики. | Shapes can be flat or solid. Build them, name them and count — cells, fences and cubes. | Figury bywają płaskie i przestrzenne. Składaj je, nazywaj i licz — kratki, płoty i sześciany. |

#### Фігури й тіла, які зустрічає дитина

- **Пласкі:** коло, овал, півколо; квадрат, прямокутник, ромб, паралелограм, трапеція; трикутники — рівносторонній, рівнобедрений, різносторонній, прямокутний, гострокутний, тупокутний; п’ятикутник, шестикутник, восьмикутник; зірка.
- **Об’ємні:** куб, прямокутний паралелепіпед (коробка), куля, циліндр, конус, піраміда (чотирикутна й трикутна), призма (трикутна).
- **Частини тіл:** грань, ребро, вершина; розгортка.

#### Блоки (200 рівнів)

| Блок | Рівні | Що дитина робить | Як росте складність |
| --- | --- | --- | --- |
| A. Фігури з частин | 1–20 | складає фігуру з частин (UI_TANGRAM); рахує частини одного виду | 2 → 9 частин; з 9-го — повернуті частини, з 13-го — нові частини: овал, ромб, трапеція, п’ятикутник, шестикутник, півколо. 60 фігур: 24 наявні + 36 нових (тварини, транспорт, будинки, космос, рослини) |
| B. Назви пласких фігур | 21–40 | «Знайди ромб» серед 6 малюнків; «Як називається ця фігура?» (6 назв) | коло / квадрат / трикутник → прямокутник, овал → ромб, трапеція, паралелограм → п’яти-, шести-, восьмикутник; фігури повернуті й різного розміру («квадрат, повернутий кутом догори, — все одно квадрат») |
| C. Сторони, кути, вершини | 41–55 | скільки сторін / кутів / вершин; кут прямий, гострий чи тупий | від трикутника до восьмикутника; кути — від явних до близьких до прямого |
| D. Трикутники | 56–70 | вид трикутника за сторонами й за кутами | спершу одна ознака, потім обидві («прямокутний і рівнобедрений») |
| E. Площа: клітинки | 71–90 | «Яка площа?»; збудуй загін заданої площі (UI_GRID_AREA); половинки клітинок | сітка 5×4 → 8×6; площа 3 → 30; з 84-го — трикутні половинки (2 половинки = 1) |
| F. Площа прямокутника | 91–105 | «4 ряди по 6» → a × b без клітинок; площа складеної фігури (Г, П) | від 2×3 до 9×8; складена — великий мінус малий |
| G. Периметр | 106–125 | обхід фігури; периметр прямокутника, квадрата (4 × a); найдовша й найкоротша огорожа | фігура 2 → 14 клітинок; сторони до 12 |
| H. Площа і периметр разом | 126–140 | загін із заданою площею **і** огорожею; «однакова огорожа — де більша площа?» | площа 4 → 20 |
| I. Об’ємні тіла | 141–160 | «Знайди циліндр»; «на що схожий 🥫 — на циліндр чи конус?»; пласка чи об’ємна | від куба й кулі до призми й піраміди; предмети з життя |
| J. Грані, ребра, вершини | 161–172 | скільки граней / ребер / вершин; яка форма в грані (у піраміди — трикутники) | куб → паралелепіпед → піраміда → призма |
| K. Розгортки | 173–182 | яка розгортка складеться в куб; що вийде з цієї розгортки (куб, піраміда, циліндр) | 2 → 4 варіанти розгорток, потім схожі «хибні» розгортки |
| L. Об’єм кубиками | 183–194 | скільки кубиків у будиночку (з прихованими позаду); паралелепіпед a × b × c; вигляд згори й спереду | 4 → 24 кубики; з 189-го — шари: «2 шари по 6» |
| M. Усе разом | 195–200 | мішанина всіх блоків із найбільшими числами | — |

У кожному блоці перший рівень — найлегше завдання нового виду; повторення (5 із 10) — по одному з кожного з п’яти рівнів позаду (`ПРАВИЛА_ІГОР.md`, правило 1).

#### Підказки — драбина з трьох

Перша сходинка — після двох помилок (на дошці з 4 варіантів — після однієї), далі +1 з кожною. **Блимає лише третя.**
Перші дві **пояснюють, що це таке і як рахувати**, малюючи на самому завданні.

| Вид | 1 · що це таке | 2 · як рахувати | 3 · майже відповідь |
| --- | --- | --- | --- |
| **Площа** | у фігуру «падає» одна клітинка з числом 1: «Площа — це скільки клітинок займає фігура. Одна клітинка — одиниця площі.» | клітинки нумеруються ряд за рядом, а під сіткою росте рядок «6 + 6 + 6 + 6»: «У ряду 6 клітинок, рядів 4.» | блимає картка відповіді |
| **Площа прямокутника a × b** | рядки й стовпці підсвічено смужками: «Площа прямокутника — рядки помножити на стовпці.» | смужки множаться: «4 ряди по 6 — це 4 × 6.» | блимає картка |
| **Периметр** | мурашка біжить по краю фігури й лишає слід-огорожу: «Периметр — це довжина огорожі навколо фігури.» | біля кожного відрізка краю з’являється число 1, 2, 3…: «Порахуй кожну сторону клітинки на краю.» | блимає картка |
| **Периметр прямокутника** | сторони підписуються: «Огорожа обходить усі чотири сторони.» | «6 + 4 + 6 + 4» під малюнком, однакові сторони одного кольору | блимає картка |
| **Назва фігури** | ознаки фігури проступають на малюнку: однакові сторони — однакові рисочки, прямі кути — квадратики в кутах: «У ромба всі чотири сторони однакові.» | поряд — зразок фігури з такою самою ознакою і той, що відрізняється | блимає правильна фігура |
| **Сторони / вершини / кути** | одна сторона, одна вершина підсвічені: «Вершина — це куточок, де сходяться сторони.» | сторони чи вершини нумеруються по колу | блимає картка |
| **Тіла, грані, ребра** | тіло «розкладається» на малюнку: грані підсвічуються по одній: «Грань — плоска сторона тіла.» | грані / ребра / вершини нумеруються, сховані позаду — пунктиром | блимає картка |
| **Розгортки** | розгортка складається в анімації на зразку куба | на варіантах позначено, які квадратики наклалися б один на один | блимає правильна розгортка |
| **Об’єм кубиками** | один кубик підсвічено: «Об’єм — скільки кубиків поміщається.» | будиночок розкладається на шари: «Знизу 6, зверху 6 — два шари.» | блимає картка |
| **Фігури з частин** | контур першої частини: «Почни з найбільшої частини.» | контури всіх частин | тінь частини, що ще не на місці |

#### Механіка — що доробити

1. **Малюнок пласкої фігури** (`ShapeArt`, SVG): усі фігури з переліку, з поворотом, розміром, позначками однакових сторін і прямих кутів, нумерацією сторін і вершин.
2. **Малюнок тіла** (`SolidArt`, SVG ізометрія): куб, паралелепіпед, куля, циліндр, конус, піраміди, призма; сховані ребра пунктиром; підсвічування граней / ребер / вершин.
3. **Розгортка** (`NetArt`) і анімація складання на зразку.
4. **Будиночок із кубиків** (`CubesArt`, ізометрія) — з шарами й видом згори / спереду.
5. **UI_TANGRAM: нові частини** — овал, ромб, трапеція, п’ятикутник, шестикутник, півколо.
6. **UI_GRID_AREA з умовою периметра** (`targetPerimeter`) і сітка до 8×6; трикутні половинки клітинок.
7. **Картка-прямокутник зі сторонами** (`sides: [a, b]`, клітинки можна сховати).
8. **Підказки на сітці й малюнках** (таблиця вище): «падаюча» клітинка, нумерація, мурашка по краю, рядок суми під сіткою, шари кубиків.

#### Математика

L = 200, N = 5 → U₀ = 1 000. Списки: 60 фігур із частин (2 завдання кожна), 22 пласкі фігури × повороти й розміри, 9 тіл × предмети з життя; площа, периметр, об’єм, розгортки — генеруються (на рівень — понад 25 різних завдань). Підказок — із шаблонів по видах (≈ 60 фраз × 3 мови). Фактів — 60 фігур + 31 фігура й тіло = 91, кожен трьома мовами.

#### Що змінилося під час реалізації

- Підказки нових видів — драбина з картинкою (`GeoScene`): сходинка 1 малює «що це таке» (одна клітинка «1», паркан, позначки однакових сторін і прямих кутів, одна грань, куточок аркуша біля кута), сходинка 2 — «як рахувати» (усе пронумеровано, шари кубиків різного кольору, розгортка пронумерована як грані куба), сходинка 3 блимає правильною карткою.
- Розгортки куба не вписані руками: гра перебирає всі 35 фігур із шести квадратиків і згортає кожну — виходять 11 розгорток і 24 фігури, що не складаються.
- Загін із периметром показує площу й периметр наживо весь час, а не лише після підказки.


## 📄 docs/games/implemented/змішувач_кольорів/README.md

### 🎨 Змішувач Кольорів — повне переписування гри `art:mixer`

Пакет зроблено skill-ом `game-task-pack` (жовтень 2026). Гра переписується з нуля: нова дошка,
новий вміст, 50 рівнів замість 30. `id` (`mixer`), `gameId` (`art_color_mixer`) і `publishDate`
лишаються, тож прогрес дітей і сторінка гри на сайті не губляться.

| Файл | Що в ньому |
| --- | --- |
| `art_color_mixer.md` | **Сам пакет для імпорту**: паспорт, повний опис нової механіки `UI_COLOR_MIX` (екран, миттєве змішування, коли завдання розв’язане, візуальні підказки, тюбики, блиски, вступи), план рівнів і всі 300 завдань у JSON трьома мовами |
| `кольори_за_складністю.md` | Каталог для людини: 300 кольорів у порядку, в якому їх зустріне дитина, — назви uk/en/pl, злиті синоніми, еталонний відтінок і той, що в грі, рецепт у краплях, блиск |

#### Головне

- **Колір у чаші змінюється одразу після кожної краплі**, навіть коли дитина йде не тим шляхом.
  Чаша сама не виливається, нічого не трясеться. Завершення й привітання — лише коли вийшов саме
  цей колір (і з тим самим блиском).
- Змішування — як у справжніх фарб (модель Кубелки–Мунка, бібліотека `spectral.js` 3.0.0, MIT):
  жовта + синя дає зелену, а не сіру. Колір кожного завдання в паку пораховано тією самою бібліотекою.
- **Підказки візуальні**, по три на завдання, кожна з коротким реченням для голосу:
  1) зразок поруч із тим, що вийшло, і стрілка «світліше / темніше / тепліше…»;
  2) блимають потрібні тюбики (і блиск);
  3) над тюбиками з’являються напівпрозорі краплі рецепта.
- **Блиски**: срібний, золотий, райдужний, кришталевий, перламутровий. Колір вони не змінюють, лише
  додають ефект. Металеві кольори та самоцвіти без свого блиску не вийдуть; ще 36 завдань — знайомі
  кольори з блиском.
- Із 300 назв синоніми й майже однакові відтінки злито (Оранж → Помаранчевий, Бургунді → Бордовий,
  Жемчужний → Перлинний…), русизми прибрано. Вийшло 264 кольори + 36 блискучих варіантів = 300 завдань.
- На кожен колір — 1 цікавий факт (так обрано: для рідкісних назв трьох правдивих фактів не знайти).

#### Перебалансування (27.10.2026)

За ТЗ «Оновлення Існуючих Ігор_10.27.2026», розділ 2.7, 300 завдань переставлено на 4 ступені
(самі кольори, рецепти й тексти не змінено; номери завдань T0001–T0300 ідуть у новому порядку):

| Ступінь | Рівні | Завдань | Що в ньому |
| --- | --- | --- | --- |
| 1 | 1–4 | 27 | лише основні фарби, не більше двох, до 3 крапель |
| 2 | 5–9 | 29 | три краплі: три фарби або готовий тюбик |
| 3 | 10–17 | 45 | чотири краплі: пропорції й тон (біла світлить, чорна темнить) |
| 4 | 18–50 | 199 | п’ять крапель і більше та всі блиски |

Готовий тюбик з’являється лише після того, як дитина сама змішала його колір; стіл: 5 тюбиків на ступені 1,
до 6 на 2–3, до 7 на 4-му, до 8 з 35-го рівня. Вступи рівнів пораховано наново (план і таблиця — в `art_color_mixer.md`).

#### Стан

**Імплементовано (жовтень 2026).** Гра живе в `game/src/games/art` (`content/mixer.ts` — 300 завдань,
написані скриптом), дошка — `components/templates/ColorMixLayout.tsx`, правила змішування —
`core/game/templates/colorMix.ts` (spectral.js 3.0.0), тест рецептів — `tests/colorMix.test.ts`.
Слова — `locales/app/<lang>/games/art.json` → `mixer`. Англійська — американська (color, gray), як і вся гра.

Змінити завдання: виправ `art_color_mixer.md` і перенеси знову —
`cd game && node scripts/pack.mjs import ../../docs/games/not_implemented/змішувач_кольорів/art_color_mixer.md --subject art --game mixer`,
потім `npm test`, `npm run check:content`, `npm run catalog`. Руками `mixer.ts` не правити.

#### Розмова з дитиною

Що батьки бачать у п'ятничному листі після тижня цієї гри: на кожен блок із 5 рівнів — 5 наборів по 5 речень (що вивчив/вивчила, два запитання, що зробити разом, тема) трьома мовами, зі справжніми завданнями блоку. Джерело — `talk.ts` галактики в `game/src/games/`, згенерований опис — [`art:mixer`](../../talk/art-mixer.md). Змінювати там і запускати `npm run talk` у `game/`.


## 📄 docs/games/implemented/змішувач_кольорів/кольори_за_складністю.md

### Змішувач Кольорів — кольори за складністю

Усі 300 завдань гри в тому порядку, в якому їх зустріне дитина (рівні 1–50). Зроблено з того самого
генератора, що й `art_color_mixer.md`; правити — там, а не тут.

- **Еталон** — звичний відтінок назви; **у грі** — колір, який дає рецепт у моделі фарб
  (spectral.js). Гра показує й приймає саме «у грі».
- **Відхилення** — відстань OKLab між ними: до ~0,02 око майже не відрізняє, 0,05 — помітно, але
  той самий відтінок.
- **Синоніми** — назви зі списку, які злито в цей колір.

| № | Рівень | Колір | en | pl | Синоніми | Еталон | У грі | Відхилення | Рецепт (краплі) | Блиск |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 1 | Синій | blue | niebieski |  | #1F3FBF | #1F3FBF | 0.000 | синя ×1 |  |
| 2 | 1 | Білий | white | biały | Сніжно-білий | #FFFFFF | #FFFFFF | 0.000 | біла ×1 |  |
| 3 | 1 | Жовтий | yellow | żółty |  | #FFD500 | #FFD800 | 0.007 | жовта ×1 |  |
| 4 | 1 | Чорний | black | czarny | Ебонітовий | #1A1A1A | #1C1C1C | 0.009 | чорна ×1 |  |
| 5 | 1 | Червоний | red | czerwony |  | #E52421 | #E8175D | 0.068 | червона ×1 |  |
| 6 | 1 | Зелений | green | zielony |  | #2FA84F | #659E3F | 0.044 | жовта ×1 + синя ×1 |  |
| 7 | 1 | Помаранчевий | orange | pomarańczowy | Оранж, Жовто-гарячий | #F7811E | #FF822F | 0.018 | жовта ×2 + червона ×1 |  |
| 8 | 1 | Блакитний | light blue | błękitny |  | #7EC8F0 | #A8CCF8 | 0.050 | біла ×2 + синя ×1 |  |
| 9 | 1 | Сірий | gray | szary |  | #8C8C8C | #767676 | 0.074 | чорна ×2 + біла ×1 |  |
| 10 | 1 | Лимонний | lemon | cytrynowy |  | #FFF44F | #FEE741 | 0.031 | жовта ×1 + біла ×1 |  |
| 11 | 2 | Світло-сірий | light gray | jasnoszary |  | #CFCFCF | #CDCDCD | 0.006 | біла ×2 + чорна ×1 |  |
| 12 | 2 | Томатний | tomato red | pomidorowy |  | #E53F2B | #F2383D | 0.031 | червона ×2 + жовта ×1 |  |
| 13 | 2 | Салатовий | lettuce green | sałatkowy |  | #9ACD32 | #9FBE30 | 0.040 | жовта ×2 + синя ×1 |  |
| 14 | 2 | Банановий | banana yellow | bananowy |  | #FFE135 | #FDF26F | 0.047 | біла ×2 + жовта ×1 |  |
| 15 | 2 | Вогняний | fiery orange | ognisty |  | #FF4F00 | #FC5735 | 0.022 | червона ×1 + жовта ×1 |  |
| 16 | 2 | Баклажановий | aubergine | bakłażanowy |  | #4B2340 | #47243A | 0.014 | чорна ×2 + червона ×1 |  |
| 17 | 3 | Вугільний | charcoal | węglowy |  | #2E2E2E | #222A30 | 0.027 | чорна ×2 + синя ×1 |  |
| 18 | 3 | Темно-зелений | dark green | ciemnozielony |  | #0B5D1E | #2F784C | 0.099 | синя ×2 + жовта ×1 |  |
| 19 | 3 | Бетонний | concrete gray | betonowy |  | #A3A29C | #A7A7A7 | 0.019 | біла ×1 + чорна ×1 |  |
| 20 | 3 | Ожиновий | blackberry | jeżynowy |  | #4D2A5E | #582A6E | 0.035 | червона ×1 + синя ×1 |  |
| 21 | 3 | Чорнильний | ink blue | atramentowy |  | #1B2A4A | #22384F | 0.048 | синя ×1 + чорна ×1 |  |
| 22 | 3 | Болотяний | swamp green | bagienny |  | #5E6B3A | #686A32 | 0.016 | чорна ×2 + жовта ×1 |  |
| 23 | 4 | Селеровий | celery green | selerowy |  | #B4C424 | #C6BE24 | 0.029 | жовта ×2 + чорна ×1 |  |
| 24 | 4 | Індиго | indigo | indygo |  | #3F1F8F | #3F2E83 | 0.035 | синя ×2 + червона ×1 |  |
| 25 | 4 | Жовто-оливковий | yellow olive | żółtooliwkowy |  | #9C9A2F | #9B9A30 | 0.001 | жовта ×1 + чорна ×1 |  |
| 26 | 4 | Електрик | electric blue | elektryczny niebieski |  | #2B7FFF | #4379E0 | 0.048 | синя ×2 + біла ×1 |  |
| 27 | 4 | Карміновий | carmine | karminowy | Кошеніль | #A0002C | #A4255A | 0.066 | червона ×2 + чорна ×1 |  |
| 28 | 5 | Фіолетовий | purple | fioletowy |  | #7B3FA0 | #9558A9 | 0.079 | червона ×1 + синя ×1 + біла ×1 |  |
| 29 | 5 | Зелене яблуко | green apple | zielone jabłko |  | #8DB600 | #79AD35 | 0.042 | зелена ×2 + жовта ×1 |  |
| 30 | 5 | Огірковий | cucumber green | ogórkowy |  | #5B8E3E | #61863C | 0.023 | жовта ×1 + синя ×1 + чорна ×1 |  |
| 31 | 5 | Пурпуровий | purple red | purpurowy |  | #D1137A | #D1137A | 0.000 | пурпурова ×1 |  |
| 32 | 5 | Сливовий | plum | śliwkowy |  | #6B2155 | #6A2457 | 0.006 | чорна ×1 + пурпурова ×1 |  |
| 33 | 5 | Абрикосовий | apricot | morelowy |  | #FBB373 | #FFB265 | 0.014 | біла ×1 + помаранчева ×1 |  |
| 34 | 6 | Фісташковий | pistachio | pistacjowy | Фісташково-зелений | #93C572 | #9FCC78 | 0.025 | біла ×1 + зелена ×1 |  |
| 35 | 6 | Блідо-зелений | pale green | bladozielony |  | #C7E9B4 | #C4E3A6 | 0.021 | біла ×2 + зелена ×1 |  |
| 36 | 6 | Горіховий | walnut | orzechowy |  | #7B5A3A | #7F5E48 | 0.021 | зелена ×2 + червона ×1 |  |
| 37 | 6 | Блідо-фіолетовий | pale violet | bladofioletowy |  | #D6C1E8 | #E5C9EB | 0.031 | біла ×2 + фіолетова ×1 |  |
| 38 | 6 | Кораловий | coral | koralowy |  | #FF7F61 | #FF7350 | 0.025 | червона ×1 + жовта ×1 + біла ×1 |  |
| 39 | 6 | Ківі | kiwi green | kolor kiwi |  | #8FB339 | #87BA57 | 0.026 | жовта ×1 + синя ×1 + біла ×1 |  |
| 40 | 7 | Цегляний | brick red | ceglasty |  | #B4472B | #AE553A | 0.029 | червона ×1 + жовта ×1 + чорна ×1 |  |
| 41 | 7 | Темно-фіолетовий | dark violet | ciemnofioletowy |  | #3E1F5C | #4E2A5A | 0.047 | червона ×1 + синя ×1 + чорна ×1 |  |
| 42 | 7 | Фіалковий | violet | fiołkowy |  | #8F5FC2 | #915AC2 | 0.012 | синя ×1 + біла ×1 + пурпурова ×1 |  |
| 43 | 7 | Глина | clay | gliniany |  | #B66A50 | #AF623C | 0.030 | червона ×1 + жовта ×1 + зелена ×1 |  |
| 44 | 7 | Ціановий | cyan | cyjanowy |  | #00B7EB | #0098D4 | 0.087 | ціанова ×1 |  |
| 45 | 7 | Гліцинія | wisteria | glicyniowy |  | #C9A0DC | #D0A4DB | 0.016 | біла ×1 + фіолетова ×1 |  |
| 46 | 8 | Павичевий | peacock blue | pawi |  | #00757A | #246D78 | 0.025 | чорна ×1 + ціанова ×1 |  |
| 47 | 8 | Дубовий | oak | dębowy |  | #806517 | #886B39 | 0.035 | чорна ×1 + помаранчева ×1 |  |
| 48 | 8 | Лазуровий | azure | lazurowy | Азур | #2F8CD8 | #0087D3 | 0.024 | ціанова ×2 + синя ×1 |  |
| 49 | 8 | Арктичний синій | arctic blue | arktyczny niebieski |  | #4FA3D1 | #25AFE0 | 0.037 | ціанова ×2 + біла ×1 |  |
| 50 | 8 | Бісквітний | bisque | biszkoptowy | Мигдалевий | #FFE4C4 | #FFD195 | 0.061 | біла ×2 + помаранчева ×1 |  |
| 51 | 8 | Неоново-зелений | neon green | neonowa zieleń |  | #39FF14 | #77D02C | 0.130 | жовта ×2 + ціанова ×1 |  |
| 52 | 9 | Голубиний | dove blue | gołębi |  | #7E95B1 | #6F90AB | 0.026 | синя ×1 + біла ×1 + чорна ×1 |  |
| 53 | 9 | Спаржа | asparagus | szparagowy |  | #87A96B | #8EA772 | 0.016 | біла ×1 + чорна ×1 + зелена ×1 |  |
| 54 | 9 | Конюшиновий | clover green | koniczynowy |  | #3AA657 | #299F49 | 0.027 | жовта ×1 + синя ×1 + ціанова ×1 |  |
| 55 | 9 | Ультрамарин | ultramarine | ultramaryna |  | #2A3FB0 | #2D47B7 | 0.023 | синя ×2 + фіолетова ×1 |  |
| 56 | 9 | Буйволової шкіри | buff | płowy |  | #DAA06D | #D79C6E | 0.012 | біла ×1 + помаранчева ×1 + фіолетова ×1 |  |
| 57 | 10 | Рожевий | pink | różowy |  | #F4A6C1 | #FFA5DA | 0.041 | біла ×3 + червона ×1 |  |
| 58 | 10 | Коричневий | brown | brązowy |  | #7A4A24 | #784B38 | 0.023 | чорна ×2 + червона ×1 + жовта ×1 |  |
| 59 | 10 | Малиновий | raspberry | malinowy |  | #C21E56 | #BC235C | 0.014 | червона ×3 + чорна ×1 |  |
| 60 | 10 | Темно-сірий | dark gray | ciemnoszary |  | #555555 | #5A5A5A | 0.018 | чорна ×3 + біла ×1 |  |
| 61 | 10 | Кукурудзяний | corn yellow | kukurydziany | Маїсовий | #FBEC5D | #FDF78D | 0.044 | біла ×3 + жовта ×1 |  |
| 62 | 10 | Небесний | sky blue | niebiański błękit |  | #87CEEB | #A2BCCF | 0.056 | біла ×2 + синя ×1 + чорна ×1 |  |
| 63 | 11 | Світло-зелений | light green | jasnozielony |  | #90EE90 | #ABD379 | 0.070 | біла ×2 + жовта ×1 + синя ×1 |  |
| 64 | 11 | М’ятний | mint | miętowy | М’ятно-зелений | #98E0B5 | #9DCAA9 | 0.057 | біла ×2 + синя ×1 + зелена ×1 |  |
| 65 | 11 | Капучино | cappuccino | cappuccino |  | #A67B5B | #A97A63 | 0.013 | коричнева ×2 + біла ×1 |  |
| 66 | 11 | Крижаний | icy blue | lodowy | Льодистий | #A5E3F7 | #C1DCFA | 0.037 | біла ×3 + синя ×1 |  |
| 67 | 11 | Лаймовий | lime | limonkowy |  | #A8D82E | #BBCA26 | 0.041 | жовта ×3 + синя ×1 |  |
| 68 | 11 | Крейдяний | chalk white | kredowy | Алебастровий | #F7F5EE | #DDDDDD | 0.073 | біла ×3 + чорна ×1 |  |
| 69 | 12 | Фуксія | fuchsia | fuksjowy | Маджента | #E3118F | #DE278F | 0.015 | пурпурова ×3 + біла ×1 |  |
| 70 | 12 | Лососевий | salmon | łososiowy |  | #F58A72 | #FF9674 | 0.034 | біла ×2 + червона ×1 + жовта ×1 |  |
| 71 | 12 | Солом’яний | straw | słomkowy |  | #E4D96F | #CFD371 | 0.035 | біла ×2 + жовта ×1 + чорна ×1 |  |
| 72 | 12 | Моховий | moss green | mszysty | Зелень моху | #8A9A5B | #878B4A | 0.042 | чорна ×2 + жовта ×1 + біла ×1 |  |
| 73 | 12 | Весняна зелень | spring green | wiosenna zieleń |  | #7BD13A | #A9C73A | 0.056 | жовта ×2 + синя ×1 + біла ×1 |  |
| 74 | 12 | Карамельний | caramel | karmelowy |  | #C68E3F | #C89048 | 0.009 | помаранчева ×2 + біла ×1 + чорна ×1 |  |
| 75 | 13 | Кокосовий | coconut brown | kokosowy |  | #965A3E | #9D5D42 | 0.016 | помаранчева ×2 + червона ×1 + синя ×1 |  |
| 76 | 13 | Темно-червоний | dark red | ciemnoczerwony |  | #8B0000 | #974045 | 0.103 | червона ×2 + жовта ×1 + синя ×1 |  |
| 77 | 13 | Верблюжий | camel | wielbłądzi |  | #C19A6B | #BC915F | 0.026 | фіолетова ×2 + жовта ×1 + біла ×1 |  |
| 78 | 13 | Гіркий шоколад | dark chocolate | gorzka czekolada |  | #3D1C02 | #322D29 | 0.063 | чорна ×2 + коричнева ×1 |  |
| 79 | 13 | Пляшковий | bottle green | butelkowa zieleń |  | #006A4E | #146756 | 0.020 | синя ×3 + жовта ×1 |  |
| 80 | 14 | Армійський зелений | army green | wojskowa zieleń |  | #4B5320 | #4E502F | 0.024 | чорна ×3 + жовта ×1 |  |
| 81 | 14 | Королівський синій | royal blue | królewski niebieski |  | #4169E1 | #3262D6 | 0.029 | синя ×3 + біла ×1 |  |
| 82 | 14 | Цитрусовий зелений | citrus green | cytrusowa zieleń |  | #9FD300 | #95D623 | 0.012 | жовта ×3 + ціанова ×1 |  |
| 83 | 14 | Опівнічно-синій | midnight blue | granat nocy | Нічна синява, Нічний | #191970 | #353395 | 0.102 | синя ×3 + червона ×1 |  |
| 84 | 14 | Золотисто-коричневий | golden brown | złotobrązowy |  | #996515 | #8F6133 | 0.033 | коричнева ×3 + жовта ×1 |  |
| 85 | 14 | Мідно-коричневий | copper brown | miedzianobrązowy | Бурбон | #8E5A3B | #966750 | 0.041 | коричнева ×3 + біла ×1 |  |
| 86 | 15 | Темно-оливковий | dark olive | ciemnooliwkowy |  | #556B2F | #536637 | 0.021 | чорна ×2 + жовта ×1 + синя ×1 |  |
| 87 | 15 | Вохра | ochre | ochrowy | Вохристий | #CC7722 | #D37E34 | 0.023 | жовта ×2 + червона ×1 + чорна ×1 |  |
| 88 | 15 | Нефритовий | jade | nefrytowy |  | #4BA37C | #4B9261 | 0.053 | синя ×2 + жовта ×1 + біла ×1 |  |
| 89 | 15 | Багряний | crimson | szkarłatny | Криваво-червоний | #B3122E | #BB3C40 | 0.057 | червона ×2 + жовта ×1 + чорна ×1 |  |
| 90 | 15 | Хакі | khaki | khaki |  | #7C7550 | #7C7851 | 0.008 | фіолетова ×2 + жовта ×1 + синя ×1 |  |
| 91 | 16 | Крокус | crocus | krokusowy |  | #A08ED8 | #9E8ECC | 0.018 | біла ×2 + червона ×1 + ціанова ×1 |  |
| 92 | 16 | Теракотовий | terracotta | terakotowy |  | #C4643F | #C15B3D | 0.022 | помаранчева ×2 + червона ×1 + чорна ×1 |  |
| 93 | 16 | Гіацинтовий | hyacinth | hiacyntowy |  | #6A5ACD | #5F52C2 | 0.031 | синя ×2 + біла ×1 + пурпурова ×1 |  |
| 94 | 16 | Ковила | feather grass | ostnicowy |  | #D8D3BE | #E2CBBB | 0.023 | біла ×2 + коричнева ×1 |  |
| 95 | 16 | Амарантовий | amaranth | amarantowy |  | #E52B50 | #DA304F | 0.021 | пурпурова ×3 + жовта ×1 |  |
| 96 | 16 | Петрель | petrel blue | petrelowy |  | #2E5E73 | #225667 | 0.032 | синя ×3 + помаранчева ×1 |  |
| 97 | 17 | Мусон | monsoon gray | monsunowy |  | #8A8E91 | #7B9195 | 0.021 | синя ×1 + біла ×1 + коричнева ×1 |  |
| 98 | 17 | Свинцевий | lead gray | ołowiany |  | #6E7480 | #606F79 | 0.028 | чорна ×2 + синя ×1 + біла ×1 |  |
| 99 | 17 | Майоліка | majolica blue | kolor majoliki |  | #2B6FB5 | #4473AF | 0.028 | синя ×2 + біла ×1 + чорна ×1 |  |
| 100 | 17 | Хромовий зелений | chrome green | zieleń chromowa |  | #3B7A3A | #356F48 | 0.045 | синя ×2 + жовта ×1 + чорна ×1 |  |
| 101 | 17 | Лавровий | laurel green | laurowy |  | #A9BA9D | #B0C09A | 0.021 | біла ×2 + синя ×1 + помаранчева ×1 |  |
| 102 | 18 | Вишневий | cherry red | wiśniowy |  | #911E42 | #902656 | 0.030 | червона ×3 + чорна ×2 |  |
| 103 | 18 | Морквяний | carrot orange | marchewkowy |  | #ED7014 | #FF6F31 | 0.038 | жовта ×3 + червона ×2 |  |
| 104 | 18 | Трав’яний | grass green | trawiasty | Трав’янисто-зелений | #4CBB17 | #88B237 | 0.068 | жовта ×3 + синя ×2 |  |
| 105 | 18 | Кремовий | cream | kremowy |  | #FFF5C9 | #FFE6C0 | 0.036 | біла ×4 + помаранчева ×1 |  |
| 106 | 18 | Сріблястий | silver | srebrny |  | #B8BEC6 | #BFC0BF | 0.016 | біла ×3 + чорна ×2 | срібний блиск |
| 107 | 18 | Персиковий | peach | brzoskwiniowy |  | #FFB38A | #FFAD8F | 0.018 | біла ×3 + червона ×1 + жовта ×1 |  |
| 108 | 19 | Світло-блакитний | light sky blue | jasnobłękitny |  | #ADD8E6 | #BBD0DE | 0.024 | біла ×3 + синя ×1 + чорна ×1 |  |
| 109 | 19 | Джинсовий | denim | dżinsowy | Денім | #1560BD | #3162B2 | 0.026 | синя ×3 + біла ×1 + чорна ×1 |  |
| 110 | 19 | Медовий | honey | miodowy |  | #E9A23B | #E2982E | 0.028 | жовта ×3 + червона ×1 + чорна ×1 |  |
| 111 | 19 | Рудий | ginger | rudy |  | #C8572A | #D55838 | 0.029 | червона ×2 + жовта ×2 + чорна ×1 |  |
| 112 | 19 | Шоколадний | chocolate | czekoladowy |  | #5C3317 | #5A4134 | 0.045 | чорна ×3 + червона ×1 + жовта ×1 |  |
| 113 | 19 | Темно-синій | dark blue | granatowy |  | #1E2A78 | #333582 | 0.048 | синя ×3 + червона ×1 + чорна ×1 |  |
| 114 | 20 | Бордовий | burgundy | bordowy | Бургунді, Винний, Сангрія | #7B1E2B | #8B393F | 0.068 | червона ×2 + чорна ×2 + жовта ×1 |  |
| 115 | 20 | Бежевий | beige | beżowy |  | #E3CFA8 | #DFD2AD | 0.009 | біла ×3 + чорна ×1 + помаранчева ×1 |  |
| 116 | 20 | Бузковий | lilac | liliowy |  | #C8A2C8 | #C19EC7 | 0.016 | біла ×2 + фіолетова ×2 + чорна ×1 |  |
| 117 | 20 | Пісочний | sand | piaskowy |  | #D9B87A | #D0AF7C | 0.029 | біла ×2 + фіолетова ×2 + жовта ×1 |  |
| 118 | 20 | Лавандовий | lavender | lawendowy |  | #B4A7E6 | #AB9EDB | 0.030 | біла ×2 + фіолетова ×2 + синя ×1 |  |
| 119 | 20 | Бірюзовий | turquoise | turkusowy |  | #1FB5A8 | #6FAAAD | 0.060 | синя ×2 + біла ×2 + зелена ×1 |  |
| 120 | 21 | Золотий | gold | złoty |  | #D4A017 | #D4A127 | 0.006 | жовта ×2 + помаранчева ×2 + чорна ×1 | золотий блиск |
| 121 | 21 | Суничний | strawberry | poziomkowy |  | #E8324A | #EB264B | 0.012 | червона ×4 + жовта ×1 |  |
| 122 | 21 | Блідо-блакитний | pale blue | bladoniebieski |  | #C5E3F6 | #CFE4FB | 0.015 | біла ×4 + синя ×1 |  |
| 123 | 21 | Оливковий | olive | oliwkowy | Маслиновий | #7A7A2A | #7D7F32 | 0.016 | чорна ×3 + жовта ×2 |  |
| 124 | 21 | Асфальтовий | asphalt gray | asfaltowy |  | #4A4D52 | #494949 | 0.017 | чорна ×4 + біла ×1 |  |
| 125 | 21 | Попелястий | ash gray | popielaty | Попелясто-сірий | #B2BEB5 | #BFC0BF | 0.024 | біла ×3 + чорна ×2 |  |
| 126 | 22 | Синій з райдужним блиском | blue with rainbow glitter | niebieski z tęczowym brokatem |  |  | #1F3FBF |  | синя ×1 | райдужний блиск |
| 127 | 22 | Мідний | copper | miedziany |  | #B87333 | #BA7C37 | 0.023 | помаранчева ×2 + чорна ×1 | золотий блиск |
| 128 | 22 | Лісовий | forest green | leśny | Зелений ліс | #228B22 | #448747 | 0.051 | синя ×3 + жовта ×2 |  |
| 129 | 22 | Білий з кришталевим блиском | white with crystal glitter | biały z kryształowym brokatem |  |  | #FFFFFF |  | біла ×1 | кришталевий блиск |
| 130 | 22 | Кавовий | coffee | kawowy |  | #6F4E37 | #694B3A | 0.016 | коричнева ×4 + синя ×1 |  |
| 131 | 22 | Какао | cocoa | kakaowy |  | #875F42 | #875935 | 0.019 | коричнева ×4 + жовта ×1 |  |
| 132 | 23 | Світло-бежевий | light beige | jasnobeżowy |  | #F2E6CF | #F0E3DA | 0.019 | біла ×4 + коричнева ×1 |  |
| 133 | 23 | Синій зі срібним блиском | blue with silver glitter | niebieski ze srebrnym brokatem |  |  | #1F3FBF |  | синя ×1 | срібний блиск |
| 134 | 23 | Канарковий | canary yellow | kanarkowy |  | #FFEF00 | #E9D312 | 0.080 | жовта ×5 + чорна ×1 |  |
| 135 | 23 | Білий з райдужним блиском | white with rainbow glitter | biały z tęczowym brokatem |  |  | #FFFFFF |  | біла ×1 | райдужний блиск |
| 136 | 23 | Перлинний | pearl | perłowy | Жемчужний | #EEE8DC | #E5E5E5 | 0.020 | біла ×4 + чорна ×1 | перламутровий блиск |
| 137 | 23 | Жовтий із золотим блиском | yellow with gold glitter | żółty ze złotym brokatem |  |  | #FFD800 |  | жовта ×1 | золотий блиск |
| 138 | 24 | Кавуновий | watermelon | arbuzowy |  | #F8636E | #FF666F | 0.015 | червона ×2 + біла ×2 + жовта ×1 |  |
| 139 | 24 | Капустяний | cabbage green | kapuściany | Савойський | #9DC183 | #9BBF77 | 0.015 | біла ×2 + зелена ×2 + чорна ×1 |  |
| 140 | 24 | Волошковий | cornflower blue | chabrowy | Васильковий | #6495ED | #5E93EA | 0.010 | синя ×4 + біла ×3 |  |
| 141 | 24 | Мишачий | mouse gray | mysi |  | #9A9590 | #939393 | 0.013 | чорна ×4 + біла ×3 |  |
| 142 | 24 | Блідо-жовтий | pale yellow | bladożółty |  | #FBF3B4 | #FDFCBA | 0.022 | біла ×6 + жовта ×1 |  |
| 143 | 24 | Жовтий з кришталевим блиском | yellow with crystal glitter | żółty z kryształowym brokatem |  |  | #FFD800 |  | жовта ×1 | кришталевий блиск |
| 144 | 25 | Чорний з райдужним блиском | black with rainbow glitter | czarny z tęczowym brokatem |  |  | #1C1C1C |  | чорна ×1 | райдужний блиск |
| 145 | 25 | Смарагдовий | emerald | szmaragdowy |  | #1F9D6B | #4B9261 | 0.036 | синя ×2 + жовта ×1 + біла ×1 | кришталевий блиск |
| 146 | 25 | Виноградний | grape | winogronowy |  | #6F2DA8 | #6D3AA5 | 0.025 | синя ×2 + пурпурова ×2 + біла ×1 |  |
| 147 | 25 | Ліловий | mauve | lila |  | #B666D2 | #C05EC2 | 0.031 | біла ×2 + пурпурова ×2 + синя ×1 |  |
| 148 | 25 | Молочний шоколад | milk chocolate | mleczna czekolada |  | #84563C | #7F5236 | 0.016 | коричнева ×6 + жовта ×1 |  |
| 149 | 25 | Червоний зі срібним блиском | red with silver glitter | czerwony ze srebrnym brokatem |  |  | #E8175D |  | червона ×1 | срібний блиск |
| 150 | 26 | Гірчичний | mustard | musztardowy | Мустард | #D4A82A | #D5A92E | 0.004 | жовта ×4 + червона ×1 + синя ×1 |  |
| 151 | 26 | Пастельно-фіолетовий | pastel violet | pastelowy fiolet |  | #CBB4E0 | #DEB4E4 | 0.029 | біла ×4 + червона ×1 + синя ×1 |  |
| 152 | 26 | Золотисто-жовтий | golden yellow | złocistożółty |  | #FFC30B | #FFC219 | 0.004 | жовта ×7 + червона ×1 |  |
| 153 | 26 | Крижано-білий | ice white | lodowa biel |  | #EEF6FA | #E2EFFD | 0.026 | біла ×7 + синя ×1 |  |
| 154 | 26 | Молочний | milk white | mleczny | Галалітовий, Порцеляновий, Брудно-білий | #FBF8EE | #F0F0F0 | 0.027 | біла ×7 + чорна ×1 |  |
| 155 | 26 | Червоний із золотим блиском | red with gold glitter | czerwony ze złotym brokatem |  |  | #E8175D |  | червона ×1 | золотий блиск |
| 156 | 27 | Бронзовий | bronze | brązowy metaliczny |  | #A8702F | #A67336 | 0.008 | жовта ×2 + чорна ×2 + червона ×1 | золотий блиск |
| 157 | 27 | Ванільний | vanilla | waniliowy |  | #F3E5AB | #EFE6A3 | 0.013 | біла ×4 + жовта ×1 + фіолетова ×1 |  |
| 158 | 27 | Деревний | wood brown | drewniany |  | #A0703C | #A06E3D | 0.006 | жовта ×3 + червона ×2 + синя ×2 |  |
| 159 | 27 | Пастельно-синій | pastel blue | pastelowy niebieski |  | #AEC6E8 | #A7C8E6 | 0.011 | біла ×4 + синя ×2 + чорна ×1 |  |
| 160 | 27 | Осінній лист | autumn leaf | jesienny liść |  | #C26F2C | #C46C37 | 0.014 | жовта ×3 + червона ×2 + чорна ×2 |  |
| 161 | 27 | Зелений із золотим блиском | green with gold glitter | zielony ze złotym brokatem |  |  | #659E3F |  | жовта ×1 + синя ×1 | золотий блиск |
| 162 | 28 | Рожево-персиковий | peach pink | różowo-brzoskwiniowy | Тілесний | #F9C3A8 | #FFC8AF | 0.017 | біла ×5 + червона ×1 + жовта ×1 |  |
| 163 | 28 | Грушевий | pear green | gruszkowy |  | #D1E231 | #CFDD49 | 0.021 | жовта ×3 + біла ×3 + синя ×1 |  |
| 164 | 28 | Ялиновий | spruce green | świerkowy |  | #1F4D36 | #2D4E42 | 0.026 | синя ×3 + чорна ×3 + жовта ×1 |  |
| 165 | 28 | Каштановий | chestnut | kasztanowy |  | #954535 | #8F5039 | 0.026 | чорна ×3 + червона ×2 + жовта ×2 |  |
| 166 | 28 | Океанський синій | ocean blue | oceaniczny niebieski |  | #0E5E9E | #195A9B | 0.012 | синя ×5 + біла ×1 + зелена ×1 |  |
| 167 | 28 | Зелений з райдужним блиском | green with rainbow glitter | zielony z tęczowym brokatem |  |  | #659E3F |  | жовта ×1 + синя ×1 | райдужний блиск |
| 168 | 29 | Пастельно-рожевий | pastel pink | pastelowy róż |  | #F8C8D4 | #F1C4D1 | 0.015 | біла ×5 + червона ×1 + зелена ×1 |  |
| 169 | 29 | Графітовий | graphite | grafitowy |  | #3F4A5A | #344859 | 0.018 | чорна ×4 + синя ×3 + біла ×1 |  |
| 170 | 29 | Морська хвиля | sea wave | kolor morskiej fali |  | #1E9AA0 | #569D9B | 0.038 | синя ×4 + біла ×3 + жовта ×1 |  |
| 171 | 29 | Пастельно-зелений | pastel green | pastelowa zieleń |  | #B7E4C7 | #BEE0BE | 0.014 | біла ×6 + синя ×2 + жовта ×1 |  |
| 172 | 29 | Пастельно-жовтий | pastel yellow | pastelowy żółty |  | #FDFD96 | #ECEF8D | 0.044 | біла ×6 + жовта ×2 + чорна ×1 |  |
| 173 | 29 | Зелений зі срібним блиском | green with silver glitter | zielony ze srebrnym brokatem |  |  | #659E3F |  | жовта ×1 + синя ×1 | срібний блиск |
| 174 | 30 | Пшеничний | wheat | pszeniczny |  | #F5DEB3 | #F0DBAF | 0.011 | біла ×6 + помаранчева ×2 + чорна ×1 |  |
| 175 | 30 | Фламінго | flamingo pink | róż flaminga |  | #FC8EAC | #FF8EAE | 0.006 | біла ×6 + червона ×3 + жовта ×1 |  |
| 176 | 30 | Світло-ліловий | light lilac | jasnoliliowy |  | #DCC6E8 | #D2CAEF | 0.017 | біла ×7 + синя ×2 + червона ×1 |  |
| 177 | 30 | Помаранчевий із золотим блиском | orange with gold glitter | pomarańczowy ze złotym brokatem |  |  | #FF822F |  | жовта ×2 + червона ×1 | золотий блиск |
| 178 | 30 | Алюмінієвий | aluminium | aluminiowy |  | #A8ADB4 | #A7A7A7 | 0.021 | біла ×1 + чорна ×1 | срібний блиск |
| 179 | 30 | Помаранчевий з райдужним блиском | orange with rainbow glitter | pomarańczowy z tęczowym brokatem |  |  | #FF822F |  | жовта ×2 + червона ×1 | райдужний блиск |
| 180 | 31 | Помаранчевий з кришталевим блиском | orange with crystal glitter | pomarańczowy z kryształowym brokatem |  |  | #FF822F |  | жовта ×2 + червона ×1 | кришталевий блиск |
| 181 | 31 | Блакитний зі срібним блиском | light blue with silver glitter | błękitny ze srebrnym brokatem |  |  | #A8CCF8 |  | біла ×2 + синя ×1 | срібний блиск |
| 182 | 31 | Блакитний з райдужним блиском | light blue with rainbow glitter | błękitny z tęczowym brokatem |  |  | #A8CCF8 |  | біла ×2 + синя ×1 | райдужний блиск |
| 183 | 31 | Сірий з райдужним блиском | gray with rainbow glitter | szary z tęczowym brokatem |  |  | #767676 |  | чорна ×2 + біла ×1 | райдужний блиск |
| 184 | 31 | Антрацитовий | anthracite | antracytowy |  | #2B2E33 | #22303B | 0.018 | чорна ×3 + синя ×2 |  |
| 185 | 31 | Темно-пурпуровий | dark purple | ciemnopurpurowy |  | #5A1846 | #572543 | 0.030 | чорна ×3 + червона ×2 |  |
| 186 | 32 | Платиновий | platinum | platynowy |  | #D9D6CF | #DDDDDD | 0.023 | біла ×3 + чорна ×1 | срібний блиск |
| 187 | 32 | Рожевий з перламутровим блиском | pink with pearl glitter | różowy z perłowym brokatem |  |  | #FFA5DA |  | біла ×3 + червона ×1 | перламутровий блиск |
| 188 | 32 | Бурштиновий | amber | bursztynowy |  | #F0A202 | #FFAB24 | 0.035 | жовта ×4 + червона ×1 |  |
| 189 | 32 | Незабудковий | forget-me-not blue | niezapominajkowy |  | #7EB6E8 | #93BEF5 | 0.037 | біла ×3 + синя ×2 |  |
| 190 | 32 | Гальковий | pebble gray | kamyczkowy |  | #9E9A93 | #8B8B8B | 0.052 | чорна ×3 + біла ×2 |  |
| 191 | 32 | Рожевий з райдужним блиском | pink with rainbow glitter | różowy z tęczowym brokatem |  |  | #FFA5DA |  | біла ×3 + червона ×1 | райдужний блиск |
| 192 | 33 | Кобальтовий | cobalt blue | kobaltowy |  | #0047AB | #1C42A9 | 0.016 | синя ×5 + чорна ×1 |  |
| 193 | 33 | Рожевий із золотим блиском | pink with gold glitter | różowy ze złotym brokatem |  |  | #FFA5DA |  | біла ×3 + червона ×1 | золотий блиск |
| 194 | 33 | Лілейний | lily white | liliowa biel |  | #F6EAF6 | #F4E8F7 | 0.007 | біла ×5 + фіолетова ×1 |  |
| 195 | 33 | Фіолетовий з перламутровим блиском | purple with pearl glitter | fioletowy z perłowym brokatem |  |  | #9558A9 |  | червона ×1 + синя ×1 + біла ×1 | перламутровий блиск |
| 196 | 33 | Хвойний | conifer green | iglasty |  | #2E5A3A | #395E40 | 0.020 | синя ×2 + чорна ×2 + жовта ×1 |  |
| 197 | 33 | Тропічний ліс | rainforest green | las tropikalny |  | #01796F | #2B7B67 | 0.022 | синя ×3 + жовта ×1 + біла ×1 |  |
| 198 | 34 | Світло-оливковий | light olive | jasnooliwkowy |  | #B8B56A | #AAAF6D | 0.027 | біла ×2 + чорна ×2 + жовта ×1 |  |
| 199 | 34 | Мокрий асфальт | wet asphalt | mokry asfalt |  | #34393E | #363636 | 0.014 | чорна ×6 + біла ×1 |  |
| 200 | 34 | Аметистовий | amethyst | ametystowy |  | #9966CC | #915AC2 | 0.034 | синя ×1 + біла ×1 + пурпурова ×1 | кришталевий блиск |
| 201 | 34 | Коричневий із золотим блиском | brown with gold glitter | brązowy ze złotym brokatem |  |  | #784B38 |  | чорна ×2 + червона ×1 + жовта ×1 | золотий блиск |
| 202 | 34 | Грозове небо | stormy sky | burzowe niebo |  | #4F5B6E | #456480 | 0.034 | синя ×2 + чорна ×2 + біла ×1 |  |
| 203 | 34 | Гранатовий | pomegranate red | czerwień granatu |  | #A4202F | #A7364A | 0.042 | червона ×3 + жовта ×1 + синя ×1 |  |
| 204 | 35 | Мальва | mallow | malwowy |  | #C18FB4 | #B37CA1 | 0.057 | біла ×2 + чорна ×2 + червона ×1 |  |
| 205 | 35 | Лляний | flax | lniany | Лляно-білий | #EEDC82 | #EADE8A | 0.009 | біла ×3 + жовта ×1 + коричнева ×1 |  |
| 206 | 35 | Світло-сірий зі срібним блиском | light gray with silver glitter | jasnoszary ze srebrnym brokatem |  |  | #CDCDCD |  | біла ×2 + чорна ×1 | срібний блиск |
| 207 | 35 | Заячий | hare gray | zajęczy |  | #A39A8C | #A79F91 | 0.015 | біла ×2 + коричнева ×2 + синя ×1 |  |
| 208 | 35 | Тіффані | Tiffany blue | kolor Tiffany |  | #81D8D0 | #98D9DD | 0.031 | біла ×3 + чорна ×1 + ціанова ×1 |  |
| 209 | 35 | Ірис | iris | irysowy |  | #5A4FCF | #464DC2 | 0.036 | синя ×3 + біла ×1 + пурпурова ×1 |  |
| 210 | 36 | Зелений чай | green tea | zielona herbata | Чайний | #B5C78A | #BFC488 | 0.014 | біла ×3 + чорна ×2 + жовта ×1 |  |
| 211 | 36 | Слонова кістка | ivory | kość słoniowa | Антично-білий | #F4EBD0 | #FFEED3 | 0.018 | біла ×6 + помаранчева ×1 |  |
| 212 | 36 | Кремовий з перламутровим блиском | cream with pearl glitter | kremowy z perłowym brokatem |  |  | #FFE6C0 |  | біла ×4 + помаранчева ×1 | перламутровий блиск |
| 213 | 36 | Сигнальний жовтий | signal yellow | żółty sygnałowy |  | #F9A800 | #EAA929 | 0.024 | жовта ×4 + червона ×1 + чорна ×1 |  |
| 214 | 36 | Малахітовий | malachite | malachitowy |  | #1F8F5F | #168C62 | 0.012 | ціанова ×3 + чорна ×2 + жовта ×1 |  |
| 215 | 36 | Коричний | cinnamon | cynamonowy |  | #B5652B | #B36B34 | 0.014 | коричнева ×3 + жовта ×2 + червона ×1 |  |
| 216 | 37 | Орхідеєвий | orchid | orchideowy |  | #DA70D6 | #D579D3 | 0.022 | біла ×3 + пурпурова ×2 + синя ×1 |  |
| 217 | 37 | Димчастий | smoky gray | dymny |  | #8A8D91 | #838383 | 0.033 | чорна ×5 + біла ×3 |  |
| 218 | 37 | Небесний зі срібним блиском | sky blue with silver glitter | niebiański błękit ze srebrnym brokatem |  |  | #A2BCCF |  | біла ×2 + синя ×1 + чорна ×1 | срібний блиск |
| 219 | 37 | Рубіновий | ruby | rubinowy |  | #C0103F | #C63247 | 0.038 | червона ×3 + жовта ×1 + чорна ×1 | кришталевий блиск |
| 220 | 37 | Папоротевий | fern green | paprociowy |  | #4F7942 | #477942 | 0.009 | синя ×3 + жовта ×2 + чорна ×2 |  |
| 221 | 37 | Сивий | silver gray | siwy |  | #C5C6C7 | #BEC8CE | 0.012 | біла ×4 + чорна ×2 + синя ×1 |  |
| 222 | 38 | Каррі | curry | curry |  | #D1A30F | #CEA12E | 0.015 | жовта ×4 + чорна ×2 + червона ×1 |  |
| 223 | 38 | Сталевий синій | steel blue | stalowoniebieski | Захисний синій | #4682B4 | #5580AD | 0.017 | синя ×3 + біла ×2 + чорна ×2 |  |
| 224 | 38 | Світло-зелений з кришталевим блиском | light green with crystal glitter | jasnozielony z kryształowym brokatem |  |  | #ABD379 |  | біла ×2 + жовта ×1 + синя ×1 | кришталевий блиск |
| 225 | 38 | Металевий | metallic gray | metaliczny szary |  | #7F858C | #7F878C | 0.006 | чорна ×3 + біла ×2 + синя ×1 | срібний блиск |
| 226 | 38 | Тюльпановий | tulip | tulipanowy |  | #B5427F | #BE4584 | 0.020 | червона ×3 + біла ×2 + чорна ×2 |  |
| 227 | 38 | Морська зелень | sea green | morska zieleń |  | #2E8B57 | #378053 | 0.032 | синя ×4 + жовта ×2 + біла ×1 |  |
| 228 | 39 | Темно-бордовий | dark burgundy | ciemnobordowy |  | #4E0F1A | #593238 | 0.091 | чорна ×4 + червона ×2 + жовта ×1 |  |
| 229 | 39 | Папірусний | papyrus | papirusowy | Пергаментний | #F0E5C4 | #EBE3C9 | 0.012 | біла ×5 + чорна ×1 + помаранчева ×1 |  |
| 230 | 39 | М’ятний з перламутровим блиском | mint with pearl glitter | miętowy z perłowym brokatem |  |  | #9DCAA9 |  | біла ×2 + синя ×1 + зелена ×1 | перламутровий блиск |
| 231 | 39 | М’ятний зі срібним блиском | mint with silver glitter | miętowy ze srebrnym brokatem |  |  | #9DCAA9 |  | біла ×2 + синя ×1 + зелена ×1 | срібний блиск |
| 232 | 39 | Перламутрово-фіолетовий | pearly violet | perłowy fiolet |  | #B39DCF | #A598DB | 0.033 | біла ×3 + синя ×2 + червона ×1 | перламутровий блиск |
| 233 | 39 | Геранієвий | geranium red | pelargoniowy |  | #E8473F | #E44A39 | 0.011 | червона ×4 + жовта ×3 + чорна ×1 |  |
| 234 | 40 | Барвінковий | periwinkle | barwinkowy | Перванш | #9AA8E8 | #97A1E3 | 0.019 | біла ×4 + синя ×3 + червона ×1 |  |
| 235 | 40 | Шафрановий | saffron | szafranowy |  | #F4C430 | #F2BB21 | 0.022 | жовта ×6 + червона ×1 + чорна ×1 |  |
| 236 | 40 | Персиковий з перламутровим блиском | peach with pearl glitter | brzoskwiniowy z perłowym brokatem |  |  | #FFAD8F |  | біла ×3 + червона ×1 + жовта ×1 | перламутровий блиск |
| 237 | 40 | Аквамарин | aquamarine | akwamaryna |  | #6FD8C4 | #64D7C2 | 0.010 | біла ×3 + ціанова ×2 + зелена ×1 | кришталевий блиск |
| 238 | 40 | Сапфіровий | sapphire | szafirowy |  | #0F52BA | #2450B7 | 0.012 | синя ×5 + біла ×1 + чорна ×1 | кришталевий блиск |
| 239 | 40 | Сизо-блакитний | gray blue | szaroniebieski |  | #7393B3 | #729BC2 | 0.027 | синя ×3 + біла ×3 + чорна ×2 |  |
| 240 | 41 | Попелясто-рожевий | ash rose | popielaty róż |  | #C4A0A3 | #C39B97 | 0.018 | фіолетова ×4 + біла ×3 + жовта ×1 |  |
| 241 | 41 | Гвоздиковий | carnation pink | goździkowy |  | #F27D9B | #FF81A3 | 0.027 | біла ×5 + червона ×3 + жовта ×1 |  |
| 242 | 41 | Темно-синій зі срібним блиском | dark blue with silver glitter | granatowy ze srebrnym brokatem |  |  | #333582 |  | синя ×3 + червона ×1 + чорна ×1 | срібний блиск |
| 243 | 41 | Пудровий | powder pink | pudrowy róż |  | #F1D3CF | #FFD6C2 | 0.029 | біла ×7 + червона ×1 + жовта ×1 |  |
| 244 | 41 | Іржавий | rust | rdzawy |  | #A9461D | #A94D3F | 0.032 | червона ×4 + жовта ×3 + синя ×2 |  |
| 245 | 41 | Лілово-рожевий | mauve pink | liliowo-różowy |  | #D291BC | #D291BB | 0.001 | біла ×5 + чорна ×3 + червона ×2 |  |
| 246 | 42 | Фарфоровий | porcelain blue | porcelanowy niebieski |  | #4E7FC0 | #4E81C3 | 0.006 | синя ×5 + біла ×3 + чорна ×2 |  |
| 247 | 42 | Обсидіановий | obsidian | obsydianowy |  | #2A2730 | #222A30 | 0.016 | чорна ×2 + синя ×1 | кришталевий блиск |
| 248 | 42 | Темно-синій з райдужним блиском | dark blue with rainbow glitter | granatowy z tęczowym brokatem |  |  | #333582 |  | синя ×3 + червона ×1 + чорна ×1 | райдужний блиск |
| 249 | 42 | Цинковий | zinc | cynkowy |  | #BAC4C8 | #CDCDCD | 0.037 | біла ×2 + чорна ×1 | срібний блиск |
| 250 | 42 | Темно-синій із золотим блиском | dark blue with gold glitter | granatowy ze złotym brokatem |  |  | #333582 |  | синя ×3 + червона ×1 + чорна ×1 | золотий блиск |
| 251 | 42 | Лазурно-синій | lapis blue | lazurowoniebieski |  | #1E5FC6 | #2A56CF | 0.027 | синя ×4 + біла ×1 |  |
| 252 | 43 | Шартрез | chartreuse | chartreuse |  | #C9E52E | #CBD01F | 0.053 | жовта ×4 + синя ×1 |  |
| 253 | 43 | Берлінська лазур | Prussian blue | błękit pruski |  | #003153 | #1F3F68 | 0.063 | синя ×3 + чорна ×2 |  |
| 254 | 43 | Клематіс | clematis | powojnikowy |  | #8A5AA8 | #8358AA | 0.015 | фіолетова ×4 + синя ×1 |  |
| 255 | 43 | Бежевий із золотим блиском | beige with gold glitter | beżowy ze złotym brokatem |  |  | #DFD2AD |  | біла ×3 + чорна ×1 + помаранчева ×1 | золотий блиск |
| 256 | 43 | Махагоновий | mahogany | mahoniowy |  | #7C2E1E | #7E423B | 0.050 | коричнева ×4 + червона ×1 |  |
| 257 | 43 | Онікс | onyx | onyksowy |  | #353839 | #3E3E3E | 0.026 | чорна ×5 + біла ×1 |  |
| 258 | 44 | Бежевий з перламутровим блиском | beige with pearl glitter | beżowy z perłowym brokatem |  |  | #DFD2AD |  | біла ×3 + чорна ×1 + помаранчева ×1 | перламутровий блиск |
| 259 | 44 | Фуксин | fuchsine | fuksynowy |  | #C1157A | #C11978 | 0.005 | пурпурова ×5 + чорна ×1 |  |
| 260 | 44 | Бузковий з райдужним блиском | lilac with rainbow glitter | liliowy z tęczowym brokatem |  |  | #C19EC7 |  | біла ×2 + фіолетова ×2 + чорна ×1 | райдужний блиск |
| 261 | 44 | Пурпурно-синій | purple blue | purpurowoniebieski |  | #4B3BAA | #494CB0 | 0.040 | синя ×3 + червона ×1 + біла ×1 |  |
| 262 | 44 | Полинний | wormwood green | piołunowy |  | #9AA88B | #9EA890 | 0.009 | біла ×2 + чорна ×2 + зелена ×1 |  |
| 263 | 44 | Оливково-коричневий | olive brown | oliwkowobrązowy |  | #645403 | #595C31 | 0.037 | чорна ×5 + жовта ×2 |  |
| 264 | 45 | Кіновар | vermilion | cynobrowy |  | #E34234 | #F74837 | 0.042 | червона ×4 + жовта ×3 |  |
| 265 | 45 | Лавандовий зі срібним блиском | lavender with silver glitter | lawendowy ze srebrnym brokatem |  |  | #AB9EDB |  | біла ×2 + фіолетова ×2 + синя ×1 | срібний блиск |
| 266 | 45 | Тиціановий | Titian red | tycjanowski |  | #BD4F3F | #BD493E | 0.012 | червона ×3 + жовта ×2 + синя ×1 |  |
| 267 | 45 | Маренго | marengo | kolor marengo |  | #4C5866 | #415563 | 0.019 | чорна ×3 + синя ×2 + біла ×1 |  |
| 268 | 45 | Кварцовий | quartz | kwarcowy |  | #D9D7DC | #CADAE5 | 0.021 | біла ×4 + синя ×1 + чорна ×1 |  |
| 269 | 45 | Ісландський зелений | Icelandic green | islandzka zieleń |  | #5C9E7D | #509983 | 0.023 | синя ×3 + біла ×2 + жовта ×1 |  |
| 270 | 46 | Амарантово-пурпуровий | amaranth purple | amarantowopurpurowy |  | #AB274F | #B3314F | 0.025 | червона ×4 + жовта ×1 + синя ×1 |  |
| 271 | 46 | Космічний пил | cosmic dust | kosmiczny pył |  | #3B3550 | #3D3652 | 0.006 | чорна ×2 + червона ×1 + ціанова ×1 | райдужний блиск |
| 272 | 46 | Бірюзовий з райдужним блиском | turquoise with rainbow glitter | turkusowy z tęczowym brokatem |  |  | #6FAAAD |  | синя ×2 + біла ×2 + зелена ×1 | райдужний блиск |
| 273 | 46 | Бристольський синій | Bristol blue | bristolski niebieski |  | #2B5FA8 | #2857B5 | 0.032 | синя ×4 + біла ×1 + чорна ×1 |  |
| 274 | 46 | Кипарисовий | cypress green | cyprysowy |  | #2E4F3A | #28594A | 0.034 | синя ×3 + чорна ×2 + жовта ×1 |  |
| 275 | 46 | Кумачевий | turkey red | kumaczowy |  | #DA2C38 | #CE2C4C | 0.035 | червона ×4 + жовта ×1 + чорна ×1 |  |
| 276 | 47 | Хризопразовий | chrysoprase | chryzoprazowy |  | #6FC59B | #91C697 | 0.035 | біла ×3 + синя ×2 + жовта ×1 |  |
| 277 | 47 | Темно-зелений з райдужним блиском | dark green with rainbow glitter | ciemnozielony z tęczowym brokatem |  |  | #2F784C |  | синя ×2 + жовта ×1 | райдужний блиск |
| 278 | 47 | Бірюзовий зі срібним блиском | turquoise with silver glitter | turkusowy ze srebrnym brokatem |  |  | #6FAAAD |  | синя ×2 + біла ×2 + зелена ×1 | срібний блиск |
| 279 | 47 | Космічний синій | space blue | kosmiczny niebieski |  | #1D2A5C | #303566 | 0.048 | синя ×3 + чорна ×2 + червона ×1 |  |
| 280 | 47 | Камея | cameo pink | kamea |  | #EFBBCC | #EDB9C8 | 0.007 | біла ×4 + червона ×1 + зелена ×1 |  |
| 281 | 47 | Екзотичний зелений | exotic green | egzotyczna zieleń |  | #00C08B | #22C189 | 0.007 | ціанова ×3 + біла ×2 + жовта ×1 |  |
| 282 | 48 | Неаполітанський жовтий | Naples yellow | żółcień neapolitańska |  | #FADA5E | #FFDF58 | 0.017 | біла ×3 + жовта ×2 + помаранчева ×1 |  |
| 283 | 48 | Лаймовий із золотим блиском | lime with gold glitter | limonkowy ze złotym brokatem |  |  | #BBCA26 |  | жовта ×3 + синя ×1 | золотий блиск |
| 284 | 48 | Палевий | fawn | płowożółty |  | #E5C68A | #E4BF80 | 0.018 | біла ×3 + помаранчева ×2 + чорна ×1 |  |
| 285 | 48 | Авіаційний | air force blue | lotniczy błękit |  | #5D8AA8 | #5191AF | 0.021 | синя ×3 + біла ×2 + зелена ×1 |  |
| 286 | 48 | Миртовий | myrtle green | mirtowy |  | #21421E | #354932 | 0.046 | чорна ×4 + жовта ×1 + ціанова ×1 |  |
| 287 | 48 | Олов’яний | pewter | cynowy |  | #918E8A | #939393 | 0.017 | чорна ×4 + біла ×3 | срібний блиск |
| 288 | 49 | Базальтовий | basalt | bazaltowy |  | #4C4C4E | #505050 | 0.014 | чорна ×7 + біла ×2 |  |
| 289 | 49 | Блідо-блакитний з кришталевим блиском | pale blue with crystal glitter | bladoniebieski z kryształowym brokatem |  |  | #CFE4FB |  | біла ×4 + синя ×1 | кришталевий блиск |
| 290 | 49 | Сепія | sepia | sepiowy |  | #704214 | #715733 | 0.058 | коричнева ×3 + чорна ×2 + жовта ×1 |  |
| 291 | 49 | Дика орхідея | wild orchid | dziki storczyk |  | #D470A2 | #CF72AB | 0.015 | біла ×3 + червона ×2 + чорна ×2 |  |
| 292 | 49 | Фікус | ficus green | kolor fikusa |  | #4E7A3A | #5B7539 | 0.020 | чорна ×3 + жовта ×2 + синя ×2 |  |
| 293 | 49 | Чортополох | thistle | ostowy |  | #C9A8C9 | #D7ACC8 | 0.025 | біла ×4 + чорна ×2 + червона ×1 |  |
| 294 | 49 | Алізариновий | alizarin crimson | alizarynowy | Мареновий | #D3212D | #DA3B3F | 0.037 | червона ×4 + жовта ×2 + чорна ×1 |  |
| 295 | 50 | Кедровий | cedar green | cedrowy |  | #3B5A40 | #43684B | 0.046 | синя ×4 + жовта ×2 + червона ×1 |  |
| 296 | 50 | Шамуа | chamois | zamszowy |  | #EED9A4 | #EACC94 | 0.034 | біла ×4 + помаранчева ×2 + чорна ×1 |  |
| 297 | 50 | Пастельно-рожевий з кришталевим блиском | pastel pink with crystal glitter | pastelowy róż z kryształowym brokatem |  |  | #F1C4D1 |  | біла ×5 + червона ×1 + зелена ×1 | кришталевий блиск |
| 298 | 50 | Геліотроп | heliotrope | heliotropowy |  | #B062D0 | #AE5DC2 | 0.022 | біла ×3 + пурпурова ×3 + синя ×2 |  |
| 299 | 50 | Вірідіан | viridian | wirydian |  | #40826D | #398564 | 0.020 | синя ×5 + жовта ×2 + біла ×2 |  |
| 300 | 50 | Екрю | ecru | ecru |  | #E7DCC2 | #DDDACA | 0.019 | біла ×6 + чорна ×2 + помаранчева ×1 |  |


## 📄 docs/games/implemented/змішувач_кольорів/art_color_mixer.md

> Пакет завдань: тут лише паспорт гри. Усі завдання — у `docs/games/implemented/змішувач_кольорів/art_color_mixer.md`.

### 🎨 Змішувач Кольорів

- місце: rewrite (повністю замінити вміст і дошку наявної гри `art:mixer`; `id`, `gameId` і `publishDate` лишаються)
- галактика: art
- гра: mixer
- gameId: art_color_mixer, вік: 4–10, зірочки: 1–3
- progression: path, рівнів (steps): 50, tasksPerLevel: 10 (5 нових + 5 повторення), вікно повторення: 5 — по одному з кожного рівня (`ПРАВИЛА_ІГОР.md`, правило 1)
- механіка: UI_COLOR_MIX — переписана дошка (див. «Механіка»), hasText: true
- мови: uk, en, pl (основна — uk)
- зображення: ні (зразок і чаша малюються кодом; на завершенні — емодзі предмета з `target.emoji`)
- підказки: драбина з 3 — візуальні + коротка фраза: 1 `compare` (зразок поруч із сумішшю) → 2 `pulse:<тюбики>` (блимають потрібні тюбики й блиск) → 3 `ghost:answer` (напівпрозорі краплі рецепта над тюбиками)
- факти: так, по 1 на завдання

**Що робить дитина.** Бачить зразок кольору й назву, капає фарби в чашу, і чаша **одразу** показує
суміш — навіть коли дитина пішла не тим шляхом. Будь-яку краплю можна забрати. Завдання
завершується й дитину вітають **лише** тоді, коли в чаші вийшов саме цей колір (і з тим самим блиском).

**Картка гри** (`config` / `cards`):

| | uk | en | pl |
| --- | --- | --- | --- |
| label | Змішувач Кольорів | Color Mixer | Mieszalnik Kolorów |
| blurb | Капай фарби в чашу і змішуй 300 кольорів — від зеленого до кіноварі, з блиском і без | Drip paints into a bowl and mix 300 colors — from green to vermilion, with glitter or without | Kapnij farby do miski i zmieszaj 300 kolorów — od zielonego po cynober, z brokatem i bez |
| intro | Подивись на зразок і капни фарби в чашу. Чаша одразу покаже, що вийшло: світліше, темніше чи вже саме те! | Look at the sample and drip paints into the bowl. It shows at once what you made: lighter, darker or just right! | Spójrz na wzór i kapnij farby do miski. Od razu zobaczysz, co wyszło: jaśniej, ciemniej czy w sam raz! |

#### Математика

U₀ = 50 × 5 = 250, запас 20 % → U = 300; є: 300 (264 кольори + 36 блискучих варіантів знайомих кольорів); підказок: 900; фактів: 300; мов: 3

Зі списку в 300 назв синоніми й майже однакові відтінки злито в один колір (назва-синонім живе
в каталозі; сам список злиття — нижче), русизми прибрано. Кожен колір — одне завдання; 36 завдань —
знайомий колір із блиском («рожевий з перламутровим блиском»), щоб блиск був не лише в металевих
кольорах. Повний перелік із рецептами — `кольори_за_складністю.md` у цій самій папці.

Злито: Помаранчевий ← Оранж, Жовто-гарячий; Бордовий ← Бургунді, Винний, Сангрія; Фуксія ← Маджента; Карміновий ← Кошеніль; Багряний ← Криваво-червоний; Алізариновий ← Мареновий; Рожево-персиковий ← Тілесний; Вохра ← Вохристий; Гірчичний ← Мустард; Кукурудзяний ← Маїсовий; Лляний ← Лляно-білий; Мідно-коричневий ← Бурбон; Слонова кістка ← Антично-білий; Бісквітний ← Мигдалевий; М’ятний ← М’ятно-зелений; Фісташковий ← Фісташково-зелений; Трав’яний ← Трав’янисто-зелений; Оливковий ← Маслиновий; Зелений чай ← Чайний; Лісовий ← Зелений ліс; Моховий ← Зелень моху; Капустяний ← Савойський; Волошковий ← Васильковий; Лазуровий ← Азур; Джинсовий ← Денім; Барвінковий ← Перванш; Крижаний ← Льодистий; Опівнічно-синій ← Нічна синява, Нічний; Сталевий синій ← Захисний синій; Білий ← Сніжно-білий; Чорний ← Ебонітовий; Попелястий ← Попелясто-сірий; Перлинний ← Жемчужний; Молочний ← Галалітовий, Порцеляновий, Брудно-білий; Крейдяний ← Алебастровий; Папірусний ← Пергаментний. Прибрано як незрозуміле: «Ніфритово-синій» (описка, такого кольору немає).

#### Механіка — UI_COLOR_MIX (переписати повністю)

Нинішній `ColorMixLayout` (чаша зі смужками, сама виливається й трусить на хибному рецепті,
рецепт — набір без кількостей) **замінюється**. Тип `ColorMixPayload`, `isRecipe`, а також
`PAINTS` / `MIXES` / `STEPS` / `MIX_STAGES` / `mixKind` у `games/art/content/data.ts` для змішувача
йдуть геть. `COLORS` і `LEARN_STEPS` лишаються: ними живе «Вивчаємо кольори» (`art:colors`), яку
не чіпаємо. У картці гри `mechanics` — `Mechanics.ColorMix` (зараз помилково `DragMatch`),
`steps: 50`, `tasksPerLevel: 10`, `difficulty: [1, 3]`.

##### Екран (зверху вниз, телефон без прокрутки)

1. **Завдання** з 🔊 («Зроби кораловий колір.»).
2. **Сцена**: ліворуч **зразок** — коло цільового кольору `target.hex` (з ефектом блиску, якщо `target.glitter`),
   під ним назва кольору; праворуч **чаша** з поточною сумішшю. Між ними — місце для стрілки підказки `compare`.
3. **Тюбики** — 5–8 (`tubes`), кожен: кругла пляма кольору + назва фарби (`tubeName` у мові екрана);
   ≥ 56 px, у два ряди, якщо їх більше шести.
4. **Полиця блисків** (`glitters`, 0–5) — лише в завданнях, де колір із блиском (`target.glitter`); на полиці — усі відкриті блиски.
5. **Ряд крапель** під сценою: кожна налита крапля — крапелька кольору свого тюбика, у порядку, як падали,
   далі контури вільного місця (`maxDrops` = 12). Над кожним тюбиком — стільки маленьких крапельок, скільки
   його в чаші. Кнопок «забрати» / «вилити» немає: тап на чашу забирає останню краплю, тап на краплю в ряду —
   саме її; якщо затримати палець на ряду, краплі збільшуються, ковзанням уліво-вправо вибирається одна,
   і коли палець відпущено — її забрано.

##### Дії і миттєвий колір

- Тап на тюбик = **одна крапля**: крапля падає в чашу, і чаша **одразу** (плавний перехід ≤ 250 мс)
  набуває кольору суміші всіх крапель. Ніяких смуг: завжди суміш.
- Суміш рахується моделлю пігментів Кубелки–Мунка — бібліотека **spectral.js 3.0.0** (MIT,
  `npm i spectral.js@3.0.0`): `spectral.mix([color(tube), drops], …).toString()`. Саме нею
  пораховано `target.hex` у цьому паку (той самий рецепт дає рівно той самий колір). Звичайне
  середнє RGB не годиться: жовта + синя дало б сіру, а не зелену.
- Одна крапля одного тюбика — колір самого тюбика.
- Тап на блиск — додає його в чашу (ефект поверх кольору, колір не змінює); інший блиск заміняє
  попередній; тап на той самий — прибирає. У чаші не більше одного блиску.
- Чаша повна (`maxDrops`) — тюбики трохи бліднуть, обідок чаші світиться (тап забирає краплю). Нічого не скидається саме.

##### Коли завдання розв’язане

Після кожної дії гра перевіряє: **(а)** пропорції крапель у чаші дорівнюють `recipe` з точністю
до множника (2 : 6 — те саме, що 1 : 3), **або (б)** відстань OKLab між сумішшю і `target.hex` ≤ 0.012
(дитина знайшла інший шлях до того самого кольору) — **і** блиск у чаші той, що `glitter` (або обидва `null`).
Тоді чаша булькає, колір перетікає на зразок, емодзі предмета (`target.emoji`) «фарбується», з’являється
назва кольору, звук успіху, `callbacks.onSuccess()`, потім факт. Найменша відстань між двома
кольорами гри без блиску — 0.024, тож поріг 0.012 не сплутає сусідів.

**Нуль агресії:** ні трусіння, ні автоматичного виливання, ні звуку помилки. Для драбини підказок
гра тихо рахує «помилки» (`callbacks.onMistake()`): (1) капнули фарбу, якої немає в `recipe` — раз на
кожен такий тюбик; (2) крапель стало на 2 більше за суму `recipe`, а кольору немає — і далі раз на кожні
+3 краплі. Забрана крапля — не помилка. Поріг першої
сходинки — звичайний (дві помилки, на повторі — одна).

##### Підказки на дошці (`hints[].board`)

| `board` | Що показує дошка |
| --- | --- |
| `compare` | Чаша ділиться навпіл: ліва половина — суміш зараз, права — зразок. Між зразком і чашею — піктограма напряму, порахована наживо з OKLab: ☀️ «світліше», 🌙 «темніше», 🔥 «тепліше», ❄️ «холодніше», 🌈 «яскравіше», 🌫️ «спокійніше». Назву тюбика не показує. Лишається до кінця завдання. |
| `pulse:<tube>,<tube>[,glitter:<id>]` | Потрібні тюбики (і блиск) м’яко блимають (`::after`-кільце, `transform`/`opacity`), решта бліднуть до 50 %. |
| `ghost:answer` | Над кожним потрібним тюбиком напівпрозорі краплі за рецептом (●●● над білою, ● над червоною), над блиском — ✨. Зайві краплі в ряду під чашею (фарба не з рецепта або понад рецепт) блимають, обідок чаші світиться. Капає дитина сама. |

##### Тюбики

Готові тюбики (зелена, помаранчева, фіолетова, коричнева) — **рівно** той колір, який дитина вже
змішала сама на ранніх рівнях; так готова фарба — не новий колір, а скорочення. Одним тюбиком
розв’язується лише колір, що має назву самого тюбика (червоний, жовтий, синій, білий, чорний,
пурпуровий, ціановий).

| id | hex | uk (наз. / род.) | en | pl (mian. / dop.) | з рівня | що це |
| --- | --- | --- | --- | --- | --- | --- |
| `red` | #E8175D | червона / червоної | red | czerwona / czerwonej | 1 | основна |
| `yellow` | #FFD800 | жовта / жовтої | yellow | żółta / żółtej | 1 | основна |
| `blue` | #1F3FBF | синя / синьої | blue | niebieska / niebieskiej | 1 | основна |
| `white` | #FFFFFF | біла / білої | white | biała / białej | 1 | основна |
| `black` | #1C1C1C | чорна / чорної | black | czarna / czarnej | 1 | основна |
| `green` | #659E3F | зелена / зеленої | green | zielona / zielonej | 5 | готова: жовта ×1 + синя ×1 |
| `orange` | #FF822F | помаранчева / помаранчевої | orange | pomarańczowa / pomarańczowej | 5 | готова: жовта ×2 + червона ×1 |
| `violet` | #9558A9 | фіолетова / фіолетової | purple | fioletowa / fioletowej | 6 | готова: червона ×1 + синя ×1 + біла ×1 |
| `brown` | #784B38 | коричнева / коричневої | brown | brązowa / brązowej | 11 | готова: чорна ×2 + червона ×1 + жовта ×1 |
| `magenta` | #D1137A | пурпурова / пурпурової | magenta | purpurowa / purpurowej | 5 | основна |
| `cyan` | #0098D4 | ціанова / ціанової | cyan | cyjanowa / cyjanowej | 7 | основна |

Що на столі: ступінь 1 — п’ять основних (червона, жовта, синя, біла, чорна); далі до них додаються тюбики
рецепта і вже відкриті готові тюбики, найближчі за кольором до зразка. Стіл росте (не більше ніж): 6 тюбиків (з 5-го), 7 тюбиків (з 9-го), 8 тюбиків (з 37-го). Список
тюбиків кожного завдання вже в `payload.tubes`.

##### Блиски

| id | uk (наз. / оруд.) | en | pl (mian. / narz.) | як виглядає | з рівня |
| --- | --- | --- | --- | --- | --- |
| `gold` | золотий / золотим | gold | złoty / złotym | теплі золоті іскри | 21 |
| `silver` | срібний / срібним | silver | srebrny / srebrnym | холодні срібні іскри | 18 |
| `pearl` | перламутровий / перламутровим | pearl | perłowy / perłowym | м'який перламутровий перелив | 23 |
| `crystal` | кришталевий / кришталевим | crystal | kryształowy / kryształowym | гострі білі зірочки-відблиски | 22 |
| `rainbow` | райдужний / райдужним | rainbow | tęczowy / tęczowym | райдужний перелив | 22 |

##### Вступи (`introFor(step)`)

Рівень, де починається ступінь, називає його; новий тюбик і новий блиск — на рівні, де вони вперше потрібні.

| Рівень | uk | en | pl |
| --- | --- | --- | --- |
| 1 | Капай фарби в чашу — вона одразу покаже, що вийшло. Інколи однієї фарби треба більше крапель, ніж іншої! | Drip paints into the bowl — it shows the mix at once. Sometimes one paint needs more drops than another! | Kapnij farby do miski — od razu pokaże, co wyszło. Czasem jednej farby trzeba więcej kropli niż drugiej! |
| 5 | Тепер кольори з трьох крапель. На столі нові фарби: зелена (це жовта із синьою), помаранчева (це червона з жовтою) і яскрава пурпурова. | Now colors take three drops. New paints on the table: green (yellow with blue), orange (red with yellow) and bright magenta. | Teraz kolory potrzebują trzech kropli. Na stole nowe farby: zielona (żółta z niebieską), pomarańczowa (czerwona z żółtą) i jaskrawa purpurowa. |
| 6 | На столі нова фарба — фіолетова. Це той самий колір, що виходить із червоної, синьої і білої. | A new paint on the table: purple. It is the same color you get from red, blue and white. | Na stole nowa farba — fioletowa. To ten sam kolor, który wychodzi z czerwonej, niebieskiej i białej. |
| 7 | На столі нова фарба — ціанова, ясна, як вода в басейні. | A new paint on the table: cyan, clear like water in a pool. | Na stole nowa farba — cyjanowa, jasna jak woda w basenie. |
| 9 | Тюбиків на столі стало більше — дивись уважно, які потрібні. | There are more tubes on the table now — look carefully which ones you need. | Na stole jest więcej tubek — przyjrzyj się, których potrzebujesz. |
| 10 | Тепер по чотири краплі. Біла фарба робить колір світлішим, а чорна — темнішим. | Now four drops each. White paint makes a color lighter, and black makes it darker. | Teraz po cztery krople. Biała farba rozjaśnia kolor, a czarna go przyciemnia. |
| 11 | На столі нова фарба — коричнева. Це той самий колір, що виходить із червоної, жовтої і чорної. | A new paint on the table: brown. It is the same color you get from red, yellow and black. | Na stole nowa farba — brązowa. To ten sam kolor, który wychodzi z czerwonej, żółtej i czarnej. |
| 18 | Найчарівніші кольори: п’ять крапель і більше, а ще блиски! Новинка — срібний блиск! Він не змінює колір, а додає холодні іскорки. | The most magical colors: five drops or more, and glitter too! New: silver glitter! It does not change the color, it adds cool sparkles. | Najbardziej magiczne kolory: pięć kropli i więcej, a do tego brokat! Nowość — srebrny brokat! Nie zmienia koloru, tylko dodaje chłodne iskierki. |
| 21 | Новинка — золотий блиск: теплі золоті іскорки поверх фарби. | New: gold glitter — warm golden sparkles on top of the paint. | Nowość — złoty brokat: ciepłe złote iskierki na farbie. |
| 22 | Новинка — райдужний блиск: фарба переливається всіма кольорами. Новинка — кришталевий блиск: гострі білі зірочки, як на льоду. | New: rainbow glitter — the paint shimmers in every color. New: crystal glitter — sharp white twinkles, like on ice. | Nowość — tęczowy brokat: farba mieni się wszystkimi kolorami. Nowość — kryształowy brokat: ostre białe gwiazdki jak na lodzie. |
| 23 | Новинка — перламутровий блиск: м’який перелив, як усередині мушлі. | New: pearl glitter — a soft sheen, like inside a shell. | Nowość — perłowy brokat: miękki połysk jak we wnętrzu muszli. |
| 37 | Тюбиків на столі стало більше — дивись уважно, які потрібні. | There are more tubes on the table now — look carefully which ones you need. | Na stole jest więcej tubek — przyjrzyj się, których potrzebujesz. |

##### Формат завдання


## 📄 docs/games/implemented/зоряна_стежка/math_star_path.md

> Пакет завдань: тут лише паспорт гри. Усі завдання — у `docs/games/implemented/зоряна_стежка/math_star_path.md`.

### ✨ Зоряна Стежка — паспорт і план рівнів

> Паспорт і план рівнів (реалізовано: `game/src/games/math/generators/star.ts`, дошка `StarPathLayout`). Нова гра — сестра «Числового Лабіринту»: ті самі
> правила чисел, але без сітки. Від зірки тягнуться промені в різні боки до інших зірок, і дитина вибирає, куди йти.
> Стежки генерує код (зірки, промені, числа) за правилами блоків нижче.

- місце: new-game
- галактика: math
- гра: star_path
- gameId: math_star_path, вік: 5–10, зірочки: 1–3
- progression: path, рівнів (steps): **200**, tasksPerLevel: 5 (одна стежка — довге завдання; 3 нові + 2 повторення, кожне з іншого з п’яти попередніх рівнів — `ПРАВИЛА_ІГОР.md`, правило 1)
- механіка: **нова** — `UI_STAR_PATH` (розділ «Механіка»), hasText: true
- мови: uk, en, pl (основна — uk)
- зображення: ні (зоряне небо, зірки й промені малює код)
- підказки: драбина з 3 сходинок — перші дві показують і розповідають, як правильно; блимає лише третя
- факти: лише після стежки-сузір’я — факт про нього (наявні факти «Космічного Навігатора», 17 сузір’їв × 3 мови); звичайна стежка — без факту

#### Назва і картка

Назви на вибір: **Зоряна Стежка** (основна), «Промені чисел», «Сузір’я чисел».

| | uk | en | pl |
| --- | --- | --- | --- |
| label | Зоряна Стежка | Star Path | Gwiezdna Ścieżka |
| blurb | Від зірки до зірки: вибирай промінь із правильним числом і прокладай стежку небом | From star to star: pick the ray with the right number and lay a path across the sky | Od gwiazdy do gwiazdy: wybieraj promień z właściwą liczbą i układaj ścieżkę po niebie |
| intro | Від кожної зірки біжать промені. Вибери той, що веде до правильного числа, — і засвітяться нові. | Rays run from every star. Pick the one that leads to the right number — and new ones light up. | Od każdej gwiazdy biegną promienie. Wybierz ten, który prowadzi do właściwej liczby — i zaświecą nowe. |

#### Як грається

1. На нічному небі світиться **кореневе число** — перша зірка. Над небом — правило («Іди по числах, що діляться на 3» або «Кожна наступна зірка — на 4 більша»).
2. Від зірки тягнуться **від 2 до 6 променів** у різні боки, не під прямими кутами й різної довжини; на кінці кожного — зірка з числом.
3. Дитина торкається зірки:
   - **правильна** — промінь стає золотою стежкою, зірка спалахує, небо плавно посувається, і від неї розходяться нові промені;
   - **неправильна** — зірка м’яко гасне й лишається на місці (вибрати її знову не можна), відкривається сходинка підказки. Без «неправильно», без трясіння всього неба.
4. Після 5–12 кроків стежка доходить до **фінішу** — планети. Уся стежка світиться золотом і читається вголос: «3, 6, 9, 12 — ти пройшов таблицю трьох!»

#### Сузір’я на стежці — інколи

Приблизно **кожна третя стежка** (не завжди — щоб це був сюрприз) пролягає зорями справжнього сузір’я.

- **Звідки сузір’я:** ті самі 17 сузір’їв, що вже є в «Космічному Навігаторі» (`games/astronomy/content/data.ts`: Кассіопея, Велика Ведмедиця, Оріон, Лебідь…), з їхніми зорями, назвами й фактами трьома мовами. Нічого не вигадується.
- **Як це виглядає по дорозі:** зорі стежки стоять там, де стоять зорі сузір’я (у масштабі неба), і довжина стежки — скільки в сузір’ї зір (4–8). Промені-пастки ведуть до зір навколо. Поки дитина йде, сузір’я ніяк не підказується.
- **Наприкінці:** коли остання зоря засвічена, лінії сузір’я домальовуються, зорі **підблимують одна за одною** (м’яке мерехтіння по колу, кілька разів, потім ледь-ледь далі), з’являється малюнок-значок сузір’я, і голос каже: «Ти відкрив сузір’я Кассіопея!» — а потім короткий факт про нього (з даних «Космічного Навігатора»).
- **Як часто:** приблизно кожна третя стежка рівня (друга з кожних трьох), на кожному рівні. Сузір’я вибирається випадково серед тих, що мають відповідну кількість зір (генератор не знає, які сузір’я дитина вже бачила).
- **Стежка з сузір’ям має те саме правило й ту саму складність**, що й решта стежок рівня — сузір’я тільки розставляє зорі.
- Мерехтіння — лише `opacity` (клас `loop-breathe` / одноразова анімація), без `box-shadow` і `filter` — за `docs/browser-support.md`.

#### Види правил

| Правило | Як виглядає | Приклад |
| --- | --- | --- |
| `rule` — правило для кожної зірки (як у Лабіринті) | «Іди по числах, що діляться на 4»; «по прикладах, що дорівнюють 12»; «по дробах, рівних 1/2» | 16 → 28 → 36 … |
| `step` — крок від попередньої зірки | «Кожна наступна — на 3 більша» (+k, −k, ×k, ÷k) | 5 → 8 → 11 → 14 |
| `pattern` — чергування кроків | «+2, потім ×2» | 3 → 5 → 10 → 12 → 24 |
| `pattern3` — три кроки по колу | «+2, +3, −1», «×2, +1, −3» | 1 → 3 → 6 → 5 → 7 … |

#### Складність росте трьома шляхами

| Що росте | Від | До |
| --- | --- | --- |
| **кількість променів** | 2 (вибір із двох) | 6 |
| **правило** | +1, парні, кратні 2 і 5 | дві дії, від’ємні, дроби, прості числа |
| **схожість зірок-пасток** | пастка зовсім інша (для «+3» — 40) | пастка майже правильна (+2 замість +3, кратне 2 замість 4) |
| **довжина стежки** | 5 кроків | 12 кроків |

#### Блоки (200 рівнів)

| Блок | Рівні | Правило | Промені |
| --- | --- | --- | --- |
| A. Перші кроки | 1–20 | `step` +1, +2, +5, +10 до 50 | 2 → 3 |
| B. Назад і стрибками | 21–40 | `step` −1, −2, +3, +4, −5, +10 до 100 | 3 |
| C. Таблиця множення | 41–60 | `step` +k (таблиця k), `rule` кратні 2, 5, 10, 3, 4 | 3 → 4 |
| D. Парні, непарні, між числами | 61–75 | `rule` even / odd / range | 4 |
| E. Множимо і ділимо | 76–95 | `step` ×2, ×3, ÷2, ×10; `rule` кратні 6, 7, 8, 9 | 4 → 5 |
| F. Приклади на зірках | 96–115 | `rule` equals: зірки з прикладами, що дорівнюють N | 4 → 5 |
| G. Чергування | 116–135 | `pattern`: +2 / ×2, −3 / +5, ×3 / −1 | 5 |
| H. Дроби й десяткові | 136–150 | `rule` fraction (рівні 1/2, 1/3, 3/4, 0,5); `step` +0,5, +1/4 | 5 |
| I. Від’ємні | 151–165 | `step` через нуль (від 6 по −3), `rule` кратні з мінусом | 5 → 6 |
| J. Три кроки по колу | 166–185 | `pattern3`: «+2, +3, −1», «×2, +1, −3», «+5, −2, +1», «+10, −5, ×2» | 4 → 6 |
| K. Усе разом | 186–200 | будь-яке правило A–J, найбільші числа, 6 променів, 12 кроків | 6 |

Перший рівень нового блоку — менше променів і коротша стежка; потім промені додаються.

#### Підказки — драбина з трьох

Перша сходинка — після першої невлучної зірки, якщо променів 2–3; після другої, якщо 4–6. Далі +1 з кожною невлучною.
**Блимає лише третя.**

| № | Що показує небо | Що розповідає (приклад: «кожна наступна на 3 більша», стоїмо на 8) |
| --- | --- | --- |
| 1 · правило | під небом — стрічка вже пройденої стежки з кроком між зірками: «2 →(+3) 5 →(+3) 8 →(+3) ?» | «Кожна зірка на 3 більша за попередню. Ти на 8.» |
| 2 · спосіб | біля кожного променя — що він дає: «8 + 3 = 11 ✓», «8 + 2 = 10 ✗», «8 + 4 = 12 ✗» | «Додай 3 до 8 і порівняй із числом на кожній зірці.» |
| 3 · майже відповідь | блимає правильний промінь (як «ось наступний крок» у Лабіринті) | «Ось він — промінь до 11.» |

Після невлучної зірки — коротке пояснення саме про неї («10 — це 8 + 2, а треба + 3»), як у Лабіринті.

#### Механіка — нова дошка `UI_STAR_PATH`

- **Екран:** нічне небо (`night-sky.css`), правило зверху, небо займає решту; камера плавно їде за стежкою (`transform`, без анімації `left` / `top` — див. `docs/browser-support.md`).
- **Дані (`StarPathPayload`):** `stars: { id, x, y, label: Glyph[] }[]`, `rays: { from, to }[]`, `path: string[]` (правильна стежка від кореня до фінішу), `rule` (для перевірки й підказок), `finish` (id зірки-планети).
- **Розклад зірок:** від поточної зірки промені розходяться віялом **уперед, геть від попереднього кроку** (назад промені не йдуть), кути між сусідніми променями ≥ 30°, жоден промінь не під 90° до попереднього кроку, довжини 0,6–1,0 від базової, зірки не накладаються (≥ 56 px одна від одної на телефоні).
- **Дія:** торкання зірки; перевірка — чи вона наступна в `path`.
- **Підказки на небі:** стрічка стежки з кроками (сходинка 1), підписи перевірки біля променів (сходинка 2), блимання правильного променя (сходинка 3), пояснення про невлучну зірку.
- **Кінець:** промені стежки золоті, коротке зачитування ряду чисел. Якщо стежка — сузір’я (`constellation?: { id, lines }` у даних): лінії домальовуються, зорі підблимують одна за одною, значок і назва сузір’я, «Ти відкрив сузір’я …!» і його факт (`outro`).
- Підказка «як грати» — одноразова порада для нової дошки (`tip.how.starPath`).
- На сайті — фраза нової дошки в `catalog.mechanics` і малюнок у каталозі (небо з променями).

#### Математика

L = 200, нових на рівень 3 (рівень — 5 стежок) → U₀ = 600 стежок; генеруються, запас не обмежений. Підказок — із шаблонів по правилах (≈ 40 фраз × 3 мови; спільні з Лабіринтом там, де правило те саме). Фактів — 0.

#### Що змінилося під час реалізації

- Блок J: замість «дій на променях» (`target`) — три кроки по колу. З діями на променях до фінішу вело кілька правильних шляхів, а в грі правильний промінь має бути один.
- Драбина починається після першої невлучної зірки, якщо променів до чотирьох, і після другої — якщо п’ять-шість (інакше на чотирьох променях пастки закінчуються раніше, ніж відкриється третя сходинка).
- Мерехтіння сузір’я — три спалахи по черзі (лише `opacity`), без нескінченної анімації.


## 📄 docs/games/implemented/історія/README.md

### Галактика «Історія»

Шість ігор: дві вільні («Динозаври», «Часова Машина») і чотири ігри-шляхи про видатних людей і винаходи — світу і
країни дитини. Код — `game/src/games/history/` (`config.ts` — картки, `tasks.ts` — завдання, `boards.ts` — пазли й
завдання паків, `content/` — дані, `grammar/` — мови). Тексти — `game/src/locales/app/{uk,en,pl}/games/history.json`.
Правила, спільні для всіх ігор, — `../ПРАВИЛА_ІГОР.md`. Давніший задум галактики (500+ завдань, ШІ-відео) — `../історія.md`.

#### Ігри

| id (`history:…`) | gameId | Назва | Прогрес | Навчальних кроків → рівнів | Дошки |
| --- | --- | --- | --- | --- | --- |
| `dinosaurs` | `hist_dino_diet` | Динозаври | вільна, 6 завдань | — | `UI_SORTER_BINS`, `UI_GRID_CHOICE` |
| `epochs` | `hist_time_machine` | Часова Машина | вільна, 6 завдань | — | `UI_CHRONO_SEQUENCE`, `UI_GRID_CHOICE`, `UI_SORTER_BINS` |
| `world_figures` | `hist_world_figures` | Видатні Постаті Світу | шлях, 10 завдань | 157 → 196 | `UI_GRID_CHOICE`, `UI_TILE_PUZZLE`, `UI_MYSTERY_CASE`, `UI_DRAG_MATCH`, `UI_CHRONO_SEQUENCE` |
| `inventions` | `hist_world_inventions` | Видатні Винаходи Світу | шлях, 10 завдань | 115 → 143 | ті самі + `UI_SORTER_BINS` |
| `home_figures` | `hist_home_figures` | Видатні Постаті {Країна} | шлях, 10 завдань | за країною: 🇺🇦 🇵🇱 🇺🇸 77 → 96, 🇨🇦 71 → 88 | ті самі + `UI_SORTER_BINS` |
| `home_inventions` | `hist_home_inventions` | Видатні Винаходи {Країна} | шлях, 10 завдань | за країною: 🇺🇦 🇵🇱 69 → 86, 🇺🇸 71 → 88, 🇨🇦 67 → 83 | `UI_GRID_CHOICE`, `UI_TILE_PUZZLE`, `UI_MYSTERY_CASE`, `UI_DRAG_MATCH`, `UI_CHRONO_SEQUENCE`, `UI_SORTER_BINS` |

Набори в хабі: 🌍 «Світ» (динозаври, часова машина, світові ігри) і 🏠 «Моя країна» (ігри країни). Ігри-шляхи мають
`hintAnswersLeft: 4`: на третій сходинці підказки на дошці вибору лишається 4 відповіді. Кожен 5-й рівень шляху —
контрольний (`docs/architecture/checkpoint-review-levels.md`).

**Довжина шляху — з вмісту, для кожної країни своя** (`docs/architecture/path-length.md`): `ranked()` у `tasks.ts`
дає `stepsFor(country)` — останній рівень завдань пака цієї країни. Нова постать у паку подовжує шлях лише її країни.

До 25.11.2026 було шість карток країн — `ua_figures`, `pl_figures`, `ua_inventions`, `pl_inventions` і дві світові.
Їхній прогрес перейшов у `home_figures` / `home_inventions` (`docs/architecture/child-country-game-filtering.md`).

#### Країна дитини

- **Світові ігри** беруть усіх: 59 постатей (32 світу, 13 України, 14 Польщі — Коперник і Склодовська-Кюрі один раз)
  і 29 винаходів (10 світу, 10 України, 9 Польщі — лампа Лукасевича один раз). Свої для дитини йдуть раніше: одна
  своя постать чи винахід на кожні дві світові, решта — після світових (`homeFirst`, `order(country)` у `tasks.ts`).
  Для дитини з Польщі Коперник і Склодовська-Кюрі — польські картки (`kopernik`, `sklodowska`).
- **Ігри країни** — `countries: ['ua', 'pl', 'us', 'ca']`: Україна — 13 постатей і 10 винаходів у коді + паки;
  Польща — 16 постатей і 10 винаходів у коді + паки; США й Канада — лише паки (`FIGURE_PACK_COUNTRIES`,
  `INVENTION_PACK_COUNTRIES` у `tasks.ts`, пул коду для них порожній). Назва картки — за країною (`countryTitle`):
  «Видатні Постаті України» / «… Польщі» / «… США» / «… Канади», англійською «Great People of Ukraine», польською
  «Wybitne postaci Ukrainy»… Дитині без країни чи з іншої країни картки не показано. Пряма адреса гри без вмісту країни грає 16 найвідоміших постатей світу / винаходи світу.

#### Як складається шлях

Постаті й винаходи йдуть від найвідоміших: перші 5 постатей (4 — у грі країни, 6 винаходів світу) — на першому кроці,
решта рівно розкладені до останнього кроку (`ranked` у `tasks.ts`). Кожна постать приносить три завдання:

1. «Чим прославився …?» — портрет, чотири символи (`figure:<id>`);
2. «Хто …?» — символ, чотири портрети (`figure:who:<id>`);
3. фігурний пазл її портрета (`figure:puzzle:<id>`, `UI_TILE_PUZZLE`).

Винахід: «Хто винайшов …?» (`inventor:<id>`), «Що винайшов …?» (`invention:<id>`), пазл винаходу (`invention:puzzle:<id>`).
Після першого кроку рівень постатей може мати ще «З’єднай трьох людей із тим, чим вони прославились» (`UI_DRAG_MATCH`).

Рівень: нове цього кроку (усі завдання нових постатей і завдання пака цього кроку) + по одній постаті з кожного з
п’яти кроків позаду, далі давніші й завдання пака попередніх кроків (`ПРАВИЛА_ІГОР.md`, правило 1).

**Пазл росте зі шляхом** (`puzzleShape` у `boards.ts`, частка пройденого шляху): до 20 % — 2×2 у лотку з контурами;
до 40 % — 3×2 з контурами; до 60 % — 3×2 без контурів; до 80 % — 3×3 у лотку без контурів; далі — 3×3 на полі
(`board_shuffle`). Пазла немає для картинки, яку вже ріже пак (Леонардо, Шевченко, Коперник, друкарський верстат,
«Мрія», лампа Лукасевича).

**Підказки пазла** (`boards` у `history.json`): у лотку — 1 «Почни з деталі, що світиться…», 2 «Стрілка показує, куди
лягає ця деталь», 3 «На полі з’явився силует картинки…»; на полі — 1 деталь, що світиться, 2 «Ці дві деталі — сусідки…»,
3 силует посередині. Після складання показується й звучить ім’я постаті чи назва винаходу.

**Факти** після відповіді — як і раніше в постатей і винаходів (`outro`, налаштування дитини); пазл фактів не має.

#### Пак «Видатних Постатей Світу», кроки 1–160 (ступені 1–4)

805 завдань (5 з оригіналу пака + 200 нових), трьома мовами: файл пака — `pack/pack_world_figures.md`, збирається
скриптом `build/world_figures.mjs` (+ `build/world_figures_more.mjs`) з даних 58 постатей (ім’я, чим відомі, рік народження, сфера, три докази, дві
підказки — написані вручну, без «не/ні/not/nie»). Крок 1 — десятка найвідоміших, кроки 2–10 — по дві нові постаті
(Галілей і Бетховен, ван Гог і Дарвін, Марко Поло й Магеллан, Олександр Македонський і Сократ, Андерсен і Ліндгрен,
Тесла й Едісон, Пастер і Пікассо, Бах і Мікеланджело, Аристотель і Архімед), кроки 11–40 — по одній (Гутенберг, Лінкольн, Шопен, Коперник, Найтінгейл, Моне, Амундсен, Ганді, Вівальді, брати Райт, Шевченко, Жуль Верн, королева Вікторія, Піфагор, Кук, Чаплін, Сікорський, Мартін Лютер Кінг, Васко да Гама, Гудолл, Леся Українка, Кусто, Тутанхамон, Джобс, Конфуцій, Ергарт, Гомер, Рембрандт, Гіппократ, Рафаель): валіза, «Про кого це: …?», з’єднання з двома знайомими, часова лінія й сортування. На кроках 2–10: дві валізи, з’єднання
трьох постатей із тим, чим вони відомі, часова лінія трьох постатей (народжені щонайменше за 80 років одна від одної),
сортування постаті за сферою (учені, митці, мандрівники, правителі й мислителі). Портрети у варіантах — `people/<id>`
(`public/people/`).

**2-й ступінь, кроки 41–80** (200 завдань, `build/world_figures_stage2.mjs`) — по одній постаті з тим самим набором
завдань: Платон, Боттічеллі, Веспуччі, Фарадей, Евклід, Сервантес, Баренц, Вольта, Хаммурапі, Данте, Лівінгстон,
Ампер, Геродот, Дюрер, Нансен, Ом, брати Грімм, Веласкес, Геєрдал, Мендель, Перро, Гайдн, Чжен Хе, Кох, Хокусай,
Гендель, Шеклтон, Флемінг, Гете, Гілларі, Рентген, Толкін, Мері Еннінг, Максвелл, Гауді, Лінней, Брайль, Кеплер,
Нобель, Монтессорі.

**3-й ступінь, кроки 81–120** (200 завдань, `build/world_figures_stage3.mjs`) — по 10 постатей у кожній скриньці,
скриньки чергуються: учені (Левенгук, Ватт, Дженнер, Морзе, Ада Лавлейс, Марконі, Габбл, Аль-Хорезмі, Авіценна,
Гокінг), митці (Керролл, Коллоді, Мілн, Сент-Екзюпері, Беатрікс Поттер, Гріг, Штраус, Вермеєр, Дега, Фріда Кало),
мандрівники (Ібн Баттута, Лейф Ерікссон, Гумбольдт, Тасман, Діаш, Огюст Пікар, Іда Пфайфер, Сюаньцзан, Дзюнко Табеї,
Берта Бенц), правителі й мислителі (Хатшепсут, Рамзес II, Кир Великий, Перикл, Ашока, Цінь Ши Хуан-ді, Марк Аврелій,
Карл Великий, Єлизавета I, Нельсон Мандела).

**4-й ступінь, кроки 121–160** (200 завдань, `build/world_figures_stage4.mjs`), так само по 10 у скриньці: учені
(Гіпатія, Ібн аль-Хайсам, Тихо Браге, Гук, Гершель, Беббідж, Тюрінг, Розалінд Франклін, Саган, Бернерс-Лі), митці
(Матісс, Шагал, Ворхол, Верді, Шуберт, Ліст, Діккенс, Гюго, Туве Янссон, Роальд Дал), мандрівники (Тенцинг Норгей,
Мей Джемісон, Жак Пікар, Сильвія Ерл, Бессі Коулман, Еллен Макартур, Мері Кінгслі, Александра Давід-Неель, Гертруда
Едерле, Джошуа Слокам), правителі й мислителі (Октавіан Август, Юстиніан, Манса Муса, Акбар, Марія Терезія, Лао-цзи,
Еразм, Декарт, Еммелін Панкгерст, Вангарі Маатаї). Скрипт перевіряє, що «чим відомі» в усіх постатей різне.
Перенесення: `node scripts/pack.mjs import ../docs/games/implemented/історія/pack/pack_world_figures.md --partial --subject history --game pack_world_figures`.

#### Пак «Видатних Винаходів Світу», кроки 1–101 (ступені 1–3)

510 завдань (5 з оригіналу + 155 нових): `pack/pack_inventions.md`, скрипт `build/inventions.mjs`, дані 40 винаходів —
`build/inventions_data.mjs` (назва, хто чи де придумав, рік, сфера, три підказки-докази, дві підказки). Крок 1 — десятка
з паспорта (колесо, компас, папір, друкарський верстат, телескоп, паровоз, телефон, лампочка, літак, інтернет), кроки
2–31 — по одному винаходу 1-го ступеня паспорта: валіза, «Який винахід пов’язаний із цим: …?», з’єднання з тим, хто чи
де придумав, часова лінія (винаходи щонайменше за 60 років один від одного) і сортування (транспорт, зв’язок і знання,
наука й вимірювання, дім і енергія). Картинки — `things/inv_<id>`.

**2-й ступінь, кроки 32–61** (150 завдань, `build/inventions_stage2.mjs`): писемність, пароплав, годинник із маятником,
застібка-блискавка, гончарний круг, надувна шина, морський хронометр, липучка, папірус, безпечний ліфт, лінза Френеля,
електродвигун, плуг, кулькова ручка, глобус Бехайма, сонячна батарея, акведук, рухомі літери з глини, лазер, сірники,
вітряк, «Дженні», стетоскоп, світлодіод, астролябія, консервна бляшанка, мікрохвильова піч, літій-іонний акумулятор,
вітрова електростанція, посудомийна машина. Скрипт перевіряє, що підписи «хто чи де придумав» у всіх винаходів різні
(інакше в з’єднанні були б дві однакові).

**3-й ступінь, кроки 62–101** (200 завдань, `build/inventions_stage3.mjs`) — як у грі країни: крім винаходів, ще
чудеса, споруди, відкриття й рекорди людства; п’ята скринька сортування «Споруди й чудеса» (`build`), слова завдань
загальні («на що вказують ці три підказки?», «Що з цього пов’язане з цим: …?», «Розстав скарби людства…»). Споруди:
піраміди Гізи, Стоунгендж, Александрійський маяк, Велика китайська стіна, Парфенон, Колізей, Пантеон, Свята Софія в
Стамбулі, Чичен-Іца, Ангкор-Ват, моаї, Нотр-Дам, Пізанська вежа, Заборонене місто, Мачу-Пікчу, Тадж-Махал, Біг-Бен,
Нойшванштайн, Ейфелева вежа, Христос-Спаситель, Сіднейська опера, Бурдж-Халіфа. Шляхи й рекорди: Суецький і
Панамський канали, тунель під Ла-Маншем, МКС. Відкриття й винаходи: шовк, сейсмоскоп Чжан Хена, порцеляна, нуль,
фортепіано, олівець, абетка Брайля, кондиціонер, телебачення, пеніцилін, ДНК, LEGO, комп’ютерна миша, електронна пошта.

Коли пак довший за шлях гри, шлях росте до останнього кроку пака (`stepsOf` у `tasks.ts`).

#### Паки ігор країни

Кожне завдання — лише для своєї країни (`only`), пастки — постаті чи винаходи тієї ж країни.

- **«Видатні Постаті {Країна}»** — `pack/pack_home_figures.md` (`build/home_figures.mjs`, дані `build/home_figures_data.mjs`), 375 завдань: 🇺🇦 🇵🇱 — по 21 кроку, 🇺🇸 🇨🇦 — по 16 (`build/home_figures_us_ca.mjs`). 🇺🇦 крок 1: Каденюк, Шевченко, Ярослав Мудрий, Хмельницький, Франко, Леся Українка, Сковорода, Лисенко, Білокур, княгиня Ольга; кроки 2–21: Володимир Великий, Нестор Літописець, Мазепа, Сікорський, Орлик, Грушевський, Крушельницька, Примаченко, Корольов, Данило Галицький, Котляревський, Коцюбинський, Довженко, Амосов, Євген Патон, Вернадський, Мечников, Пулюй, Леонтович, Ліна Костенко. 🇵🇱 крок 1: Склодовська-Кюрі, Коперник, Шопен, Міцкевич, Казимир Великий, Собеський, Мешко I, Корчак, Костюшко, королева Ядвіга; кроки 2–21: Болеслав Хоробрий, Ягайло, Сенкевич, Словацький, Монюшко, Матейко, Падеревський, Стшелецький, Лем, Шимборська, Мілош, Кохановський, Красицький, Банах, Гевелій, Лукасевич, Заменгоф, Рубінштейн, Гермашевський, Функ. 🇺🇸 крок 1: Вашингтон, Лінкольн, Франклін, Ніл Армстронг, Мартін Лютер Кінг, Гаррієт Табмен, Ергарт, Едісон, брати Райт, Марк Твен; кроки 2–16: Джефферсон, Форд, Дісней, Саллі Райд, Карвер, Роза Паркс, Теодор Рузвельт, Грейс Гоппер, Кетрін Джонсон, Луї Армстронг, Елеонора Рузвельт, Рейчел Карсон, Доктор Сьюз, Джобс, Гершвін. 🇨🇦 крок 1: Террі Фокс, Бантинг, Белл, Гедфілд, Люсі Мод Монтгомері, Ґрецкі, Нейсміт, Картьє, Макдональд, Емілі Карр; кроки 2–16: Роберта Бондар, Сендфорд Флемінг, Бомбардьє, Фессенден, Шамплен, Лор’є, Неллі Макланг, Томмі Дуглас, Оскар Пітерсон, Ґленн Ґульд, Фарлі Моует, Судзукі, Донна Стрікленд, Пірсон, Пенфілд. Сортування — «Правителі, герої й громадські діячі», письменники, митці й музиканти, учені й мандрівники.
- **«Видатні Винаходи {Країна}»** — `pack/pack_home_inventions.md` (`build/home_inventions.mjs`, дані `build/home_inventions_data.mjs`), 135 завдань (🇺🇸 🇨🇦 — `build/home_inventions_us_ca.mjs`, по 6 кроків). 🇺🇦 кроки 1–6: гелікоптер Сікорського, «Мрія», київський трамвай, лампа Лукасевича, зварний міст Патона, лампа Пулюя, МЕСМ, вулик Прокоповича, кіноапарат Тимченка, щеплення Хавкіна; далі ракета Р-7, траса Кондратюка, «Руслан», Ан-2, зварювання в космосі. 🇵🇱 кроки 1–8: метод Чохральського, лампа Лукасевича, вітаміни Функа, рація Магнуського, міношукач Косацького, місячний автомобіль Беккера, щеплення Вайгля, есперанто, розгадка «Енігми», жилет Жегленя; далі телектроскоп Щепаника, щеплення Копровського, «Награ» Кудельського, КАР-65 Карпінського, аероскоп Прошинського, скраплене повітря, зварний міст Брили. 🇺🇸 кроки 1–6: телефон Белла, лампочка Едісона, літак братів Райт, «Модель Т», печиво з шоколадною крихтою, громовідвід Франкліна, телеграф і абетка Морзе, безпечний ліфт, воскові олівці Crayola, оглядове колесо; далі транзистор, світлофор із сигналом «увага», миттєвий фотоапарат, GPS, «Сатурн-5». 🇨🇦 кроки 1–6: інсулін, снігохід, баскетбол, годинні пояси, радіопередача голосу й музики, валик для фарбування, «Канадарм», IMAX, снігоприбиральна машина, арахісова паста; далі гвинт Робертсона, Java, гавайська піца, електричний візок, Trivial Pursuit. Сортування — транспорт і подорожі; зв’язок і знання; наука й медицина; «Дім, побут і дозвілля»; «Споруди й чудеса».

  **Розширення: відкриття, споруди й рекорди** (погоджено 2026-11-25; 565 завдань у паку, 31 крок). Справжніх винаходів
  країни на 200 кроків немає, тому після винаходів ідуть пам’ятки, книжки, відкриття й рекорди країни, по одному на крок;
  для споруд — п’ята скринька «Споруди й чудеса» (`build`). Слова завдань загальні: «на що вказують ці три підказки?»,
  «Що з цього пов’язане з цим: …?», «Розстав скарби України…». 🇺🇦 (`build/home_inventions_more.mjs`, кроки 7–30):
  Софійський собор, «Кобзар», фунікулер, «Асканія-Нова», Золоті ворота, «Щедрик», метро Києва, Пересопницьке Євангеліє,
  Лавра, «Січ-1», Могилянська академія, Одеська опера, штучні алмази, Конституція Орлика, двигун Люльки, «Софіївка»,
  «Енеїда», станція «Академік Вернадський», Львівська опера, Харківський університет, ДніпроГЕС, Острозька Біблія,
  зварювання живих тканин, Львівський університет. 🇵🇱 (кроки 9–31): Вавель, полоній і радій, канатна дорога на
  Каспровий, краківська шопка, Величка, книга Коперника, Ельблонзький канал, Ягеллонський університет, Мальборк,
  комп’ютер XYZ, «Малюх», Головна площа Кракова, Біловежа, Конституція 3 травня, Ванда Руткевич на Евересті, гданський
  кран, «Селенографія» Гевелія, «Сподек», Комісія народної освіти, Барбакан, синій лазер, Курган Костюшка, центр
  «Коперник». 🇺🇸 (`build/home_inventions_more_us_ca.mjs`, кроки 7–26): Статуя Свободи, ведмедик Тедді, «Аполлон-11»,
  Єллоустон, Золоті Ворота, «Поні-експрес», Діснейленд, Дзвін Свободи, телескоп «Габбл», Бруклінський міст, залізниця
  через континент, Емпайр-стейт-білдінг, Бібліотека Конгресу, «К’юріосіті», Рашмор, канал Ері, Смітсонівський інститут,
  гребля Гувера, космічний човник, монумент Вашингтона. 🇨🇦 (кроки 7–25): Кубок Стенлі, Сі-Ен Тауер, Банф, прапор із
  кленовим листком, канал Рідо, путін, Тихоокеанська залізниця, «Алует-1», перший хокей у залі, «Шато Фронтенак», метро
  Монреаля, «О Канада», «Експо-67», Трансканадське шосе, маяк Пеґґіс-Ков, Компанія Гудзонової затоки, Олімпійський
  стадіон, «Хабітат-67», міст Конфедерації.

#### Завдання паків (рівень 1)

Паки `game-task-pack v1` (оригінали — `docs/archive/2026-11-25/`), перенесені `pack.mjs import --partial` у
`content/pack_<гра>.ts` і `pack_<гра>.tasks` у `history.json` — по 5 завдань першого кроку:

| Гра | Завдання |
| --- | --- |
| Постаті Світу | пазл Леонардо да Вінчі; валіза «яблуко, призма, телескоп» → Ньютон; «Хто першим ступив на Місяць?»; з’єднай Ейнштейна, Моцарта, Колумба; часова лінія Цезар → Леонардо → Армстронг |
| Винаходи Світу | пазл друкарського верстата; валіза → літак; «компас»; з’єднай телескоп…; часова лінія колесо → верстат → літак |
| Постаті країни | 🇺🇦 пазл Шевченка, валіза → Каденюк, часова лінія Ярослав Мудрий → Хмельницький → Каденюк; 🇵🇱 пазл Коперника, валіза → Склодовська-Кюрі |
| Винаходи країни | 🇺🇦 пазл «Мрії», валіза → гелікоптер, часова лінія лампа → трамвай → «Мрія»; 🇵🇱 пазл лампи Лукасевича, валіза → Чохральський |

Завдання з `only` бачить лише дитина своєї країни. Картинки паків — файли `public/people/`, `public/things/`
(`PICTURES` у `boards.ts`); інші — emoji.

#### План до 250 рівнів

Паспорти паків задають 250 рівнів (200 навчальних кроків по 5 нових завдань, 5 ступенів складності). Поки є вміст на
кроки вище; решта — пакетами з Gemini за промптом `docs/future/games/history-gemini-prompt.md` (ступінь за ступенем,
`pack.mjs check --partial`). Коли пак прийде, `steps` гри стане кроком останнього завдання пака.

**Завдання T0001–T0005 кожного пака** беруться з оригіналу в `docs/archive/2026-11-25/`, але підписи їхніх карток
скрипти беруть з даних пака за id (`build/originals.mjs`, `canonize`): одна постать чи винахід має одну назву всюди
(«Вольфганг Амадей Моцарт», «Електрична лампочка», «Перший електричний трамвай Києва»). Картки оригіналу, яких немає в
паку країни, замінено винаходами 1-го кроку тієї ж країни (супутник → кіноапарат Тимченка; плеограф і склоочисники →
рація Магнуського й щеплення Вайгля).

#### Глибина за відомістю

Правило 12 `ПРАВИЛА_ІГОР.md`: про найвідомішу для дитини картку — до 10 різних завдань, про менш відому — основні 5
(`build/depth.mjs`, усі чотири паки). Скільки — за місцем у порядку відомості (найвідоміші спершу): перші 15 % — 10,
наступні 25 % — 8, наступні 30 % — 6, решта — 5; картки, які знає кожна дитина, хоч і стоять далі на шляху (піраміди,
Ейфелева вежа, LEGO, Софійський собор, Кубок Стенлі…, `FAMOUS`), — 10. Додаткові завдання складаються з тих самих даних
картки й стоять на рівнях s+2, s+4, … після її рівня s, не більше трьох на рівень (`layExtras`):

1. «Чия це річ: «<доказ 1>»?» / «На що вказує ця підказка…?» (`clue1`, також `clue2`, `clue3`);
2. «Про кого ця підказка: «<підказка 1>»» (`fact_h1`, також `fact_h2`);
3. «У якому столітті народилася постать …?» / «З якого століття картка …?» (`century`; немає, коли рік приблизний і
   близько до межі століть);
4. «Що з цього належить постаті …?» — доказ серед доказів інших карток (`which1`, `which2`);
5. «Три з цих речей належать … Яка — від когось іншого?» (`odd`).

Приклад: Тарас Шевченко в «Постатях України» — пазл, валіза, «Чия це річ» ×3, дві підказки, століття, «Що з цього
належить» ×2, «Яка від когось іншого», а також з’єднання й часові лінії з іншими постатями; Ступка — основні 5.

#### Зняті маловідомі картки

`build/retired.mjs` (власник, 2026-11-25): дані лишаються у файлах, генератори їх пропускають.
- Постаті світу: Баренц, Тасман, Діаш, Іда Пфайфер, Сюаньцзан, Огюст і Жак Пікари, Мері Кінгслі, Давід-Неель, Слокам,
  Ібн аль-Хайсам, Еразм, Юстиніан.
- Винаходи світу: лінза Френеля, хронометр, астролябія, «Дженні», рухомі літери з глини, сейсмоскоп, годинник із маятником.
- Постаті країни: 🇺🇦 Кримський, Остроградський, Заболотний, Глушков; 🇵🇱 Смолуховський, Вроблевський, Бознанська,
  Домейко, Сташиц, Стшелецький; 🇺🇸 Беннекер; 🇨🇦 Елсі Макгілл, Полін Джонсон, Габріель Руа, Геснер, Агнес Макфейл,
  Саймон Фрейзер, Пенфілд, Моует, Стрікленд.
- Винаходи країни: 🇺🇦 кіноапарат Тимченка, траса Кондратюка, зварювання тканин, штучні алмази, двигун Люльки, щеплення
  Хавкіна; 🇵🇱 КАР-65, аероскоп, «Награ», скраплене повітря, телектроскоп, комп’ютер XYZ; 🇨🇦 гвинт Робертсона, електричний візок.

#### Друга порція ігор країни (2026-11-25)

- Постаті: по 30 на країну (`build/home_figures_more.mjs`, `build/home_figures_more_us_ca.mjs`), від найвідоміших:
  🇺🇦 Анна Ярославна, Куїнджі, Нестайко, Сагайдачний, Малевич, Глібов, Бубка, Вербицький, Чубинський, Роксолана, Руслана,
  Кобилянська, Кондратюк, Петро Могила, Івасюк…; 🇵🇱 Іван Павло II, Тувім, Левандовський, Бжехва, Валенса, Конопницька,
  Малиш…; 🇺🇸 Гелен Келлер, Майкл Джордан, Шульц, Генсон, Елвіс, Бейб Рут, Сакагавея…; 🇨🇦 Селін Діон, Кросбі, Майкл
  Джей Фокс, Гарно, Віола Десмонд, Манш, Етвуд…
- Винаходи й скарби (`build/home_inventions_more2.mjs`, лише добре відоме): 🇺🇦 Київський торт, Кам’янець-Подільська
  фортеця, петриківський розпис, Київський зоопарк, Хотин, площа Ринок у Львові, телевежа, Резиденція в Чернівцях,
  Grammarly; 🇵🇱 вроцлавські гноми, «Болек і Лолек», Сирена, «Рексьо», торуньські пряники, Кривий ліс, фонтан Нептуна,
  Віланів, Лазєнки; 🇺🇸 морозиво на паличці, джинси, Слінкі, солодка вата, напис Hollywood, фрисбі, Band-Aid, арка в
  Сент-Луїсі, Великий каньйон, «Космічна голка»; 🇨🇦 «Блюноуз», коробка для яєць, Canada Dry, пакет для сміття, Вежа
  Миру, BlackBerry, «Нанаймо», Роджерс-центр.

#### Вивантаження для перевірки фактів

`node "docs/games/implemented/історія/build/export_csv.mjs"` пише в `csv/`: `history_facts.csv` (по рядку на постать
чи винахід паків: ім’я, чим відомі, рік, докази, підказки — uk/en/pl) і `history_tasks.csv` (по рядку на завдання й
мову: питання, правильна відповідь, інші варіанти, докази, три підказки). Колонка `row` — наскрізний номер рядка.
Для перевірки порціями — `csv/parts/`: `.txt` по 198 рядків завдань (три мови завдання разом) і по 170 рядків фактів,
порядок і запит до кожної частини — `csv/parts/README.txt`. Після зміни паків — запустити знову.

#### Тест-кейси

`docs/test-cases/games/history.md` (TC-HIST-001…010), бізнес-специфікація — `docs/specs/features/games/history_250_upgrade.feature`.

#### Розмова з дитиною

Що батьки бачать у п'ятничному листі після тижня цієї гри: на кожен блок із 5 рівнів — 5 наборів по 5 речень (що вивчив/вивчила, два запитання, що зробити разом, тема) трьома мовами, зі справжніми завданнями блоку. Джерело — `talk.ts` галактики в `game/src/games/`, згенерований опис — [`history:world_figures`](../../talk/history-world_figures.md), [`history:inventions`](../../talk/history-inventions.md), [`history:home_figures`](../../talk/history-home_figures.md), [`history:home_inventions`](../../talk/history-home_inventions.md), [`history:dinosaurs`](../../talk/history-dinosaurs.md), [`history:epochs`](../../talk/history-epochs.md). Змінювати там і запускати `npm run talk` у `game/`.


## 📄 docs/games/implemented/космічний_навігатор/README.md

### ✨ Космічний навігатор — як працює

> Реалізовано: `game/src/games/astronomy/tasks.ts` (`skyTask`, `findTask`, `skyLevel`), сузір’я й сектори неба — `content/data.ts` (`SMALL`, `MEDIUM`, `LARGE`, `MORE`, `SKY_STEPS`, `SKY_SECTORS`, `findAt`), дошка — `components/templates/DotToDotLayout.tsx`, тексти — `locales/app/<мова>/games/astronomy.json` (`content.data.*` / `FIGURES`, `sky`, `find`, `introFor.constellations`).

- галактика: astronomy · гра: `constellations` · gameId: `astro_space_navigator`
- дошка: UI_DOT_TO_DOT (у картці гри записано `UI_CHRONO_SEQUENCE` — так її описує сайт) · мови: uk, en, pl · зірочки 1–3
- прогрес: path, **200 кроків**, рівень — 5 завдань: три сузір’я, які відкриває крок, і по одному з п’яти попередніх кроків

#### Шлях

| Кроки | Що робить дитина | Небо |
|---|---|---|
| 1–5 | з’єднує 4–5 зір за числами (з 1, потім з 6, 11, 16) | звичайне |
| 6–10 | великі сузір’я (10+ зір) за абеткою | звичайне |
| 11–15 | 6–8 зір, рахуючи двійками й десятками | звичайне |
| 16–40 | **знаходить** сузір’я серед інших зір без номерів (зорі сузір’я трохи більші) | звичайне, 10–18 зір-відволікачів |
| 41–90 | те саме | зорі менші (×0,7, з 66-го ×0,55) й тьмяніші, 15–45 відволікачів |
| 91–140 | те саме | усі зорі повільно пульсують (період ≈ 2 с, без мерехтіння), зорі сузір’я — яскравіше |
| 141–170 | те саме | небом пливе хмарка-туманність і ховає зорі під собою |
| 171–200 | те саме | дві хмарки над дрібними пульсуючими зорями |

У пошуку кожен крок відкриває три сузір’я з 88 по черзі; кожне нове коло в секторі ховає їх серед більшої кількості зір (ключ завдання — `find:<сузір’я>:<сектор>p<коло>`). Зону дотику до зорі не зменшено (вона не залежить від намальованого розміру); зорю під хмаркою можна торкнутися, знайдені зорі й лінія видно поверх хмарки.

Вступи: крок 3, 6, 11, 13 — нове правило з’єднання; 16 — початок пошуку; 28 — більше зір; 41 — «Корабель летить у глибокий космос!…»; 91 — «Увага на радари!…»; 141 — «Попереду космічні туманності!…»; 171 — «Найскладніше небо…».

#### 88 сузір’їв — усі офіційні сузір’я неба (МАС)

- з’єднання й пошук (17): Кассіопея, Південний Хрест, Стріла, Дельфін, Овен, Ворон, Великий Віз, Мала Ведмедиця, Цефей, Ліра, Близнята, Північна Корона, Скорпіон, Дракон, Оріон, Лев, Гідра;
- лише пошук (71): Лебідь, Пегас, Андромеда, Персей, Телець, Рак, Діва, Терези, Стрілець, Козоріг, Водолій, Риби, Геркулес, Візничий, Волопас, Орел, Великий Пес, Центавр, Кит, Ерідан, Заєць, Голуб, Фенікс, Павич, Тукан, Хамелеон, Райський Птах, Чаша, Вітрила, Кіль, Корма; Насос, Жертовник, Різець, Жираф, Гончі Пси, Малий Пес, Циркуль, Волосся Вероніки, Південна Корона, Золота Риба, Малий Кінь, Піч, Журавель, Годинник, Південна Гідра, Індіанець, Ящірка, Малий Лев, Вовк, Рись, Столова Гора, Мікроскоп, Єдиноріг, Муха, Косинець, Октант, Змієносець, Живописець, Південна Риба, Компас, Сітка, Скульптор, Щит, Змія, Секстант, Телескоп, Трикутник, Південний Трикутник, Летюча Риба, Лисичка.

Контури спрощені (зорі на полотні 100 × 100 у порядку лінії, не ближче 11 одиниць одна до одної).

#### Підказки й помилки

- З’єднання: після двох помилок блимає наступна зоря.
- Пошук: дотик до зорі не по черзі чи до чужої — вона трясеться, червоніє, звук помилки; провести пальцем по чужій зорі — не помилка. Після двох помилок блимають зорі, що продовжують лінію; голос — скільки зір у сузір’ї.
- Підказка належить одному завданню: наступне завжди починається без неї (дошка створюється заново, лічильник помилок обнуляється).

#### Факти

Спершу про саме сузір’я (що воно таке, його факт), далі — 10 загальних про зорі (світло Сонця, Полярна зоря, світловий рік, туманності, 88 сузір’їв…).

#### Тест-кейси

`docs/test-cases/games/astro_space_navigator.md`

#### Розмова з дитиною

Що батьки бачать у п'ятничному листі після тижня цієї гри: на кожен блок із 5 рівнів — 5 наборів по 5 речень (що вивчив/вивчила, два запитання, що зробити разом, тема) трьома мовами, зі справжніми завданнями блоку. Джерело — `talk.ts` галактики в `game/src/games/`, згенерований опис — [`astronomy:constellations`](../../talk/astronomy-constellations.md). Змінювати там і запускати `npm run talk` у `game/`.


## 📄 docs/games/implemented/котра_година/Котра година.md

### Технічна Специфікація (TRS)
#### Гра «Котра година?» («Годинник») — Платформа PulsarKids

---

##### 1. Загальний опис та мета модуля
Гра **«Котра година?»** призначена для навчання дітей визначенню часу за аналоговим та цифровим годинником, розумінню часових зворотів мовлення, а також навігації у 12-годинному (AM/PM) та 24-годинному форматах.

Модуль потребує **повної переробки (Refactoring & Redesign)** з оновленою архітектурою рівнів, новим UI/UX підказок, покращеними анімаціями стрілок та розширеною логікою progression system.

---

##### 2. Категоризація та розміщення гри (Galaxy Categorization)

###### 2.1. Аналіз поточного стану
* **Поточне розташування:** Галактика «Математика».
* **Проблема:** Визначення часу за годинником охоплює не лише математичний рахунок, а й просторове мислення, навички повсякденного життя (Life Skills) та мовні концепції (часові звороти).

###### 2.2. Рекомендоване рішення щодо розташування
* **Варіант А (Основний):** Перенести в категорію **«Світ навколо нас» / «Логіка та Накопичувальні Навички»** (Life Skills / Everyday Logic).
* **Варіант Б (Альтернативний):** Якщо структура платформи базується на класичних дисциплінах, створити/перенести у розділ **«Логіка та Мислення»** або **«Загальний Розвиток»**.

---

##### 3. Структура 50 рівнів та механіка Endless Mode

Гра містить **50 фіксованих рівнів**, розбитих на **4 тематичні ступені**. Після 50-го рівня гра переходить у нескінченний режим.

```
[Ступінь 1: Рівні 1–10]  ---> Цілі години (3:00, 5:00)
[Ступінь 2: Рівні 11–20] ---> Хвилини (3:15, 4:30, 7:45)
[Ступінь 3: Рівні 21–35] ---> Часові звороти ("Пів на 6", "За 15 п'ята")
[Ступінь 4: Рівні 36–50] ---> 12/24 формат та AM/PM (17:00 = 5:00 вечора)
         |
         v
[Endless Loop Mode]     ---> Нескінченна генерація раундів (Shuffle 1–50)
```

###### 3.1. Ступінь 1: Цілі години (Рівні 1–10)
* **Концепція:** Впевнене визначення розташування годинної (короткої) стрілки, коли хвилинна стоїть на 12.
* **Приклади питань:** *"Котра година на годиннику?"* (Варіанти: `3:00`, `4:00`, `8:00` тощо).
* **Елементи UI:** Аналоговий циферблат з виразними кольоровими стрілками.

###### 3.2. Ступінь 2: Години з хвилинами (Рівні 11–20)
* **Концепція:** Покрокове введення хвилинної стрілки з інтервалами у 15, 30, 45 хвилин, далі — з точністю до 5 хвилин.
* **Приклади питань:** `3:15`, `6:30`, `9:45`, `10:10`, `11:55`.
* **Навчальна мета:** Зв'язок між числами на циферблаті та відповідними хвилинами (наприклад, 3 на циферблаті = 15 хвилин).

###### 3.3. Ступінь 3: Часові звороти та відносний час (Рівні 21–35)
* **Концепція:** Розуміння побутової мови визначення часу.
* **Приклади формулювань:**
  * *"Пів на шосту"* ($5:30$)
  * *"П'ятнадцять по п'ятій"* ($5:15$)
  * *"За п'ятнадцять п'ята"* ($4:45$)
  * *"За десять восьма"* ($7:50$)

###### 3.4. Ступінь 4: 12- та 24-годинний формат / AM та PM (Рівні 36–50)
* **Концепція:** Переклад часу між 12-годинною шкалою (з урахуванням часу доби: ранок/день/вечір/ніч) та 24-годинним цифровим форматом.
* **Приклади питань:**
  * *"Зараз 5:00 вечора. Як це буде у 24-годинному форматі?"* ($\rightarrow 17:00$)
  * *"Годинник показує 21:00. Яка це година доби?"* ($\rightarrow \text{9:00 вечора}$)

###### 3.5. Механіка Endless Mode (Після 50-го рівня)
* При досягненні та проходженні 50-го рівня гра **не зупиняється**.
* Системне повідомлення вітає дитину з проходженням курсу годинника та переводить у режим **«Майстер Часу» (Endless Mode)**.
* Завдання генеруються випадковим чином (Random Shuffle) з усього пулу всіх 50 рівнів складності.

---

##### 4. Система підказок та анімаційні вимоги (Hint System & UI)

###### 4.1. Глобальне правило розташування
* Текст та графіка підказок показуються **виключно у нижній модальній панелі**.
* **Заборонено** дублювати чи виносити текст підказок у верхню частину екрана над циферблатом.

###### 4.2. Анімація стрілок під час підказки
* **Проблема:** Поточні стрілки блимають непомітно, дитина не фіксує увагу на потрібному елементі.
* **Вимога до анімації:**
  * Запровадити **посилений пульсуючий ефект (High-Contrast Pulsing Glow Effect)**.
  * Під час прочитування підказки про годинну стрілку — короткий товстий вектор стрілки збільшується на $15-20\%$ у товщині та інтенсивно пульсує якраз у синхроні з голосом диктора.
  * Під час прочитування підказки про хвилинну стрілку — довгий тонкий вектор стрілки підсвічується яскравим контрастним кольором та робить хвильові/імпульсні анімації уздовж своєї довжини.

###### 4.3. Багатокрокова система підказок залежно від рівня складності

```
[Помилка №1] ---> Крок 1: Візуальне пояснення стрілок (з пульсацією стрілок)
[Помилка №2] ---> Крок 2: Деталізована підказка / Специфіка формату
[Помилка №3] ---> Крок 3: 50/50 (Скорочення варіантів відповідей)
```

###### Динамічний розподіл кроків підказок за рівнями:

| Ступінь складності | Крок 1 (Перший fail) | Крок 2 (Другий fail) | Крок 3 (Третій fail) |
| :--- | :--- | :--- | :--- |
| **Ступінь 1 (Цілі години)** | **Озвучка + Пульсація:** *"Коротка стрілка вказує на години. Вона показує на [N]."* | **Скорочення варіантів (50/50):** Приховується половина хибних відповідей. | **Пряма підказка:** Залишається лише правильна відповідь з підсвічуванням. |
| **Ступінь 2 (Хвилини)** | **Озвучка + Пульсація:** *"Коротка стрілка — [N] годин. Довга хвилинна стрілка показує на [M], це [X] хвилин."* | **Візуальна підказка:** Додавання підписів хвилин ($5, 10, 15...$) по колу циферблата. | **Скорочення варіантів:** Приховування 50% хибних варіантів. |
| **Ступінь 3 (Звороти)** | **Пояснення фрази:** *"«Пів на шосту» означає, що минула половина після 5-ї години, тобто 5:30."* | **Анімаційний рух:** Демонстрація руху стрілки від 5:00 до 5:30 у модальному вікні. | **Скорочення варіантів (50/50).** |
| **Ступінь 4 (12/24 & AM/PM)** | **Формула перекладу:** *"Після 12:00 дня до години додаємо 12. Наприклад: 5 вечора + 12 = 17:00."* | **Візуальна шкала:** Відображення добової стрічки (День/Ніч) у нижній модалці. | **Скорочення варіантів (50/50).** |

---

##### 5. Чеклист для тестування (Definition of Done)

- [ ] Гра перенесена/зафіксована у відповідній галактиці («Світ навколо нас» / «Логіка»).
- [ ] Реалізовано 50 фіксованих рівнів складності з правильною градацією (цілі години $\rightarrow$ хвилини $\rightarrow$ мовні звороти $\rightarrow$ 12/24 формат).
- [ ] Після 50-го рівня автоматично вмикається Endless Loop Mode із випадковою вибіркою.
- [ ] Підказки знаходяться **виключно** у нижньому модальному вікні.
- [ ] Стрілки годинника під час читання підказки пульсують виразно та синхронно з озвученням.
- [ ] Реалізовано 3-крокову систему підказок, включаючи скорочення варіантів відповідей (50/50).


## 📄 docs/games/implemented/магазин/math_shop_money.md

> Пакет завдань: тут лише паспорт гри. Усі завдання — у `docs/games/implemented/магазин/math_shop_money.md`.

### 🛒 Магазин — паспорт і план

> Паспорт і план (реалізовано: `game/src/games/math/generators/shop.ts`, таця `CashTrayLayout`, сцена `ShopScene`). Гра генеративна (ціни, гаманець, кошик і здачу рахує код за
> правилами нижче); список — це покупки з їхніми назвами, анімаціями й діапазонами цін.

- місце: rewrite (замінити вміст наявної гри `math:shop`; `id`, `gameId` і `publishDate` лишаються)
- галактика: math
- гра: shop
- gameId: math_shop_money, вік: 5–10, зірочки: 1–3 (було 2)
- progression: **path, 60 кроків у шести етапах**, після останнього — безкінечний режим (завдання з випадкових кроків усього шляху); tasksPerLevel: 8
- механіка: UI_CASH_TRAY (набрати суму монетами й купюрами) і UI_GRID_CHOICE (вибрати суму чи здачу), розширені (розділ «Механіка»), hasText: true
- мови: uk, en, pl (основна — uk)
- зображення: **так** — анімовані покупки (розділ «Покупки»)
- підказки: драбина з 3 сходинок — перші дві показують і розповідають, як рахувати; блимає лише третя
- факти: ні
- гроші: валюта, яку обрали батьки (до вибору — валюта мови гри); «копійки» — дрібні гроші цієї валюти (копійки, центи, пенси, гроші). Жодної назви валюти в коді.

#### Картка гри

| | uk | en | pl |
| --- | --- | --- | --- |
| label | Магазин | Shop | Sklep |
| blurb | Купуй іграшки й смаколики: плати монетами, рахуй копійки, кошик і здачу | Buy toys and treats: pay with coins, count cents, the basket and the change | Kupuj zabawki i smakołyki: płać monetami, licz grosze, koszyk i resztę |
| intro | У магазині все справжнє: ціна, гаманець і здача. Поклади на тацю стільки, скільки коштує покупка. | Everything in the shop is real: the price, the purse and the change. Put on the tray as much as it costs. | W sklepie wszystko jest prawdziwe: cena, portfel i reszta. Połóż na tacy tyle, ile kosztuje zakup. |

#### Шлях — шість етапів

| Етап | Кроки | Що | Види |
| --- | --- | --- | --- |
| 1 | 1–10 | цілі гроші, малі суми | `whole`, `basket` |
| 2 | 11–20 | з копійками, малі суми | `minor`, `basketMinor` |
| 3 | 21–30 | копійки й великі суми — від 100 | `minor`, `basketMinor` |
| 4 | 31–40 | здача з купюри | `change` |
| 5 | 41–50 | задачі на здачу: кілька однакових за ціною кожної | `basketChange`, `change` |
| 6 | 51–60 | найдрібніші монети (1, 2, 5) і «копійки складають гривню» | `fine`, `aggregate` |

- `fine` — точна ціна з дрібними копійками: «3 грн 08 коп» → купюри 2 + 1 і монети 5 + 2 + 1; «1 грн 17 коп» → 1 + 10 + 5 + 2 коп.
- `aggregate` — ціна в цілих гривнях, але в гаманці немає купюри, що закрила б суму, тож частину треба скласти монетами: «16 грн» → купюри 10 + 5 і монети 50 + 50; «4 грн» → 2 + 1 і 50 + 50 (або чотири по 25). Тут — і лише тут — у гаманці можуть бути дві однакові монети: у цьому суть. Перша підказка — «Копійка — це дрібна частина гривні. 100 копійок — це 1 гривня.»
- Після 60-го кроку гра не кінчається: безкінечний режим бере кожне завдання з випадкового кроку всього шляху.

#### Види завдань

| Вид | Що бачить дитина | Що робить | Приклад |
| --- | --- | --- | --- |
| `whole` — цілі гроші | покупка з цінником, гаманець із 5–7 різних монет і купюр | кладе на тацю рівно ціну | 🎸 37 грн → 20 + 10 + 5 + 2 |
| `minor` — з копійками | ціна з копійками, у гаманці є й дрібні монети | кладе рівно ціну разом із копійками | 🚗 10 грн 50 коп → 10 + 50 коп |
| `basket` — кошик | 2–4 покупки з цінниками в кошику | «Скільки треба заплатити?» — вибирає суму з 6 карток **або** одразу платить на таці | 🚗 4 грн і 🚂 8 грн → 12 грн; «2 🍩 по 7 грн» → 14 грн |
| `change` — здача | покупка, ціна і купюра, якою заплатили | вибирає здачу з 6 карток **або** викладає здачу монетами | 🦖 37 грн, дали 50 → 13 грн |
| `basket-change` — кошик і здача | 2–3 покупки й купюра | рахує суму, потім здачу (два кроки, кожен — окрема дошка) | 🍓 6 + 🍉 15 = 21; дали 50 → 29 |

- Рівень — 8 завдань: види кроку по колу. `key` = вид + покупки + ціни + чим платили, тож у рівні однакове не повторюється.
- **Ціни, бо рівня віку немає, — широкі, але справжні для покупки:** кожна покупка має свій діапазон (яблуко дешеве, велосипед дорогий; таблиця нижче). Цілі — від 2 до 199; з копійками — до 99 грн 90 коп; кошик — до 4 покупок, сума до 200; здача — з купюр 10, 20, 50, 100, 200, у третині — з копійками.
- **Кошик** буває з однаковими покупками («3 яблука по 4 грн» — додавання однакових, підводить до множення) і з різними.
- **Гаманець — один лоток, без заголовків «Купюри» / «Монети»**, гроші в ньому за номіналом, від найбільших. Точна сума завжди є, кожна монета й купюра — інша (дитина справді додає; виняток — `aggregate`), решта — номінали поряд із ціною, щоб спокушали.
- **Форма каже, що це:** цілі гроші — завжди **прямокутна паперова купюра** (1, 2, 5, 10, 20, 50, 100, 200), дрібні — завжди **кругла монета**. Круглих гривень немає. Монети різняться розміром (більша вартість — більша монета), металом (1–2 мідні, 5–10 сталеві, 20–50 латунні) і великим числом.
- **Дрібні монети:**

| Валюта | Дрібні монети | Крок ціни з копійками |
| --- | --- | --- |
| гривня | 1, 2, 5, 10, 25, 50 коп | 10 коп на етапах 2–3; на етапі 6 — будь-яка, з монетами 1, 2, 5 |
| євро | 1, 2, 5, 10, 20, 50 ц | 5 ц |
| долар | 1, 5, 10, 25 ¢ | 5 ¢ |
| фунт | 1, 2, 5, 10, 20, 50 p | 5 p |
| злотий | 1, 2, 5, 10, 20, 50 gr | 10 gr |

  До купюр додається 200 (у гривні, євро й злотого така купюра є; долар і фунт платять двома по 100 / 50).
- **Без агресії:** переплатив — таця просить забрати трохи назад (як зараз), без «неправильно».

#### Покупки — 66 анімованих

Анімації — **Google Noto Animated Emoji** (ліцензія CC BY 4.0: можна в гру, з підписом автора). Кожну переглянуто
очима; не взято ті, що в русі псуються (ріжок морозива починається порожнім, гамбургер розсипається, бджілка
відлітає крихітною, баскетбольний м’яч стрибає й зникає). Пізніше можна додати ще — у наборі понад 800 анімацій.

| Група | Покупки | Ціна (у цілих одиницях валюти) |
| --- | --- | --- |
| Транспорт-іграшки | 🚗 машинка, 🚂 потяг, 🚌 автобус, 🚜 трактор, 🚲 велосипед, 🛹 скейт, 🛼 ролики, 🚀 ракета, 🛸 літаюча тарілка, ⛵ кораблик | 8–199 |
| Свято | 🎈 повітряна кулька, 🎁 подарунок, 🪅 піньята, 🎂 торт | 3–150 |
| Смаколики | 🍩 пончик, 🍪 печиво, 🍨 морозиво у вазочці, 🍿 попкорн, 🍕 піца, 🌭 хот-дог, 🧃 сік, 🧋 бабл-ті | 2–60 |
| Фрукти й овочі | 🍓 полуниця, 🍉 кавун, 🍎 яблуко, 🍒 вишні, 🍇 виноград, 🍊 мандаринка, 🍍 ананас, 🥕 морква, 🌽 кукурудза | 2–40 |
| Музика | 🎸 гітара, 🥁 барабан, 🎺 труба, 🎻 скрипка, 🪇 маракаси, 🎷 саксофон | 15–199 |
| Речі | 📷 фотоапарат, 📚 книжки, 🧦 шкарпетки, 👟 кросівки, 👑 корона, 💎 кристал, 🔮 чарівна куля, 🪄 чарівна паличка, ⏰ будильник, 🔔 дзвіночок | 5–199 |
| Ігри й спорт | 🎯 дартс, 🪃 бумеранг, 🥏 фрисбі, 🩰 пуанти, 🪁 повітряний змій, ⚽ м’яч, 🎾 ракетка, 🏓 ракетка для пінг-понгу, 🎳 кеглі, 🎲 кубик | 5–150 |
| Іграшкові звірі | 🦄 єдиноріг, 🦖 тиранозавр, 🦕 динозавр, 🐢 черепашка, 🐙 восьминіг, 🐧 пінгвін, 🦉 сова, 🦊 лисичка, 🐼 панда | 10–120 |

Назви покупок — трьома мовами в `math.json` (`shop.items`), з родом і формами лічби («2 машинки», «5 пончиків», «2 яблука»).

`images` (за §6а скіла):


## 📄 docs/games/implemented/математичні_ваги/math_balance_scale.md

> Пакет завдань: тут лише паспорт гри. Усі завдання — у `docs/games/implemented/математичні_ваги/math_balance_scale.md`.

### ⚖️ Математичні Ваги — паспорт і план рівнів

> Паспорт, план рівнів і перевірка. Як і в «Усному рахунку», приклади рахує скрипт `build/balance.mjs` за рецептами груп
> `арифметика/build` (свій seed — нові числа), відповіді перевіряє друге, незалежне обчислення. Пак гри — `pack/balance.json`;
> у гру його переносить `game/scripts/balance.mjs import`. Завдання не правити руками: правиться скрипт, і пак збирається знову.

- місце: rewrite (замінити вміст наявної гри `math:balance`; `id`, `gameId` і `publishDate` лишаються)
- галактика: math
- гра: balance
- gameId: math_balance_scale, вік: 4–10, зірочки: 1–3 (було 2)
- progression: path, рівнів (steps): 240 (було 15), tasksPerLevel: 10 (5 нових + 5 бічних на повторення), вікно повторення: 5 — по одному з кожного рівня (`ПРАВИЛА_ІГОР.md`, правило 1)
- механіка: UI_BALANCE_SCALE, розширена (розділ «Механіка»), hasText: true
- мови: uk, en, pl (основна — uk)
- зображення: ні (терези, гирі й кульки малює код)
- підказки: драбина з 3 візуальних сходинок + коротка фраза (розділ «Підказки»)
- факти: ні
- числа: ті самі групи, що в «Усному рахунку»: цілі → від’ємні → десяткові → дроби → різні разом → вирази з дужками.
  Складність лівої шальки на рівні N така сама, як у прикладу N-го рівня «Усного рахунку» (ті самі блоки й бали `складність_чисел.md`), але числа нові.

#### Картка гри

| | uk | en | pl |
| --- | --- | --- | --- |
| label | Математичні Ваги | Math Scales | Matematyczna waga |
| blurb | Порахуй у голові й урівноваж терези: гирі, кульки-мінуси, дроби й дужки | Count in your head and balance the scales: weights, balloons, fractions | Policz w pamięci i wyrównaj wagę: odważniki, baloniki, ułamki i nawiasy |
| intro | Терези рівні, коли на обох шальках однаково. Порахуй ліву шальку й знайди, що покласти праворуч. | The scales are level when both pans hold the same. Work out the left pan and find what goes on the right. | Waga stoi równo, gdy na obu szalkach jest tyle samo. Policz lewą szalkę i znajdź, co położyć po prawej. |

#### Чотири види завдань

| Вид | Ліва шалька | Права шалька | Що робить дитина | Приклад |
| --- | --- | --- | --- | --- |
| `find` — знайди гирю | приклад | порожня | кладе одну з 4 гир | `7 + 5` ⚖ `?` → **12** |
| `fill` — дозаповни | приклад | уже лежить гиря + порожнє місце | докладає гирю | `7 + 5` ⚖ `4 + ?` → **8** |
| `both` — приклади на обох | приклад | приклад із пропуском, будь-яка дія | кладе гирю на місце пропуску | `3 × 4` ⚖ `20 − ?` → **8** |
| `tilt` — більше чи менше | приклад | приклад | вибирає, куди нахиляться терези: ⬅ ліва важча · ⚖ рівно · ➡ права важча | `2 × 4` ⚖ `9 − 2` → **⬅** |

- **Гиря-кулька.** Від’ємне число — повітряна кулька: вона тягне шальку вгору. Терези нахиляються за значенням,
  дитина бачить на кульці число з мінусом (`−3`). Кульки з’являються в групах із від’ємними числами.
- **Варіанти.** Гир на лотку 4, як і зараз. На ранніх рівнях хибні гирі далекі від правильної, на пізніх —
  дуже близькі (±1, сусідній десяток, той самий знаменник, протилежний знак). У `tilt` завжди три картки.
- **Одна правильна відповідь:** лише одна гиря врівноважує; у `tilt` правильний лише один із трьох нахилів.
  Рівно (`⚖`) правильне приблизно в третині завдань `tilt`.

#### Як складається рівень

- **5 нових** — унікальні в усій грі (`key` = вид + обидві шальки, наприклад `fill:7+5|4+?`).
- **5 бічних** — близнюки нових: той самий вид, та сама категорія й близький бал, інші числа. Повторення бере їх із
  п’яти рівнів позаду (`step − 5 … step − 1`), по одному з кожного рівня, як у «Усному рахунку».
- **Розклад видів у рівні:**
  - рівні 1–5: лише `find` (дитина знайомиться з терезами);
  - 6–10: `find` ×3, `fill` ×2;
  - 11–15: `find` ×2, `fill` ×2, `tilt` ×1;
  - від 16: `find`, `fill`, `both`, `tilt` і п’ятий по колу (`find → fill → both → tilt …`);
  - **перший рівень кожної нової групи** (51, 81, 111, 126, 156, 171, 191, 201) — лише `find`: нові числа спершу в найпростішому виді.
- У рівні завдання стоять від легшого до важчого; однаковий вид не йде поспіль більше двох разів.

#### Математика

L = 240, N = 5 → U₀ = 1 200 нових; запас — не 20 %, а **1 200 бічних близнюків**, як в «Усному рахунку» → **2 400 завдань**.
Підказок 2 400 × 3 = **7 200** — кожна складається з даних самого завдання (вид, числа), не пишеться вручну; фраз-шаблонів
3 мовами — ≈ 40. Фактів 0.

| Група | Рівні | Рівнів | Нових | Бічних | Числа | Приклад `find` | Приклад іншого виду |
| --- | --- | --- | --- | --- | --- | --- | --- |
| A. Цілі числа | 1–50 | 50 | 250 | 250 | до 10 → до мільйона, 2–5 чисел | `3 + 4` → 7 | `fill`: `5 + 3` ⚖ `2 + ?` → 6 |
| A−. Цілі: від’ємні (кульки) | 51–80 | 30 | 150 | 150 | цілі нижче нуля | `−3 + 5` → 2 | `fill`: `4 − 7` ⚖ `2 + ?` → кулька −5 |
| B. Десяткові | 81–110 | 30 | 150 | 150 | 0,1 → 4 знаки після коми | `0,4 + 0,3` → 0,7 | `tilt`: `0,5 + 0,2` ⚖ `0,8 − 0,2` → ⬅ |
| B−. Десяткові: від’ємні | 111–125 | 15 | 75 | 75 | | `0,2 − 0,5` → −0,3 | `both`: `−0,6` ⚖ `0,4 − ?` → 1 |
| C. Звичайні дроби | 126–155 | 30 | 150 | 150 | однакові → різні знаменники, мішані числа | `1/4 + 1/4` → 1/2 | `both`: `1/2 + 1/4` ⚖ `1 − ?` → 1/4 |
| C−. Дроби: від’ємні | 156–170 | 15 | 75 | 75 | | `1/3 − 2/3` → −1/3 | `tilt`: `−1/2` ⚖ `−1/3` → ➡ |
| D. Різні типи разом | 171–190 | 20 | 100 | 100 | ціле, десяткове й дріб в одному прикладі | `0,5 + 1/4` → 3/4 | `fill`: `2 × 0,5` ⚖ `1/4 + ?` → 3/4 |
| D−. Різні типи: від’ємні | 191–200 | 10 | 50 | 50 | | `−0,5 + 1/4` → −1/4 | `tilt`: `−0,5` ⚖ `−1/4` → ➡ |
| E. Вирази: порядок дій і дужки | 201–240 | 40 | 200 | 200 | × ÷ поруч із + −, дужки, вкладені дужки | `(2 + 3) × 4` → 20 | `tilt`: `2 + 3 × 4` ⚖ `(2 + 3) × 4` → ➡ |
| **Разом** | 1–240 | **240** | **1 200** | **1 200** | | | |

Межі груп і кількість рівнів у кожній — такі самі, як в «Усному рахунку» (`усний_рахунок.md`). Блоки всередині груп
(скільки чисел, розряди, переходи через десяток, знаменники) теж беруться звідти.

#### План рівнів

Рядок на рівень зі справжніми прикладами скрипт допише сюди на кроці генерації. Що відкривається:

| Рівні | Що нового |
| --- | --- |
| 1–5 | `find`: два числа до 10, + і − |
| 6–10 | `fill`: на правій шальці вже лежить гиря |
| 11–15 | `tilt`: куди нахиляться терези; × і ÷ у межах таблиці |
| 16–50 | `both`: приклад праворуч; далі, як в «Усному рахунку», — до 100, до 1000, до мільйона, ланцюжки з 3–5 чисел |
| 51 | кульки: від’ємні числа (тільки `find`) |
| 52–80 | усі види з від’ємними цілими |
| 81 | десяткові числа (тільки `find`) |
| 82–125 | усі види з десятковими, від 111 — від’ємні десяткові |
| 126 | звичайні дроби (тільки `find`) |
| 127–170 | усі види з дробами, від 156 — від’ємні дроби |
| 171–200 | різні типи чисел в одному прикладі, від 191 — від’ємні |
| 201–240 | вирази: порядок дій → дужки → дужки з діленням → чотири дії → вкладені дужки → різні типи → від’ємні |

Вступні фрази (`intros`) — на рівнях 1, 6, 11, 16, 51, 81, 111, 126, 156, 171, 191, 201 і на початку кожного блоку групи E.

<!-- plan:start -->
##### Рівні зі справжніми прикладами

Порахував `build/balance.mjs`; пак гри — `pack/balance.json`. Бічне — перше з п’яти бічних (близнюк першого нового).

| Рівень | Група | Види (по порядку) | Нові завдання (5) | Бічне (приклад) |
| --- | --- | --- | --- | --- |
| 1 | A | find find find find find | `2 × 2 ⚖ ? → 4`<br>`1 + 4 ⚖ ? → 5`<br>`4 ÷ 2 ⚖ ? → 2`<br>`5 − 2 ⚖ ? → 3`<br>`2 + 6 ⚖ ? → 8` | `3 × 2 ⚖ ? → 6` |
| 2 | A | find find find find find | `10 ÷ 2 ⚖ ? → 5`<br>`10 × 5 ⚖ ? → 50`<br>`8 − 1 − 5 ⚖ ? → 2`<br>`8 − 3 − 4 ⚖ ? → 1`<br>`3 + 2 + 3 ⚖ ? → 8` | `6 ÷ 2 ⚖ ? → 3` |
| 3 | A | find find find find find | `8 − 1 − 3 ⚖ ? → 4`<br>`4 × 4 ⚖ ? → 16`<br>`3 ÷ 3 ⚖ ? → 1`<br>`4 + 1 + 2 ⚖ ? → 7`<br>`3 × 9 ⚖ ? → 27` | `8 − 5 − 1 ⚖ ? → 2` |
| 4 | A | find find find find find | `20 ÷ 4 ⚖ ? → 5`<br>`4 + 3 + 1 ⚖ ? → 8`<br>`3 × 6 ⚖ ? → 18`<br>`36 ÷ 4 ⚖ ? → 9`<br>`10 − 2 − 3 ⚖ ? → 5` | `8 ÷ 4 ⚖ ? → 2` |
| 5 | A | find find find find find | `9 − 5 − 1 ⚖ ? → 3`<br>`20 ÷ 5 ⚖ ? → 4`<br>`3 + 6 + 1 ⚖ ? → 10`<br>`5 × 8 ⚖ ? → 40`<br>`8 + 1 + 1 ⚖ ? → 10` | `7 − 2 − 2 ⚖ ? → 3` |
| 6 | A | find fill find fill find | `20 − 10 ⚖ ? → 10`<br>`24 ÷ 6 ⚖ 3 + ? → 1`<br>`10 + 1 ⚖ ? → 11`<br>`14 − 3 ⚖ 4 + ? → 7`<br>`6 × 3 ⚖ ? → 18` | `16 − 3 ⚖ ? → 13` |
| 7 | A | find fill find fill find | `3 + 11 ⚖ ? → 14`<br>`10 × 9 ⚖ 20 + ? → 70`<br>`42 ÷ 6 ⚖ ? → 7`<br>`9 × 10 ⚖ 10 + ? → 80`<br>`19 − 7 ⚖ ? → 12` | `10 + 7 ⚖ ? → 17` |
| 8 | A | find fill find fill find | `2 + 9 ⚖ ? → 11`<br>`11 − 4 ⚖ 2 + ? → 5`<br>`48 ÷ 8 ⚖ ? → 6`<br>`56 ÷ 8 ⚖ 4 + ? → 3`<br>`4 × 9 ⚖ ? → 36` | `6 + 5 ⚖ ? → 11` |
| 9 | A | find fill find fill find | `32 ÷ 8 ⚖ ? → 4`<br>`8 + 9 ⚖ 6 + ? → 11`<br>`9 + 3 ⚖ ? → 12`<br>`5 × 7 ⚖ 30 + ? → 5`<br>`20 − 9 ⚖ ? → 11` | `14 ÷ 7 ⚖ ? → 2` |
| 10 | A | find fill find fill find | `10 + 10 ⚖ ? → 20`<br>`30 − 20 ⚖ 7 + ? → 3`<br>`7 × 8 ⚖ ? → 56`<br>`70 ÷ 7 ⚖ 2 + ? → 8`<br>`60 − 20 ⚖ ? → 40` | `70 + 20 ⚖ ? → 90` |
| 11 | A | find fill tilt find fill | `90 − 40 ⚖ ? → 50`<br>`12 ÷ 3 ⚖ 1 + ? → 3`<br>`4 × 2 ⚖ 10 ÷ 2 → ⬅`<br>`70 + 30 ⚖ ? → 100`<br>`3 × 4 ⚖ 5 + ? → 7` | `70 − 50 ⚖ ? → 20` |
| 12 | A | find fill tilt find fill | `12 ÷ 2 ⚖ ? → 6`<br>`1 + 83 ⚖ 15 + ? → 69`<br>`3 × 3 ⚖ 14 − 3 → ➡`<br>`48 − 25 ⚖ ? → 23`<br>`18 ÷ 6 ⚖ 2 + ? → 1` | `16 ÷ 2 ⚖ ? → 8` |
| 13 | A | find fill tilt find fill | `7 × 5 ⚖ ? → 35`<br>`20 + 8 ⚖ 3 + ? → 25`<br>`90 ÷ 9 ⚖ 5 + 7 → ➡`<br>`67 − 4 ⚖ ? → 63`<br>`3 + 30 + 21 ⚖ 25 + ? → 29` | `10 × 10 ⚖ ? → 100` |
| 14 | A | find fill tilt find fill | `69 − 3 − 1 ⚖ ? → 65`<br>`30 + 3 + 3 ⚖ 18 + ? → 18`<br>`83 − 10 − 3 ⚖ 120 − 50 → ⚖`<br>`8 × 7 ⚖ ? → 56`<br>`96 ÷ 8 ⚖ 9 + ? → 3` | `89 − 46 − 40 ⚖ ? → 3` |
| 15 | A | find fill tilt find fill | `10 × 6 ⚖ ? → 60`<br>`52 + 1 + 3 ⚖ 30 + ? → 26`<br>`150 ÷ 10 ⚖ 78 ÷ 6 → ⬅`<br>`97 − 1 − 2 ⚖ ? → 94`<br>`10 × 44 ⚖ 60 + ? → 380` | `10 × 8 ⚖ ? → 80` |
| 16 | A | fill find both find tilt | `710 ÷ 10 ⚖ 55 + ? → 16`<br>`26 − 7 ⚖ ? → 19`<br>`3 + 19 ⚖ 26 − ? → 4`<br>`960 ÷ 10 ⚖ ? → 96`<br>`98 × 10 ⚖ 266 × 4 → ➡` | `220 ÷ 10 ⚖ 5 + ? → 17` |
| 17 | A | find fill tilt fill both | `690 ÷ 10 ⚖ ? → 69`<br>`37 + 39 ⚖ 25 + ? → 51`<br>`4 + 77 ⚖ 36 + 45 → ⚖`<br>`10 × 97 ⚖ 350 + ? → 620`<br>`63 − 19 ⚖ 88 ÷ ? → 2` | `420 ÷ 10 ⚖ ? → 42` |
| 18 | A | both fill tilt find both | `5 × 20 ⚖ 50 × ? → 2`<br>`60 − 3 ⚖ 48 + ? → 9`<br>`5 + 54 + 5 ⚖ 106 − 44 → ⬅`<br>`84 − 31 − 4 ⚖ ? → 49`<br>`63 ÷ 7 ⚖ ? ÷ 3 → 27` | `50 × 2 ⚖ 110 − ? → 10` |
| 19 | A | find tilt tilt both fill | `21 ÷ 3 ⚖ ? → 7`<br>`83 − 61 − 19 ⚖ 16 ÷ 4 → ➡`<br>`7 + 18 + 63 ⚖ 130 − 60 → ⬅`<br>`17 × 3 ⚖ 153 ÷ ? → 3`<br>`2 × 63 ⚖ 19 + ? → 107` | `24 ÷ 3 ⚖ ? → 8` |
| 20 | A | both find find fill tilt | `32 × 2 ⚖ 8 × ? → 8`<br>`86 + 5 + 5 ⚖ ? → 96`<br>`63 ÷ 9 ⚖ ? → 7`<br>`38 ÷ 2 ⚖ 3 + ? → 16`<br>`95 − 18 − 8 ⚖ 53 + 9 → ⬅` | `14 × 2 ⚖ ? ÷ 3 → 84` |
| 21 | A | fill both tilt find fill | `4 + 2 + 51 ⚖ 13 + ? → 44`<br>`36 ÷ 2 ⚖ 21 − ? → 3`<br>`3 × 47 ⚖ 203 − 61 → ➡`<br>`33 − 7 − 21 ⚖ ? → 5`<br>`17 + 5 + 2 ⚖ 6 + ? → 18` | `6 + 3 + 40 ⚖ 4 + ? → 45` |
| 22 | A | fill tilt both both find | `22 + 6 + 6 ⚖ 9 + ? → 25`<br>`67 − 32 − 6 ⚖ 58 ÷ 2 → ⚖`<br>`56 ÷ 2 ⚖ 140 ÷ ? → 5`<br>`4 × 29 ⚖ ? − 108 → 224`<br>`84 − 34 − 2 ⚖ ? → 48` | `7 + 42 + 2 ⚖ 5 + ? → 46` |
| 23 | A | fill both tilt tilt find | `3 × 38 ⚖ 62 + ? → 52`<br>`96 − 4 − 43 ⚖ 64 − ? → 15`<br>`6 × 43 ⚖ 4 × 64 → ⬅`<br>`48 + 9 + 16 ⚖ 219 ÷ 3 → ⚖`<br>`84 ÷ 4 ⚖ ? → 21` | `5 × 25 ⚖ 99 + ? → 26` |
| 24 | A | find both tilt fill find | `4 × 81 ⚖ ? → 324`<br>`110 + 160 ⚖ 540 ÷ ? → 2`<br>`51 ÷ 3 ⚖ 18 − 1 → ⚖`<br>`680 − 310 ⚖ 120 + ? → 250`<br>`64 ÷ 4 ⚖ ? → 16` | `3 × 67 ⚖ ? → 201` |
| 25 | A | both fill fill find tilt | `400 + 440 ⚖ 8 × ? → 105`<br>`77 × 4 ⚖ 72 + ? → 236`<br>`510 + 360 ⚖ 180 + ? → 690`<br>`970 − 660 ⚖ ? → 310`<br>`99 ÷ 9 ⚖ 72 ÷ 9 → ⬅` | `100 + 460 ⚖ ? ÷ 5 → 2800` |
| 26 | A | both find tilt fill both | `400 ÷ 5 ⚖ 90 − ? → 10`<br>`660 − 280 ⚖ ? → 380`<br>`820 − 590 ⚖ 921 ÷ 3 → ➡`<br>`570 + 150 ⚖ 380 + ? → 340`<br>`636 × 2 ⚖ ? × 3 → 424` | `120 ÷ 4 ⚖ 150 ÷ ? → 5` |
| 27 | A | tilt tilt fill find both | `102 ÷ 2 ⚖ 43 + 8 → ⚖`<br>`447 × 2 ⚖ 961 + 11 → ➡`<br>`909 × 3 ⚖ 891 + ? → 1836`<br>`11 + 178 ⚖ ? → 189`<br>`427 − 1 ⚖ 2 × ? → 213` | `156 ÷ 2 ⚖ 85 − 9 → ⬅` |
| 28 | A | fill both tilt find find | `640 × 6 ⚖ 690 + ? → 3150`<br>`505 ÷ 5 ⚖ 153 − ? → 52`<br>`3 + 973 ⚖ 1122 − 108 → ➡`<br>`693 ÷ 9 ⚖ ? → 77`<br>`549 − 12 − 135 ⚖ ? → 402` | `712 × 2 ⚖ 658 + ? → 766` |
| 29 | A | find tilt both fill fill | `10 + 664 + 104 ⚖ ? → 778`<br>`434 ÷ 7 ⚖ 31 × 2 → ⚖`<br>`638 − 2 − 21 ⚖ ? − 74 → 689`<br>`3 + 371 + 22 ⚖ 159 + ? → 237`<br>`519 × 4 ⚖ 341 + ? → 1735` | `1 + 285 + 2 ⚖ ? → 288` |
| 30 | A | find both tilt both fill | `739 − 24 − 5 ⚖ ? → 710`<br>`312 ÷ 2 ⚖ 39 × ? → 4`<br>`531 + 51 + 7 ⚖ 373 + 213 → ⬅`<br>`899 − 2 − 466 ⚖ ? ÷ 2 → 862`<br>`891 × 5 ⚖ 2460 + ? → 1995` | `899 − 15 − 33 ⚖ ? → 851` |
| 31 | A | tilt fill tilt both find | `931 × 6 ⚖ 7807 − 2160 → ➡`<br>`897 ÷ 3 ⚖ 163 + ? → 136`<br>`160 + 46 ⚖ 985 ÷ 5 → ⬅`<br>`368 × 9 ⚖ ? − 1670 → 4982`<br>`471 − 5 ⚖ ? → 466` | `176 × 6 ⚖ 1449 − 393 → ⚖` |
| 32 | A | find fill find tilt both | `30 + 417 + 24 ⚖ ? → 471`<br>`863 − 5 − 1 ⚖ 692 + ? → 165`<br>`940 ÷ 4 ⚖ ? → 235`<br>`880 ÷ 5 ⚖ 8 × 15 → ⬅`<br>`999 × 9 ⚖ 9 × ? → 999` | `157 + 1 + 5 ⚖ ? → 163` |
| 33 | A | fill tilt both find fill | `600 ÷ 10 ⚖ 30 + ? → 30`<br>`20 × 8 ⚖ 87 + 90 → ➡`<br>`11 + 658 + 79 ⚖ 1488 − ? → 740`<br>`3 + 745 + 193 ⚖ ? → 941`<br>`901 − 57 − 3 ⚖ 337 + ? → 504` | `800 ÷ 10 ⚖ 50 + ? → 30` |
| 34 | A | fill both both tilt find | `10 × 20 ⚖ 20 + ? → 180`<br>`934 − 49 − 2 ⚖ ? − 455 → 1338`<br>`95 + 783 + 8 ⚖ ? − 339 → 1225`<br>`200 ÷ 5 ⚖ 80 − 40 → ⚖`<br>`745 − 9 − 457 ⚖ ? → 279` | `30 × 10 ⚖ 40 + ? → 260` |
| 35 | A | find tilt fill tilt both | `400 × 3 ⚖ ? → 1200`<br>`300 × 7 ⚖ 8100 ÷ 4 → ⬅`<br>`4700 − 3600 ⚖ 600 + ? → 500`<br>`2100 + 5700 ⚖ 9300 − 1500 → ⚖`<br>`3200 ÷ 80 ⚖ 70 − ? → 30` | `200 × 30 ⚖ ? → 6000` |
| 36 | A | find both find fill tilt | `50 × 90 ⚖ ? → 4500`<br>`5600 ÷ 7 ⚖ 2400 ÷ ? → 3`<br>`8200 − 8000 ⚖ ? → 200`<br>`4500 ÷ 9 ⚖ 400 + ? → 100`<br>`1700 + 3800 ⚖ 2400 + 3100 → ⚖` | `200 × 90 ⚖ ? → 18000` |
| 37 | A | fill fill find tilt both | `4300 − 2600 ⚖ 600 + ? → 1100`<br>`3500 + 2900 ⚖ 5300 + ? → 1100`<br>`500 × 80 ⚖ ? → 40000`<br>`24000 ÷ 80 ⚖ 332 − 118 → ⬅`<br>`7800 + 1800 ⚖ 4 × ? → 2400` | `9700 − 8900 ⚖ 500 + ? → 300` |
| 38 | A | fill both find tilt both | `1150 − 130 ⚖ 480 + ? → 540`<br>`90 ÷ 30 ⚖ 5 − ? → 2`<br>`5080 + 1030 ⚖ ? → 6110`<br>`9550 − 4170 ⚖ 9753 − 4280 → ➡`<br>`30 × 74 ⚖ ? × 555 → 4` | `8490 − 5390 ⚖ 800 + ? → 2300` |
| 39 | A | both fill tilt find tilt | `6980 − 649 ⚖ 7018 − ? → 687`<br>`30 × 12 ⚖ 80 + ? → 280`<br>`7950 + 933 + 600 ⚖ 8133 + 1350 → ⚖`<br>`82 × 20 ⚖ ? → 1640`<br>`320 ÷ 40 ⚖ 54 ÷ 6 → ➡` | `8480 − 407 ⚖ 9653 − ? → 1580` |
| 40 | A | find find both tilt fill | `9880 − 893 − 6820 ⚖ ? → 2167`<br>`300 ÷ 60 ⚖ ? → 5`<br>`450 ÷ 50 ⚖ 13 − ? → 4`<br>`11 × 23 ⚖ 513 − 225 → ➡`<br>`891 + 3960 + 782 ⚖ 754 + ? → 4879` | `9420 − 776 − 8300 ⚖ ? → 344` |
| 41 | A | tilt fill find fill both | `6970 − 1230 ⚖ 6670 − 930 → ⚖`<br>`554 + 5135 ⚖ 3090 + ? → 2599`<br>`11 × 69 ⚖ ? → 759`<br>`150 + 2922 ⚖ 647 + ? → 2425`<br>`108 ÷ 12 ⚖ 72 ÷ ? → 8` | `9620 − 200 ⚖ 19350 − 9430 → ➡` |
| 42 | A | tilt both both find fill | `9315 − 900 − 351 ⚖ 7164 + 832 → ⬅`<br>`720 ÷ 80 ⚖ 3 × ? → 3`<br>`4114 − 2832 − 551 ⚖ 1203 − ? → 472`<br>`492 + 4914 + 359 ⚖ ? → 5765`<br>`90 × 89 ⚖ 6210 + ? → 1800` | `5554 − 682 − 871 ⚖ 3200 + 801 → ⚖` |
| 43 | A | find both fill tilt tilt | `2 × 2 × 4 ⚖ ? → 16`<br>`2 × 4 × 4 ⚖ 128 ÷ ? → 4`<br>`3420 + 676 + 2928 ⚖ 2960 + ? → 4064`<br>`6325 − 627 − 757 ⚖ 4286 + 715 → ➡`<br>`100 ÷ 5 ÷ 5 ⚖ 2 + 1 → ⬅` | `3 × 2 × 2 ⚖ ? → 12` |
| 44 | A | both fill tilt find find | `20000 + 65000 ⚖ 5 × ? → 17000`<br>`72000 − 41000 ⚖ 4000 + ? → 27000`<br>`2 × 3 × 9 ⚖ 318 ÷ 6 → ⬅`<br>`80 ÷ 4 ÷ 4 ⚖ ? → 5`<br>`160 ÷ 4 ÷ 5 ⚖ ? → 8` | `50000 + 38000 ⚖ ? ÷ 5 → 440000` |
| 45 | A | tilt find fill both fill | `112 ÷ 4 ÷ 4 ⚖ 3 × 3 → ➡`<br>`5 × 9 × 5 ⚖ ? → 225`<br>`26000 + 48000 ⚖ 37000 + ? → 37000`<br>`670000 + 60000 ⚖ 820000 − ? → 90000`<br>`780000 − 62000 ⚖ 212000 + ? → 506000` | `100 ÷ 4 ÷ 5 ⚖ 9 ÷ 3 → ⬅` |
| 46 | A | fill both both find tilt | `310000 + 94000 ⚖ 99000 + ? → 305000`<br>`300000 − 29000 ⚖ ? − 45000 → 316000`<br>`440000 − 54000 ⚖ ? − 281000 → 667000`<br>`10 × 3 × 2 ⚖ ? → 60`<br>`18 ÷ 2 ÷ 3 ⚖ 1 + 2 → ⚖` | `53000 + 350000 ⚖ 64000 + ? → 339000` |
| 47 | A | find fill tilt both tilt | `80000 − 10000 ⚖ ? → 70000`<br>`2 × 2 × 3 ⚖ 9 + ? → 3`<br>`72000 + 6800 ⚖ 108770 − 30900 → ⬅`<br>`12 ÷ 3 ÷ 2 ⚖ 4 − ? → 2`<br>`2 × 5 × 5 ⚖ 25 × 2 → ⚖` | `89000 − 27000 ⚖ ? → 62000` |
| 48 | A | tilt both fill find find | `620000 + 11000 + 8600 ⚖ 4600 + 635000 → ⚖`<br>`24 ÷ 3 ÷ 2 ⚖ 32 ÷ ? → 8`<br>`10 × 3 × 10 ⚖ 70 + ? → 230`<br>`6 ÷ 2 ÷ 3 ⚖ ? → 1`<br>`350000 − 1800 − 31000 ⚖ ? → 317200` | `5100 + 100000 + 92000 ⚖ 31700 + 175000 → ➡` |
| 49 | A | fill tilt fill find both | `3 × 2 × 3 ⚖ 9 + ? → 9`<br>`69000 + 470000 + 330000 ⚖ 531300 + 332000 → ⬅`<br>`27 ÷ 3 ÷ 3 ⚖ 1 + ? → 2`<br>`1800 + 390000 + 97000 ⚖ ? → 488800`<br>`370000 − 2400 − 75000 ⚖ 351000 − ? → 58400` | `3 × 10 × 3 ⚖ 50 + ? → 40` |
| 50 | A | find both tilt both fill | `980000 − 4800 − 460000 ⚖ ? → 515200`<br>`24 ÷ 2 ÷ 3 ⚖ 6 − ? → 2`<br>`5 × 5 × 2 ⚖ 87 − 33 → ➡`<br>`8900 + 55000 + 6600 ⚖ ? − 69700 → 140200`<br>`600000 − 9800 − 2500 ⚖ 326000 + ? → 261700` | `600000 − 160000 − 4200 ⚖ ? → 435800` |
| 51 | An | find find find find find | `1 − 3 ⚖ ? → −2`<br>`4 + −2 ⚖ ? → 2`<br>`3 × −6 ⚖ ? → −18`<br>`−5 × 10 ⚖ ? → −50`<br>`−16 ÷ 8 ⚖ ? → −2` | `4 − 8 ⚖ ? → −4` |
| 52 | An | fill find find both tilt | `2 × −2 ⚖ 6 + ? → −10`<br>`−7 + 3 ⚖ ? → −4`<br>`6 − 7 ⚖ ? → −1`<br>`−14 ÷ 7 ⚖ ? ÷ 9 → −18`<br>`−16 ÷ 4 ⚖ −36 ÷ 9 → ⚖` | `2 × −5 ⚖ 5 + ? → −15` |
| 53 | An | both fill tilt find fill | `10 × −2 ⚖ −24 − ? → −4`<br>`5 + −2 ⚖ 2 + ? → 1`<br>`5 + −3 ⚖ 2 ÷ 2 → ⬅`<br>`−6 ÷ 2 ⚖ ? → −3`<br>`−2 − 7 ⚖ 5 + ? → −14` | `5 × −10 ⚖ ? × −25 → 2` |
| 54 | An | both find both tilt fill | `2 − 9 ⚖ −63 ÷ ? → 9`<br>`6 + −9 ⚖ ? → −3`<br>`−56 ÷ 7 ⚖ ? − 2 → −6`<br>`−5 − −5 − −9 ⚖ 3 + 8 → ➡`<br>`4 × −6 ⚖ 6 + ? → −30` | `6 − 8 ⚖ ? ÷ 5 → −10` |
| 55 | An | both tilt fill find tilt | `3 × −4 ⚖ −14 − ? → −2`<br>`21 ÷ −3 ⚖ −5 − 2 → ⚖`<br>`2 + −7 + 8 ⚖ 6 + ? → −3`<br>`5 × −7 ⚖ ? → −35`<br>`9 − −1 − 2 ⚖ 2 × 5 → ➡` | `8 × −2 ⚖ ? × −8 → 2` |
| 56 | An | fill find tilt find both | `−2 − −1 ⚖ −2 + ? → 1`<br>`45 ÷ −9 ⚖ ? → −5`<br>`5 + −4 ⚖ 10 ÷ 5 → ➡`<br>`−30 ÷ 3 ⚖ ? → −10`<br>`9 × −9 ⚖ −324 ÷ ? → 4` | `−7 − −5 ⚖ 1 + ? → −3` |
| 57 | An | both find fill tilt fill | `−3 + −1 ⚖ 2 × ? → −2`<br>`9 + −4 ⚖ ? → 5`<br>`−35 ÷ 5 ⚖ 7 + ? → −14`<br>`−4 × 9 ⚖ −39 + 3 → ⚖`<br>`−8 − −8 − −3 ⚖ 2 + ? → 1` | `−3 + −6 ⚖ ? ÷ 6 → −54` |
| 58 | An | fill both find tilt both | `4 − 5 − −3 ⚖ −2 + ? → 4`<br>`2 + −4 + 4 ⚖ 3 − ? → 1`<br>`45 ÷ −5 ⚖ ? → −9`<br>`−8 − −9 − −1 ⚖ 3 − 2 → ⬅`<br>`−8 × 9 ⚖ ? × 9 → −8` | `6 − 9 − −7 ⚖ 1 + ? → 3` |
| 59 | An | tilt both fill find tilt | `−2 × −2 ⚖ 15 ÷ 3 → ➡`<br>`10 − 60 ⚖ 5 × ? → −10`<br>`−18 ÷ −3 ⚖ 4 + ? → 2`<br>`−2 × −7 ⚖ ? → 14`<br>`80 + −20 ⚖ 97 − 46 → ⬅` | `−3 × −10 ⚖ 2 × 15 → ⚖` |
| 60 | An | find fill find both tilt | `40 + −70 ⚖ ? → −30`<br>`−30 − 40 ⚖ 80 + ? → −150`<br>`−16 ÷ −4 ⚖ ? → 4`<br>`−9 ÷ −3 ⚖ 5 − ? → 2`<br>`−2 × −6 ⚖ 10 + 1 → ⬅` | `20 + −30 ⚖ ? → −10` |
| 61 | An | find both tilt fill fill | `−4 × −3 ⚖ ? → 12`<br>`−40 + 50 ⚖ 40 ÷ ? → 4`<br>`10 − −90 ⚖ 201 − 97 → ➡`<br>`−60 + −40 ⚖ −80 + ? → −20`<br>`−56 ÷ −7 ⚖ 1 + ? → 7` | `−10 × −6 ⚖ ? → 60` |
| 62 | An | tilt both both fill find | `−6 − −5 ⚖ −5 ÷ 5 → ⚖`<br>`−36 ÷ −6 ⚖ 2 × ? → 3`<br>`27 + −6 ⚖ ? ÷ 4 → 84`<br>`−4 × −6 ⚖ 8 + ? → 16`<br>`−57 − 40 ⚖ ? → −97` | `−5 − −2 ⚖ −3 − −1 → ➡` |
| 63 | An | fill tilt both find tilt | `−45 + 5 ⚖ −60 + ? → 20`<br>`−45 ÷ −5 ⚖ 2 × 3 → ⬅`<br>`−9 × −10 ⚖ 360 ÷ ? → 4`<br>`6 − 16 − −82 ⚖ ? → 72`<br>`−10 × −10 ⚖ 500 ÷ 5 → ⚖` | `76 + −60 ⚖ 1 + ? → 15` |
| 64 | An | find tilt find fill both | `6 − 81 − −2 ⚖ ? → −73`<br>`26 + 49 + −8 ⚖ 75 − 8 → ⚖`<br>`−7 × −7 ⚖ ? → 49`<br>`−66 ÷ −6 ⚖ 2 + ? → 9`<br>`−99 ÷ −9 ⚖ ? ÷ 4 → 44` | `7 − 65 − −2 ⚖ ? → −56` |
| 65 | An | tilt find both fill fill | `3 + 5 + −4 ⚖ 15 ÷ 5 → ⬅`<br>`5 + −3 + −6 ⚖ ? → −4`<br>`−80 ÷ −8 ⚖ 5 − ? → −5`<br>`−6 × −9 ⚖ 9 + ? → 45`<br>`−8 − −2 − −8 ⚖ 1 + ? → 1` | `−7 + −2 + 8 ⚖ 1 − 2 → ⚖` |
| 66 | An | both fill tilt both find | `−20 × 2 ⚖ −120 ÷ ? → 3`<br>`60 ÷ −10 ⚖ −9 + ? → 3`<br>`4 − −27 − 6 ⚖ 3 × 9 → ➡`<br>`−18 + 36 + 15 ⚖ ? − 3 → 36`<br>`−7 − −43 − −34 ⚖ ? → 70` | `−2 × 30 ⚖ −30 × ? → 2` |
| 67 | An | both fill find tilt tilt | `−10 × 2 ⚖ −11 − ? → 9`<br>`−4 × 40 ⚖ −20 + ? → −140`<br>`−750 − −700 ⚖ ? → −50`<br>`−40 ÷ −4 ⚖ 5 + 5 → ⚖`<br>`−290 + 200 ⚖ 4 + −87 → ➡` | `−10 × 3 ⚖ ? × −10 → 3` |
| 68 | An | tilt both find fill find | `350 − −420 ⚖ 1370 − 597 → ➡`<br>`−110 ÷ 10 ⚖ −88 ÷ ? → 8`<br>`740 + −750 + 250 ⚖ ? → 240`<br>`21 × −10 ⚖ −20 + ? → −190`<br>`−54 ÷ 9 ⚖ ? → −6` | `400 − −140 ⚖ 577 − 56 → ⬅` |
| 69 | An | tilt fill both fill find | `−63 ÷ 9 ⚖ −28 ÷ 4 → ⚖`<br>`330 + −150 + 250 ⚖ 150 + ? → 280`<br>`−610 + −290 + 860 ⚖ −8 × ? → 5`<br>`3 × −93 ⚖ −41 + ? → −238`<br>`−850 − 150 − −380 ⚖ ? → −620` | `−72 ÷ 9 ⚖ −63 ÷ 9 → ➡` |
| 70 | An | tilt both both fill find | `−3 − −1 ⚖ −1 + −2 → ⬅`<br>`−18 − −6 ⚖ −4 − ? → 8`<br>`69 + −5 ⚖ ? × 16 → 4`<br>`−90 ÷ −2 ⚖ 4 + ? → 41`<br>`−10 × −68 ⚖ ? → 680` | `−8 − −1 ⚖ 2 + −9 → ⚖` |
| 71 | An | find fill tilt both tilt | `−83 × 4 ⚖ ? → −332`<br>`−99 − 1 − 85 ⚖ 2 + ? → −187`<br>`−85 × 10 ⚖ −135 − 688 → ➡`<br>`125 + −61 + 9 ⚖ ? ÷ 2 → 146`<br>`−1100 ÷ −100 ⚖ 2 × 4 → ⬅` | `−71 × 5 ⚖ ? → −355` |
| 72 | An | find find both tilt fill | `84 ÷ −3 ⚖ ? → −28`<br>`−44 − −685 − −285 ⚖ ? → 926`<br>`−75 ÷ −5 ⚖ 23 − ? → 8`<br>`−95 × 10 ⚖ 2 × −478 → ⬅`<br>`−7 + 475 + 364 ⚖ −97 + ? → 929` | `39 ÷ −3 ⚖ ? → −13` |
| 73 | An | tilt both find fill fill | `888 + −155 ⚖ 411 + 325 → ➡`<br>`218 − 449 ⚖ −693 ÷ ? → 3`<br>`74 × −10 ⚖ ? → −740`<br>`900 ÷ −100 ⚖ −1 + ? → −8`<br>`−927 + 566 ⚖ 258 + ? → −619` | `−669 + 606 ⚖ −53 + −15 → ⬅` |
| 74 | An | both both fill find tilt | `2 × −2 × 3 ⚖ −3 × ? → 4`<br>`−20 ÷ 5 ÷ −2 ⚖ ? ÷ 8 → 16`<br>`−2990 + 3870 + 3010 ⚖ −30 + ? → 3920`<br>`−1690 − 962 − 435 ⚖ ? → −3087`<br>`−837 − 2400 − 493 ⚖ −4540 − −810 → ⚖` | `5 × −2 × 4 ⚖ −70 − ? → −30` |
| 75 | An | tilt find tilt fill both | `2 × −5 × 5 ⚖ −531 ÷ 9 → ⬅`<br>`295 − 920 − −241 ⚖ ? → −384`<br>`−30 ÷ −5 ÷ 3 ⚖ 4 − 2 → ⚖`<br>`1720 + −3720 + 934 ⚖ 835 + ? → −1901`<br>`8 × 5 × −5 ⚖ −1200 ÷ ? → 6` | `2 × −5 × 8 ⚖ 6 × −13 → ➡` |
| 76 | An | both find find fill tilt | `−28 ÷ 2 ÷ 2 ⚖ ? ÷ 7 → −49`<br>`4 × 9 × −2 ⚖ ? → −72`<br>`685 − −380 − −6570 ⚖ ? → 7635`<br>`−72 ÷ −3 ÷ −4 ⚖ −9 + ? → 3`<br>`−7490 + 8440 + −6340 ⚖ −6070 + 680 → ⚖` | `160 ÷ −4 ÷ −5 ⚖ ? ÷ 3 → 24` |
| 77 | An | fill fill find both tilt | `8 × 2 × −3 ⚖ −7 + ? → −41`<br>`−8800 − −3000 ⚖ 600 + ? → −6400`<br>`44000 + −76000 ⚖ ? → −32000`<br>`2900 + −5600 ⚖ −3000 − ? → −300`<br>`−72 ÷ −4 ÷ −3 ⚖ −12 − −5 → ⬅` | `−5 × 3 × 4 ⚖ 50 + ? → −110` |
| 78 | An | both tilt fill find both | `−97000 − 70000 − 680000 ⚖ ? − 444000 → −403000`<br>`−880000 − −290000 − −510000 ⚖ −43265 − 36700 → ➡`<br>`−91000 + −3500 + 9800 ⚖ −8700 + ? → −76000`<br>`60 ÷ 5 ÷ −2 ⚖ ? → −6`<br>`−6 × −4 × −9 ⚖ ? − −27 → −243` | `−84000 − 79000 − 14000 ⚖ −59000 × ? → 3` |
| 79 | An | fill find tilt tilt both | `−1400 − −7900 − −68000 ⚖ 72800 + ? → 1700`<br>`−3 × 9 × 7 ⚖ ? → −189`<br>`7 × 5 × −9 ⚖ 7 × −45 → ⚖`<br>`132 ÷ 3 ÷ −4 ⚖ −63 ÷ 7 → ➡`<br>`−9600 + 510000 + 3500 ⚖ 412200 − ? → −91700` | `−8000 − −870000 − 300000 ⚖ −5000 + ? → 567000` |
| 80 | An | tilt fill both find find | `−9700 + 18000 + 3600 ⚖ 6794 − −5110 → ➡`<br>`−5 × 9 × 6 ⚖ −60 + ? → −210`<br>`54000 − −90000 − 210000 ⚖ −330000 ÷ ? → 5`<br>`144 ÷ −3 ÷ −4 ⚖ ? → 12`<br>`−275 ÷ −5 ÷ 5 ⚖ ? → 11` | `−180000 + −6600 + 6800 ⚖ −101856 − 78000 → ⬅` |
| 81 | B | find find find find find | `2 × 1,1 ⚖ ? → 2,2`<br>`0,4 − 0,1 ⚖ ? → 0,3`<br>`0,1 + 0,7 ⚖ ? → 0,8`<br>`0,2 + 0,2 ⚖ ? → 0,4`<br>`39 ÷ 5 ⚖ ? → 7,8` | `2 × 1,6 ⚖ ? → 3,2` |
| 82 | B | find tilt both both fill | `2 × 1,5 ⚖ ? → 3`<br>`0,7 − 0,1 ⚖ 3 ÷ 5 → ⚖`<br>`0,8 − 0,3 − 0,2 ⚖ 6 × ? → 0,05`<br>`13,6 ÷ 2 ⚖ ? ÷ 3 → 20,4`<br>`0,3 + 0,1 + 0,4 ⚖ 0,6 + ? → 0,2` | `2,1 × 3 ⚖ ? → 6,3` |
| 83 | B | find both tilt tilt fill | `0,3 + 0,4 + 0,1 ⚖ ? → 0,8`<br>`49 ÷ 5 ⚖ 19,6 ÷ ? → 2`<br>`5,8 × 3 ⚖ 4,175 × 4 → ⬅`<br>`0,9 − 0,5 − 0,2 ⚖ 0,4 ÷ 2 → ⚖`<br>`6 × 2,6 ⚖ 1,6 + ? → 14` | `0,4 + 0,2 + 0,1 ⚖ ? → 0,7` |
| 84 | B | find fill both find tilt | `32,4 ÷ 4 ⚖ ? → 8,1`<br>`4 × 6,7 ⚖ 11 + ? → 15,8`<br>`22,8 ÷ 6 ⚖ 0,475 × ? → 8`<br>`3,1 − 0,5 ⚖ ? → 2,6`<br>`1,9 + 3,9 ⚖ 6,4 − 0,6 → ⚖` | `24,4 ÷ 4 ⚖ ? → 6,1` |
| 85 | B | tilt fill both find fill | `10,4 ÷ 4 ⚖ 4,2 ÷ 2 → ⬅`<br>`2,4 × 9 ⚖ 6,5 + ? → 15,1`<br>`3,2 + 4,9 ⚖ 8,9 − ? → 0,8`<br>`3,9 + 1,4 ⚖ ? → 5,3`<br>`4,6 − 0,8 ⚖ 2 + ? → 1,8` | `38,8 ÷ 4 ⚖ 12,4 − 2,7 → ⚖` |
| 86 | B | fill both tilt find both | `7 × 8,1 ⚖ 9,8 + ? → 46,9`<br>`69,3 ÷ 7 ⚖ 29,7 ÷ ? → 3`<br>`5,3 − 2,5 ⚖ 2 × 1,5 → ➡`<br>`5,4 − 3,7 ⚖ ? → 1,7`<br>`5,7 + 5,8 ⚖ ? − 3,2 → 14,7` | `7 × 1,8 ⚖ 6,9 + ? → 5,7` |
| 87 | B | fill tilt both tilt find | `0,1 + 1 ⚖ 0,7 + ? → 0,4`<br>`0,7 ÷ 2 ⚖ 0,23 + 0,12 → ⚖`<br>`0,25 × 6 ⚖ 2,3 − ? → 0,8`<br>`0,35 × 8 ⚖ 0,7 + 2,5 → ➡`<br>`8,1 − 2 ⚖ ? → 6,1` | `3 + 4,4 ⚖ 2,9 + ? → 4,5` |
| 88 | B | find fill both find tilt | `0,1 ÷ 2 ⚖ ? → 0,05`<br>`4 + 4,5 ⚖ 0,9 + ? → 7,6`<br>`0,55 × 4 ⚖ 4,4 ÷ ? → 2`<br>`1,8 ÷ 4 ⚖ ? → 0,45`<br>`6,1 − 4 − 1,8 ⚖ 2 ÷ 5 → ➡` | `0,2 ÷ 4 ⚖ ? → 0,05` |
| 89 | B | both fill find fill tilt | `0,75 × 5 ⚖ 0,75 × ? → 5`<br>`2 + 1,9 + 9,5 ⚖ 9,4 + ? → 4`<br>`7,1 − 3 − 0,9 ⚖ ? → 3,2`<br>`3,3 ÷ 2 ⚖ 0,38 + ? → 1,27`<br>`5,3 + 9 + 7,2 ⚖ 8 × 2,6875 → ⚖` | `2 × 1,25 ⚖ ? ÷ 2 → 5` |
| 90 | B | find both both tilt fill | `6,6 ÷ 4 ⚖ ? → 1,65`<br>`9 − 3,7 − 1,2 ⚖ 4,9 − ? → 0,8`<br>`9,4 − 3,6 − 3 ⚖ ? × 2 → 1,4`<br>`6,7 + 9,5 + 9 ⚖ 13,4 + 10,4 → ⬅`<br>`8 × 2,95 ⚖ 4 + ? → 19,6` | `5,4 ÷ 4 ⚖ ? → 1,35` |
| 91 | B | both fill tilt find tilt | `4 × 1,95 ⚖ 1,95 × ? → 4`<br>`0,71 + 5,22 ⚖ 0,89 + ? → 5,04`<br>`9,75 ÷ 5 ⚖ 2,8 − 0,8 → ➡`<br>`5,94 − 3,71 ⚖ ? → 2,23`<br>`2,85 × 8 ⚖ 7 × 2,8 → ⬅` | `8 × 1,25 ⚖ ? ÷ 3 → 30` |
| 92 | B | both fill tilt find find | `2,6 × 10 ⚖ 35 − ? → 9`<br>`140,8 ÷ 100 ⚖ 0,787 + ? → 0,621`<br>`199,4 ÷ 10 ⚖ 79,76 ÷ 4 → ⚖`<br>`4,19 − 0,37 ⚖ ? → 3,82`<br>`2,66 + 1,1 + 4,49 ⚖ ? → 8,25` | `4,1 × 10 ⚖ ? × 10,25 → 4` |
| 93 | B | find both tilt fill fill | `0,6 + 3,27 + 5,98 ⚖ ? → 9,85`<br>`3,88 + 4,5 + 0,81 ⚖ 36,76 ÷ ? → 4`<br>`601,8 ÷ 1000 ⚖ 0,0696 + 0,4822 → ⬅`<br>`46,37 × 10 ⚖ 82,3 + ? → 381,4`<br>`5,7 − 2,61 − 1,55 ⚖ 0,31 + ? → 1,23` | `3,25 + 5,75 + 0,35 ⚖ ? → 9,35` |
| 94 | B | both fill tilt both find | `3,3 + 3,58 + 4,6 ⚖ 1,64 × ? → 7`<br>`5,23 − 4,35 − 0,79 ⚖ 0,08 + ? → 0,01`<br>`5,7 − 3,79 − 1,1 ⚖ 0,32 × 3 → ➡`<br>`62,16 × 10 ⚖ 702,1 − ? → 80,5`<br>`782,7 ÷ 100 ⚖ ? → 7,827` | `2,3 + 2,58 + 5,8 ⚖ 19,48 − ? → 8,8` |
| 95 | B | tilt both find tilt fill | `3 + 1,1 + 11,25 ⚖ 24,65 − 9,3 → ⚖`<br>`230,98 ÷ 100 ⚖ 9,2392 ÷ ? → 4`<br>`24,164 × 100 ⚖ ? → 2416,4`<br>`13,97 − 10 − 1,4 ⚖ 0,325 × 8 → ➡`<br>`48,946 × 1000 ⚖ 6100 + ? → 42846` | `5 + 2,2 + 20,38 ⚖ 112,4 ÷ 5 → ⬅` |
| 96 | B | tilt fill find find both | `5,07 + 14 + 18,4 ⚖ 5,08 + 32,89 → ➡`<br>`1,4 × 0,5 ⚖ 0,4 + ? → 0,3`<br>`14,91 − 7 − 3,29 ⚖ ? → 4,62`<br>`12 ÷ 5 ⚖ ? → 2,4`<br>`48 ÷ 5 ⚖ 2,4 × ? → 4` | `4,3 + 7,37 + 2 ⚖ 20,84 − 7,22 → ⬅` |
| 97 | B | find tilt both fill fill | `1,1 × 0,4 ⚖ ? → 0,44`<br>`9,03 + 10,69 + 5 ⚖ 6,18 × 4 → ⚖`<br>`20 − 11,69 − 8,2 ⚖ 0,17 − ? → 0,06`<br>`16,86 + 7 + 2,66 ⚖ 5,7 + ? → 20,82`<br>`9 ÷ 5 ⚖ 0,2 + ? → 1,6` | `1,2 × 0,2 ⚖ ? → 0,24` |
| 98 | B | fill both both tilt find | `0,765 − 0,115 ⚖ 0,61 + ? → 0,04`<br>`28 ÷ 8 ⚖ 14 ÷ ? → 4`<br>`2,625 + 1,3 ⚖ ? − 2,27 → 6,195`<br>`3,4 × 0,7 ⚖ 2,79 − 0,47 → ⬅`<br>`3,595 − 3,3 ⚖ ? → 0,295` | `0,995 − 0,005 ⚖ 0,75 + ? → 0,24` |
| 99 | B | find tilt tilt both fill | `1,545 − 1,085 ⚖ ? → 0,46`<br>`3,6 × 0,6 ⚖ 11,05 ÷ 5 → ➡`<br>`54 ÷ 4 ⚖ 5 + 8,3 → ⬅`<br>`1,35 + 1,745 + 0,15 ⚖ 3,658 − ? → 0,413`<br>`6,4 × 0,8 ⚖ 2,21 + ? → 2,91` | `2,085 − 1,425 ⚖ ? → 0,66` |
| 100 | B | tilt fill find find both | `9,5 × 0,3 ⚖ 1,4 × 2 → ⬅`<br>`0,1 + 3,955 + 0,695 ⚖ 2,07 + ? → 2,68`<br>`3,05 − 0,8 − 0,175 ⚖ ? → 2,075`<br>`83 ÷ 4 ⚖ ? → 20,75`<br>`45 ÷ 4 ⚖ 56,25 ÷ ? → 5` | `9,1 × 0,4 ⚖ 7,28 ÷ 2 → ⚖` |
| 101 | B | fill tilt find both fill | `99 ÷ 5 ⚖ 8,4 + ? → 11,4`<br>`7,4 × 0,7 ⚖ 7,27 − 2,02 → ➡`<br>`15,95 − 8,8 − 7 ⚖ ? → 0,15`<br>`10,205 + 10,375 + 16 ⚖ 9,145 × ? → 4`<br>`2,705 + 16,1 + 13 ⚖ 7,31 + ? → 24,495` | `79 ÷ 5 ⚖ 8,7 + ? → 7,1` |
| 102 | B | tilt find both both fill | `18,185 − 14 − 3,705 ⚖ 2,4 ÷ 5 → ⚖`<br>`20,25 + 15,805 + 10 ⚖ ? → 46,055`<br>`1,5 ÷ 0,3 ⚖ 6 − ? → 1`<br>`19,4 − 12 − 0,745 ⚖ ? × 2 → 3,3275`<br>`0,05 × 0,01 ⚖ 0,0001 + ? → 0,0004` | `13,215 − 3 − 0,185 ⚖ 6,58 + 5,75 → ➡` |
| 103 | B | tilt both find fill tilt | `0,1 × 0,4 ⚖ 0,02 + 0,01 → ⬅`<br>`0,03 × 0,1 ⚖ 5 × ? → 0,0006`<br>`20,555 − 14 − 5,6 ⚖ ? → 0,955`<br>`6 + 15,95 + 18,45 ⚖ 8,9 + ? → 31,5`<br>`1,4 ÷ 0,7 ⚖ 2,8 − 0,8 → ⚖` | `0,1 × 0,2 ⚖ 2 × 0,015 → ➡` |
| 104 | B | find find both tilt fill | `0,8675 − 0,2255 ⚖ ? → 0,642`<br>`3,5 ÷ 0,7 ⚖ ? → 5`<br>`0,2505 + 0,2745 ⚖ 0,971 − ? → 0,446`<br>`0,02 × 0,12 ⚖ 0,0027 − 0,0003 → ⚖`<br>`4 ÷ 0,8 ⚖ 1 + ? → 4` | `0,8645 − 0,1505 ⚖ ? → 0,714` |
| 105 | B | find fill fill tilt both | `1,3415 − 0,6015 ⚖ ? → 0,74`<br>`2,6235 + 2,0915 ⚖ 0,889 + ? → 3,826`<br>`0,8955 + 0,1135 ⚖ 0,454 + ? → 0,555`<br>`0,05 × 0,25 ⚖ 0,0202 ÷ 2 → ⬅`<br>`10,8 ÷ 0,9 ⚖ 24 ÷ ? → 2` | `1,7615 − 1,6455 ⚖ ? → 0,116` |
| 106 | B | find both fill both tilt | `0,03 × 1,5 ⚖ ? → 0,045`<br>`2,5595 + 2,7175 ⚖ 1,759 × ? → 3`<br>`2,2 ÷ 0,2 ⚖ 5 + ? → 6`<br>`1,8135 − 0,8375 ⚖ ? ÷ 4 → 3,904`<br>`2,9055 − 0,9675 ⚖ 0,681 + 1,627 → ➡` | `0,5 × 0,12 ⚖ ? → 0,06` |
| 107 | B | find tilt fill tilt both | `10,2 + 1,6 + 10 ⚖ ? → 21,8`<br>`9 ÷ 3 ÷ 5 ⚖ 0,1 × 6 → ⚖`<br>`0,1 × 0,1 × 5 ⚖ 0,03 + ? → 0,02`<br>`0,2 × 0,2 × 5 ⚖ 1,2 ÷ 4 → ➡`<br>`5,9 − 1 − 0,4115 ⚖ 17,954 ÷ ? → 4` | `2,2 + 6 + 8,7 ⚖ ? → 16,9` |
| 108 | B | fill both tilt find find | `9,8975 − 6 − 1,805 ⚖ 0,687 + ? → 1,4055`<br>`12 ÷ 2 ÷ 5 ⚖ 0,6 × ? → 2`<br>`2,1 + 10,8125 + 6 ⚖ 99,1125 ÷ 5 → ➡`<br>`0,75 × 4 × 0,2 ⚖ ? → 0,6`<br>`9,6 ÷ 4 ÷ 3 ⚖ ? → 0,8` | `8,9495 − 5,125 − 2 ⚖ 0,86 + ? → 0,9645` |
| 109 | B | find both fill fill tilt | `4 ÷ 5 ÷ 4 ⚖ ? → 0,2`<br>`0,2595 + 1 + 7,685 ⚖ 10,5645 − ? → 1,62`<br>`4 × 0,4 × 4 ⚖ 0,7 + ? → 5,7`<br>`1,1 + 10,9795 + 8 ⚖ 7,46 + ? → 12,6195`<br>`8,3 − 4,4845 − 1 ⚖ 0,494 + 2,3215 → ⚖` | `2 ÷ 4 ÷ 5 ⚖ ? → 0,1` |
| 110 | B | tilt find both fill both | `9 − 3,65 − 1,9125 ⚖ 13,7468 ÷ 4 → ⬅`<br>`15 ÷ 2 ÷ 5 ⚖ ? → 1,5`<br>`7 − 3,8915 − 0,5 ⚖ 13,0425 ÷ ? → 5`<br>`6 + 7,575 + 9,0375 ⚖ 2,85 + ? → 19,7625`<br>`1,5 × 5 × 2,5 ⚖ ? − 9,68 → 28,43` | `7 − 0,95 − 0,1275 ⚖ 11,845 ÷ 2 → ⚖` |
| 111 | Bn | find find find find find | `−3,1 × 2 ⚖ ? → −6,2`<br>`−8,1 ÷ 3 ⚖ ? → −2,7`<br>`3,8 + −2,5 ⚖ ? → 1,3`<br>`−2,1 × 9 ⚖ ? → −18,9`<br>`−5,9 − −0,6 ⚖ ? → −5,3` | `−4 × 1,1 ⚖ ? → −4,4` |
| 112 | Bn | tilt find find both fill | `−5,4 ÷ 2 ⚖ −2 − 0,4 → ➡`<br>`−3,9 ÷ 3 ⚖ ? → −1,3`<br>`−5,1 + −1,3 ⚖ ? → −6,4`<br>`−3,6 × 3 ⚖ −6,2 − ? → 4,6`<br>`−0,9 − 4,8 ⚖ −0,7 + ? → −5` | `−7,8 ÷ 2 ⚖ −1 × 4 → ⬅` |
| 113 | Bn | tilt fill find fill both | `5 × −5,9 ⚖ −118 ÷ 4 → ⚖`<br>`−0,8 + −3,3 ⚖ 2,4 + ? → −6,5`<br>`60,8 ÷ −8 ⚖ ? → −7,6`<br>`4,1 + −0,4 ⚖ 0,1 + ? → 3,6`<br>`3,5 − −0,9 ⚖ 13,2 ÷ ? → 3` | `7 × −9,1 ⚖ −88,9 + 31,3 → ➡` |
| 114 | Bn | tilt fill both both find | `−2,6 − 2,8 ⚖ −2,5 + −3,1 → ⬅`<br>`−3,7 − 0,8 ⚖ 0,8 + ? → −5,3`<br>`−9 × 4,5 ⚖ −4,5 × ? → 9`<br>`−60,3 ÷ 9 ⚖ ? ÷ 3 → −20,1`<br>`−5,6 + 3,9 ⚖ ? → −1,7` | `−2,9 − 1,9 ⚖ −4,1 − 0,7 → ⚖` |
| 115 | Bn | tilt fill tilt both find | `−2,1 × −0,3 ⚖ 0,34 × 2 → ➡`<br>`−9,93 − −1,91 ⚖ 0,09 + ? → −8,11`<br>`7,48 + −0,1 ⚖ 21,09 ÷ 3 → ⬅`<br>`−2,4 ÷ −0,3 ⚖ 40 ÷ ? → 5`<br>`−3,2 × −0,7 ⚖ ? → 2,24` | `−4,3 × −0,2 ⚖ 1,42 − 0,56 → ⚖` |
| 116 | Bn | find tilt fill both find | `−0,4 ÷ −0,2 ⚖ ? → 2`<br>`7,96 + −9,66 ⚖ −6,3 ÷ 3 → ⬅`<br>`−1,5 ÷ −0,3 ⚖ −7 + ? → 12`<br>`−3,55 − 3,9 ⚖ 4 × ? → −1,8625`<br>`−4,3 × −0,4 ⚖ ? → 1,72` | `−0,6 ÷ −0,2 ⚖ ? → 3` |
| 117 | Bn | tilt fill both find fill | `−10,74 − −8,54 − −0,3 ⚖ −0,9 + −0,7 → ➡`<br>`−6 ÷ −0,6 ⚖ 9 + ? → 1`<br>`−7,8 + 4,35 + 7,39 ⚖ 4,67 − ? → 0,73`<br>`−7,5 × −0,9 ⚖ ? → 6,75`<br>`2,56 + −9,39 + −6,35 ⚖ 9,98 + ? → −23,16` | `−3,29 − 3,4 − 9,89 ⚖ −10,02 − 8,06 → ⬅` |
| 118 | Bn | tilt fill both both find | `3,71 − −10,83 − 0,9 ⚖ 2 × 6,82 → ⚖`<br>`5,15 − −1,4 − −4,9 ⚖ −0,25 + ? → 11,7`<br>`−3,6 ÷ −0,3 ⚖ 24 ÷ ? → 2`<br>`−7,9 × −0,7 ⚖ ? − 0,84 → 6,37`<br>`−8,9 + −9,63 + 0,86 ⚖ ? → −17,67` | `3,95 − −10,8 − 8,12 ⚖ 26,76 ÷ 4 → ➡` |
| 119 | Bn | fill tilt both find tilt | `0,135 − 0,895 ⚖ 0,04 + ? → −0,8`<br>`4 × −0,15 ⚖ −1,2 − −0,5 → ⬅`<br>`−5 × −0,15 ⚖ 0,84 − ? → 0,09`<br>`−3,195 + −2,6 ⚖ ? → −5,795`<br>`−1,75 ÷ 5 ⚖ 2 × −0,175 → ⚖` | `0,235 − 0,975 ⚖ −0,02 + ? → −0,72` |
| 120 | Bn | find find both tilt fill | `6,2 ÷ −10 ⚖ ? → −0,62`<br>`1,75 + −0,215 ⚖ ? → 1,535`<br>`−4 × −0,45 ⚖ 3,6 ÷ ? → 2`<br>`−1,4 ÷ 4 ⚖ −0,01 + −0,34 → ⚖`<br>`−1,55 − 0,535 − 2,85 ⚖ 0,058 + ? → −4,993` | `2,6 ÷ −10 ⚖ ? → −0,26` |
| 121 | Bn | fill both fill find tilt | `0,6 + 0,445 + −3,315 ⚖ 0,52 + ? → −2,79`<br>`3,795 + 1,6 + −3,95 ⚖ 2 × ? → 0,7225`<br>`0,9 − −1,8 − 1,705 ⚖ 0,578 + ? → 0,417`<br>`8 × −2,45 ⚖ ? → −19,6`<br>`−14,8 ÷ 8 ⚖ −0,68 × 3 → ⬅` | `−3,545 + 3,75 + 0,075 ⚖ 0,06 + ? → 0,22` |
| 122 | Bn | tilt fill both find both | `939,5 ÷ −1000 ⚖ −0,0175 − 0,913 → ➡`<br>`5,1065 + 0,45 + −5,45 ⚖ 0,0851 + ? → 0,0214`<br>`−0,6635 − 0,5785 − 3,35 ⚖ −3,902 − ? → 0,69`<br>`−37,993 × 10 ⚖ ? → −379,93`<br>`−5,3515 − 4,6085 − 2,35 ⚖ ? × −2,462 → 5` | `906,3 ÷ −10 ⚖ −10,08 × 9 → ⬅` |
| 123 | Bn | both tilt fill tilt find | `0,5 × −2 × −2 ⚖ 1 × ? → 2`<br>`5 × −2 × −0,8 ⚖ 40 ÷ 5 → ⚖`<br>`−1,2725 − −1,9795 − −3,815 ⚖ 2,85 + ? → 1,672`<br>`4,7945 + 0,5405 + −1,705 ⚖ 3,39 + 0,68 → ➡`<br>`−6 ÷ −2 ÷ −2 ⚖ ? → −1,5` | `5 × 0,2 × −4 ⚖ ? ÷ 4 → −16` |
| 124 | Bn | find fill tilt both find | `12 ÷ 4 ÷ −5 ⚖ ? → −0,6`<br>`3 × −2 × 0,5 ⚖ 0,1 + ? → −3,1`<br>`2,3 + −3,5855 + −1,6285 ⚖ 5 × −0,5758 → ➡`<br>`−1,2 ÷ 2 ÷ 3 ⚖ −0,4 − ? → −0,2`<br>`4,4405 − −3,8865 − −4,6 ⚖ ? → 12,927` | `−6 ÷ 3 ÷ −5 ⚖ ? → 0,4` |
| 125 | Bn | tilt find both fill fill | `−3,35 − −3,4595 − −4,5605 ⚖ 1,34 − −3,33 → ⚖`<br>`−3 × 4 × 2,5 ⚖ ? → −30`<br>`−0,165 + 3,2295 + 5,2985 ⚖ 25,089 ÷ ? → 3`<br>`−3,05 + 2,4755 + −0,55 ⚖ −0,644 + ? → −0,4805`<br>`37,5 ÷ −5 ÷ 5 ⚖ −0,2 + ? → −1,3` | `−4,65 − −4,9 − 4,0335 ⚖ −1,8905 × 2 → ➡` |
| 126 | C | find find find find find | `1/5 + 2/5 ⚖ ? → 3/5`<br>`3 × 2/3 ⚖ ? → 2`<br>`4/7 − 2/7 ⚖ ? → 2/7`<br>`4/9 − 2/9 ⚖ ? → 2/9`<br>`4/7 ÷ 3 ⚖ ? → 4/21` | `1/5 + 1/5 ⚖ ? → 2/5` |
| 127 | C | tilt tilt find fill both | `1/2 ÷ 2 ⚖ 1/8 + 1/8 → ⚖`<br>`2/11 + 1/11 ⚖ 2/11 + 2/11 → ➡`<br>`7 × 1/7 ⚖ ? → 1`<br>`4/11 − 3/11 ⚖ 1/22 + ? → 1/22`<br>`3 × 1/2 ⚖ 3 × ? → 1/2` | `1/3 ÷ 2 ⚖ 1/18 × 3 → ⚖` |
| 128 | C | both fill find tilt both | `1/6 ÷ 4 ⚖ 1/8 − ? → 1/12`<br>`28 × 1/7 ⚖ 2 2/3 + ? → 1 1/3`<br>`7/9 + 1/9 ⚖ ? → 8/9`<br>`10/11 − 1/11 ⚖ 9/11 − 1/11 → ⬅`<br>`1/7 ÷ 5 ⚖ 1/7 ÷ ? → 5` | `1/4 ÷ 6 ⚖ 1/6 ÷ ? → 4` |
| 129 | C | both both find fill tilt | `4/5 ÷ 5 ⚖ ? ÷ 5 → 4/5`<br>`8/9 − 7/9 ⚖ ? ÷ 3 → 1/3`<br>`5/11 + 5/11 ⚖ ? → 10/11`<br>`6/11 + 2/11 ⚖ 4/11 + ? → 4/11`<br>`3/4 × 2 ⚖ 6 ÷ 3 → ➡` | `5/8 ÷ 3 ⚖ 7/24 − ? → 1/12` |
| 130 | C | both find fill tilt both | `2/5 × 7 ⚖ 8 2/5 ÷ ? → 3`<br>`3/7 ÷ 5 ⚖ ? → 3/35`<br>`5/14 − 1/14 ⚖ 1/7 + ? → 1/7`<br>`7/9 + 2/9 ⚖ 3/4 + 1/4 → ⚖`<br>`9/10 − 3/10 ⚖ ? − 1/5 → 4/5` | `3/7 × 4 ⚖ 2 × ? → 6/7` |
| 131 | C | tilt tilt find both fill | `3/4 × 5 ⚖ 1/2 × 7 → ⬅`<br>`1/6 × 10 ⚖ 6 2/3 ÷ 4 → ⚖`<br>`10/11 + 1/11 ⚖ ? → 1`<br>`4/5 ÷ 6 ⚖ 4/15 − ? → 2/15`<br>`11/12 − 1/12 − 1/12 ⚖ 1/4 + ? → 1/2` | `3/7 × 10 ⚖ 5 5/7 − 1 1/7 → ➡` |
| 132 | C | find both tilt find fill | `3 ÷ 1/2 ⚖ ? → 6`<br>`9/10 − 3/10 − 1/10 ⚖ 1 1/2 ÷ ? → 3`<br>`7/9 + 4/9 + 7/9 ⚖ 8 ÷ 4 → ⚖`<br>`5/6 × 1/2 ⚖ ? → 5/12`<br>`9 ÷ 1/2 ⚖ 16 1/2 + ? → 1 1/2` | `2 ÷ 2/3 ⚖ ? → 3` |
| 133 | C | find fill both tilt fill | `2 ÷ 1/2 ⚖ ? → 4`<br>`13/14 − 5/14 − 1/14 ⚖ 1/4 + ? → 1/4`<br>`1/3 × 4/5 ⚖ 1/15 × ? → 4`<br>`7/8 + 3/8 + 1/8 ⚖ 5/8 + 1/2 → ⬅`<br>`11/12 + 11/12 + 11/12 ⚖ 1 3/4 + ? → 1` | `2 ÷ 1/3 ⚖ ? → 6` |
| 134 | C | fill both find tilt both | `1/2 − 1/4 ⚖ 1/8 + ? → 1/8`<br>`1/5 × 1/5 ⚖ 1/5 ÷ ? → 5`<br>`7 ÷ 1/3 ⚖ ? → 21`<br>`7/10 − 2/5 ⚖ 1/5 × 2 → ➡`<br>`1/12 + 2/3 ⚖ ? × 5 → 3/20` | `1/3 − 1/6 ⚖ 1/12 + ? → 1/12` |
| 135 | C | fill tilt find tilt both | `1/2 × 2/3 ⚖ 1/6 + ? → 1/6`<br>`6 ÷ 3/5 ⚖ 15 − 5 → ⚖`<br>`2/3 − 7/12 ⚖ ? → 1/12`<br>`9/10 + 1/5 ⚖ 3/10 × 4 → ➡`<br>`1/4 × 4/5 ⚖ 3 × ? → 1/15` | `2/3 × 1/2 ⚖ 1/6 + ? → 1/6` |
| 136 | C | find find both fill tilt | `5 ÷ 1/6 ⚖ ? → 30`<br>`3/4 − 5/8 ⚖ ? → 1/8`<br>`8 ÷ 4/5 ⚖ 20 − ? → 10`<br>`1/8 + 1/6 ⚖ 1/8 + ? → 1/6`<br>`4/5 × 1/4 ⚖ 1/5 + 1/5 → ➡` | `6 ÷ 3/4 ⚖ ? → 8` |
| 137 | C | fill both tilt both find | `2/3 + 11/12 ⚖ 5/6 + ? → 3/4`<br>`3/4 + 3/8 + 7/8 ⚖ 6 ÷ ? → 3`<br>`5 ÷ 2/5 ⚖ 29 ÷ 2 → ➡`<br>`5/6 − 4/9 − 1/3 ⚖ ? − 1/18 → 1/9`<br>`5/6 × 4/5 ⚖ ? → 2/3` | `11/12 + 2/3 ⚖ 1/4 + ? → 1 1/3` |
| 138 | C | fill both tilt both find | `3/4 − 5/12 − 1/4 ⚖ 1/24 + ? → 1/24`<br>`1/6 × 2/3 ⚖ 2/9 − ? → 1/9`<br>`2/3 − 5/12 − 1/9 ⚖ 5/12 ÷ 3 → ⚖`<br>`1/12 + 3/8 + 5/12 ⚖ ? × 7/24 → 3`<br>`1/3 ÷ 2/7 ⚖ ? → 1 1/6` | `7/8 − 3/4 − 1/12 ⚖ 1/12 ÷ ? → 2` |
| 139 | C | both find fill tilt tilt | `1/8 + 7/12 + 3/4 ⚖ ? ÷ 5 → 7 7/24`<br>`1/3 ÷ 3/5 ⚖ ? → 5/9`<br>`1/4 × 4/7 ⚖ 1/14 + ? → 1/14`<br>`5/6 − 5/9 − 1/12 ⚖ 1/12 + 1/12 → ⬅`<br>`1/5 × 5/7 ⚖ 1/14 + 1/14 → ⚖` | `3/8 + 5/12 + 1/4 ⚖ 2 − ? → 23/24` |
| 140 | C | fill tilt both find both | `1/2 + 1/3 ⚖ 1/6 + ? → 2/3`<br>`1/6 ÷ 1/7 ⚖ 5 5/6 ÷ 5 → ⚖`<br>`1/2 ÷ 5/6 ⚖ ? × 1/10 → 6`<br>`2/5 − 1/4 ⚖ ? → 3/20`<br>`4/9 × 1/6 ⚖ 2/9 ÷ ? → 3` | `1/4 + 1/3 ⚖ 1/4 + ? → 1/3` |
| 141 | C | both fill find fill tilt | `2/5 ÷ 1/8 ⚖ ? ÷ 3 → 9 3/5`<br>`3/5 + 1/4 ⚖ 3/10 + ? → 11/20`<br>`3/5 − 1/3 ⚖ ? → 4/15`<br>`2/9 × 3/7 ⚖ 1/21 + ? → 1/21`<br>`5/8 + 1/3 ⚖ 3 23/24 ÷ 5 → ⬅` | `4/7 ÷ 4/7 ⚖ 1 1/2 − ? → 1/2` |
| 142 | C | fill tilt both both find | `1/3 − 1/8 ⚖ 1/24 + ? → 1/6`<br>`3/8 + 1/3 ⚖ 1/4 + 1/2 → ➡`<br>`2/9 × 5/6 ⚖ 5/9 ÷ ? → 3`<br>`1/2 ÷ 3/8 ⚖ 6 2/3 ÷ ? → 5`<br>`3/4 − 4/7 − 1/7 ⚖ ? → 1/28` | `3/8 − 1/3 ⚖ ? − 1/24 → 1/12` |
| 143 | C | find both fill tilt both | `4/5 × 7/10 ⚖ ? → 14/25`<br>`3/7 − 1/4 − 1/7 ⚖ 1/14 ÷ ? → 2`<br>`7/9 × 3/8 ⚖ 1/12 + ? → 5/24`<br>`3/5 ÷ 3/8 ⚖ 1/5 × 9 → ➡`<br>`6/7 + 1/3 + 1/3 ⚖ ? × 2 → 16/21` | `1/10 × 5/7 ⚖ ? → 1/14` |
| 144 | C | fill tilt both find find | `1/3 + 3/4 + 3/4 ⚖ 1 1/2 + ? → 1/3`<br>`2 1/2 × 2/5 ⚖ 2 − 1 → ⚖`<br>`2/5 − 1/6 − 1/6 ⚖ ? ÷ 4 → 4/15`<br>`1 5/6 ÷ 4 ⚖ ? → 11/24`<br>`1 1/3 ÷ 4 ⚖ ? → 1/3` | `1/6 + 3/5 + 2/5 ⚖ 1/3 + ? → 5/6` |
| 145 | C | both fill tilt fill find | `1/10 + 1/10 + 3/5 ⚖ ? × 4 → 1/5`<br>`2 1/3 ÷ 4 ⚖ 1/12 + ? → 1/2`<br>`2 2/3 × 3 ⚖ 21 3/4 ÷ 3 → ⬅`<br>`3/4 − 3/8 − 1/4 ⚖ 1/16 + ? → 1/16`<br>`1/6 + 1/4 + 1/6 ⚖ ? → 7/12` | `1/10 + 3/10 + 1/5 ⚖ 1 1/5 ÷ ? → 2` |
| 146 | C | fill find both tilt both | `1 2/5 × 5 ⚖ 3/4 + ? → 6 1/4`<br>`5/6 − 1/3 − 1/12 ⚖ ? → 5/12`<br>`1 1/5 ÷ 4 ⚖ 2 × ? → 3/20`<br>`5/8 + 7/8 + 1/4 ⚖ 1 1/2 + 1/2 → ➡`<br>`3/8 − 1/4 − 1/12 ⚖ ? ÷ 3 → 1/8` | `3 1/2 × 6 ⚖ 11 1/3 + ? → 9 2/3` |
| 147 | C | both find tilt fill tilt | `1/6 × 3 1/3 ⚖ 2 2/9 ÷ ? → 4`<br>`1 1/2 ÷ 2/5 ⚖ ? → 3 3/4`<br>`3 1/2 × 5/6 ⚖ 2 × 1 11/24 → ⚖`<br>`1/2 + 3/4 + 5/6 ⚖ 1/2 + ? → 1 7/12`<br>`5/6 − 3/8 − 1/4 ⚖ 3/4 ÷ 3 → ➡` | `2 × 2 3/5 ⚖ ? − 1 2/5 → 6 3/5` |
| 148 | C | fill tilt find find both | `1/12 + 5/8 + 3/4 ⚖ 1/4 + ? → 1 5/24`<br>`2 5/6 ÷ 2 ⚖ 5 ÷ 3 → ➡`<br>`3 3/5 ÷ 1/2 ⚖ ? → 7 1/5`<br>`5/6 − 1/9 − 1/12 ⚖ ? → 23/36`<br>`2 1/6 × 2/3 ⚖ 13/18 × ? → 2` | `3/4 + 1/2 + 1/6 ⚖ 7/12 + ? → 5/6` |
| 149 | C | tilt fill find both fill | `2 4/5 × 1/2 ⚖ 4/5 + 3/5 → ⚖`<br>`1 − 1/6 ⚖ 1/2 + ? → 1/3`<br>`3 5/6 ÷ 1/2 ⚖ ? → 7 2/3`<br>`2 + 2/5 ⚖ 3 4/5 − ? → 1 2/5`<br>`4 + 2/3 ⚖ 1 2/3 + ? → 3` | `1 3/5 × 6 ⚖ 12 1/3 − 2 1/3 → ➡` |
| 150 | C | find both tilt both fill | `5 + 1/3 ⚖ ? → 5 1/3`<br>`4 ÷ 1/2 ÷ 2 ⚖ 12 ÷ ? → 3`<br>`1/3 × 4/5 × 2 ⚖ 1/15 × 7 → ⬅`<br>`4 − 1/5 ⚖ ? − 2 2/5 → 6 1/5`<br>`4 − 2/5 ⚖ 1 4/5 + ? → 1 4/5` | `1 + 1/6 ⚖ ? → 1 1/6` |
| 151 | C | find both tilt fill tilt | `3 ÷ 1/2 ÷ 3 ⚖ ? → 2`<br>`5 − 4/5 ⚖ 6 3/5 − ? → 2 2/5`<br>`1/2 × 1/2 × 1/4 ⚖ 3/8 − 1/4 → ➡`<br>`3 + 1/4 ⚖ 2 + ? → 1 1/4`<br>`2 × 1/6 × 1/6 ⚖ 1/9 ÷ 2 → ⚖` | `2 ÷ 1/4 ÷ 2 ⚖ ? → 4` |
| 152 | C | fill find find both tilt | `5 ÷ 1/4 ÷ 2 ⚖ 2 1/2 + ? → 7 1/2`<br>`2/3 ÷ 2 ÷ 5 ⚖ ? → 1/15`<br>`3 3/4 − 1 1/2 ⚖ ? → 2 1/4`<br>`2 1/6 + 2 1/3 ⚖ 9 ÷ ? → 2`<br>`3/5 × 5/6 × 4 ⚖ 2 3/4 − 3/4 → ⚖` | `6 ÷ 3/4 ÷ 4 ⚖ 1/2 + ? → 1 1/2` |
| 153 | C | fill find tilt fill both | `2/3 × 2/5 × 1/2 ⚖ 1/15 + ? → 1/15`<br>`1 7/8 + 2 1/4 ⚖ ? → 4 1/8`<br>`1 11/12 − 1 1/6 ⚖ 2 1/2 ÷ 5 → ⬅`<br>`7 ÷ 1/2 ÷ 4 ⚖ 2 1/2 + ? → 1`<br>`3 3/5 + 1 1/5 + 1 7/10 ⚖ 6 × ? → 1 1/12` | `1/2 × 2/3 × 3/4 ⚖ 1/8 + ? → 1/8` |
| 154 | C | fill both tilt find both | `5/6 × 2/5 × 3 ⚖ 1/2 + ? → 1/2`<br>`3 3/4 − 1 7/8 − 1 3/8 ⚖ 1 1/2 − ? → 1`<br>`9 ÷ 1/4 ÷ 2 ⚖ 3 13/15 × 5 → ➡`<br>`1 1/2 + 1 1/8 + 2 5/8 ⚖ ? → 5 1/4`<br>`3 3/4 − 1 3/8 − 1 1/4 ⚖ ? × 9/16 → 2` | `2/3 × 3/4 × 1/4 ⚖ 1/16 + ? → 1/16` |
| 155 | C | find fill tilt both tilt | `5/6 ÷ 2 ÷ 5 ⚖ ? → 1/12`<br>`2 7/8 + 1 5/8 + 2 5/12 ⚖ 3 1/4 + ? → 3 2/3`<br>`3/4 × 5/6 × 1/5 ⚖ 1/8 + 1/8 → ➡`<br>`5 × 5/6 × 1/3 ⚖ 5/18 × ? → 5`<br>`3 5/6 − 2 1/3 − 1 2/9 ⚖ 1/3 − 1/9 → ⬅` | `9 ÷ 1/6 ÷ 2 ⚖ ? → 27` |
| 156 | Cn | find find find find find | `1/4 × −4 ⚖ ? → −1`<br>`2/7 + −1/7 ⚖ ? → 1/7`<br>`−2/5 ÷ 3 ⚖ ? → −2/15`<br>`−1/9 − 7/9 ⚖ ? → −8/9`<br>`1/7 ÷ −3 ⚖ ? → −1/21` | `1/2 × −2 ⚖ ? → −1` |
| 157 | Cn | find both tilt fill fill | `7/9 − −1/9 ⚖ ? → 8/9`<br>`1/2 ÷ −6 ⚖ 1/12 − ? → 1/6`<br>`−4/5 + −2/5 ⚖ −1 1/5 − 1/5 → ⬅`<br>`−2/9 + −7/9 ⚖ 2 + ? → −3`<br>`10 × −3/5 ⚖ 6 1/3 + ? → −12 1/3` | `5/9 − −2/9 ⚖ ? → 7/9` |
| 158 | Cn | both tilt find fill both | `1/8 − −7/8 ⚖ 5 ÷ ? → 5`<br>`−4/9 + 5/9 ⚖ 1 1/9 ÷ 5 → ➡`<br>`3/5 ÷ −6 ⚖ ? → −1/10`<br>`1/9 − 4/9 ⚖ −1/2 + ? → 1/6`<br>`−7/8 × 12 ⚖ ? − 3 1/2 → −7` | `1/8 − −1/8 ⚖ 4 × ? → 1/16` |
| 159 | Cn | tilt both fill tilt find | `7 × −4/5 ⚖ −3/5 + −5 → ⚖`<br>`−3/7 × 21 ⚖ −9 3/4 − ? → −3/4`<br>`5/6 ÷ −5 ⚖ −1/12 + ? → −1/12`<br>`−2/9 − −5/9 ⚖ 1 1/3 − 2/3 → ➡`<br>`−9/10 + 7/10 ⚖ ? → −1/5` | `8 × −7/8 ⚖ −1 1/14 × 7 → ⬅` |
| 160 | Cn | find fill tilt find both | `−1/3 × −1/2 ⚖ ? → 1/6`<br>`7/10 − −1/5 ⚖ 1/5 + ? → 7/10`<br>`−2/7 ÷ −1/3 ⚖ 1 2/3 − 2/3 → ➡`<br>`−1/2 ÷ −4/5 ⚖ ? → 5/8`<br>`2/3 + −7/12 ⚖ 1/3 ÷ ? → 4` | `−1/2 × −1/2 ⚖ ? → 1/4` |
| 161 | Cn | fill fill find both tilt | `1/8 − 1/2 ⚖ −1/4 + ? → −1/8`<br>`5/12 + −5/6 ⚖ −1/6 + ? → −1/4`<br>`−2/3 × −1/5 ⚖ ? → 2/15`<br>`−4/5 ÷ −2/5 ⚖ 2/3 × ? → 3`<br>`1/4 + 7/12 + −1/4 ⚖ 1 1/6 ÷ 2 → ⚖` | `1/4 − 3/8 ⚖ −5/16 + ? → 3/16` |
| 162 | Cn | both both fill tilt find | `−1/4 − −1/12 − 1/4 ⚖ −1/3 − ? → 1/12`<br>`−1/8 − −1/4 − −1/4 ⚖ ? × 2 → 3/16`<br>`−2/5 × −1/6 ⚖ −1/5 + ? → 4/15`<br>`−6/7 ÷ −3/5 ⚖ 1/7 + 1 → ⬅`<br>`5/6 + −4/9 + −4/9 ⚖ ? → −1/18` | `−5/6 − 2/3 − 5/12 ⚖ −3 5/6 ÷ ? → 2` |
| 163 | Cn | fill tilt both tilt find | `−5/6 ÷ −5/6 ⚖ 1/2 + ? → 1/2`<br>`9/10 − −3/5 − 9/10 ⚖ 8 × 1/10 → ➡`<br>`−4/5 × −3/4 ⚖ 3/10 × ? → 2`<br>`−1/6 + 4/9 + 5/6 ⚖ 5 ÷ 5 → ⬅`<br>`−5/6 × −3/5 ⚖ ? → 1/2` | `−1/2 ÷ −2/7 ⚖ 1 1/2 + ? → 1/4` |
| 164 | Cn | find find tilt both fill | `−1 1/2 × −2/3 ⚖ ? → 1`<br>`1 1/3 ÷ −5 ⚖ ? → −4/15`<br>`1/7 + −1/3 ⚖ −10/21 ÷ 2 → ⬅`<br>`−2 3/4 ÷ −6 ⚖ 1/12 − ? → −3/8`<br>`2/5 − 1/2 ⚖ −1/4 + ? → 3/20` | `−1 2/3 × −1/2 ⚖ ? → 5/6` |
| 165 | Cn | fill both find fill tilt | `−1 1/2 × 1/2 ⚖ −1 1/2 + ? → 3/4`<br>`2/5 − 2/3 ⚖ −4/5 ÷ ? → 3`<br>`−1 3/4 ÷ −5 ⚖ ? → 7/20`<br>`2/5 + −5/6 ⚖ −2/15 + ? → −3/10`<br>`−2/3 + 2/5 + −4/5 ⚖ 3/4 + −1 3/4 → ➡` | `−2 × 1 1/2 ⚖ 3 + ? → −6` |
| 166 | Cn | both tilt both find fill | `−5 × −1 5/6 ⚖ 3 × ? → 3 1/18`<br>`−1/4 − 1/5 − 4/5 ⚖ −5/12 × 3 → ⚖`<br>`−1 1/4 ÷ 5/6 ⚖ ? ÷ 4 → −6`<br>`−1/3 + −1/4 + 3/4 ⚖ ? → 1/6`<br>`1/4 − 1/3 − −1/3 ⚖ −1/4 + ? → 1/2` | `−1 1/6 × −3 ⚖ 6 1/2 − ? → 3` |
| 167 | Cn | tilt find both fill tilt | `−3/4 × −1 2/5 ⚖ 1/2 − −1/2 → ⬅`<br>`−1/3 − 6/7 − 4/7 ⚖ ? → −1 16/21`<br>`−2 2/5 × −6 ⚖ ? − 9 4/5 → 24 1/5`<br>`−3 1/5 ÷ −3/5 ⚖ 2/3 + ? → 4 2/3`<br>`−6/7 + −3/4 + 3/4 ⚖ 6 × −1/7 → ⚖` | `−1 5/6 × −2 ⚖ 21 2/3 ÷ 5 → ➡` |
| 168 | Cn | fill tilt find find both | `2 ÷ −1/3 ÷ 2 ⚖ −2/3 + ? → −2 1/3`<br>`3 3/4 − −3 1/2 ⚖ 3 1/2 + 3 3/4 → ⚖`<br>`−3 1/6 + 1 1/3 ⚖ ? → −1 5/6`<br>`2/3 × 1/2 × −2/3 ⚖ ? → −2/9`<br>`−4 ÷ 1/5 ÷ −5 ⚖ ? ÷ 2 → 8` | `−1/2 ÷ −2 ÷ −3 ⚖ 1/12 + ? → −1/6` |
| 169 | Cn | tilt fill fill find both | `−1 1/6 + −1 1/4 ⚖ 3 × −11/12 → ⬅`<br>`−1 3/4 − 1 5/12 ⚖ 1 1/6 + ? → −4 1/3`<br>`−5 × 1/6 × −1/2 ⚖ 1/12 + ? → 1/3`<br>`2 1/8 + −1 3/4 + −3 1/8 ⚖ ? → −2 3/4`<br>`−4 ÷ 1/2 ÷ 3 ⚖ ? × −2/3 → 4` | `−2 3/8 + −2 1/4 ⚖ −13 7/8 ÷ 3 → ⚖` |
| 170 | Cn | tilt both find both fill | `−2 9/10 + 1 3/10 + 2 3/5 ⚖ 2/3 − −2/3 → ➡`<br>`−5/6 × −3/4 × −1/2 ⚖ ? − 1/16 → −1/4`<br>`−1 7/8 − −1 5/8 − −1 3/4 ⚖ ? → 1 1/2`<br>`−2 1/3 − −1 8/9 − −1 8/9 ⚖ 2 × ? → 13/18`<br>`−6 ÷ 4/5 ÷ −4 ⚖ 5/8 + ? → 1 1/4` | `−3 1/10 + 2 4/5 + −3 1/5 ⚖ 7 × −4/7 → ⬅` |
| 171 | D | find find find find find | `0,4 − 1/5 ⚖ ? → 0,2`<br>`0,9 ÷ 1/10 ⚖ ? → 9`<br>`0,2 × 4/5 ⚖ ? → 0,16`<br>`0,4 × 3/5 ⚖ ? → 0,24`<br>`4,3 + 3/10 ⚖ ? → 4,6` | `1/2 − 0,2 ⚖ ? → 0,3` |
| 172 | D | fill tilt find find both | `0,2 ÷ 1/10 ⚖ 0,8 + ? → 1,2`<br>`2,8 − 3/5 ⚖ 6,6 ÷ 3 → ⚖`<br>`0,8 × 1/5 ⚖ ? → 0,16`<br>`1/4 + 0,3 ⚖ ? → 0,55`<br>`2,8 ÷ 2/5 ⚖ ? × 5 → 1 2/5` | `1/5 ÷ 0,1 ⚖ 1 1/3 + ? → 2/3` |
| 173 | D | both find fill tilt fill | `1,2 ÷ 2/5 ⚖ ? − 1 → 4`<br>`0,8 × 1/2 ⚖ ? → 0,4`<br>`1/2 + 4,8 ⚖ 0,8 + ? → 4,5`<br>`2,3 − 7/10 ⚖ 0,4 + 1,1 → ⬅`<br>`4,2 + 4/5 ⚖ 2 + ? → 3` | `4/5 ÷ 0,4 ⚖ 2/9 × ? → 9` |
| 174 | D | tilt both both fill find | `1/2 + 5,5 ⚖ 5 × 1,28 → ➡`<br>`2,4 − 1/2 ⚖ ? ÷ 5 → 9,5`<br>`3 1/5 ÷ 0,8 ⚖ 6 − ? → 2`<br>`5,1 − 4/5 ⚖ 2,7 + ? → 1,6`<br>`2,5 × 1/2 ⚖ ? → 1,25` | `4,6 + 1/2 ⚖ 22 1/2 ÷ 5 → ⬅` |
| 175 | D | fill both tilt find tilt | `4/5 + 5,8 ⚖ 1 + ? → 5 3/5`<br>`2 2/5 ÷ 0,2 ⚖ ? − 4 → 16`<br>`0,75 × 3/10 ⚖ 0,306 − 0,081 → ⚖`<br>`1,4 − 3/4 ⚖ ? → 0,65`<br>`3/4 × 1,2 ⚖ 8 × 1/8 → ➡` | `9/10 + 5,9 ⚖ 4,9 + ? → 1,9` |
| 176 | D | fill find find tilt both | `4,5 ÷ 9/10 ⚖ 2 + ? → 3`<br>`0,25 × 1/2 ⚖ ? → 0,125`<br>`1,64 − 6/25 ⚖ ? → 1,4`<br>`22 1/2 ÷ 2,5 ⚖ 3 + 7 → ➡`<br>`0,1 + 1/8 ⚖ ? ÷ 5 → 1,125` | `2,7 ÷ 9/10 ⚖ 0,7 + ? → 2,3` |
| 177 | D | fill find tilt fill both | `3/4 × 0,5 ⚖ 0,047 + ? → 0,328`<br>`3,6 + 3/20 ⚖ ? → 3,75`<br>`24/25 + 0,6 ⚖ 7 4/5 ÷ 5 → ⚖`<br>`2,25 ÷ 1/4 ⚖ 1 + ? → 8`<br>`3,9 − 7/25 ⚖ ? ÷ 5 → 18 1/10` | `0,5 × 3/4 ⚖ 1/4 + ? → 1/8` |
| 178 | D | find tilt both both fill | `1,3 + 3/8 ⚖ ? → 1,675`<br>`1,2 ÷ 1/5 ÷ 2 ⚖ 3,4 − 0,6 → ⬅`<br>`1,4 − 13/25 ⚖ ? − 0,71 → 1,59`<br>`2,2 − 11/20 ⚖ 6 × ? → 0,275`<br>`1/4 × 4 × 0,2 ⚖ 1/10 + ? → 1/10` | `3/8 + 1,2 ⚖ ? → 1,575` |
| 179 | D | tilt both tilt fill find | `0,5 × 6 × 3/5 ⚖ 8 ÷ 4 → ➡`<br>`1,3 − 1/8 ⚖ ? × 2 → 0,5875`<br>`1,8 + 7/8 ⚖ 2 1/8 + 7/20 → ⬅`<br>`0,6 ÷ 1/10 ÷ 4 ⚖ 1/2 + ? → 1`<br>`2/5 × 0,4 × 6 ⚖ ? → 0,96` | `5 × 4/5 × 0,2 ⚖ 1/5 + 3/5 → ⚖` |
| 180 | D | tilt find fill both find | `2 + 6,1 + 1/2 ⚖ 2 × 4 1/10 → ⬅`<br>`6 − 4,1 − 1/2 ⚖ ? → 1,4`<br>`3 1/5 ÷ 0,8 ÷ 2 ⚖ 0,4 + ? → 1,6`<br>`5 × 0,6 × 1/4 ⚖ ? − 0,07 → 0,82`<br>`0,9 ÷ 3/10 ÷ 2 ⚖ ? → 1,5` | `8 + 1,3 + 1/2 ⚖ 49 ÷ 5 → ⚖` |
| 181 | D | tilt both find fill fill | `0,5 + 6/25 + 7 ⚖ 11,45 − 3,27 → ➡`<br>`8/25 + 1 + 0,23 ⚖ ? ÷ 4 → 6,2`<br>`9,87 − 7 − 2/5 ⚖ ? → 2,47`<br>`6 × 0,4 × 9/10 ⚖ 0,65 + ? → 1,51`<br>`9 3/5 ÷ 0,8 ÷ 3 ⚖ 1/2 + ? → 3 1/2` | `1/2 + 9 + 5,5 ⚖ 4 × 3 7/12 → ⬅` |
| 182 | D | both both fill find tilt | `4 × 0,75 × 4/5 ⚖ ? × 9 → 4/15`<br>`7 − 1,04 − 1/4 ⚖ 28 11/20 ÷ ? → 5`<br>`17/20 + 9 + 4,02 ⚖ 6,54 + ? → 7,33`<br>`9 − 0,37 − 3/25 ⚖ ? → 8,51`<br>`9 3/5 ÷ 1,2 ÷ 2 ⚖ 12 ÷ 3 → ⚖` | `1,5 × 1/10 × 2 ⚖ ? − 0,3 → 0,6` |
| 183 | D | find tilt tilt fill both | `1 4/5 ÷ 0,6 ÷ 4 ⚖ ? → 0,75`<br>`2/5 × 3 × 0,75 ⚖ 0,7 + 0,1 → ⬅`<br>`8 − 2,4 − 18/25 ⚖ 24 2/5 ÷ 5 → ⚖`<br>`6 × 1/8 × 0,1 ⚖ 0,007 + ? → 0,068`<br>`6 + 8,47 + 13/20 ⚖ ? ÷ 2 → 30,24` | `3,6 ÷ 3/5 ÷ 4 ⚖ ? → 1,5` |
| 184 | D | tilt find both fill find | `1,5 ÷ 1/2 ÷ 4 ⚖ 1 1/2 − 3/4 → ⚖`<br>`4,2 ÷ 7/10 ÷ 4 ⚖ ? → 1,5`<br>`0,4 × 2 × 1/8 ⚖ ? × 2 → 1/20`<br>`9,84 − 9 − 2/5 ⚖ 0,34 + ? → 0,1`<br>`5 + 5,6 + 9/10 ⚖ ? → 11,5` | `1,1 ÷ 1/10 ÷ 4 ⚖ 0,93 × 3 → ➡` |
| 185 | D | fill fill find both tilt | `1 1/5 ÷ 0,1 ÷ 2 ÷ 2 ⚖ 1 1/4 + ? → 1 3/4`<br>`8,8 + 2/5 + 7 ⚖ 8,6 + ? → 7,6`<br>`1/2 × 4 × 0,2 × 1,5 ⚖ ? → 0,6`<br>`8,6 − 2 − 7/25 ⚖ ? ÷ 5 → 31 3/5`<br>`6 + 6/25 + 3,09 ⚖ 37,28 ÷ 4 → ⬅` | `0,6 ÷ 1/10 ÷ 3 ÷ 2 ⚖ 1/2 + ? → 1/2` |
| 186 | D | find both both tilt fill | `5 + 3,18 + 3/4 ⚖ ? → 8,93`<br>`1/4 × 0,2 × 0,6 × 5 ⚖ ? ÷ 3 → 0,45`<br>`9 − 7/10 − 0,11 ⚖ 40 19/20 ÷ ? → 5`<br>`6,44 − 1 − 19/20 ⚖ 1 4/5 + 3 → ➡`<br>`1,4 ÷ 7/10 ÷ 2 ÷ 2 ⚖ 0,1 + ? → 0,4` | `7/10 + 9 + 1,05 ⚖ ? → 10,75` |
| 187 | D | tilt fill find tilt both | `0,4 × 1/2 × 6 × 1/5 ⚖ 1 1/5 ÷ 5 → ⚖`<br>`8 − 2,39 − 1/2 ⚖ 0,92 + ? → 4,19`<br>`2,5 × 2/5 × 1,2 × 3 ⚖ ? → 3,6`<br>`1 1/5 ÷ 0,2 ÷ 2 ÷ 2 ⚖ 3,2 ÷ 2 → ➡`<br>`9/25 + 8 + 3,99 ⚖ ? − 7,84 → 20,19` | `0,2 × 1/5 × 4 × 0,8 ⚖ 0,139 − 0,014 → ⬅` |
| 188 | D | tilt find both find fill | `1,1 + 5 + 3/10 ⚖ 27,2 ÷ 4 → ➡`<br>`1,6 ÷ 1/5 ÷ 4 ÷ 4 ⚖ ? → 0,5`<br>`0,6 × 1/10 × 2,5 × 2 ⚖ ? ÷ 4 → 1 1/5`<br>`5,47 − 4 − 1/10 ⚖ ? → 1,37`<br>`3 3/5 ÷ 0,4 ÷ 3 ÷ 2 ⚖ 0,3 + ? → 1,2` | `7 + 1,4 + 1/2 ⚖ 3,8 + 4,8 → ⬅` |
| 189 | D | tilt find both fill fill | `4,8 − 1 − 1/20 ⚖ 1/4 + 3 1/2 → ⚖`<br>`1 + 3,92 + 3/5 ⚖ ? → 5,52`<br>`8,38 + 1 + 9/20 ⚖ 49 3/20 ÷ ? → 5`<br>`2 2/5 ÷ 0,4 ÷ 2 ÷ 4 ⚖ 1/4 + ? → 1/2`<br>`0,1 × 4/5 × 4 × 1,5 ⚖ 0,2 + ? → 0,28` | `8,5 − 1 − 9/20 ⚖ 8 − 4/5 → ➡` |
| 190 | D | both tilt both find fill | `9 − 3,5 − 3/4 ⚖ ? − 2,01 → 6,76`<br>`11 − 5,2 − 3/4 ⚖ 0,84 × 6 → ⬅`<br>`4 1/2 ÷ 0,5 ÷ 3 ÷ 4 ⚖ 1/12 × ? → 9`<br>`2,67 + 7 + 21/25 ⚖ ? → 10,51`<br>`7/10 × 0,8 × 0,1 × 4 ⚖ 0,035 + ? → 0,189` | `12 − 11,28 − 1/2 ⚖ ? ÷ 5 → 1,1` |
| 191 | Dn | find find find find find | `−0,2 ÷ −1/10 ⚖ ? → 2`<br>`−1/5 × −0,5 ⚖ ? → 0,1`<br>`−3/5 × 0,1 ⚖ ? → −0,06`<br>`4,7 + −1/5 ⚖ ? → 4,5`<br>`4,2 − −1/5 ⚖ ? → 4,4` | `−1 1/5 ÷ −0,1 ⚖ ? → 12` |
| 192 | Dn | both find find fill tilt | `−0,1 × −1/2 ⚖ 1/4 ÷ ? → 5`<br>`−5,5 − −2/5 ⚖ ? → −5,1`<br>`0,4 ÷ −1/5 ⚖ ? → −2`<br>`−3,9 + 3/5 ⚖ −1/2 + ? → −2 4/5`<br>`−3 1/5 ÷ 0,4 ÷ 4 ⚖ −2,2 − −0,3 → ➡` | `−0,1 × −3/10 ⚖ 3/20 ÷ ? → 5` |
| 193 | Dn | fill both find tilt fill | `0,3 − −7/10 ⚖ −1 1/3 + ? → 2 1/3`<br>`0,2 + −3/4 ⚖ ? − −2/5 → −19/20`<br>`−1,1 ÷ 1/10 ÷ −2 ⚖ ? → 5,5`<br>`−4,4 + 1/2 + 1/2 ⚖ −6 4/5 ÷ 2 → ⚖`<br>`−0,2 × 7/10 × 6 ⚖ 0,09 + ? → −0,93` | `0,9 − −4/5 ⚖ 1/5 + ? → 1 1/2` |
| 194 | Dn | fill find both both tilt | `0,6 − −4/5 − 4,2 ⚖ 0,9 + ? → −3,7`<br>`−2,2 + 2,6 + −1/4 ⚖ ? → 0,15`<br>`−3 1/5 ÷ −0,4 ⚖ ? ÷ 2 → 16`<br>`1/5 − 5,6 − −9/10 ⚖ −6 1/2 − ? → −2`<br>`−3/10 × −2,5 ⚖ 0,08 + 0,61 → ⬅` | `−1/2 − −7/10 − −3,3 ⚖ 1,1 + ? → 2,4` |
| 195 | Dn | find fill both tilt tilt | `0,5 × −4/5 ⚖ ? → −0,4`<br>`−7/10 × 0,8 ⚖ 0,05 + ? → −0,61`<br>`2,3 − −1/4 − 1/2 ⚖ ? − 1/5 → 2 1/4`<br>`3,6 ÷ 2/5 ÷ −2 ⚖ 4 × −1,075 → ➡`<br>`−3/4 + 3/10 + 1,3 ⚖ 3 3/4 ÷ 5 → ⬅` | `1/2 × −0,8 ⚖ ? → −0,4` |
| 196 | Dn | both find tilt find fill | `−3,2 ÷ 2/5 ÷ −4 ⚖ ? ÷ 2 → 4`<br>`−2,5 × 1/5 ⚖ ? → −0,5`<br>`6,1 + 1 + −2/5 ⚖ 31 1/2 ÷ 5 → ⬅`<br>`7/10 − −3 − −2,5 ⚖ ? → 6,2`<br>`2,5 ÷ −1/2 ÷ 2 ⚖ −1 + ? → −1,5` | `0,5 ÷ 1/10 ÷ −2 ⚖ −3 1/2 − ? → −1` |
| 197 | Dn | find tilt fill both fill | `−0,75 × −1/5 ⚖ ? → 0,15`<br>`9 + −6,8 + −9/10 ⚖ −0,7 + 2,1 → ➡`<br>`4,5 ÷ 1/2 ÷ −2 ⚖ −0,4 + ? → −4,1`<br>`1,9 + 7/10 + −7 ⚖ ? × −1,1 → 4`<br>`5,7 − −1 − 7/25 ⚖ 0,65 + ? → 5,77` | `−0,25 × −3/10 ⚖ ? → 0,075` |
| 198 | Dn | tilt find both fill both | `−8 + −17/20 + 4,4 ⚖ 2 × −2,225 → ⚖`<br>`−7,2 ÷ −9/10 ⚖ ? → 8`<br>`3 − −0,59 − −3/10 ⚖ ? − 0,55 → 4,44`<br>`−3,84 − 5 − −9/10 ⚖ −0,02 + ? → −7,92`<br>`3 × −2/5 × 1,2 ⚖ ? ÷ 5 → −7 1/5` | `8,1 + 21/25 + −8 ⚖ 4 4/5 ÷ 5 → ➡` |
| 199 | Dn | fill both find tilt tilt | `−7/10 × −2,5 ⚖ 0,32 + ? → 1,43`<br>`1 + 6,63 + −3/4 ⚖ ? × 2 → 3,44`<br>`−3/4 × −1,2 ⚖ ? → 0,9`<br>`−1 1/2 ÷ −0,25 ÷ −3 ⚖ −2,5 − −0,3 → ⬅`<br>`−3/4 − 9 − −9,8 ⚖ 3/20 ÷ 3 → ⚖` | `−2,5 × −7/10 ⚖ 1/4 + ? → 1 1/2` |
| 200 | Dn | fill find both tilt find | `−4/5 + 8 + −8,99 ⚖ −0,52 + ? → −1,27`<br>`−9,6 ÷ 4/5 ÷ 4 ⚖ ? → −3`<br>`1/2 − 6 − −7,83 ⚖ ? − 0,59 → 2,92`<br>`−1/4 × 3 × −0,6 ⚖ 1/5 + 1/4 → ⚖`<br>`−6,75 ÷ −3/4 ⚖ ? → 9` | `2 + −1/20 + −0,9 ⚖ 0,75 + ? → 0,3` |
| 201 | E | find find find find find | `12 − 2 + 9 ⚖ ? → 19`<br>`18 − 4 + 41 ⚖ ? → 55`<br>`30 + 27 − 14 ⚖ ? → 43`<br>`29 − 11 + 11 ⚖ ? → 29`<br>`74 − 54 + 61 ⚖ ? → 81` | `18 − 6 + 42 ⚖ ? → 54` |
| 202 | E | both tilt find both fill | `79 − 76 + 54 ⚖ ? ÷ 9 → 513`<br>`45 + 14 − 53 + 36 ⚖ 13 × 3 → ⬅`<br>`25 − 23 + 28 ⚖ ? → 30`<br>`29 + 47 − 42 + 18 ⚖ 57 − ? → 5`<br>`13 + 18 − 26 ⚖ 3 + ? → 2` | `24 − 12 + 20 ⚖ ? × 4 → 8` |
| 203 | E | tilt fill both tilt find | `64 − 60 + 47 ⚖ 62 − 8 → ➡`<br>`27 + 34 − 38 + 18 ⚖ 17 + ? → 24`<br>`26 − 7 + 9 ⚖ ? − 9 → 37`<br>`68 − 7 + 39 ⚖ 19 × 5 → ⬅`<br>`79 + 49 − 49 ⚖ ? → 79` | `48 − 36 + 19 ⚖ 217 ÷ 7 → ⚖` |
| 204 | E | fill find tilt both find | `2 × 2 + 4 ⚖ 7 + ? → 1`<br>`16 − 2 × 5 ⚖ ? → 6`<br>`7 × 2 − 2 ⚖ 6 + 5 → ⬅`<br>`8 × 2 + 3 ⚖ ? ÷ 7 → 133`<br>`26 − 7 × 2 ⚖ ? → 12` | `2 × 2 + 5 ⚖ 8 + ? → 1` |
| 205 | E | both fill tilt find fill | `6 × 4 − 20 ⚖ ? × 2 → 2`<br>`10 + 6 × 3 ⚖ 9 + ? → 19`<br>`33 − 3 × 4 ⚖ (33 − 3) × 4 → ➡`<br>`2 × 3 + 6 ⚖ ? → 12`<br>`8 + 6 × 5 ⚖ 4 + ? → 34` | `3 × 6 − 7 ⚖ 22 ÷ ? → 2` |
| 206 | E | both both find fill tilt | `7 × 7 − 4 ⚖ ? − 23 → 68`<br>`13 + 6 × 6 ⚖ 7 × ? → 7`<br>`30 − 2 × 2 ⚖ ? → 26`<br>`3 × 3 + 36 ⚖ 22 + ? → 23`<br>`4 × 6 − 5 ⚖ 26 − 7 → ⚖` | `6 × 8 − 24 ⚖ ? ÷ 3 → 72` |
| 207 | E | tilt find both fill tilt | `8 × 6 + 20 ⚖ 330 ÷ 5 → ⬅`<br>`4 × 4 + 8 ⚖ ? → 24`<br>`3 × 6 + 25 ⚖ 344 ÷ ? → 8`<br>`8 × 5 − 8 ⚖ 9 + ? → 23`<br>`9 × 9 + 43 ⚖ 99 + 25 → ⚖` | `6 × 7 + 6 ⚖ 30 + 20 → ➡` |
| 208 | E | both find fill find tilt | `2 + 2 × 3 ÷ 2 ⚖ ? − 3 → 8`<br>`8 − 4 ÷ 2 ⚖ ? → 6`<br>`13 + 2 × 4 ÷ 2 ⚖ 4 + ? → 13`<br>`26 + 4 ÷ 2 ⚖ ? → 28`<br>`6 ÷ 2 + 26 ⚖ 232 ÷ 8 → ⚖` | `3 + 2 × 2 ÷ 2 ⚖ ? ÷ 9 → 45` |
| 209 | E | find fill fill tilt both | `31 + 3 × 4 ÷ 2 ⚖ ? → 37`<br>`7 × 3 ÷ 3 ⚖ 5 + ? → 2`<br>`38 − 6 ÷ 2 ⚖ 9 + ? → 26`<br>`4 × 9 ÷ 4 ⚖ 15 − 7 → ⬅`<br>`16 + 9 ÷ 3 ⚖ ? ÷ 5 → 95` | `22 + 4 × 2 ÷ 4 ⚖ ? → 24` |
| 210 | E | both tilt find fill both | `15 + 6 ÷ 3 ⚖ 34 ÷ ? → 2`<br>`7 + 4 × 4 ÷ 4 ⚖ (7 + 4) × 4 ÷ 4 → ⚖`<br>`28 − 6 ÷ 3 ⚖ ? → 26`<br>`9 ÷ 3 + 26 ⚖ 9 + ? → 20`<br>`19 + 3 × 6 ÷ 6 ⚖ 132 ÷ ? → 6` | `21 + 9 ÷ 3 ⚖ ? − 11 → 35` |
| 211 | E | find fill tilt tilt both | `18 + 4 × 2 ÷ 4 ⚖ ? → 20`<br>`6 + 8 ÷ 2 ⚖ 7 + ? → 3`<br>`26 + 8 ÷ 2 ⚖ 20 + 10 → ⚖`<br>`6 ÷ 3 + 28 ⚖ 37 − 6 → ➡`<br>`41 − 8 ÷ 4 ⚖ ? ÷ 9 → 351` | `36 + 3 × 8 ÷ 2 ⚖ ? → 48` |
| 212 | E | fill find both find tilt | `(3 + 6) × 3 ⚖ 8 + ? → 19`<br>`5 × (2 + 2) ⚖ ? → 20`<br>`2 × (10 + 4) ⚖ ? × 4 → 7`<br>`(6 + 11) × 4 − 11 ⚖ ? → 57`<br>`(7 − 2) × 8 ⚖ 46 − 5 → ➡` | `(3 + 4) × 4 ⚖ 10 + ? → 18` |
| 213 | E | find tilt both fill fill | `5 × (7 + 3) ⚖ ? → 50`<br>`(7 + 10) × 2 ⚖ 68 ÷ 2 → ⚖`<br>`(21 + 2) × 5 ⚖ ? − 43 → 158`<br>`(6 + 4) × 3 − 12 ⚖ 9 + ? → 9`<br>`(19 + 4) × 2 − 13 ⚖ 3 + ? → 30` | `3 × (5 + 5) ⚖ ? → 30` |
| 214 | E | fill tilt both both find | `2 × (25 + 5) ⚖ 40 + ? → 20`<br>`6 × (25 − 14) ⚖ 6 × 25 − 14 → ➡`<br>`(17 + 30) × 4 − 30 ⚖ ? ÷ 4 → 632`<br>`(13 − 8) × 2 ⚖ 17 − ? → 7`<br>`3 × (10 − 4) ⚖ ? → 18` | `4 × (5 + 12) ⚖ 56 + ? → 12` |
| 215 | E | fill find tilt tilt both | `(27 − 6) × 6 ⚖ 38 + ? → 88`<br>`(4 + 24) × 6 − 30 ⚖ ? → 138`<br>`(21 + 12) × 4 − 4 ⚖ 21 + 12 × 4 − 4 → ⬅`<br>`(11 − 2) × 3 ⚖ 150 ÷ 6 → ⬅`<br>`7 × (8 + 6) ⚖ ? − 82 → 180` | `(16 − 2) × 4 ⚖ 19 + ? → 37` |
| 216 | E | fill find find tilt both | `(4 + 27) × 7 − 3 ⚖ 48 + ? → 166`<br>`(27 − 2) × 5 ⚖ ? → 125`<br>`(17 + 11) × 6 − 9 ⚖ ? → 159`<br>`(18 + 16) × 6 ⚖ 18 + 16 × 6 → ⬅`<br>`7 × (22 − 8) ⚖ ? ÷ 3 → 294` | `(13 + 18) × 7 − 7 ⚖ 80 + ? → 130` |
| 217 | E | both fill find fill tilt | `4 × 2 ÷ (2 + 2) ⚖ 14 ÷ ? → 7`<br>`36 ÷ (6 − 2) ⚖ 1 + ? → 8`<br>`(18 − 10) ÷ 2 ⚖ ? → 4`<br>`20 ÷ (17 − 12) ⚖ 2 + ? → 2`<br>`(24 − 12) ÷ 3 ⚖ 24 − 12 ÷ 3 → ➡` | `2 × 4 ÷ (2 + 2) ⚖ 16 ÷ ? → 8` |
| 218 | E | both fill both tilt find | `(5 + 7) ÷ 2 + 3 ⚖ ? − 6 → 15`<br>`20 ÷ (29 − 24) ⚖ 3 + ? → 1`<br>`120 ÷ (12 + 18) ⚖ 2 × ? → 2`<br>`6 × 7 ÷ (2 + 4) ⚖ 6 × 7 ÷ 2 + 4 → ➡`<br>`7 × 6 ÷ (5 + 2) ⚖ ? → 6` | `(5 + 7) ÷ 2 + 2 ⚖ ? ÷ 9 → 72` |
| 219 | E | tilt fill find both tilt | `108 ÷ (4 + 14) ⚖ 7 − 2 → ⬅`<br>`(24 − 12) ÷ 6 ⚖ 1 + ? → 1`<br>`60 ÷ (13 + 2) ⚖ ? → 4`<br>`15 ÷ (12 − 9) ⚖ 20 ÷ ? → 4`<br>`(20 − 4) ÷ 2 ⚖ 20 − 4 ÷ 2 → ➡` | `68 ÷ (14 + 3) ⚖ 68 ÷ 14 + 3 → ➡` |
| 220 | E | fill tilt find both find | `(15 + 20) ÷ 7 + 5 ⚖ 4 + ? → 6`<br>`(11 − 3) ÷ 2 ⚖ 3 + 1 → ⚖`<br>`(14 + 16) ÷ 3 ⚖ ? → 10`<br>`44 ÷ (9 + 2) ⚖ ? − 1 → 5`<br>`(7 + 5) ÷ 3 + 17 ⚖ ? → 21` | `(30 + 18) ÷ 8 + 7 ⚖ 5 + ? → 8` |
| 221 | E | find fill fill both tilt | `(16 + 14) ÷ 3 ⚖ ? → 10`<br>`6 × 9 ÷ (5 + 22) ⚖ 1 + ? → 1`<br>`60 ÷ (15 − 3) ⚖ 4 + ? → 1`<br>`6 × 9 ÷ (9 + 9) ⚖ ? ÷ 4 → 12`<br>`9 × 8 ÷ (18 + 18) ⚖ 8 ÷ 8 → ⬅` | `(2 + 18) ÷ 5 ⚖ ? → 4` |
| 222 | E | tilt both fill find both | `(8 − 3) × 2 + 4 ⚖ 8 − 3 × 2 + 4 → ⬅`<br>`(2 + 8) × (5 − 3) ⚖ ? × 10 → 2`<br>`(10 + 5) × 3 − 3 ⚖ 21 + ? → 21`<br>`(13 − 3) × 7 + 14 ⚖ ? → 84`<br>`4 × (8 + 5) − 2 ⚖ 250 ÷ ? → 5` | `(12 − 2) × 4 + 20 ⚖ 12 − 2 × 4 + 20 → ⬅` |
| 223 | E | tilt both tilt find fill | `(7 − 4) × 3 + 9 ⚖ 7 − 4 × 3 + 9 → ⬅`<br>`(6 + 10) ÷ 2 + 2 × 2 ⚖ ? ÷ 2 → 24`<br>`(9 + 4) × 5 − 14 ⚖ 9 + 4 × 5 − 14 → ⬅`<br>`(18 + 7) × (6 − 4) ⚖ ? → 50`<br>`2 × 5 + (11 − 2) × 3 ⚖ 7 + ? → 30` | `(5 − 2) × 2 + 7 ⚖ 5 − 2 × 2 + 7 → ⬅` |
| 224 | E | find fill both find tilt | `(10 + 11) × 3 − 27 ⚖ ? → 36`<br>`3 × 5 + (14 − 3) × 4 ⚖ 5 + ? → 54`<br>`2 × (4 + 7) − 8 ⚖ ? × 7 → 2`<br>`(15 + 5) × 3 − 8 ⚖ ? → 52`<br>`6 × 5 + (11 − 7) × 4 ⚖ 188 ÷ 4 → ➡` | `(13 + 18) × 3 − 13 ⚖ ? → 80` |
| 225 | E | tilt fill find fill both | `7 × 7 + (20 − 10) × 7 ⚖ 177 − 58 → ⚖`<br>`2 × 4 + (10 − 6) × 2 ⚖ 9 + ? → 7`<br>`7 × (16 + 22) − 20 ⚖ ? → 246`<br>`(22 − 7) × 2 + 5 ⚖ 29 + ? → 6`<br>`8 × (7 + 25) − 16 ⚖ ? − 180 → 420` | `4 × 4 + (12 − 8) × 3 ⚖ 6 × 5 → ➡` |
| 226 | E | tilt both find fill both | `(23 + 17) ÷ 5 + 2 × 3 ⚖ 23 + 17 ÷ 5 + 2 × 3 → ➡`<br>`(15 + 6) × (12 − 6) ⚖ ? ÷ 6 → 756`<br>`(3 + 22) × 6 − 2 ⚖ ? → 148`<br>`6 × 4 + (16 − 2) × 7 ⚖ 71 + ? → 51`<br>`(9 + 15) × (21 − 6) ⚖ 420 − ? → 60` | `(15 + 9) ÷ 4 + 3 × 3 ⚖ 9 + 6 → ⚖` |
| 227 | E | both tilt fill find tilt | `((2 + 5) × 4 − 12) ÷ 2 ⚖ ? − 4 → 12`<br>`((2 + 15) × 2 − 13) ÷ 3 ⚖ 2 + 15 × 2 − 13 ÷ 3 → ➡`<br>`(6 + (25 − 22) × 2) ÷ 2 ⚖ 1 + ? → 5`<br>`(16 + (19 − 16) × 4) ÷ 2 ⚖ ? → 14`<br>`(12 + (31 − 26) × 4) ÷ 4 ⚖ 11 − 4 → ⬅` | `((5 + 2) × 4 − 12) ÷ 2 ⚖ 4 × ? → 2` |
| 228 | E | find tilt find both fill | `(8 + (5 − 3) × 4) ÷ 4 ⚖ ? → 4`<br>`((3 + 12) × 2 − 6) ÷ 4 ⚖ 3 + 12 × 2 − 6 ÷ 4 → ➡`<br>`3 × (12 − (6 + 4)) ⚖ ? → 6`<br>`4 × (11 − (4 + 4)) ⚖ ? ÷ 6 → 72`<br>`5 × (15 − (3 + 9)) ⚖ 1 + ? → 14` | `(6 + (19 − 17) × 6) ÷ 3 ⚖ ? → 6` |
| 229 | E | both fill fill tilt find | `((4 + 15) × 5 − 3) ÷ 2 ⚖ ? × 2 → 23`<br>`4 × (11 − (4 + 3)) ⚖ 9 + ? → 7`<br>`2 × (32 − (11 + 10)) ⚖ 5 + ? → 17`<br>`((13 + 10) × 5 − 7) ÷ 2 ⚖ 13 + 10 × 5 − 7 ÷ 2 → ➡`<br>`((19 + 20) ÷ 3 + 26) × 5 ⚖ ? → 195` | `((30 + 31) × 2 − 20) ÷ 3 ⚖ 204 ÷ ? → 6` |
| 230 | E | find tilt both both fill | `((14 + 32) × 6 − 6) ÷ 5 ⚖ ? → 54`<br>`(3 + (18 − 9) × 4) ÷ 3 ⚖ 3 + 18 − 9 × 4 ÷ 3 → ⬅`<br>`(26 + (32 − 28) × 6) ÷ 5 ⚖ ? − 6 → 16`<br>`((10 + 19) × 5 − 19) ÷ 3 ⚖ 7 × ? → 6`<br>`((22 + 18) ÷ 5 + 24) × 4 ⚖ 27 + ? → 101` | `((2 + 14) × 5 − 12) ÷ 4 ⚖ ? → 17` |
| 231 | E | tilt both tilt find fill | `(18 + (16 − 2) × 3) ÷ 4 ⚖ 18 + 16 − 2 × 3 ÷ 4 → ➡`<br>`5 × (25 − (3 + 17)) ⚖ ? × 5 → 5`<br>`(12 + (38 − 20) × 9) ÷ 3 ⚖ 232 ÷ 4 → ⚖`<br>`((9 + 32) × 8 − 31) ÷ 3 ⚖ ? → 99`<br>`9 × (40 − (3 + 28)) ⚖ 29 + ? → 52` | `(7 + (17 − 4) × 5) ÷ 4 ⚖ 7 + 17 − 4 × 5 ÷ 4 → ➡` |
| 232 | E | both tilt find find fill | `(0,4 + 0,2) × 2 ⚖ ? − 0,7 → 1,9`<br>`(1/4 + 3/4) ÷ 2 ⚖ 1/4 + 3/4 ÷ 2 → ➡`<br>`6 × (0,5 + 0,2) ⚖ ? → 4,2`<br>`(3/4 − 1/4) ÷ 1/3 ⚖ ? → 1 1/2`<br>`(1,5 − 0,4) ÷ 0,2 ⚖ 4,2 + ? → 1,3` | `(0,1 + 0,2) × 5 ⚖ 0,5 × ? → 3` |
| 233 | E | fill find fill both tilt | `(1,5 − 1,2) ÷ 3 ⚖ 0,01 + ? → 0,09`<br>`4/5 × (1/2 + 3/4) ⚖ ? → 1`<br>`(0,5 + 0,5) ÷ 4 ⚖ 0,2 + ? → 0,05`<br>`(1/3 + 1/2) ÷ 1/2 ⚖ ? ÷ 2 → 3 1/3`<br>`(0,8 + 0,5) × 4 ⚖ 0,8 + 0,5 × 4 → ⬅` | `(2,5 − 1,5) ÷ 5 ⚖ 0,1 + ? → 0,1` |


## 📄 docs/games/implemented/моря_та_океани/README.md

### 🌊 Водойми (колишні «Моря та океани») — як працює

> Реалізовано: генератор — `game/src/games/geography/tasks.ts` (`oceansLevel`, `oceans`, `globeTask`, `globeSteps`), завдання без слів — `content/globe.ts` (згенеровано), слова — `locales/app/<мова>/games/geography.json` → `globe.names` / `globe.tasks`, дошка — `components/templates/GlobeExplorerLayout.tsx`, математика — `core/game/templates/globeMath.ts`, малюнок Землі — `core/game/templates/globeArt/{land,relief,water}.json`. Технічно: `docs/architecture/globe.md`.
>
> **Пакет і збирач — у цій папці:** `build/objects.tsv` (281 вода: 5 океанів, моря, затоки, протоки, 69 річок, 33 озера — назви uk/en/pl, факт, рідні рівні, `only` — для яких країн), `build/history.tsv` (24 історії мореплавців), `build/geometry.py` (геометрія, рельєф і обчислене з Natural Earth), `build/pack.py` (завдання), `pack/oceans.json` (увесь пакет, 1265 завдань). Змінив таблицю → `.venv/bin/python geometry.py && .venv/bin/python pack.py` (як створити `.venv` — у шапці `geometry.py`). Ідентифікатор гри лишився `oceans` / `geo_oceans` — адреса й прогрес дітей не змінились.

- галактика: geography · гра: `oceans` · gameId: `geo_oceans` · назва: «Водойми» / «Bodies of Water» / «Wody świata»
- механіка: UI_GLOBE_EXPLORER — 3D-глобус посеред дошки · мови: uk, en, pl · зірочки 2–3 · `hasText: true`
- прогрес: path, **200 кроків**, рівень — 10 завдань (нові кроку + по одному з п’яти попередніх)

#### Глобус

Займає всю ширину дошки (не більше двох третин висоти екрана). Один палець крутить, два — наближають (1–12×); кнопки «Звичайний розмір» немає (власник, 2026-11-20). Суша показує **рельєф**, а не клімат: рівнини зелені, плато пісочні, гори коричневі (Natural Earth, «Range/mtn» і «Plateau»), світло падає згори зліва. Океан темно-синій, моря й затоки світліші, озера блакитні, річки — сині лінії. Фігури обрізаються по горизонту (`clipRing`) — з того боку нічого не просвічує.

**Що глобус показує сам — за темою питання** (`layer` і `labels` завдання, власник 2026-11-20):

| Питання про | Межі | Підписи | Де відкривається |
|---|---|---|---|
| океани | білі межі океанів (океан разом зі своїми морями) | усі видимі океани | відвернутий від цілі |
| моря, затоки, протоки | білі межі морів | великі моря поруч (від 350 000 км²) і ті, про які питання, разом із відповіддю | відвернутий від цілі |
| річки | річки товстіші | річки на 14° довкола, разом із відповіддю | наближений до річки |
| озера | контури озер | озера на 20° довкола, разом із відповіддю | наближений до озера |

Підписи не накладаються й не обрізаються краєм; назва океану стає в найближчій до центру видимій точці. Мале озеро (Світязь, Морське Око) — крапка, у яку легко влучити пальцем. Дотик до моря, коли питають про океан, — це дотик до його океану. Правильна вода світиться золотом і показує назву, інша — червоний контур на мить, її назва, дошка м’яко трусне.

#### Шлях

| Кроки | Що |
|---|---|
| 1–10 | 5 океанів, рекорди (найбільший, найтепліший…), «знайди океан, що омиває країну Португалія» |
| 11–25 | історія: Магеллан, Колумб, Васко да Гама, Кук, Нансен, вікінги, фінікійці, Дрейк, Беринг, Гудзон, Баренц, Тасман… |
| 26–60 | відомі моря (Чорне, Азовське, Середземне, Балтійське…) |
| 61–95 | великі річки (Дніпро, Дністер, Дунай, Вісла, Ніл, Амазонка…) і великі озера (Байкал, Верхнє, Вікторія, Тітікака, Ладозьке…) |
| 96–130 | протоки, затоки, бухти |
| 131–165 | окраїнні, арктичні й антарктичні моря |
| 166–200 | менш відомі затоки, протоки, річки й озера (Женевське, Балатон, Мертве море…) |

**Водойми для всіх і водойми своєї країни** (власник, 2026-11-20). Океани, моря, великі річки (Дніпро, Дністер, Дунай — теж) і великі озера — для кожної дитини. Малі річки й озера однієї країни (рівень `R`, колонка `only`) — **лише дитині з цієї країни**, на кроках з колонки `home`, а наступні питання про них — через кожні 3 кроки: Україна — Південний Буг (14), Десна (18), Світязь (25), Прип’ять (30), Київське водосховище (35), Сіверський Донець (45), Кременчуцьке водосховище (50), Прут (55), Західний Буг (60), Ялпуг (65), Сейм (70), Синевир (80); Польща — Снярдви (12), Варта (15), Західний Буг (20), Морське Око (25), Мамри (35), Ганьча (55); США — Теннессі (30), Велике Солоне озеро (30), Арканзас (40), Потомак (45), Окічобі (45), Снейк (50), Тахо (55), Крейтер (65). Завдання, що згадує таку водойму (куди впадає Прип’ять), теж лише для її країни; дитина з іншої країни не бачить її ні в завданнях, ні в підписах. Країна дитини — з кабінету батьків (`docs/architecture/child-country.md`); невідома країна — лише водойми для всіх. Личаківських ставків у Natural Earth немає — малі водойми додаються в `objects.tsv` точкою `@довгота,широта,км`.

**Рідні води раніше:** для дитини з України Чорне море — крок 4, Азовське — 5, Дніпро — 6; з Польщі Балтика — 4, Вісла — 6; зі США Міссісіпі — 6, Мексиканська затока — 5, Верхнє — 20 (`home` у `objects.tsv` → `levelOverrides`).

#### Завдання (1265)

| Вид | Скільки | Приклад |
|---|---|---|
| знайди | 212 | «Знайди на глобусі: Чорне море.», «Знайди на глобусі: озеро Байкал.» |
| до якого океану | 173 | «До якого океану належить Азовське море? Торкнись цього океану.» |
| що більше | 283 | «Що більше: Альборанське море чи Мармурове море?», «Що більше: озеро Байкал чи озеро Верхнє?» |
| поруч із | 141 | «Знайди на глобусі: Мексиканська затока. Вона поруч із: Юкатанська протока.» |
| чиї береги | 75 | «Знайди воду, що омиває береги таких країн: Болгарія, Грузія і Румунія.» |
| на чиїх землях озеро | 12 | «Знайди озеро на землях таких країн: Кенія, Танзанія і Уганда.» |
| океан країни | 57 | «Знайди океан, що омиває країну Португалія.» — лише де країна виходить прямо до одного океану (не через море: Литву, Польщу, Україну не питаємо; Норвегію, США, Канаду — теж, бо в них два океани) |
| море країни | 61 | «Знайди море, що омиває країну Литва.» |
| річки: знайди, куди впадає, через які країни, що впадає сюди | 206 | «Куди впадає річка Дніпро? Торкнись того, у що вона впадає.» |
| протока між | 16 | «Знайди протоку між такими водами: Чорне море і Мармурове море.» |
| історія, рекорди | 29 | «Фернан Магеллан перетнув цей величезний океан…» |

Обчислене з карти (а не написане вручну): океан моря, країни на берегах, сусідні води, гирло річки й країни, через які вона тече, країни озера, площа для «що більше». Вручну: назви, по одному факту про головні об’єкти, історії, гирла приток (Прип’ять → Дніпро).

#### Підказки — драбина з трьох: спершу слова, глобус — останній (власник, 2026-11-21)

1. **Що це і де** — словами, глобус стоїть: «Це море. Шукай у такому океані: …», «Тут береги країн: США, Велика Британія і Франція.» (найвідоміші країни за рейтингом прапорів), для річки — країни, через які вона тече, для озера — на чиїх землях. Ніколи не те, що вже сказано в завданні (країну з «…омиває Португалію» не повторює).
2. **Ближче до відповіді** — перша літера назви, **лише коли назва не звучала в завданні**; інакше ще одна прикмета (сусідня вода, гирло), інакше «Пошукай на глобусі підпис із цією назвою» / «Поверни глобус і наблизь його…».
3. **Глобус показує сам**: летить до місця, наближає (мала вода — ближче, `zoom`), сусідні води світяться з назвами, ціль пульсує — «Дивись: глобус сам повертається до потрібного місця. Торкнись того, що світиться.»

Слова збирає `build/pack.py` («The ladder of every task»), рух — `SHOW_RUNG` у `GlobeExplorerLayout`.

Перша сходинка відкривається **після третьої хибної відповіді** (власник, 2026-11-21: раніше — після першої, і
підказка вискакувала одразу; `hintsAfter: 3` у `tasks.ts`), кожна наступна помилка — ще сходинка.

#### Що можна торкнутися і що гра каже після хибного вибору (власник, 2026-11-21)

- **Обрати можна лише воду того типу, про який питають**: питання про океан — лише океан (море рахується своїм
  океаном), річки й озера на дотик не відповідають; про море, затоку чи протоку — моря, затоки, протоки й океани;
  про річку — лише річки; про озеро — лише озера (`TAPPABLE` у `GlobeExplorerLayout`).
- **Хибний вибір називається вголос**: червоний контур і назва обраної води на глобусі, і голос: «Це Тихий
  океан. Шукаймо далі!» (`game.chosen`) — без «не» і без «неправильно». Якщо цей дотик відкрив сходинку
  підказки, її читають уже після цієї фрази.

#### Рівень без повторів

Кроки 2–9 відкривають по одному «який океан омиває країну…», і більшість із них — Атлантичний. Тому: збирач розкладає завдання ярусу по відповідях упереміш, а рівень (`levelOfDifferentAnswers` у `tasks.ts`) спершу бере кожну воду один раз, і лише коли вод замало — ту саму вдруге, з іншим питанням і ніколи поруч.


#### Факти

Пул на завдання: факт про сам об’єкт (де він є) і обчислені — чиї береги омиває, до якого океану належить, хто поруч; для річок — через які країни тече й куди впадає; для озер — у яких країнах лежить; для «що більше» — у скільки разів («у 33 рази», «у 25 разів»).

#### Голос

Усе, що гра каже, іде через `voice` → `voiced` мови (`core/language/<мова>/voice.ts`): тире читається як пауза, числа — словами. Перекручене «Знайди океан, що омиває цю країну Литва» було в самому тексті завдання (двокрапка перед назвою не звучить як пауза), а не в голосовому модулі — тепер «…омиває країну Литва».

#### Тест-кейси

`docs/test-cases/games/geo_oceans.md`

#### Розмова з дитиною

Що батьки бачать у п'ятничному листі після тижня цієї гри: на кожен блок із 5 рівнів — 5 наборів по 5 речень (що вивчив/вивчила, два запитання, що зробити разом, тема) трьома мовами, зі справжніми завданнями блоку. Джерело — `talk.ts` галактики в `game/src/games/`, згенерований опис — [`geography:oceans`](../../talk/geography-oceans.md). Змінювати там і запускати `npm run talk` у `game/`.


## 📄 docs/games/implemented/склади_карту/README.md

### 🗺️ Склади Карту — як працює

> Реалізовано: `game/src/games/geography/tasks.ts` (`continents`), завдання — `content/continents.ts` (з пакета `geography_continents.md` скриптом `game/scripts/pack.mjs import … --subject geography --game continents`), вигляд деталей — `content/mapLooks.ts`, малюнки карт — `game/src/core/game/templates/mapArt/s1…s9.json` (з `build/geometry.py`), дошка — `components/templates/MapOutlineLayout.tsx`, слова — `locales/app/<мова>/games/geography.json` (`continents.tasks`).

- галактика: geography · гра: `continents` · gameId: `geo_continent_puzzle` (id і прогрес дітей ті самі, що в старої гри «Материки»)
- механіка: `UI_MAP_OUTLINE_PUZZLE` (`Mechanics.MapOutlinePuzzle`), мови: uk, en, pl, зірочки 1–3
- шлях: 50 кроків у 9 етапах, 300 карт по 2–8 деталей; рівень — 10 завдань (5 нових + 5 повторення з попередніх кроків, `recallLevel`); після 50-го — безкінечний режим

#### Як грається

Зверху — карта: справжні берегові лінії й кордони (Natural Earth), сірі пунктирні контури — місця для деталей. Унизу — лоток кольорових деталей: кожна має **свою форму**, назву і динамік. Деталь перетягують на контур або торкаються її, а потім контуру; коли лишилась одна — досить торкнутися контуру. Деталь не на своєму контурі трясеться й повертається (помилка для підказки, звук помилки). Поставлена деталь фарбується (колір, смуги прапора або картинка пам'ятки) й підписується. Усі на місці — завдання зараховано, далі один із трьох фактів.

Кругла деталь — це місце (столиця з пам'яткою, вершина, водоспад, острівець): контур — коло, у лотку — кружечок із картинкою. Деталь, менша за 34 одиниці дошки, теж стає кругою, щоб у неї можна було влучити пальцем. Кружечки, що накладаються (пам'ятки одного міста), розсунуті.

Сцена (не карта) — розріз Землі, вулкан, шари лісу, водоспади, каньйон, атол: малюнок 100×100, поділений на частини (комірки за точками, кільця, стрілки компаса).

Карти довкола полюса (Арктика, Антарктида) — вигляд згори на полюс (диск), решта — рівнокутна проекція вікна з поправкою на широту. Україна — завжди з Кримом.

#### Підказки — три кроки на дошці

| Крок | Коли | Що на дошці |
| --- | --- | --- |
| 1 `pulse:<деталь>` | після 2 помилок (на повторі — після 1) | контур цієї деталі блимає |
| 2 `arrow:<деталь>-><слот>` | наступна помилка | стрілка від лотка до контуру, деталь у лотку блимає |
| 3 `ghost:answer` | наступна | кожен порожній контур напівпрозоро показує свою деталь і назву |

Якщо деталь, яку називає підказка, уже стоїть, підказка показує першу ще не поставлену.

#### Етапи

| Кроки | Що |
| --- | --- |
| 1–3 | глобус, півкулі, полюси, пояси |
| 4–10 | материки |
| 11–15 | океани, моря, протоки, канали |
| 16–20 | острови й півострови |
| 21–25 | гори, річки, озера |
| 26–30 | природні дива |
| 31–40 | країни в кольорах прапорів |
| 41–46 | столиці та їхні пам'ятки |
| 47–50 | великі атласи (6–8 деталей) |

#### Як змінити вміст

- **Тексти, підказки, факти, нове завдання** — у `geography_continents.md`, потім `node scripts/pack.mjs import <md> --subject geography --game continents` у `game/` (руками `content/continents.ts` не правлять).
- **Форма деталі / нова карта** — у `build/specs*.txt` (формат — на початку `specs1.txt`), потім збирач (`build/README.md`). Кожна деталь кожної карти мусить мати джерело: збирач падає, якщо назви немає в даних або деталь вийшла порожньою.
- **Вигляд деталі** (`style`) — `content/mapLooks.ts`: кольори, смуги прапорів (`flagDesign`), картинки пам'яток.
- Після змін: `npm run check:content` (перевіряє, що в кожного завдання є малюнок з контуром для кожної деталі), `(cd game && npm run catalog)`.

#### Розмова з дитиною

Що батьки бачать у п'ятничному листі після тижня цієї гри: на кожен блок із 5 рівнів — 5 наборів по 5 речень (що вивчив/вивчила, два запитання, що зробити разом, тема) трьома мовами, зі справжніми завданнями блоку. Джерело — `talk.ts` галактики в `game/src/games/`, згенерований опис — [`geography:continents`](../../talk/geography-continents.md). Змінювати там і запускати `npm run talk` у `game/`.


## 📄 docs/games/implemented/склади_карту/geography_continents.md

> Пакет завдань: тут лише паспорт гри. Усі завдання — у `docs/games/implemented/склади_карту/geography_continents.md`.

### 🗺️ Склади Карту (Map Puzzle Adventure)
- місце: rewrite (повна перебудова та розширення наявної гри geography:continents)
- галактика: geography (🌍 Географія)
- гра: continents
- gameId: geography_continents, вік: 6–8, зірочки: 1–3
- progression: path, рівнів (steps): 50, tasksPerLevel: 10 (5 нових + 5 повторення), вікно повторення: 5
- механіка: UI_MAP_OUTLINE_PUZZLE, hasText: true
- мови: uk, en, pl (основна — uk)
- зображення: так — контурні карти-слоти (SVG/вектор) на полі гри, кольорові деталі на нижній панелі (з текстурами прапорів для країн, панорамними піктограмами пам'яток для столиць, картографічними рельєфами для природи).
- підказки: драбина з 3 візуальних дій + коротка фраза голосом:
  1. `pulse:<target_slot>` — м'яке свічення контуру-слота на карті
  2. `arrow:<item>-><slot>` — динамічна стрілочка показує шлях деталі до контуру
  3. `ghost:answer` — напівпрозорий контур готової відповіді в слоті (залишається лише прикласти)
- факти: так, рівно по 3 захопливі факти на кожне завдання (без перевантаження сухими числами, фокус на дивовижних особливостях, явищах та відкриттях).

---
- рівень 1 — 10 нових; 2–46 — по 6; 47–50 — по 5 (усього 300)


## 📄 docs/games/implemented/смачні_дроби/README.md

### 🍕 Смачні Дроби: від шматочка піци до дробів нижче нуля

Ігровий документ для `game-task-pack` (§7.1–7.2, план рівнів). Гра `math:fractions` мала 10 рівнів: дитина читала, яка частина піци зафарбована.
Тепер це **шлях на 120 рівнів у сім етапів**, і він **впроваджений у код** (статус нижче). Пак етапів 3–7 (980 завдань) генерує `build/pack.mjs`, кожну відповідь він
перевіряє двічі: точними дробами й окремо за текстом прикладу.

#### Статус впровадження

Зроблено й перевірено (`npm test` 111/111, `npm run check:content` 196 334 завдань без проблем, `npm run build`, сайт 24/24):
- етап 1 (читання, як було), етап 2: вибір малюнка (`Card.pie`) і зафарбовування (нова дошка `UI_PIE_PAINT`);
- етапи 3–7: пак `content/fractions.ts` (98 рівнів × 5 нових + 5 бічних), рушій арифметики, вступи, підказки;
- анімована підказка додавання зі смужками й озвучка дробів словами (розділ «Анімована підказка»);
- стара гра «Дроби: дії» видалена, `helpFor` перенесено в `generators/stripsHelp.ts`; сайт і каталог оновлені.

Що відрізняється від плану вище, і чого немає:
- **Підказка «вибір малюнка», сходинка 2** лише словами. Задумане «інші малюнки блідніють» рушій не вміє, а підсвітити малюнки з потрібним знаменником не можна: серед них правильний, а правило дозволяє світити відповідь лише на останній сходинці.
- **Нових сцен `area` (множення) і «скільки вміститься» (ділення) немає.** `×` і `÷` пояснюють готові рядки (`rows`): «запиши дробами → верхні на верхні → скороти». Це лишається наступним кроком.
- **Бали** рахує `build/pack.mjs` за моделлю `складність_чисел.md` (кроки дробів — `stepCost` з `арифметика/build/lib.mjs`), рівні 50, 102 і 120 вийшли високими (4 числа дають багато балів), стеля дотримана. Таблиця рівнів нижче показує п’ять балів кожного рівня.
- **Скорочені операнди.** Гра читає `2/6` як `1/3`, тому в паку лише скорочені дроби; приклад `2/6 + 3/6` з ранньої чернетки не потрапив би до гри.
- **Неправильний дріб** лишається дробом (`7/5`) до рівня 87 (`FRACTIONS_MIXED_FROM`), далі стає мішаним числом. Для цього `termOf` і `buildOptions` мають прапорець `improper`; підказки множення й ділення без цілої частини в відповіді не кажуть «виділи ціле».
- **Не перевірено:** як рух шматочків і дошка `UI_PIE_PAINT` виглядають у браузері (перевірені типи, тести й збірка); чи не губляться ключі-нагороди (`keySteps`) і прогрес `math:fraction_ops` у дітей, які вже грали.

#### 1. Паспорт

- `<!-- game-task-pack v1 -->` буде першим рядком пака, а цей файл — план.
- місце: **rewrite** — `id` (`math:fractions`), `gameId` (`math_tasty_fractions`) лишаються, прогрес дітей не губиться.
- галактика: `math`; гра: `fractions`; вік: 6–10, зірочки 2–3 (було 2).
- progression: **path**, рівнів (`steps`): **120** (було 10), `tasksPerLevel`: 10 (5 нових + 5 повторення), вікно повторення: 5 — по одному з кожного рівня (`ПРАВИЛА_ІГОР.md`, правило 1).
- механіка: `UI_GRID_CHOICE` (етапи 1, 3–7), нова `UI_PIE_PAINT` (частина етапу 2), `hasText: true`.
- мови: `uk`, `en`, `pl` (основна — `uk`). Назва: «Смачні Дроби» / «Tasty Fractions» / «Smaczne ułamki» (як зараз).
- зображення: ні, піца й інша їжа малюється в коді (`PieFood`, емодзі), файлів не потрібно.
- підказки: драбина з трьох, **візуальні + коротка фраза**. На етапах 3–7 текст підказки — шаблон за видом завдання (§7), не окремий текст на кожну суму.
- факти: **ні**. Це гра на рахунок, як усі `math` (рішення за `game-task-pack` §5).

#### 2. Сім етапів, як ви просили

| Етап | Що робить дитина | Рівні | Рівнів | Дошка |
| --- | --- | --- | --- | --- |
| 1. Яка частина зафарбована | дивиться на піцу, вибирає дріб | 1–10 | 10 | `GRID_CHOICE`, 9 карток-дробів. Як зараз |
| 2. Навпаки | знає дріб, знаходить або малює частину | 11–22 | 12 | `GRID_CHOICE` з 6 малюнками (11–16); `PIE_PAINT` (17–22) |
| 3. Дії над двома дробами | `+ − × ÷` для двох дробів, знаменники **однакові** там, де це можливо | 23–46 | 24 | `GRID_CHOICE`, 9 карток |
| 4. Кілька операндів | три-чотири дроби, дужки | 47–64 | 18 | те саме |
| 5. Різні знаменники | спільний знаменник у `+ −`, скорочення в `× ÷` | 65–86 | 22 | те саме |
| 6. Дроби й цілі числа | `3/4 + 2`, `5 × 2/3`, мішані числа | 87–104 | 18 | те саме |
| 7. Від’ємні дроби | `−3/4 + 1/4`, `−2/3 ÷ (−4/9)` | 105–120 | 16 | те саме |
| | | | **120** | |

Порядок і зміст етапів ваші. Одне уточнення до 3-го етапу: додавання й віднімання в ньому лише з **однаковими** знаменниками (різні знаменники ви винесли в 5-й),
а множення й ділення спільного знаменника не потребують, тому там знаменники різні одразу (`2/3 × 2/5`), інакше приклади вийшли б штучними.
В 5-му етапі різні знаменники для `+ −`, а `× ÷` ускладнюються скороченням.

#### 3. Етап 1. Яка частина зафарбована (рівні 1–10)

Як зараз: піца (або інша їжа, сім штук) розрізана на `d` частин, перші `n` зафарбовані, дитина вибирає дріб серед 9 карток. Ключ завдання `read:n/d`: та сама дріб на іншій їжі — те саме завдання.

| Рівень | Найбільший знаменник | Нові знаменники | Різних дробів у пулі |
| --- | --- | --- | --- |
| 1–3 | 4 | 2, 3, 4 | 6 |
| 4–5 | 5 | 5 | 10 |
| 6–7 | 6 | 6 | 15 |
| 8–9 | 7 | 7 | 21 |
| 10 | 8 | 8 | 28 |

Це ті самі межі, що зараз (`fractionDenomMax`). Тільки правильні дроби, `1 ≤ n < d`.

**Що тут слабке, і я цього не змінюю без вашого слова.** Усього 28 різних дробів на 10 рівнів по 5 нових: рівні 2–3, 5, 7, 9 мають мало нового (в рівня 1 лише 6 різних дробів).
Так само працює і зараз, тож для дитини нічого не ламається. Якщо хочете більше різноманіття, див. «Варіант Б» у §10.

**Хибні картки:** дев’ять карток, жодна не дорівнює правильній (поряд з `1/2` не стоїть `2/4`). Спершу дроби з тим самим знаменником (дитина порівнює, скільки шматочків), потім сусідні знаменники (`d ± 1`, `d ± 2`).

**Підказки (драбина з трьох, піца блимає — це вже є в коді):**

1. Блимають зафарбовані шматочки по одному. Голос: «Порахуй зафарбовані: один, два, три».
2. Блимають усі шматочки. «А скільки всього шматочків? Чотири.»
3. Блимає правильна картка. «Три з чотирьох — шукай саме її».

#### 4. Етап 2. Навпаки (рівні 11–22)

Дріб відомий, шукаємо малюнок.

| Рівні | Завдання | Дошка | Знаменники | Хибні малюнки |
| --- | --- | --- | --- | --- |
| 11–12 | «Знайди малюнок, де зафарбовано 3 з 8» | 6 піц на вибір | до 4, до 6 | той самий знаменник, інший чисельник (2); інший знаменник (2); решта шматочків (1); сусідній знаменник (1) |
| 13 | те саме | 6 піц | до 8 | ті самі правила |
| 14–16 | те саме, пастки гостріші | 6 піц | до 8, до 10, до 12 | **той самий чисельник, інший знаменник** (`3/8` проти `3/6`); незафарбована частина (`5/8` замість `3/8`) |
| 17–19 | «Зафарбуй 3 з 8» | `PIE_PAINT`: торкайся шматочків | до 6, до 8, до 10 | немає карток |
| 20–21 | те саме | `PIE_PAINT` | до 12 | |
| 22 | вперемішку: вибрати малюнок і зафарбувати | обидві | до 12 | |

Знаменники 9–12 вперше з’являються тут, а не в етапі 1: вони там завеликі для впізнавання «з першого погляду».
Ключі: `pick:n/d`, `paint:n/d`. Усього різних дробів до 12: 66, на 12 рівнів по 5 нових завдань вистачає з запасом.

**Зафарбовування (`PIE_PAINT`).** Дитина торкається шматочка — він фарбується, друге торкання знімає колір. Кнопка «Готово» перевіряє: правильно, коли зафарбовано рівно `n` шматочків (які саме — байдуже, шматочки однакові).
Помилка не трясе піцу сильніше за м’яку підказку, а лише відкриває драбину. Дитина може забрати колір і почати знову.

**Підказки зображення (читання навпаки):**

| Вид | 1 сходинка | 2 сходинка | 3 сходинка |
| --- | --- | --- | --- |
| Вибір малюнка | блимає **нижнє** число дробу: «Скільки всього шматочків? Вісім» | малюнки з іншою кількістю шматочків блідніють | блимає потрібний малюнок: «Три з восьми — ось він» |
| Зафарбовування | на піці з’являються ледь помітні номери шматочків 1…`d` | лічильник «зафарбовано 2 з 8»: рахує разом з дитиною | напівпрозорий слід: перші `n` шматочків ледь зафарбовані, дитина торкається їх сама |

#### 5. Етапи 3–7. Сума, різниця, добуток, частка (рівні 23–120)

Що ми показуємо дитині: приклад зі знаками й **дев’ять карток-відповідей** (знак ділення й множення `×`, `÷`).
Відповідь **завжди скорочена**, так працює точна арифметика (`arithmetic/number.ts`): `4/8` гра покаже як `1/2`. Тому в блоках 23–27 і 29–31 підібрані приклади, де скорочувати нічого,
а скорочення — окрема тема (рівні 28, 32–34). У етапах 3–5 неправильний дріб лишається дробом (`7/5`), мішаним числом він стає з етапу 6 (див. «Мішані числа» нижче).

**Основні правила добору (перевіряє скрипт):**

- у етапах 3–6 відповідь не від’ємна; нуль лише в рівні 31 (`3/4 − 3/4`);
- у блоках `+ −` з однаковим знаменником знаменник ≤ 13, чисельник у відповіді ≤ 24;
- у блоці з мішаними числами ціла частина відповіді ≤ 20, знаменник ≤ 30;
- 5 нових завдань рівня ідуть від легшого до важчого, 5 бічних — «близнюки» (той самий вид, інші числа), як у арифметиці;
- `key` завдання — запис прикладу, `1/2 + 1/3` і `1/3 + 1/2` — різні завдання, але в одному рівні не стоять поруч.

##### Мішані числа та записи

- Етапи 3–5: відповідь `7/5`. Етапи 6–7: `1 2/5`. Перехід відбувається в рівні 87, вступ про нього йде одразу.
- В умовах із мішаним числом пишемо `1 1/2` (ціла частина, пробіл, дріб). У паку це `1:1/2`, а від’ємне `-1:1/2` (так читає `arithmetic/number.ts`).
- Дужки в паку окремі пробілами: `( 1/2 + 1/3 ) * 6/5` (так читає `arithmetic/expr.ts`).
- Від’ємні в дужках, якщо стоять не першими: `3/4 + ( -1/4 )`. Знак «−» малюється довгим мінусом.

##### Рівні 23–120

<!-- table:start -->
| Рівень | Що відкриває | Бали (5 нових) | Приклади (відповідь порахована точними дробами) |
| --- | --- | --- | --- |
| 23 | Додавання, один знаменник, сума менша за 1 | 1.6 · 1.6 · 1.7 · 1.7 · 1.8 | 1/5 + 1/5 = 2/5; 1/7 + 2/7 = 3/7; 1/7 + 5/7 = 6/7 |
| 24 | Додавання, знаменники 7–12, сума менша за 1 | 1.8 · 1.9 · 1.9 · 2.0 · 2.0 | 1/11 + 1/11 = 2/11; 1/11 + 4/11 = 5/11; 1/11 + 7/11 = 8/11 |
| 25 | Додавання, сума дорівнює 1 | 2.1 · 2.2 · 2.3 · 2.5 · 2.5 | 1/5 + 4/5 = 1; 1/8 + 7/8 = 1; 1/12 + 11/12 = 1 |
| 26 | Додавання, сума більша за 1 (неправильний дріб) | 2.2 · 2.3 · 2.4 · 2.4 · 2.6 | 2/5 + 4/5 = 6/5; 3/7 + 6/7 = 9/7; 5/9 + 8/9 = 13/9 |
| 27 | Додавання: усе разом, знаменники до 12 | 1.8 · 2.0 · 2.3 · 2.6 · 2.7 | 1/9 + 4/9 = 5/9; 4/7 + 4/7 = 8/7; 10/11 + 4/11 = 14/11 |
| 28 | Додавання, відповідь скорочується | 2.4 · 2.4 · 2.9 · 3.1 · 3.3 | 1/10 + 1/10 = 1/5; 5/6 + 5/6 = 5/3; 7/10 + 9/10 = 8/5 |
| 29 | Віднімання, один знаменник | 1.6 · 1.7 · 1.8 · 1.8 · 1.9 | 2/5 − 1/5 = 1/5; 4/7 − 2/7 = 2/7; 5/7 − 4/7 = 1/7 |
| 30 | Віднімання, знаменники 7–12 | 1.8 · 1.9 · 2.0 · 2.1 · 2.2 | 2/11 − 1/11 = 1/11; 4/11 − 3/11 = 1/11; 10/11 − 4/11 = 6/11 |
| 31 | Віднімання, різниця дорівнює 0 | 2.0 · 2.2 · 2.3 · 2.4 · 2.6 | 1/5 − 1/5 = 0; 2/11 − 2/11 = 0; 7/11 − 7/11 = 0 |
| 32 | Віднімання від неправильного дробу, лишається менше 1 | 2.4 · 2.6 · 2.7 · 3.0 · 3.4 | 6/5 − 3/5 = 3/5; 10/7 − 6/7 = 4/7; 10/9 − 7/9 = 1/3 |
| 33 | Віднімання від неправильного дробу, лишається більше 1 | 2.9 · 3.1 · 3.2 · 3.5 · 3.9 | 8/5 − 1/5 = 7/5; 12/7 − 4/7 = 8/7; 15/8 − 3/8 = 3/2 |
| 34 | Додавання й віднімання вперемішку | 1.8 · 2.0 · 2.3 · 2.6 · 2.8 | 2/9 + 2/9 = 4/9; 1/8 + 1/8 = 1/4; 10/11 + 10/11 = 20/11 |
| 35 | Множення: одиничні дроби | 0.9 · 1.0 · 1.1 · 1.2 · 1.3 | 1/2 × 1/2 = 1/4; 1/3 × 1/5 = 1/15; 1/5 × 1/6 = 1/30 |
| 36 | Множення: дріб на одиничний | 1.1 · 1.2 · 1.5 · 1.6 · 1.9 | 1/3 × 2/5 = 2/15; 1/4 × 2/3 = 1/6; 1/5 × 5/6 = 1/6 |
| 37 | Множення: дріб на дріб, скорочувати не треба | 1.3 · 1.4 · 1.6 · 1.8 · 1.9 | 2/3 × 4/7 = 8/21; 2/5 × 6/7 = 12/35; 3/7 × 5/7 = 15/49 |
| 38 | Множення: добуток скорочується | 1.6 · 1.8 · 2.0 · 2.2 · 2.5 | 1/2 × 2/7 = 1/7; 1/5 × 5/7 = 1/7; 2/7 × 7/8 = 1/4 |
| 39 | Множення: знаменники до 8 | 1.1 · 1.4 · 1.6 · 1.8 · 2.2 | 1/2 × 1/8 = 1/16; 1/2 × 6/7 = 3/7; 2/7 × 5/6 = 5/21 |
| 40 | Множення: є й обернені дроби (добуток 1) | 1.1 · 1.4 · 1.6 · 1.9 · 2.3 | 1/2 × 1/7 = 1/14; 1/6 × 2/3 = 1/9; 2/7 × 1/8 = 1/28 |
| 41 | Ділення: одиничні дроби, відповідь ціле число | 1.7 · 1.8 · 1.8 · 1.9 · 1.9 | 1/2 ÷ 1/4 = 2; 1/2 ÷ 1/12 = 6; 1/4 ÷ 1/12 = 3 |
| 42 | Ділення: один знаменник, відповідь ціле число | 2.0 · 2.3 · 2.7 · 3.3 · 3.9 | 1/11 ÷ 1/11 = 1; 3/11 ÷ 3/11 = 1; 7/10 ÷ 7/10 = 1 |
| 43 | Ділення: один знаменник, відповідь дріб | 2.8 · 3.4 · 3.9 · 4.4 · 5.0 | 1/10 ÷ 3/10 = 1/3; 2/11 ÷ 8/11 = 1/4; 7/11 ÷ 6/11 = 7/6 |
| 44 | Ділення: одиничні дроби, відповідь дріб | 1.7 · 1.8 · 2.2 · 2.2 · 2.3 | 1/3 ÷ 1/2 = 2/3; 1/2 ÷ 1/3 = 3/2; 1/4 ÷ 1/5 = 5/4 |
| 45 | Ділення: дріб на дріб (перевертаємо дільник) | 1.9 · 2.3 · 2.5 · 2.8 · 3.2 | 1/2 ÷ 4/7 = 7/8; 1/2 ÷ 7/8 = 4/7; 1/8 ÷ 7/8 = 1/7 |
| 46 | Ділення: усе разом | 1.9 · 2.3 · 2.5 · 2.8 · 3.3 | 1/2 ÷ 6/7 = 7/12; 1/4 ÷ 5/6 = 3/10; 3/4 ÷ 5/8 = 6/5 |
| 47 | Три дроби, один знаменник: + + | 3.9 · 4.4 · 5.0 · 5.7 · 6.2 | 1/11 + 1/11 + 6/11 = 8/11; 2/11 + 8/11 + 10/11 = 20/11; 10/11 + 2/11 + 9/11 = 21/11 |
| 48 | Три дроби, один знаменник: + − | 3.7 · 4.4 · 5.0 · 5.6 · 6.8 | 1/7 + 4/7 − 3/7 = 2/7; 1/10 + 1/10 − 1/10 = 1/10; 11/12 − 1/12 + 5/12 = 5/4 |
| 49 | Три дроби, один знаменник: − − | 3.7 · 4.1 · 4.2 · 5.1 · 5.4 | 4/9 − 2/9 − 1/9 = 1/9; 10/11 − 1/11 − 1/11 = 8/11; 7/10 − 3/10 − 3/10 = 1/10 |
| 50 | Чотири дроби, один знаменник: + + + | 6.8 · 7.4 · 8.0 · 8.7 · 10.0 | 1/5 + 1/5 + 4/5 + 3/5 = 9/5; 1/8 + 7/8 + 3/8 + 5/8 = 2; 5/8 + 7/8 + 1/8 + 3/8 = 2 |
| 51 | Чотири дроби, знаки вперемішку | 6.5 · 7.6 · 8.6 · 9.4 · 10.7 | 1/9 + 4/9 + 2/9 + 7/9 = 14/9; 1/10 + 7/10 + 1/10 + 3/10 = 6/5; 1/10 + 7/10 + 7/10 − 9/10 = 3/5 |
| 52 | Чотири дроби, відповідь більша за 1 | 7.3 · 8.5 · 9.0 · 10.1 · 11.1 | 10/13 + 1/13 − 1/13 + 4/13 = 14/13; 1/8 + 7/8 + 7/8 + 7/8 = 11/4; 3/10 + 9/10 − 1/10 + 7/10 = 9/5 |
| 53 | Три дроби: множення, скорочення по дорозі | 2.9 · 3.4 · 3.8 · 4.3 · 4.8 | 1/2 × 1/3 × 4/5 = 2/15; 1/2 × 3/5 × 4/7 = 6/35; 2/3 × 4/5 × 5/7 = 8/21 |
| 54 | Три дроби: множення, загальний випадок | 2.7 · 3.2 · 3.8 · 4.4 · 5.2 | 1/2 × 1/2 × 4/5 = 1/5; 1/2 × 2/9 × 3/5 = 1/15; 3/4 × 3/5 × 7/9 = 7/20 |
| 55 | Ланцюжок ділення | 3.7 · 4.2 · 4.9 · 5.8 · 7.0 | 1/2 ÷ 1/6 ÷ 1/4 = 12; 1/2 ÷ 2/3 ÷ 3/5 = 5/4; 3/4 ÷ 1/3 ÷ 3/5 = 15/4 |
| 56 | Множення й ділення зліва направо | 3.3 · 3.9 · 4.5 · 5.1 · 6.2 | 1/2 × 1/3 ÷ 1/3 = 1/2; 1/2 × 1/7 ÷ 5/6 = 3/35; 3/4 × 5/7 ÷ 1/6 = 45/14 |
| 57 | Дужки з ±, потім множення | 4.5 · 4.9 · 5.3 · 5.9 · 7.3 | ( 1/5 + 4/5 ) × 3/4 = 3/4; ( 1/8 + 1/8 ) × 2/3 = 1/6; ( 11/12 + 5/12 ) × 1/2 = 2/3 |
| 58 | Дужки з ±, потім ділення | 5.4 · 5.7 · 6.2 · 6.7 · 8.2 | ( 1/5 + 1/5 ) ÷ 1/4 = 8/5; ( 1/10 + 1/10 ) ÷ 2/5 = 1/2; ( 3/10 + 9/10 ) ÷ 1/4 = 24/5 |
| 59 | Спершу множення, потім ± | 4.8 · 5.1 · 5.7 · 6.0 · 6.6 | 1/2 × 1/8 + 1/2 = 9/16; 1/2 × 7/8 + 5/8 = 17/16; 1/4 × 5/8 + 7/8 = 33/32 |
| 60 | Три-чотири дроби, дужки | 5.3 · 6.9 · 7.6 · 8.7 · 10.6 | ( 1/4 + 1/4 ) ÷ 1/2 = 1; ( 1/2 + 1/4 ) × ( 1/4 + 1/4 ) = 3/8; ( 1/8 + 3/4 ) × ( 3/4 ÷ 7/8 ) = 3/4 |
| 61 | Закріплення: чотири дії над двома дробами | 1.7 · 2.1 · 2.4 · 2.6 · 3.1 | 1/2 ÷ 2/3 = 3/4; 1/2 ÷ 5/6 = 3/5; 3/4 ÷ 3/5 = 5/4 |
| 62 | Закріплення: три дроби, різні дії | 3.3 · 4.1 · 4.6 · 5.1 · 6.1 | 1/2 × 1/3 ÷ 1/2 = 1/3; 1/4 × 3/7 × 7/8 = 3/32; 1/6 × 5/6 + 1/3 = 17/36 |
| 63 | Закріплення: дроби з дужками | 4.7 · 5.4 · 6.0 · 7.1 · 8.4 | ( 1/6 + 1/6 ) × 1/4 = 1/12; ( 1/12 + 1/12 ) ÷ 4/5 = 5/24; ( 1/6 + 1/6 ) × ( 1/2 ÷ 5/6 ) = 1/5 |
| 64 | Фінал етапу 4: ланцюжки до чотирьох дробів | 4.0 · 5.3 · 6.2 · 7.3 · 9.5 | 1/2 ÷ 1/2 ÷ 2/5 = 5/2; ( 4/9 − 1/9 ) ÷ 2/3 = 1/2; ( 1/2 + 5/6 ) × 1/2 ÷ 1/6 = 4 |
| 65 | +, один знаменник кратний іншому | 2.6 · 2.8 · 3.2 · 3.3 · 3.9 | 1/10 + 1/5 = 3/10; 1/10 + 1/2 = 3/5; 1/2 + 9/10 = 7/5 |
| 66 | +, кратні знаменники, чисельники більші | 2.6 · 3.0 · 3.2 · 3.4 · 4.0 | 1/3 + 2/9 = 5/9; 1/3 + 7/9 = 10/9; 1/3 + 11/12 = 5/4 |
| 67 | +, кратні знаменники, сума більша за 1 | 3.2 · 3.2 · 3.3 · 3.7 · 4.0 | 1/4 + 7/8 = 9/8; 1/5 + 9/10 = 11/10; 11/12 + 1/3 = 5/4 |
| 68 | +, знаменники без спільних дільників | 3.6 · 3.7 · 3.7 · 3.8 · 3.8 | 1/2 + 1/5 = 7/10; 1/2 + 2/7 = 11/14; 1/2 + 4/9 = 17/18 |
| 69 | +, взаємно прості, чисельники більші | 3.7 · 3.8 · 3.9 · 4.3 · 4.4 | 1/3 + 2/7 = 13/21; 1/5 + 7/9 = 44/45; 1/3 + 7/8 = 29/24 |
| 70 | +, знаменники мають спільний дільник; сума більша за 1 | 4.4 · 4.5 · 4.6 · 4.7 · 4.8 | 1/6 + 7/8 = 25/24; 1/8 + 11/12 = 25/24; 11/12 + 5/8 = 37/24 |
| 71 | −, один знаменник кратний іншому | 2.5 · 2.7 · 2.8 · 3.1 · 3.4 | 1/2 − 1/8 = 3/8; 1/2 − 5/12 = 1/12; 2/3 − 5/12 = 1/4 |
| 72 | −, знаменники без спільних дільників | 3.6 · 3.7 · 3.8 · 3.8 · 3.9 | 1/2 − 1/5 = 3/10; 1/2 − 2/9 = 5/18; 3/4 − 4/9 = 11/36 |
| 73 | −, загальний випадок | 2.8 · 3.7 · 3.8 · 4.0 · 4.1 | 5/12 − 1/3 = 1/12; 1/10 − 1/12 = 1/60; 10/11 − 1/4 = 29/44 |
| 74 | Множення: скорочуємо навхрест | 1.9 · 2.3 · 2.6 · 3.0 · 3.4 | 2/3 × 1/12 = 1/18; 10/11 × 1/6 = 5/33; 11/12 × 3/10 = 11/40 |
| 75 | Ділення: скорочуємо | 2.5 · 3.1 · 3.5 · 3.9 · 4.6 | 2/3 ÷ 4/5 = 5/6; 3/10 ÷ 5/12 = 18/25; 5/8 ÷ 11/12 = 15/22 |
| 76 | Множення й ділення: більші числа | 2.2 · 2.7 · 3.1 · 3.5 · 4.2 | 2/5 ÷ 5/6 = 12/25; 2/7 × 11/12 = 11/42; 10/11 ÷ 4/5 = 25/22 |
| 77 | Три дроби, різні знаменники: + + | 4.5 · 5.3 · 6.2 · 7.1 · 8.2 | 1/2 + 1/2 + 1/12 = 13/12; 1/2 + 1/12 + 11/12 = 3/2; 1/6 + 11/12 + 1/6 = 5/4 |
| 78 | Три дроби: + і − вперемішку | 4.1 · 5.3 · 6.1 · 6.9 · 7.7 | 1/2 + 1/2 − 5/12 = 7/12; 1/2 − 1/6 + 5/6 = 7/6; 11/12 + 2/3 − 1/12 = 3/2 |
| 79 | Три дроби, знаменники без спільних дільників | 4.3 · 6.0 · 7.2 · 8.3 · 9.7 | 1/2 + 1/2 + 2/7 = 9/7; 1/2 − 1/7 + 1/2 = 6/7; 2/5 + 3/8 + 3/8 = 23/20 |
| 80 | Дужки з різними знаменниками | 4.7 · 5.5 · 6.4 · 8.0 · 10.0 | ( 1/4 + 1/4 ) × 3/8 = 3/16; ( 1/2 + 3/4 ) × 1/2 = 5/8; ( 1/2 + 4/7 ) × 2/7 = 15/49 |
| 81 | Порядок дій: × і ÷ перед + і − | 4.9 · 5.7 · 6.2 · 6.7 · 7.7 | 1/4 − 3/4 × 1/4 = 1/16; 1/2 × 6/7 − 1/3 = 2/21; 1/7 × 3/8 + 1/8 = 5/28 |
| 82 | Чотири операнди, дужки | 7.4 · 8.3 · 9.3 · 10.6 · 12.1 | ( 1/2 + 1/2 ) ÷ 1/2 + 1/6 = 13/6; ( 1/2 + 1/6 ) × ( 5/6 − 1/2 ) = 2/9; 1/2 + 5/6 ÷ ( 5/6 + 1/2 ) = 9/8 |
| 83 | Закріплення: усі дії, різні знаменники | 2.8 · 3.4 · 3.9 · 4.2 · 4.7 | 2/3 ÷ 7/9 = 6/7; 2/9 − 1/12 = 5/36; 11/12 ÷ 3/10 = 55/18 |
| 84 | Закріплення: три-чотири дроби, різні дії | 4.3 · 5.5 · 6.3 · 7.1 · 8.2 | 1/2 + 1/2 − 11/12 = 1/12; 1/2 − 1/3 × 2/7 = 17/42; 11/12 + 5/12 − 1/4 = 13/12 |
| 85 | Закріплення: дужки й порядок дій | 5.0 · 6.2 · 7.0 · 8.0 · 10.4 | ( 1/2 + 1/2 ) ÷ 1/4 = 4; ( 1/2 + 3/8 ) ÷ 1/2 = 7/4; ( 1/8 + 7/8 ) ÷ ( 3/8 + 3/4 ) = 8/9 |
| 86 | Фінал етапу 5: чотири операнди | 4.5 · 6.0 · 7.4 · 8.6 · 10.6 | ( 1/4 + 3/4 ) × 3/8 = 3/8; ( 1/2 − 1/5 ) ÷ 1/2 = 3/5; ( 5/6 + 1/2 ) ÷ 1/6 + 1/2 = 17/2 |
| 87 | Дріб ± ціле: додавання | 2.3 · 2.4 · 2.4 · 2.5 · 2.6 | 1/3 + 4 = 4 1/3; 1/6 + 3 = 3 1/6; 2 + 7/8 = 2 7/8 |
| 88 | Ціле − дріб | 2.3 · 2.4 · 2.4 · 2.5 · 2.6 | 2 − 1/4 = 1 3/4; 2 − 1/8 = 1 7/8; 2 − 7/8 = 1 1/8 |
| 89 | Дріб × ціле: відповідь дріб або ціле | 1.0 · 1.4 · 1.5 · 1.7 · 2.1 | 1/3 × 6 = 2; 1/4 × 5 = 1 1/4; 2 × 5/6 = 1 2/3 |
| 90 | Дріб × ціле: відповідь мішане число | 1.5 · 1.6 · 1.7 · 1.9 · 2.2 | 2 × 3/5 = 1 1/5; 3 × 6/7 = 2 4/7; 2 × 7/8 = 1 3/4 |
| 91 | Ціле ÷ дріб | 1.8 · 2.0 · 2.4 · 2.6 · 2.9 | 2 ÷ 1/4 = 8; 2 ÷ 3/7 = 4 2/3; 2 ÷ 4/7 = 3 1/2 |
| 92 | Дріб ÷ ціле | 1.8 · 2.0 · 2.1 · 2.3 · 2.7 | 1/2 ÷ 4 = 1/8; 1/5 ÷ 6 = 1/30; 3/5 ÷ 6 = 1/10 |
| 93 | Мішане число ± дріб, один знаменник | 3.5 · 3.8 · 4.1 · 4.4 · 4.8 | 1 1/4 − 3/4 = 1/2; 1 1/6 + 1/6 = 1 1/3; 1/8 + 3 5/8 = 3 3/4 |
| 94 | Мішане ± мішане, один знаменник | 4.7 · 5.0 · 5.4 · 5.7 · 6.3 | 1 1/3 + 3 1/3 = 4 2/3; 1 3/4 + 1 3/4 = 3 1/2; 2 1/8 + 2 5/8 = 4 3/4 |
| 95 | Мішане + мішане, різні знаменники | 5.4 · 6.0 · 6.6 · 6.8 · 6.9 | 1 1/2 + 1 1/4 = 2 3/4; 1 1/2 + 1 2/3 = 3 1/6; 1 1/2 + 2 3/5 = 4 1/10 |
| 96 | Мішане − мішане, різні знаменники | 5.3 · 6.3 · 6.6 · 6.9 · 7.1 | 2 1/6 − 1 1/3 = 5/6; 2 1/2 − 1 1/3 = 1 1/6; 2 4/5 − 1 1/6 = 1 19/30 |
| 97 | Мішане × дріб або ціле | 2.7 · 3.2 · 3.4 · 3.7 · 4.2 | 1 1/2 × 3/5 = 9/10; 1 1/3 × 3/5 = 4/5; 1 5/6 × 4 = 7 1/3 |
| 98 | Мішане ÷ дріб або ціле | 3.6 · 3.9 · 4.1 · 4.4 · 5.1 | 1 1/4 ÷ 4 = 5/16; 1 1/3 ÷ 3/4 = 1 7/9; 1 3/5 ÷ 3/5 = 2 2/3 |
| 99 | Три числа: ціле й дроби в ряд | 5.3 · 6.1 · 6.4 · 6.7 · 7.1 | 1/2 − 1/6 + 2 = 2 1/3; 2 − 1/2 − 1/6 = 1 1/3; 1/6 + 3 − 2/3 = 2 1/2 |
| 100 | Три числа: × і ± разом | 4.1 · 4.3 · 4.7 · 5.7 · 6.5 | 1/2 × 4 − 1/4 = 1 3/4; 1/2 × 5/6 + 2 = 2 5/12; 1/3 × 4 + 1/6 = 1 1/2 |
| 101 | Дужки з цілими й мішаними | 6.0 · 7.6 · 8.8 · 9.4 · 10.0 | ( 1 5/6 − 5/6 ) × 1/2 = 1/2; ( 1 1/3 + 1/6 ) × 3 = 4 1/2; ( 2 1/6 + 1/2 ) ÷ 1/2 = 5 1/3 |
| 102 | Усе разом: цілі, мішані, дужки | 7.9 · 9.6 · 10.7 · 12.2 · 13.6 | ( 1 1/2 − 1/2 ) × 1/6 + 2 = 2 1/6; ( 2 1/3 + 5/6 ) ÷ 2/3 = 4 3/4; ( 3 − 1/2 ) × ( 3 1/6 + 1/6 ) = 8 1/3 |
| 103 | Закріплення: мішані числа в ланцюжку | 4.0 · 4.7 · 5.2 · 5.9 · 6.5 | 1/2 × 2 + 1/4 = 1 1/4; 1 1/6 + 3 5/6 = 5; 1/6 + 1/3 × 4 = 1 1/2 |
| 104 | Фінал етапу 6: мішані числа, дужки | 5.6 · 6.4 · 6.9 · 8.9 · 11.3 | 1 1/2 + 2 3/4 = 4 1/4; ( 1 1/2 − 3/4 ) ÷ 2 = 3/8; ( 2 1/2 − 1/2 ) × ( 5/6 + 2 ) = 5 2/3 |
| 105 | Додатне + від’ємне, результат не менший за 0 | 2.3 · 2.4 · 2.5 · 2.8 · 3.1 | 2/7 + −1/7 = 1/7; 5/7 + −4/7 = 1/7; 5/8 + −3/8 = 1/4 |
| 106 | Додатне + від’ємне, результат нижче нуля | 3.1 · 3.2 · 3.3 · 3.6 · 3.9 | 1/5 + −4/5 = −3/5; 1/9 + −8/9 = −7/9; 1/8 + −7/8 = −3/4 |
| 107 | Менше − більше, різниця нижче нуля | 3.3 · 3.4 · 3.4 · 3.5 · 3.8 | 1/4 − 3/8 = −1/8; 1/3 − 4/9 = −1/9; 1/6 − 1/2 = −1/3 |
| 108 | Від’ємне + додатне | 3.1 · 3.3 · 3.7 · 4.0 · 4.1 | −1/2 + 1/8 = −3/8; −1/4 + 1/2 = 1/4; −1/2 + 7/8 = 3/8 |
| 109 | Від’ємне + від’ємне | 2.3 · 2.5 · 2.9 · 3.0 · 3.6 | −1/7 + −2/7 = −3/7; −1/8 + −1/8 = −1/4; −3/8 + −7/8 = −1 1/4 |
| 110 | Мінус від’ємне | 3.9 · 4.0 · 4.4 · 4.6 · 4.9 | −1/2 − −1/8 = −3/8; −1/2 − −1/6 = −1/3; −1/2 − −7/8 = 3/8 |
| 111 | Різні знаменники, одне число від’ємне | 4.3 · 4.4 · 4.9 · 5.1 · 5.6 | −1/2 + 3/7 = −1/14; −1/2 − 5/7 = −1 3/14; 1/2 − −4/5 = 1 3/10 |
| 112 | Різні знаменники: обидва від’ємні або мінус від’ємне | 3.1 · 3.8 · 4.4 · 5.0 · 5.7 | −1/2 + −1/8 = −5/8; −1/8 + −5/6 = −23/24; −1/3 − −1/2 = 1/6 |
| 113 | Множення з від’ємними | 1.6 · 1.8 · 2.1 · 2.3 · 2.6 | −1/2 × −1/6 = 1/12; −1/2 × −2/5 = 1/5; −1/5 × −5/7 = 1/7 |
| 114 | Ділення з від’ємними | 2.4 · 2.8 · 3.0 · 3.2 · 3.7 | −1/2 ÷ −3/5 = 5/6; −1/2 ÷ 5/6 = −3/5; −3/4 ÷ −3/5 = 1 1/4 |
| 115 | Від’ємні, цілі й мішані: ± | 4.3 · 5.1 · 5.7 · 6.3 · 7.1 | −1 1/2 + 2 = 1/2; −1 1/2 − −3 = 1 1/2; −1/2 − −1 2/5 = 9/10 |
| 116 | Від’ємні, цілі й мішані: × ÷ | 2.0 · 2.6 · 3.8 · 4.3 · 4.9 | −1/2 × −3 = 1 1/2; −1 1/2 × 1/6 = −1/4; −2 1/3 ÷ −1/5 = 11 2/3 |
| 117 | Ланцюжки з від’ємними | 5.1 · 6.0 · 6.7 · 7.6 · 8.6 | −1/2 + −1/2 − −1/6 = −5/6; −1/6 − 1/3 + −1/6 = −2/3; −1/6 + 5/6 − −1/2 = 1 1/6 |
| 118 | Дужки з від’ємними | 5.9 · 6.6 · 7.1 · 7.7 · 8.6 | ( −1/4 + −1/4 ) ÷ 1/2 = −1; ( −1/2 − −3/4 ) × 8 = 2; ( −1/3 − −5/6 ) ÷ 6 = 1/12 |
| 119 | Усе разом: від’ємні, мішані, цілі | 6.2 · 7.3 · 8.0 · 9.1 · 10.3 | −1 1/3 + −1/6 × 2 = −1 2/3; −1 1/3 − −2/3 × 5/6 = −7/9; −1 1/6 − 1/2 + −1/2 = −2 1/6 |
| 120 | Фінал: чотири операнди, дужки, мінус | 8.7 · 10.1 · 11.2 · 12.4 · 13.9 | ( −1/2 + 3/4 ) × ( 1/2 + 1/2 ) = 1/4; −1/2 + 1/4 ÷ ( 1/4 − −1/2 ) = −1/6; −1/2 + −5/6 × ( 5/6 + −2 ) = 17/36 |
<!-- table:end -->

##### Складність

Рівні добираються за балом з `арифметика/складність_чисел.md` (дроби: однакові знаменники 0,4; один кратний іншому 1,2; різні 2,4; скорочення +0,6; неправильний дріб у мішане +0,5;
мішане число +0,6; ділення на дріб +0,8; від’ємні +0,6, перетин нуля +0,8). Бали й стеля (для двох чисел 10, для чотирьох 12) порахує `build`, у цьому плані їх немає,
щоб не вигадувати цифр. Там, де нова тема, бал на першому рівні блоку знову падає.
Загальний механізм (бал, стеля, добір із пулу, бічні близнюки, тести) описано в skill `game-implementation`, етап 1а. Для множення й ділення дробів у `складність_чисел.md` рядків ще мало
(є лише «перевернути дільник» і мішані числа), тож модель треба доповнити до генерації пака.

#### 6. Скільки завдань і що з ними робити

| | Рівнів | Завдань |
| --- | --- | --- |
| Етапи 1–2: код генерує сам (піца, ключ `read/pick/paint:n/d`) | 22 | не зберігаємо; різних завдань 28 (читання) + 66 (вибір малюнка) + 66 (зафарбовування) = 160 |
| Етапи 3–7: пак (5 нових + 5 бічних на рівень) | 98 | 490 нових + 490 бічних = **980** |

Ми не додаємо запас 20 %: п’ять нових на рівень — це ваші числа, а бічні близнюки й так дають вдвічі більше. Як в арифметиці, 980 сум — це числа, знаки й відповіді; **текст підказок — шаблони** (§7),
бо 980 × 3 підказки × 3 мови = 8 820 рядків арифметики. Це відхилення від `game-task-pack` §4 («3 підказки на кожне завдання»), потрібне ваше «ок».

#### 7. Підказки етапів 3–7

Драбина з трьох: **«що є» → «що робимо» → «майже відповідь»**, кожна сходинка — дія на дошці й одне коротке речення. Сцена залежить від виду завдання.

| Вид | Сцена | Є в коді? | Сходинки |
| --- | --- | --- | --- |
| `+ −`, однакові знаменники, правильні дроби | смужки (`strips`) з анімацією переносу | **є, оновлена** | перший дріб → другий дріб → шматочки переїжджають → сума `1/5 + 2/5 = 3/5` (див. нижче) |
| `+ −`, різні знаменники | ті самі смужки з «розрізанням» (`cut`) | **є, оновлена** | перший дріб → другий дріб → обидва розрізані на однакові частини → шматочки переїжджають → сума |
| `+ −`, відповідь більша за 1, неправильні дроби | смужки, зайві шматочки лягають на другий рядок | **є** | код це вміє; на практиці лише перевіряти в браузері |
| `×` | **площа**: прямокутник `d₁ × d₂`, зафарбовано `n₁` рядків і `n₂` стовпців | **нова** сцена `area` | перший дріб рядками → другий стовпцями → перетин це відповідь |
| `÷` (дріб на дріб) | **скільки вміститься**: менша смужка укладається в більшу | **нова** (розширити `strips` дією `÷` або нова `fit`) | велика смужка → маленька смужка поряд → скільки разів вміщається |
| `÷` (правило) | перевернути й помножити | `rows` (є, вміє дроби `top/bottom`) | «перевертаємо дільник» → множимо → скорочуємо |
| Три-чотири дроби, дужки | ланцюжок кроків (`chain`) | **є** | перший крок → другий крок → останній крок |
| Ціле й дріб, мішані | рядок `1 3/4 = 7/4` (`rows`) | **є** | ціле в шматочках → разом → відповідь |
| Від’ємні `+ −` | ліфт (`lift`) | **є**, вміє від’ємні дроби, але **не підписує мішані числа** | ліфт на початку → їде вгору/вниз → кабіна зупиняється |
| Від’ємні `× ÷` | знаки (`signs`) | **є** | числа з мінусами → пари мінусів → знак відповіді |

Тексти трьох сходинок для кожного виду пишемо вручну один раз у трьох мовах (за зразком `арифметика/дошка_і_підказки.md` §3). Перша сходинка не містить відповіді, остання світить лише правильну картку.

##### Анімована підказка «як додавати дроби» (зроблено в коді)

Сцена смужок (`StripsScene`) переписана, і вона вже в грі: працює і в «Дроби: дії», і в арифметиці, і в новій грі на рівнях 23–34 та 65–73.
Шматочки мають сталі імена, тому на кроці «переносимо» вони **справді переїжджають** з другої смужки на першу, а не малюються заново.
Підсвічується те число, про яке зараз говорить голос: нижнє («на скільки частин поділили»), потім верхнє («скільки зафарбовано»).
Внизу з’являється сума, що читається разом з голосом: `1/5 + 2/5 = 3/5`, верхні числа кольору своїх смужок.

Кадри (по одному на фразу голосу): `first` → `second` → `cut` (лише коли знаменники різні) → **`move`** → `total` → `reduced` (лише коли відповідь скорочується).

| Кадр | Що бачить дитина | Що каже голос (укр., для `1/5 + 2/5`) |
| --- | --- | --- |
| `first` | смужка з 5 порожніх місць, одне наповнюється кольором; нижнє число світиться, потім верхнє | «Ось смужка. Її поділено на однакові частини, їх п’ять. Зафарбовано одну п’яту.» |
| `second` | під нею друга смужка, два помаранчевих шматочки; верхнє число другого дробу світиться | «Додамо ще дві п’ятих: ось друга смужка.» |
| `cut` | обидві смужки різаються дрібніше: шматочки розпадаються на менші (для `1/2 + 1/3`: шість частин) | «Частини різного розміру не скласти. Поріжемо обидві смужки на дрібніші однакові частини: тепер їх шість. Одна друга це три шостих, а одна третя це дві шостих.» |
| `move` | помаранчеві шматочки **пливуть вгору** на вільні місця першої смужки, друга смужка зникає | «Переносимо зафарбовані шматочки на першу смужку, до тих, що вже зафарбовані.» |
| `total` | підпис смужки стає `3/5`, внизу по одному з’являється `1/5 + 2/5 = 3/5`; в кінці світиться відповідь | «Разом три п’ятих. Верхні числа додаємо: один плюс два дорівнює три. А нижнє те саме, бо частини однакові.» |

Віднімання працює так само, тільки на кадрі `move` шматочки другої смужки **лягають на останні зафарбовані** шматочки першої, і на `total` вони гаснуть (штрихування).
Фраза: «Ці шматочки переносимо на першу смужку: вони гаснуть», потім «Виходить три п’ятих. Верхні числа віднімаємо: чотири мінус один дорівнює три…».

**Озвучка.** Дріб на екрані пишеться цифрами (`3/5`), а голос читає його словами у правильному відмінку і роді; числа теж словами:

| | Написано | Каже голос |
| --- | --- | --- |
| uk | `Зафарбовано 1/5` · `Додамо ще 2/5` · `Разом 3/5` | «Зафарбовано **одну** п’яту» · «Додамо ще **дві п’ятих**» · «Разом **три п’ятих**» |
| en | `Coloured in: 1/5` · `Altogether 3/5` | «Coloured in: one fifth» · «Altogether three fifths» |
| pl | `Zamalowano 1/5` · `Dodajmy jeszcze 2/5` · `Razem 3/5` | «Zamalowano **jedną piątą**» · «Dodajmy jeszcze **dwie piąte**» · «Razem **trzy piąte**» |

Раніше в українській це читалося «1 з 5» (за `Language.fraction`). Для підказки є нова `fractionWords` (`core/language/uk/math.ts`); решту гри я не чіпав.
Кожен крок чекає, поки голос закінчить фразу, тоді йде наступний (так працює програвач підказок). Усередині фрази кадр не міняється: світіння чисел і поява рівності йдуть за таймером, налаштованим під типову довжину фрази.

**Чого я не перевіряв.** Картинку в браузері я не бачив: перевірено типи, 111 тестів, `check:content` (188 594 завдання) і збірку. Те, що шматочки плавно їдуть, випливає з коду (позиція — `transform` від рядка й колонки),
але очима це треба подивитися. Час світіння й появи рівності підібраний на око під фрази (світіння нижнього числа ~1,6 с, рівність з ~2,6 с): якщо голос іншою мовою читає повільніше чи швидше, може розійтися на частку секунди.

**Для `×` і `÷`** такої сцени ще немає (див. таблицю вище): площа й «скільки вміститься» ще треба зробити за тим самим принципом, що шматочки мають сталі імена й їдуть на місце.

##### Хибні відповіді («пастки»), дев’ять карток

Беремо готовий `arithmetic/options.ts`: пастки для дробів уже є (додали знаменники, чисельник без знаменника, перевернутий дріб, відповідь ±1 частина, мінус загубили).
Додаємо вимоги цієї гри: картки не дорівнюють правильній (`4/8` поряд із `1/2` не стоїть), у етапах 3–6 жодна хибна картка не від’ємна, дробів із знаменником більше 30 немає.

#### 8. Вступи, назва, опис картки (три мови)

Вступ показується тоді, коли шлях доходить до нового виду завдань.

| Рівень | uk | en | pl |
| --- | --- | --- | --- |
| 1 | Піцу розрізали на однакові шматочки. Скільки з них зафарбовано? | The pizza is cut into equal slices. How many of them are coloured? | Pizzę pokrojono na równe kawałki. Ile z nich jest zamalowanych? |
| 11 | Тепер навпаки: дріб уже відомий, а малюнок треба знайти. | Now the other way round: you know the fraction, and you find the picture. | Teraz na odwrót: ułamek już znasz, a obrazek musisz znaleźć. |
| 17 | Тепер фарбуємо: торкайся шматочків, і вони стають кольоровими. | Now we colour: tap the slices and they turn coloured. | Teraz kolorujemy: dotykaj kawałków, a się zamalują. |
| 23 | Шматочки одного розміру можна додавати: нижнє число лишається, верхні складаємо. | Slices of the same size can be added: the bottom number stays, the top numbers add up. | Kawałki tej samej wielkości można dodawać: dolna liczba zostaje, górne dodajemy. |
| 29 | Забираємо шматочки: нижнє число те саме, верхні віднімаємо. | Taking slices away: the bottom number stays, we subtract the top ones. | Zabieramy kawałki: dolna liczba zostaje, górne odejmujemy. |
| 35 | Дріб від дробу: множимо верхні числа між собою й нижні між собою. | A fraction of a fraction: multiply the tops together and the bottoms together. | Ułamek z ułamka: mnożymy górne liczby przez siebie i dolne przez siebie. |
| 41 | Скільки менших шматочків вміститься в більшому? Це ділення. | How many small pieces fit into a bigger one? That is division. | Ile mniejszych kawałków zmieści się w większym? To dzielenie. |
| 45 | Ділимо на дріб: перевертаємо його й множимо. | To divide by a fraction, flip it over and multiply. | Dzielimy przez ułamek: odwracamy go i mnożymy. |
| 47 | Тепер у прикладі більше двох дробів. Рахуй по черзі, зліва направо. | Now there are more than two fractions. Work one step at a time, left to right. | Teraz w przykładzie jest więcej niż dwa ułamki. Licz po kolei, od lewej do prawej. |
| 57 | Дужки кажуть: спочатку це. | Brackets say: this part goes first. | Nawiasy mówią: najpierw to. |
| 65 | Шматочки різного розміру спершу ріжемо так, щоб вони стали однакові. | Slices of different sizes are first cut so that they become the same. | Kawałki różnej wielkości najpierw kroimy tak, żeby stały się równe. |
| 87 | Ціле число теж можна записати дробом: 2 це 2/1. | A whole number can be written as a fraction too: 2 is 2/1. | Liczbę całkowitą też można zapisać ułamkiem: 2 to 2/1. |
| 93 | Ціле і дріб разом це мішане число: цілі піци та ще шматочок. | A whole number and a fraction together make a mixed number: whole pizzas and a slice. | Liczba całkowita i ułamek razem to liczba mieszana: całe pizze i jeszcze kawałek. |
| 105 | Дроби теж бувають від’ємними: це шматочки нижче нуля. | Fractions can be negative too: they are pieces below zero. | Ułamki też bywają ujemne: to kawałki poniżej zera. |
| 113 | Множимо й ділимо з мінусом: два мінуси дають плюс. | Multiplying and dividing with a minus: two minuses make a plus. | Mnożymy i dzielimy z minusem: dwa minusy dają plus. |

**Опис картки в хабі** (замість «Шукаємо частинку смаколика»):

| uk | en | pl |
| --- | --- | --- |
| Від шматочка піци до дробів нижче нуля: читай, фарбуй, додавай, віднімай, множ і діль | From a slice of pizza to fractions below zero: read, colour, add, subtract, multiply and divide | Od kawałka pizzy do ułamków poniżej zera: czytaj, koloruj, dodawaj, odejmuj, mnóż i dziel |

**Формулювання завдань етапу 2:** «Знайди малюнок, де зафарбовано {дріб}.» / «Find the picture where {fraction} is coloured.» / «Znajdź obrazek, na którym zamalowano {fraction}.» і
«Зафарбуй {дріб} на малюнку.» / «Colour {fraction} in the picture.» / «Zamaluj {fraction} na obrazku.» Дріб голос читає словами (`Language.fraction`): «три з восьми», «three eighths», «trzy ósme».
Формулювання сум (етапи 3–7) беремо з готових `arithmetic` (`T.prompt`).

#### 9. Що треба змінити в коді (за моїм читанням коду; перевірити при впровадженні)

1. **Гра на паку.** `generators/fractions.ts` лишається для етапів 1–2 (генерує сам, але за планом рівнів вище). Етапи 3–7 беруть завдання з пака `content/fractions.ts` у формі
   `PackArithmetic` (`{ cat, new: ['1/5 + 2/5|3/5', …], side: […] }`), як `mixed`. Щоб це запрацювало, `generators/arithmetic.ts` має навчитися грі `fractions` (зараз `PACKS = add|sub|mul|div|mixed`),
   а `tasks.ts` — вибирати між двома генераторами за кроком. Дії `fractionOps.ts` власної арифметики там не потрібні: `arithmetic/number.ts` уже вміє дроби, мішані й від’ємні числа.
   Власну арифметику старої гри видаляємо разом із нею (п. 9).
2. **Картка з піцею.** `Card` не вміє малювати піцю (є `glyphs`, `shape`, `clock`…). Додаємо `Card.pie`, її малює `CardFace` через наявний `PieFood`. Потрібно для етапу 2, рівні 11–16.
3. **Нова дошка `UI_PIE_PAINT`.** Нове значення `Mechanics`, макет (тап по сектору, «Готово»), перевірка в `templates/validate.ts`, підказка про спосіб у `common.json` трьох мов, назва в адмінці, фраза в `catalog.mechanics`.
   За `game-implementation` нова механіка робиться лише після вашого «так».
   `GridArea` не годиться: він про прямокутні клітинки, вимагає зв’язності й не знає «`n` з `d`» (прочитано в `GridAreaLayout.tsx`).
4. **Сцени підказок:** нова `area` (множення), `÷` для смужок, перевірка нових сцен у `tests/content.check.mjs` (`case 'strips'` там уже є). Ліфту треба підписи мішаних чисел для від’ємних мішаних (рівні 115–120).
5. **Кількість рівнів:** `steps: 120`, `fractionDenomMax` лишається лише для етапів 1–2; `rewardForStep` перевірити на довгому шляху (зараз розрахунок під 10 кроків).
6. **Вступи** (`getIntro`): зараз для `fractions` один фіксований текст `T.intro.fractions`; потрібна функція за кроком, як `fractionOpsIntro`.
7. **Прогрес.** Ключ прогресу `math:fractions` лишається. Дитина, що пройшла всі 10 рівнів, стоїть на кроці 10: вона піде далі на 11. Вміст рівнів 1–10 за змістом той самий, тож усе чесно.
   Інше питання: **ключі-нагороди** (`keySteps`) залежать від довжини шляху, тож розкладаться по-новому. Як це чіпає вже зароблене, я не перевіряв.
8. **Сайт і каталог:** `npm run catalog`, тексти сайту «Гра має десять сходинок» (uk/en/pl) і число ігор оновити, `catalog.test.mjs` буде червоним до цього.
9. **Видалення старої гри «Дроби: дії» (`fraction_ops`).** Рішення прийнято: стару реалізацію видаляємо, бо нова гра повністю її перекриває (етапи 3–5). Що саме (за пошуком по коду, `game`):
   - `games/math/config.ts`: картка `MATH_SUB.fractionOps`, імпорт `fractionOpsIntro` і гілка в `getIntro`.
   - `games/math/ids.ts`: запис `fractionOps`. `games/math/tasks.ts`: імпорт і `case MATH_SUB.fractionOps`.
   - `games/math/generators/fractionOps.ts`: видалити `generateFractionOps`, `draw`, `distractors`, `fractionOpsTier`, `fractionOpsIntro`, власні `reduce`/`apply`/`gcd`.
     **Лишити `helpFor`** (разом із `Sum`, `lcm`, `same`): його викликає `generators/arithmetic.ts` (`stripsHelp`), на ньому стоїть уся підказка зі смужками. Перенести в новий файл `generators/stripsHelp.ts` і поправити імпорт.
   - Граматики (`types.ts`, `uk.ts`, `en.ts`, `pl.ts`) і `locales/*/games/math.json`: у блоці `fractionOps` видалити `intro` (тип `FractionOpsTier` зникне з `types.ts`) і `prompt`; решта (`bar*`) живе далі, бо це слова підказки зі смужками.
     Нові вступи (§8) і формулювання сум беруться з нових місць, а не з цього блоку.
   - Картка гри в словниках мов. **Пастка:** в українському `math.json` картки йдуть за номером (`J.CARDS[6]` це «Дроби: дії», `J.CARDS[7…13]` йдуть за нею), тому після видалення номери наступних карток у `config.ts` треба зсунути, інакше гра отримає чужу назву. В `en`/`pl` картки за ключем, там просто видалити запис.
   - `npm run catalog`, числа ігор у словниках сайту (-1) і Додаток А skill-ів оновляться самі. Окремих тестів на `fractionOps.ts` у `tests/` немає, `check:content` вирішить решту.
   - **Прогрес дітей.** У профілях лишиться ключ `math:fraction_ops` без гри. Чи спокійно це переносять хаб, «Мій світ» і ключі-нагороди, я не перевіряв: це треба прогнати до видалення. Нагороди, вже зароблені в цій грі, можуть зникнути, тож видаляти в одному релізі з новою грою, а не раніше.

#### 10. Що вирішити вам

1. ~~Що робити з «Дроби: дії» (`fraction_ops`, 20 рівнів)~~ **Вирішено: видаляємо стару реалізацію.** Нова гра повністю її перекриває (етапи 3–5); що саме видалити — §9, п. 9.
   Групи C у великих іграх арифметики (рівні 126–170 у «Додаванні») не чіпаю.
2. **Варіант Б для етапу 1:** з рівня 6 міняти фігуру: шоколадка-смужка (6–7), набір предметів «3 яблука з 5» (8–10). Це 28 дробів × 3 фігури = ~84 різних завдань замість 28, але потрібні два нові види `stimulus` (`bar`, `set`).
   Це змінює «як зараз», тож без вашого слова не роблю.
3. **Скорочення відповіді.** Гра завжди показує скорочену відповідь (`4/8` стає `1/2`), тому в етапі 3 приклади підібрані так, щоб скорочувати було не треба, а скорочення вчимо окремими рівнями (28, 32–34, 38). Якщо хочете, щоб `3/8 + 1/8 = 4/8` лишалося на своєму знаменнику (як було в старій `fraction_ops`), це зміна в `number.ts`/пастках.
4. **Довжина шляху: 120 рівнів.** Це в 12 разів більше, ніж зараз. Етапи 4 (18), 5 (22) і 6 (18) найпоступливіші до скорочення, якщо забагато.
5. **Підказки шаблонами** замість трьох окремих текстів на кожну суму (§6).
6. **Нова дошка `PIE_PAINT`** (§9, п. 3): можемо почати без неї: етапи 1, 3–7 і малюнки-на-вибір (11–16) готові раніше, зафарбовування (17–22) додамо окремим кроком.

#### 11. Що перевірить тест

- кожна сума: відповідь, порахована з тексту прикладу точними дробами, збігається з відповіддю в паку (скрипт робить це вже зараз для таблиці вище);
- рівно одна правильна картка серед дев’яти; усі хибні різні й не дорівнюють правильній за значенням;
- у етапах 3–6 жодна відповідь і жоден проміжний крок не від’ємний (лише в етапі 7), хибні картки теж;
- знаменник не більше 13 в блоках з однаковим знаменником, не більше 30 у відповідях з мішаними числами;
- рівень збирається з 5 нових і 5 бічних, бічні лише з `side` рівнів `step − 5 … step − 1`, по одному з кожного; `key` не повторюється;
- сходинки підказок різні, остання світить лише правильну картку; нові сцени проходять `check:content`;
- в `en` і `pl` немає кирилиці; жодного «неправильно»; `npm test`, `npm run check:content`, `npm run build`, `npm run catalog`.

#### 12. Порядок робіт

1. Ви читаєте цей план і відповідаєте на §10 (особливо п. 2, 3 і 6; п. 1 вже вирішено).
2. Я пишу `build/` (генератор пака етапів 3–7, перевірка) і тексти підказок та вступів у трьох мовах; ви дивитеся приклади.
3. Код: пак + генератор етапів 3–7 → картка з піцею (етап 2, вибір) → нова сцена `area`/`÷` → `PIE_PAINT` → вступи, сайт, каталог, тести.

#### Як це перегенерувати

```bash
cd docs/games/not_implemented/смачні_дроби/build
node pack.mjs                          # збирає й перевіряє пак, друкує бали рівнів (нічого не пише)
node pack.mjs --write-doc ../README.md # вписує таблицю рівнів 23–120 у цей файл
node pack.mjs --import                 # пише ../pack/fractions.json і game/src/games/math/content/fractions.ts
```
Той самий скрипт завжди дає той самий пак (генератор з фіксованим зерном). Рецепти рівнів — масив `SPECS` на початку `pack.mjs`.

#### Розмова з дитиною

Що батьки бачать у п'ятничному листі після тижня цієї гри: на кожен блок із 5 рівнів — 5 наборів по 5 речень (що вивчив/вивчила, два запитання, що зробити разом, тема) трьома мовами, зі справжніми завданнями блоку. Джерело — `talk.ts` галактики в `game/src/games/`, згенерований опис — [`math:fractions`](../../talk/math-fractions.md). Змінювати там і запускати `npm run talk` у `game/`.


## 📄 docs/games/implemented/числовий_лабіринт/math_number_maze.md

> Пакет завдань: тут лише паспорт гри. Усі завдання — у `docs/games/implemented/числовий_лабіринт/math_number_maze.md`.

### 🧭 Числовий Лабіринт — паспорт і план рівнів

> Паспорт і план рівнів (реалізовано: `game/src/games/math/generators/maze.ts`, дошка `NumberMazeLayout`). Лабіринти генерує код (маршрут, глухі кути, числа) за
> правилами блоків нижче; перевірка (`check:content`) — що кожна клітинка маршруту справді підходить під правило,
> а кожна стіна — ні. Сестринська гра з тими самими правилами, але без сітки — «Зоряна Стежка» (`../зоряна_стежка/math_star_path.md`).

- місце: extend + rewrite (наявні 16 рівнів — перший блок 200-рівневого шляху; `id`, `gameId`, `publishDate` лишаються)
- галактика: math
- гра: maze
- gameId: math_number_maze, вік: 6–10, зірочки: 2–3 (було 3)
- progression: path, рівнів (steps): **200** (було 16), tasksPerLevel: 5 (один лабіринт — довге завдання; 3 нові + 2 повторення, кожне з іншого з п’яти попередніх рівнів — `ПРАВИЛА_ІГОР.md`, правило 1)
- механіка: UI_NUMBER_MAZE, розширена (клітинки з прикладами й дробами, правило як дані, нові пояснення), hasText: true
- мови: uk, en, pl (основна — uk)
- зображення: ні
- підказки: драбина з 3 сходинок — **перші дві показують і розповідають, як правильно; блимає лише третя**; пояснення після невлучного кроку — на самому числі, як зараз для ділення, і нові — для кожного правила
- факти: ні

#### Картка гри

| | uk | en | pl |
| --- | --- | --- | --- |
| blurb | Біжи лабіринтом по правильних числах: кратні, приклади, рівні дроби, прості числа | Run the maze on the right numbers: multiples, problems, equal fractions, primes | Labirynt właściwych liczb: wielokrotności, przykłady, ułamki, liczby pierwsze |
| intro | Від старту до фінішу веде лише одна стежка. Ступай тільки на клітинки, що підходять під правило. | Only one path leads from start to finish. Step only on the cells that fit the rule. | Od startu do mety prowadzi tylko jedna ścieżka. Stawaj tylko na kratkach, które pasują do reguły. |

#### Правила (що в клітинках і по чому ступати)

| Правило | Приклад | Пояснення після невлучного кроку (на тому самому числі) |
| --- | --- | --- |
| `multiple` — кратні k | «Ступай на числа, що діляться на 4» | **є вже**: остання цифра (2, 5, 10), сума цифр (3, 9), навпіл двічі (4, 8), два правила (6), купки (7) |
| `table` — таблиця по порядку | 4, 8, 12, 16 … | стрічка таблиці: де стоїть наступне число |
| `even` / `odd` | «Ступай на непарні» | остання цифра і пари кубиків: «27 — тринадцять пар і ще один» |
| `range` — між двома числами | «Числа від 40 до 60» | числова пряма, межі позначено, число стає на своє місце |
| `equals` — приклади з відповіддю N | `3 × 4`, `20 − 8`, `7 + 5` → «дорівнюють 12» | приклад розв’язується під дошкою: «20 − 9 = 11, а треба 12» (з картинкою роботи, як в «Усному рахунку») |
| `fraction` — дроби, рівні 1/2, 1/3, 3/4, 0,5 | `2/4`, `3/6`, `4/10` | пиріг: дріб розрізаний і зафарбований поряд із 1/2; скорочення «3/6 → 1/2» |
| `both` — кратні двом числам одразу | «ділиться і на 2, і на 3» | обидва пояснення по черзі, ✓ / ✗ біля кожного |
| `negative` — від’ємні | кратні з мінусом, «менші за нуль» | ліфт (як в арифметиці) |
| `square` — квадрати чисел | 1, 4, 9, 16, 25 … | квадрат із кубиків: 4 × 4 = 16 |
| `prime` — прості числа | 2, 3, 5, 7, 11 … | число розкладається на купки: «15 = 3 купки по 5 — не просте» |

#### Блоки (200 рівнів)

| Блок | Рівні | Правило | Дошка |
| --- | --- | --- | --- |
| A. Кратні — як зараз, довше | 1–30 | `multiple` / `table`: 2, 5, 10, 3, 4, 6, 7, 8, 9 — кожне двічі, на більших дошках | 4×4 → 5×5 → 6×6; глухі кути з 13-го |
| B. Парні, непарні, між числами | 31–45 | `even`, `odd`, `range` (до 100 → до 1000) | 5×5 → 6×6 |
| C. Кратні більших чисел | 46–65 | `multiple` 11, 12, 15, 20, 25, 50, 100; числа до 1000 | 6×6, 2–3 глухі кути |
| D. Приклади з відповіддю | 66–100 | `equals`: + і − до 20 → до 100 → × і ÷ таблиці → змішані → дві дії → дужки | 5×5 → 6×6 |
| E. Рівні дроби | 101–120 | `fraction`: 1/2 → 1/3 → 1/4 → 3/4 → 0,5 поряд із 1/2 → 0,25 і 1/4 | 5×5 → 6×6 |
| F. Два правила разом | 121–140 | `both`: на 2 і 3, на 2 і 5, на 3 і 4, на 4 і 6; «на 3, але не на 2» | 6×6, 3 глухі кути |
| G. Від’ємні | 141–155 | `multiple` з мінусом, `range` від −50 до 50, `equals` із від’ємними відповідями | 6×6 |
| H. Квадрати й прості | 156–175 | `square` до 100, `prime` до 50 → до 100 | 6×6 |
| I. Усе разом | 176–200 | кожен лабіринт — інше правило з A–H, найбільші числа, найбільше глухих кутів | 6×6, 3–4 глухі кути |

Перший рівень нового правила — маленька дошка й маршрут без глухих кутів; далі дошка росте, числа важчають, стіни схожіші на правильні (для `multiple` 4 — стіни кратні 2, але не 4).

#### Підказки — драбина з трьох

Перша сходинка — після двох невлучних кроків (на повторі — після одного), далі +1 з кожним невлучним кроком. **Блимає лише третя.**

| № | Що показує дошка | Що розповідає (приклад для `equals` 12 і `multiple` 4) |
| --- | --- | --- |
| 1 · правило | над дошкою відкривається картка правила зі зразком: для кратних — стрічка таблиці «4, 8, 12, 16…»; для прикладів — «3 × 4 = 12 ✓»; для дробів — пиріг 1/2 і пиріг 2/4 поряд | «Числа, що діляться на 4: 4, 8, 12, 16 — кожне на 4 більше.» / «Шукай приклади, у яких виходить 12, — наприклад, 3 × 4.» |
| 2 · спосіб | під кожною сусідньою клітинкою з’являється перевірка: «36: 3 + 6 = 9 ✓», «20 − 9 = 11 ✗», «2/4 = 1/2 ✓» — дитина бачить, чому одна підходить, а інші ні | «Перевір кожну клітинку поруч: порахуй приклад і порівняй з 12.» |
| 3 · майже відповідь | блимає одна наступна клітинка (як зараз); далі драбина стоїть, доки дитина не схибить ще двічі | «Ось наступний крок.» |

Після невлучного кроку дошка, як і зараз, пояснює саме це число — правилом його блоку (таблиця вище).

#### Механіка — що доробити

1. **Клітинка з прикладом чи дробом** (`labels?: Glyph[][]` поряд із `cells`): дріб — у стовпчик, приклад — дрібнішим шрифтом, клітинка ≥ 56 px.
2. **Правило як дані** (`rule: { kind, k?, n?, from?, to?, fraction? }` замість одного `divisor`; `divisor` лишається для `multiple`) — для перевірки й пояснень.
3. **Картка правила над дошкою** (сходинка 1) і **перевірки під сусідами** (сходинка 2) — малюються з даних правила.
4. **Пояснення після кроку для кожного правила:** наявна сцена `divisible` + нові: `rows` (приклад), `pie` (дріб), числова пряма (`range`), ліфт (від’ємні), квадрат із кубиків (`square`), купки (`prime`).

#### Математика

L = 200, нових на рівень 3 (рівень — 5 лабіринтів) → U₀ = 600 лабіринтів; генеруються, тож запас не обмежений (на кожен рівень — сотні різних маршрутів і наборів чисел). Підказок — із шаблонів по правилах (≈ 40 фраз × 3 мови). Фактів — 0.

#### Що змінилося під час реалізації

- Драбина рахується за невлучними кроками відтоді, як дитина востаннє зрушила: 1-й — пояснення саме цієї клітинки, 2-й — картка правила (і голос), 3-й — перевірки біля сусідніх клітинок (рядок під дошкою зі стрілками напрямку), 4-й — підсвічена наступна клітинка; далі — знову пояснення.
- Для правил, які наявне пояснення ділення не охоплює, кожна стіна має своє пояснення: рядок перевірки на картинці (`rows`) і речення «чому ні».


## 📄 docs/games/implemented/читайко/README.md

### 🎙️ Читайко — як працює

> Реалізовано: генератор `game/src/games/language/reading.ts`, картка — `language/config.ts` (`readingCard`), дошка — `components/templates/VoiceReadLayout.tsx` + `VoiceRead.module.css`, запис голосу — `core/audio/voiceRecorder.ts`, API — `api/…/web/SpeechController.java`, оцінка — `core/Reading.java`, розпізнавання — `core/Stt.java`. Тексти: зміст пакета — `locales/app/<uk|pl>/games/language.json` → `reading.content`; картка й вступи — `reading` у трьох мовах; кнопки й вікно для батьків — `common.json` → `voiceRead`. Технічно: `docs/architecture/speech-reading.md`.

- галактика: language · ігри: `reading` (український пакет, gameId `language_uk_reading`) і `pl_reading` (польський, `language_pl_reading`)
- механіка: UI_VOICE_READ · мова: лише мова пакета (`langs: [uk]` / `[pl]`) — те, що читається, умова, підказка й голос однією мовою · зірочки 1–3
- прогрес: path, **140 кроків** (7 етапів × 20), рівень — 8 завдань (4 нових + 4 на повторення); перший крок етапу відкриває 4 одиниці, решта розподілені по етапу
- фактів після правильної відповіді немає — ритм читання не переривається

#### Етапи

| Кроки | Що читає дитина | Приклади (uk) | Як показано |
|---|---|---|---|
| 1–20 | букви (32) | А, О, М, С, Р… | одна велика літера |
| 21–40 | звуки й буквосполучення (20) | ДЖ, ДЗ, ЦЬ, ЙО… | буквосполучення |
| 41–60 | склади (44) | МА, СО, КІТ, ЛІС | склад |
| 61–80 | слова з 2 складів (24) | МА-МА, РИ-БА, КА-ВУН | до 70-го — через рисочку, далі разом |
| 81–100 | слова з 3 складів (20) | МА-ШИ-НА, МО-ЛО-КО | так само |
| 101–120 | слова з 4 складів (20) | ЧЕ-РЕ-ПА-ХА, ВЕ-ЛО-СИ-ПЕД | так само |
| 121–140 | речення (20) | «Кіт спить на теплому килимку.» | речення |

Польський пакет — те саме своїми літерами, звуками (SZ, CZ, RZ, CH, DZ…), складами, словами й реченнями.

#### Як грається

1. Дитина тисне «🎙️ Читати» і читає вголос. Під кнопкою — звукова хвиля.
2. Запис зупиняється сам через 1,5 с тиші після мовлення (або через 8 с), чи кнопкою «✅ Готово».
3. Сервер розпізнає (Google Speech-to-Text з підказкою очікуваного тексту) і оцінює:
   - **прочитано** — усе зеленим, «Чудово!», одразу наступне завдання;
   - **не зовсім** — правильні склади/слова зеленим, інші в бурштиновій рамці; «Майже вийшло! Початок звучить чудово, але замість «ТО» має бути «КО». Спробуй ще раз!» (для речення — «Прочитай ще раз слово «п’є».»). Це помилка для рушія (повтор, підказка), але без слова «неправильно»;
   - **не почуто** — «Мікрофон тебе не розчув. Піднеси телефон трохи ближче і прочитай ще раз!» — не помилка.
   Букву можна вимовити і назвою («ем»), і звуком («м»). У довгому слові (від 5 літер) прощається одна голосна, почута як інша (хиба розпізнавання); інша приголосна — помилка.
4. Підказка (після двох помилок) — лише початок: звук букви («Ця буква звучить так: р-р-р, як гарчить тигр»), перший звук складу, перший склад(и) слова, перше слово речення; цей початок підсвічується жовтим.

#### Дозвіл на мікрофон

Без дозволу батьків кнопка — 🔒 і відкриває вікно «Поклич маму чи тата»: текст для дитини і, нижче, **неозвучена** інструкція для батьків (кабінет → «Дозволи й підказки» → «🎙️ Мікрофон: Дозволено»). Гри без акаунта немає (пробну гру вимкнено 2026-11-24). Сервер перевіряє дозвіл сам.

#### Тест-кейси

`docs/test-cases/games/language_reading.md`

#### Розмова з дитиною

Що батьки бачать у п'ятничному листі після тижня цієї гри: на кожен блок із 5 рівнів — 5 наборів по 5 речень (що вивчив/вивчила, два запитання, що зробити разом, тема) трьома мовами, зі справжніми завданнями блоку. Джерело — `talk.ts` галактики в `game/src/games/`, згенерований опис — [`language:reading`](../../talk/language-reading.md), [`language:pl_reading`](../../talk/language-pl_reading.md). Змінювати там і запускати `npm run talk` у `game/`.


# Бізнес-специфікації (Gherkin)


## 📄 docs/specs/README.md

### docs/specs — виконувані бізнес-специфікації

`features/*.feature` — вимоги бізнесу мовою Gherkin (українською), **єдине джерело правди про поведінку**, яку перевіряють машини. Пишуться й погоджуються власником **до** коду; потім ті самі файли виконують:

- `@api` — Cucumber проти справжнього API й PostgreSQL (`api/…/bdd/BddTest`, у кожному `mvn test`);
- `@ui` — Playwright-BDD у браузері: гра + справжній API (`npm run e2e -w @pulsar/game`);
- `@stripe` — разом з `@api` чи `@ui`: сценарій оплати, іде проти пісочниці Stripe і пропускається без її ключа (`docs/testing/business-specs-and-code.md`).
- `@wip` — сценарій погоджено, а кроків ще немає: не виконується (`@ui and not @wip`). Що його тим часом перевіряє — у шапці файлу.

Як усе влаштовано — `docs/testing/business-specs-and-code.md`.

#### Як писати

```gherkin
# language: uk
Функціонал: <що вміє система, одним рядком>
  Як <хто>
  Я хочу <що>
  Щоб <навіщо — цінність>

  Rule: <бізнес-правило: формула, ліміт, обмеження>

    @api
    Сценарій: <один випадок мовою бізнесу>
      Припустимо <стан світу>
      Коли <дія людини>
      Тоді <що вона отримує>

    @api @ui
    Структура сценарію: <випадок із граничними значеннями>
      …
      Приклади:
        | значення | результат |
```

- Без технічних деталей: ні SQL, ні JSON, ні CSS-селекторів, ні HTTP-кодів, ні назв класів.
- Граничні значення — завжди таблицею `Приклади`.
- Кожен сценарій — з тегом рівня (`@api`, `@ui` або обома). Сценарій без тегу ніхто не виконає.
- Правила вмісту Pulsar Kids діють і тут: без програшу, тиску чи «неправильно» для дитини (`CLAUDE.md` → «Content rules»).
- Одна фіча — один файл; ігри — `features/games/<гра>.feature`.

#### Файли

| Файл | Що | Рівні |
|---|---|---|
| `features/promo-codes.feature` | Промокоди партнерів — промокоди Stripe: регістр, ліміт використань рахує Stripe, вимкнений і невідомий код, банер на сторінці входу | `@api @stripe` ×6, `@ui @stripe` ×2, `@ui` ×1 |
| `features/first-child-wizard.feature` | Майстер профілю дитини: шторка з трьох кроків (ім'я·країна·стать → дата народження·герой → нікнейм·PIN) і «Готово» з запуском першої гри; коли відкривається сам, «Налаштувати пізніше», діп-лінки листів активації (`?openWizard=create-child`, `/play?…&autoLaunch=first-recommended`) | `@ui` ×18, `@api` ×1 |
| `features/activation-letters.feature` | Листи активації: 15 хв без дитини → майстер; 15 хв дитини без гри → перша гра; раз на акаунт, тихі години, згода | `@api @wip` ×8 (правила — JUnit `ActivationRulesTest`) |
| `features/founders.feature` | Засновники: акаунт до першого ввімкнення оплати отримує в Stripe Family безкоштовно; повторне ввімкнення не додає засновників; нова родина — за правилами плану | `@api @stripe` ×3 |
| `features/subscription-cancel.feature` | Скасування Family одразу з причиною в Stripe і без повернення за решту періоду; знижка, щоб залишитися (−25 % місяць / −20 % рік), лише раз на підписку | `@api @stripe` ×3 |
| `features/showcase-offers.feature` | Вітрина й акції: тема Classic / Black Friday, стрічка «Знижки до N %» (авто чи свій відсоток 1–99), офер кожного періоду Family (вимкнено / звичайний / Black Friday — купони Stripe), бейдж року −46 % (UA −45 %), розклад акцій за київським часом без перетинів, Basic завжди | `@api @stripe` ×6, `@api` ×6, `@ui @stripe @wip` ×3 |
| `features/child-pin.feature` | PIN дитини: хеш, зміна й прибирання, вхід лише з кодом, пауза після п'яти спроб, сесія дитини бачить і зберігає лише своє | `@api` ×13 |
| `features/inactive-accounts.feature` | Неактивні акаунти: лист за 30 днів, видалення після 24 місяців | `@api` ×10 |
| `features/legal-notices.feature` | Повідомлення про зміни умов і політики: лист, смуга в кабінеті, журнал | `@api` ×11, `@ui @wip` ×1 |
| `features/one-game-session.feature` | Одна гра дитини за раз: другий пристрій чи друга вкладка не відкриває гру, тиша 1 хвилину звільняє гру, «Вийти на всіх пристроях», кабінет не змінює гру дитини, крім кроків, які батьки переставили самі | `@api` ×10 (одна — таблиця з 4 випадків), `@ui @wip` ×2 |
| `features/trial-after-signup.feature` | Пробна гра лише після реєстрації: адреса `/try` веде на реєстрацію батьків зі збереженим джерелом; обрана гра чекає в кабінеті | `@ui` ×3 |
| `features/engagement-letters.feature` | Програма залучення: п'ять листів у двох варіантах, згода за країною, особисті коди на рік і місяць, ціна в ЄС, опитування в листі, керування власника, таймлайн | `@api`, `@api @stripe`, `@ui @wip` |
| `features/discover-programme.feature` | Програма DISCOVER: родинам, чиї діти грають (за останні 2 дні), раз на 10 днів лист про те, чого родина ще не пробувала, далі загальні; окремо від інших листів (не під час залучення, не в п’ятницю, 2 дні від іншого листа, ≤ 2 на тиждень); примітка про план; без повторів із RETURN_PROGRAM; вимикач | `@api`, `@ui @wip` |
| `features/info-programmes.feature` | Інформаційні листи START_PROGRAM (кожні 3 дні без гри, поки діти грали менше ніж у 3 дні) і RETURN_PROGRAM (кожні 5 днів без гри): випадковий ненадісланий лист, вечір 17:00–21:00, година від листів залучення, хто не отримує | `@api` ×29 |
| `features/admin-mailings.feature` | Пошта в адмінці: фільтри, сторінки, розсилки | `@api`, `@ui @wip` |
| `features/four-plans.feature` | Чотири плани: Безкоштовний, Базовий, Сімейний, Максимальний; скасування, зміна плану власником | `@api @stripe` / `@wip` |
| `features/plans-configurator.feature` | Конфігуратор планів в адмінці: ігри, фічі, видимість — у нашій базі | `@api @stripe` / `@wip` |
| `features/locked-games.feature` | Закрита гра без оплати в дитячому просторі; вечірній лист батькам | `@api @stripe` / `@wip` |
| `features/mistake-analytics.feature` | Перші й повторні помилки для батьків | `@api @stripe` / `@wip` |
| `features/games/history_250_upgrade.feature` | Історія: чотири ігри за країною дитини, контрольний рівень кожен 5-й, пазл у лотку й на полі, детективна валіза, перенесення прогресу старих ігор країн | `@ui @wip` ×10 (правила — `game/tests/checkpoints.test.ts`, `check:content`) |

Ручні тест-кейси (`docs/test-cases/`) лишаються для того, що ще не описано тут; переносяться в `.feature`, коли до відповідної фічі доходить робота.


## 📄 docs/specs/features/activation-letters.feature

### language: uk
### Листи активації (docs/archive/2026-12-10/[PK] SPEC_Child_Onboarding_Wizard_And_Activation_Emails_v1 (2).md, §3).
### Два листи сервера, кожен — раз на акаунт: NO_CHILD_REMINDER (15 хв без дитини) і CHILD_NO_FIRST_GAME
### (15 хв після першої дитини без гри). Правила — api/…/mail/core/Activation.java (JUnit ActivationRulesTest),
### прохід раз на хвилину — mail/service/letters/ActivationLetters.java. Шаблони — pulsar-kids-mail-templates
### (NO_CHILD_REMINDER-add-a-child, CHILD_NO_FIRST_GAME-start-playing). Кроки @api ще не написані — тому @wip.

Функціонал: Листи активації — додати дитину і почати першу гру
  Як команда Pulsar Kids
  Я хочу м'яко повернути батьків, які зупинилися на півдорозі
  Щоб кожна дитина дійшла до першої гри

  Rule: Лист №1 — через 15 хвилин без дитини

    @api @wip
    Сценарій: Акаунт без дитини, батьки пішли
      Припустимо підтверджений акаунт "act-nochild@example.com" створено 15 хвилин тому, дитини немає
      І в кабінеті нікого не було останні 5 хвилин
      І підписка «Поради й пропозиції» увімкнена
      Коли минає хвилина
      Тоді йде лист NO_CHILD_REMINDER з кнопкою на "/parents/parent?openWizard=create-child&utm_campaign=no_child_15m"

    @api @wip
    Сценарій: Батьки ще в кабінеті
      Припустимо акаунт створено 15 хвилин тому, дитини немає, а батьки були в кабінеті 2 хвилини тому
      Тоді лист NO_CHILD_REMINDER не йде, доки в кабінеті 5 хвилин нікого не буде

    @api @wip
    Сценарій: Дитину створили вчасно
      Припустимо акаунт створено 10 хвилин тому і в ньому з'явилась дитина
      Тоді лист NO_CHILD_REMINDER не йде ніколи

  Rule: Лист №2 — через 15 хвилин після першої дитини без гри

    @api @wip
    Сценарій: Дитина без гри
      Припустимо перша дитина "Марія" (нікнейм "maria_star") створена 15 хвилин тому і ще не грала
      Коли минає хвилина
      Тоді йде лист CHILD_NO_FIRST_GAME з ім'ям "Марія" і кнопкою на "/play?childId=<id>&autoLaunch=first-recommended&nick=maria_star"

    @api @wip
    Сценарій: Дитина почала грати
      Припустимо перша дитина створена 10 хвилин тому і вже грала
      Тоді лист CHILD_NO_FIRST_GAME не йде

  Rule: Загальні правила

    @api @wip
    Сценарій: Кожен лист — раз на акаунт
      Припустимо акаунт уже отримав NO_CHILD_REMINDER
      Тоді другий NO_CHILD_REMINDER не йде

    @api @wip
    Сценарій: Тихі години
      Припустимо родина в Києві, лист мав піти о 23:00
      Тоді він іде о 09:00 наступного ранку

    @api @wip
    Сценарій: Хто листів не отримує
      Тоді листів не отримують: непідтверджений (демо) акаунт, вимкнений акаунт, акаунт із вимкненими «Порадами й пропозиціями», акаунт без потрібної згоди за країною
      І акаунт, чий лист запізнився б більше ніж на два дні (старі акаунти в день запуску)


## 📄 docs/specs/features/ad-click-attribution.feature

### language: uk
### Реєстрація з реклами Meta зараховується рекламі, навіть коли пошту підтверджено в іншому браузері — задача
### «Атрибуція реєстрацій у Meta» плану «Pulsar Kids — воронка продажів: аудит і план»
### (https://claude.ai/artifact/XFxTKQYtU8e4cp5cby7RXV).
#
### Чому: реклама веде прямо на реєстрацію; ідентифікатор кліку (fbclid) гра тримає у браузері, де клікнули — зазвичай
### вбудований браузер Facebook чи Instagram. Посилання з листа «підтвердіть пошту» відкривається вже в Safari чи Chrome,
### де кліку немає, і Meta про акаунт не чує. 27–28.11: 48 кліків — 1 лід у звіті.
#
### Як: клік іде разом із реєстрацією в Auth0 (параметр `ext-fbc` → Action `scripts/auth0/actions/remember-ad-click.js`
### → `app_metadata` акаунта → claim ID-токена `https://pulsarkids.com/fbc` при кожному вході тижня). Гра, куди б батьки
### не увійшли, бере клік із токена, якщо свого немає, і далі все як було: згода — за країною (`game/src/core/app/adClick.ts`),
### у ЄС/ЄЕЗ/UK/CH — смуга «Дозволити» в кабінеті, подія — `POST /api/state/ad-consent` → `CompleteRegistration`.
### Сервер і база не змінюються. Через тиждень Action стирає клік з акаунта.
#
### @ui — Playwright-BDD; Auth0 у тестах вимкнено (вхід за поштою), тож шлях через Auth0 перевіряється вручну:
### docs/test-cases/parents/ad-click-attribution.md.

Функціонал: Реєстрація з реклами зараховується рекламі, де б батьки не підтвердили пошту
  Як власник Pulsar Kids
  Я хочу, щоб кожна реєстрація з реклами в Facebook та Instagram була видна в звіті Meta як лід
  Щоб Meta вчилася на справжніх реєстраціях, а я бачив, яка реклама їх дає

  Rule: Клік із реклами йде в Auth0 разом із реєстрацією

    @wip
    Сценарій: Реєстрація з реклами
      Припустимо батьки відкрили реєстрацію з реклами з "fbclid=AbC123"
      Коли гра відправляє їх на форму Auth0
      Тоді адреса Auth0 містить "ext-fbc" з цим кліком
      І Auth0 записує клік в акаунт до першого підтвердженого входу

    @wip
    Сценарій: Без реклами нічого не передається
      Коли батьки відкривають реєстрацію без "fbclid"
      Тоді адреса Auth0 не містить "ext-fbc"

    @wip
    Сценарій: Відмова від реклами важить більше за клік
      Припустимо на сайті батьки раніше відмовились від рекламних cookie
      Коли вони відкривають реєстрацію з реклами з "fbclid=AbC123"
      Тоді адреса Auth0 не містить "ext-fbc"

  Rule: Підтвердили пошту в іншому браузері — клік приходить з акаунта

    @wip
    Сценарій: Україна чи США — подія йде одразу
      Припустимо батьки зареєструвались з реклами у вбудованому браузері Facebook
      І підтвердили пошту, і кабінет відкрився в іншому браузері, з країни "UA"
      Тоді Meta отримує "CompleteRegistration" з цим кліком (fbc) і хешем пошти
      І в звіті Meta реєстрація зараховується рекламі

    @wip
    Сценарій: Польща — лише після згоди
      Припустимо батьки зареєструвались з реклами й підтвердили пошту в іншому браузері, з країни "PL"
      Тоді кабінет показує смугу згоди на рекламні cookie
      І Meta нічого не отримує, доки батьки не натиснуть «Дозволити»
      Коли батьки натискають «Дозволити»
      Тоді Meta отримує "CompleteRegistration" з цим кліком

    @wip
    Сценарій: Польща — відмова
      Припустимо батьки з "PL" прийшли з реклами й підтвердили пошту в іншому браузері
      Коли вони натискають «Ні» на смузі згоди
      Тоді Meta нічого не отримує, а клік забувається на цьому пристрої

    @wip
    Сценарій: Подія не подвоюється
      Припустимо Meta вже отримала реєстрацію цього акаунта
      Коли батьки входять ще раз протягом тижня, на іншому пристрої
      Тоді Meta отримує ту саму подію з тим самим event_id і рахує її один раз

  Rule: Клік живе в акаунті не довше тижня

    @wip
    Сценарій: Клік старший за тиждень
      Припустимо клік в акаунті Auth0 старший за 7 днів
      Коли батьки входять
      Тоді ID-токен кліку не містить, а Auth0 стирає його з акаунта

  # З 2026-12-06 реклама веде на головну сайту (`pulsarkids.com/<мова>/`), а не на форму реєстрації: батьки самі
  # обирають демо за поштою або реєстрацію. Клік сайт тримає в тому самому `pulsar-ad-click-v1` (сайт і гра — одне
  # походження), кабінет демо-акаунта передає його (`AdConsentBar` → `POST /api/state/ad-consent`). Сервер не змінюється.
  Rule: Демо за поштою з реклами — теж лід

    @wip
    Сценарій: Україна чи США — демо з реклами одразу йде в Meta
      Припустимо батьки з країни "UA" прийшли з реклами на головну сайту з fbclid
      Коли вони вводять пошту у вікні демо і кабінет відкривається
      Тоді Meta отримує "CompleteRegistration" з цим кліком (fbc) і хешем пошти

    @wip
    Сценарій: Польща — демо з реклами лише після згоди
      Припустимо батьки з країни "PL" прийшли з реклами на головну сайту з fbclid і не відповіли на картку cookie
      Коли вони починають демо за поштою
      Тоді кабінет показує смугу згоди на рекламні cookie
      І Meta отримує "CompleteRegistration" лише після «Дозволити»

    @wip
    Сценарій: Згоду дали на сайті — смуги в кабінеті немає
      Припустимо батьки з "PL" прийшли з реклами й натиснули «Прийняти» на картці cookie сайту
      Коли вони починають демо за поштою
      Тоді Meta одразу отримує "CompleteRegistration" з цим кліком, без питання в кабінеті

    @wip
    Сценарій: З головної на звичайну реєстрацію — клік теж доходить
      Припустимо батьки прийшли з реклами на головну сайту з fbclid
      Коли вони натискають реєстрацію і створюють акаунт
      Тоді Meta отримує "CompleteRegistration" з цим кліком, як і при рекламі прямо на реєстрацію


## 📄 docs/specs/features/admin-gift.feature

### language: uk
### Подарунок від власника (погоджено 2026-11-30): «Акаунти» → акаунт → «Подарувати» — 1 або 2 місяці поточного плану.
### Безкоштовному й Максимальному не дарується. У Stripe в тієї самої підписки переноситься наступна оплата (trial_end),
### позначки gift_free_months / gift_free_from — у її metadata. Ні купонів, ні нових цін, ні змін у нашій базі.
### Опис — docs/architecture/plans.md, «Безкоштовні місяці від власника».
### Сценарії @wip перевіряють вручну: docs/test-cases/parents/plans.md, TC-PLAN-022, 023.
Функціонал: Подарунок від власника — 1 або 2 місяці поточного плану безкоштовно
  Як власник Pulsar Kids
  Я хочу подарувати родині 1 або 2 місяці її плану
  Щоб віддячити їй, не змінюючи плану й умов оплати

  Rule: Подарунок додається після вже оплаченого чи пробного часу; план той самий
    @api @stripe
    Структура сценарію: Наступна оплата переноситься
      Припустимо власник уперше вмикає оплату
      І родина "<родина>" має "<план>" з оплатою "<період>"
      Коли власник дарує родині "<родина>" <місяців> міс.
      Тоді наступна оплата родини "<родина>" — на <місяців> міс. пізніше за повною ціною
      І план родини "<родина>" — "<доступ>"
      Приклади:
        | родина             | план     | доступ | період | місяців |
        | gm-bm@example.com  | Базовий  | basic  | month  | 1       |
        | gm-by@example.com  | Базовий  | basic  | year   | 2       |
        | gm-fm@example.com  | Сімейний | family | month  | 2       |
        | gm-fy@example.com  | Сімейний | family | year   | 1       |

    @api @stripe
    Сценарій: Родина в пробному періоді
      Припустимо власник уперше вмикає оплату
      І родина "gm-trial@example.com" має Family з оплатою "month"
      Коли власник дарує родині "gm-trial@example.com" 2 міс.
      Тоді наступна оплата родини "gm-trial@example.com" — на 2 міс. пізніше за повною ціною

  Rule: Дарувати можна лише тому, хто має Базовий або Сімейний і платитиме далі
    @api @stripe
    Сценарій: Безкоштовному й Максимальному не дарується
      Припустимо власник уперше вмикає оплату
      І родина "gm-free@example.com" на Безкоштовному
      Коли власник дарує родині "gm-free@example.com" 1 міс.
      Тоді подарунок відхилено з "gift_no_plan"
      Коли власник змінює план родини "gm-free@example.com" на "Максимальний"
      І власник дарує родині "gm-free@example.com" 1 міс.
      Тоді подарунок відхилено з "gift_no_plan"

    @api @stripe
    Сценарій: Скасованому плану не дарується
      Припустимо власник уперше вмикає оплату
      І родина "gm-ends@example.com" має оплачену Family з оплатою "month"
      І родина "gm-ends@example.com" скасовує план під час подарунка
      Коли власник дарує родині "gm-ends@example.com" 1 міс.
      Тоді подарунок відхилено з "gift_plan_ends"

    @api @stripe
    Сценарій: Другого подарунка, поки триває перший, немає; і лише 1 або 2 місяці
      Припустимо власник уперше вмикає оплату
      І родина "gm-twice@example.com" має оплачену Family з оплатою "month"
      Коли власник дарує родині "gm-twice@example.com" 3 міс.
      Тоді подарунок відхилено з "invalid_gift"
      Коли власник дарує родині "gm-twice@example.com" 1 міс.
      І власник дарує родині "gm-twice@example.com" 1 міс.
      Тоді подарунок відхилено з "gift_already"

    @api @stripe @wip
    Сценарій: Неоплачене поновлення і перехід на нижчий план
      Припустимо родина "gm-due@example.com" не оплатила поновлення
      Коли власник дарує родині "gm-due@example.com" 1 міс.
      Тоді подарунок відхилено з "gift_not_paid"

  Rule: Родина нічого оплаченого не втрачає
    @api @stripe
    Сценарій: Перехід з Базового на Сімейний під час подарунка
      Припустимо власник уперше вмикає оплату
      І родина "gm-up@example.com" має "Базовий" з оплатою "year"
      Коли власник дарує родині "gm-up@example.com" 2 міс.
      Тоді залишок оплаченого Базового родини "gm-up@example.com" повертається на баланс, коли починається Сімейний

    @api @stripe
    Сценарій: Скасування під час подарунка
      Припустимо власник уперше вмикає оплату
      І родина "gm-cancel@example.com" має оплачену Family з оплатою "month"
      І власник дарує родині "gm-cancel@example.com" 1 міс.
      Коли родина "gm-cancel@example.com" скасовує план під час подарунка
      Тоді план родини "gm-cancel@example.com" діє до кінця подарунка

    @api @stripe
    Сценарій: Відмова від договору повертає гроші лише за оплачений час
      Припустимо власник уперше вмикає оплату
      І родина "gm-withdraw@example.com" має оплачену Family з оплатою "month"
      І власник дарує родині "gm-withdraw@example.com" 2 міс.
      Коли родина "gm-withdraw@example.com" відмовляється від договору
      Тоді родині "gm-withdraw@example.com" повернуто сплачене за вирахуванням використаних днів

  Rule: Власник бачить, що станеться, перш ніж подарувати; батьки бачать дату, а не «пробний період»
    @ui @wip
    Сценарій: Адмінка
      Коли власник обирає для акаунта «1 місяць» чи «2 місяці» й натискає «Подарувати»
      Тоді вікно каже, з якої на яку дату перенесеться оплата, і питає підтвердження
      І після «так» у стовпці «План» видно «🎁 безкоштовно до <дата>»
      І для акаунта, якому подарувати не можна, кнопка неактивна й названо причину

    @ui @wip
    Сценарій: Кабінет батьків трьома мовами
      Припустимо родина має подарунок
      Коли батьки відкривають свій план
      Тоді видно назву плану, «Безкоштовно до <дата>» і суму наступної оплати
      І слів «пробний період», «подарунок» на картці плану немає


## 📄 docs/specs/features/admin-mail-templates.feature

### language: uk
### Погоджено власником 2026-12-01 («зроби в адмін панелі окремий розділ Шаблони… вони мають братись із Resend»);
### 2026-12-07 листи переїхали в Brevo («треба перенести всі темплейти з ресент і відключити його»).
### Шаблони читаються з Brevo під час кожного відкриття; копії в нас немає. Ключ — BREVO_API_KEY на сервері.
### У Brevo один шаблон на лист, три мови всередині (лист сервера обирає мову за params.LANG, лист сценарію Brevo — за
### contact.MAIL_LANG); шаблон дня залучення тримає ще листи «грала» і «нова» родина (за PLAYED). В адмінці кожен лист і
### мова — окремий рядок (`<назва>-<мова>`).
### Сторінка: адмінка → «Пошта» → «Шаблони» (/admin/mail/templates). Фільтри «Мова» і «Тип» — на сторінці.
Функціонал: Шаблони листів у адмінці — такі, як їх зберігає Brevo
  Як власник Pulsar Kids
  Я хочу бачити всі шаблони листів, які зараз лежать у Brevo, і кожен — так, як його отримають батьки
  Щоб перевіряти вигляд і тексти листів, не заходячи в Brevo

  Rule: Список і шаблон беруться з Brevo

    @api
    Сценарій: Усі шаблони з типом і мовою
      Припустимо у Brevo лежать шаблони "NOTICE-terms-change, ENGAGEMENT-day-zero, old-template"
      Коли власник відкриває шаблони
      Тоді він бачить 7 шаблонів
      І шаблон "NOTICE-terms-change-pl" має тип "NOTICE-terms-change" і мову "pl"
      І шаблон "ENGAGEMENT-day-zero-pl" має тип "ENGAGEMENT-day-zero" і мову "pl"
      І шаблон "old-template" має тип "old-template" і не має мови

    @api
    Сценарій: Шаблон із темою, HTML і змінними — частина своєї мови
      Припустимо у Brevo лежать шаблони "NOTICE-terms-change"
      Коли власник відкриває шаблон "NOTICE-terms-change-uk"
      Тоді він бачить тему "Тема", HTML і змінні "INTRO, MANAGE_URL" цього шаблону

    @api
    Сценарій: Лист сценарію Brevo читає все з контакту, а видно його змінні як у прикладах
      Припустимо у Brevo лежать шаблони "WEEKLY_REPORT-digest"
      Коли власник відкриває шаблон "WEEKLY_REPORT-digest-en"
      Тоді він бачить тему "{{{SUBJECT}}}", HTML і змінні "INTRO, MANAGE_URL" цього шаблону

    @api
    Сценарій: Шаблон сценарію Brevo видно кожним листом і мовою
      Припустимо у Brevo лежать шаблони "ENGAGEMENT-day-one"
      Коли власник відкриває шаблони
      Тоді він бачить 6 шаблонів
      І шаблон "ENGAGEMENT-day-one-played-pl" має тип "ENGAGEMENT-day-one-played" і мову "pl"
      І шаблон "ENGAGEMENT-day-one-new-uk" має тип "ENGAGEMENT-day-one-new" і мову "uk"
      Коли власник відкриває шаблон "ENGAGEMENT-day-one-new-en"
      Тоді він бачить англійську частину зі змінними "INTRO, BUTTON_URL"

    @api
    Сценарій: Без ключа Brevo шаблонів не прочитати
      Припустимо на сервері немає ключа Brevo
      Коли власник відкриває шаблони
      Тоді відповідь "templates_not_configured"

    @api
    Сценарій: Brevo не відповідає
      Припустимо у Brevo лежать шаблони "WEEKLY_REPORT-digest-uk"
      І Brevo не віддає шаблони
      Коли власник відкриває шаблони
      Тоді відповідь "templates_unreachable"

    @api
    Сценарій: Без ключа адмінки шаблонів не видно
      Припустимо у Brevo лежать шаблони "WEEKLY_REPORT-digest-uk"
      Коли шаблони відкриває хтось без ключа адмінки
      Тоді відповідь "invalid_admin_key"

  Rule: Шаблон видно з прикладом даних, які власник міняє
    # Приклади — pulsar-kids-mail-templates/email-templates/mocks/<тип>.json (у збірці адмінки); рушій — game/src/pages/admin/mailPreview.ts.
    # Що кожен шаблон має приклад для кожної змінної кожною мовою, перевіряє game/tests/mail-preview.test.ts.

    @ui @wip
    Сценарій: Шаблон відкривається заповненим
      Припустимо власник відкрив шаблон "ENGAGEMENT-day-seven-played-uk"
      Тоді лист заповнено першим прикладом «Особисті коди, відсотки (Україна, США, Канада)»
      І праворуч панель з полем на кожну змінну шаблону й підказкою, що в ній

    @ui @wip
    Сценарій: Власник міняє значення
      Припустимо власник відкрив шаблон "ENGAGEMENT-day-seven-played-uk"
      Коли він обирає приклад «Під час акції (без кодів)» і змінює NOTE
      Тоді лист одразу показує нове значення
      І «Повернути приклад» повертає значення прикладу

    @ui @wip
    Сценарій: Без даних і без прикладу
      Коли власник обирає «Як у Brevo, без даних»
      Тоді лист показує змінні як {{{NAME}}}
      Коли власник відкриває шаблон типу, для якого немає файлу прикладів
      Тоді панель каже, який файл додати, а змінні без значення в листі підсвічено


## 📄 docs/specs/features/admin-mail-timeline.feature

### language: uk
### Таймлайн листів акаунта в адмінці (власник, 2026-12-08). У розгорнутому рядку «Акаунти» — картка «Листи»:
### горизонтальна стрічка часу, яку гортають уліво-вправо й масштабують, і на ній кожен лист родині — надісланий,
### не доставлений чи запланований на 90 днів наперед — з датою, годиною й хвилиною та сценарієм (START_PROGRAM,
### ENGAGEMENT…), а також позначки підписки (відписалась, змінила розсилки, скарга на спам). Під стрічкою — кожен
### шаблон Brevo родини з його станом (і ті, що приходять лише за подією) та розсилки акаунта з позначками (лише показ).
### Що вже пішло, знає лише Brevo (журнал листів, контакт); що ще піде — рахують ті самі правила, що надсилають
### (`mail/core/Programmes`, `EngagementStep`, `Digest`, `Inactive`). Наш сервер нічого з цього не зберігає: щоразу
### збирає таймлайн наново (`mail/timeline/MailTimelineBuilder`, одне джерело на сценарій — `MailTimelineSource`).
### Кроки — api/…/bdd/MailTimelineSteps; сервіс — `mail/service/timeline/MailTimelineService`; стрічка — game/src/pages/admin/MailTimeline.tsx.
Функціонал: Таймлайн листів акаунта
  Як власник
  Я хочу бачити на одній стрічці часу, які листи родина вже отримала і які ще отримає
  Щоб розуміти, що й коли йде кожному акаунту, і швидко відкрити лист у Brevo

  Передумова:
    Припустимо акаунт родини з Києва зареєстровано 01.12.2026 о 10:00

  Rule: Надіслані листи — з журналу Brevo, кожен зі своїм станом

    @api
    Структура сценарію: Стан листа з подій Brevo
      Припустимо журнал Brevo має для родини лист шаблону «<шаблон>» 02.12.2026 о 18:42 з подією «<подія>»
      Коли власник відкриває таймлайн листів акаунта 08.12.2026 о 12:00
      Тоді на таймлайні лист «<шаблон>» 02.12.2026 о 18:42 зі станом «<стан>» і сценарієм «<сценарій>»
      І цей лист веде на свій шаблон у Brevo
      Приклади:
        | шаблон                   | подія       | стан          | сценарій      |
        | START_PROGRAM-first-game | delivered   | надіслано     | START_PROGRAM |
        | ENGAGEMENT-day-one       | opened      | надіслано     | ENGAGEMENT    |
        | WEEKLY_REPORT-digest     | hardBounces | не доставлено | WEEKLY_REPORT |
        | DEMO-started             | blocked     | не доставлено | DEMO          |

    @api
    Сценарій: Лист Brevo не з нашого шаблону теж на таймлайні
      Припустимо журнал Brevo має для родини лист без шаблону з темою «Ви відписались від розсилки» 03.12.2026 о 20:10
      Коли власник відкриває таймлайн листів акаунта 08.12.2026 о 12:00
      Тоді на таймлайні лист «Ви відписались від розсилки» 03.12.2026 о 20:10 зі станом «надіслано» і сценарієм «BREVO»

    @api
    Сценарій: Лист сценарію Brevo — за копією шаблону, яку тримає сценарій
      Припустимо журнал Brevo має для родини лист копії шаблону «ENGAGEMENT-day-one» 02.12.2026 о 10:15 з подією «delivered»
      Коли власник відкриває таймлайн листів акаунта 08.12.2026 о 12:00
      Тоді на таймлайні лист «ENGAGEMENT-day-one» 02.12.2026 о 10:15 зі станом «надіслано» і сценарієм «ENGAGEMENT»

    @api
    Структура сценарію: Події підписки — окремі позначки на стрічці
      Припустимо Brevo знає, що <коли> родина <що>
      Коли власник відкриває таймлайн листів акаунта 08.12.2026 о 12:00
      Тоді на таймлайні позначка «<позначка>» <коли>
      Приклади:
        | коли               | що                                | позначка              |
        | 03.12.2026 о 20:10 | відписалась за посиланням у листі | unsubscribed          |
        | 04.12.2026 о 09:00 | змінила розсилки в кабінеті       | subscriptions_changed |
        | 05.12.2026 о 11:30 | позначила лист як спам            | spam                  |

    @api
    Сценарій: Brevo недоступний — помилка, а не порожня стрічка
      Коли власник відкриває таймлайн листів акаунта, а Brevo не відповідає
      Тоді таймлайн каже «mail_timeline_unavailable»
      І в журналі сервера помилка про таймлайн

  Rule: Заплановані листи інформаційних програм — за тими самими правилами, що їх надсилають

    Передумова:
      Припустимо інформаційні програми увімкнено, а родина з підтвердженою поштою хоче порад і пропозицій
      І в START_PROGRAM 3 теми, ще не надіслані родині

    @api
    Сценарій: Діти не грають — видно всі майбутні листи START_PROGRAM
      Припустимо діти грали в 1 день, востаннє 02.12.2026 о 12:00
      Коли власник відкриває таймлайн листів акаунта 03.12.2026 о 12:00
      Тоді на таймлайні заплановано листи START_PROGRAM: 05.12.2026 о 17:00, 08.12.2026 о 17:00, 11.12.2026 о 17:00
      І кожен лист START_PROGRAM позначено «random_topic»

    @api
    Сценарій: Дитина пограла — заплановані листи зсуваються, старі зникають
      Припустимо діти грали в 1 день, востаннє 04.12.2026 о 09:00
      Коли власник відкриває таймлайн листів акаунта 04.12.2026 о 12:00
      Тоді на таймлайні заплановано листи START_PROGRAM: 07.12.2026 о 17:00, 10.12.2026 о 17:00, 13.12.2026 о 17:00

    @api
    Структура сценарію: Коли листів програм не заплановано
      Припустимо діти грали в 1 день, востаннє 02.12.2026 о 12:00
      І <причина>
      Коли власник відкриває таймлайн листів акаунта 03.12.2026 о 12:00
      Тоді на таймлайні немає запланованих листів START_PROGRAM і RETURN_PROGRAM
      Приклади:
        | причина                                      |
        | інформаційні програми вимкнено               |
        | родина не хоче порад і пропозицій            |
        | пошту родини не підтверджено                 |
        | акаунт родини вимкнено                       |
        | усі теми START_PROGRAM родина вже отримала   |

  Rule: Заплановані листи залучення — з етапу родини в Brevo

    @api
    Сценарій: Наступні листи ланцюжка після останнього надісланого
      Припустимо у контакта ENGAGEMENT_LETTER_STATUS = "day_1_sent"
      І журнал Brevo має для родини лист шаблону «ENGAGEMENT-day-one» 02.12.2026 о 10:15 з подією «delivered»
      Коли власник відкриває таймлайн листів акаунта 03.12.2026 о 12:00
      Тоді на таймлайні орієнтовно заплановано листи ENGAGEMENT: 04.12.2026 о 10:15, 08.12.2026 о 10:15, 15.12.2026 о 10:15
      І кожен лист ENGAGEMENT веде на свій сценарій «Залучення · день N» у Brevo

    @api
    Сценарій: Родина платить за план — листів залучення не заплановано
      Припустимо у контакта ENGAGEMENT_LETTER_STATUS = "day_1_sent"
      І родина на платному плані
      Коли власник відкриває таймлайн листів акаунта 03.12.2026 о 12:00
      Тоді на таймлайні немає запланованих листів ENGAGEMENT

  Rule: Інші передбачувані листи теж стоять на таймлайні

    @api
    Сценарій: Тижневий звіт — щоп'ятниці о 18:30 за часом родини
      Припустимо тижневий звіт родині йде
      Коли власник відкриває таймлайн листів акаунта 08.12.2026 о 12:00
      Тоді на таймлайні заплановано лист WEEKLY_REPORT 11.12.2026 о 18:30
      І на таймлайні заплановано лист WEEKLY_REPORT 18.12.2026 о 18:30

    @api
    Сценарій: Попередження про неактивний акаунт — через 23 місяці без входу, далі ніж 90 днів
      Припустимо листи неактивним акаунтам увімкнено, а востаннє родина заходила 01.12.2026 о 10:00
      Коли власник відкриває таймлайн листів акаунта 08.12.2026 о 12:00
      Тоді наступний лист INACTIVE очікується 01.11.2028
      І на таймлайні немає запланованих листів INACTIVE

  Rule: Кожен шаблон Brevo видно в акаунті — і той, що приходить лише за подією

    @api
    Сценарій: Шаблони родини — зі станом, а листи власнику — ні
      Припустимо у Brevo активні шаблони «LOCKED_GAMES-evening», «PLAN_WELCOME-new-plan», «SITE_LETTER-to-owner», «ENGAGEMENT-day-one»
      І журнал Brevo має для родини лист шаблону «ENGAGEMENT-day-one» 02.12.2026 о 10:15 з подією «delivered»
      Коли власник відкриває таймлайн листів акаунта 08.12.2026 о 12:00
      Тоді шаблони в картці:
        | шаблон                | сценарій     | стан      |
        | ENGAGEMENT-day-one    | ENGAGEMENT   | надіслано |
        | PLAN_WELCOME-new-plan | PLAN_WELCOME | —         |
        | LOCKED_GAMES-evening  | LOCKED_GAMES | —         |
      І кожен шаблон у картці веде на себе в Brevo

  Rule: Підписки акаунта — назва розсилки й позначка (лише показ, керує Brevo)

    @api
    Сценарій: Видно, на що акаунт підписаний, а на що ні
      Припустимо родина в списках Brevo «Звіт про дитину» і «Новини»
      Коли власник відкриває таймлайн листів акаунта 08.12.2026 о 12:00
      Тоді розсилки акаунта:
        | розсилка            | підписано |
        | Звіт про дитину     | так       |
        | Новини              | так       |
        | Поради й пропозиції | ні        |
        | Закриті ігри        | ні        |

  Rule: Жоден лист не обминає таймлайн

    @api
    Сценарій: Кожен сценарій листів родині має своє джерело таймлайну
      Тоді кожен сценарій листів родині має рівно одне джерело таймлайну
      І кожен шаблон із pulsar-kids-mail-templates належить сценарію, а не «BREVO»

  Rule: Стрічка часу в адмінці

    # @wip: браузерні тести ганяють справжній API без підмін, а Brevo в них вимкнений — сценарій оживе, коли
    # api/…/support/E2eServer отримає заглушку Brevo (як BrevoSteps). Логіку розкладки стрічки перевіряє
    # game/tests/mail-timeline.test.ts.
    @ui @wip
    Сценарій: Гортати, масштабувати, відкрити лист у Brevo
      Припустимо власник розгорнув рядок акаунта, у якого є надісланий, не доставлений і запланований лист
      Тоді є картка «Листи» зі стрічкою часу і лінією «зараз»
      І надісланий, не доставлений і запланований листи мають різні кольори
      І біля листа видно дату, годину й хвилину
      Коли власник збільшує масштаб стрічки
      Тоді на стрічці вміщається менше днів
      Коли власник гортає стрічку вправо
      Тоді стрічка зсунулась
      І лист на стрічці веде в Brevo в новій вкладці
      І розсилки акаунта показано позначками, які не можна змінити


## 📄 docs/specs/features/admin-mailings.feature

### language: uk
### Погоджено власником 2026-11-30 (додавати й прибирати акаунти тут не треба). Адмінка → «Пошта»: фільтри листування й вкладка «Розсилки».
### Розсилки — закритий перелік у коді (MailKind): звіт, залучення, новини; нова розсилка — новий вид листа з правилами.
Функціонал: Пошта в адмінці — фільтри листування й розсилки
  Як власник Pulsar Kids
  Я хочу швидко знайти лист і бачити, хто на яку розсилку підписаний
  Щоб керувати листами, не порушуючи вибору родин

  Rule: Листування фільтрується за типом, періодом і отримувачем; фільтри діють разом
    @api
    Структура сценарію: Фільтри
      Припустимо є лист "звіт" для "ml-a@example.com" від "2026-11-27"
      І є лист "залучення" для "ml-a@example.com" від "2026-12-01"
      І є лист "звіт" для "ml-b@example.com" від "2026-12-04"
      Коли власник фільтрує листи: тип "<тип>", від "<від>" до "<до>", кому "<кому>", сторінка 1
      Тоді він бачить листи "<листи>"
      Приклади:
        | тип  | від        | до         | кому                              | листи                                              |
        |      |            |            | ml-a@example.com,ml-b@example.com | звіт 2026-12-04, залучення 2026-12-01, звіт 2026-11-27 |
        | звіт |            |            | ml-                               | звіт 2026-12-04, звіт 2026-11-27                   |
        |      | 2026-11-28 | 2026-12-01 | ml-                               | залучення 2026-12-01                               |
        |      |            |            | ml-a                              | залучення 2026-12-01, звіт 2026-11-27              |
        | звіт | 2026-12-01 | 2026-12-31 | ml-a                              |                                                    |

    @ui @wip
    Сценарій: Типи листів
      Тоді у фільтрі є всі типи: звіт, залучення за днями, закриті ігри, запрошення, звернення, відповіді, отримані

    @ui @wip
    Сценарій: Кому — за поштою чи номером акаунта, зі списку наявних
      Коли власник вводить у «Кому» частину пошти або номер акаунта
      Тоді він вибирає одного чи кількох отримувачів

  Rule: Таблиця має свій вертикальний скрол і сторінки по 50
    @api
    Структура сценарію: Сторінки
      Припустимо є 120 листів "звіт" для "ml-many@example.com"
      Коли власник фільтрує листи: тип "", від "" до "", кому "ml-many", сторінка <сторінка>
      Тоді він бачить <рядків> листів із 120
      Приклади:
        | сторінка | рядків |
        | 1        | 50     |
        | 3        | 20     |

    @ui @wip
    Сценарій: Скрол
      Тоді таблиця прокручується вертикально, заголовок стовпців і перемикач сторінок видно завжди
      І фільтри й сторінка лишаються в адресі після оновлення

  Rule: Вкладка «Розсилки»: звіт щотижня, залучення, новини щотижня
    @ui @wip
    Сценарій: Перелік розсилок
      Коли власник відкриває «Пошта» → «Розсилки»
      Тоді він бачить кожну розсилку: назву, коли надсилається, скільки підписано, чи увімкнена
      І «Новини щотижня» позначено «скоро»: листів ще немає, підписників уже видно

    @ui @wip
    Сценарій: Розсилка
      Коли власник натискає розсилку
      Тоді він бачить акаунти: пошта, номер, мова, план, чи підписаний і чому ні, коли був останній лист
      І є пошук, фільтр «підписані / не підписані», скрол і сторінки

    @api
    Структура сценарію: Хто підписаний
      Припустимо програму залучення ввімкнено "2026-12-01 12:00"
      І родина "ml-who@example.com": країна "PL", реєстрація "2026-12-07 09:00"
      І родина "ml-who@example.com" <стан>
      Коли власник відкриває розсилку "<розсилка>" і шукає "ml-who"
      Тоді акаунт "ml-who@example.com": "<підписка>"
      І розсилок "digest, engagement, news скоро"
      Приклади:
        | стан                         | розсилка   | підписка   |
        | погодилася на листи          | engagement | підписаний |
        | погодилася на листи          | news       | підписаний |
        | не відповіла про листи       | engagement | no_consent |
        | вимкнула поради й пропозиції | engagement | opted_out  |
        | має план "family"            | digest     | підписаний |
        | має план "free"              | digest     | no_report  |


## 📄 docs/specs/features/brevo-letters.feature

### language: uk
### Погоджено власником 2026-12-07 («дороби все локально та на брейв»).
### Рішення: листи налаштовуються в Brevo (шаблон, розклад, історія); безплатний тариф; сценарій 1 — наш сервер сам
### кладе дані родини в атрибути контакту Brevo, Brevo нічого не тягне з нашого API (Data feeds — платні).
### Пізніше: платний тариф + вебхуки замість атрибутів — TODO.md п. 6. Опис рішення: docs/architecture/emails.md § Brevo.
### 2026-12-07 (власник: «перенести всі темплейти з ресент і відключити його… налаштувати автоматизацію»): усю пошту шле
### Brevo — і листи нашого сервера (шаблони <назва>-<мова>), і програму залучення, яку веде сценарій Brevo «Програма
### залучення» (шаблони auto-…). Resend лишився тільки для вхідних листів на hello@ (TODO.md п. 6).
### @api — Cucumber + справжній API з підробленим Brevo (api/…/bdd/BrevoSteps).

Функціонал: Листи родинам живуть у Brevo
  Як власник Pulsar Kids
  Я хочу сам налаштовувати в Brevo шаблони, розклад листів і бачити їхню історію
  Щоб не просити зміни коду для кожного листа і бачити кожен надісланий і запланований лист

  Rule: Кожна родина — контакт Brevo з актуальними атрибутами

    @api
    Сценарій: Демо створює контакт
      Дано синхронізацію з Brevo увімкнено
      Коли відвідувач починає демо в Brevo з адресою "mama-brevo@example.com" мовою "uk"
      Тоді у Brevo є контакт "mama-brevo@example.com"
      І його атрибути: LANG = "uk", ACCOUNT = "demo", PLAYED = false
      І атрибут DEMO_UNTIL — дата через 7 днів, а DEMO_URL — кнопка входу в демо
      І контакт у списках «Усі родини», «Поради й пропозиції», «Новини», «Звіт про дитину»
      І Brevo отримав подію "demo_started"

    @api
    Сценарій: Brevo сам заводить атрибути й списки, яких бракує
      Дано синхронізацію з Brevo увімкнено, а в Brevo ще немає ні атрибутів, ні списків
      Коли відвідувач починає демо в Brevo з адресою "tato-brevo@example.com" мовою "en"
      Тоді у Brevo є атрибути LANG, COUNTRY, ACCOUNT, PLAN, CREATED_AT, CONFIRMED_AT, DEMO_UNTIL, DEMO_URL, PLAYED
      І у Brevo є тека "Pulsar Kids" зі списками «Усі родини», «Поради й пропозиції», «Новини», «Звіт про дитину»

    @api
    Сценарій: Зміни в акаунті доходять до контакту з наступним проходом
      Дано синхронізацію з Brevo увімкнено
      І демо почали в Brevo з адресою "mama-confirm@example.com"
      Коли акаунт підтверджують
      І минає прохід синхронізації з Brevo
      Тоді атрибут ACCOUNT контакту "mama-confirm@example.com" — "confirmed", а DEMO_URL порожній

    @api
    Сценарій: Brevo недоступний — акаунт працює далі
      Дано синхронізацію з Brevo увімкнено, а Brevo відповідає помилкою
      Коли відвідувач починає демо в Brevo з адресою "tato-down@example.com" мовою "uk"
      Тоді демо починається як звичайно
      Коли Brevo знову працює і минає прохід синхронізації з Brevo
      Тоді у Brevo є контакт "tato-down@example.com"

  Rule: Згоди на листи — одні й ті самі в кабінеті й у Brevo

    @api
    Сценарій: Батьки вимикають пропозиції в кабінеті
      Дано синхронізацію з Brevo увімкнено
      І демо почали в Brevo з адресою "mama-offers@example.com"
      Коли батьки вимикають «Поради й пропозиції» за посиланням з листа
      І минає прохід синхронізації з Brevo
      Тоді контакт "mama-offers@example.com" виходить зі списку «Поради й пропозиції»
      І лишається у списку «Усі родини»

    @api
    Сценарій: Батьки відписуються в самому листі Brevo
      Дано синхронізацію з Brevo увімкнено
      І демо почали в Brevo з адресою "mama-unsub@example.com"
      Коли Brevo повідомляє вебхуком, що "mama-unsub@example.com" відписалася
      Тоді в акаунті вимкнено «Поради й пропозиції» і «Новини»
      І звіт про дитину лишається увімкненим

    @api
    Сценарій: Лист повернувся — у журналі він «не надіслано»
      # Лист сценарію Brevo не має в нашому журналі id Brevo: це останній переданий лист на ту адресу за кілька днів.
      Дано синхронізацію з Brevo увімкнено
      І відвідувач починає демо в Brevo з адресою "tato-bounce@example.com" мовою "uk"
      Коли Brevo повідомляє вебхуком, що лист демо для "tato-bounce@example.com" повернувся
      Тоді у журналі листів акаунта лист «Демо почато» не надіслано з причиною "hard_bounce"

    @api
    Сценарій: Вебхук без секрету не приймається
      Коли хтось надсилає вебхук Brevo без правильного секрету
      Тоді вебхук відхилено з помилкою "invalid_signature"

    @api
    Сценарій: Видалений акаунт одразу зникає з Brevo — з контактом, розсилками й журналом листів
      # 2026-12-07, власник: «при видаленні акаунту має видалятись також імейл з розсилок та brevo».
      # Крок видалення «Контакт Brevo» (ErasureStep.BREVO): листи, що ще чекають, скасовано; контакт видалено — з ним
      # його списки (підписки) і місце в сценаріях; журнал листів Brevo до адреси стерто.
      Дано синхронізацію з Brevo увімкнено
      І демо почали в Brevo з адресою "mama-gone@example.com"
      Коли акаунт видаляють
      Тоді у Brevo немає контакту "mama-gone@example.com"
      І журнал листів Brevo до "mama-gone@example.com" стерто

    @api
    Сценарій: У майстрі видалення акаунта є крок «Контакт Brevo», його видно й можна виконати окремо
      # 2026-12-08, власник: «при видаленні акаунту з адмінки видалявся імейл з brevo, це має бути видно в візарді».
      Дано синхронізацію з Brevo увімкнено
      І демо почали в Brevo з адресою "mama-wizard@example.com"
      Коли власник відкриває майстер видалення акаунта
      Тоді у майстрі крок "brevo" чекає з адресою "mama-wizard@example.com"
      Коли власник виконує в майстрі крок "brevo"
      Тоді крок "brevo" виконано
      І у Brevo немає контакту "mama-wizard@example.com"
      І журнал листів Brevo до "mama-wizard@example.com" стерто

  Rule: Лист демо шле сценарій Brevo «Лист демо»
    # 2026-12-07, власник: автоматизації в Brevo — маркетингова (дні 0–14), тижневий звіт, привітання з демо, зміна
    # чи купівля плану. Сервер пише слова листа в контакт (DEMO_<ЗМІННА>) і кладе контакт у список «Лист демо» (спершу
    # виймає, щоб сценарій почався знову); сценарій шле шаблон demo-started (три мови в одному, мова — MAIL_LANG) і
    # виймає контакт зі списку.

    @api
    Сценарій: Слова листа — у контакті, і контакт у списку «Лист демо»
      Дано синхронізацію з Brevo увімкнено
      Коли відвідувач починає демо в Brevo з адресою "tato-letter@example.com" мовою "uk"
      Тоді контакт "tato-letter@example.com" у списках «Лист демо»
      І у контакті "tato-letter@example.com" заповнено "DEMO_SUBJECT, DEMO_USER_EMAIL, DEMO_CABINET_URL, DEMO_UPGRADE_URL, DEMO_TRIAL_BADGE, DEMO_UPGRADE_BUTTON"
      І у журналі листів акаунта лист «Демо почато» надіслано

    @api
    Сценарій: Brevo не відповідає — лист демо не пішов, і це видно
      Дано синхронізацію з Brevo увімкнено, а Brevo відповідає помилкою
      Коли відвідувач починає демо в Brevo з адресою "tato-noform@example.com" мовою "pl"
      Тоді лист демо не пішов, і в журналі листів видно відмову Brevo

  Rule: Журнал листів акаунта («📬 Пошта») каже, що з листом; історію доставки показує сам Brevo («Відкрити в Brevo»)

    @api
    Сценарій: Лист, який не пішов, теж видно
      Дано відправку листів на сервері вимкнено
      Коли відвідувач починає демо в Brevo з адресою "tato-off@example.com" мовою "uk"
      Тоді у журналі листів акаунта лист «Демо почато» пропущено, бо пошту на сервері вимкнено

  Rule: Програму залучення веде сценарій Brevo, а хто в ній і що в листах — вирішує наш сервер
    # П'ять сценаріїв Brevo «Залучення · день N», по одному на лист: кожен починається, коли контакт потрапляє в
    # однойменний список, чекає, шле шаблон дня ENGAGEMENT-day-… (лист «грала» чи «нова» обирає сам за PLAYED), пише етап у
    # ENGAGEMENT_LETTER_STATUS і кладе контакт у список наступного листа (подробиці — engagement-letters.feature).
    # Слова листів — атрибути контакту E<день>_<ЗМІННА> (_P / _N — для того, що в двох варіантах різне), мова — MAIL_LANG.

    @api
    Сценарій: Родина в програмі — у списку, з листами в картці контакту
      Дано синхронізацію з Brevo увімкнено
      І програму залучення ввімкнено
      І демо почали в Brevo з адресою "mama-eng@example.com"
      І акаунт підтверджено 1 дн. тому, і батьки погодились на поради
      Коли минає прохід синхронізації з Brevo
      Тоді контакт "mama-eng@example.com" у списку "Залучення · день 0"
      І атрибут MAIL_LANG контакту "mama-eng@example.com" — "uk"
      І у контакті "mama-eng@example.com" заповнено "E0_SUBJECT, E0_PLAN, E1_SUBJECT_P, E1_SUBJECT_N, E1_BUTTON_URL, E3_SUBJECT_N, E3_ASK, MANAGE_URL"
      І у контакті "mama-eng@example.com" ще немає "E7_SUBJECT_P, E7_YEAR_CODE, E14_SUBJECT_N"

    @api
    Сценарій: Пропозиції днів 7 і 14 з'являються в контакті, коли сценарій дня 3 просить коди
      Дано синхронізацію з Brevo увімкнено
      І програму залучення ввімкнено
      І демо почали в Brevo з адресою "mama-offer@example.com"
      І акаунт підтверджено 6 дн. тому, і батьки погодились на поради
      І у Brevo статус листів контакту "mama-offer@example.com" — "day_7_code_needed", і він ні в якому списку залучення
      Коли минає прохід синхронізації з Brevo
      Тоді у контакті "mama-offer@example.com" заповнено "E7_SUBJECT_P, E7_SUBJECT_N, E7_YEAR_PRICE, E7_YEAR_CODE, E7_MONTH_URL_P, E14_SUBJECT_P, E14_ASK"
      І контакт "mama-offer@example.com" у списку "Залучення · день 7"
      І статус листів контакту "mama-offer@example.com" — "day_7_waiting"

    @api
    Сценарій: Родина, якій листи ще слав наш сервер, після переходу на Brevo продовжує з наступного листа
      # Міграція: до переходу листи залучення слав сервер і записував їх у журнал листів (wk_mail_log);
      # у Brevo в таких родин ще немає статусу, тож етап береться з останнього листа в журналі.
      Дано синхронізацію з Brevo увімкнено
      І програму залучення ввімкнено
      І демо почали в Brevo з адресою "mama-old@example.com"
      І акаунт підтверджено 2 дн. тому, і батьки погодились на поради
      І наш сервер до переходу на Brevo вже надіслав "mama-old@example.com" листи "day_0" і "day_1"
      Коли минає прохід синхронізації з Brevo
      Тоді контакт "mama-old@example.com" у списку "Залучення · день 3"

    @api
    Сценарій: Статус у Brevo важить більше за старий журнал
      Дано синхронізацію з Brevo увімкнено
      І програму залучення ввімкнено
      І демо почали в Brevo з адресою "mama-both@example.com"
      І акаунт підтверджено 2 дн. тому, і батьки погодились на поради
      І наш сервер до переходу на Brevo вже надіслав "mama-both@example.com" листи "day_0" і "day_1"
      І у Brevo статус листів контакту "mama-both@example.com" — "day_0_sent", і він ні в якому списку залучення
      Коли минає прохід синхронізації з Brevo
      Тоді контакт "mama-both@example.com" у списку "Залучення · день 1"

    @api
    Сценарій: Промокодів немає і після 5 повторів — лист дня 7 відкладено назавжди, рядок у «Пошті»
      # Перша спроба й 5 повторів, по одному на прохід (кожні 10 хв). Далі сервер більше не пробує, доки хтось не поставить
      # у контакті Brevo day_7_code_needed знову; у «Пошті» адмінки — лист «не надіслано» з причиною.
      Дано синхронізацію з Brevo увімкнено
      І програму залучення ввімкнено
      І демо почали в Brevo з адресою "mama-nocode@example.com"
      І акаунт підтверджено 6 дн. тому, і батьки погодились на поради
      І у Brevo статус листів контакту "mama-nocode@example.com" — "day_7_code_needed", і він ні в якому списку залучення
      І Stripe не дає особистих кодів
      Коли минає прохід синхронізації з Brevo
      І минає ще 4 проходів синхронізації з Brevo
      Тоді статус листів контакту "mama-nocode@example.com" — "day_7_no_code"
      Коли минає прохід синхронізації з Brevo
      Тоді статус листів контакту "mama-nocode@example.com" — "day_7_code_failed"
      І контакт "mama-nocode@example.com" не в жодному списку листів залучення
      І у журналі листів акаунта "mama-nocode@example.com" лист «Залучення · день 7» не надіслано з причиною "no_promo_codes"
      Коли Stripe знову дає коди
      І минає прохід синхронізації з Brevo
      Тоді статус листів контакту "mama-nocode@example.com" — "day_7_code_failed"
      І у журналі листів акаунта "mama-nocode@example.com" лише один такий рядок
      Коли у Brevo статус листів контакту "mama-nocode@example.com" — "day_7_code_needed", і він ні в якому списку залучення
      І минає прохід синхронізації з Brevo
      Тоді контакт "mama-nocode@example.com" у списку "Залучення · день 7"
      І статус листів контакту "mama-nocode@example.com" — "day_7_waiting"

    @api
    Сценарій: Програму вимкнено — контакт виходить зі списку
      Дано синхронізацію з Brevo увімкнено
      І програму залучення ввімкнено
      І демо почали в Brevo з адресою "mama-stop@example.com"
      І акаунт підтверджено 2 дн. тому, і батьки погодились на поради
      І минає прохід синхронізації з Brevo
      Коли власник вимикає програму залучення
      І минає прохід синхронізації з Brevo
      Тоді контакт "mama-stop@example.com" не в жодному списку листів залучення

    @api
    Сценарій: Демо ще не підтверджене — у програмі його немає
      Дано синхронізацію з Brevo увімкнено
      І програму залучення ввімкнено
      Коли відвідувач починає демо в Brevo з адресою "tato-demo@example.com" мовою "uk"
      Тоді контакт "tato-demo@example.com" не в жодному списку листів залучення

  Rule: Без увімкнення синхронізації Brevo не знає про родини

    @api
    Сценарій: Синхронізацію вимкнено — так за замовчуванням
      Дано синхронізацію з Brevo вимкнено
      Коли відвідувач починає демо в Brevo з адресою "tato-quiet@example.com" мовою "uk"
      Тоді у Brevo не з'являється ні контакту, ні подій
      # Увімкнути на проді — лише після: Brevo в політиці приватності, прийнято DPA Brevo, «так» власника.

  # Власник, 2026-12-08: «має бути окремий розділ, де будуть зберігатись імейли, які ввели для отримання роздруківки
  # аркушів, ті імейли також мають бути підписані на новини … галочка, щоб відв'язатись від розсилки». Пошта для аркушів
  # живе лише в Brevo (список «Аркуші»); у нашій базі її більше немає, а розділу «Аркуші: пошта» в адмінці — теж.
  Rule: Пошта, залишена для друку аркушів, — контакт Brevo у списку «Аркуші» і, без галочки, у «Новини»

    @api
    Сценарій: Пошта для аркушів підписана на новини
      Дано синхронізацію з Brevo увімкнено
      Коли відвідувач лишає пошту "mama-sheets@example.com" мовою "pl", щоб друкувати аркуші
      Тоді у Brevo є контакт "mama-sheets@example.com"
      І контакт "mama-sheets@example.com" у списках «Аркуші», «Новини»
      І атрибут MAIL_LANG контакту "mama-sheets@example.com" — "pl"

    @api
    Сценарій: Галочка «Не хочу новин» — лише список «Аркуші»
      Дано синхронізацію з Brevo увімкнено
      Коли відвідувач лишає пошту "tato-sheets@example.com" мовою "en", щоб друкувати аркуші, і відмічає «Не хочу новин»
      Тоді контакт "tato-sheets@example.com" у списках «Аркуші»
      І контакт "tato-sheets@example.com" не в списках «Новини»

    @api
    Сценарій: Родина, яка вже є в Brevo, лишає свою мову і свій вибір новин
      Дано синхронізацію з Brevo увімкнено
      І демо почали в Brevo з адресою "mama-family-sheets@example.com"
      Коли відвідувач лишає пошту "mama-family-sheets@example.com" мовою "en", щоб друкувати аркуші
      Тоді контакт "mama-family-sheets@example.com" у списках «Аркуші», «Новини»
      І атрибут MAIL_LANG контакту "mama-family-sheets@example.com" — "uk"

    @api
    Сценарій: Адреси, які наша база тримала до Brevo, переходять у «Аркуші» без «Новин», а таблиця зникає
      Дано синхронізацію з Brevo увімкнено
      І у старій таблиці аркушів є пошта "old-sheets@example.com" мовою "pl"
      Коли сервер переносить старі адреси аркушів
      Тоді контакт "old-sheets@example.com" у списках «Аркуші»
      І контакт "old-sheets@example.com" не в списках «Новини»
      І атрибут MAIL_LANG контакту "old-sheets@example.com" — "pl"
      І старої таблиці аркушів більше немає

    @api
    Сценарій: Brevo недоступний — аркуші однаково друкуються
      Дано синхронізацію з Brevo увімкнено, а Brevo відповідає помилкою
      Коли відвідувач лишає пошту "nobody-sheets@example.com" мовою "uk", щоб друкувати аркуші
      Тоді сайт відповідає, що все гаразд


## 📄 docs/specs/features/child-pin.feature

### language: uk
### Погоджено власником 2026-12-01 (план із шести пунктів у чаті: «так давай так робити»).
### @api — api/…/bdd/PinSteps. Екрани (@ui @wip) — docs/test-cases/parents/cabinet.md.
Функціонал: PIN дитини
  Як батьки
  Я хочу, щоб у гру дитини не міг увійти хтось інший і щоб її код ніхто не міг прочитати
  Щоб дані дітей були в безпеці

  Передумова:
    Припустимо в родині є Марко з кодом "1357", Оля з кодом "8642" і Ліна без коду

  Rule: Код нікому не показують

    @api
    Сценарій: Кабінет знає лише, що код задано
      Тоді кабінет бачить, що в Марка код є, а в Ліни немає
      І самого коду в даних немає

    @api
    Сценарій: У базі коду не прочитати
      Тоді в базі немає коду Марка відкритим текстом
      І однакові коди двох дітей у базі різні

    @api
    Сценарій: Код, збережений до змін, стає прихованим і діє далі
      Припустимо код Олі в базі ще відкритий "4444"
      Коли сервер запускається
      Тоді в базі немає коду Олі відкритим текстом
      І Оля входить з кодом "4444"

  Rule: Код змінюють лише батьки

    @api
    Сценарій: Новий код замінює старий
      Коли батьки задають Маркові код "9753"
      Тоді Марко входить з кодом "9753"
      І Марко не входить з кодом "1357"

    @api
    Сценарій: Збереження без нового коду лишає попередній
      Коли батьки зберігають кабінет, не чіпаючи коду
      Тоді Марко входить з кодом "1357"

    @api
    Сценарій: Батьки прибирають код
      Коли батьки прибирають код Марка
      Тоді за нікнеймом Марко не входить, бо коду немає

  Rule: За нікнеймом входять лише з кодом

    @api
    Сценарій: Дитина без коду не входить за самим нікнеймом
      Тоді за нікнеймом Ліна не входить, бо коду немає

    @api
    Сценарій: Батьки відкривають гру дитини з кабінету без коду
      Тоді батьки відкривають гру Ліни з кабінету

  Rule: Після п'яти невдалих кодів — пауза 15 хвилин

    @api
    Сценарій: Шоста спроба не розглядається, навіть правильна
      Коли хтось п'ять разів вводить чужий код Марка
      Тоді Марка просять перепочити, навіть із правильним кодом
      І батьки відкривають гру Марка з кабінету
      І Оля входить з кодом "8642"

    @api
    Сценарій: З однієї адреси — не більше двадцяти невдалих спроб
      Коли з однієї адреси двадцять разів пробують різні нікнейми
      Тоді з цієї адреси просять перепочити
      І з іншої адреси Марко входить

  Rule: Сесія дитини бачить і змінює лише своє

    @api
    Сценарій: Дитина отримує лише свій профіль
      Коли Марко входить у гру
      Тоді в його даних лише Марко

    @api
    Сценарій: Дитина не може зберегти гру чи родину замість іншої дитини
      Коли Марко входить у гру
      Тоді він не може зберегти гру Олі
      І він не може змінити склад родини

    @api
    Сценарій: На «Хто грає?» видно всіх, а код перевіряє сервер
      Коли Марко входить у гру
      Тоді на «Хто грає?» видно Марка, Олю й Ліну без їхніх кодів
      І він переходить у профіль Олі з кодом "8642"
      І не переходить у профіль Олі з кодом "0000"
      І переходить у профіль Ліни без коду


## 📄 docs/specs/features/discover-programme.feature

### language: uk
### Програма DISCOVER — листи родинам, чиї діти грають: що ще є в Pulsar Kids, чого родина ще не пробувала
### (власник, 2026-12-08: «листи що 10 днів, щоб максимально не перетинались; підписка — Поради та спеціальні
### пропозиції; тільки те, чого ще не пробували, тому шаблонів більше; анонси новинок — пізніше»).
### Кожен лист — шаблон Brevo DISCOVER-<тема>; надсилає наш сервер, як START_PROGRAM / RETURN_PROGRAM
### (info-programmes.feature). Тема з умовою (`mail/core/Discover`) іде лише родині, яка цього ще не пробувала;
### тема без умови — загальна (цінності, порада батькам) і йде, коли персональних не лишилось.
### Можливість, якої немає в плані родини, лист усе одно показує — з приміткою, у якому плані вона є (власник).
### Що вже пішло, знає лише Brevo (поля контакту DISCOVER_SENT, DISCOVER_AT). Кроки — api/…/bdd/DiscoverSteps.
Функціонал: Листи «Що ще є в Pulsar Kids» родинам, чиї діти грають
  Як батьки, чия дитина вже грає
  Я хочу зрідка дізнаватися про можливості гри й кабінету, яких ми ще не пробували
  Щоб отримати від Pulsar Kids більше, не шукаючи самому

  Передумова:
    Припустимо власник увімкнув програму DISCOVER
    І родина підтвердила пошту й підписана на «Поради та спеціальні пропозиції»
    І діти родини грали вчора
    І зараз 19:00 за часом родини, вівторок

  Rule: DISCOVER — для тих, хто грає; хто не грає, отримує START_PROGRAM чи RETURN_PROGRAM, а на платному плані — PLAN_RHYTHM

    @api
    Структура сценарію: Хто в DISCOVER
      Припустимо діти родини востаннє грали <коли>
      Тоді лист DISCOVER <йде>
      Приклади:
        | коли          | йде    |
        | сьогодні      | іде    |
        | 2 дні тому    | іде    |
        | 3 дні тому    | не йде |
        | ніколи        | не йде |

    # Власник, 2026-12-09: DISCOVER — про налаштування й кабінет; про ігри платним родинам пише PLAN_RHYTHM
    # (plan-rhythm-programme.feature), тож платним теми про галактики не йдуть. Платна родина, що не грає, — теж у PLAN_RHYTHM.
    @api
    Структура сценарію: Тема про галактику — лише на безкоштовному плані
      Припустимо у Brevo є шаблон DISCOVER-galaxy-math
      І діти родини грали лише в іграх галактики geography
      І родина на плані <план>
      Тоді лист DISCOVER-galaxy-math <йде>
      Приклади:
        | план         | йде    |
        | Безкоштовний | іде    |
        | Сімейний     | не йде |

    @api
    Сценарій: Платна родина, чиї діти не грають, DISCOVER не отримує
      Припустимо родина на плані Сімейний
      І діти родини востаннє грали 6 днів тому
      Тоді лист DISCOVER не йде

  Rule: Лист — раз на 10 днів

    @api
    Структура сценарію: Пауза між листами DISCOVER
      Припустимо попередній лист DISCOVER був <лист>
      Тоді лист DISCOVER <йде>
      Приклади:
        | лист        | йде    |
        | ніколи      | іде    |
        | 9 днів тому | не йде |
        | 10 днів тому | іде   |

  Rule: Листи різних програм не перетинаються

    @api
    Сценарій: Поки родина в програмі залучення (дні 0–14), DISCOVER не йде
      Припустимо родина зараз у програмі залучення
      Тоді лист DISCOVER не йде

    @api
    Структура сценарію: Щонайменше 2 дні після будь-якого іншого листа порад, пропозицій чи вітання
      Припустимо родині <який> лист пішов <коли>
      Тоді лист DISCOVER <йде>
      Приклади:
        | який             | коли        | йде    |
        | RETURN_PROGRAM   | 1 день тому | не йде |
        | START_PROGRAM    | 2 дні тому  | іде    |
        | PLAN_WELCOME     | 1 день тому | не йде |
        | LOCKED_GAMES     | сьогодні    | не йде |

    @api
    Сценарій: Не більше двох листів порад і пропозицій за 7 днів з усіх програм разом
      Припустимо за останні 7 днів родині пішли листи RETURN_PROGRAM і ENGAGEMENT
      Тоді лист DISCOVER не йде

    @api
    Структура сценарію: У п’ятницю — звіт тижня, тож DISCOVER не йде
      Припустимо зараз 19:00 за часом родини, <день>
      Тоді лист DISCOVER <йде>
      Приклади:
        | день    | йде    |
        | четвер  | іде    |
        | п’ятниця | не йде |
        | субота  | іде    |

    @api
    Структура сценарію: Увечері за часом родини, з 17:00 до 21:00
      Припустимо зараз <час> за часом родини, вівторок
      Тоді лист DISCOVER <йде>
      Приклади:
        | час   | йде    |
        | 16:59 | не йде |
        | 17:00 | іде    |
        | 21:00 | не йде |

  Rule: Лише про те, чого родина ще не пробувала; кожна тема — один раз

    @api
    Структура сценарію: Персональна тема йде лише тим, хто цього ще не пробував
      Припустимо у Brevo є шаблон DISCOVER-<тема>
      І <стан>
      Тоді лист DISCOVER-<тема> <йде>
      Приклади:
        | тема          | стан                                          | йде    |
        | family-goals  | жодна дитина родини не має сімейної цілі      | іде    |
        | family-goals  | у дитини родини є сімейна ціль                | не йде |
        | second-child  | у родини одна дитина                          | іде    |
        | second-child  | у родини двоє дітей                           | не йде |
        | screen-limits | ліміти часу всіх дітей — як були від початку  | іде    |
        | screen-limits | батьки змінили ліміт часу дитини              | не йде |
        | weather-diary | діти ще не відмічали погоду в щоденнику       | іде    |
        | weather-diary | дитина відмічала погоду в щоденнику           | не йде |
        | quick-access  | гру ще не додавали на екран пристрою дитини   | іде    |
        | quick-access  | гру додали на екран пристрою дитини           | не йде |

    @api
    Сценарій: Тема про галактику, у якій діти ще не грали
      Припустимо у Brevo є шаблони DISCOVER-galaxy-geography, DISCOVER-galaxy-math
      І діти родини грали лише в іграх галактики math
      Тоді іде лист DISCOVER-galaxy-geography

    @api
    Структура сценарію: Можливість, якої немає в плані, — з приміткою, у якому плані вона є
      Припустимо у Brevo є шаблон DISCOVER-family-goals
      І жодна дитина родини не має сімейної цілі
      І родина на плані <план>
      Тоді іде лист DISCOVER-family-goals з приміткою «<примітка>»
      Приклади:
        | план         | примітка                  |
        | Безкоштовний | Є в плані «Сімейний»      |
        | Базовий      | Є в плані «Сімейний»      |
        | Сімейний     |                           |

    @api
    Сценарій: Спершу персональні теми, загальні — коли персональних не лишилось
      Припустимо у Brevo є шаблони DISCOVER-family-goals, DISCOVER-talk-at-dinner
      І жодна дитина родини не має сімейної цілі
      Тоді іде лист DISCOVER-family-goals

    @api
    Структура сценарію: Тема, про яку вже був лист RETURN_PROGRAM, не повторюється
      Припустимо у Brevo є шаблони DISCOVER-<тема>, DISCOVER-talk-at-dinner
      І <умова>
      І родина вже отримала RETURN_PROGRAM-<двійник>
      Тоді іде лист DISCOVER-talk-at-dinner
      Приклади:
        | тема              | умова                                     | двійник           |
        | family-goals      | жодна дитина родини не має сімейної цілі  | first-family-goal |
        | child-theme       | жодна дитина родини ще не обирала світ    | themes            |

    @api
    Сценарій: І навпаки — RETURN_PROGRAM не повторює тему, про яку вже був лист DISCOVER
      Припустимо власник увімкнув інформаційні програми
      І у Brevo є шаблони RETURN_PROGRAM-first-family-goal, RETURN_PROGRAM-themes
      І родина вже отримала DISCOVER-family-goals
      І діти родини грали в 6 днів, востаннє 5 днів тому
      Тоді іде лист RETURN_PROGRAM-themes

    @api
    Сценарій: Усі теми вже пішли
      Припустимо у Brevo є шаблони DISCOVER-talk-at-dinner
      І родина вже отримала DISCOVER-talk-at-dinner
      Тоді лист DISCOVER не йде

    @api
    Сценарій: Вимкнений у Brevo шаблон не йде
      Припустимо у Brevo є шаблони DISCOVER-talk-at-dinner
      І шаблон DISCOVER-talk-at-dinner у Brevo вимкнено
      Тоді лист DISCOVER не йде

  Rule: Лист отримують лише ті, хто його хоче

    @api
    Структура сценарію: Хто не отримує
      Припустимо <стан>
      Тоді лист DISCOVER не йде
      Приклади:
        | стан                                       |
        | власник вимкнув програму DISCOVER          |
        | родина відписалася від порад і пропозицій  |
        | родина ще не підтвердила пошту             |
        | акаунт вимкнено                            |
        | у Польщі родина не дала згоди на листи     |

  Rule: Власник бачить програму в адмінці

    @api
    Сценарій: Заплановані листи DISCOVER — у таймлайні листів акаунта
      Припустимо попередній лист DISCOVER був 4 дні тому
      Коли власник відкриває таймлайн листів родини
      Тоді на ньому запланований лист DISCOVER через 6 днів, увечері за часом родини

    @api
    Сценарій: Вимикач програми, типово вимкнений
      Коли власник відкриває налаштування програми DISCOVER
      Тоді програму вимкнено
      Коли власник вмикає програму DISCOVER
      Тоді програму ввімкнено

    @ui @wip
    Сценарій: Усі програми листів — в окремому розділі «Розсилка» налаштувань
      Коли власник відкриває «Налаштування» → «Розсилка»
      Тоді там вимикачі «Програма залучення», «Інформаційні програми» і «Програма DISCOVER» з кількістю тем у Brevo
      І у «Пошта» → «Сценарії» є картка DISCOVER: хто, коли, кому, що вмикає, шаблони


## 📄 docs/specs/features/email-demo-access.feature

### language: uk
### Погоджено власником 2026-12-05; 2026-12-06 — без автоматичної «Зірочки»: дитину створюють батьки у формі кабінету, далі підсвічена «Відкрити гру»; бейдж «Демо-режим» із «Зберегти назавжди»; кнопка листа впускає в демо.
### 2026-12-06 — демо підтверджують 6-значним кодом із пошти (Auth0 Passwordless Email, `?otp=1`), без пароля; підтверджений акаунт — звичайний вхід (пароль / Google). Джерело: docs/archive/2026-12-06/[PK] SPEC_Auth0_Email_OTP_For_Unconfirmed_Demo_v1.md.
### Раніше: («Супер, мені подобається, що ти запропонував»; SQL поля confirmed_at — «Так, застосовуй»).
### 2026-12-06 — 7-денний reverse trial: перші 7 днів демо має права «Базового» (усі ігри), з 8-го — «Безкоштовного»; лист «Демо почато» з двома кнопками. Джерело: docs/archive/2026-12-06/[PK] SPEC_Demo_Started_Email_Upgrade_v1.md.
### Опис рішення: docs/architecture/demo-access.md. Джерело: docs/archive/2026-12-05/pk_spec_landing_simplification_and_email_demo_v1 (1).md.
### Демо-акаунт — звичайний акаунт батьків з порожнім wk_parents.confirmed_at; підтверджує його вхід через Auth0.
### @api — Cucumber + справжній API (api/…/bdd/DemoSteps); @ui — Playwright-BDD (game/e2e/).
### Адреса пробної гри /play/try (реклама, QR-коди аркушів) і далі веде на реєстрацію — trial-after-signup.feature.

Функціонал: Демо за одним email — гра одразу, Auth0 лише перед оплатою
  Як мама чи тато дитини 4–10 років
  Я хочу, щоб дитина пограла одразу, а я ввів(ввела) лише пошту
  Щоб побачити гру до того, як підтверджувати акаунт і платити

  Rule: Одне поле email відкриває гру одразу

    @api
    Сценарій: Демо починається з однієї адреси
      Коли відвідувач починає демо з адресою "mama-demo@example.com" мовою "uk"
      Тоді створюється непідтверджений акаунт батьків
      І дитини в ньому ще немає — її створюють батьки
      І відповідь дає сесію батьків

    @ui @wip
    Сценарій: Демо з першого екрана сайту
      Коли відвідувач натискає «Спробувати демо» на першому екрані
      Тоді відкривається вікно з одним полем email
      І під полем сказано, що натискаючи, людина погоджується з умовами й політикою
      Коли відвідувач вводить "mama@example.com" і надсилає
      Тоді вікно розлітається на зірки, поки створюється демо-акаунт
      І відкривається кабінет батьків з формою нової дитини
      Коли батьки створюють профіль дитини
      Тоді у картці дитини підсвічується кнопка «Відкрити гру»

    @ui @wip
    Сценарій: Відмова повертає вікно
      Коли відвідувач вводить у вікні демо адресу підтвердженого акаунта
      Тоді зірки злітаються назад у вікно
      І у вікні сказано, що акаунт уже є, і є кнопка входу в кабінет батьків

    @ui @wip
    Сценарій: Демо зі сторінки гри відкриває саме цю гру
      Коли відвідувач на сторінці гри "math:add" натискає «Грати в цю гру» і вводить "tato@example.com"
      І батьки створюють профіль дитини
      Тоді кабінет пропонує відкрити гру "Додавання"

  Rule: Галочка «Не хочу листів» у вікні демо — відмова, а не згода
    # Рішення власника 2026-12-07: як у Brevo — галочка відмови, за замовчуванням не відмічена, для всіх країн, і Польщі теж.
    # Не відмічена — згода на поради й пропозиції записується з підставою «реєстрація» (м'яка згода, ePrivacy ст. 13(2)).
    # Колонка wk_parents.offer_consent_basis — «так» власника 2026-12-07. Звіт про дитину — службовий лист, галочка його не вимикає.

    @api
    Структура сценарію: Що записує галочка
      Коли відвідувач починає демо з адресою "<адреса>" і галочкою «Не хочу листів» <галочка>
      Тоді поради й пропозиції <поради>, новини <новини>, звіт про дитину увімкнено
      І згода на поради — <згода>
      Приклади:
        | адреса                   | галочка      | поради    | новини    | згода                       |
        | tick-off@example.com     | не відмічено | увімкнено | увімкнено | записана, підстава «signup» |
        | tick-on@example.com      | відмічено    | вимкнено  | вимкнено  | не записана                 |
        | tick-unknown@example.com | без галочки  | увімкнено | увімкнено | не записана                 |

    @api
    Сценарій: Батьки потім самі сказали «Так» у кабінеті
      Коли відвідувач починає демо з адресою "tick-later@example.com" і галочкою «Не хочу листів» відмічено
      І батьки вмикають поради й пропозиції в «Розсилці»
      Тоді згода на поради — записана, підстава «answer»

    @ui @wip
    Сценарій: Галочка під полем пошти
      Коли відвідувач натискає «Спробувати демо» на першому екрані
      Тоді під полем пошти є не відмічена галочка «Не хочу отримувати поради й пропозиції Pulsar Kids на пошту»
      І вона діє і для кнопки «Продовжити з Google»

  Rule: Чужа адреса не відкриває чужого акаунта

    @api
    Сценарій: Адреса, що вже має підтверджений акаунт
      Припустимо є підтверджений акаунт батьків
      Коли хтось починає демо з адресою цього акаунта
      Тоді демо не створюється, а відповідь — "account_exists"
      І відповідь веде на звичайний вхід

    @api
    Сценарій: Адреса акаунта, підтвердженого лише кодом із пошти
      Припустимо є акаунт батьків, підтверджений лише кодом із пошти
      Коли хтось починає демо з адресою цього акаунта
      Тоді демо не створюється, а відповідь — "account_exists"
      І відповідь веде на вхід кодом із пошти

    @api
    Сценарій: З цієї адреси демо вже почали в іншому браузері
      Припустимо демо почали з адресою "twice-demo@example.com"
      Коли хтось знову починає демо з адресою "twice-demo@example.com"
      Тоді демо не створюється, а відповідь — "demo_exists"

    @ui @wip
    Сценарій: Кнопка вікна залежить від того, чи акаунт підтверджено
      Коли відвідувач вводить у вікні демо адресу підтвердженого акаунта
      Тоді кнопка «Увійти в кабінет батьків» веде на звичайний вхід Auth0 (пароль або Google) з цією адресою
      Коли відвідувач вводить адресу демо, яке почали в іншому браузері
      Тоді вікно одразу веде на вхід Auth0 кодом із пошти для цієї адреси, без пароля, де вводять код

    @api
    Сценарій: Ліміт спроб з однієї мережевої адреси
      Коли з однієї мережевої адреси починають демо 11 разів за годину
      Тоді одинадцята спроба відхиляється з відповіддю "too_many_demos"

  Rule: Перші 7 днів демо мають права плану «Базовий» (усі ігри відкриті), а з 8-го дня переходять на «Безкоштовний» (базові ігри без обмеження по днях)

    @api
    Сценарій: Демо не має платної підписки
      Припустимо відвідувач почав демо
      Тоді план акаунта — Безкоштовний

    @api @stripe
    Структура сценарію: На перших днях демо відкриті всі ігри
      Припустимо оплату ввімкнено
      І демо почали <днів> днів тому
      Тоді в демо відкриті всі ігри, одна дитина і 15 хвилин гри на день
      І стан акаунта каже, до якого часу відкриті всі ігри

      Приклади:
        | днів |
        | 0    |
        | 5    |

    @api @stripe
    Сценарій: З 8-го дня демо — Безкоштовний план, і акаунт не видаляється
      Припустимо оплату ввімкнено
      І демо почали 7 днів тому
      Тоді в демо відкриті лише ігри Безкоштовного плану
      І стан акаунта більше не каже, до якого часу відкриті всі ігри
      Коли минає щогодинна перевірка
      Тоді акаунт лишається

    @api @stripe
    Сценарій: Підтверджена пошта без оплати не продовжує тижня всіх ігор
      Припустимо оплату ввімкнено
      І відвідувач почав демо
      І демо-батьки створили дитину "Марта"
      Коли демо-батьки входять зі своєю адресою
      Тоді в демо відкриті лише ігри Безкоштовного плану
      І дитина "Марта" лишається в акаунті

    @ui @wip
    Сценарій: Бейдж рахує дні демо-тижня
      Припустимо демо почали 2 дні тому
      Тоді вгорі кабінету видно «Демо-тиждень: відкрито всі ігри (лишилось 5 дн.)» і кнопку «Зберегти назавжди»
      Коли минає 7 днів від початку демо
      Тоді бейдж каже «Демо-режим: відкрито базові ігри» і має ще кнопку «Відкрити всі ігри», що відкриває вікно планів

  Rule: Один службовий лист на непідтверджену адресу

    @api
    Сценарій: Лист «Ви почали демо»
      Коли відвідувач починає демо з адресою "letter-demo@example.com" мовою "uk"
      # Лист шле сценарій Brevo «Лист демо»: сервер пише слова листа в контакт і кладе його в список «Лист демо».
      Тоді сценарій Brevo "Лист демо" отримує для цієї адреси один лист "DEMO-started"
      І лист каже, що демо відкрито з усіма іграми на 7 днів, і пропонує «Сімейний» окремою кнопкою
      І інших листів — залучення, звіту, новин — непідтверджена адреса не отримує

    @api
    Сценарій: Без пробного періоду «Сімейного» лист не обіцяє безкоштовних днів
      Припустимо у Stripe «Сімейний» без пробного періоду
      Коли відвідувач починає демо з адресою "letter-notrial@example.com" мовою "uk"
      Тоді картка «Сімейного» в листі не обіцяє безкоштовних днів
      І інших листів — залучення, звіту, новин — непідтверджена адреса не отримує

    @api
    Сценарій: Скільки днів демо, лист бере з умов демо в Stripe
      # Умови демо — metadata продукту «Безкоштовний» у Stripe: demo_days (docs/architecture/demo-access.md).
      Припустимо у Stripe демо триває 10 днів
      Коли відвідувач починає демо з адресою "letter-ten-days@example.com" мовою "uk"
      Тоді тема й заголовок листа кажуть «усі ігри на 10 днів», а розклад — "Дні 1–10:" і "З 11-го дня:"

    @api
    Сценарій: Кнопка листа відкриває кабінет демо без входу
      Припустимо відвідувач почав демо
      І демо-батьки створили дитину "Марта"
      Коли батьки натискають кнопку листа «Ви почали демо»
      Тоді вони потрапляють у кабінет батьків уже з сесією свого демо-акаунта
      Але коли акаунт уже підтверджено, та сама кнопка веде на звичайний вхід з цією адресою

    @api
    Сценарій: Друга кнопка листа веде до оплати «Сімейного» через код із пошти
      Припустимо відвідувач почав демо
      Коли батьки натискають у листі «Спробувати «Сімейний» 7 днів безкоштовно»
      Тоді вони потрапляють у кабінет свого демо, де відкривається оплата «Сімейного» на рік
      Але коли акаунт уже підтверджено, ця кнопка веде на вхід з цією адресою і тим самим планом

  Rule: Підтвердити акаунт — лише перед оплатою, і демо лишається з родиною

    @api
    Сценарій: Без підтвердження оплатити не можна
      Припустимо відвідувач почав демо
      Коли демо-батьки починають оплату плану
      Тоді оплата не починається, а відповідь — "confirm_required"

    @api
    Сценарій: Вхід підтверджує акаунт, і дитина з прогресом лишається
      Припустимо відвідувач почав демо
      І демо-батьки створили дитину "Марта"
      Коли демо-батьки входять зі своєю адресою
      Тоді акаунт підтверджено і вхід рахується як реєстрація
      І дитина "Марта" лишається в акаунті

    @api
    Сценарій: Код із пошти підтверджує демо
      Припустимо відвідувач почав демо
      І демо-батьки створили дитину "Марта"
      Коли демо-батьки вводять код із пошти
      Тоді акаунт підтверджено і вхід рахується як реєстрація
      І дитина "Марта" лишається в акаунті

    @api
    Сценарій: Після коду батьки задають пароль на реєстрації Auth0 — і лише тоді входять
      Припустимо відвідувач почав демо
      І в Auth0 у цієї адреси ще немає пароля
      Коли демо-батьки вводять код із пошти
      Тоді вхід просить задати пароль на реєстрації Auth0
      Коли батьки задають пароль на реєстрації Auth0 і повертаються
      Тоді вони входять, і Auth0 знає, що адресу підтверджено

    @api
    Сценарій: Пароль без коду не підтверджує адреси
      Припустимо відвідувач почав демо
      І в Auth0 у цієї адреси ще немає пароля
      Коли хтось без коду реєструє цю адресу з паролем на Auth0
      Тоді вхід чекає підтвердження пошти листом Auth0

    @ui @wip
    Сценарій: Демо-режим видно, і його можна зберегти назавжди
      Припустимо відкрито кабінет демо-батьків
      Тоді вгорі видно спокійний бейдж демо і кнопку «Зберегти назавжди»
      Коли батьки натискають «Зберегти назавжди»
      Тоді Auth0 надсилає на їхню адресу 6-значний код мовою демо і просить його ввести
      І після неї кабінет, діти й прогрес лишаються, а бейджа більше немає

    @ui @wip
    Сценарій: У грі дитини бейджа демо немає
      Припустимо відкрито хаб гри дитини демо-батьків
      Тоді бейджа демо і кнопки «Зберегти назавжди» там немає

    @ui @wip
    Сценарій: Підтвердити акаунт і оплатити
      Припустимо демо-батьки вибрали «Сімейний», рік, 3 дитини і промокод
      Коли вони натискають «Підтвердити акаунт» над кнопкою «Оплатити»
      Тоді Auth0 надсилає на їхню адресу 6-значний код і просить його ввести
      І після коду вони повертаються до того самого вибору плану, періоду, дітей і промокоду

  Rule: Непідтверджене демо не живе вічно

    @api
    Сценарій: Видалення демо, яким не користувались 30 днів
      Припустимо відвідувач почав демо 31 день тому і більше не заходив
      Коли минає щогодинна перевірка
      Тоді акаунт, демо-дитина і прогрес видаляються

    @api
    Сценарій: Підтверджений акаунт не видаляється за 30 днів
      Припустимо є підтверджений акаунт батьків, у який не заходили 31 день
      Коли минає щогодинна перевірка
      Тоді акаунт лишається


## 📄 docs/specs/features/engagement-letters.feature

### language: uk
### Погоджено власником 2026-11-30; серію з п'яти листів, опитування й особисті коди на місяць і рік — 2026-12-01.
### Вигляд листів, кнопка в опитуванні, завдання дня 1 — 2026-12-01 (docs/archive/2026-12-01/).
### Джерело: docs/archive/2026-11-30/[PK] SPEC_Sales_Funnel_Email_Sequence_v1.md і відповіді власника.
### З 2026-12-08 листи шле лише Brevo: ланцюжок із п'яти сценаріїв «Залучення · день N» (scripts/brevo-workflow.mjs),
### кожен починається, коли контакт потрапляє до свого списку, чекає, шле лист, пише етап у поле контакту
### ENGAGEMENT_LETTER_STATUS (day_N_sent) і кладе контакт у список наступного листа. Сервер (BrevoSync →
### EngagementService.forBrevo) вирішує, хто в програмі, пише в контакт слова листів (атрибути E<день>_<ЗМІННА>, _P / _N —
### для листа родини, що грала / ще не грала, і MANAGE_URL), кладе нову родину в список дня 0, а ту, що повернулася, —
### у список наступного листа за її статусом. Коди днів 7 і 14 (промокоди Stripe) сервер робить, коли сценарій дня 3
### пише day_7_code_needed; без коду — day_7_no_code, лист не йде; після 5 повторів — day_7_code_failed і рядок «не надіслано» в «Пошті» (brevo-letters.feature). Що й коли надіслано — у Brevo, не в журналі листів.
### Загальний вимикач і день запуску — wk_settings, відповіді на опитування — wk_mail_answers (дозволено 2026-12-01).
### Колонка wk_parents: offer_consent_at (дозволено 2026-11-30). Зупинити чи почати програму однієї родини — у Brevo.
### Погоджено: умови згоди за країною, особисті коди в live створює сервер, місяць −40 %, рік −30 % (на сайті — −30 % на перший місяць).
### Сценарії @wip перевіряють вручну: docs/test-cases/parents/engagement-letters.md. Час — за Києвом.
### Адмінка — українською; листи, сторінка відповіді й кабінет — uk, en, pl. Назви: план «Безкоштовний», план «Сімейний».
Функціонал: Програма залучення — п'ять листів родині на Безкоштовному плані
  Як власник Pulsar Kids
  Я хочу, щоб нова родина спершу зіграла, потім дізналася, що дає Сімейний, і отримала особисту знижку
  Щоб родини переходили на Сімейний, а я бачив відповіді й керував програмою

  Rule: У програмі лише родина на Безкоштовному, що погодилася на поради й пропозиції
    @api
    Структура сценарію: Хто в програмі
      Припустимо програму залучення ввімкнено "2026-12-01 12:00"
      І родина "en-who@example.com": країна "UA", реєстрація "2026-12-07 09:00"
      І родина "en-who@example.com" <стан>
      Коли настає "2026-12-07 09:05"
      Тоді родина "en-who@example.com" <у програмі>
      Приклади:
        | стан                            | у програмі     |
        | має план "free"                 | у програмі     |
        | має план "basic"                | не в програмі  |
        | має план "family"               | не в програмі  |
        | має план "max"                  | не в програмі  |
        | вимкнула поради й пропозиції    | не в програмі  |
        | вимкнена власником              | не в програмі  |

    @api
    Сценарій: Родина купила план посеред серії — листи стоять, а повернулася на Безкоштовний — продовжує
      Припустимо програму залучення ввімкнено "2026-12-01 12:00"
      І родина "en-buys@example.com": країна "UA", реєстрація "2026-12-07 09:00"
      Коли настає "2026-12-07 09:05"
      Тоді родина "en-buys@example.com" у програмі
      Коли Brevo надіслав родині "en-buys@example.com" лист "day_0"
      І родина "en-buys@example.com" має план "family"
      І настає "2026-12-08 18:05"
      Тоді родина "en-buys@example.com" не в програмі
      Коли родина "en-buys@example.com" має план "free"
      І настає "2026-12-20 18:05"
      Тоді родина "en-buys@example.com" у списку листа "day_1"

  Rule: Згода: де закон вимагає її наперед, без неї листа немає
    # Польща — згода наперед (art. 398 PKE, винятку для своїх клієнтів немає). Решта ЄС, Канада — так само, щоб правило було одне.
    # З 2026-12-07 (рішення власника, як у Brevo) згодою рахується й не відмічена галочка «Не хочу листів» у вікні демо —
    # email-demo-access.feature; тоді смуга в кабінеті вже не питає. Смуга лишається для акаунтів, створених інакше.
    @api
    Структура сценарію: Країна й згода
      Припустимо програму залучення ввімкнено "2026-12-01 12:00"
      І родина "en-law@example.com": країна "<країна>", реєстрація "2026-12-07 09:00"
      І родина "en-law@example.com" <відповідь>
      Коли настає "2026-12-08 18:30"
      Тоді родина "en-law@example.com" <у програмі>
      Приклади:
        | країна | відповідь                    | у програмі    |
        | PL     | не відповіла про листи       | не в програмі |
        | PL     | погодилася на листи          | у програмі    |
        | DE     | не відповіла про листи       | не в програмі |
        | CA     | не відповіла про листи       | не в програмі |
        | UA     | не відповіла про листи       | у програмі    |
        |        | не відповіла про листи       | не в програмі |
        | UA     | вимкнула поради й пропозиції | не в програмі |

    @api
    Структура сценарію: Акаунти, створені до 2026-12-01
      # Рішення власника: листи їм ідуть. Згоди вони не давали, тож вона й не записується — в адмінці «наявний акаунт».
      Припустимо програму залучення ввімкнено "2026-11-30 19:00"
      І родина "en-was@example.com": країна "PL", реєстрація "2026-11-10 09:00"
      І родина "en-was@example.com" <відповідь>
      Коли настає "2026-11-30 19:30"
      Тоді родина "en-was@example.com" <у програмі>
      І згоди родини "en-was@example.com" не записано
      Приклади:
        | відповідь                    | у програмі    |
        | не відповіла про листи       | у програмі    |
        | вимкнула поради й пропозиції | не в програмі |

    # 2026-12-07 (рішення власника): у кабінеті — та сама галочка, що у вікні демо, і «Підтвердити», в усіх країнах.
    @ui @wip
    Сценарій: Нову родину без галочки при реєстрації питають у кабінеті тією самою галочкою
      Припустимо нова родина створила акаунт не через вікно демо й ввійшла в кабінет уперше
      Коли в кабінеті не відкрито жодного вікна
      Тоді вони бачать смугу з не відміченою галочкою «Не хочу отримувати поради й пропозиції Pulsar Kids на пошту» і кнопкою «Підтвердити»
      Коли вони натискають «Підтвердити», не відмітивши галочки
      Тоді згоду записано, смуги більше немає, а «Розсилка» показує поради й пропозиції увімкненими
      Коли інша нова родина відмічає галочку й натискає «Підтвердити»
      Тоді поради й пропозиції та новини вимкнено, звіт лишається

    @ui @wip
    Сценарій: Родина, що відповіла галочкою у вікні демо, смуги не бачить
      Припустимо родина почала демо на сайті
      Тоді в кабінеті смуги про листи немає

    @ui @wip
    Сценарій: Без відповіді — ще раз під час наступного входу, і все
      Припустимо батьки не натиснули «Підтвердити»
      Тоді вона з'явиться ще раз під час наступного входу
      І після другого разу більше не з'являється

    @api
    Сценарій: Згода прийшла пізніше — родина стає в програму тоді
      Припустимо програму залучення ввімкнено "2026-12-01 12:00"
      І родина "en-late@example.com": країна "PL", реєстрація "2026-12-07 09:00"
      Коли настає "2026-12-10 21:00"
      Тоді родина "en-late@example.com" не в програмі
      Коли родина "en-late@example.com" погодилася на листи "2026-12-10 21:30"
      І настає "2026-12-10 21:40"
      Тоді родина "en-late@example.com" у програмі

  Rule: Brevo шле перший лист через 15 хвилин після того, як родина стала в програму, решту — через 1, 2, 4 і 7 днів
    # Родина стає в програму з першим обміном сервера з Brevo після реєстрації, згоди чи вмикання програми.
    # Вечірніх вікон (18:00–20:30) більше немає: Brevo не знає часу родини, тож лише рахує паузи.
    @api
    Сценарій: Паузи сценаріїв Brevo
      Тоді сценарій Brevo шле листи "день 0, день 1, день 3, день 7, день 14" з паузами "PT15M, P1D, P2D, P4D, P7D"

    @api
    Сценарій: Нова родина стає в список дня 0, далі її веде Brevo
      Припустимо програму залучення ввімкнено "2026-12-01 12:00"
      І родина "en-chain@example.com": країна "UA", реєстрація "2026-12-07 09:00"
      Коли настає "2026-12-07 09:05"
      Тоді родина "en-chain@example.com" у списку листа "day_0"
      І статус листів родини "en-chain@example.com" — "порожній"
      Коли Brevo надіслав родині "en-chain@example.com" лист "day_0"
      І настає "2026-12-07 09:30"
      Тоді родина "en-chain@example.com" у списку листа "day_1"
      І статус листів родини "en-chain@example.com" — "day_0_sent"

    @api
    Сценарій: Листи не згадують дня реєстрації
      Тоді жоден лист не каже, що родина щойно зареєструвалася

  Rule: Лист залежить від того, чи грала родина, а продаж починається після першої користі
    # Шаблон дня в Brevo один, з трьома мовами й обома листами всередині: лист «грала» чи «нова» обирає PLAYED контакту.
    @api
    Структура сценарію: Два варіанти листа в контакті
      Припустимо програму залучення ввімкнено "2026-12-01 12:00"
      І родина "en-two@example.com": країна "UA", реєстрація "2026-12-07 09:00"
      Коли настає "2026-12-07 09:05"
      Тоді у контакті родини "en-two@example.com" є лист "<лист>" для тих, що грали, і для тих, що ще не грали
      Приклади:
        | лист   |
        | day_1  |
        | day_3  |

    @api
    Структура сценарію: До дня 7 кожен лист веде до оплати «Сімейного» на рік і на місяць
      # Окрема картка з двома кнопками; цін і знижок немає. Підпис: план «Безкоштовний» лишається. Кнопка гри — окремо.
      Припустимо програму залучення ввімкнено "2026-12-01 12:00"
      І родина "en-cta@example.com": країна "UA", реєстрація "2026-12-07 09:00"
      І родина "en-cta@example.com" <гра>
      Коли настає "2026-12-07 09:05"
      Тоді лист "<лист>" родини "en-cta@example.com" містить "/parents/parent-login?plan=family&period=year"
      І лист "<лист>" родини "en-cta@example.com" містить "/parents/parent-login?plan=family&period=month"
      І лист "<лист>" родини "en-cta@example.com" містить "utm_campaign=<кампанія>"
      Приклади:
        | лист  | гра                 | кампанія |
        | day_0 | ще не грала         | day_0    |
        | day_1 | ще не грала         | day_1    |
        | day_1 | виконала 37 завдань | day_1    |
        | day_3 | ще не грала         | survey   |
        | day_3 | виконала 37 завдань | day_3    |

    @api
    Структура сценарію: Картка плану — дві кнопки й слова, що «Безкоштовний» лишається
      Тоді шаблон "<мова>/ENGAGEMENT-day-<лист>.html" містить "{{{YEAR_URL}}}"
      І шаблон "<мова>/ENGAGEMENT-day-<лист>.html" містить "{{{MONTH_URL}}}"
      І шаблон "<мова>/ENGAGEMENT-day-<лист>.html" містить "<підпис>"
      Приклади:
        | лист         | мова | підпис                               |
        | zero         | uk   | План «Безкоштовний» лишається з вами |
        | one-new      | en   | The Free plan stays with you         |
        | one-played   | pl   | Plan Darmowy zostaje z Państwem      |
        | three-new    | uk   | План «Безкоштовний» лишається з вами |
        | three-played | en   | The Free plan stays with you         |

    @api
    Структура сценарію: День 1 показує три завдання справжньої гри
      Тоді шаблон "<мова>/ENGAGEMENT-day-one-played.html" містить "brand/mail/tasks/<картинка>-<мова>.png"
      Приклади:
        | мова | картинка |
        | uk   | shop     |
        | uk   | flags    |
        | uk   | oceans   |
        | en   | shop     |
        | pl   | oceans   |

    @api
    Структура сценарію: День 3 розповідає про сімейні цілі й початковий рівень
      Тоді шаблон "<мова>/ENGAGEMENT-day-three-played.html" містить "<картка>"
      Приклади:
        | мова | картка             |
        | uk   | Сімейні цілі       |
        | uk   | Початковий рівень  |
        | en   | Family goals       |
        | en   | The starting level |
        | pl   | Rodzinne cele      |
        | pl   | Poziom początkowy  |

    @api
    Сценарій: Старих шаблонів програми немає
      Тоді шаблони програми — рівно: день 0 і дні 1, 3, 7, 14 у двох варіантах

    @api
    Структура сценарію: До дня 7 знижок немає
      Припустимо програму залучення ввімкнено "2026-12-01 12:00"
      І родина "en-early@example.com": країна "UA", реєстрація "2026-12-07 09:00"
      Коли настає "2026-12-07 09:05"
      Тоді лист "<лист>" родини "en-early@example.com" не містить "−40"
      І лист "<лист>" родини "en-early@example.com" не містить "PK-"
      Приклади:
        | лист  |
        | day_0 |
        | day_1 |
        | day_3 |

  Rule: Листи днів 7 і 14 дають на вибір рік −30 % або перший місяць −40 % особистими кодами на 10 днів
    # Сценарій дня 3 після листа чекає ще 3 дні й пише day_7_code_needed: тоді сервер робить коди в Stripe, пише їх і
    # слова днів 7 і 14 у контакт і кладе його в список дня 7 (лист — за добу). Коди діють 10 днів, тож лист дня 14
    # ще встигає їх нагадати.
    @api
    Сценарій: Коди робляться, лише коли черга листа дня 7
      Припустимо програму залучення ввімкнено "2026-12-01 12:00"
      І родина "en-wait@example.com": країна "UA", реєстрація "2026-12-07 09:00"
      Коли настає "2026-12-07 09:05"
      Тоді у контакті родини "en-wait@example.com" листа "day_7" ще немає
      Коли Brevo надіслав родині "en-wait@example.com" лист "day_3"
      І настає "2026-12-10 18:05"
      Тоді у контакті родини "en-wait@example.com" листа "day_7" ще немає
      І у контакті родини "en-wait@example.com" листа "day_14" ще немає
      І родина "en-wait@example.com" у списку листа "day_3"
      Коли у Brevo минула пауза після листа дня 3 родини "en-wait@example.com"
      І настає "2026-12-13 18:05"
      Тоді у контакті родини "en-wait@example.com" є лист "day_7" для тих, що грали, і для тих, що ще не грали
      І у контакті родини "en-wait@example.com" є лист "day_14" для тих, що грали, і для тих, що ще не грали
      І родина "en-wait@example.com" у списку листа "day_7"
      І статус листів родини "en-wait@example.com" — "day_7_waiting"

    @api
    Сценарій: Немає коду — лист не йде, а в контакті видно чому
      Припустимо програму залучення ввімкнено "2026-12-01 12:00"
      І родина "en-nocode@example.com": країна "UA", реєстрація "2026-12-07 09:00"
      І родина "en-nocode@example.com" дійшла до листа дня 7
      І Stripe не дає особистих кодів
      Коли настає "2026-12-13 18:05"
      Тоді родина "en-nocode@example.com" у списку листа "жодного"
      І статус листів родини "en-nocode@example.com" — "day_7_no_code"
      І у контакті родини "en-nocode@example.com" листа "day_7" ще немає
      Коли Stripe знову дає коди
      І настає "2026-12-13 18:15"
      Тоді родина "en-nocode@example.com" у списку листа "day_7"
      І статус листів родини "en-nocode@example.com" — "day_7_waiting"

    @api
    Структура сценарію: Пропозиція з цінами зі Stripe
      Припустимо програму залучення ввімкнено "2026-12-01 12:00"
      І родина "en-code@example.com": країна "UA", реєстрація "2026-12-07 09:00"
      І родина "en-code@example.com" <гра>
      І родина "en-code@example.com" дійшла до листа дня 7
      Коли настає "2026-12-14 18:05"
      Тоді лист "day_7" родини "en-code@example.com" містить "На рік: −30 %"
      І лист "day_7" родини "en-code@example.com" містить "Тільки для вас — особиста додаткова знижка"
      І лист "day_7" родини "en-code@example.com" містить "559,30"
      І лист "day_7" родини "en-code@example.com" містить "Помісячно: −40 %"
      І лист "day_7" родини "en-code@example.com" містить "47,40"
      І лист "day_7" родини "en-code@example.com" містить "799,00"
      І лист "day_7" родини "en-code@example.com" містить "period=month"
      І лист "day_7" родини "en-code@example.com" містить "offer=PK-YEAR22"
      І лист "day_7" родини "en-code@example.com" містить "offer=PK-MONTH2"
      І лист "day_7" родини "en-code@example.com" містить "23 грудня включно"
      Приклади:
        | гра                 |
        | ще не грала         |
        | виконала 37 завдань |

    @api
    Сценарій: Лист дня 14 нагадує ті самі коди
      Припустимо програму залучення ввімкнено "2026-12-01 12:00"
      І родина "en-again@example.com": країна "UA", реєстрація "2026-12-07 09:00"
      І родина "en-again@example.com" дійшла до листа дня 7
      Коли настає "2026-12-14 18:05"
      Тоді лист "day_14" родини "en-again@example.com" містить "offer=PK-YEAR22"
      І лист "day_14" родини "en-again@example.com" містить "23 грудня включно"

    @api
    Сценарій: Під час акції коду немає
      Припустимо програму залучення ввімкнено "2026-12-01 12:00"
      І родина "en-season@example.com": країна "UA", реєстрація "2026-12-07 09:00"
      І на вітрині діє акція
      І родина "en-season@example.com" дійшла до листа дня 7
      Коли настає "2026-12-14 18:05"
      Тоді лист "day_7" родини "en-season@example.com" містить "діє акція"
      І лист "day_7" родини "en-season@example.com" не містить "PK-"

  Rule: У Польщі та ЄС — ціна без відсотка, під нею найнижча ціна за 30 днів; знижки там вмикає власник
    @api
    Сценарій: Знижки для ЄС увімкнено
      Припустимо програму залучення ввімкнено "2026-12-01 12:00"
      І знижки в листах для ЄС увімкнено
      І родина "en-eu@example.com": країна "PL", реєстрація "2026-12-07 09:00"
      І родина "en-eu@example.com" погодилася на листи
      І родина "en-eu@example.com" дійшла до листа дня 7
      Коли настає "2026-12-14 18:05"
      Тоді лист "day_7" родини "en-eu@example.com" містить "139,99"
      І лист "day_7" родини "en-eu@example.com" містить "Найнижча ціна за 30 днів до знижки: 199,99"
      І лист "day_7" родини "en-eu@example.com" містить "Найнижча ціна за 30 днів до знижки: 13,99 zł"
      І лист "day_7" родини "en-eu@example.com" містить "Тільки для вас"
      І лист "day_7" родини "en-eu@example.com" містить "offer=PK-MONTH2"
      І лист "day_7" родини "en-eu@example.com" не містить "−40"
      І лист "day_7" родини "en-eu@example.com" не містить "−30"

    @api
    Сценарій: Знижки для ЄС вимкнено — ті самі листи зі звичайною ціною й пробним періодом
      Припустимо програму залучення ввімкнено "2026-12-01 12:00"
      І родина "en-euoff@example.com": країна "PL", реєстрація "2026-12-07 09:00"
      І родина "en-euoff@example.com" погодилася на листи
      І родина "en-euoff@example.com" дійшла до листа дня 7
      Коли настає "2026-12-14 18:05"
      Тоді лист "day_7" родини "en-euoff@example.com" містить "199,99"
      І лист "day_7" родини "en-euoff@example.com" містить "7 днів"
      І лист "day_7" родини "en-euoff@example.com" не містить "PK-"
      І лист "day_7" родини "en-euoff@example.com" не містить "Найнижча"
      І лист "day_7" родини "en-euoff@example.com" не містить "Тільки для вас"

    @api @stripe
    Сценарій: Коди в Stripe — лише для своєї родини, кожен на свій період, один раз і до строку
      Припустимо власник уперше вмикає оплату
      І родини "en-own@example.com" і "en-other@example.com" на Безкоштовному
      Коли сервер робить родині "en-own@example.com" особисті коди
      Тоді другий раз для неї ті самі коди
      І код родини "en-own@example.com" для "year" дає 30 %
      І код родини "en-own@example.com" для "month" дає 40 %
      І річний код родини "en-own@example.com" для місяця відхилено з "promo_year_only"
      І місячний код родини "en-own@example.com" для року відхилено з "promo_month_only"
      І родині "en-other@example.com" ці коди відхилено з "promo_other_account"
      І невідомий код родині "en-own@example.com" відхилено з "promo_not_found"

    @ui @stripe @wip
    Структура сценарію: Перший платіж після пробного періоду
      Припустимо родина отримала лист "день 7" із кодами
      Коли вона оформлює Сімейний з оплатою "<період>" за кнопкою з листа
      Тоді перший платіж менший на <знижка> %, а наступний — повний
      Приклади:
        | період | знижка |
        | month  | 40     |
        | year   | 30     |

    @ui @stripe @wip
    Структура сценарію: Код на екрані оплати
      Коли батьки <шлях>
      Тоді на екрані оплати видно код, знижку і суму першого платежу, і код можна прибрати
      Приклади:
        | шлях                                                         |
        | відкривають кнопку з листа, входять і обирають Сімейний       |
        | натискають «Маєте промокод?» і вводять код                   |

    @ui @stripe @wip
    Структура сценарію: Чому код не підійшов
      Коли батьки вводять код, який <стан>
      Тоді вони бачать "<пояснення>"
      Приклади:
        | стан                  | пояснення                          |
        | невідомий             | Такого промокоду немає.            |
        | прострочений          | Термін дії промокоду минув.        |
        | іншої родини          | Цей промокод для іншого акаунта.   |
        | введено під час акції | Промокод не поєднується з акцією.  |
        | річний — для місячного | Цей промокод діє для річного плану. |
        | місячний — для річного | Цей промокод діє для місячного плану. |

    @ui @stripe @wip
    Сценарій: Знижку видно в підписці
      Припустимо родина оформила річний Сімейний за кодом
      Тоді в «Підписці» є сума й дата найближчого платежу зі знижкою та повна ціна далі

  Rule: Тексти листів беруть числа з продукту й тримаються правил бренду
    @api
    Сценарій: Числа не застарівають, слова спокійні
      Припустимо програму залучення ввімкнено "2026-12-01 12:00"
      І родина "en-words@example.com": країна "UA", реєстрація "2026-12-07 09:00"
      Коли настає "2026-12-07 09:05"
      Тоді лист "day_0" родини "en-words@example.com" містить "15 хв"
      І лист "day_0" родини "en-words@example.com" містить "28 ігор"
      І жоден лист не містить слів "безліміт, необмеж, unlimited, bez limitu, займіть дитину, відстане"
      І у контакті родини "en-words@example.com" є посилання керування листами

  Rule: Батьки відписуються самі
    @api
    Структура сценарію: Відписка
      Припустимо програму залучення ввімкнено "2026-12-01 12:00"
      І родина "en-off@example.com": країна "UA", реєстрація "2026-12-07 09:00"
      Коли настає "2026-12-07 09:05"
      Тоді родина "en-off@example.com" у програмі
      Коли родина "en-off@example.com" <дія>
      І настає "2026-12-08 18:05"
      Тоді родина "en-off@example.com" не в програмі
      Приклади:
        | дія                          |
        | вимкнула поради й пропозиції |
        | натиснула «Відписатися»      |

  Rule: Власник вмикає й вимикає програму для всіх
    # Вимкнено — сервер виводить усіх зі списків, і сценарії Brevo їх відпускають (умова виходу); листи стоять.
    # Статус лишається в контакті. Увімкнено знову — кожна родина стає в список свого наступного листа.
    @api
    Сценарій: Вимкнено для всіх, потім увімкнено знову — родина продовжує з наступного листа
      Припустимо програму залучення ввімкнено "2026-12-01 12:00"
      І родина "en-all@example.com": країна "UA", реєстрація "2026-12-07 09:00"
      Коли настає "2026-12-07 09:05"
      Тоді родина "en-all@example.com" у списку листа "day_0"
      Коли Brevo надіслав родині "en-all@example.com" лист "day_0"
      І Brevo надіслав родині "en-all@example.com" лист "day_1"
      І програму залучення вимкнено
      І настає "2026-12-09 18:05"
      Тоді родина "en-all@example.com" не в програмі
      І статус листів родини "en-all@example.com" — "day_1_sent"
      Коли програму залучення ввімкнено "2026-12-14 12:00"
      І настає "2026-12-14 12:05"
      Тоді родина "en-all@example.com" у списку листа "day_3"

    @api
    Сценарій: Після останнього листа родина ні в якому списку
      Припустимо програму залучення ввімкнено "2026-12-01 12:00"
      І родина "en-done@example.com": країна "UA", реєстрація "2026-12-07 09:00"
      Коли Brevo надіслав родині "en-done@example.com" лист "day_14"
      І настає "2026-12-21 18:05"
      Тоді родина "en-done@example.com" у списку листа "жодного"
      І статус листів родини "en-done@example.com" — "day_14_sent"

    @api
    Сценарій: Після деплою програма вимкнена, доки власник її не ввімкне
      Припустимо програму залучення не вмикали
      І родина "en-none@example.com": країна "UA", реєстрація "2026-12-07 09:00"
      Коли настає "2026-12-07 09:05"
      Тоді родина "en-none@example.com" не в програмі

  Rule: Власник бачить, чому родина не в програмі
    @api
    Структура сценарію: Чому листів не буде
      Припустимо програму залучення ввімкнено "2026-12-01 12:00"
      І родина "en-why@example.com": країна "PL", реєстрація "2026-12-07 09:00"
      І родина "en-why@example.com" погодилася на листи
      І родина "en-why@example.com" <стан>
      Коли власник відкриває розсилку "engagement" і шукає "en-why"
      Тоді акаунт "en-why@example.com": "<причина>"
      Приклади:
        | стан                         | причина    |
        | має план "family"            | paid_plan  |
        | вимкнула поради й пропозиції | opted_out  |
        | вимкнена власником           | disabled   |

  Rule: Листи дня 3 (ще не грали) і дня 14 (уже грали) питають одним дотиком, відповіді бачить власник
    # Зараховує лише кнопка на сторінці: захисні сканери самі відкривають посилання з листів.
    @api
    Структура сценарію: Родина відповідає без входу
      Припустимо програму залучення ввімкнено "2026-12-01 12:00"
      І родина "en-ask@example.com": країна "UA", реєстрація "2026-12-07 09:00"
      Коли родина "en-ask@example.com" лише відкриває посилання "<відповідь>" з листа "<лист>"
      Тоді відповідей родини "en-ask@example.com" немає
      Коли родина "en-ask@example.com" надсилає відповідь "<відповідь>" на лист "<лист>" з коментарем "Дякуємо"
      Тоді власник бачить відповідь "<відповідь>" родини "en-ask@example.com" на лист "<лист>" з коментарем "Дякуємо"
      Приклади:
        | лист   | відповідь     |
        | day_3  | no_time       |
        | day_3  | no_sign_in    |
        | day_3  | no_game       |
        | day_3  | not_now       |
        | day_3  | other         |
        | day_14 | free_enough   |
        | day_14 | too_expensive |
        | day_14 | still_looking |
        | day_14 | missing       |

    @api
    Сценарій: Одна відповідь на лист, її можна змінити
      Припустимо програму залучення ввімкнено "2026-12-01 12:00"
      І родина "en-change@example.com": країна "UA", реєстрація "2026-12-07 09:00"
      Коли родина "en-change@example.com" надсилає відповідь "no_time" на лист "day_3" з коментарем ""
      І родина "en-change@example.com" надсилає відповідь "no_game" на лист "day_3" з коментарем ""
      Тоді власник бачить 1 відповідь родини "en-change@example.com"
      І власник бачить відповідь "no_game" родини "en-change@example.com" на лист "day_3" з коментарем ""

    @api
    Структура сценарію: Чужого не приймаємо
      Припустимо програму залучення ввімкнено "2026-12-01 12:00"
      І родина "en-bad@example.com": країна "UA", реєстрація "2026-12-07 09:00"
      Коли родина "en-bad@example.com" надсилає <що>
      Тоді відповідь відхилено
      Приклади:
        | що                                  |
        | відповідь з підробленим посиланням  |
        | відповідь дня 14 на лист дня 3      |
        | коментар, довший за 1000 знаків     |

    @api
    Сценарій: Скільки відповіли й що
      # Скільки листів дійшло, видно в Brevo (звіти сценаріїв «Залучення · день N»), не в адмінці.
      Припустимо програму залучення ввімкнено "2026-12-01 12:00"
      І родина "en-rate@example.com": країна "UA", реєстрація "2026-12-07 09:00"
      Коли родина "en-rate@example.com" надсилає відповідь "no_time" на лист "day_3" з коментарем ""
      Тоді в підсумку листа "day_3" відповіли 1, "no_time" — 1

    @api
    Сценарій: Відповіді стираються разом з акаунтом
      Припустимо програму залучення ввімкнено "2026-12-01 12:00"
      І родина "en-gone@example.com": країна "UA", реєстрація "2026-12-07 09:00"
      Коли родина "en-gone@example.com" надсилає відповідь "other" на лист "day_3" з коментарем "Бувайте"
      І акаунт "en-gone@example.com" видалено
      Тоді відповідей родини "en-gone@example.com" немає

    @ui @wip
    Сценарій: Сторінка відповіді й адмінка «Пошта» → «Відповіді»
      Коли батьки торкаються відповіді в листі
      Тоді сторінка відкрита без входу, відповідь уже вибрано, є необов'язкове «Розкажіть більше» і «Надіслати»
      І після надсилання — подяка й корисний крок: відкрити гру, допомога зі входом, ігри на сайті або «Вимкнути поради й пропозиції»
      І в адмінці видно кількість відповідей і відсоток кожної відповіді, фільтри за листом, мовою, країною й періодом, список із «Відкрити акаунт» і «Відповісти»


## 📄 docs/specs/features/first-child-wizard.feature

### language: uk
### Майстер профілю дитини (рішення власника 2026-11-24; перероблено 2026-12-10 за
### docs/archive/2026-12-10/[PK] SPEC_Child_Onboarding_Wizard_And_Activation_Emails_v1 (2).md і дизайном image.png).
### Майстер — шторка знизу на телефоні (картка по центру на широкому екрані) поверх кабінету: три кроки й екран «Готово».
### Угорі — три маленькі крапки (поточна світиться й більша), без «1 / 3»; ручки шторки й «←» угорі немає. Усі кроки однакової
### висоти (2/3 екрана телефона), «Далі» внизу. Під «Далі»: «Налаштувати пізніше» — лише на кроці 1, «Назад» — на 2–3.
### Пояснення полів — за «?», не текстом під полем. Праворуч у полі — жовта галочка (усе гаразд) або червоний хрестик
### (помилка); при помилці «?» червоніє, а в його підказці першим рядком червоним — що саме не так.
### Рік і місяць — «циферблат»: обране завжди посередині, велике, підкреслене; гортання доводить найближче до середини
### й обирає його, дотик до бічного довозить його в середину; клацання на кожному числі й на дотику.
### Кроки перегортаються вбік: уперед — справа наліво, «Назад» — навпаки; введене зберігається.
### Той самий майстер відкриває «Додати дитину» (components/parent/wizard/ChildWizard.tsx).
### Коли відкривається сам: з другого входу, при кожному вході, поки дитини немає і вікно планів закрите;
### «Налаштувати пізніше» ховає його до наступного входу. Перший вхід — нічого само (кнопка «Додати дитину» чи план).
### Лист активації веде на /parents?openWizard=create-child — майстер відкривається за будь-якого входу (і після входу через Auth0).
### @ui — виконує Playwright-BDD у браузері: гра + справжній API (game/e2e/).

Функціонал: Майстер створення профілю дитини
  Як батьки, які щойно увійшли
  Я хочу за хвилину створити профіль дитини й одразу запустити їй гру
  Щоб дитина почала грати без пошуку потрібної кнопки

  Rule: Майстер з'являється сам, поки в акаунті немає жодної дитини

    @ui @wip
    Сценарій: Другий вхід без дітей
      Коли батьки входять в акаунт "wizard-new@example.com" вдруге, з обраним планом і без жодної дитини
      Тоді поверх кабінету відкривається майстер «Створімо профіль дитини»
      І вгорі світиться перша з трьох крапок
      І кнопки «Пропустити» немає, є «Налаштувати пізніше»

    @ui @wip
    Сценарій: Акаунт, у якому вже є дитина
      Коли батьки входять в акаунт "wizard-has-child@example.com" з дитиною "Оля"
      Тоді майстер не відкривається

    @ui @wip
    Сценарій: Налаштувати пізніше — до наступного входу
      Припустимо майстер відкрився в акаунті "wizard-skip@example.com"
      Коли батьки натискають «Налаштувати пізніше»
      Тоді майстер закривається і видно кабінет
      Коли батьки оновлюють сторінку
      Тоді майстер не відкривається
      Коли батьки виходять і входять знову
      Тоді майстер відкривається знову

    @ui @wip
    Сценарій: Перший вхід нового акаунта
      Припустимо платний режим увімкнено
      Коли батьки входять в акаунт "wizard-first@example.com" вперше
      Тоді вибір плану не відкривається
      І майстер не відкривається

    @ui @wip
    Сценарій: «Додати дитину» без обраного плану
      Припустимо платний режим увімкнено
      І батьки вперше увійшли в акаунт "wizard-add@example.com" без плану
      Коли батьки натискають «Додати дитину»
      Тоді відкривається вікно «Спершу оберіть план»
      Коли батьки обирають безкоштовний план
      Тоді відкривається майстер

    @ui @wip
    Сценарій: Посилання з листа відкриває майстер навіть на першому вході
      Припустимо у акаунта "wizard-link@example.com" немає дитини і сесії на пристрої немає
      Коли батьки відкривають "/parents?openWizard=create-child" і входять
      Тоді поверх кабінету одразу відкривається майстер

  Rule: Крок 1 — ім'я, країна і стать

    @ui @wip
    Сценарій: «Далі» — лише коли все заповнено
      Припустимо майстер відкрито в акаунті з країною родини "Україна"
      Тоді поле «Країна» порожнє, стать ще не обрано
      І кнопка «Далі» неактивна
      Коли батьки вводять ім'я "Марія", обирають країну "Україна" і «Дівчинка»
      Тоді кнопка «Далі» активна

    @ui @wip
    Сценарій: Країна з майстра стає країною родини
      Припустимо майстер відкрито в акаунті без країни родини
      Тоді поле «Країна» порожнє
      Коли батьки створюють профіль, обравши країну "Польща"
      Тоді у налаштуваннях акаунта «Країна родини» — Польща

  Rule: Крок 2 — дата народження і герой обраної статі

    @ui @wip
    Сценарій: Шість героїв лише обраної статі
      Припустимо на кроці 1 обрано «Хлопчик»
      Коли батьки переходять на крок 2
      Тоді видно рівно 6 героїв, усі — хлопчики, жоден не обраний
      Коли батьки повертаються «Назад» і обирають «Дівчинка»
      Тоді на кроці 2 видно 6 дівчаток, і жодна не обрана

    @ui @wip
    Сценарій: Рік і місяць народження обов'язкові
      Припустимо батьки на кроці 2
      Тоді рік, місяць і герой ще не обрані, кнопка «Далі» неактивна
      Коли батьки обирають рік 2019 і місяць «трав.»
      Тоді біля «Дата народження» видно вік
      І кнопка «Далі» ще неактивна
      Коли батьки обирають героя
      Тоді кнопка «Далі» активна

    @ui @wip
    Сценарій: Вік дитини — від 4 до 18 років
      Припустимо сьогодні 10 травня 2026 і батьки на кроці 2
      Тоді роки — від 2022 до 2007
      Коли батьки обирають рік 2022
      Тоді місяці — лише з січня по травень
      Коли батьки обирають рік 2007
      Тоді місяці — лише з червня по грудень

  Rule: Крок 3 — нікнейм і PIN

    @ui @wip
    Сценарій: Зайнятий нікнейм
      Припустимо на платформі вже є нікнейм "maria_star"
      Коли батьки вводять нікнейм "maria_star"
      Тоді у полі червоний хрестик, «?» біля нього червоний, а його підказка каже «✋ Цей нікнейм уже зайнятий»
      І кнопка «Створити профіль» неактивна

    @ui @wip
    Сценарій: PIN із чотирьох цифр
      Коли батьки вводять вільний нікнейм і PIN "12"
      Тоді після виходу з поля біля PIN червоний хрестик, а підказка «?» каже «✋ PIN має бути з 4 цифр.»
      Коли батьки дописують "34"
      Тоді кнопка «Створити профіль» активна
      І поле PIN відкриває цифрову клавіатуру телефону (inputmode="numeric"), намальованої клавіатури немає

  Rule: Екран «Готово» — міст у першу гру

    @ui @wip
    Сценарій: Створення профілю
      Припустимо батьки заповнили три кроки: "Марія", «Дівчинка», травень 2019, герой 5, "maria_wiz", PIN "1234"
      Коли батьки натискають «Створити профіль»
      Тоді майстер показує «Готово!» з обраним героєм посеред зоряної туманності, «Почати гру зараз» і «Залишитись у кабінеті батьків»
      І з туманності розлітаються зірки, нічого не обертається
      І у кабінеті є дитина "Марія" з героєм 5
      І подія аналітики child_created надіслана

    @ui @wip
    Сценарій: Почати гру зараз
      Припустимо майстер показує «Готово!» для дитини 7 років
      Коли батьки натискають «Почати гру зараз»
      Тоді в новій вкладці відкривається головна сторінка дитини з планетами, без нікнейму й PIN — дитина сама обирає планету
      І поки сервер відповідає, нова вкладка показує нічне небо й «Відкриваємо гру…», а не білу сторінку
      І у вкладці кабінету майстер закривається, у кабінеті є нова дитина

    @ui @wip
    Сценарій: Браузер не дозволив нову вкладку
      Припустимо браузер блокує нові вкладки
      Коли батьки натискають «Почати гру зараз»
      Тоді вікно майстра від кнопки розсипається на дрібні зірки над нічним небом гри (3 секунди, `LAUNCH_MOTION`)
      І головна сторінка дитини відкривається в тій самій вкладці

    @ui @wip
    Сценарій: Гра, обрана на сайті
      Припустимо батьки прийшли з гри "geography:flags" на сайті
      Коли батьки натискають «Почати гру зараз»
      Тоді теж відкривається головна сторінка дитини з планетами, а не гра

  Rule: Посилання з листа на першу гру дитини

    @ui @wip
    Сценарій: Сесія батьків на цьому пристрої
      Припустимо на пристрої відкрито кабінет акаунта з дитиною "Марія"
      Коли відкривають "/play?childId=<id Марії>&autoLaunch=first-recommended"
      Тоді гра входить як "Марія" без PIN і запускає стартову гру її віку

    @ui @wip
    Сценарій: Інший пристрій
      Припустимо на пристрої немає жодної сесії
      Коли відкривають "/play?childId=<id>&autoLaunch=first-recommended&nick=maria_wiz"
      Тоді відкривається вхід дитини з нікнеймом "maria_wiz" і курсором у полі PIN
      Коли дитина вводить PIN
      Тоді одразу запускається стартова гра її віку

  Rule: Налаштування «Більше не показувати» лишилось на сервері (кабінет його не читає)

    @api
    Сценарій: Налаштування зберігається на сервері
      Коли батьки зберігають «Більше не показувати» для акаунта "wizard-prefs@example.com"
      Тоді збережений стан акаунта каже, що майстер вимкнено
      І сесія дитини цього змінити не може


## 📄 docs/specs/features/founders.feature

### language: uk
### Засновники: родини, що прийшли до ввімкнення оплати, лишаються безкоштовними назавжди
### (опис рішення: docs/architecture/api-code-implementation/billing.md, «Засновники»).
### Плани живуть лише в Stripe: засновник отримує в Stripe підписку Family з купоном FOUNDER_100_FOREVER.
### @api — виконує Cucumber проти справжнього API й PostgreSQL (api/, BddTest);
### @stripe — проти пісочниці Stripe; без її ключа сценарій пропускається.

Функціонал: Безкоштовно назавжди для тих, хто прийшов до оплати
  Як власник Pulsar Kids
  Я хочу, щоб родини, які були з нами до ввімкнення оплати, і далі користувалися всім безкоштовно
  Щоб запуск оплати нічого не забрав у перших родин, а правила плану діяли лише для нових

  Rule: Акаунт, створений до першого ввімкнення оплати, — засновник: Family безкоштовно назавжди, без вибору плану

    @api @stripe
    Сценарій: Родина з'явилась до ввімкнення оплати
      Припустимо родина "early@example.com" зареєструвалась, коли оплата ще була вимкнена
      Коли власник уперше вмикає оплату
      Тоді план родини "early@example.com" — «безкоштовно назавжди»
      І родині "early@example.com" не треба вибирати план

    @api @stripe
    Сценарій: Вимкнути й знову ввімкнути оплату — засновників не додається
      Припустимо власник уперше вмикає оплату
      І власник вимикає оплату
      І родина "between@example.com" зареєструвалась, коли оплата ще була вимкнена
      Коли власник знову вмикає оплату
      Тоді родина "between@example.com" живе за правилами плану: 1 дитина

  Rule: Нова родина живе за правилами планів

    @api @stripe
    Сценарій: Родина з'явилась після ввімкнення оплати
      Припустимо власник уперше вмикає оплату
      Коли родина "new-family@example.com" реєструється
      Тоді родина "new-family@example.com" живе за правилами плану: 1 дитина


## 📄 docs/specs/features/four-plans.feature

### language: uk
### Чотири плани: Безкоштовний, Базовий (платний), Сімейний, Максимальний. Погоджено власником 2026-11-29.
### Джерело: docs/inbox «[PK] SPEC_Four_Tier_Stripe_Paywall_And_Admin_Configurator_v1» + відповіді власника 2026-11-29:
### плани, назви, тексти, ціни, пробний період і підписки — у Stripe (платний план чи ні каже Stripe); що план відкриває в грі
### (ігри, фічі, діти, хвилини, видимість) — у нашій базі, таблиця планів, стовпець на право; нічого залежного від мови.
### Мови — uk, en, pl.
### Продукти Stripe (власник 2026-11-29): pulsar_free, pulsar_basic, pulsar_family, pulsar_max; `tier` — free, basic, family, max.
### Старий `pulsar_family_pro` після міграції архівується (видалити його не можна; docs/future/product/family-pro.md).
### @wip — кроків ще немає: який план каже підписка — PlanOfTest (api); міграція — scripts/stripe-four-plans.mjs (звіряє сама).
Функціонал: Чотири плани
  Як власник Pulsar Kids
  Я хочу мати безкоштовний, два платні плани й план, який даю лише я
  Щоб кожна родина мала доступ за своїм планом

  Rule: План родини визначає її підписка в Stripe
    @api @stripe @wip
    Структура сценарію: Який план має родина
      Припустимо увімкнено тестовий режим оплати
      І родина "<родина>" <стан>
      Тоді план родини "<родина>" — "<план>"
      Приклади:
        | родина               | стан                                             | план   |
        | t-old@example.com    | має стару безкоштовну підписку «Базовий»         | free   |
        | t-basic@example.com  | оплатила новий Базовий                           | basic  |
        | t-fam@example.com    | оплатила Сімейний                                | family |
        | t-gift@example.com   | має Сімейний із купоном 100 % назавжди           | max    |
        | t-found@example.com  | має Сімейний із купоном засновника               | max    |
        | t-max@example.com    | має підписку «Максимальний»                      | max    |

    @api @stripe
    Сценарій: Нова родина одразу на Безкоштовному
      Припустимо власник уперше вмикає оплату
      Коли нова родина "t-new@example.com" реєструється
      Тоді план родини "t-new@example.com" — "free"

  Rule: Пробний період є лише в Сімейного; його довжину каже Stripe
    @api @stripe @wip
    Структура сценарію: Коли перша оплата
      Припустимо увімкнено тестовий режим оплати
      Коли нова родина оформлює "<план>" помісячно
      Тоді перша оплата — <коли>
      Приклади:
        | план     | коли                        |
        | Базовий  | сьогодні                    |
        | Сімейний | після пробного періоду      |

  Rule: Родина, що платить за Базовий, переходить на Сімейний без пробного періоду; залишок Базового йде на наступну оплату
    @api @stripe @wip
    Сценарій: Базовий змінюється на Сімейний
      Припустимо родина "t-up@example.com" оплатила "Базовий"
      Коли родина "t-up@example.com" оплачує "Сімейний"
      Тоді перша оплата — сьогодні
      І залишок Базового зараховано на наступну оплату

  Rule: Міграція переводить на Безкоштовний усіх зі старого безкоштовного «Базового» і без підписки, а подарунки — на Максимальний
    @api @stripe @wip
    Структура сценарію: Після міграції
      Припустимо увімкнено тестовий режим оплати
      І родина "<родина>" <стан>
      Коли власник запускає міграцію планів
      Тоді план родини "<родина>" — "<план>"
      І з родини "<родина>" нічого не списано
      Приклади:
        | родина              | стан                                      | план   |
        | m-old@example.com   | має стару безкоштовну підписку «Базовий»  | free   |
        | m-none@example.com  | не має підписки                           | free   |
        | m-gift@example.com  | має Сімейний із купоном 100 % назавжди    | max    |
        | m-fam@example.com   | оплатила Сімейний                         | family |
        | m-trial@example.com | має Сімейний у пробному періоді           | family |

    @api @stripe @wip
    Структура сценарію: Родина, що платить за Сімейний, нічого не помічає
      Припустимо родина "m-keep@example.com" має Сімейний <стан>
      Коли власник запускає міграцію планів
      Тоді сума й дата наступної оплати, кількість дітей, знижки й кінець пробного періоду ті самі
      Приклади:
        | стан                                |
        | з оплатою помісячно                 |
        | з оплатою на рік                    |
        | з двома додатковими дітьми          |
        | зі знижкою на перший місяць         |
        | у пробному періоді                  |
        | що скасовано й діє до кінця періоду |

    @api @stripe @wip
    Сценарій: Повторна міграція нічого не змінює
      Припустимо власник уже запускав міграцію планів
      Коли власник запускає міграцію планів
      Тоді жоден план не змінено

  Rule: Після скасування платного плану акаунт завжди переходить на Безкоштовний наприкінці оплаченого періоду
    @api @stripe @wip
    Структура сценарію: Скасування
      Припустимо родина "t-cancel@example.com" оплатила "<план>"
      Коли батьки скасовують план і оплачений період минає
      Тоді план родини "t-cancel@example.com" — "free"
      І лишається один профіль дитини — той, який вибрали батьки
      Приклади:
        | план     |
        | Базовий  |
        | Сімейний |

  Rule: Максимальний дає лише власник; слова «Подарунок» і «VIP» батьки не бачать
    @api @stripe
    Сценарій: Власник дає Максимальний
      Припустимо власник уперше вмикає оплату
      І родина "t-give@example.com" на Безкоштовному
      Коли власник змінює план родини "t-give@example.com" на "Максимальний"
      Тоді план родини "t-give@example.com" — "max"
      І купити "Максимальний" батьки не можуть

    @api @stripe
    Сценарій: Платний план без попередження клієнта не змінити
      Припустимо власник уперше вмикає оплату
      І родина "t-paid@example.com" має оплачену Family з оплатою "month"
      Коли власник змінює план родини "t-paid@example.com" на "Безкоштовний"
      Тоді адмінка просить підтвердити, що клієнта попереджено, і план не змінено
      Коли власник підтверджує, що клієнта попереджено
      Тоді план родини "t-paid@example.com" — "family"
      І Family родини "t-paid@example.com" очікує скасування, після нього — "free"

  Rule: Подарунка «Безкоштовно 2 місяці» більше немає; дані раніше діють до кінця, далі — Безкоштовний
    @api @stripe @wip
    Сценарій: Подарунок, даний раніше, закінчився
      Припустимо родина "t-2m@example.com" мала «Безкоштовно 2 місяці», і вони минули
      Тоді план родини "t-2m@example.com" — "free"
      І дитина родини "t-2m@example.com" грає за правилами Безкоштовного


## 📄 docs/specs/features/funnel-events.feature

### language: uk
### Події воронки продажів у GA4 і Meta — етап 0 плану «Pulsar Kids — воронка продажів: аудит і план»
### (https://claude.ai/artifact/XFxTKQYtU8e4cp5cby7RXV, задачі 3, 4, 5; погоджено власником 2026-11-27). Опис того,
### що рахується: docs/architecture/website-code-implementation/analytics.md.
### Мета: у GA4 видно кожен крок від візиту до оплати, з джерелом, і нічого, що називає людину.
### Подія гри додається в packages/analytics/src/events.ts і api/…/model/AnalyticsEvent.java (тест
### packages/analytics/tests/analytics.test.ts тримає списки однаковими); параметр — ще й як вимір у scripts/ga-setup.mjs.
### @ui — Playwright-BDD: гра + справжній API; що гра надіслала, читається із запитів до POST /api/events
### (game/e2e/support/EventsRecorder.ts).
### @wip — ще не автоматизовано: перевіряється вручну за docs/test-cases/parents/funnel-events.md. Події з вебхука
### Stripe рахуються лише для бойових грошей (livemode), тож пісочниця їх не відтворює.
### «Відкрито форму реєстрації» окремою подією не рахується: сторінка одразу йде на Auth0, і подія без дотику людини
### не відправляється (захист від ботів); цей крок видно з `trial_click` сайту.

Функціонал: Кожен крок воронки видно в аналітиці
  Як власник Pulsar Kids
  Я хочу бачити, на якому кроці від візиту до оплати зупиняються родини і звідки вони прийшли
  Щоб вирішувати, що покращити, за цифрами, а не навмання

  Rule: Новий акаунт батьків — це sign_up, вхід у наявний — ні

    @ui
    Сценарій: Акаунт створено вперше
      Припустимо відвідувач відкрив реєстрацію батьків
      Коли батьки створюють акаунт "funnel-new@example.com"
      Тоді рахується подія "sign_up" з параметром "method" = "email"
      І подія "sign_up" не містить адреси, імені чи id акаунта

    @ui
    Сценарій: Повторний вхід — це не реєстрація
      Припустимо акаунт "funnel-old@example.com" уже існує
      Коли батьки входять як "funnel-old@example.com"
      Тоді подія "sign_up" не рахується

  Rule: Активація: перша дитина і перше завдання

    @ui @wip
    Сценарій: Батьки додали дитину
      Припустимо батьки щойно створили акаунт
      Коли вони додають дитину в майстрі першої дитини
      Тоді рахується подія "child_created" з параметром "children" = "1"

    @ui @wip
    Сценарій: Дитина виконала перше завдання
      Припустимо дитина ще не виконала жодного завдання
      Коли вона правильно відповідає на перше завдання гри "math:add"
      Тоді рахується подія "first_task" з параметром "game" = "math:add"
      І наступні завдання цієї дитини подію "first_task" вже не дають

  Rule: Момент покупки: межа вичерпана, відкрито тарифи, обрано план, перехід до оплати

    @ui @wip
    Сценарій: Дитина вичерпала денну межу
      Припустимо у дитини на Базовому лишилась 1 секунда денної межі
      Коли час закінчується
      Тоді рахується подія "daily_limit_reached" з параметром "plan" = "basic"
      І того ж дня на цьому пристрої для дитини вона вже не рахується

    @ui @stripe @wip
    Сценарій: Батьки побачили вибір плану
      Коли в кабінеті відкривається вибір плану після другого входу
      Тоді рахується подія "paywall_view" з параметром "reason" = "mustChoose"

    @ui @stripe @wip
    Сценарій: Батьки обрали Базовий
      Коли батьки обирають Базовий план
      Тоді рахується подія "plan_choose" з параметром "plan" = "basic"

    @ui @stripe @wip
    Сценарій: Батьки перейшли до оплати Family
      Коли батьки обирають план Family на рік і відкривається оплата Stripe
      Тоді рахується подія "plan_choose" з параметрами "plan" = "family" і "period" = "year"
      І рахується подія "begin_checkout" з параметрами "plan" = "family", "period" = "year", "currency" і "value"

  Rule: Сервер рахує те, що знає лише Stripe — навіть коли вкладку закрито

    @api @stripe @wip
    Сценарій: Почався пробний період Family
      Коли Stripe повідомляє про нову підписку Family зі статусом "trialing"
      Тоді сервер шле в GA4 подію "trial_started" з параметрами "plan" = "family" і "period"
      І шле в Meta подію "StartTrial" з event_id "trial-<підписка>"

    @api @stripe @wip
    Сценарій: Повтор вебхука не подвоює пробний період
      Припустимо подію "trial_started" для підписки вже надіслано
      Коли Stripe надсилає той самий вебхук ще раз
      Тоді нова подія "trial_started" не надсилається

    @api @stripe @wip
    Сценарій: Платну підписку завершено
      Коли Stripe повідомляє, що оплачувану підписку Family видалено
      Тоді сервер шле в GA4 подію "subscription_cancelled" з параметрами "plan" = "family", "period" і "reason", якщо батьки її назвали

    @api @stripe @wip
    Сценарій: Подарунок — не тріал і не скасування
      Коли засновник, код FREE- чи «2 місяці» власника отримує або втрачає Family
      Тоді жодна з подій "trial_started", "subscription_cancelled" не надсилається

  Rule: Події гри несуть джерело, з якого родина прийшла (прибрати «(not set)»)

    @ui
    Сценарій: Реклама з utm доходить до подій гри
      Коли відвідувач відкриває адресу пробної гри з "utm_source=fb&utm_medium=paid&utm_campaign=xmas"
      Тоді перша подія сесії — "campaign_details" з джерелом "fb", каналом "paid" і кампанією "xmas"

    @ui
    Сценарій: Посилання власника стає джерелом
      Коли відвідувач відкриває адресу пробної гри з посиланням власника "insta-bio"
      Тоді перша подія сесії — "campaign_details" з джерелом "insta-bio" і каналом "link"

    @ui
    Сценарій: Джерело лишається з сесією до реєстрації
      Припустимо відвідувач прийшов з "utm_source=google&utm_medium=cpc"
      Коли батьки створюють акаунт "funnel-cpc@example.com"
      Тоді подія "sign_up" рахується в тій самій сесії, що й джерело "google" з каналом "cpc"

    @ui
    Сценарій: Без джерела нічого не вигадується
      Коли відвідувач відкриває реєстрацію напряму, без utm і без посилання власника
      Тоді подія "campaign_details" не надсилається

  Rule: Ключові події GA4 — лише кроки, що ведуть до грошей

    Сценарій: Ресурс GA4 налаштовано скриптом
      Коли власник запускає "node scripts/ga-setup.mjs"
      Тоді ключовими подіями є "trial_click", "sign_up", "begin_checkout", "purchase"
      І "qualify_lead" і "close_convert_lead" більше не ключові
      І параметри "method", "children", "plan", "period", "reason" є вимірами подій


## 📄 docs/specs/features/hub-orbit.feature

### language: uk
### Головна сторінка дитини: планети на орбіті. Погоджено власником 2026-12-07.
### Джерело: макет власника 2026-12-07 (хаб з орбітою) і його рішення «на орбіті видимі всі планети; чим більше планет —
### тим більша орбіта й тим менші далекі планети»; «стиль хабу міняється за вибором дитини, зараз лише галактичний».
### Технічне рішення — docs/architecture/hub-scene.md. Галактики в цьому документі вже звуться планетами (рішення 2026-12-05);
### перейменування в текстах застосунку — окреме завдання.
### @wip — кроків Playwright ще немає; розкладку орбіти перевіряє packages/orbit/tests/layout.test.ts.
Функціонал: Планети на орбіті на головній сторінці дитини
  Як дитина
  Я хочу бачити всі свої планети навколо себе й крутити їх пальцем
  Щоб самій обирати, куди полетіти, і бачити пригоди цієї планети

  Rule: На орбіті видно всі відкриті й анонсовані планети одразу

    @ui @wip
    Сценарій: Усі планети на орбіті
      Припустимо у дитини 11 планет
      Коли дитина відкриває головну сторінку
      Тоді вона бачить орбіту збоку, з камерою, нахиленою на 20° униз (розмір і місце передньої планети, ширина, глибина, нахил і видимість найдальшої задаються в налаштуваннях; ширина й глибина передню планету не зсувають): пунктир — широкий плаский еліпс
      І на ній 11 планет без підписів; ближня може трохи закрити дальню, але кожну видно щонайменше на 70 %
      І вибрана планета спереду найбільша й найнижча
      І внизу — згорнута панель пригод вибраної планети: видно лише верх першого ряду (частка задається в налаштуваннях) і язичок розгортання

    @ui @wip
    Сценарій: Що більше планет — то менші ті, що на кільці
      Припустимо у дитини 14 планет
      Тоді всі 14 видно на орбіті, кожну щонайменше на 70 %

  Rule: Далеке менше, темніше й позаду; близьке більше й попереду

    @ui @wip
    Сценарій: Глибина
      Тоді кожна планета тим менша й блідіша, чим далі вона на орбіті
      І найдальша видима настільки, наскільки задано в налаштуваннях, а до передньої видимість рівно зростає до повної
      І ближча планета закриває дальшу, а не навпаки
      І задня половина пунктиру проходить під планетами, передня — над задніми планетами й під передньою

  Rule: Орбіту крутять пальцем, і вона сама зупиняється на планеті

    @ui @wip
    Сценарій: Свайп
      Коли дитина проводить пальцем по орбіті й відпускає
      Тоді орбіта ще трохи крутиться за інерцією
      І плавно ставить найближчу планету спереду
      І під орбітою — пригоди цієї планети
      І голос каже фразу цієї планети з її файлу налаштувань, напр. «Планета Математика»

    @ui @wip
    Сценарій: Торкання планети
      Коли дитина торкається далекої планети "Логіка"
      Тоді орбіта довертається так, що "Логіка" стає спереду
      І під орбітою — пригоди "Логіки"

    @ui @wip
    Сценарій: Анонсована планета
      Коли спереду стає планета, що ще не відкрита
      Тоді замість пригод — день, коли вона відкриється, і три картки «Скоро буде»

    @ui @wip
    Сценарій: Орбіта пам'ятає вибір
      Припустимо дитина поставила спереду "Мова" і пішла в гру
      Коли дитина повертається на головну сторінку
      Тоді спереду знову "Мова"

  Rule: Слабкий телефон і «менше руху» — планети не погойдуються, орбіта стає на місце без інерції

    @ui @wip
    Сценарій: Менше руху
      Припустимо на пристрої ввімкнено «зменшити рух»
      Коли дитина нічого не торкається
      Тоді орбіта й планети стоять
      І після свайпу планета стає спереду без інерції

  Rule: Вигляд хабу — від теми дитини; поки є лише галактичний

    @ui @wip
    Сценарій: Тема без своєї сцени
      Припустимо дитина обрала тему "Єдинороги", у якої ще немає своєї сцени хабу
      Тоді вона бачить галактичну орбіту в кольорах своєї теми

  Rule: Верх сторінки — одна плашка й привітання

    @ui @wip
    Сценарій: Верх
      Тоді вгорі — плашка: аватар, ключі знань, артефакти, мешканці
      І поруч привітання «Привіт, <ім'я>!»
      І праворуч — «Мій світ»; шестерні немає
      І шторки вибору галактики над картками більше немає

  Rule: Пригоди — у панелі, що розгортається поверх планет

    @ui @wip
    Сценарій: Розгорнути всі пригоди
      Припустимо панель пригод згорнута й видно перший ряд
      Коли дитина тягне чи натискає язичок із золотою стрілкою на краю панелі або крутить коліщатко вниз над пригодами (панель повільно піднімається за ним, поки не пройде 70 px)
      Тоді панель виїжджає поверх усіх планет, і пригоди прокручуються
      І панель не вища за свої пригоди: під останнім рядом немає порожнього місця

    @ui @wip
    Сценарій: Коліщатко миші над пригодами
      Припустимо панель згорнута
      Коли дитина крутить коліщатко вниз над пригодами
      Тоді панель розгортається, а далі пригоди прокручуються
      Коли список на самому верху і дитина крутить коліщатко вгору
      Тоді панель згортається
      Коли дитина натискає язичок ще раз або крутить планети
      Тоді панель знову згорнута, а орбіта крутиться


## 📄 docs/specs/features/inactive-accounts.feature

### language: uk
### Погоджено власником 2026-12-01 («Неактивні акаунти — так і роби»). Кроки — api/…/bdd/InactiveSteps. COPPA § 312.10 (без безстрокового зберігання), GDPR ст. 5(1)(e).
Функціонал: Неактивні акаунти
  Як власник
  Я хочу, щоб дані родин, які давно не користуються Pulsar Kids, видалялися
  Щоб не зберігати дані дітей довше, ніж треба

  Rule: Про видалення попереджають листом за 30 днів

    @api
    Структура сценарію: Коли надходить лист
      Припустимо родина востаннє відкривала Pulsar Kids <давно> місяців тому
      Тоді лист-попередження <лист>

      Приклади:
        | давно | лист       |
        | 22    | не йде     |
        | 23    | йде раз    |

    @api
    Сценарій: Лист службовий — іде і тим, хто відписався від розсилок
      Припустимо родина відписалась від усіх розсилок і не заходила 23 місяці
      Тоді лист-попередження йде, а рекламних слів у ньому немає

  Rule: Акаунт видаляють не раніше ніж через 30 днів після листа, що справді надіслано

    @api
    Сценарій: Родина не повернулась
      Припустимо лист надіслано 30 днів тому і родина не заходила 24 місяці
      Тоді акаунт видаляється повністю, як із кабінету

    @api
    Сценарій: Родина повернулась
      Коли після листа хтось із родини відкриває кабінет або гру
      Тоді акаунт лишається, а відлік починається знову

    @api
    Сценарій: Лист не дійшов
      Припустимо лист повернувся або не надіслався
      Тоді акаунт не видаляється, а власник бачить його в адмінці

  Rule: Кого не чіпають

    @api
    Структура сценарію: Ці акаунти не видаляються самі
      Припустимо родина не заходила 24 місяці, і в неї <що>
      Тоді листа немає й акаунт лишається

      Приклади:
        | що                                  |
        | діє платна підписка                 |
        | подарований або засновницький план  |
        | план, якого не вдалося прочитати    |

  Rule: Власник керує

    @api
    Сценарій: Типово вимкнено
      Тоді видалення неактивних вимкнено, доки власник не ввімкне його в «Налаштуваннях»
      І в адмінці видно, кого й коли буде видалено


## 📄 docs/specs/features/info-programmes.feature

### language: uk
### Дві інформаційні програми листів родинам, які не грають (власник, 2026-12-08):
###  START_PROGRAM — дитина ще не почала (грала менше ніж у 3 різні дні): чому варто почати, цінності, які ситуації батьків
###  розв'язує гра; лист кожні 3 дні без гри.
###  RETURN_PROGRAM — дитина вже грала й перестала: що можна робити в грі й у кабінеті, цінності; лист кожні 5 днів без гри.
### Кожен лист — окремий шаблон Brevo з назвою START_PROGRAM-<тема> чи RETURN_PROGRAM-<тема>; надсилає наш сервер.
### Які листи вже пішли, знає лише Brevo (поля контакту). Програма залучення (дні 0–14) іде паралельно, але не в ту саму годину.
### Лише для родин на безкоштовному плані: у листах — безкоштовні переваги; платним пише PLAN_RHYTHM (власник, 2026-12-09).
### Дні гри рахуються щоразу, як сервер перевіряє листи, і їх ніколи не менше, ніж показують дані гри (власник, 2026-12-09).
### Кроки — api/…/bdd/ProgrammeSteps (правила `mail/core/Programmes`), сервіс — `mail/service/programmes/ProgrammeLetters`.
Функціонал: Інформаційні листи родинам, які не грають
  Як батьки
  Я хочу отримувати рідко й по одному корисні листи про гру, коли дитина не грає
  Щоб знати, що вміє гра й кабінет, і мати привід повернутися до навчання

  Передумова:
    Припустимо власник увімкнув інформаційні програми
    І родина підтвердила пошту й підписана на «Поради та спеціальні пропозиції»
    І зараз 19:00 за часом родини

  Rule: Програма родини — за кількістю днів, у які діти грали

    @api
    Структура сценарію: START чи RETURN
      Припустимо діти родини грали у <днів> різних днів
      Тоді родина в програмі <програма>
      Приклади:
        | днів | програма       |
        | 0    | START_PROGRAM  |
        | 2    | START_PROGRAM  |
        | 3    | RETURN_PROGRAM |
        | 12   | RETURN_PROGRAM |

    # Історії днів у базі немає: доводять гру дні, коли дитині розповідали факт гри, і тижні із завданнями
    # (у тижні без такого дня — щонайменше один день). Рахунок на контакті Brevo не буває меншим за це.
    @api
    Структура сценарію: Дні гри — не менше, ніж показують дані гри
      Припустимо у даних гри є завдання в <тижнів> різних тижнях
      І дитині розповідали факти в <днів> різні дні останнього з цих тижнів
      Тоді дані гри доводять <доведено> днів гри
      Приклади:
        | тижнів | днів | доведено |
        | 1      | 0    | 1        |
        | 1      | 4    | 4        |
        | 3      | 2    | 4        |

  Rule: START_PROGRAM — лист, коли 3 дні ніхто не грав і 3 дні не було листа цієї програми

    @api
    Структура сценарію: Чи йде лист START_PROGRAM
      Припустимо діти родини грали в 1 день
      І від реєстрації чи останньої гри минуло <без гри> днів
      І попередній лист START_PROGRAM був <лист>
      Тоді лист <йде>
      Приклади:
        | без гри | лист           | йде                |
        | 2       | ніколи         | не йде             |
        | 3       | ніколи         | іде: START_PROGRAM |
        | 7       | 2 дні тому     | не йде             |
        | 7       | 3 дні тому     | іде: START_PROGRAM |

  Rule: RETURN_PROGRAM — лист, коли 5 днів ніхто не грав і 5 днів не було листа цієї програми

    @api
    Структура сценарію: Чи йде лист RETURN_PROGRAM
      Припустимо діти родини грали в 6 днів
      І від останньої гри минуло <без гри> днів
      І попередній лист RETURN_PROGRAM був <лист>
      Тоді лист <йде>
      Приклади:
        | без гри | лист       | йде                 |
        | 4       | ніколи     | не йде              |
        | 5       | ніколи     | іде: RETURN_PROGRAM |
        | 9       | 4 дні тому | не йде              |
        | 10      | 5 днів тому | іде: RETURN_PROGRAM |

  Rule: Лист обирається випадково з тих, яких родина ще не отримувала; кожен — лише раз

    @api
    Сценарій: Лист не повторюється
      Припустимо у Brevo є шаблони START_PROGRAM-first-game, START_PROGRAM-kitchen-math, START_PROGRAM-native-language
      І родина вже отримала first-game і kitchen-math
      І діти родини грали в 0 днів
      І від реєстрації чи останньої гри минуло 4 днів
      Тоді іде лист START_PROGRAM-native-language

    @api
    Сценарій: Усі листи програми вже пішли
      Припустимо у Brevo є шаблони START_PROGRAM-first-game, START_PROGRAM-kitchen-math
      І родина вже отримала first-game і kitchen-math
      І діти родини грали в 0 днів
      І від реєстрації чи останньої гри минуло 30 днів
      Тоді лист не йде

    @api
    Сценарій: Новий шаблон із назвою програми входить у неї сам, вимкнений — ні
      Припустимо у Brevo є шаблони RETURN_PROGRAM-worksheets, RETURN_PROGRAM-themes
      І шаблон RETURN_PROGRAM-themes у Brevo вимкнено
      І родина вже отримала worksheets
      І діти родини грали в 6 днів
      І від останньої гри минуло 5 днів
      Тоді лист не йде

  Rule: Листи йдуть увечері за часом родини, з 17:00 до 21:00

    @api
    Структура сценарію: Година листа
      Припустимо діти родини грали в 0 днів
      І від реєстрації чи останньої гри минуло 4 днів
      І зараз <час> за часом родини
      Тоді лист <йде>
      Приклади:
        | час   | йде                |
        | 16:59 | не йде             |
        | 17:00 | іде: START_PROGRAM |
        | 20:59 | іде: START_PROGRAM |
        | 21:00 | не йде             |

  Rule: Поки родина в програмі залучення, лист іде щонайменше за годину до чи після її листа

    @api
    Структура сценарію: Лист залучення в ту саму пору
      Припустимо діти родини грали в 0 днів
      І від реєстрації чи останньої гри минуло 4 днів
      І листи залучення родині приходять щодня близько <залучення> за часом родини
      І зараз <час> за часом родини
      Тоді лист <йде>
      Приклади:
        | залучення | час   | йде                |
        | 19:00     | 18:30 | не йде             |
        | 19:00     | 20:00 | не йде             |
        | 19:00     | 17:30 | іде: START_PROGRAM |
        | 17:00     | 19:30 | іде: START_PROGRAM |
        | 10:00     | 19:00 | іде: START_PROGRAM |

  Rule: Лист отримують лише ті, хто його хоче

    @api
    Структура сценарію: Хто не отримує
      Припустимо діти родини грали в 0 днів
      І від реєстрації чи останньої гри минуло 4 днів
      І <стан>
      Тоді лист не йде
      Приклади:
        | стан                                             |
        | власник вимкнув інформаційні програми            |
        | родина відписалася від порад і пропозицій        |
        | родина ще не підтвердила пошту                   |
        | акаунт вимкнено                                  |
        | у Польщі родина не дала згоди на листи           |
        | родина платить за план                           |


## 📄 docs/specs/features/legal-notices.feature

### language: uk
### Погоджено власником 2026-12-01 («Повідомлення про зміни — ок так і роби»). Кроки — api/…/bdd/NoticeSteps; екрани (@ui @wip) —
### docs/test-cases/parents/cabinet.md.
### Умови обіцяють попередити за 14 днів, ціни — за 30, політика — до набуття чинності.
Функціонал: Повідомлення про зміни умов і політики
  Як власник
  Я хочу попередити всіх батьків про зміну умов, політики чи ціни і мати доказ цього
  Щоб зміна діяла законно

  Rule: Повідомлення створює власник

    @api
    Структура сценарію: Дата, з якої діє зміна
      Коли власник створює повідомлення про зміну: <що>, чинну через <днів> днів
      Тоді його <прийнято>

      Приклади:
        | що       | днів | прийнято                    |
        | умов     | 14   | прийнято                    |
        | умов     | 13   | відхилено: замало днів      |
        | ціни     | 30   | прийнято                    |
        | ціни     | 29   | відхилено: замало днів      |
        | політики | 1    | прийнято                    |

    @api
    Сценарій: Перед надсиланням власник бачить, скільком родинам воно піде
      Коли власник створює повідомлення
      Тоді він бачить текст трьома мовами й кількість родин
      І лист іде лише після «Надіслати»

  Rule: Лист іде всім, смуга стоїть у кабінеті

    @api
    Сценарій: Лист службовий
      Коли власник надсилає повідомлення
      Тоді лист мовою родини йде кожному незакритому акаунту, навіть тим, хто відписався від розсилок
      І в листі: що змінюється, з якої дати, посилання на текст, право відмовитись
      І рекламних слів у листі немає

    @ui @wip
    Сценарій: Смуга в кабінеті
      Коли батьки відкривають кабінет до дати зміни або вперше після неї
      Тоді вгорі смуга з тим самим текстом і кнопкою «Зрозуміло»
      І після «Зрозуміло» смуги більше немає

    @api
    Сценарій: Зміна ціни — лише тим, кого вона стосується
      Коли власник повідомляє про нову ціну Сімейного
      Тоді лист отримують лише родини з діючою підпискою на Сімейний

  Rule: Є доказ

    @api
    Сценарій: Журнал
      Тоді в адмінці видно, кому й коли надіслано лист і хто натиснув «Зрозуміло»
      І листи, що не надіслались, можна переслати

    @api
    Сценарій: Нова родина старих повідомлень не бачить
      Припустимо родина зареєструвалась після надсилання
      Тоді ні листа, ні смуги в неї немає


## 📄 docs/specs/features/locked-games.feature

### language: uk
### Закрита планом гра: що бачить дитина, і вечірній лист батькам. Погоджено власником 2026-11-29.
### Текст для дитини нейтральний: без «поклич маму», без планів і цін (директива 2005/29/ЄС, дод. I, п. 28 — заборона прямо
### закликати дитину вмовити батьків купити). Власник 2026-11-29: «робити, як вважаєш, відповідно до закону».
### Лист — через модуль листів (черга, часовий пояс і відписка вже там); за замовчуванням увімкнений (власник 2026-11-29).
### @wip — кроків Cucumber/Playwright ще немає; перевіряють: PlanRightsTest і ApiTest «aGameClosedInThePlan…» (api), TC-PLAN-006, 008.
Функціонал: Закрита гра й вечірній лист батькам
  Як батьки
  Я хочу, щоб дитина не бачила нічого про оплату, а я знав, що її цікавить
  Щоб вирішувати про план самому

  Rule: У дитячому профілі ніколи немає вікна планів, цін, оплати чи посилань на них
    @ui @wip
    Сценарій: Дитина торкається закритої гри
      Припустимо у плані родини гра "history:dinosaurs" закрита
      Коли дитина торкається гри "history:dinosaurs"
      Тоді дитина бачить і чує «Ця гра поки що закрита. Підійди до батьків — вони можуть тобі допомогти! А поки обери іншу.»
      І під ним — неозвучений рядок «Ви зараз на плані «…», який має обмеження за іграми»
      І єдина кнопка — «Добре»

    @ui @wip
    Сценарій: Адреса закритої гри
      Коли дитина відкриває закриту гру за прямою адресою
      Тоді гра не починається, а дитина бачить те саме вікно

  Rule: Закриту гру не можна почати й в обхід картки
    @api @wip
    Сценарій: Сервер теж тримає межу
      Припустимо у плані родини гра "history:dinosaurs" закрита
      Коли дитина починає сеанс гри "history:dinosaurs"
      Тоді сеанс не починається

  Rule: Гра потрапляє в лист після 3 торкань і не частіше ніж раз на 3 дні
    @api @wip
    Структура сценарію: Чи є гра в листі
      Припустимо дитина торкнулася закритої гри <торкань> разів, попередній лист про неї — <попередній>
      Тоді гра в сьогоднішньому листі — <у листі>
      Приклади:
        | торкань | попередній     | у листі |
        | 2       | не було        | ні      |
        | 3       | не було        | так     |
        | 3       | 2 дні тому     | ні      |
        | 3       | 3 дні тому     | так     |

  Rule: Один лист на акаунт за вечір, 19:00–20:00 за часом батьків
    @api @wip
    Сценарій: Кілька ігор і дітей — один лист
      Припустимо двоє дітей родини торкнулися по 3 рази трьох закритих ігор
      Коли в батьків настає 19:00
      Тоді батькам іде рівно один лист із трьома іграми
      І лічильники цих ігор починаються з нуля

  Rule: Гра, яку тим часом відкрили, у лист не йде
    @api @wip
    Сценарій: План змінився до вечора
      Припустимо дитина торкнулася закритої гри 3 рази
      Коли батьки переходять на "Сімейний" до 19:00
      Тоді листа немає

  Rule: Лист увімкнено за замовчуванням; вимкнути можна в «Розсилці» або одним натиском у листі без входу
    @api @wip
    Структура сценарію: Відписка
      Припустимо батьки вимкнули лист про закриті ігри <де>
      І дитина торкнулася закритої гри 3 рази
      Тоді листа немає
      Приклади:
        | де           |
        | у «Розсилці» |
        | у листі      |

  Rule: Торкання зберігаються, поки є профіль дитини, і видаляються разом із ним
    @api @wip
    Сценарій: Видалення профілю
      Припустимо дитина торкнулася закритої гри 3 рази
      Коли батьки видаляють профіль дитини
      Тоді про торкання цієї дитини нічого не збережено


## 📄 docs/specs/features/mail-subscriptions-brevo.feature

### language: uk
### Погоджено власником 2026-12-07: «так доробляй, весь механізм роботи з підписками перенось в brevo»; «не треба
### ніяких бекапів… ерор в консоль». Питання було: «в брево також можна налаштувати хто на які види листів
### підписується і не тримати цю інформацію в нас в базі?»
### Підписка на кожен вид листів — це список Brevo (тека «Pulsar Kids»): «Звіт про дитину», «Новини», «Поради й
### пропозиції», «Закриті ігри». Блок-лист Brevo («відписатись від усього» в листі Brevo) зупиняє новини й пропозиції.
### Наша база підписок не тримає (колонки digest_emails, marketing_emails, offer_emails, blurred_game_emails видалено
### 2026-12-08). У базі — лише доказ згоди на
### пропозиції (offer_consent_at/_basis, GDPR/COPPA) і часовий пояс звіту.
### Без Brevo (вимкнено чи не відповідає) запасного варіанту немає: помилка в журналі сервера, листи, що питають
### підписку, чекають, кабінет каже, що налаштування листів зараз не відкрити. Опис — docs/architecture/emails.md.
### @api — Cucumber + справжній API з підробленим Brevo (api/…/bdd/BrevoSteps); сценарії без підробленого Brevo
### тримають списки в пам'яті (api/…/support/StubSwitches).
Функціонал: Хто які листи отримує, знає тільки Brevo
  Як власник Pulsar Kids
  Я хочу, щоб підписки родин на кожен вид листів жили в списках Brevo, а не в нашій базі
  Щоб не тримати дві копії згод, які розходяться, і бачити й міняти їх там само, де листи

  Rule: Кожен вид листів — свій список Brevo

    @api
    Сценарій: Вибір у реєстрації одразу в списках Brevo
      Дано синхронізацію з Brevo увімкнено
      Коли відвідувач починає демо в Brevo з адресою "mama-yes@example.com" і погоджується на листи
      Тоді контакт "mama-yes@example.com" у списках «Звіт про дитину», «Закриті ігри», «Новини», «Поради й пропозиції»
      Коли відвідувач починає демо в Brevo з адресою "mama-no@example.com" і відмовляється від листів
      Тоді контакт "mama-no@example.com" у списках «Звіт про дитину», «Закриті ігри»
      І контакт "mama-no@example.com" не в списках «Новини», «Поради й пропозиції»

    @api
    Сценарій: Перемикач у кабінеті одразу міняє список у Brevo
      Дано синхронізацію з Brevo увімкнено
      І демо почали в Brevo з адресою "mama-switch@example.com"
      Коли батьки вимикають «Новини» в кабінеті
      Тоді контакт "mama-switch@example.com" не в списках «Новини»
      І кабінет показує «Новини» вимкненими

    @api
    Сценарій: Кабінет показує підписки такими, як вони в Brevo
      Дано синхронізацію з Brevo увімкнено
      І демо почали в Brevo з адресою "mama-brevo@example.com"
      І в самому Brevo "mama-brevo@example.com" прибрали зі списку «Звіт про дитину», і минуло кілька хвилин
      Коли батьки відкривають «Розсилку» в кабінеті
      Тоді кабінет показує «Звіт про дитину» вимкненим

    @api
    Сценарій: Brevo не відповідає — налаштування листів не відкрити, і це помилка
      Дано синхронізацію з Brevo увімкнено
      І демо почали в Brevo з адресою "mama-down@example.com"
      І Brevo перестав відповідати
      Коли батьки відкривають «Розсилку» в кабінеті
      Тоді кабінет відповідає помилкою "subscriptions_unavailable"

  Rule: Лист сервера йде лише тому, хто в його списку

    @api
    Сценарій: Новини не йдуть тому, кого немає в списку «Новини»
      Дано синхронізацію з Brevo увімкнено
      І демо почали в Brevo з адресою "mama-nonews@example.com"
      І акаунт підтверджують
      І батьки вимикають «Новини» в кабінеті
      Коли в черзі є лист новин для цього акаунта і минає прохід відправки
      Тоді лист новин пропущено

    @api
    Сценарій: Brevo не відповідає — лист чекає, а не йде без згоди
      Дано синхронізацію з Brevo увімкнено
      І демо почали в Brevo з адресою "mama-wait@example.com"
      І акаунт підтверджують
      І Brevo перестав відповідати
      Коли в черзі є лист новин для цього акаунта і минає прохід відправки
      Тоді лист новин чекає в черзі

  Rule: Відписка — у Brevo

    @api
    Сценарій: «Відписатись від усього» в листі Brevo — новини й пропозиції стоп, у нашій базі нічого
      Дано синхронізацію з Brevo увімкнено
      І демо почали в Brevo з адресою "mama-unsub-all@example.com"
      Коли Brevo повідомляє вебхуком, що "mama-unsub-all@example.com" відписалася
      Тоді в акаунті вимкнено «Поради й пропозиції» і «Новини»
      І звіт про дитину лишається увімкненим
      І згоди на поради в акаунті немає

    @api
    Сценарій: Адреса без акаунта просить більше не писати — вона в блок-листі Brevo
      Дано синхронізацію з Brevo увімкнено
      Коли "stranger@example.com" просить більше не писати за посиланням з листа
      Тоді адреса "stranger@example.com" у блок-листі Brevo
      І в нашій базі цієї адреси немає

  Rule: Згода на пропозиції лишається доведеною

    @api
    Сценарій: Батьки погоджуються на пропозиції в кабінеті — список у Brevo, доказ у нас
      Дано синхронізацію з Brevo увімкнено
      І відвідувач починає демо в Brevo з адресою "mama-later@example.com" і відмовляється від листів
      Коли батьки вмикають «Поради й пропозиції» в кабінеті
      Тоді контакт "mama-later@example.com" у списках «Поради й пропозиції»
      І згоду на поради записано з підставою "answer"


## 📄 docs/specs/features/mistake-analytics.feature

### language: uk
### Перші й повторні помилки в кабінеті батьків. Погоджено власником 2026-11-29.
### Дитина цього не бачить; слова «помилка» й «неправильно» у дитячому просторі немає.
### @wip — кроків Cucumber/Playwright ще немає; перевіряють: game/tests/quality.test.ts, ApiTest «aGameClosedInThePlan…», TC-PLAN-010.
Функціонал: Аналітика помилок для батьків
  Як батьки
  Я хочу бачити, що дитині вдається одразу, а що ще важко
  Щоб допомогти там, де треба

  Rule: Завдання без помилки — «одразу»; перша помилка в завданні — «перша»; кожна наступна в тому самому завданні — «повторна»
    @api @wip
    Структура сценарію: Як рахується завдання
      Припустимо дитина в одному завданні помилилась <помилок> разів
      Тоді до підсумку гри додано: одразу <одразу>, перших <перших>, повторних <повторних>
      Приклади:
        | помилок | одразу | перших | повторних |
        | 0       | 1      | 0      | 0         |
        | 1       | 0      | 1      | 0         |
        | 3       | 0      | 1      | 2         |

  Rule: Підсумок видно там, де план показує прогрес; інакше картка заблюрена із замком
    @ui @wip
    Структура сценарію: Хто бачить
      Припустимо родина на плані "<план>"
      Тоді картка якості завдань у кабінеті — <стан>
      Приклади:
        | план         | стан      |
        | Безкоштовний | заблюрена |
        | Базовий      | заблюрена |
        | Сімейний     | відкрита  |
        | Максимальний | відкрита  |


## 📄 docs/specs/features/one-game-session.feature

### language: uk
### Погоджено власником 2026-11-26 (межа тиші — 1 хвилина).
### Причина: 26.11.2026 у дитини (акаунт 49) прогрес став нулем, бо стара вкладка кабінету
### записала свою копію поверх гри.
### @api — Cucumber проти справжнього API (api/…/bdd/OneGameSteps). Те, що бачить людина на екрані
### (@ui @wip), поки перевіряється вручну: docs/test-cases/api/state.md.
Функціонал: Одна гра дитини за раз
  Як батьки
  Я хочу, щоб дитина грала лише на одному пристрої за раз і щоб я міг вийти на всіх пристроях
  Щоб прогрес дитини ніколи не губився і я знав, де відкрито акаунт

  Передумова:
    Припустимо в родині є діти Дем'ян і Оля

  Rule: Гра однієї дитини відкрита лише на одному пристрої

    @api
    Сценарій: Другий пристрій не відкриває гру, поки на першому грають
      Припустимо Дем'ян грає на телефоні А
      Коли через 10 секунд Дем'ян входить у гру на телефоні Б
      Тоді телефон Б показує «Хтось уже грає в цю гру на іншому пристрої. Тут почати гру не можна.»
      І телефон Б не може записати прогрес Дем'яна
      І гра на телефоні А триває, а прогрес Дем'яна не змінюється

    @api
    Сценарій: Батьки, що відкривають гру дитини зі свого акаунта, теж бачать, що дитина вже грає
      Припустимо Дем'ян грає на телефоні А
      Коли батьки на планшеті вибирають Дем'яна у «Хто грає?»
      Тоді планшет показує «Хтось уже грає в цю гру на іншому пристрої. Тут почати гру не можна.»

    @api
    Сценарій: Дві дитини однієї родини грають одночасно
      Припустимо Дем'ян грає на телефоні А
      Коли Оля входить у свою гру на телефоні Б
      Тоді Оля грає на телефоні Б

    @ui @wip
    Сценарій: Оновлення сторінки на тому самому пристрої не вважається іншим пристроєм
      Припустимо Дем'ян грає на телефоні А
      Коли він оновлює сторінку
      Тоді гра відкривається, а прогрес на місці

    @ui @wip
    Сценарій: Друга вкладка на тому самому пристрої — як інший пристрій
      Припустимо Дем'ян грає на телефоні А
      Коли на тому самому телефоні відкривають гру Дем'яна в новій вкладці
      Тоді нова вкладка показує «Хтось уже грає в цю гру на іншому пристрої. Тут почати гру не можна.»

  Rule: Гра звільняється, коли з неї вийшли або пристрій мовчить 1 хвилину

    @api
    Сценарій: Після виходу з гри на першому пристрої можна грати на другому
      Припустимо Дем'ян грав на телефоні А і вийшов з гри
      Коли Дем'ян входить у гру на телефоні Б
      Тоді Дем'ян грає на телефоні Б

    @api
    Структура сценарію: Пристрій закрили, не вийшовши з гри
      Припустимо Дем'ян грав на телефоні А і закрив браузер, не вийшовши
      Коли через <мовчання> Дем'ян входить у гру на телефоні Б
      Тоді телефон Б <результат>

      Приклади:
        | мовчання   | результат               |
        | 30 секунд  | каже, що хтось уже грає |
        | 59 секунд  | каже, що хтось уже грає |
        | 60 секунд  | відкриває гру           |
        | 600 секунд | відкриває гру           |

    @api
    Сценарій: Телефон, з якого гру перехопили після мовчання, більше нічого не записує
      Припустимо Дем'ян грав на телефоні А, телефон А мовчав 1 хвилину, і Дем'ян почав грати на телефоні Б
      Коли телефон А знову оживає
      Тоді телефон А дізнається, що гру відкрито на іншому пристрої
      І телефон А не може записати прогрес Дем'яна

  Rule: Батьки можуть вийти на всіх пристроях

    @api
    Сценарій: «Вийти на всіх пристроях» закінчує всі сесії родини, крім цієї
      Припустимо Дем'ян грає на телефоні А
      І Оля грає на телефоні Б
      І кабінет батьків відкрито ще й на ноутбуці
      Коли батьки на планшеті натискають «Вийти на всіх пристроях»
      Тоді телефони А і Б і ноутбук повертаються до сторінки входу
      І батьки на планшеті лишаються в кабінеті
      І прогрес Дем'яна та Олі збережено до останнього пройденого завдання

    @api
    Сценарій: Після «Вийти на всіх пристроях» дитина одразу може почати гру на іншому пристрої
      Припустимо Дем'ян грає на телефоні А
      І батьки на планшеті натискають «Вийти на всіх пристроях»
      Коли Дем'ян входить у гру на телефоні Б
      Тоді Дем'ян грає на телефоні Б

  Rule: Кабінет батьків не змінює прогрес дитини, хіба що батьки самі переставили крок гри

    @api
    Сценарій: Стара вкладка кабінету зберігає налаштування, а прогрес дитини лишається
      Припустимо батьки відкрили кабінет, коли в Дем'яна було 0 завдань
      І потім Дем'ян пройшов 104 завдання на телефоні
      Коли батьки в тій самій вкладці кабінету вимикають звук для Дем'яна і зберігають
      Тоді у Дем'яна вимкнено звук
      І у Дем'яна 104 завдання, той самий прогрес ігор і ті самі скарби

    @api
    Сценарій: Крок гри, який батьки переставили самі, змінюється, а решта прогресу лишається
      Припустимо батьки відкрили кабінет, коли в Дем'яна було 0 завдань
      І потім Дем'ян пройшов 104 завдання на телефоні
      Коли батьки в тій самій вкладці кабінету ставлять Дем'янові «Додавання» на крок 7 і зберігають
      Тоді у Дем'яна «Додавання» на кроці 7
      І у Дем'яна 104 завдання і той самий прогрес інших ігор


## 📄 docs/specs/features/plan-change.feature

### language: uk
### Зміна платного плану: вниз — з кінця оплаченого періоду, вгору — одразу, із заліком невикористаних днів; на Безкоштовний —
### лише скасуванням підписки (власник, 2026-11-30: «перехід із сімейного на базовий — просто перехід на нижчий з перевіркою
### кількості дітей і якщо їх забагато, щоб можна було вибрати, яких видалити»; «заборонимо переходити з будь-якого платного
### на безкоштовний, це можливо тільки через скасування плану»).
### Вниз — розклад підписки Stripe (Subscription Schedule): теперішня фаза до кінця періоду, далі фаза Базового. Перемикає й
### списує Stripe; наша база нічого про це не тримає. Опис — docs/architecture/api-code-implementation/billing.md.
Функціонал: Зміна платного плану
  Як батьки
  Я хочу перейти на дешевший план без втрати оплаченого, а на дорожчий — не платити двічі за ті самі дні
  Щоб міняти план без страху

  Rule: Вниз — новий план починається, коли закінчиться оплачений період; до того все працює як є, а зайві профілі стираються в день переходу
    @api @stripe
    Сценарій: Сімейний → Базовий
      Припустимо власник уперше вмикає оплату
      І родина "c-down@example.com" має оплачену Family з оплатою "year"
      І в родини "c-down@example.com" є діти "Оля" і "Тарас" з прогресом у грі
      Коли родина "c-down@example.com" переходить на Базовий з оплатою "month" і видаляє дитину "Тарас"
      Тоді план родини "c-down@example.com" — "family"
      І родина "c-down@example.com" чекає на Базовий з оплатою "month"
      І родина "c-down@example.com" бачить дітей "Оля" і "Тарас"
      Коли в родини "c-down@example.com" настає день переходу
      Тоді план родини "c-down@example.com" — "basic"
      І родина "c-down@example.com" бачить лише дитину "Оля"
      І Базовий родини "c-down@example.com" оплачено

    @api @stripe
    Сценарій: Перехід у пробному періоді
      Припустимо власник уперше вмикає оплату
      І родина "c-trial@example.com" має Family з оплатою "month"
      Коли родина "c-trial@example.com" переходить на Базовий з оплатою "year"
      Тоді план родини "c-trial@example.com" — "family"
      І родина "c-trial@example.com" чекає на Базовий з оплатою "year"

  Rule: Дітей, яким у Базовому немає місця, батьки вибирають одразу
    @api @stripe
    Сценарій: Не вибрано, кого видалити
      Припустимо власник уперше вмикає оплату
      І родина "c-kids@example.com" має Family з оплатою "month"
      І в родини "c-kids@example.com" є діти "Оля" і "Тарас" з прогресом у грі
      Коли родина "c-kids@example.com" просить Базовий, не вибравши, кого видалити
      Тоді відповідь — "children_in_use"
      І родина "c-kids@example.com" не чекає на інший план

  Rule: До дня переходу його можна скасувати, і все лишається як було
    @api @stripe
    Сценарій: Передумали
      Припустимо власник уперше вмикає оплату
      І родина "c-keep@example.com" має Family з оплатою "month"
      Коли родина "c-keep@example.com" переходить на Базовий з оплатою "month"
      І родина "c-keep@example.com" відновлює підписку
      Тоді родина "c-keep@example.com" не чекає на інший план

    @api @stripe
    Сценарій: Скасували зовсім
      Припустимо власник уперше вмикає оплату
      І родина "c-cancel@example.com" має Family з оплатою "month"
      Коли родина "c-cancel@example.com" переходить на Базовий з оплатою "month"
      І родина "c-cancel@example.com" скасовує підписку з причиною "unused"
      Тоді Family родини "c-cancel@example.com" очікує скасування, після нього — "free"
      І родина "c-cancel@example.com" не чекає на інший план

    @api @stripe
    Сценарій: Відмова від договору, коли перехід уже вибрано
      Припустимо власник уперше вмикає оплату
      І родина "c-withdraw@example.com" має Family з оплатою "month"
      Коли родина "c-withdraw@example.com" переходить на Базовий з оплатою "month"
      І родина "c-withdraw@example.com" відмовляється від договору
      Тоді у Stripe Family родини "c-withdraw@example.com" закінчено одразу

  # Вгору (Базовий → Сімейний) — одразу, залишок Базового зменшує наступні рахунки: docs/specs/features/four-plans.feature.
  # Вікна кабінету: картка «Безкоштовний» для платної родини не вибирається; «Базовий» на Сімейному — вікно з датою, сумою
  # й дітьми, без причин і знижки: docs/test-cases/parents/plans.md, TC-PLAN-018, TC-PLAN-019.


## 📄 docs/specs/features/plan-offer.feature

### language: uk
### Безкоштовний план видно всім, а вікно планів саме нагадує про платні. Погоджено власником 2026-11-30.
### План — у Stripe; видимість плану — `wk_plans.on_site` / `on_paywall`; «більше не показувати» — налаштування акаунта
### (`wk_parents.plan_offer_off`, `PUT /api/state/prefs { planOfferOff }`), діє на всіх пристроях.
### «Вхід» — вхід в акаунт (`logins` у `GET /api/state`), як у майстра першої дитини; перезавантаження сторінки — не вхід.
### Число ігор на картці плану — з адмінки: відкриті в плані з тих, що є в мові (без схованих у «Доступності»).
### Ціни не змінюються.
### @wip — кроків ще немає (потрібна справжня оплата чи вимкнений платний режим): коли вікно відкривається —
### game/tests/plan-offer.test.ts, числа ігор — PlanRightsTest і packages/plans/tests/plans.test.ts, руками — TC-PLAN-011…013.
Функціонал: Безкоштовний план і пропозиція планів у кабінеті
  Як власник Pulsar Kids
  Я хочу, щоб родина одразу мала Безкоштовний план і знала про платні
  Щоб почати було легко, а перейти на платний можна було будь-коли

  Rule: Безкоштовний план видно на сайті й у вікні планів
    @api @wip
    Структура сценарію: Де видно плани
      Припустимо увімкнено тестовий режим оплати
      Коли плани дивиться "<хто>"
      Тоді видно плани "Безкоштовний", "Базовий" і "Сімейний", а "Максимальний" — ні
      Приклади:
        | хто               |
        | відвідувач сайту  |
        | батьки в кабінеті |

  Rule: Картка плану каже, скільки ігор він відкриває, — число з адмінки
    @api @wip
    Сценарій: Власник закрив ігри в Безкоштовному
      Припустимо в мові є 50 ігор, і власник відкрив у Безкоштовному 20
      Тоді картка "Безкоштовний" каже «20 ігор із 50», а "Базовий" — «Усі 50 ігор»

  Rule: Безкоштовний план вмикається сам під час реєстрації, без картки й без вибору
    @api @stripe
    Сценарій: Нова родина
      Припустимо увімкнено тестовий режим оплати
      Коли нова родина "o-new@example.com" реєструється
      Тоді план родини "o-new@example.com" — "free"

    @ui @stripe @wip
    Сценарій: У вікні планів Безкоштовний позначено як вибраний
      Припустимо родина "o-cur@example.com" на Безкоштовному
      Коли батьки відкривають «Змінити план»
      Тоді картка "Безкоштовний" позначена як поточний план, а її кнопка неактивна
      І галочки «Більше не показувати ці пропозиції» немає

  Rule: Вікно планів відкривається саме з другого входу на Безкоштовному або Базовому, і ніколи на Сімейному чи Максимальному
    @ui @stripe
    Структура сценарію: Коли вікно відкривається саме
      Припустимо родина на плані "<план>"
      Коли батьки входять у кабінет <вхід> раз
      Тоді вікно планів саме <результат>
      Приклади:
        | план         | вхід | результат          |
        | Безкоштовний | 1    | не відкривається   |
        | Безкоштовний | 2    | відкривається      |
        | Безкоштовний | 5    | відкривається      |
        | Максимальний | 2    | не відкривається   |

    @ui @stripe @wip
    Структура сценарію: Те саме на оплачених планах
      Припустимо родина оплатила "<план>"
      Коли батьки входять у кабінет <вхід> раз
      Тоді вікно планів саме <результат>
      Приклади:
        | план         | вхід | результат          |
        | Базовий      | 1    | не відкривається   |
        | Базовий      | 2    | відкривається      |
        | Сімейний     | 2    | не відкривається   |

    @ui @stripe @wip
    Сценарій: Пробний період Сімейного — це Сімейний
      Припустимо родина "o-trial@example.com" має Сімейний у пробному періоді
      Коли батьки входять у кабінет вдруге
      Тоді вікно планів саме не відкривається

    @ui @stripe @wip
    Сценарій: Реєстрація з картки Безкоштовного на сайті
      Коли родина вибирає на сайті "Безкоштовний" і реєструється
      Тоді план родини — "free"
      І вікно планів саме не відкривається до другого входу

    @ui @wip
    Сценарій: Платний режим вимкнено
      Припустимо платний режим вимкнено
      Коли батьки входять у кабінет вдруге
      Тоді вікно планів саме не відкривається

  Rule: Галочка внизу вікна вимикає автоматичний показ назавжди й на всіх пристроях; без неї вікно повернеться
    @ui @stripe
    Структура сценарію: Закрити вікно
      Припустимо вікно планів відкрилося саме
      Коли батьки закривають його <як> <галочка>
      І входять знову
      Тоді вікно планів саме <результат>
      Приклади:
        | як              | галочка             | результат        |
        | хрестиком       | без галочки         | відкривається    |
        | клавішею Escape | без галочки         | відкривається    |
        | хрестиком       | з галочкою          | не відкривається |
        | клавішею Escape | з галочкою          | не відкривається |

    @api
    Сценарій: Налаштування на сервері
      Коли батьки зберігають «Більше не показувати ці пропозиції» для акаунта "o-off@example.com"
      Тоді збережений стан акаунта каже, що пропозицію вимкнено
      І сесія дитини цього змінити не може

    @ui @stripe @wip
    Сценарій: Вимкнене вікно відкривається лише з волі батьків
      Припустимо батьки вимкнули автоматичний показ
      Коли батьки натискають «Змінити план», або приходять з листа про закриті ігри чи з посилання з оферою
      Тоді вікно планів відкривається

  Rule: Посилання важливіше за нагадування, а за один вхід вікно саме відкривається раз
    @ui @stripe @wip
    Сценарій: Вхід за посиланням з оферою
      Припустимо родина на плані "Безкоштовний"
      Коли батьки входять вдруге за посиланням на оплату "Сімейний"
      Тоді відкривається оплата "Сімейний", а не вікно планів

    @ui @stripe
    Сценарій: Родина без дитини
      Припустимо родина на плані "Безкоштовний" ще не має дитини
      Коли батьки входять вдруге
      Тоді спершу відкривається вікно планів
      І після його закриття — майстер першої дитини

    @ui @stripe
    Сценарій: Перезавантаження сторінки
      Припустимо батьки закрили вікно планів без галочки
      Коли батьки перезавантажують кабінет
      Тоді вікно планів саме не відкривається


## 📄 docs/specs/features/plan-rhythm-programme.feature

### language: uk
### Погоджено власником 2026-12-09.
### Програма PLAN_RHYTHM — листи родинам на платному плані за тим, як діти відвідують гру (власник, 2026-12-09:
### усі чотири стани; без знижок; багато варіацій, бо діти можуть не повертатись декілька разів; рахувати на всю
### родину; без імені дитини — «давно вас не бачили», «чи чули про таку гру»; ці листи — про ігри, а DISCOVER — про
### те, що батьки можуть налаштувати й як).
### Кожен лист — про одну гру: шаблон Brevo PLAN_RHYTHM-<гра> (напр. PLAN_RHYTHM-math-shop). Стан родини обирає лише
### перший рядок і тему листа (HOOK, SUBJECT_HOOK — тексти в messages/mail-rhythm*.properties, по кілька варіантів на стан).
### Варіації — це самі ігри: їх десятки, тож листи не повторюються й тоді, коли діти затихають знову й знову.
### У листах — жодних безкоштовних переваг, знижок, «зайняти дитину», тиску «не перерви серію» чи провини батьків.
### Дні гри за останні 35 днів (PLAY_DAY_LIST) і що вже пішло (PLAN_RHYTHM_SENT, PLAN_RHYTHM_AT, PLAN_RHYTHM_STAGE)
### знає лише Brevo (поля контакту); нашої бази програма не змінює. Разом із нею DISCOVER знову йде лише тим, хто
### грає, і говорить про налаштування й кабінет — теми про галактики переходять сюди (discover-programme.feature).
Функціонал: Листи родинам на платному плані за відвідуваністю гри
  Як батьки, що платять за Pulsar Kids
  Я хочу час від часу дізнаватися про ігри, яких мої діти ще не пробували, — і саме тоді, коли гра випала з нашого тижня
  Щоб діти отримували від плану все, за що ми платимо

  Передумова:
    Припустимо власник увімкнув програму PLAN_RHYTHM
    І родина на плані Сімейний
    І родина підтвердила пошту й підписана на «Поради та спеціальні пропозиції»
    І зараз 19:00 за часом родини, вівторок

  Rule: Програма лише для платного плану; безкоштовним — START_PROGRAM, RETURN_PROGRAM і DISCOVER

    @api
    Структура сценарію: Хто отримує
      Припустимо родина на плані <план>
      І діти родини востаннє грали 5 днів тому
      Тоді лист PLAN_RHYTHM <йде>
      Приклади:
        | план         | йде    |
        | Базовий      | іде    |
        | Сімейний     | іде    |
        | Макс         | іде    |
        | Безкоштовний | не йде |

    @api
    Структура сценарію: Хто не отримує
      Припустимо діти родини востаннє грали 5 днів тому
      І <стан>
      Тоді лист PLAN_RHYTHM не йде
      Приклади:
        | стан                                       |
        | власник вимкнув програму PLAN_RHYTHM       |
        | родина відписалася від порад і пропозицій  |
        | родина ще не підтвердила пошту             |
        | акаунт вимкнено                            |
        | у Польщі родина не дала згоди на листи     |

  Rule: Стан — на всю родину: день гри — день, коли грала будь-яка дитина; одночасно один стан, у порядку D → A → B → C

    @api
    Структура сценарію: Стан родини
      Припустимо діти родини грали в дні: <дні гри>
      І до списання за план <до списання>
      Тоді родина у стані <стан>
      Приклади:
        | дні гри                                   | до списання | стан                   |
        | 6 днів тому, 7, 8, 9                      | 20 днів     | A — затихли            |
        | 2 дні тому, 10 днів тому                  | 20 днів     | B — грають рідко       |
        | 1 день тому, 3, 5, 8, 10, 12              | 20 днів     | C — грають регулярно   |
        | 1 день тому, 3, 5                         | 20 днів     | немає                  |
        | 6 днів тому, 20                           | 7 днів      | D — скоро продовження  |
        | 1 день тому, 3, 5, 8, 10, 12              | 7 днів      | C — грають регулярно   |
        | ніколи                                    | 20 днів     | A — затихли            |

    # A — затихли: 5 днів і більше ніхто з дітей не грав (хто не грав ніколи — від початку плану).
    # B — грали в 1–2 дні за останні 14, востаннє — сьогодні, вчора чи позавчора (лист, поки гра свіжа, задовго до листа затишшя).
    # C — щонайменше 3 дні гри в кожному з двох останніх тижнів (по 7 днів).
    # D — до списання 7 днів чи менше, план продовжиться (не скасований), а за останні 30 днів діти грали менше ніж у 4 дні.
    # Решта (грають, але ще не два тижні поспіль) — без листа цієї програми; їм пише DISCOVER.

  Rule: A — затихли: три листи, через 5, 12 і 26 днів без гри; далі тиша, поки діти знову не пограють

    @api
    Структура сценарію: Етапи затишшя
      Припустимо діти родини востаннє грали <без гри> днів тому
      І в цьому затишші родині вже пішли етапи: <пішли>
      Тоді <лист>
      Приклади:
        | без гри | пішли                     | лист                          |
        | 4       | жодного                   | лист PLAN_RHYTHM не йде       |
        | 5       | жодного                   | іде лист етапу quiet-1        |
        | 11      | quiet-1                   | лист PLAN_RHYTHM не йде       |
        | 12      | quiet-1                   | іде лист етапу quiet-2        |
        | 26      | quiet-1, quiet-2          | іде лист етапу quiet-3        |
        | 60      | quiet-1, quiet-2, quiet-3 | лист PLAN_RHYTHM не йде       |

    @api
    Сценарій: Діти пограли — наступне затишшя знову починається з першого етапу
      Припустимо у попередньому затишші родині пішли етапи quiet-1, quiet-2
      І потім діти пограли, а тепер знову не грають 5 днів
      Тоді іде лист етапу quiet-1

  Rule: B — грають рідко: лист не частіше ніж раз на 14 днів

    @api
    Структура сценарію: Пауза листів «рідко»
      Припустимо діти родини грали в дні: 2 дні тому, 10 днів тому
      І попередній лист етапу rare був <лист>
      Тоді лист PLAN_RHYTHM <йде>
      Приклади:
        | лист         | йде    |
        | ніколи       | іде    |
        | 13 днів тому | не йде |
        | 14 днів тому | іде    |

  Rule: C — грають регулярно: лист раз на 30 днів

    @api
    Структура сценарію: Пауза листів «регулярно»
      Припустимо діти родини грали в дні: 1 день тому, 3, 5, 8, 10, 12
      І попередній лист етапу regular був <лист>
      Тоді лист PLAN_RHYTHM <йде>
      Приклади:
        | лист         | йде    |
        | ніколи       | іде    |
        | 29 днів тому | не йде |
        | 30 днів тому | іде    |

  Rule: D — скоро продовження: один лист за період оплати, без знижки

    @api
    Структура сценарію: Лист перед списанням
      Припустимо діти родини грали в дні: 1 день тому, 3, 5
      І до списання за план <до списання>
      І план <скасовано>
      І у цьому періоді оплати лист етапу renewal <був>
      Тоді лист PLAN_RHYTHM <йде>
      Приклади:
        | до списання | скасовано                  | був    | йде    |
        | 8 днів      | продовжиться               | не був | не йде |
        | 7 днів      | продовжиться               | не був | іде    |
        | 3 дні       | продовжиться               | був    | не йде |
        | 7 днів      | скасовано з кінцем періоду | не був | не йде |

    @api
    Сценарій: У листі перед списанням немає знижки
      Припустимо діти родини грали в дні: 1 день тому, 3, 5
      І до списання за план 7 днів
      Тоді у листі немає промокоду й знижки

  Rule: Кожен лист — про одну гру, у яку діти родини ще не грали; стан обирає лише перший рядок і тему

    @api
    Сценарій: Гра, у яку ще ніхто з дітей не грав
      Припустимо у Brevo є шаблони PLAN_RHYTHM-math-shop, PLAN_RHYTHM-geography-map, PLAN_RHYTHM-logic-maze
      І діти родини грали в math-shop і geography-map
      І діти родини востаннє грали 5 днів тому
      Тоді іде лист PLAN_RHYTHM-logic-maze

    @api
    Сценарій: Гра, якої немає в плані родини, не пропонується
      Припустимо у Brevo є шаблони PLAN_RHYTHM-math-shop, PLAN_RHYTHM-art-mixer
      І родина на плані Базовий, у якому немає art-mixer
      І діти родини грали в math-shop
      І діти родини востаннє грали 5 днів тому
      Тоді лист PLAN_RHYTHM не йде

    @api
    Сценарій: Лист про гру не повторюється
      Припустимо у Brevo є шаблони PLAN_RHYTHM-math-shop, PLAN_RHYTHM-logic-maze
      І родина вже отримала PLAN_RHYTHM-logic-maze
      І діти родини востаннє грали 5 днів тому
      Тоді іде лист PLAN_RHYTHM-math-shop

    @api
    Сценарій: Нових ігор не лишилось — гра, у яку діти грали найдавніше
      Припустимо у Brevo є шаблони PLAN_RHYTHM-math-shop, PLAN_RHYTHM-logic-maze
      І діти родини грали в math-shop 40 днів тому, а в logic-maze 10 днів тому
      І родина вже отримала обидва листи понад 90 днів тому
      І діти родини востаннє грали 5 днів тому
      Тоді іде лист PLAN_RHYTHM-math-shop

    @api
    Сценарій: Новий шаблон гри входить у програму сам, вимкнений — ні
      Припустимо у Brevo є шаблони PLAN_RHYTHM-math-shop, PLAN_RHYTHM-logic-maze
      І шаблон PLAN_RHYTHM-logic-maze у Brevo вимкнено
      І родина вже отримала PLAN_RHYTHM-math-shop
      І діти родини востаннє грали 5 днів тому
      Тоді лист PLAN_RHYTHM не йде

    @api
    Структура сценарію: Перший рядок і тема — від стану, без імені дитини
      Припустимо родині йде лист етапу <стан>
      Тоді лист має HOOK і SUBJECT_HOOK одного з варіантів стану <стан> мовою кабінету
      І у листі немає імені дитини
      Приклади:
        | стан    |
        | quiet-1 |
        | quiet-2 |
        | quiet-3 |
        | rare    |
        | regular |
        | renewal |

  Rule: Листи різних програм не перетинаються

    @api
    Структура сценарію: Час листа
      Припустимо діти родини востаннє грали 5 днів тому
      І <обставина>
      Тоді лист PLAN_RHYTHM не йде
      Приклади:
        | обставина                                                   |
        | зараз 16:59 за часом родини, вівторок                       |
        | зараз 21:00 за часом родини, вівторок                       |
        | зараз 19:00 за часом родини, п’ятниця                       |
        | родині DISCOVER лист пішов 1 день тому                      |
        | за останні 7 днів родині пішли листи DISCOVER і PLAN_RHYTHM |

  Rule: Власник бачить програму в адмінці

    @api
    Сценарій: Вимикач програми
      Коли власник вмикає програму PLAN_RHYTHM
      Тоді програму ввімкнено

    @api
    Сценарій: Таймлайн
      Припустимо діти родини грали в дні: 1 день тому, 2, 3
      Коли власник відкриває таймлайн листів родини
      Тоді на ньому запланований лист етапу quiet-1 через 4 дні, увечері за часом родини


## 📄 docs/specs/features/plan-welcome-letter.feature

### language: uk
### Власник, 2026-12-07: «я бачу три різні автомейшини … зміна плану або придбання платного плану»; «напиши привітання з
### покупкою плану, там мали б бути переваги плану. а те що відправляє страйп це інфойси».
### Лист «Вітаємо з планом» шле сценарій Brevo «Новий план»: сервер пише слова листа в контакт (PLAN_<ЗМІННА>) і кладе
### контакт у список «Новий план» (спершу виймає, щоб сценарій почався знову); сценарій шле шаблон plan-welcome (три мови
### в одному, мова — MAIL_LANG) і виймає контакт зі списку. Що відкриває план — ті самі рядки, що на картці плану на
### сторінці цін (каталог Stripe, feature_<n>_<мова>): окремих текстів переваг у нас немає. Рахунки й квитанції — листи
### Stripe, не цей. Коли: вебхук Stripe customer.subscription.created / .updated (StripeEventsService.chosen).
### @api — Cucumber: подія Stripe, як її читає StripeEventsService.chosen, з каталогом-заглушкою; Brevo — StubLetters.
Функціонал: Привітання з новим планом
  Як власник Pulsar Kids
  Я хочу, щоб родина, яка купила план чи перейшла на інший, отримала лист про те, що їй тепер відкрито
  Щоб батьки одразу бачили цінність покупки, а не лише рахунок від Stripe

  Rule: Лист каже, що відкрив план, тими самими рядками, що картка плану

    @api
    Сценарій: Купили «Сімейний» з пробним періодом
      Припустимо родина "plan-trial" з мовою "uk"
      Коли Stripe повідомляє, що родина "plan-trial" почала «Сімейний» з пробним періодом до "2026-12-14"
      Тоді сценарій Brevo "Новий план" отримує для родини "plan-trial" лист "PLAN_WELCOME-new-plan"
      І тема листа — "Вітаємо з планом «Сімейний»"
      І лист перелічує рядки плану «Сімейний» з каталогу Stripe мовою "uk"
      І лист каже, що пробний період триває до "14 грудня 2026"

    @api
    Сценарій: Без пробного періоду про безкоштовні дні — ні слова
      Припустимо родина "plan-basic" з мовою "pl"
      Коли Stripe повідомляє, що родина "plan-basic" почала «Базовий» без пробного періоду
      Тоді сценарій Brevo "Новий план" отримує для родини "plan-basic" лист "PLAN_WELCOME-new-plan"
      І тема листа — "Witamy w planie „Podstawowy”"
      І лист перелічує рядки плану «Базовий» з каталогу Stripe мовою "pl"
      І лист нічого не каже про пробний період

    @api
    Сценарій: Рядки з мітками прав і числами плану — лист каже їх так, як картка
      # Рядки Stripe мають мітки {if_time}, {if_minutes}… і місця для чисел {kids}, {minutes}, {open_games}, {topics}:
      # картка на сайті й у кабінеті прибирає мітки й ставить числа плану з адмінки — лист робить те саме.
      Припустимо родина "plan-marks" з мовою "pl"
      Коли Stripe повідомляє, що родина "plan-marks" почала «Сімейний» з мітками в рядках
      Тоді сценарій Brevo "Новий план" отримує для родини "plan-marks" лист "PLAN_WELCOME-new-plan"
      І у листі немає жодної мітки чи місця для числа
      І лист каже рядок "Czas gry ustawiasz Ty: bez dziennego limitu planu"
      І лист не каже рядка про сталий денний ліміт
      І лист каже, скільки дітей у плані «Сімейний»
      І лист каже рядок "Jakościowe nagranie głosowe"

  Rule: Лист — на новий план, не на кожну зміну підписки

    @api
    Сценарій: Перейшли з «Базового» на «Сімейний» — привітання з «Сімейним»
      Припустимо родина "plan-up" з мовою "uk"
      Коли Stripe повідомляє, що підписка родини "plan-up" перейшла з «Базового» на «Сімейний»
      Тоді сценарій Brevo "Новий план" отримує для родини "plan-up" лист "PLAN_WELCOME-new-plan"
      І тема листа — "Вітаємо з планом «Сімейний»"

    @api
    Сценарій: Ще одна дитина в тому самому плані — нового привітання немає
      Припустимо родина "plan-kids" з мовою "uk"
      Коли Stripe повідомляє, що в підписці родини "plan-kids" на «Сімейний» стало більше дітей
      Тоді родина "plan-kids" листів сценарію Brevo не отримує

    @api
    Сценарій: Перша оплата ще не пройшла — привітання чекає, доки пройде
      Припустимо родина "plan-wait" з мовою "uk"
      Коли Stripe повідомляє, що родина "plan-wait" почала «Сімейний», але оплата ще не пройшла
      Тоді родина "plan-wait" листів сценарію Brevo не отримує
      Коли Stripe повідомляє, що перша оплата родини "plan-wait" пройшла
      Тоді сценарій Brevo "Новий план" отримує для родини "plan-wait" лист "PLAN_WELCOME-new-plan"

  Rule: Лист — лише родині, чия це підписка, і лише раз на план

    @api
    Сценарій: Подія підписки чужого клієнта Stripe — листа немає
      # Пісочниця шле події всім базам: номер акаунта з іншої бази — не ця родина.
      Припустимо родина "plan-foreign" з мовою "uk"
      Коли Stripe повідомляє, що родина "plan-foreign" почала «Сімейний» у клієнта, якого ця база не знає
      Тоді родина "plan-foreign" листів сценарію Brevo не отримує

    @api
    Сценарій: Новий період тієї самої підписки — листа немає
      Припустимо родина "plan-period" з мовою "uk"
      Коли Stripe повідомляє, що підписка родини "plan-period" на «Сімейний» перейшла в новий період
      Тоді родина "plan-period" листів сценарію Brevo не отримує

    @api
    Сценарій: Stripe повторив подію — другого листа немає
      Припустимо родина "plan-again" з мовою "uk"
      Коли Stripe повідомляє, що родина "plan-again" почала «Базовий» без пробного періоду
      І Stripe ще раз повідомляє, що родина "plan-again" почала «Базовий» без пробного періоду
      Тоді сценарій Brevo "Новий план" отримує для родини "plan-again" лист "PLAN_WELCOME-new-plan"


## 📄 docs/specs/features/plans-configurator.feature

### language: uk
### Конфігуратор планів в адмінці (/admin/settings/plans). Погоджено власником 2026-11-29.
### У нашій базі: план (id, той самий, що `tier` у Stripe) зі стовпцем на кожне право і окремо стан ігор плану (лише вибір
### власника, тому нова гра з'являється сама). Ціни, назви й тексти — у Stripe.
### @wip — кроків Cucumber/Playwright ще немає; перевіряють: PlanRightsTest (api), game/tests/plans-draft.test.ts, TC-PLAN-005.
Функціонал: Конфігуратор планів
  Як власник
  Я хочу сам вирішувати, що відкрито в кожному плані і де план видно
  Щоб змінювати це без коду й деплою

  Rule: На старті всі наявні ігри відкриті в усіх планах
    @api @wip
    Сценарій: Нічого не налаштовано
      Припустимо власник нічого не змінював у планах
      Тоді у плані "Безкоштовний" відкриті всі наявні ігри

  Rule: Нова гра відкрита в платних планах і Максимальному; у Безкоштовному — лише якщо її картка так каже
    @api @wip
    Сценарій: Додали нову гру
      Коли в каталозі з'являється нова гра без позначки «стартова»
      Тоді у плані "Безкоштовний" вона закрита
      І у планах "Базовий", "Сімейний", "Максимальний" вона відкрита

  Rule: Вибір власника діє одразу й переживає оновлення каталогу
    @api @wip
    Сценарій: Власник закриває гру
      Коли власник закриває гру "history:dinosaurs" у плані "Безкоштовний"
      Тоді родина на плані "Безкоштовний" бачить гру "history:dinosaurs" закритою
      І після оновлення каталогу гра "history:dinosaurs" у плані "Безкоштовний" закрита

  Rule: Типові права планів
    @api @wip
    Структура сценарію: Що дає план
      Припустимо власник нічого не змінював у планах
      Тоді план "<план>": дітей <діти>, час гри задають батьки — <час>, сімейні цілі — <цілі>, прогрес і помилки — <прогрес>, усі теми — <теми>, вибір початкового рівня — <рівень>
      Приклади:
        | план         | діти | час | цілі | прогрес | теми | рівень |
        | Безкоштовний | 1    | ні  | ні   | ні      | ні   | ні     |
        | Базовий      | 1    | ні  | ні   | ні      | ні   | ні     |
        | Сімейний     | 3    | так | так  | так     | так  | так    |
        | Максимальний | без обмежень | так | так  | так     | так  | так    |

  Rule: Безкоштовний і Максимальний на сайті й у вікні планів за замовчуванням приховані
    @api @wip
    Сценарій: Видимість за замовчуванням
      Припустимо власник нічого не змінював у планах
      Тоді батькам доступні плани "Базовий" і "Сімейний"

  Rule: На телефоні шириною 390 немає горизонтальної прокрутки, а панель збереження з'являється лише з незбереженими змінами
    @ui
    Сценарій: Налаштування з телефона
      Коли власник відкриває конфігуратор планів на телефоні
      Тоді сторінка не прокручується вбік
      І панелі збереження немає
      Коли власник закриває одну гру
      Тоді панель збереження каже про одну зміну

  Rule: «Доступність» вимикає гру чи весь розділ для всіх планів; у вимкненого стовпці планів неактивні
    @ui
    Сценарій: Власник вимикає гру
      Коли власник відкриває конфігуратор планів на телефоні
      І власник вимикає доступність гри "Динозаври"
      Тоді плани для гри "Динозаври" неактивні
      І панель збереження каже про одну зміну
      Коли власник вмикає доступність гри "Динозаври"
      Тоді плани для гри "Динозаври" активні
      І панелі збереження немає

  Rule: «Країни» — стовпець кожної гри: усюди, лише в обраних країнах або всюди, крім них
    @ui
    Сценарій: Гра лише в одній країні
      Коли власник відкриває конфігуратор планів на телефоні
      І власник лишає гру "Динозаври" лише в Польщі
      Тоді у стовпці країн гри "Динозаври" написано "Лише: PL"
      І панель збереження каже про одну зміну
      І сторінка не прокручується вбік


## 📄 docs/specs/features/promo-codes.feature

### language: uk
### Промокоди й посилання партнерів (опис рішення: docs/architecture/promo-codes.md).
### Промокод партнера — це промокод Stripe: його створюють лише в Stripe, а скільки разів його взято, рахує Stripe.
### @api — виконує Cucumber проти справжнього API й PostgreSQL (api/, BddTest);
### @ui  — виконує Playwright-BDD у браузері: гра + справжній API (game/e2e/);
### @stripe — проти пісочниці Stripe; без її ключа сценарій пропускається.

Функціонал: Промокоди партнерів
  Як власник Pulsar Kids
  Я хочу роздавати блогерам і партнерам промокоди зі Stripe
  Щоб родина, що прийшла за їхнім посиланням, отримала обіцяний подарунок, а код не можна було взяти більше разів, ніж дозволено

  Rule: Код не залежить від регістру літер: батьки можуть набрати його як завгодно

    @api @stripe
    Структура сценарію: Код знаходиться, хоч як його набрано
      Припустимо власник створив у Stripe промокод "OLENA_FREE" з нагородою "безкоштовно назавжди"
      Коли батьки перевіряють код "<набрано>"
      Тоді код дійсний і дає нагороду "безкоштовно назавжди"

      Приклади:
        | набрано    |
        | OLENA_FREE |
        | olena_free |
        | Olena_Free |

  Rule: Скільки разів код узято, рахує Stripe: код із лімітом закінчується, коли його взяли стільки разів, скільки дозволено

    @api @stripe
    Сценарій: Одноразовий код отримує лише перша родина
      Припустимо власник створив у Stripe промокод "ONCE_FREE" з нагородою "безкоштовно назавжди" на 1 використання
      Коли родина "first@example.com" реєструється з кодом "once_free"
      Тоді родина отримує нагороду "безкоштовно назавжди"
      Коли родина "second@example.com" реєструється з кодом "ONCE_FREE"
      Тоді родина не отримує нагороди
      І код "ONCE_FREE" більше не дійсний

  Rule: Вимкнений або невідомий код не діє, але ніколи не заважає зареєструватися

    @api @stripe
    Сценарій: Вимкнений у Stripe код більше не дійсний
      Припустимо власник створив у Stripe промокод "SPRING_20" зі знижкою 20%
      І власник вимкнув у Stripe промокод "SPRING_20"
      Тоді код "SPRING_20" більше не дійсний

    @api @stripe
    Сценарій: Невідомий код не дійсний
      Тоді код "NO_SUCH_CODE" більше не дійсний

  Rule: Посилання партнера одразу каже батькам, що їм дістанеться

    @ui @stripe
    Сценарій: Посилання з кодом безкоштовного назавжди показує запрошення
      Припустимо власник створив у Stripe промокод "PARTNER_FREE" з нагородою "безкоштовно назавжди"
      Коли батьки відкривають посилання партнера з кодом "PARTNER_FREE"
      Тоді батьки бачать "Активовано партнерське запрошення PARTNER_FREE"

    @ui @stripe
    Сценарій: Посилання з кодом знижки обіцяє закріпити код за акаунтом
      Припустимо власник створив у Stripe промокод "PARTNER_20" зі знижкою 20%
      Коли батьки відкривають посилання партнера з кодом "PARTNER_20"
      Тоді батьки бачать "Промокод PARTNER_20 закріпиться за вашим акаунтом"

    @ui
    Сценарій: Посилання з неактивним кодом не зупиняє реєстрацію
      Коли батьки відкривають посилання партнера з кодом "GONE_CODE"
      Тоді батьки бачать "Промокод GONE_CODE уже неактивний — але зареєструватися можна, як завжди."


## 📄 docs/specs/features/showcase-offers.feature

### language: uk
### Тема вітрини (Classic / Black Friday), промо-стрічка знижок, офери по періодах і розклад акцій.
### Опис рішення: docs/architecture/showcase-themes-and-offers.md; оплата — docs/architecture/api-code-implementation/billing.md.
### Ціни й купони — лише в Stripe: купон акції названо в metadata продукту Family (promo_coupon_month / promo_coupon_year),
### у нашій базі — лише вибір вітрини й розклад акцій.
### @api — Cucumber проти справжнього API й PostgreSQL (api/, BddTest); час сервера тести задають самі.
### @ui  — Playwright-BDD у браузері (game/e2e/).
### @stripe — проти пісочниці Stripe; без її ключа сценарій пропускається.
### @wip — браузерні кроки ще не написано: e2e (game/e2e) піднімає лише гру, без сайту, а вікно планів потребує входу батьків.
###        Поки що те саме перевіряють website/tests/site.test.ts («the season (Black Friday)…»: бейджі −50 % / −46 %, без
###        перемикача з одним періодом, стрічка на кожній сторінці), packages/plans/tests/showcase.test.ts і ручні
###        кейси docs/test-cases/parents/showcase-offers.md (TC-SHOW-*).
Функціонал: Тема вітрини й акційні офери
  Як власник Pulsar Kids
  Я хочу з адмінки вмикати тему Black Friday і акційні знижки — одразу або за розкладом
  Щоб сезонна акція починалась і закінчувалась сама, без зміни коду, а ціни й знижки завжди рахувалися зі Stripe

  Rule: Без акції вітрина звичайна: тема Classic, стрічки немає, обидва періоди Family зі звичайною знижкою на старт

    @api @stripe
    Сценарій: Вітрина за замовчуванням
      Припустимо увімкнено тестовий режим оплати
      І власник нічого не змінював у вітрині
      Тоді тема вітрини "Classic"
      І промо-стрічки немає
      І батькам доступні плани "Базовий" і "Сімейний"
      І "Сімейний" можна взяти помісячно зі знижкою 30% на перший місяць
      І "Сімейний" можна взяти на рік без знижки на старт

  Rule: Для кожного періоду Family власник вибирає одне: вимкнено, звичайна пропозиція або акційна

    @api @stripe
    Структура сценарію: Вибір пропозиції періоду міняє знижку на старт
      Припустимо увімкнено тестовий режим оплати
      Коли власник вибирає для місяця "<місяць>" і для року "<рік>"
      Тоді знижка на перший місяць "<знижка місяця>"
      І знижка на перший рік "<знижка року>"
      Приклади:
        | місяць       | рік          | знижка місяця | знижка року |
        | звичайна     | звичайна     | 30%           | немає       |
        | Black Friday | Black Friday | 50%           | 35%         |
        | Black Friday | вимкнено     | 50%           | період недоступний |
        | вимкнено     | Black Friday | період недоступний | 35%    |

    @api @stripe
    Сценарій: Обидва періоди Family вимкнути можна, а Базовий план — ні
      Припустимо увімкнено тестовий режим оплати
      Коли власник вимикає для Family і місяць, і рік
      Тоді батькам доступний лише план "Базовий"
      Коли власник пробує вимкнути план "Базовий"
      Тоді адмінка відповідає, що Базовий план вимкнути не можна

    @api @stripe
    Сценарій: Оформити вимкнений період не можна
      Припустимо увімкнено тестовий режим оплати
      І власник вибрав для місяця "вимкнено" і для року "Black Friday"
      Коли нова родина оформлює "Сімейний" помісячно
      Тоді оформлення відхилено: цей період зараз недоступний

    @api @stripe
    Сценарій: Оплата акційного періоду бере купон акції зі Stripe
      Припустимо увімкнено тестовий режим оплати
      І власник вибрав для місяця "Black Friday" і для року "Black Friday"
      Коли нова родина оформлює "Сімейний" на рік
      Тоді у формі оплати Stripe діє знижка 35% на перший рік
      Коли нова родина оформлює "Сімейний" помісячно
      Тоді у формі оплати Stripe діє знижка 50% на перший місяць

  Rule: Річна вигода — порівняно з дванадцятьма місяцями звичайної ціни, після знижки на перший рік; рахується для країни відвідувача

    @api @stripe
    Структура сценарію: Бейдж року з акцією
      Припустимо увімкнено тестовий режим оплати
      І власник вибрав для місяця "Black Friday" і для року "Black Friday"
      Коли відвідувач із країни "<країна>" дивиться ціни
      Тоді рік показано з вигодою <вигода>%
      Приклади:
        | країна | вигода |
        | UA     | 45     |
        | PL     | 46     |
        | US     | 46     |
        | CA     | 46     |

  Rule: Відсоток у стрічці «знижки до N%» — найбільша знижка акційних періодів, якщо власник не вписав свій

    @api @stripe
    Структура сценарію: Відсоток стрічки
      Припустимо увімкнено тестовий режим оплати
      І власник вибрав тему "Black Friday"
      І власник вибрав для місяця "<місяць>" і для року "<рік>"
      І власник вписав у стрічку відсоток "<свій>"
      Тоді стрічка каже «знижки до <показано>%»
      Приклади:
        | місяць       | рік          | свій | показано |
        | Black Friday | Black Friday | авто | 50       |
        | звичайна     | Black Friday | авто | 46       |
        | Black Friday | вимкнено     | авто | 50       |
        | Black Friday | Black Friday | 40   | 40       |

    @api
    Структура сценарію: Свій відсоток — лише від 1 до 99
      Коли власник вписує в стрічку відсоток "<свій>"
      Тоді адмінка <відповідь>
      Приклади:
        | свій | відповідь                     |
        | 0    | не приймає значення           |
        | 1    | зберігає значення             |
        | 99   | зберігає значення             |
        | 100  | не приймає значення           |

    @api
    Сценарій: Стрічку можна вимкнути й у темі Black Friday
      Коли власник вибирає тему "Black Friday" і вимикає стрічку
      Тоді тема вітрини "Black Friday"
      І промо-стрічки немає

  Rule: Акцію можна запланувати: у свій час вона вмикається сама, після кінця вітрина повертається до звичайної

    @api
    Сценарій: Запланована акція діє лише у своєму вікні
      Припустимо власник запланував акцію "Black Friday 2026" з 27.11.2026 00:00 до 01.12.2026 00:00 за Києвом з темою "Black Friday" і пропозиціями "Black Friday" для місяця й року
      Коли зараз 26.11.2026 23:59 за Києвом
      Тоді тема вітрини "Classic"
      Коли зараз 27.11.2026 00:00 за Києвом
      Тоді тема вітрини "Black Friday"
      І для місяця діє пропозиція "Black Friday"
      Коли зараз 01.12.2026 00:00 за Києвом
      Тоді тема вітрини "Classic"
      І для місяця діє пропозиція "звичайна"

    @api
    Структура сценарію: Розклад, який адмінка не приймає
      Припустимо власник запланував акцію "Black Friday 2026" з 27.11.2026 00:00 до 01.12.2026 00:00 за Києвом з темою "Black Friday" і пропозиціями "Black Friday" для місяця й року
      Коли власник планує акцію з <початок> до <кінець> за Києвом
      Тоді адмінка не приймає акцію: <чому>
      Приклади:
        | початок          | кінець           | чому                               |
        | 01.12.2026 00:00 | 27.11.2026 00:00 | кінець раніше за початок            |
        | 28.11.2026 00:00 | 29.11.2026 00:00 | перетинається з «Black Friday 2026» |

    @api
    Сценарій: Під час акції вітрина — акції, а не звичайна
      Припустимо власник запланував акцію "Black Friday 2026" з 27.11.2026 00:00 до 01.12.2026 00:00 за Києвом з темою "Black Friday" і пропозиціями "Black Friday" для місяця й року
      І зараз 28.11.2026 12:00 за Києвом
      Коли власник змінює звичайну вітрину на тему "Classic" з вимкненим роком
      Тоді тема вітрини "Black Friday"
      Коли власник достроково завершує акцію "Black Friday 2026"
      Тоді тема вітрини "Classic"
      І для року діє пропозиція "вимкнено"

  Rule: Налаштування вітрини бачить і змінює лише власник

    @api
    Сценарій: Без ключа адміна вітрину не змінити
      Коли хтось без ключа адміна змінює тему на "Black Friday"
      Тоді доступ заборонено
      І тема вітрини "Classic"

  Rule: Батьки бачать акцію на сайті й у пейволі; без акції — нічого акційного

    @ui @stripe @wip
    Сценарій: Black Friday на сайті й у пейволі
      Припустимо увімкнено тестовий режим оплати
      І власник вибрав тему "Black Friday" і для місяця й року "Black Friday"
      Коли батьки відкривають сторінку цін
      Тоді над шапкою стрічка "BLACK FRIDAY · Знижки до 50%"
      І на перемикачі місяця бейдж "−50%", а року — "−46%"
      Коли батьки відкривають вікно планів у кабінеті
      Тоді вгорі вікна стрічка "BLACK FRIDAY · Знижки до 50%"

    @ui @stripe @wip
    Сценарій: Classic — без стрічки й акційних бейджів
      Припустимо увімкнено тестовий режим оплати
      І власник нічого не змінював у вітрині
      Коли батьки відкривають сторінку цін
      Тоді стрічки немає
      І на перемикачі року бейдж "−17%"

    @ui @stripe @wip
    Сценарій: Лише один період — без перемикача
      Припустимо увімкнено тестовий режим оплати
      І власник вибрав для місяця "вимкнено" і для року "Black Friday"
      Коли батьки відкривають сторінку цін
      Тоді перемикача періоду немає, а картка Family показує ціну за рік

  # ---------------------------------------------------------------------------------------------------------------
  # ПОГОДЖЕНО власником 2026-11-27 і РЕАЛІЗОВАНО того ж дня; @api-сценарії — AudienceSteps, адмінка (@ui) — game/e2e/steps/showcase.steps.ts. Замість жорсткого правила «акцію бачить лише
  # акаунт без платного плану» (game/src/components/paywall/planView.ts seasonFor — видалити) у бази й у кожної акції
  # ТРИ вітрини, кожна зі своєю темою, стрічкою, %, офером місяця й року:
  #   site      — головна сторінка й сайт (/api/site/plans, /api/site/visitor, /api/health, статичний сайт ShowcaseBuilds);
  #   newcomers — акаунт без плану або на «Базовому» (/api/billing/plans і /api/state з сесією; Checkout);
  #   members   — акаунт з будь-яким платним планом, і подарунок теж (офер діє при переході на інший період:
  #               PlanChangeService.change додає купон intro_/promo_coupon_<period>; off — перехід заборонено).
  # Новий вибір офера «без знижки» (OfferChoice PLAIN, 'plain' у @pulsar/plans): період є, купона немає.
  # Сховище wk_settings.showcase: base { site, newcomers, members }, campaign { id, name, startsAt, endsAt, site,
  # newcomers, members }. Стара форма читається як site = newcomers = як було, members = Classic, без стрічки, plain.
  # Аудиторію визначає сервер із сесії (CurrentPlanService.plan → access), клієнт її не передає; відповідь з сесією —
  # Cache-Control no-store. Фронт показує те, що прийшло (catalog.showcase / intro), без власних перевірок.
  # Адмінка /admin/settings/showcase: у базі й кожній акції три розділи «Головна сторінка», «Без плану або «Базовий»»,
  # «Є платний план» — у кожному оформлення, стрічка, офери, прев'ю цін.
  # ---------------------------------------------------------------------------------------------------------------
  Rule: Три вітрини — сайт, без плану або «Базовий», з платним планом — кожна налаштовується окремо

    @api @stripe
    Сценарій: Кожна аудиторія бачить свою вітрину
      Припустимо увімкнено тестовий режим оплати
      І власник задав вітрині "без плану" тему "Black Friday" і пропозиції "акційна" для місяця й "акційна" для року
      І власник задав вітрині "з платним планом" тему "Classic" і пропозиції "без знижки" для місяця й "без знижки" для року
      І родина "Базова" на «Базовому»
      І родина "Сімейна" має «Сімейний» помісячно
      Тоді відвідувач сайту бачить тему "Classic" без промо-стрічки і знижку на перший місяць 30%
      І родина "Базова" бачить тему "Black Friday" з промо-стрічкою і знижку на перший місяць 50%
      І родина "Сімейна" бачить тему "Classic" без промо-стрічки і без знижок на старт

    @api @stripe
    Сценарій: Клієнт переходить на рік зі знижкою своєї вітрини
      Припустимо увімкнено тестовий режим оплати
      І власник задав вітрині "з платним планом" тему "Black Friday" і пропозиції "без знижки" для місяця й "акційна" для року
      І родина "Сімейна" має «Сімейний» помісячно
      Тоді родина "Сімейна" бачить тему "Black Friday" з промо-стрічкою і знижку на перший рік 35%
      Коли родина "Сімейна" переходить на річну оплату
      Тоді підписка родини "Сімейна" у Stripe річна з купоном акції на рік

    @api @stripe
    Сценарій: Період, вимкнений для клієнтів, недоступний для переходу
      Припустимо увімкнено тестовий режим оплати
      І власник задав вітрині "з платним планом" тему "Classic" і пропозиції "без знижки" для місяця й "вимкнено" для року
      І родина "Сімейна" має «Сімейний» помісячно
      Коли родина "Сімейна" переходить на річну оплату
      Тоді перехід відхилено: цей період зараз недоступний

    @ui
    Сценарій: Адмінка — три розділи в кожній вітрині
      Коли власник відкриває «/admin/settings/showcase»
      Тоді у звичайній вітрині й у кожній акції є розділи «Головна сторінка (сайт)», «Акаунт без плану або «Базовий»» і «Акаунт з платним планом»
      І в кожному розділі — оформлення, стрічка й для місяця та року «Вимкнено / Без знижки / Стандарт / Акційна»


## 📄 docs/specs/features/subscription-cancel.feature

### language: uk
### Скасування Family, перехід на Безкоштовний і знижка, щоб залишитися (рішення власника 2026-11-25; 2026-11-26 — Family діє
### до кінця оплаченого періоду, потім родина лишається без плану чи переходить на Безкоштовний, а діти, що йдуть, стираються
### назавжди, як обіцяє політика конфіденційності, §7; опис — docs/architecture/api-code-implementation/billing.md,
### «Скасування й знижка, щоб залишитися»). Усе про план живе в Stripe: `cancel_at_period_end` і причина
### (`cancellation_details`) підписки, що буде після неї — `after_cancel: free` і `remove_children` у її metadata,
### знижка — купон `retention_coupon_<період>` плану Family. Коли Family закінчується, Stripe надсилає
### `customer.subscription.deleted`, і API видаляє дітей, яких там записано.
### @api — Cucumber проти справжнього API й PostgreSQL (api/, BddTest); @stripe — проти пісочниці Stripe, без її ключа пропускається.
### Вікна кабінету (причина → що зміниться → знижка → кого з дітей буде видалено → «Видалити назавжди?») перевіряються
### вручну: docs/test-cases/parents/billing.md, TC-BILL-014, TC-BILL-016.
Функціонал: Скасування підписки, перехід на нижчий план і знижка, щоб залишитися
  Як батьки на плані Family
  Я хочу скасувати підписку чи перейти на Безкоштовний — або залишитися, якщо мені запропонують кращу ціну
  Щоб платити лише за те, чим родина справді користується, і не втратити вже оплачених днів

  Rule: Скасована підписка діє до кінця оплаченого періоду й більше не списує; до того її можна відновити (власник, 2026-11-26)
    @api @stripe
    Сценарій: Родина скасовує Family і каже чому
      Припустимо власник уперше вмикає оплату
      І родина "cancel@example.com" має Family з оплатою "month"
      Коли родина "cancel@example.com" скасовує підписку з причиною "too_expensive"
      Тоді план родини "cancel@example.com" — "family"
      І Family родини "cancel@example.com" очікує скасування, після нього — "free"
      І у Stripe Family родини "cancel@example.com" закінчиться з кінцем періоду з причиною "too_expensive"
      І родині "cancel@example.com" нічого не повернуто

    @api @stripe
    Сценарій: Родина відновлює підписку, що очікує скасування
      Припустимо власник уперше вмикає оплату
      І родина "resume@example.com" має Family з оплатою "month"
      І в родини "resume@example.com" є діти "Оля" і "Тарас" з прогресом у грі
      Коли родина "resume@example.com" скасовує підписку з причиною "unused"
      І родина "resume@example.com" відновлює підписку
      І Family родини "resume@example.com" закінчується
      Тоді родина "resume@example.com" бачить дітей "Оля" і "Тарас"

  Rule: Коли скасований план закінчується, родина на Безкоштовному; самі діти не видаляються — лише ті, кого вибрали батьки (власник, 2026-11-29)
    @api @stripe
    Сценарій: Діти лишаються, поки батьки не вибрали, кого видалити
      Припустимо власник уперше вмикає оплату
      І родина "kids-stay@example.com" має Family з оплатою "month"
      І в родини "kids-stay@example.com" є діти "Оля" і "Тарас" з прогресом у грі
      Коли родина "kids-stay@example.com" скасовує підписку з причиною "too_expensive"
      І Family родини "kids-stay@example.com" закінчується
      Тоді план родини "kids-stay@example.com" — "free"
      І родина "kids-stay@example.com" бачить дітей "Оля" і "Тарас"

  Rule: На Безкоштовний — лише скасуванням, з кінця періоду: тоді починається Безкоштовний, а діти, яким у ньому немає місця, видаляються назавжди (власник, 2026-11-26)
    @api @stripe
    Сценарій: Родина скасовує Family і вибирає, хто лишається
      Припустимо власник уперше вмикає оплату
      І родина "down@example.com" має Family з оплатою "year"
      І в родини "down@example.com" є діти "Оля" і "Тарас" з прогресом у грі
      Коли родина "down@example.com" скасовує підписку з причиною "unused" і видаляє дитину "Тарас"
      Тоді Family родини "down@example.com" очікує скасування, після нього — "free"
      І родина "down@example.com" бачить дітей "Оля" і "Тарас"
      Коли Family родини "down@example.com" закінчується
      Тоді план родини "down@example.com" — "free"
      І родина "down@example.com" бачить лише дитину "Оля"

    @api @stripe
    Сценарій: Чужу дитину до видалення не записати
      Припустимо власник уперше вмикає оплату
      І родина "own@example.com" має Family з оплатою "month"
      Коли родина "own@example.com" скасовує підписку і просить видалити чужу дитину
      Тоді відповідь — "child_not_found"
      І план родини "own@example.com" — "family"

  Rule: Перед скасуванням родині пропонують знижку −30 % на наступну оплату — один раз на підписку (власник, 2026-11-26)
    @api @stripe
    Структура сценарію: Родина бере знижку й залишається
      Припустимо власник уперше вмикає оплату
      І родина "<адреса>" має Family з оплатою "<період>"
      Коли родина "<адреса>" бере знижку, щоб залишитися
      Тоді план родини "<адреса>" — "family"
      І наступна оплата родини "<адреса>" — зі знижкою <відсоток>%
      І вдруге родина "<адреса>" знижки не отримує
      Приклади:
        | адреса             | період | відсоток |
        | stay-m@example.com | month  | 30       |
        | stay-y@example.com | year   | 30       |


## 📄 docs/specs/features/subscription-withdrawal.feature

### language: uk
### Відмова від договору протягом 14 днів (Директива ЄС 2011/83, ст. 9 і 11а, у редакції 2023/2673 — з 19.06.2026;
### рішення власника 2026-11-26). Кнопка «Відмовитися від договору» — внизу кабінету, поруч із «Видалити акаунт», перші
### 14 днів від початку Family; підтвердження — у вікні (хто, від якого договору, що станеться) з «Підтвердити відмову».
### Відмова діє одразу: Family закінчується, сплачене повертається за вирахуванням днів, коли план уже діяв (Stripe
### Refund; лист про повернення шле Stripe), батькам іде лист-підтвердження (наш, шаблон `withdrawal-<мова>` у Resend),
### і акаунт стирається повністю — з дітьми й усім прогресом: доступу більше немає, тож нічого не лишається.
### @api — Cucumber проти API й PostgreSQL (api/, BddTest); @stripe — проти пісочниці Stripe, без її ключа пропускається.
### Кнопка й вікно перевіряються вручну: docs/test-cases/parents/billing.md, TC-BILL-032.
Функціонал: Відмова від договору підписки протягом 14 днів
  Як батьки, що оформили Family онлайн
  Я хочу відмовитися від договору так само легко, як його уклав
  Щоб скористатися правом на відмову, яке дає закон

  Rule: Відмовитися можна лише перші 14 днів від початку Family
    @api @stripe
    Сценарій: Нова підписка — відмовитися можна ще 14 днів
      Припустимо власник уперше вмикає оплату
      І родина "w-new@example.com" має Family з оплатою "month"
      Тоді родина "w-new@example.com" може відмовитися від договору до дати на 14 днів пізніше початку

    @api @stripe
    Сценарій: Без Family відмовлятися нема від чого
      Припустимо власник уперше вмикає оплату
      І родина "w-free@example.com" щойно зареєструвалась
      Коли родина "w-free@example.com" відмовляється від договору
      Тоді відповідь — "no_subscription"

  Rule: Відмова діє одразу: Family закінчується, акаунт з дітьми й прогресом стирається, батькам іде лист-підтвердження
    @api @stripe
    Сценарій: Родина в пробному періоді відмовляється від договору
      Припустимо власник уперше вмикає оплату
      І родина "w-trial@example.com" має Family з оплатою "month"
      І в родини "w-trial@example.com" є діти "Оля" і "Тарас" з прогресом у грі
      Коли родина "w-trial@example.com" відмовляється від договору
      Тоді у Stripe Family родини "w-trial@example.com" закінчено одразу
      І родині "w-trial@example.com" нічого не повернуто, бо нічого не сплачено
      І акаунта родини "w-trial@example.com" більше немає, разом з дітьми
      І родині "w-trial@example.com" надіслано лист-підтвердження відмови з датою й часом

  Rule: Сплачене повертається за вирахуванням днів, коли план уже діяв — через Stripe
    @api @stripe
    Сценарій: Родина, що вже заплатила, відмовляється від договору
      Припустимо власник уперше вмикає оплату
      І родина "w-paid@example.com" має оплачену Family з оплатою "month"
      Коли родина "w-paid@example.com" відмовляється від договору
      Тоді у Stripe Family родини "w-paid@example.com" закінчено одразу
      І родині "w-paid@example.com" повернуто сплачене за вирахуванням використаних днів
      І акаунта родини "w-paid@example.com" більше немає, разом з дітьми


## 📄 docs/specs/features/trial-after-signup.feature

### language: uk
### Пробна гра лише після реєстрації (рішення власника 2026-11-24; опис: CLAUDE.md «The trial game»,
### docs/architecture/website-code-implementation/site-structure.md).
### Гри без акаунта більше немає: кожен шлях, що вів у неї, веде на реєстрацію батьків, а після неї —
### у гру, яку обрали.
### @ui — виконує Playwright-BDD у браузері: гра + справжній API (game/e2e/).

Функціонал: Спробувати гру можна лише після реєстрації
  Як власник Pulsar Kids
  Я хочу, щоб кожен, хто хоче пограти, спершу створив акаунт батьків
  Щоб кожна родина, яка грає, була зареєстрованою і могла отримати план

  Rule: Адреса пробної гри веде на реєстрацію батьків, зберігаючи, звідки прийшли

    @ui
    Сценарій: Кнопка «Почати безкоштовно» на сайті
      Коли відвідувач відкриває адресу пробної гри з сайту
      Тоді відкривається реєстрація батьків
      І гра без акаунта не починається

    @ui
    Сценарій: Посилання власника й реклама зберігають джерело
      Коли відвідувач відкриває адресу пробної гри з посиланням власника "insta-bio"
      Тоді відкривається реєстрація батьків
      І джерело "insta-bio" передається в реєстрацію

  Rule: Гра, обрана на сайті, чекає родину в кабінеті

    @ui
    Сценарій: Батьки зареєструвались зі сторінки гри
      Припустимо відвідувач відкрив адресу пробної гри для гри "math:add"
      Коли батьки створюють акаунт "wanted-game@example.com"
      Тоді кабінет нагадує про обрану гру "Додавання"


## 📄 docs/specs/features/weekly-digest.feature

### language: uk
### Погоджено власником 2026-12-01: docs/archive/2026-12-01/[PK] SPEC_Email_Funnel_And_Weekly_Digest_v2, таблиця wk_child_facts — відповідь того ж дня.
### Кроки — api/…/bdd/DigestSteps; вибір слів — mail/core/DigestNarrativeEngine (DigestNarrativeEngineTest). Коли йде лист, хто його отримує й відписка — ApiTest.theWeeklyDigest…, MailRulesTest.
### Частка «з першої спроби» — завдання ISO-тижня (wk_task_quality); «складне» — гра, де є повторна помилка, разом помилок 2 і більше, і хоч одна помилка в 30 % завдань і більше.
Функціонал: Щотижневий звіт — розповідь про тиждень дитини
  Як батьки
  Я хочу дізнатися, що дитина вивчила, що варто повторити й про що поговорити
  Щоб підтримати дитину, а не читати таблицю чисел

  Rule: Розповідь залежить від того, як ішли завдання
    @api
    Структура сценарію: Вступ за часткою завдань з першої спроби
      Припустимо звіт родини мовою "<мова>", дитина "Софійка", "girl", виконала за тиждень 40 завдань
      І у грі "math:add" з першої спроби <одразу>, з помилкою <з помилкою>, повторних помилок 0
      Коли надходить п'ятничний звіт
      Тоді у звіті частина "STORY" містить "<текст>"
      Приклади:
        | мова | одразу | з помилкою | текст                      |
        | uk   | 36     | 4          | 90 % завдань               |
        | en   | 36     | 4          | 90% of the tasks           |
        | pl   | 36     | 4          | 90% zadań                  |
        | uk   | 28     | 12         | впевнено рухалася вперед   |
        | en   | 28     | 12         | worked through the hints   |
        | pl   | 28     | 12         | pewnie szła do przodu      |
        | uk   | 16     | 24         | складніші завдання         |

    @api
    Сценарій: Слова узгоджено з родом дитини
      Припустимо звіт родини мовою "uk", дитина "Максим", "boy", виконала за тиждень 40 завдань
      І у грі "math:shop" з першої спроби 40, з помилкою 0, повторних помилок 0
      Коли надходить п'ятничний звіт
      Тоді у звіті частина "STORY" містить "Максим дуже добре попрацював"
      І у звіті частина "STORY" містить "Вивчав розрахунок грошима"

    @api
    Сценарій: Маленький тиждень — підтримка без докору
      Припустимо звіт родини мовою "uk", дитина "Софійка", "girl", виконала за тиждень 8 завдань
      І у грі "math:add" з першої спроби 3, з помилкою 5, повторних помилок 4
      Коли надходить п'ятничний звіт
      Тоді у звіті частина "STORY" містить "кілька впевнених кроків"

  Rule: Порада називає лише те, що справді було складним
    @api
    Структура сценарію: Що повторити або що далі
      Припустимо звіт родини мовою "uk", дитина "Софійка", "girl", виконала за тиждень 40 завдань
      І у грі "math:mul" з першої спроби <одразу>, з помилкою <з помилкою>, повторних помилок <повторних>
      Коли надходить п'ятничний звіт
      Тоді у звіті частина "FOCUS_TITLE" містить "<назва>"
      І у звіті частина "FOCUS" містить "<порада>"
      Приклади:
        | одразу | з помилкою | повторних | назва                | порада              |
        | 20     | 20         | 6         | На що звернути увагу | повторити множення  |
        | 40     | 0          | 0         | Що далі              | «Множення»          |
        | 20     | 20         | 0         | Що далі              | «Множення»          |

  Rule: Факти — лише ті, що справді трапилися дитині в грі, і мовою батьків
    @api
    Структура сценарію: Факт із гри
      Припустимо звіт родини мовою "<мова>", дитина "Софійка", "girl", виконала за тиждень 40 завдань
      І дитині розказано факт "Більшість акул мусять постійно плисти, щоб дихати."
      Коли надходить п'ятничний звіт
      Тоді у звіті частина "STORY" містить "<факт>"
      І у звіті частина "TALK" містить "<факт>"
      І після звіту фактів дитини не збережено
      Приклади:
        | мова | факт              |
        | uk   | Більшість акул    |
        | en   | Most sharks       |
        | pl   | Większość rekinów |

    @api
    Сценарій: Невідомий факт не зберігається
      Припустимо звіт родини мовою "uk", дитина "Софійка", "girl", виконала за тиждень 40 завдань
      Коли гра називає факт "zzzzz"
      Тоді після звіту фактів дитини не збережено

    @api
    Сценарій: Чужа дитина
      Припустимо звіт родини мовою "uk", дитина "Софійка", "girl", виконала за тиждень 40 завдань
      Коли гра називає факт для чужої дитини
      Тоді у відповідь відмова

    @api
    Сценарій: Родина вимкнула звіт — факти не зберігаються
      Припустимо звіт родини мовою "uk", дитина "Софійка", "girl", виконала за тиждень 40 завдань
      І родина вимкнула щотижневий звіт
      І дитині розказано факт "Більшість акул мусять постійно плисти, щоб дихати."
      Тоді після звіту фактів дитини не збережено

  Rule: Тихий тиждень — тепле запрошення на одну гру, без порожніх місць
    @api
    Структура сценарію: Тихий тиждень
      Припустимо звіт родини мовою "<мова>", дитина "Софійка", "girl", виконала за тиждень 0 завдань
      Коли надходить п'ятничний звіт
      Тоді у звіті частина "FOCUS_TITLE" містить "<назва>"
      І у звіті частина "FOCUS" містить "<гра>"
      І жодна частина звіту, крім чисел, не порожня
      Приклади:
        | мова | назва                  | гра       |
        | uk   | Одна гра на 10 хвилин  | Додавання |
        | en   | One game for 10 minutes | Addition |
        | pl   | Jedna gra na 10 minut  | Dodawanie |


## 📄 docs/specs/features/games/history_250_upgrade.feature

### language: uk
### Історичні ігри: контрольні рівні кожен 5-й рівень, фігурні пазли, детективна валіза, ігри країни дитини.
### Джерело: docs/archive/2026-11-25/[PK] SPEC_History_250_Upgrade_v1.md (затверджено власником 2026-11-25).
### Як зроблено: docs/architecture/checkpoint-review-levels.md, docs/architecture/history-interactive-boards.md,
### docs/architecture/child-country-game-filtering.md; гра — docs/games/implemented/історія/README.md.
#
### Відхилення від документа (погоджено 2026-11-25): 250 рівнів — мета; довжина шляху береться з вмісту й для кожної
### країни своя (docs/architecture/path-length.md): «Постаті Світу» 196 рівнів, «Винаходи Світу» 143, «Постаті країни»
### 88–96, «Винаходи країни» 83–88. Про найвідоміше — до 10 різних завдань (ПРАВИЛА_ІГОР.md, правило 12).
### Ігри країни — для ua, pl, us, ca.
### Решта приходить пакетами з Gemini (docs/future/games/history-gemini-prompt.md).
#
### @wip — кроків Playwright ще немає: правила перевіряють модульні тести (game/tests/checkpoints.test.ts) і
### `npm run check:content` (кожен рівень і кожен контрольний рівень для дитини України, Польщі й без країни).
@ui @wip
Функціонал: Історичні ігри з контрольними рівнями, інтерактивними дошками та країною дитини

  Як дитина віком 6–10 років
  Я хочу вивчати видатних людей і винаходи світу та своєї країни, складати пазли й розгадувати валізи
  Щоб навчання було близьким до мене, захопливим і щоб вивчене міцно запам’ятовувалось

  Передумова:
    Припустимо у системі є акаунт батьків із визначеною за IP-геолокацією країною "ua"
    І у дитини віком 8 років країна профілю — «Як у родини»
    І дитина відкрила галактику "Історія"

  Сценарій: Чотири уніфіковані ігри за країною дитини
    Коли дитина переглядає картки в галактиці "Історія"
    Тоді у галактиці є ігри "Видатні Постаті Світу", "Видатні Винаходи Світу", "Видатні Постаті України" та "Видатні Винаходи України"
    І окремих карток ігор інших країн немає
    Коли батьки в кабінеті змінюють країну дитини на "pl" і дитина повертається в галактику "Історія"
    Тоді картки ігор країни називаються "Видатні Постаті Польщі" та "Видатні Винаходи Польщі"
    І у світових іграх на ранніх рівнях з’являються польські постаті та винаходи

  Сценарій: Дитина зі США бачить постаті й винаходи США
    Коли батьки в кабінеті змінюють країну дитини на "us" і дитина повертається в галактику "Історія"
    Тоді картки ігор країни називаються "Видатні Постаті США" та "Видатні Винаходи США"

  Сценарій: Країна без власних постатей
    Коли батьки в кабінеті змінюють країну дитини на "de"
    Тоді у галактиці "Історія" є лише "Видатні Постаті Світу" та "Видатні Винаходи Світу"

  Сценарій: Контрольний рівень позначено на шляху окремою іконкою
    Коли дитина відкриває шлях рівнів гри "Видатні Постаті Світу"
    Тоді кожен 5-й рівень (5, 10, 15, 20, 25) позначено іконкою закріплення
    І звичайні рівні (1, 2, 3, 4, 6…) мають звичайну іконку сходинки

  Сценарій: Звичайний рівень — 5 нових завдань і 5 на повторення
    Припустимо дитина пройшла рівні 1–5 у грі "Видатні Постаті Світу"
    Коли дитина відкриває рівень 6
    Тоді рівень містить 10 завдань: нові завдання 5-го навчального кроку та завдання на повторення з попередніх
    І нові завдання та повторення чергуються

  Сценарій: Контрольний рівень — 0 нових і 10 випадкових на повторення
    Припустимо дитина дійшла до рівня 10 у грі "Видатні Винаходи Світу"
    Коли дитина відкриває контрольний рівень 10
    Тоді рівень починається словами "Рівень закріплення: пригадаймо вивчене!"
    І всі 10 завдань — з навчальних кроків 1–8, без жодного нового
    І жоден ключ завдання не повторюється в межах рівня

  Сценарій: На 3-й сходинці підказки лишається 4 відповіді
    Припустимо дитині випала детективна валіза з 9 картками-відповідями
    Коли дитина помиляється двічі й відкривається 1-ша сходинка підказки
    Тоді на екрані лишаються всі 9 карток і звучить змістова підказка
    Коли дитина помиляється знову і відкривається 2-га сходинка
    Тоді на екрані лишаються всі 9 карток
    Коли відкривається 3-тя сходинка підказки
    Тоді на дошці лишається 4 картки, серед них правильна

  Сценарій: Фігурний пазл 2×2 з лотка з контурами
    Припустимо дитині випав пазл із сіткою "2x2", режимом "tray" і контурами
    Тоді деталі мають справжні замки з вушками та виїмками
    І на рамці видно контури кожної деталі
    Коли дитина ставить усі 4 деталі на свої місця
    Тоді картинка ціла, показується й звучить ім’я постаті
    І завдання зараховане

  Сценарій: Фігурний пазл 3×3 на великому полі без контурів
    Припустимо дитині випав пазл із сіткою "3x3", режимом "board_shuffle" без контурів
    Тоді на одному полі лежать 9 перемішаних деталей
    Коли дитина підводить дві сусідні деталі правильними замками одна до одної
    Тоді вони злипаються зі звуком клацання і далі рухаються разом
    Коли всі 9 деталей з’єднано
    Тоді завдання зараховане

  Сценарій: Детективна валіза
    Припустимо дитині випала детективна валіза
    Тоді у валізі 3 докази в один ряд і під нею 9 карток-відповідей
    Коли дитина торкається доказу
    Тоді звучить назва доказу і це не рахується як відповідь
    Коли дитина обирає правильну постать
    Тоді завдання зараховане

  Структура сценарію: Прогрес старих ігор країни переходить у нові
    Припустимо дитина раніше дійшла до кроку <крок> у грі "<стара>"
    Коли застосовується оновлення
    Тоді у грі "<нова>" дитина стоїть на рівні <рівень>

    Приклади:
      | стара                  | крок | нова                    | рівень |
      | history:ua_figures     | 7    | history:home_figures    | 8      |
      | history:pl_figures     | 13   | history:home_figures    | 12     |
      | history:ua_inventions  | 10   | history:home_inventions | 9      |
      | history:world_figures  | 7    | history:world_figures   | 8      |

