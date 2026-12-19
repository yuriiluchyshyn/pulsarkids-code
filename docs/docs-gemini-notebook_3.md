<!-- Зібрано скриптом scripts/docs-notebook.mjs. НЕ РЕДАГУВАТИ ВРУЧНУ: перезбирається перед кожним комітом. -->

# Pulsar Kids — Docs Gemini Notebook (частина 3 з 3)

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


# Тест-кейси


## 📄 docs/test-cases/README.md

### Тест-кейси Pulsar Kids

Сценарії перевірки поведінки застосунку в Markdown. Зараз їх проходять вручну; з 2026-11-23 вони лежать у `docs/test-cases/` разом з усією документацією проєкту (поза git). Шляхи коду в кейсах (`game/src/…`, `site/…`, `api/…`) — від `app/`. Пише й оновлює їх Claude під час імплементації нових документів (скіл `inbox-processor` у корені `WonderKids/`).

Поведінку, яку перевіряють машини, описують виконувані бізнес-специфікації `docs/specs/features/*.feature` (Gherkin; `docs/specs/README.md`). Тут — ручні кейси для решти; коли до фічі доходить робота, її кейси переходять у `.feature`.

Правило: **кейси описують, як застосунок працює зараз.** Змінилась поведінка — змінюється кейс. Історія — у `docs/archive/<дата>/`.

#### Папки

| Папка | Що | Файл |
|---|---|---|
| `games/` | Кожна гра окремо | `<id-гри>.md` (id з `game/src/games/<предмет>/config.ts`) |
| `platform/` | Спільне для всіх ігор: рушій рівня, підказки, голос, «Мій світ», ігровий час, мови | `<тема>.md` |
| `parents/` | Кабінет батьків: вхід, діти, налаштування, оплата | `<тема>.md` |
| `website/` | Публічний сайт: сторінки, ціни, форма листа, SEO | `<тема>.md` |
| `api/` | Поведінка API, якої не видно з екрана | `<контролер-або-тема>.md` |

#### Шаблон файлу

````markdown
# <Назва області>

Область: games | platform | parents | site | api
Код: `<головні файли>`
Опис: `docs/games/implemented/<гра>/` або `docs/architecture/<…>.md`

## TC-<ОБЛ>-001 — <що перевіряємо одним реченням>

- **Пріоритет:** P1 (ламає основний шлях) | P2 | P3
- **Тип:** e2e | unit | api | manual
- **Платформа:** телефон 390×844 | планшет | десктоп (за замовчуванням — телефон)
- **Мова:** uk | en | pl | усі
- **Передумови:** <акаунт, дитина, крок гри, налаштування>
- **Кроки:**
  1. …
  2. …
- **Очікування:**
  - …
- **Автоматизація:** <існуючий тест, напр. `game/tests/engine.test.ts`, або «немає»>

## Історія змін

| Дата | Кейси | Що | Джерело |
|---|---|---|---|
| 2026-11-12 | TC-…-001…003 | створено | `docs/archive/2026-11-12/<документ>` |
````

#### Ідентифікатори

`TC-<ОБЛ>-<NNN>`: `ОБЛ` — коротка назва гри або теми великими латинськими (`ARITH`, `SHOP`, `CLOCK`, `HINTS`, `TTS`, `BILLING`, `SITE-PRICING`…), `NNN` — порядковий номер у файлі. Номер ніколи не перевикористовується: видалений кейс лишає дірку і запис в «Історії змін».

#### Як писати кейс

- Один кейс — одна поведінка. Кроки — що робить користувач; очікування — що він бачить або чує, конкретно (текст, елемент, звук), без «працює коректно».
- Спершу щасливий шлях (P1), потім межі (останній рівень, порожній стан, інша мова), потім помилки.
- Перевіряйте продуктові інваріанти, де вони стосуються: немає слова «неправильно», видимих таймерів і програшу; усі три мови; телефон як головний екран.
- Для майбутньої автоматизації: називайте елементи так, як їх видно на екрані, і вказуйте адресу (`/play/<гра>`, `/parents/…`).


## 📄 docs/test-cases/api/state.md

### Збереження стану й одна гра дитини за раз
Область: api
Код: `api/…/web/StateController.java`, `api/…/web/GameSessionController.java`, `api/…/service/AccountService.java` (`save`, `saveGame`), `api/…/service/GameSessionService.java`, `game/src/core/account/sync/saveState.ts`, `game/src/core/account/sync/gameSeat.ts`
Опис: `docs/architecture/game-code-implementation/game-architecture.md` (розділ про стор), `docs/specs/features/one-game-session.feature`

Сценарії API (одна гра за раз, тиша 1 хвилину, «Вийти на всіх пристроях», кабінет не змінює гру дитини) — у `one-game-session.feature`, їх виконує `mvn test` (`bdd/OneGameSteps`). Тут — те, що видно лише на екрані.

#### TC-API-STATE-001 — друга вкладка показує, що хтось уже грає
- **Пріоритет:** P1
- **Тип:** manual
- **Мова:** усі
- **Передумови:** дитина з нікнеймом і PIN.
- **Кроки:**
  1. Увійти в гру дитини в одній вкладці.
  2. Відкрити гру в новій вкладці того самого браузера (або на іншому пристрої).
- **Очікування:**
  - нова вкладка показує «Хтось уже грає в цю гру на іншому пристрої. Тут почати гру не можна.» і кнопки «Спробувати ще раз» та «Вийти» (а якщо дітей кілька, ще й «Хто грає?»);
  - коли першу вкладку закрито, «Спробувати ще раз» відкриває гру.
- **Автоматизація:** немає (перевірено вручну Playwright-скриптом 26.11.2026)

#### TC-API-STATE-002 — оновлення сторінки не забирає гру
- **Пріоритет:** P1
- **Тип:** manual
- **Кроки:** у вкладці, де дитина грає, оновити сторінку.
- **Очікування:** гра відкривається, прогрес на місці.
- **Автоматизація:** немає

#### TC-API-STATE-003 — «Вийти на всіх пристроях»
- **Пріоритет:** P1
- **Тип:** manual
- **Кроки:**
  1. Дитина грає на одному пристрої, кабінет відкрито ще на одному.
  2. У кабінеті: ⚙ Налаштування акаунта → «Вийти на всіх пристроях» → «Вийти на всіх».
- **Очікування:**
  - не пізніше ніж за 20 с гра дитини й інший кабінет повертаються на сторінку входу;
  - цей кабінет лишається відкритим;
  - прогрес дитини збережено.
- **Автоматизація:** сервер — `one-game-session.feature`; екран — немає


## 📄 docs/test-cases/games/astro_space_navigator.md

### Космічний Навігатор (`astronomy:constellations`)

Область: games
Код: `game/src/components/templates/DotToDotLayout.tsx`, `game/src/games/astronomy/tasks.ts`, `game/src/games/astronomy/content/data.ts` (`SKY_SECTORS`, `findAt`)
Опис: `docs/games/implemented/космічний_навігатор/README.md`

#### TC-SKY-001 — «Знайди сузір'я»: зірки з'єднуються по порядку лінії

- **Пріоритет:** P1
- **Тип:** e2e
- **Мова:** усі
- **Передумови:** завдання «Знайди на небі сузір'я …» (без номерів на зірках)
- **Кроки:**
  1. Торкнутися будь-якої зірки сузір'я.
  2. Торкнутися сусідньої по лінії зірки.
- **Очікування:**
  - Перша зірка засвічується жовтим; друга — теж, і між ними одразу з'являється лінія.
  - Кожна наступна зірка продовжує лінію з одного з двох її кінців.
- **Автоматизація:** немає

#### TC-SKY-002 — зірка не по черзі трясеться, не засвічується, звучить помилка

- **Пріоритет:** P1
- **Тип:** e2e
- **Мова:** усі
- **Передумови:** як у TC-SKY-001, засвічено щонайменше одну зірку
- **Кроки:**
  1. Торкнутися зірки сузір'я, яка не продовжує лінію.
  2. Торкнутися зірки, що не належить сузір'ю.
- **Очікування:**
  - Зірка спалахує червоним і трясеться на місці; жовтою не стає, лінії до неї немає.
  - Лунає звук помилки, помилка рахується для підказки; небо не трясеться.
  - Палець, що ковзає повз зірку не по черзі, помилки не робить.
- **Автоматизація:** немає

#### TC-SKY-003 — підказка блимає зірками, що продовжують лінію

- **Пріоритет:** P2
- **Тип:** e2e
- **Мова:** усі
- **Передумови:** дві помилки в завданні «Знайди сузір'я»
- **Очікування:**
  - Блимають лише ті зірки, які можна з'єднати наступними (або всі зірки сузір'я, якщо ще жодна не засвічена).
- **Автоматизація:** немає

#### TC-SKY-004 — підказка одного завдання не переходить на наступне

- **Пріоритет:** P1
- **Тип:** e2e
- **Мова:** усі
- **Передумови:** «Знайди сузір’я», будь-який крок від 16
- **Кроки:**
  1. Двічі торкнутися чужих зірок — з’являється підказка (наступна зірка блимає, текст підказки).
  2. Знайти сузір’я до кінця.
  3. Подивитися на наступне завдання.
- **Очікування:**
  - Наступне завдання починається без підказки: нічого не блимає, панелі підказки немає, доки дитина знову не помилиться двічі.
- **Автоматизація:** немає

#### TC-SKY-005 — небо змінюється по секторах шляху

- **Пріоритет:** P2
- **Тип:** e2e
- **Мова:** усі
- **Передумови:** дитина на кроках 41, 91, 141 і 171 (кабінет → сходинка гри)
- **Кроки:**
  1. Відкрити гру на кожному з кроків.
- **Очікування:**
  - 41–90: зірки менші й тьмяніші, вступ «Корабель летить у глибокий космос!…».
  - 91–140: усі зірки повільно пульсують, зірки сузір’я — яскравіше; вступ «Увага на радари!…».
  - 141–170: небом пливе одна хмарка-туманність і ховає зірки; 171–200 — дві хмарки над дрібними пульсуючими зірками.
  - Зірку під хмаркою можна торкнутися — вона зараховується; знайдені зірки й лінія видно поверх хмарки.
- **Автоматизація:** немає

#### TC-SKY-006 — 200 кроків і всі 88 сузір’їв

- **Пріоритет:** P2
- **Тип:** e2e
- **Мова:** uk
- **Передумови:** —
- **Кроки:**
  1. Пройти шлях або подивитися адмінку `/admin/games`.
- **Очікування:**
  - Шлях має 200 кроків: 1–15 — з’єднай за номерами й буквами, 16–200 — пошук.
  - У пошуку трапляються всі 88 офіційних сузір’їв (Лебідь, Пегас, Змієносець, Єдиноріг, Південний Трикутник…).
- **Автоматизація:** `npm run check:content`

#### TC-SKY-007 — після відповіді — факт про сузір’я, потім загальні про зорі

- **Пріоритет:** P3
- **Тип:** e2e
- **Мова:** усі
- **Передумови:** будь-яке завдання
- **Кроки:**
  1. Знайти або з’єднати сузір’я кілька разів.
- **Очікування:**
  - Спершу факти про саме сузір’я, далі — 10 загальних (світло Сонця, Полярна зоря, світловий рік…).
- **Автоматизація:** немає

#### Історія змін

| Дата | Кейси | Що | Джерело |
|---|---|---|---|
| 2026-11-13 | TC-SKY-001…003 | створено | `docs/archive/2026-11-13/1/` (скріншоти IMG_2445–2449) |
| 2026-11-20 | TC-SKY-004…007 | створено: скидання підказки, сектори неба, 200 кроків, факти | `docs/archive/2026-11-20/bugfix_game_spec_v2_0_200.md` |
| 2026-11-20 | TC-SKY-006 | змінено: 88 сузір’їв | рішення власника 2026-11-20 |


## 📄 docs/test-cases/games/geo_continent_puzzle.md

### Склади Карту (`geography:continents`)

Область: games
Код: `game/src/games/geography/tasks.ts` (`continents`), `game/src/components/templates/MapOutlineLayout.tsx`, `game/src/core/game/templates/mapArt/`
Опис: `docs/games/implemented/склади_карту/README.md`

#### TC-MAP-001 — деталь лягає на свій контур (перетягуванням і тапами)

- **Пріоритет:** P1
- **Тип:** e2e
- **Мова:** усі
- **Передумови:** «Склади Карту», крок 1 (`/try?game=geography:continents&via=page`)
- **Кроки:**
  1. Перетягнути деталь із лотка на її контур.
  2. Торкнутися іншої деталі, потім її контуру.
- **Очікування:**
  - Деталь зникає з лотка, контур фарбується її кольором і підписується назвою; звук «на місце».
  - Коли лишилась одна деталь, досить торкнутися її контуру.
  - Усі деталі на місці — нагорода (+артефакт) і факт унизу.
- **Автоматизація:** немає

#### TC-MAP-002 — деталь на чужому контурі трясеться і не стає

- **Пріоритет:** P1
- **Тип:** e2e
- **Мова:** усі
- **Кроки:**
  1. Перетягнути деталь на чужий контур.
- **Очікування:**
  - Деталь трясеться в лотку, контур лишається порожнім; звук помилки; слова «неправильно» немає.
- **Автоматизація:** немає

#### TC-MAP-003 — три кроки підказки на дошці

- **Пріоритет:** P1
- **Тип:** e2e
- **Мова:** uk
- **Кроки:**
  1. Зробити дві помилки, потім ще одну, потім ще одну.
- **Очікування:**
  - Після 2-ї: блимає контур деталі, голос читає 1-шу підказку.
  - Далі: стрілка знизу до контуру, деталь у лотку блимає.
  - Далі: усі порожні контури напівпрозоро показують свої деталі з назвами.
- **Автоматизація:** немає

#### TC-MAP-004 — справжні карти, Крим — Україна

- **Пріоритет:** P1
- **Тип:** manual
- **Мова:** усі
- **Кроки:**
  1. Відкрити карти з Україною (крок 1 «Правобережжя / Лівобережжя», крок 31 «Східна Європа», крок 47 «Шість регіонів України»).
- **Очікування:**
  - Контури — справжні кордони; Крим у складі України (і на фоні, і в деталях).
- **Автоматизація:** `npm run check:content` (кожна деталь має контур); геометрію — очима

#### TC-MAP-005 — полярні карти й сцени

- **Пріоритет:** P2
- **Тип:** manual
- **Кроки:**
  1. Арктика згори (крок 2), Антарктида з трьох частин (крок 2), розріз Землі (крок 3), розріз вулкана (крок 30).
- **Очікування:**
  - Арктика й Антарктида — диск з полюсом посередині, без шва на лінії зміни дат.
  - Сцени — малюнок на «папері», частини — кільця або смуги, що разом складають ціле.
- **Автоматизація:** немає

#### TC-MAP-006 — малюнки вантажаться етапами

- **Пріоритет:** P2
- **Тип:** manual
- **Платформа:** десктоп, DevTools → Network
- **Кроки:**
  1. Відкрити гру на кроці 1, потім на кроці 31.
- **Очікування:**
  - Спершу вантажиться лише `s1-*.js` (≈37 КБ стиснуто), на кроці 31 — `s7-*.js`; поки вантажиться — порожня блакитна дошка, без помилок.
- **Автоматизація:** немає

#### TC-MAP-007 — три шматки — в один рядок

- **Пріоритет:** P2
- **Тип:** manual
- **Платформа:** телефон 390×844
- **Кроки:**
  1. Відкрити завдання і подивитися на лоток.
- **Очікування:**
  - Три шматки в лотку стоять в одному рядку на телефоні 390 px; довга назва переноситься в межах картки.
  - 4 шматки — 2 + 2, 5 — 3 + 2; неповний рядок — по центру.
- **Автоматизація:** немає

#### Історія змін

| Дата | Кейси | Що | Джерело |
|---|---|---|---|
| 2026-11-13 | TC-MAP-001…006 | створено: гра перебудована з пакета на 300 карт | `docs/archive/2026-11-13/Склади Карту/` |
| 2026-11-21 | TC-MAP-007 | створено: рівні ряди лотка (`rowColumns`) | запит власника (скриншоти, `improvements/20`) |


## 📄 docs/test-cases/games/geo_flags_quiz.md

### Вгадай прапор (`geography:flags`)

Область: games
Код: `game/src/games/geography/tasks.ts`, `game/src/games/geography/content/flagDesign.ts`, `game/src/components/templates/GridChoiceLayout.tsx`
Опис: `docs/games/implemented/вгадай_прапор/README.md`

#### TC-FLAGS-001 — перші дві підказки — столиця, потім материк і мова; усі 6 лишаються

- **Пріоритет:** P1
- **Тип:** e2e
- **Мова:** усі
- **Передумови:** «Вгадай прапор», пряме завдання «Знайди прапор …»
- **Кроки:**
  1. Торкнутися неправильного прапора.
  2. Торкнутися ще одного неправильного.
- **Очікування:**
  - Після 1-ї помилки підказка й голос: «Столиця цієї країни — Токіо.»; на дошці 6 прапорів.
  - Після 2-ї: острівна / на материку / країна-материк, материк, (одна з найбільших / найменших), мова й опис прапора; на дошці досі 6 прапорів.
- **Автоматизація:** немає

#### TC-FLAGS-002 — лише третя помилка лишає два прапори

- **Пріоритет:** P1
- **Тип:** e2e
- **Мова:** усі
- **Передумови:** як у TC-FLAGS-001, дві помилки зроблено
- **Кроки:**
  1. Торкнутися третього неправильного прапора.
- **Очікування:**
  - Лишаються 2 прапори: правильний і ще не спробуваний; голос: «Поглянь, тепер вибрати значно простіше! Який із цих двох?».
- **Автоматизація:** немає

#### TC-FLAGS-003 — після всіх прапорів — безкінечний режим

- **Пріоритет:** P2
- **Тип:** e2e
- **Мова:** uk
- **Передумови:** дитина пройшла останній крок
- **Кроки:**
  1. Відкрити гру знову.
- **Очікування:**
  - Нові рівні з уже вивчених прапорів з правдоподібними дистракторами; гра не закінчується.
- **Автоматизація:** немає

#### TC-FLAGS-004 — на картці прапора немає динаміка і назви

- **Пріоритет:** P1
- **Тип:** e2e
- **Мова:** усі
- **Передумови:** «Вгадай прапор», будь-який крок
- **Кроки:**
  1. Подивитися на 6 карток прапорів.
  2. Торкнутися прапора.
- **Очікування:**
  - На картках лише прапори: без кнопки 🔊 і без назви країни (назва підказала б відповідь).
  - Динамік лишається тільки біля питання «Знайди прапор …».
- **Автоматизація:** немає

#### TC-FLAGS-005 — зворотне завдання відкривається після трьох перемог поспіль на різних кроках

- **Пріоритет:** P1
- **Тип:** e2e
- **Мова:** усі
- **Передумови:** нова дитина, «Вгадай прапор» з кроку 1
- **Кроки:**
  1. Пройти кроки 1, 2, 3, щоразу з першої спроби знаходячи прапор України.
  2. Пройти крок 4.
- **Очікування:**
  - На кроках 1–3 лише завдання «Знайди прапор …».
  - З кроку 4 у рівні трапляються завдання «Якої країни цей прапор?» для України, уперемішку з прямими.
- **Автоматизація:** `game/tests/streak.test.ts` (правило серії)

#### TC-FLAGS-006 — у зворотному завданні 6 назв, у кожної свій динамік

- **Пріоритет:** P1
- **Тип:** e2e
- **Мова:** усі
- **Передумови:** відкрито зворотне завдання хоча б для однієї країни
- **Кроки:**
  1. Дочекатися завдання «Якої країни цей прапор?».
  2. Торкнутися динаміка на картці.
  3. Торкнутися самої картки.
- **Очікування:**
  - Зверху великий прапор без підпису, внизу 6 назв країн (2 × 3).
  - Динамік лише озвучує назву, відповідь не зараховується.
  - Дотик до картки — відповідь. Якщо в кабінеті вимкнено «Кнопки озвучення тексту», динаміків на картках немає.
- **Автоматизація:** немає

#### TC-FLAGS-007 — серія не росте на тому самому кроці й скидається помилкою

- **Пріоритет:** P2
- **Тип:** unit
- **Мова:** —
- **Передумови:** —
- **Кроки:**
  1. Правильно з першої спроби на кроці 4, потім ще раз на кроці 4 (повтор рівня).
  2. Помилитися в прямому завданні цієї країни на кроці 5.
  3. Тричі поспіль відповісти правильно на кроках 6, 7, 8, потім помилитися.
- **Очікування:**
  - Після кроку 4 серія = 1, не 2.
  - Після помилки серія = 0.
  - Після кроку 8 зворотне завдання відкрито; наступна помилка його не забирає.
- **Автоматизація:** `game/tests/streak.test.ts`

#### TC-FLAGS-008 — 210 кроків; останні 23 — марафон схожих прапорів

- **Пріоритет:** P2
- **Тип:** e2e
- **Мова:** uk
- **Передумови:** дитина на кроці 188 (кабінет → сходинка гри)
- **Кроки:**
  1. Відкрити гру.
- **Очікування:**
  - Вступ «Останні сходинки — для справжніх знавців!…».
  - У рівні прапори однієї групи двійників (напр. Румунія, Чад, Андорра, Молдова), і серед варіантів відповіді — їхні двійники.
- **Автоматизація:** немає

#### TC-FLAGS-009 — після правильної відповіді — факт про столицю

- **Пріоритет:** P2
- **Тип:** e2e
- **Мова:** усі
- **Передумови:** будь-яке завдання
- **Кроки:**
  1. Відповісти правильно.
- **Очікування:**
  - Перший факт: «Це <країна>! Столиця цієї країни — <столиця>. <факт про столицю>»; повтори розповідають інше (мова країни, 10 спільних фактів).
- **Автоматизація:** `npm run check:content` (≥ 10 фактів, без повторів)

#### Історія змін

| Дата | Кейси | Що | Джерело |
|---|---|---|---|
| 2026-11-12 | TC-FLAGS-001…003 | створено | `docs/archive/2026-11-12/1/PRD Update v4.1_ Game Shop, Flags Loop & Global Tap-to-Read.md` |
| 2026-11-13 | TC-FLAGS-004 | створено: прапор без озвучки | `docs/archive/2026-11-13/1/` (скріншоти IMG_2445–2449) |
| 2026-11-20 | TC-FLAGS-001 | змінено: підказки — столиця, материк, мова | `docs/archive/2026-11-20/prd_game_spec_v2_5_wonderkids.md` |
| 2026-11-20 | TC-FLAGS-005…009 | створено: зворотне завдання, серії, 210 кроків, факти про столиці | `docs/archive/2026-11-20/prd_game_spec_v2_5_wonderkids.md` |


## 📄 docs/test-cases/games/geo_oceans.md

### Водойми, колишні «Моря та океани» (`geography:oceans`)

Область: games
Код: `game/src/games/geography/tasks.ts` (`oceansLevel`), `content/globe.ts`, `game/src/components/templates/GlobeExplorerLayout.tsx`, `game/src/components/globe/` (`EarthGlobe` → `EarthGlobeV1` | `EarthGlobeV2`, `version.ts`), `game/src/core/game/templates/globeMath.ts`
Опис: `docs/games/implemented/моря_та_океани/README.md`, `docs/architecture/globe.md`

#### TC-OCEANS-001 — глобус крутиться пальцем навколо своєї осі й наближається двома

- **Пріоритет:** P1
- **Тип:** e2e
- **Мова:** усі
- **Передумови:** «Водойми», будь-який крок; обидві версії глобуса (`?globe=1` і `?globe=2`)
- **Кроки:**
  1. Провести пальцем по цілому (ненаближеному) глобусу вбік, потім угору й униз.
  2. Звести/розвести два пальці (наблизити більше ніж у 1,5 раза) і знову провести вгору-вниз.
- **Очікування:**
  - Цілий глобус крутиться лише навколо вертикальної осі: рух убік його обертає, рух угору-вниз нахилу не змінює — глобус не перекидається (власник, 2026-11-21). Наближений від 1,5× — можна посунути й угору-вниз, щоб дістати місце біля краю.
  - Суша показує рельєф (рівнини зелені, плато пісочні, гори коричневі) — без кліматичних смуг; Антарктида й Гренландія — білі (лід), без рельєфу; моря світліші за океан, озера блакитні, річки — лініями.
  - Під час обертання з того боку глобуса нічого не просвічує: немає смуг, хорд через диск, залитого суходолом океану (глобус ніколи не стає зеленим з блакитними «дірками» материків — і над Антарктидою з боку Південної Америки), лінії по 180-му меридіану.
  - Масштаб 1–12×; кнопки «Звичайний розмір» немає.
  - Рух пальцем не вважається відповіддю.
  - Версія 2: справжня 3D-куля з атмосферою, позаду в круглому клаптику нічного неба повільно летять маленькі зірки й зрідка падає зірка (з «зменшити рух» на пристрої — лише мерехтять); річки, межі й підписи чіткі й при 12×.
- **Автоматизація:** `game/tests/globe.test.ts` (обрізання фігур на горизонті, кільце навколо полюса), `game/tests/globeVersion.test.ts` (вибір версії)

#### TC-OCEANS-011 — перемикання версій глобуса

- **Пріоритет:** P2
- **Тип:** e2e
- **Мова:** усі
- **Передумови:** «Водойми»
- **Кроки:**
  1. Відкрити гру з `?globe=1`, перезавантажити без параметра.
  2. Відкрити з `?globe=2`, потім з `?globe=default`.
  3. Пройти рівень (10 завдань) на версії 2.
  4. Відкрити версію 2 у браузері без WebGL (або вимкнути апаратне прискорення).
- **Очікування:**
  - `?globe=1` — плаский глобус (версія 1), і так лишається на цьому пристрої після перезавантаження; `?globe=2` — 3D-глобус; `?globe=default` — знову те, що для всіх (`DEFAULT_GLOBE_VERSION`, зараз 2).
  - Рівень на версії 2 не гальмує від завдання до завдання і не стає чорним: кожен глобус звільняє свій WebGL, коли завдання змінюється.
  - Без WebGL, коли браузер забрав WebGL і не повернув за 3 с або код версії 2 не завантажився — сам показується глобус версії 1, гра йде далі.
  - На версії 2 дотик пальцем до води відповідає одразу, без руху перед ним (телефон); тягнення й щипок відповіддю не рахуються.
  - Версія 2 за розміром така сама, як версія 1, і ніколи не підміняється версією 1, коли WebGL є.

#### TC-OCEANS-002 — дотик до потрібної води — правильно, до іншої — м’яка помилка

- **Пріоритет:** P1
- **Тип:** e2e
- **Мова:** uk
- **Передумови:** завдання «Знайди на глобусі: Чорне море.»
- **Кроки:**
  1. Торкнутися Середземного моря.
  2. Торкнутися Чорного моря.
- **Очікування:**
  - Середземне — червоний контур і назва на мить, дошка трусне, голос: «Це Середземне море. Шукаймо далі!»; підказка ще не відкривається (вона — після третьої хибної відповіді); ні «неправильно», ні «не».
  - Чорне — золоте світіння й назва, факт, далі наступне завдання.

#### TC-OCEANS-010 — на питання про океан відповідає лише океан

- **Пріоритет:** P1
- **Тип:** e2e
- **Мова:** усі
- **Передумови:** завдання «Знайди на глобусі: Атлантичний океан.», глобус наближено так, що видно річки й озера
- **Кроки:**
  1. Торкнутися річки (Амазонка) і озера.
  2. Торкнутися Тихого океану.
  3. Торкнутися Середземного моря.
- **Очікування:**
  - Дотик до річки чи озера — нічого (ні помилки, ні звуку); на питання про річку — навпаки, моря й океани не відповідають.
  - Тихий — червоний контур, назва і голос «Це Тихий океан. Шукаймо далі!».
  - Середземне море — це Атлантичний океан: правильно.
- **Автоматизація:** `game/tests/globe.test.ts` (`waterAt` з `kinds`)
- **Автоматизація:** `game/tests/globe.test.ts` (влучання в воду)

#### TC-OCEANS-003 — три підказки: дві словами, третя — глобус

- **Пріоритет:** P1
- **Тип:** e2e
- **Мова:** усі
- **Передумови:** будь-яке завдання
- **Кроки:**
  1. Помилитися п’ять разів.
- **Очікування:**
  - Після 1-ї і 2-ї хибної відповіді підказки немає — лише «Це … Шукаймо далі!».
  - Підказка відкривається після 3-ї хибної відповіді, і читається вже після фрази про обрану воду (4-та помилка — 2-га сходинка, 5-та — 3-тя).
  - 1-ша: лише слова, глобус стоїть: що це за вода й де вона («Тут береги країн: США, Велика Британія і Франція.»); не повторює того, що сказано в завданні.
  - 2-га: лише слова: перша літера назви, якщо назви не було в завданні («Знайди на глобусі: Атлантичний океан.» — літери немає, інша прикмета або «Пошукай підпис…»).
  - 3-тя: глобус сам летить до місця і наближає (мале озеро — ближче), сусідні води світяться з назвами, ціль пульсує золотом.
- **Автоматизація:** немає

#### TC-OCEANS-004 — рідні води — раніше

- **Пріоритет:** P2
- **Тип:** e2e
- **Мова:** uk
- **Передумови:** дитина, в кабінеті країна «Україна» (або батьки з України)
- **Кроки:**
  1. Кабінет → сходинка гри 4, відкрити гру.
- **Очікування:**
  - Серед нових завдань — Чорне море; для країни «Польща» на кроці 4 — Балтійське море; для інших країн Чорне море — з кроку 26.
- **Автоматизація:** `npm run check:content` (прогони для UA і PL)

#### TC-OCEANS-005 — 200 кроків і 1265 завдань трьома мовами

- **Пріоритет:** P2
- **Тип:** unit
- **Мова:** усі
- **Передумови:** —
- **Кроки:**
  1. `npm run check:content`.
- **Очікування:**
  - `geo_oceans` — 200 кроків, усі завдання мають ціль на глобусі, шар, назви цілі, сусідів і всіх підписів, три підказки, факти; uk/en/pl збігаються.
- **Автоматизація:** `npm run check:content`

#### TC-OCEANS-006 — глобус показує те, про що питання

- **Пріоритет:** P1
- **Тип:** e2e
- **Мова:** uk
- **Передумови:** завдання про океан («Знайди океан, що омиває країну Португалія.»), про море («Знайди на глобусі: Чорне море.»), про річку («Знайди на глобусі річку Дніпро.»), про озеро («Знайди на глобусі: озеро Байкал.»)
- **Кроки:**
  1. Відкрити кожне з завдань, не торкаючись глобуса.
  2. У завданні про океан торкнутися Середземного моря, коли питають Атлантичний океан.
- **Очікування:**
  - Океан: білі межі океанів і підписи всіх видимих океанів; моря не виділені й рахуються частиною свого океану (дотик до Середземного — Атлантичний, правильно).
  - Море: білі межі морів, підписані великі моря поруч і те, про яке питають.
  - Річка: глобус одразу наближений до річки, видимі великі річки поруч підписані.
  - Озеро: наближено до озера, озера поруч підписані; мале озеро (Світязь) — крапка з підписом, у яку легко влучити пальцем.
  - Підписи не накладаються один на одного й не обрізаються краєм глобуса.
- **Автоматизація:** `game/tests/globe.test.ts` (обрізання по горизонту, крапка-озеро, море як частина океану), `npm run check:content` (шар, підписи, старт)

#### TC-OCEANS-007 — океан країни — лише там, де він справді омиває країну

- **Пріоритет:** P1
- **Тип:** unit
- **Мова:** усі
- **Передумови:** пакет `docs/games/implemented/моря_та_океани/pack/oceans.json`
- **Кроки:**
  1. Переглянути завдання `oceanOf:*`.
- **Очікування:**
  - Текст — «Знайди океан, що омиває країну Португалія.» (без «цю країну:»).
  - Немає країн, що виходять до океану лише через море: Литви, Польщі, України, Румунії… — і країн із двома океанами (Норвегія, США, Канада).
- **Автоматизація:** немає (правило в `build/pack.py`)

#### TC-OCEANS-008 — водойми своєї країни — лише дитині з цієї країни

- **Пріоритет:** P1
- **Тип:** e2e
- **Мова:** усі
- **Передумови:** країна дитини «Україна», потім «США», потім «Польща»
- **Кроки:**
  1. Україна: сходинка 14, 25; США: усі сходинки; Польща: сходинка 12.
- **Очікування:**
  - Україна: на кроці 14 — Південний Буг, на 25 — озеро Світязь; океани, моря, великі річки (Дніпро, Дністер, Дунай) і великі озера — як у всіх.
  - США: ні Південного Бугу, ні Десни, ні Світязю, ні Снярдви — ні в завданнях, ні в підписах; є Теннессі, Потомак, Велике Солоне озеро.
  - Польща: на кроці 12 — Снярдви; Західний Буг — і для Польщі, і для України.
- **Автоматизація:** `npm run check:content` (прогони для UA і PL)

#### TC-OCEANS-009 — у рівні одна вода не відповідь п’ять разів поспіль

- **Пріоритет:** P1
- **Тип:** e2e
- **Мова:** uk
- **Передумови:** дитина на кроці 9 «Водойм»
- **Кроки:**
  1. Зіграти рівень.
- **Очікування:**
  - Відповіді різні: Атлантичний, Тихий, Індійський, Північний Льодовитий, Південний; одна вода — не більше двох разів за рівень і ніколи двічі поспіль.
- **Автоматизація:** немає

#### TC-OCEANS-012 — питання про полярну воду відкриває глобус, нахилений до її полюса

- **Пріоритет:** P1
- **Тип:** e2e
- **Мова:** uk
- **Передумови:** завдання про Північний Льодовитий або Південний океан (чи море біля полюса: Баренцове, Росса, Ведделла); телефон; версія 1 і версія 2 (`?globe=1`, `?globe=2`)
- **Кроки:**
  1. Відкрити завдання.
  2. Покрутити глобус пальцем уліво-вправо на повний оберт.
- **Очікування:**
  - Глобус відкривається нахиленим до полюса цілі (≈50°): для півночі вгорі видно Арктику з Гренландією, для півдня внизу — Антарктиду.
  - Під час обертання нахил не змінюється, полюс видно весь час; кулю не перевертає.
  - Вода високих широт (Балтійське море, Гудзонова затока) — нахил менший (≈30°); вода середніх широт і тропіків — як раніше (≈15° на північ).
  - Завдання про річку чи озеро, як і раніше, відкриваються наближеними до них.
- **Автоматизація:** `tests/globe.test.ts` (`openingView`); на телефоні — вручну

#### Історія змін

| Дата | Кейси | Що | Джерело |
|---|---|---|---|
| 2026-11-21 | TC-OCEANS-012 | питання про полярну воду — глобус нахилений до її полюса; версія 2 тримає початковий нахил (раніше тягнула його до екватора); зоряне небо версії 2 на весь квадрат поля | запит власника |
| 2026-11-21 | TC-OCEANS-001, 011 | глобус крутиться лише навколо своєї осі; версія 2 — 3D-глобус (react-globe.gl) із зірками, версія 1 лишилась і вмикається `?globe=1` | запит власника |
| 2026-11-21 | TC-OCEANS-001, 002, 003, 010 | лід білий; глобус не вивертається; підказка після 3-ї помилки; обрана вода називається вголос; на питання про океан річки й озера не відповідають | запит власника (`improvements/22`) |
| 2026-11-21 | TC-OCEANS-003, 009 | підказки: дві словами, третя — глобус; рівень без повторів однієї відповіді | запит власника (скриншоти, `improvements/20`) |
| 2026-11-21 | TC-OCEANS-001, 005…008 | рельєф замість клімату, без артефактів обертання і кнопки «Звичайний розмір»; шари й підписи за темою питання; озера; водойми своєї країни; океан країни — лише прямий | власник, 2026-11-20 |
| 2026-11-20 | TC-OCEANS-001…005 | створено: гра на 3D-глобусі | `docs/archive/2026-11-20/cr_v5_6_core_ux.md` §1, §4; `docs/archive/2026-11-20/code_artifact (4).md` |


## 📄 docs/test-cases/games/history.md

### Історія: контрольні рівні, фігурні пазли, детективна валіза, ігри країни дитини

Область: games
Код: `game/src/games/history/` (`config.ts`, `tasks.ts`, `boards.ts`), `game/src/core/game/engine/recall.ts`, `game/src/components/hub/pathGL/sprites.ts`, `game/src/core/child/store/useGameStore.ts`, `game/src/components/templates/TilePuzzleLayout.tsx`, `game/src/components/templates/MysteryCaseLayout.tsx`
Опис: `docs/games/implemented/історія/README.md`, `docs/architecture/checkpoint-review-levels.md`, `docs/architecture/child-country-game-filtering.md`, `docs/architecture/history-interactive-boards.md`, `docs/specs/features/games/history_250_upgrade.feature`

#### TC-HIST-001 — Чотири ігри-шляхи і довжина їхніх шляхів

- **Пріоритет:** P1
- **Тип:** unit / manual
- **Платформа:** телефон 390×844
- **Мова:** усі
- **Передумови:** дитина з країною `ua`, галактика «Історія».
- **Кроки:**
  1. Відкрити «Мій шлях» кожної з чотирьох ігор: «Видатні Постаті Світу», «Видатні Винаходи Світу», «Видатні Постаті України», «Видатні Винаходи України».
- **Очікування:**
  - Шляхи мають 196 і 143 рівні (світові) — у всіх країнах однаково; «Постаті країни»: 🇺🇦 🇵🇱 🇺🇸 96, 🇨🇦 88; «Винаходи країни»: 🇺🇦 🇵🇱 86, 🇺🇸 88, 🇨🇦 83 (довжина — з вмісту країни, `docs/architecture/path-length.md`).
  - У «Видатних Винаходах Світу» далі за винаходами є чудеса світу (піраміди, Ейфелева вежа…), сортування має п’яту скриньку «Споруди й чудеса».
  - У «Видатних Винаходах України» після винаходів є споруди й відкриття (Софійський собор, «Кобзар»…); сортування має п’яту скриньку «Споруди й чудеса».
  - Перші рівні — найвідоміші постаті й винаходи; пастки відповіді — лише з того, що вже було.
- **Автоматизація:** `npm run check:content`

#### TC-HIST-002 — Звичайний рівень: нове і повторення

- **Пріоритет:** P1
- **Тип:** unit / manual
- **Платформа:** телефон 390×844
- **Мова:** uk
- **Передумови:** «Видатні Постаті Світу», дитина дійшла до рівня 12.
- **Кроки:**
  1. Зіграти рівень 12 (навчальний крок 10).
- **Очікування:**
  - Рівень починається новим завданням, нові й повторення чергуються; повторення — з навчальних кроків 5–9, по одному з кожного.
  - Жодне запитання не трапляється двічі.
- **Автоматизація:** `game/tests/checkpoints.test.ts`, `game/tests/engine.test.ts`

#### TC-HIST-003 — Третя сходинка підказки лишає 4 відповіді

- **Пріоритет:** P1
- **Тип:** manual
- **Платформа:** телефон 390×844
- **Мова:** усі
- **Передумови:** завдання «Відкрий валізу дослідника…» (Ньютон) або «Хто першим ступив на Місяць?» на 1-му рівні «Видатних Постатей Світу».
- **Кроки:**
  1. Двічі обрати неправильну відповідь — відкривається 1-ша сходинка.
  2. Ще раз помилитися — 2-га сходинка.
  3. Ще раз — 3-тя сходинка.
- **Очікування:**
  - На 1-й і 2-й сходинках лишаються всі 9 карток.
  - На 3-й лишається 4 картки: правильна і ще не торкнуті.
  - У підказках немає «не/ні» і слова «неправильно».
- **Автоматизація:** `pack.mjs check` (тексти підказок)

#### TC-HIST-004 — Фігурний пазл у лотку і на полі

- **Пріоритет:** P1
- **Тип:** manual
- **Платформа:** телефон 390×844
- **Мова:** усі
- **Передумови:** завдання «Склади фігурний портрет…» на 1-му рівні (2×2, лоток, контури); на останніх рівнях «Видатних Постатей Світу» (3×3, поле, без контурів).
- **Кроки:**
  1. 2×2: розглянути деталі; перетягнути деталь не на своє місце; потім розкласти всі.
  2. 3×3, поле: підвести дві сусідні деталі одна до одної; перетягнути пару; дочекатися підказок (довга тиша) і скласти всі 9.
- **Очікування:**
  - Деталі мають вушка й виїмки, як справжній пазл; на легких рівнях на рамці видно контури, на важких — ні (до 3-ї підказки).
  - Чужа деталь м’яко повертається в лоток, без червоного; своя стає з клацанням.
  - На полі сусідні деталі злипаються з клацанням (шов світиться золотим) і далі рухаються разом; деталь не виїжджає за край поля.
  - Ціла картинка — показується й звучить ім’я постаті; дошка вміщується в 390×844 без прокрутки.
  - Без файлу картинки пазл ріже emoji, без битих іконок.
- **Автоматизація:** `game/tests/checkpoints.test.ts` (геометрія, злипання), `npm run check:content`

#### TC-HIST-005 — Детективна валіза

- **Пріоритет:** P1
- **Тип:** manual
- **Платформа:** телефон 390×844 і 360 px
- **Мова:** усі
- **Передумови:** завдання з валізою (Ньютон, Каденюк, Склодовська-Кюрі…).
- **Кроки:**
  1. Розглянути три докази.
  2. Торкнутися доказу (на ньому 🔊 немає).
  3. Обрати правильну відповідь.
- **Очікування:**
  - Три докази в один ряд і на 360 px; валіза мандрівника тепла, лабораторія — індиго.
  - Тап по доказу читає його назву і відповіддю не рахується.
  - Закритий доказ (конверт) відкривається дотиком або першою підказкою.
- **Автоматизація:** `npm run check:content`

#### TC-HIST-006 — Часова лінія з пака

- **Пріоритет:** P2
- **Тип:** manual
- **Платформа:** телефон 390×844
- **Мова:** усі
- **Передумови:** «Розстав цих видатних людей на часовій лінії» (Цезар, Леонардо, Армстронг) на 1-му рівні.
- **Кроки:**
  1. Розставити картки від найдавнішого до найновішого.
- **Очікування:**
  - Кінці осі підписано «Найдавніше» / «Найновіше» мовою гри; правильні місця позначаються, після всіх трьох завдання зараховане.
- **Автоматизація:** `npm run check:content`

#### TC-HIST-007 — Після пазла — назва, а не цікавинки

- **Пріоритет:** P2
- **Тип:** manual
- **Платформа:** телефон 390×844
- **Мова:** усі
- **Передумови:** будь-який пазл.
- **Кроки:**
  1. Скласти пазл.
- **Очікування:**
  - Звучить і показується лише ім’я постаті чи назва винаходу, далі — наступне завдання.
- **Автоматизація:** немає

#### TC-HIST-008 — Картинки паків і запасний emoji

- **Пріоритет:** P2
- **Тип:** manual
- **Платформа:** телефон 390×844
- **Мова:** усі
- **Передумови:** 1-й рівень кожної з чотирьох ігор.
- **Кроки:**
  1. Переглянути пазли й картки паків.
- **Очікування:**
  - Портрети й винаходи паків — з `public/people/`, `public/things/` (ліцензії — їхні `CREDITS.md`); id без файлу показує emoji.
- **Автоматизація:** немає

#### TC-HIST-009 — Країна дитини і перенесення прогресу

- **Пріоритет:** P1
- **Тип:** manual
- **Платформа:** телефон 390×844
- **Мова:** усі
- **Передумови:** акаунт із країною `ua`; у дитини збереження до 25.11.2026: `history:ua_figures` на кроці 7, `history:pl_figures` на кроці 13.
- **Кроки:**
  1. Відкрити «Історію».
  2. У кабінеті змінити країну дитини на «Польща», повернутися.
  3. Змінити на «США», повернутися; потім на «Канада» і на «Німеччина».
- **Очікування:**
  - Для `ua`: картки «Видатні Постаті Світу», «Видатні Винаходи Світу», «Видатні Постаті України», «Видатні Винаходи України»; в «Постатях України» — рівень 12 (більший із перенесених: ua 7 → 8, pl 13 → 10 → 12). Окремих карток Польщі немає.
  - Для `pl`: «Видатні Постаті Польщі», «Видатні Винаходи Польщі»; у світових іграх польські постаті приходять раніше (Мешко I, Коперник — на перших рівнях).
  - Для `us`: «Видатні Постаті США», «Видатні Винаходи США»; на 1-му рівні постатей — Вашингтон, Лінкольн, Франклін…, винаходів — телефон, лампочка, літак…; українських і польських постатей у них немає. Так само для `ca` («… Канади»: Террі Фокс, Бантинг, Белл…; інсулін, снігохід, баскетбол…).
  - Для країни без вмісту (наприклад, «Німеччина»): лише дві світові картки.
  - Кабінет показує назву за країною дитини; старі адреси сайту `/games/history/ua-figures/` ведуть на `/games/history/home-figures/` (301).
- **Автоматизація:** `game/tests/checkpoints.test.ts` (перенесення кроку), `npm run check:content` (дитина `ua`, `pl`, `us`, `ca`, без країни)

#### TC-HIST-011 — Довжина шляху за країною дитини

- **Пріоритет:** P1
- **Тип:** manual
- **Платформа:** телефон 390×844
- **Мова:** уся
- **Передумови:** акаунт із дитиною; країна дитини `ua`.
- **Кроки:**
  1. Відкрити «Мій шлях» «Видатних Постатей України» — запам’ятати кількість рівнів.
  2. У кабінеті змінити країну дитини на «Канада», повернутися.
  3. Відкрити «Мій шлях» «Видатних Постатей Канади»; у кабінеті подивитися поле кроку цієї гри.
- **Очікування:**
  - Україна — 96 рівнів, Канада — 88; кабінет пропонує крок не більший за довжину шляху країни дитини.
  - Ключі знань і мешканці на шляху Канади стоять там, де їх показує «Мій шлях», і після проходження рівня з ключем ключ додається.
- **Автоматизація:** `npm run check:content` (кожна країна — свій шлях; шлях закінчується там, де закінчуються нові завдання)

#### TC-HIST-012 — Глибина за відомістю

- **Пріоритет:** P2
- **Тип:** manual
- **Платформа:** телефон 390×844
- **Мова:** уся
- **Передумови:** дитина з країною `ua`, «Видатні Постаті України» з 1-го рівня.
- **Кроки:**
  1. Пройти рівні 1–20.
- **Очікування:**
  - Про Тараса Шевченка, Лесю Українку, Івана Франка дитина отримує різні питання: «Чия це річ: …?», «Про кого ця підказка: …?», «У якому столітті народилася постать …?», «Що з цього належить постаті …?», «Три з цих речей належать … Яка — від когось іншого?» — на рівнях через один після появи постаті, не більше трьох таких на рівень.
  - Про менш відомих (наприклад, Богдан Ступка) — лише валіза, «Про кого це», з’єднання, часова лінія, сортування.
  - Жодна підказка не містить «не/ні».
- **Автоматизація:** `node game/scripts/pack.mjs check docs/games/implemented/історія/pack/pack_home_figures.md --partial`, `npm run check:content`

#### TC-HIST-010 — Контрольний рівень і його іконка

- **Пріоритет:** P1
- **Тип:** unit / manual
- **Платформа:** телефон 390×844
- **Мова:** усі
- **Передумови:** дитина дійшла до рівня 10 у «Видатних Постатях Світу».
- **Кроки:**
  1. Відкрити «Мій шлях», переглянути рівні 1–15.
  2. Зіграти рівень 10.
- **Очікування:**
  - Рівні 5, 10, 15 мають пунктирне коло і значок стрілок навколо зірочки (`data-checkpoint="true"`), в озвученні — «рівень закріплення».
  - Перед рівнем 10 — «Рівень закріплення: пригадаймо вивчене!…».
  - Усі завдання рівня — з навчальних кроків 1–8, нового немає, жодне не повторюється.
- **Автоматизація:** `game/tests/checkpoints.test.ts`, `npm run check:content` (кожен контрольний рівень)

#### Історія змін

| Дата | Кейси | Що | Джерело |
|---|---|---|---|
| 2026-11-25 | TC-HIST-001…010 | створено: чотири ігри історії, контрольні рівні, пазли, валіза, країна дитини, перенесення прогресу | `docs/archive/2026-11-25/[PK] FIX_History_Interactive_250_TestCases_v1.md` |
| 2026-11-25 | TC-HIST-001, TC-HIST-009 | 100 і 76 рівнів світових ігор; ігри країни для США й Канади | паки 2-го ступеня, `build/*_us_ca.mjs` |
| 2026-11-25 | TC-HIST-001, TC-HIST-011, TC-HIST-012 | довжина шляху з вмісту й за країною; глибина за відомістю; нові порції постатей і винаходів країн, зняті маловідомі | `docs/archive/2026-11-25/IMPLEMENTATION.md` |
| 2026-11-26 | TC-HIST-005 | на доказі немає 🔊 — його назву читає тап по ньому (🔊 лише на кнопках) | запит власника (скриншоти, `improvements/26`) |


## 📄 docs/test-cases/games/language_reading.md

### Читайко (`language:reading`, `language:pl_reading`)

Область: games
Код: `game/src/games/language/reading.ts`, `game/src/components/templates/VoiceReadLayout.tsx`, `game/src/core/audio/voiceRecorder.ts`, `api/…/web/SpeechController.java`, `core/Reading.java`, `core/Stt.java`
Опис: `docs/games/implemented/читайко/README.md`, `docs/architecture/speech-reading.md`

#### TC-READ-001 — без дозволу батьків — вікно «Поклич маму чи тата»

- **Пріоритет:** P1
- **Тип:** e2e
- **Мова:** усі
- **Передумови:** дитина без дозволу мікрофона (кабінет → «Дозволи й підказки» → «Заборонено»)
- **Кроки:**
  1. Відкрити «Читайко».
  2. Натиснути кнопку 🔒 «Читати».
- **Очікування:**
  - Мікрофон не вмикається, браузер дозволу не питає.
  - Вікно: заголовок «Поклич маму чи тата», текст для дитини без «тільки вони можуть дозволити» — гра просить покликати маму чи тата, які увімкнуть мікрофон; нижче — блок «Для батьків» з 4 кроками й словами про приватність. Блок для батьків не озвучується (дотик теж не читає його).
  - «Зрозуміло» закриває вікно.
- **Автоматизація:** немає

#### TC-READ-002 — з дозволом — запис, хвиля, авто-стоп

- **Пріоритет:** P1
- **Тип:** e2e
- **Мова:** uk
- **Передумови:** мікрофон дозволено в кабінеті; ключ Google з увімкненим Speech-to-Text
- **Кроки:**
  1. Натиснути «🎙️ Читати», дозволити мікрофон у браузері.
  2. Прочитати слово й замовкнути.
- **Очікування:**
  - Під час запису — кнопка «✅ Готово» і звукова хвиля, що рухається з голосом.
  - Через ~1,5 с тиші запис зупиняється сам, кнопка показує «Перевіряю…».
- **Автоматизація:** немає

#### TC-READ-003 — прочитано правильно — зелене й одразу далі, без факту

- **Пріоритет:** P1
- **Тип:** e2e
- **Мова:** uk
- **Передумови:** як TC-READ-002
- **Кроки:**
  1. Прочитати «МАШИНА» правильно.
- **Очікування:**
  - Слово зеленим, «Чудово!», наступне завдання без картки факту.
- **Автоматизація:** немає

#### TC-READ-004 — частина слова інакше — позначено склад

- **Пріоритет:** P1
- **Тип:** e2e
- **Мова:** uk
- **Передумови:** завдання «МО-ЛО-КО»
- **Кроки:**
  1. Прочитати «молото».
- **Очікування:**
  - «МО» і «ЛО» зеленим, «КО» у бурштиновій рамці; «Майже вийшло! Початок звучить чудово, але замість «ТО» має бути «КО». Спробуй ще раз!» (голосом); слова «неправильно» немає.
- **Автоматизація:** `api/src/test/java/com/pulsarkids/api/core/ReadingTest.java`

#### TC-READ-005 — тиша — «не розчув», не помилка

- **Пріоритет:** P2
- **Тип:** e2e
- **Мова:** усі
- **Передумови:** як TC-READ-002
- **Кроки:**
  1. Натиснути «Читати» й мовчати 8 с.
- **Очікування:**
  - «Мікрофон тебе не розчув…»; підказка не відкривається, помилка не рахується.
- **Автоматизація:** немає

#### TC-READ-006 — підказка — лише початок

- **Пріоритет:** P2
- **Тип:** e2e
- **Мова:** uk
- **Передумови:** завдання «ЧЕРЕПАХА», дві спроби інакше
- **Кроки:**
  1. Подивитися на слово й послухати підказку.
- **Очікування:**
  - Підсвічено «ЧЕ-РЕ», голос: «Початок слова читається так: «ЧЕ-РЕ…». А далі прочитай сам!» — решту слова не читає.
- **Автоматизація:** немає

#### TC-READ-007 — сервер відмовляє без дозволу

- **Пріоритет:** P1
- **Тип:** api
- **Мова:** —
- **Передумови:** дитина без `mic:on`
- **Кроки:**
  1. POST /api/v1/speech/evaluate-reading з її сесією.
- **Очікування:**
  - 403 `mic_not_allowed`; запис не надсилається в Google.
- **Автоматизація:** немає

#### TC-READ-008 — 140 кроків, сім етапів

- **Пріоритет:** P2
- **Тип:** e2e
- **Мова:** uk, pl
- **Передумови:** кабінет → сходинка гри
- **Кроки:**
  1. Відкрити кроки 1, 21, 41, 61, 81, 101, 121.
- **Очікування:**
  - Букви → звуки → склади → слова з 2/3/4 складів → речення; на перших кроках етапу слів — через рисочку, з середини етапу — разом; вступ етапу.
- **Автоматизація:** `npm run check:content`

#### Історія змін

| Дата | Кейси | Що | Джерело |
|---|---|---|---|
| 2026-11-20 | TC-READ-001…008 | створено | `docs/new/game_spec_speech_architecture_v1_0.md` (після хвилі 3 — `docs/archive/<дата>/`) |
| 2026-11-21 | TC-READ-001 | змінено: «Поклич маму чи тата», дитячий текст без заборони | запит власника (скриншоти, `improvements/20`) |


## 📄 docs/test-cases/games/math_shop_money.md

### Магазин (`math:shop`)

Область: games
Код: `game/src/games/math/generators/shop.ts`, `game/src/components/templates/CashTrayLayout.tsx`
Опис: `docs/games/implemented/магазин/math_shop_money.md`

#### TC-SHOP-001 — гривні лише паперові купюри, копійки лише круглі монети

- **Пріоритет:** P1
- **Тип:** e2e
- **Мова:** усі
- **Передумови:** дитина, валюта — гривня; «Магазин» на кроці 11 (копійки)
- **Кроки:**
  1. Відкрити `/play/math/shop`.
  2. Подивитися на гаманець.
- **Очікування:**
  - Кожна гривня — прямокутна купюра (1, 2, 5 … 200), кожна копійка — кругла монета; круглих гривень немає.
  - Монети різного розміру й металу (1–2 мідні, 5–10 сталеві, 25–50 латунні), число на монеті велике.
- **Автоматизація:** немає

#### TC-SHOP-002 — один лоток без заголовків, гроші за номіналом

- **Пріоритет:** P2
- **Тип:** e2e
- **Мова:** усі
- **Передумови:** як у TC-SHOP-001
- **Кроки:**
  1. Відкрити завдання з копійками.
- **Очікування:**
  - Гаманець — одна область; написів «Купюри» і «Монети» немає.
  - Гроші йдуть від найбільших до найменших: спершу купюри, потім монети.
- **Автоматизація:** немає

#### TC-SHOP-003 — Smart Cash Bar: синя → зелена на риску → червона за нею

- **Пріоритет:** P1
- **Тип:** e2e
- **Мова:** uk
- **Передумови:** будь-яке завдання «поклади на тацю»
- **Кроки:**
  1. Без помилок покласти частину суми — під тацею лише покладені гроші, шкали немає.
  2. Покласти забагато (помилка) і ще раз забагато, щоб відкрилась підказка.
  3. Забрати зайве, покласти рівно.
- **Очікування:**
  - З підказкою під тацею одна шкала з рискою ціни, праворуч сума на таці у форматі «12 грн 50 коп».
  - Перебір: відрізок за рискою червоний, таця тремтить, голос «Це забагато! Забери трохи назад.».
  - Рівно: шкала зелена, звучить успіх.
- **Автоматизація:** немає

#### TC-SHOP-004 — підказка підсвічує саме той вид грошей, якого бракує

- **Пріоритет:** P2
- **Тип:** e2e
- **Мова:** uk
- **Передумови:** завдання з копійками, підказка відкрита (дві помилки)
- **Кроки:**
  1. Покласти гривні повністю, копійки — ні.
  2. Потім навпаки: копійки повністю, гривні — ні.
- **Очікування:**
  - У першому випадку пульсують золотим кільцем лише монети, у другому — лише купюри.
- **Автоматизація:** немає

#### TC-SHOP-005 — етап 6: дрібні копійки 1, 2, 5

- **Пріоритет:** P2
- **Тип:** unit
- **Мова:** усі
- **Передумови:** крок 51–60
- **Кроки:**
  1. Зіграти рівень.
- **Очікування:**
  - Є завдання на кшталт «3 гривні 08 копійок» (ціна з копійками, що не діляться на 5), зібрати їх можна лише з монетами 1, 2, 5.
  - Кількість копійок узгоджена з числом: «82 копійки», «31 копійка», «8 копійок» (pl: «2 grosze», «31 groszy»).
- **Автоматизація:** `npm run check:content` (гаманець може скласти ціну)

#### TC-SHOP-006 — етап 6: цілу гривню складають монети

- **Пріоритет:** P1
- **Тип:** e2e
- **Мова:** uk
- **Передумови:** крок 51–60
- **Кроки:**
  1. Отримати завдання з ціною в цілих гривнях («Сова коштує 28 гривень»).
  2. Спробувати скласти лише купюрами.
- **Очікування:**
  - Купюрами ціну не скласти (купюри 1 грн немає); потрібні монети 50 + 50 (або 25 × 4).
  - Перша підказка: «Копійка — це дрібна частина гривні. 100 копійок — це 1 гривня.»
- **Автоматизація:** `npm run check:content`

#### TC-SHOP-007 — після 60-го кроку гра йде далі

- **Пріоритет:** P1
- **Тип:** e2e
- **Мова:** uk
- **Передумови:** дитина пройшла крок 60
- **Кроки:**
  1. Відкрити «Магазин» знову.
- **Очікування:**
  - Гра не блокується й не повертає в каталог: рівень складається з завдань різних етапів.
- **Автоматизація:** немає

#### Історія змін

| Дата | Кейси | Що | Джерело |
|---|---|---|---|
| 2026-11-12 | TC-SHOP-001…007 | створено | `docs/archive/2026-11-12/1/PRD Update v4.1_ Game Shop, Flags Loop & Global Tap-to-Read.md` |


## 📄 docs/test-cases/games/observation_weather.md

### Погода (`observation:weather`)

Область: games
Код: `game/src/components/journal/JournalScreen.tsx`, `JournalOutcomeView.tsx`, `game/src/games/observation/weather/`
Опис: `docs/architecture/game-code-implementation/journal-games.md`

#### TC-WEATHER-001 — погоду записують один раз на день

- **Пріоритет:** P1
- **Тип:** e2e
- **Мова:** усі
- **Передумови:** ранок до 11:00, сьогоднішнього запису ще немає
- **Кроки:**
  1. «Додати спостереження» → пройти кроки → «Готово».
  2. Повернутися на головний екран гри.
- **Очікування:**
  - Замість кнопки «Додати» / «Змінити»: «Сьогоднішнє спостереження вже є!» і «Нове спостереження можна записати завтра вранці.»
  - Кнопки зміни сьогоднішнього запису немає; «Переглянути спостереження» працює.
- **Автоматизація:** немає

#### TC-WEATHER-002 — торкнутися частини запису — вона читається вголос

- **Пріоритет:** P1
- **Тип:** e2e
- **Мова:** усі
- **Передумови:** є хоча б один запис
- **Кроки:**
  1. «Переглянути спостереження» → відкрити день.
  2. Торкнутися рядка «Шапка» (або іншого).
  3. Торкнутися заголовка / нотатки.
- **Очікування:**
  - Голос читає лише цей рядок разом із поясненням («Шапка. Щоб не змерзли голова й вуха.»), мовою екрана.
  - Рядок під пальцем легко світлішає; новий дотик обриває попередню фразу.
  - Те саме — на екрані одразу після «Готово».
- **Автоматизація:** немає

#### Історія змін

| Дата | Кейси | Що | Джерело |
|---|---|---|---|
| 2026-11-13 | TC-WEATHER-001…002 | створено | `docs/archive/2026-11-13/1/` (скріншоти IMG_2445–2449) |


## 📄 docs/test-cases/parents/account-erasure.md

### Видалення акаунта

Область: parents (і адмінка)
Код: `api/…/service/AccountErasureService.java`, `core/Auth0Users.java`, `web/AdminErasureController.java`, `game/src/pages/admin/ErasureWizard.tsx`
Опис: `docs/architecture/account-erasure.md`

#### TC-ERASE-001 — майстер показує всі кроки та їхній стан

- **Пріоритет:** P1
- **Тип:** manual
- **Передумови:** адмінка (`ADMIN_KEY`); акаунт із підпискою в тестовому Stripe, входом через Auth0, адресою в «Аркуші: пошта» і листами в «Пошті».
- **Кроки:** «Акаунти» → 🗑️ у рядку акаунта.
- **Очікування:** сім кроків по порядку (підписки Stripe, клієнти Stripe, Auth0, журнал листів, аркуші, запрошення, акаунт). У кожного — де, що саме (id у Stripe з посиланням у панель, id Auth0, кількість рядків) і статус ⏳. Кнопка «Видалити акаунт» неактивна, доки решта не ✅ і не стоїть галочка «Розумію: видалене не повернути.».
- **Автоматизація:** `ApiTest.anAccountIsRemovedWithEverythingOfIts` (план і порядок кроків)

#### TC-ERASE-002 — «Видалити все по черзі» зупиняється на помилці й продовжує з неї

- **Пріоритет:** P1
- **Тип:** manual
- **Передумови:** як TC-ERASE-001; локально без `STRIPE_SECRET_KEY` (або Auth0 з помилкою).
- **Кроки:** галочка → «▶ Видалити все по черзі».
- **Очікування:** крок, що впав, ❌ з «Причина» (наприклад, `stripe_key_not_set`) і підказкою, як зробити вручну; кроки після нього не виконано; кнопка стає «▶ Продовжити з кроку «…»». Після виправлення (ключ є, або крок зроблено вручну в панелі → «🔄 Перевірити ще раз») продовження доходить до кінця.
- **Автоматизація:** `ApiTest.anAccountIsRemovedWithEverythingOfIts` (Auth0 спершу відповідає 429, повтор)

#### TC-ERASE-003 — один крок окремо

- **Пріоритет:** P2
- **Тип:** manual
- **Кроки:** у кроці «Аркуші» → «▶ Виконати лише цей крок».
- **Очікування:** лише цей крок ✅, адреси немає в «📩 Аркуші: пошта»; решта без змін.

#### TC-ERASE-004 — акаунт не видаляється, поки інші кроки не чисті, і видаляється примусово

- **Пріоритет:** P1
- **Тип:** manual
- **Кроки:** при ⏳ в іншому кроці натиснути «Видалити акаунт» (через API — `POST /api/admin/erasure { step: "account" }`); потім галочка «попри це» → «Видалити акаунт попри це».
- **Очікування:** перше — відмова `steps_left: <кроки>`, акаунт лишається; друге — акаунт видалено, рядок зник із таблиці, майстер перелічує кроки, які треба доробити вручну.
- **Автоматизація:** `ApiTest.anAccountIsRemovedWithEverythingOfIts`

#### TC-ERASE-005 — батьки видаляють акаунт самі

- **Пріоритет:** P1
- **Тип:** manual
- **Кроки:** кабінет → підвал → «Видалити акаунт» → у вікні поверх сторінки «Видалити акаунт?» спершу «Залишити акаунт» (вікно закривається, нічого не сталося), потім знову → «Так, видалити все».
- **Очікування (вікно):** підтвердження — модальне вікно, не рядок під підвалом; після «так» — вуаль із лоадером до відповіді.
- **Очікування:** підписку скасовано й клієнта Stripe видалено, користувача Auth0 немає (той самий вхід Google чи паролем знову створює новий акаунт з нуля), адреси немає в «Аркуші: пошта» і в «Пошті». Якщо Stripe недоступний — помилка, акаунт лишається (`billing_unreachable`).
- **Автоматизація:** `ApiTest.aParentDeletesTheirOwnAccountAndAChildCannot`; Stripe — TC-BILL-008


## 📄 docs/test-cases/parents/ad-click-attribution.md

### Реєстрація з реклами Meta зараховується рекламі

Область: parents
Код: `game/src/core/app/adClick.ts`, `game/src/pages/auth/Auth0Login.tsx`, `game/src/components/parent/AdConsentBar.tsx`, `scripts/auth0/actions/remember-ad-click.js` (ставить `scripts/auth0/emails.sh actions`), `api/…/web/StateController.java` (`/api/state/ad-consent`)
Специфікація: `docs/specs/features/ad-click-attribution.feature`

Автоматично: `node --test scripts/auth0/actions/remember-ad-click.test.mjs` (що Auth0 зберігає, віддає й стирає). Решта — тут, вручну: у тестах гри Auth0 вимкнено.

Як дивитися: Meta Events Manager → піксель → «Перевірити події» (Test events) або «Огляд» → `CompleteRegistration`, джерело «Сервер», параметр `fbc`; Auth0 Dashboard → User Management → Users → користувач → `app_metadata.fbc`.

#### TC-ADC-001 — клік іде в Auth0

- **Пріоритет:** P1
- **Тип:** manual
- **Передумови:** продакшн або dev з Auth0; нова пошта
- **Кроки:** відкрити `/parents/parent-login?signup=1&fbclid=IwAR3xTest12345`; на формі Auth0 подивитися адресу.
- **Очікування:** у адресі `/authorize` є `ext-fbc=fb.1.<13 цифр>.IwAR3xTest12345`. Після реєстрації в Auth0 у користувача `app_metadata.fbc` з тим самим значенням.

#### TC-ADC-002 — Україна: пошту підтверджено в іншому браузері

- **Пріоритет:** P1
- **Тип:** manual
- **Передумови:** продакшн; телефон в Україні; реклама або посилання з `fbclid`, відкрите в застосунку Facebook
- **Кроки:**
  1. У вбудованому браузері Facebook зареєструватися поштою.
  2. Відкрити лист «Підтвердіть пошту» в поштовому застосунку — сторінка відкриється в Safari/Chrome.
  3. Увійти там (кабінет відкривається).
- **Очікування:** смуги згоди немає; у Events Manager за кілька хвилин — `CompleteRegistration` з сервера з `fbc`; у звіті кампанії — лід (до кількох годин).

#### TC-ADC-003 — Польща: лише після згоди

- **Пріоритет:** P1
- **Тип:** manual
- **Передумови:** як TC-ADC-002, але з Польщі (або VPN PL)
- **Кроки:** 1–3 як у TC-ADC-002; потім «Дозволити» на смузі внизу кабінету. Окремо інший акаунт — «Ні».
- **Очікування:** до «Дозволити» в Meta нічого; після — `CompleteRegistration` з `fbc`. На «Ні» — нічого, смуга більше не з'являється на цьому пристрої.

#### TC-ADC-004 — без реклами і з відмовою

- **Пріоритет:** P2
- **Тип:** manual
- **Кроки:** а) реєстрація без `fbclid`; б) на сайті в «Налаштуваннях cookie» вимкнути рекламні, потім реєстрація з `fbclid`.
- **Очікування:** в обох випадках в адресі Auth0 немає `ext-fbc`, в акаунті немає `app_metadata.fbc`.

#### TC-ADC-005 — клік старший за тиждень

- **Пріоритет:** P3
- **Тип:** manual
- **Передумови:** в Auth0 у тестового користувача вручну `app_metadata.fbc` = `fb.1.<час 8 днів тому в мс>.IwAR3xTest12345`
- **Кроки:** увійти цим користувачем.
- **Очікування:** `app_metadata.fbc` зник; у кабінеті смуги згоди немає; у Meta нічого.


## 📄 docs/test-cases/parents/billing.md

### Оплата підписки (Stripe, тестовий режим)

Область: parents
Код: `game/src/components/paywall/CheckoutStep.tsx`, `game/src/pages/parent/SubscriptionPage.tsx`, `api/…/web/CheckoutController.java`, `api/…/web/StripeWebhookController.java`, `api/…/service/billing/subscription/`, `api/…/service/billing/consent/ConsentService.java`, `api/…/mail/service/BillingLetterSender.java`
Опис: `docs/architecture/api-code-implementation/billing.md`

Перевіряються в режимі 🧪 Тестовий (адмінка → «Налаштування» → «💳 Білінг»). Тестові картки: `4242 4242 4242 4242` (успіх), `4000 0025 0000 3155` (3-D Secure), `4000 0000 0000 9995` (відмова), `4000 0000 0000 0341` (додається, але кожне списання відхиляється — для невдалого поновлення). Для подій «майбутнього» (кінець тріалу, поновлення) — Stripe Dashboard → Billing → Subscriptions → підписка → **Test clock** або `stripe trigger`.

#### TC-BILL-001 — без згоди замовити не можна, зі згодою оплата проходить

- **Пріоритет:** P1
- **Тип:** manual
- **Мова:** усі
- **Передумови:** новий акаунт; сайт → «Ціни» → Family, рік, 2 дітей → «Розпочати пригоду»; вхід
- **Кроки:**
  1. На сторінці оплати ввести картку `4242…` і адресу.
  2. Подивитися на кнопку.
  3. Відкрити посилання «Умови користування» й «Політику приватності» в тексті згоди.
  4. Поставити галочку → «Замовляю з обов'язком оплати».
- **Очікування:**
  - Крок 2: кнопка неактивна, її назва — «Замовляю з обов'язком оплати» (en: «Order with obligation to pay», pl: «Zamawiam z obowiązkiem zapłaty»).
  - Крок 3: відкриваються сторінки сайту мовою кабінету, у новій вкладці.
  - Крок 4: «Пригоду розпочато», у кабінеті план Family, тріал до дати. У Stripe → підписка → Metadata: `terms_version` (дата Умов) і `terms_accepted_at`.
- **Автоматизація:** `ApiTest` (адреса згоди: лише батьки, вимикається з оплатою); шлях зі Stripe — немає

#### TC-BILL-002 — оплата з 3-D Secure

- **Пріоритет:** P1
- **Тип:** manual
- **Передумови:** як TC-BILL-001
- **Кроки:**
  1. Картка `4000 0025 0000 3155`, галочка, кнопка.
  2. У вікні банку — «Complete».
- **Очікування:** вікно 3-D Secure, після підтвердження — «Пригоду розпочато»; згода записана (як у TC-BILL-001).
- **Автоматизація:** немає

#### TC-BILL-003 — відмова картки на першій оплаті не дає листа

- **Пріоритет:** P2
- **Тип:** manual
- **Кроки:** картка `4000 0000 0000 9995`, галочка, кнопка.
- **Очікування:** помилка Stripe під формою, план не змінився; листа про невдалу оплату немає (адмінка → «Пошта»).
- **Автоматизація:** немає (листи про оплату шле Stripe)

#### TC-BILL-004 — нагадування про кінець тріалу

- **Пріоритет:** P1
- **Тип:** manual
- **Передумови:** підписка в тріалі (TC-BILL-001), Test clock
- **Кроки:** перевірити в Stripe Dashboard → клієнт → Emails після початку тріалу.
- **Очікування:** нагадування Stripe про кінець тріалу (Stripe шле за 7 днів, тож при 7-денному тріалі — одразу) мовою клієнта; для української — англійською.
- **Автоматизація:** немає (нагадування про тріал шле Stripe)

#### TC-BILL-005 — невдале поновлення: лист і «Оновити картку»

- **Пріоритет:** P1
- **Тип:** manual
- **Передумови:** підписка, картка `4000 0000 0000 0341` основна, Test clock
- **Кроки:**
  1. Перевести годинник за дату поновлення.
  2. Відкрити кабінет → «Підписка».
  3. «Оновити картку» → `4242…`.
- **Очікування:**
  - Крок 1: підписка `past_due`; Stripe шле лист про невдалу оплату з посиланням на свою сторінку оновлення картки (у пісочниці — у Dashboard → клієнт → Emails). Family працює.
  - Крок 2: червоне попередження й кнопка «Оновити картку».
  - Крок 3: нова картка — основна, рахунок оплачено одразу, попередження зникло, Stripe надіслав квитанцію.
- **Автоматизація:** немає (листи шле Stripe)

#### TC-BILL-006 — повернення коштів і спір

- **Пріоритет:** P2
- **Тип:** manual
- **Кроки:**
  1. Stripe → Payments → оплачений платіж → Refund.
  2. Платіж карткою `4000 0000 0000 0259` (спір створюється сам).
- **Очікування:** родина отримує квитанцію Stripe про повернення; спір видно в Dashboard → Disputes і в сповіщеннях Stripe власнику. Наш сервер листів не шле.
- **Автоматизація:** немає (листи шле Stripe)

#### TC-BILL-007 — засновник лишається безкоштовним, нова родина — за правилами

- **Пріоритет:** P1
- **Тип:** manual
- **Передумови:** локально (`./scripts/dev-billing.sh`), в базі вже є акаунт А; платний режим ще ні разу не вмикали
- **Кроки:**
  1. Адмінка → «💳 Білінг» → 🧪 Тестовий → Зберегти.
  2. Увійти акаунтом А.
  3. Увійти новою адресою Б, вийти й увійти ще раз.
- **Очікування:**
  - Крок 2: «Підписка» — 🌟 «З нами від початку», Family безкоштовно, пейвол не з'являється; у Stripe клієнт А має підписку Family з купоном `FOUNDER_100_FOREVER`. В адмінці «Акаунти» в А — «🌟 засновник».
  - Крок 3: Б при другому вході мусить вибрати план; Безкоштовний — підписка на 0 у Stripe, 1 дитина, денний ліміт.
- **Автоматизація:** `founders.feature` (@stripe); `ApiTest.aFounderHasFamilyForNothingInStripe`, `ApiTest.payingBasicIsAStripeSubscriptionOfNothingAndHoldsThePlansRules`

#### TC-BILL-008 — видалення акаунта скасовує підписку

- **Пріоритет:** P1
- **Тип:** manual
- **Передумови:** акаунт із підпискою Family (TC-BILL-001)
- **Кроки:** кабінет → підвал → «Видалити акаунт» → підтвердити.
- **Очікування:** акаунт видалено; у Stripe Dashboard підписка «Canceled» одразу (не наприкінці періоду), клієнта Stripe видалено. Якщо Stripe недоступний — помилка, акаунт лишається. Решта кроків — `account-erasure.md`.
- **Автоматизація:** немає (потрібен Stripe)

#### TC-BILL-009 — рядки планів: короткі рішення, однаково в грі й на сайті

- **Пріоритет:** P2
- **Тип:** manual
- **Передумови:** платний режим увімкнено; каталог Stripe із рядками з `billing.md` «Як писати рядки «що входить»».
- **Кроки:**
  1. Кабінет батьків без плану → «Додати дитину» → «Обрати план».
  2. На сайті відкрити «Ціни» (вікно) і `/uk/pricing/`.
- **Очікування:**
  - Над перемикачем «За рік / Щомісяця» немає блоку «Знайомо?» — ні у вікні оплати, ні на сайті; у вікні «Спершу оберіть план» — лише два плани й кнопка.
  - Кожен рядок — жирна назва (Baloo 2) і, де є, одне коротке пояснення дрібніше під нею; заголовки «Що входить» / «Усе з «Безкоштовний», а також:» — дрібні великі літери кольору акценту.
  - У Family немає рядків, що вже є в Безкоштовному; біля «3 дитини в пакеті» — ціна наступної дитини.
  - Розділи гри названо справжні (математика, мова, логіка, географія…).
  - Гра й сайт показують однакові рядки однаковим стилем.
- **Автоматизація:** `website/tests/site.test.ts` (немає блоку турбот над планами; рядки Stripe — заголовок і пояснення), `packages/plans/tests/plans.test.ts` (`featureParts`)


#### TC-BILL-010 — ціни й валюта за геолокацією, а не за мовою

- **Пріоритет:** P1
- **Тип:** manual
- **Мова:** усі
- **Передумови:** платний режим увімкнено; відвідувач з України (адреса, яку DB-IP знає як UA); акаунт без плану
- **Кроки:**
  1. Кабінет → відкрити пейвол (плани). Запам'ятати ціни й валюту.
  2. Кабінет → «Мови» → змінити мову кабінету на Polish, потім на English; щоразу відкрити пейвол знову.
  3. Те саме на сайті: «Ціни» на `/`, `/pl/`, `/uk/`.
- **Очікування:**
  - Кроки 1–3: скрізь ті самі ціни у гривнях (регіон UA); змінюються лише слова й формат числа, не сума й не валюта.
  - Країна невідома (локальна розробка): ціни регіону `fallback` (зараз US, долари) будь-якою мовою.
- **Автоматизація:** `packages/plans/tests/plans.test.ts` (`firstView` / `visitorRegion`), `website/tests/site.test.ts`

#### TC-BILL-011 — сторінка підписки: картка плану з дією в куті, повідомлення під назвою, без «Що входить»

- **Пріоритет:** P1
- **Тип:** manual
- **Мова:** усі
- **Передумови:** платний режим увімкнено; акаунт на Family (тріал) з 3 місцями й одним профілем дитини, дві картки
- **Кроки:**
  1. Кабінет → «Акаунт» → «Керувати підпискою».
  2. Подивитися на заголовок сторінки і на картку поточного плану.
  3. Натиснути «Змінити план»; закрити вікно ✕, потім Escape, потім тапом повз нього; відкрити адресу `/parents/parent/subscription/plan`.
  4. Подивитися на секцію «Діти в плані».
- **Очікування:**
  - Крок 2: біля «Керування підпискою» — намальована картка (не емодзі 💳). У картці плану: намальований значок плану (медаль, не ракета), «Поточна підписка», «Сімейний» і стан «Пробний період» на одному рядку; кнопка «Змінити план» — у куті картки (на телефоні — під назвою на всю ширину). Факти — лише налаштування плану: діти, ціна за період, додаткові діти; дати й знижки — списком повідомлень під фактами (TC-BILL-041). Блоку «Що входить у план» немає. Окремої секції «План» нижче немає.
  - Крок 3: відкривається той самий пейвол, що й з кабінету (заголовок «Змінити план»); закривається кожним способом; стара адреса відкриває те саме вікно.
  - Крок 4: три місця: в одному ім'я дитини, два — пунктиром «Вільне місце»; «Зайнято 1 з 3 дитини»; «Кожне додаткове місце: +…»; кнопка «＋ Додати місце»; кнопки «Прибрати місце» немає (зайняте місце прибирається дотиком до нього).
- **Автоматизація:** немає

#### TC-BILL-012 — щотижневий лист лише на Family

- **Пріоритет:** P1
- **Тип:** manual
- **Передумови:** платний режим увімкнено; акаунт на Basic з дитиною, що грала цього тижня
- **Кроки:**
  1. «Налаштування акаунта» → «Розсилка».
  2. Дочекатися п'ятниці 18:30 за часом батьків (або адмінка → «Пошта» → черга).
- **Очікування:**
  - Крок 1: біля «Щотижневий звіт» — 🔒 «Щотижневий лист про прогрес дітей входить у план «Сімейний».»
  - Крок 2: листа немає. Після переходу на Family наступної п'ятниці лист приходить і розповідає лише про свій тиждень.
- **Автоматизація:** `ApiTest.payingBasicIsAStripeSubscriptionOfNothingAndHoldsThePlansRules` (пісочниця Stripe)

#### TC-BILL-013 — посилання з кодом «безкоштовно назавжди»: реєстрація → подарунок одразу

- **Пріоритет:** P1
- **Тип:** manual
- **Передумови:** платний режим увімкнено (🧪 тестовий); невикористаний код `FREE-…` купона `FREE_100_FOREVER`
- **Кроки:**
  1. У приватному вікні відкрити `https://pulsarkids.com/parents/parent-login?offer=FREE-XXXXXX` (або сайт з `?offer=…` → «Увійти»).
  2. Зареєструватися через Auth0 новою адресою.
  3. Адмінка → «Акаунти» → знайти адресу, розгорнути рядок.
  4. Зареєструвати іншу адресу з тим самим посиланням.
- **Очікування:**
  - Крок 2: після входу одразу вікно «Подарунок»: Family без оплати й без картки; у кабінеті план Family.
  - Крок 3: під адресою 🎟️ `FREE-XXXXXX`; у розгорнутому рядку в картці «План» рядок «Офер — FREE-XXXXXX», у картці «Акаунт» кнопки «Відкрити в Auth0» (сторінка цього користувача) і «Відкрити в Stripe» — клієнт з підпискою Family (active), знижка 100 % назавжди, рахунок на 0. У Stripe в коду `times_redeemed = 1`, код неактивний.
  - Крок 4: «На жаль, ваш оффер не є активний», відкривається звичайна оплата без знижки (Stripe: код використано).
- **Автоматизація:** `ApiTest.aCodeFreeForEverIsRedeemedAndCountedByStripeAndTheCodesAFamilyCameWithAreOnItsCustomer` (пісочниця Stripe)

#### TC-BILL-014 — скасування: причина → що зміниться → знижка → діти → «Видалити назавжди?» → діє до кінця періоду, потім без плану

- **Пріоритет:** P1
- **Тип:** manual (сервер — `subscription-cancel.feature`, @api @stripe)
- **Мова:** усі
- **Передумови:** пісочниця Stripe; Family помісячно, оплачений місяць (не тріал), 2 профілі дітей (Оля, Тарас) з прогресом; знижку на цій підписці ще не брали
- **Кроки:**
  1. Сторінка підписки → внизу «Скасувати підписку».
  2. Не вибравши причини, подивитися на «Далі»; вибрати «Інша причина», написати кілька слів → «Далі».
  3. Прочитати крок «що зміниться» → «Так, скасувати».
  4. На кроці знижки натиснути «Ні, дякую — скасувати підписку».
  5. У вікні про дітей натиснути «Назад», потім знову «Ні, дякую — скасувати підписку» → «Так, скасувати й видалити»; у «Видалити назавжди?» спершу «Назад», потім знову → «Так, видалити назавжди».
  6. Подивитися на сторінку підписки й картку плану в кабінеті; відкрити підписку в Stripe Dashboard пісочниці.
  7. У Stripe Dashboard скасувати підписку одразу («Cancel immediately») — так настає кінець періоду; оновити кабінет.
- **Очікування:**
  - Крок 1: вікно відкривається вузьким, з заголовком «Скасування «Сімейний»».
  - Крок 2: «Далі» неактивна без причини; для «Інша причина» з'являється поле для тексту.
  - Крок 3: першим — блок з пісочним годинником: «План «Сімейний» діє до {дата} — потім акаунт залишиться без плану», «До {дата} усе працює як зараз, а списань більше не буде». Нижче — плитки всього, що давав «Сімейний».
  - Крок 4: «−30%», ціна закреслена й нова; після відмови підписку ще **не** скасовано — поверх кроків відкривається «Профілі всіх дітей буде видалено»: «{дата} буде видалено: Оля, Тарас…».
  - Крок 5: «Назад» повертає на крок назад, підписка чинна. «Видалити назавжди?»: «Ви дійсно хочете видалити: Оля, Тарас? {дата} усі дані й прогрес гри буде втрачено назавжди…». «Так, видалити назавжди» — спінер на кнопці, потім «Скасування заплановано» з датою.
  - Крок 6: план **червоний**, стан «Очікує скасування», під назвою — «План «Сімейний» діє до {дата}. Тоді підписку буде скасовано, а профілі дітей і їхній прогрес видалено», факт «Діє до {дата}»; у куті — «Відновити підписку»; діти на місці й грають. У Stripe — `cancel_at_period_end`, причина «Other» з коментарем, у metadata `after_cancel: none`; кредитної ноти й повернення немає.
  - Крок 7: план — «Без плану», вибір плану, як після реєстрації; дітей у кабінеті й в адмінці немає; дитина з нікнеймом Олі увійти не може.
- **Автоматизація:** `docs/specs/features/subscription-cancel.feature` («Родина скасовує Family і каже чому», «До кінця періоду діти лишаються, після — їх немає»)

#### TC-BILL-015 — знижка, щоб залишитися: −30 % і на місяць, і на рік, лише раз

- **Пріоритет:** P1
- **Тип:** manual (сервер — `subscription-cancel.feature`)
- **Мова:** усі
- **Передумови:** Family помісячно; потім — те саме з річною оплатою
- **Кроки:**
  1. «Скасувати підписку» → причина → «Так, скасувати» → «Залишитися зі знижкою −30%».
  2. Ще раз «Скасувати підписку» → причина → «Так, скасувати».
  3. Повторити з річною підпискою.
- **Очікування:**
  - Крок 1: спінер на кнопці, потім «Знижку застосовано 🎉 Наступний місяць «Сімейний» коштуватиме на 30% менше»; у Stripe на підписці купон `RETENTION_30_ONCE` (once), план лишається Family.
  - Крок 2: кроку знижки вже немає — одразу скасування.
  - Крок 3: «−30%» і «наступний рік»; купон `RETENTION_30_ONCE`.
- **Автоматизація:** `subscription-cancel.feature` («Родина бере знижку й залишається», обидва приклади)

#### TC-BILL-016 — скасування підписки (єдиний шлях на Безкоштовний): «кого видалити» → «Видалити назавжди?», Безкоштовний з кінця періоду

- **Пріоритет:** P1
- **Тип:** manual (сервер — `subscription-cancel.feature`, «Родина скасовує Family і вибирає, хто лишається»)
- **Мова:** усі
- **Передумови:** Family з 3 профілями дітей
- **Кроки:**
  1. Сторінка підписки → внизу «Скасувати підписку».
  2. Причина → «Далі» → «Так, скасувати» → (якщо є знижка) «Ні, дякую — скасувати підписку».
  3. У вікні про дітей позначити одну дитину, потім другу → «Видалити й перейти на «Безкоштовний»» → у «Видалити назавжди?» — «Так, видалити назавжди».
  4. Подивитися на картку плану; потім у Stripe Dashboard скасувати підписку одразу й оновити кабінет.
  5. Повторити з Family з одною дитиною.
- **Очікування:**
  - Крок 1: вікно «Чому ви вирішили скасувати?». ✕ і Escape закривають вікно на будь-якому кроці, крім часу, поки йде запит.
  - Крок 2: «що зміниться» — «План «Сімейний» діє до {дата} — потім почнеться план «Безкоштовний»» і плитки того, чого немає в Безкоштовному; вибору дітей тут немає. Після останньої відповіді — вікно «У плані «Безкоштовний» — 1 дитина».
  - Крок 3: з одною позначеною дитиною кнопка неактивна; з двома — активна; «Видалити назавжди?» називає саме двох позначених і дату; спінер на «Так, видалити назавжди», потім «Скасування заплановано».
  - Крок 4: до кінця — план червоний, «Очікує скасування», під назвою — «…потім — план «Безкоштовний». Тоді буде видалено: {імена}», усі три дитини на місці. Після кінця — план «Безкоштовний», лишилась одна дитина; дві інші стерті (і в адмінці теж).
  - Крок 5: вікон про дітей немає — скасування записується одразу після останньої відповіді.
- **Автоматизація:** немає (вікна); сервер — `subscription-cancel.feature`

#### TC-BILL-017 — «Відновити підписку»: там, де «Змінити план», з підтвердженням і вуаллю

- **Пріоритет:** P1
- **Тип:** manual (сервер — `subscription-cancel.feature`, «Родина відновлює підписку, що очікує скасування»)
- **Мова:** усі
- **Передумови:** Family з двома дітьми, скасована за TC-BILL-014 (кроки 1–5) — очікує скасування
- **Кроки:**
  1. Сторінка підписки → «Відновити підписку» в куті картки плану → «Не зараз»; знову → «Так, відновити».
  2. У Stripe Dashboard подивитися підписку.
- **Очікування:**
  - До відновлення: план червоний, стан «Очікує скасування», під назвою — до якої дати діє й що далі, факт «Діє до».
  - Вікно питає «Відновити «Сімейний»?»: «…не закінчиться {дата}… Жодну дитину не буде видалено»; «Не зараз» нічого не робить. «Так» — вуаль, потім під назвою «✓ «Сімейний» знову діє», кнопка стає «Змінити план», діти на місці.
  - Крок 2: `cancel_at_period_end` знято, у metadata немає `after_cancel` і `remove_children`.
- **Автоматизація:** `subscription-cancel.feature` (сервер)

#### TC-BILL-018 — картки: основну не видаляють; «Зробити основною» і видалення — з вуаллю й вікном

- **Пріоритет:** P1
- **Тип:** manual
- **Мова:** усі
- **Передумови:** Family, дві картки (`4242…` основна, `4000 0566 5566 5556` друга)
- **Кроки:**
  1. Подивитися на рядки карток.
  2. На другій — «Зробити основною».
  3. На тій, що тепер не основна, — «Видалити» → «Залишити»; знову «Видалити» → «Так, видалити».
- **Очікування:**
  - Крок 1: в основної — мітка «Основна» і жодних кнопок; у другої — «Зробити основною» і «Видалити».
  - Крок 2: вуаль із Сонячною системою, доки Stripe не відповість; під назвою плану — «✓ Тепер підписку оплачує Visa •••• …».
  - Крок 3: вікно «Видалити картку?» показує саму картку й каже, що підписку далі оплачуватиме основна; після «так» — вуаль, картка зникає, під назвою — «✓ Картку … видалено».
- **Автоматизація:** немає

#### TC-BILL-019 — план у кабінеті: ціна, наступна оплата, додаткові діти

- **Пріоритет:** P1
- **Тип:** manual
- **Мова:** усі
- **Передумови:** Family річний, 4 місця (одне додаткове)
- **Кроки:**
  1. Кабінет → секція «Акаунт».
- **Очікування:**
  - Картка плану: значок-медаль, «Сімейний»; стан плану («Пробний період», «Очікує скасування»…) — у правому куті картки; факти, кожен не довше двох цілих рядків: «Діти — 4 дитини», «Ціна» — «… zł» / «на рік» (сума з додатковою дитиною), «Додаткові діти» — «1 × … zł» / «на рік»; під фактами — список повідомлень (TC-BILL-041); кнопка «Керувати підпискою». Ніякого рожевого рядка поверх.
- **Автоматизація:** немає

#### TC-BILL-020 — оплата з посилання: без «До планів», у замовленні — що обрано; «готово» — маленьке вікно

- **Пріоритет:** P1
- **Тип:** manual
- **Мова:** усі
- **Передумови:** без акаунта; сторінка цін сайту
- **Кроки:**
  1. Ціни → Family, 3 дитини, рік → «Розпочати пригоду».
  2. Зареєструватися, підтвердити пошту.
  3. Подивитися на вікно оплати; оплатити тестовою карткою.
- **Очікування:**
  - Крок 1: відкривається форма **реєстрації** Auth0 (не входу) мовою сторінки цін.
  - Крок 3: заголовок «Оформлення підписки», кнопки «До планів» немає. Праворуч у «Ваше замовлення» — значок, «Сімейний», «Річний план · 3 дитини» і список «що входить» з ✓. Після оплати — маленьке вікно без рядка заголовка: значок, «Пригоду розпочато!», текст, «Продовжити».
- **Автоматизація:** немає

#### TC-BILL-021 — рік економить не більше 20 %

- **Пріоритет:** P2
- **Тип:** unit + manual
- **Мова:** усі
- **Кроки:**
  1. Ціни на сайті й у кабінеті для UA, PL, EU, US, CA: перемикач «За рік».
- **Очікування:**
  - Позначка «−20%» (US, CA — «−19%»), ціни круглі: 949 ₴, 239,99 zł, 95,99 €, $86.99, CA$86.99 за рік.
- **Автоматизація:** `website/tests/site.test.ts` («the page of prices…»: рік ≤ 20 % у кожному регіоні фікстури)

#### TC-BILL-022 — кожне очікування бекенду показує лоадер

- **Пріоритет:** P1
- **Тип:** manual
- **Мова:** усі
- **Кроки:**
  1. У кабінеті й на сторінці підписки по черзі: «Зберегти» налаштування, «Заправити», нова дитина, видалення дитини дотиком до її місця, «Зробити основною», видалити картку, скасування, знижка, видалення акаунта (на тестовому акаунті). Сповільнити мережу в DevTools (Slow 3G).
- **Очікування:**
  - Після кожної дії, доки сервер не відповість, нічого не натискається й Escape не закриває вікно. Дія кнопкою у вікні (нова дитина, скасування, знижка, «Додати» й «Підтвердити й сплатити» для дітей, оплата, адреса, картка) — спінер на самій кнопці, вікно не затемнюється (власник, 2026-11-26). Решта — вуаль із Сонячною системою на всю сторінку. Вікно, що вже показує свій лоадер (видалення дитини), не отримує другого. Нічого «голого» на кшталт «Зачекайте…» без лоадера.
  - Фонове (автозбереження гри, аналітика) вуаль не показує.
- **Автоматизація:** немає

#### TC-BILL-023 — оплата: замовлення праворуч, справжня дата першого списання, без поля промокоду
- **Пріоритет:** P1
- **Тип:** manual
- **Мова:** усі
- **Передумови:** пісочниця Stripe; Безкоштовний, без коду в посиланні
- **Кроки:**
  1. «Змінити план» → «Сімейний», річний → оплата.
  2. Подивитися праву колонку; на телефоні (390 px) — порядок блоків.
  3. Відкрити оплату за посиланням з кодом (`?promo=…` партнера).
- **Очікування:**
  - Крок 2: праворуч — «Ваше замовлення» (план, рядки, «7 днів безкоштовно»), під ним — згода одним коротким реченням, «Замовляю з обов’язком оплати» і примітка про автопоновлення. Ліворуч — лише картка й адреса. Блоку «Наступне списання» немає; «До сплати сьогодні 0,00» у тріалі немає; примітка тріалу каже справжню дату: «Перше списання — 2 грудня 2026 р.; …». Поля «Промокод» немає. На телефоні: замовлення → картка й адреса → згода й кнопка.
  - Крок 3: у замовленні — рядок знижки й «Промокод КОД ✓», нічого не треба вводити.
  - Українською «3 дитини в пакеті»: цифра «3» не схожа на «з».
  - Тріал зі знижкою на старт (річний, −35 %): рядок знижки «Перший рік −35 %» (не «Перший місяць») зі справжньою сумою, наприклад «−70,00 zł», а не «−0,00»; під рядками — «До сплати 3 грудня 2026 р.» і сума першого списання (199,99 − 70,00 = 129,99 zł), та сама, що на картці плану.

#### TC-BILL-023a — кількість дітей у картках планів
- **Пріоритет:** P2
- **Тип:** manual
- **Мова:** усі
- **Передумови:** Безкоштовний; вікно «Змінити план»
- **Кроки:**
  1. Подивитися обидві картки.
  2. На «Сімейному» змінити «Скільки дітей» на 4.
- **Очікування:**
  - Крок 1: на «Безкоштовному» останній пункт списку «Що входить» — «✓ У плані — 1 дитина»; на «Сімейному» перший пункт списку — «+ У плані — 3 дитини», тим самим шрифтом і зі значком, як інші пункти.
  - Крок 2: «У плані — 4 дитини», і окремо ціна додаткової дитини.

#### TC-BILL-024 — після «Замовляю» одразу «Пригоду розпочато»
- **Пріоритет:** P1
- **Тип:** manual
- **Мова:** усі
- **Передумови:** пісочниця Stripe, картка `4242 4242 4242 4242`
- **Кроки:**
  1. Заповнити оплату, поставити згоду, натиснути «Замовляю з обов’язком оплати».
- **Очікування:**
  - На кнопці крутиться спінер (кнопка не бліде, вікно не затемнюється); щойно Stripe відповів — маленьке вікно «Пригоду розпочато!» з датою кінця тріалу («…до 2 грудня 2026 р. Підтвердження…» — одна крапка після «р.»). Порожньої форми оплати між ними не видно.
  - Після «Продовжити» сторінка підписки показує «Сімейний» (план підтягується у фоні).

#### TC-BILL-025 — картки лишаються на Безкоштовному; повернення на Family пропонує їх
- **Пріоритет:** P1
- **Тип:** manual
- **Мова:** усі
- **Передумови:** Family з карткою 4242
- **Кроки:**
  1. Скасувати підписку до кінця (перейти на Безкоштовний).
  2. Подивитися «Спосіб оплати» на сторінці підписки; видалити картку.
  3. Знову Family → оплата (з карткою і без неї).
- **Очікування:**
  - Крок 2: картки на місці; на Безкоштовному «Видалити» є і в основної, і в останньої картки — після вікна підтвердження картку видалено.
  - Крок 3: якщо картка є — поле Stripe пропонує її (вибрати або «нова картка»), видалити її там не можна; якщо карток немає — треба ввести нову.

#### TC-BILL-026 — платіжна адреса: видно й можна змінити
- **Пріоритет:** P2
- **Тип:** manual
- **Мова:** усі
- **Передумови:** Family, оплачена з адресою
- **Кроки:**
  1. Сторінка підписки → «Платіжна адреса».
  2. «Змінити адресу» → змінити місто → «Зберегти адресу».
  3. Подивитися клієнта і картку в Stripe Dashboard пісочниці.
- **Очікування:**
  - Крок 1: адреса, як на конверті (ім'я, вулиця, індекс і місто, країна мовою сторінки).
  - Крок 2: поле адреси Stripe заповнене наявною; на кнопці — спінер; потім «✓ Адресу збережено» під назвою плану, нова адреса на сторінці.
  - Крок 3: адресу змінено і в клієнта, і в billing details картки.

#### TC-BILL-027 — рахунки завжди видно
- **Пріоритет:** P2
- **Тип:** manual
- **Мова:** усі
- **Передумови:** Family у тріалі (рахунків ще немає); потім — після першого списання
- **Кроки:**
  1. Сторінка підписки → «Рахунки».
- **Очікування:**
  - У тріалі: розділ є, «Рахунків ще немає. Перший з’явиться тут після першого списання.»
  - Після списання: рахунок з номером, датою, сумою, статусом, «Відкрити» і PDF.

#### TC-BILL-028 — місця дітей — кнопки
- **Пріоритет:** P1
- **Тип:** manual
- **Мова:** усі
- **Передумови:** Family з 3 місцями, 1 профіль
- **Кроки:**
  1. Навести мишку на вільне місце, потім натиснути його.
  2. Створити профіль.
  3. Натиснути зайняте місце → «Так, видалити».
- **Очікування:**
  - Крок 1: місце легко піднімається при наведенні; відкривається те саме вікно «Нова дитина», що й у кабінеті.
  - Крок 2: на «Створити профіль» — спінер у кнопці, без вуалі поверх вікна; нова дитина займає місце.
  - Крок 3: вікно «Видалити профіль «…»?»; спінер на кнопці; профіль видалено, місце лишилось вільним, під назвою плану — «Профіль «…» видалено».

#### TC-BILL-029 — «Змінити план» для Family: без −30 % на старт, вікно не розтягується при відкритті
- **Пріоритет:** P2
- **Тип:** manual
- **Мова:** усі
- **Передумови:** Family, річна оплата
- **Кроки:**
  1. «Змінити план» — дивитися на вікно, поки воно відкривається.
  2. Перемкнути на «Щомісяця».
- **Очікування:**
  - Крок 1: вікно з'являється одразу свого розміру, без анімації висоти. Картка Безкоштовного не вибирається (TC-PLAN-018).
  - Крок 2: ціна щомісячного плану — звичайна, без «−30 %» і «перший місяць».
  - Під час акції: у Family — те, що власник задав у вітрині «З платним планом» (за замовчуванням Classic, без стрічки, без знижок) (TC-BILL-042).

#### TC-BILL-030 — кнопки адмінки й пейвола відповідають на мишку; немає пробної гри в налаштуваннях
- **Пріоритет:** P3
- **Тип:** manual
- **Мова:** uk (адмінка), усі (пейвол)
- **Кроки:**
  1. Навести мишку на кнопки адмінки, вікна планів, оплати, сторінки підписки.
  2. Відкрити `/admin/settings`.
- **Очікування:**
  - Крок 1: кожна активна кнопка трохи піднімається при наведенні (✕ повертається), стискається при натисканні; на телефоні після дотику нічого не «залипає».
  - Крок 2: лише «Білінг» і «Stripe»; розділів «Пробна гра», «Голос пробної гри», «Перевірити наголоси» немає.

#### TC-BILL-032 — відмова від договору протягом 14 днів: кнопка внизу кабінету, вікно, повернення, лист, акаунт стерто

- **Пріоритет:** P1
- **Тип:** manual (сервер — `subscription-withdrawal.feature`, @api @stripe)
- **Мова:** усі
- **Передумови:** пісочниця Stripe; Family, оплачена тестовою карткою `4242…` сьогодні (не тріал), 2 дитини; шаблони `withdrawal-*` опубліковані в Resend
- **Кроки:**
  1. Унизу кабінету — поруч із «Видалити акаунт» знайти «Відмовитися від договору»; навести мишу.
  2. Натиснути — прочитати вікно; «Назад».
  3. Знову → «Підтвердити відмову».
  4. Подивитися пошту батьків, Stripe Dashboard (підписка, Payments → Refunds) і адмінку.
  5. Для Family, що почалась понад 14 днів тому (у пісочниці — test clock), подивитися на низ кабінету.
- **Очікування:**
  - Крок 1: кнопка є; підказка «Право на відмову діє до {дата}» (14 днів від початку).
  - Крок 2: вікно «Відмова від договору»: «Хто відмовляється: {адреса}», «Від якого договору: план «Сімейний», помісячна підписка, оформлена {дата}», «Підписку буде припинено одразу», про повернення від Stripe, «Акаунт, профілі дітей (Оля, Тарас) і весь їхній прогрес буде видалено назавжди», про лист-підтвердження й копію даних. «Назад» нічого не робить.
  - Крок 3: спінер на «Підтвердити відмову», потім вихід на сторінку входу.
  - Крок 4: лист «Ми отримали вашу відмову від договору» з датою й часом (UTC), договором, адресою і сумою повернення; окремий лист Stripe про повернення. Підписка `canceled` одразу, у metadata `withdrawn_at`; повернення ≈ сплачене (минули хвилини). В адмінці акаунта немає; діти не входять.
  - Крок 5: кнопки «Відмовитися від договору» немає; «Видалити акаунт» є.
- **Автоматизація:** `docs/specs/features/subscription-withdrawal.feature`

#### TC-BILL-035 — оплата, адреса й рахунки розмиті на «Безкоштовному» і на скасованому плані
- **Пріоритет:** P1
- **Тип:** manual
- **Мова:** усі
- **Передумови:** (а) акаунт на «Безкоштовному»; (б) Family, «Скасувати підписку» вже натиснуто (Очікує скасування)
- **Кроки:** відкрити «Керувати підпискою».
- **Очікування:** розділи «Спосіб оплати», «Платіжна адреса», «Рахунки» видно, але розмито й приглушено; на них не можна ні натиснути, ні перейти Tab-ом. Картка плану зверху й «Змінити план» / «Відновити підписку» — чіткі й працюють. На слабкому пристрої (`data-perf='lite'`) — без розмиття, лише приглушено.

#### TC-BILL-036 — вільне місце можна прибрати
- **Пріоритет:** P1
- **Тип:** manual
- **Мова:** усі
- **Передумови:** Family, у плані 4 місця (3 у пакеті + 1 додаткове), 1 профіль
- **Кроки:** натиснути ✕ на вільному місці → «Прибрати місце».
- **Очікування:** ✕ є на вільних місцях лише коли місць більше, ніж у пакеті; вікно «У плані — 4 дитини… у плані буде 3 дитини» і примітка про різницю в наступному рахунку; після — «Вільне місце прибрано з плану», місць 3. Натиск на саме вільне місце (не на ✕) і далі відкриває «Нова дитина».

#### TC-BILL-037 — очікування сервера — без вікна, на затемненому розмитому тлі
- **Пріоритет:** P1
- **Тип:** manual
- **Мова:** усі
- **Кроки:** «Змінити план» → «Розпочати пригоду»; «Додати картку»; «Змінити адресу»; прибрати місце.
- **Очікування:** поки сервер/Stripe готує форму, вікна не видно; сторінка затемнена й трохи розмита, посередині — Сонячна система з підписом («Готую оплату…», «Готую форму…»), без рамки вікна і без смуги прокрутки. Коли готово — вікно з’являється вже заповненим. На порталі дитини розмиття немає.

#### TC-BILL-038 — «Змінити план»: видно Чорну п’ятницю й усе вміщається
- **Пріоритет:** P1
- **Тип:** manual
- **Передумови:** вітрина Black Friday увімкнена (`/admin/showcase`), акаунт на «Безкоштовному»
- **Кроки:** «Керувати підпискою» → «Змінити план» на екрані 1366×768 і 1440×900.
- **Очікування:** згори біжить стрічка «BLACK FRIDAY · Знижки до …»; картка «Сімейний» у вигляді Black Friday з ярликом «BLACK FRIDAY»; під ціною — «Найнижча ціна за 30 днів до знижки: …». Вікно вміщається без прокрутки (списки у дві колонки; на низькому екрані — без дрібних підрядків). У «Ще 1 дитина: +…» — без «за».

#### TC-BILL-039 — ціна зі знижкою: справжня перша оплата з урахуванням тріалу й знижки «залишитися»
- **Пріоритет:** P1
- **Тип:** manual
- **Передумови:** Family щомісяця, оформлений 27.11 зі знижкою Black Friday −50 % (`BF_MONTH_50`, повторюваний на місяць), тріал 7 днів
- **Кроки:**
  1. Відкрити кабінет і «Керувати підпискою».
  2. «Скасувати підписку» → причина → далі → «Залишитися зі знижкою».
- **Очікування:**
  - Крок 1: у фактах «Ціна 19,99 zł / на місяць»; у повідомленнях: «Пробний період: залишилось 7 днів — до 4 грудня…», «4 грудня — перша оплата зі знижкою: 9,99 zł замість 19,99 zł», «З 4 січня — повна ціна: 19,99 zł на місяць». Дати «27 грудня» (кінець купона в Stripe) ніде немає.
  - Крок 2: перша оплата — з обома знижками (7,00 zł замість 19,99 zł), бо Stripe застосовує знижку «залишитися» до найближчого рахунку; потім — повна ціна. API: `plan.payments { full, next { at, amount }, then { at, amount }, discountUntil, discountForever }` — сума першої оплати з прев'ю рахунку Stripe.
  - Подарунок (100 %) і план, що чекає скасування, рядків про оплату не мають.

#### TC-BILL-040 — Google Pay і Apple Pay у формі оплати
- **Пріоритет:** P2
- **Тип:** manual
- **Кроки:** оформити Family у Chrome з Google Pay; у Safari з Apple Pay.
- **Очікування:** способи оплати — вкладками «Картка · Apple Pay · Google Pay», першою вибрана картка; англійського «By subscribing, you authorize…» немає.

#### TC-BILL-041 — повідомлення про план: вертикальний список під фактами, колір за типом
- **Пріоритет:** P1
- **Тип:** manual
- **Мова:** усі
- **Передумови:** чотири акаунти: Family у тріалі; Family активний без знижки; Family зі знижкою на кілька місяців; Family, що чекає скасування
- **Кроки:** відкрити кабінет (секція «Акаунт») і «Керувати підпискою» кожним акаунтом.
- **Очікування:** у картці плану під фактами — список повідомлень, по одному в рядку, однаковий у кабінеті й на сторінці підписки: тріал (фіолетовий) — скільки днів лишилось і до якої дати; оплата (блакитний) — дата й сума наступної оплати; знижка (жовтий) — сума зі знижкою, «замість …» і до якої дати діє знижка; скасування й неоплачене поновлення (червоний) — що станеться і коли; «змінено» (зелений) — після дії на сторінці. Дата наступної оплати зсувається, коли код дав безкоштовний тиждень чи місяць (тріал довший).

#### TC-BILL-042 — один пейвол для всіх місць
- **Пріоритет:** P1
- **Тип:** manual
- **Передумови:** вітрина Black Friday увімкнена
- **Кроки:**
  1. Акаунт без плану: друга авторизація (пейвол відкривається сам).
  2. Акаунт на Безкоштовному: кабінет → «Перейти на …»; сторінка підписки → «Змінити план».
  3. Акаунт на Family: сторінка підписки → «Змінити план»; перемкнути період.
- **Очікування:**
  - Кроки 1–2: те саме вікно з вітриною «Без плану або «Безкоштовний»» з адмінки: її оформлення, стрічка, знижки на старт і «Найнижча ціна за 30 днів».
  - Крок 3: те саме вікно з заголовком «Змінити план» і вітриною «З платним планом»: її оформлення й стрічка; знижка — лише на іншому періоді й застосовується до підписки при переході (після підтвердження «Змінити періодичність оплати?»); період «вимкнено» — перейти не можна.
  - Сайт показує вітрину «Головна сторінка» — окремо від обох.

#### TC-BILL-043 — Безкоштовний каже, скільки ігор і тем
- **Пріоритет:** P2
- **Тип:** manual
- **Мова:** усі
- **Передумови:** у Stripe (пісочниця) рядок обох планів — «Усі {games}: {topics} — математика, мова, логіка, географія та інші» (en «All {games}: …», pl «Wszystkie {games}: …»)
- **Кроки:** відкрити пейвол у грі й сторінку цін на сайті трьома мовами.
- **Очікування:** у Безкоштовному — «Усі 56 ігор» і під ним «10 тем — математика, мова…» (числа з `@pulsar/catalog/counts`, оновлюються `npm run catalog`); у Сімейному цей рядок не повторюється; ніде не видно `{games}` чи `{topics}`.

#### TC-BILL-044 — прапори в списку «Країна родини»
- **Пріоритет:** P3
- **Тип:** manual
- **Кроки:** «⚙️ Налаштування акаунта» → «Країна родини»; налаштування дитини → «Країна».
- **Очікування:** у кожній країні списку — прапор перед назвою (🇵🇱 Польща), як у списку мов.

#### TC-BILL-045 — ✕ на вільному місці не налазить на текст
- **Пріоритет:** P3
- **Тип:** manual
- **Передумови:** Family, місць більше, ніж у пакеті
- **Кроки:** сторінка підписки → «Діти в плані» на 390 px і на 1440 px.
- **Очікування:** місця ширші; «Вільне місце» і ✕ поруч, ✕ видно повністю і не перекриває слово.

#### TC-BILL-046 — оплата не проходить: грошей немає, картка невалідна, картки немає
- **Пріоритет:** P1
- **Тип:** manual
- **Мова:** усі
- **Передумови:** режим 🧪 Тестовий; тестові картки Stripe: `4000 0000 0000 9995` (недостатньо коштів), `4000 0000 0000 0002` (загальна відмова), `4000 0000 0000 0069` (картка прострочена), `4000 0000 0000 0127` (невірний CVC), `4000 0000 0000 0341` (додається, але кожне списання відхиляється); Test clock для кінця тріалу й поновлення
- **Кроки й що перевірити:**
  1. **Перша оплата без тріалу** (код без тріалу) кожною карткою з відмовою → помилка Stripe під полем картки його словами, кнопка знову активна, план не змінився, підписки в Stripe немає (або `incomplete`, що сама зникає за 23 год), листа немає.
  2. **Оформлення з тріалом** карткою `…0341` → «Пригоду розпочато», Family у тріалі; Test clock до кінця тріалу → списання відхилено: план «Оплата не пройшла» (червоний), повідомлення «Оплата не пройшла. Оновіть картку…» з «Оновити картку»; Stripe шле свій лист; діти грають, поки Stripe повторює спроби.
  3. **Нова картка** `4242…` через «Оновити картку» → відкритий рахунок оплачується одразу, план знову «Активна».
  4. **Повтори Stripe вичерпано** → підписка `unpaid`/`canceled` за налаштуванням Stripe (Billing → Revenue recovery): акаунт переходить на Безкоштовний, зайві діти — за правилами Безкоштовного.
  5. **Картки немає** — подарунок власника «2 місяці» без картки: у кінці підписка ставиться на паузу, батькам — «Оберіть план» (giftOver), діти зупинені до вибору плану; додати дитину чи місце без картки не можна — Stripe відмовляє, сторінка показує помилку.
  6. **3-D Secure не пройдено** (`4000 0025 0000 3155`, «Fail») → помилка під полем, план не змінився.
- **Очікування:** у жодному випадку немає «порожньої» форми чи вічного спінера; помилка — словами Stripe мовою кабінету; стан плану в кабінеті збігається зі станом підписки в Stripe.
- **Автоматизація:** немає


## 📄 docs/test-cases/parents/cabinet.md

### Кабінет батьків — вигляд і секції

Область: parents
Код: `game/src/components/parent/ParentDashboard.tsx`, `ChildManager.tsx`, `AccountSettingsModal.tsx`, `game/src/pages/parent/ParentPage.tsx`, `game/src/pages/auth/Auth0Login.tsx`
Опис: `CLAUDE.md` → «Accounts», «Quick access»

#### TC-CABINET-001 — немає шапки, сторінка починається з «Акаунт»

- **Пріоритет:** P1
- **Тип:** e2e
- **Мова:** усі
- **Передумови:** батьки ввійшли, `parents.…/parent`
- **Кроки:**
  1. Відкрити кабінет.
- **Очікування:**
  - Немає заголовка «⚙️ Налаштування», логотипа й кнопки гри зверху; перший блок — «👤 Акаунт» з адресою і «⚙️ Налаштування акаунта». «Вийти» — окремою кнопкою в самому низу сторінки, над дрібним текстом.
- **Автоматизація:** немає

#### TC-CABINET-002 — «Налаштування акаунта» містить швидкий доступ

- **Пріоритет:** P2
- **Тип:** e2e
- **Кроки:**
  1. Натиснути «⚙️ Налаштування акаунта».
- **Очікування:**
  - Вікно: «Швидкий доступ» (додати кабінет / гру дитини), мова кабінету, розсилка, зміна пароля (для акаунта з паролем), а внизу, відділена лінією, — кнопка «Вийти» з намальованими дверима (з 2026-11-25). Розділу «Копія даних родини» немає.
  - На основному полотні блоку «Швидкий доступ» немає; кнопки «🚪 Вийти» під секціями кабінету теж немає.
  - «Вийти» у вікні веде на вхід батьків (TC-PARENTLOGIN-LOGOUT).
- **Автоматизація:** немає

#### TC-CABINET-003 — «+ Додати дитину» у шапці секції «Діти»

- **Пріоритет:** P1
- **Тип:** e2e
- **Кроки:**
  1. Натиснути кнопку праворуч від заголовка «Діти».
- **Очікування:**
  - Відкривається форма: ім’я, нік, PIN (4 цифри, обов’язковий), країна (наперед — «Країна родини» акаунта; якщо її немає — порожньо, «Оберіть країну»), дата народження (місяць і рік, обидва списки спершу порожні: «Місяць», «Рік») і стать (жодну не обрано). «Створити профіль» неактивна, доки немає імені, вільного ніку, всіх 4 цифр PIN, країни, місяця, року і статі; 1–3 цифри — «✋ PIN має бути з 4 цифр.» «?» біля «Країна»: «Країна, де ви живете. Це допоможе адаптувати гру під дитину.»; біля «Дата народження»: «Дата народження і стать. Це допоможе адаптувати гру під дитину.»
  - Обрана країна стає «Країною родини» акаунта (видно в «⚙️ Налаштування акаунта»); якщо профіль не створився — країна лишається попередня.
  - Створена дитина має саме обрані місяць, рік і стать (картка профілю в кабінеті показує той самий вік).
- **Автоматизація:** немає

#### TC-CABINET-004 — одна картка налаштувань обраної дитини з кнопкою гри

- **Пріоритет:** P1
- **Тип:** e2e
- **Передумови:** у родині є дитина
- **Кроки:**
  1. Торкнутися дитини в «Діти».
- **Очікування:**
  - Нижче одна картка «Профіль дитини: Ім’я @нік» з кнопкою «🎮 Відкрити гру дитини» в шапці; всередині групи: профіль, «Навчання та гра», «Екранний час і відпочинок», «Супутник і звук».
  - Без обраної дитини кнопки гри немає.
- **Автоматизація:** немає

#### TC-CABINET-005 — прибрано зайве

- **Пріоритет:** P2
- **Тип:** e2e
- **Кроки:**
  1. Прогорнути кабінет.
- **Очікування:**
  - Немає «Скинути весь прогрес», «🔒 Дані вашої родини» (як окремого блоку), «💡 Підказки про кнопки», «🎨 Тема (світ)».
  - Тему дитина обирає в шторці профілю в грі.
  - Дитина в грі не бачить підказок, що лише називають кнопки (зірки, гаманець, дім); підказка «як відповідати» на новій дошці лишається.
- **Автоматизація:** немає

#### TC-CABINET-006 — Auth0 відкривається мовою сторінки

- **Пріоритет:** P1
- **Тип:** e2e
- **Мова:** усі
- **Кроки:**
  1. Обрати на сайті польську, натиснути «Увійти → Батьки».
- **Очікування:**
  - Форма Auth0 польською (`ui_locales=pl`); мова без пакета в тенанті — мовою тенанта, без помилки.
- **Автоматизація:** немає

#### TC-CABINET-007 — порядок картки дитини, валюта списком

- **Пріоритет:** P2
- **Тип:** e2e
- **Передумови:** батьки ввійшли, обрана дитина
- **Кроки:**
  1. Прогорнути картку дитини.
  2. Відкрити «💰 Валюта в іграх» і вибрати іншу.
- **Очікування:**
  - Після «Профіль дитини» йде окремий розділ «🎯 Сімейні цілі», за ним «🎓 Навчання та гра».
  - Валюта — випадний список (прапор, назва, знак); вибір позначає її як обрану батьками.
- **Автоматизація:** немає

#### TC-CABINET-008 — профіль дитини без зайвих рядків, пояснення в «i»

- **Пріоритет:** P2
- **Тип:** e2e
- **Кроки:**
  1. Відкрити картку дитини в кабінеті; навести (або торкнутися) «i» біля «Унікальний нік» і «PIN для входу».
- **Очікування:**
  - Під заголовком «Профіль дитини: …» немає рядка «Гра відкриється в новій вкладці…» (з’являється лише текст помилки, якщо гру не вдалося відкрити).
  - Під полями ніку й PIN немає підказок; вони спливають з «i» біля назви поля.
  - Вік стоїть біля назви поля: «Дата народження · 6 р.»; під списками місяця й року рядка немає.
- **Автоматизація:** немає

#### TC-CABINET-009 — мови дитини й екранний час в один рядок

- **Пріоритет:** P2
- **Тип:** e2e
- **Платформа:** десктоп (ширше 640 px) і телефон
- **Кроки:**
  1. У картці дитини переглянути «Мови» і «Екранний час».
- **Очікування:**
  - «Мова гри дитини» й «Мова озвучки для дитини» — два списки поруч в одному рядку (на телефоні — один під одним).
  - «Ліміт на день», «Тривалість сеансу», «Відпочинок між сеансами» — три списки в один рядок.
  - Немає заголовка «Поповнити час зараз» з поясненням і рядка «🔋 Шкала повна»; рядок «Повне відновлення через…» є лише, коли шкала не повна. Кнопка «Поповнити ігровий час» лишається.
- **Автоматизація:** немає

#### TC-CABINET-010 — сходинку гри можна стерти, «Зберегти» тоді неактивна

- **Пріоритет:** P1
- **Тип:** e2e
- **Кроки:**
  1. В «Ігри та сходинки» стерти число сходинки гри повністю; потім ввести 0, потім число більше за довжину шляху, потім правильне.
- **Очікування:**
  - Поле можна стерти повністю; літери не вводяться.
  - Поки значення порожнє чи неправильне, поле підсвічене червоним, а кнопка «Зберегти зміни» видима, але неактивна.
  - Із правильним числом кнопка знову активна, і збереження ставить дитину на цю сходинку.
- **Автоматизація:** немає

#### TC-CABINET-011 — підказки інтерфейсу вимкнені, поки їх не ввімкнуть батьки

- **Пріоритет:** P1
- **Тип:** e2e
- **Мова:** усі
- **Передумови:** нова дитина
- **Кроки:**
  1. Відкрити першу гру дитини.
  2. У кабінеті → розділ «Дозволи й підказки» → «💡 Підказки інтерфейсу» обрати «Показувати», зберегти.
  3. Знову відкрити гру.
- **Очікування:**
  - Без перемикача жодна спливаюча підказка «що де натиснути» не з’являється; підказки після помилок працюють.
  - Після «Показувати» підказки йдуть з першої, як для нової дитини; «Вимкнено» знову їх ховає.
- **Автоматизація:** немає

#### TC-CABINET-012 — розділ «Дозволи й підказки» (був «Доступність»): мікрофон і підказки інтерфейсу

- **Пріоритет:** P1
- **Тип:** e2e
- **Мова:** усі
- **Передумови:** кабінет батьків, обрана дитина
- **Кроки:**
  1. Знайти розділ «Дозволи й підказки».
  2. Перемкнути «🎙️ Мікрофон» на «Дозволено», зберегти, відкрити «Читайко».
- **Очікування:**
  - У розділі два пункти: «🎙️ Мікрофон: Заборонено / Дозволено» (за замовчуванням — заборонено, з поясненням про приватність) і «💡 Підказки інтерфейсу» (перенесено сюди з «Супутник і звук»).
  - Після «Дозволено» у грі кнопка «🎙️ Читати» без замка, вікна для батьків немає.
- **Автоматизація:** немає

#### TC-CABINET-013 — країна дитини — з геолокації батьків або обрана

- **Пріоритет:** P1
- **Тип:** e2e
- **Мова:** усі
- **Передумови:** новий акаунт, зареєстрований з України
- **Кроки:**
  1. Відкрити кабінет → «🌍 Країна дитини».
  2. Обрати «Польща», зберегти.
- **Очікування:**
  - «🌍 Країна дитини» і «💰 Валюта в іграх» стоять поруч, у два стовпці (на телефоні від 480 px).
  - За замовчуванням — «Як у родини: Україна»; коли країна родини невідома — «Як у родини (ще не вказано)».
  - Після вибору «Польща» в «Морях та океанах» раніше приходять Балтика й Вісла; інші налаштування не змінюються.
- **Автоматизація:** немає

#### TC-CABINET-014 — пояснення полів — під «?» біля назви, не текстом під нею

- **Пріоритет:** P2
- **Тип:** e2e
- **Мова:** усі
- **Кроки:**
  1. Відкрити кабінет, обрати дитину; пройтись розділами «Навчання та гра», «Екранний час», «Супутник і звук», «Дозволи й підказки», «Діти»; відкрити «⚙️ Налаштування акаунта» і «Звук, голос і підписи».
  2. Торкнутися «?» біля «🌍 Країна дитини», потім будь-де поза ним.
- **Очікування:**
  - Між назвою поля і полем немає сірого пояснення; біля назви — кружечок «?».
  - Дотик до «?» відкриває бульбашку з поясненням, повторний дотик, дотик поза нею або Esc — закриває.
  - Стани, які треба бачити одразу (промокод підійшов / не підійшов, «озвучку вимкнено»), — видимим рядком, не під «?».
- **Автоматизація:** немає

#### TC-CABINET-015 — країна родини — у налаштуваннях акаунта

- **Пріоритет:** P2
- **Тип:** e2e
- **Мова:** усі
- **Кроки:**
  1. «⚙️ Налаштування акаунта» → «🌍 Країна родини» → обрати «Польща», «Зберегти» в кабінеті, перезавантажити сторінку.
- **Очікування:**
  - Після перезавантаження країна родини — Польща; у дитини з «Як у родини» в списку країни — «Як у родини: Польща».
  - Розділ доступу називається «Дозволи й підказки» з намальованим щитом із галочкою (не ♿).
- **Автоматизація:** немає

#### TC-CABINET-016 — PIN дитини в кабінеті й на «Хто грає?»

- **Пріоритет:** P1
- **Тип:** e2e
- **Мова:** усі
- **Кроки:**
  1. Кабінет → дитина з PIN: поле порожнє, біля назви «задано», у полі «новий PIN». Ввести 4 цифри → «Зберегти зміни».
  2. «Прибрати PIN» → «Зберегти зміни»; «Лишити PIN» до збереження скасовує.
  3. Гра дитини → меню → інша дитина: «Хто грає?» — картки всіх, 🔒 у тих, хто має PIN.
  4. Натиснути картку: 4 цифри надсилаються самі, 3 цифри — кнопкою ✓; хибний код → цифри трясуться; п'ять разів → «Відпочиньмо трошки…».
- **Очікування:** після збереження поле порожнє, PIN ніде не видно; перехід до іншої дитини відкриває її гру, а прогрес попередньої збережено.
- **Автоматизація:** `docs/specs/features/child-pin.feature` (правила)

#### TC-CABINET-017 — смуга про зміну умов

- **Пріоритет:** P1
- **Тип:** e2e
- **Мова:** усі
- **Передумови:** власник надіслав повідомлення («Пошта» → «Зміни умов»)
- **Кроки:**
  1. Відкрити кабінет родини, яка його отримала.
  2. «Зрозуміло», оновити сторінку.
- **Очікування:** угорі смуга: що змінюється, з якої дати, право відмовитись, посилання на текст мовою кабінету; після «Зрозуміло» смуги немає, в адмінці стоїть час.
- **Автоматизація:** `docs/specs/features/legal-notices.feature` (правила)

#### TC-CABINET-018 — майстер дитини на справжньому телефоні: клавіатура, перегортання, вибух зірок

- **Пріоритет:** P1
- **Тип:** manual
- **Платформа:** iPhone (Safari) і Android (Chrome), 390×844
- **Мова:** усі
- **Передумови:** акаунт без дитини, з обраним планом; другий вхід (або посилання `/parents?openWizard=create-child`)
- **Кроки:**
  1. Відкрити кабінет — майстер виїжджає знизу шторкою.
  2. Крок 1: торкнутися поля «Ім'я дитини», ввести ім'я; обрати країну й стать; «Далі».
  3. Крок 2: прогорнути роки, обрати рік і місяць; торкнутися іншого героя; «←», змінити стать, «Далі».
  4. Крок 3: ввести нікнейм; торкнутися клітинок PIN, ввести 4 цифри; «Створити профіль».
  5. «Почати гру зараз».
- **Очікування:**
  - Коли відкрита клавіатура, шторка піднята над нею, поле вводу видно повністю.
  - На кроці 3 відкривається **цифрова** клавіатура телефону, намальованої клавіатури немає; у клітинках — крапки, око показує цифри.
  - Кроки перегортаються вбік (уперед — справа наліво, «←» — навпаки), введене не губиться; комета прогрес-бару їде до поточного кроку.
  - Після зміни статі на кроці 2 — 6 героїв нової статі, підсвічено першого.
  - На «Готово!» — обраний герой у золотому колі на галактиці, конфеті; жовта кнопка з зеленою галочкою.
  - Натискання — у **новій вкладці** відкривається головна сторінка дитини з планетами (не гра), без PIN; поки чекає — нічне небо й «Відкриваємо гру…», не біла сторінка. Вкладка кабінету лишається: майстер закритий, нова дитина в кабінеті. Якщо браузер блокує нові вкладки — зірки розлітаються від кнопки й гра відкривається в тій самій вкладці.
  - На слабкому Android (`data-perf=lite`) — менше зірок, небо проявляється без анімації кола, нічого не смикається.
- **Автоматизація:** `docs/specs/features/first-child-wizard.feature` (@ui @wip); `game/tests/starterGame.test.ts`

#### Історія змін

| Дата | Кейси | Що | Джерело |
|---|---|---|---|
| 2026-12-10 | TC-CABINET-018 | майстер дитини на телефоні | `docs/archive/2026-12-10/[PK] SPEC_Child_Onboarding_Wizard_And_Activation_Emails_v1 (2).md` |
| 2026-12-01 | TC-CABINET-017 | смуга про зміну умов | погоджено власником |
| 2026-12-01 | TC-CABINET-016 | PIN: хеш, «задано», «Хто грає?» через сервер | погоджено власником |
| 2026-11-12 | TC-CABINET-001…006 | створено | `docs/archive/2026-11-12/1/code_artifact (3).md` |
| 2026-11-12 | TC-CABINET-001, 002, 007 | «Вийти» внизу сторінки, без «Копії даних родини», сімейні цілі окремим розділом перед «Навчання та гра», валюта списком | запит власника |
| 2026-11-17 | TC-CABINET-008…010 | без підказок під полями (нік і PIN — в «i»), вік біля дати народження, мови й екранний час рядами, без «Поповнити час зараз» і «Шкала повна», сходинку можна стерти — «Зберегти» неактивна | запит власника (скриншоти) |
| 2026-11-20 | TC-CABINET-011 | створено: перемикач підказок інтерфейсу | `docs/new/cr_v5_6_core_ux.md` (частина хвилі 1) |
| 2026-11-20 | TC-CABINET-011 | змінено: перемикач тепер у «Доступності» | рішення власника 2026-11-20 |
| 2026-11-20 | TC-CABINET-012 | створено: розділ «Доступність» | рішення власника 2026-11-20 |
| 2026-11-20 | TC-CABINET-013 | створено: країна дитини | рішення власника 2026-11-20 |
| 2026-11-21 | TC-CABINET-013 | змінено: країна й валюта в два стовпці, «Як у родини» | запит власника (скриншоти, `improvements/20`) |
| 2026-11-21 | TC-CABINET-014, 015 | створено: пояснення під «?», країна родини, розділ «Дозволи й підказки» | запит власника (скриншоти, `improvements/20`) |


## 📄 docs/test-cases/parents/discover-programme.md

### Тест-кейси: програма DISCOVER

Специфікація — `docs/specs/features/discover-programme.feature`; як влаштовано — `docs/architecture/emails.md`, «Програма DISCOVER».

#### TC-DISC-001. Вимикач у «Розсилці»
1. Адмінка → «Налаштування» → «Розсилка».
2. Очікується: три вимикачі — «Програма залучення», «Інформаційні програми», «Програма DISCOVER» (з кількістю листів у Brevo); в «Основному» їх більше немає.
3. Увімкнути DISCOVER → вікно підтвердження → стан «увімкнено».

#### TC-DISC-002. Лист із приміткою про план
1. У «Шаблонах» відкрити `DISCOVER-family-goals`, приклад «Плану бракує».
2. Очікується: під заголовком рядок «Є в плані «Сімейний»»; приклад «План уже має» — без рядка й без порожнього відступу, що впадає в око.
3. Перевірити uk/en/pl у Gmail (веб і телефон), Apple Mail, Outlook.

#### TC-DISC-003. Таймлайн
1. Акаунт, чиї діти грали вчора, DISCOVER увімкнено.
2. Очікується: на таймлайні листів акаунта — запланований лист DISCOVER «якщо діти гратимуть», увечері за часом родини, не в п’ятницю.

#### TC-DISC-004. «Сценарії»
1. «Пошта» → «Сценарії».
2. Очікується: картка DISCOVER — хто, коли, кому, що вмикає, і 30 шаблонів `DISCOVER-…` (після перенесення в Brevo).

#### TC-DISC-005. Платна родина
1. Акаунт на платному плані, DISCOVER увімкнено, програма залучення для нього закінчилась.
2. Очікується: поки діти грають — листи DISCOVER про налаштування й кабінет, без тем про галактики; діти не грають 6 днів — DISCOVER не йде, а йде PLAN_RHYTHM (TC-RHY-001).


## 📄 docs/test-cases/parents/engagement-letters.md

### Програма залучення й особистий код

Область: parents
Код: `api/…/mail/` (`Engagement`, `EngagementService`), `api/…/service/EngagementPerksService.java`, `game/src/components/parent/MailConsentBar.tsx`, `game/src/components/paywall/CheckoutStep.tsx`, `game/src/pages/admin/` (`EngagementTimeline`, `EngagementSwitch`, `MailingsPage`, `MailboxPage`, `MailAnswersPage`), `game/src/pages/parent/MailAnswerPage.tsx`
Опис: `docs/architecture/emails.md`, `docs/specs/features/engagement-letters.feature`, `admin-mailings.feature` (сценарії `@api` виконуються самі)

#### TC-ENG-001 — смуга згоди для нової родини

- **Пріоритет:** P1
- **Тип:** manual
- **Мова:** усі
- **Кроки:**
  1. Створити акаунт не через вікно демо («Створити акаунт батьків» на сайті), відкрити кабінет.
  2. Відмітити галочку «Не хочу отримувати поради й пропозиції…», натиснути «Підтвердити»; відкрити «Розсилку».
  3. На іншому новому акаунті натиснути «Підтвердити», галочки не чіпаючи.
- **Очікування:** смуга внизу з не відміченою галочкою й кнопкою «Підтвердити», лише коли не відкрито вікна планів; після «Підтвердити» зникає; крок 2 — поради, пропозиції й новини вимкнено, звіт увімкнено; крок 3 — поради увімкнено, в адмінці згода «дали …»; без «Підтвердити» — ще раз під час наступного входу, потім ніколи. Однаково в усіх країнах.

#### TC-ENG-009 — галочка «Не хочу листів» у вікні демо

- **Пріоритет:** P1
- **Тип:** manual
- **Мова:** усі
- **Кроки:**
  1. Сайт з Польщі → «Спробувати демо»: під полем пошти не відмічена галочка «Не хочу отримувати поради й пропозиції Pulsar Kids на пошту». Почати демо з новою адресою, галочку не чіпати.
  2. Адмінка → «Пошта» → «Розсилки» → програма залучення: згода «дали … — при реєстрації»; у кабінеті смуги «Надсилати вам поради…?» немає.
  3. Інша нова адреса, галочку відмітити → «Розсилка»: поради й пропозиції та новини вимкнено, звіт увімкнено.
  4. Відмітити галочку й натиснути «Продовжити з Google» (новий акаунт Google) → «Розсилка»: так само вимкнено.
- **Очікування:** як у кроках; галочка не міняє нічого для адреси, що вже має акаунт.

#### TC-ENG-002 — код із листа на екрані оплати

- **Пріоритет:** P1
- **Тип:** manual
- **Передумови:** пісочниця Stripe, акаунт на Безкоштовному в програмі від 6+ днів (атрибути `E7_*` у контакті Brevo; лист дня 7 — тестова відправка шаблону `engagement-day-seven` у Brevo на цей контакт)
- **Кроки:** відкрити кнопку «Обрати рік», увійти, оплатити тестовою карткою; те саме з «Обрати місяць» на іншому акаунті.
- **Очікування:** Сімейний на вибраний період, код застосовано, перший платіж після 7 днів −30 % (рік) / −40 % (місяць), у «Підписці» сума найближчого платежу зі знижкою й повна ціна далі.

#### TC-ENG-003 — «Маєте промокод?»

- **Пріоритет:** P1
- **Тип:** manual
- **Кроки:** на екрані оплати ввести код: правильний для року; той самий для місяця; місячний для року; чужий; вигаданий; прострочений. Прибрати застосований код.
- **Очікування:** правильний перераховує суму; решта — пояснення під полем; після прибирання сума звичайна.

#### TC-ENG-004 — адмінка

- **Пріоритет:** P1
- **Тип:** manual
- **Кроки:** «Налаштування» — увімкнути й вимкнути програму, «Знижки для ЄС»; зупинити чи почати програму однієї родини — у Brevo («Відкрити в Brevo» → контакт → сценарій «Програма залучення»); «Пошта» — фільтри, скрол, сторінки, оновити сторінку; «Розсилки» — кожна з трьох.
- **Очікування:** у Brevo видно надіслане й заплановане сценарієм; фільтри лишаються в адресі; заголовок таблиці видно під час скролу.

#### TC-ENG-006 — лист програми в поштовику
- **Пріоритет:** P1
- **Тип:** manual
- **Мова:** усі
- **Передумови:** шаблони `engagement-day-*` перенесено в Resend, сайт із `brand/mail/logo-spin.gif` і `brand/mail/tasks/` задеплоєно; два тестові акаунти: діти грали / ще ні
- **Кроки:** Brevo → Templates → шаблон дня → «Send a test» на тестовий контакт, по черзі дні 0, 1, 3, 7, 14 для обох акаунтів; відкрити кожен у Gmail (веб і телефон), Apple Mail, Outlook.
- **Очікування:** темна шапка з круглим знаком, як біля «Pulsar Kids» у Gmail (іскра летить кільцем; в Outlook — нерухомий повний знак) і «Pulsar Kids» двома кольорами, тези картками; дні 0, 1, 3 — кнопка гри й картка «Сімейного» з кнопками «Обрати рік» і «Обрати місяць», кожна веде на оплату свого періоду; у дні 1 (грали) кнопка гри ще й над завданнями, назви завдань в один рядок; кнопки на всю ширину телефона (дні 7 і 14 — дві картки: рік і місяць, з бірками й особистими кодами), підпис «Команда Pulsar Kids»; у дні 1 «уже грали» — три завдання мовою листа: в Apple Mail карусель із вкладками, у Gmail і Outlook видно всі три; під кнопками плану — рядок про «Безкоштовний»; до дня 7 знижок немає; суми з валютою країни, «далі» — звичайна ціна; у Польщі з увімкненими знижками ЄС — без відсотка, під сумою «Najniższa cena z 30 dni przed obniżką»; з вимкненими — звичайна ціна без кодів; під акцією — «Зараз діє акція»; у підвалі — «Керувати листами або відписатися».

#### TC-ENG-008 — відповідь на питання листа
- **Пріоритет:** P1
- **Тип:** manual
- **Мова:** усі
- **Кроки:** надіслати день 3 родині, що не грала; торкнутися відповіді; закрити сторінку; торкнутися ще раз, дописати коментар, «Надіслати»; надіслати іншу відповідь; «Поки неактуально» → «Вимкнути поради й пропозиції». Те саме з днем 14 родині, що грала. Адмінка → «Пошта» → «Відповіді»: фільтри, «Відкрити акаунт», «Відповісти».
- **Очікування:** сторінка без входу, мовою листа, відповідь уже вибрано; без «Надіслати» нічого не записано; після — подяка й корисний крок; в адмінці остання відповідь із коментарем, кількість і відсоток.
- **Автоматизація:** `docs/specs/features/engagement-letters.feature` (`@api`)

#### TC-ENG-007 — «Пошта» → «Шаблони»
- **Пріоритет:** P2
- **Тип:** manual
- **Кроки:** адмінка → «Пошта» → «Шаблони»; обрати мову, потім тип; відкрити «Залучення · день 7, уже грали»; у панелі праворуч обрати приклад «Під час акції», змінити NOTE; «Повернути приклад»; обрати «Як у Resend, без даних»; перемкнути 600 / 375; «Скинути».
- **Очікування:** список той самий, що в Brevo → Templates (кількість біля заголовка); фільтри лишаються в адресі; шаблон відкривається одразу з першим прикладом; лист змінюється під час введення; «Повернути приклад» повертає значення прикладу; «без даних» показує `{{{…}}}`; змінна без значення підсвічена жовтим і названа в панелі; «Відкрити в Resend» веде на цей шаблон. Без `RESEND_ADMIN_KEY` на сервері — пояснення, а не порожня сторінка.
- **Автоматизація:** `docs/specs/features/admin-mail-templates.feature` (`@api`)
#### Історія змін

| Дата | Кейси | Що | Джерело |
|---|---|---|---|
| 2026-12-07 | TC-ENG-001, 005 | смуга в кабінеті — та сама галочка й «Підтвердити» в усіх країнах; TC-ENG-005 знято | рішення власника |
| 2026-12-07 | TC-ENG-009 | галочка відмови у вікні демо замість питання в кабінеті | рішення власника (як у Brevo) |
| 2026-12-01 | TC-ENG-006 | новий вигляд, карусель завдань, кнопка в опитуванні, коди в картках | `docs/archive/2026-12-01/[PK] SPEC_Email_Funnel_And_Weekly_Digest_v2` |
| 2026-11-30 | TC-ENG-001…004 | створено | `docs/archive/2026-11-30/[PK] SPEC_Sales_Funnel_Email_Sequence_v1.md` |
| 2026-12-01 | TC-ENG-006 | листи світлі й компактні — на один екран | прохання власника |
| 2026-12-01 | TC-ENG-007 | перегляд шаблону з прикладом даних і панеллю значень | прохання власника |
| 2026-12-01 | TC-ENG-006, 007 | новий вигляд листів (свій шаблон на кожен день) і розділ «Шаблони» в адмінці | `docs/archive/2026-12-01/pulsar_kids.html` |
| 2026-12-01 | TC-ENG-001, 005 | смуга помітніша; в Україні й США — «ви підписані», а не питання | `improvements/36` |
| 2026-12-01 | TC-ENG-002…004, 006…008 | п’ять листів у двох варіантах, коди на рік і місяць, ціна в ЄС, опитування | рішення власника |

#### TC-ENG-010 — ланцюжок сценаріїв Brevo й етап родини

- **Пріоритет:** P1
- **Тип:** manual (після деплою й `--activate`)
- **Передумови:** програму залучення ввімкнено, сценарії «Залучення · день 0/1/3/7/14» увімкнені, нова родина на Безкоштовному з тестовою адресою.
- **Кроки:**
  1. Brevo → Contacts → контакт родини: за ≤ 10 хв він у списку «Залучення · день 0», поле `ENGAGEMENT_LETTER_STATUS` порожнє.
  2. За ~15 хв — лист дня 0; поле — `day_0_sent`, контакт у «Залучення · день 1».
  3. Вимкнути програму в адмінці → за ≤ 10 хв контакт ні в якому списку «Залучення…», поле лишилось.
  4. Увімкнути програму → за ≤ 10 хв контакт у списку наступного листа (після `day_0_sent` — «день 1»), лист дня 0 удруге не приходить.
  5. Для дня 7: поставити в контакті `day_7_code_needed` і прибрати його зі списків → за ≤ 10 хв у контакті є `E7_YEAR_CODE`, поле — `day_7_waiting`, контакт у «Залучення · день 7»; у пісочниці Stripe — промокоди родини.
- **Очікування:** як у кроках; без кодів (Stripe недоступний) — поле `day_7_no_code`, листа немає, у журналі сервера «no personal codes» один раз, нова спроба кожні 10 хв; після 5 повторів — поле `day_7_code_failed`, в адмінці «Пошта» лист «Залучення · день 7» «не надіслано» з причиною `no_promo_codes`; поставити в Brevo `day_7_code_needed` — сервер пробує знову.
- **Перший деплой:** родина, якій старий сервер уже надіслав листи (у «Пошті» видно листи залучення), стає в список листа після останнього надісланого, а не в «день 0».


## 📄 docs/test-cases/parents/funnel-events.md

### Події воронки продажів у GA4 і Meta

Область: parents
Код: `game/src/core/app/analytics/apiRelay.ts`, `game/src/core/app/attribution.ts`, `game/src/core/account/auth/useAuthStore.ts`, `game/src/components/parent/ChildManager.tsx`, `game/src/components/game/{useGameSession,useScreenTime}.ts`, `game/src/core/account/billing/usePlan.ts`, `game/src/components/paywall/{Paywall,CheckoutStep}.tsx`, `api/…/web/StripeWebhookController.java`, `api/…/core/{Analytics,MetaConversions}.java`
Специфікація: `docs/specs/features/funnel-events.feature`
Опис: `docs/architecture/website-code-implementation/analytics.md`

Автоматично (Playwright-BDD, `game/e2e/steps/funnel.steps.ts`): `sign_up` і джерело сесії (`campaign_details`). Решта — тут, вручну.

Як дивитися події гри: локально — консоль браузера (`consoleTracker`, кожна подія); на продакшні — GA4 → Звіти → «У реальному часі» → «Кількість подій за назвою». Гра шле події лише після першого дотику чи клавіші.

#### TC-FUN-001 — дитина додана: child_created

- **Пріоритет:** P2
- **Тип:** manual
- **Передумови:** новий акаунт батьків
- **Кроки:** у майстрі першої дитини заповнити ім'я, нікнейм, PIN → «Створити».
- **Очікування:** подія `child_created` з `children` = 1; для другої дитини — 2. Ні імені, ні нікнейма в параметрах.

#### TC-FUN-002 — перше завдання дитини: first_task

- **Пріоритет:** P2
- **Тип:** manual
- **Передумови:** нова дитина, ще без жодного виконаного завдання
- **Кроки:** відкрити гру «Додавання», правильно відповісти на перше завдання, потім на друге.
- **Очікування:** після першого — `first_task` з `game` = `math:add`; після другого — нічого нового.

#### TC-FUN-003 — денна межа: daily_limit_reached

- **Пріоритет:** P2
- **Тип:** manual
- **Передумови:** платний режим увімкнено; родина на Базовому (15 хв на день); дитина майже вичерпала день (або в адмінці поставити малу межу)
- **Кроки:** грати, доки не з'явиться «Час відпочити»; відкрити гру ще раз того ж дня.
- **Очікування:** одна подія `daily_limit_reached` з `plan` = `basic`; того ж дня на цьому пристрої — більше жодної. Межа сеансу (не дня) подію не дає.

#### TC-FUN-004 — вибір плану: paywall_view, plan_choose, begin_checkout

- **Пріоритет:** P1
- **Тип:** manual
- **Передумови:** платний режим, 🧪 тестовий Stripe; новий акаунт
- **Кроки:**
  1. «Додати дитину» без плану (відкриваються плани).
  2. Обрати Family на рік.
  3. Дочекатися форми оплати Stripe.
  4. Інший акаунт: обрати Базовий.
- **Очікування:**
  - Крок 1: `paywall_view` з `reason` (`upgrade`; після другого входу — `mustChoose`).
  - Крок 2: `plan_choose` з `plan` = `family`, `period` = `year`.
  - Крок 3: `begin_checkout` з `plan`, `period`, `currency` (EUR/PLN/UAH/USD/CAD) і `value` — повна ціна року.
  - Крок 4: `plan_choose` з `plan` = `basic`.

#### TC-FUN-005 — тріал і кінець Family з сервера (лише бойовий Stripe)

- **Пріоритет:** P1
- **Тип:** manual
- **Передумови:** продакшн, 💰 бойовий Stripe; справжня картка
- **Кроки:**
  1. Оформити Family з тріалом.
  2. Скасувати Family з причиною й дочекатися кінця періоду (або скасувати одразу в Stripe Dashboard).
- **Очікування:**
  - Крок 1: GA4 «У реальному часі» — `trial_started` (`plan` = `family`, `period`); Meta Events Manager — `StartTrial` з event_id `trial-sub_…`.
  - Крок 2: `subscription_cancelled` з `plan`, `period` і `reason`, якщо батьки її назвали.
  - Засновник, код `FREE-…` чи «2 місяці» власника — жодної з цих подій.
- **Автоматизація:** `AnalyticsTest`, `MetaConversionsTest` (що саме йде в Google і Meta); рішення «рахувати чи ні» — немає (пісочниця не шле livemode)


## 📄 docs/test-cases/parents/info-programmes.md

### Інформаційні програми START_PROGRAM і RETURN_PROGRAM

Область: parents
Код: `api/…/mail/core/Programmes.java`, `mail/model/programmes/InfoProgramme.java`, `mail/service/programmes/ProgrammeLetters.java`, `asyncjobs/MailJobs.programmes`, `game/src/pages/admin/ProgrammesSwitch.tsx`, `scripts/programme-templates.mjs`, `pulsar-kids-mail-templates/programmes/`
Опис: `docs/architecture/emails.md` («Інформаційні програми»), `docs/specs/features/info-programmes.feature` (сценарії `@api` виконуються самі)

#### TC-PROG-001 — вимикач в адмінці

- **Пріоритет:** P1
- **Тип:** manual
- **Кроки:** адмінка → «Налаштування» → «Інформаційні програми»: подивитися число листів у Brevo; увімкнути, вимкнути.
- **Очікування:** START_PROGRAM 17, RETURN_PROGRAM 30 (після деплою шаблонів); перемикання питає підтвердження й зберігається; Brevo недоступний — «—» замість чисел, вимикач працює.

#### TC-PROG-002 — лист START_PROGRAM приходить і не повторюється

- **Пріоритет:** P1
- **Тип:** manual (prod, тестовий акаунт)
- **Кроки:**
  1. Тестовий акаунт, діти не грали; у Brevo в контакті поставити `START_PROGRAM_AT` на 4 дні тому (або чекати 3 дні після реєстрації); програми ввімкнено.
  2. Дочекатися вечора 17:00–21:00 за часом акаунта.
  3. Відкрити контакт у Brevo.
- **Очікування:** прийшов один лист `START_PROGRAM-…` мовою кабінету, кнопка веде в кабінет з `utm_medium=start_program`; у контакті тема додалася до `START_PROGRAM_SENT`, `START_PROGRAM_AT` — час листа; наступного вечора листа немає.

#### TC-PROG-003 — вигляд у поштовиках

- **Пріоритет:** P2
- **Тип:** manual
- **Кроки:** надіслати собі по одному листу кожної програми (з картинкою й без) у Gmail (веб і телефон), Apple Mail, Outlook.
- **Очікування:** шапка зі знаком, тези з іконками, картинка гри по центру, одна золота кнопка, підвал із «Керувати листами або відписатися»; прехедер видно в списку листів, а в самому листі — ні.

#### TC-PROG-004 — платна родина не отримує START/RETURN, дні гри не губляться

- **Пріоритет:** P1
- **Тип:** manual (prod, тестовий акаунт)
- **Кроки:**
  1. Тестовий акаунт на платному плані (або з подарованим планом), діти не грали 4 дні; програми й PLAN_RHYTHM увімкнено.
  2. Відкрити в адмінці картку акаунта → «Листи».
  3. Інший акаунт на безкоштовному плані: дитина грає в 3 різні дні одного тижня; після кожного дня — поле `PLAY_DAYS` контакту в Brevo.
- **Очікування:** у платного акаунта на таймлайні немає запланованих START_PROGRAM / RETURN_PROGRAM, а є лист PLAN_RHYTHM; у безкоштовного `PLAY_DAYS` росте 1 → 2 → 3, після третього дня на таймлайні вже RETURN_PROGRAM, а не START_PROGRAM.


## 📄 docs/test-cases/parents/login-language.md

### Мова входу і листів Auth0

Область: parents
Код: `game/src/core/translator/deviceLang.ts`, `game/src/pages/auth/Auth0Login.tsx`, `../scripts/auth0/emails/` (листи), `../scripts/auth0/actions/remember-lang.js`, `../scripts/auth0/login-page.liquid`, `api/…/web/LoginController.java` (мова нового акаунта), `game/src/components/paywall/stripeLook.ts`
Опис: `CLAUDE.md` → «Accounts», «Languages and texts»

#### TC-LOGINLANG-001 — на сторінках входу немає перемикача мови; мова — з вибору на сайті

- **Пріоритет:** P1
- **Тип:** manual
- **Мова:** усі
- **Передумови:** без сесії; на сайті вибрано польську (меню мов)
- **Кроки:**
  1. Відкрити `/play/login` і `/parents/parent-login`.
  2. Відкрити `/parents/parent-login?lang=uk`.
- **Очікування:**
  - Крок 1: перемикача «Укр / Eng / Pol» зліва вгорі немає (прибрано 2026-11-25); сторінки польською.
  - Крок 2: сторінка й Auth0 — українською, і вибір запам'ятовано (кука `pk_lang`).
- **Автоматизація:** немає

#### TC-LOGINLANG-002 — повернення з Auth0 — мовою, якою його відкрито

- **Пріоритет:** P1
- **Тип:** manual
- **Мова:** усі
- **Передумови:** без сесії; браузер англійською; на сайті нічого не вибрано; на сторінці цін (`/uk/pricing/`) — «Розпочати пригоду»
- **Кроки:**
  1. Зареєструватися (форма Auth0 українською).
  2. Повернутися на `/parent-login` — вікно «підтвердіть пошту».
- **Очікування:**
  - Вікно «Спершу підтвердіть пошту…» українською (не англійською), лише одне речення — без «Щойно підтвердите — кабінет відкриється тут сам».
- **Автоматизація:** немає

#### TC-LOGINLANG-003 — Auth0 відкривається мовою, вибраною на сторінці входу

- **Пріоритет:** P1
- **Тип:** e2e
- **Мова:** усі
- **Передумови:** без сесії, `play.…/login`, вибрано «Eng».
- **Кроки:**
  1. Натиснути «Створити батьківський акаунт →».
- **Очікування:**
  - `auth.pulsarkids.com` показує форму реєстрації англійською (`ui_locales=en`).
  - Адреса `parents.…/parent-login?lang=pl` відкриває Auth0 польською і запам’ятовує польську.
- **Автоматизація:** немає

#### TC-LOGINLANG-004 — лист підтвердження пошти мовою реєстрації

- **Пріоритет:** P1
- **Тип:** manual
- **Мова:** усі
- **Передумови:** нова скринька (напр. yopmail), браузер англійською, Auth0 відкрито польською (TC-LOGINLANG-003).
- **Кроки:**
  1. Зареєструватися поштою й паролем.
  2. Відкрити лист; повторити англійською та українською з іншими скриньками.
  3. На формі входу натиснути «Забули пароль?» для тієї ж пошти.
- **Очікування:**
  - Тема й текст листа польською («Potwierdź adres e-mail w Pulsar Kids»), посилання на сайт — `/pl/`.
  - Англійською — «Confirm your email for Pulsar Kids», українською — «Підтвердьте пошту для Pulsar Kids».
  - Мова браузера на лист не впливає (`event.transaction.ui_locales`, не `request.query`).
  - Лист зміни пароля — мовою останнього входу (`user_metadata.lang`).
  - Нагорі логотип Pulsar Kids (PNG; у yopmail — після «показати малюнки»).
- **Автоматизація:** вибір мови — `node --test scripts/auth0/actions/remember-lang.test.mjs`; рендер шаблонів — `node ../scripts/auth0/emails/build.mjs` (без перевірок)

#### TC-LOGINLANG-005 — сторінка «пошту підтверджено» і повернення — мовою реєстрації

- **Пріоритет:** P1
- **Тип:** manual
- **Мова:** усі
- **Передумови:** нова скринька; браузер українською; Auth0 відкрито англійською (TC-LOGINLANG-003).
- **Кроки:**
  1. Зареєструватися поштою й паролем.
  2. Відкрити лист підтвердження (краще на іншому пристрої, з українським браузером) і натиснути кнопку.
  3. На сторінці Auth0 натиснути «Back to Pulsar Kids Parents».
  4. Повторити польською; повторити «Забули пароль?» — сторінка нового пароля.
- **Очікування:**
  - Посилання в листі має `&ui_locales=en` перед `#`; `auth.pulsarkids.com/u/email-verification` — англійською («Email Verified»), хоч браузер український.
  - Кнопка веде на `…/parents/parent-login?verified=1&lang=en`: вхід і кабінет — англійською, мова запам’ятовується (`pk_lang`).
  - Новий акаунт має `wk_parents.lang = en` (claim `https://pulsarkids.com/lang` ID-токена): кабінет, дайджести й листи — англійською на будь-якому пристрої, доки батьки не оберуть іншу в «Мови».
  - Сторінка нового пароля — мовою останнього входу.
- **Автоматизація:** немає

#### TC-LOGINLANG-006 — Stripe мовою кабінету

- **Пріоритет:** P2
- **Тип:** manual
- **Мова:** en, pl
- **Передумови:** платний режим увімкнено (🧪 test); кабінет англійською або польською, браузер українською.
- **Кроки:**
  1. Відкрити оплату Family; додати картку в «Підписці»; відкрити портал Stripe.
  2. Змінити мову кабінету й оплатити ще раз (той самий клієнт Stripe).
- **Очікування:**
  - Поля картки, помилки й 3-D Secure — мовою кабінету; портал Stripe — теж.
  - `preferred_locales` клієнта Stripe — мова останньої оплати (рахунки й квитанції Stripe — нею).
  - Українською Stripe не говорить: для `uk` він вибирає мову сам (`auto`), як і раніше.
- **Автоматизація:** немає

#### Історія змін

| Дата | Кейси | Що | Джерело |
|---|---|---|---|
| 2026-11-18 | TC-LOGINLANG-001…004 | створено | запит власника (перемикач мови на входах, листи Auth0 трьома мовами) |
| 2026-11-24 | TC-LOGINLANG-005, 006 | створено | запит власника: сторінка «пошту підтверджено» відкривалась українською для акаунта, створеного англійською; усі переходи — мовою, якою почали |
| 2026-11-30 | TC-LOGINLANG-004 | змінено: браузер іншою мовою, ніж вхід; додано автотест Action | баг від власника: лист англійською після реєстрації українською |


## 📄 docs/test-cases/parents/mail.md

### Розсилка — щотижневий дайджест і підписки

Область: parents
Код: `api/…/mail/` (`MailOutbox`, `DigestService`, `MailSubscriptions`, `asyncjobs/MailJobs`, контролери), `game/src/pages/parent/MailPage.tsx`, `game/src/components/parent/AccountSettingsModal.tsx`, `game/src/pages/admin/MailOutboxPage.tsx`
Опис: `docs/architecture/emails.md`

#### TC-MAIL-001 — у кабінеті є «Розсилка» з трьома перемикачами, усі увімкнені

- **Пріоритет:** P1
- **Тип:** e2e
- **Мова:** усі
- **Передумови:** батьки ввійшли (новий або старий акаунт)
- **Кроки:**
  1. Кабінет → «⚙️ Налаштування акаунта» → «✉️ Розсилка» → «Налаштувати розсилку».
- **Очікування:**
  - Сторінка `/parent/mail`: адреса батьків повністю; «Розсилка про дитячий прогрес», «Новини» і «Поради та спеціальні пропозиції» (окремо з 2026-11-25) з поясненнями — усі галочки стоять.
  - Зняти галочку → біля назви цього перемикача крутиться маленьке колесо, потім «Збережено», яке згасає; поки зберігається, інші перемикачі неактивні. Після перезавантаження галочка знята, інші — як були.
- **Автоматизація:** `api/…/ApiTest.theWeeklyDigestTellsTheWeekOnFridayEveningOnceAndCanBeSwitchedOff`

#### TC-MAIL-002 — дайджест приходить у п’ятницю після 18:30 за часом батьків, один на тиждень

- **Пріоритет:** P1
- **Тип:** api
- **Мова:** мова кабінету (uk / en / pl)
- **Передумови:** акаунт із дитиною, яка за тиждень пройшла завдання; на сервері `MAIL_SENDING=on`; гра хоч раз відкривалась (браузер передав часовий пояс)
- **Кроки:**
  1. Дочекатися п’ятниці 18:30 за часовим поясом батьків (або в тесті — `DigestService.pass` з часом п’ятниці).
- **Очікування:**
  - Один лист «Тиждень у Pulsar Kids: <імена>»: розповідь про кожну дитину (як ішли завдання, скільки виконано, у яких галактиках пройдено кроки й на скільки, чого вчилася, факти з гри; усе в роді дитини), картка «На що звернути увагу» / «Що далі», «Ідея для розмови з дитиною» — запитання про факт тижня (якщо був) і набір гри тижня: два запитання, що зробити разом, тема; у розповіді — речення «що вивчив/вивчила» з рівнями блоку (наприклад, «На рівнях 6–10 …») і справжнім завданням гри; усе в роді дитини («хотів би» / «хотіла б»). Наступного тижня в тому самому блоці — зазвичай інший набір із п'яти, кнопка в кабінет, нижче — числа (завдання, нагороди, кроки, нові ігри, сімейна ціль). Слова перевіряє `docs/specs/features/weekly-digest.feature`.
  - До 18:30 і в інші дні — нічого; повторні проходи планувальника того ж вечора нового листа не роблять.
  - Унизу «Відписатися від розсилки» веде на `/parent/mail?t=…`; у листі є заголовок `List-Unsubscribe` (відписка одним кліком у Gmail).
- **Автоматизація:** `ApiTest.theWeeklyDigestTellsTheWeekOnFridayEveningOnceAndCanBeSwitchedOff`, `mail/MailRulesTest`

#### TC-MAIL-003 — тихий тиждень — спокійний лист без докорів

- **Пріоритет:** P2
- **Тип:** api
- **Передумови:** дитина колись грала, але цього тижня — ні
- **Кроки:**
  1. Дочекатися п’ятничного дайджесту.
- **Очікування:**
  - Тема «Pulsar Kids: шлях чекає на продовження», текст про те, що шлях збережено, і що вистачить 10 хвилин разом. Ні «сумує», ні «пропустив», ні таймерів.
  - Дитина, яка не грала ніколи, у лист не потрапляє; якщо таких усі — листа немає.
- **Автоматизація:** немає

#### TC-MAIL-004 — посилання з листа відкриває лише перемикачі, без входу

- **Пріоритет:** P1
- **Тип:** e2e
- **Передумови:** лист дайджесту, батьки не ввійшли на цьому пристрої
- **Кроки:**
  1. Натиснути «Відписатися від розсилки» в листі.
  2. Зняти «Розсилка про дитячий прогрес».
  3. Змінити в адресі кілька символів після `t=` і відкрити ще раз.
- **Очікування:**
  - Крок 1: сторінка «Розсилка» без входу, адреса замаскована (`m•••@gmail.com`), стрілки «назад» немає.
  - Крок 2: збережено; наступного тижня дайджест не приходить.
  - Крок 3: «Посилання з листа застаріло або пошкоджене…» і кнопка «Увійти в кабінет».
  - Із цим посиланням не відкривається ні кабінет, ні гра (токен — не сесія).
- **Автоматизація:** `ApiTest.theWeeklyDigestTellsTheWeekOnFridayEveningOnceAndCanBeSwitchedOff`

#### TC-MAIL-005 — відписка одним кліком із поштового клієнта

- **Пріоритет:** P2
- **Тип:** api
- **Кроки:**
  1. У Gmail натиснути «Відписатися» біля відправника дайджесту (або `POST /api/mail/unsubscribe?t=…&kind=digest`).
- **Очікування:**
  - Перемикач «Розсилка про дитячий прогрес» вимкнено; новини не зачеплено.
- **Автоматизація:** `ApiTest.theWeeklyDigestTellsTheWeekOnFridayEveningOnceAndCanBeSwitchedOff`

#### TC-MAIL-006 — власник бачить чергу листів і може переглянути дайджест акаунта

- **Пріоритет:** P2
- **Тип:** e2e
- **Передумови:** адмінка, `/admin/mail/outbox`
- **Кроки:**
  1. Відкрити «📬 Пошта» → «📤 Черга».
  2. Обрати акаунт → «Надіслати мені».
- **Очікування:**
  - Видно, чи сервер надсилає (`MAIL_SENDING`), ліміт на добу, лічильники (чекає / надіслано / не вдалося / відписались) і останні листи; у листа «не вдалося» — «Ще раз».
  - Крок 2: у черзі з’являється «Перегляд» на адресу власника (`FEEDBACK_TO`), тема починається з «[Перегляд для …]»; тиждень акаунта не зсувається.
- **Автоматизація:** `ApiTest.theWeeklyDigestTellsTheWeekOnFridayEveningOnceAndCanBeSwitchedOff`

#### TC-MAIL-007 — лист, що не пішов, пробується ще раз, але не нескінченно

- **Пріоритет:** P3
- **Тип:** api
- **Кроки:**
  1. Resend недоступний під час відправки.
- **Очікування:**
  - Лист лишається «чекає», наступні спроби через 5, 20, 45, 80 хв; після 5 спроб — «не вдалося», власник бачить причину.
  - Понад `MAIL_DAILY_LIMIT` (100) листів за добу не йде — решта чекає наступного дня.
- **Автоматизація:** немає

#### TC-MAIL-008 — листи родинам ідуть від hello@pulsarkids.com і записуються в «📬 Пошта»

- **Пріоритет:** P1
- **Тип:** api
- **Кроки:**
  1. Дочекатися дайджесту, рахунку або відповіді на лист із сайту.
  2. Адмінка → «📬 Пошта» → «💬 Листування».
- **Очікування:**
  - Відправник у листі — «Pulsar Kids <hello@pulsarkids.com>».
  - У «Листуванні» розмова з адресою отримувача: тема, текст, «📊 Щотижневий звіт» / «🧾 Рахунок» / «↩️ Відповідь…»; невдалий лист — «❌ не надіслано» з причиною.
- **Автоматизація:** `ApiTest.aLetterToHelloIsKeptInItsConversationAndTheOwnerAnswersFromHello`

#### TC-MAIL-009 — вхідний лист на hello@ з'являється в розмові

- **Пріоритет:** P1
- **Тип:** e2e
- **Передумови:** вхідні підключено (`docs/architecture/emails.md` → «Як підключити вхідні»)
- **Кроки:**
  1. Написати на `hello@pulsarkids.com` з будь-якої пошти, з фото.
  2. Відкрити адмінку.
- **Очікування:**
  - Біля «📬 Пошта» лічильник непрочитаних; у списку адреса з 📥 і темою; у розмові — текст, «📎 photo.jpg», кнопка «Показати вигляд листа».
  - Лист так само прийшов у Gmail власника.
  - Підроблений виклик `/api/mail/inbound` без підпису Resend відкидається (400).
- **Автоматизація:** `ApiTest.aLetterToHelloIsKeptInItsConversationAndTheOwnerAnswersFromHello`

#### TC-MAIL-010 — відповідь з адмінки

- **Пріоритет:** P2
- **Тип:** e2e
- **Кроки:**
  1. У розмові написати відповідь → «Надіслати відповідь».
- **Очікування:**
  - Лист іде з hello@, тема «Re: …», з'являється праворуч у розмові; вхідні листи розмови стають прочитаними.
- **Автоматизація:** `ApiTest.aLetterToHelloIsKeptInItsConversationAndTheOwnerAnswersFromHello`

#### TC-MAIL-011 — листи активації в поштових програмах

- **Пріоритет:** P2
- **Тип:** manual
- **Платформа:** Gmail (веб і телефон), Apple Mail, Outlook
- **Мова:** усі
- **Передумови:** після деплою «Шаблони листів»; тестовий підтверджений акаунт з увімкненими «Порадами й пропозиціями»
- **Кроки:**
  1. Створити акаунт, не створювати дитину, закрити вкладку на 15 хв.
  2. Відкрити лист «Майже готово…», натиснути кнопку.
  3. Створити дитину, не запускати гру 15 хв.
  4. Відкрити лист «<Ім'я>: профіль готовий!…», натиснути кнопку на тому ж пристрої, потім — на іншому.
- **Очікування:**
  - Лист 1 приходить через ~15 хв, кнопка відкриває кабінет одразу з майстром (і після входу, якщо сесії не було).
  - Лист 2 — з іменем дитини; на пристрої з сесією батьків гра відкривається сама; на іншому — вхід дитини з нікнеймом, лишається ввести PIN, потім одразу гра.
  - Кожен лист приходить один раз; уночі (21:30–08:30) — о 09:00; підвал з «Керувати листами або відписатися».
- **Автоматизація:** `api/src/test/java/com/pulsarkids/api/mail/ActivationRulesTest.java`; `docs/specs/features/activation-letters.feature` (@api @wip)

#### Історія змін

| Дата | Кейси | Що | Джерело |
|---|---|---|---|
| 2026-12-10 | TC-MAIL-011 | листи активації | `docs/archive/2026-12-10/[PK] SPEC_Child_Onboarding_Wizard_And_Activation_Emails_v1 (2).md` |
| 2026-12-01 | TC-MAIL-002 | звіт — розповідь замість таблиці чисел | `docs/archive/2026-12-01/[PK] SPEC_Email_Funnel_And_Weekly_Digest_v2` |
| 2026-11-20 | TC-MAIL-008…010 | відправник hello@, журнал листування, вхідні листи, відповідь з адмінки; TC-MAIL-006 — черга тепер у «📬 Пошта → 📤 Черга» | прохання власника 2026-11-20 |
| 2026-11-20 | TC-MAIL-001…007 | створено | `docs/archive/2026-11-20/ui_pulsar_kids_v2_0.md` ч. 1 |


## 📄 docs/test-cases/parents/parent-login.md

### Вхід батьків через Auth0: непідтверджена пошта

Код: `game/src/pages/auth/Auth0Login.tsx` (`freshVisit`, `WAITING_KEY`, `WAITING_MS`)

#### TC-PARENTLOGIN-001 — «Create a parent account» завжди відкриває реєстрацію

- **Пріоритет:** P1
- **Тип:** manual
- **Мова:** усі
- **Передумови:** нова скринька; на цьому пристрої вже почато реєстрацію, пошту НЕ підтверджено (на `/parent-login` було вікно «Please confirm your email first»).
- **Кроки:**
  1. Піти зі сторінки (напр. на `play.…/login`).
  2. Натиснути «Create a parent account →».
- **Очікування:**
  - Відкривається форма реєстрації Auth0, не вікно «Please confirm your email first».

#### TC-PARENTLOGIN-002 — вікно «підтвердіть пошту» живе лише на цій сторінці й до 10 хв

- **Пріоритет:** P1
- **Тип:** manual
- **Мова:** усі
- **Передумови:** як у TC-PARENTLOGIN-001.
- **Кроки:**
  1. Зареєструватися; з’являється «Please confirm your email first» — одне речення, без «As soon as you confirm it…» (прибрано 2026-11-25) — мовою, якою була форма Auth0.
  2. Підтвердити пошту в іншій вкладці, повернутися.
  3. Повторити реєстрацію з новою скринькою, не підтверджувати; оновити сторінку.
  4. Перейти на іншу сторінку (або закрити вкладку) і відкрити `/parent-login` знову.
- **Очікування:**
  - Крок 2: кабінет відкривається сам, без нового входу.
  - Крок 3: після оновлення в межах 10 хв вікно лишається.
  - Крок 4: вікна немає — звичайна форма входу Auth0. Те саме через 10 хв після першої появи вікна.
- **Автоматизація:** немає

#### Історія змін

| Дата | Кейси | Що | Джерело |
|---|---|---|---|
| 2026-11-18 | TC-PARENTLOGIN-001…002 | створено | запит власника (застрягле вікно підтвердження пошти) |

#### TC-PARENTLOGIN-VERIFIED — після підтвердження пошти кабінет відкривається без пароля

- **Передумови:** нова скринька; реєстрацію почато в цьому браузері, лист підтвердження прийшов.
- **Кроки:**
  1. Відкрити посилання з листа в тому самому браузері.
  2. На сторінці Auth0 «пошту підтверджено» натиснути кнопку повернення (або дочекатися переходу).
- **Очікувано:** відкривається `/parents/parent-login?verified=1` і одразу кабінет батьків — форма Auth0 з паролем не показується. В іншому браузері (без сесії Auth0) — звичайна форма входу.

#### TC-PARENTLOGIN-LOGOUT — кожен виходить на свій вхід

- **Кроки:** 1) У кабінеті батьків натиснути «Вийти». 2) У грі дитини (сесія дитини) вийти через меню.
- **Очікувано:** 1) після виходу — вхід батьків (форма Auth0), а не вхід дитини; 2) — вхід дитини `/play/login`.


## 📄 docs/test-cases/parents/plan-rhythm-programme.md

### Тест-кейси: програма PLAN_RHYTHM (ігри для платної родини)

Специфікація: `docs/specs/features/plan-rhythm-programme.feature`. Опис: `docs/architecture/emails.md` § «Програма PLAN_RHYTHM».

#### TC-RHY-001 — затихли

- **Пріоритет:** P1
- **Тип:** manual (prod, тестовий акаунт на платному плані)
- **Кроки:**
  1. Програму PLAN_RHYTHM увімкнено; діти акаунта не грали 5 днів.
  2. Дочекатися вечора 17:00–21:00 за часом акаунта (не п’ятниця).
  3. Відкрити лист і контакт у Brevo.
- **Очікування:** прийшов один лист `PLAN_RHYTHM-<гра>` мовою кабінету про гру, у яку діти ще не грали; тема починається з рядка стану «затихли», без імені дитини, без знижок; у контакті `PLAN_RHYTHM_SENT` має `гра=дата`, `PLAN_RHYTHM_STAGES` — `quiet-1=…`. Наступного вечора листа немає.

#### TC-RHY-002 — перед продовженням

- **Пріоритет:** P1
- **Тип:** manual (Stripe-пісочниця)
- **Кроки:** платний план, до списання 7 днів, діти грали 1–3 дні за місяць; дочекатися вечора.
- **Очікування:** лист етапу `renewal` без промокоду й знижки; другого такого листа в цьому періоді немає. Подарований чи скасований план — листа немає.

#### TC-RHY-003 — адмінка

- **Пріоритет:** P2
- **Тип:** manual
- **Кроки:** «Налаштування» → «Розсилка» → «Програма PLAN_RHYTHM»; «Пошта» → «Сценарії»; картка платного акаунта → «Листи».
- **Очікування:** вимикач показує кількість ігор у Brevo (18 після перенесення шаблонів); картка сценарію PLAN_RHYTHM з 18 шаблонами; на таймлайні — наступний лист PLAN_RHYTHM з позначкою «якщо діти не гратимуть».


## 📄 docs/test-cases/parents/plans.md

### Чотири плани, конфігуратор, закриті ігри

Область: parents
Код: `game/src/pages/admin/PlansPage.tsx`, `game/src/components/paywall/`, `game/src/components/hub/ClosedGameModal.tsx`, `api/…/service/PlansService.java`
Опис: `docs/architecture/plans.md`

Платформа всюди — телефон 390×844, якщо не сказано інше. Оплата — пісочниця, картка `4242 4242 4242 4242`.

#### TC-PLAN-001 — нова родина одразу на Безкоштовному

- **Пріоритет:** P1
- **Кроки:** зареєструвати новий акаунт → кабінет → «Акаунт».
- **Очікування:** план «Безкоштовний»; вікно планів саме не відкривається; у Stripe підписка `pulsar_free` на 0.

#### TC-PLAN-002 — вікно планів показує Базовий і Сімейний

- **Пріоритет:** P1
- **Кроки:** «Перейти на…» → перемкнути рік / місяць.
- **Очікування:** дві картки; у Базового ціна своя, пробного немає; у Сімейного — пробний і вибір дітей; без горизонтальної прокрутки.

#### TC-PLAN-003 — купити Базовий, потім перейти на Сімейний

- **Пріоритет:** P1
- **Кроки:** купити Базовий → вікно планів → Сімейний → оплатити.
- **Очікування:** після першої оплати план «Базовий»; після другої «Сімейний», підписка Базового закінчена, невикористане — на балансі клієнта в Stripe.

#### TC-PLAN-004 — скасування веде на Безкоштовний

- **Пріоритет:** P1
- **Передумови:** Сімейний, двоє дітей.
- **Кроки:** «Скасувати підписку» → причина → знижку не брати → вибрати дитину.
- **Очікування:** план діє до кінця періоду; сказано, кого й коли буде видалено; потім «Безкоштовний».

#### TC-PLAN-005 — конфігуратор з телефона

- **Пріоритет:** P1
- **Кроки:** `/admin/settings/plans` → «Ігри в планах» → рядок «Динозаври», стовпець «Безкоштовний» (на телефоні — пігулка «Безкоштовний») → заблюрити → повернути → заблюрити знову → «Зберегти зміни» внизу праворуч.
- **Очікування:** вбік нічого не прокручується; панель «Змінено: 1» з'являється, зникає після повернення; після збереження лічильник галактики менший на 1. `/admin/settings/showcase` веде сюди.

#### TC-PLAN-006 — закрита гра в дитини

- **Пріоритет:** P1
- **Передумови:** TC-PLAN-005, дитина на Безкоштовному.
- **Кроки:** торкнутися картки «Динозаври»; відкрити `/play/play/history/dinosaurs` за адресою.
- **Очікування:** картка стоїть останньою, уся трохи розмита, але читається, замок чіткий; дотик будь-де по картці; вікно з великим замком «Ця гра поки що закрита. Обери іншу!» озвучено, рядок для батьків — ні (і дотиком теж); єдина кнопка «Добре»; **жодних** планів, цін, посилань на оплату.

#### TC-PLAN-007 — замки фіч у кабінеті

- **Пріоритет:** P2
- **Передумови:** Безкоштовний або Базовий.
- **Очікування:** цілі, час гри, якість завдань і початковий рівень — із замком і кнопкою планів; у дитини теми, крім першої й поточної, — із замком.

#### TC-PLAN-008 — вечірній лист

- **Пріоритет:** P2
- **Кроки:** торкнутися закритої гри 3 рази з паузами понад 5 с; дочекатися 19:00–20:00 (лише де `MAIL_SENDING=on`).
- **Очікування:** один лист; кнопка відкриває вікно планів із підказкою про ігри (і після входу); «Розсилка» → вимкнути → листів немає.

#### TC-PLAN-009 — власник змінює план

- **Пріоритет:** P1
- **Кроки:** «Акаунти» → «Змінити план» → Максимальний; для акаунта з оплатою — Безкоштовний.
- **Очікування:** у кабінеті «Максимальний», без «Подарунок» і «VIP»; для платного — запобіжник, без підтвердження нічого не змінено.

#### TC-PLAN-010 — якість завдань

- **Пріоритет:** P2
- **Передумови:** Сімейний.
- **Кроки:** зіграти рівень, в одному завданні помилитись тричі → вийти → кабінет.
- **Очікування:** перших помилок +1, повторних +2, решта — «одразу».

#### TC-PLAN-011 — вікно планів саме

- **Пріоритет:** P1
- **Передумови:** платний режим; Безкоштовний показано в пейволі; родина на Безкоштовному.
- **Кроки:** увійти вперше; вийти й увійти вдруге; закрити ✕; перезавантажити; вийти й увійти втретє.
- **Очікування:** вперше вікна немає; вдруге відкривається з карткою «Ваш поточний план» і галочкою внизу; після перезавантаження немає; втретє знову є. На Базовому так само; на Сімейному (і на пробному) й Максимальному — ніколи.

#### TC-PLAN-012 — «Більше не показувати ці пропозиції»

- **Пріоритет:** P1
- **Кроки:** у вікні, що відкрилося саме, поставити галочку → ✕ (і окремо Escape) → вийти й увійти, також на іншому пристрої; натиснути «Змінити план».
- **Очікування:** саме вікно більше не відкривається; «Змінити план», лист про закриті ігри й посилання з оферою відкривають його, без галочки.

#### TC-PLAN-013 — число ігор на картці

- **Пріоритет:** P1
- **Кроки:** в адмінці закрити частину ігор у Безкоштовному → ціни на сайті й вікно планів (uk, en, pl).
- **Очікування:** «33 гри з 42» у Безкоштовному, «Усі 42 гри» у Базовому; схованих у «Доступності» ігор у числах немає.

#### TC-PLAN-014 — вікно планів: вибір і одна кнопка

- **Пріоритет:** P1
- **Кроки:** відкрити ціни на сайті й «Змінити план» у кабінеті (1440×780, 1280×700, 390×844; uk, en, pl; рік і місяць) → вибрати кожну картку → натиснути кнопку.
- **Очікування:** прокрутки немає; три картки однакової ширини, ціни по середині й на одному рівні; вибрана одна картка, кнопка називає її; поточний план позначено, кнопка для нього неактивна; на сайті кнопка веде на реєстрацію з обраним планом.

#### TC-PLAN-015 — картка плану йде за адмінкою

- **Пріоритет:** P1
- **Кроки:** у «Плани й фічі» вимкнути Базовому «Усі теми», увімкнути Безкоштовному «Прогрес і помилки», змінити хвилини й дітей → за хвилину відкрити ціни на сайті й у кабінеті (uk, en, pl).
- **Очікування:** рядки з'являються й зникають, числа ті самі; «Якісна озвучка» лише в Базовому; у тексті немає `{` чи `}`.

#### TC-PLAN-016 — кабінет на Безкоштовному

- **Пріоритет:** P2
- **Кроки:** кабінет батьків, 1280 і 390 px.
- **Очікування:** кнопка «Подивитися плани» праворуч із відступом; те, чого немає в плані, трохи розмите, але читається; цілі — щонайменше дві для прикладу; сходинки видно, змінити не можна; «Дозволи й підказки» відкриваються у вікні; іконки намальовані.

#### TC-PLAN-017 — кабінет на телефоні

- **Пріоритет:** P2
- **Кроки:** кабінет, підписка, дозволи, ігри й сходинки, закрита гра на 390 px; оплата Сімейного з додатковими дітьми (uk, en, pl).
- **Очікування:** «49,99 $ / рік» в один рядок; мітка стану в рядку з назвою; «назад» ліворуч від заголовка; швидкість — список; дозволи — по одній кнопці-перемикачу (дві колонки на десктопі); у підсумку оплати рядки мовою кабінету («План «Сімейний»», «Додаткові діти»); ігри «Скоро» — останні, після закритих; розділи відкриваються плавно.

#### TC-PLAN-018 — з платного на Безкоштовний лише скасуванням

- **Пріоритет:** P1
- **Кроки:** родина на Базовому, потім на Сімейному: «Змінити план», 1280 і 390 px.
- **Очікування:** картка «Безкоштовний» видима, з текстом «Перейти на цей план можна, лише скасувавши підписку», без кружка вибору; дотик її не вибирає. Внизу сторінки підписки — «Скасувати підписку», воно веде кроками TC-BILL-016.

#### TC-PLAN-019 — Сімейний → Базовий

- **Пріоритет:** P1
- **Тип:** manual (сервер — `plan-change.feature`)
- **Кроки:**
  1. Сімейний, 3 дитини: «Змінити план» → період → «Базовий» → «Перейти на план «Базовий»».
  2. Позначити двох дітей → «Видалити й перейти на «Базовий»».
  3. Сторінка підписки → «Залишити «Сімейний»» → «Так, залишити».
  4. Повторити з однією дитиною; повторити з неоплаченим поновленням.
- **Очікування:**
  - Крок 1: одне вікно: до якої дати діє Сімейний, з якої — Базовий і скільки коштує; список дітей. Причин і знижки немає. Кнопка неактивна, поки позначено менше двох.
  - Крок 2: план і діти ті самі до дати; під назвою — «План «Сімейний» діє до …, потім — план «Базовий». Тоді буде видалено: …»; замість «Змінити план» — «Залишити «Сімейний»»; місць дітей не видно, «Скасувати підписку» лишається.
  - Крок 3: «✓ «Сімейний» залишається», нікого не буде видалено.
  - Крок 4: без списку дітей; з неоплаченим — «Останню оплату не проведено…».

#### TC-PLAN-020 — кабінет: розміри, кнопки, вікна

- **Пріоритет:** P2
- **Кроки:** кабінет, налаштування акаунта, підписка, звук, вхід дитини; 390 і 1280 px; uk, en, pl.
- **Очікування:** усі «?» цілком на екрані; списки — наші, з клавіатури (стрілки, перші літери, Esc закриває лише список); кнопки секцій праворуч, двох видів; звук — вікно з перемикачами; час — смуги; на вході дитини є «Створити акаунт», «Вхід для батьків» і обидва посилання внизу; «Вийти» з кабінету веде на вхід батьків, з гри — на вхід дитини; ціни «/ міс», «/ рік», річна без знижки закреслена.

#### TC-PLAN-021 — картка плану: стан Максимального, ціна по центру

- **Пріоритет:** P3
- **Кроки:** кабінет з Максимальним планом і сторінка підписки; вікно планів і сторінка цін, 1280 px; uk, en, pl.
- **Очікування:** стан — «Активний» / «Active» / «Aktywny», слова «Назавжди» немає; пояснення одразу під назвою, без проміжку; ціна в рамці стоїть посередині по висоті в кожній картці, і «0 €» теж.


#### TC-PLAN-022 — власник дарує 1 або 2 місяці

- **Пріоритет:** P1
- **Передумови:** оплачений Сімейний (місяць).
- **Кроки:** `/admin` → «Акаунти» → акаунт → «Подарувати безкоштовно» → «2 місяці» → «Подарувати» → підтвердити; відкрити кабінет батьків трьома мовами.
- **Очікування:** вікно називає обидві дати оплати; у «План» — «🎁 безкоштовно до …», без «тріал»; вибір стає неактивним із причиною. У кабінеті статус «Активна», «Безкоштовно до …» і наступна оплата того дня за повною ціною; слів «пробний період» і «подарунок» немає. У Stripe — новий `trial_end`, нових рахунків із сумою немає.
- **Автоматизація:** BDD `admin-gift.feature`, `game/tests/gift-months.test.ts`, `PlanOfTest`

#### TC-PLAN-023 — кому подарунка не дати

- **Пріоритет:** P2
- **Кроки:** розгорнути акаунт на Безкоштовному, Максимальному, зі скасованим планом, з неоплаченим поновленням; перехід із Сімейного на Базовий.
- **Очікування:** кнопка неактивна, причину названо; для переходу на нижчий план відмовляє сервер, нічого не змінено.
- **Автоматизація:** частково — BDD `admin-gift.feature`

#### TC-PLAN-024 — вікно перед дією, якої план не дає

- **Пріоритет:** P1
- **Тип:** manual
- **Передумови:** платний режим увімкнено; акаунти: (а) Безкоштовний з 1 дитиною, (б) Базовий з 1 дитиною, (в) Сімейний з 3 зайнятими місцями з 3; мови uk, en, pl; 390 і 1280 px.
- **Кроки:**
  1. (а) «+ Додати дитину».
  2. Натиснути «Спробувати «Сімейний» безкоштовно».
  3. (а) На закритій секції (цілі, екранний час, прогрес, початковий рівень) — «Подивитися плани».
  4. (б) «+ Додати дитину».
  5. (в) «+ Додати дитину» → «Додати місце».
  6. У кожному вікні — ✕, Escape, дотик повз вікно.
- **Очікування:**
  - Крок 1: спершу вікно в стилі бренду (лого Pulsar Kids, ✕), а не одразу плани: жовта плашка «Ви досягли ліміту безкоштовного плану!», заголовок «Перейдіть на план «Сімейний», щоб додати ще одну дитину», рядок «7 днів безкоштовно • далі {ціна} / … • Скасувати будь-коли» (дні й ціна — зі Stripe, валюта за країною), до 4 рядків «що входить» зі Stripe із зеленими галочками, кнопка «Спробувати «Сімейний» безкоштовно →», під нею «Без ризику • 7 днів безкоштовно • Перше списання — лише після пробного періоду».
  - Крок 2: вікно зникає, відкривається оплата «Сімейного»; з неї можна повернутися до всіх планів.
  - Крок 3: плашка «Це є в плані «Сімейний»», заголовок — про саме цю дію (цілі / екранний час / прогрес / рівень).
  - Крок 4: плашка «Ви досягли ліміту плану «Базовий»!», тріалу немає: ціна, «Скасувати будь-коли», кнопка «Перейти на «Сімейний» →».
  - Крок 5: плашка «У плані зайняті всі місця: 3 дитини», заголовок «Додайте місце для 4-ї дитини» (en — «a 4th child», pl — «4. dziecka»), «+{ціна додаткової дитини} / … за місце»; кнопка відкриває вікно «скільки місць додати» (як раніше), після оплати — форма нової дитини.
  - Крок 6: вікно закривається, нічого не змінено; GA4 — `paywall_view` з `reason` `upsell_children` / `upsell_goals` / … / `upsell_seat`.
- **Автоматизація:** немає (потрібен Stripe)

#### Історія змін

| Дата | Кейси | Що | Джерело |
|---|---|---|---|
| 2026-11-29 | TC-PLAN-001…010 | Створено | `docs/archive/2026-11-29/[PK] SPEC_Four_Tier_Stripe_Paywall_And_Admin_Configurator_v1` |
| 2026-11-30 | TC-PLAN-011…013 | Створено | `docs/specs/features/plan-offer.feature` |
| 2026-11-30 | TC-PLAN-014 | Створено | Зразок власника: одна кнопка, без прокрутки |
| 2026-11-30 | TC-PLAN-006, 015, 016 | Картка за адмінкою, кабінет, закрита гра | Скриншоти власника |
| 2026-11-30 | TC-PLAN-017 | Створено | Скриншоти власника |
| 2026-11-30 | TC-PLAN-018, 019 | Створено | `docs/specs/features/plan-change.feature` |
| 2026-11-30 | TC-PLAN-020 | Створено | Скриншоти власника |
| 2026-11-30 | TC-PLAN-021 | Створено | Скриншоти власника |
| 2026-12-11 | TC-PLAN-024 | Створено | Зразок власника: вікно «Ви досягли ліміту…» перед дією |


## 📄 docs/test-cases/parents/printables.md

### Аркуші для друку

Область: site
Код: `website/src/scripts/printables/`, `website/build/extras.ts` (сторінка `/worksheets/`), `game/src/core/printables/` (дані), `packages/catalog/src/printables.json`
Опис: `CLAUDE.md` → «Printables»

#### TC-PRINT-001 — сторінка сайту, мовою сайту, з шапкою

- **Пріоритет:** P1
- **Тип:** e2e
- **Платформа:** десктоп і телефон
- **Кроки:**
  1. На `pulsarkids.com/pl/` натиснути «🖨 Karty do druku» у шапці.
  2. Відкрити старе посилання `parents.…/printables`.
- **Очікування:**
  - Відкривається `pulsarkids.com/pl/worksheets/` польською, з шапкою сайту (логотип веде на головну, меню мов); ліворуч налаштування, праворуч аркуші A4 (на телефоні — одне під одним); розділу «Готові аркуші за темами» немає.
  - Старе посилання переводить на `/worksheets/` мовою відвідувача; вхід не потрібен.
  - Теми лише дві: «Математика» і «Прапори».
- **Автоматизація:** немає

#### TC-PRINT-002 — зміни налаштувань одразу оновлюють аркуш

- **Пріоритет:** P1
- **Тип:** e2e
- **Кроки:**
  1. Зняти «Віднімання», поставити «Множення».
  2. Пересунути повзунок складності від 5–6 до 9–10.
- **Очікування:**
  - Під повзунком п'ять віків (5–6 … 9–10), вибраний виділено; під ним одразу «Сторінки» — без рядка «Вік …», опису й «Розташування»; вибраний вік — у шапці аркуша.
  - Кожна дія — в один рядок («Віднімання (−)» не переноситься), по дві в ряд.
  - Аркуш оновлюється одразу: приклади в рядок, дії чергуються; на 5–6 суми в межах 10, на 6–7 у межах 20 без переходу через десяток, на 9–10 — до 1000.
- **Автоматизація:** `game/tests/printables.test.ts`, `website/tests/printables.test.ts`

#### TC-PRINT-003 — друк лише аркушів, з відповідями в кінці

- **Пріоритет:** P1
- **Тип:** manual
- **Кроки:**
  1. Поставити «Зі сторінкою відповідей», стрілкою ▲ — 3 сторінки.
  2. Натиснути «🖨 Друкувати».
- **Очікування:**
  - У попередньому перегляді друку рівно 4 сторінки: 3 аркуші A4 і сторінка відповідей, без шапки, меню й кнопок сайту, без порожньої сторінки в кінці.
  - Унизу кожного аркуша — логотип, «Pulsar Kids», адреса кабінету батьків і QR-код, без речення «Скануйте QR-код…».
- **Автоматизація:** немає

#### TC-PRINT-004 — кількість сторінок 1–10

- **Пріоритет:** P2
- **Тип:** e2e
- **Кроки:**
  1. Натискати ▲ понад 10 разів; ввести в поле 25; ввести 0.
- **Очікування:**
  - Більше 10 і менше 1 не стає: ▲ вимикається на 10, ▼ — на 1, введене число обрізається до 1…10.
- **Автоматизація:** `website/tests/printables.test.ts`

#### TC-PRINT-005 — аркуш прапорів

- **Пріоритет:** P1
- **Тип:** e2e
- **Кроки:**
  1. Вибрати «Прапори» (або відкрити `/worksheets/?subject=flags`), вік 5–6, 2 сторінки.
- **Очікування:**
  - На сторінці 12 різних прапорів із лінією під кожним і завданням «Напиши під кожним прапором назву країни»; на 5–6 лише 15 найвідоміших.
  - Сторінка відповідей — прапор і назва країни мовою сторінки сайту.
- **Автоматизація:** `website/tests/printables.test.ts`

#### TC-PRINT-006 — QR-код веде до реєстрації батьків

- **Пріоритет:** P1
- **Тип:** manual
- **Кроки:**
  1. Відсканувати QR-код з аркуша телефоном.
- **Очікування:**
  - Відкривається `pulsarkids.com/parents/parent-login?utm_source=printable&utm_medium=print&signup=1` — форма реєстрації; новий акаунт рахується з джерелом `printable`.
- **Автоматизація:** немає

#### Історія змін

| Дата | Кейси | Що | Джерело |
|---|---|---|---|
| 2026-11-12 | TC-PRINT-001…004 | створено | `docs/archive/2026-11-12/1/PRD Update v4.1_ Game Shop, Flags Loop & Global Tap-to-Read.md` |
| 2026-11-12 | TC-PRINT-001…006 | лише математика й прапори, 5 віків, сторінки 1–10 стрілками, QR і логотип на кожному аркуші, без наборів дитини | запит власника |
| 2026-11-12 | TC-PRINT-001…005 | аркуші — сторінка сайту `/worksheets/` мовою сайту з його шапкою, а не кабінету батьків | запит власника |
| 2026-11-13 | TC-PRINT-001…003 | без «Готових аркушів за темами», рядка віку з описом, «Розташування» і речення про QR; дії в один рядок | `docs/new/2` (скриншоти власника) |


## 📄 docs/test-cases/parents/promo-codes.md

### Промокоди й партнерські посилання

Область: parents
Код: `api/…/promo/web/PromoController.java`, `api/…/service/billing/subscription/` (`signedIn`, `takeCode`, `codeView`, `freeSubscription`), `game/src/core/app/promo.ts`, `game/src/pages/auth/PromoBanner.tsx`, `game/src/components/parent/AccountSettingsModal.tsx`
Опис: `docs/architecture/promo-codes.md`, `docs/architecture/api-code-implementation/billing.md`

Промокод партнера — промокод Stripe. Кейси проходять на пісочниці Stripe (🧪 тестовий режим).

#### TC-PROMO-001 — власник створює код у Stripe

- **Пріоритет:** P1
- **Тип:** manual
- **Передумови:** пісочниця Stripe
- **Кроки:**
  1. Stripe → Coupons → `FREE_100_FOREVER` → **+ Add promotion code**: код `OLENA_FREE`, ліміт 1, metadata `app = pulsar-kids`, `partner = Олена`.
  2. Відкрити `https://pulsarkids.com/parents/parent-login?promo=olena_free`.
- **Очікування:**
  - Крок 2: банер «✨ Активовано партнерське запрошення OLENA_FREE — …безкоштовно назавжди!» (регістр літер не важить).
- **Автоматизація:** `docs/specs/features/promo-codes.feature` (@api @stripe, @ui @stripe)

#### TC-PROMO-002 — реєстрація за посиланням партнера дає Family безкоштовно назавжди

- **Пріоритет:** P1
- **Тип:** manual
- **Передумови:** код з TC-PROMO-001, не використаний
- **Кроки:**
  1. Зареєструватися за посиланням `…/parent-login?promo=OLENA_FREE`.
  2. Кабінет → «Акаунт».
  3. Stripe → Customers → цей клієнт; Coupons → `FREE_100_FOREVER` → код → Redemptions.
- **Очікування:**
  - Крок 2: план Family у подарунок, пейвол не з'являється.
  - Крок 3: у клієнта підписка Family на 0 зі знижкою коду, metadata `signup_promo = OLENA_FREE`; у коду `times_redeemed = 1`, код неактивний.
- **Автоматизація:** `ApiTest.aCodeFreeForEverIsRedeemedAndCountedByStripeAndTheCodesAFamilyCameWithAreOnItsCustomer`

#### TC-PROMO-003 — неактивний чи використаний код не заважає зареєструватися

- **Пріоритет:** P1
- **Тип:** manual
- **Кроки:**
  1. Відкрити посилання з кодом, вичерпаним у TC-PROMO-002 (або вимкненим у Stripe).
  2. Зареєструватися.
- **Очікування:**
  - Крок 1: «Промокод … уже неактивний — але зареєструватися можна, як завжди.»
  - Крок 2: акаунт створено, плану немає.
- **Автоматизація:** `promo-codes.feature` (@api @stripe «Одноразовий код отримує лише перша родина»; @ui «Посилання з неактивним кодом…»)

#### TC-PROMO-004 — код, введений у кабінеті

- **Пріоритет:** P2
- **Тип:** manual
- **Передумови:** поле «Промокод» у налаштуваннях акаунта зараз приховано (власник, 2026-11-21) — кейс для дня, коли його повернуть; сервер (`POST /api/promo`) уже працює зі Stripe.
- **Кроки:**
  1. Кабінет → «Налаштування акаунта» → «Промокод» → ввести новий код `FREE_100_FOREVER` з лімітом 1.
- **Очікування:**
  - «✨ Готово! Ваш акаунт тепер безкоштовний назавжди.»; план Family у подарунок. Для знижкового коду — «✅ Промокод застосовано.», і знижку дає оплата.

#### TC-PROMO-005 — хто з яким кодом прийшов

- **Пріоритет:** P2
- **Тип:** manual
- **Кроки:**
  1. Створити в Stripe знижковий код `MARIA_KIDS` (−20 %) з `app = pulsar-kids`.
  2. Зареєструватися за `…/parent-login?promo=MARIA_KIDS`.
  3. Адмінка → «Акаунти» → цей акаунт.
- **Очікування:**
  - Крок 3: під адресою «🎫 MARIA_KIDS»; у розгорнутому рядку «Промокод: MARIA_KIDS» і кнопка «Відкрити в Stripe» (клієнт з metadata `signup_promo`).
  - Оплата Family для цього акаунта сама застосовує −20 %.

#### Історія змін

| Дата | Кейси | Що | Джерело |
|---|---|---|---|
| 2026-11-24 | TC-PROMO-001…005 | коди — промокоди Stripe; власних кодів, «довічного» подарунка й сторінки «Промокоди» в адмінці більше немає; TC-PROMO-006 (🎁) прибрано | рішення власника 2026-11-24 |
| 2026-11-21 | TC-PROMO-004 | поле промокоду в налаштуваннях акаунта приховано | запит власника 2026-11-21 |
| 2026-11-20 | TC-PROMO-001…006 | створено | `docs/archive/2026-11-20/ui_pulsar_kids_v2_0.md` ч. 3 |


## 📄 docs/test-cases/parents/showcase-offers.md

### Вітрина й акції: тема, стрічка, офери, розклад

Область: parents | site
Код: `api/…/core/Showcase.java`, `api/…/web/AdminShowcaseController.java`, `game/src/pages/admin/ShowcasePage.tsx`, `game/src/components/paywall/{PromoTicker,PlanCards}.tsx`, `website/src/scripts/ticker.ts`, `website/src/plans.ts`
Опис: `docs/architecture/showcase-themes-and-offers.md`

Те, що перевіряють машини (офери періодів, купони в Checkout, відсоток стрічки, розклад, доступ), описано в `docs/specs/features/showcase-offers.feature`. Тут — те, що видно на екрані.

#### TC-SHOW-001 — Black Friday на сайті: стрічка над шапкою на кожній сторінці
- **Пріоритет:** P1
- **Тип:** manual
- **Платформа:** телефон 390×844, десктоп
- **Мова:** усі
- **Передумови:** білінг 🧪 Тестовий; «🎨 Стиль сайту та пейволу» → Black Friday, стрічка увімкнена, відсоток «Авто»; «🧩 Плани та вітрина → Вітрина й акції» → місяць і рік «Black Friday» → Зберегти.
- **Кроки:**
  1. Відкрити головну `/`, `/uk/`, `/pl/`, сторінку гри в `/games/…`, `/pricing/`, `/terms/`.
- **Очікування:**
  - Над шапкою фіолетова стрічка із золотим текстом: uk «BLACK FRIDAY · Знижки до 50% на план «Сімейний» · Без ліміту 15 хвилин на день», pl «BLACK FRIDAY · Zniżki do 50% na plan „Rodzinny” · Bez limitu 15 minut dziennie», en «BLACK FRIDAY · Up to 50% off the Family plan · No 15-minute daily cap».
  - Текст повільно біжить ліворуч.
- **Автоматизація:** `website/tests/site.test.ts` (стрічка є на кожній сторінці, тексти з `{percent}`); показ — немає.

#### TC-SHOW-002 — Стрічка без руху з «Зменшити рух»
- **Пріоритет:** P2
- **Тип:** manual
- **Платформа:** телефон (iOS: Параметри → Доступність → Рух → Зменшити рух)
- **Мова:** uk
- **Передумови:** як TC-SHOW-001.
- **Кроки:**
  1. Увімкнути «Зменшити рух», відкрити `/uk/`.
  2. Увійти в кабінет батьків новим акаунтом і відкрити вікно планів.
- **Очікування:**
  - Стрічка стоїть посередині, текст переноситься, руху немає — і на сайті, і у вікні планів.
- **Автоматизація:** немає

#### TC-SHOW-003 — Сторінка цін і вікно планів у Black Friday: бейджі −50 % і −46 %
- **Пріоритет:** P1
- **Тип:** manual
- **Платформа:** телефон 390×844
- **Мова:** uk
- **Передумови:** як TC-SHOW-001; відвідувач з Польщі (або US, EU, CA).
- **Кроки:**
  1. Відкрити `/pricing/`.
  2. Перемкнути «Щомісяця» / «Щороку».
  3. Увійти новим акаунтом, відкрити вікно планів.
- **Очікування:**
  - На перемикачі: «Щомісяця −50%», «Щороку −46%» (в Україні −45%).
  - Місяць: закреслено 19,99 zł, велика ціна 9,99 zł «перший місяць», нижче «далі 19,99 zł на місяць».
  - Рік: закреслена місячна ціна, велика — ціна на місяць першого року, нижче «129,99 zł перший рік · далі 199,99 zł на рік».
  - Картка «Сімейний» темна космічна, з золотою рамкою, золоті бейджі.
  - Угорі вікна планів — та сама стрічка.
- **Автоматизація:** `website/tests/site.test.ts` («the season (Black Friday)…»), `packages/plans/tests/showcase.test.ts`

#### TC-SHOW-004 — Classic: нічого акційного
- **Пріоритет:** P1
- **Тип:** manual
- **Платформа:** телефон 390×844
- **Мова:** усі
- **Передумови:** вітрина за замовчуванням (Classic, обидва періоди «Стандарт»), акцій немає.
- **Кроки:**
  1. Відкрити `/uk/`, `/pricing/`, вікно планів у кабінеті.
- **Очікування:**
  - Стрічки немає, картка Family звичайна.
  - На перемикачі лише «Щороку −17%» (в Україні −16%), на місяці бейджа немає; місячна картка — «−30%» на перший місяць.
- **Автоматизація:** `website/tests/site.test.ts`

#### TC-SHOW-005 — Лише один період: без перемикача
- **Пріоритет:** P2
- **Тип:** manual
- **Платформа:** телефон 390×844
- **Мова:** uk
- **Передумови:** «🧩 Плани та вітрина → Вітрина й акції» → місяць «Вимкнено», рік «Black Friday» → Зберегти.
- **Кроки:**
  1. Відкрити `/pricing/` і вікно планів у кабінеті.
  2. «Розпочати пригоду» → оплата.
- **Очікування:**
  - Перемикача періоду немає, картка Family показує ціну за рік.
  - Форма оплати — річна, зі знижкою −35 % на перший рік.
- **Автоматизація:** `docs/specs/features/showcase-offers.feature` (API), `website/tests/site.test.ts` (без перемикача)

#### TC-SHOW-006 — Адмінка: свій відсоток і «Авто»
- **Пріоритет:** P2
- **Тип:** manual
- **Платформа:** десктоп
- **Мова:** uk
- **Передумови:** Black Friday, обидва періоди «Black Friday».
- **Кроки:**
  1. «⚙ Налаштування → 🎨 Стиль сайту та пейволу»: вписати 40 → Зберегти.
  2. Натиснути «Авто (50%)» → Зберегти.
  3. Вписати 0 або 100 → Зберегти.
- **Очікування:**
  - Прев'ю трьома мовами одразу показує 40, потім 50.
  - На сайті після оновлення сторінки — «до 40%», потім «до 50%».
  - 0 і 100 не зберігаються: «Відсоток у стрічці — ціле число від 1 до 99 або «Авто».».
- **Автоматизація:** `showcase-offers.feature` («Відсоток стрічки», «Свій відсоток — лише від 1 до 99»)

#### TC-SHOW-007 — Розклад: акція вмикається й вимикається сама
- **Пріоритет:** P1
- **Тип:** manual
- **Платформа:** десктоп
- **Мова:** uk
- **Передумови:** звичайна вітрина Classic.
- **Кроки:**
  1. «🧩 Плани та вітрина → Вітрина й акції → 🗓 Розклад акцій → + Запланувати акцію»: початок — через 3 хвилини, кінець — через 10 хвилин (Київ) → «Зберегти зміни» внизу праворуч.
  2. Чекати початку, оновити `/uk/` і вікно планів.
  3. Чекати кінця, оновити.
- **Очікування:**
  - До початку — Classic; акція позначена «заплановано».
  - Після початку — Black Friday, стрічка, бейджі −50 % / −46 %; акція «йде зараз»; рядок «Зараз діє: акція …».
  - Після кінця — знову Classic; акція «завершено».
- **Автоматизація:** `showcase-offers.feature` («Запланована акція діє лише у своєму вікні»)

#### TC-SHOW-008 — Розклад: перетин і «Завершити зараз»
- **Пріоритет:** P2
- **Тип:** manual
- **Платформа:** десктоп
- **Мова:** uk
- **Передумови:** запланована акція «Black Friday 2026» 27.11–01.12.
- **Кроки:**
  1. Додати другу акцію 28.11–29.11 → Зберегти.
  2. Поки акція йде, натиснути «Завершити зараз» → підтвердити.
- **Очікування:**
  - Друга акція не зберігається: «Ця акція перетинається з іншою.».
  - Після «Завершити зараз» вітрина одразу звичайна, акція — «завершено» з кінцем у цю хвилину.
- **Автоматизація:** `showcase-offers.feature`

#### Історія змін
| Дата | Кейси | Що | Джерело |
|---|---|---|---|
| 2026-11-26 | TC-SHOW-001…008 | створено | `docs/archive/2026-11-26/[PK] ARCH_Site_Themes_And_Offer_Manager_v1` |


## 📄 docs/test-cases/platform/availability.md

### Видимість ігор і галактик

Область: platform
Код: `api/…/core/Availability.java`, `game/src/core/app/availability.ts`, `game/src/pages/admin/PlansPage.tsx`, `availabilityParts.tsx`, `availabilityDraft.ts`, `game/src/components/hub/TaskCard.tsx`
Опис: `docs/architecture/code-guide/availability.md`

#### TC-AVAIL-001 — Сховану в адмінці гру дитина не бачить

- **Пріоритет:** P1
- **Тип:** e2e
- **Мова:** усі
- **Передумови:** `/admin/settings/plans` → «Ігри в планах», гра «Магазин» (`math:shop`), стовпець «Доступність» → «🚫 Вимкнено», збережено.
- **Кроки:**
  1. Відкрити гру дитини (після перезавантаження), галактика «Математика».
  2. Відкрити `/play/math/shop` напряму.
- **Очікування:**
  - Картки «Магазин» у хабі немає.
  - Пряма адреса відповідає «гру не знайдено».
- **Автоматизація:** `api/src/test/java/com/pulsarkids/api/core/RulesTest.java`

#### TC-AVAIL-002 — Гра з датою, «не показувати до дня»

- **Пріоритет:** P1
- **Тип:** api
- **Мова:** усі
- **Передумови:** гра → шестерня в «Доступності» → «📅 З дати…», день — завтра, «До цього дня» → «🚫 Не показувати».
- **Кроки:**
  1. Сьогодні: відкрити хаб.
  2. Завтра після 00:00 за Києвом: відкрити хаб (або повернутися у вкладку через годину й більше).
- **Очікування:**
  - Сьогодні картки немає; `GET /api/health` → `availability.games.hidden` містить гру.
  - Завтра картка є й грається.
- **Автоматизація:** `RulesTest.beforeItsDayAGameIsWhatTheOwnerChoseAndFromItOpen`, `ApiTest.whatIsOfferedDependsOnTheCountry`

#### TC-AVAIL-003 — Гра з датою, «показувати з написом»

- **Пріоритет:** P1
- **Тип:** e2e
- **Мова:** усі
- **Передумови:** гра → шестерня в «Доступності» → «📅 З дати…», день — 1 грудня, «До цього дня» → «⏳ Показувати замкненою з написом».
- **Кроки:**
  1. Відкрити хаб до 1 грудня, натиснути картку.
- **Очікування:**
  - Картка замкнена, на значку й кнопці — «Відкриється 1 грудня» / «Opens December 1» / «Otwarcie 1 grudnia», кнопка з 📅.
  - Голос каже «<гра>. Ця гра відкриється 1 грудня»; гра не запускається.
  - `GET /api/health` → `availability.games.opens` = `{ "<module>:<sub>": "YYYY-MM-DD" }`.
- **Автоматизація:** `RulesTest`, `ApiTest`

#### TC-AVAIL-004 — Гра з датою, «показувати вже зараз»

- **Пріоритет:** P3
- **Тип:** api
- **Передумови:** «📅 З дати…», «До цього дня» → «✅ Показувати й відкрити вже зараз».
- **Очікування:** гра відкрита й до дня, і після нього.
- **Автоматизація:** `RulesTest`

#### TC-AVAIL-005 — Галактика без жодної видимої гри ховається

- **Пріоритет:** P1
- **Тип:** e2e
- **Передумови:** у галактиці «Екологія» кожна гра → «🚫 Вимкнено» (або «З дати…» + «Не показувати»), сама галактика — «✅ Увімкнено».
- **Кроки:**
  1. Відкрити хаб, відкрити вибір галактики.
- **Очікування:**
  - «Екології» немає в списку; хаб відкриває першу з тих, що є.
  - В адмінці в заголовку розділу — «Увімкнено: 0 з …».
  - Досить відкрити (чи позначити «Незабаром») одну гру — галактика повертається.
- **Автоматизація:** немає

#### TC-AVAIL-006 — Галактика з датою

- **Пріоритет:** P2
- **Тип:** e2e
- **Передумови:** рядок «Усі разом», шестерня → «📅 З дати…», «Показувати замкненою з написом».
- **Очікування:** у виборі галактики — «з 1 грудня» замість «скоро»; на місці ігор — «Планети тут відкриються 1 грудня! 🚀». Із дня — звичайна галактика.
- **Автоматизація:** `RulesTest` (серверна частина)

#### TC-AVAIL-007 — Схована гра зникає з публічного сайту, числа перераховуються

- **Пріоритет:** P1
- **Тип:** e2e
- **Мова:** усі
- **Передумови:** на сервері задано `SITE_BUILD_TOKEN`; гра «Магазин» → «🚫 Вимкнено», «Зберегти».
- **Кроки:**
  1. Подивитися повідомлення під «Збережено».
  2. Через 5 хвилин відкрити `pulsarkids.com/games/`, `/games/math/`, `/games/math/shop/`, `sitemap.xml`, `llms.txt`.
- **Очікування:**
  - В адмінці: «Сайт pulsarkids.com перезбирається…»; у GitHub — запуск «Site availability».
  - Сторінки гри немає (404), картки в списках немає, у `sitemap.xml` і `llms.txt` її немає.
  - Число ігор у заголовку, на головній і на картці «Математика» на одну менше.
- **Автоматизація:** `website/tests/availability.test.ts`, `ApiTest.whatIsOfferedDependsOnTheCountry`

#### TC-AVAIL-008 — Розділ без ігор зникає з сайту

- **Пріоритет:** P2
- **Тип:** e2e
- **Передумови:** усі ігри галактики сховано (або сама галактика), збережено, сайт перезібрався.
- **Очікування:** немає сторінки `/games/<галактика>/`, картки галактики на головній і посилання на неї в підвалі; число галактик менше.
- **Автоматизація:** `website/tests/availability.test.ts`

#### TC-AVAIL-009 — Гра з датою з'являється на сайті в свій день

- **Пріоритет:** P2
- **Тип:** manual
- **Передумови:** гра «📅 З дати…» на завтра (будь-який режим «до дня», крім «показувати вже»).
- **Очікування:** сьогодні сторінки немає; після нічного запуску «Site availability» (00:05 за Києвом) сторінка є, числа більші на одну. Якщо правила не змінились, нічний запуск завершується за кілька секунд без збірки.
- **Автоматизація:** немає

#### TC-AVAIL-010 — Гра «тільки в Польщі» має сторінку на сайті

- **Пріоритет:** P3
- **Тип:** api
- **Очікування:** `GET /api/site/build` не містить її в `hidden`: сайт один для всіх країн, тож гра, доступна хоч десь, на ньому є.
- **Автоматизація:** `ApiTest.whatIsOfferedDependsOnTheCountry`

#### TC-AVAIL-011 — стовпець «Доступність» вимикає гру для всіх планів

- **Пріоритет:** P1
- **Тип:** e2e
- **Кроки:** `/admin/settings/plans` → «Ігри в планах»: вимкнути гру; увімкнути; вимкнути «Усі разом»; шестерня → «З дати…» → «Готово»; «Скасувати». Відкрити `/admin/settings/availability`. 390 і 1280 px.
- **Очікування:**
  - У вимкненої гри всі чотири плани неактивні, лічильники її не рахують; увімкнена назад — без змін до збереження (панель зникає).
  - «Усі разом» вимикає розділ: неактивні й вимикачі його ігор, і плани.
  - На вимикачі написано умову («📅 з 01.12.2026», «⏳ Незабаром»); «Скасувати» повертає все.
  - Пункту «Доступність» ліворуч немає; стара адреса веде на «Ігри в планах»; Вбік нічого не прокручується.
- **Автоматизація:** `plans-configurator.feature`, `game/tests/availability-draft.test.ts`

#### TC-AVAIL-012 — стовпець «Країни»

- **Пріоритет:** P1
- **Тип:** e2e
- **Кроки:** «Ігри в планах» → «Країни» гри → «Лише в…» → Польща → «Готово» → «Зберегти»; «Крім…»; «Лише в…» без жодної країни → «Готово»; «Регіони» у вікні → додати; «Налаштування» → «Основне» → «Мови за країнами». 390 і 1280 px.
- **Очікування:**
  - На кнопці — «Лише: PL», «Крім: …», без країн — знову «Усюди»; у заголовку розділу «Обмежено: 1». У вимкненої гри кнопка неактивна, а країни зберігаються.
  - Дитина з Польщі гру бачить, з іншої країни — ні.
  - На телефоні країни стоять під вимикачем. Вкладки «Країни й мови» немає; мови зберігаються окремою кнопкою й не зачіпають правил ігор.
- **Автоматизація:** `plans-configurator.feature`, `game/tests/availability-draft.test.ts`

#### Історія змін

| Дата | Кейси | Що | Джерело |
|---|---|---|---|
| 2026-11-17 | TC-AVAIL-001…006 | створено: дата відкриття гри й галактики, ховання порожньої галактики | запит власника |
| 2026-11-17 | TC-AVAIL-007…010 | публічний сайт будується з правил адмінки, перезбірка після збереження й щоночі | запит власника |
| 2026-11-30 | TC-AVAIL-001…006, 011, 012 | «Доступність» і «Країни» — стовпці в «Ігри в планах» | Скриншоти власника |


## 📄 docs/test-cases/platform/avatar.md

### Аватар дитини

Область: platform
Код: `game/src/components/avatar/ChildAvatar.tsx`, `game/src/core/child/avatars.ts`, `game/src/components/hub/ChildDrawer.tsx`
Опис: `docs/architecture/child-avatar.md`

#### TC-AVATAR-001 — шість героїв статі дитини, вибір одразу видно

- **Пріоритет:** P1
- **Тип:** e2e
- **Мова:** усі
- **Передумови:** дитина-дівчинка (кабінет батьків → стать)
- **Кроки:**
  1. Відкрити шторку профілю (аватар угорі ліворуч).
  2. Торкнутися аватара вгорі шторки (з олівцем ✏️).
  3. У вікні «Обери свого героя» торкнутися четвертої дівчинки.
- **Очікування:**
  - Окремого розділу з аватарами в шторці немає.
  - Вікно відкривається поверх шторки (не притемнене): шість намальованих дівчаток на круглих підкладках кольору теми, поточна — з рамкою.
  - Після вибору вікно закривається; нова дівчинка одразу вгорі шторки й у шапці хабу; після перезавантаження й на іншому пристрої — та сама.
- **Автоматизація:** немає

#### TC-AVATAR-002 — зміна статі в кабінеті показує героїв іншої статі

- **Пріоритет:** P2
- **Тип:** e2e
- **Мова:** усі
- **Передумови:** дитина з обраним аватаром-дівчинкою
- **Кроки:**
  1. Кабінет → змінити стать на «хлопчик», зберегти, відкрити гру.
- **Очікування:**
  - Аватар — перший хлопчик; у вікні вибору шість хлопчиків.
- **Автоматизація:** немає

#### TC-AVATAR-004 — у пробній грі три дівчинки й три хлопчики (не виконувати: пробну гру вимкнено 2026-11-24)

- **Пріоритет:** P1
- **Тип:** e2e
- **Мова:** усі
- **Передумови:** пробна гра (без входу)
- **Кроки:**
  1. Відкрити шторку профілю, торкнутися аватара з олівцем ✏️.
  2. Обрати хлопчика.
- **Очікування:**
  - У вікні «Обери свого героя» перший ряд — три дівчинки, другий — три хлопчики.
  - Обраний хлопчик одразу вгорі шторки й у шапці хабу.
- **Автоматизація:** немає

#### TC-AVATAR-003 — аватарки у вікні вибору плавають

- **Пріоритет:** P3
- **Тип:** manual
- **Платформа:** iPhone (на Android, `data-perf='lite'`, у вікнах нічого не рухається — так задумано)
- **Кроки:**
  1. Торкнутися аватара в шторці.
- **Очікування:**
  - Усі шість аватарок легко погойдуються вгору-вниз, кожна у своєму ритмі; обрана (з обідком) — вище й швидше.
- **Автоматизація:** немає

#### Історія змін

| Дата | Кейси | Що | Джерело |
|---|---|---|---|
| 2026-11-20 | TC-AVATAR-001, 002 | створено | `docs/archive/2026-11-20/mvp.md` (зі змінами власника) |
| 2026-11-20 | TC-AVATAR-001, 002 | змінено: вибір — у вікні з аватара шторки, розділу немає | рішення власника 2026-11-20 |
| 2026-11-21 | TC-AVATAR-003 | створено: аватарки плавають | запит власника (скриншоти, `improvements/20`) |


## 📄 docs/test-cases/platform/checkpoints.md

### Контрольні рівні в усіх іграх-шляхах

Область: platform
Код: `game/src/core/game/engine/recall.ts`, `game/src/components/game/useGameSession.ts`, `game/src/components/hub/pathGL/sprites.ts`, `game/src/core/child/progress/path.ts`, `game/src/core/child/store/useGameStore.ts` (`withCheckpoints`)
Опис: `docs/architecture/checkpoint-review-levels.md`, `docs/games/implemented/ПРАВИЛА_ІГОР.md` §1а

#### TC-CHECK-001 — Кожен 5-й рівень — контрольний, в будь-якій грі-шляху

- **Пріоритет:** P1
- **Тип:** unit / manual
- **Платформа:** телефон 390×844
- **Мова:** усі
- **Передумови:** «Додавання» (`math:add`), дитина на рівні 5.
- **Кроки:**
  1. Відкрити «Мій шлях».
  2. Зіграти рівень 5.
- **Очікування:**
  - Шлях має 250 рівнів; 5, 10, 15… — з іконкою закріплення.
  - Рівень 5 починається словами «Рівень закріплення…», усі його приклади — з рівнів 1–4.
  - У грі з 5 завдань у рівні (лабіринт) контрольний рівень — 5 повторень.
- **Автоматизація:** `game/tests/checkpoints.test.ts`, `npm run check:content`

#### TC-CHECK-002 — Збереження до контрольних рівнів переїжджає один раз

- **Пріоритет:** P1
- **Тип:** unit / manual
- **Платформа:** телефон 390×844
- **Мова:** uk
- **Передумови:** збереження без `path:checkpoints`: `math:add` на кроці 12, `#best` 12; `math:compare` пройдено (`#done`).
- **Кроки:**
  1. Увійти дитиною.
  2. Перезавантажити сторінку.
- **Очікування:**
  - `math:add` — на рівні 14 (той самий навчальний крок 10), після перезавантаження — так само 14, не 17.
  - `math:compare` — на останньому рівні 125, шлях лишається пройденим.
  - У `progress` з’явилась позначка `path:checkpoints` (і в базі — `wk_child_progress` `path` / `checkpoints`).
- **Автоматизація:** `game/tests/checkpoints.test.ts` (`pathStepOfContent`)

#### TC-CHECK-003 — Батьки ставлять рівень у кабінеті

- **Пріоритет:** P2
- **Тип:** manual
- **Платформа:** десктоп
- **Мова:** uk
- **Передумови:** кабінет батьків, дитина з прогресом.
- **Кроки:**
  1. У «Іграх» поставити «Додаванню» рівень 250.
- **Очікування:**
  - Поле приймає до 250 (довжина шляху з контрольними рівнями), гра відкриває рівень 250 — контрольний.
- **Автоматизація:** немає

#### Історія змін

| Дата | Кейси | Що | Джерело |
|---|---|---|---|
| 2026-11-25 | TC-CHECK-001…003 | створено | `docs/archive/2026-11-25/[PK] ARCH_Checkpoint_Review_Levels_v1.md` |


## 📄 docs/test-cases/platform/friend-gifts.md

### «Подарунки друзів» — реферальні подарунки на планеті

Область: platform
Код: `game/src/components/world/FriendGifts.tsx`, `game/src/core/child/world/friendGifts.ts`, `game/src/components/world/art/giftShapes.tsx`, `api/…/referral/`, `game/src/pages/admin/ReferralsPage.tsx`
Опис: `docs/architecture/referrals.md`

#### TC-GIFT-001 — угорі планети три подарунки, закриті силуетами

- **Пріоритет:** P1
- **Тип:** e2e
- **Мова:** усі
- **Передумови:** дитина з акаунтом, «Мій світ»
- **Кроки:**
  1. Відкрити «Мій світ», перейти на іншу планету смужкою планет.
- **Очікування:**
  - Перший розділ — «🎁 Подарунки друзів» із поясненням і трьома подарунками цієї планети (назви з `world.json`), закриті — напівпрозорі з 🔒✨.
  - На іншій планеті — інші три форми.
- **Автоматизація:** `game/tests/friendGifts.test.ts` (дані)

#### TC-GIFT-002 — вікно подарунка: дитина надсилає сама, батьки — якщо треба допомогти

- **Пріоритет:** P1
- **Тип:** e2e
- **Кроки:**
  1. Торкнутися закритого подарунка.
  2. «Поділитись грою».
- **Очікування:**
  - Крок 1: великий малюнок, назва, звучить «Надішли друзям запрошення в гру — і подарунок відкриється! Не знаєш як? Попроси маму чи тата допомогти.»; кнопка «Поділитись грою» має 🔊.
  - Крок 2: одразу слайд до надсилання — **без прикладу для дорослих**; звучить «Надішли запрошення другові — і «…» відкриється… Не знаєш як? Попроси маму чи тата допомогти.»; завжди видно поле «Ім’я друга (можна не писати)», під ним «Обери, як надіслати запрошення:» і кнопки в порядку «💬 Розшарити» (де є системне меню), «📱 Надіслати SMS», «📷 QR-код», «📋 Копіювати»; способу «Email» і поля пошти немає. Дотик до заголовка поля читає його вголос (Tap-to-Read, золоте кільце).
- **Автоматизація:** немає

#### TC-GIFT-003 — способи надсилання

- **Пріоритет:** P1
- **Тип:** e2e
- **Кроки:**
  1. На кроці надсилання ввести ім'я «Яків» → «📋 Копіювати».
  2. «📷 QR-код», «📋 Копіювати», «📱 Надіслати SMS» (на телефоні), «💬 Розшарити».
  3. Те саме без імені; те саме з мовою гри дитини English («Jacob») і Polski («Kuba»).
- **Очікування:**
  - Крок 1: обрана кнопка підсвічена; подарунок — пунктирний золотий контур і 🕊️✉️; у тексті посилання `parent-login?ref=…`.
  - Крок 2: QR-код посилання (під кнопками); скопійований текст «Привіт, Якове! 👋 {дитина} зараз розбудовує… доступ до розвивальних ігор: {посилання} 🚀» — без переліку предметів; SMS відкриває додаток повідомлень із цим текстом; Розшарити — системне меню з ним же.
  - Крок 3: без імені — «Привіт! 👋 …»; англійською — «Hi, Jacob! 👋 …», польською — «Cześć, Kubo! 👋 …» (ім'я в кличному відмінку мови гри дитини, `Language.vocative`; текст — мовою гри дитини, не екрана).
- **Автоматизація:** `ApiTest.aFriendsGiftOpensWhenTheInvitedFamilySignsUp`

#### TC-GIFT-004 — «Надіслати ще раз» анулює попереднє запрошення

- **Пріоритет:** P1
- **Тип:** api
- **Кроки:**
  1. Торкнутися подарунка в дорозі → «Надіслати ще раз» → надіслати іншим способом.
  2. Відкрити старе посилання й зареєструватися.
- **Очікування:**
  - Вікно очікування говорить «Запрошення для «{ім'я}» уже в дорозі…» (або без імені).
  - Старе посилання: плашка «Це запрошення вже неактивне, але зареєструватися можна, як завжди»; реєстрація проходить, подарунок не відкривається.
- **Автоматизація:** `ApiTest.aFriendsGiftOpensWhenTheInvitedFamilySignsUp`

#### TC-GIFT-005 — подарунок готовий, щойно нова родина зареєструвалась

- **Пріоритет:** P1
- **Тип:** e2e
- **Кроки:**
  1. Відкрити посилання запрошення в іншому браузері: плашка «🎁 Вашу родину запросили…» → «Продовжити» → реєстрація (Auth0 відкривається на формі реєстрації).
  2. Не створювати дитину — глянути подарунок у того, хто запросив.
  3. Дитина, що запросила, відкриває «Мій світ» (або повертається на вкладку).
- **Очікування:**
  - Крок 2: подарунок уже готовий — профіль дитини не потрібен.
  - Крок 3: подарунок яскравий, «дихає», 🎁✨; тап → «Ура! Друзі приєдналися!» → «Відкрити подарунок» → конфеті, звук, голос «… тепер на твоїй планеті!»; далі він повнокольоровий, тап — хитається й називається.
  - Той, хто запросив, своїм же посиланням подарунок не відкриє.
- **Автоматизація:** `ApiTest.aFriendsGiftOpensWhenTheInvitedFamilySignsUp`

#### TC-GIFT-006 — відмова зі старого листа-запрошення (до 2026-12-02) працює

- **Пріоритет:** P2
- **Тип:** e2e
- **Кроки:**
  1. У листі-запрошенні натиснути «Відписатися від розсилки» → «Більше не надсилати».
- **Очікування:**
  - «Готово: листів на цю адресу більше не буде».
- **Автоматизація:** `ApiTest.aFriendsGiftOpensWhenTheInvitedFamilySignsUp`

#### TC-GIFT-007 — адмінка «🎁 Запрошення»

- **Пріоритет:** P2
- **Тип:** e2e
- **Кроки:**
  1. `/admin/referrals`.
- **Очікування:**
  - Угорі: усього, успішні реєстрації (%), активні, анульовані, чекають розпакування, відкриті.
  - Таблиця: ID і дата, пошта батьків, дитина з `@нікнеймом`, «Нептун → №3 «Трон»», канал і отримувач, мова, статус, запрошений акаунт; анульовані притемнені.
- **Автоматизація:** `ApiTest.aFriendsGiftOpensWhenTheInvitedFamilySignsUp`

#### TC-GIFT-007 — картки подарунків однакової висоти

- **Пріоритет:** P3
- **Тип:** manual
- **Платформа:** телефон 390×844
- **Кроки:**
  1. Подивитися на три подарунки: кожна назва — коротке слово в один рядок («Ворота», «Замок», «Сани»).
- **Очікування:**
  - Усі три картки однакової висоти, назви — посередині під малюнком.
- **Автоматизація:** немає

#### Історія змін

| Дата | Кейси | Що | Джерело |
|---|---|---|---|
| 2026-12-01 | TC-GIFT-002, 003, 006 | запрошення поштою прибрано | рішення власника після правового аудиту |
| 2026-11-21 | TC-GIFT-005 | подарунок готовий одразу після реєстрації запрошеної родини — профіль дитини не потрібен | запит власника 2026-11-21 |
| 2026-11-21 | TC-GIFT-002, 003, 007 | без перевірки для дорослих — дитина надсилає сама або з допомогою батьків; картки однакової висоти | запит власника (скриншоти, `improvements/21`) |
| 2026-11-20 | TC-GIFT-001…007 | створено | `docs/archive/2026-11-20/pulsar_kids_v3_0.md` |


## 📄 docs/test-cases/platform/game-screen.md

### Екран гри: шапка, картки, факт унизу

Область: platform
Код: `game/src/components/game/GameScreen/GameHeader.tsx`, `useScreenRest.ts`, `BoardDock.tsx`, `GameScreen.module.css`, `game/src/components/templates/Templates.module.css` (`.faceLabel`)
Опис: `CLAUDE.md` → «Engine layer vs presentation layer»

#### TC-SCREEN-001 — у шапці гри намальована планета галактики і велика назва

- **Пріоритет:** P1
- **Тип:** e2e
- **Мова:** усі
- **Передумови:** будь-яка гра, телефон 390×844
- **Кроки:**
  1. Відкрити гру (напр. «Космічний Навігатор», «Столиці»).
- **Очікування:**
  - Перед назвою — намальована планета галактики (та сама, що в хабі), не емодзі 🔭 / 🌍.
  - Назва велика (до 1.55rem), займає місце між 🏠 і гаманцем; довга назва переноситься на другий рядок, а не зменшується до дрібного.
- **Автоматизація:** немає

#### TC-SCREEN-002 — назви на картках відповідей читаються з першого погляду

- **Пріоритет:** P2
- **Тип:** manual
- **Мова:** усі
- **Передумови:** «Столиці» (4 картки, 2 в ряд)
- **Кроки:**
  1. Подивитися на картки «Вашингтон», «Париж»…
- **Очікування:**
  - Назви жирні й великі (≈1.1–1.45rem); на дошках 3×3 — трохи менші, слова не рвуться посередині.
- **Автоматизація:** немає

#### TC-SCREEN-003 — після відповіді під дошкою не з'являється порожнє місце

- **Пріоритет:** P1
- **Тип:** e2e
- **Мова:** усі
- **Передумови:** «Вгадай прапор»
- **Кроки:**
  1. Торкнутися правильного прапора — унизу з'являється факт.
- **Очікування:**
  - Сіра дошка не росте: під картками немає порожньої смуги.
  - Факт стоїть унизу екрана; якщо дошка довга, її кінець можна прокрутити над фактом.
- **Автоматизація:** немає

#### TC-SCREEN-004 — кінець часу гри не перериває поточний рівень

- **Пріоритет:** P0
- **Тип:** e2e
- **Мова:** усі
- **Передумови:** акаунт дитини, у кабінеті сесія 1 хв (або денний ліміт майже вичерпано)
- **Кроки:**
  1. Відкрити будь-яку гру й почати рівень, поки в баку є час.
  2. Не відповідати, доки бак не спорожніє (дитина ще на першому завданні).
  3. Догравати рівень до кінця.
  4. Також: бак спорожнів посеред рівня (після кількох відповідей).
- **Очікування:**
  - Екран відпочинку НЕ з’являється, поки рівень не завершено — ні на першому завданні, ні посередині; голос і дошка працюють.
  - Після нагороди рівня (виграшний екран прочитано) — екран відпочинку; новий рівень не починається.
- **Автоматизація:** немає

#### TC-SCREEN-005 — на порожньому баку новий рівень не починається

- **Пріоритет:** P0
- **Тип:** e2e
- **Мова:** усі
- **Передумови:** бак порожній або йде відпочинок
- **Кроки:**
  1. Відкрити гру з хабу / натиснути «Ще раз» чи «Наступний рівень» на виграшному екрані.
- **Очікування:**
  - Одразу екран відпочинку; рівень не грається.
- **Автоматизація:** немає

#### TC-SCREEN-006 — кожне нове завдання починається з умови, дошки й відповідей у кадрі

- **Пріоритет:** P2
- **Тип:** e2e
- **Мова:** усі
- **Передумови:** телефон 360×640, гра з високою дошкою (наприклад «Склади Карту» чи часова лінія)
- **Кроки:**
  1. Прокрутити сторінку вниз і відповісти.
  2. Дочекатися наступного завдання.
- **Очікування:**
  - Екран плавно повертається так, що видно шапку з умовою, дошку й відповіді; на малому екрані відступи менші.
- **Автоматизація:** немає

#### Історія змін

| Дата | Кейси | Що | Джерело |
|---|---|---|---|
| 2026-11-13 | TC-SCREEN-001…003 | створено | `docs/archive/2026-11-13/1/` (скріншоти IMG_2445–2449) |
| 2026-11-14 | TC-SCREEN-004, 005 | створено: гру ніщо автоматичне не перериває | запит власника 2026-11-14 |
| 2026-11-20 | TC-SCREEN-006 | створено: автопрокрутка до нового завдання | `docs/new/cr_v5_6_core_ux.md` (частина хвилі 1) |


## 📄 docs/test-cases/platform/hub.md

### Хаб: плашка, орбіта планет, картки ігор, ряди карток

Область: platform
Код: `game/src/pages/child/HubPage.tsx`, `components/hub/ProfileBar.tsx`, `components/hub/TaskCard.tsx`, `components/hub/scene/GalaxyOrbitScene.tsx`, `components/layout/TimeHeader.tsx`, `components/templates/CardRows.tsx`
Опис: `docs/architecture/code-guide/conventions.md`, `docs/architecture/code-guide/game-pages.md`, `.claude/skills/pulsar-ui-rules/SKILL.md`

#### TC-HUB-001 — у шапці ключі знань замість кошика скарбів

- **Пріоритет:** P2
- **Тип:** e2e
- **Мова:** усі
- **Кроки:**
  1. Відкрити хаб, подивитися на шапку; торкнутися 🗝️.
- **Очікування:**
  - Поруч зі скарбничкою — 🗝️ і кількість ключів знань; кошика «0/8» немає.
  - Дотик веде в «Мій світ» і плавно прокручує до «Станцій знань».
- **Автоматизація:** немає

#### TC-HUB-002 — верх хабу: плашка, привітання, «Мій світ»

- **Пріоритет:** P2
- **Тип:** e2e
- **Мова:** усі
- **Кроки:**
  1. Відкрити хаб; по черзі торкнутися аватара, ключів, артефактів, мешканців, шестерні й «Мій світ».
- **Очікування:**
  - Зліва одна плашка: аватар, 🗝️ і число ключів, артефакт теми й число, мешканець і число мешканців усіх планет; під нею «Привіт, <ім’я>!».
  - Праворуч 🛸 «Мій світ», шестерні немає; шторки вибору галактики й рядка з ракетою немає.
  - Аватар відкриває шухляду профілю (там і налаштування); ключі — «Мій світ» на станціях знань; артефакти, мешканці й 🛸 — «Мій світ».
- **Автоматизація:** немає

#### TC-HUB-003 — гра з іконки на робочому столі — без порожнього поясу зверху

- **Пріоритет:** P2
- **Тип:** manual
- **Платформа:** iPhone, гра додана на робочий стіл
- **Кроки:**
  1. Відкрити гру з іконки.
- **Очікування:**
  - Угорі — тонка смуга ігрового часу (градієнт від бузкового до блакитного, коротшає з часом, без чисел); під нею одразу шапка з дитиною; порожнього поясу заввишки з виріз екрана немає.
- **Автоматизація:** немає

#### TC-HUB-004 — на картці гри лише назва й картинка

- **Пріоритет:** P2
- **Тип:** manual
- **Мова:** усі
- **Кроки:**
  1. Пройти картками всіх планет; торкнутися назви, потім картинки.
- **Очікування:**
  - На картці: назва зверху, під нею картинка (у перших 9 ігор математики — намальована, в інших — іконка). Зірочок складності, віку, динаміка й кнопки немає.
  - Дотик до назви лише читає її вголос; дотик поза назвою читає й відкриває шлях гри (гра без рівнів — одразу гру).
- **Автоматизація:** немає

#### TC-HUB-005 — ряди карток на будь-якій дошці — без «сиріт» зліва

- **Пріоритет:** P2
- **Тип:** manual
- **Платформа:** телефон 390×844
- **Кроки:**
  1. Відкрити дошки з різною кількістю карток: відповіді (4, 6, 9), місця для перетягування, кошики сортування (5), лоток «Склади Карту» (3), лоток «Параду Планет» (4).
- **Очікування:**
  - До трьох карток — один рядок; 4 — 2 + 2; 5 — 3 + 2; неповний останній рядок — по центру.
- **Автоматизація:** немає

#### TC-HUB-006 — усі планети на орбіті, свайп і торкання

- **Пріоритет:** P1
- **Тип:** manual
- **Платформа:** телефон 360×740 і 390×844, планшет
- **Кроки:**
  1. Відкрити хаб. 2. Провести пальцем по орбіті й відпустити. 3. Торкнутися далекої планети. 4. Поставити спереду «Музику» (анонсовану).
- **Очікування:**
  - Орбіта видно збоку, з нахилом камери: пунктир — широкий плаский еліпс; усі 11 планет без підписів.
  - Передня планета найбільша й найнижча; далекі менші, вищі й блідіші (найдальша — з видимістю `backOpacity`), але їх видно.
  - Зміна `width`, `depth`, `pitchDeg` чи `cameraDistance` у `HUB_ORBIT` розтягує орбіту, а передня планета лишається того самого розміру й на тому самому місці. Дев'ять планет — картинки; Спостереження й Музика поки іконки.
  - Після свайпу орбіта ще трохи крутиться й плавно ставить найближчу планету спереду; голос каже «Планета <назва>»; під орбітою — її пригоди.
  - Торкнута далека планета приїжджає вперед коротшим шляхом.
  - Для «Музики» замість пригод — день відкриття й три картки «Скоро буде»; на планеті з 1–2 пригодами решта до трьох — «Скоро буде». Висота згорнутої панелі не змінюється, хоч як крутити планети.
  - Сторінка не прокручується від свайпу по орбіті.
- **Автоматизація:** розкладка — `packages/orbit/tests/layout.test.ts`

#### TC-HUB-007 — орбіта пам’ятає вибір; «менше руху»

- **Пріоритет:** P2
- **Тип:** manual
- **Кроки:**
  1. Поставити спереду «Мова», зайти в гру й повернутися. 2. Увімкнути на пристрої «Зменшити рух», відкрити хаб і зробити свайп.
- **Очікування:**
  - Після повернення спереду знову «Мова».
  - Зі «зменшити рух» планети не погойдуються, після свайпу планета стає спереду коротким рухом, без інерції.
- **Автоматизація:** немає

#### TC-HUB-008 — панель пригод і тема без своєї сцени

- **Пріоритет:** P2
- **Тип:** manual
- **Кроки:**
  1. Відкрити хаб на Математиці. 2. Натиснути язичок на краю панелі. 3. Прокрутити пригоди, натиснути язичок ще раз. 4. Розгорнути свайпом угору по язичку, згорнути дотиком до планет. 5. Змінити тему на будь-яку, крім «Галактики».
- **Очікування:**
  - Згорнута панель: зверху посередині язичок без слів — золота стрілка вгору над золотою смужкою, стрілка підстрибує; видно фільтр і тіло панелі висотою `HUB_SHEET.peekBody` екрана; при зміні планети (Географія → Музика, Мова → Історія) панель не скаче.
  - Розгорнута: панель на ~2/3 висоти поверх усіх планет (жодна, і передня теж, не видна над панеллю), планети тьмяніють, пригоди прокручуються; стрілка на язичку — вниз.
  - Розгорнута панель не вища за свої пригоди (на планеті з 2–4 пригодами — під останнім рядом порожнечі немає; якщо всі вміщаються згорнутими — язичка немає).
  - Згортання повертає до першого ряду; вибір іншої планети теж згортає.
  - Комп'ютер: коліщатко вниз над згорнутою панеллю повільно піднімає її; трохи покрутити й зупинитись — панель пружно вертається; покрутити далі (~70 px руху панелі) — сама розгортається, і далі коліщатко прокручує пригоди. Коліщатко вгору, коли список на самому верху, так само повільно тягне панель униз і згортає.
  - Телефон: палець так само тягне панель, після відпускання вона або доїжджає, або повертається.
  - Розгорнута панель: свайп по видимих планетах крутить орбіту, а панель згортається.
  - В іншій темі — та сама орбіта й панель у кольорах цієї теми.
- **Автоматизація:** немає

#### Історія змін

| Дата | Кейси | Що | Джерело |
|---|---|---|---|
| 2026-11-21 | TC-HUB-001…005 | створено | запит власника (скриншоти, `improvements/20`) |
| 2026-12-07 | TC-HUB-004 | картка без опису й без шкали сходинок, зірочки під назвою; кнопка «Мій шлях» → «Розпочати пригоду» | запит власника (скриншот хабу) |
| 2026-12-07 | TC-HUB-002, 004 змінено; 006…008 створено | плашка профілю з мешканцями, картка «назва + картинка», планети на орбіті | `docs/specs/features/hub-orbit.feature`, `docs/architecture/hub-scene.md` |
| 2026-12-07 | TC-HUB-006, 008 | орбіта вглиб із великою передньою планетою; панель пригод із кнопкою «Усі пригоди» замість «Більше ігор» | запит власника (скриншот хабу) |
| 2026-12-07 | TC-HUB-006 | передня планета — якір (`frontSize`, `frontY`); ширина й глибина лише розтягують орбіту; `backOpacity` | запит власника |
| 2026-12-07 | TC-HUB-006, 008 | окремий вигляд орбіти для горизонтального екрана; згорнута панель показує 10 % першого ряду | запит власника |


## 📄 docs/test-cases/platform/my-world.md

### «Мій світ»: планети, будівлі, станції, мешканці

Область: platform
Код: `game/src/core/child/world/{planetWorlds,world,system,stations,useWorld}.ts`, `game/src/components/world/*`, `game/src/components/world/art/*`
Опис: `docs/architecture/game-code-implementation/world-roadmap.md`

#### TC-WORLD-001 — у кожної планети свої будівлі, прикраси й станції, намальовані в її стилі

- **Пріоритет:** P1
- **Тип:** manual
- **Мова:** усі
- **Передумови:** дитина з будь-якою темою.
- **Кроки:**
  1. Відкрити «Мій світ» (`/world`).
  2. По черзі торкнутися кожної з восьми планет у смужці Сонячної системи.
- **Очікування:**
  - На кожній планеті свій список «Будівлі» і «Прикраси»: назви різні, кількість у різних планет різна, остання будівля — велика споруда планети (Палац Тритона, Червона Цитадель, Місто під куполом…).
  - Будівлі, прикраси, космопорт і станції — намальовані картинки, не емодзі. Їхні кольори, дахи й візерунок на стінах відповідають планеті (крига й бурульки на Урані, кільця й золото на Сатурні, білі модулі на Марсі).
  - Станції однієї планети різняться емблемою на диску.
- **Автоматизація:** `game/tests/world.test.ts` («every planet has its own things…», «every planet has its own ten stations»)

#### TC-WORLD-002 — тема не змінює ні будівель, ні відкритих планет

- **Пріоритет:** P1
- **Тип:** manual
- **Передумови:** дитина, якій відкрита друга планета.
- **Кроки:**
  1. У «Моєму світі» запам'ятати, що збудовано і які планети відкриті.
  2. У шухляді змінити тему, повернутися в «Мій світ».
- **Очікування:**
  - Збудоване стоїть на тих самих місцях, відкриті ті самі планети, мешканці ті самі.
  - Змінилися лише кольори екрана, маскот і артефакт.
- **Автоматизація:** `game/tests/world.test.ts` («a purchase names its planet and no theme»)

#### TC-WORLD-003 — мешканець приходить, коли вперше пройдено його сходинку

- **Пріоритет:** P1
- **Тип:** manual
- **Мова:** усі
- **Передумови:** гра з шляхом, на якому найближча сходинка з мешканцем — поточна.
- **Кроки:**
  1. Завершити рівень на сходинці з мешканцем.
  2. Повторно зіграти ту саму (вже пройдену) сходинку.
  3. Завершити рівень на звичайній сходинці.
- **Очікування:**
  - Після кроку 1 на екрані перемоги видно намальованого мешканця з ім'ям і назвою планети («Новий мешканець планети Нептун: Хвилька»). Зі сходинки 10 і вище він дорослий, з короною.
  - Після кроків 2 і 3 мешканця на екрані перемоги немає.
  - Мешканці ігор з різних груп галактик (математика й мови) — різних видів.
  - У «Моєму світі» в розділі «Мешканці» кожен вид показано раз, із лічильником «×N», а ще не прийшлі види заміняє один «❔». На глобусі ходять мешканці всіх наявних видів, не більше 14.
- **Автоматизація:** `game/tests/world.test.ts` («a resident comes once, with the first pass of its step»)

#### TC-WORLD-004 — щоб летіти далі, на планеті мають жити мешканці

- **Пріоритет:** P2
- **Тип:** manual
- **Кроки:**
  1. Торкнутися поточної планети в смужці Сонячної системи, а потім значка «Мешканці».
- **Очікування:**
  - Видно «N/3» для першої планети, і для кожної наступної — на одного більше.
  - Пояснення каже, що мешканці чекають на шляху приблизно раз на 7 сходинок, а кнопка веде до ігор.
- **Автоматизація:** `game/tests/world.test.ts` («how far the child has flown…»)

#### TC-WORLD-005 — старі покупки повернулися артефактами, мешканці з'явилися

- **Пріоритет:** P1
- **Тип:** manual
- **Передумови:** акаунт, у якому до 12.11.2026 були куплені будівлі старого світу тем.
- **Кроки:**
  1. Увійти й відкрити «Мій світ».
- **Очікування:**
  - На планетах нічого не збудовано, а в гаманці стільки артефактів, скільки дитина заробила за весь час: усе витрачене на старі будівлі повернулося.
  - На першій планеті живе по одному мешканцю за кожну вже пройдену сходинку з мешканцем, і видом вони відповідають іграм.
  - Після повторного входу мешканців не стає більше.
- **Автоматизація:** немає

#### TC-WORLD-006 — на шляху видно ключі й мешканців, і на одній сходинці лише одна нагорода

- **Пріоритет:** P1
- **Тип:** manual
- **Передумови:** гра зі шляхом щонайменше 30 сходинок.
- **Кроки:**
  1. На головній торкнутися картки гри, щоб відкрився шлях.
  2. Прогорнути шлях від першої сходинки до останньої.
- **Очікування:**
  - Ключ 🗝️ видно приблизно на кожній шостій сходинці (якщо там подарунок чи скриня — поруч, бо на сходинці лише одна нагорода); намальований мешканець — приблизно раз на 7 сходинок, без помітного візерунку. Для тієї самої гри вони щоразу на тих самих сходинках.
  - Мешканець на шляху — того виду, що прийде з цієї гри, і з короною зі сходинки 10.
  - Жодна сходинка не має двох нагород одночасно: подарунок 🎀/🎁/🏆, скриня, ключ або мешканець — щонайбільше одне.
  - На пройдених сходинках ключ і мешканець притьмарені.
- **Автоматизація:** `game/tests/world.test.ts` («one reward a step…», «keys lie on a path every 6th step…»)

#### TC-WORLD-007 — ключ зі сходинки шляху справді приходить дитині, яка вже відкривала станції

- **Пріоритет:** P0
- **Тип:** e2e
- **Мова:** усі
- **Передумови:** дитина, яка до 12.11.2026 відкрила станції знань (напр. 6 на першій планеті), будь-яка тема
- **Кроки:**
  1. Увійти в гру — запам'ятати кількість 🗝️ у «Мій світ».
  2. Відкрити гру, у якої на поточній сходинці шляху лежить 🗝️, і пройти цей рівень.
- **Очікування:**
  - На виграшному екрані «+1 🗝️»; у «Мій світ» ключів на 1 більше.
  - Те саме в будь-якій темі й на будь-якій планеті.
  - Повтор уже пройденої сходинки ключа не дає (сходинка-ключ на шляху вже притемнена).
  - «+1 🗝️» показано й сказано на виграшному екрані САМЕ тієї сходинки, де на шляху лежав ключ, — не пізніше і не на іншій.
  - Після перезавантаження сторінки (і після входу з іншого пристрою) зароблений ключ лишається.
- **Автоматизація:** `game/tests/world.test.ts` (кредит ключів), решта — немає

#### TC-WORLD-008 — мешканець зі сходинки шляху приходить на планету, де дитина зараз

- **Пріоритет:** P1
- **Тип:** e2e
- **Мова:** усі
- **Передумови:** дитина на другій планеті (перша відкрита), будь-яка тема
- **Кроки:**
  1. Пройти рівень на сходинці-фронтирі, де на шляху стоїть мешканець.
- **Очікування:**
  - Виграшний екран показує мешканця й назву другої планети; у «Мій світ» на другій планеті мешканців на 1 більше.
- **Автоматизація:** немає

#### TC-WORLD-009 — ключ і мешканця за ту саму сходинку дають лише раз

- **Пріоритет:** P0
- **Тип:** e2e
- **Мова:** усі
- **Передумови:** дитина щойно пройшла сходинку з 🗝️ (або з мешканцем) і отримала нагороду
- **Кроки:**
  1. Відкрити шлях цієї гри й зіграти ту саму сходинку ще раз.
  2. У кабінеті батьків поставити крок цієї гри назад на ту сходинку; у грі пройти її знову.
- **Очікування:**
  - На шляху сходинка з ключем / мешканцем притемнена (уже забрано) — і після того, як батьки пересунули крок назад.
  - Ні повтор, ні повторне проходження після пересування не дають «+1 🗝️» чи мешканця; кількість ключів у «Мій світ» не зменшується й не росте.
- **Автоматизація:** `game/tests/world.test.ts`

#### TC-WORLD-010 — повтор пройденого кроку не дає ні артефактів, ні подарунка, ні скрині

- **Пріоритет:** P1
- **Тип:** e2e
- **Мова:** усі
- **Передумови:** дитина пройшла крок 5 гри (крок із подарунком) і стоїть на 6
- **Кроки:**
  1. Відкрити крок 5 у «Мій шлях» і пройти рівень.
  2. Подивитися на лічильник артефактів і екран перемоги.
- **Очікування:**
  - Під час рівня над дошкою не злітає «+N»; лічильник артефактів не змінився.
  - На екрані перемоги немає подарунка й скрині, а замість «Зібрано +N» — «Чудове тренування! Скарби цього рівня вже твої — рушаймо далі, до нових рівнів!» (так само голосом).
  - Ключ і мешканець за цей крок теж не приходять (TC-WORLD-009). Нескінченний режим після кінця шляху артефакти дає.
- **Автоматизація:** немає

#### Історія змін

| Дата | Кейси | Що | Джерело |
|---|---|---|---|
| 2026-11-12 | TC-WORLD-001…005 | створено: свій світ кожної планети, мешканці за рівні | запит власника в чаті |
| 2026-11-12 | TC-WORLD-003, 004, 005, 006 | мешканці й ключі — на шляху раз на ~7 сходинок, одна нагорода на сходинку | запит власника в чаті |
| 2026-11-14 | TC-WORLD-007, 008 | ключі, витрачені за старими правилами, більше не «з'їдають» нові; мешканці на поточній планеті | запит власника 2026-11-14 |
| 2026-11-17 | TC-WORLD-007 | кредит ключів доповнюється при кожному завантаженні (не раз на версію правил); «+1 🗝️» на виграшному екрані саме тієї сходинки, де ключ | запит власника 2026-11-17 (Дем'ян) |
| 2026-11-14 | TC-WORLD-009 | нагорода сходинки — один раз, навіть якщо батьки пересунули крок назад (`#best`) | запит власника 2026-11-14 |
| 2026-11-20 | TC-WORLD-010 | створено: повтор кроку без нагород | `docs/archive/2026-11-20/prd_game_spec_v2_5_wonderkids.md` |
| 2026-11-21 | TC-WORLD-006 | ключі знань — кожна 5-та сходинка (було ~7); поточні акаунти отримали ключі пройдених сходинок одразу (ключі рахуються з кроків) | запит власника 2026-11-21 |
| 2026-11-21 | TC-WORLD-006 | ключі знань — кожна 6-та сходинка (було 5-та); борг за вже відкриті станції покриває кредит ключів | запит власника 2026-11-21 |


## 📄 docs/test-cases/platform/portals.md

### Адреси порталів на домені сайту

Область: platform
Код: `packages/platform/src/hosts.ts`, `game/src/core/app/portal.ts`, `game/src/core/account/auth/useAuthStore.ts`, `api/…/core/Portals.java`, `scripts/aws/Caddyfile`
Опис: `docs/architecture/portals.md`

#### TC-PORTAL-001 — портали відкриваються на шляхах домену

- **Пріоритет:** P1
- **Тип:** e2e
- **Кроки:**
  1. Відкрити `pulsarkids.com/play/login`, `pulsarkids.com/parents/parent-login`, `pulsarkids.com/play/try` (з 2026-11-24 веде на реєстрацію батьків, `trial-after-signup.feature`).
- **Очікування:**
  - Вхід дитини, вхід батьків (Auth0 повертає на `/parents/parent-login`), `/play/try` відкриває реєстрацію батьків (пробної гри немає); файли гри вантажаться з `/app/…`.
  - Гра за глибокою адресою (`/play/play/math/add`) відкривається після перезавантаження сторінки.
- **Автоматизація:** `packages/platform/tests/platform.test.ts` (адреси); браузер — немає

#### TC-PORTAL-002 — старі адреси переадресовують назавжди

- **Пріоритет:** P1
- **Тип:** e2e
- **Кроки:**
  1. Відкрити `play.pulsarkids.com/try?l=abc`, `parents.pulsarkids.com/parent-login?offer=X`, `pulsarkids.com/login`, `pulsarkids.com/admin`.
- **Очікування:**
  - 301 на `pulsarkids.com/play/try?l=abc`, `pulsarkids.com/parents/parent-login?offer=X`; `/login` → `/play/login`, `/admin` → `/parents/admin`.
- **Автоматизація:** немає

#### TC-PORTAL-003 — кабінет і гра дитини в сусідніх вкладках не заважають одне одному

- **Пріоритет:** P1
- **Тип:** e2e
- **Кроки:**
  1. Увійти в кабінет, натиснути «Відкрити гру дитини».
  2. Повернутися на вкладку кабінету й перезавантажити її.
- **Очікування:**
  - Дитина грає у своїй вкладці; кабінет лишається відкритим під батьками, без нового входу.
- **Автоматизація:** немає

#### TC-PORTAL-004 — посилання в листах ведуть на нові адреси

- **Пріоритет:** P2
- **Тип:** api
- **Кроки:**
  1. Отримати щотижневий звіт або запрошення.
- **Очікування:**
  - Кнопки ведуть на `pulsarkids.com/parents/…`, відписка одним кліком — на `api.pulsarkids.com/api/mail/unsubscribe`.
- **Автоматизація:** `api/…/mail/MailRulesTest.thePortalsArePathsOfTheSitesDomainAndTheApiItsSubdomain`, `ApiTest`

#### Історія змін

| Дата | Кейси | Що | Джерело |
|---|---|---|---|
| 2026-11-20 | TC-PORTAL-001…004 | створено: портали на шляхах, без Vercel | прохання власника 2026-11-20 |

#### TC-PORT-SESS-01 — «Вийти на всіх пристроях» однієї дитини
- **Пріоритет:** P1
- **Тип:** manual
- **Передумови:** дитина A грає на телефоні, дитина B — на планшеті; батьки в кабінеті на комп’ютері
- **Кроки:** у кабінеті вибрати дитину A → у її картці «Вийти на всіх пристроях» → «Вийти на всіх».
- **Очікування:** кнопки більше немає в налаштуваннях акаунта — лише в картці дитини, поруч із «Відкрити гру дитини». Телефон дитини A повертається на вхід дитини (прогрес збережено); планшет дитини B і кабінет працюють далі. API: `POST /api/auth/logout-child { childId }`, лише сесія батьків; чужа дитина — 400.

#### TC-PORT-SESS-02 — кнопки екрана «Хтось уже грає»
- **Пріоритет:** P3
- **Тип:** manual
- **Кроки:** відкрити гру дитини на другому пристрої; навести мишку на «Спробувати ще раз» і «Вийти».
- **Очікування:** кнопка трохи піднімається, по ній пробігає світла смуга; на дотик — легке стискання.


## 📄 docs/test-cases/platform/star-path.md

### Зоряна стежка гри

Область: platform
Код: `game/src/pages/child/PathPage.tsx`, `game/src/components/hub/StarPathMap.tsx`, `game/src/components/hub/pathGL/`, `game/src/core/child/progress/pathLayout.ts`
Опис: `docs/architecture/star-path.md`

#### TC-PATH-001 — шлях відкривається на весь екран

- **Пріоритет:** P1
- **Тип:** e2e
- **Мова:** усі
- **Кроки:**
  1. У хабі торкнутися картки гри зі шляхом (напр. «Додавання»).
- **Очікування:**
  - Відкривається сторінка `/play/path/math/add`, а не вікно: зверху «Привіт, <ім'я>!», назва гри з «?», праворуч «назад».
  - Аватар дитини стоїть біля поточної зірки, у нижній третині екрана.
  - Праворуч унизу — кругла напівпрозора ▶ без цифри; вона видна за будь-якої прокрутки.
  - Шапка лишається зверху під час прокрутки; під нею й під смужкою часу видно небо й стежку (фону немає).
  - Угорі екрана стежка вужча, зірки менші й ближче до середини; на небі ледь помітна орбіта, нею летить маленька планета.
  - «Назад» і «Більше ігор ↓» ведуть у хаб до картки цієї гри.
- **Автоматизація:** немає

#### TC-PATH-002 — зірки, кожна 5-та інша

- **Пріоритет:** P1
- **Тип:** manual
- **Мова:** усі
- **Кроки:**
  1. Відкрити шлях гри на сходинці 12.
- **Очікування:**
  - 1–11 — золоті, 12 — велика в сяйві, 13+ — бліді й не натискаються.
  - 5, 10, 15… — рожево-фіолетові в кільці зі стрілками (`data-checkpoint="true"`).
- **Автоматизація:** `game/tests/pathLayout.test.ts`

#### TC-PATH-003 — нагороди біля зірок

- **Пріоритет:** P2
- **Тип:** manual
- **Мова:** усі
- **Кроки:**
  1. Відкрити шлях на сходинці 12, прокрутити до 1 і до 25.
- **Очікування:**
  - На одній сходинці не більше однієї речі: подарунок (5), скриня (10), кристали (кожна 3-тя без подарунка), ключ, мешканець у капсулі.
  - Нагороди нижче найдальшої досягнутої сходинки бліді.
  - Біля нагород немає підписів.
  - Жодна річ не лежить на дорозі й не виходить за край екрана 360 px.
- **Автоматизація:** `game/tests/pathLayout.test.ts`

#### TC-PATH-004 — повтор пройденої сходинки

- **Пріоритет:** P1
- **Тип:** e2e
- **Мова:** усі
- **Кроки:**
  1. Торкнутися пройденої зірки 7, потім ▶.
- **Очікування:**
  - Біла обвідка на 7; гра стартує з `?step=7` (повтор без нагород).
- **Автоматизація:** немає

#### TC-PATH-005 — довгий шлях і «До мене»

- **Пріоритет:** P2
- **Тип:** manual
- **Мова:** усі
- **Кроки:**
  1. Відкрити гру на 250+ рівнів на слабкому Android (`data-perf='lite'`); прокрутити далеко вгору.
- **Очікування:**
  - Прокрутка плавна, без «дірок».
  - Зліва внизу з'являється міні-аватар зі стрілкою; дотик плавно повертає до поточної зірки.
- **Автоматизація:** `game/tests/pathLayout.test.ts` (вікно сходинок)

#### TC-PATH-006 — стежка на відеокарті: плавна прокрутка на телефоні

- **Пріоритет:** P1
- **Тип:** manual
- **Мова:** усі
- **Кроки:**
  1. Відкрити шлях гри на iPhone (Safari і вбудований браузер Instagram) та на Android (Samsung).
  2. Швидко гортати стежку вгору й униз, з інерцією.
- **Очікування:**
  - Прокрутка плавна, стежка йде за пальцем без смикання; дорога світиться м'якими нерівними краями, без сходинок і складок на вигинах.
  - Зірки з цифрами, нагороди, аватар і перспектива на місці; дотик до пройденої зірки ставить білу обвідку, зірка під пальцем трохи меншає.
  - Після згортання браузера на кілька хвилин і повернення стежка на місці (WebGL відновився).
- **Автоматизація:** `game/tests/pathSprites.test.ts` (порядок і вигляд спрайтів)


## 📄 docs/test-cases/platform/tap-to-read.md

### Tap-to-Read

Область: platform
Код: `game/src/core/audio/tapToRead.ts`, `game/src/App.tsx` (`TapToRead`), `game/src/core/app/childScreen.ts`, `game/src/components/ui/Button.tsx`, `game/src/components/templates/SpeakButton.tsx`
Опис: `CLAUDE.md` → «Voice», `docs/architecture/voice-ui.md` (стандарт двох станів)

#### TC-TTS-001 — тап по тексту читає його вголос

- **Пріоритет:** P1
- **Тип:** e2e
- **Мова:** усі
- **Передумови:** дитина в грі, голос увімкнено
- **Кроки:**
  1. На хабі чи в грі торкнутися заголовка, підпису, суми («12 грн 50 коп»).
  2. Те саме на iPhone (Safari) — і в шторці «Мій шлях», і на підписі, що лежить поверх картинки.
  3. Торкнутися цифри на намальованому циферблаті чи підпису в малюнку (SVG), якщо вони не кнопка.
- **Очікування:**
  - Текст звучить мовою, якою написаний; навколо нього м’який золотий контур (слово в SVG стає золотим), поки звучить.
  - Прокрутка пальцем чи перетягування нічого не читає.
- **Автоматизація:** немає

#### TC-TTS-002 — кнопки, поля й списки не озвучуються

- **Пріоритет:** P1
- **Тип:** e2e
- **Мова:** усі
- **Кроки:**
  1. Торкнутися кнопки, картки відповіді, перемикача, поля вводу.
- **Очікування:**
  - Виконується лише їхня дія; нічого не читається (прочитати підпис кнопки можна її динаміком 🔊 — TC-TTS-006).
- **Автоматизація:** немає

#### TC-TTS-003 — новий тап перериває попередній

- **Пріоритет:** P2
- **Тип:** e2e
- **Кроки:**
  1. Торкнутися довгого тексту, одразу — іншого.
- **Очікування:**
  - Перший замовкає, звучить другий; контур переходить на другий.
- **Автоматизація:** немає

#### TC-TTS-004 — тап обриває читання завдання, але не підказку й не факт

- **Пріоритет:** P1
- **Тип:** e2e
- **Кроки:**
  1. Відкрити завдання — промпт читається сам. Поки він звучить, торкнутися заголовка гри.
  2. Двічі помилитися, і поки звучить підказка, торкнутися заголовка.
  3. Відповісти правильно, і поки звучить факт, торкнутися заголовка.
- **Очікування:**
  - Крок 1: читання промпту обривається, звучить заголовок (промпт можна повторити тапом по ньому — динаміка 🔊 біля тексту завдання немає).
  - Кроки 2–3: підказку й факт дочитано до кінця; тап по тексту під час них нічого не робить.
  - Без тапів промпт, підказки й факти звучать як раніше.
- **Автоматизація:** немає

#### TC-TTS-005 — у кабінеті батьків, адмінці й на сторінках входу тап нічого не читає

- **Пріоритет:** P3
- **Тип:** e2e
- **Кроки:**
  1. Торкнутися тексту в `/parent`.
- **Очікування:**
  - Нічого не звучить.
- **Автоматизація:** немає

#### TC-TTS-006 — кнопка дії з текстом має 🔊: динамік читає, кнопка лише діє

- **Пріоритет:** P1
- **Тип:** e2e
- **Мова:** усі
- **Передумови:** дитина на своєму екрані, голос і «Кнопки озвучення тексту» увімкнено
- **Кроки:**
  1. Пройти рівень: на екрані перемоги біля «Наступний рівень», «Ще раз», «До ігор» є маленький 🔊. Торкнутися 🔊 біля «Ще раз».
  2. Торкнутися самої кнопки «Ще раз» (не динаміка).
  3. У «Мій світ» вибрати річ, яку можна побудувати: біля «Побудувати» є 🔊 — торкнутися його, потім кнопки.
  4. Те саме для «Продати», «Так» / «Ні» підтвердження продажу, «Відкрити» станції знань.
- **Очікування:**
  - Крок 1: звучить «Ще раз», рівень не перезапускається; 🔊 жовто пульсує, поки звучить.
  - Крок 2: рівень починається знову, нічого не читається.
  - Кроки 3–4: динамік читає підпис, але нічого не будує, не продає й не відкриває; кнопка робить дію без озвучення.
  - Кнопка без видимого тексту (лише ✕, лише іконка) динаміка не має.
  - 🔊 стоїть усередині кнопки, а не поруч із нею: на телефоні 360–390 px кнопка «🔓 Відчинити 🔊» станції знань уміщається в картку (без 🗝 — ціна вже на картці над нею).
- **Автоматизація:** немає
#### TC-TTS-010 — на тексті без дії 🔊 немає, він читається тапом
- **Пріоритет:** P1
- **Тип:** e2e
- **Мова:** усі
- **Передумови:** голос і «Кнопки озвучення тексту» увімкнено
- **Кроки:**
  1. Відкрити будь-яке завдання; торкнутися тексту завдання над дошкою.
  2. У грі «Пошук слів» торкнутися слова в списку (і ще не відкритого — з рисками).
  3. У детективній валізі торкнутися доказу; у BubblePop — цілі над бульбашками.
  4. У щоденнику спостережень торкнутися вступу й питання кроку.
- **Очікування:**
  - Біля жодного з цих текстів немає 🔊; динаміки лишаються лише на кнопках, картках відповідей, деталях, які перетягують, і рядках підказок.
  - Тап читає текст у промовленій формі й мовою голосу (завдання іншою мовою голосу — тією мовою), з золотим контуром.
- **Автоматизація:** немає

#### TC-TTS-007 — перемикачі батьків ховають 🔊 і глушать тап по тексту

- **Пріоритет:** P1
- **Тип:** e2e
- **Мова:** усі
- **Передумови:** кабінет батьків → «🎚️ Звук і текст»
- **Кроки:**
  1. Вимкнути «🔊 Кнопки озвучення тексту». Відкрити гру дитини, екран перемоги, «Мій світ».
  2. Повернути кнопки, але вимкнути голос повністю. Знову відкрити ті самі екрани, торкнутися заголовка й кнопок.
- **Очікування:**
  - Крок 1: жодного 🔊 — ні біля відповідей, ні на кнопках дій; тап по звичайному тексту ще читає (самостійне читання — без динаміків, але з підказкою пальцем).
  - Крок 2: 🔊 не видно ніде, тап по тексту нічого не читає; усі кнопки діють як звичайно.
- **Автоматизація:** немає

#### TC-TTS-008 — у кабінеті, адмінці й на сторінках входу кнопки без 🔊

- **Пріоритет:** P3
- **Тип:** e2e
- **Кроки:**
  1. Відкрити `/parent`, `/admin`, `/parent-login`, `/parent/mail`.
- **Очікування:**
  - На кнопках немає динаміка (стандарт стосується лише дитячого інтерфейсу).
- **Автоматизація:** немає

#### TC-TTS-009 — числа читаються реченням, а не знаками

- **Пріоритет:** P2
- **Тип:** e2e
- **Мова:** усі
- **Кроки:**
  1. У шторці торкнутися рядка цілі «ще 5 🍎 (12 / 20)».
- **Очікування:**
  - Ціль: «Ще 5 яблук — і ціль твоя! Уже є 12 з 20.» Скісних рисок, «·» і емодзі не чути.
- **Автоматизація:** немає

#### Історія змін

| Дата | Кейси | Що | Джерело |
|---|---|---|---|
| 2026-11-26 | TC-TTS-004, 006 змінено, TC-TTS-010 новий | 🔊 лише на кнопках: з тексту завдання, питань і вступу щоденника, слів пошуку, доказів валізи, цілі BubblePop прибрано (читаються тапом, `data-read-lang`); кнопка станції без 🗝, 🔊 у ній | запит власника (скриншоти, `improvements/26`) |
| 2026-11-21 | TC-TTS-009 | показане і промовлене — два поля | запит власника (скриншоти, `improvements/20`) |
| 2026-12-07 | TC-TTS-009 | крок зі «Сходинка N / M» у хабі прибрано — на картці гри шкали більше немає | запит власника (скриншот хабу) |
| 2026-11-20 | TC-TTS-002 змінено, TC-TTS-006…008 нові | 🔊 біля кнопок дій із текстом на дитячих екранах; вимикачі батьків | `docs/archive/2026-11-20/ui_pulsar_kids_v2_0.md` ч. 2 |
| 2026-11-12 | TC-TTS-001, 004 | тап пальцем (pointer), текст під пальцем і в SVG; тап обриває промпт, але не підказку чи факт | прохання власника: «не всі місця, де є текст, озвучуються» |
| 2026-11-12 | TC-TTS-001…005 | створено | `docs/archive/2026-11-12/1/PRD Update v4.1_ Game Shop, Flags Loop & Global Tap-to-Read.md` |


## 📄 docs/test-cases/platform/timeline.md

### Часова лінія (UI_CHRONO_SEQUENCE)

Область: platform
Код: `game/src/components/templates/SequenceLayout.tsx`, `Timeline.module.css`, `core/game/templates/validate.ts` (`sequenceCheckMode`)
Опис: `docs/architecture/timeline.md`

#### TC-TIMELINE-001 — вісь часу з кінцями, номерами місць і лотком карток

- **Пріоритет:** P1
- **Тип:** e2e
- **Мова:** усі
- **Передумови:** «Парад планет» крок 1 або «Пори року» з кроку 6
- **Кроки:**
  1. Відкрити завдання на порядок.
- **Очікування:**
  - Зверху вісь зі стрілкою й підписами кінців (напр. «біля Сонця → найдалі»), на осі пронумеровані місця 1…N, під ними — лоток перемішаних карток з динаміками. Кнопки «Готово» немає.
- **Автоматизація:** немає

#### TC-TIMELINE-002 — три картки: кожне місце приймає лише свою

- **Пріоритет:** P1
- **Тип:** e2e
- **Мова:** усі
- **Передумови:** завдання з 3 картками
- **Кроки:**
  1. Торкнутися правильної першої картки, потім місця 1.
  2. Торкнутися неправильної картки, потім місця 2.
- **Очікування:**
  - Перша картка фіксується зеленим, відрізок осі до неї світиться.
  - Неправильна лишається в лотку, дошка м’яко трусне — це помилка (без слова «неправильно»).
- **Автоматизація:** немає

#### TC-TIMELINE-003 — чотири–п’ять карток: лінія перевіряється, коли заповнена

- **Пріоритет:** P1
- **Тип:** e2e
- **Мова:** усі
- **Передумови:** завдання з 4–5 картками
- **Кроки:**
  1. Поставити першу картку правильно, решту — не на свої місця.
  2. Поставити все правильно.
- **Очікування:**
  - Після заповнення всіх місць правильні закріплюються зеленим, інші повертаються в лоток; одна помилка.
  - Коли все на місцях — уся вісь світиться зеленим, завдання зараховано, показано факт.
- **Автоматизація:** немає

#### TC-TIMELINE-004 — картку можна перетягнути або поставити двома дотиками, і забрати назад

- **Пріоритет:** P2
- **Тип:** e2e
- **Мова:** усі
- **Передумови:** завдання з 4+ картками
- **Кроки:**
  1. Перетягнути картку на місце пальцем.
  2. Торкнутися поставленої (ще не закріпленої) картки, потім лотка.
- **Очікування:**
  - Обидва способи ставлять картку; поставлена й не закріплена картка повертається в лоток.
- **Автоматизація:** немає

#### TC-TIMELINE-005 — підказка показує перше незаповнене місце і його картку

- **Пріоритет:** P2
- **Тип:** e2e
- **Мова:** усі
- **Передумови:** дві помилки в завданні
- **Кроки:**
  1. Подивитися на вісь і лоток.
- **Очікування:**
  - Перше ще не закріплене місце і картка, що туди належить, пульсують золотим; у «Параді планет» під дошкою — весь ряд планет.
- **Автоматизація:** немає

#### TC-TIMELINE-006 — картки лотка — рівними рядами, по центру

- **Пріоритет:** P2
- **Тип:** manual
- **Платформа:** телефон 390×844
- **Кроки:**
  1. Відкрити завдання і подивитися на лоток.
- **Очікування:**
  - До трьох карток — в одному рядку; «Парад Планет» з 4 планетами — 2 + 2 (на телефоні чотири в рядок не вміщають назв).
  - 5 карток — 3 + 2, неповний рядок — по центру, ніколи одна картка зліва.
- **Автоматизація:** немає

#### Історія змін

| Дата | Кейси | Що | Джерело |
|---|---|---|---|
| 2026-11-20 | TC-TIMELINE-001…005 | створено | `docs/archive/2026-11-20/ui_template_ux_spec_v2_0_ui_chrono_sequence.md` |
| 2026-11-21 | TC-TIMELINE-006 | створено: рівні ряди лотка (`rowColumns`) | запит власника (скриншоти, `improvements/20`) |


## 📄 docs/test-cases/site/consent.md

### Сайт: питання про cookie

Область: site
Код: `website/src/consent.ts` (правила), `website/src/scripts/consent.ts` (питання), `website/src/scripts/pixel.ts`, `website/src/scripts/analytics/google.ts`, `#consent` у `website/{index,games,legal,pricing}.html`
Опис: `CLAUDE.md` → «The Meta pixel», `website/src/legal/<мова>/privacy.md` §5

#### TC-CONSENT-001 — Питання в ЄС: «Відхилити», «Налаштувати» й «Прийняти»

- **Пріоритет:** P1
- **Тип:** manual / unit
- **Платформа:** телефон 390×844
- **Мова:** усі
- **Передумови:** відвідувач із Польщі (чи без відомої країни), локальне сховище порожнє, не localhost.
- **Кроки:**
  1. Відкрити головну.
  2. Натиснути «Налаштувати».
  3. Увімкнути лише «Аналітичні (Google Analytics)», натиснути «Зберегти вибір».
  4. Перезавантажити сторінку.
- **Очікування:**
  - Унизу смуга на всю ширину екрана без заголовка: одне речення і «Детальніше» (на `/…privacy/`) ліворуч; праворуч «Налаштувати» (кнопка-контур), «Відхилити» і «Прийняти» (однакові заповнені кнопки), далі ×. × ховає смугу й нічого не зберігає: нічого не рахується, на наступній сторінці питання знову. «Відхилити» зберігає `{"analytics":false,"marketing":false}`, смуга зникає. Поза ЄС, Британією й Швейцарією (коли питання відкрито з футера) «Відхилити» немає, відмова — через «Налаштувати».
  - До вибору не завантажено ні `connect.facebook.net`, ні `googletagmanager.com`.
  - У налаштуваннях: «Необхідні» — завжди увімкнені й неактивні; аналітика й маркетинг — вимкнені.
  - Після збереження — завантажено лише Google Analytics; `pulsar-consent-v2` = `{"analytics":true,"marketing":false}`; після перезавантаження картка не з’являється, пікселя немає.
- **Автоматизація:** `website/tests/consent.test.ts` (`readPrefs`, `allowedBy`, розмітка)

#### TC-CONSENT-002 — Поза ЄС і з Global Privacy Control

- **Пріоритет:** P1
- **Тип:** manual / unit
- **Платформа:** десктоп
- **Мова:** en
- **Передумови:** відвідувач зі США; спершу без GPC, потім із GPC у браузері.
- **Кроки:**
  1. Відкрити головну без GPC.
  2. Очистити сховище, увімкнути GPC, відкрити знову.
  3. Відкрити «Cookie settings» у футері.
- **Очікування:**
  - Без GPC картка не з’являється, піксель і аналітика працюють.
  - З GPC — не працює ні те, ні інше, картка не з’являється.
  - «Cookie settings» відкриває картку; перемикачі показують, що працює зараз; вибір зберігається.
- **Автоматизація:** `website/tests/consent.test.ts`

#### Історія змін

| Дата | Кейси | Що | Джерело |
|---|---|---|---|
| 2026-11-25 | TC-CONSENT-001, 002 | створено: банер «We value your privacy» з окремими аналітикою й маркетингом | `docs/archive/2026-11-25/[PK] SPEC_Legal_Docs_And_Cookie_Banner_v1 (2).md` |


## 📄 docs/test-cases/site/email-demo.md

### Демо за email: вікно на сайті, гра одразу, підтвердження перед оплатою

Область: site, parents, api
Код: `website/src/scripts/demo.ts`, `website/{index,games}.html` (`dialog[data-demo]`), `game/src/core/account/auth/useAuthStore.ts` (`adoptDemoHandoff`), `game/src/core/app/demoArrival.ts`, `game/src/components/paywall/CheckoutStep.tsx`, `game/src/pages/auth/Auth0Login.tsx` (`login_hint`), `api/…/service/DemoService.java`, `api/…/web/DemoController.java`, `api/…/mail/service/letters/DemoLetter.java`
Опис: `docs/architecture/demo-access.md`
Специфікація: `docs/specs/features/email-demo-access.feature` (`@api` — Cucumber, `DemoSteps`)

#### TC-DEMO-001 — головна: пошта → кабінет, форма дитини, «Відкрити гру»

- **Пріоритет:** P0 · **Тип:** manual / Playwright · **Мова:** uk, en, pl
- **Кроки:** а) головна → «Спробувати демо →» на першому екрані → нова адреса → «Відкрити гру →»; б) те саме з «Почати безкоштовно» внизу сторінки.
- **Очікування:** а) кнопка на місці стає полем пошти (у фокусі) з рядком «Натискаючи, ви погоджуєтеся з умовами і політикою конфіденційності»; б) те саме поле у вікні. Посилання відкриваються в новій вкладці; після кнопки відкривається кабінет батьків із формою нової дитини (дитини «Зірочка» більше немає); після створення дитини в її картці світиться «Відкрити гру»; в адресі немає `#demo=`. Зверху кабінету — «Демо-режим…» і «Зберегти назавжди» (веде на реєстрацію Auth0 з адресою демо).
- Перевірено 2026-12-05 локально (390×844); новий шлях через кабінет (2026-12-06) — ще ні.

#### TC-DEMO-002 — помилкова адреса

- **Пріоритет:** P1 · **Тип:** manual
- **Кроки:** у вікні ввести `mama@` → «Відкрити гру».
- **Очікування:** рядок «Перевірте адресу пошти…», запиту на сервер немає.

#### TC-DEMO-003 — сторінка гри відкриває цю гру

- **Пріоритет:** P0 · **Тип:** manual
- **Кроки:** сторінка гри, відкритої в Безкоштовному плані → «Грати в цю гру» → нова адреса.
- **Очікування:** одразу відкривається саме ця гра. Для гри, закритої в Безкоштовному плані, (напр. `math:add`) відкривається її галактика без вікна «Поки що закрито» (перевірено 2026-12-05).

#### TC-DEMO-004 — адреса з акаунтом або з демо

- **Пріоритет:** P0 · **Тип:** manual
- **Кроки:** а) адреса підтвердженого акаунта; б) адреса, з якою демо вже почали в іншому браузері.
- **Очікування:** а) текст API про наявний акаунт і кнопка «Увійти в кабінет батьків» (`parent-login?email=…`); б) текст «Демо з цією адресою вже почали. Введіть код із пошти, щоб продовжити гру.» і кнопка «Отримати код на пошту» (`parent-login?otp=1&email=…`) → Auth0 одразу на екрані коду для цієї адреси (без вибору способу входу) → лист «Ваш код входу в Pulsar Kids: 123456» мовою сайту (uk/en/pl) → 6 цифр → кабінет демо, діти й прогрес на місці, бейджа «Демо-режим» немає; нового демо немає. Б зі старою кнопкою («Підтвердити акаунт» → реєстрація) перевірено 2026-12-05; з кодом — ще ні (потрібне з'єднання `email` у тенанті: `scripts/auth0/emails.sh passwordless`).

#### TC-DEMO-005 — підтвердити акаунт перед оплатою

- **Пріоритет:** P0 · **Тип:** manual (пісочниця Stripe, платний режим увімкнено)
- **Кроки:** демо → кабінет → план «Сімейний», рік, 3 дитини, промокод → оплата.
- **Очікування:** замість форми Stripe — «Підтвердьте акаунт, щоб оплатити» і кнопка «Підтвердити акаунт»; вона веде на `parent-login?otp=1&email=…&offer=…` → Auth0 надсилає 6-значний код (без пароля) → після коду відкривається оплата з тим самим планом, періодом, дітьми й промокодом; «Зірочка» з прогресом у кабінеті.
- Ще не перевірено: локально платний режим вимкнено.

#### TC-DEMO-006 — лист «Ви почали демо»

- **Пріоритет:** P1 · **Тип:** manual (адмінка «Пошта» → «Шаблони» → `demo-started`)
- **Кроки:** переглянути `demo-started` у режимах «Десктоп 600» і «Мобільний 375» трьома мовами; потім справжній лист у Gmail, Apple Mail, Outlook.
- **Очікування:** заголовок «Демо відкрито — усі ігри на 7 днів», адреса демо жирним і золота кнопка «Відкрити кабінет і гру →» видно на першому екрані без прокрутки; плашка «Як влаштовано ваше демо» з двома рядками (дні 1–7 / з 8-го дня); три завдання з картинками (у Gmail і Outlook — усі три, в Apple Mail — перемикач); три тези «Сімейного»; фіолетова картка плану з бейджем «N днів безкоштовно · Без реклами» і кнопкою «Спробувати «Сімейний» N днів безкоштовно →» (N — пробні дні зі Stripe; приклад «Без пробного періоду» — «Без реклами» і «Обрати «Сімейний» →») (на телефоні на всю ширину, стрілка не сама в рядку); «Команда Pulsar Kids»; рядок «Це були не ви?…». Інших листів на непідтверджену адресу немає (`@api`).

#### TC-DEMO-007 — кнопка листа відкриває демо-кабінет без входу

- **Пріоритет:** P0
- **Тип:** api (`email-demo-access.feature`, «Кнопка листа відкриває кабінет демо без входу») + manual
- **Кроки:**
  1. Почати демо зі своєю поштою; у листі «Ви почали демо» натиснути «Перейти в кабінет батьків» (в іншому браузері чи на телефоні).
  2. Підтвердити акаунт (вхід Auth0 перед оплатою) і ще раз натиснути ту саму кнопку в листі.
- **Очікування:**
  - Крок 1: одразу відкривається кабінет батьків цього демо-акаунта, без сторінки входу; в адресі після відкриття немає `#demo=`.
  - Крок 2: відкривається звичайний вхід з уже вписаною адресою.
  - У листі немає «(або хтось із вашою адресою)».
- **Автоматизація:** частково (`@api`)

#### TC-DEMO-010 — повторний вхід акаунта, підтвердженого кодом

- **Пріоритет:** P0 · **Тип:** manual
- **Кроки:** демо → «Зберегти назавжди» → код із пошти → кабінет → вийти; а) «Увійти» на тому самому пристрої; б) на іншому браузері — вікно демо на сайті з цією адресою.
- **Очікування:** а) Auth0 одразу на екрані коду для цієї адреси; б) «З цією адресою вже є акаунт…» і кнопка «Отримати код на пошту» (`?otp=1`), а не вхід із паролем. Знайдено 2026-12-06 (`pulsar233@yopmail.com` застряг на паролі); виправлення ще не на проді.

#### TC-DEMO-011 — після коду пароль на Auth0, і лише тоді кабінет

- **Пріоритет:** P0 · **Тип:** manual (прод або dev з `AUTH0_MGMT_*` і правом `update:users`)
- **Кроки:** а) демо → «Зберегти назавжди»; б) «Створити акаунт батьків» з новою адресою. В обох: код із пошти → сторінка Auth0 «Створіть обліковий запис» з уписаною адресою → пароль → назад.
- **Очікування:** кабінет відкривається одразу, без посилання з листа (лист Auth0 «Підтвердіть пошту» приходить — його кнопка нічого не міняє). Вийти → «Увійти» → адреса → пароль → кабінет. До пароля кабінет не відкривається. Ще не перевірено.

#### TC-DEMO-012 — друга кнопка листа: оплата «Сімейного» через код

- **Пріоритет:** P1
- **Тип:** api (`email-demo-access.feature`, «Друга кнопка листа веде до оплати «Сімейного» через код із пошти») + manual
- **Кроки:** почати демо; у листі натиснути «Спробувати «Сімейний» 7 днів безкоштовно».
- **Очікування:** відкривається демо-кабінет без входу, одразу вікно оплати «Сімейного» на рік; замість форми Stripe — «Підтвердьте акаунт, щоб оплатити» → код із пошти → та сама оплата. Для вже підтвердженого акаунта — вхід з адресою, далі оплата «Сімейного».
- **Автоматизація:** частково (`@api`)

#### TC-DEMO-013 — бейдж демо-тижня і перехід на базові ігри

- **Пріоритет:** P1 · **Тип:** manual (платний режим увімкнено; дні — через `created_at` демо-акаунта в тестовій базі)
- **Кроки:** 1) демо, день 1 і день 6 — кабінет і хаб; 2) демо на 8-й день — кабінет, хаб, клік на закриту гру, «Відкрити всі ігри» в кабінеті і в хабі.
- **Очікування:** 1) «Демо-тиждень: відкрито всі ігри (лишилось 7 дн.)» / «…(лишилось 2 дн.)», жодна гра не закрита; 2) «Демо-режим: відкрито базові ігри», кнопки «Зберегти назавжди» і «Відкрити всі ігри»; ігри поза «Безкоштовним» закриті замком; «Відкрити всі ігри» відкриває вікно планів (з хабу — через кабінет); акаунт і прогрес на місці. Права — `@api` (`DemoSteps`).

#### TC-DEMO-014 — в адмінці видно демо і коли воно закінчується

- **Пріоритет:** P2 · **Тип:** manual (адмінка «Акаунти»; демо-акаунти на 1-й і 8-й день — через `created_at` у тестовій базі)
- **Кроки:** 1) знайти в таблиці демо 1-го дня, розгорнути рядок; 2) те саме для демо 8-го дня; 3) акаунт, що почав із демо й підтвердив пошту; 4) звичайна реєстрація.
- **Очікування:** 1) під адресою жовта мітка «демо · до <дата +7 днів>»; у картці «Акаунт» → «Тип»: «Демо, пошту ще не підтвердили», «Демо-тиждень: усі ігри до <дата> (ще 7 дн.)», «Видалиться <останній візит +30 днів>…, якщо ніхто не зайде»; 2) мітка «демо · базові», «тиждень усіх ігор скінчився <дата> — зараз базові ігри»; 3) мітки немає, «Тип»: «Почали з демо · пошту підтвердили <дата>»; 4) мітки немає, «Реєстрація одразу акаунтом». Дати — `DemoEndsAtTest`.


## 📄 docs/test-cases/site/faq-header-footer.md

### Сайт — запитання, шапка, футер

Область: site
Код: `website/build/extras.ts` (`faqPage`), `website/build/games.ts`, `website/src/styles/hero.css`, `website/src/scripts/faq.ts`, `site/{index,games,legal,pricing}.html`, `website/src/styles/menu.css`, `website/src/scripts/language.ts`, `website/build/featureIcons.ts`, `website/src/release.ts`
Опис: `docs/architecture/website-code-implementation/site-structure.md`, `CLAUDE.md` → «The public site»

#### TC-SITE-FAQ-001 — запитання розгортається плавно, шеврон повертається

- **Пріоритет:** P2
- **Тип:** e2e
- **Мова:** усі
- **Кроки:**
  1. На `/faq/` і на головній торкнутися запитання, потім ще раз. Те саме на iPhone (Safari).
- **Очікування:**
  - Картка плавно розгортається (~0,3 с), відповідь проявляється, шеврон праворуч повертається на 180°; другий тап так само плавно згортає картку. На iPhone теж, без стрибка.
  - Тап по відповіді читає її вголос.
- **Автоматизація:** немає

#### TC-SITE-FAQ-002 — на сторінці запитань лише запитання, теми й пошук

- **Пріоритет:** P2
- **Тип:** e2e
- **Кроки:**
  1. Відкрити `/uk/faq/`, обрати тему «Безпека», ввести слово в пошук.
- **Очікування:**
  - Немає блоків «Усі ігри» і «Про нас», немає дати оновлення.
  - Теми «Оплата», «Безпека», «Час за екраном», «Методика» фільтрують список; пошук — за текстом; нічого не знайдено — підказка.
- **Автоматизація:** немає

#### TC-SITE-FOOT-001 — футер: правове в один рядок і дата оновлення

- **Пріоритет:** P2
- **Тип:** e2e
- **Кроки:**
  1. Прогорнути донизу головну, сторінку гри, `/uk/faq/`, `/uk/privacy/`.
- **Очікування:**
  - На кожній сторінці той самий футер: один рядок «Правова інформація: Політика конфіденційності · Умови користування · пошта» (на телефоні переноситься, але без заголовків-колонок).
  - Немає логотипа з гаслом «Навчання, схоже на пригоду» і колонки «Ігри» з галактиками.
  - Останній дрібний сірий рядок — «© 2026 · Останнє оновлення: 12.11.2026», без «Pulsar Kids v4.1».
  - Ніде на сторінці, крім футера, немає дати оновлення.
- **Автоматизація:** `website/tests/visibility.test.ts` (тест 7: дати немає в тілі сторінки)

#### TC-SITE-HEAD-001 — «🖨 Аркуші» у шапці

- **Пріоритет:** P2
- **Тип:** e2e
- **Платформа:** десктоп (ширше 720 px)
- **Кроки:**
  1. Натиснути «🖨 Аркуші» у шапці.
- **Очікування:**
  - На кнопці коротке слово («Аркуші» / «Karty» / «Printables»), повна назва — у підказці для зчитувача.
  - Відкривається сторінка сайту `/worksheets/` тією ж мовою, що й сторінка (з `/pl/` — `/pl/worksheets/`), з шапкою сайту.
- **Автоматизація:** немає

#### TC-SITE-HEAD-002 — шапка на телефоні: логотип, «Увійти», ☰

- **Пріоритет:** P1
- **Тип:** e2e
- **Платформа:** телефон (iPhone 16, 393 px)
- **Кроки:**
  1. Відкрити `/uk/`, потім `/uk/faq/` і `/uk/worksheets/`.
  2. Натиснути ☰; натиснути пункт меню; знову відкрити ☰ і торкнутися поза ним.
- **Очікування:**
  - У шапці лише «🪐 Pulsar Kids» в один рядок, «Увійти» і кнопка з трьома рисками; «Аркуші» й мова в шапці не видно.
  - ☰ перетворюється на ✕ і відкриває панель під шапкою: на головній — розділи сторінки («Для чого», «Ігри», «Батькам»), далі «🖨 Аркуші для друку», «🎮 Усі ігри», «💬 Запитання батьків», «Мова сайту» з мовами-кнопками (поточна виділена).
  - Панель розгортається з-під ☰ анімацією (пункти з’являються один за одним), на iPhone теж.
  - Тап на пункт веде туди й закриває меню; тап поза меню, повторний тап на ✕ чи Esc — меню плавно згортається й закривається.
  - Мова, якої власник не пропонує в країні, зникає і з меню.
- **Автоматизація:** немає

#### TC-SITE-HOME-001 — іконки карток головної: зрозумілий образ, не планети

- **Пріоритет:** P3
- **Тип:** manual
- **Кроки:**
  1. На головній переглянути розділи «Екранний час, за який спокійно» (`#about`) і «Кабінет батьків».
- **Очікування:**
  - Кожна іконка без підпису підказує зміст картки: лампочка (гра, що вчить думати), подушка з місяцем (вечори без «ще п’ять хвилин»), динамік (самостійно до читання), сходинки до зірки (навчання, про яке просять), сузір’я (прогрес, який видно), щит із галочкою (без реклами); у «Кабінеті батьків» — фази Місяця (сеанси), пісочний годинник, двоє дітей, сузір’я (сімейні цілі), шестерня (налаштування).
  - Іконки на м’якому сяйві із жовтою зірочкою, не емодзі й **не планети** (планети — лише на картках галактик).
- **Автоматизація:** немає

#### TC-SITE-HOME-002 — картка галактики: опис розділу, а не перелік ігор

- **Пріоритет:** P2
- **Тип:** e2e
- **Мова:** усі
- **Кроки:**
  1. На `/uk/`, `/` і `/pl/` переглянути картки розділу «Що можна робити».
- **Очікування:**
  - Під назвою галактики — одне-два речення мовою сторінки про те, що в розділі і які в ньому ігри; назв ігор і «+ N ігор» немає.
  - Нижче — мітка «N ігор»; назва веде на сторінку галактики.
- **Автоматизація:** `game/tests/catalog.test.mjs` (опис є всіма мовами), `website/tests/availability.test.ts`

#### TC-SITE-HOME-003 — Сонячна система в hero

- **Пріоритет:** P3
- **Тип:** manual
- **Платформа:** десктоп
- **Кроки:**
  1. Відкрити `/uk/` і подивитися на систему праворуч 20–30 секунд.
- **Очікування:**
  - Система видна під кутом: орбіти — еліпси, трохи нахилені.
  - Кожна планета обертається навколо своєї осі (плями/смуги пливуть по кулі), Венера — у зворотний бік.
  - Земля, Марс, Юпітер, Сатурн, Уран і Нептун мають супутники; на дальній половині орбіти супутник ховається за планету.
  - Кільця Сатурна: дальня половина за кулею, ближня — перед нею.
  - Із системним «зменшити рух» усе стоїть.
- **Автоматизація:** немає

#### TC-SITE-HOME-004 — низ головної рівний

- **Пріоритет:** P3
- **Тип:** manual
- **Платформа:** десктоп і телефон
- **Кроки:**
  1. Прогорнути головну від «Часті запитання» до футера.
- **Очікування:**
  - Запитання, картка «Знайшли помилку чи маєте ідею?» і «Готові до пригоди?» однакової ширини, краї на одній лінії.
  - У картці листа текст ліворуч, «Написати листа» праворуч (на телефоні — під текстом); ✉️ на одній лінії зі словами.
- **Автоматизація:** немає

#### TC-SITE-GAME-001 — «Про гру» на сторінці гри

- **Пріоритет:** P2
- **Тип:** e2e
- **Мова:** усі
- **Кроки:**
  1. Відкрити `/uk/games/math/add/`, `/uk/games/math/maze/`, `/uk/games/observation/weather/`.
- **Очікування:**
  - Рядки: Вік, Складність, Унікальних завдань, Як грати, (Належить до набору), Мови гри.
  - Немає «Підходить для», «Тривалість», «Один рівень».
  - «Додавання» — «2 000»; «Числовий лабіринт» — «понад 6 000» (рахується вибіркою); у «Погоді» (щоденник) рядка немає.
- **Автоматизація:** немає

#### TC-SITE-GAME-002 — «Завдання з гри» — справжні скріни гри

- **Пріоритет:** P1
- **Тип:** e2e
- **Мова:** усі
- **Кроки:**
  1. Відкрити `/uk/games/math/balance/`, `/uk/games/math/star-path/`, `/uk/games/math/maze/`, `/uk/games/astronomy/constellations/`, `/uk/games/geography/continents/` і `/games/math/add/`, `/pl/games/math/add/`.
- **Очікування:**
  - У розділі «Завдання з гри» — три скріни гри на телефоні в рамці (сходинка 1, середина, остання) з підписом «Сходинка N з M»; у вільної гри — один.
  - Нічого не вилазить за межі картки й не перекриває текст; на телефоні скріни гортаються вбік.
  - Мова скрінів — мова сторінки.
- **Автоматизація:** немає

#### TC-SITE-HEAD-003 — шапка однакова на всіх сторінках і підсвічує поточну

- **Пріоритет:** P2
- **Тип:** e2e
- **Платформа:** десктоп (ширше 960 px)
- **Кроки:**
  1. Відкрити `/uk/worksheets/`, сторінку гри, `/uk/privacy/`.
- **Очікування:**
  - У шапці є «Для чого», «Ігри», «Батькам», «Аркуші», «Увійти», мова — як на головній.
  - На аркушах кнопка «Аркуші» залита кольором; на сторінках ігор «Ігри» підкреслено.
  - На `/uk/worksheets/` немає підзаголовка «Виберіть тему, вік і кількість сторінок…».
- **Автоматизація:** немає

#### TC-SITE-LANG-001 — вхід батьків мовою сайту

- **Пріоритет:** P1
- **Тип:** e2e
- **Кроки:**
  1. На `pulsarkids.com/pl/` натиснути «Zaloguj się» → кабінет батьків, або «Utwórz konto rodzica».
- **Очікування:**
  - Форма Auth0 польською (`ui_locales=pl`); так само англійською з `/` і українською з `/uk/`.
- **Передумова:** у тенанті Auth0 Pulsar Kids увімкнені мови `uk`, `pl`, `en` (Tenant Settings → Languages).
- **Автоматизація:** немає

#### Історія змін

| Дата | Кейси | Що | Джерело |
|---|---|---|---|
| 2026-11-12 | TC-SITE-FAQ-001…002, TC-SITE-FOOT-001, TC-SITE-HEAD-001 | створено | `docs/archive/2026-11-12/1/PRD Update v4.1_ Game Shop, Flags Loop & Global Tap-to-Read.md` |
| 2026-11-26 | TC-SITE-FAQ-001, TC-SITE-HEAD-002 | запитання й меню ☰ відкриваються й закриваються анімовано в усіх браузерах, і в iOS Safari (`scripts/disclosure.ts`); кнопка — «Створити батьківський акаунт» | запит власника (скриншоти, `improvements/26`) |
| 2026-11-12 | TC-SITE-HEAD-001 | аркуші — сторінка сайту `/worksheets/` мовою сторінки, не кабінет батьків | запит власника |
| 2026-11-13 | TC-SITE-HEAD-001…002, TC-SITE-FOOT-001, TC-SITE-HOME-001, TC-SITE-LANG-001 | коротка кнопка «Аркуші», меню ☰ на телефоні, футер запитань без місії й ігор, іконки карток, Auth0 мовою сайту | `docs/new/2` (скриншоти власника) |
| 2026-11-17 | TC-SITE-FOOT-001, TC-SITE-HOME-001…004, TC-SITE-GAME-001 | футер в один рядок без логотипа й ігор, дата без версії; іконки — космос без планет; опис галактики на картці; система під кутом із супутниками; рівний низ головної; «Про гру» з унікальними завданнями | запит власника (скриншоти), `docs/architecture/website-code-implementation/site-structure.md` |
| 2026-11-17 | TC-SITE-HOME-001, TC-SITE-GAME-002, TC-SITE-HEAD-003 | іконки — прямий образ змісту; справжні скріни гри; шапка з розділами й підсвіткою на всіх сторінках; без підзаголовка аркушів | запит власника (скриншоти) |

#### TC-SITE-HOME-002 — «Екранний час, за який спокійно»: турботи батьків коротко

- **Пріоритет:** P2
- **Тип:** manual
- **Кроки:** відкрити `/uk/`, `/`, `/pl/`; прочитати опис під заголовком hero і секцію `#about` одразу під першим екраном.
- **Очікування:**
  - Опис hero без слова «браузерна»: час за екраном з користю — замість безкінечної стрічки дитина вчить математику, мову, географію та історію.
  - Секція `#about` одна (окремої «Знайомо?» немає): м'який заголовок «Екранний час, за який спокійно» і підзаголовок «Маленькі щоденні турботи — і прості відповіді на них».
  - Шість карток у порядку: «Гра, що вчить думати», «Вечори без «ще п'ять хвилин»», «Самостійно — ще до читання», «Навчання, про яке просять самі», «Прогрес, який видно», «Спокійна гра без реклами»; під кожною — одне-два короткі речення про те, що це дає батькам і дитині, без «кожна» в кожному рядку.
  - У першій картці — справжні розділи гри (математика, мова, логіка, астрономія, географія, історія, природа).
  - Під картками — жовта кнопка «Створити батьківський акаунт».
- **Автоматизація:** `website/tests/site.test.ts` (ключі словника, `llms.txt` з карток `about.*`)


## 📄 docs/test-cases/site/landing-simplification.md

### Сайт: простіший перший екран, одна кнопка, зірка, cookie-смуга, гарантії біля оплати

Область: site
Код: `website/index.html`, `website/src/locales/*.json`, `website/src/styles/{hero,sections,menu,buttons,consent,motion,pricing}.css`, `website/src/scripts/{cue,language,start-links}.ts`, `website/src/plans.ts` (`renderAssurance`), `game/src/core/app/demo.ts` (`beginDemo`), `game/src/main.tsx`
Опис: `docs/architecture/website-code-implementation/site-structure.md` (рішення 2026-12-05), `docs/architecture/code-guide/public-site.md`, `trial-game.md`
Джерело: `docs/archive/2026-12-05/` (специфікація спрощення сайту + посібник UX/CRO)

#### TC-LAND-001 — перший екран телефона без гортання

- **Пріоритет:** P0
- **Тип:** manual (виміри — скрипт Playwright, як у `docs/archive/2026-12-05/IMPLEMENTATION.md`)
- **Мова:** uk, pl, en
- **Кроки:**
  1. Відкрити `/uk/`, `/pl/`, `/` на 390×844 і 360×800, cookie-смугу закрити.
- **Очікування:**
  - Видно шапку, заголовок з віком «4–10», під ним одне речення про біль батьків («Екран, що навчає: без програшів і суперечок за телефон, час гри задають батьки.»), три телефони з кадрами гри (посередині «Математичні ваги»), жовту пульсуючу кнопку «Спробувати демо» із зеленою галочкою (без кружка, її довгий штрих доходить до верхнього правого кута; зірочки немає), під нею посилання «Або створити акаунт батьків» — рядка з трьома галочками немає; унизу екрана — ледь помітний напис подорожі «Дізнатись більше ↓» без рамки й фону (третій план). Кожне натискання плавно гортає до наступного розділу, напис змінюється без стрибків («Як виглядає гра», «42 гри — які саме», «Кабінет батьків», «Питання батьків», «Як почати»); після останнього розділу — «Нагору ↑». Кнопка подорожі завжди внизу, у хедер не заїжджає. Щойно жовта «Спробувати демо» сховалася під шапку, у шапку зверху з'їжджає маленька жовта «Спробувати демо ✓» (≤ 1100 px — «Демо ✓», ≤ 380 px — «Демо»; на телефоні замість назви логотипа) і відкриває те саме вікно пошти; поки на екрані кнопка демо внизу сторінки або нагорі — у шапці її немає; на 320–1440 px нічого в шапці не налазить одне на одне і шапка не росте. На телефоні (390×844, 360×640) перший екран заповнений рівномірно: внизу немає порожнечі, а телефони не виходять за краї.
  - Усе це вміщається в перший екран на 390×844, 390×664 і 360×640; наступного розділу («Екранний час…») не видно.
  - «Спробувати демо →» на місці стає полем пошти з кнопкою «Відкрити гру →» і рядком «Натискаючи, ви погоджуєтеся з умовами і політикою конфіденційності.»; поле в фокусі, зірка не падає (TC-DEMO-001).
  - Мов і рядка «Плани й ціни» під кнопкою немає.
  - Інших яскравих кнопок на першому екрані немає; «Увійти» — контурна.
  - Код мови («Укр» / «Pol» / «Eng») — у шапці, один дотик відкриває список мов.
  - Горизонтальної прокрутки немає.
- **Автоматизація:** немає

#### TC-LAND-002 — кнопки головної відкривають демо, посилання — реєстрацію, і все рахується

- **Пріоритет:** P0
- **Тип:** manual
- **Кроки:**
  1. На `/uk/` (згода на cookie дана) натиснути «Спробувати демо →» вгорі, «Почати безкоштовно» внизу сторінки, потім «Або створити акаунт батьків».
- **Очікування:**
  - Вгорі кнопка стає полем пошти на місці, внизу відкривається вікно з тим самим полем (TC-DEMO-001).
  - «Або створити акаунт батьків» відкриває форму **реєстрації** Auth0 (`/parents/parent-login?…&signup=1`), не входу.
  - GA4 DebugView: `trial_click`; Meta Test Events: `Lead`.
- **Автоматизація:** немає

#### TC-LAND-003 — «Грати в цю гру» зі сторінки гри відкриває реєстрацію, а не вхід (прод)

- **Пріоритет:** P0
- **Тип:** manual (на dev не відтворюється: там немає шляхів `/play`, `/parents`)
- **Передумови:** прод, без сесії
- **Кроки:**
  1. Відкрити сторінку гри, натиснути «Грати в цю гру».
- **Очікування:**
  - `/play/try?game=…` одразу переходить на `/parents/parent-login?…&signup=1` і відкриває форму реєстрації (раніше — вхід без `signup=1`: гра встигала відмалюватися й перебивала перенаправлення).
  - Під кнопкою: «Спершу безкоштовний акаунт для батьків, без картки — і гра відкриється одразу».
  - Після реєстрації кабінет нагадує про обрану гру.
- **Автоматизація:** немає

#### TC-LAND-004 — падуча зірка влучає в кнопку чи картку галактики і нікому не заважає

- **Пріоритет:** P2
- **Тип:** manual
- **Кроки:**
  1. На `/uk/` почекати 10–15 с; торкатися кнопки, коли летить зірка.
  2. Прогорнути до «42 гри у 8 галактиках» і почекати 10–15 с.
  3. Увімкнути «Зменшити рух» у системі, оновити сторінку.
  4. Перейти в іншу вкладку й повернутися.
- **Очікування:**
  - Крок 1: кнопка весь час повільно пульсує; раз на 5–7 с зірка-комета падає зліва направо під тим самим кутом, що й комети тла, влучає у верхній край кнопки, розсипається на дрібні золоті уламки, що відлітають від кнопки, а кнопка спалахує яскравіше й далі пульсує; дотик завжди потрапляє в кнопку.
  - Крок 2: зірка влучає в одну з видимих карток галактик, картка спалахує.
  - Крок 3: зірки й пульсу немає зовсім.
  - Крок 4: поки вкладка схована — зірка не летить.
- **Автоматизація:** немає

#### TC-LAND-005 — cookie-смуга на телефоні

- **Пріоритет:** P1
- **Тип:** manual
- **Передумови:** країна ЄС (питання показується), згода ще не дана
- **Очікування:**
  - Смуга внизу займає ≤ 18 % висоти 390×844, без рамки: одне речення, під ним «Налаштувати» (контур, відкриває перемикачі), «Відхилити» і «Прийняти» (однакові); × — у правому верхньому куті.
- **Автоматизація:** немає

#### TC-LAND-006 — під кнопкою оплати лише щит, вікно планів одної висоти

- **Пріоритет:** P1
- **Тип:** unit (`website/tests/site.test.ts`) + manual
- **Кроки:**
  1. `/uk/pricing/` (платний режим) — вибрати «Сімейний», потім «Базовий», потім «Безкоштовний».
- **Очікування:**
  - Заголовок «Екранний час, що вчить. Почніть безкоштовно».
  - Під кнопкою лише щит і «Без реклами й покупок у грі · безпечна оплата через Stripe» (у вікні цін на низькому екрані щит ховається); рядка про пробні дні, лист і скасування немає (власник, 2026-12-05).
  - На телефоні вікно планів завжди заввишки з екран: перемикання планів його не змінює, у плані з меншою кількістю пунктів під ними вільне місце, кнопка внизу (перевірено 2026-12-05, 390×844).
- **Автоматизація:** частково — `site.test.ts` («the page of prices draws Stripe’s plans…»)

#### TC-LAND-007 — посилання з реклами лишає свою мову

- **Пріоритет:** P0
- **Тип:** manual
- **Передумови:** у Польщі, кука `pk_lang` видалена
- **Кроки:**
  1. Відкрити `/uk/?utm_source=fb&utm_campaign=test`.
  2. Відкрити `/uk/` без міток (у новому профілі браузера).
- **Очікування:**
  - Крок 1: сторінка лишається українською, `pk_lang=uk`.
  - Крок 2: як і раніше, сторінка переходить на `/pl/` (TC-SITELANG-001).
- **Автоматизація:** немає

#### TC-LAND-010 — «Екранний час…», «Кабінет батьків», карусель гри, футер

- **Пріоритет:** P1
- **Тип:** manual
- **Мова:** uk, pl, en
- **Кроки:**
  1. На 390×844 прогорнути `/uk/` від «Екранний час, за який спокійно» до футера.
  2. У «Подивіться, як виглядає гра» провести пальцем по телефону ліворуч, потім праворуч; натиснути третю крапку.
- **Очікування:**
  - «Екранний час…» і «Кабінет батьків» — плитки: іконка ліворуч, назва праворуч, без описів і підзаголовка.
  - Карусель: під телефоном іконка галактики й назва гри; свайп ліворуч — наступна гра (ролик, іконка, назва змінюються, назва виїжджає справа), праворуч — попередня; крапка гри, що грає, заповнюється. Описів ігор немає.
  - «42 гри у 8 галактиках»: картки по дві в ряд, однакові, назва й «N ігор» не налазять одна на одну, порожніх карток немає.
  - Розділу «Як почати» немає; кнопка в «Готові до пригоди?» пульсує.
  - Футер дрібний, з тісними рядками й приглушений.
- **Автоматизація:** немає


## 📄 docs/test-cases/site/language-pricing-links.md

### Сайт: мова за країною, логотип, посилання з цін

Область: site
Код: `website/src/scripts/language.ts` (`countryFirst`), `website/src/scripts/pricing/flow.ts` (`start`), `pulsar-kids-ui/src/icons/icons.ts` (`logoMarkSvg`), `website/build/pages.ts` (`{{@logoIcon}}`), `scripts/aws/Caddyfile`
Опис: `docs/architecture/code-guide/public-site.md`, `pricing-and-stripe.md`; `docs/architecture/website-code-implementation/site-structure.md`

#### TC-SITELANG-001 — у Польщі сайт польський, хоч браузер український

- **Пріоритет:** P1
- **Тип:** manual
- **Мова:** uk, pl
- **Передумови:** без VPN, у Польщі; браузер українською; кука `pk_lang` видалена; прод чи dev за доменом (не localhost — там країна невідома)
- **Кроки:**
  1. Відкрити `pulsarkids.com` (Caddy перенаправить на `/uk/`).
  2. Вибрати в меню «Українська», перейти на головну знову.
- **Очікування:**
  - Крок 1: одразу після завантаження сторінка переходить на `/pl/` — польська мова, ціни в злотих (раніше: українська сторінка з польськими цінами).
  - Крок 2: вибір з меню поважається — сторінка лишається українською (кука `pk_lang=uk`), ціни все одно польські (ціни — за країною).
  - Внутрішні сторінки (`/uk/games/…`), відкриті за адресою, не перенаправляються.
- **Автоматизація:** немає

#### TC-SITELANG-002 — «Розпочати пригоду» з цін веде на реєстрацію мовою сторінки

- **Пріоритет:** P1
- **Тип:** manual
- **Мова:** усі
- **Кроки:**
  1. `/uk/pricing/` (або вікно цін з `?offer=…`) → Family → «Розпочати пригоду».
- **Очікування:**
  - Адреса `…/parents/parent-login?plan=family&period=…&children=…&signup=1&lang=uk`; відкривається форма **реєстрації** Auth0 українською, не форма входу.
- **Автоматизація:** немає

#### TC-SITELANG-003 — логотип у шапці — намальований знак, не емодзі

- **Пріоритет:** P3
- **Тип:** manual
- **Кроки:**
  1. Будь-яка сторінка сайту (головна, гра, ціни, правова) на телефоні й комп'ютері.
- **Очікування:**
  - Біля «Pulsar Kids» — знак застосунку (планета з кільцем на фіолетовій плитці, як іконка застосунку), чіткий на будь-якому екрані; емодзі 🪐 немає.
- **Автоматизація:** немає

#### Історія змін

| Дата | Кейси | Що | Джерело |
|---|---|---|---|
| 2026-11-25 | TC-SITELANG-001…003 | створено | `improvements/25` (п. 2, 3, 27) |


## 📄 docs/test-cases/site/worksheets-gate.md

### Сайт — пошта перед друком аркушів

Область: site
Код: `website/build/extras.ts` (`gate()`), `website/src/scripts/sheet-gate.ts`, `website/src/styles/sheet-gate.css`, `api/…/site/web/SiteLeadsController.java`, `site/service/SheetLeadService.java`, `game/src/pages/admin/LeadsPage.tsx`
Опис: `docs/architecture/website-code-implementation/site-structure.md` (2026-11-18), `wonderkids-marketing-handoff/docs/new/claude_pulsar_kids_meta_ads — відповідь.md`

#### TC-SITE-GATE-001 — «Друк» на аркушах спершу просить пошту

- **Пріоритет:** P1
- **Тип:** e2e
- **Мова:** усі
- **Кроки:**
  1. У чистому браузері відкрити `/worksheets/` (і окремо `/uk/worksheets/add-10/`), натиснути «Друк» або «PDF».
- **Очікування:**
  - Відкривається вікно поверх затемненого фону: заголовок, поле пошти, «Продовжити до друку», примітка про листи й відписку, «або», «Створити акаунт і почати гру».
  - Вікно друку браузера ще не відкривається.
- **Автоматизація:** немає

#### TC-SITE-GATE-002 — гарячі клавіші друку й збереження теж ведуть у вікно

- **Пріоритет:** P2
- **Тип:** e2e
- **Платформа:** десктоп
- **Кроки:**
  1. На сторінці аркуша без залишеної пошти натиснути Ctrl/⌘+P, потім Ctrl/⌘+S, потім PrintScreen.
- **Очікування:**
  - Ctrl/⌘+P і Ctrl/⌘+S не відкривають вікна браузера, а відкривають вікно пошти.
  - Після PrintScreen (знімок не зупинити) відкривається вікно пошти.
  - Друк через меню браузера дає аркуш лише з приміткою «Щоб надрукувати аркуш, введіть свою пошту на pulsarkids.com».
- **Автоматизація:** немає

#### TC-SITE-GATE-003 — неправильна адреса не приймається

- **Пріоритет:** P2
- **Тип:** e2e
- **Кроки:**
  1. Ввести «not-an-email», натиснути «Продовжити до друку».
- **Очікування:** під полем — «Введіть правильну адресу пошти.», вікно лишається.
- **Автоматизація:** `ApiTest` (відповідь API `invalid_email`)

#### TC-SITE-GATE-004 — після пошти друк іде одразу і більше не питає

- **Пріоритет:** P1
- **Тип:** e2e
- **Кроки:**
  1. Ввести правильну адресу, натиснути «Продовжити до друку».
  2. Закрити вікно друку, оновити сторінку, натиснути «Друк» ще раз; спробувати Ctrl/⌘+S.
- **Очікування:**
  - Після кроку 1 вікно закривається і відкривається вікно друку браузера.
  - Після кроку 2 вікна пошти немає ні на цій, ні на інших сторінках аркушів цього пристрою; Ctrl/⌘+S зберігає сторінку як звичайно.
  - В адмінці «Звіти → 📩 Адреси з аркушів» з'являється рядок: пошта, мова, країна, сторінка, джерело/посилання візиту. Та сама скринька вдруге — без нового рядка.
  - Там, де піксель дозволено, Meta отримує подію `Lead`.
- **Автоматизація:** `ApiTest` (зберігання один раз на скриньку, приховане поле робота)

#### TC-SITE-GATE-005 — «Створити акаунт і почати гру»

- **Пріоритет:** P2
- **Тип:** e2e
- **Кроки:**
  1. У вікні натиснути «Створити акаунт і почати гру».
- **Очікування:** відкривається реєстрація батьків (`parents.…/parent-login?utm_source=worksheets&utm_medium=gate&signup=1`); на цьому пристрої вікно пошти більше не з'являється.
- **Автоматизація:** немає


# RFC


## 📄 docs/rfc/RFC-001-ai-driven-document-driven-development.md

### RFC-001: Перехід монорепозиторію на AI-Driven Document-Driven Development

* **Статус:** Ready for Execution (AI-Agent Prompt & Spec)
* **Автор:** Software Architect
* **Стек:** Java 21+ (Backend) + React / TypeScript (Frontend) + AWS Smithy (Contracts) + AWS / Terraform (Infra)
* **Мета:** Перевести монорепозиторій на строго типізовану, контрактно-орієнтовану архітектуру (Contract-First & Spec-Driven Verification) з автоматизованими архітектурними запобіжниками, верифікацією бізнес-вимог, ізольованою структурою власних Core-скілів, системою `docs/inbox/` та `docs/archive/` і безпечним покроковим виконанням задач AI-агентом.

---

#### 0. Протокол роботи для AI-агента (ОБОВ'ЯЗКОВО ДО ВИКОНАННЯ)

> **Інструкція для Claude / AI-агента:** Ти виконуєш роль Senior Software Architect & Staff Engineer. Твоє завдання — модернізувати цей монорепозиторій згідно з описаними нижче етапами.
>
> ### ВАЖЛИВО: Протокол вирішення нестиковок із поточною структурою проєкту (Architecture Reconciliation)
> **Уважно прочитай це правило перед початком будь-якої роботи!**
> Поточна структура папок у цьому репозиторії вже частково оновлювалася архітектором вручну і може бути **більш актуальною (up-to-date)**, ніж дерево директорій, наведене в цьому документі як референс.
>
> Тому на **кожному етапі** проробки проєкту ти зобов'язаний дотримуватися такого алгоритму:
> 1. **Жодних мовчазних рішень:** Якщо ти бачиш розбіжність між реальною структурою папок/файлів у репозиторії та структурою, описаною в цьому RFC, **категорично заборонено** автоматично переміщувати файли, перейменовувати директорії або мовчки залишати все як є без обговорення.
> 2. **Обов'язкова зупинка та порівняння:** При виявленні будь-якої нестиковки на поточному кроці ти повинен зупинитися і вивести для користувача чітке порівняння:
>    * **Як зараз у репозиторії:** (реальний шлях та структура, яку ти бачиш).
>    * **Як описано в RFC-001:** (шлях із цього документа).
>    * **Твій аналіз:** чому поточна структура може бути правильною або які наслідки матиме зміна.
> 3. **Пряме запитання до архітектора:** Задай користувачу пряме запитання щодо цієї конкретної нестиковки з варіантами вибору:
>    * *Варіант А:* Залишити поточну структуру репозиторію як істину (і оновити відповідні посилання/конфіги/RFC під неї).
>    * *Варіант Б:* Переробити структуру відповідно до цього документа.
>    * *Варіант В:* Гібридне рішення (уточнити деталі).
> 4. **Продовження тільки після відповіді:** Продовжуй виконання етапу лише після того, як користувач дасть чітку відповідь по кожній виявленій нестиковці.
>
> ### Загальні правила взаємодії (Human-in-the-Loop):
> 1. **Покроковість:** Виконуй міграцію строго по одному етапу за раз (спочатку Етап 0, потім Етап 1 і т.д.). Не переходь до наступного етапу без явного дозволу користувача.
> 2. **Прозорість дій:** Перед початком кожного етапу коротко опиши: які саме файли будуть створені або змінені, які залежності додадуться і навіщо це робиться.
> 3. **Обов'язковий запит на апрув (Approval Gates):** Зупиняйся і запитуй підтвердження користувача перед виконанням будь-якої з цих дій:
>    * Будь-яка нестиковка між поточною структурою папок у репо та цим документом (див. Протокол вище).
>    * Зміна структури директорій або переміщення існуючих файлів проєкту.
>    * Перенесення та реорганізація існуючих скілів чи документів у `.claude/skills/custom/`.
>    * Модифікація кореневих файлів збірки (`pom.xml`, `build.gradle.kts`, `package.json`).
>    * Внесення змін у конфігурації бази даних або міграції.
>    * Створення чи модифікація файлів інфраструктури AWS (`infra/**/*.tf`) та запуск команд `terraform`.
>    * Видалення будь-якого існуючого коду або конфігів.
>    * Створення або перезапис Core-скілів (`.claude/skills/custom/**`) без попереднього інтерактивного узгодження структури та вмісту.
>    * Початок написання коду нової бізнес-фічі або гри до того, як користувач затвердив бізнес-специфікацію (`docs/specs/features/*.feature`).
> 4. **Верифікація:** Після кожного завершеного кроку запускай локальну перевірку (компіляцію, тести, лінтери) і звітуй про результат.

---

#### 1. Цільова структура монорепозиторію (Референс)

> *Примітка для AI:* Ця схема відображає базову цільову топологію. Якщо у репозиторії вже існують уточнені директорії для `apps/`, `docs/` чи інших модулів — застосовуй **Протокол вирішення нестиковок із Розділу 0** і став запитання користувачу перед змінами.

```text
root/
├── .claude/                        # [NEW] Інструкції та скіли для Claude
│   └── skills/
│       ├── custom/                 # [NEW] Особиста папка архітектора (усі власні та Core-скіли)
│       │   ├── architecture-docs/  # [NEW] Core-скіл створення архітектурних документів
│       │   │   └── SKILL.md
│       │   ├── game-implementation/# [UPDATED] Core-скіл створення документів реалізації ігор
│       │   │   └── SKILL.md
│       │   └── inbox-processor/    # [UPDATED] Оновлений скіл розбору docs/inbox/ та архівації
│       │       └── SKILL.md
│       └── external/               # [OPTIONAL] Сторонні / маркетплейс скіли (чужі)
├── .devcontainer/                  # [NEW] Ізольоване середовище розробки для людей та AI
│   └── devcontainer.json
├── docs/                           # Документація, специфікації, вхідний буфер та архів
│   ├── inbox/                      # Єдиний вхідний буфер для нових матеріалів (скіли, доки, TODO, скріншоти)
│   ├── archive/                    # Архів відпрацьованих задач (згрупований по днях)
│   │   └── YYYY-MM-DD/             # (сюди після успішного виконання переносяться TODO та скріншоти з docs/inbox/)
│   ├── specs/                      # Виконувані бізнес-специфікації (Single Source of Truth для бізнес-логіки)
│   │   └── features/               # Gherkin (.feature) файли, спільні для Backend і Frontend
│   │       └── order-discount.feature
│   ├── architecture/               # C4-діаграми (Mermaid) та опис потоків даних
│   ├── adr/                        # Architecture Decision Records (рішення та компроміси)
│   ├── rfc/                        # Технічні специфікації (цей документ)
│   └── patterns/                   # Еталонні приклади коду для Few-Shot навчання AI
├── contracts/                      # Єдине джерело істини для API на базі AWS Smithy
│   ├── smithy-build.json           # Конфігурація генерації Java та TypeScript коду
│   └── model/
│       └── main.smithy             # Схеми сервісів, операцій, структур та помилок
├── infra/                          # Інфраструктура AWS як код (Terraform)
│   ├── bootstrap/                  # S3 бакет для стейту з нативним блокуванням
│   ├── modules/                    # Перевикористовувані модулі (VPC, RDS, ECS, S3/CloudFront)
│   └── environments/               # Конфігурації середовищ (dev, staging, prod)
├── apps/
│   ├── backend/                    # [BACKEND] Java 21+ + Smithy Server + jOOQ + ArchUnit + Cucumber + PITest
│   │   ├── src/main/java/          # Доменна логіка, use-cases, Smithy-контролери, jOOQ-репозиторії
│   │   ├── src/main/resources/     # application.yml, міграції БД (Flyway/Liquibase)
│   │   └── src/test/java/          # ArchUnit тести, Cucumber step definitions, Testcontainers
│   └── frontend/                   # [FRONTEND] React + TypeScript + Vite + shadcn/ui + Playwright-BDD
│       ├── e2e/                    # E2E тестування бізнес-сценаріїв (Playwright + playwright-bdd)
│       │   ├── pages/              # Page Object Model (POM) класи сторінок та ігрових екранів
│       │   └── steps/              # Step definitions для запуску docs/specs/features/*.feature у браузері
│       ├── public/                 # Статичні асети (іконки, звуки/спрайти ігор, шрифти)
│       ├── src/
│       │   ├── api/                # Згенерований клієнт AWS Smithy + обгортки TanStack Query
│       │   ├── app/                # Ініціалізація додатку, провайдери (QueryClient, Router, Theme)
│       │   ├── components/
│       │   │   ├── ui/             # [NEW] Відкриті примітиви shadcn/ui (Button, Dialog, Table тощо)
│       │   │   └── shared/         # Перевикористовувані бізнес-компоненти (Layout, Header, ErrorBoundary)
│       │   ├── features/           # Ізольовані бізнес-модулі (auth, billing, orders)
│       │   ├── games/              # Ізольовані модулі ігор (кожна гра у власній підпапці)
│       │   ├── hooks/              # Спільні кастомні React-хуки
│       │   ├── lib/                # Утиліти (cn() для Tailwind, форматери, константи)
│       │   └── pages/              # Маршрути / сторінки застосунку
│       ├── components.json         # Конфігурація shadcn/ui
│       ├── playwright.config.ts    # Конфігурація E2E тестів та playwright-bdd
│       ├── package.json
│       └── tsconfig.json           # Суворий режим TypeScript (strict: true)
└── CLAUDE.md                       # Головна інструкція (System Prompt / Конституція) для AI
```

---

#### 2. Середовище та Інфраструктура: DevContainers + Terraform

##### 2.1. DevContainers
* **Призначення:** Декларативний опис середовища розробки у вигляді Docker-контейнера (`.devcontainer/devcontainer.json`). Гарантує, що і розробник, і AI-агент мають ідентичні версії Java, Node.js, Smithy CLI, Terraform, AWS CLI та Docker.
* **Вимоги до реалізації:**
  * Базовий образ: `mcr.microsoft.com/devcontainers/base:ubuntu`.
  * Features: `java` (21+), `node` (22 LTS), `terraform` (latest), `aws-cli` (v2), `docker-in-docker` (обов'язково для роботи Testcontainers).
  * VS Code / IDE розширення: підтримка Java, Tailwind CSS, Terraform, Smithy, Cucumber (Gherkin) та ESLint.

##### 2.2. Terraform (Infrastructure as Code для AWS)
* **Чому стейт зберігається в S3, а не в Git:**
  1. `terraform.tfstate` зберігає реальні паролі БД (RDS), приватні ключі та секрети у відкритому вигляді — комітити його в Git небезпечно.
  2. Робота в різних Git-гілках призводить до розсинхрону стейту і нерозв'язних merge-конфліктів у JSON, що може випадково видалити реальні ресурси в AWS.
  3. S3 підтримує шифрування, версіонування та механізм блокування (Locking), щоб AI-агент і CI/CD не перезаписали стан одночасно.
* **Реалізація (`infra/bootstrap/`):**
  1. Використати сучасний нативний механізм Terraform 1.10+: S3 бакет із увімкненим версіонуванням та параметром `use_lockfile = true` у блоці `backend "s3"` (окрема таблиця DynamoDB більше не потрібна).
  2. Створити структуру модулів `infra/modules/` та середовищ `infra/environments/{dev,prod}`.
  3. Підготувати шаблони `import {}` блоків для перенесення існуючих AWS-ресурсів під управління Terraform без їх перестворення.

---

#### 3. Контрактний шар: AWS Smithy (Contract-First)

##### 3.1. Що таке AWS Smithy і чому ми обираємо його?
**AWS Smithy** — це типізована мова опису інтерфейсів (IDL), розроблена AWS. Ми описуємо доменну модель, сервіси, операції та помилки у лаконічних `.smithy` файлах, а генератор `smithy-build` автоматично створює:
* Строго типізовані **Java-інтерфейси сервера та DTO** (для Spring Boot / Quarkus).
* Повноцінний **TypeScript SDK клієнт** для React (з типізацією запитів, відповідей та бізнес-помилок).
* Файл **OpenAPI 3.1** (за потреби для AWS API Gateway).

##### 3.2. Вимоги до інтеграції AWS Smithy:
1. Налаштувати `contracts/smithy-build.json` із плагінами `java-server-codegen` та `typescript-client-codegen`.
2. На Java-бекенді контролери повинні імплементувати згенеровані Smithy-інтерфейси операцій.
3. На React-фронтенді згенерований TypeScript клієнт обгортається у хуки **TanStack Query (React Query)** у директорії `apps/frontend/src/api/`.

---

#### 4. Backend: Міграція на jOOQ та контроль через ArchUnit

##### 4.1. jOOQ (Типобезпечний SQL замість магії JPA/Hibernate)
* **Архітектурна мета:** Усунути приховані проблеми Hibernate (`N+1` запити, `LazyInitializationException`), з якими помиляються AI-агенти. З **jOOQ** схема БД компілюється в Java-класи, і будь-яка зміна колонки в БД миттєво перевіряється компілятором.
* **Стратегія впровадження:**
  1. **Співіснування:** Налаштувати `DSLContext` від jOOQ поверх існуючого `DataSource` і транзакцій Spring (`@Transactional`). Новий код пишеться виключно на jOOQ, старий JPA мігрується поступово.
  2. **Генерація через Testcontainers:** Під час `generate-sources` Maven/Gradle плагін піднімає тимчасовий PostgreSQL, накатує міграції Flyway/Liquibase і генерує класи таблиць.
  3. **Мапінг:** Використовувати Java `record` та `Records.mapping(...)`.

##### 4.2. ArchUnit (Автоматичний архітектурний рев'юер)
* **Архітектурна мета:** Виконувані JUnit 5 тести, які блокують збірку, якщо AI порушив шари архітектури або правила кодування.
* **Обов'язкові правила в `ArchitectureTest.java`:**
  1. Пакет `..domain..` не залежить від `..infrastructure..`, `..web..`, `org.springframework..` або `org.jooq..`.
  2. Тільки класи в `..infrastructure.persistence..` можуть використовувати `org.jooq.DSLContext`.
  3. Відсутність циклічних залежностей між модулями (`beFreeOfCycles()`).
  4. Заборона `@Autowired` на полях (`NO_CLASSES_SHOULD_USE_FIELD_INJECTION`) та заборона `System.out`.
  5. Тимчасове заморожування легасі-порушень через `FreezingArchRule`, щоб суворі правила діяли на весь новий код із першого дня.

---

#### 5. Frontend: Архітектура React, перехід на shadcn/ui та Playwright

##### 5.1. Архітектура директорій `apps/frontend/` (Feature & Game Modularity)
Щоб AI-агент не змішував бізнес-логіку платформи, мережеві запити та логіку ігор, фронтенд організується за модульним принципом:
* **`src/api/`** — єдине місце для взаємодії з бекендом. Містить автозгенерований Smithy TypeScript клієнт та типізовані React Query хуки (`useQuery`, `useMutation`). Прямі виклики `fetch` або `axios` у компонентах заборонені.
* **`src/components/ui/`** — базові UI-примітиви від **shadcn/ui** (кнопки, інпути, модальні вікна, таблиці, форми). AI читає їхній вихідний код і будує інтерфейси виключно на них.
* **`src/features/<feature-name>/`** — ізольовані бізнес-фічі платформи (наприклад, `billing/`, `profile/`, `leaderboard/`). Кожна фіча містить власні підпапки `components/`, `hooks/`, `types.ts`. Фічі не імпортують внутрішні файли одна одної напряму.
* **`src/games/<game-name>/`** — кожна нова гра ізольована у власному модулі (наприклад, `games/crash/`, `games/roulette/`), зі своїми станами, анімаціями, ігровим UI та підключенням до ігрового Smithy API.
* **`e2e/`** — наскрізні тести на базі **Playwright + playwright-bdd**, які лежать поруч із застосунком і використовують спільні сценарії з `docs/specs/features/*.feature`.

##### 5.2. shadcn/ui (AI-Native дизайн-система)
* **Архітектурна мета:** Компоненти (Radix UI + Tailwind CSS) копіюються як відкритий вихідний код у `apps/frontend/src/components/ui/`, де AI-агент бачить їхню реальну реалізацію.
* **Стратегія впровадження:** Ініціалізувати Tailwind CSS + `shadcn/ui`, встановити базові примітиви (`button`, `input`, `form`, `table`, `dialog`, `select`, `card`, `sonner`) і застосувати патерн **Strangler Fig** (весь новий UI пишеться тільки на `shadcn/ui`).

##### 5.3. Playwright (E2E та браузерний контроль)
* **Вимоги до реалізації:** Налаштувати Playwright у `apps/frontend` із патерном **Page Object Model (POM)** (`e2e/pages/`) та виключно семантичними локаторами (`getByRole`, `getByLabel`, `getByTestId`).

---

#### 6. Автоматична верифікація бізнес-вимог (Spec-Driven Verification)

##### 6.1. Головна проблема AI-тестування та її вирішення
Якщо попросити AI одночасно написати код фічі та юніт-тести до неї, AI часто підганяє тести під власні баги. Щоб гарантувати **перевірку реальних бізнес-вимог**, впроваджується трирівневий конвеєр верифікації на базі **Executable Specifications (Gherkin)**:

1. **Ізоляція етапу специфікації:** Бізнес-вимоги описуються у файлах `docs/specs/features/*.feature` мовою **Gherkin** (`Given / When / Then`) **ДО** написання коду. Людина-архітектор рев'юїть і апрувить `.feature` файл як бізнес-контракт.
2. **Рівень 1 — Backend BDD (Cucumber + JUnit 5 + Testcontainers):** Cucumber напряму виконує сценарії з `docs/specs/features/*.feature` проти реального Spring контексту та бази даних PostgreSQL у Docker.
3. **Рівень 2 — Frontend E2E BDD (Playwright + `playwright-bdd`):** Бібліотека `playwright-bdd` використовує **ті самі `.feature` файли** для генерації та запуску E2E тестів у реальному браузері. Один бізнес-документ валідує наскрізну роботу системи від кнопки в React до запису в PostgreSQL.
4. **Рівень 3 — Mutation Testing (PITest для Java):** Інструмент **PITest** під час збірки навмисно вносить мутації у скомпільований Java-байткод (змінює `>` на `<`, `+` на `-`, видаляє `if`-перевірки) і перезапускає тести. Якщо мутація вижила (тести залишилися зеленими при зламаній логіці), збірка падає — це не дає AI писати «пусті» тести без перевірки бізнес-умов.

##### 6.2. Стандарт написання бізнес-документа (`docs/specs/features/*.feature`)

Кожен бізнес-документ повинен містити:
* **Бізнес-контекст (`Feature`):** Хто користувач, що робить і яку бізнес-цінність отримує.
* **Бізнес-правила (`Rule`):** Чіткі формули, ліміти, ролі та обмеження.
* **Позитивні та негативні сценарії (`Scenario`):** Описані мовою бізнесу (доменною мовою), **без** технічних деталей (без згадок SQL, JSON, CSS-селекторів чи HTTP-кодів).
* **Таблиці граничних значень (`Scenario Outline` + `Examples`):** Обов'язкові для всіх розрахунків, статусів та валідацій.

###### Еталонний приклад файлу `docs/specs/features/order-discount.feature`:
```gherkin
Feature: Розрахунок корпоративної знижки при оформленні замовлення
  Як зареєстрований B2B-клієнт
  Я хочу отримувати автоматичну знижку залежно від обсягу замовлення та мого рівня лояльності
  Щоб оптимізувати витрати компанії на закупівлі

  Rule: Розмір знижки залежить від суми замовлення та статусу клієнта, але не може перевищувати 25%

    Scenario Outline: Розрахунок фінальної вартості замовлення для різних рівнів клієнтів
      Given клієнт має статус лояльності "<loyalty_tier>"
      And у кошику клієнта є товари на загальну суму <order_amount> USD
      When клієнт підтверджує оформлення замовлення
      Then система застосовує знижку <expected_discount_percent>%
      And фінальна сума до сплати становить <final_amount> USD
      And замовлення зберігається зі статусом "CONFIRMED"

      Examples:
        | loyalty_tier | order_amount | expected_discount_percent | final_amount |
        | STANDARD     | 500.00       | 0                         | 500.00       |
        | STANDARD     | 1000.00      | 5                         | 950.00       |
        | GOLD         | 1000.00      | 15                        | 850.00       |
        | VIP          | 5000.00      | 25                        | 3750.00      |

  Rule: Заблокований клієнт не може оформити замовлення

    Scenario: Відмова в оформленні замовлення при наявності простроченої заборгованості
      Given клієнт має статус лояльності "GOLD"
      And у клієнта є прострочена заборгованість на суму 100.00 USD
      When клієнт намагається підтвердити замовлення на суму 500.00 USD
      Then система відхиляє операцію з бізнес-помилкою "OVERDUE_DEBT_EXISTS"
      And нове замовлення не створюється
```

---

#### 7. Організація скілів, система `docs/inbox/` + `docs/archive/` та інтерактивні Core-скіли

> **Критичні вимоги:**
> 1. Для того щоб архітектор завжди чітко розрізняв власні авторські скіли та сторонні скіли, усі кастомні скіли проєкту фізично ізолюються в `.claude/skills/custom/`.
> 2. Єдиний вхідний буфер для нових матеріалів знаходиться в `docs/inbox/` (без підпапок `draft`/`ready`), а архів відпрацьованих задач та скріншотів зберігається по днях у `docs/archive/YYYY-MM-DD/`.

##### 7.1. Архітектура директорії `.claude/skills/` (Розділення «Своє / Чуже»)
1. **`.claude/skills/custom/` (Власні скіли архітектора):**
   * Сюди складаються **виключно** кастомні скіли, створені або затверджені архітектором проєкту.
   * **Обов'язкова міграція існуючих документів:** Під час налаштування Claude повинен знайти всі існуючі кастомні скіли, промпт-інструкції, поточний скіл розбору вхідних файлів та документ щодо реалізації ігор у репозиторії, показати їхній список користувачу і (після апруву) перенести їх у `.claude/skills/custom/<skill-name>/SKILL.md`.
2. **`.claude/skills/external/` (Сторонні скіли):**
   * Використовується для сторонніх скілів (встановлених із зовнішніх репозиторіїв, маркетплейсів чи фреймворків), щоб вони ніколи не змішувалися з авторськими інструкціями архітектора.
3. **Гарантія автопідхоплення в `CLAUDE.md`:**
   * Оскільки стандартний механізм сканування шукає `SKILL.md` на першому рівні вкладеності `.claude/skills/*/SKILL.md`, у файлі `CLAUDE.md` має бути прописана явна директива: *«Усі кастомні скіли проєкту знаходяться в `.claude/skills/custom/`. Перед початком будь-якої задачі перевір каталог `.claude/skills/custom/` та застосовуй відповідний `SKILL.md` з найвищим пріоритетом»*.

##### 7.2. Вхідний буфер `docs/inbox/` та архів `docs/archive/YYYY-MM-DD/`
У директорії `docs/` використовуються дві системні папки для потокової роботи з задачами:
* **`docs/inbox/`** — єдине вікно входу (без поділу на `draft`/`ready`), куди архітектор закидає матеріали для реалізації за запитом:
  1. Нові файли скілів (`SKILL.md` або папки скілів).
  2. Нові технічні, архітектурні або бізнес-документи (RFC, ADR, описи нових фіч чи ігор).
  3. Файли з TODO-списками та актуальними задачами.
  4. Скріншоти багів або візуальних правок UI (`.png`, `.jpg`, `.webp`) + текстовий опис до них.
* **`docs/archive/YYYY-MM-DD/`** — архів у папці `docs/`, де кожен день має власну піддиректорію формату `YYYY-MM-DD` (наприклад, `docs/archive/2026-11-23/`).

###### Життєвий цикл обробки `docs/inbox/` за запитом користувача:
1. **Сканування та план:** Коли користувач просить розібрати вхідні задачі, Claude сканує `docs/inbox/`, класифікує знайдені файли за типом (скіл, документ, TODO, скріншот), формує план дій і запитує апрув користувача.
2. **Реалізація:** Claude виконує задачі згідно з документами, TODO та скріншотами з `docs/inbox/` (дотримуючись правил архітектури, Smithy, jOOQ, shadcn/ui та Gherkin-тестів) і перевіряє збірку/тести.
3. **Розумне розкладання файлів після успішної реалізації:**
   * **Нові скіли** $\rightarrow$ переносяться з `docs/inbox/` у `.claude/skills/custom/<skill-name>/SKILL.md` (якщо авторські) або `.claude/skills/external/<skill-name>/SKILL.md` (якщо сторонні, за підтвердженням користувача).
   * **Архітектурні та технічні документи** $\rightarrow$ переносяться з `docs/inbox/` у постійну документацію проєкту (`docs/rfc/`, `docs/adr/` або `docs/architecture/`).
   * **Бізнес-специфікації** $\rightarrow$ фіксуються у `docs/specs/features/*.feature`.
   * **TODO-файли та скріншоти для фіксів** $\rightarrow$ після успішної реалізації та проходження тестів переносяться з `docs/inbox/` в архів у папку поточного дня: **`docs/archive/YYYY-MM-DD/`** (щоб `docs/inbox/` залишався порожнім і чистим, а історія виконаних фіксів і скріншотів зберігалася хронологічно).

##### 7.3. Обов'язкова підготовка перед створенням/оновленням Core-скілів (Pre-flight Check)
Перед тим як пропонувати структуру чи текст Core-скілів, Claude **зобов'язаний**:
1. **Завантажити та звірити офіційну специфікацію Agent Skills:** Отримати актуальну документацію щодо стандарту створення Claude Agent Skills (формат директорії `<skill-name>/SKILL.md`, структура обов'язкового YAML frontmatter: `name`, `description`, правила progressive disclosure, додавання папок `templates/` або `references/`, найкращі практики написання інструкцій для скілів).
2. **Знайти та проаналізувати існуючі документи проєкту:** Просканувати репозиторій, знайти всі наявні кастомні скіли, поточний скіл обробки вхідних задач та поточний документ/інструкцію щодо реалізації ігор, і підготувати план їх перенесення в `.claude/skills/custom/`.

##### 7.4. Core-скіл №1: Створення архітектурних документів (Новий скіл)
* **Цільове розташування:** `.claude/skills/custom/architecture-docs/SKILL.md` (та супутні шаблони в `.claude/skills/custom/architecture-docs/templates/`).
* **Призначення:** Чіткий, детермінований регламент того, як створювати будь-які архітектурні документи для розширення системи (RFC для нових підсистем, ADR для вибору технологій/патернів, C4-діаграми в Mermaid, проєктування нових Smithy-сервісів, схем БД для jOOQ та інфраструктурних модулів у Terraform).
* **Режим створення (Інтерактивний діалог):**
  * Агент не генерує файл мовчки. Він ставить користувачу серію структурованих уточнюючих запитань (які типи архітектурних документів потрібні, які обов'язкові секції, правила рев'ю, вимоги до діаграм та контракту).
  * Після отримання відповідей агент формує чернетку `SKILL.md` + шаблонів, показує їх користувачу, вносить правки за фідбеком і записує у `.claude/skills/custom/architecture-docs/` **лише після явного апруву**.

##### 7.5. Core-скіл №2: Документ для реалізації нових ігор (Оновлення та перенесення існуючого)
* **Цільове розташування:** `.claude/skills/custom/game-implementation/SKILL.md` (перенесений та оновлений із поточного документа проєкту).
* **Призначення:** Покроковий стандарт того, як описувати технічну та бізнес-специфікацію для додавання нової гри в платформу, щоб AI-агент міг реалізувати її без помилок.
* **Що має бути враховано при оновленні:**
  * Обов'язковий опис ігрової механіки, правил виплат/балансу, станів гри та edge cases у форматі виконуваних бізнес-вимог **Gherkin (`docs/specs/features/games/<game-name>.feature`)** як першого кроку.
  * Правила проєктування API-контракту гри в **AWS Smithy** (`contracts/model/games/<game-name>.smithy`).
  * Вимоги до збереження стану та транзакційності ігрових раундів у PostgreSQL через **jOOQ** з дотриманням меж шарів (**ArchUnit**).
  * Стандарти побудови ігрового UI у `apps/frontend/src/games/<game-name>/` на React + **shadcn/ui** та E2E перевірки ігрового циклу через **Playwright-BDD**.
* **Режим оновлення (Інтерактивний діалог):**
  * Агент показує diff / порівняння: що було в старому документі і що пропонується змінити під новий стек.
  * Ставить уточнюючі запитання щодо специфіки ігрового рушія/механік проєкту, узгоджує фінальний формат документа і зберігає оновлений скіл у `.claude/skills/custom/game-implementation/` **лише після явного апруву користувача**.

##### 7.6. Core-скіл №3: Обробка вхідного буфера `docs/inbox/` (Оновлення існуючого скілу)
* **Цільове розташування:** `.claude/skills/custom/inbox-processor/SKILL.md` (перенесений та оновлений із поточного скілу, який уже частково вміє це робити).
* **Призначення:** Адаптувати логіку існуючого скілу під нову топологію папок монорепозиторію.
* **Що має бути оновлено (в інтерактивному режимі з користувачем):**
  * Сканування `docs/inbox/` за запитом користувача.
  * Класифікація вхідних артефактів із `docs/inbox/`: скіли, архітектурні/бізнес-документи, TODO, скріншоти для фіксів.
  * Обов'язкове узгодження плану виконання перед змінами коду.
  * Чітка маршрутизація після успішної реалізації: скіли $\rightarrow$ `.claude/skills/custom/` (або `external/`), документи $\rightarrow$ `docs/rfc/`, `docs/adr/`, `docs/architecture/` або `docs/specs/features/`, а TODO та скріншоти $\rightarrow$ в архів у папку поточного дня **`docs/archive/YYYY-MM-DD/`**.

---

#### 8. Конституція проєкту (`CLAUDE.md`)

На етапі налаштування агент повинен створити файл `CLAUDE.md` у корені монорепозиторію, зафіксувавши:
* Повну актуальну карту структури репозиторію (узгоджену з архітектором на Етапі 0, включно з `docs/inbox/`, `docs/archive/YYYY-MM-DD/`, `docs/specs/features/`, `.claude/skills/custom/`, `apps/backend` та модульною структурою `apps/frontend`) і команди збірки/тестування.
* **Правило маршрутизації скілів:** Вказівку завжди використовувати власні скіли з директорії `.claude/skills/custom/` (`architecture-docs`, `game-implementation`, `inbox-processor`) як першоджерело правил, не змішуючи їх зі сторонніми скілами в `.claude/skills/external/`.
* **Регламент роботи з `docs/inbox/` та `docs/archive/`:** Правила сканування `docs/inbox/`, узгодження плану, виконання задач, перенесення готових скілів/документів у цільові папки та архівування відпрацьованих TODO і скріншотів у `docs/archive/YYYY-MM-DD/`.
* **Архітектурні правила фронтенду:** Заборона прямих `fetch/axios` запитів поза `apps/frontend/src/api/`, вимога створювати нові UI-елементи тільки на базі `src/components/ui/` (`shadcn/ui`) та ізолювати кожну нову гру в `src/games/<game-name>/`.
* **Жорсткий цикл розробки будь-якої нової бізнес-фічі або гри (Spec-First Loop):**
  1. **Бізнес-специфікація:** Створити/оновити `docs/specs/features/<feature>.feature` на основі вимог із `docs/inbox/` і **зупинитися для отримання апруву від користувача**.
  2. **API та БД контракти:** Оновити `contracts/model/*.smithy` та SQL-міграцію БД $\rightarrow$ запустити генерацію Smithy та jOOQ.
  3. **Backend реалізація:** Написати бізнес-логіку на Java + jOOQ та Step Definitions для **Cucumber** під затверджений `.feature` файл. Прогнати `ArchUnit`, `Cucumber` та мутаційне тестування `PITest`.
  4. **Frontend реалізація:** Реалізувати UI у `apps/frontend/src/{features,games}/` на React + `shadcn/ui` + Smithy TS клієнт та підключити Step Definitions для **Playwright-BDD** під той самий `.feature` файл.
  5. **Фінальна верифікація та архівація:** Переконатися, що всі `.feature` сценарії проходять на обох рівнях, та перенести вхідні TODO/скріншоти з `docs/inbox/` в `docs/archive/YYYY-MM-DD/`.

---

#### 9. Покроковий план виконання для AI-агента (Roadmap)

Кожен етап нижче виконується окремо з попереднім планом, **обов'язковим виявленням та обговоренням будь-яких нестиковок із поточною структурою папок проєкту (згідно з Розділом 0)** і запитом апруву у користувача:

- [ ] **Етап 0. Глибокий аудит репозиторію, звірка структури папок та інвентаризація скілів:**
  * Просканувати реальну структуру папок (`backend`, `frontend`, `docs`, `infra`, `contracts`, скіли), версії Java/Node, систему збірки (Maven/Gradle, npm/pnpm/yarn).
  * Знайти всі існуючі кастомні скіли/інструкції (включно з документом щодо створення ігор та скілом обробки вхідних задач).
  * **Обов'язково звірити реальну структуру папок із Розділом 1 цього документа:** виписати список усіх нестиковок (що вже зроблено інакше в репо) і **поставити користувачу запитання по кожному пункту** (залишити як у репо чи оновити згідно з RFC). *(Зупинка: очікування відповідей та апруву).*
- [ ] **Етап 1. Середовище, Конституція, `docs/inbox` + `docs/archive` та `.claude/skills/custom/`:**
  * Створити `.devcontainer/devcontainer.json`, базовий `CLAUDE.md` (з урахуванням узгодженої на Етапі 0 структури папок).
  * Перевірити/створити директорії `docs/inbox/` та `docs/archive/`, створити папки `.claude/skills/custom/` та `.claude/skills/external/` і перенести туди всі знайдені авторські документи/скіли проєкту. *(Зупинка: перевірка нестиковок, запитання користувачу та очікування апруву).*
- [ ] **Етап 2. Контракти AWS Smithy:**
  * Налаштувати `contracts/` з прикладом сервісу, підключити генерацію Java-інтерфейсів у бекенд та TypeScript-клієнта у `apps/frontend/src/api/`, перевірити збірку. *(Зупинка: перевірка нестиковок, запитання користувачу та очікування апруву).*
- [ ] **Етап 3. Backend Guardrails (ArchUnit + jOOQ):**
  * Додати `ArchUnit` (з фіксацією існуючого легасі-коду) та налаштувати генерацію `jOOQ` через Testcontainers + Flyway/Liquibase. *(Зупинка: перевірка нестиковок, запитання користувачу та очікування апруву).*
- [ ] **Етап 4. Frontend модернізація (Структура + shadcn/ui):**
  * Звірити існуючу структуру папок фронтенду з референсом `apps/frontend/src/{api,app,components/ui,features,games,hooks,lib,pages}` (якщо є розбіжності — запитати користувача перед переміщенням файлів!) та ініціалізувати Tailwind CSS + `shadcn/ui` із базовим набором UI-примітивів. *(Зупинка: перевірка нестиковок, запитання користувачу та очікування апруву).*
- [ ] **Етап 5. Автоматична верифікація бізнес-вимог (BDD + Mutation Testing):**
  * Створити директорію `docs/specs/features/` (якщо ще не існує) з еталонним `.feature` файлом; налаштувати `Cucumber + Testcontainers` та `PITest` на бекенді, а також `Playwright + playwright-bdd` (з Page Object Model у `apps/frontend/e2e/`) на фронтенді. *(Зупинка: перевірка нестиковок, запитання користувачу та очікування апруву).*
- [ ] **Етап 6. Інфраструктура AWS (Terraform):**
  * Створити `infra/bootstrap/` (S3 state з `use_lockfile = true`) та базову структуру модулів у `infra/modules/`. *(Зупинка: перевірка нестиковок, запитання користувачу та очікування апруву).*
- [ ] **Етап 7. Інтерактивне створення та оновлення Core-скілів у `.claude/skills/custom/` (Розділ 7):**
  1. Завантажити/звірити актуальну специфікацію формату **Claude Agent Skills** (`SKILL.md`).
  2. Провести інтерактивну сесію з користувачем і створити новий Core-скіл `.claude/skills/custom/architecture-docs/SKILL.md` (правила створення архітектурних документів). *(Зупинка: очікування апруву).*
  3. Провести інтерактивну сесію з користувачем та оновити перенесений документ проєкту у формат Core-скілу `.claude/skills/custom/game-implementation/SKILL.md` (правила створення документів для реалізації нових ігор під оновлений стек). *(Зупинка: очікування апруву).*
  4. Провести інтерактивну сесію з користувачем та оновити перенесений скіл розбору вхідних файлів у `.claude/skills/custom/inbox-processor/SKILL.md` (сканування `docs/inbox/`, виконання задач, перенесення скілів/доків у цільові директорії та архівування TODO і скріншотів у `docs/archive/YYYY-MM-DD/`). *(Зупинка: очікування апруву).*
---

#### Рішення Етапу 0 (власник, 2026-11-23)

Звірка RFC з репозиторієм і відповіді власника — по пунктах. Як вони втілені — `docs/archive/2026-11-23/IMPLEMENTATION.md`.

| № | Тема | Рішення | Де тепер |
|---|---|---|---|
| 1 | Корінь коду `apps/backend`, `apps/frontend` | А: лишається `api/`, `game/`, `website/`, `packages/` | `CLAUDE.md` |
| 2 | Структура фронтенду `src/{api,app,components/ui,features,…}` | А: гра й сайт лишаються у своїй структурі, нічого не перейменовується | `docs/future/architecture/rfc-001-deferred.md` |
| 3 | `docs/inbox/` | Б: `docs/new/` перейменовано на `docs/inbox/` (і папку на Диску); `archive/<дата>/`, `future/` лишаються | `docs/inbox/README.md` |
| 4 | Gherkin | Б: бізнес-специфікації — `docs/specs/features/*.feature` | `docs/specs/README.md` |
| 5 | `docs/rfc/`, `docs/adr/`, `docs/patterns/` | В: `docs/rfc/` є (цей документ); ADR — документи рішень у `docs/architecture/`; `patterns/` не заводимо | `docs/README.md` |
| 6 | `.claude/skills/custom/`, `external/` | А: свої скіли прямо в `.claude/skills/<назва>/` (вкладені Claude Code не бачить), сторонні — у `WonderKids/.agents/skills/` | `WonderKids/.claude/skills/README.md` |
| 7 | Назви Core-скілів | Б: `pulsar-new-docs` → `inbox-processor`; `game-implementation` і `architecture-docs` — в інтерактивній сесії з власником (Етап 7) | `.claude/skills/` |
| 8 | AWS Smithy | Відкладено | `docs/future/architecture/rfc-001-deferred.md` |
| 9 | jOOQ | Відкладено | те саме |
| 10 | ArchUnit | В: правила під пакети API, наявні порушення заморожено | `api/…/architecture/ArchitectureTest.java` |
| 11 | shadcn/ui, Tailwind | Не беремо | `docs/future/architecture/rfc-001-deferred.md` |
| 12 | Cucumber, Playwright-BDD, PITest | Б: повністю (вбудований PostgreSQL замість Testcontainers — Docker не потрібен) | `docs/architecture/testing.md` |
| 13 | Terraform | В: лише те, що вже є в AWS (`import`), нічого нового; стан — локально поза git | `docs/architecture/infrastructure.md` |
| 14 | DevContainer | Б (Node 22 LTS) | `.devcontainer/devcontainer.json` |
| 15 | `CLAUDE.md` | Оновлено наявний, не створено новий | `CLAUDE.md` |
| 16 | Приклади азартних механік у RFC | Не для Pulsar Kids; приклади — з наших ігор | `docs/future/architecture/rfc-001-deferred.md` |


## 📄 docs/rfc/RFC-002-split-into-repositories.md

### RFC-002: Поділ pulsar-kids на окремі репозиторії

* **Статус:** погоджено 2026-12-14, виконується
* **Автор:** Claude, 2026-12-14
* **Мета:** замість одного репозиторію `pulsar-kids` — сім окремих (`pulsar-kids-web`, `-game`, `-parent`, `-api`, `-admin`, `-ui`, `-platform`); база поки одна спільна, той самий сервер AWS. Поділ бази — наступний крок (TODO).

#### 1. Навіщо

Зараз сайт, гра, кабінет батьків, адмінка, API і спільний код живуть в одному репозиторії й деплояться разом. Доступ можна дати лише до всього одразу; адмінка й гра в одному SPA і в одній базі з даними дітей; документи й скіли — одна купа для всіх частин.

#### 2. Що є зараз

| Що | Де | Розмір |
|---|---|---|
| Сайт | `website/` | статичні сторінки |
| Гра + кабінет батьків + адмінка | `game/` (одне SPA, `/play`, `/parents`, `/app/admin`) | адмінка 52 файли / 7,3 тис. рядків; кабінет `pages/parent` + `components/parent` ≈ 4 тис.; спільне `core/account` 2,9 тис. |
| API | `api/` — один Spring Boot, одна база (31 таблиця) | `/api/admin/*` — 12 контролерів з `@AdminOnly`; `mail/` — 114 класів |
| Спільне | `pulsar-kids-ui/`, `pulsar-kids-mail-templates/`, `packages/*` (i18n, platform, plans, analytics, orbit, catalog) | |
| Сервер | EC2 `pulsarkids-1` t4g.small (2 GB + 2 GB swap): Caddy, Postgres 18, `pulsar-api` (-Xmx384m), `pulsar-api-dev` (-Xmx256m) | |

#### 3. Що пропонується

##### 3.1 Репозиторії (GitHub-організація `pulsar-kids`, приватні)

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

##### 3.2 База — поки одна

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

##### 3.3 Сервер

Той самий EC2, той самий Caddy (`/` → web, `/play` → game, `/parents` → parent, `api.` → `pulsar-api`, `admin.` → SPA адмінки). Кожен репозиторій має свій `WonderKids/scripts/deploy.sh`, який збирає лише свою частину й кладе її в `/srv/pulsar/<частина>/` (prod і dev, як зараз).

**Пам'ять:** лишається t4g.small (2 GB + 2 GB swap) і один JVM на середовище. Dev жорстко обмежений: `pulsar-api-dev` -Xmx128m + systemd `MemoryMax=256M`, за замовчуванням вимкнений (вмикається лише на перевірку).

##### 3.4 Документи й скіли — у репозиторій своєї частини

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

#### 4. Варіанти й чому цей

| Варіант | Плюси | Мінуси |
|---|---|---|
| **Один API в окремому `pulsar-kids-api`, база спільна, поділ бази потім (обрано)** | код розділено вже зараз; пошта й листи не переписуються; один JVM | адмінка ще ділить базу з даними дітей |
| Два бекенди й дві бази одразу | повна ізоляція адмінки | пошту (60+ звернень до даних родин) треба переписати на внутрішній API — тижні й ризик для живих листів; +2 JVM на 2 GB |
| API разом із кабінетом у `parent` | на один репозиторій менше | доступ до кабінету = доступ до всього бекенду; власник обрав окремий `pulsar-kids-api` |

#### 5. Етапи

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

#### 6. Ризики й відкат

- **Дані дітей:** база не змінюється взагалі.
- **Вхід:** гра й кабінет лишаються на одному домені (`/play`, `/parents`), тож сесія Auth0 і localStorage спільні як зараз. Адмінка на `admin.` — окремий вхід.
- **Нові коміти в `pulsar-kids` під час поділу:** `split.py --force` перебудовує репозиторії з новішого `main`; ручні зміни поверх — окремими комітами, які переносяться rebase-ом.
- **Розходження версій `ui`:** різні частини можуть стояти на різних тегах; оновлення кольорів чи іконок потребує бампу в кожному репозиторії.
- **GitHub Actions:** безплатні хвилини скінчились до ~28.12 — деплой «звідси».
- **Відкат:** старий репозиторій і `WonderKids/scripts/deploy.sh` лишаються робочими до кінця перемикання.

#### 7. Що не входить

Поділ бази й окремий адмін-бекенд (TODO, див. 3.2); зміна вигляду чи поведінки гри; перехід на інший хостинг; більший сервер.

---

#### Рішення власника

2026-12-14 — погоджено з правками:
- бази: `pulsar_kids_game` (гра + батьки) і `pulsar_kids_admin` — **того ж дня відкладено**: база поки одна спільна, поділ — у TODO; тому й API поки один;
- шостий репозиторій `pulsar-kids-platform` для всієї спільної конфігурації;
- сервер лишається 2 GB; dev — з жорстким обмеженням пам'яті (тестування зараз на проді);
- організацію GitHub `pulsar-kids` створює Claude;
- адмінка — `admin.pulsarkids.com`.

Того ж дня, другі правки: назви `pulsar-kids-*` → `pulsar-kids-*` (і `pulsar-team` → `pulsar-kids-team`); API — окремий репозиторій `pulsar-kids-api` (сьомий); у `pulsar-kids-ui` лише те, що ділять кілька частин, а тема одна й перевикористовується всюди.

Етапи 2–7 зроблено локально (без комітів на GitHub): типи, модульні тести й збірка кожної частини зелені. Лишаються етап 1 (організація на GitHub — у браузері власника), повний `mvn test` з базою, e2e і етап 8.

#### Друга хвиля — незалежні репозиторії (2026-12-14, правки власника)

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


# Інші документи


## 📄 docs/games/talk/README.md

### Розмова з дитиною — що батьки бачать у тижневому листі

Згенеровано `npm run talk` (`game/scripts/talk.mjs`) з `game/src/games/<галактика>/talk.ts` — не редагувати руками.

Шлях гри ділиться на блоки по 5 рівнів; у кожного блоку 5 наборів по 5 речень (що вивчив, два запитання, що зробити разом, тема). Лист бере гру тижня, блок рівня дитини й один набір навмання.

| Гра | Рівнів | Блоків |
|---|---|---|
| [Додавання (math:add)](math-add.md) | 250 | 50 |
| [Віднімання (math:sub)](math-sub.md) | 250 | 50 |
| [Множення (math:mul)](math-mul.md) | 147 | 30 |
| [Ділення (math:div)](math-div.md) | 147 | 30 |
| [Усний Рахунок (math:mixed)](math-mixed.md) | 300 | 60 |
| [Смачні Дроби (math:fractions)](math-fractions.md) | 150 | 30 |
| [Математичні Ваги (math:balance)](math-balance.md) | 300 | 60 |
| [Геометричний Конструктор (math:geometry)](math-geometry.md) | 250 | 50 |
| [Числовий Лабіринт (math:maze)](math-maze.md) | 250 | 50 |
| [Зоряна Стежка (math:star_path)](math-star_path.md) | 250 | 50 |
| [Магазин (math:shop)](math-shop.md) | 75 | 15 |
| [Більше, менше, дорівнює (math:compare)](math-compare.md) | 125 | 25 |
| [Задачі (math:word_problems)](math-word_problems.md) | 62 | 13 |
| [Вгадай Прапор (geography:flags)](geography-flags.md) | 262 | 53 |
| [Склади Карту (geography:continents)](geography-continents.md) | 62 | 13 |
| [Тварини і Природні Зони (geography:biomes)](geography-biomes.md) | 61 | 13 |
| [Водойми (geography:oceans)](geography-oceans.md) | 250 | 50 |
| [Столиці (geography:capitals)](geography-capitals.md) | 62 | 13 |
| [Еко-патруль (ecology:recycling)](ecology-recycling.md) | вільна гра | 1 |
| [Чому так? (ecology:why)](ecology-why.md) | 62 | 13 |
| [Динозаври (history:dinosaurs)](history-dinosaurs.md) | вільна гра | 1 |
| [Часова Машина (history:epochs)](history-epochs.md) | вільна гра | 1 |
| [Видатні Постаті Світу (history:world_figures)](history-world_figures.md) | 196 | 40 |
| [Видатні Винаходи Світу (history:inventions)](history-inventions.md) | 143 | 29 |
| [Видатні Постаті Країни (history:home_figures)](history-home_figures.md) | 96 | 20 |
| [Видатні Винаходи Країни (history:home_inventions)](history-home_inventions.md) | 88 | 18 |
| [Абетка (language:alphabet)](language-alphabet.md) | 62 | 13 |
| [Лопни Бульбашку (language:bubbles)](language-bubbles.md) | 62 | 13 |
| [Ланцюжок Слів (language:chain)](language-chain.md) | 62 | 13 |
| [Шукач Рим (language:rhymes)](language-rhymes.md) | 62 | 13 |
| [Будівельник Речень (language:sentences)](language-sentences.md) | 62 | 13 |
| [Пошук слів (language:wordsearch)](language-wordsearch.md) | 62 | 13 |
| [Читайко (language:reading)](language-reading.md) | 172 | 35 |
| [Alphabet (language:en_alphabet)](language-en_alphabet.md) | 62 | 13 |
| [Bubble Pop (language:en_bubbles)](language-en_bubbles.md) | 62 | 13 |
| [Word Chain (language:en_chain)](language-en_chain.md) | 62 | 13 |
| [Rhyme Matcher (language:en_rhymes)](language-en_rhymes.md) | 62 | 13 |
| [Sentence Builder (language:en_sentences)](language-en_sentences.md) | 62 | 13 |
| [Word Search (language:en_wordsearch)](language-en_wordsearch.md) | 62 | 13 |
| [Alfabet (language:pl_alphabet)](language-pl_alphabet.md) | 62 | 13 |
| [Bańki mydlane (language:pl_bubbles)](language-pl_bubbles.md) | 62 | 13 |
| [Łańcuszek słów (language:pl_chain)](language-pl_chain.md) | 62 | 13 |
| [Szukamy rymów (language:pl_rhymes)](language-pl_rhymes.md) | 62 | 13 |
| [Budujemy zdania (language:pl_sentences)](language-pl_sentences.md) | 62 | 13 |
| [Szukanie słów (language:pl_wordsearch)](language-pl_wordsearch.md) | 62 | 13 |
| [Czytajek (language:pl_reading)](language-pl_reading.md) | 172 | 35 |
| [Ритм і Візерунки (logic:patterns)](logic-patterns.md) | 12 | 3 |
| [Тіньове Лото (logic:shadows)](logic-shadows.md) | 12 | 3 |
| [Дзеркало (logic:mirror)](logic-mirror.md) | 12 | 3 |
| [Логічні Задачі (logic:riddles)](logic-riddles.md) | 62 | 13 |
| [Котра година? (logic:clock)](logic-clock.md) | 62 | 13 |
| [Парад Планет (astronomy:planets)](astronomy-planets.md) | 37 | 8 |
| [Космічний Навігатор (astronomy:constellations)](astronomy-constellations.md) | 250 | 50 |
| [Змішувач Кольорів (art:mixer)](art-mixer.md) | 62 | 13 |
| [Вивчаємо кольори (art:colors)](art-colors.md) | 25 | 5 |
| [Пори року і місяці (nature:seasons)](nature-seasons.md) | 12 | 3 |


## 📄 docs/games/talk/art-colors.md

### Вивчаємо кольори — розмова з дитиною

Гра `art:colors`; рівнів — 25, блоків по 5 — 5. Джерело: `game/src/games/art/talk.ts`.

#### Набори речень

##### Набір 1

1. На рівнях [від]–[до] [ім’я] вивчав/вивчала назви кольорів і відтінків, наприклад: [завдання 1]
2. Запитайте: «Який твій улюблений колір і чому?»
3. Запитайте: «Які відтінки синього ти знаєш?»
4. Зробіть разом: пограйте в «Я бачу колір» — назвіть колір, а дитина шукає його в кімнаті.
5. Тема для розмови: які кольори бувають у природі в різні пори року.

##### Набір 2

1. [ім’я] запам’ятовував/запам’ятовувала нові відтінки, серед завдань було: [завдання 2]
2. Запитайте: «Чим персиковий відрізняється від помаранчевого?»
3. Запитайте: «Якого кольору твій одяг сьогодні?»
4. Зробіть разом: розкладіть олівці чи фломастери від світлого до темного.
5. Тема для розмови: чому деякі кольори названі на честь фруктів і квітів — лимонний, бузковий, малиновий.

##### Набір 3

1. Цього тижня [ім’я] знаходив/знаходила кольори на рівнях [від]–[до].
2. Запитайте: «Розкажи про завдання з гри: [завдання 1]»
3. Запитайте: «Який колір було найважче знайти?»
4. Зробіть разом: на прогулянці зберіть листочки, камінці й квіти різних кольорів.
5. Тема для розмови: як світлофор розмовляє з нами кольорами.

##### Набір 4

1. [ім’я] уже знає багато кольорів: у грі були завдання на кшталт [завдання 1]
2. Запитайте: «Якого кольору небо ввечері? А вранці?»
3. Запитайте: «Які кольори ти бачиш у веселці?»
4. Зробіть разом: приготуйте різнокольоровий салат і назвіть кожен колір.
5. Тема для розмови: як тварини використовують кольори — щоб ховатися чи попереджати.

##### Набір 5

1. На рівнях [від]–[до] [ім’я] вчився/вчилася бачити різницю між схожими кольорами.
2. Запитайте: «Що було найцікавіше у «Вивчаємо кольори» цього тижня?»
3. Запитайте: «Якби ти придумав/придумала новий колір, як би він називався?»
4. Зробіть разом: намалюйте разом картину лише відтінками одного кольору.
5. Тема для розмови: які кольори люблять різні члени родини.

#### Завдання кожного блоку (uk)

| Рівні | Завдання 1 | Завдання 2 |
|---|---|---|
| 1–5 | «Вибери жовтий колір.» | «Вибери помаранчевий колір.» |
| 6–10 | «Вибери темно-синій колір.» | «Вибери блакитний колір.» |
| 11–15 | «Вибери бузковий колір.» | «Вибери оливковий колір.» |
| 16–20 | «Вибери аквамариновий колір.» | «Вибери цегляний колір.» |
| 21–25 | «Вибери золотий колір.» | «Вибери бронзовий колір.» |


## 📄 docs/games/talk/art-mixer.md

### Змішувач Кольорів — розмова з дитиною

Гра `art:mixer`; рівнів — 62, блоків по 5 — 13. Джерело: `game/src/games/art/talk.ts`.

#### Набори речень

##### Набір 1

1. На рівнях [від]–[до] [ім’я] змішував/змішувала фарби, щоб отримати потрібний колір, наприклад: [завдання 1]
2. Запитайте: «Які дві фарби треба змішати, щоб вийшов зелений?»
3. Запитайте: «Що буде, якщо до кольору додати білу фарбу?»
4. Зробіть разом: візьміть гуаш чи акварель і змішайте разом жовтий із синім, червоний із жовтим.
5. Тема для розмови: які кольори основні й чому з них можна отримати майже всі інші.

##### Набір 2

1. [ім’я] вчився/вчилася створювати нові відтінки, серед завдань було: [завдання 2]
2. Запитайте: «Як зробити колір світлішим? А темнішим?»
3. Запитайте: «Який колір вийшов найкрасивішим?»
4. Зробіть разом: намалюйте веселку, змішуючи кольори просто на папері.
5. Тема для розмови: як художники давнини робили фарби з рослин і каменів.

##### Набір 3

1. Цього тижня [ім’я] експериментував/експериментувала з кольорами на рівнях [від]–[до].
2. Запитайте: «Розкажи, як ти виконуєш таке завдання: [завдання 1]»
3. Запитайте: «Що буде, якщо змішати всі фарби разом?»
4. Зробіть разом: розфарбуйте воду в склянках харчовими барвниками й змішуйте її.
5. Тема для розмови: чому листя восени змінює колір.

##### Набір 4

1. [ім’я] уже знає, як отримати багато кольорів: у грі були завдання на кшталт [завдання 1]
2. Запитайте: «Як із трьох фарб зробити коричневий?»
3. Запитайте: «Які кольори теплі, а які — холодні?»
4. Зробіть разом: намалюйте пейзаж лише трьома фарбами, змішуючи з них усі інші.
5. Тема для розмови: як кольори впливають на настрій — сонячний жовтий, спокійний синій.

##### Набір 5

1. На рівнях [від]–[до] [ім’я] тренував/тренувала око художника.
2. Запитайте: «Що було найцікавіше в «Змішувачі кольорів» цього тижня?»
3. Запитайте: «Якого кольору ти хотів би/хотіла б пофарбувати свою кімнату?»
4. Зробіть разом: сходіть у художній музей чи розгляньте картини в книжці й знайдіть змішані кольори.
5. Тема для розмови: звідки береться веселка й чому в ній саме такі кольори.

#### Завдання кожного блоку (uk)

| Рівні | Завдання 1 | Завдання 2 |
|---|---|---|
| 1–5 | «Зроби помаранчевий колір.» | «Зроби зелений колір.» |
| 6–10 | «Зроби пурпуровий колір.» | «Зроби фіолетовий колір.» |
| 11–15 | «Зроби колір спаржі.» | «Зроби колір буйволової шкіри.» |
| 16–20 | «Зроби верблюжий колір.» | «Зроби моховий колір.» |
| 21–25 | «Зроби лавровий колір.» | «Зроби петрель.» |
| 26–30 | «Зроби оливковий колір.» | «Зроби пісочний колір.» |
| 31–35 | «Зроби червоний колір зі срібним блиском.» | «Зроби волошковий колір.» |
| 36–40 | «Зроби графітовий колір.» | «Зроби грушевий колір.» |
| 41–45 | «Зроби кобальтовий колір.» | «Зроби бурштиновий колір.» |
| 46–50 | «Зроби папоротевий колір.» | «Зроби сивий колір.» |
| 51–55 | «Зроби попелясто-рожевий колір.» | «Зроби аквамарин.» |
| 56–60 | «Зроби маренго.» | «Зроби полинний колір.» |
| 61–62 | «Зроби колір чортополоху.» | «Зроби олов’яний колір.» |


## 📄 docs/games/talk/astronomy-constellations.md

### Космічний Навігатор — розмова з дитиною

Гра `astronomy:constellations`; рівнів — 250, блоків по 5 — 50. Джерело: `game/src/games/astronomy/talk.ts`.

#### Набори речень

##### Набір 1

1. На рівнях [від]–[до] [ім’я] з’єднував/з’єднувала зорі в сузір’я, наприклад: [завдання 1]
2. Запитайте: «Що таке сузір’я і навіщо люди їх вигадали?»
3. Запитайте: «Яке сузір’я тобі запам’яталося найкраще?»
4. Зробіть разом: у ясний вечір вийдіть надвір і пошукайте Великий Віз.
5. Тема для розмови: як моряки й мандрівники знаходили дорогу за Полярною зорею.

##### Набір 2

1. [ім’я] вчився/вчилася бачити фігури серед зірок, серед завдань було: [завдання 2]
2. Запитайте: «На що схоже це сузір’я — на звіра, людину чи річ?»
3. Запитайте: «Чому вдень зірок не видно?»
4. Зробіть разом: проколіть у темному папері дірочки-зорі й посвітіть ліхтариком на стелю.
5. Тема для розмови: легенди про сузір’я — Великої Ведмедиці, Лева, Оріона.

##### Набір 3

1. Цього тижня [ім’я] мандрував/мандрувала зоряним небом на рівнях [від]–[до].
2. Запитайте: «Розкажи про завдання з гри: [завдання 1]»
3. Запитайте: «Якби ти придумував/придумувала своє сузір’я, яким би воно було?»
4. Зробіть разом: намалюйте крапками своє сузір’я й придумайте до нього легенду.
5. Тема для розмови: чому зорі мерехтять і які з них найяскравіші.

##### Набір 4

1. [ім’я] уже знає кілька сузір’їв: у грі були завдання на кшталт [завдання 1]
2. Запитайте: «Як знайти Полярну зорю?»
3. Запитайте: «Чи однакове небо взимку й улітку?»
4. Зробіть разом: сходіть у планетарій або завантажте разом карту неба й знайдіть сузір’я з гри.
5. Тема для розмови: що таке зоря і чому Сонце — теж зоря.

##### Набір 5

1. На рівнях [від]–[до] [ім’я] вчився/вчилася орієнтуватися серед зірок.
2. Запитайте: «Що було найцікавіше в «Космічному навігаторі» цього тижня?»
3. Запитайте: «Куди б ти полетів/полетіла, якби мав/мала зореліт?»
4. Зробіть разом: ляжте ввечері на ковдру надворі й рахуйте, скільки зірок видно.
5. Тема для розмови: як астрономи вивчають далекі зорі в телескопи.

#### Завдання кожного блоку (uk)

| Рівні | Завдання 1 | Завдання 2 |
|---|---|---|
| 1–5 | «З’єднай зорі по порядку: від 1 до 4.» | «З’єднай зорі по порядку: від 1 до 5.» |
| 6–10 | «З’єднай зорі по порядку: від 16 до 19.» | «З’єднай зорі по порядку: від 16 до 20.» |
| 11–15 | «З’єднай зорі за абеткою: від Л до Х.» | «З’єднай зорі за абеткою: від Ї до С.» |
| 16–20 | «З’єднай зорі, рахуючи десятками: 10, 20, 30 — і далі до 60.» | «З’єднай зорі, рахуючи десятками: 10, 20, 30 — і далі до 70.» |
| 21–25 | «Знайди на небі сузір’я Ворон. Його зорі трохи більші за інші — з’єднай їх пальцем.» | «Знайди на небі сузір’я Дельфін. Його зорі трохи більші за інші — з’єднай їх пальцем.» |
| 26–30 | «Знайди на небі сузір’я Лев. Його зорі трохи більші за інші — з’єднай їх пальцем.» | «Знайди на небі сузір’я Пегас. Його зорі трохи більші за інші — з’єднай їх пальцем.» |
| 31–35 | «Знайди на небі сузір’я Геркулес. Його зорі трохи більші за інші — з’єднай їх пальцем.» | «Знайди на небі сузір’я Орел. Його зорі трохи більші за інші — з’єднай їх пальцем.» |
| 36–40 | «Знайди на небі сузір’я Павич. Його зорі трохи більші за інші — з’єднай їх пальцем.» | «Знайди на небі сузір’я Жертовник. Його зорі трохи більші за інші — з’єднай їх пальцем.» |
| 41–45 | «Знайди на небі сузір’я Малий Пес. Його зорі трохи більші за інші — з’єднай їх пальцем.» | «Знайди на небі сузір’я Годинник. Його зорі трохи більші за інші — з’єднай їх пальцем.» |
| 46–50 | «Знайди на небі сузір’я Індіанець. Його зорі трохи більші за інші — з’єднай їх пальцем.» | «Знайди на небі сузір’я Малий Лев. Його зорі трохи більші за інші — з’єднай їх пальцем.» |
| 51–55 | «Знайди на небі сузір’я Кассіопея. Його зорі трохи більші за інші — з’єднай їх пальцем.» | «Знайди на небі сузір’я Косинець. Його зорі трохи більші за інші — з’єднай їх пальцем.» |
| 56–60 | «Знайди на небі сузір’я Лев. Його зорі трохи більші за інші — з’єднай їх пальцем.» | «Знайди на небі сузір’я Гідра. Його зорі трохи більші за інші — з’єднай їх пальцем.» |
| 61–65 | «Знайди на небі сузір’я Геркулес. Його зорі трохи більші за інші — з’єднай їх пальцем.» | «Знайди на небі сузір’я Козоріг. Його зорі трохи більші за інші — з’єднай їх пальцем.» |
| 66–70 | «Знайди на небі сузір’я Фенікс. Його зорі трохи більші за інші — з’єднай їх пальцем.» | «Знайди на небі сузір’я Заєць. Його зорі трохи більші за інші — з’єднай їх пальцем.» |
| 71–75 | «Знайди на небі сузір’я Жертовник. Його зорі трохи більші за інші — з’єднай їх пальцем.» | «Знайди на небі сузір’я Різець. Його зорі трохи більші за інші — з’єднай їх пальцем.» |
| 76–80 | «Знайди на небі сузір’я Південна Гідра. Його зорі трохи більші за інші — з’єднай їх пальцем.» | «Знайди на небі сузір’я Малий Лев. Його зорі трохи більші за інші — з’єднай їх пальцем.» |
| 81–85 | «Знайди на небі сузір’я Південна Риба. Його зорі трохи більші за інші — з’єднай їх пальцем.» | «Знайди на небі сузір’я Сітка. Його зорі трохи більші за інші — з’єднай їх пальцем.» |
| 86–90 | «Знайди на небі сузір’я Трикутник. Його зорі трохи більші за інші — з’єднай їх пальцем.» | «Знайди на небі сузір’я Південний Трикутник. Його зорі трохи більші за інші — з’єднай їх пальцем.» |
| 91–95 | «Знайди на небі сузір’я Лев. Його зорі трохи більші за інші — з’єднай їх пальцем.» | «Знайди на небі сузір’я Пегас. Його зорі трохи більші за інші — з’єднай їх пальцем.» |
| 96–100 | «Знайди на небі сузір’я Геркулес. Його зорі трохи більші за інші — з’єднай їх пальцем.» | «Знайди на небі сузір’я Персей. Його зорі трохи більші за інші — з’єднай їх пальцем.» |
| 101–105 | «Знайди на небі сузір’я Орел. Його зорі трохи більші за інші — з’єднай їх пальцем.» | «Знайди на небі сузір’я Павич. Його зорі трохи більші за інші — з’єднай їх пальцем.» |
| 106–110 | «Знайди на небі сузір’я Різець. Його зорі трохи більші за інші — з’єднай їх пальцем.» | «Знайди на небі сузір’я Хамелеон. Його зорі трохи більші за інші — з’єднай їх пальцем.» |
| 111–115 | «Знайди на небі сузір’я Золота Риба. Його зорі трохи більші за інші — з’єднай їх пальцем.» | «Знайди на небі сузір’я Південна Корона. Його зорі трохи більші за інші — з’єднай їх пальцем.» |
| 116–120 | «Знайди на небі сузір’я Гідра. Його зорі трохи більші за інші — з’єднай їх пальцем.» | «Знайди на небі сузір’я Цефей. Його зорі трохи більші за інші — з’єднай їх пальцем.» |
| 121–125 | «Знайди на небі сузір’я Діва. Його зорі трохи більші за інші — з’єднай їх пальцем.» | «Знайди на небі сузір’я Персей. Його зорі трохи більші за інші — з’єднай їх пальцем.» |
| 126–130 | «Знайди на небі сузір’я Фенікс. Його зорі трохи більші за інші — з’єднай їх пальцем.» | «Знайди на небі сузір’я Риби. Його зорі трохи більші за інші — з’єднай їх пальцем.» |
| 131–135 | «Знайди на небі сузір’я Різець. Його зорі трохи більші за інші — з’єднай їх пальцем.» | «Знайди на небі сузір’я Хамелеон. Його зорі трохи більші за інші — з’єднай їх пальцем.» |
| 136–140 | «Знайди на небі сузір’я Годинник. Його зорі трохи більші за інші — з’єднай їх пальцем.» | «Знайди на небі сузір’я Південна Гідра. Його зорі трохи більші за інші — з’єднай їх пальцем.» |
| 141–145 | «Знайди на небі сузір’я Живописець. Його зорі трохи більші за інші — з’єднай їх пальцем.» | «Знайди на небі сузір’я Столова Гора. Його зорі трохи більші за інші — з’єднай їх пальцем.» |
| 146–150 | «Знайди на небі сузір’я Щит. Його зорі трохи більші за інші — з’єднай їх пальцем.» | «Знайди на небі сузір’я Скульптор. Його зорі трохи більші за інші — з’єднай їх пальцем.» |
| 151–155 | «Знайди на небі сузір’я Лисичка. Його зорі трохи більші за інші — з’єднай їх пальцем.» | «Знайди на небі сузір’я Ворон. Його зорі трохи більші за інші — з’єднай їх пальцем.» |
| 156–160 | «Знайди на небі сузір’я Пегас. Його зорі трохи більші за інші — з’єднай їх пальцем.» | «Знайди на небі сузір’я Діва. Його зорі трохи більші за інші — з’єднай їх пальцем.» |
| 161–165 | «Знайди на небі сузір’я Геркулес. Його зорі трохи більші за інші — з’єднай їх пальцем.» | «Знайди на небі сузір’я Орел. Його зорі трохи більші за інші — з’єднай їх пальцем.» |
| 166–170 | «Знайди на небі сузір’я Фенікс. Його зорі трохи більші за інші — з’єднай їх пальцем.» | «Знайди на небі сузір’я Хамелеон. Його зорі трохи більші за інші — з’єднай їх пальцем.» |
| 171–175 | «Знайди на небі сузір’я Малий Пес. Його зорі трохи більші за інші — з’єднай їх пальцем.» | «Знайди на небі сузір’я Гончі Пси. Його зорі трохи більші за інші — з’єднай їх пальцем.» |
| 176–180 | «Знайди на небі сузір’я Ворон. Його зорі трохи більші за інші — з’єднай їх пальцем.» | «Знайди на небі сузір’я Мала Ведмедиця. Його зорі трохи більші за інші — з’єднай їх пальцем.» |
| 181–185 | «Знайди на небі сузір’я Лев. Його зорі трохи більші за інші — з’єднай їх пальцем.» | «Знайди на небі сузір’я Гідра. Його зорі трохи більші за інші — з’єднай їх пальцем.» |
| 186–190 | «Знайди на небі сузір’я Орел. Його зорі трохи більші за інші — з’єднай їх пальцем.» | «Знайди на небі сузір’я Риби. Його зорі трохи більші за інші — з’єднай їх пальцем.» |
| 191–195 | «Знайди на небі сузір’я Фенікс. Його зорі трохи більші за інші — з’єднай їх пальцем.» | «Знайди на небі сузір’я Павич. Його зорі трохи більші за інші — з’єднай їх пальцем.» |
| 196–200 | «Знайди на небі сузір’я Малий Пес. Його зорі трохи більші за інші — з’єднай їх пальцем.» | «Знайди на небі сузір’я Жертовник. Його зорі трохи більші за інші — з’єднай їх пальцем.» |
| 201–205 | «Знайди на небі сузір’я Індіанець. Його зорі трохи більші за інші — з’єднай їх пальцем.» | «Знайди на небі сузір’я Годинник. Його зорі трохи більші за інші — з’єднай їх пальцем.» |
| 206–210 | «Знайди на небі сузір’я Телескоп. Його зорі трохи більші за інші — з’єднай їх пальцем.» | «Знайди на небі сузір’я Живописець. Його зорі трохи більші за інші — з’єднай їх пальцем.» |
| 211–215 | «Знайди на небі сузір’я Трикутник. Його зорі трохи більші за інші — з’єднай їх пальцем.» | «Знайди на небі сузір’я Летюча Риба. Його зорі трохи більші за інші — з’єднай їх пальцем.» |
| 216–220 | «Знайди на небі сузір’я Пегас. Його зорі трохи більші за інші — з’єднай їх пальцем.» | «Знайди на небі сузір’я Ліра. Його зорі трохи більші за інші — з’єднай їх пальцем.» |
| 221–225 | «Знайди на небі сузір’я Діва. Його зорі трохи більші за інші — з’єднай їх пальцем.» | «Знайди на небі сузір’я Риби. Його зорі трохи більші за інші — з’єднай їх пальцем.» |
| 226–230 | «Знайди на небі сузір’я Павич. Його зорі трохи більші за інші — з’єднай їх пальцем.» | «Знайди на небі сузір’я Великий Пес. Його зорі трохи більші за інші — з’єднай їх пальцем.» |
| 231–235 | «Знайди на небі сузір’я Жертовник. Його зорі трохи більші за інші — з’єднай їх пальцем.» | «Знайди на небі сузір’я Різець. Його зорі трохи більші за інші — з’єднай їх пальцем.» |
| 236–240 | «Знайди на небі сузір’я Золота Риба. Його зорі трохи більші за інші — з’єднай їх пальцем.» | «Знайди на небі сузір’я Південна Гідра. Його зорі трохи більші за інші — з’єднай їх пальцем.» |
| 241–245 | «Знайди на небі сузір’я Південна Риба. Його зорі трохи більші за інші — з’єднай їх пальцем.» | «Знайди на небі сузір’я Живописець. Його зорі трохи більші за інші — з’єднай їх пальцем.» |
| 246–250 | «Знайди на небі сузір’я Телескоп. Його зорі трохи більші за інші — з’єднай їх пальцем.» | «Знайди на небі сузір’я Скульптор. Його зорі трохи більші за інші — з’єднай їх пальцем.» |


## 📄 docs/games/talk/astronomy-planets.md

### Парад Планет — розмова з дитиною

Гра `astronomy:planets`; рівнів — 37, блоків по 5 — 8. Джерело: `game/src/games/astronomy/talk.ts`.

#### Набори речень

##### Набір 1

1. На рівнях [від]–[до] [ім’я] вивчав/вивчала планети Сонячної системи, наприклад: [завдання 1]
2. Запитайте: «Яка планета найбільша? А найменша?»
3. Запитайте: «На яку планету ти хотів би/хотіла б полетіти й чому?»
4. Зробіть разом: зліпіть планети з пластиліну різного розміру й розставте їх навколо «Сонця» — апельсина.
5. Тема для розмови: чому Земля — єдина планета, де є життя, наскільки ми знаємо.

##### Набір 2

1. [ім’я] розставляв/розставляла планети за розміром і відстанню, серед завдань було: [завдання 2]
2. Запитайте: «Яка планета найближча до Сонця? Там гаряче чи холодно?»
3. Запитайте: «Чому в Сатурна є кільця?»
4. Зробіть разом: увечері пошукайте на небі найяскравішу «зірку» — часто це планета Венера.
5. Тема для розмови: як космонавти живуть на космічній станції.

##### Набір 3

1. Цього тижня [ім’я] мандрував/мандрувала Сонячною системою на рівнях [від]–[до].
2. Запитайте: «Розкажи про завдання з гри: [завдання 1]»
3. Запитайте: «Що б ти взяв/взяла з собою в космічну подорож?»
4. Зробіть разом: намалюйте разом Сонячну систему на великому аркуші й підпишіть планети.
5. Тема для розмови: чому планети крутяться навколо Сонця й не відлітають.

##### Набір 4

1. [ім’я] уже знає чимало про планети: у грі були завдання на кшталт [завдання 1]
2. Запитайте: «Яка планета червона й чому її так називають?»
3. Запитайте: «Що таке рік на іншій планеті?»
4. Зробіть разом: подивіться разом короткий фільм чи фото з марсохода.
5. Тема для розмови: чому планети назвали на честь давніх богів.

##### Набір 5

1. На рівнях [від]–[до] [ім’я] дізнавався/дізнавалася, як улаштована Сонячна система.
2. Запитайте: «Що було найцікавіше в «Параді планет» цього тижня?»
3. Запитайте: «Якби ти відкрив/відкрила нову планету, як би ти її назвав/назвала?»
4. Зробіть разом: виміряйте кроками «модель» відстаней від Сонця до планет у парку.
5. Тема для розмови: чи можуть люди колись жити на інших планетах.

#### Завдання кожного блоку (uk)

| Рівні | Завдання 1 | Завдання 2 |
|---|---|---|
| 1–5 | «Розстав планети: від найближчої до Сонця — до найдальшої.» | «Розстав планети за розміром: від найменшої до найбільшої.» |
| 6–10 | «Розстав планети за розміром: від найменшої до найбільшої.» | «З’єднай кожну підказку з її планетою.» |
| 11–15 | «На якій планеті є рідка вода — річки, моря й океани?» | «На якій планеті ти важив би найбільше — у два з половиною рази більше, ніж на Землі?» |
| 16–20 | «Яка планета сьома від Сонця?» | «Яка планета восьма — остання — від Сонця?» |
| 21–25 | «На якій планеті немає ні супутників, ні повітря?» | «Яка планета третя від Сонця?» |
| 26–30 | «Чотири великі супутники якої планети відкрив Галілей?» | «Супутники якої планети названо на честь героїв Шекспіра?» |
| 31–35 | «Яка планета четверта за розміром, але важча за Уран?» | «Яку планету назвали на честь римського бога війни?» |
| 36–37 | «На якій планеті вперше літав гелікоптер із Землі?» | «У якої планети залізне ядро займає майже всю її середину?» |


## 📄 docs/games/talk/ecology-recycling.md

### Еко-патруль — розмова з дитиною

Гра `ecology:recycling`; вільна гра без рівнів. Джерело: `game/src/games/ecology/talk.ts`.

#### Набори речень

##### Набір 1

1. [ім’я] сортував/сортувала сміття в «Еко-патрулі», наприклад: [завдання 1]
2. Запитайте: «Куди викидати пляшку, а куди — папір? Чому їх розділяють?»
3. Запитайте: «Що можна зробити з речі, перш ніж її викинути?»
4. Зробіть разом: поставте вдома дві-три коробки для пластику, паперу й скла і сортуйте разом тиждень.
5. Тема для розмови: що відбувається зі сміттям після того, як його забирає машина.

##### Набір 2

1. Цього тижня [ім’я] вчився/вчилася розкладати відходи по правильних баках, серед завдань було: [завдання 2]
2. Запитайте: «Що з нашого сміття можна переробити?»
3. Запитайте: «Що таке компост і що в нього можна класти?»
4. Зробіть разом: зробіть із порожньої пляшки чи коробки щось корисне — годівничку, органайзер, іграшку.
5. Тема для розмови: як із переробленого паперу роблять нові зошити.

##### Набір 3

1. [ім’я] уже знає, де місце для різних відходів: у грі були завдання на кшталт [завдання 1]
2. Запитайте: «Чому батарейки не можна викидати разом зі звичайним сміттям?»
3. Запитайте: «Як менше смітити, коли йдемо в магазин?»
4. Зробіть разом: візьміть на наступні покупки свою торбинку замість пакета.
5. Тема для розмови: скільки років розкладається пакет і скільки — бананова шкірка.

##### Набір 4

1. [ім’я] патрулював/патрулювала місто й наводив/наводила лад у сортуванні.
2. Запитайте: «Що було найцікавіше в «Еко-патрулі» цього тижня?»
3. Запитайте: «Який колір бака для скла, а який — для паперу?»
4. Зробіть разом: на прогулянці знайдіть найближчі контейнери для сортування й подивіться на їхні кольори.
5. Тема для розмови: як тварини страждають від сміття в лісі й морі.

##### Набір 5

1. [ім’я] розбирався/розбиралася, що з чого зроблено і куди це викидати.
2. Запитайте: «З чого зроблена ця річ: пластик, метал, скло чи папір?»
3. Запитайте: «Яку річ із дому можна віддати іншим, а не викидати?»
4. Зробіть разом: переберіть разом іграшки й одяг і відберіть те, що можна подарувати.
5. Тема для розмови: що означає «друге життя речей» і де його можна побачити.

#### Завдання кожного блоку (uk)

| Рівні | Завдання 1 | Завдання 2 |
|---|---|---|
| 1–0 | «Куди викинути качан від капусти?» | «Куди викинути бляшанку від лимонаду?» |


## 📄 docs/games/talk/ecology-why.md

### Чому так? — розмова з дитиною

Гра `ecology:why`; рівнів — 62, блоків по 5 — 13. Джерело: `game/src/games/ecology/talk.ts`.

#### Набори речень

##### Набір 1

1. На рівнях [від]–[до] [ім’я] шукав/шукала причини й наслідки в природі, наприклад: [завдання 1]
2. Запитайте: «Що станеться з рослиною, якщо її довго не поливати?»
3. Запитайте: «Чому важливо вимикати світло й воду, коли вони не потрібні?»
4. Зробіть разом: посадіть насінину в стаканчик і щодня дивіться, як вона росте.
5. Тема для розмови: як усе в природі пов’язане — бджоли, квіти, яблука на столі.

##### Набір 2

1. [ім’я] розмірковував/розмірковувала, чому в природі все відбувається саме так, серед завдань було: [завдання 2]
2. Запитайте: «Навіщо деревам листя? А навіщо воно падає восени?»
3. Запитайте: «Що ми можемо зробити, щоб повітря було чистішим?»
4. Зробіть разом: зробіть годівничку для птахів і спостерігайте, хто прилітає.
5. Тема для розмови: звідки береться вода в крані й куди вона зникає потім.

##### Набір 3

1. Цього тижня [ім’я] відповідав/відповідала на запитання «Чому так?» на рівнях [від]–[до].
2. Запитайте: «Розкажи про завдання з гри: [завдання 1] Що ти відповів/відповіла?»
3. Запитайте: «Яке «чому» тобі найцікавіше?»
4. Зробіть разом: перевірте вдома: що швидше висохне — мокра серветка на сонці чи в тіні?
5. Тема для розмови: чому навесні й восени птахи перелітають.

##### Набір 4

1. [ім’я] уже пояснює зв’язки в природі: у грі були завдання на кшталт [завдання 1]
2. Запитайте: «Що буде, якщо в лісі зникнуть усі вовки? А всі зайці?»
3. Запитайте: «Як ми вдома можемо берегти природу?»
4. Зробіть разом: складіть разом список із трьох еко-звичок родини й почепіть на холодильник.
5. Тема для розмови: що таке клімат і чому погода буває така різна.

##### Набір 5

1. На рівнях [від]–[до] [ім’я] вчився/вчилася бачити наслідки вчинків для природи.
2. Запитайте: «Що було найцікавіше в «Чому так?» цього тижня?»
3. Запитайте: «Яке своє «чому» ти хотів би/хотіла б з’ясувати?»
4. Зробіть разом: на прогулянці зберіть сміття в парку в рукавичках і порахуйте, скільки назбирали.
5. Тема для розмови: як дерева допомагають людям дихати.

#### Завдання кожного блоку (uk)

| Рівні | Завдання 1 | Завдання 2 |
|---|---|---|
| 1–5 | «Навіщо взимку робити годівнички?» | «Чому тануть льодовики?» |
| 6–10 | «Куди подіти використану батарейку?» | «Чому бджоли такі важливі?» |
| 11–15 | «Без чого не можуть жити ні люди, ні рослини, ні тварини?» | «Що краще, коли вдома прохолодно?» |
| 16–20 | «Як дістатися до школи, не забруднюючи повітря?» | «Що зроблять зі старих пластикових пляшок?» |
| 21–25 | «Кому загрожує підняття рівня океану?» | «Що стається з рівнем моря, коли тане крига?» |
| 26–30 | «Чому краще купувати великий пакунок, а не багато маленьких?» | «Чому не можна палити сміття?» |
| 31–35 | «У що можна загорнути подарунок, щоб було менше сміття?» | «Що робити, якщо побачив у лісі змію?» |
| 36–40 | «Як птахи відчувають зміну клімату?» | «Чому старі ліки не можна викидати у звичайний смітник?» |
| 41–45 | «На що перетворюється вода на морозі?» | «Де найкраще ставити вітряки?» |
| 46–50 | «Що можна пошити зі старих джинсів?» | «Де живуть білі ведмеді?» |
| 51–55 | «Навіщо на батареї регулятор?» | «Що таке мікропластик?» |
| 56–60 | «Навіщо лишати на галявині нескошені квіти?» | «Навіщо на дахах ставлять сонячні панелі?» |
| 61–62 | «Чому тепла зима шкодить бджолам?» | «Чому розбите скло в лісі небезпечне?» |


## 📄 docs/games/talk/geography-biomes.md

### Тварини і Природні Зони — розмова з дитиною

Гра `geography:biomes`; рівнів — 61, блоків по 5 — 13. Джерело: `game/src/games/geography/talk.ts`.

#### Набори речень

##### Набір 1

1. На рівнях [від]–[до] [ім’я] дізнавався/дізнавалася, де живуть тварини, наприклад: [завдання 1]
2. Запитайте: «Чому верблюд живе в пустелі, а білий ведмідь — в Арктиці?»
3. Запитайте: «Яка природна зона тобі подобається найбільше?»
4. Зробіть разом: розкладіть іграшкових тварин за «домівками»: ліс, пустеля, полюс, океан.
5. Тема для розмови: як тварини пристосовуються до холоду й спеки — хутро, горби, великі вуха.

##### Набір 2

1. [ім’я] вивчав/вивчала тварин і природні зони, серед завдань було: [завдання 2]
2. Запитайте: «Хто живе в нашому лісі чи парку?»
3. Запитайте: «Що було б, якби пінгвін опинився в пустелі?»
4. Зробіть разом: на прогулянці пошукайте сліди тварин і птахів.
5. Тема для розмови: як змінюється природа від полюса до екватора.

##### Набір 3

1. Цього тижня [ім’я] мандрував/мандрувала природними зонами на рівнях [від]–[до].
2. Запитайте: «Розкажи про завдання з гри: [завдання 1]»
3. Запитайте: «Яку тварину ти хотів би/хотіла б побачити наживо?»
4. Зробіть разом: подивіться разом короткий фільм про природу й порахуйте, скільки тварин упізнаєте.
5. Тема для розмови: тропічний ліс — чому там так багато різних рослин і тварин.

##### Набір 4

1. [ім’я] уже знає, хто де живе: у грі були завдання на кшталт [завдання 1]
2. Запитайте: «Що їсть ця тварина і де шукає їжу?»
3. Запитайте: «Як тварини ховаються від хижаків?»
4. Зробіть разом: намалюйте карту світу з тваринами: хто на півночі, хто на півдні.
5. Тема для розмови: як люди допомагають рідкісним тваринам — заповідники й зоопарки.

##### Набір 5

1. На рівнях [від]–[до] [ім’я] поєднував/поєднувала тварин з їхніми домівками.
2. Запитайте: «Що було найцікавіше у «Тваринах і природних зонах» цього тижня?»
3. Запитайте: «Якби ти був/була твариною, де б ти жив/жила?»
4. Зробіть разом: сходіть у зоопарк чи музей природи й знайдіть тварин із гри.
5. Тема для розмови: чому тварини взимку сплять, а птахи відлітають.

#### Завдання кожного блоку (uk)

| Рівні | Завдання 1 | Завдання 2 |
|---|---|---|
| 1–5 | «Де живе тюлень?» | «Де живе тигр?» |
| 6–10 | «Яка це природна зона? Тут удень страшенна спека, майже немає води, а довкола — пісок і каміння.» | «Хто живе в Арктиці?» |
| 11–15 | «Хто це? Не має ніг, повзає і сичить.» | «Де живе сова?» |
| 16–20 | «Хто це? Руда стрибунка з пухнастим хвостом, яка ховає горіхи.» | «Де живе краб?» |
| 21–25 | «Хто це? Стрункий звір із гіллястими рогами.» | «Хто це? Має клешні й панцир і ходить боком.» |
| 26–30 | «Де живе кенгуру?» | «Хто це? Має великі закручені роги і стрибає з каменя на камінь.» |
| 31–35 | «Де живе борсук?» | «Хто це? Могутній чорний бик із широкими загнутими рогами.» |
| 36–40 | «Де живе павук-хрестовик?» | «Хто це? Чорно-білий ведмідь, який цілий день жує бамбук.» |
| 41–45 | «Яка це природна зона? Тут зі схилу може зійти снігова лавина.» | «Хто це? Має чорну «маску» на мордочці й смугастий хвіст.» |
| 46–50 | «Хто це? Найважчий звір Європи — кошлатий лісовий бик.» | «Де живе двогорбий верблюд?» |
| 51–55 | «Де живе як?» | «Хто це? Носить на собі чужу мушлю замість будиночка.» |
| 56–60 | «Хто це? Жук, що котить перед собою велику кульку.» | «Хто це? Кошлатий гірський бик із шерстю аж до землі.» |
| 61–61 | «Хто тут зайвий? Усі інші — сусіди: вони живуть в одній природній зоні.» | «Хто тут зайвий? Усі інші — сусіди: вони живуть в одній природній зоні.» |


## 📄 docs/games/talk/geography-capitals.md

### Столиці — розмова з дитиною

Гра `geography:capitals`; рівнів — 62, блоків по 5 — 13. Джерело: `game/src/games/geography/talk.ts`.

#### Набори речень

##### Набір 1

1. На рівнях [від]–[до] [ім’я] вивчав/вивчала столиці країн, наприклад: [завдання 1]
2. Запитайте: «Що таке столиця і чим вона відрізняється від інших міст?»
3. Запитайте: «Яка столиця тобі запам’яталася найкраще?»
4. Зробіть разом: знайдіть на карті столиці, що зустрілися цього тижня, і поставте на них позначки.
5. Тема для розмови: що є в кожній столиці — головна площа, парламент, музеї.

##### Набір 2

1. [ім’я] запам’ятовував/запам’ятовувала країни та їхні столиці, серед завдань було: [завдання 2]
2. Запитайте: «Яка столиця України? А Польщі?»
3. Запитайте: «Яку столицю ти хотів би/хотіла б відвідати?»
4. Зробіть разом: подивіться фото відомої будівлі в одній зі столиць і вгадайте, де вона.
5. Тема для розмови: чому столиці часто стоять на великих річках.

##### Набір 3

1. Цього тижня [ім’я] мандрував/мандрувала столицями на рівнях [від]–[до].
2. Запитайте: «Розкажи про завдання з гри: [завдання 1]»
3. Запитайте: «Яка назва столиці найсмішніша чи найдовша?»
4. Зробіть разом: пограйте в «Столиці»: один називає країну, інший — столицю, потім навпаки.
5. Тема для розмови: як довго летіти літаком до різних столиць.

##### Набір 4

1. [ім’я] уже знає багато столиць: у грі були завдання на кшталт [завдання 1]
2. Запитайте: «Які дві столиці стоять найближче одна до одної?»
3. Запитайте: «Чи бувають країни з кількома столицями?»
4. Зробіть разом: надішліть уявну листівку з однієї зі столиць — намалюйте, що там можна побачити.
5. Тема для розмови: яку мову чують на вулицях різних столиць.

##### Набір 5

1. На рівнях [від]–[до] [ім’я] поєднував/поєднувала країни з їхніми головними містами.
2. Запитайте: «Що було найцікавіше у «Столицях» цього тижня?»
3. Запитайте: «Якби ти заснував/заснувала свою країну, як би ти назвав/назвала її столицю?»
4. Зробіть разом: знайдіть разом рецепт страви з однієї зі столиць і приготуйте її.
5. Тема для розмови: як виглядало ваше місто сто років тому.

#### Завдання кожного блоку (uk)

| Рівні | Завдання 1 | Завдання 2 |
|---|---|---|
| 1–5 | «У якій столиці можна побачити Білий дім?» | «У якій столиці можна побачити Софію Київську?» |
| 6–10 | «Яка столиця Туреччини?» | «Мадрид — столиця якої країни?» |
| 11–15 | «Канберра — столиця якої країни?» | «Яка столиця Швейцарії?» |
| 16–20 | «Амстердам — столиця якої країни?» | «Яка столиця Португалії?» |
| 21–25 | «Копенгаген — столиця якої країни?» | «Прага — столиця якої країни?» |
| 26–30 | «Братислава — столиця якої країни?» | «Загреб — столиця якої країни?» |
| 31–35 | «Тбілісі — столиця якої країни?» | «Яка столиця Об’єднаних Арабських Еміратів?» |
| 36–40 | «Яка столиця Чилі?» | «Веллінгтон — столиця якої країни?» |
| 41–45 | «Любляна — столиця якої країни?» | «Белград — столиця якої країни?» |
| 46–50 | «Ташкент — столиця якої країни?» | «Яка столиця Монголії?» |
| 51–55 | «Яка столиця Іраку?» | «Тегеран — столиця якої країни?» |
| 56–60 | «Найробі — столиця якої країни?» | «Яка столиця Кенії?» |
| 61–62 | «Асунсьйон — столиця якої країни?» | «Яка столиця Парагваю?» |


## 📄 docs/games/talk/geography-continents.md

### Склади Карту — розмова з дитиною

Гра `geography:continents`; рівнів — 62, блоків по 5 — 13. Джерело: `game/src/games/geography/talk.ts`.

#### Набори речень

##### Набір 1

1. На рівнях [від]–[до] [ім’я] складав/складала карту світу, наприклад: [завдання 1]
2. Запитайте: «Скільки на Землі материків? Який із них найбільший?»
3. Запитайте: «На якому материку живемо ми?»
4. Зробіть разом: розгляньте глобус чи карту й знайдіть, де ваш дім, а де — найдальший материк.
5. Тема для розмови: на якому материку живуть кенгуру, пінгвіни, жирафи.

##### Набір 2

1. [ім’я] збирав/збирала материки й гори на карті, серед завдань було: [завдання 2]
2. Запитайте: «Який материк найхолодніший? Хто там живе?»
3. Запитайте: «Як можна дістатися з одного материка на інший?»
4. Зробіть разом: виріжте з паперу материки й складіть із них карту на підлозі.
5. Тема для розмови: колись материки були разом — як думаєш, як вони розійшлися?

##### Набір 3

1. Цього тижня [ім’я] вивчав/вивчала карту світу на рівнях [від]–[до].
2. Запитайте: «Розкажи про завдання з гри: [завдання 1]»
3. Запитайте: «На який материк ти хотів би/хотіла б полетіти?»
4. Зробіть разом: знайдіть на карті країни, де живуть ваші родичі чи друзі.
5. Тема для розмови: які гори найвищі й чому вершини вкриті снігом навіть улітку.

##### Набір 4

1. [ім’я] уже впізнає материки за формою: у грі були завдання на кшталт [завдання 1]
2. Запитайте: «Який материк схожий на трикутник? А на чобіт?»
3. Запитайте: «Що розділяє материки?»
4. Зробіть разом: зліпіть з пластиліну свій материк і придумайте, хто на ньому живе.
5. Тема для розмови: мандрівники, що першими пропливли навколо світу.

##### Набір 5

1. На рівнях [від]–[до] [ім’я] вчився/вчилася бачити, як улаштований світ.
2. Запитайте: «Що було найцікавіше у «Склади карту» цього тижня?»
3. Запитайте: «Якби ти був/була мандрівником, куди б ти вирушив/вирушила першим ділом?»
4. Зробіть разом: сплануйте уявну подорож — через які материки й океани пролетить літак.
5. Тема для розмови: які страви їдять на різних материках.

#### Завдання кожного блоку (uk)

| Рівні | Завдання 1 | Завдання 2 |
|---|---|---|
| 1–5 | «Збери Землю, де на одній половинці день, а на іншій — ніч.» | «Склади два величезні материки-сусіди: Євразію та Африку.» |
| 6–10 | «Збери три материки Південної півкулі: Африку, Австралію та Антарктиду.» | «Збери найпівденніший місток світу: хвостик Південної Америки, протоку Дрейка та Антарктиду.» |
| 11–15 | «Збери Нову Зеландію з Північного острова, Південного острова та протоки Кука між ними.» | «Проклади чотири річки-гіганти по своїх материках: Міссісіпі, Амазонку, Ніл та Янцзи.» |
| 16–20 | «Збери морські сходинки на півдні Європи: Егейське море, Мармурове море та Чорне море.» | «Збери холодні північні моря: Баренцове море, море Бофорта та Гренландське море.» |
| 21–25 | «Розстав чотири знамениті вулканічні архіпелаги на карту світу: Ісландію, Японію, Гаваї та Індонезію.» | «Збери Британські острови: Велику Британію, Ірландію та Ірландське море між ними.» |
| 26–30 | «Збери головні гори Африки: гори Атлас на півночі, Ефіопське нагір'я та Драконові гори на півдні.» | «Збери Великі Антильські острови в Карибському морі: Кубу, Ямайку, Гаїті та Пуерто-Рико.» |
| 31–35 | «Збери Великі Американські озера: Верхнє, Мічиган, Гурон та Ері з Онтаріо.» | «Збери чотири найнезвичайніші озера світу: високогірну Тітікаку, Мертве море, Балхаш та озеро Ейр.» |
| 36–40 | «Збери дивовижний мангровий ліс на березі тропічного моря: крони дерев, ходульні корені у воді та коралову мілину.» | «Збери водоспад Вікторія: широку річку Замбезі зверху, суцільну стіну води та вузький зигзагоподібний каньйон знизу.» |
| 41–45 | «Збери чотири країни вікінгів у барвах прапорів: Ісландію, Норвегію, Швецію та Данію.» | «Збери Піренейський півострів та сусідів у кольорах прапорів: Португалію, Іспанію, Андорру, Францію та Марокко через протоку.» |
| 46–50 | «Збери чотири країни екваторіальних островів Азії: Малайзію, Сінгапур, Бруней та Індонезію.» | «Збери Китай та його гірських і степових сусідів: Монголію, Китай, Непал та Бутан.» |
| 51–55 | «Збери три острівні держави Полінезії у кольорах прапорів: Фіджі, Самоа та Тонга.» | «Збери столицю Франції — Париж уздовж річки Сени: Ейфелеву вежу, Тріумфальну арку, Лувр, Собор Паризької Богоматері та Монмартр.» |
| 56–60 | «Постав п'ять столиць Близького Сходу та Африки на карту: Рабат, Каїр, Анкару, Ер-Ріяд і Найробі.» | «Постав п'ять особливих столиць Азії на карту: Улан-Батор, Катманду, Тхімпху, Коломбо та Мале.» |
| 61–62 | «Збери сім природних перлин Азії: Каспійське море, озеро Байкал, пустелю Гобі, Гімалаї, річку Ганг, річку Янцзи та острів Борнео.» | «Збери шість знаменитих місць Африки: Суецький канал, Піраміди Гізи, Сахару, Дельту Окаванго, Столову гору (Кейптаун) та острів Мадагаскар.» |


## 📄 docs/games/talk/geography-flags.md

### Вгадай Прапор — розмова з дитиною

Гра `geography:flags`; рівнів — 262, блоків по 5 — 53. Джерело: `game/src/games/geography/talk.ts`.

#### Набори речень

##### Набір 1

1. На рівнях [від]–[до] [ім’я] знайомився/знайомилася з новими прапорами, наприклад: [завдання 1]
2. Запитайте: «Який прапор тобі сподобався найбільше й чому?»
3. Запитайте: «Які кольори найчастіше трапляються на прапорах?»
4. Зробіть разом: намалюйте олівцями прапор країни, яку [ім’я] запам’ятав/запам’ятала першою, і почепіть його на холодильник.
5. Тема для розмови: у деяких прапорів однакова будова — три смуги. Знайдіть разом два такі прапори й порівняйте їх.

##### Набір 2

1. [ім’я] вчився/вчилася впізнавати прапори країн, серед завдань було: [завдання 2]
2. Запитайте: «Що намальовано на цьому прапорі? Як думаєш, чому саме це?»
3. Запитайте: «У яку країну ти хотів би/хотіла б поїхати й чому?»
4. Зробіть разом: пошукайте вдома речі, зроблені в інших країнах, і знайдіть прапори цих країн.
5. Тема для розмови: що означають кольори прапора України — небо й пшеничне поле.

##### Набір 3

1. Цього тижня [ім’я] вивчав/вивчала прапори на рівнях [від]–[до].
2. Запитайте: «Розкажи про завдання з гри: [завдання 1] Як ти знайшов/знайшла цей прапор?»
3. Запитайте: «Якби ти придумував/придумувала прапор для нашої родини, що б на ньому було?»
4. Зробіть разом: намалюйте й виріжте прапор родини та почепіть його на дверях кімнати.
5. Тема для розмови: навіщо країнам прапори і де їх піднімають — на святах, змаганнях, кораблях.

##### Набір 4

1. [ім’я] уже знає чимало прапорів: у грі були завдання на кшталт [завдання 1]
2. Запитайте: «На якому прапорі є зірки? А на якому — тварина?»
3. Запитайте: «Які два прапори найлегше переплутати?»
4. Зробіть разом: під час спортивних змагань по телевізору впізнавайте разом прапори команд.
5. Тема для розмови: на якому континенті ця країна і що там цікавого — тварини, страви, свята.

##### Набір 5

1. На рівнях [від]–[до] [ім’я] відкривав/відкривала нові країни через їхні прапори.
2. Запитайте: «Що було найцікавіше у «Вгадай прапор» цього тижня?»
3. Запитайте: «Про яку країну тобі хочеться дізнатися більше?»
4. Зробіть разом: знайдіть на карті чи глобусі країни, чиї прапори зустрілися цього тижня.
5. Тема для розмови: як звучить привітання різними мовами — «привіт», «hello», «cześć», «hola».

#### Завдання кожного блоку (uk)

| Рівні | Завдання 1 | Завдання 2 |
|---|---|---|
| 1–5 | «Знайди прапор України.» | «Знайди прапор Великої Британії.» |
| 6–10 | «Знайди прапор Іспанії.» | «Знайди прапор Канади.» |
| 11–15 | «Знайди прапор Греції.» | «Знайди прапор Китаю.» |
| 16–20 | «Знайди прапор Мексики.» | «Знайди прапор Австралії.» |
| 21–25 | «Знайди прапор Норвегії.» | «Знайди прапор Аргентини.» |
| 26–30 | «Знайди прапор Ізраїлю.» | «Знайди прапор Австрії.» |
| 31–35 | «Знайди прапор Данії.» | «Знайди прапор Австрії.» |
| 36–40 | «Знайди прапор Фінляндії.» | «Знайди прапор Угорщини.» |
| 41–45 | «Знайди прапор Литви.» | «Знайди прапор Латвії.» |
| 46–50 | «Знайди прапор Грузії.» | «Знайди прапор Латвії.» |
| 51–55 | «Знайди прапор В’єтнаму.» | «Знайди прапор Саудівської Аравії.» |
| 56–60 | «Знайди прапор Ямайки.» | «Знайди прапор Південної Африки.» |
| 61–65 | «Знайди прапор Ісландії.» | «Знайди прапор Чилі.» |
| 66–70 | «Знайди прапор Мальти.» | «Знайди прапор Сербії.» |
| 71–75 | «Знайди прапор Вірменії.» | «Знайди прапор Казахстану.» |
| 76–80 | «Знайди прапор Пакистану.» | «Знайди прапор Азербайджану.» |
| 81–85 | «Знайди прапор Сінгапуру.» | «Знайди прапор Малайзії.» |
| 86–90 | «Знайди прапор Катару.» | «Знайди прапор Непалу.» |
| 91–95 | «Знайди прапор Тунісу.» | «Знайди прапор Марокко.» |
| 96–100 | «Знайди прапор Ефіопії.» | «Знайди прапор Алжиру.» |
| 101–105 | «Знайди прапор Уругваю.» | «Знайди прапор Венесуели.» |
| 106–110 | «Знайди прапор Коста-Рики.» | «Знайди прапор Парагваю.» |
| 111–115 | «Знайди прапор Багамських Островів.» | «Знайди прапор Панами.» |
| 116–120 | «Знайди прапор Північної Македонії.» | «Знайди прапор Гватемали.» |
| 121–125 | «Знайди прапор Ліхтенштейну.» | «Знайди прапор Албанії.» |
| 126–130 | «Знайди прапор Афганістану.» | «Знайди прапор Сан-Марино.» |
| 131–135 | «Знайди прапор Камбоджі.» | «Знайди прапор Бангладеш.» |
| 136–140 | «Знайди прапор Кувейту.» | «Знайди прапор Лаосу.» |
| 141–145 | «Знайди прапор Сирії.» | «Знайди прапор Ємену.» |
| 146–150 | «Знайди прапор Брунею.» | «Знайди прапор Таджикистану.» |
| 151–155 | «Знайди прапор Південного Судану.» | «Знайди прапор Східного Тимору.» |
| 156–160 | «Знайди прапор Уганди.» | «Знайди прапор Камеруну.» |
| 161–165 | «Знайди прапор Анголи.» | «Знайди прапор Замбії.» |
| 166–170 | «Знайди прапор Ботсвани.» | «Знайди прапор Мозамбіку.» |
| 171–175 | «Знайди прапор Буркіна-Фасо.» | «Знайди прапор Малі.» |
| 176–180 | «Знайди прапор Того.» | «Знайди прапор Беніну.» |
| 181–185 | «Знайди прапор Демократичної Республіки Конго.» | «Знайди прапор Беніну.» |
| 186–190 | «Знайди прапор Джибуті.» | «Знайди прапор Центральноафриканської Республіки.» |
| 191–195 | «Знайди прапор Лесото.» | «Знайди прапор Сомалі.» |
| 196–200 | «Знайди прапор Гвінея-Бісау.» | «Знайди прапор Есватіні.» |
| 201–205 | «Знайди прапор Сейшельських Островів.» | «Знайди прапор Кабо-Верде.» |
| 206–210 | «Знайди прапор Белізу.» | «Знайди прапор Маврикію.» |
| 211–215 | «Знайди прапор Барбадосу.» | «Знайди прапор Гаяни.» |
| 216–220 | «Знайди прапор Антигуа і Барбуди.» | «Знайди прапор Сент-Люсії.» |
| 221–225 | «Знайди прапор Папуа-Нової Гвінеї.» | «Знайди прапор Самоа.» |
| 226–230 | «Знайди прапор Соломонових Островів.» | «Знайди прапор Самоа.» |
| 231–235 | «Знайди прапор Палау.» | «Знайди прапор Кірибаті.» |
| 236–240 | «Знайди прапор Сінгапуру.» | «Знайди прапор Маршаллових Островів.» |
| 241–245 | «Знайди прапор Мікронезії.» | «Знайди прапор Ліхтенштейну.» |
| 246–250 | «Знайди прапор Белізу.» | «Знайди прапор Катару.» |
| 251–255 | «Знайди прапор Багамських Островів.» | «Знайди прапор Того.» |
| 256–260 | «Знайди прапор Німеччини.» | «Знайди прапор Тунісу.» |
| 261–262 | «Знайди прапор Італії.» | «Знайди прапор Монако.» |


## 📄 docs/games/talk/geography-oceans.md

### Водойми — розмова з дитиною

Гра `geography:oceans`; рівнів — 250, блоків по 5 — 50. Джерело: `game/src/games/geography/talk.ts`.

#### Набори речень

##### Набір 1

1. На рівнях [від]–[до] [ім’я] шукав/шукала на глобусі моря, океани й річки, наприклад: [завдання 1]
2. Запитайте: «Скільки на Землі океанів? Який найбільший?»
3. Запитайте: «Чим море відрізняється від річки чи озера?»
4. Зробіть разом: покрутіть глобус і порахуйте, чого на Землі більше — суходолу чи води.
5. Тема для розмови: чому вода в морі солона, а в річці — прісна.

##### Набір 2

1. [ім’я] вивчав/вивчала водойми світу, серед завдань було: [завдання 2]
2. Запитайте: «Хто живе в океані на найбільшій глибині?»
3. Запитайте: «Куди тече річка, що протікає біля нас?»
4. Зробіть разом: розчиніть у склянці води ложку солі й спробуйте — так смакує море.
5. Тема для розмови: кити, дельфіни й акули — хто з них риба, а хто ні.

##### Набір 3

1. Цього тижня [ім’я] мандрував/мандрувала водами світу на рівнях [від]–[до].
2. Запитайте: «Розкажи про завдання з гри: [завдання 1]»
3. Запитайте: «Яке море ти хотів би/хотіла б побачити?»
4. Зробіть разом: у ванні чи мисці перевірте, що тоне, а що плаває.
5. Тема для розмови: як моряки перепливали океани без карт у телефоні.

##### Набір 4

1. [ім’я] уже знає чимало водойм: у грі були завдання на кшталт [завдання 1]
2. Запитайте: «Чому моря й океани здаються синіми?»
3. Запитайте: «Що таке острів? Знаєш якийсь острів?»
4. Зробіть разом: зробіть із паперу кораблик і пустіть його в калюжу чи струмок.
5. Тема для розмови: чому важливо берегти воду й не смітити біля річок.

##### Набір 5

1. На рівнях [від]–[до] [ім’я] знаходив/знаходила океани, моря й річки на карті.
2. Запитайте: «Що було найцікавіше у «Водоймах» цього тижня?»
3. Запитайте: «Якби ти був/була капітаном, куди б поплив/поплила твій корабель?»
4. Зробіть разом: знайдіть на карті найближче до вас море й річку, що до нього тече.
5. Тема для розмови: припливи й відпливи — чому море «дихає».

#### Завдання кожного блоку (uk)

| Рівні | Завдання 1 | Завдання 2 |
|---|---|---|
| 1–5 | «Знайди океан між Америкою з одного боку та Європою й Африкою з другого.» | «Знайди океан, що омиває країну Бразилія.» |
| 6–10 | «Знайди океан, що омиває країну Іспанія.» | «Знайди океан, що омиває країну Перу.» |
| 11–15 | «Знайди найменший і найхолодніший океан.» | «Знайди на глобусі: Індійський океан.» |
| 16–20 | «Знайди океан, що омиває країну Португалія.» | «Френсіс Дрейк, пливучи навколо світу, відкрив цю бурхливу протоку біля Антарктиди. Знайди її!» |
| 21–25 | «Віллем Баренц тричі плив на північ шукати шлях до Китаю. Знайди море, назване на його честь!» | «Абель Тасман першим із європейців побачив Нову Зеландію. Знайди море, назване на його честь!» |
| 26–30 | «Фаддей Беллінсгаузен одним із перших побачив береги Антарктиди 1820 року. Знайди море його імені!» | «Джеймс Росс доплив до крижаного бар’єра заввишки з багатоповерхівку. Знайди море, назване на його честь!» |
| 31–35 | «Моряки Колумба злякалися, коли їхні кораблі опинилися серед плавучих водоростей цього моря. Знайди його!» | «Знайди на глобусі: Балтійське море.» |
| 36–40 | «Знайди на глобусі: Тасманове море.» | «Знайди на глобусі: Аравійське море.» |
| 41–45 | «Знайди воду, що омиває береги таких країн: Мікронезія, Індонезія і Японія.» | «Знайди воду, що омиває береги таких країн: Бруней, Китай і Індонезія.» |
| 46–50 | «Знайди на глобусі: Середземне море. Вона поруч із: Тірренське море.» | «Знайди воду, що омиває береги таких країн: Греція і Туреччина.» |
| 51–55 | «Що більше: Берингове море чи Північне море? Торкнись більшого.» | «Що більше: Охотське море чи Іонічне море? Торкнись більшого.» |
| 56–60 | «Що більше: Адріатичне море чи Японське море? Торкнись більшого.» | «Що більше: Жовте море чи Адріатичне море? Торкнись більшого.» |
| 61–65 | «Що більше: Норвезьке море чи Східнокитайське море? Торкнись більшого.» | «Знайди море, що омиває країну Кіпр.» |
| 66–70 | «До якого океану належить Карибське море? Торкнись цього океану.» | «Що більше: Північне море чи Тірренське море? Торкнись більшого.» |
| 71–75 | «До якого океану належить Егейське море? Торкнись цього океану.» | «Знайди море, що омиває країну Литва.» |
| 76–80 | «Знайди на глобусі річку Дністер.» | «До якого океану належить Лігурійське море? Торкнись цього океану.» |
| 81–85 | «Знайди на глобусі річку Міссісіпі.» | «Знайди на глобусі річку Конго.» |
| 86–90 | «Знайди на глобусі річку Об.» | «Знайди на глобусі річку Єнісей.» |
| 91–95 | «Знайди озеро на землях таких країн: Кенія, Танзанія і Уганда.» | «Куди впадає річка Конго? Торкнись того, у що вона впадає.» |
| 96–100 | «Що більше: Ладозьке озеро чи озеро Мічиган? Торкнись більшого.» | «Знайди річку, що тече через такі країни: Мексика і США.» |
| 101–105 | «Куди впадає річка Міссісіпі? Торкнись того, у що вона впадає.» | «Куди впадає річка Парана? Торкнись того, у що вона впадає.» |
| 106–110 | «Куди впадає річка Муррей? Торкнись того, у що вона впадає.» | «Куди впадає річка Інд? Торкнись того, у що вона впадає.» |
| 111–115 | «Що більше: озеро Байкал чи озеро Вікторія? Торкнись більшого.» | «Куди впадає річка Темза? Торкнись того, у що вона впадає.» |
| 116–120 | «Знайди річку, що впадає сюди: Каліфорнійська затока.» | «Знайди річку, що впадає сюди: Аравійське море.» |
| 121–125 | «Знайди на глобусі: Корейська протока.» | «Знайди на глобусі: Гібралтарська протока.» |
| 126–130 | «Знайди на глобусі: Затока Габес.» | «Знайди на глобусі: Ла-Плата.» |
| 131–135 | «Знайди воду, що омиває береги таких країн: Джибуті, Еритрея і Сомалі.» | «Знайди воду, що омиває береги таких країн: Японія і Південна Корея.» |
| 136–140 | «Знайди воду, що омиває береги таких країн: Естонія і Латвія.» | «Знайди на глобусі: Гудзонова протока. Вона поруч із: Затока Унгава.» |
| 141–145 | «Знайди на глобусі: Юкатанська протока. Вона поруч із: Мексиканська затока.» | «Знайди на глобусі: Гвінейська затока. Вона поруч із: Затока Біафра.» |
| 146–150 | «Що більше: Карпентарія чи Затока Папуа? Торкнись більшого.» | «Знайди протоку між такими водами: Велика Австралійська затока і Тасманове море.» |
| 151–155 | «До якого океану належить Флоридська протока? Торкнись цього океану.» | «Знайди протоку між такими водами: Карибське море і Мексиканська затока.» |
| 156–160 | «Що більше: Ризька затока чи Перська затока? Торкнись більшого.» | «Що більше: Левова затока чи Аляскинська затока? Торкнись більшого.» |
| 161–165 | «До якого океану належить Ла-Плата? Торкнись цього океану.» | «До якого океану належить Бристольська бухта? Торкнись цього океану.» |
| 166–170 | «Знайди на глобусі: Море Сулу.» | «Знайди на глобусі: Море Сулавесі.» |
| 171–175 | «До якого океану належить Море Ведделла? Торкнись цього океану.» | «До якого океану належить Карське море? Торкнись цього океану.» |
| 176–180 | «Знайди на глобусі: Море Амундсена. Вона поруч із: Море Росса.» | «Знайди на глобусі: Бохайська затока. Вона поруч із: Жовте море.» |
| 181–185 | «Знайди на глобусі: Соломонове море. Вона поруч із: Коралове море.» | «Знайди море, що омиває країну Бруней.» |
| 186–190 | «Що більше: Море Селіш чи Море Амундсена? Торкнись більшого.» | «Знайди море, що омиває країну Чорногорія.» |
| 191–195 | «Що більше: Море Бісмарка чи Балійське море? Торкнись більшого.» | «Що більше: Море Серам чи Море Росса? Торкнись більшого.» |
| 196–200 | «Що більше: Море Флорес чи Море Лабрадор? Торкнись більшого.» | «Що більше: Східносибірське море чи Каттегат? Торкнись більшого.» |
| 201–205 | «Знайди море, що омиває країну Гренада.» | «Що більше: Море Лінкольна чи Андаманське море? Торкнись більшого.» |
| 206–210 | «До якого океану належить Море Селіш? Торкнись цього океану.» | «Що більше: Молуккське море чи Соломонове море? Торкнись більшого.» |
| 211–215 | «Знайди на глобусі: Удська затока.» | «Знайди на глобусі: Затока Мелвілл.» |
| 216–220 | «Знайди на глобусі: Женевське озеро.» | «Знайди на глобусі: озеро Ері.» |
| 221–225 | «Що більше: Затока Баія-Бланка чи Затока Жеографа? Торкнись більшого.» | «Куди впадає річка Колима? Торкнись того, у що вона впадає.» |
| 226–230 | «Що більше: Затока Маргеріт чи Затока Порпойз? Торкнись більшого.» | «Куди впадає річка Ебро? Торкнись того, у що вона впадає.» |
| 231–235 | «Що більше: Затока Жеографа чи Камчатська затока? Торкнись більшого.» | «Знайди річку, що впадає сюди: Затока Мартабан.» |
| 236–240 | «До якого океану належить Камбейська затока? Торкнись цього океану.» | «Що більше: Камчатська затока чи Удська затока? Торкнись більшого.» |
| 241–245 | «До якого океану належить Затока Біафра? Торкнись цього океану.» | «До якого океану належить Камчатська затока? Торкнись цього океану.» |
| 246–250 | «Знайди океан, що омиває країну Демократична Республіка Конго.» | «До якого океану належить Затока Нортон? Торкнись цього океану.» |


## 📄 docs/games/talk/history-dinosaurs.md

### Динозаври — розмова з дитиною

Гра `history:dinosaurs`; вільна гра без рівнів. Джерело: `game/src/games/history/talk.ts`.

#### Набори речень

##### Набір 1

1. [ім’я] знайомився/знайомилася з динозаврами, наприклад: [завдання 1]
2. Запитайте: «Який динозавр тобі сподобався найбільше й чому?»
3. Запитайте: «Як ми знаємо про динозаврів, якщо їх ніхто не бачив?»
4. Зробіть разом: зліпіть із пластиліну динозавра й придумайте йому ім’я.
5. Тема для розмови: хто такі палеонтологи й як вони шукають кістки динозаврів.

##### Набір 2

1. Цього тижня [ім’я] годував/годувала динозаврів і вчився/вчилася їх розрізняти, серед завдань було: [завдання 2]
2. Запитайте: «Чим відрізняються хижі динозаври від рослиноїдних?»
3. Запитайте: «Який динозавр був найбільшим?»
4. Зробіть разом: виміряйте кроками у дворі, яким завдовжки був великий динозавр.
5. Тема для розмови: чому динозаври зникли і які тварини — їхні далекі родичі сьогодні.

##### Набір 3

1. [ім’я] уже знає багато динозаврів: у грі були завдання на кшталт [завдання 1]
2. Запитайте: «Якби динозавр жив сьогодні, де б він мешкав?»
3. Запитайте: «Що їли динозаври з довгою шиєю?»
4. Зробіть разом: сходіть у музей природи чи подивіться разом фільм про динозаврів.
5. Тема для розмови: птахи — нащадки динозаврів. Подивіться разом на курячу лапку.

##### Набір 4

1. [ім’я] досліджував/досліджувала світ динозаврів — зуби, хвости, панцири.
2. Запитайте: «Що було найцікавіше в «Динозаврах» цього тижня?»
3. Запитайте: «Навіщо деяким динозаврам були пластини на спині?»
4. Зробіть разом: «розкопайте» іграшкового динозавра, закопаного в пісок чи крупу, пензликом.
5. Тема для розмови: як давно жили динозаври — і що таке мільйон років.

##### Набір 5

1. [ім’я] вивчав/вивчала, хто з динозаврів що їв і як жив.
2. Запитайте: «Якби ти мав/мала динозавра-друга, яким би він був?»
3. Запитайте: «Як динозаври захищалися від хижаків?»
4. Зробіть разом: намалюйте разом свого динозавра й розкажіть про нього історію.
5. Тема для розмови: як учені відтворюють колір і звуки динозаврів.

#### Завдання кожного блоку (uk)

| Рівні | Завдання 1 | Завдання 2 |
|---|---|---|
| 1–0 | «Хто це? Мав один довгий ріг на носі та шипи на кістяному комірі.» | «Хто це? Один із найбільших динозаврів — важив як десять слонів.» |


## 📄 docs/games/talk/history-epochs.md

### Часова Машина — розмова з дитиною

Гра `history:epochs`; вільна гра без рівнів. Джерело: `game/src/games/history/talk.ts`.

#### Набори речень

##### Набір 1

1. [ім’я] мандрував/мандрувала «Часовою машиною» епохами, наприклад: [завдання 1]
2. Запитайте: «Яка епоха тобі найцікавіша й чому?»
3. Запитайте: «Як жили люди, коли не було електрики?»
4. Зробіть разом: розгляньте старі сімейні фото й розставте їх від найдавнішого до найновішого.
5. Тема для розмови: які речі були в бабусі й дідуся в дитинстві, а тепер їх немає.

##### Набір 2

1. Цього тижня [ім’я] розставляв/розставляла події й речі в часі, серед завдань було: [завдання 2]
2. Запитайте: «Що було раніше: піраміди чи замки лицарів?»
3. Запитайте: «Що з наших речей здивувало б людину зі старовини?»
4. Зробіть разом: намалюйте разом «стрічку часу» родини — народження, переїзди, свята.
5. Тема для розмови: як змінилися іграшки за сто років.

##### Набір 3

1. [ім’я] уже орієнтується в історії: у грі були завдання на кшталт [завдання 1]
2. Запитайте: «Якби ти міг/могла полетіти в минуле, куди б ти вирушив/вирушила?»
3. Запитайте: «Що таке століття і скільки це років?»
4. Зробіть разом: сходіть в історичний музей і знайдіть речі з різних епох.
5. Тема для розмови: як люди писали листи до телефонів та інтернету.

##### Набір 4

1. [ім’я] досліджував/досліджувала, як жили люди в різні часи.
2. Запитайте: «Що було найцікавіше в «Часовій машині» цього тижня?»
3. Запитайте: «Яке житло було в людей кам’яної доби?»
4. Зробіть разом: спитайте бабусю чи дідуся, як вони проводили час у дитинстві.
5. Тема для розмови: які винаходи найбільше змінили життя людей.

##### Набір 5

1. [ім’я] вчився/вчилася бачити, що було раніше, а що пізніше.
2. Запитайте: «Як думаєш, як житимуть люди через сто років?»
3. Запитайте: «Що б ти поклав/поклала в «капсулу часу» для майбутніх дітей?»
4. Зробіть разом: зробіть капсулу часу — коробку з малюнком і листом, яку відкриєте за рік.
5. Тема для розмови: чому важливо пам’ятати історію своєї родини й країни.

#### Завдання кожного блоку (uk)

| Рівні | Завдання 1 | Завдання 2 |
|---|---|---|
| 1–0 | «Малюнки в печері — коли це було?» | «Коли люди вперше ступили на Місяць?» |


## 📄 docs/games/talk/history-home_figures.md

### Видатні Постаті Країни — розмова з дитиною

Гра `history:home_figures`; рівнів — 96, блоків по 5 — 20. Джерело: `game/src/games/history/talk.ts`.

#### Набори речень

##### Набір 1

1. На рівнях [від]–[до] [ім’я] знайомився/знайомилася з видатними людьми своєї країни, наприклад: [завдання 1]
2. Запитайте: «Про кого з них тобі хочеться дізнатися більше?»
3. Запитайте: «Чим ця людина прославила нашу країну?»
4. Зробіть разом: знайдіть вулицю чи пам’ятник у вашому місті, названі на честь однієї з постатей.
5. Тема для розмови: хто з видатних людей народився неподалік від вас.

##### Набір 2

1. [ім’я] вивчав/вивчала історію країни через її людей, серед завдань було: [завдання 2]
2. Запитайте: «Що спільного в письменників, учених і спортсменів, про яких ти дізнався/дізналася?»
3. Запитайте: «Кого з видатних людей ти хотів би/хотіла б зустріти?»
4. Зробіть разом: прочитайте разом вірш чи казку одного з письменників тижня.
5. Тема для розмови: як видатні люди любили свою країну й що для неї робили.

##### Набір 3

1. Цього тижня [ім’я] розставляв/розставляла постаті історії на рівнях [від]–[до].
2. Запитайте: «Розкажи про завдання з гри: [завдання 1]»
3. Запитайте: «Хто жив давніше, а хто ближче до нашого часу?»
4. Зробіть разом: подивіться на гроші чи марки — чиї портрети на них і чому.
5. Тема для розмови: чому вулиці, школи й площі називають на честь людей.

##### Набір 4

1. [ім’я] уже знає чимало постатей своєї країни: у грі були завдання на кшталт [завдання 1]
2. Запитайте: «Якби ти писав/писала книжку про видатну людину, про кого б вона була?»
3. Запитайте: «Що ти запам’ятав/запам’ятала про цю людину найкраще?»
4. Зробіть разом: сходіть у музей чи на виставку, присвячену одній із постатей.
5. Тема для розмови: хто в нашій родині — наш власний герой і чому.

##### Набір 5

1. На рівнях [від]–[до] [ім’я] поєднував/поєднувала людей з їхніми справами.
2. Запитайте: «Що було найцікавіше у «Видатних постатях країни» цього тижня?»
3. Запитайте: «Яку справу ти хотів би/хотіла б зробити для своєї країни?»
4. Зробіть разом: заспівайте чи послухайте пісню, пов’язану з однією з постатей.
5. Тема для розмови: що таке гідність і сміливість на прикладі видатних людей.

#### Завдання кожного блоку (uk)

| Рівні | Завдання 1 | Завдання 2 |
|---|---|---|
| 1–5 | «Відкрий валізу мандрівника: хто взяв ці речі на орбіту Землі?» | «Чим прославилася Леся Українка?» |
| 6–10 | «У яку скриньку покласти картку «Ігор Сікорський»?» | «Чия це річ: «Золоті бані церков»?» |
| 11–15 | «Чия це річ: «Опера «Мадам Баттерфляй»»?» | «Чия це річ: «Автопортрет, намальований пензлем»?» |
| 16–20 | «Три з цих речей належать постаті «Леонід Каденюк». Яка — від когось іншого?» | «У якому столітті народилася постать «Соломія Крушельницька»?» |
| 21–25 | «Чия це річ: «Закони «Руська правда»»?» | «Чия це річ: «Томик «Кобзаря» на орбіті»?» |
| 26–30 | «Чия це річ: «Мавка з лісу»?» | «Чия це річ: «Хитрий Лис Микита»?» |
| 31–35 | «У яку скриньку покласти картку «Петро Конашевич-Сагайдачний»?» | «Що з цього належить постаті «Богдан Хмельницький»?» |
| 36–40 | «Три з цих речей належать постаті «Богдан Хмельницький». Яка — від когось іншого?» | «У яку скриньку покласти картку «Михайло Вербицький»?» |
| 41–45 | «Чия це річ: «Пам’ятник на Софійській площі в Києві»?» | «Про кого це: повість «Земля» і буковинські Карпати?» |
| 46–50 | «У яку скриньку покласти картку «Мирослав Скорик»?» | «Чия це річ: «Торбина мандрівника»?» |
| 51–55 | «У якому столітті народилася постать «Григорій Сковорода»?» | «Що з цього належить постаті «Григорій Сковорода»?» |
| 56–60 | «Чия це річ: «Сопілка»?» | «У яку скриньку покласти картку «Марко Вовчок»?» |
| 61–65 | «Про кого ця підказка: «Він написав «Байки харківські».»» | «Три з цих речей належать постаті «Микола Лисенко». Яка — від когось іншого?» |
| 66–70 | «Чия це річ: «Пісня «Молитва за Україну»»?» | «Чия це річ: «Село Богданівка»?» |
| 71–75 | «Чия це річ: «Літопис»?» | «Про кого ця підказка: «Ця княгиня правила Києвом понад тисячу років тому.»» |
| 76–80 | «Чия це річ: «Багатотомна «Історія України-Руси»»?» | «Чия це річ: «Землі, поділені на округи»?» |
| 81–85 | «Три з цих речей належать постаті «Княгиня Ольга». Яка — від когось іншого?» | «Про кого ця підказка: «Ця народна художниця малювала яскравих вигаданих звірів.»» |
| 86–90 | «Чия це річ: «Карпатські ліси»?» | «Чия це річ: «Жива оболонка Землі»?» |
| 91–95 | «Чия це річ: «Скляна лампа Пулюя»?» | «У якому столітті народилася постать «Данило Галицький»?» |
| 96–96 | «Чия це річ: «Лебідь, щука й рак тягнуть віз»?» | «Чия це річ: «Ноти гімну»?» |


## 📄 docs/games/talk/history-home_inventions.md

### Видатні Винаходи Країни — розмова з дитиною

Гра `history:home_inventions`; рівнів — 88, блоків по 5 — 18. Джерело: `game/src/games/history/talk.ts`.

#### Набори речень

##### Набір 1

1. На рівнях [від]–[до] [ім’я] знайомився/знайомилася з винаходами своєї країни, наприклад: [завдання 1]
2. Запитайте: «Який винахід нашої країни тебе найбільше здивував?»
3. Запитайте: «Як цей винахід допомагає людям і сьогодні?»
4. Зробіть разом: знайдіть удома чи в місті річ, придуману у вашій країні.
5. Тема для розмови: які винахідники жили в нашій країні і що їх надихало.

##### Набір 2

1. [ім’я] вивчав/вивчала скарби й винаходи країни, серед завдань було: [завдання 2]
2. Запитайте: «Що старіше: цей скарб чи наш будинок?»
3. Запитайте: «Що б ти придумав/придумала, щоб ним пишалася вся країна?»
4. Зробіть разом: намалюйте разом «музей родини» — речі, які варто зберегти для онуків.
5. Тема для розмови: як музеї зберігають давні речі й навіщо.

##### Набір 3

1. Цього тижня [ім’я] розставляв/розставляла винаходи й скарби в часі на рівнях [від]–[до].
2. Запитайте: «Розкажи про завдання з гри: [завдання 1]»
3. Запитайте: «Що з’явилося раніше, а що пізніше?»
4. Зробіть разом: сходіть у краєзнавчий музей і знайдіть найстарішу річ.
5. Тема для розмови: як ремесла — вишивка, гончарство, ковальство — передавалися з покоління в покоління.

##### Набір 4

1. [ім’я] уже знає чимало винаходів країни: у грі були завдання на кшталт [завдання 1]
2. Запитайте: «Хто, як думаєш, став би винахідником у нашій родині?»
3. Запитайте: «Що потрібно, щоб придумати щось нове?»
4. Зробіть разом: спробуйте разом зробити щось руками — вишити, зліпити горнятко, вирізати витинанку.
5. Тема для розмови: які винаходи нашої країни використовують в усьому світі.

##### Набір 5

1. На рівнях [від]–[до] [ім’я] дізнавався/дізнавалася про винахідливість своєї країни.
2. Запитайте: «Що було найцікавіше у «Видатних винаходах країни» цього тижня?»
3. Запитайте: «Який винахід ти хотів би/хотіла б показати друзям?»
4. Зробіть разом: розпитайте старших у родині про речі, якими вони користувалися в дитинстві.
5. Тема для розмови: чим можна пишатися у своїй країні.

#### Завдання кожного блоку (uk)

| Рівні | Завдання 1 | Завдання 2 |
|---|---|---|
| 1–5 | «Хто винайшов кіноапарат?» | «Що створив Йосип Тимченко?» |
| 6–10 | «У яку скриньку покласти картку «Перший «Кобзар»»?» | «На що вказує ця підказка: «Мозаїка Богородиці Оранти»?» |
| 11–15 | «На що вказує ця підказка: «Два крила одне над одним»?» | «У яку скриньку покласти картку «Київське метро»?» |
| 16–20 | «Склади фігурний пазл найбільшого у світі транспортного літака, збудованого в Києві» | «На що вказує ця підказка: «Давні фрески на стінах»?» |
| 21–25 | «На що вказує ця підказка: «Дзвоник вагона»?» | «Що створив Федір Піроцький?» |
| 26–30 | «На що вказує ця підказка: «Скляна трубка»?» | «На що вказує ця підказка: «Міст через Дніпро»?» |
| 31–35 | «У яку скриньку покласти картку «Київський торт»?» | «З якого століття картка «Гасова лампа Лукасевича»?» |
| 36–40 | «На що вказує ця підказка: «Нічна операція в лікарні»?» | «У яку скриньку покласти картку «Хотинська фортеця»?» |
| 41–45 | «Про що ця підказка: «У 1853 році вона освітила нічну операцію в лікарні.»» | «Що з цього пов’язане з цим: помічник у письмі від українських програмістів?» |
| 46–50 | «Що з цього пов’язане з карткою «Гасова лампа Лукасевича»?» | «На що вказує ця підказка: «Тисячі радіоламп»?» |
| 51–55 | «Про що ця підказка: «Ця обчислювальна машина займала цілу кімнату.»» | «Про що ця підказка: «Цю ракету сконструював уродженець Житомира.»» |
| 56–60 | «Що з цього пов’язане з карткою «МЕСМ — перший комп’ютер під Києвом»?» | «У яку скриньку покласти картку «Києво-Могилянська академія»?» |
| 61–65 | «Три з цих підказок — про «МЕСМ — перший комп’ютер під Києвом». Яка — про щось інше?» | «Що створив В'ячеслав Петров?» |
| 66–70 | «На що вказує ця підказка: «Величезний вантажний відсік»?» | «У яку скриньку покласти картку «Харківський університет»?» |
| 71–75 | «З якого століття картка «Зварювання в космосі»?» | «З якого століття картка «Літак «Руслан»»?» |
| 76–80 | «Про що ця підказка: «Цей заповідник оберігає справжній український степ.»» | «На що вказує ця підказка: «Чотири двигуни»?» |
| 81–85 | «Про що ця підказка: «Його ніс піднімається, щоб завантажити величезні речі.»» | «Про що ця підказка: «Ця брама вела в Київ ще за часів Київської Русі.»» |
| 86–88 | «На що вказує ця підказка: «Університет на площі Свободи»?» | «Про що ця підказка: «У ньому соти тримаються на рамках, які можна вийняти.»» |


## 📄 docs/games/talk/history-inventions.md

### Видатні Винаходи Світу — розмова з дитиною

Гра `history:inventions`; рівнів — 143, блоків по 5 — 29. Джерело: `game/src/games/history/talk.ts`.

#### Набори речень

##### Набір 1

1. На рівнях [від]–[до] [ім’я] знайомився/знайомилася з винаходами світу, наприклад: [завдання 1]
2. Запитайте: «Який винахід тобі здається найкориснішим?»
3. Запитайте: «Як люди жили до того, як з’явилася ця річ?»
4. Зробіть разом: знайдіть удома три винаходи й поміркуйте, хто й навіщо їх придумав.
5. Тема для розмови: як із простої ідеї виростає винахід.

##### Набір 2

1. [ім’я] поєднував/поєднувала винаходи з винахідниками, серед завдань було: [завдання 2]
2. Запитайте: «Що б ти винайшов/винайшла, щоб полегшити життя вдома?»
3. Запитайте: «Який винахід допомагає нам щодня?»
4. Зробіть разом: намалюйте свій винахід і поясніть, як він працює.
5. Тема для розмови: як телефон за сто років перетворився з дротового на кишеньковий.

##### Набір 3

1. Цього тижня [ім’я] вивчав/вивчала винаходи на рівнях [від]–[до].
2. Запитайте: «Розкажи про завдання з гри: [завдання 1]»
3. Запитайте: «Який винахід ти хотів би/хотіла б побачити наживо?»
4. Зробіть разом: змайструйте з коробок і клею простий «винахід» — підставку, машинку чи дзвіночок.
5. Тема для розмови: чому винахідники часто помиляються, перш ніж у них вийде.

##### Набір 4

1. [ім’я] уже знає багато винаходів: у грі були завдання на кшталт [завдання 1]
2. Запитайте: «Що було раніше: колесо чи літак?»
3. Запитайте: «Як винаходи змінили дорогу до школи чи садочка?»
4. Зробіть разом: сходіть у музей науки й техніки або розберіть старий механізм (з дорослими).
5. Тема для розмови: які винаходи допомагають лікарям.

##### Набір 5

1. На рівнях [від]–[до] [ім’я] дізнавався/дізнавалася, як з’явилися звичні речі.
2. Запитайте: «Що було найцікавіше у «Видатних винаходах світу» цього тижня?»
3. Запитайте: «Без якого винаходу тобі було б найважче?»
4. Зробіть разом: проведіть «день без одного винаходу» — наприклад, вечір без телевізора, з настільною грою.
5. Тема для розмови: як змінюється світ, коли з’являється щось нове.

#### Завдання кожного блоку (uk)

| Рівні | Завдання 1 | Завдання 2 |
|---|---|---|
| 1–5 | «Хто винайшов радіо?» | «Що з цього пов’язане з цим: майстри окулярів із Нідерландів?» |
| 6–10 | «У яку скриньку покласти картку «Повітряна куля»?» | «Хто винайшов паровоз?» |
| 11–15 | «Хто відкрив пеніцилін — ліки, що перемагають мікробів?» | «Що створив Тім Бернерс-Лі?» |
| 16–20 | «Хто придумав вебсторінки в інтернеті?» | «Про що ця підказка: «Він круглий і допомагає возам котитися.»» |
| 21–25 | «Що створив Галілео Галілей?» | «Що з цього пов’язане з карткою «Колесо»?» |
| 26–30 | «Хто винайшов гелікоптер?» | «Хто першим спрямував телескоп на зорі?» |
| 31–35 | «У яку скриньку покласти картку «Парова машина»?» | «Що з цього пов’язане з карткою «Друкарський верстат»?» |
| 36–40 | «Три з цих підказок — про «Друкарський верстат». Яка — про щось інше?» | «Хто відкрив вітаміни й придумав для них назву?» |
| 41–45 | «На що вказує ця підказка: «Багато однакових книжок»?» | «Що з цього пов’язане з цим: Роберт Фултон?» |
| 46–50 | «На що вказує ця підказка: «Крила»?» | «Що створили Ігнатій Лукасевич і Ян Зег?» |
| 51–55 | «Хто винайшов металошукач?» | «У яку скриньку покласти картку «Кулькова ручка»?» |
| 56–60 | «На що вказує ця підказка: «Дзвінок»?» | «У яку скриньку покласти картку «Акведук»?» |
| 61–65 | «Про що ця підказка: «Едісон зробив таку, що світила багато годин.»» | «У яку скриньку покласти картку «Стетоскоп»?» |
| 66–70 | «Що з цього пов’язане з цим: Джеймс Блайт, Шотландія?» | «Хто винайшов кіноапарат?» |
| 71–75 | «Що з цього пов’язане з цим: майстерня Крістіансенів, Данія?» | «Про що ця підказка: «Цей прилад вимірює, наскільки тепло або холодно.»» |
| 76–80 | «Що з цього пов’язане з карткою «Повітряна куля»?» | «У яку скриньку покласти картку «Колізей»?» |
| 81–85 | «На що вказує ця підказка: «Антена»?» | «Що створив Рудольф Вайгль?» |
| 86–90 | «З якого століття картка «Радіо»?» | «У яку скриньку покласти картку «Абетка Брайля»?» |
| 91–95 | «На що вказує ця підказка: «Два колеса одне за одним»?» | «Хто придумав мову есперанто, щоб люди з різних країн розуміли одне одного?» |
| 96–100 | «Про що ця підказка: «Цей винахід допомагає повільно спуститися з висоти.»» | «На що вказує ця підказка: «Довгий басейн-дзеркало»?» |
| 101–105 | «Що створив Іван Пулюй?» | «З якого століття картка «Пилосос»?» |
| 106–110 | «У яку скриньку покласти картку «Собор Паризької Богоматері»?» | «На що вказує ця підказка: «Крапки й тире»?» |
| 111–115 | «Про що ця підказка: «Цей винахід передавав повідомлення проводами крапками й тире.»» | «Що з цього пов’язане з цим: Віліс Керрієр, США?» |
| 116–120 | «З якого століття картка «Трактор»?» | «У яку скриньку покласти картку «Хмарочос Бурдж-Халіфа»?» |
| 121–125 | «На що вказує ця підказка: «Кабіна, що їде вгору»?» | «На що вказує ця підказка: «Собака після прогулянки»?» |
| 126–130 | «На що вказує ця підказка: «Металева бляшанка»?» | «З якого століття картка «Інтернет»?» |
| 131–135 | «На що вказує ця підказка: «Чорні й білі клавіші»?» | «На що вказує ця підказка: «Чашка з мікробами»?» |
| 136–140 | «З якого століття картка «Пеніцилін»?» | «Що з цього пов’язане з карткою «Кубики LEGO»?» |
| 141–143 | «На що вказує ця підказка: «Зелена цвіль»?» | «Що з цього пов’язане з карткою «Телебачення»?» |


## 📄 docs/games/talk/history-world_figures.md

### Видатні Постаті Світу — розмова з дитиною

Гра `history:world_figures`; рівнів — 196, блоків по 5 — 40. Джерело: `game/src/games/history/talk.ts`.

#### Набори речень

##### Набір 1

1. На рівнях [від]–[до] [ім’я] знайомився/знайомилася з видатними людьми світу, наприклад: [завдання 1]
2. Запитайте: «Про кого з видатних людей тобі хочеться дізнатися більше?»
3. Запитайте: «Що робить людину видатною?»
4. Зробіть разом: знайдіть разом коротку історію про одну з постатей тижня й прочитайте її вголос.
5. Тема для розмови: як учені, митці й мандрівники змінили світ, у якому ми живемо.

##### Набір 2

1. [ім’я] вивчав/вивчала, хто що відкрив і створив, серед завдань було: [завдання 2]
2. Запитайте: «Ким ти хотів би/хотіла б стати — ученим, художником чи мандрівником?»
3. Запитайте: «Чи всім видатним людям одразу все вдавалося?»
4. Зробіть разом: намалюйте портрет улюбленої постаті й підпишіть, чим вона відома.
5. Тема для розмови: як наполегливість допомагає досягти мети.

##### Набір 3

1. Цього тижня [ім’я] дізнавався/дізнавалася про видатних людей на рівнях [від]–[до].
2. Запитайте: «Розкажи про завдання з гри: [завдання 1]»
3. Запитайте: «Що спільного в усіх видатних людей, про яких ти дізнався/дізналася?»
4. Зробіть разом: знайдіть на карті країну, де жила одна з постатей тижня.
5. Тема для розмови: які видатні люди жили в нашій країні.

##### Набір 4

1. [ім’я] уже знає чимало видатних постатей: у грі були завдання на кшталт [завдання 1]
2. Запитайте: «Що б ти запитав/запитала у цієї людини, якби зустрів/зустріла її?»
3. Запитайте: «Яке відкриття здається тобі найважливішим?»
4. Зробіть разом: проведіть маленький дослід чи намалюйте картину в стилі одного з митців.
5. Тема для розмови: як змінився б світ без одного великого відкриття.

##### Набір 5

1. На рівнях [від]–[до] [ім’я] поєднував/поєднувала людей з їхніми справами й речами.
2. Запитайте: «Що було найцікавіше у «Видатних постатях світу» цього тижня?»
3. Запитайте: «Чим би ти хотів/хотіла, щоб тебе пам’ятали?»
4. Зробіть разом: пограйте в «Хто я?» — загадуйте видатних людей і вгадуйте за підказками.
5. Тема для розмови: як жінки й чоловіки з різних країн разом рухали науку вперед.

#### Завдання кожного блоку (uk)

| Рівні | Завдання 1 | Завдання 2 |
|---|---|---|
| 1–5 | «Склади фігурний портрет видатного художника й винахідника доби Відродження» | «Чим прославився Ісаак Ньютон?» |
| 6–10 | «У яку скриньку покласти картку «Сократ»?» | «У якому столітті народилася постать «Леонардо да Вінчі»?» |
| 11–15 | «Що з цього належить постаті «Людвіг ван Бетховен»?» | «У яку скриньку покласти картку «Йоганн Гутенберг»?» |
| 16–20 | «Три з цих речей належать постаті «Леонардо да Вінчі». Яка — від когось іншого?» | «Три з цих речей належать постаті «Галілео Галілей». Яка — від когось іншого?» |
| 21–25 | «Чия це річ: «Дзеркальний телескоп»?» | «Чия це річ: «Записи дзеркальним письмом»?» |
| 26–30 | «Чия це річ: «Каравела «Санта-Марія»»?» | «Чия це річ: «Білий скафандр»?» |
| 31–35 | «Про кого це: подорожі Тихим океаном і карти нових земель?» | «У яку скриньку покласти картку «Джеймс Кук»?» |
| 36–40 | «Чия це річ: «Ноти опери «Чарівна флейта»»?» | «У яку скриньку покласти картку «Васко да Гама»?» |
| 41–45 | «Про кого ця підказка: «Він переплив Атлантичний океан і доплив до Америки.»» | «Чим прославилася Клеопатра?» |
| 46–50 | «Що з цього належить постаті «Христофор Колумб»?» | «Про кого ця підказка: «Цей французький учений вивчав крихітні мікроби.»» |
| 51–55 | «Про кого ця підказка: «Цей правитель жив у Стародавньому Римі понад дві тисячі років тому.»» | «Про кого це: картина «Народження Венери»?» |
| 56–60 | «Чим прославилися брати Райт?» | «Що з цього належить постаті «Клеопатра»?» |
| 61–65 | «Три з цих речей належать постаті «Клеопатра». Яка — від когось іншого?» | «У яку скриньку покласти картку «Данте Аліг’єрі»?» |
| 66–70 | «Про кого ця підказка: «Цей президент США був дуже високим і любив читати.»» | «Що з цього належить постаті «Вільям Шекспір»?» |
| 71–75 | «Про кого це: картина «Меніни»?» | «Чия це річ: «Ваза із соняшниками»?» |
| 76–80 | «У яку скриньку покласти картку «Йозеф Гайдн»?» | «Про кого це: понад сто симфоній?» |
| 81–85 | «Чим прославився Чарлі Чаплін?» | «У якому столітті народилася постать «Брати Райт»?» |
| 86–90 | «Про кого ця підказка: «Він вивчав черепах і птахів Галапагоських островів.»» | «У яку скриньку покласти картку «Едмунд Гілларі»?» |
| 91–95 | «Що з цього належить постаті «Марія Склодовська-Кюрі»?» | «У яку скриньку покласти картку «Джеймс Клерк Максвелл»?» |
| 96–100 | «У яку скриньку покласти картку «Йоганн Кеплер»?» | «Про кого це: премії за найкращі відкриття?» |
| 101–105 | «У яку скриньку покласти картку «Льюїс Керролл»?» | «Що з цього належить постаті «Нікола Тесла»?» |
| 106–110 | «Про кого ця підказка: «Він заснував місто Александрію в Єгипті.»» | «Чия це річ: «Магніт і дріт»?» |
| 111–115 | «Чия це річ: «Лампочка, що довго світить»?» | «У яку скриньку покласти картку «Александр фон Гумбольдт»?» |
| 116–120 | «У якому столітті народилася постать «Томас Едісон»?» | «Чия це річ: «Яблуко Білосніжки»?» |
| 121–125 | «У яку скриньку покласти картку «Ашока»?» | «Чия це річ: «Фонограф, що записує звук»?» |
| 126–130 | «Про кого ця підказка: «Він створив лампочку, яка світила багато годин.»» | «Чия це річ: «Читання пальцями»?» |
| 131–135 | «Про кого це: картина «Дівчина з перловою сережкою»?» | «Чим прославилася Леся Українка?» |
| 136–140 | «У якому столітті народилася постать «Флоренс Найтінгейл»?» | «У яку скриньку покласти картку «Королева Єлизавета I»?» |
| 141–145 | «Про кого це: перша далека поїздка автомобілем?» | «Про кого це: президент, що об’єднав Південну Африку?» |
| 146–150 | «У яку скриньку покласти картку «Тенцинг Норгей»?» | «Про кого ця підказка: «Цей авіаконструктор народився в Києві.»» |
| 151–155 | «У яку скриньку покласти картку «Гертруда Едерле»?» | «У якому столітті народилася постать «Ігор Сікорський»?» |
| 156–160 | «Про кого ця підказка: «Ця українська поетеса почала писати вірші ще дівчинкою.»» | «У яку скриньку покласти картку «Анрі Матісс»?» |
| 161–165 | «Хто став першим поляком у космосі?» | «Чим прославився Мирослав Гермашевський?» |
| 166–170 | «У яку скриньку покласти картку «Франц Шуберт»?» | «Чим прославилася Віслава Шимборська?» |
| 171–175 | «Хто писав книжки про космос і роботів?» | «Про кого ця підказка: «Цей грецький математик жив в Александрії.»» |
| 176–180 | «Про кого ця підказка: «Цей італійський фізик жив біля озера Комо.»» | «У яку скриньку покласти картку «Віктор Гюго»?» |
| 181–185 | «Про кого це: поп-арт і банки супу на картинах?» | «Про кого це: найшвидше самотнє плавання навколо світу, 2005?» |
| 186–190 | «Чия це річ: «Чарівна каблучка»?» | «Чим прославилася Марія Примаченко?» |
| 191–195 | «Чия це річ: «Поліно, що вміє говорити»?» | «Чия це річ: «Храм біля скель»?» |
| 196–196 | «Чия це річ: «Аналітична машина Беббіджа»?» | «Чия це річ: «Колона з чотирма левами»?» |


## 📄 docs/games/talk/language-alphabet.md

### Абетка — розмова з дитиною

Гра `language:alphabet`; рівнів — 62, блоків по 5 — 13. Джерело: `game/src/games/language/talk.ts`.

#### Набори речень

##### Набір 1

1. На рівнях [від]–[до] [ім’я] ставив/ставила літери української абетки на їхні місця.
2. Запитайте: «Яка літера стоїть після твоєї першої літери імені?»
3. Запитайте: «Які літери тобі найлегше запам’ятати, а які — найважче?»
4. Зробіть разом: заспівайте разом пісеньку-абетку українською мовою.
5. Тема для розмови: навіщо потрібен порядок літер — словники, списки, телефонна книжка.

##### Набір 2

1. [ім’я] вчився/вчилася порядку літер української абетки.
2. Запитайте: «Яка літера в абетці перша, а яка остання?»
3. Запитайте: «Які слова починаються на твою улюблену літеру?»
4. Зробіть разом: розкладіть магнітні літери чи картки по порядку на холодильнику.
5. Тема для розмови: чим абетки різних мов схожі, а чим відрізняються.

##### Набір 3

1. Цього тижня [ім’я] шукав/шукала місце кожної літери української абетки на рівнях [від]–[до].
2. Запитайте: «Як ти знаходиш, яка літера пропущена?»
3. Запитайте: «Скільки літер в абетці, як думаєш?»
4. Зробіть разом: на прогулянці шукайте літери на вивісках і називайте їх по черзі.
5. Тема для розмови: як давно люди придумали літери й чим писали раніше.

##### Набір 4

1. [ім’я] уже впевнено знає української абетку: літери стають на свої місця.
2. Запитайте: «Можеш назвати абетку від кінця до початку?»
3. Запитайте: «Які літери схожі одна на одну?»
4. Зробіть разом: пограйте в «пропущену літеру» — ви кажете три літери з пропуском, дитина називає пропущену.
5. Тема для розмови: як пишуть своє ім’я різними мовами.

##### Набір 5

1. На рівнях [від]–[до] [ім’я] тренувався/тренувалася швидко знаходити літери української абетки.
2. Запитайте: «Що було найцікавіше в «Абетці» цього тижня?»
3. Запитайте: «Яку літеру ти хотів би/хотіла б намалювати найкрасивіше?»
4. Зробіть разом: виліпіть чи викладіть із ґудзиків першу літеру імені кожного в родині.
5. Тема для розмови: чому в абетці саме такий порядок, а не інший.


## 📄 docs/games/talk/language-bubbles.md

### Лопни Бульбашку — розмова з дитиною

Гра `language:bubbles`; рівнів — 62, блоків по 5 — 13. Джерело: `game/src/games/language/talk.ts`.

#### Набори речень

##### Набір 1

1. На рівнях [від]–[до] [ім’я] лопав/лопала бульбашки з літерами й складав/складала українські слова зі складів і літер.
2. Запитайте: «Яке слово ти склав/склала першим?»
3. Запитайте: «Із яких складів складається твоє ім’я?»
4. Зробіть разом: поплескайте в долоні на кожен склад імен усіх членів родини.
5. Тема для розмови: що таке склад і чому слова «стрибають» складами.

##### Набір 2

1. [ім’я] збирав/збирала літери й склади в слова.
2. Запитайте: «Яке найдовше слово ти знаєш?»
3. Запитайте: «Що буде, якщо в слові поміняти склади місцями?»
4. Зробіть разом: напишіть склади на папірцях і складайте з них смішні слова.
5. Тема для розмови: як діти вчаться читати — від літер до складів і слів.

##### Набір 3

1. Цього тижня [ім’я] вправлявся/вправлялася з літерами української мови на рівнях [від]–[до].
2. Запитайте: «Яке слово з гри ти склав/склала найшвидше?»
3. Запитайте: «Які літери найчастіше трапляються в словах?»
4. Зробіть разом: надуйте повітряну кульку, напишіть на ній літеру й назвіть слова на неї.
5. Тема для розмови: які слова звучать смішно, а які — лагідно.

##### Набір 4

1. [ім’я] уже складає українські слова з літер і складів.
2. Запитайте: «Можеш розібрати слово «молоко» на склади?»
3. Запитайте: «Яке слово з гри тобі сподобалося найбільше?»
4. Зробіть разом: пограйте в «слово по складах» — ви кажете склад, дитина добирає наступний.
5. Тема для розмови: які слова прийшли в нашу мову з інших мов.

##### Набір 5

1. На рівнях [від]–[до] [ім’я] тренував/тренувала увагу й знання літер.
2. Запитайте: «Що було найцікавіше в «Лопни бульбашку» цього тижня?»
3. Запитайте: «Яку літеру ти ловив/ловила найшвидше?»
4. Зробіть разом: під час купання пускайте мильні бульбашки й називайте на кожну слово.
5. Тема для розмови: які звуки ми чуємо в слові й скільки їх.


## 📄 docs/games/talk/language-chain.md

### Ланцюжок Слів — розмова з дитиною

Гра `language:chain`; рівнів — 62, блоків по 5 — 13. Джерело: `game/src/games/language/talk.ts`.

#### Набори речень

##### Набір 1

1. На рівнях [від]–[до] [ім’я] поєднував/поєднувала українські слова з їхніми першими літерами й закінченнями.
2. Запитайте: «На яку літеру починається твоє ім’я? А моє?»
3. Запитайте: «Яке слово з гри тобі запам’яталося?»
4. Зробіть разом: пограйте в «ланцюжок слів» — кожне нове слово починається на останню літеру попереднього.
5. Тема для розмови: які слова починаються однаково, а значать різне.

##### Набір 2

1. [ім’я] будував/будувала ланцюжки української мови.
2. Запитайте: «Скільки слів на літеру «М» ти можеш назвати?»
3. Запитайте: «Як ти здогадуєшся, яке закінчення підходить слову?»
4. Зробіть разом: у дорозі називайте по черзі слова на одну літеру — хто більше пригадає.
5. Тема для розмови: як слова «дружать» — мама, мамин, мамуся.

##### Набір 3

1. Цього тижня [ім’я] тренувався/тренувалася на рівнях [від]–[до]: перша літера, кінець слова, ціле слово.
2. Запитайте: «Яке слово найважче було скласти?»
3. Запитайте: «Що спільного в словах «кіт», «кит» і «кут»?»
4. Зробіть разом: розріжте картки зі словами навпіл і складіть їх знову.
5. Тема для розмови: як одна літера змінює слово й його значення.

##### Набір 4

1. [ім’я] уже вільніше почувався/почувалася, складаючи українські слова в ланцюжки.
2. Запитайте: «Яке слово ти хотів би/хотіла б вивчити наступним?»
3. Запитайте: «На яку літеру найбільше слів, як думаєш?»
4. Зробіть разом: на кухні назвіть усе, що починається на одну літеру: каструля, капуста, кава…
5. Тема для розмови: що таке рима й чим вона відрізняється від ланцюжка.

##### Набір 5

1. На рівнях [від]–[до] [ім’я] вчився/вчилася бачити, як побудоване слово.
2. Запитайте: «Що було найцікавіше в «Ланцюжку слів» цього тижня?»
3. Запитайте: «Можеш придумати слово, яке я не знаю?»
4. Зробіть разом: складіть разом ланцюжок із десяти слів і запишіть його.
5. Тема для розмови: які слова ми щодня кажемо найчастіше.


## 📄 docs/games/talk/language-en_alphabet.md

### Alphabet — розмова з дитиною

Гра `language:en_alphabet`; рівнів — 62, блоків по 5 — 13. Джерело: `game/src/games/language/talk.ts`.

#### Набори речень

##### Набір 1

1. На рівнях [від]–[до] [ім’я] ставив/ставила літери англійської абетки на їхні місця.
2. Запитайте: «Яка літера стоїть після твоєї першої літери імені?»
3. Запитайте: «Які літери тобі найлегше запам’ятати, а які — найважче?»
4. Зробіть разом: заспівайте разом пісеньку-абетку англійською мовою.
5. Тема для розмови: навіщо потрібен порядок літер — словники, списки, телефонна книжка.

##### Набір 2

1. [ім’я] вчився/вчилася порядку літер англійської абетки.
2. Запитайте: «Яка літера в абетці перша, а яка остання?»
3. Запитайте: «Які слова починаються на твою улюблену літеру?»
4. Зробіть разом: розкладіть магнітні літери чи картки по порядку на холодильнику.
5. Тема для розмови: чим абетки різних мов схожі, а чим відрізняються.

##### Набір 3

1. Цього тижня [ім’я] шукав/шукала місце кожної літери англійської абетки на рівнях [від]–[до].
2. Запитайте: «Як ти знаходиш, яка літера пропущена?»
3. Запитайте: «Скільки літер в абетці, як думаєш?»
4. Зробіть разом: на прогулянці шукайте літери на вивісках і називайте їх по черзі.
5. Тема для розмови: як давно люди придумали літери й чим писали раніше.

##### Набір 4

1. [ім’я] уже впевнено знає англійської абетку: літери стають на свої місця.
2. Запитайте: «Можеш назвати абетку від кінця до початку?»
3. Запитайте: «Які літери схожі одна на одну?»
4. Зробіть разом: пограйте в «пропущену літеру» — ви кажете три літери з пропуском, дитина називає пропущену.
5. Тема для розмови: як пишуть своє ім’я різними мовами.

##### Набір 5

1. На рівнях [від]–[до] [ім’я] тренувався/тренувалася швидко знаходити літери англійської абетки.
2. Запитайте: «Що було найцікавіше в «Абетці» цього тижня?»
3. Запитайте: «Яку літеру ти хотів би/хотіла б намалювати найкрасивіше?»
4. Зробіть разом: виліпіть чи викладіть із ґудзиків першу літеру імені кожного в родині.
5. Тема для розмови: чому в абетці саме такий порядок, а не інший.


## 📄 docs/games/talk/language-en_bubbles.md

### Bubble Pop — розмова з дитиною

Гра `language:en_bubbles`; рівнів — 62, блоків по 5 — 13. Джерело: `game/src/games/language/talk.ts`.

#### Набори речень

##### Набір 1

1. На рівнях [від]–[до] [ім’я] лопав/лопала бульбашки з літерами й складав/складала англійські слова зі складів і літер.
2. Запитайте: «Яке слово ти склав/склала першим?»
3. Запитайте: «Із яких складів складається твоє ім’я?»
4. Зробіть разом: поплескайте в долоні на кожен склад імен усіх членів родини.
5. Тема для розмови: що таке склад і чому слова «стрибають» складами.

##### Набір 2

1. [ім’я] збирав/збирала літери й склади в слова.
2. Запитайте: «Яке найдовше слово ти знаєш?»
3. Запитайте: «Що буде, якщо в слові поміняти склади місцями?»
4. Зробіть разом: напишіть склади на папірцях і складайте з них смішні слова.
5. Тема для розмови: як діти вчаться читати — від літер до складів і слів.

##### Набір 3

1. Цього тижня [ім’я] вправлявся/вправлялася з літерами англійської мови на рівнях [від]–[до].
2. Запитайте: «Яке слово з гри ти склав/склала найшвидше?»
3. Запитайте: «Які літери найчастіше трапляються в словах?»
4. Зробіть разом: надуйте повітряну кульку, напишіть на ній літеру й назвіть слова на неї.
5. Тема для розмови: які слова звучать смішно, а які — лагідно.

##### Набір 4

1. [ім’я] уже складає англійські слова з літер і складів.
2. Запитайте: «Можеш розібрати слово «молоко» на склади?»
3. Запитайте: «Яке слово з гри тобі сподобалося найбільше?»
4. Зробіть разом: пограйте в «слово по складах» — ви кажете склад, дитина добирає наступний.
5. Тема для розмови: які слова прийшли в нашу мову з інших мов.

##### Набір 5

1. На рівнях [від]–[до] [ім’я] тренував/тренувала увагу й знання літер.
2. Запитайте: «Що було найцікавіше в «Лопни бульбашку» цього тижня?»
3. Запитайте: «Яку літеру ти ловив/ловила найшвидше?»
4. Зробіть разом: під час купання пускайте мильні бульбашки й називайте на кожну слово.
5. Тема для розмови: які звуки ми чуємо в слові й скільки їх.


## 📄 docs/games/talk/language-en_chain.md

### Word Chain — розмова з дитиною

Гра `language:en_chain`; рівнів — 62, блоків по 5 — 13. Джерело: `game/src/games/language/talk.ts`.

#### Набори речень

##### Набір 1

1. На рівнях [від]–[до] [ім’я] поєднував/поєднувала англійські слова з їхніми першими літерами й закінченнями.
2. Запитайте: «На яку літеру починається твоє ім’я? А моє?»
3. Запитайте: «Яке слово з гри тобі запам’яталося?»
4. Зробіть разом: пограйте в «ланцюжок слів» — кожне нове слово починається на останню літеру попереднього.
5. Тема для розмови: які слова починаються однаково, а значать різне.

##### Набір 2

1. [ім’я] будував/будувала ланцюжки англійської мови.
2. Запитайте: «Скільки слів на літеру «М» ти можеш назвати?»
3. Запитайте: «Як ти здогадуєшся, яке закінчення підходить слову?»
4. Зробіть разом: у дорозі називайте по черзі слова на одну літеру — хто більше пригадає.
5. Тема для розмови: як слова «дружать» — мама, мамин, мамуся.

##### Набір 3

1. Цього тижня [ім’я] тренувався/тренувалася на рівнях [від]–[до]: перша літера, кінець слова, ціле слово.
2. Запитайте: «Яке слово найважче було скласти?»
3. Запитайте: «Що спільного в словах «кіт», «кит» і «кут»?»
4. Зробіть разом: розріжте картки зі словами навпіл і складіть їх знову.
5. Тема для розмови: як одна літера змінює слово й його значення.

##### Набір 4

1. [ім’я] уже вільніше почувався/почувалася, складаючи англійські слова в ланцюжки.
2. Запитайте: «Яке слово ти хотів би/хотіла б вивчити наступним?»
3. Запитайте: «На яку літеру найбільше слів, як думаєш?»
4. Зробіть разом: на кухні назвіть усе, що починається на одну літеру: каструля, капуста, кава…
5. Тема для розмови: що таке рима й чим вона відрізняється від ланцюжка.

##### Набір 5

1. На рівнях [від]–[до] [ім’я] вчився/вчилася бачити, як побудоване слово.
2. Запитайте: «Що було найцікавіше в «Ланцюжку слів» цього тижня?»
3. Запитайте: «Можеш придумати слово, яке я не знаю?»
4. Зробіть разом: складіть разом ланцюжок із десяти слів і запишіть його.
5. Тема для розмови: які слова ми щодня кажемо найчастіше.


## 📄 docs/games/talk/language-en_rhymes.md

### Rhyme Matcher — розмова з дитиною

Гра `language:en_rhymes`; рівнів — 62, блоків по 5 — 13. Джерело: `game/src/games/language/talk.ts`.

#### Набори речень

##### Набір 1

1. На рівнях [від]–[до] [ім’я] шукав/шукала пари англійські слів, які римуються.
2. Запитайте: «Яка рима до слова «кіт»? А до слова «мак»?»
3. Запитайте: «Як ти чуєш, що слова римуються?»
4. Зробіть разом: прочитайте разом улюблений віршик і знайдіть у ньому всі рими.
5. Тема для розмови: навіщо в піснях і віршах рими — їх легше запам’ятати.

##### Набір 2

1. [ім’я] вчився/вчилася чути, як звучать кінці слів англійської мови.
2. Запитайте: «Можеш придумати риму до свого імені?»
3. Запитайте: «Яка рима з гри була найсмішніша?»
4. Зробіть разом: складіть разом короткий віршик про вашого кота, собаку чи улюблену іграшку.
5. Тема для розмови: хто такі поети й як вони пишуть вірші.

##### Набір 3

1. Цього тижня [ім’я] римував/римувала слова на рівнях [від]–[до].
2. Запитайте: «Скільки рим до слова «сир» ти можеш назвати?»
3. Запитайте: «Чи римуються «дім» і «дом»? А «лис» і «ліс»?»
4. Зробіть разом: пограйте в «риму-м’ячик» — кидаєте м’яч і кажете слово, дитина ловить і відповідає римою.
5. Тема для розмови: які дитячі пісні й колискові ви пам’ятаєте з дитинства.

##### Набір 4

1. [ім’я] уже добре чує рими: слова складаються в пари.
2. Запитайте: «Що легше: знайти риму чи придумати свою?»
3. Запитайте: «Який віршик ти хотів би/хотіла б вивчити напам’ять?»
4. Зробіть разом: вивчіть разом коротку лічилку й розкажіть її бабусі чи дідусеві.
5. Тема для розмови: як рими допомагають запам’ятовувати правила й лічилки.

##### Набір 5

1. На рівнях [від]–[до] [ім’я] тренував/тренувала слух на звучання слів.
2. Запитайте: «Що було найцікавіше в «Шукачі рим» цього тижня?»
3. Запитайте: «Яке слово найважче зарифмувати?»
4. Зробіть разом: перед сном почергово складайте риму до кожного слова, яке скаже інший.
5. Тема для розмови: як звучать рими в піснях, які ви разом слухаєте.


## 📄 docs/games/talk/language-en_sentences.md

### Sentence Builder — розмова з дитиною

Гра `language:en_sentences`; рівнів — 62, блоків по 5 — 13. Джерело: `game/src/games/language/talk.ts`.

#### Набори речень

##### Набір 1

1. На рівнях [від]–[до] [ім’я] складав/складала англійські речення зі слів.
2. Запитайте: «Яке речення з гри тобі запам’яталося?»
3. Запитайте: «Що буде, якщо в реченні переставити слова?»
4. Зробіть разом: напишіть на картках слова й складайте з них речення — смішні й серйозні.
5. Тема для розмови: чому в кінці речення ставлять крапку, знак питання чи знак оклику.

##### Набір 2

1. [ім’я] вчився/вчилася ставити слова англійської мови в правильному порядку.
2. Запитайте: «Можеш скласти речення про те, що ти сьогодні робив/робила?»
3. Запитайте: «З якого слова найчастіше починається речення?»
4. Зробіть разом: увечері розкажіть по черзі одне речення про найкращу мить дня.
5. Тема для розмови: як із речень складається історія чи казка.

##### Набір 3

1. Цього тижня [ім’я] будував/будувала речення на рівнях [від]–[до].
2. Запитайте: «Яке речення було найдовшим?»
3. Запитайте: «Як ти знаєш, яке слово має стояти першим?»
4. Зробіть разом: складіть разом казку — кожен додає по одному реченню.
5. Тема для розмови: чим запитання відрізняється від розповіді.

##### Набір 4

1. [ім’я] уже впевнено складав/складала речення англійською мовою.
2. Запитайте: «Можеш сказати одне й те саме двома різними реченнями?»
3. Запитайте: «Яке слово найважче поставити на місце?»
4. Зробіть разом: напишіть разом листівку чи записку для когось із родини.
5. Тема для розмови: як пишуть листи й чому в них важливі добрі слова.

##### Набір 5

1. На рівнях [від]–[до] [ім’я] тренувався/тренувалася думати цілими реченнями.
2. Запитайте: «Що було найцікавіше в «Будівельнику речень» цього тижня?»
3. Запитайте: «Яке речення ти хотів би/хотіла б сказати другові?»
4. Зробіть разом: опишіть разом картинку з книжки трьома реченнями.
5. Тема для розмови: як говорять казкові персонажі й чому їхні слова запам’ятовуються.


## 📄 docs/games/talk/language-en_wordsearch.md

### Word Search — розмова з дитиною

Гра `language:en_wordsearch`; рівнів — 62, блоків по 5 — 13. Джерело: `game/src/games/language/talk.ts`.

#### Набори речень

##### Набір 1

1. На рівнях [від]–[до] [ім’я] шукав/шукала англійські слова в таблиці з літер.
2. Запитайте: «Яке слово було заховане найхитріше?»
3. Запитайте: «Як ти шукаєш слово: по першій літері чи по всьому рядку?»
4. Зробіть разом: складіть на папері власну табличку з літер і сховайте в ній імена родини.
5. Тема для розмови: як уважність допомагає в навчанні й у житті.

##### Набір 2

1. [ім’я] тренував/тренувала уважність і знання слів англійської мови.
2. Запитайте: «Які слова з гри ти можеш написати сам/сама?»
3. Запитайте: «Чи бувають слова, заховані знизу вгору?»
4. Зробіть разом: у книжці чи газеті шукайте разом задане слово — хто перший знайде.
5. Тема для розмови: як працюють кросворди й головоломки зі словами.

##### Набір 3

1. Цього тижня [ім’я] знаходив/знаходила заховані слова на рівнях [від]–[до].
2. Запитайте: «Яке слово ти знайшов/знайшла першим?»
3. Запитайте: «Що допомагає не пропустити слово?»
4. Зробіть разом: пограйте в «Я бачу слово» — шукайте слова на вивісках і упаковках.
5. Тема для розмови: як детективи шукають підказки — так само уважно, як слова в таблиці.

##### Набір 4

1. [ім’я] уже швидко помічає слова серед літер.
2. Запитайте: «Можеш сховати слово так, щоб його було важко знайти?»
3. Запитайте: «Яке слово з таблиці тобі найбільше сподобалось?»
4. Зробіть разом: розв’яжіть разом дитячий кросворд чи філворд.
5. Тема для розмови: які слова з гри можна побачити вдома.

##### Набір 5

1. На рівнях [від]–[до] [ім’я] вчився/вчилася уважно читати рядки й стовпці.
2. Запитайте: «Що було найцікавіше в «Пошуку слів» цього тижня?»
3. Запитайте: «Скільки слів ти знайшов/знайшла за один раз?»
4. Зробіть разом: викладіть із магнітних літер «таблицю» на холодильнику й сховайте в ній слово.
5. Тема для розмови: чому зручно читати зліва направо й згори вниз.


## 📄 docs/games/talk/language-pl_alphabet.md

### Alfabet — розмова з дитиною

Гра `language:pl_alphabet`; рівнів — 62, блоків по 5 — 13. Джерело: `game/src/games/language/talk.ts`.

#### Набори речень

##### Набір 1

1. На рівнях [від]–[до] [ім’я] ставив/ставила літери польської абетки на їхні місця.
2. Запитайте: «Яка літера стоїть після твоєї першої літери імені?»
3. Запитайте: «Які літери тобі найлегше запам’ятати, а які — найважче?»
4. Зробіть разом: заспівайте разом пісеньку-абетку польською мовою.
5. Тема для розмови: навіщо потрібен порядок літер — словники, списки, телефонна книжка.

##### Набір 2

1. [ім’я] вчився/вчилася порядку літер польської абетки.
2. Запитайте: «Яка літера в абетці перша, а яка остання?»
3. Запитайте: «Які слова починаються на твою улюблену літеру?»
4. Зробіть разом: розкладіть магнітні літери чи картки по порядку на холодильнику.
5. Тема для розмови: чим абетки різних мов схожі, а чим відрізняються.

##### Набір 3

1. Цього тижня [ім’я] шукав/шукала місце кожної літери польської абетки на рівнях [від]–[до].
2. Запитайте: «Як ти знаходиш, яка літера пропущена?»
3. Запитайте: «Скільки літер в абетці, як думаєш?»
4. Зробіть разом: на прогулянці шукайте літери на вивісках і називайте їх по черзі.
5. Тема для розмови: як давно люди придумали літери й чим писали раніше.

##### Набір 4

1. [ім’я] уже впевнено знає польської абетку: літери стають на свої місця.
2. Запитайте: «Можеш назвати абетку від кінця до початку?»
3. Запитайте: «Які літери схожі одна на одну?»
4. Зробіть разом: пограйте в «пропущену літеру» — ви кажете три літери з пропуском, дитина називає пропущену.
5. Тема для розмови: як пишуть своє ім’я різними мовами.

##### Набір 5

1. На рівнях [від]–[до] [ім’я] тренувався/тренувалася швидко знаходити літери польської абетки.
2. Запитайте: «Що було найцікавіше в «Абетці» цього тижня?»
3. Запитайте: «Яку літеру ти хотів би/хотіла б намалювати найкрасивіше?»
4. Зробіть разом: виліпіть чи викладіть із ґудзиків першу літеру імені кожного в родині.
5. Тема для розмови: чому в абетці саме такий порядок, а не інший.


## 📄 docs/games/talk/language-pl_bubbles.md

### Bańki mydlane — розмова з дитиною

Гра `language:pl_bubbles`; рівнів — 62, блоків по 5 — 13. Джерело: `game/src/games/language/talk.ts`.

#### Набори речень

##### Набір 1

1. На рівнях [від]–[до] [ім’я] лопав/лопала бульбашки з літерами й складав/складала польські слова зі складів і літер.
2. Запитайте: «Яке слово ти склав/склала першим?»
3. Запитайте: «Із яких складів складається твоє ім’я?»
4. Зробіть разом: поплескайте в долоні на кожен склад імен усіх членів родини.
5. Тема для розмови: що таке склад і чому слова «стрибають» складами.

##### Набір 2

1. [ім’я] збирав/збирала літери й склади в слова.
2. Запитайте: «Яке найдовше слово ти знаєш?»
3. Запитайте: «Що буде, якщо в слові поміняти склади місцями?»
4. Зробіть разом: напишіть склади на папірцях і складайте з них смішні слова.
5. Тема для розмови: як діти вчаться читати — від літер до складів і слів.

##### Набір 3

1. Цього тижня [ім’я] вправлявся/вправлялася з літерами польської мови на рівнях [від]–[до].
2. Запитайте: «Яке слово з гри ти склав/склала найшвидше?»
3. Запитайте: «Які літери найчастіше трапляються в словах?»
4. Зробіть разом: надуйте повітряну кульку, напишіть на ній літеру й назвіть слова на неї.
5. Тема для розмови: які слова звучать смішно, а які — лагідно.

##### Набір 4

1. [ім’я] уже складає польські слова з літер і складів.
2. Запитайте: «Можеш розібрати слово «молоко» на склади?»
3. Запитайте: «Яке слово з гри тобі сподобалося найбільше?»
4. Зробіть разом: пограйте в «слово по складах» — ви кажете склад, дитина добирає наступний.
5. Тема для розмови: які слова прийшли в нашу мову з інших мов.

##### Набір 5

1. На рівнях [від]–[до] [ім’я] тренував/тренувала увагу й знання літер.
2. Запитайте: «Що було найцікавіше в «Лопни бульбашку» цього тижня?»
3. Запитайте: «Яку літеру ти ловив/ловила найшвидше?»
4. Зробіть разом: під час купання пускайте мильні бульбашки й називайте на кожну слово.
5. Тема для розмови: які звуки ми чуємо в слові й скільки їх.


## 📄 docs/games/talk/language-pl_chain.md

### Łańcuszek słów — розмова з дитиною

Гра `language:pl_chain`; рівнів — 62, блоків по 5 — 13. Джерело: `game/src/games/language/talk.ts`.

#### Набори речень

##### Набір 1

1. На рівнях [від]–[до] [ім’я] поєднував/поєднувала польські слова з їхніми першими літерами й закінченнями.
2. Запитайте: «На яку літеру починається твоє ім’я? А моє?»
3. Запитайте: «Яке слово з гри тобі запам’яталося?»
4. Зробіть разом: пограйте в «ланцюжок слів» — кожне нове слово починається на останню літеру попереднього.
5. Тема для розмови: які слова починаються однаково, а значать різне.

##### Набір 2

1. [ім’я] будував/будувала ланцюжки польської мови.
2. Запитайте: «Скільки слів на літеру «М» ти можеш назвати?»
3. Запитайте: «Як ти здогадуєшся, яке закінчення підходить слову?»
4. Зробіть разом: у дорозі називайте по черзі слова на одну літеру — хто більше пригадає.
5. Тема для розмови: як слова «дружать» — мама, мамин, мамуся.

##### Набір 3

1. Цього тижня [ім’я] тренувався/тренувалася на рівнях [від]–[до]: перша літера, кінець слова, ціле слово.
2. Запитайте: «Яке слово найважче було скласти?»
3. Запитайте: «Що спільного в словах «кіт», «кит» і «кут»?»
4. Зробіть разом: розріжте картки зі словами навпіл і складіть їх знову.
5. Тема для розмови: як одна літера змінює слово й його значення.

##### Набір 4

1. [ім’я] уже вільніше почувався/почувалася, складаючи польські слова в ланцюжки.
2. Запитайте: «Яке слово ти хотів би/хотіла б вивчити наступним?»
3. Запитайте: «На яку літеру найбільше слів, як думаєш?»
4. Зробіть разом: на кухні назвіть усе, що починається на одну літеру: каструля, капуста, кава…
5. Тема для розмови: що таке рима й чим вона відрізняється від ланцюжка.

##### Набір 5

1. На рівнях [від]–[до] [ім’я] вчився/вчилася бачити, як побудоване слово.
2. Запитайте: «Що було найцікавіше в «Ланцюжку слів» цього тижня?»
3. Запитайте: «Можеш придумати слово, яке я не знаю?»
4. Зробіть разом: складіть разом ланцюжок із десяти слів і запишіть його.
5. Тема для розмови: які слова ми щодня кажемо найчастіше.


## 📄 docs/games/talk/language-pl_reading.md

### Czytajek — розмова з дитиною

Гра `language:pl_reading`; рівнів — 172, блоків по 5 — 35. Джерело: `game/src/games/language/talk.ts`.

#### Набори речень

##### Набір 1

1. На рівнях [від]–[до] [ім’я] читав/читала вголос польською мовою — звуки, склади, слова.
2. Запитайте: «Що тобі найбільше подобається читати вголос?»
3. Запитайте: «Які звуки найважче вимовляти?»
4. Зробіть разом: прочитайте разом коротку книжечку — по черзі по рядку.
5. Тема для розмови: навіщо читати вголос і чому це схоже на маленький виступ.

##### Набір 2

1. [ім’я] вчився/вчилася читати польською мовою дедалі впевненіше.
2. Запитайте: «Яке слово ти прочитав/прочитала найкраще?»
3. Запитайте: «Що ти робиш, коли слово довге й незнайоме?»
4. Зробіть разом: читайте разом назви на упаковках у магазині чи вивіски на вулиці.
5. Тема для розмови: які книжки ви любили в дитинстві й про що вони були.

##### Набір 3

1. Цього тижня [ім’я] тренувався/тренувалася читати вголос на рівнях [від]–[до].
2. Запитайте: «Що легше читати: склади чи цілі слова?»
3. Запитайте: «Про що ти хотів би/хотіла б прочитати книжку?»
4. Зробіть разом: запишіть на телефон, як дитина читає, і послухайте разом — з похвалою.
5. Тема для розмови: як працює бібліотека і що там можна знайти.

##### Набір 4

1. [ім’я] уже читає слова й короткі речення: у грі треба було прочитати вголос.
2. Запитайте: «Яку літеру чи звук ти раніше плутав/плутала, а тепер знаєш?»
3. Запитайте: «Кому б ти хотів/хотіла прочитати щось уголос?»
4. Зробіть разом: влаштуйте вечір читання — дитина читає іграшкам чи молодшим.
5. Тема для розмови: як із читання починаються всі інші науки.

##### Набір 5

1. На рівнях [від]–[до] [ім’я] крокував/крокувала від звуків до слів.
2. Запитайте: «Що було найцікавіше в «Читайку» цього тижня?»
3. Запитайте: «Яке слово з гри тобі сподобалось найбільше?»
4. Зробіть разом: сходіть разом до бібліотеки чи книгарні й виберіть книжку на тиждень.
5. Тема для розмови: що таке улюблений герой книжки й чому його люблять.


## 📄 docs/games/talk/language-pl_rhymes.md

### Szukamy rymów — розмова з дитиною

Гра `language:pl_rhymes`; рівнів — 62, блоків по 5 — 13. Джерело: `game/src/games/language/talk.ts`.

#### Набори речень

##### Набір 1

1. На рівнях [від]–[до] [ім’я] шукав/шукала пари польські слів, які римуються.
2. Запитайте: «Яка рима до слова «кіт»? А до слова «мак»?»
3. Запитайте: «Як ти чуєш, що слова римуються?»
4. Зробіть разом: прочитайте разом улюблений віршик і знайдіть у ньому всі рими.
5. Тема для розмови: навіщо в піснях і віршах рими — їх легше запам’ятати.

##### Набір 2

1. [ім’я] вчився/вчилася чути, як звучать кінці слів польської мови.
2. Запитайте: «Можеш придумати риму до свого імені?»
3. Запитайте: «Яка рима з гри була найсмішніша?»
4. Зробіть разом: складіть разом короткий віршик про вашого кота, собаку чи улюблену іграшку.
5. Тема для розмови: хто такі поети й як вони пишуть вірші.

##### Набір 3

1. Цього тижня [ім’я] римував/римувала слова на рівнях [від]–[до].
2. Запитайте: «Скільки рим до слова «сир» ти можеш назвати?»
3. Запитайте: «Чи римуються «дім» і «дом»? А «лис» і «ліс»?»
4. Зробіть разом: пограйте в «риму-м’ячик» — кидаєте м’яч і кажете слово, дитина ловить і відповідає римою.
5. Тема для розмови: які дитячі пісні й колискові ви пам’ятаєте з дитинства.

##### Набір 4

1. [ім’я] уже добре чує рими: слова складаються в пари.
2. Запитайте: «Що легше: знайти риму чи придумати свою?»
3. Запитайте: «Який віршик ти хотів би/хотіла б вивчити напам’ять?»
4. Зробіть разом: вивчіть разом коротку лічилку й розкажіть її бабусі чи дідусеві.
5. Тема для розмови: як рими допомагають запам’ятовувати правила й лічилки.

##### Набір 5

1. На рівнях [від]–[до] [ім’я] тренував/тренувала слух на звучання слів.
2. Запитайте: «Що було найцікавіше в «Шукачі рим» цього тижня?»
3. Запитайте: «Яке слово найважче зарифмувати?»
4. Зробіть разом: перед сном почергово складайте риму до кожного слова, яке скаже інший.
5. Тема для розмови: як звучать рими в піснях, які ви разом слухаєте.


## 📄 docs/games/talk/language-pl_sentences.md

### Budujemy zdania — розмова з дитиною

Гра `language:pl_sentences`; рівнів — 62, блоків по 5 — 13. Джерело: `game/src/games/language/talk.ts`.

#### Набори речень

##### Набір 1

1. На рівнях [від]–[до] [ім’я] складав/складала польські речення зі слів.
2. Запитайте: «Яке речення з гри тобі запам’яталося?»
3. Запитайте: «Що буде, якщо в реченні переставити слова?»
4. Зробіть разом: напишіть на картках слова й складайте з них речення — смішні й серйозні.
5. Тема для розмови: чому в кінці речення ставлять крапку, знак питання чи знак оклику.

##### Набір 2

1. [ім’я] вчився/вчилася ставити слова польської мови в правильному порядку.
2. Запитайте: «Можеш скласти речення про те, що ти сьогодні робив/робила?»
3. Запитайте: «З якого слова найчастіше починається речення?»
4. Зробіть разом: увечері розкажіть по черзі одне речення про найкращу мить дня.
5. Тема для розмови: як із речень складається історія чи казка.

##### Набір 3

1. Цього тижня [ім’я] будував/будувала речення на рівнях [від]–[до].
2. Запитайте: «Яке речення було найдовшим?»
3. Запитайте: «Як ти знаєш, яке слово має стояти першим?»
4. Зробіть разом: складіть разом казку — кожен додає по одному реченню.
5. Тема для розмови: чим запитання відрізняється від розповіді.

##### Набір 4

1. [ім’я] уже впевнено складав/складала речення польською мовою.
2. Запитайте: «Можеш сказати одне й те саме двома різними реченнями?»
3. Запитайте: «Яке слово найважче поставити на місце?»
4. Зробіть разом: напишіть разом листівку чи записку для когось із родини.
5. Тема для розмови: як пишуть листи й чому в них важливі добрі слова.

##### Набір 5

1. На рівнях [від]–[до] [ім’я] тренувався/тренувалася думати цілими реченнями.
2. Запитайте: «Що було найцікавіше в «Будівельнику речень» цього тижня?»
3. Запитайте: «Яке речення ти хотів би/хотіла б сказати другові?»
4. Зробіть разом: опишіть разом картинку з книжки трьома реченнями.
5. Тема для розмови: як говорять казкові персонажі й чому їхні слова запам’ятовуються.


## 📄 docs/games/talk/language-pl_wordsearch.md

### Szukanie słów — розмова з дитиною

Гра `language:pl_wordsearch`; рівнів — 62, блоків по 5 — 13. Джерело: `game/src/games/language/talk.ts`.

#### Набори речень

##### Набір 1

1. На рівнях [від]–[до] [ім’я] шукав/шукала польські слова в таблиці з літер.
2. Запитайте: «Яке слово було заховане найхитріше?»
3. Запитайте: «Як ти шукаєш слово: по першій літері чи по всьому рядку?»
4. Зробіть разом: складіть на папері власну табличку з літер і сховайте в ній імена родини.
5. Тема для розмови: як уважність допомагає в навчанні й у житті.

##### Набір 2

1. [ім’я] тренував/тренувала уважність і знання слів польської мови.
2. Запитайте: «Які слова з гри ти можеш написати сам/сама?»
3. Запитайте: «Чи бувають слова, заховані знизу вгору?»
4. Зробіть разом: у книжці чи газеті шукайте разом задане слово — хто перший знайде.
5. Тема для розмови: як працюють кросворди й головоломки зі словами.

##### Набір 3

1. Цього тижня [ім’я] знаходив/знаходила заховані слова на рівнях [від]–[до].
2. Запитайте: «Яке слово ти знайшов/знайшла першим?»
3. Запитайте: «Що допомагає не пропустити слово?»
4. Зробіть разом: пограйте в «Я бачу слово» — шукайте слова на вивісках і упаковках.
5. Тема для розмови: як детективи шукають підказки — так само уважно, як слова в таблиці.

##### Набір 4

1. [ім’я] уже швидко помічає слова серед літер.
2. Запитайте: «Можеш сховати слово так, щоб його було важко знайти?»
3. Запитайте: «Яке слово з таблиці тобі найбільше сподобалось?»
4. Зробіть разом: розв’яжіть разом дитячий кросворд чи філворд.
5. Тема для розмови: які слова з гри можна побачити вдома.

##### Набір 5

1. На рівнях [від]–[до] [ім’я] вчився/вчилася уважно читати рядки й стовпці.
2. Запитайте: «Що було найцікавіше в «Пошуку слів» цього тижня?»
3. Запитайте: «Скільки слів ти знайшов/знайшла за один раз?»
4. Зробіть разом: викладіть із магнітних літер «таблицю» на холодильнику й сховайте в ній слово.
5. Тема для розмови: чому зручно читати зліва направо й згори вниз.


## 📄 docs/games/talk/language-reading.md

### Читайко — розмова з дитиною

Гра `language:reading`; рівнів — 172, блоків по 5 — 35. Джерело: `game/src/games/language/talk.ts`.

#### Набори речень

##### Набір 1

1. На рівнях [від]–[до] [ім’я] читав/читала вголос українською мовою — звуки, склади, слова.
2. Запитайте: «Що тобі найбільше подобається читати вголос?»
3. Запитайте: «Які звуки найважче вимовляти?»
4. Зробіть разом: прочитайте разом коротку книжечку — по черзі по рядку.
5. Тема для розмови: навіщо читати вголос і чому це схоже на маленький виступ.

##### Набір 2

1. [ім’я] вчився/вчилася читати українською мовою дедалі впевненіше.
2. Запитайте: «Яке слово ти прочитав/прочитала найкраще?»
3. Запитайте: «Що ти робиш, коли слово довге й незнайоме?»
4. Зробіть разом: читайте разом назви на упаковках у магазині чи вивіски на вулиці.
5. Тема для розмови: які книжки ви любили в дитинстві й про що вони були.

##### Набір 3

1. Цього тижня [ім’я] тренувався/тренувалася читати вголос на рівнях [від]–[до].
2. Запитайте: «Що легше читати: склади чи цілі слова?»
3. Запитайте: «Про що ти хотів би/хотіла б прочитати книжку?»
4. Зробіть разом: запишіть на телефон, як дитина читає, і послухайте разом — з похвалою.
5. Тема для розмови: як працює бібліотека і що там можна знайти.

##### Набір 4

1. [ім’я] уже читає слова й короткі речення: у грі треба було прочитати вголос.
2. Запитайте: «Яку літеру чи звук ти раніше плутав/плутала, а тепер знаєш?»
3. Запитайте: «Кому б ти хотів/хотіла прочитати щось уголос?»
4. Зробіть разом: влаштуйте вечір читання — дитина читає іграшкам чи молодшим.
5. Тема для розмови: як із читання починаються всі інші науки.

##### Набір 5

1. На рівнях [від]–[до] [ім’я] крокував/крокувала від звуків до слів.
2. Запитайте: «Що було найцікавіше в «Читайку» цього тижня?»
3. Запитайте: «Яке слово з гри тобі сподобалось найбільше?»
4. Зробіть разом: сходіть разом до бібліотеки чи книгарні й виберіть книжку на тиждень.
5. Тема для розмови: що таке улюблений герой книжки й чому його люблять.


## 📄 docs/games/talk/language-rhymes.md

### Шукач Рим — розмова з дитиною

Гра `language:rhymes`; рівнів — 62, блоків по 5 — 13. Джерело: `game/src/games/language/talk.ts`.

#### Набори речень

##### Набір 1

1. На рівнях [від]–[до] [ім’я] шукав/шукала пари українські слів, які римуються.
2. Запитайте: «Яка рима до слова «кіт»? А до слова «мак»?»
3. Запитайте: «Як ти чуєш, що слова римуються?»
4. Зробіть разом: прочитайте разом улюблений віршик і знайдіть у ньому всі рими.
5. Тема для розмови: навіщо в піснях і віршах рими — їх легше запам’ятати.

##### Набір 2

1. [ім’я] вчився/вчилася чути, як звучать кінці слів української мови.
2. Запитайте: «Можеш придумати риму до свого імені?»
3. Запитайте: «Яка рима з гри була найсмішніша?»
4. Зробіть разом: складіть разом короткий віршик про вашого кота, собаку чи улюблену іграшку.
5. Тема для розмови: хто такі поети й як вони пишуть вірші.

##### Набір 3

1. Цього тижня [ім’я] римував/римувала слова на рівнях [від]–[до].
2. Запитайте: «Скільки рим до слова «сир» ти можеш назвати?»
3. Запитайте: «Чи римуються «дім» і «дом»? А «лис» і «ліс»?»
4. Зробіть разом: пограйте в «риму-м’ячик» — кидаєте м’яч і кажете слово, дитина ловить і відповідає римою.
5. Тема для розмови: які дитячі пісні й колискові ви пам’ятаєте з дитинства.

##### Набір 4

1. [ім’я] уже добре чує рими: слова складаються в пари.
2. Запитайте: «Що легше: знайти риму чи придумати свою?»
3. Запитайте: «Який віршик ти хотів би/хотіла б вивчити напам’ять?»
4. Зробіть разом: вивчіть разом коротку лічилку й розкажіть її бабусі чи дідусеві.
5. Тема для розмови: як рими допомагають запам’ятовувати правила й лічилки.

##### Набір 5

1. На рівнях [від]–[до] [ім’я] тренував/тренувала слух на звучання слів.
2. Запитайте: «Що було найцікавіше в «Шукачі рим» цього тижня?»
3. Запитайте: «Яке слово найважче зарифмувати?»
4. Зробіть разом: перед сном почергово складайте риму до кожного слова, яке скаже інший.
5. Тема для розмови: як звучать рими в піснях, які ви разом слухаєте.


## 📄 docs/games/talk/language-sentences.md

### Будівельник Речень — розмова з дитиною

Гра `language:sentences`; рівнів — 62, блоків по 5 — 13. Джерело: `game/src/games/language/talk.ts`.

#### Набори речень

##### Набір 1

1. На рівнях [від]–[до] [ім’я] складав/складала українські речення зі слів.
2. Запитайте: «Яке речення з гри тобі запам’яталося?»
3. Запитайте: «Що буде, якщо в реченні переставити слова?»
4. Зробіть разом: напишіть на картках слова й складайте з них речення — смішні й серйозні.
5. Тема для розмови: чому в кінці речення ставлять крапку, знак питання чи знак оклику.

##### Набір 2

1. [ім’я] вчився/вчилася ставити слова української мови в правильному порядку.
2. Запитайте: «Можеш скласти речення про те, що ти сьогодні робив/робила?»
3. Запитайте: «З якого слова найчастіше починається речення?»
4. Зробіть разом: увечері розкажіть по черзі одне речення про найкращу мить дня.
5. Тема для розмови: як із речень складається історія чи казка.

##### Набір 3

1. Цього тижня [ім’я] будував/будувала речення на рівнях [від]–[до].
2. Запитайте: «Яке речення було найдовшим?»
3. Запитайте: «Як ти знаєш, яке слово має стояти першим?»
4. Зробіть разом: складіть разом казку — кожен додає по одному реченню.
5. Тема для розмови: чим запитання відрізняється від розповіді.

##### Набір 4

1. [ім’я] уже впевнено складав/складала речення українською мовою.
2. Запитайте: «Можеш сказати одне й те саме двома різними реченнями?»
3. Запитайте: «Яке слово найважче поставити на місце?»
4. Зробіть разом: напишіть разом листівку чи записку для когось із родини.
5. Тема для розмови: як пишуть листи й чому в них важливі добрі слова.

##### Набір 5

1. На рівнях [від]–[до] [ім’я] тренувався/тренувалася думати цілими реченнями.
2. Запитайте: «Що було найцікавіше в «Будівельнику речень» цього тижня?»
3. Запитайте: «Яке речення ти хотів би/хотіла б сказати другові?»
4. Зробіть разом: опишіть разом картинку з книжки трьома реченнями.
5. Тема для розмови: як говорять казкові персонажі й чому їхні слова запам’ятовуються.


## 📄 docs/games/talk/language-wordsearch.md

### Пошук слів — розмова з дитиною

Гра `language:wordsearch`; рівнів — 62, блоків по 5 — 13. Джерело: `game/src/games/language/talk.ts`.

#### Набори речень

##### Набір 1

1. На рівнях [від]–[до] [ім’я] шукав/шукала українські слова в таблиці з літер.
2. Запитайте: «Яке слово було заховане найхитріше?»
3. Запитайте: «Як ти шукаєш слово: по першій літері чи по всьому рядку?»
4. Зробіть разом: складіть на папері власну табличку з літер і сховайте в ній імена родини.
5. Тема для розмови: як уважність допомагає в навчанні й у житті.

##### Набір 2

1. [ім’я] тренував/тренувала уважність і знання слів української мови.
2. Запитайте: «Які слова з гри ти можеш написати сам/сама?»
3. Запитайте: «Чи бувають слова, заховані знизу вгору?»
4. Зробіть разом: у книжці чи газеті шукайте разом задане слово — хто перший знайде.
5. Тема для розмови: як працюють кросворди й головоломки зі словами.

##### Набір 3

1. Цього тижня [ім’я] знаходив/знаходила заховані слова на рівнях [від]–[до].
2. Запитайте: «Яке слово ти знайшов/знайшла першим?»
3. Запитайте: «Що допомагає не пропустити слово?»
4. Зробіть разом: пограйте в «Я бачу слово» — шукайте слова на вивісках і упаковках.
5. Тема для розмови: як детективи шукають підказки — так само уважно, як слова в таблиці.

##### Набір 4

1. [ім’я] уже швидко помічає слова серед літер.
2. Запитайте: «Можеш сховати слово так, щоб його було важко знайти?»
3. Запитайте: «Яке слово з таблиці тобі найбільше сподобалось?»
4. Зробіть разом: розв’яжіть разом дитячий кросворд чи філворд.
5. Тема для розмови: які слова з гри можна побачити вдома.

##### Набір 5

1. На рівнях [від]–[до] [ім’я] вчився/вчилася уважно читати рядки й стовпці.
2. Запитайте: «Що було найцікавіше в «Пошуку слів» цього тижня?»
3. Запитайте: «Скільки слів ти знайшов/знайшла за один раз?»
4. Зробіть разом: викладіть із магнітних літер «таблицю» на холодильнику й сховайте в ній слово.
5. Тема для розмови: чому зручно читати зліва направо й згори вниз.


## 📄 docs/games/talk/logic-clock.md

### Котра година? — розмова з дитиною

Гра `logic:clock`; рівнів — 62, блоків по 5 — 13. Джерело: `game/src/games/logic/talk.ts`.

#### Набори речень

##### Набір 1

1. На рівнях [від]–[до] [ім’я] вчився/вчилася визначати час на годиннику.
2. Запитайте: «Яка стрілка показує години, а яка — хвилини?»
3. Запитайте: «Котра зараз година, як думаєш?»
4. Зробіть разом: зробіть годинник із паперової тарілки зі стрілками й ставте на ньому час подій дня.
5. Тема для розмови: розпорядок дня — о котрій ми прокидаємося, обідаємо, лягаємо спати.

##### Набір 2

1. [ім’я] тренувався/тренувалася читати циферблат: цілі години, половини й чверті.
2. Запитайте: «Що означає «пів на третю»?»
3. Запитайте: «Скільки хвилин у годині?»
4. Зробіть разом: удень кілька разів спитайте одне одного, котра година, і перевірте за справжнім годинником.
5. Тема для розмови: як люди визначали час без годинника — за сонцем і зорями.

##### Набір 3

1. Цього тижня [ім’я] розглядав/розглядала годинник на рівнях [від]–[до].
2. Запитайте: «Що ти робиш о восьмій ранку? А о восьмій вечора?»
3. Запитайте: «Що довше: хвилина чи година? Як це відчути?»
4. Зробіть разом: поставте таймер на одну хвилину й посидьте тихо — скільки це насправді?
5. Тема для розмови: навіщо людям бути вчасно і як годинник у цьому допомагає.

##### Набір 4

1. [ім’я] уже читає час на годиннику зі стрілками.
2. Запитайте: «Котра буде година через пів години?»
3. Запитайте: «Як кажуть, коли довга стрілка на трійці?»
4. Зробіть разом: увечері складіть разом план на завтра з годинами.
5. Тема для розмови: які бувають годинники — сонячні, пісочні, з зозулею, електронні.

##### Набір 5

1. На рівнях [від]–[до] [ім’я] вчився/вчилася розуміти, як рухається час.
2. Запитайте: «Що було найцікавіше в «Котра година?» цього тижня?»
3. Запитайте: «Яку годину дня ти любиш найбільше?»
4. Зробіть разом: подивіться разом на годинник на вежі чи вокзалі й спробуйте назвати час.
5. Тема для розмови: чому в різних країнах різний час.


## 📄 docs/games/talk/logic-mirror.md

### Дзеркало — розмова з дитиною

Гра `logic:mirror`; рівнів — 12, блоків по 5 — 3. Джерело: `game/src/games/logic/talk.ts`.

#### Набори речень

##### Набір 1

1. На рівнях [від]–[до] [ім’я] добирав/добирала другу половинку малюнка — як у дзеркалі.
2. Запитайте: «Що таке симетрія? Де ти її бачиш?»
3. Запитайте: «Що змінюється, коли дивишся в дзеркало?»
4. Зробіть разом: складіть аркуш навпіл, намалюйте фарбою пів метелика й відбийте другу половину.
5. Тема для розмови: симетрія в природі — крила метелика, листок, обличчя.

##### Набір 2

1. [ім’я] вчився/вчилася бачити дзеркальні половинки.
2. Запитайте: «Які літери однакові в дзеркалі?»
3. Запитайте: «Чи симетричне твоє обличчя?»
4. Зробіть разом: станьте навпроти й повторюйте рухи одне одного, як дзеркало.
5. Тема для розмови: навіщо дзеркала в машинах і як водій бачить у них дорогу.

##### Набір 3

1. Цього тижня [ім’я] тренував/тренувала просторове мислення на рівнях [від]–[до].
2. Запитайте: «Яку половинку було найважче знайти?»
3. Запитайте: «Що вдома має дві однакові половинки?»
4. Зробіть разом: виріжте з паперу сніжинку чи серветку — складіть, виріжте, розгорніть.
5. Тема для розмови: як калейдоскоп робить візерунки з дзеркал.

##### Набір 4

1. [ім’я] уже швидко знаходить відображення.
2. Запитайте: «Якщо підняти праву руку перед дзеркалом, яку підніме відображення?»
3. Запитайте: «Можеш намалювати другу половинку будиночка?»
4. Зробіть разом: на прогулянці подивіться на відображення в калюжі чи вітрині.
5. Тема для розмови: чому в озері дерева «ростуть донизу».

##### Набір 5

1. На рівнях [від]–[до] [ім’я] поєднував/поєднувала половинки в цілі картинки.
2. Запитайте: «Що було найцікавіше в «Дзеркалі» цього тижня?»
3. Запитайте: «Що б ти побачив/побачила в чарівному дзеркалі?»
4. Зробіть разом: поставте дзеркальце до половини малюнка й подивіться, як він стає цілим.
5. Тема для розмови: як архітектори роблять будинки симетричними.


## 📄 docs/games/talk/logic-patterns.md

### Ритм і Візерунки — розмова з дитиною

Гра `logic:patterns`; рівнів — 12, блоків по 5 — 3. Джерело: `game/src/games/logic/talk.ts`.

#### Набори речень

##### Набір 1

1. На рівнях [від]–[до] [ім’я] шукав/шукала закономірності: що має стояти на місці знака питання.
2. Запитайте: «Як ти здогадуєшся, яка картинка буде наступною?»
3. Запитайте: «Де вдома є візерунки, що повторюються?»
4. Зробіть разом: нанижіть намистини за правилом — червона, синя, синя — і продовжте ряд.
5. Тема для розмови: візерунки в природі — смужки зебри, плями сонечка, лусочки шишки.

##### Набір 2

1. [ім’я] вчився/вчилася бачити ритм у кольорах і фігурах.
2. Запитайте: «Можеш придумати свій візерунок, а я його продовжу?»
3. Запитайте: «Що змінюється в ряді: колір, форма чи розмір?»
4. Зробіть разом: викладіть ряд із ложок і виделок за правилом і попросіть дитину знайти помилку.
5. Тема для розмови: вишиванки й килими — які візерунки на них повторюються.

##### Набір 3

1. Цього тижня [ім’я] розгадував/розгадувала ритми й візерунки на рівнях [від]–[до].
2. Запитайте: «Яке правило було найхитріше?»
3. Запитайте: «Чи буває ритм у музиці? А в танці?»
4. Зробіть разом: виплескайте ритм долонями: хлоп-хлоп-туп — і повторіть його разом.
5. Тема для розмови: розклад дня — що в ньому повторюється щодня.

##### Набір 4

1. [ім’я] уже швидко помічає, що повторюється.
2. Запитайте: «Що буде на десятому місці, якщо ряд — коло, квадрат, коло, квадрат?»
3. Запитайте: «Як перевірити, що ти знайшов/знайшла правильне правило?»
4. Зробіть разом: розмалюйте разом смужку паперу візерунком і зробіть із неї браслет чи корону.
5. Тема для розмови: як дні тижня й пори року йдуть по колу.

##### Набір 5

1. На рівнях [від]–[до] [ім’я] тренував/тренувала логіку й уважність.
2. Запитайте: «Що було найцікавіше в «Ритмі й візерунках» цього тижня?»
3. Запитайте: «Який візерунок ти хотів би/хотіла б мати на своїй футболці?»
4. Зробіть разом: на прогулянці шукайте візерунки на плитці, парканах і фасадах.
5. Тема для розмови: як математики й художники бачать візерунки по-своєму.


## 📄 docs/games/talk/logic-riddles.md

### Логічні Задачі — розмова з дитиною

Гра `logic:riddles`; рівнів — 62, блоків по 5 — 13. Джерело: `game/src/games/logic/talk.ts`.

#### Набори речень

##### Набір 1

1. На рівнях [від]–[до] [ім’я] розв’язував/розв’язувала логічні задачі, наприклад: [завдання 1]
2. Запитайте: «Як ти міркуєш, коли в задачі кілька підказок?»
3. Запитайте: «Що допомагає не заплутатися: малюнок, пальці чи слова?»
4. Зробіть разом: загадайте одне одному загадки — кожен по три.
5. Тема для розмови: як детективи розплутують справи за підказками.

##### Набір 2

1. [ім’я] вчився/вчилася міркувати крок за кроком, серед завдань було: [завдання 2]
2. Запитайте: «Якщо Петрик вищий за Олю, а Оля вища за Сашка, хто найнижчий?»
3. Запитайте: «Як перевірити, що відповідь правильна?»
4. Зробіть разом: розставте іграшки за підказками: «ведмедик лівіше від зайчика, але правіше від лисички».
5. Тема для розмови: чому важливо вислухати всі підказки до кінця.

##### Набір 3

1. Цього тижня [ім’я] розгадував/розгадувала задачі на кмітливість на рівнях [від]–[до].
2. Запитайте: «Розкажи, як ти розв’язуєш таку задачу: [завдання 1]»
3. Запитайте: «Яка задача була найсмішніша?»
4. Зробіть разом: пограйте в «Так чи ні» — загадайте предмет, дитина вгадує запитаннями.
5. Тема для розмови: що таке логіка і де вона потрібна дорослим.

##### Набір 4

1. [ім’я] уже впевнено міркує: у грі були задачі на кшталт [завдання 1]
2. Запитайте: «Придумаєш свою задачу для мене?»
3. Запитайте: «Що ти робиш, коли задача здається заплутаною?»
4. Зробіть разом: розгадайте разом простий ребус чи головоломку з журналу.
5. Тема для розмови: шахи й шашки — ігри, де треба думати наперед.

##### Набір 5

1. На рівнях [від]–[до] [ім’я] тренував/тренувала мислення й уважність.
2. Запитайте: «Що було найцікавіше в «Логічних задачах» цього тижня?»
3. Запитайте: «Яка підказка в задачі найважливіша?»
4. Зробіть разом: увечері загадайте «детективну» загадку про те, хто з’їв останнє печиво.
5. Тема для розмови: як учені ставлять запитання й шукають відповіді.

#### Завдання кожного блоку (uk)

| Рівні | Завдання 1 | Завдання 2 |
|---|---|---|
| 1–5 | «Ганнуся вища за Софію, а Софія вища за Марійку. Хто найвища?» | «У коробці лежить машинка, кубик або м’яч. Це не кубик і не машинка. Що лежить у коробці?» |
| 6–10 | «У пеналі лежить ручка, пензлик або лінійка. Це не лінійка і не пензлик. Що лежить у пеналі?» | «На тарілці лежить булочка, бублик або млинець. Це не млинець і не бублик. Що лежить на тарілці?» |
| 11–15 | «На гілці сидить білка, папуга, ворона або сова. Це не ворона, не папуга і не сова. Хто сидить на гілці?» | «У гаражі стоїть самокат, мотоцикл, трактор або велосипед. Це не велосипед, не мотоцикл і не трактор. Що стоїть у гаражі?» |
| 16–20 | «На подвір’ї стоять 5 півнів і 6 коней. Скільки в них разом ніг?» | «Червоний вагон їде в потязі. Попереду — 5 вагонів, позаду — 6. Скільки всього вагонів у потязі?» |
| 21–25 | «Яке число буде наступним? 96, 48, 24, …» | «Яке число буде наступним? 3, 7, 14, 18, 25, …» |
| 26–30 | «Намистинки на нитці йдуть так: червона, синя, червона, синя — і так далі. Якого кольору буде намистинка, що йде 5-ю?» | «Яке число буде наступним? 39, 38, 36, 33, …» |
| 31–35 | «Сьогодні понеділок. Який день тижня буде через три дні?» | «Сьогодні четвер. Який день тижня був позавчора?» |
| 36–40 | «На шоколадному батончику зробили 5 розламів. Скільки вийшло шматочків?» | «Учора була п’ятниця. Який день тижня буде завтра?» |
| 41–45 | «У сім’ї 3 сестри. У кожної з них є один брат. Скільки всього дітей у сім’ї?» | «У сім’ї 3 брати. У кожного з них є одна сестра. Скільки всього дітей у сім’ї?» |
| 46–50 | «У Лесі 9 мушель. У Тараса на 5 більше, ніж у Лесі, а в Олі на 4 більше, ніж у Тараса. Скільки мушель в Олі?» | «У Лесі 6 цукерок. У Тараса на 2 більше, ніж у Лесі, а в Олі на 5 більше, ніж у Тараса. Скільки цукерок в Олі?» |
| 51–55 | «Троє друзів зустрілися, і кожен потис руку кожному. Скільки було рукостискань?» | «Мамі 33 років, а синові — 9. Скільки років було мамі, коли народився син?» |
| 56–60 | «Назар, Данило і Марко отримали подарунки. У кожного — своє: книжка, робот, пазл. У Назара — не книжка і не робот. Що у Назара?» | «Чотири подруги подарували одна одній листівки: кожна — кожній. Скільки листівок подаровано?» |
| 61–62 | «Марко терплячіший за Василя, Данило терплячіший за Назара, а Василь терплячіший за Данила. Хто найтерплячіший?» | «У двоцифровому числі десятків — 8, а одиниць на 1 більше, ніж десятків. Яке це число?» |


## 📄 docs/games/talk/logic-shadows.md

### Тіньове Лото — розмова з дитиною

Гра `logic:shadows`; рівнів — 12, блоків по 5 — 3. Джерело: `game/src/games/logic/talk.ts`.

#### Набори речень

##### Набір 1

1. На рівнях [від]–[до] [ім’я] шукав/шукала для кожного малюнка його тінь.
2. Запитайте: «Як ти впізнаєш предмет за тінню?»
3. Запитайте: «Чому тінь буває довгою вранці й короткою опівдні?»
4. Зробіть разом: увечері влаштуйте театр тіней на стіні — руками чи вирізаними фігурками.
5. Тема для розмови: звідки береться тінь і чому в неї немає кольору.

##### Набір 2

1. [ім’я] тренував/тренувала уважність до форми: тінь показує лише обрис.
2. Запитайте: «Яку тінь було найважче впізнати?»
3. Запитайте: «Чи може в тебе бути дві тіні одразу?»
4. Зробіть разом: на сонці обведіть крейдою свою тінь і подивіться, як вона зміниться за годину.
5. Тема для розмови: як сонячний годинник показує час тінню.

##### Набір 3

1. Цього тижня [ім’я] поєднував/поєднувала предмети з їхніми тінями на рівнях [від]–[до].
2. Запитайте: «На що схожа тінь від чашки? А від ключа?»
3. Запитайте: «Що буде з тінню, якщо підійти ближче до лампи?»
4. Зробіть разом: пограйте в «вгадай за тінню» — ховайте предмет за простирадлом і світіть ліхтариком.
5. Тема для розмови: які тварини ховаються в тіні в спеку.

##### Набір 4

1. [ім’я] уже впізнає предмети лише за обрисом.
2. Запитайте: «Можеш показати тінь зайчика чи собачки руками?»
3. Запитайте: «Що спільного в тіні й силуету на малюнку?»
4. Зробіть разом: обведіть на папері тіні іграшок і розфарбуйте їх.
5. Тема для розмови: як художники малюють тіні, щоб картина була об’ємною.

##### Набір 5

1. На рівнях [від]–[до] [ім’я] вчився/вчилася бачити головне у формі.
2. Запитайте: «Що було найцікавіше в «Тіньовому лото» цього тижня?»
3. Запитайте: «Що б ти показав/показала в театрі тіней?»
4. Зробіть разом: ввечері з ліхтариком розкажіть казку, де героями будуть тіні.
5. Тема для розмови: чому вночі темно й куди «ховається» Сонце.


## 📄 docs/games/talk/math-add.md

### Додавання — розмова з дитиною

Гра `math:add`; рівнів — 250, блоків по 5 — 50. Джерело: `game/src/games/math/talk.ts`.

#### Набори речень

##### Набір 1

1. На рівнях [від]–[до] [ім’я] складав/складала числа, наприклад: [завдання 1]
2. Запитайте: «Як ти рахуєш, коли чисел три або чотири: по черзі чи спершу шукаєш пару?»
3. Запитайте: «Що легше додавати: великі числа чи маленькі? Чому?»
4. Зробіть разом: розкладіть ґудзики чи цукерки двома купками й порахуйте, скільки всього.
5. Тема для розмови: де вдома щодня щось додають — у кошику з покупками, на тарілці, у скарбничці.

##### Набір 2

1. [ім’я] розв’язав/розв’язала нові приклади на додавання, серед них: [завдання 2]
2. Запитайте: «Якщо до числа додати нуль, що зміниться?»
3. Запитайте: «Скільки буде, якщо до пальців однієї руки додати ще три?»
4. Зробіть разом: пограйте в «магазин» — дві іграшки мають ціни, а дитина рахує, скільки заплатити за обидві.
5. Тема для розмови: від перестановки чисел сума та сама. Перевірте разом на двох прикладах.

##### Набір 3

1. Цього тижня [ім’я] тренувався/тренувалася додавати на рівнях [від]–[до].
2. Запитайте: «Розкажи, як ти розв’язуєш такий приклад: [завдання 1]»
3. Запитайте: «Яке число найлегше додавати й чому?»
4. Зробіть разом: на прогулянці додавайте разом кроки, вікна чи машини одного кольору.
5. Тема для розмови: як рахували люди, коли ще не було калькуляторів: на пальцях, паличками, на рахівниці.

##### Набір 4

1. [ім’я] уже впевнено додає: у грі були приклади на кшталт [завдання 1]
2. Запитайте: «Можеш придумати для мене приклад, щоб вийшло 10?»
3. Запитайте: «Як перевірити, що відповідь правильна?»
4. Зробіть разом: киньте два кубики й додайте числа — хто швидше назве суму.
5. Тема для розмови: що таке «запас» — скільки яблук буде, якщо купити ще пакет.

##### Набір 5

1. На рівнях [від]–[до] [ім’я] збирав/збирала числа докупи, крок за кроком.
2. Запитайте: «Що було найцікавіше в «Додаванні» цього тижня?»
3. Запитайте: «Як би ти пояснив/пояснила молодшому, що таке «додати»?»
4. Зробіть разом: зберіть із дитиною пазл чи конструктор і порахуйте, скільки деталей додали за вечір.
5. Тема для розмови: додавання ховається в рецептах — разом порахуйте склянки борошна й молока.

#### Завдання кожного блоку (uk)

| Рівні | Завдання 1 | Завдання 2 |
|---|---|---|
| 1–5 | «Скільки буде 1 + 2?» | «Скільки буде 3 + 5?» |
| 6–10 | «Скільки буде 1 + 4 + 1 + 4?» | «Скільки буде 3 + 1 + 4?» |
| 11–15 | «Скільки буде 8 + 6?» | «Скільки буде 1 + 5 + 2 + 2?» |
| 16–20 | «Скільки буде 2 + 84?» | «Скільки буде 8 + 4?» |
| 21–25 | «Скільки буде 3 + 68?» | «Скільки буде 13 + 62?» |
| 26–30 | «Скільки буде 2 + 44 + 2?» | «Скільки буде 15 + 34 + 5?» |
| 31–35 | «Скільки буде 360 + 120?» | «Скільки буде 77 + 15 + 8?» |
| 36–40 | «Скільки буде 105 + 42 + 1?» | «Скільки буде 531 + 51 + 7?» |
| 41–45 | «Скільки буде 12 + 85 + 397?» | «Скільки буде 3 + 138?» |
| 46–50 | «Скільки буде 2800 + 1200?» | «Скільки буде 4900 + 3200?» |
| 51–55 | «Скільки буде 530 + 3450?» | «Скільки буде 6100 + 1500?» |
| 56–60 | «Скільки буде 540 000 + 42 000?» | «Скільки буде 317 + 436 + 449?» |
| 61–65 | «Скільки буде 740 000 + 28 000 + 18 000 + 170 000?» | «Скільки буде 370 000 + 24 000?» |
| 66–70 | «Скільки буде 3 + (−1)?» | «Скільки буде 8 + (−7)?» |
| 71–75 | «Скільки буде 5 + (−8)?» | «Скільки буде −3 + (−4)?» |
| 76–80 | «Скільки буде −60 + (−20)?» | «Скільки буде −60 + 10?» |
| 81–85 | «Скільки буде 3 + 5 + (−2)?» | «Скільки буде 70 + (−30)?» |
| 86–90 | «Скільки буде −800 + 490 + 650?» | «Скільки буде 3 + (−2) + 58?» |
| 91–95 | «Скільки буде −312 + (−607)?» | «Скільки буде −690 + 770 + 890?» |
| 96–100 | «Скільки буде −1000 + 7000?» | «Скільки буде −2760 + 341 + 605 + (−822)?» |
| 101–105 | «Скільки буде 0,1 + 0,1?» | «Скільки буде 86 000 + 850 000 + (−92 000)?» |
| 106–110 | «Скільки буде 2,3 + 2,8?» | «Скільки буде 0,1 + 0,6 + 0,1?» |
| 111–115 | «Скільки буде 1,3 + 3 + 5,8?» | «Скільки буде 3 + 2,1?» |
| 116–120 | «Скільки буде 1,81 + 2,8 + 4,55?» | «Скільки буде 4,1 + 9,3 + 8?» |
| 121–125 | «Скільки буде 6,3 + 17 + 12,26 + 2,71?» | «Скільки буде 12,01 + 20,09 + 2,62 + 9?» |
| 126–130 | «Скільки буде 16,5 + 14,5 + 3?» | «Скільки буде 3,565 + 2,95 + 1,055?» |
| 131–135 | «Скільки буде 1,7705 + 0,1715?» | «Скільки буде 20,785 + 4 + 11,1?» |
| 136–140 | «Скільки буде 0,6 + 2,195 + 9,955 + 5?» | «Скільки буде 0,8455 + 1,3645?» |
| 141–145 | «Скільки буде −4,2 + 3,1?» | «Скільки буде 5,6 + (−1,6)?» |
| 146–150 | «Скільки буде −9,3 + 6,23 + 1,1?» | «Скільки буде 2,8 + (−1,6)?» |
| 151–155 | «Скільки буде −0,95 + (−1,55) + 2,935?» | «Скільки буде −10,92 + 0,5?» |
| 156–160 | «Скільки буде −1,8275 + 3,9865 + 0,3 + 0,6?» | «Скільки буде −3,675 + 1,905 + 3,495?» |
| 161–165 | «Скільки буде 2/11 + 7/11?» | «Скільки буде 1/7 + 3/7?» |
| 166–170 | «Скільки буде 2/11 + 10/11 + 7/11?» | «Скільки буде 8/9 + 4/9 + 4/9?» |
| 171–175 | «Скільки буде 9/10 + 2/5?» | «Скільки буде 3/10 + 1/5 + 1/5?» |
| 176–180 | «Скільки буде 2/3 + 1/4?» | «Скільки буде 1/8 + 2/3?» |
| 181–185 | «Скільки буде 1/6 + 5/6 + 1/2?» | «Скільки буде 1/4 + 1/4 + 1/12?» |
| 186–190 | «Скільки буде 1 + 1/3?» | «Скільки буде 3 + 1/3?» |
| 191–195 | «Скільки буде 2 5/9 + 3 1/3?» | «Скільки буде 3 + 3/5?» |
| 196–200 | «Скільки буде 4/9 + (−2/9)?» | «Скільки буде 2 1/3 + 1 5/9 + 3 2/3?» |
| 201–205 | «Скільки буде −3/4 + (−1/2)?» | «Скільки буде −1/5 + 1/10?» |
| 206–210 | «Скільки буде −3/5 + (−1/4)?» | «Скільки буде −1/4 + 1/2?» |
| 211–215 | «Скільки буде 1 2/5 + (−3 1/10)?» | «Скільки буде −1/3 + (−1/7) + 2/3?» |
| 216–220 | «Скільки буде 5,5 + 2/5?» | «Скільки буде −1 3/4 + 2 5/8?» |
| 221–225 | «Скільки буде 1,3 + 8/25?» | «Скільки буде 1/4 + 4,8?» |
| 226–230 | «Скільки буде 6 + 8,8 + 1/10?» | «Скільки буде 4/5 + 8 + 9,9?» |
| 231–235 | «Скільки буде 9,1 + 1/2 + 8 + 3,3?» | «Скільки буде 8,05 + 9 + 1/4?» |
| 236–240 | «Скільки буде 3 + 9/10 + 5 + 10,1 + 6?» | «Скільки буде 0,4 + 8,3 + 8 + 9/10?» |
| 241–245 | «Скільки буде −0,8 + (−4/5)?» | «Скільки буде −3/10 + (−0,1)?» |
| 246–250 | «Скільки буде 8 + 2,8 + (−3/5)?» | «Скільки буде −7/10 + (−4,7)?» |


## 📄 docs/games/talk/math-balance.md

### Математичні Ваги — розмова з дитиною

Гра `math:balance`; рівнів — 300, блоків по 5 — 60. Джерело: `game/src/games/math/talk.ts`.

#### Набори речень

##### Набір 1

1. На рівнях [від]–[до] [ім’я] зрівноважував/зрівноважувала терези: шукав/шукала гирю, що важить стільки ж, скільки ліва шалька.
2. Запитайте: «Що означає «рівновага»? Коли терези стоять рівно?»
3. Запитайте: «Що буде, якщо на одну шальку покласти більше?»
4. Зробіть разом: зробіть терези з вішака й двох пакетів і порівняйте вагу іграшок.
5. Тема для розмови: де зважують речі — у магазині, на кухні, у лікаря.

##### Набір 2

1. [ім’я] вчився/вчилася бачити, що два різні приклади можуть дорівнювати одне одному.
2. Запитайте: «Як знайти, якого числа бракує, щоб було порівну?»
3. Запитайте: «Що важче: кілограм пір’я чи кілограм цвяхів?»
4. Зробіть разом: на гойдалці-балансирі пошукайте, де сісти, щоб гойдалка стояла рівно.
5. Тема для розмови: знак «дорівнює» схожий на терези — по обидва боки має бути однаково.

##### Набір 3

1. Цього тижня [ім’я] розв’язував/розв’язувала задачі «Математичних ваг» на рівнях [від]–[до].
2. Запитайте: «Розкажи, як ти вирішуєш, яку гирю покласти?»
3. Запитайте: «Можна зрівноважити терези кількома способами? Як?»
4. Зробіть разом: зважте на кухонних вагах яблуко й банан і вгадайте спершу, що важче.
5. Тема для розмови: як працювали старовинні терези на ринку.

##### Набір 4

1. [ім’я] шукав/шукала рівновагу між числами: це перший крок до рівнянь.
2. Запитайте: «Якщо зліва 7 + 5, яка гиря потрібна справа?»
3. Запитайте: «Що ти робиш, коли терези хиляться в один бік?»
4. Зробіть разом: покладіть на долоні різні предмети й вгадайте, який важчий, а тоді перевірте вагами.
5. Тема для розмови: справедливість — коли обом дістається порівну, як на терезах.

##### Набір 5

1. На рівнях [від]–[до] [ім’я] порівнював/порівнювала шальки й підбирав/підбирала рівну вагу.
2. Запитайте: «Що було найцікавіше в «Математичних вагах» цього тижня?»
3. Запитайте: «Як думаєш, скільки ти важиш? А скільки важить кіт?»
4. Зробіть разом: зважтеся по черзі на вагах і порівняйте, хто скільки важить.
5. Тема для розмови: терези — символ справедливості. Як думаєш, чому?


## 📄 docs/games/talk/math-compare.md

### Більше, менше, дорівнює — розмова з дитиною

Гра `math:compare`; рівнів — 125, блоків по 5 — 25. Джерело: `game/src/games/math/talk.ts`.

#### Набори речень

##### Набір 1

1. На рівнях [від]–[до] [ім’я] порівнював/порівнювала числа й приклади, наприклад: [завдання 1]
2. Запитайте: «Як запам’ятати, куди дивиться знак «більше»?»
3. Запитайте: «Що більше: 19 чи 91? Як ти це бачиш?»
4. Зробіть разом: витягайте по черзі картки з числами — у кого більше, той забирає обидві.
5. Тема для розмови: де ми порівнюємо щодня — хто вищий, що довше, де більше цукерок.

##### Набір 2

1. [ім’я] виконав/виконала нові завдання «Більше, менше, дорівнює», серед них: [завдання 2]
2. Запитайте: «Як порівняти два приклади, не рахуючи їх до кінця?»
3. Запитайте: «Коли ставлять знак «дорівнює»?»
4. Зробіть разом: виміряйте кроками дві кімнати й порівняйте, яка довша.
5. Тема для розмови: рекорди — найвищий будинок, найдовша річка, найшвидша тварина.

##### Набір 3

1. Цього тижня [ім’я] ставив/ставила знаки більше, менше й дорівнює на рівнях [від]–[до].
2. Запитайте: «Розкажи, як ти виконуєш таке завдання: [завдання 1]»
3. Запитайте: «Що важче порівнювати: числа чи приклади?»
4. Зробіть разом: порівняйте ціни двох товарів у магазині й знайдіть дешевший.
5. Тема для розмови: як порівнюють зріст — позначки на одвірку, як дитина росте.

##### Набір 4

1. [ім’я] уважно порівнював/порівнювала: у грі були завдання на кшталт [завдання 1]
2. Запитайте: «Придумаєш два приклади, які дорівнюють одне одному?»
3. Запитайте: «Яке найбільше число ти знаєш?»
4. Зробіть разом: порівняйте вагу двох пакетів у руках, а потім на вагах.
5. Тема для розмови: що таке «вдвічі більше» й «на один більше».

##### Набір 5

1. На рівнях [від]–[до] [ім’я] вчився/вчилася бачити, що більше, а що менше.
2. Запитайте: «Що було найцікавіше в «Більше, менше, дорівнює» цього тижня?»
3. Запитайте: «Кого в родині більше: дівчат чи хлопців?»
4. Зробіть разом: виміряйте ріст усієї родини й розставте всіх від найвищого до найнижчого.
5. Тема для розмови: як порівнюють температуру — де тепліше, вдома чи надворі.

#### Завдання кожного блоку (uk)

| Рівні | Завдання 1 | Завдання 2 |
|---|---|---|
| 1–5 | «Порівняй: 1 ? 9» | «Який знак треба поставити між числами 5 і 3?» |
| 6–10 | «Який знак означає «менше або дорівнює»? 22 ? 22» | «Який нестрогий знак підходить: 9 ? 9?» |
| 11–15 | «Порівняй: 100 - 10 ? 85» | «Порівняй: 50 - 10 ? 40» |
| 16–20 | «Знайди знак «менше або дорівнює»: 500 ? 600» | «Який нестрогий знак підійде? 850 ? 800» |
| 21–25 | «Порівняй: 999 ? 998» | «Порівняй: 305 ? 350» |
| 26–30 | «Порівняй: 600 + 250 ? 840» | «Порівняй: 120 + 120 ? 250» |
| 31–35 | «Порівняй: 4 × 8 ? 40» | «Порівняй вираз і число: 2 × 5 ? 10» |
| 36–40 | «Порівняй: 3 × 7 ? 25 - 3» | «Порівняй: 3 × 3 ? 5 + 5» |
| 41–45 | «Порівняй: -20 ? -40» | «Порівняй: -100 ? -50» |
| 46–50 | «Порівняй: -50 + 20 ? -30» | «Порівняй вираз і число: -18 + 11 ? -6» |
| 51–55 | «Порівняй: -5000 ? 1000» | «Порівняй: 4000 ? 4000» |
| 56–60 | «Порівняй вираз і число: -9 × 4 ? -38» | «Порівняй: -10000 + 5000 ? -4000» |
| 61–65 | «Порівняй: 2500 + 500 ? 3500 - 500» | «Порівняй: 7200 - 200 ? 6000 + 1000» |
| 66–70 | «Порівняй десяткові дроби: 1,2 ? 2» | «Порівняй десяткові дроби: 5,5 ? 5» |
| 71–75 | «Порівняй: 0 ? -30,5» | «Порівняй: -10,4 ? -47,9» |
| 76–80 | «Уважно порівняй: 0,45 ? 0,54» | «Порівняй соті частки: 0,05 ? 0,09» |
| 81–85 | «Обери правильний знак: -0,50 ? -0,50» | «Порівняй тисячні частки: 0,005 ? 0,002» |
| 86–90 | «Обери нестрогий знак (з рискою): 0,999 ? 0,998» | «Обери нестрогий знак (з рискою): 0,716 ? 0,716» |
| 91–95 | «Обери нестрогий знак (з рискою): 4/11 ? 4/11» | «Обери нестрогий знак (з рискою): 3/7 ? 3/7» |
| 96–100 | «Порівняй: 2/2 ? 1 1/2» | «Порівняй: 1 6/7 ? 12/7» |
| 101–105 | «Порівняй: 4/5 ? 3/10» | «Порівняй від'ємні дроби: -1/2 ? -2/3» |
| 106–110 | «Порівняй дроби: 5/6 ? 15/18» | «Порівняй дроби: 1/2 ? 2/6» |
| 111–115 | «Обери нестрогий знак (з рискою): 3/6 ? 4/8» | «Обери нестрогий знак (з рискою): 3/6 ? 2/4» |
| 116–120 | «Порівняй: -0,125 ? -1/8» | «Порівняй: -0,7 ? -3/5» |
| 121–125 | «Порівняй вираз і число: -12 - 8 ? -21» | «Порівняй вираз і число: 2 × 5 - 3 ? 8» |


## 📄 docs/games/talk/math-div.md

### Ділення — розмова з дитиною

Гра `math:div`; рівнів — 147, блоків по 5 — 30. Джерело: `game/src/games/math/talk.ts`.

#### Набори речень

##### Набір 1

1. На рівнях [від]–[до] [ім’я] ділив/ділила, наприклад: [завдання 1]
2. Запитайте: «Що означає поділити порівну?»
3. Запитайте: «Як ділення пов’язане з множенням?»
4. Зробіть разом: поділіть порівну цукерки чи ягоди між усіма членами родини.
5. Тема для розмови: що робити, коли поділити порівну не виходить і щось лишається.

##### Набір 2

1. [ім’я] розв’язав/розв’язала нові приклади на ділення, серед них: [завдання 2]
2. Запитайте: «Скільки буде, якщо число поділити на 1? А на саме себе?»
3. Запитайте: «Якщо 12 яблук поділити між трьома, скільки отримає кожен?»
4. Зробіть разом: розріжте піцу чи пиріг на рівні частини й порахуйте, скільки шматків кожному.
5. Тема для розмови: навіщо в командних іграх ділитися на рівні команди.

##### Набір 3

1. Цього тижня [ім’я] тренувався/тренувалася ділити на рівнях [від]–[до].
2. Запитайте: «Розкажи, як ти розв’язуєш такий приклад: [завдання 1]»
3. Запитайте: «Як перевірити ділення множенням?»
4. Зробіть разом: розкладіть шкарпетки по парах і порахуйте, скільки пар вийшло.
5. Тема для розмови: як ділять час — скільки хвилин на кожну справу, якщо маємо годину.

##### Набір 4

1. [ім’я] уже ділить чимраз більші числа: у грі були приклади на кшталт [завдання 1]
2. Запитайте: «Придумаєш задачу, де треба поділити порівну?»
3. Запитайте: «Що легше ділити: на 2 чи на 10? Чому?»
4. Зробіть разом: поділіть разом колоду карт між гравцями й перевірте, чи всім порівну.
5. Тема для розмови: як ділять гроші на покупки — скільки можна витратити щодня.

##### Набір 5

1. На рівнях [від]–[до] [ім’я] вчився/вчилася ділити чесно й порівну.
2. Запитайте: «Що було найцікавіше в «Діленні» цього тижня?»
3. Запитайте: «Якщо на 4 тарілки треба покласти 20 печив, скільки на кожну?»
4. Зробіть разом: накриваючи на стіл, поділіть серветки чи виделки на всіх.
5. Тема для розмови: що таке «половина» й «чверть» і де вони трапляються вдома.

#### Завдання кожного блоку (uk)

| Рівні | Завдання 1 | Завдання 2 |
|---|---|---|
| 1–5 | «Скільки буде 10 ÷ 2?» | «Скільки буде 12 ÷ 4?» |
| 6–10 | «Скільки буде 24 ÷ 8?» | «Скільки буде 15 ÷ 3?» |
| 11–15 | «Скільки буде 40 ÷ 10?» | «Скільки буде 64 ÷ 8?» |
| 16–20 | «Скільки буде 34 ÷ 2?» | «Скільки буде 910 ÷ 10?» |
| 21–25 | «Скільки буде 903 ÷ 3?» | «Скільки буде 92 ÷ 2?» |
| 26–30 | «Скільки буде 360 ÷ 6?» | «Скільки буде 9000 ÷ 10?» |
| 31–35 | «Скільки буде 450 ÷ 90?» | «Скільки буде 480 ÷ 80?» |
| 36–40 | «Скільки буде 32 ÷ 2 ÷ 2 ÷ 2?» | «Скільки буде 40 ÷ 2 ÷ 2 ÷ 2?» |
| 41–45 | «Скільки буде 36 ÷ (−9)?» | «Скільки буде −12 ÷ 2?» |
| 46–50 | «Скільки буде 20 ÷ (−10)?» | «Скільки буде −88 ÷ (−8)?» |
| 51–55 | «Скільки буде −100 ÷ 5 ÷ (−2)?» | «Скільки буде −77 ÷ (−7)?» |
| 56–60 | «Скільки буде 11,5 ÷ 5?» | «Скільки буде −540 ÷ 3 ÷ 5 ÷ 4?» |
| 61–65 | «Скільки буде 5,4 ÷ 4?» | «Скільки буде 1,8 ÷ 4?» |
| 66–70 | «Скільки буде 6 ÷ 20?» | «Скільки буде 716,36 ÷ 10?» |
| 71–75 | «Скільки буде 0,6 ÷ 0,2?» | «Скільки буде 17 ÷ 8?» |
| 76–80 | «Скільки буде 6 ÷ 2 ÷ 2?» | «Скільки буде 8,8 ÷ 0,8?» |
| 81–85 | «Скільки буде −0,8 ÷ (−0,2)?» | «Скільки буде 4 ÷ 5 ÷ 2?» |
| 86–90 | «Скільки буде −4 ÷ (−4) ÷ (−2)?» | «Скільки буде −0,6 ÷ (−0,2)?» |
| 91–95 | «Скільки буде 5/8 ÷ 3?» | «Скільки буде −2,4 ÷ 3 ÷ 2?» |
| 96–100 | «Скільки буде 6 ÷ 3/4?» | «Скільки буде 9 ÷ 1/3?» |
| 101–105 | «Скільки буде 1/6 ÷ 3/8?» | «Скільки буде 1/5 ÷ 1/2?» |
| 106–110 | «Скільки буде 2 5/6 ÷ 2?» | «Скільки буде 2 3/4 ÷ 6?» |
| 111–115 | «Скільки буде 9 ÷ 1/4 ÷ 3 ÷ 4?» | «Скільки буде 8 ÷ 2/3 ÷ 3?» |
| 116–120 | «Скільки буде −1/2 ÷ (−1/2)?» | «Скільки буде 7 ÷ 1/2 ÷ 3 ÷ 3?» |
| 121–125 | «Скільки буде 2 ÷ (−1/2) ÷ 2?» | «Скільки буде −1/2 ÷ 3 ÷ 2?» |
| 126–130 | «Скільки буде 3,5 ÷ 7/10?» | «Скільки буде 2,7 ÷ 3/10?» |
| 131–135 | «Скільки буде 3 3/5 ÷ 0,4 ÷ 3?» | «Скільки буде 2 2/5 ÷ 0,8?» |
| 136–140 | «Скільки буде 0,4 ÷ 1/10 ÷ 2 ÷ 2?» | «Скільки буде 9 3/5 ÷ 0,8 ÷ 2?» |
| 141–145 | «Скільки буде 2,7 ÷ 3/10 ÷ 3 ÷ 2?» | «Скільки буде 3 3/5 ÷ 0,4 ÷ 3 ÷ 2?» |
| 146–147 | «Скільки буде 3/5 ÷ (−0,2) ÷ 2?» | «Скільки буде 4,8 ÷ 2/5 ÷ 4 ÷ 3?» |


## 📄 docs/games/talk/math-fractions.md

### Смачні Дроби — розмова з дитиною

Гра `math:fractions`; рівнів — 150, блоків по 5 — 30. Джерело: `game/src/games/math/talk.ts`.

#### Набори речень

##### Набір 1

1. На рівнях [від]–[до] [ім’я] знайомився/знайомилася з дробами, наприклад: [завдання 1]
2. Запитайте: «Що більше: половина пирога чи чверть?»
3. Запитайте: «Що означає число внизу дробу, а що — вгорі?»
4. Зробіть разом: розріжте яблуко на 2, потім на 4 частини й назвіть кожну частинку.
5. Тема для розмови: де вдома трапляються дроби — пів склянки, чверть години, половина батона.

##### Набір 2

1. [ім’я] розв’язав/розв’язала нові завдання зі «Смачних дробів», серед них: [завдання 2]
2. Запитайте: «Якщо піцу поділити на 8 шматків і з’їсти 3, яка частина з’їдена?»
3. Запитайте: «Чи можна з двох половинок скласти ціле? А з трьох третин?»
4. Зробіть разом: складіть аркуш паперу навпіл, ще раз навпіл і розгорніть — скільки частин вийшло?
5. Тема для розмови: як кухарі користуються дробами в рецептах.

##### Набір 3

1. Цього тижня [ім’я] ділив/ділила ціле на частини на рівнях [від]–[до].
2. Запитайте: «Розкажи, як ти виконуєш таке завдання: [завдання 1]»
3. Запитайте: «Яку частину дня ти спиш, як думаєш?»
4. Зробіть разом: поділіть шоколадку на рівні частинки й порахуйте, скільки частинок у кожного.
5. Тема для розмови: «чверть» у годиннику — чому 15 хвилин називають чвертю години.

##### Набір 4

1. [ім’я] уже розуміє, що таке частинка цілого: у грі були завдання на кшталт [завдання 1]
2. Запитайте: «Що станеться з частинками, якщо різати пиріг на більше шматків?»
3. Запитайте: «Як чесно поділити торт на трьох?»
4. Зробіть разом: наповніть склянку водою до половини, а тоді до чверті — порівняйте.
5. Тема для розмови: як ділять музичні ноти — цілі, половинні, чвертні.

##### Набір 5

1. На рівнях [від]–[до] [ім’я] вчився/вчилася бачити частини й називати їх.
2. Запитайте: «Що було найсмачніше в «Смачних дробах» цього тижня?»
3. Запитайте: «Якби тобі дали вибрати третину чи половину торта, що б ти вибрав/вибрала?»
4. Зробіть разом: зробіть бутерброди й розріжте їх на половинки й четвертинки.
5. Тема для розмови: де ще ділять на рівні частини — футбольне поле, день, рік на пори.

#### Завдання кожного блоку (uk)

| Рівні | Завдання 1 | Завдання 2 |
|---|---|---|
| 1–5 | «Яка частинка кавуна зафарбована?» | «Яка частинка апельсина зафарбована?» |
| 6–10 | «Яка частинка апельсина зафарбована?» | «Яка частинка кавуна зафарбована?» |
| 11–15 | «Знайди малюнок, де зафарбовано 1/4.» | «Знайди малюнок, де зафарбовано 3/5.» |
| 16–20 | «Знайди малюнок, де зафарбовано 2/3.» | «Знайди малюнок, де зафарбовано 4/6.» |
| 21–25 | «Зафарбуй 4/5 на малюнку.» | «Зафарбуй 1/5 на малюнку.» |
| 26–30 | «Зафарбуй 2/7 на малюнку.» | «Зафарбуй 2/3 на малюнку.» |
| 31–35 | «Скільки буде 1/5 + 4/5?» | «Скільки буде 1/11 + 2/11?» |
| 36–40 | «Скільки буде 2/5 − 1/5?» | «Скільки буде 7/12 + 7/12?» |
| 41–45 | «Скільки буде 8/5 − 1/5?» | «Скільки буде 5/11 − 5/11?» |
| 46–50 | «Скільки буде 2/3 × 4/7?» | «Скільки буде 1/6 × 3/5?» |
| 51–55 | «Скільки буде 1/2 ÷ 1/4?» | «Скільки буде 1/3 × 3/5?» |
| 56–60 | «Скільки буде 1/2 ÷ 4/7?» | «Скільки буде 11/12 ÷ 1/12?» |
| 61–65 | «Скільки буде 4/9 − 2/9 − 1/9?» | «Скільки буде 4/9 + 7/9 + 2/9?» |
| 66–70 | «Скільки буде 1/2 × 1/3 × 4/5?» | «Скільки буде 1/8 + 7/8 + 1/8 + 3/8?» |
| 71–75 | «Скільки буде (1/5 + 4/5) × 3/4?» | «Скільки буде 1/8 × 6/7 ÷ 1/2?» |
| 76–80 | «Скільки буде 1/2 ÷ 2/3?» | «Скільки буде 3/4 × 3/8 + 3/4?» |
| 81–85 | «Скільки буде 1/10 + 1/5?» | «Скільки буде (1/3 + 1/3) × 5/6 + 1/6?» |
| 86–90 | «Скільки буде 1/3 + 2/7?» | «Скільки буде 1/2 + 5/12?» |
| 91–95 | «Скільки буде 5/12 − 1/3?» | «Скільки буде 1/3 + 6/7?» |
| 96–100 | «Скільки буде 1/2 + 1/2 + 1/12?» | «Скільки буде 3/7 ÷ 3/10?» |
| 101–105 | «Скільки буде 1/4 − 3/4 × 1/4?» | «Скільки буде 1/2 + 1/2 + 3/5?» |
| 106–110 | «Скільки буде (1/2 + 1/2) ÷ 1/4?» | «Скільки буде 11/12 + 5/6?» |
| 111–115 | «Скільки буде 1/3 × 6?» | «Скільки буде 2 − 1/5?» |
| 116–120 | «Скільки буде 1 1/4 − 3/4?» | «Скільки буде 2 × 5/7?» |
| 121–125 | «Скільки буде 1 1/2 × 3/5?» | «Скільки буде 1 1/2 × 2/5?» |
| 126–130 | «Скільки буде (1 5/6 − 5/6) × 1/2?» | «Скільки буде 1/2 × 1/4 + 3?» |
| 131–135 | «Скільки буде 2/7 + (−1/7)?» | «Скільки буде (1 1/6 − 1/6) × 1/2 + 2?» |
| 136–140 | «Скільки буде −1/7 + (−2/7)?» | «Скільки буде 7/9 + (−8/9)?» |
| 141–145 | «Скільки буде −1/2 × (−1/6)?» | «Скільки буде 1/5 − (−5/6)?» |
| 146–150 | «Скільки буде −1/2 + (−1/2) − (−1/6)?» | «Скільки буде −2/5 + (−3/8)?» |


## 📄 docs/games/talk/math-geometry.md

### Геометричний Конструктор — розмова з дитиною

Гра `math:geometry`; рівнів — 250, блоків по 5 — 50. Джерело: `game/src/games/math/talk.ts`.

#### Набори речень

##### Набір 1

1. На рівнях [від]–[до] [ім’я] складав/складала картинки з фігур, наприклад: [завдання 1]
2. Запитайте: «З яких фігур можна скласти будиночок?»
3. Запитайте: «Чим квадрат відрізняється від прямокутника?»
4. Зробіть разом: виріжте з кольорового паперу трикутники, квадрати й кола та складіть з них ракету.
5. Тема для розмови: які фігури ховаються вдома — вікно, тарілка, дах, книжка.

##### Набір 2

1. [ім’я] виконав/виконала нові завдання «Геометричного конструктора», серед них: [завдання 2]
2. Запитайте: «Скільки кутів у трикутника? А в квадрата?»
3. Запитайте: «Яка фігура котиться, а яка — ні? Чому?»
4. Зробіть разом: на прогулянці шукайте фігури — круглі люки, трикутні знаки, квадратні плитки.
5. Тема для розмови: як архітектори використовують фігури, щоб будинки були міцними.

##### Набір 3

1. Цього тижня [ім’я] вивчав/вивчала фігури на рівнях [від]–[до].
2. Запитайте: «Розкажи, як ти виконуєш таке завдання: [завдання 1]»
3. Запитайте: «Яку фігуру ти б намалював/намалювала першою, якби малював/малювала кота?»
4. Зробіть разом: зберіть із лічильних паличок чи сірників квадрат, а потім два квадрати поруч.
5. Тема для розмови: чому колеса круглі, а цеглини прямокутні.

##### Набір 4

1. [ім’я] уже впізнає й складає фігури: у грі були завдання на кшталт [завдання 1]
2. Запитайте: «Як із двох трикутників скласти квадрат?»
3. Запитайте: «Що таке площа — як дізнатися, скільки місця займає килим?»
4. Зробіть разом: пограйте в танграм чи складіть візерунок із мозаїки.
5. Тема для розмови: фігури в природі — шестикутники в сотах, кола на воді, спіраль мушлі.

##### Набір 5

1. На рівнях [від]–[до] [ім’я] будував/будувала з фігур і рахував/рахувала їхні сторони.
2. Запитайте: «Що було найцікавіше в «Геометричному конструкторі» цього тижня?»
3. Запитайте: «Яку фігуру мають двері? А годинник?»
4. Зробіть разом: виліпіть із пластиліну кулю, кубик і піраміду.
5. Тема для розмови: як виглядають предмети згори й збоку — чашка, коробка, м’яч.

#### Завдання кожного блоку (uk)

| Рівні | Завдання 1 | Завдання 2 |
|---|---|---|
| 1–5 | «Склади з фігур: гриб» | «Подивись на малюнок: гриб. Скільки тут квадратів?» |
| 6–10 | «Подивись на малюнок: метелик. Скільки тут кругів?» | «Склади з фігур: метелик» |
| 11–15 | «Подивись на малюнок: повітряна кулька. Скільки тут овалів?» | «Склади з фігур: повітряна кулька» |
| 16–20 | «Подивись на малюнок: парасолька. Скільки тут прямокутників?» | «Склади з фігур: захід сонця» |
| 21–25 | «Подивись на малюнок: замок. Скільки тут ромбів?» | «Склади з фігур: замок» |
| 26–30 | «Знайди трикутник.» | «Знайди квадрат.» |
| 31–35 | «Знайди коло.» | «Знайди прямокутник.» |
| 36–40 | «Знайди ромб.» | «Знайди паралелограм.» |
| 41–45 | «Знайди п’ятикутник.» | «Знайди паралелограм.» |
| 46–50 | «Знайди квадрат.» | «Знайди зірку.» |
| 51–55 | «Скільки кутів у цієї фігури?» | «Який це кут?» |
| 56–60 | «Скільки кутів у цієї фігури?» | «Який це кут?» |
| 61–65 | «Скільки кутів у цієї фігури?» | «Який це кут?» |
| 66–70 | «Який це кут?» | «Скільки сторін у цієї фігури?» |
| 71–75 | «Який це трикутник, якщо дивитися на сторони?» | «Який це трикутник, якщо дивитися на сторони?» |
| 76–80 | «Який це трикутник, якщо дивитися на кути?» | «Який це трикутник, якщо дивитися на сторони?» |
| 81–85 | «Який це трикутник, якщо дивитися на кути?» | «Який це трикутник, якщо дивитися на сторони?» |
| 86–90 | «Побудуй загін для курчат площею 6 клітинок.» | «Побудуй загін для лошати площею 5 клітинок.» |
| 91–95 | «Побудуй загін для овечки площею 4 клітинки.» | «Побудуй загін для лошати площею 9 клітинок.» |
| 96–100 | «Побудуй загін для курчат площею 10 клітинок.» | «Побудуй загін для поросятка площею 6 клітинок.» |
| 101–105 | «Побудуй загін для кролика площею 13 клітинок.» | «Побудуй загін для козеняти площею 12 клітинок.» |
| 106–110 | «Побудуй загін для лошати площею 15 клітинок.» | «Побудуй загін для курчат площею 9 клітинок.» |
| 111–115 | «Побудуй загін для курчат площею 14 клітинок.» | «Побудуй загін для курчат площею 11 клітинок.» |
| 116–120 | «Яка площа цього прямокутника?» | «Яка площа цього прямокутника?» |
| 121–125 | «Яка площа цього прямокутника?» | «Яка площа цього прямокутника?» |
| 126–130 | «Яка площа цієї фігури?» | «Яка площа цієї фігури?» |
| 131–135 | «Яка площа цієї фігури?» | «Який периметр цієї фігури? Обійди її по краю і полічи сторони клітинок.» |
| 136–140 | «Який периметр цієї фігури? Обійди її по краю і полічи сторони клітинок.» | «Який периметр цього прямокутника?» |
| 141–145 | «Який периметр цього прямокутника?» | «Який периметр цієї фігури?» |
| 146–150 | «Знайди фігуру з найбільшим периметром» | «Знайди фігуру з найбільшим периметром» |
| 151–155 | «Знайди фігуру з найменшим периметром» | «Знайди фігуру з найменшим периметром» |
| 156–160 | «Побудуй загін площею 16 з периметром 16.» | «Побудуй загін площею 15 з периметром 16.» |
| 161–165 | «Побудуй загін площею 6 з периметром 10.» | «Побудуй загін площею 9 з периметром 12.» |
| 166–170 | «У всіх прямокутників однаковий периметр. У якого площа найбільша?» | «У всіх прямокутників однаковий периметр. У якого площа найбільша?» |
| 171–175 | «У всіх прямокутників однаковий периметр. У якого площа найбільша?» | «У всіх прямокутників однаковий периметр. У якого площа найбільша?» |
| 176–180 | «Знайди конус.» | «Знайди циліндр.» |
| 181–185 | «Знайди трикутну призму.» | «Знайди куб.» |
| 186–190 | «На яке тіло схожий цей предмет?» | «На яке тіло схожий цей предмет?» |
| 191–195 | «Ця фігура пласка чи об’ємна?» | «Ця фігура пласка чи об’ємна?» |
| 196–200 | «Знайди піраміду.» | «Ця фігура пласка чи об’ємна?» |
| 201–205 | «Скільки вершин у цього тіла?» | «Скільки граней у цього тіла?» |
| 206–210 | «Скільки граней у цього тіла?» | «Скільки ребер у цього тіла?» |
| 211–215 | «Скільки ребер у цього тіла?» | «Скільки вершин у цього тіла?» |
| 216–220 | «Яка розгортка складеться в куб?» | «Яка розгортка складеться в куб?» |
| 221–225 | «Що вийде, якщо скласти цю розгортку?» | «Яка розгортка складеться в куб?» |
| 226–230 | «Що вийде, якщо скласти цю розгортку?» | «Скільки кубиків у цій будівлі?» |
| 231–235 | «Скільки кубиків у цій будівлі?» | «Скільки кубиків у цій будівлі?» |
| 236–240 | «Яка ця будівля, якщо дивитися згори?» | «Скільки кубиків у цій будівлі?» |
| 241–245 | «Яка ця будівля, якщо дивитися згори?» | «Знайди прямокутний паралелепіпед.» |
| 246–250 | «Подивись на малюнок: ялинка. Скільки тут кругів?» | «Склади з фігур: карусель» |


## 📄 docs/games/talk/math-maze.md

### Числовий Лабіринт — розмова з дитиною

Гра `math:maze`; рівнів — 250, блоків по 5 — 50. Джерело: `game/src/games/math/talk.ts`.

#### Набори речень

##### Набір 1

1. На рівнях [від]–[до] [ім’я] проходив/проходила числовий лабіринт, наприклад: [завдання 1]
2. Запитайте: «Як ти обираєш, на яку клітинку стати далі?»
3. Запитайте: «Що ти робиш, коли дорога заходить у глухий кут?»
4. Зробіть разом: намалюйте на папері лабіринт із числами й пройдіть його по черзі.
5. Тема для розмови: як знаходять дорогу в справжніх лабіринтах і парках.

##### Набір 2

1. [ім’я] виконав/виконала нові завдання «Числового лабіринту», серед них: [завдання 2]
2. Запитайте: «Які числа діляться на 2? А на 5?»
3. Запитайте: «Як швидко перевірити, чи дає приклад потрібне число?»
4. Зробіть разом: на тротуарі крейдою намалюйте клітинки з числами й стрибайте лише по парних.
5. Тема для розмови: план — навіщо думати на кілька кроків наперед.

##### Набір 3

1. Цього тижня [ім’я] шукав/шукала шлях серед чисел на рівнях [від]–[до].
2. Запитайте: «Розкажи, як ти виконуєш таке завдання: [завдання 1]»
3. Запитайте: «Що допомагає не загубитися в лабіринті?»
4. Зробіть разом: сховайте вдома іграшку й дайте підказки числами: «три кроки вперед, два ліворуч».
5. Тема для розмови: як працюють карти й навігатор у телефоні.

##### Набір 4

1. [ім’я] уважно перевіряв/перевіряла кожен крок: у грі були завдання на кшталт [завдання 1]
2. Запитайте: «Можеш придумати правило для лабіринту, а я спробую його пройти?»
3. Запитайте: «Яке правило лабіринту тобі сподобалось найбільше?»
4. Зробіть разом: пограйте в «класики» з числами — стрибати можна лише туди, де відповідь 10.
5. Тема для розмови: давня легенда про лабіринт і нитку, що допомогла знайти вихід.

##### Набір 5

1. На рівнях [від]–[до] [ім’я] рахував/рахувала на ходу й обирав/обирала правильну дорогу.
2. Запитайте: «Що було найцікавіше в «Числовому лабіринті» цього тижня?»
3. Запитайте: «Як ти знаєш, що прийшов/прийшла до виходу?»
4. Зробіть разом: пройдіть лабіринт у дитячому журналі чи намалюйте свій для бабусі.
5. Тема для розмови: як мурахи й бджоли знаходять дорогу додому.

#### Завдання кожного блоку (uk)

| Рівні | Завдання 1 | Завдання 2 |
|---|---|---|
| 1–5 | «Біжи тільки по прикладах, у яких виходить 11» | «Біжи тільки по прикладах, у яких виходить 9» |
| 6–10 | «Біжи тільки по прикладах, у яких виходить 9» | «Біжи тільки по прикладах, у яких виходить 8» |
| 11–15 | «Біжи тільки по прикладах, у яких виходить 8» | «Біжи тільки по прикладах, у яких виходить 19» |
| 16–20 | «Біжи тільки по прикладах, у яких виходить 11» | «Біжи тільки по числах, які діляться на 2» |
| 21–25 | «Біжи тільки по числах, які діляться на 5» | «Біжи тільки по числах, які діляться на 10» |
| 26–30 | «Біжи по таблиці множення на 7: 7, 14, 21 і далі» | «Біжи тільки по числах, які діляться на 8» |
| 31–35 | «Біжи по таблиці множення на 5: 5, 10, 15 і далі» | «Біжи по таблиці множення на 3: 3, 6, 9 і далі» |
| 36–40 | «Біжи по таблиці множення на 6: 6, 12, 18 і далі» | «Біжи по таблиці множення на 8: 8, 16, 24 і далі» |
| 41–45 | «Біжи тільки по числах, які діляться на 9» | «Біжи по таблиці множення на 2: 2, 4, 6 і далі» |
| 46–50 | «Біжи тільки по числах, які діляться на 3» | «Біжи тільки по числах, які діляться на 6» |
| 51–55 | «Біжи тільки по непарних числах» | «Біжи тільки по парних числах» |
| 56–60 | «Біжи тільки по непарних числах» | «Біжи тільки по парних числах» |
| 61–65 | «Біжи тільки по числах від 26 до 43» | «Біжи тільки по числах від 39 до 65» |
| 66–70 | «Біжи тільки по числах від 51 до 81» | «Біжи тільки по числах від 27 до 56» |
| 71–75 | «Біжи тільки по прикладах, у яких виходить 40» | «Біжи тільки по прикладах, у яких виходить 36» |
| 76–80 | «Біжи тільки по прикладах, у яких виходить 40» | «Біжи тільки по прикладах, у яких виходить 36» |
| 81–85 | «Біжи тільки по прикладах, у яких виходить 53» | «Біжи тільки по прикладах, у яких виходить 67» |
| 86–90 | «Біжи тільки по прикладах, у яких виходить 95» | «Біжи тільки по прикладах, у яких виходить 45» |
| 91–95 | «Біжи тільки по прикладах, у яких виходить 42» | «Біжи тільки по прикладах, у яких виходить 93» |
| 96–100 | «Біжи тільки по прикладах, у яких виходить 24» | «Біжи тільки по прикладах, у яких виходить 20» |
| 101–105 | «Біжи тільки по прикладах, у яких виходить 24» | «Біжи тільки по прикладах, у яких виходить 30» |
| 106–110 | «Біжи тільки по прикладах, у яких виходить 22» | «Біжи тільки по прикладах, у яких виходить 39» |
| 111–115 | «Біжи тільки по прикладах, у яких виходить 38» | «Біжи тільки по прикладах, у яких виходить 26» |
| 116–120 | «Біжи тільки по прикладах, у яких виходить 33» | «Біжи тільки по прикладах, у яких виходить 23» |
| 121–125 | «Біжи тільки по дробах, що дорівнюють 1/3» | «Біжи тільки по дробах, що дорівнюють 1/2» |
| 126–130 | «Біжи тільки по дробах, що дорівнюють 1/3» | «Біжи тільки по дробах, що дорівнюють 1/4» |
| 131–135 | «Біжи тільки по дробах, що дорівнюють 1/4» | «Біжи тільки по дробах, що дорівнюють 3/4» |
| 136–140 | «Біжи тільки по дробах, що дорівнюють 3/4» | «Біжи тільки по дробах, що дорівнюють 1/2» |
| 141–145 | «Біжи тільки по дробах, що дорівнюють 1/4» | «Біжи тільки по дробах, що дорівнюють 3/4» |
| 146–150 | «Біжи тільки по числах, які діляться і на 2, і на 5» | «Біжи тільки по числах, які діляться і на 3, і на 4» |
| 151–155 | «Біжи тільки по числах, які діляться і на 2, і на 3» | «Біжи тільки по числах, які діляться і на 2, і на 5» |
| 156–160 | «Біжи по числах, які діляться на 5, але не діляться на 2» | «Біжи тільки по числах, які діляться і на 3, і на 5» |
| 161–165 | «Біжи по числах, які діляться на 2, але не діляться на 5» | «Біжи по числах, які діляться на 3, але не діляться на 2» |
| 166–170 | «Біжи по числах, які діляться на 4, але не діляться на 3» | «Біжи по числах, які діляться на 6, але не діляться на 4» |
| 171–175 | «Біжи тільки по числах, які діляться на 5» | «Біжи тільки по числах, які діляться на 6» |
| 176–180 | «Біжи тільки по числах від −14 до 15» | «Біжи тільки по числах від −21 до 1» |
| 181–185 | «Біжи тільки по числах від −12 до 27» | «Біжи тільки по числах від −15 до 12» |
| 186–190 | «Біжи тільки по прикладах, у яких виходить 2» | «Біжи тільки по прикладах, у яких виходить −5» |
| 191–195 | «Біжи тільки по квадратах чисел» | «Біжи тільки по квадратах чисел» |
| 196–200 | «Біжи тільки по квадратах чисел» | «Біжи тільки по простих числах» |
| 201–205 | «Біжи тільки по простих числах» | «Біжи тільки по простих числах» |
| 206–210 | «Біжи тільки по числах, які діляться на 11» | «Біжи тільки по числах, які діляться на 12» |
| 211–215 | «Біжи тільки по числах, які діляться на 20» | «Біжи тільки по числах, які діляться на 25» |
| 216–220 | «Біжи тільки по числах від 200 до 481» | «Біжи тільки по числах від 443 до 686» |
| 221–225 | «Біжи тільки по числах від 595 до 768» | «Біжи тільки по числах від 116 до 344» |
| 226–230 | «Біжи тільки по прикладах, у яких виходить 14» | «Біжи тільки по прикладах, у яких виходить 27» |
| 231–235 | «Біжи тільки по прикладах, у яких виходить 21» | «Біжи тільки по прикладах, у яких виходить 32» |
| 236–240 | «Біжи тільки по прикладах, у яких виходить 180» | «Біжи тільки по прикладах, у яких виходить 610» |
| 241–245 | «Біжи тільки по прикладах, у яких виходить 890» | «Біжи тільки по прикладах, у яких виходить 340» |
| 246–250 | «Біжи тільки по прикладах, у яких виходить 690» | «Біжи тільки по прикладах, у яких виходить 200» |


## 📄 docs/games/talk/math-mixed.md

### Усний Рахунок — розмова з дитиною

Гра `math:mixed`; рівнів — 300, блоків по 5 — 60. Джерело: `game/src/games/math/talk.ts`.

#### Набори речень

##### Набір 1

1. На рівнях [від]–[до] [ім’я] рахував/рахувала усно різні приклади, наприклад: [завдання 1]
2. Запитайте: «Як ти розумієш, яку дію робити першою?»
3. Запитайте: «Що легше рахувати в голові, а що краще записати?»
4. Зробіть разом: у черзі чи в дорозі загадуйте одне одному приклади й відповідайте без паперу.
5. Тема для розмови: де дорослим потрібен усний рахунок — у магазині, на кухні, в дорозі.

##### Набір 2

1. [ім’я] розв’язав/розв’язала нові приклади в «Усному рахунку», серед них: [завдання 2]
2. Запитайте: «Який прийом допомагає рахувати швидше?»
3. Запитайте: «Чи буває, що відповідь видно одразу? Коли?»
4. Зробіть разом: пограйте в «Хто швидше» — по черзі називайте приклади, а відповідь пишіть на долоні пальцем.
5. Тема для розмови: як округлювати числа, щоб швидко прикинути відповідь.

##### Набір 3

1. Цього тижня [ім’я] тренувався/тренувалася рахувати в голові на рівнях [від]–[до].
2. Запитайте: «Розкажи, як ти розв’язуєш такий приклад: [завдання 1]»
3. Запитайте: «Що тобі допомагає не збитися, коли дій кілька?»
4. Зробіть разом: порахуйте вартість покупок у кошику ще до каси й перевірте за чеком.
5. Тема для розмови: як рахують спортивні судді й табло на змаганнях.

##### Набір 4

1. [ім’я] рахує все впевненіше: у грі були приклади на кшталт [завдання 1]
2. Запитайте: «Можеш придумати приклад, у якому є і плюс, і мінус?»
3. Запитайте: «Що ти робиш, коли не впевнений/не впевнена у відповіді?»
4. Зробіть разом: грайте в настільну гру з кубиками й рахуйте ходи вголос.
5. Тема для розмови: як тренують пам’ять і чому усний рахунок схожий на зарядку для мозку.

##### Набір 5

1. На рівнях [від]–[до] [ім’я] поєднував/поєднувала різні дії в одному прикладі.
2. Запитайте: «Що було найцікавіше в «Усному рахунку» цього тижня?»
3. Запитайте: «Як би ти порахував/порахувала, скільки нам треба тарілок, якщо прийдуть гості?»
4. Зробіть разом: плануючи вечерю, порахуйте разом, скільки чого потрібно на всіх.
5. Тема для розмови: числа навколо нас — номери будинків, автобусів, телефонів.

#### Завдання кожного блоку (uk)

| Рівні | Завдання 1 | Завдання 2 |
|---|---|---|
| 1–5 | «Скільки буде 2 − 2?» | «Скільки буде 6 ÷ 3?» |
| 6–10 | «Скільки буде 1 + 7 + 1 + 1?» | «Скільки буде 7 − 1 − 4?» |
| 11–15 | «Скільки буде 28 ÷ 7?» | «Скільки буде 40 ÷ 4?» |
| 16–20 | «Скільки буде 2 + 30?» | «Скільки буде 16 − 7?» |
| 21–25 | «Скільки буде 3 + 48?» | «Скільки буде 96 − 96?» |
| 26–30 | «Скільки буде 24 − 12 − 2?» | «Скільки буде 45 ÷ 5?» |
| 31–35 | «Скільки буде 57 ÷ 3?» | «Скільки буде 8 × 22?» |
| 36–40 | «Скільки буде 486 − 5 − 1?» | «Скільки буде 544 ÷ 2?» |
| 41–45 | «Скільки буде 36 + 81 + 48?» | «Скільки буде 749 × 7?» |
| 46–50 | «Скільки буде 400 × 30?» | «Скільки буде 18 000 ÷ 90?» |
| 51–55 | «Скільки буде 264 + 4413?» | «Скільки буде 800 × 8?» |
| 56–60 | «Скільки буде 61 000 − 25 000?» | «Скільки буде 8881 − 4717 − 271?» |
| 61–65 | «Скільки буде 6200 + 4900 + 3200 + 7400?» | «Скільки буде 2 × 3 × 10 × 10?» |
| 66–70 | «Скільки буде 1 + (−5)?» | «Скільки буде 1 − 8?» |
| 71–75 | «Скільки буде 5 × (−9)?» | «Скільки буде −80 ÷ 8?» |
| 76–80 | «Скільки буде 40 − 80?» | «Скільки буде −4 × (−3)?» |
| 81–85 | «Скільки буде −36 ÷ (−9)?» | «Скільки буде −20 + 70?» |
| 86–90 | «Скільки буде 600 − 170 − (−170)?» | «Скільки буде 2 − (−2) − (−2)?» |
| 91–95 | «Скільки буде −220 − 650?» | «Скільки буде −540 + 480 + 620?» |
| 96–100 | «Скільки буде −8 × 4 × 3?» | «Скільки буде −192 ÷ 3 ÷ (−2) ÷ 4?» |
| 101–105 | «Скільки буде 0,1 + 0,1?» | «Скільки буде −250 000 − (−720 000) − 680 000?» |
| 106–110 | «Скільки буде 6,6 × 5?» | «Скільки буде 33,2 ÷ 4?» |
| 111–115 | «Скільки буде 8 × 0,45?» | «Скільки буде 0,05 × 5?» |
| 116–120 | «Скільки буде 4,92 − 2,5 − 0,9?» | «Скільки буде 8 + 2,7 + 1,4?» |
| 121–125 | «Скільки буде 12 ÷ 20?» | «Скільки буде 5,09 + 5,5 + 15,33 + 12?» |
| 126–130 | «Скільки буде 8,9 × 0,4?» | «Скільки буде 29 ÷ 4?» |
| 131–135 | «Скільки буде 6,4 ÷ 0,8?» | «Скільки буде 10,45 + 15,035 + 12?» |
| 136–140 | «Скільки буде 2,3 + 3 + 10,65 + 6,0765?» | «Скільки буде 2,1765 − 0,1985?» |
| 141–145 | «Скільки буде −5,8 + (−2,1)?» | «Скільки буде −4,2 + 3,1?» |
| 146–150 | «Скільки буде 4,6 + (−1,18) + 3,6?» | «Скільки буде 3 × (−1,9)?» |
| 151–155 | «Скільки буде 0,5 − 3,985 − (−1,705)?» | «Скільки буде 4,72 − (−4,72)?» |
| 156–160 | «Скільки буде 1,15 − 2,75 − (−3,6815) − (−3,6)?» | «Скільки буде 3,2 + (−3,145) + (−3,395)?» |
| 161–165 | «Скільки буде 2/11 + 8/11?» | «Скільки буде 2/5 × 5?» |
| 166–170 | «Скільки буде 5/12 + 5/12 + 7/12?» | «Скільки буде 11/15 − 1/15 − 1/15?» |
| 171–175 | «Скільки буде 5/12 − 1/4?» | «Скільки буде 1/2 + 1/6 + 5/6?» |
| 176–180 | «Скільки буде 1/2 ÷ 7/8?» | «Скільки буде 2/3 − 1/5?» |
| 181–185 | «Скільки буде 1/10 + 1/10 + 3/5?» | «Скільки буде 1 3/4 ÷ 3?» |
| 186–190 | «Скільки буде 1 − 1/3?» | «Скільки буде 3 + 1/3?» |
| 191–195 | «Скільки буде 1 3/5 + 2 7/10?» | «Скільки буде 1/2 ÷ 4 ÷ 3?» |
| 196–200 | «Скільки буде −6/7 − (−5/7)?» | «Скільки буде 3 9/10 − 1 4/5 − 1 3/10?» |
| 201–205 | «Скільки буде −1/3 × (−1/2)?» | «Скільки буде 1/12 − 1/6?» |
| 206–210 | «Скільки буде 1 1/2 × (−1/2)?» | «Скільки буде −1/2 × (−1/2)?» |
| 211–215 | «Скільки буде 2 ÷ (−1/2) ÷ 4?» | «Скільки буде −4/5 × 3 2/3?» |
| 216–220 | «Скільки буде 0,9 + 1/10?» | «Скільки буде −2 1/2 + 2 5/6?» |
| 221–225 | «Скільки буде 1/2 × 0,75?» | «Скільки буде 3/4 × 1,2?» |
| 226–230 | «Скільки буде 1,5 × 4 × 1/2?» | «Скільки буде 4/5 ÷ 0,4 ÷ 4?» |
| 231–235 | «Скільки буде 4 + 4,5 + 1/5 + 2,09?» | «Скільки буде 3 × 4/5 × 1,5?» |
| 236–240 | «Скільки буде 4/5 + 1/2 + 1 + 5 + 10,5?» | «Скільки буде 2/5 + 3 + 1,7 + 5?» |
| 241–245 | «Скільки буде −3,9 + 1/10?» | «Скільки буде 1/5 × (−0,2)?» |
| 246–250 | «Скільки буде −3/4 × (−0,1)?» | «Скільки буде 5,6 ÷ 7/10 ÷ (−2)?» |
| 251–255 | «Скільки буде 10 + 63 − 60?» | «Скільки буде −2,25 ÷ (−1/4)?» |
| 256–260 | «Скільки буде 4 × 3 + 4?» | «Скільки буде 73 + 58 − 65?» |
| 261–265 | «Скільки буде 21 + 3 × 3 ÷ 3?» | «Скільки буде 23 + 2 × 4?» |
| 266–270 | «Скільки буде (9 − 2) × 2?» | «Скільки буде 18 + 3 × 4 ÷ 6?» |
| 271–275 | «Скільки буде (3 + 5) ÷ 2 + 4?» | «Скільки буде (10 + 4) × 2 − 4?» |
| 276–280 | «Скільки буде 4 × 6 ÷ (3 + 9)?» | «Скільки буде (12 + 3) ÷ 5?» |
| 281–285 | «Скільки буде 7 × 4 + (17 − 3) × 5?» | «Скільки буде 82 ÷ (24 + 17)?» |
| 286–290 | «Скільки буде 2 × (12 − (2 + 4))?» | «Скільки буде ((3 + 13) × 2 − 11) ÷ 3?» |
| 291–295 | «Скільки буде (1,5 + 2,5) ÷ 2?» | «Скільки буде (0,4 + 0,2) × 2?» |
| 296–300 | «Скільки буде 48 ÷ (−13 + 12)?» | «Скільки буде (0,4 + 0,8) ÷ 3?» |


## 📄 docs/games/talk/math-mul.md

### Множення — розмова з дитиною

Гра `math:mul`; рівнів — 147, блоків по 5 — 30. Джерело: `game/src/games/math/talk.ts`.

#### Набори речень

##### Набір 1

1. На рівнях [від]–[до] [ім’я] множив/множила, наприклад: [завдання 1]
2. Запитайте: «Що таке множення: як його пояснити через додавання?»
3. Запитайте: «Яке число в таблиці множення тобі найлегше? А найважче?»
4. Зробіть разом: порахуйте ніжки в стільців на кухні — кількість стільців помножте на чотири.
5. Тема для розмови: множення ховається в упаковках — яйця в лотку, цукерки в коробці рядами.

##### Набір 2

1. [ім’я] розв’язав/розв’язала нові приклади на множення, серед них: [завдання 2]
2. Запитайте: «Що буде, якщо будь-яке число помножити на 1? А на 0?»
3. Запитайте: «Чи змінюється відповідь, якщо поміняти числа місцями?»
4. Зробіть разом: розкладіть ложки рядами по 3 і порахуйте, скільки їх у 4 рядах.
5. Тема для розмови: як швидко порахувати пальці в усієї родини, не рахуючи по одному.

##### Набір 3

1. Цього тижня [ім’я] тренувався/тренувалася множити на рівнях [від]–[до].
2. Запитайте: «Розкажи, як ти розв’язуєш такий приклад: [завдання 1]»
3. Запитайте: «Які хитрощі допомагають множити на 10 чи на 5?»
4. Зробіть разом: на прогулянці рахуйте вікна в будинку — поверхи на вікна в ряду.
5. Тема для розмови: таблицю множення вчать діти в усьому світі. Як думаєш, навіщо?

##### Набір 4

1. [ім’я] уже знає частину таблиці множення: у грі були приклади на кшталт [завдання 1]
2. Запитайте: «Придумаєш задачу, де треба множити?»
3. Запитайте: «Як перевірити множення, якщо не пам’ятаєш відповіді?»
4. Зробіть разом: пограйте в «ехо» — ви називаєте приклад, дитина відповідає, потім міняєтесь.
5. Тема для розмови: скільки коліс у трьох велосипедах, у трьох автомобілях, у трьох вантажівках.

##### Набір 5

1. На рівнях [від]–[до] [ім’я] вчився/вчилася рахувати однакові групи швидко.
2. Запитайте: «Що було найцікавіше в «Множенні» цього тижня?»
3. Запитайте: «Якщо в коробці 6 олівців, скільки в трьох коробках?»
4. Зробіть разом: випікаючи печиво, розкладіть його на деко рядами й порахуйте множенням.
5. Тема для розмови: як множать великі числа й чому зручно ділити їх на десятки.

#### Завдання кожного блоку (uk)

| Рівні | Завдання 1 | Завдання 2 |
|---|---|---|
| 1–5 | «Скільки буде 10 × 2?» | «Скільки буде 3 × 5?» |
| 6–10 | «Скільки буде 3 × 8?» | «Скільки буде 5 × 4?» |
| 11–15 | «Скільки буде 10 × 20?» | «Скільки буде 6 × 7?» |
| 16–20 | «Скільки буде 35 × 3?» | «Скільки буде 10 × 70?» |
| 21–25 | «Скільки буде 715 × 2?» | «Скільки буде 2 × 85?» |
| 26–30 | «Скільки буде 100 × 80?» | «Скільки буде 20 × 20?» |
| 31–35 | «Скільки буде 11 × 72?» | «Скільки буде 100 × 70?» |
| 36–40 | «Скільки буде 3 × 10 × 10 × 2?» | «Скільки буде 5 × 2 × 5 × 3?» |
| 41–45 | «Скільки буде 5 × (−5)?» | «Скільки буде 10 × (−2)?» |
| 46–50 | «Скільки буде −20 × (−2)?» | «Скільки буде −8 × (−9)?» |
| 51–55 | «Скільки буде 8 × (−5) × (−6)?» | «Скільки буде −9 × (−7)?» |
| 56–60 | «Скільки буде 7,1 × 5?» | «Скільки буде −7 × (−4) × 4 × (−2)?» |
| 61–65 | «Скільки буде 4 × 1,85?» | «Скільки буде 0,95 × 4?» |
| 66–70 | «Скільки буде 1,5 × 0,2?» | «Скільки буде 88,017 × 10?» |
| 71–75 | «Скільки буде 0,1 × 0,4?» | «Скільки буде 5,9 × 0,8?» |
| 76–80 | «Скільки буде 2,5 × 2 × 0,4?» | «Скільки буде 0,25 × 2,5?» |
| 81–85 | «Скільки буде −1,1 × (−0,3)?» | «Скільки буде 2 × 1,5 × 3?» |
| 86–90 | «Скільки буде 0,5 × (−2) × (−2)?» | «Скільки буде −3,3 × (−0,3)?» |
| 91–95 | «Скільки буде 7 × 1/2?» | «Скільки буде −0,5 × (−4) × (−0,5)?» |
| 96–100 | «Скільки буде 5/6 × 1/4?» | «Скільки буде 1/2 × 1/4?» |
| 101–105 | «Скільки буде 5/6 × 3/5?» | «Скільки буде 2/3 × 1/2?» |
| 106–110 | «Скільки буде 1 1/4 × 3?» | «Скільки буде 2 3/4 × 1/6?» |
| 111–115 | «Скільки буде 1/2 × 1/6 × 5 × 3?» | «Скільки буде 3/4 × 2/3 × 1/5?» |
| 116–120 | «Скільки буде −1/3 × (−1/2)?» | «Скільки буде 5/6 × 3 × 4 × 1/4?» |
| 121–125 | «Скільки буде 1/2 × 2 × (−1/2)?» | «Скільки буде 1/2 × 1/3 × (−1/2)?» |
| 126–130 | «Скільки буде 9/10 × 0,5?» | «Скільки буде 0,8 × 2/5?» |
| 131–135 | «Скільки буде 0,1 × 7/10 × 6?» | «Скільки буде 1,5 × 1/2?» |
| 136–140 | «Скільки буде 0,2 × 1/2 × 5 × 0,2?» | «Скільки буде 1,2 × 3 × 1/2?» |
| 141–145 | «Скільки буде 2/5 × 0,2 × 1,2 × 2?» | «Скільки буде 1/2 × 0,1 × 6 × 1/4?» |
| 146–147 | «Скільки буде −1/5 × (−0,75)?» | «Скільки буде 0,25 × 3 × 2/5 × 0,5?» |


## 📄 docs/games/talk/math-shop.md

### Магазин — розмова з дитиною

Гра `math:shop`; рівнів — 75, блоків по 5 — 15. Джерело: `game/src/games/math/talk.ts`.

#### Набори речень

##### Набір 1

1. На рівнях [від]–[до] [ім’я] платив/платила в магазині рівно стільки, скільки треба, наприклад: [завдання 1]
2. Запитайте: «Якими монетами й купюрами можна заплатити 25?»
3. Запитайте: «Що таке решта і як її порахувати?»
4. Зробіть разом: облаштуйте вдома магазин з цінниками, а дитина нехай буде касиром.
5. Тема для розмови: звідки беруться гроші й чому їх заробляють працею.

##### Набір 2

1. [ім’я] виконав/виконала нові покупки в «Магазині», серед них: [завдання 2]
2. Запитайте: «Що дорожче: морозиво чи хліб? Чому так?»
3. Запитайте: «Як заплатити, якщо немає дрібних грошей?»
4. Зробіть разом: у справжньому магазині дайте дитині заплатити за одну річ і перевірити решту.
5. Тема для розмови: навіщо відкладати гроші в скарбничку й на що варто збирати.

##### Набір 3

1. Цього тижня [ім’я] рахував/рахувала гроші на рівнях [від]–[до].
2. Запитайте: «Розкажи, як ти виконуєш таке завдання: [завдання 1]»
3. Запитайте: «Що б ти купив/купила, якби мав/мала 100?»
4. Зробіть разом: розгляньте разом монети: що на них намальовано і скільки вони коштують.
5. Тема для розмови: як виглядали гроші давно — мушлі, хутро, золоті монети.

##### Набір 4

1. [ім’я] уже впевнено платив/платила: у грі були завдання на кшталт [завдання 1]
2. Запитайте: «Як скласти суму найменшою кількістю монет?»
3. Запитайте: «Що краще: купити одразу чи порівняти ціни?»
4. Зробіть разом: складіть список покупок і порахуйте наперед, скільки він коштуватиме.
5. Тема для розмови: що таке ціна й чому вона буває різна в різних магазинах.

##### Набір 5

1. На рівнях [від]–[до] [ім’я] вчився/вчилася поводитися з грошима, як дорослий.
2. Запитайте: «Що було найцікавіше в «Магазині» цього тижня?»
3. Запитайте: «Яку покупку ти хотів би/хотіла б зробити сам/сама?»
4. Зробіть разом: пограйте в кафе — меню з цінами, замовлення й оплата.
5. Тема для розмови: як картка в телефоні замінює монети й купюри.

#### Завдання кожного блоку (uk)

| Рівні | Завдання 1 | Завдання 2 |
|---|---|---|
| 1–5 | «Жменька вишень коштує 3 гривні. Поклади на тацю рівно стільки.» | «Ти купуєш 2 пачки попкорну по 6 гривень. Поклади на тацю, скільки коштує все разом.» |
| 6–10 | «М’яч коштує 30 гривень. Поклади на тацю рівно стільки.» | «Ти купуєш полуницю за 15 гривень і печивко за 3 гривні. Скільки треба заплатити за все разом?» |
| 11–15 | «Полуниця коштує 26 гривень. Поклади на тацю рівно стільки.» | «Ти купуєш піньяту за 23 гривні і кораблик за 13 гривень. Скільки треба заплатити за все разом?» |
| 16–20 | «Морозиво коштує 6 гривень 50 копійок. Поклади на тацю рівно стільки.» | «Ти купуєш пачку попкорну за 2 гривні 20 копійок і жменьку вишень за 1 гривня 10 копійок. Скільки треба заплатити за все разом?» |
| 21–25 | «Мішень коштує 17 гривень 60 копійок. Поклади на тацю рівно стільки.» | «Черепашка коштує 12 гривень 90 копійок. Поклади на тацю рівно стільки.» |
| 26–30 | «Фотоапарат коштує 105 гривень 80 копійок. Поклади на тацю рівно стільки.» | «Ти купуєш потяг за 50 гривень 40 копійок і сову за 50 гривень 30 копійок. Скільки треба заплатити за все разом?» |
| 31–35 | «Чарівна куля коштує 106 гривень 50 копійок. Поклади на тацю рівно стільки.» | «Ти купуєш сову за 52 гривні 90 копійок і динозаврика за 69 гривень 60 копійок. Скільки треба заплатити за все разом?» |
| 36–40 | «Пара пуантів коштує 125 гривень 40 копійок. Поклади на тацю рівно стільки.» | «Ти купуєш черепашку за 73 гривні 60 копійок і ракетку для пінг-понгу за 82 гривні 70 копійок. Скільки треба заплатити за все разом?» |
| 41–45 | «Ракета коштує 30 гривень. Ти даєш 50 гривень. Скільки здачі?» | «Гроно винограду коштує 18 гривень. Ти даєш 20 гривень. Скільки здачі?» |
| 46–50 | «Скейт коштує 51 гривня. Ти даєш 100 гривень. Скільки здачі?» | «Ананас коштує 31 гривня. Ти даєш 50 гривень. Скільки здачі?» |
| 51–55 | «Ти купуєш 3 барабани по 60 гривень. Ти даєш 200 гривень. Скільки здачі?» | «Ти купуєш 5 труб по 31 гривня. Ти даєш 200 гривень. Скільки здачі?» |
| 56–60 | «Ти купуєш пару маракасів за 56 гривень і сову за 76 гривень. Ти даєш 200 гривень. Скільки здачі?» | «Ти купуєш 4 ананаси по 30 гривень. Ти даєш 200 гривень. Скільки здачі?» |
| 61–65 | «Ти купуєш 4 грона винограду по 33 гривні. Ти даєш 200 гривень. Скільки здачі?» | «Ти купуєш 4 кавуни по 37 гривень. Ти даєш 200 гривень. Скільки здачі?» |
| 66–70 | «Панда коштує 11 гривень 7 копійок. Поклади на тацю рівно стільки.» | «Ракетка для пінг-понгу коштує 12 гривень. Поклади на тацю рівно стільки.» |
| 71–75 | «Книжка коштує 2 гривні 78 копійок. Поклади на тацю рівно стільки.» | «Пара шкарпеток коштує 31 гривня. Поклади на тацю рівно стільки.» |


## 📄 docs/games/talk/math-star_path.md

### Зоряна Стежка — розмова з дитиною

Гра `math:star_path`; рівнів — 250, блоків по 5 — 50. Джерело: `game/src/games/math/talk.ts`.

#### Набори речень

##### Набір 1

1. На рівнях [від]–[до] [ім’я] прокладав/прокладала зоряну стежку за правилом, наприклад: [завдання 1]
2. Запитайте: «Як ти знаходиш наступну зірку на стежці?»
3. Запитайте: «Яке правило було найхитріше?»
4. Зробіть разом: викладіть ряд ґудзиків чи монет за правилом «щоразу на два більше» й продовжте його.
5. Тема для розмови: закономірності навколо — дні тижня, пори року, сходинки.

##### Набір 2

1. [ім’я] виконав/виконала нові завдання «Зоряної стежки», серед них: [завдання 2]
2. Запитайте: «Що буде після 2, 4, 6, 8?»
3. Запитайте: «Чи може стежка йти вниз — щоразу менше?»
4. Зробіть разом: рахуйте сходинки в під’їзді через одну: 2, 4, 6…
5. Тема для розмови: як зірки на небі складаються в сузір’я.

##### Набір 3

1. Цього тижня [ім’я] рахував/рахувала кроками на рівнях [від]–[до].
2. Запитайте: «Розкажи, як ти виконуєш таке завдання: [завдання 1]»
3. Запитайте: «Можеш придумати своє правило для стежки?»
4. Зробіть разом: заплескайте ритм: раз, два — пауза, і продовжте разом.
5. Тема для розмови: як рахують десятками, сотнями й навіщо.

##### Набір 4

1. [ім’я] уже бачить правило в ряді чисел: у грі були завдання на кшталт [завдання 1]
2. Запитайте: «Якщо щоразу додавати 5, яке буде п’яте число?»
3. Запитайте: «Як ти перевіряєш, що зірка правильна?»
4. Зробіть разом: увечері подивіться на небо й з’єднайте пальцем кілька зірок у фігуру.
5. Тема для розмови: чому зорі світять уночі, а вдень їх не видно.

##### Набір 5

1. На рівнях [від]–[до] [ім’я] вчився/вчилася продовжувати числові ряди.
2. Запитайте: «Що було найцікавіше на «Зоряній стежці» цього тижня?»
3. Запитайте: «Які ще ряди чисел ти знаєш?»
4. Зробіть разом: намалюйте стежку з зірок на папері й підпишіть числа за правилом.
5. Тема для розмови: як моряки колись знаходили дорогу за зорями.

#### Завдання кожного блоку (uk)

| Рівні | Завдання 1 | Завдання 2 |
|---|---|---|
| 1–5 | «Кожна наступна зірка на 1 більша. Прокладай стежку!» | «Кожна наступна зірка на 1 більша. Прокладай стежку!» |
| 6–10 | «Кожна наступна зірка на 1 більша. Прокладай стежку!» | «Кожна наступна зірка на 2 більша. Прокладай стежку!» |
| 11–15 | «Кожна наступна зірка на 5 більша. Прокладай стежку!» | «Кожна наступна зірка на 2 більша. Прокладай стежку!» |
| 16–20 | «Кожна наступна зірка на 5 більша. Прокладай стежку!» | «Кожна наступна зірка на 10 більша. Прокладай стежку!» |
| 21–25 | «Кожна наступна зірка на 10 більша. Прокладай стежку!» | «Кожна наступна зірка на 10 більша. Прокладай стежку!» |
| 26–30 | «Кожна наступна зірка на 3 більша. Прокладай стежку!» | «Кожна наступна зірка на 1 менша. Прокладай стежку!» |
| 31–35 | «Кожна наступна зірка на 1 менша. Прокладай стежку!» | «Кожна наступна зірка на 5 менша. Прокладай стежку!» |
| 36–40 | «Кожна наступна зірка на 3 більша. Прокладай стежку!» | «Кожна наступна зірка на 5 менша. Прокладай стежку!» |
| 41–45 | «Кожна наступна зірка на 3 більша. Прокладай стежку!» | «Кожна наступна зірка на 1 менша. Прокладай стежку!» |
| 46–50 | «Кожна наступна зірка на 1 менша. Прокладай стежку!» | «Кожна наступна зірка на 5 менша. Прокладай стежку!» |
| 51–55 | «Біжи тільки по числах, які діляться на 2» | «Біжи тільки по числах, які діляться на 10» |
| 56–60 | «Кожна наступна зірка на 6 більша. Прокладай стежку!» | «Кожна наступна зірка на 8 більша. Прокладай стежку!» |
| 61–65 | «Біжи тільки по числах, які діляться на 2» | «Кожна наступна зірка на 2 більша. Прокладай стежку!» |
| 66–70 | «Кожна наступна зірка на 6 більша. Прокладай стежку!» | «Біжи тільки по числах, які діляться на 10» |
| 71–75 | «Кожна наступна зірка на 2 більша. Прокладай стежку!» | «Біжи тільки по числах, які діляться на 3» |
| 76–80 | «Біжи тільки по непарних числах» | «Біжи тільки по парних числах» |
| 81–85 | «Біжи тільки по непарних числах» | «Біжи тільки по парних числах» |
| 86–90 | «Біжи тільки по числах від 52 до 68» | «Біжи тільки по числах від 50 до 80» |
| 91–95 | «Біжи тільки по числах від 46 до 66» | «Біжи тільки по числах від 11 до 30» |
| 96–100 | «Біжи тільки по числах, які діляться на 8» | «Кожна наступна зірка в 2 рази більша. Прокладай стежку!» |
| 101–105 | «Кожна наступна зірка в 2 рази менша. Прокладай стежку!» | «Біжи тільки по числах, які діляться на 9» |
| 106–110 | «Біжи тільки по числах, які діляться на 8» | «Кожна наступна зірка в 2 рази більша. Прокладай стежку!» |
| 111–115 | «Кожна наступна зірка в 2 рази менша. Прокладай стежку!» | «Біжи тільки по числах, які діляться на 9» |
| 116–120 | «Біжи тільки по прикладах, у яких виходить 8» | «Кожна наступна зірка в 2 рази більша. Прокладай стежку!» |
| 121–125 | «Біжи тільки по прикладах, у яких виходить 13» | «Біжи тільки по прикладах, у яких виходить 19» |
| 126–130 | «Біжи тільки по прикладах, у яких виходить 17» | «Біжи тільки по прикладах, у яких виходить 28» |
| 131–135 | «Біжи тільки по прикладах, у яких виходить 79» | «Біжи тільки по прикладах, у яких виходить 37» |
| 136–140 | «Біжи тільки по прикладах, у яких виходить 36» | «Біжи тільки по прикладах, у яких виходить 24» |
| 141–145 | «Біжи тільки по прикладах, у яких виходить 30» | «Біжи тільки по прикладах, у яких виходить 36» |
| 146–150 | «Кроки чергуються: −3, +5. Прокладай стежку!» | «Кроки чергуються: ×3, −1. Прокладай стежку!» |
| 151–155 | «Кроки чергуються: +2, ×2. Прокладай стежку!» | «Кроки чергуються: −3, +5. Прокладай стежку!» |
| 156–160 | «Кроки чергуються: +2, ×2. Прокладай стежку!» | «Кроки чергуються: −3, +5. Прокладай стежку!» |
| 161–165 | «Кроки чергуються: +10, −4. Прокладай стежку!» | «Кроки чергуються: +2, ×2. Прокладай стежку!» |
| 166–170 | «Кроки чергуються: ×3, −1. Прокладай стежку!» | «Кроки чергуються: +10, −4. Прокладай стежку!» |
| 171–175 | «Кожна наступна зірка на 0,5 більша. Прокладай стежку!» | «Біжи тільки по дробах, що дорівнюють 3/4» |
| 176–180 | «Кожна наступна зірка на 0,5 більша. Прокладай стежку!» | «Кожна наступна зірка на 0,25 більша. Прокладай стежку!» |
| 181–185 | «Кожна наступна зірка на 0,5 більша. Прокладай стежку!» | «Біжи тільки по дробах, що дорівнюють 3/4» |
| 186–190 | «Біжи тільки по дробах, що дорівнюють 1/3» | «Кожна наступна зірка на 0,25 більша. Прокладай стежку!» |
| 191–195 | «Кожна наступна зірка на 4 менша. Прокладай стежку!» | «Біжи тільки по числах, які діляться на 3» |
| 196–200 | «Кожна наступна зірка на 4 менша. Прокладай стежку!» | «Біжи тільки по числах, які діляться на 4» |
| 201–205 | «Біжи тільки по числах, які діляться на 3» | «Кожна наступна зірка на 3 менша. Прокладай стежку!» |
| 206–210 | «Кожна наступна зірка на 4 менша. Прокладай стежку!» | «Кроки чергуються: +2, +3, −1. Прокладай стежку!» |
| 211–215 | «Кроки чергуються: +2, +3, −1. Прокладай стежку!» | «Кроки чергуються: ×2, +1, −3. Прокладай стежку!» |
| 216–220 | «Кроки чергуються: +2, +3, −1. Прокладай стежку!» | «Кроки чергуються: ×2, +1, −3. Прокладай стежку!» |
| 221–225 | «Кроки чергуються: +2, +3, −1. Прокладай стежку!» | «Кроки чергуються: ×2, +1, −3. Прокладай стежку!» |
| 226–230 | «Кроки чергуються: +2, +3, −1. Прокладай стежку!» | «Кроки чергуються: ×2, +1, −3. Прокладай стежку!» |
| 231–235 | «Кроки чергуються: +10, −5, ×2. Прокладай стежку!» | «Кожна наступна зірка на 10 більша. Прокладай стежку!» |
| 236–240 | «Біжи тільки по числах від 20 до 46» | «Біжи тільки по числах від 58 до 76» |
| 241–245 | «Біжи тільки по дробах, що дорівнюють 3/4» | «Кожна наступна зірка на 4 менша. Прокладай стежку!» |
| 246–250 | «Біжи тільки по числах від 53 до 77» | «Біжи тільки по числах від 40 до 70» |


## 📄 docs/games/talk/math-sub.md

### Віднімання — розмова з дитиною

Гра `math:sub`; рівнів — 250, блоків по 5 — 50. Джерело: `game/src/games/math/talk.ts`.

#### Набори речень

##### Набір 1

1. На рівнях [від]–[до] [ім’я] віднімав/віднімала, наприклад: [завдання 1]
2. Запитайте: «Що буває, коли щось забирають: стає більше чи менше?»
3. Запитайте: «Як ти рахуєш: відлічуєш назад чи думаєш, скільки бракує?»
4. Зробіть разом: покладіть на стіл 10 горіхів, сховайте кілька під долоню — нехай дитина вгадає, скільки сховано.
5. Тема для розмови: де ми щодня віднімаємо — решта в магазині, з’їдені цукерки, години до сну.

##### Набір 2

1. [ім’я] розв’язав/розв’язала нові приклади на віднімання, серед них: [завдання 2]
2. Запитайте: «Якщо від числа відняти саме це число, скільки залишиться?»
3. Запитайте: «Яка різниця між 10 і 7? А між 100 і 97?»
4. Зробіть разом: пограйте в «автобус» — іграшки виходять на зупинках, а дитина рахує, скільки їде далі.
5. Тема для розмови: віднімання перевіряють додаванням. Спробуйте разом на одному прикладі.

##### Набір 3

1. Цього тижня [ім’я] тренувався/тренувалася віднімати на рівнях [від]–[до].
2. Запитайте: «Розкажи, як ти розв’язуєш такий приклад: [завдання 1]»
3. Запитайте: «Що легше: додавати чи віднімати? Чому так?»
4. Зробіть разом: увечері порахуйте, скільки днів лишилося до свята чи дня народження.
5. Тема для розмови: як змінюється кількість, коли ділишся — скільки лишиться, якщо віддати другові два печива.

##### Набір 4

1. [ім’я] уже впевнено віднімав/віднімала: у грі були приклади на кшталт [завдання 1]
2. Запитайте: «Придумаєш приклад на віднімання, щоб відповідь була 5?»
3. Запитайте: «Як перевірити відповідь, не рахуючи все заново?»
4. Зробіть разом: на кухні відміряйте склянку води й відлийте половину — скільки залишилося?
5. Тема для розмови: що таке «решта» в магазині й навіщо її рахувати.

##### Набір 5

1. На рівнях [від]–[до] [ім’я] вчився/вчилася забирати й рахувати, що залишилось.
2. Запитайте: «Що було найважче у «Відніманні» цього тижня?»
3. Запитайте: «Якби в тебе було 20 наліпок і ти подарував/подарувала половину, скільки б лишилося?»
4. Зробіть разом: прибираючи іграшки, рахуйте, скільки ще лишилося на підлозі.
5. Тема для розмови: як рахують зворотний відлік перед стартом ракети.

#### Завдання кожного блоку (uk)

| Рівні | Завдання 1 | Завдання 2 |
|---|---|---|
| 1–5 | «Скільки буде 2 − 1?» | «Скільки буде 8 − 6?» |
| 6–10 | «Скільки буде 10 − 1 − 2 − 1?» | «Скільки буде 6 − 3 − 2?» |
| 11–15 | «Скільки буде 15 − 9?» | «Скільки буде 10 − 4 − 3 − 1?» |
| 16–20 | «Скільки буде 43 − 3?» | «Скільки буде 14 − 8?» |
| 21–25 | «Скільки буде 40 − 8?» | «Скільки буде 89 − 8?» |
| 26–30 | «Скільки буде 47 − 3 − 4?» | «Скільки буде 88 − 58 − 22?» |
| 31–35 | «Скільки буде 850 − 210?» | «Скільки буде 91 − 5 − 7?» |
| 36–40 | «Скільки буде 479 − 7 − 2?» | «Скільки буде 837 − 5 − 1?» |
| 41–45 | «Скільки буде 672 − 629 − 6?» | «Скільки буде 372 − 7?» |
| 46–50 | «Скільки буде 5300 − 3400?» | «Скільки буде 4600 − 4600?» |
| 51–55 | «Скільки буде 6970 − 1230?» | «Скільки буде 2800 − 2100?» |
| 56–60 | «Скільки буде 52 000 − 34 000?» | «Скільки буде 8827 − 364 − 958?» |
| 61–65 | «Скільки буде 790 000 − 75 000 − 57 000 − 23 000?» | «Скільки буде 190 000 − 20 000?» |
| 66–70 | «Скільки буде 1 − 3?» | «Скільки буде 5 − 9?» |
| 71–75 | «Скільки буде 3 − (−2)?» | «Скільки буде −4 − (−2)?» |
| 76–80 | «Скільки буде 40 − 80?» | «Скільки буде −10 − 30?» |
| 81–85 | «Скільки буде −3 − 4 − 2?» | «Скільки буде −40 − 50?» |
| 86–90 | «Скільки буде 340 − (−260) − 380?» | «Скільки буде −5 − (−9) − 3?» |
| 91–95 | «Скільки буде 345 − (−124)?» | «Скільки буде −180 − 560 − (−810)?» |
| 96–100 | «Скільки буде −80 000 − 4000?» | «Скільки буде 480 − (−1140) − (−4950) − 3760?» |
| 101–105 | «Скільки буде 0,2 − 0,1?» | «Скільки буде 5200 − (−64 000) − (−60 000)?» |
| 106–110 | «Скільки буде 3,4 − 0,5?» | «Скільки буде 0,7 − 0,4 − 0,1?» |
| 111–115 | «Скільки буде 9 − 8,2 − 0,6?» | «Скільки буде 3,4 − 3?» |
| 116–120 | «Скільки буде 4,45 − 1,7 − 0,4?» | «Скільки буде 8,2 − 5 − 2,7?» |
| 121–125 | «Скільки буде 20,78 − 10,33 − 3,6 − 1?» | «Скільки буде 17,23 − 6,2 − 4 − 2,1?» |
| 126–130 | «Скільки буде 16,8 − 13 − 1,8?» | «Скільки буде 3,1 − 2,435 − 0,115?» |
| 131–135 | «Скільки буде 1,6245 − 0,8245?» | «Скільки буде 11,45 − 6 − 0,8?» |
| 136–140 | «Скільки буде 4,455 − 3 − 0,795 − 0,1305?» | «Скільки буде 2,0475 − 1,7585?» |
| 141–145 | «Скільки буде 3,6 − 5,7?» | «Скільки буде −5,4 − 1,3?» |
| 146–150 | «Скільки буде 2,19 − (−3,46) − 4,78?» | «Скільки буде 4,1 − (−1,4)?» |
| 151–155 | «Скільки буде 0,425 − 3,125 − (−3,1)?» | «Скільки буде −3,01 − (−5,41)?» |
| 156–160 | «Скільки буде 1,15 − 2,75 − (−3,6815) − (−3,6)?» | «Скільки буде 2,4 − (−1,225) − (−0,85)?» |
| 161–165 | «Скільки буде 10/11 − 1/11?» | «Скільки буде 2/11 − 1/11?» |
| 166–170 | «Скільки буде 13/14 − 3/14 − 3/14?» | «Скільки буде 13/14 − 5/14 − 1/14?» |
| 171–175 | «Скільки буде 5/12 − 1/4?» | «Скільки буде 1/2 − 1/6 − 1/8?» |
| 176–180 | «Скільки буде 2/5 − 1/4?» | «Скільки буде 1/3 − 1/7?» |
| 181–185 | «Скільки буде 3/5 − 2/5 − 1/10?» | «Скільки буде 1/2 − 1/4 − 1/8?» |
| 186–190 | «Скільки буде 1 − 2/3?» | «Скільки буде 1 − 2/5?» |
| 191–195 | «Скільки буде 2 9/10 − 2 3/5?» | «Скільки буде 3 − 4/5?» |
| 196–200 | «Скільки буде −6/7 − (−5/7)?» | «Скільки буде 3 1/6 − 1 1/2 − 1 1/2?» |
| 201–205 | «Скільки буде −1/3 − (−1/12)?» | «Скільки буде 7/10 − (−1/5)?» |
| 206–210 | «Скільки буде 3/5 − (−1/4)?» | «Скільки буде −1/3 − (−1/6)?» |
| 211–215 | «Скільки буде 3 3/10 − 3 3/5?» | «Скільки буде 1/8 − 2/3 − (−1/3)?» |
| 216–220 | «Скільки буде 4,5 − 2/5?» | «Скільки буде 2 1/2 − 3 1/6?» |
| 221–225 | «Скільки буде 7/8 − 0,56?» | «Скільки буде 5,6 − 3/4?» |
| 226–230 | «Скільки буде 7,52 − 7 − 3/10?» | «Скільки буде 9 − 4,7 − 7/10?» |
| 231–235 | «Скільки буде 5,72 − 3 − 2 − 1/2?» | «Скільки буде 5 − 3,66 − 3/25?» |
| 236–240 | «Скільки буде 10 − 5 − 1,1 − 0,7 − 3/5?» | «Скільки буде 5 − 1,3 − 1 − 4/5?» |
| 241–245 | «Скільки буде 0,4 − (−7/10)?» | «Скільки буде −1/2 − 0,4?» |
| 246–250 | «Скільки буде 3,34 − 3/10 − (−2)?» | «Скільки буде 5,3 − (−4/5)?» |


## 📄 docs/games/talk/math-word_problems.md

### Задачі — розмова з дитиною

Гра `math:word_problems`; рівнів — 62, блоків по 5 — 13. Джерело: `game/src/games/math/talk.ts`.

#### Набори речень

##### Набір 1

1. На рівнях [від]–[до] [ім’я] розв’язував/розв’язувала задачі з життя, наприклад: [завдання 1]
2. Запитайте: «Як ти розумієш, що треба робити: додавати чи віднімати?»
3. Запитайте: «Яке слово в задачі підказує дію?»
4. Зробіть разом: складіть задачу про вашу родину — скільки тарілок треба на вечерю.
5. Тема для розмови: математика в житті — де дорослі щодня розв’язують задачі.

##### Набір 2

1. [ім’я] розв’язав/розв’язала нові задачі, серед них: [завдання 2]
2. Запитайте: «Що в задачі відомо, а що треба знайти?»
3. Запитайте: «Можна намалювати задачу, щоб її було легше розв’язати?»
4. Зробіть разом: розіграйте задачу з іграшками — нехай вони «купують» і «діляться».
5. Тема для розмови: як інженери й лікарі використовують задачі в роботі.

##### Набір 3

1. Цього тижня [ім’я] перетворював/перетворювала історії на приклади на рівнях [від]–[до].
2. Запитайте: «Розкажи, як ти розв’язуєш таку задачу: [завдання 1]»
3. Запитайте: «Як перевірити, що відповідь має сенс?»
4. Зробіть разом: у дорозі вигадуйте одне одному задачі про те, що бачите у вікні.
5. Тема для розмови: як скласти задачу, щоб її цікаво було розв’язувати.

##### Набір 4

1. [ім’я] уважно читав/читала умову: у грі були задачі на кшталт [завдання 1]
2. Запитайте: «Придумаєш задачу для мене про своїх друзів?»
3. Запитайте: «Що ти робиш, коли задача здається складною?»
4. Зробіть разом: під час прогулянки порахуйте, скільки часу піде на дорогу туди й назад.
5. Тема для розмови: чому важливо уважно читати й слухати до кінця.

##### Набір 5

1. На рівнях [від]–[до] [ім’я] вчився/вчилася бачити математику в звичайних історіях.
2. Запитайте: «Яка задача цього тижня була найсмішніша?»
3. Запитайте: «Якщо в тебе 5 цукерок і ти пригостиш двох друзів, скільки лишиться?»
4. Зробіть разом: спечіть щось за рецептом і розв’яжіть задачу: що, якщо гостей удвічі більше?
5. Тема для розмови: що таке план і як розкласти велику справу на кроки.

#### Завдання кожного блоку (uk)

| Рівні | Завдання 1 | Завдання 2 |
|---|---|---|
| 1–5 | «На гілці сиділо 3 пташки. Прилетіло ще 2. Скільки пташок стало на гілці?» | «На столі 3 машинки, а в кошику — ще 2. Скільки всього машинок?» |
| 6–10 | «Остап мав 7 кульок. 2 з них він роздав друзям. Скільки кульок лишилось?» | «Ганнуся мала 8 кульок. 2 з них вона роздала друзям. Скільки кульок лишилось?» |
| 11–15 | «В автобусі їхало 11 пасажирів. На зупинці вийшло 5. Скільки пасажирів лишилось в автобусі?» | «У класі 7 хлопчиків і 5 дівчаток. Скільки дітей у класі?» |
| 16–20 | «У пакеті було 16 цукерок. Діти з’їли 4. Скільки цукерок лишилось у пакеті?» | «У пакеті було 18 цукерок. Діти з’їли 8. Скільки цукерок лишилось у пакеті?» |
| 21–25 | «Іграшка коштувала 15 гривень, а потім подешевшала на 7. Скільки гривень вона коштує тепер?» | «Сік коштує 14 гривень, а булочка — 4. Скільки гривень коштують сік і булочка разом?» |
| 26–30 | «Злата має 25 гривень. Лялька коштує 33. Скільки гривень їй не вистачає?» | «Торт коштував 47 гривень, а потім подешевшав на 9. Скільки гривень він коштує тепер?» |
| 31–35 | «12 цукерок порівну поділили між 3 друзями. Скільки цукерок отримав кожен друг?» | «У кожній коробці — по 3 олівці. Скільки олівців у 4 коробках?» |
| 36–40 | «16 тістечок порівну поділили між 4 гостями. Скільки тістечок отримав кожен гість?» | «12 квіток розклали по 3 у кожен букет. Скільки вийшло букетів?» |
| 41–45 | «У 4 коробках — по 4 олівці, і ще 6 лежать окремо. Скільки всього олівців?» | «12 цукерок порівну поділили між 3 дітьми. Кожна дитина одразу з’їла 2. Скільки цукерок лишилося в кожної дитини?» |
| 46–50 | «У 5 вазах — по 7 квіток, і ще 6 стоять окремо. Скільки всього квіток?» | «Максим купив 3 кульки по 7 гривень і дав продавчині 50 гривень. Скільки гривень здачі він отримає?» |
| 51–55 | «Софія задумала число, додала до нього 14 і отримала 29. Яке число задумала Софія?» | «За одну годину велосипедист проїжджає 15 кілометрів. Скільки кілометрів він проїде за 4 години?» |
| 56–60 | «Уранці продали 19 квитків, а ввечері — на 10 більше. Скільки квитків продали за день?» | «Данило задумав число, поділив його на 2 і отримав 10. Яке число задумав Данило?» |
| 61–62 | «Леся купила 2 зошити по 5 гривень і пенал за 23 гривні. Скільки гривень вона заплатила?» | «У суботу Данило пробіг 38 кіл, а у неділю — на 7 більше. Скільки кіл він пробіг за два дні?» |


## 📄 docs/games/talk/nature-seasons.md

### Пори року і місяці — розмова з дитиною

Гра `nature:seasons`; рівнів — 12, блоків по 5 — 3. Джерело: `game/src/games/nature/talk.ts`.

#### Набори речень

##### Набір 1

1. На рівнях [від]–[до] [ім’я] вивчав/вивчала пори року й місяці, наприклад: [завдання 1]
2. Запитайте: «Яка пора року зараз і як ти це знаєш?»
3. Запитайте: «Яка пора року тобі найбільше до вподоби й чому?»
4. Зробіть разом: на прогулянці пошукайте прикмети пори року — листя, сніг, бруньки, птахів.
5. Тема для розмови: чому взимку холодно, а влітку тепло.

##### Набір 2

1. [ім’я] розставляв/розставляла місяці по порядку й шукав/шукала прикмети сезонів, серед завдань було: [завдання 2]
2. Запитайте: «У якому місяці твій день народження? Яка це пора року?»
3. Запитайте: «Що змінюється в природі навесні?»
4. Зробіть разом: зробіть календар родини — позначте дні народження й свята за місяцями.
5. Тема для розмови: які свята святкують у різні пори року.

##### Набір 3

1. Цього тижня [ім’я] мандрував/мандрувала порами року на рівнях [від]–[до].
2. Запитайте: «Розкажи про завдання з гри: [завдання 1]»
3. Запитайте: «Що ми одягаємо взимку, а що — влітку?»
4. Зробіть разом: намалюйте одне дерево чотири рази — взимку, навесні, влітку й восени.
5. Тема для розмови: що роблять тварини взимку — сплять, змінюють хутро, відлітають.

##### Набір 4

1. [ім’я] уже знає порядок місяців: у грі були завдання на кшталт [завдання 1]
2. Запитайте: «Який місяць іде після березня? А перед вереснем?»
3. Запитайте: «Скільки місяців у році й скільки в кожній порі?»
4. Зробіть разом: вивчіть разом віршик чи лічилку про місяці.
5. Тема для розмови: які фрукти й овочі достигають у різні пори року.

##### Набір 5

1. На рівнях [від]–[до] [ім’я] вчився/вчилася бачити, як змінюється рік.
2. Запитайте: «Що було найцікавіше в «Порах року й місяцях» цього тижня?»
3. Запитайте: «Що ти хотів би/хотіла б зробити наступного літа?»
4. Зробіть разом: посадіть цибулину чи насінину й записуйте, як вона росте за місяцями.
5. Тема для розмови: чому в деяких країнах немає зими.

#### Завдання кожного блоку (uk)

| Рівні | Завдання 1 | Завдання 2 |
|---|---|---|
| 1–5 | «Коли птахи повертаються з вирію?» | «Коли достигають кавуни?» |
| 6–10 | «Який місяць іде перед листопадом?» | «Який місяць настає після січня?» |
| 11–12 | «Яка пора року йде перед літом?» | «Постав пори року по порядку. Почни з осені.» |


## 📄 docs/legal/README.md

### Юридичні документи

Внутрішні документи, які вимагає закон. Публічні тексти (політика, умови) — `website/src/legal/<мова>/`.

| Документ | Навіщо | Стан |
|---|---|---|
| [`data-retention-policy.md`](data-retention-policy.md) | COPPA, 16 CFR § 312.10: письмова політика зберігання даних дітей (стислий виклад — у політиці конфіденційності, §7) | чернетка, підписує власник |
| [`information-security-program.md`](information-security-program.md) | COPPA, 16 CFR § 312.8(b): письмова програма захисту даних дітей | чернетка, підписує власник |
| [`how-to-adopt.md`](how-to-adopt.md) | Що означає «підписати» ці документи, по кроках | чинний |

Юрист їх не читав. Англійською, бо їх показують американському регуляторові. Міняється те, що збираємо, де лежить чи хто отримує, — міняються і вони, і політика (`LEGAL_UPDATED`).


## 📄 docs/legal/data-retention-policy.md

### Children's data retention policy (COPPA, 16 CFR § 312.10)

**Draft — in force once adopted by the operator.** Adopted on: ____ · by: ____ · next review: ____ (at least once a year).

Pulsar Kids keeps a child's personal information only as long as reasonably necessary for the purpose it was collected for, never indefinitely, and deletes it so that it cannot be recovered from the live service. The summary for parents is in the privacy policy, sections 3 and 7.

#### What, why, how long

| Information | Purpose and business need | Deleted | How |
|---|---|---|---|
| Profile: name or nickname, sign-in nickname, PIN, gender, year and month of birth, theme, settings | Sign-in; tasks for the age; grammar of the texts | With the profile or the account | Parent in the cabinet, or on request; `wk_children` and what cascades from it |
| Play data: progress, rewards, goals, play time, journals, task quality, touches of locked games | Progress on every device; screen-time limits; showing the parent how it goes | With the profile or the account | Cascade from `wk_children` |
| Facts of the games told since the last weekly report (numbers from our list; only where the plan has the report and it is on) | Retelling one or two to the parent | When the next weekly report is made; with the profile or the account | `wk_child_facts`, emptied by `DigestService`; cascade from `wk_children` |
| Voice recording and the words recognised | Reading aloud: telling which syllable was read differently | At once, when the answer is given | Memory of one request only; never written to the database, a file or a log |
| A friend's first name in an invitation (optional) | Showing the child whom the gift waits for | With the inviting account | Cascade from `wk_parents` |
| Weekly report as sent (child's name and the story of the week: totals, what was learned, what to repeat, facts) | Proof of what was sent; answering a parent | 24 months, or with the account | `wk_mail_log`; `wk_mail_outbox` — 90 days |
| Random device identifier (quick access, server-side statistics) | Not offering the icon twice; counting screens without identifying | Server row: with the account. Google Analytics: 14 months, as a keyed hash | Cascade; property setting |
| Backups | Recovering the service | 14 days (the newest copy is always kept) | `db-backup.yml`, encrypted, Google Drive |

#### Deletion on request

A parent deletes a profile or the account in the cabinet, or writes to hello@pulsarkids.com; a request is carried out within 30 days. Deleting the account also cancels the subscription and deletes the Stripe customer and the Auth0 user (`docs/architecture/account-erasure.md`). Invoices stay at Stripe as tax law requires; they hold no child's data.

#### Open — to be decided before adoption

1. **Inactive accounts.** Deleted after a fixed period: 24 months without opening, a letter at least 30 days before (`inactive-accounts.feature`) — built; switch it on in the admin area («Налаштування» → «Розсилка» → «Неактивні акаунти»). Until it is on, this policy does not meet the ban on indefinite retention.
2. **The development database** (`pulsar_dev`) began as a copy of production: a deletion there does not follow. Empty it or fill it with invented data.
3. **The old database at Neon (USA)**, left after the move of 2026-10-26: confirm it is deleted.
4. **A dump on the server**, `/var/backups/pulsar/before-old-billing-drop-2026-11-26*`: delete.
5. **Invitations mailed before 2026-12-02** still hold friends' addresses: deleted by `schema.sql` with the next deploy.
6. **Sounds of texts** (`wk_tts_cache`) have no period; a family goal or a friend's first name may be among them. Proposed: 12 months.
7. Columns `wk_children.password` and `wk_children.email` are not asked for by the game: empty and drop.


## 📄 docs/legal/how-to-adopt.md

### Як «підписати» документи

Нікуди нічого надсилати чи реєструвати не треба. Закон США про дитячі дані (COPPA) вимагає, щоб у Pulsar Kids **були два письмові документи, які власник прийняв**: [`data-retention-policy.md`](data-retention-policy.md) і [`information-security-program.md`](information-security-program.md). Доки рядок угорі порожній, це чернетки.

1. Прочитати обидва й переконатися, що там правда. Що не так — виправити до прийняття.
2. Заповнити рядок угорі: `Adopted on` — дата, `by` — ім'я власника, `next review` — не пізніше ніж за рік.
3. Зберегти (коміт — доказ дати). Надійніше — ще роздрукувати, підписати ручкою й тримати скан у папці юридичних документів.
4. Поступово заповнити таблицю договорів із сервісами в програмі захисту (розділ 5).
5. Раз на рік: переглянути, вписати рядок у «Record of reviews», поставити нову дату.

**До деплою:** політика конфіденційності (§9) каже, що письмова програма вже є.

Юристу варто показати обидва, але чекати на нього не обов'язково.


## 📄 docs/legal/information-security-program.md

### Information security program for children's data (COPPA, 16 CFR § 312.8(b))

**Draft — in force once adopted by the operator.** Adopted on: ____ · by: ____ · next review: ____ (at least once a year).

Proportionate to a one-person operator and to the data held: no card data, no photos, no location, no stored voice.

#### 1. Coordinator

Coordinator of the program: the operator of Pulsar Kids, hello@pulsarkids.com.

#### 2. Safeguards in place

| Area | Safeguard | Where |
|---|---|---|
| Transport | HTTPS only, HSTS two years | `scripts/aws/Caddyfile` |
| Database | PostgreSQL listens on localhost only; a role of its own for each environment | `docs/architecture/environment.md` |
| Parents' sign-in | Auth0; no password reaches Pulsar Kids; sign out on all devices | `code-guide/sync-and-auth.md` |
| Access to a child's data | A session of the family only; a child's session cannot delete, pay or change the account | `ApiTest` |
| Admin area | One shared key, compared in constant time | `http/Requests.java` |
| Third-party keys | AES-256-GCM, key derived by scrypt | `core/Secrets.java` |
| Payments | Cards are typed into Stripe's window and never reach Pulsar Kids | `billing.md` |
| Voice | A parent's permission checked by the server on every request; nothing written | `SpeechController` |
| Child-directed pages | No third-party scripts, pixels or fonts | `code-guide/analytics.md` |
| Site log | Written without IP address, query and cookies; 30 days | `Caddyfile` |
| Backups | Nightly, encrypted (AES-256, PBKDF2), 14 days | `docs/architecture/backups.md` |
| Development | Tests and architecture rules; secrets outside the repository; production database changed only with the owner's approval | `CLAUDE.md` |

#### 3. Risks known on 2026-12-01

| Risk | Level | Measure | Done |
|---|---|---|---|
| Child's PIN in plain text | High | Salted hash (Argon2id keyed with a server secret, `core/Pins`) | ☑ in code, goes live with the next deploy |
| No limit on PIN attempts; nicknames can be guessed | High | 5 wrong codes per child, 20 per address, then 15 minutes (`ChildLoginService`) | ☑ in code |
| A child with no PIN signs in by the nickname alone | High | Sign-in by nickname only with a PIN | ☑ in code |
| A child's session receives the whole family's save (siblings' profiles and PINs) | High | Return only the child's own profile to a child's session; it saves only its own game | ☑ in code |
| One shared admin key, no second factor, no log of who saw what | Medium | Sign-in of the owner through Auth0 with a second factor | ☐ |
| `pulsar_dev` holds copied production data | Medium | Invented data | ☐ |
| Single server | Medium | Restore drill twice a year | ☐ |
| Encryption of the server's disk not confirmed | Medium | Check the EBS volume | ☐ |

#### 4. Assessment, testing, review

- Risks are assessed at least once a year and whenever a new kind of data, service or provider appears.
- Every deploy runs the automated tests. Twice a year: a restore of a backup, a review of who has access (AWS, GitHub, Google, Auth0, Stripe, Resend, Brevo, ImprovMX, Meta), two-factor sign-in confirmed on each.
- The result of each review is written below.

#### 5. Providers

Before a provider receives children's data: its written assurance of confidentiality and security is obtained and kept (data processing agreement), and the privacy policy names it. Table of agreements — to be filled in by the operator:

| Provider | Children's data it receives | Agreement on file (date) |
|---|---|---|
| Amazon Web Services | all (hosting) | ☐ |
| Google Cloud (speech) | texts; a recording, with permission | ☐ |
| Google (Drive, Analytics) | encrypted backup; statistics without identity | ☐ |
| GitHub | the database in transit during the backup | ☐ |
| Resend | weekly report (child's name, totals) | ☐ |
| Brevo | none about a child (address, language, plan, dates, «has played») | ✅ 2026-12-07 — DPA = Appendix 3 of Brevo's Terms of Use, accepted with the account |
| Auth0, Stripe, ImprovMX, Meta | none about a child | ☐ |

#### 6. Incident

1. Contain: revoke keys, sign everyone out, close the access.
2. Write down: when, what data, how many families, which countries.
3. Within 72 hours of becoming aware — the supervisory authority (UODO) unless a risk is unlikely (GDPR art. 33); families without undue delay when the risk is high (art. 34); US states and Quebec by their own law — ask counsel.
4. Correct and add to section 3.

#### 7. Record of reviews

| Date | Who | What was found | What changed |
|---|---|---|---|


## 📄 docs/testing/README.md

### Тестування Pulsar Kids

Усе про те, як ми перевіряємо застосунок: що перевіряє кожен рівень, як його запустити, коли запускати і які скіли QA для цього є.

#### Документи цієї папки

| Файл | Про що |
|---|---|
| `README.md` | Карта: усі рівні, команди, коли що запускати, скіли QA |
| [`business-specs-and-code.md`](business-specs-and-code.md) | Бізнес-специфікації Gherkin на двох рівнях (Cucumber для API, Playwright-BDD у браузері), ArchUnit, PITest, знімок обличчя API, JaCoCo, цикл Spec-First |
| [`ui-layout.md`](ui-layout.md) | Розкладка на телефонах, планшеті й десктопах: пристрої, геометричні правила, доступність axe-core, еталонні знімки, звідки відомо, «як має бути» |
| [`research-tools.md`](research-tools.md) | Дослідження готових інструментів і скілів (2026-12-11): що взяли, що ні і чому |

Поруч, в інших папках:
- `docs/specs/` — самі бізнес-специфікації (`features/*.feature`) і правила їх письма;
- `docs/test-cases/` — ручні тест-кейси того, що машини ще не перевіряють.

#### Рівні перевірок

| # | Рівень | Що ловить | Де | Команда (з `pulsar-kids/`) | Коли |
|---|---|---|---|---|---|
| 1 | Модульні тести гри, сайту, пакетів | Логіка: генератори завдань, підказки, ціни, мови, SEO | `game/tests/`, `website/tests/`, `packages/*/tests` (`node:test`) | `npm test`; один файл: `cd game && node --test tests/<файл>.test.ts` | Після зміни логіки — лише свій файл; усе — наприкінці задачі |
| 2 | Перевірка вмісту ігор | Кожен генератор на кожному кроці: без помилок, без «не», досить різних завдань | `game/tests/content.check.mjs` | `npm run check:content` | Після зміни гри чи її завдань |
| 3 | API по HTTP | Усе API як клієнт: адреси, відповіді, оплата в пісочниці Stripe | `api/src/test/…/ApiTest.java` | `(cd api && mvn test)`; частина: `mvn -Dtest=…` | Після зміни API |
| 4 | Бізнес-специфікації `@api` | Правила бізнесу, погоджені власником, на рівні API | `docs/specs/features/*.feature` + `api/…/bdd/*Steps.java` (Cucumber) | у `mvn test`; швидко: `mvn test -Dtest=BddTest` | Нова фіча — спершу `.feature` |
| 5 | Бізнес-специфікації `@ui` | Ті самі правила в справжньому браузері на телефоні проти справжнього API | `game/e2e/steps/` (Playwright-BDD) | `npm run e2e -w @pulsar/game` | Після зміни екрана, який описує сценарій |
| 6 | **Розкладка на пристроях** | Поїхала верстка: сторінка ширша за екран, поля не в одну лінію, щось налазить, обрізаний текст, дрібні цілі, порушення доступності, зміна вигляду | `game/e2e/layout/` (Playwright + axe-core) | `npm run e2e:layout -w @pulsar/game` | Після зміни вигляду кабінету, входу, сайту, вікон; перед деплоєм такої зміни |
| 7 | ArchUnit | Форма коду API: шари, цикли, де живуть контролери | `api/…/architecture/ArchitectureTest.java` | у `mvn test` | Завжди з `mvn test` |
| 8 | Знімок обличчя API | Рефакторинг, що непомітно змінив адресу, відповідь чи текст | `api/…/ContractSnapshotTest` | у `mvn test` | Переміщення й рефакторинг |
| 9 | PITest (мутації) | Тести, які нічого не ловлять | `api/pom.xml`, профіль `pitest` | `mvn -Ppitest test-compile org.pitest:pitest-maven:mutationCoverage` (з `api/`) | Нові правила в `core`/`mail.core`; у CI — `quality.yml` |
| 10 | Типи | Помилки типів у грі й на сайті | `tsc -b` | `npm run build` | Перед кожним комітом коду фронтенду |
| 11 | Ручні тест-кейси | Те, що ще не автоматизовано | `docs/test-cases/` | вручну | Пишуться разом зі зміною поведінки |

**Принцип:** після кожної правки запускається лише те, що вона зачепила (один файл, один пристрій, одна сторінка). Повний набір — наприкінці задачі й перед деплоєм.

#### Запуск: `scripts/test.sh`

Один скрипт для всіх рівнів, зроблений як `deploy.sh`: питає один раз, потім усе йде саме.

```bash
./scripts/test.sh                                 # меню: де (тут / GitHub) → що → на яких пристроях → Enter
./scripts/test.sh here unit api -y                # без меню
./scripts/test.sh here layout --layout quick -y   # розкладка лише на iPhone SE + десктоп Chrome
./scripts/test.sh github e2e layout               # на GitHub: багато машин паралельно, Mac вільний
```

| Набір | Що | Рівень з таблиці вище |
|---|---|---|
| `types` | `tsc -b` гри й сайту | 10 |
| `unit` | `npm test` | 1 |
| `content` | `npm run check:content` | 2 |
| `api` | `mvn test`: HTTP, сценарії `@api`, ArchUnit, знімок API | 3, 4, 7, 8 |
| `pitest` | мутації | 9 |
| `e2e` | сценарії `@ui` у браузері | 5 |
| `layout` | розкладка на пристроях + axe | 6 |

У меню вже позначено те, чого торкались зміни гілки (порівняно з `origin/<гілка>` і незакоміченим).

**Тут (на Mac)** перевіряється робоча тека як є, разом із незакоміченим. Порядок задає Maven:
- `types`, `unit`, `content` стартують одразу;
- `api` (`mvn test`) один раз збирає API;
- після нього з тих самих класів піднімаються два одноразові API: 4390 для `e2e`, 4393 для `layout`;
- `pitest` і `e2e` ідуть поруч, `layout` після `e2e`: два браузерні прогони на одному Mac заважають один одному і дають хибне червоне.

На кожну перевірку живий рядок (що робить, скільки минуло, скільки лишилось). Логи: `.test-runs/last/<набір>.log`. Час кожного набору скрипт запам'ятовує в `.test-times`, щоб оцінка «скільки лишилось» була точною.

**На GitHub** перевіряється **останній пуш** гілки: незакомічене туди не потрапляє, скрипт про це попереджає. Запускається `tests.yml` («Run workflow»), і скрипт стежить за ним так само, як `deploy.sh` за деплоєм. Перший запуск можливий лише після того, як `tests.yml` потрапить у `main`: так GitHub дозволяє запускати вручну лише workflow з головної гілки.

#### Тести під час деплою: «Тести+»

У меню `deploy.sh` є пункт **«Тести+»** (за замовчуванням вимкнений): браузерні сценарії і розкладка на 8 пристроях, і деплой **чекає** на них.

| Куди деплой | Де йдуть «Тести+» | Як |
|---|---|---|
| dev | тут, перед збіркою | `scripts/test.sh here e2e layout` (+ `unit`/`api` того, що йде); червоне зупиняє деплой |
| prod | на GitHub, паралельно зі звичайними перевірками | рядок `Checks: e2e layout` у коміті → `deploy.yml` передає його в `tests.yml`; продакшн не деплоїться, поки вони не зелені |
| dev + prod | на GitHub для продакшну | dev іде звідси без них, як і раніше (це копія розробника) |

**Поки розкладка червона (31 проблема, `ui-layout.md`), «Тести+» не пропустять деплой.** Спершу виправити знайдене.

##### Тести тут: «Лише зміни» чи «Повний регрес» (з 2026-12-14)

Коли тести йдуть на цьому Mac (деплой «Звідси», `--local-checks`, «Тести+» для dev), `deploy.sh` питає один раз, разом з рештою, **скільки** тестувати (`--changed` / `--full` без меню):

| Обсяг | Що йде (`scripts/test.sh --scope changed\|full`) |
|---|---|
| **Лише зміни** (за замовчуванням) | `unit` — лише змінені воркспейси (змінено `packages/` чи `pulsar-kids-ui/` → ще сайт і гра), тести `scripts/` лише коли вони змінились; `api` — тест-класи змінених класів (`<Клас>Test`), ArchUnit і `MessagesTest` завжди, `ApiTest` і сценарії `@api` (BddTest), коли змінився код сервісу чи `docs/specs/`; пісочниця Stripe (`-Dtests.stripe=off` інакше) — лише коли змінювалось щось про оплату (`billing`, `stripe`, `plans`, `promo`, `catalog`, `founder` у шляху); знімок API — лише коли змінився `web/`; `layout` — 2 пристрої |
| **Повний регрес** (за замовчуванням для prod із «Тести+») | усе, `layout` на 8 пристроях |

Звичайні тести й «Тести+» тепер ідуть **одним** запуском `scripts/test.sh`, поруч, а не один за одним. На кожен набір свій живий рядок: скільки минуло, скільки лишилось і де він зараз: `тест 532/721 · ApiTest.x` (Maven, `api/…/support/TestProgress.java`), `23/80 · назва` (Playwright), `@pulsar/game · ✓ 140` (node --test). Що вже впало, показано червоним `✗ N`.

Заміри на Mac (2026-12-14), API:

| Прогін | Час |
|---|---|
| Повний регрес, до розпаралелення | ~16 хв, з них сценарії `BddTest` 12 хв 21 с (41 сценарій оплати — 715 с) |
| Повний регрес, `ApiTest` + `BddTest` + `BddPaying1…3Test` у 4 JVM | **6 хв 12 с**; найдовша група `BddPaying2Test` (admin-gift, four-plans) — 5 хв 48 с |
| «Лише зміни», оплата не змінювалась (`-Dtests.stripe=off`) | 39 с |

Поки йдуть тести, Mac не засинає (`caffeinate -i`). Але закрита кришка на батареї все одно присипляє його. 2026-12-13 один тест через це «тривав» 40 хв. Час, утричі довший за звичний, у `.deploy-times` / `.test-times` не записується.

#### CI (GitHub Actions)

| Workflow | Коли | Що |
|---|---|---|
| `tests.yml` | кличуть інші; або «Run workflow» / `scripts/test.sh github` | Усі набори, кожен на своїй машині: `types`, `unit`, `content`, `api-quick`, `api-tests` ×4 (ApiTest і три групи сценаріїв оплати), `pitest`, `e2e` ×2 (`--shard`), `layout` ×4 (групи пристроїв за рушієм) + `layout-summary` (зведення в Summary запуску) |
| `deploy.yml` | лише пуш (мердж) у `main` чи `development`; інші гілки нічого не запускають | `plan` → поруч: `web` (збірка), `api` (швидкі тести + jar), `checks` (= `tests.yml`: `unit` для сайту й гри, `api` для API, плюс `Checks:`) → `deploy`, лише коли все зелене → `smoke (api)` і `smoke (web)` паралельно |
| `quality.yml` | пуш у `main`/`development`, PR | `tests.yml` з `e2e pitest`; лише звітує, деплой не тримає |

Як зроблено, щоб не чекати:
- **Усе паралельно.** Кожен набір на окремій машині. Браузерні тести поділені: `e2e` на 2 машини, `layout` на 4 (одна машина ставить лише один браузер).
- **Кеші.** npm і Maven (`setup-node`, `setup-java`); браузери Playwright (`actions/cache`, `~/.cache/ms-playwright`).
- **Без повторів.** До 2026-12-11 сценарії оплати в CI йшли 2–4 рази поспіль (два рушії JUnit плюс зайвий запуск surefire `contract`). Через це деплой у прод тривав ~23 хв, з них одна задача ~21 хв. Виправлено в `api/pom.xml` (`business-specs-and-code.md`, «CI паралельно»), групи сценаріїв перерозподілено. Очікувано ~8 хв; поміряти на першому деплої.
- **Хвилини GitHub.** Кожна машина рахується окремо. Деплой зі змінами в API займає ~7 машин × ~5 хв. «Тести+» додають ще ~6 машин × ~4 хв. Розкладку тому немає в `quality.yml` на кожен пуш.

#### Живі перевірки після деплою: `tests/smoke/`

Після кожного деплою `deploy.yml` перевіряє те, що щойно вийшло, на справжньому dev чи проді. Дві групи йдуть паралельно:
- **`api.smoke.mjs`** — API як незнайомець, тестова мама і тестова дитина. Для кожного є що має працювати (200) і що має бути відмовлено: 401 без сеансу чи з підробленим токеном, 401 до адмінки, 403 `parent_only` для дитини, 400 на хибний запит, ніколи 500.
- **`web.smoke.mjs`** — сторінки сайту й гри, 404 на невідому сторінку, `.env`/`.git` ніколи не віддаються, http → https, заголовки безпеки, `noindex` лише на dev.

Тестова родина: `smoke@pulsarkids.com` і дитина `smoke-kid` (нікнейм `smoke_kid`), звичайний безкоштовний акаунт у кожному середовищі. Створює її власник один раз: `scripts/aws/smoke-account.sh create dev|prod`. GitHub щоразу бере токени на 30 хв (`… token dev|prod`): їх підписує сервер своїм `JWT_SECRET`, ключ сервер не покидає, у базу нічого не пишеться.

Вимкнути: прибрати галочку «Живі перевірки» в меню `scripts/deploy.sh` (коміт отримує рядок `Skip: smoke`) або зняти `smoke` у «Run workflow». Локально: `SMOKE_ENV=dev npm run smoke`. Без `SMOKE_PARENT_TOKEN`/`SMOKE_CHILD_TOKEN` тести з входом пропускаються, а на GitHub без токенів вони падають.

#### Скіли QA

Скіли, що стосуються тестування, мають префікс `qa-`:

| Скіл | Де | Про що |
|---|---|---|
| `qa-ui-layout` | `pulsar-kids/.claude/skills/qa-ui-layout/` | Як перевіряти розкладку на телефонах, планшеті й десктопах і як читати результат |
| `qa-handoff` | `pulsar-kids/.claude/skills/qa-handoff/` | Документ для QA після кожної видимої зміни (feature / fix / improvement) у `pulsar-kids-team/qa/workflow-cycle/1-ready-for-qa/` (публікує `../pulsar-kids-team/scripts/dev-push.sh` прямо в `main`; листи — Action `qa-notify` у `pulsar-kids-team`), робота за знахідками з `qa/workflow-cycle/3-ready-for-development/`: бізнес-ціль, що зроблено, де й як тестувати, критерії `AC-n` |
| `qa-run-tests` | `pulsar-kids/.claude/skills/qa-run-tests/` | Які перевірки запускати після якої зміни, тут чи на GitHub, як читати результат (`scripts/test.sh`) |
| `qa-archunit-rules` | `WonderKids/.agents/skills/qa-archunit-rules/` (сторонній, з `loiane/sdd-spring-angular-example`) | Як записувати правила архітектури в ArchUnit |

Поруч є скіли, які стосуються тестування, але префікса не мають, і так задумано:
- `pulsar-ui-rules` — правила того, **як має бути** інтерфейс; перевірка `qa-ui-layout` міряє саме їх. Це правила дизайну, а не тестування.
- `ux-research-*` (у маркетинговому репозиторії) — дослідження UX: ШІ проходить сайт як конкретна людина. Це дослідження продукту, а не QA. Крім того, на ці назви спирається код порталу (`smm-webportal/tools/ux-research/`), і перейменування його зламає.
- `inbox-processor`, `game-implementation` — процес розробки, у якому тести є кроком.

Новий скіл про тестування називається `qa-<що>`.


## 📄 docs/testing/business-specs-and-code.md

### Перевірки: бізнес-специфікації, архітектура, мутації

Навіщо: вимоги бізнесу мають перевірятися не тестами, які той самий агент дописав під власний код, а окремим документом, який власник погодив заздалегідь. Звідси три рівні (RFC-001, п. 4, 10, 12):

1. **Бізнес-специфікація** — `docs/specs/features/*.feature` (Gherkin українською). Пишеться й погоджується **до** коду.
2. **Її виконання** — ті самі `.feature` на двох рівнях: API (Cucumber) і браузер (Playwright-BDD).
3. **Запобіжники коду** — ArchUnit (форма коду API) і PITest (чи тести справді ловлять зламану логіку).

Поряд лишаються наявні тести: `npm test` (сайт, гра, пакети, `node:test`), `npm run check:content`, `mvn test` (`ApiTest` — усе API по HTTP), і ручні тест-кейси `docs/test-cases/`.

#### Gherkin: `docs/specs/features/`

- Мова — українська (`# language: uk`: `Функціонал`, `Rule`, `Сценарій`, `Структура сценарію`, `Приклади`, `Припустимо`, `Коли`, `Тоді`, `І`).
- Кожен сценарій має тег рівня: `@api` — виконує Cucumber, `@ui` — Playwright-BDD; обидва теги — обидва рівні. Тег `@stripe` — сценарій оплати: плани живуть лише в Stripe (власник, 2026-11-24), тож він іде проти **пісочниці Stripe** і пропускається, коли її ключа немає (нижче).
- Мова бізнесу: ні SQL, ні JSON, ні CSS-селекторів, ні HTTP-кодів. Граничні значення — `Структура сценарію` + `Приклади`.
- «Припустимо …» описує стан (його кроки ідемпотентні), «Коли» — дію, «Тоді» — результат.
- Перший файл — `promo-codes.feature` (промокоди партнерів — промокоди Stripe). Формат і правила — `docs/specs/README.md`.

#### Рівень API: Cucumber (`api/`)

| Що | Де |
|---|---|
| Запуск | `BddTest` (JUnit Platform Suite, рушій `cucumber`) бере `../docs/specs/features` з фільтром `@api and not @stripe and not @wip` (`junit-platform.properties`), а сценарії оплати `@stripe` — три групи `BddPaying1Test`…`BddPaying3Test` (з 2026-12-14). Усе це йде в `mvn test` / `mvn verify` і тримає кожен деплой. `mvn test` запускає тест-класи в 4 JVM поруч (`forkCount` у `pom.xml`), у кожної своя база й свій сервіс |
| Кроки | `api/src/test/java/com/pulsarkids/api/bdd/*Steps.java` — лише через адреси API (як клієнт), ніколи через внутрішні класи |
| Контекст | `SpringContext`: увесь сервіс на випадковому порту (`@SpringBootTest`), один на всі сценарії |
| База | `support/TestEnv`: PostgreSQL із jar (`embedded-postgres`), без Docker і ніколи не продакшн; зовнішні сервіси вимкнено |
| Версії | Cucumber 7.34 (8.x вимагає JUnit 6), JUnit 5.14 (`junit-jupiter.version` у `pom.xml`: Cucumber 7.34 потребує Platform 1.13+) |

**Сценарії й тести оплати — на пісочниці Stripe.** Ключ — `support/StripeSandbox`:
- береться змінна `STRIPE_SANDBOX_KEY`, а якщо її немає — `STRIPE_SECRET_KEY` з `game/.env.local`;
- приймається лише ключ пісочниці (`sk_test_` / `rk_test_`).

Як це влаштовано:
- **BDD:** хук `bdd/StripeHooks` для `@stripe` дає сервісу цей ключ. Без ключа він пропускає сценарій через assumption — це не помилка.
- **`ApiTest`:** тести оплати (`paying…`, `aCodeFreeForEver…`, `aFounder…`) працюють так само через `inSandbox`.
- **Прибирання:** усе, що тест створив у Stripe, він прибирає. Акаунти видаляються через видалення акаунта, а з ними клієнти й підписки. Коди вимикаються, тимчасові купони видаляються.
- **CI:** секрет `STRIPE_SANDBOX_KEY` (кладе `scripts/aws/github-ci-setup.sh stripe`); без нього ці тести там пропускаються з попередженням, а `deploy.sh` тоді сам ганяє всі тести API локально.
- **Паралельно:** сценарій оплати — це 10–30 с запитів до пісочниці. Тому файли з `@stripe` поділено на три групи-класи `bdd/BddPaying1Test`…`3` (`@SelectFile`, приблизно порівну за часом; `promo-codes.feature` цілий в одній групі, бо має фіксовані тексти кодів). На Mac групи йдуть у різних JVM одночасно з `ApiTest` і `BddTest`: повний регрес API ~13 хв → див. заміри в `README.md`. На GitHub кожна група на своїй машині: `api-tests (scenarios of paying 1/2/3)` = `-Dtest=BddPaying<n>Test`. Новий `.feature` з `@stripe` дописати `@SelectFile` в одну з груп, інакше впаде `BddPayingGroupsTest`. Одна група: `mvn test -Dtest=BddPaying2Test -Dcontract.skip=true`.

Відхилення від RFC: замість Testcontainers — вбудований PostgreSQL, як у наявних тестах. Ефект той самий (справжня база для кожного прогону), а Docker не потрібен ні локально, ні в CI.

#### Рівень браузера: Playwright-BDD (`game/`)

| Що | Де |
|---|---|
| Запуск | `npm run e2e -w @pulsar/game` (з `pulsar-kids/`) або `scripts/test.sh here e2e`; у CI — `tests.yml` на двох машинах (`--shard`), його кличуть `quality.yml` і деплой з «Тести+» |
| Конфіг | `game/playwright.config.ts`: фічі з `../docs/specs/features` (і вкладених папок, `games/`), фільтр `@ui and not @wip` (`… and not @stripe`, доки не дано `STRIPE_SANDBOX_KEY` — тоді й `E2eServer` бере цей ключ), телефон (Pixel 7) |
| Сервери | сам піднімає **справжній** API на одноразовому PostgreSQL (`mvn -Pe2e test-compile exec:java` → `api/…/support/E2eServer`, порт 4390) і dev-сервер гри (4391, `/api` → 4390). Нічого не підмінюється |
| Page Object Model | `game/e2e/pages/` — сторінки, знайдені лише за роллю й текстом (`getByRole`, `getByLabel`, `getByTestId`) |
| Кроки | `game/e2e/steps/*.steps.ts`; фікстури — `game/e2e/fixtures.ts`; «Припустимо» власника — `e2e/support/OwnerApi.ts` (через API, не через екран; промокоди — прямо в пісочниці Stripe) |
| Згенероване | `.features-gen/`, `test-results/`, `playwright-report/` — поза git |
| Версії | `@playwright/test` 1.65.0, `playwright-bdd` 9.2.1; браузер — `npm run e2e:install -w @pulsar/game` |

На dev-сервері всі сторінки лежать у корені (`core/app/portal.ts` → `'dev'`), тож сторінка входу батьків там — `/parent-login`, а на pulsarkids.com — `/parents/parent-login`.

#### ArchUnit (`api/…/architecture/ArchitectureTest.java`)

Іде в `mvn test`. Правила:

| Правило | Стан на 2026-12-09 |
|---|---|
| Лише конструкторна ін'єкція (без `@Autowired` на полях) | 1 давнє порушення заморожено |
| Без `System.out` / `System.err` | чисто (`Env`, `GeoIp` пишуть через SLF4J з 2026-12-09) |
| Без java.util.logging | чисто |
| Модулі (`com.pulsarkids.api.*` — шари `web`, `service`, `core`, `data`, `model`, `common`, `http`, `config`, `aspect` і модулі `mail`, `site`, `referral`, `promo`, `asyncjobs`) без циклів | чисто |
| `@RestController` — лише в пакетах `..web..` | чисто |
| `..data..` не залежить від `..web..` / `..service..` | чисто, заморожене правило |
| `@Service` не залежить від контролерів | чисто, заморожене правило |
| `..model..` не залежить від `..web..` / `..service..` / `..data..` | чисто, заморожене правило |
| Кожен `@Scheduled` — це `@Job` (`aspect/JobAspect`) | чисто |
| Кожен `Admin*Controller` позначено `@AdminOnly` | чисто |
| `SchemaService` викликає лише `aspect/SchemaAspect` | чисто |
| Ніхто не залежить від `aspect/` | чисто |

`FreezingArchRule`: давні порушення записано в `api/src/test/resources/archunit_store/` (у git), падає лише **нове** порушення; виправлене старе зникає зі сховища саме.

**Обережно з правилом циклів між модулями** (`modulesFreeOfCycles`). Цикл записано в сховище цілим текстом, разом з усіма залежностями. Тому нова залежність у звичному напрямку (`web → service`, `mail → service`) усередині вже записаного циклу змінює його текст. ArchUnit тоді вважає старий запис «виправленим» і видаляє його зі сховища (файл змінюється сам), а цикл називає «новим». Що робити:
1. Порівняти **шляхи** циклів («Slice mail -> Slice service -> Slice mail») у звіті `target/surefire-reports/…ArchitectureTest.txt` і в сховищі з git. Новий шлях — це справжній новий цикл, його треба прибрати з коду (наприклад, подією Spring замість прямого виклику, як `BillingLetter`).
2. Якщо нових шляхів немає: `git checkout -- api/src/test/resources/archunit_store`, потім один раз `mvn test -Dtest=ArchitectureTest -Darchunit.freeze.refreeze=true` і закомітити сховище разом із кодом. Правила шарів `domain`/`infrastructure` з RFC не взято. З 2026-12-09 угорі шари (`web`, `service`, `core`, `data`, `model`), а в кожному — домени (`account`, `billing`, `child`…); модулі `mail`, `promo`, `referral`, `site` — окремі зрізи (`code-guide/api.md`).

#### PITest (мутаційне тестування)

- `mvn -Ppitest test-compile org.pitest:pitest-maven:mutationCoverage` (з `api/`); у CI — `quality.yml` (через `tests.yml`). Звіт — `api/target/pit-reports/index.html`.
- Мутує класи, правила яких закріплені модульними тестами (`core.Pauses`, `Reading`, `ScreenTime`, `RateWindow`, `FeedbackRules`, `Emails`, `Analytics`, `MetaConversions`, `Secrets`, `mail.core.*`), а не Spring-контекст: так прогін займає ~20 с.
- Базовий рівень 2026-11-23: 506 мутантів, знищено 73%, сила тестів 84%. 2026-12-09: 907 мутантів, знищено 84% (модульні тести `mail/core`: `ProgrammesRulesTest`, `DiscoverRulesTest`, `RhythmRulesTest`). Поріг — 80% (`mutationThreshold` у `pom.xml`): нижче — збірка падає. Піднімати разом із тестами; новий клас із модульними тестами додавати в `targetClasses`.

#### Цикл нової фічі чи гри (Spec-First)

1. Бізнес-специфікація `docs/specs/features/<фіча>.feature` з вимог із `docs/inbox/` → **зупинка до погодження власника**.
2. Код API + кроки Cucumber (`@api`) → `mvn test` (з ArchUnit), PITest для нових правил.
3. Код гри / сайту + кроки Playwright-BDD (`@ui`) → `npm run e2e -w @pulsar/game`.
4. Усі сценарії зелені на обох рівнях → документи по місцях, оригінали в `docs/archive/<дата>/` (скіл `inbox-processor`).

#### Знімок обличчя API (`ContractSnapshotTest`) і покриття (JaCoCo)

Страховка для переміщень і рефакторингу, де поведінка не має змінитися (з 2026-12-09). `ContractSnapshotTest` записує у `api/src/test/resources/contract/`:

- `routes.txt` — кожна адреса з методом і обробником (`Клас#метод`, без пакета);
- `answers.txt` — що кожна адреса відповідає незнайомцю, батькам, дитині й власникові (статус + JSON; мінливе — токени, дати, ідентифікатори — замінено на `<v>`);
- `texts.txt` — кожен текст кожною мовою так, як його віддає `MessageSource`.

Він іде окремим запуском surefire (`<execution id="contract">`) у власній JVM і без лінивих бінів: інші тести змінюють `Env` для всієї JVM, а бін, що не створюється, має впасти тут, а не на першому запиті в проді. Якщо попередній запуск `mvn test` упав, цей не стартує — тоді його звіт у `target/` старий.

Свідома зміна обличчя (нова адреса, новий текст): `mvn test-compile surefire:test@contract -Dsnapshot.update=true` у `api/`, переглянути diff файлів у git і закомітити разом із кодом. Diff, якого ти не чекав, — це помилка, а не привід оновити знімок.

JaCoCo пише звіт після `mvn test`: `api/target/site/jacoco/index.html` (без порогу). На 2026-12-09: рядки 70 %, гілки 55 %; найслабше — `service/billing/subscription/` (17 %), листи `ProgrammeLetters`, `RhythmLetters`, `DiscoverLetters` (< 10 %). Великий рефакторинг такого класу — лише після тестів на нього.


## 📄 docs/testing/research-tools.md

### Дослідження: інструменти й скіли для перевірки розкладки (2026-12-11)

Питання власника: чи є готові інструменти або скіли, які перевіряють, що сторінка правильно виглядає на різних екранах і що елементи (поля, кнопки) стоять де треба.

Коротка відповідь: одного готового інструмента, який робить усе, немає. Є три види інструментів, і кожен закриває свою частину. Ми взяли по одному з кожного виду, а геометричні правила написали самі.

#### Три види інструментів

| Вид | Що робить | Приклади | Слабке місце |
|---|---|---|---|
| **Правила геометрії** | Перевіряє положення елементів одне відносно одного: «ці поля на одній лінії», «між ними 8 px», «на телефоні — одне під одним» | Galen Framework (Java + Selenium, власна мова специфікацій `aligned horizontally`) | Galen практично не розвивається (свіжих випусків не видно), потребує Selenium і окремих специфікацій на кожну сторінку |
| **Порівняння знімків** | Знімає сторінку і порівнює з еталоном попіксельно; будь-яка зміна вигляду — сигнал | Playwright `toHaveScreenshot` (вбудовано, безкоштовно), BackstopJS, Argos, Percy, Applitools, Chromatic | Ловить **зміну**, а не **помилку**: якщо поле криве з самого початку, еталон теж кривий. Потрібна людина, що затвердить еталон |
| **Доступність** | Перевіряє стандарти WCAG: контраст, назви кнопок, підписи полів, розмір цілей | axe-core (Deque), Lighthouse, Pa11y | Не перевіряє вирівнювання й вигляд |

#### Скіли для Claude Code, які знайшлися

| Скіл | Що робить | Висновок |
|---|---|---|
| `design-review` (OneRedOak/claude-code-workflows) | Агент через Playwright MCP проходить сторінку на 1440 / 768 / 375 px. Чеклист: потоки, стани кнопок, адаптивність (без горизонтальної прокрутки й накладань), вирівнювання й відступи, типографіка, WCAG 2.1 AA, порожні стани й помилки, консоль | Взяли **набір ширин і чеклист** (`ui-layout.md`, «Огляд дизайну»). Сам агент оцінює «на око» зі скриншотів: результат щоразу інший, а нам потрібна відтворювана перевірка |
| `design-review-skill` (AslanMazhidov, MIT) | Знімки 1440×900, 768×1024, 375×812; типографіка, контраст, ритм, ієрархія, цілі < 44 px; пропонує CSS | Те саме: оцінка зі скриншотів. Один коміт, мало користувачів |
| `web-design-reviewer` (practicalswan/agent-skills) | Візуальний QA запущеної сторінки, накладання й вихід за край на кількох ширинах, виправлення в CSS | Ідея правил «вихід за край» і «накладання» — взяли в `scan.ts` |
| `visual-regression-tester`, `visual-regression-testing` (кілька авторів) | Обгортки над `toHaveScreenshot` | Playwright робить це сам, обгортка не потрібна |

Сторонні скіли ми не ставили. Їхній код не перевірений, вони оцінюють «на око», а наш проєкт має правило відкривати картинки лише на прохання власника (`CLAUDE.md`, «Working economically»).

#### Що взяли і чому

| Частина | Інструмент | Чому |
|---|---|---|
| Пристрої й браузери | Playwright (уже є, 1.65): 8 профілів, Chromium + WebKit + Firefox | Безкоштовно, вже в проєкті, WebKit = Safari на iPhone |
| Геометрія | Власний `game/e2e/layout/scan.ts` (ідеї Galen + правила з дизайн-оглядів) | Готового живого інструмента немає. Правила прості й однакові для будь-якого дизайну, тож їх не треба описувати для кожної сторінки окремо |
| Доступність | `@axe-core/playwright` 4.14.1 (публічний npm) | Стандарт галузі, підтримується, має WCAG 2.2 (`target-size`) |
| Вигляд | Playwright `toHaveScreenshot`, еталони локально на Mac (поза git, ~50 МБ) | Безкоштовно, без зовнішнього сервісу; затверджує власник |

#### Що лишили на потім

- **Хмарні ферми справжніх пристроїв** (BrowserStack, LambdaTest/TestMu, Sauce Labs). Справжні iPhone і Android, а не імітація. Платні. Варто, коли з'явиться скарга «на моєму телефоні не так», якої Playwright не відтворює.
- **Сервіс перегляду знімків** (Argos, Percy). Зручне затвердження змін у pull request. Зараз власник дивиться звіт Playwright, і цього досить.
- **Lighthouse** — швидкість сторінок на слабкому телефоні (імітація повільного процесора й мережі). Окрема тема (`ui-layout.md`, «Залізо»).

#### Джерела

- Galen Framework: https://github.com/galenframework/galen ; стаття автора: https://smashingmagazine.com/2016/06/the-art-of-layout-testing-with-galen-framework
- OneRedOak design-review agent: https://raw.githubusercontent.com/OneRedOak/claude-code-workflows/main/design-review/design-review-agent.md
- design-review-skill: https://github.com/AslanMazhidov/design-review-skill
- web-design-reviewer: https://skills.sh/practicalswan/agent-skills/web-design-reviewer
- Огляд інструментів порівняння знімків (від Argos, тож рейтинг упереджений): https://argos-ci.com/blog/best-visual-regression-testing-tools
- Огляд інструментів візуального тестування (BrowserStack): https://www.browserstack.com/guide/top-visual-ui-testing-tools
- Правило axe `target-size` (WCAG 2.2, 2.5.8): https://dequeuniversity.com/rules/axe/4.9/target-size


## 📄 docs/testing/ui-layout.md

### Розкладка на телефонах, планшеті й десктопах

Перевірка, що сторінки для батьків і відвідувачів не «їдуть» на різних екранах і в різних браузерах. Порядок дій для Claude — скіл `qa-ui-layout`; правила того, як має бути, — скіл `pulsar-ui-rules`, розділ 8 «Розкладка».

#### Що запускається

```bash
./scripts/test.sh here layout -y              # з pulsar-kids/: усі сторінки × усі пристрої (або npm run e2e:layout -w @pulsar/game)
node e2e/layout/summary.mjs                   # з game/: зведення проблем
npx playwright show-report playwright-report/layout   # з game/: звіт зі знімками (для власника)
```

| Файл | Що в ньому |
|---|---|
| `game/playwright.layout.config.ts` | Пристрої, сервери (API 4393, гра 4394, сайт 4392 — окремо від BDD-сценаріїв), налаштування знімків |
| `game/e2e/layout/pages.ts` | Сторінки, які перевіряються, і як до кожної дійти |
| `game/e2e/layout/scan.ts` | Геометричні правила (виконуються в браузері) |
| `game/e2e/layout/layout.spec.ts` | На кожній сторінці: геометрія → axe-core → знімок |
| `game/e2e/layout/summary.mjs` | Зведення результатів: кожна проблема один раз і на яких пристроях |
| `game/e2e/layout/snapshots/<пристрій>/<сторінка>.png` | Еталонні знімки, поза git (~50 МБ: сторінки сайту до 10 000 px завдовжки); живуть на Mac власника |

Як і BDD-сценарії, перевірка працює проти **справжнього** API на одноразовій базі PostgreSQL. Сторінки кабінету відкриваються після реєстрації нового акаунта (у тестах без Auth0).

#### Пристрої

| Назва | Екран, px | Рушій | Чому саме він |
|---|---|---|---|
| `iphone-se` | 375 × 667 | WebKit (Safari) | Найвужчий iPhone, який ще продається |
| `iphone-15` | 393 × 659 | WebKit | Звичайний сучасний iPhone |
| `galaxy-s8` | 360 × 740 | Chromium | 360 px — найвужчий поширений Android |
| `pixel-7` | 412 × 839 | Chromium | Звичайний сучасний Android (на ньому йдуть BDD-сценарії) |
| `ipad-mini` | 768 × 1024 | WebKit | Планшет; на iPad теж лише WebKit |
| `desktop-chrome` | 1440 × 900 | Chromium | Звичайний ноутбук або монітор |
| `desktop-safari` | 1440 × 900 | WebKit | Mac |
| `desktop-firefox` | 1280 × 800 | Firefox | Третій рушій; менший ноутбук |

На iPhone і iPad **кожен** браузер (навіть Chrome) працює на WebKit, тому телефони Apple перевіряються саме в ньому. Набір ширин 375 / 768 / 1440 — той самий, що в поширених дизайн-оглядах (`research-tools.md`).

#### Сторінки

| id | Що |
|---|---|
| `site-home`, `site-pricing`, `site-games` | Головна сайту, ціни, каталог ігор (українською) |
| `parents-login`, `parents-signup` | Вхід батьків і реєстрація |
| `parents-cabinet-first` | Кабінет одразу після реєстрації, без дітей |
| `parents-child-form` | Вікно «Нова дитина» |
| `parents-cabinet-child` | Кабінет з однією дитиною: усі групи налаштувань |
| `parents-subscription` | Сторінка плану й підписки |

Нова сторінка для батьків чи відвідувачів додається в `pages.ts` у тому ж завданні.

#### Звідки відомо, «як має бути»

Перевірка спирається на чотири джерела, від найсуворішого до найм'якшого.

**1. Правила, які тримаються за будь-якого дизайну (інваріанти).** Не треба знати задум дизайнера, щоб сказати, що це помилка:
- сторінка не гортається вбік на телефоні (WCAG 1.4.10 «Reflow»);
- поля, що стоять поруч, мають однаковий верх і висоту (інакше око бачить «сходинку»);
- кнопки поруч в одному ряду однакової висоти;
- дві кнопки чи поля не лежать одне на одному;
- текст не обрізаний рамкою без «…»;
- ціль для пальця не менша за 24 px, якщо поруч є інша ціль (WCAG 2.5.8, рівень AA).

Порушення будь-якого з них — **помилка**, і тест падає. Ці правила міряє `scan.ts`.

**2. Стандарти.** WCAG 2.2 AA (W3C) через axe-core: контраст тексту 4.5 : 1, назви кнопок, підписи полів, розмір цілей. Apple Human Interface Guidelines (ціль 44 pt) і Material Design 3 (48 dp) — зручний розмір цілі для дорослих. Для дитини — 56 px (`CLAUDE.md`, «Conventions»). Порушення AA рівня `serious`/`critical` — помилка; менше за зручний розмір — попередження.

**3. Правила власника.** Те, що власник уже виправляв на скриншотах (скіл `pulsar-ui-rules`): поля поруч у два стовпці, пояснення під «?», до трьох карток в один ряд тощо. Розділ 8 цього скіла описує розкладку загалом (підпис над полем, один стовпець на телефоні, ширина поля за довжиною відповіді). Це правила для того, хто **пише** інтерфейс. Ті з них, що міряються, перевірка ловить через правила з пункту 1.

**4. Затверджений вигляд.** Знімок кожної сторінки на кожному пристрої, який власник подивився й затвердив. Далі будь-яка зміна вигляду понад 1 % пікселів — сигнал: або це помилка, або свідома зміна, і тоді знімок оновлюється з дозволу власника. Знімок ловить **зміну**, а не помилку, тому він останній у списку: кривий з самого початку знімок не допоможе, а правила з пункту 1 допоможуть.

Чого не може жодне з джерел: сказати, що дизайн **гарний**. Це вирішує власник, переглядаючи знімки.

#### Правила `scan.ts` докладно

| Правило | Рівень | Як міряється | Допуск |
|---|---|---|---|
| `page-overflow` | помилка | ширина документа більша за екран; називає найзовнішні елементи, що виходять за правий край (крім тих, що всередині свідомої прокрутки чи обрізання) | 1 px |
| `field-row` | помилка | кожна пара полів (`input`, `select`, `textarea`, `[role=combobox]`), що стоять поруч по горизонталі: різниця верху або висоти | 1 px |
| `button-row` | помилка | кожна пара кнопок з одним батьком, що стоять поруч: різниця верху або висоти | 1 px |
| `overlap` | помилка | перетин двох цілей (посилання, кнопки, поля) більший за 2 × 2 px, коли жодна не всередині іншої. Не рахуються: поле в одному `label` з іншою ціллю; плаваюча (`fixed`/`sticky`) ціль над звичайною | 2 px |
| `clipped-text` | помилка | у блока з власним текстом `overflow: hidden`, а текст ширший або вищий за блок, і немає «…» чи `line-clamp` | 1 px |
| `tap-target` | помилка / попередження | лише на сенсорних екранах: < 24 px і сусід ближче за 12 px від центру — помилка; < 44 px (дорослі) чи 56 px (дитина) — попередження. Посилання в реченні не рахуються (виняток WCAG) | — |

Коли відкрите вікно (`role=dialog`), перевіряється лише воно: те, що під ним, людина не бачить.

#### Перший прогін (2026-12-11)

9 сторінок × 8 пристроїв = 72 прогони, 31–33 різні проблеми (від прогону до прогону трохи різниться: футер на межі допуску). Головне:

| Де | Що | Пристрої | Причина |
|---|---|---|---|
| Кабінет з дитиною, «Профіль» | **Поле «Ім'я дитини» на 3 px вище, ніж «Нік» і «PIN» поруч** (`field-row`) | десктопи Chrome, Firefox | У підписах «Нік» і «PIN» є кнопка «?» (20 px), у підпису «Ім'я» — немає, тож їхній рядок підпису вищий. Саме такі «інпути не в одну лінію» помітив власник |
| Кабінет з дитиною | Кнопка «Видалити Оля» (×) лежить на кнопці «Редагувати Оля» (`overlap`, 30 × 30 px) | десктопи, Android | Значок видалення на кутку картки, яка сама є кнопкою |
| Кабінет з дитиною | Недостатній контраст тексту (axe `color-contrast`, 5 місць: `activeTag`, `glow`, активна вкладка) | усі | Світлий текст на світлому/яскравому тлі |
| Кабінет з дитиною | Видима назва картки дитини не входить у її назву для читача екрана (axe `label-content-name-mismatch`) | усі | `aria-label` «Редагувати Оля» замість видимого тексту |
| Кабінет (усі стани) | «Політика конфіденційності», «Умови користування», «Видалити акаунт» у футері — 21 px заввишки і близько одне до одного (`tap-target`, axe `target-size`) | телефони | Дрібні посилання без відступів |
| Кабінет | Кнопка «?» — 20 × 20 px (`tap-target`) | телефони | Розмір значка «?» |
| Сайт (усі сторінки) | «Контакти», «Ціни» у футері — 15–16 px заввишки (`tap-target`, axe `target-size`) | телефони | Те саме |
| Сайт (усі сторінки) | Кнопка мов має `aria-label` «Мова сайту», а видно «🌐 UK» (axe `label-content-name-mismatch`) | усі | Назва для читача екрана не містить видимого тексту |
| Сайт, ціни | Перемикачі планів 22 × 22 px (`tap-target`) | телефони | Розмір радіокнопки |

Чого **не** знайшлося на жодному пристрої: горизонтальної прокрутки, обрізаного тексту, кнопок різної висоти в одному ряду.

Знімки першого прогону записані як кандидати в `game/e2e/layout/snapshots/` і чекають, поки власник їх подивиться. Зміни, щоб виправити знайдене, ще не внесено.

#### Залізо

Playwright імітує пристрій: розмір екрана, щільність пікселів (2× / 3×), дотик замість миші, рядок браузера, рушій (WebKit, Chromium, Firefox). Для **розкладки** цього досить: верстка залежить саме від цього.

Чого імітація не дає:
- **швидкість слабкого телефона.** Chromium вміє сповільнити процесор (у 4–6 разів) і мережу, і так можна поміряти час до першої дії на «бюджетному Android». Це окрема перевірка швидкості, не розкладки (Lighthouse або Playwright з CDP), її ще немає;
- **справжній Safari на справжньому iPhone**: WebKit у Playwright близький, але не ідентичний (системні шрифти, клавіатура, що наїжджає на поле, «чубчик», жести). Справжні пристрої дають хмарні ферми (BrowserStack, LambdaTest/TestMu, Sauce Labs), вони платні;
- **графіка WebGL** (шлях дитини, хаб) на слабкій відеокарті.

#### Що далі

1. Власник дивиться знімки першого прогону → вони стають еталоном. Якщо еталон треба ділити між комп'ютерами, тоді Git LFS.
2. Виправити знайдене (таблиця вище) → перевірка стає зеленою, тоді будь-яка нова помилка розкладки валить тест.
3. ~~Додати перевірку в CI~~ — зроблено 2026-12-11: `tests.yml`, 4 машини за групами пристроїв + зведення в Summary; запускається `scripts/test.sh github layout` або «Тести+» у деплої. Знімки в CI не порівнюються (Linux малює шрифти інакше), лише геометрія й axe.
4. Дитячі екрани (хаб, гра, шлях, «Мій світ») — з порогом цілі 56 px. Потрібен спосіб увійти дитиною в тесті.
5. Інші мови: польські тексти найдовші, а переповнення найчастіше дає саме довге слово. Параметр мови для прогону.
6. Перевірка швидкості на «слабкому Android» (див. «Залізо»).

