<!-- Зібрано скриптом scripts/docs-notebook.mjs. НЕ РЕДАГУВАТИ ВРУЧНУ: перезбирається перед кожним комітом. -->

# Pulsar Kids — Docs Gemini Notebook (частина 2 з 3)

Уся чинна документація Pulsar Kids (сайт pulsarkids.com, гра, API): продукт, правила ігор, архітектура, опис кожної гри, тест-кейси. Його читає блокнот Gemini. Як Claude Code виконує роботу (скіли) — у сусідньому джерелі «Skills Gemini Notebook».

- Тут лише те, за чим проєкт працює зараз. Поза ним лишаються історія (`docs/archive/`), неопрацьовані й відкладені документи (`docs/inbox/`, `docs/future/`) і дані сервера (`docs/env-aws-prod/`).
- Пакети завдань ігор представлено паспортом: самі завдання лежать у файлах пакетів.
- Новий документ, створений у Gemini, зберігайте в папку Google Диска `Pulsar Kids/inbox_NotebookLM`: він прийде в `docs/inbox/`, і Claude Code його опрацює (скіл `inbox-processor`).
- Як працювати з блокнотами — джерело «Gemini Skill Pulsar Kids».
- Версія вмісту: `a46505f30a97` · Оновлено: 2026-11-30 11:16 UTC.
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

### 4. Архітектура: технічні рішення — 26 · ч. 1

- `docs/architecture/README.md` — **docs/architecture — високорівнева архітектура**: Огляд для людей: з чого складається Pulsar Kids і де він працює. Деталі тут не повторюються — кожен розділ посилається на документ, де вони описані.
- `docs/architecture/account-erasure.md` — **Видалення акаунта**: Видалити акаунт означає прибрати родину звідусіль, де вона є: у Stripe, в Auth0, у наших розсилках і в базі. Акаунт видаляють двома шляхами:
- `docs/architecture/backups.md` — **Бекапи бази даних**: Навіщо: уся база Pulsar Kids (акаунти батьків, діти, прогрес, оплати) лежить на одному сервері в PostgreSQL. Якщо зникне диск чи сервер, без копії…
- `docs/architecture/checkpoint-review-levels.md` — **Контрольні рівні закріплення (кожен 5-й рівень шляху)**: Кожен 5-й рівень гри-шляху (5, 10, 15, …) — контрольний: нічого нового, 10 завдань на повторення (у рівні з
- `docs/architecture/child-avatar.md` — **Аватар дитини**: Хто дитина в грі: один із шести намальованих мультяшних дітей ≈8 років її статі (стать задають батьки в кабінеті).
- `docs/architecture/child-country-game-filtering.md` — **Ігри за країною дитини**: Як гра бере вміст і назву від країни дитини (2026-11-25). Звідки береться сама країна — child-country.md:
- `docs/architecture/child-country.md` — **Країна дитини**: Від країни дитини залежить, що в іграх «рідне» й приходить раніше: Чорне море й Дніпро для дитини з України, Балтика й Вісла — з Польщі, Міссісіпі —…
- `docs/architecture/docs-sync.md` — **Документи ↔ Google Диск ↔ Gemini**: Навіщо: власник працює з документацією в блокноті Gemini і там же створює нові документи (архітектура, ігри, продукт). Тож:
- `docs/architecture/emails.md` — **Листи: черга, щотижневий дайджест, підписки**: Правило (власник, 2026-11-25): листи, які вміє надсилати сервіс, яким ми користуємося, надсилає він — оплата → Stripe, вхід → Auth0; наш модуль —…
- `docs/architecture/environment.md` — **Середовища й сервіси Pulsar Kids**: Станом на 2026-11-12. Огляд: де працює застосунок, які сервіси використовує і як перевірити, що все живе. Повна картина сервера (IP, акаунти, DNS,…
- `docs/architecture/game-screen.md` — **Екран гри: підказки інтерфейсу й місце на екрані**: Загальна поведінка екрана, на якому грається будь-яка гра (game/src/components/game/GameScreen/). Деталі рушія —…
- `docs/architecture/globe.md` — **3D-глобус (UIGLOBEEXPLORER)**: Глобус — спільний модуль components/globe/EarthGlobe.tsx (власник, 2026-11-21: «глобус має бути глобальним модулем, бо ми його будемо багато де…
- `docs/architecture/history-interactive-boards.md` — **Інтерактивні дошки: фігурний пазл і детективна валіза**: Дві спільні дошки (game/src/components/templates/), зроблені для історії (2026-11-25), але придатні для будь-якої
- `docs/architecture/infrastructure.md` — **Інфраструктура як код: Terraform для того, що вже є**: Навіщо: продакшн в AWS (один EC2 + Caddy, docs/env-aws-prod/infra-aws.md) налаштовано руками й скриптами scripts/aws/. Terraform фіксує цей стан у…
- `docs/architecture/modules.md` — **Модулі Pulsar Kids**: Станом на 2026-11-23 (структура репозиторію). Огляд: які частини є, для чого кожна і як нею користуватися. Точні правила — у CLAUDE.md, він…
- `docs/architecture/path-length.md` — **Довжина шляху гри — з вмісту**: Скільки навчальних кроків (а з ними — рівнів) у шляху гри, береться з її вмісту, а не з числа в налаштуваннях
- `docs/architecture/plans.md` — **Плани й що вони відкривають**: Чотири плани: Безкоштовний (free), Базовий (basic), Сімейний (family), Максимальний (max). Специфікації: docs/specs/features/four-plans.feature,…
- `docs/architecture/portals.md` — **Адреси: сайт і гра на одному домені**: З 20.11.2026 (рішення власника) гра живе не на піддоменах, а на шляхах домену сайту. Vercel із проєкту видалено назовсім.
- `docs/architecture/progress-and-rewards.md` — **Прогрес і нагороди дитини**: Як гра пам’ятає, що дитина вже пройшла й знає, і що вона за це отримує. Усе живе в збереженні дитини (progress — числа, treasures — рядки) і…
- `docs/architecture/promo-codes.md` — **Промокоди й партнерські посилання**: Промокод партнера — це промокод Stripe (рішення власника 2026-11-24). Наша база кодів не має: ні таблиць кодів, ні лічильника використань, ні…
- `docs/architecture/referrals.md` — **«Подарунки друзів» — реферальні подарунки на планеті**: Код: бекенд api/…/referral/, гра core/child/world/friendGifts.ts, components/world/FriendGifts.tsx, components/world/art/giftShapes.tsx,…
- `docs/architecture/showcase-themes-and-offers.md` — **Вітрина: теми оформлення, промо-стрічка, офери й розклад акцій**: Рішення власника 2026-11-26 (docs/archive/2026-11-26/[PK] ARCHSiteThemesAndOfferManagerv1). Бізнес-специфікація —…
- `docs/architecture/speech-reading.md` — **Читання вголос: мікрофон, розпізнавання, оцінка**: Як гра слухає дитину («Читайко», Game Spec & Speech Architecture v1.0). Опис гри — docs/games/implemented/читайко/.
- `docs/architecture/testing.md` — **Перевірки: бізнес-специфікації, архітектура, мутації**: Навіщо: вимоги бізнесу мають перевірятися не тестами, які той самий агент дописав під власний код, а окремим документом, який власник погодив…
- `docs/architecture/timeline.md` — **Часова лінія — дошка UICHRONOSEQUENCE**: Усе, де дитина розставляє речі по порядку — епохи, винаходи, місяці й пори року, ріст рослини, планети від Сонця чи за розміром, слова в реченні, —…
- `docs/architecture/voice-ui.md` — **Озвучення інтерфейсу: два стани тексту**: Стандарт для всього дитячого інтерфейсу (play.; хаб, гра, «Мій світ», сховище). На сторінках дорослих (кабінет, адмінка, входи, /parent/mail) його…

### 5. Архітектура: API — код — 2 · ч. 1

- `docs/architecture/api-code-implementation/billing.md` — **Оплата: Stripe, сторінка цін, підписка**: Специфікація — ../../docs/product/Специфікація Paywall, Прайсинг, Stripe Native & Java Backend.md.
- `docs/architecture/api-code-implementation/external-services.md` — **Pulsar Kids: зовнішні сервіси та інтеграції**: Станом на 2026-10-12.

### 6. Архітектура: гра — код — 6 · ч. 1

- `docs/architecture/game-code-implementation/browser-support.md` — **Браузери, пристрої й анімація: що підтримуємо і чого не робимо**: Станом на 2026-10-16.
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
- `docs/architecture/code-guide/availability.md` — **What is offered where (Availability.java, src/core/app/availability.ts,…**: The owner decides, per country, which languages and which games there are. The rules are ONE setting (wksettings, key availability), edited whole on…
- `docs/architecture/code-guide/childs-world.md` — **The child's world (src/core/child/world, /world)**: «Мій світ» replaced the old single "dream build". world.ts holds the rules (pure, tested):
- `docs/architecture/code-guide/content-rules.md` — **Content rules (non-negotiable) — повний текст**: Money is never «гривня» in the code of a game. The parent chooses the currency (settings.currency: euro, dollar, pound, złoty, hryvnia) — and until…
- `docs/architecture/code-guide/conventions.md` — **Conventions — повний текст**: In the game, import via the @/ alias (→ game/src/); the site's modules import each other relatively, with the .ts extension.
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

### 10. Бізнес-специфікації (Gherkin) — 17 · ч. 2

- `docs/specs/README.md` — **docs/specs — виконувані бізнес-специфікації**: features/.feature — вимоги бізнесу мовою Gherkin (українською), єдине джерело правди про поведінку, яку перевіряють машини. Пишуться й погоджуються…
- `docs/specs/features/ad-click-attribution.feature` — **language: uk**: #
- `docs/specs/features/first-child-wizard.feature` — **language: uk**: Як батьки, які щойно увійшли
- `docs/specs/features/founders.feature` — **language: uk**: Як власник Pulsar Kids
- `docs/specs/features/four-plans.feature` — **language: uk**: Як власник Pulsar Kids
- `docs/specs/features/funnel-events.feature` — **language: uk**: Як власник Pulsar Kids
- `docs/specs/features/locked-games.feature` — **language: uk**: Як батьки
- `docs/specs/features/mistake-analytics.feature` — **language: uk**: Як батьки
- `docs/specs/features/one-game-session.feature` — **language: uk**: Як батьки
- `docs/specs/features/plan-offer.feature` — **language: uk**: Як власник Pulsar Kids
- `docs/specs/features/plans-configurator.feature` — **language: uk**: Як власник
- `docs/specs/features/promo-codes.feature` — **language: uk**: Як власник Pulsar Kids
- `docs/specs/features/showcase-offers.feature` — **language: uk**: Як власник Pulsar Kids
- `docs/specs/features/subscription-cancel.feature` — **language: uk**: Як батьки на плані Family
- `docs/specs/features/subscription-withdrawal.feature` — **language: uk**: Як батьки, що оформили Family онлайн
- `docs/specs/features/trial-after-signup.feature` — **language: uk**: Як власник Pulsar Kids
- `docs/specs/features/games/history_250_upgrade.feature` — **language: uk**: #

### 11. Тест-кейси — 36 · ч. 2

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
- `docs/test-cases/parents/funnel-events.md` — **Події воронки продажів у GA4 і Meta**: Область: parents
- `docs/test-cases/parents/login-language.md` — **Мова входу і листів Auth0**: Область: parents
- `docs/test-cases/parents/mail.md` — **Розсилка — щотижневий дайджест і підписки**: Область: parents
- `docs/test-cases/parents/parent-login.md` — **Вхід батьків через Auth0: непідтверджена пошта**: Код: game/src/pages/auth/Auth0Login.tsx (freshVisit, WAITINGKEY, WAITINGMS)
- `docs/test-cases/parents/plans.md` — **Чотири плани, конфігуратор, закриті ігри**: Область: parents
- `docs/test-cases/parents/printables.md` — **Аркуші для друку**: Область: site
- `docs/test-cases/parents/promo-codes.md` — **Промокоди й партнерські посилання**: Область: parents
- `docs/test-cases/parents/showcase-offers.md` — **Вітрина й акції: тема, стрічка, офери, розклад**: Область: parents | site
- `docs/test-cases/platform/availability.md` — **Видимість ігор і галактик**: Область: platform
- `docs/test-cases/platform/avatar.md` — **Аватар дитини**: Область: platform
- `docs/test-cases/platform/checkpoints.md` — **Контрольні рівні в усіх іграх-шляхах**: Область: platform
- `docs/test-cases/platform/friend-gifts.md` — **«Подарунки друзів» — реферальні подарунки на планеті**: Область: platform
- `docs/test-cases/platform/game-screen.md` — **Екран гри: шапка, картки, факт унизу**: Область: platform
- `docs/test-cases/platform/hub.md` — **Хаб: шапка, привітання, картки ігор, ряди карток**: Область: platform
- `docs/test-cases/platform/my-world.md` — **«Мій світ»: планети, будівлі, станції, мешканці**: Область: platform
- `docs/test-cases/platform/portals.md` — **Адреси порталів на домені сайту**: Область: platform
- `docs/test-cases/platform/tap-to-read.md` — **Tap-to-Read**: Область: platform
- `docs/test-cases/platform/timeline.md` — **Часова лінія (UICHRONOSEQUENCE)**: Область: platform
- `docs/test-cases/site/consent.md` — **Сайт: питання про cookie**: Область: site
- `docs/test-cases/site/faq-header-footer.md` — **Сайт — запитання, шапка, футер**: Область: site
- `docs/test-cases/site/language-pricing-links.md` — **Сайт: мова за країною, логотип, посилання з цін**: Область: site
- `docs/test-cases/site/worksheets-gate.md` — **Сайт — пошта перед друком аркушів**: Область: site

### 12. RFC — 1 · ч. 3

- `docs/rfc/RFC-001-ai-driven-document-driven-development.md` — **RFC-001: Перехід монорепозиторію на AI-Driven Document-Driven Development**: Статус: Ready for Execution (AI-Agent Prompt & Spec)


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

Вступи: крок 1 — «Почнемо з найвідоміших країн!…», крок 188 — «Останні сходинки — для справжніх знавців!…». Загальний вступ пояснює, як відкривається зворотне завдання.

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
| 4 | A | find find find find find | `20 ÷ 4 ⚖ ? → 5`<br>`4 + 3 + 1 ⚖ ? → 8`<br>`3 × 6 ⚖ ? → 18`<br>`36 ÷ 4 ⚖ ? → 9`<br>`10 − 2 − 3 − 1 ⚖ ? → 4` | `8 ÷ 4 ⚖ ? → 2` |
| 5 | A | find find find find find | `6 × 4 ⚖ ? → 24`<br>`2 + 2 + 4 + 2 ⚖ ? → 10`<br>`10 − 3 − 1 − 2 ⚖ ? → 4`<br>`4 + 2 + 1 + 3 ⚖ ? → 10`<br>`40 ÷ 4 ⚖ ? → 10` | `4 × 7 ⚖ ? → 28` |
| 6 | A | find find find fill find | `12 − 1 ⚖ ? → 11`<br>`12 − 11 ⚖ ? → 1`<br>`10 + 4 ⚖ ? → 14`<br>`2 × 9 ⚖ 4 + ? → 14`<br>`21 ÷ 7 ⚖ ? → 3` | `18 − 8 ⚖ ? → 10` |
| 7 | A | find fill find fill find | `18 − 14 ⚖ ? → 4`<br>`2 × 7 ⚖ 7 + ? → 7`<br>`5 + 12 ⚖ ? → 17`<br>`8 × 10 ⚖ 20 + ? → 60`<br>`16 ÷ 8 ⚖ ? → 2` | `15 − 14 ⚖ ? → 1` |
| 8 | A | find fill find fill find | `28 ÷ 7 ⚖ ? → 4`<br>`4 + 7 ⚖ 2 + ? → 9`<br>`9 × 3 ⚖ ? → 27`<br>`12 − 4 ⚖ 2 + ? → 6`<br>`72 ÷ 8 ⚖ ? → 9` | `14 ÷ 7 ⚖ ? → 2` |
| 9 | A | find fill find fill find | `8 + 8 ⚖ ? → 16`<br>`18 − 9 ⚖ 8 + ? → 1`<br>`9 + 3 ⚖ ? → 12`<br>`4 × 9 ⚖ 6 + ? → 30`<br>`64 ÷ 8 ⚖ ? → 8` | `9 + 4 ⚖ ? → 13` |
| 10 | A | find fill find fill find | `27 ÷ 9 ⚖ ? → 3`<br>`40 − 10 ⚖ 10 + ? → 20`<br>`40 − 20 ⚖ ? → 20`<br>`7 × 9 ⚖ 6 + ? → 57`<br>`20 + 70 ⚖ ? → 90` | `72 ÷ 9 ⚖ ? → 8` |
| 11 | A | find fill tilt find fill | `60 + 30 ⚖ ? → 90`<br>`2 × 3 ⚖ 4 + ? → 2`<br>`16 ÷ 4 ⚖ 18 ÷ 9 → ⬅`<br>`10 × 6 ⚖ ? → 60`<br>`100 − 70 ⚖ 8 + ? → 22` | `10 + 50 ⚖ ? → 60` |
| 12 | A | find fill tilt find fill | `1 + 28 ⚖ ? → 29`<br>`18 ÷ 2 ⚖ 8 + ? → 1`<br>`4 × 10 ⚖ 52 − 4 → ➡`<br>`39 − 7 ⚖ ? → 32`<br>`12 ÷ 6 ⚖ 1 + ? → 1` | `21 + 3 ⚖ ? → 24` |
| 13 | A | find fill tilt find fill | `2 + 67 ⚖ ? → 69`<br>`29 + 10 ⚖ 5 + ? → 34`<br>`58 − 1 ⚖ 171 ÷ 3 → ⚖`<br>`7 × 8 ⚖ ? → 56`<br>`99 ÷ 9 ⚖ 1 + ? → 10` | `13 + 62 ⚖ ? → 75` |
| 14 | A | find fill tilt find fill | `26 + 41 + 2 ⚖ ? → 69`<br>`8 × 4 ⚖ 3 + ? → 29`<br>`78 − 31 − 14 ⚖ 6 + 25 → ⬅`<br>`86 − 1 − 1 ⚖ ? → 84`<br>`96 ÷ 8 ⚖ 2 + ? → 10` | `30 + 3 + 3 ⚖ ? → 36` |
| 15 | A | find fill tilt find fill | `10 × 2 ⚖ ? → 20`<br>`44 + 2 + 1 ⚖ 29 + ? → 18`<br>`100 × 8 ⚖ 5 × 161 → ➡`<br>`250 ÷ 10 ⚖ ? → 25`<br>`98 − 65 − 1 ⚖ 11 + ? → 21` | `3 × 10 ⚖ ? → 30` |
| 16 | A | find find fill both tilt | `27 × 10 ⚖ ? → 270`<br>`770 ÷ 10 ⚖ ? → 77`<br>`3 + 27 ⚖ 5 + ? → 25`<br>`42 − 29 ⚖ 15 − ? → 2`<br>`990 ÷ 10 ⚖ 182 − 83 → ⚖` | `83 × 10 ⚖ ? → 830` |
| 17 | A | both find fill tilt fill | `700 ÷ 10 ⚖ 420 ÷ ? → 6`<br>`37 + 9 ⚖ ? → 46`<br>`50 − 7 ⚖ 6 + ? → 37`<br>`87 × 10 ⚖ 504 + 362 → ⬅`<br>`51 + 29 ⚖ 60 + ? → 20` | `720 ÷ 10 ⚖ ? − 13 → 85` |
| 18 | A | tilt both fill find both | `53 − 6 ⚖ 37 + 18 → ➡`<br>`60 − 4 ⚖ 7 × ? → 8`<br>`5 + 58 + 6 ⚖ 32 + ? → 37`<br>`2 × 49 ⚖ ? → 98`<br>`80 ÷ 4 ⚖ ? ÷ 6 → 120` | `70 − 9 ⚖ 90 − 30 → ⬅` |
| 19 | A | fill tilt tilt both find | `83 − 10 − 7 ⚖ 6 + ? → 60`<br>`4 × 50 ⚖ 50 × 4 → ⚖`<br>`60 ÷ 2 ⚖ 70 ÷ 2 → ➡`<br>`17 × 3 ⚖ 459 ÷ ? → 9`<br>`7 + 9 + 5 ⚖ ? → 21` | `56 − 16 − 9 ⚖ 9 + ? → 22` |
| 20 | A | both tilt find fill find | `7 + 18 + 63 ⚖ 8 × ? → 11`<br>`63 ÷ 7 ⚖ 36 ÷ 3 → ➡`<br>`45 ÷ 9 ⚖ ? → 5`<br>`66 × 2 ⚖ 32 + ? → 100`<br>`95 − 18 − 8 ⚖ ? → 69` | `6 + 51 + 34 ⚖ ? ÷ 7 → 637` |
| 21 | A | find fill both fill tilt | `22 ÷ 2 ⚖ ? → 11`<br>`25 × 4 ⚖ 20 + ? → 80`<br>`2 + 7 + 25 ⚖ 38 − ? → 4`<br>`5 + 4 + 28 ⚖ 6 + ? → 31`<br>`43 − 31 − 4 ⚖ 7 + 1 → ⚖` | `96 ÷ 2 ⚖ ? → 48` |
| 22 | A | both find fill tilt both | `46 + 6 + 2 + 30 ⚖ 420 ÷ ? → 5`<br>`98 − 5 − 11 − 4 ⚖ ? → 78`<br>`4 × 81 ⚖ 62 + ? → 262`<br>`94 ÷ 2 ⚖ 7 × 6 → ⬅`<br>`60 − 3 − 6 − 7 ⚖ ? − 24 → 68` | `2 + 15 + 30 + 7 ⚖ 3 × ? → 18` |
| 23 | A | both tilt find fill tilt | `95 − 6 − 6 − 2 − 19 ⚖ 114 − ? → 52`<br>`4 × 47 ⚖ 240 − 48 → ➡`<br>`96 × 3 ⚖ ? → 288`<br>`37 + 6 + 4 + 7 + 8 ⚖ 7 + ? → 55`<br>`60 ÷ 5 ⚖ 4 × 2 → ⬅` | `51 − 28 − 4 − 2 − 4 ⚖ 91 ÷ ? → 7` |
| 24 | A | find tilt find both fill | `4 × 63 ⚖ ? → 252`<br>`92 ÷ 2 ⚖ 18 + 25 → ⬅`<br>`75 ÷ 3 ⚖ ? → 25`<br>`660 − 350 ⚖ 620 ÷ ? → 2`<br>`360 + 120 ⚖ 80 + ? → 400` | `38 × 3 ⚖ ? → 114` |
| 25 | A | tilt find fill both fill | `360 + 220 ⚖ 161 × 4 → ➡`<br>`420 + 350 ⚖ ? → 770`<br>`960 − 310 ⚖ 90 + ? → 560`<br>`94 × 6 ⚖ 3 × ? → 188`<br>`91 ÷ 7 ⚖ 3 + ? → 10` | `650 + 120 ⚖ 839 − 84 → ⬅` |
| 26 | A | both both fill find tilt | `220 + 480 ⚖ 1000 − ? → 300`<br>`700 − 560 ⚖ ? × 20 → 7`<br>`268 ÷ 4 ⚖ 8 + ? → 59`<br>`920 − 260 ⚖ ? → 660`<br>`424 × 3 ⚖ 1525 − 253 → ⚖` | `670 + 160 ⚖ ? − 150 → 980` |
| 27 | A | tilt find both tilt fill | `140 × 7 ⚖ 726 + 238 → ⬅`<br>`308 × 5 ⚖ ? → 1540`<br>`227 − 2 ⚖ 25 × ? → 9`<br>`180 + 9 ⚖ 90 + 99 → ⚖`<br>`384 ÷ 6 ⚖ 37 + ? → 27` | `710 × 3 ⚖ 570 + 1620 → ➡` |
| 28 | A | find both find fill tilt | `930 ÷ 3 ⚖ ? → 310`<br>`375 − 2 ⚖ 591 − ? → 218`<br>`424 ÷ 8 ⚖ ? → 53`<br>`683 × 3 ⚖ 363 + ? → 1686`<br>`2 + 240 + 146 ⚖ 2 × 194 → ⚖` | `380 ÷ 5 ⚖ ? → 76` |
| 29 | A | fill both find fill tilt | `640 × 6 ⚖ 1590 + ? → 2250`<br>`2 + 983 + 2 ⚖ ? − 949 → 1936`<br>`520 ÷ 5 ⚖ ? → 104`<br>`3 + 540 + 210 ⚖ 525 + ? → 228`<br>`798 − 3 − 75 ⚖ 1349 − 635 → ⬅` | `288 × 2 ⚖ 154 + ? → 422` |
| 30 | A | fill find both both tilt | `840 ÷ 7 ⚖ 70 + ? → 50`<br>`371 + 2 + 3 ⚖ ? → 376`<br>`875 − 60 − 1 ⚖ 2 × ? → 407`<br>`172 × 9 ⚖ 2530 − ? → 982`<br>`987 − 670 − 7 ⚖ 656 ÷ 2 → ➡` | `783 ÷ 9 ⚖ 70 + ? → 17` |
| 31 | A | tilt find fill tilt both | `116 − 50 ⚖ 65 + 1 → ⚖`<br>`638 × 6 ⚖ ? → 3828`<br>`798 × 5 ⚖ 570 + ? → 3420`<br>`2 + 658 ⚖ 1471 − 723 → ➡`<br>`987 ÷ 7 ⚖ 987 ÷ ? → 7` | `313 − 4 ⚖ 5 × 61 → ⬅` |
| 32 | A | find find fill both tilt | `931 × 6 ⚖ ? → 5586`<br>`999 ÷ 3 ⚖ ? → 333`<br>`584 ÷ 4 ⚖ 27 + ? → 119`<br>`31 + 80 + 96 ⚖ 9 × ? → 23`<br>`455 − 89 − 42 ⚖ 465 − 50 → ➡` | `965 × 4 ⚖ ? → 3860` |
| 33 | A | tilt find fill fill both | `9 + 68 + 71 ⚖ 444 ÷ 3 → ⚖`<br>`64 + 15 + 679 ⚖ ? → 758`<br>`400 ÷ 50 ⚖ 2 + ? → 6`<br>`703 − 164 − 316 ⚖ 79 + ? → 144`<br>`100 × 80 ⚖ 13000 − ? → 5000` | `25 + 67 + 60 ⚖ 132 + 24 → ➡` |
| 34 | A | both both find tilt fill | `382 − 15 − 9 − 9 ⚖ 698 ÷ ? → 2`<br>`15 + 144 + 43 + 629 ⚖ ? − 400 → 1231`<br>`880 − 12 − 2 − 98 ⚖ ? → 768`<br>`30 × 7 ⚖ 40 + 146 → ⬅`<br>`640 ÷ 80 ⚖ 4 + ? → 4` | `452 − 58 − 34 − 136 ⚖ 56 × ? → 4` |
| 35 | A | fill find tilt tilt both | `480 ÷ 6 ⚖ 70 + ? → 10`<br>`700 × 10 ⚖ ? → 7000`<br>`90 × 20 ⚖ 2 × 901 → ➡`<br>`2800 + 7000 ⚖ 11827 − 2070 → ⬅`<br>`6600 − 5100 ⚖ 1700 − ? → 200` | `800 ÷ 2 ⚖ 100 + ? → 300` |
| 36 | A | fill find find both tilt | `3800 + 4100 ⚖ 3000 + ? → 4900`<br>`4000 ÷ 8 ⚖ ? → 500`<br>`7200 ÷ 8 ⚖ ? → 900`<br>`600 × 70 ⚖ 210000 ÷ ? → 5`<br>`4000 − 1300 ⚖ 1952 + 743 → ⬅` | `7100 + 1000 ⚖ 900 + ? → 7200` |
| 37 | A | fill tilt find fill both | `4000 − 3500 ⚖ 100 + ? → 400`<br>`3900 + 2100 ⚖ 5880 + 143 → ➡`<br>`27000 ÷ 30 ⚖ ? → 900`<br>`7300 + 1700 ⚖ 2000 + ? → 7000`<br>`900 × 80 ⚖ 18000 × ? → 4` | `9400 − 2900 ⚖ 700 + ? → 5800` |
| 38 | A | fill tilt both find both | `40 ÷ 20 ⚖ 1 + ? → 1`<br>`9270 − 5240 ⚖ 5 × 806 → ⚖`<br>`6800 − 2280 ⚖ 4980 − ? → 460`<br>`7070 + 407 ⚖ ? → 7477`<br>`70 × 23 ⚖ ? × 230 → 7` | `60 ÷ 20 ⚖ 1 + ? → 2` |
| 39 | A | fill both tilt tilt find | `70 × 20 ⚖ 500 + ? → 900`<br>`6900 − 805 ⚖ 6716 − ? → 621`<br>`20 × 49 ⚖ 1848 − 921 → ⬅`<br>`1040 + 690 + 476 ⚖ 1810 + 396 → ⚖`<br>`100 ÷ 50 ⚖ ? → 2` | `60 × 20 ⚖ 700 + ? → 500` |
| 40 | A | find find tilt fill both | `150 ÷ 50 ⚖ ? → 3`<br>`3140 − 947 − 283 ⚖ ? → 1910`<br>`420 ÷ 60 ⚖ 6 + 1 → ⚖`<br>`11 × 23 ⚖ 68 + ? → 185`<br>`987 + 633 + 983 ⚖ 3923 − ? → 1320` | `630 ÷ 70 ⚖ ? → 9` |
| 41 | A | fill both find fill tilt | `450 ÷ 90 ⚖ 2 + ? → 3`<br>`80 × 92 ⚖ ? − 1110 → 8470`<br>`9443 − 303 ⚖ ? → 9140`<br>`2571 + 827 ⚖ 791 + ? → 2607`<br>`437 + 3506 ⚖ 3694 − 501 → ⬅` | `180 ÷ 90 ⚖ 1 + ? → 1` |
| 42 | A | fill both tilt find both | `655 + 833 + 159 ⚖ 552 + ? → 1095`<br>`50 × 99 ⚖ 825 × ? → 6`<br>`55 ÷ 11 ⚖ 11 − 5 → ➡`<br>`7560 − 273 − 5821 ⚖ ? → 1466`<br>`7824 − 289 − 145 ⚖ 8140 − ? → 750` | `916 + 158 + 3481 ⚖ 1530 + ? → 3025` |
| 43 | A | find tilt tilt fill both | `2 × 2 × 4 ⚖ ? → 16`<br>`32 ÷ 4 ÷ 2 ⚖ 8 ÷ 2 → ⚖`<br>`9742 − 4321 − 2367 − 212 ⚖ 2139 + 747 → ➡`<br>`496 + 691 + 540 + 258 ⚖ 879 + ? → 1106`<br>`3 × 4 × 6 ⚖ 576 ÷ ? → 8` | `5 × 2 × 4 ⚖ ? → 40` |
| 44 | A | fill tilt find both find | `44000 − 22000 ⚖ 5000 + ? → 17000`<br>`20 ÷ 2 ÷ 2 ⚖ 2 × 3 → ➡`<br>`40 ÷ 2 ÷ 5 ⚖ ? → 4`<br>`4 × 3 × 3 ⚖ 6 × ? → 6`<br>`33000 + 840000 ⚖ ? → 873000` | `46000 − 40000 ⚖ 4000 + ? → 2000` |
| 45 | A | both fill fill find tilt | `105 ÷ 3 ÷ 5 ⚖ 14 − ? → 7`<br>`8 × 8 × 2 ⚖ 67 + ? → 61`<br>`240000 − 80000 ⚖ 20000 + ? → 140000`<br>`590000 + 140000 ⚖ ? → 730000`<br>`93000 + 16000 ⚖ 122000 − 13000 → ⚖` | `120 ÷ 5 ÷ 3 ⚖ ? × 4 → 2` |
| 46 | A | both tilt fill find both | `790000 − 83000 ⚖ ? − 472000 → 1179000`<br>`670000 + 53000 ⚖ 625186 + 97800 → ⬅`<br>`10 × 2 × 5 × 3 ⚖ 30 + ? → 270`<br>`680000 − 82000 ⚖ ? → 598000`<br>`24 ÷ 2 ÷ 2 ÷ 2 ⚖ ? − 3 → 6` | `540000 − 26000 ⚖ 603000 − ? → 89000` |
| 47 | A | find fill tilt both tilt | `2 × 10 × 2 × 2 ⚖ ? → 80`<br>`89000 − 27000 ⚖ 7000 + ? → 55000`<br>`72000 + 6800 ⚖ 59000 + 20240 → ➡`<br>`60 ÷ 2 ÷ 3 ÷ 2 ⚖ 6 − ? → 1`<br>`3 × 2 × 10 × 2 ⚖ 129 − 14 → ⬅` | `2 × 5 × 2 × 3 ⚖ ? → 60` |
| 48 | A | fill find both tilt find | `24 ÷ 2 ÷ 2 ÷ 3 ⚖ 1 + ? → 1`<br>`7400 + 16000 + 2200 ⚖ ? → 25600`<br>`2 × 10 × 3 × 3 × 2 ⚖ 720 ÷ ? → 2`<br>`72 ÷ 2 ÷ 3 ÷ 2 ÷ 2 ⚖ 4 − 2 → ⬅`<br>`970000 − 94000 − 480000 − 230000 ⚖ ? → 166000` | `54 ÷ 2 ÷ 3 ÷ 3 ⚖ 1 + ? → 2` |
| 49 | A | tilt fill fill both find | `3 × 10 × 3 × 10 ⚖ 16 + 983 → ➡`<br>`630000 − 81000 − 210000 − 1400 ⚖ 84300 + ? → 253300`<br>`96 ÷ 2 ÷ 2 ÷ 3 ÷ 2 ⚖ 1 + ? → 3`<br>`2100 + 82000 + 690000 + 90000 ⚖ 1561100 − ? → 697000`<br>`91000 + 560000 + 2200 + 74000 ⚖ ? → 727200` | `2 × 5 × 5 × 3 ⚖ 101 + 47 → ⬅` |
| 50 | A | fill both both find tilt | `330000 + 97000 + 7400 + 560000 ⚖ 747000 + ? → 247400`<br>`230000 − 28000 − 7500 − 84000 ⚖ 134200 − ? → 23700`<br>`5 × 10 × 5 × 3 × 2 ⚖ ? × 2 → 750`<br>`162 ÷ 3 ÷ 3 ÷ 3 ÷ 2 ⚖ ? → 3`<br>`980000 − 480000 − 29000 − 10000 − 65000 ⚖ 211000 + 185000 → ⚖` | `590000 + 8000 + 1500 + 2000 ⚖ 62200 + ? → 539300` |
| 51 | An | find find find find find | `−2 × 2 ⚖ ? → −4`<br>`1 − 4 ⚖ ? → −3`<br>`2 × −3 ⚖ ? → −6`<br>`−12 ÷ 3 ⚖ ? → −4`<br>`8 + −1 ⚖ ? → 7` | `−3 × 3 ⚖ ? → −9` |
| 52 | An | find both tilt find fill | `−6 + 2 ⚖ ? → −4`<br>`30 ÷ −6 ⚖ ? ÷ 7 → −35`<br>`6 − 8 ⚖ −27 ÷ 9 → ⬅`<br>`6 × −3 ⚖ ? → −18`<br>`−16 ÷ 4 ⚖ 5 + ? → −9` | `−5 + 3 ⚖ ? → −2` |
| 53 | An | fill tilt find both fill | `−1 − 1 ⚖ 2 + ? → −4`<br>`1 + −7 ⚖ −7 − −3 → ➡`<br>`2 + −6 ⚖ ? → −4`<br>`4 × −2 ⚖ −12 − ? → −4`<br>`16 ÷ −4 ⚖ −7 + ? → 3` | `−1 − 3 ⚖ −5 + ? → 1` |
| 54 | An | tilt find both both fill | `−3 − 1 ⚖ −12 ÷ 3 → ⚖`<br>`24 ÷ −3 ⚖ ? → −8`<br>`7 × −2 ⚖ −28 ÷ ? → 2`<br>`−2 − −8 − 2 ⚖ ? − 4 → 8`<br>`−3 + 4 + 5 ⚖ 5 + ? → 1` | `−2 − 2 ⚖ −7 + 4 → ➡` |
| 55 | An | find tilt fill both tilt | `−20 ÷ 4 ⚖ ? → −5`<br>`−1 − −4 − 6 ⚖ 3 + −7 → ⬅`<br>`−8 × 2 ⚖ 4 + ? → −20`<br>`4 × −9 ⚖ −43 − ? → −7`<br>`9 + 1 + −2 ⚖ 4 − −4 → ⚖` | `−28 ÷ 4 ⚖ ? → −7` |
| 56 | An | tilt both find find fill | `9 ÷ −3 ⚖ −5 − −2 → ⚖`<br>`−20 ÷ 5 ⚖ −12 ÷ ? → 3`<br>`6 × −9 ⚖ ? → −54`<br>`−2 + −5 ⚖ ? → −7`<br>`−8 − −3 ⚖ −3 + ? → −2` | `4 ÷ −4 ⚖ 1 + −1 → ➡` |
| 57 | An | tilt fill find fill both | `−8 − −6 ⚖ −21 ÷ 7 → ⬅`<br>`36 ÷ −9 ⚖ 1 + ? → −5`<br>`2 + 1 + −8 ⚖ ? → −5`<br>`7 + −5 + −6 ⚖ −6 + ? → 2`<br>`−9 × 9 ⚖ −9 × ? → 9` | `−6 − −4 ⚖ −5 + 3 → ⚖` |
| 58 | An | both find both fill tilt | `8 ÷ −4 ⚖ −4 − ? → −2`<br>`−9 + 8 + 9 ⚖ ? → 8`<br>`−4 − −6 − −3 ⚖ 15 ÷ ? → 3`<br>`1 − −9 − 5 ⚖ 3 + ? → 2`<br>`−9 × 8 ⚖ 8 + −73 → ➡` | `28 ÷ −4 ⚖ −49 ÷ ? → 7` |
| 59 | An | both find fill tilt tilt | `−12 ÷ −2 ⚖ 3 × ? → 2`<br>`−2 × −4 ⚖ ? → 8`<br>`−20 − 10 ⚖ −7 + ? → −23`<br>`−2 × −6 ⚖ 2 × 6 → ⚖`<br>`−20 + −40 ⚖ −236 ÷ 4 → ➡` | `−6 ÷ −2 ⚖ ? ÷ 7 → 21` |
| 60 | An | tilt fill find find both | `30 − −20 ⚖ 102 ÷ 2 → ➡`<br>`−10 × −4 ⚖ 10 + ? → 30`<br>`−21 ÷ −3 ⚖ ? → 7`<br>`−24 ÷ −4 ⚖ ? → 6`<br>`−50 + −30 ⚖ −130 − ? → −50` | `60 − −30 ⚖ 58 + 29 → ⬅` |
| 61 | An | fill find tilt both fill | `−30 − −50 ⚖ −9 + ? → 29`<br>`−8 × −10 ⚖ ? → 80`<br>`−10 + −90 ⚖ −90 + −10 → ⚖`<br>`−80 + 70 ⚖ −20 ÷ ? → 2`<br>`−56 ÷ −7 ⚖ 7 + ? → 1` | `−10 − −30 ⚖ 10 + ? → 10` |
| 62 | An | both fill tilt both find | `3 − −5 ⚖ 2 × ? → 4`<br>`−2 − 46 ⚖ −7 + ? → −41`<br>`13 + −97 ⚖ −981 ÷ 9 → ⬅`<br>`−32 ÷ −8 ⚖ ? ÷ 7 → 28`<br>`−10 × −10 ⚖ ? → 100` | `2 − −6 ⚖ 16 − ? → 8` |
| 63 | An | tilt tilt both find fill | `−6 × −10 ⚖ 41 − −28 → ➡`<br>`−6 × −2 ⚖ 3 × 3 → ⬅`<br>`−14 ÷ −7 ⚖ 10 ÷ ? → 5`<br>`−7 + −2 + 28 ⚖ ? → 19`<br>`6 − −43 − −24 ⚖ 43 + ? → 30` | `−10 × −7 ⚖ 280 ÷ 4 → ⚖` |
| 64 | An | both fill find find tilt | `−17 − −67 − 7 ⚖ ? ÷ 5 → 215`<br>`−81 ÷ −9 ⚖ 1 + ? → 8`<br>`−90 ÷ −9 ⚖ ? → 10`<br>`−42 + 65 + −41 ⚖ ? → −18`<br>`−9 × −9 ⚖ −64 + 138 → ⬅` | `6 − 72 − −60 ⚖ ? ÷ 3 → −18` |
| 65 | An | both fill find tilt fill | `−7 × −5 ⚖ 18 − ? → −17`<br>`5 + −5 + −49 ⚖ 8 + ? → −57`<br>`−40 − 6 − −35 ⚖ ? → −11`<br>`−60 ÷ −5 ⚖ 8 × 2 → ➡`<br>`−3 + 7 + 10 ⚖ 2 + ? → 12` | `−8 × −4 ⚖ ? × 4 → 8` |
| 66 | An | fill tilt both find both | `−55 − −57 − 7 − −14 − 5 ⚖ 3 + ? → 1`<br>`−35 ÷ 5 ⚖ −1 − 6 → ⚖`<br>`16 + −55 + −2 + 9 + −15 ⚖ −94 ÷ ? → 2`<br>`−4 − 21 − 28 − −46 − −21 ⚖ ? → 14`<br>`31 × −4 ⚖ ? − −21 → −145` | `−3 − −9 − −5 − −3 − −2 ⚖ −5 + ? → 21` |
| 67 | An | both find fill tilt tilt | `−20 ÷ 10 ⚖ −3 − ? → −1`<br>`110 − −750 ⚖ ? → 860`<br>`310 + −610 ⚖ −100 + ? → −200`<br>`39 × −2 ⚖ −246 ÷ 3 → ⬅`<br>`−19 × −3 ⚖ 7 + 50 → ⚖` | `−70 ÷ 10 ⚖ −42 ÷ ? → 6` |
| 68 | An | both find find tilt fill | `−20 ÷ −4 ⚖ 30 ÷ ? → 6`<br>`−670 + 520 ⚖ ? → −150`<br>`−60 ÷ 2 ⚖ ? → −30`<br>`10 × −11 ⚖ 2 × −55 → ⚖`<br>`−430 − −110 − −170 ⚖ 20 + ? → −170` | `−28 ÷ −4 ⚖ ? − 1 → 8` |
| 69 | An | fill tilt fill both find | `170 + 640 + −730 ⚖ 20 + ? → 60`<br>`460 ÷ −10 ⚖ −37 − 15 → ⬅`<br>`−590 + 880 + −390 ⚖ 60 + ? → −160`<br>`−3 × 93 ⚖ −31 × ? → 9`<br>`−850 − −370 − −730 ⚖ ? → 250` | `600 + −220 + 470 ⚖ 310 + ? → 540` |
| 70 | An | both fill find both tilt | `−8 − −1 ⚖ −5 − ? → 2`<br>`27 + −6 ⚖ 9 + ? → 12`<br>`−10 × −38 ⚖ ? → 380`<br>`−600 ÷ −10 ⚖ ? × 5 → 12`<br>`10 − −583 ⚖ 601 + −3 → ➡` | `−9 − −7 ⚖ −16 ÷ ? → 8` |
| 71 | An | fill tilt find both tilt | `88 − 8 − −523 ⚖ −91 + ? → 694`<br>`−65 × 10 ⚖ 10 + −660 → ⚖`<br>`−880 ÷ −10 ⚖ ? → 88`<br>`10 × −88 ⚖ −110 × ? → 8`<br>`−7 + 490 + 6 ⚖ 589 − 95 → ➡` | `−4 − −60 − 1 ⚖ 6 + ? → 49` |
| 72 | An | tilt both find fill find | `28 × −10 ⚖ −306 − −29 → ➡`<br>`−746 + −46 + −172 + 7 ⚖ −779 − ? → 178`<br>`−88 ÷ −4 ⚖ ? → 22`<br>`80 ÷ −5 ⚖ 14 + ? → −30`<br>`−54 − 87 − −905 − −32 ⚖ ? → 796` | `54 × −10 ⚖ −154 + −433 → ⬅` |
| 73 | An | fill tilt both fill find | `−81 ÷ −3 ⚖ 15 + ? → 12`<br>`−665 − −482 ⚖ −732 ÷ 4 → ⚖`<br>`−74 × −10 ⚖ 3700 ÷ ? → 5`<br>`−5400 + −551 ⚖ 836 + ? → −6787`<br>`883 + −625 ⚖ ? → 258` | `−33 ÷ −3 ⚖ 2 + ? → 9` |
| 74 | An | tilt both both fill find | `−432 − 219 − 780 ⚖ 83 + −1519 → ⬅`<br>`−2 × −5 × 9 ⚖ 9 × ? → 10`<br>`8260 + −615 + 330 ⚖ 14225 − ? → 6250`<br>`−40 ÷ −4 ÷ −5 ⚖ −4 + ? → 2`<br>`547 − −710 − 3480 ⚖ ? → −2223` | `−2110 − 805 − 649 ⚖ −5874 − −2310 → ⚖` |
| 75 | An | both tilt fill find tilt | `−12 ÷ 2 ÷ 2 ⚖ −6 ÷ ? → 2`<br>`−2 × 5 × 9 ⚖ 7 × −12 → ➡`<br>`−6020 + 507 + 508 ⚖ 8 + ? → −5013`<br>`5680 − −466 − 305 ⚖ ? → 5841`<br>`−2 × 9 × −2 ⚖ 93 ÷ 3 → ⬅` | `−16 ÷ 2 ÷ −2 ⚖ ? − 1 → 5` |
| 76 | An | fill tilt find both find | `−48 ÷ −2 ÷ 3 ⚖ 1 + ? → 7`<br>`875 + −1460 + 370 + −504 ⚖ −3600 ÷ 5 → ⬅`<br>`−4 × −2 × −9 × 4 ⚖ ? → −288`<br>`−409 − 4550 − 387 − 510 ⚖ 6 × ? → −976`<br>`−224 ÷ 4 ÷ 2 ÷ −4 ⚖ ? → 7` | `36 ÷ −2 ÷ 2 ⚖ 5 + ? → −14` |
| 77 | An | fill both find fill tilt | `−5 × 3 × 4 ⚖ 80 + ? → −140`<br>`−1100 + 5100 ⚖ 5000 − ? → 1000`<br>`300 ÷ −5 ÷ 5 ÷ −4 ⚖ ? → 3`<br>`41000 − −1100 ⚖ 6300 + ? → 35800`<br>`−47000 + 80000 ⚖ 3720 + 29365 → ➡` | `3 × 8 × −2 ⚖ 9 + ? → −57` |
| 78 | An | both tilt both fill find | `25000 − −8900 − 20000 ⚖ ? − 7000 → 20900`<br>`−48 ÷ −2 ÷ 4 ⚖ 3 × 2 → ⚖`<br>`98000 − −30000 − 31000 ⚖ ? − −56000 → 41000`<br>`3 × −2 × 6 × −9 ⚖ 57 + ? → 267`<br>`91000 + −76000 + −720000 ⚖ ? → −705000` | `−45000 − 8100 − 730000 ⚖ −578100 − ? → 205000` |
| 79 | An | both find tilt fill tilt | `64000 − 190000 − −16000 ⚖ −90000 − ? → 20000`<br>`−1600 + 39000 + 710000 ⚖ ? → 747400`<br>`−7 × −4 × 3 × −5 ⚖ −374 − 54 → ⬅`<br>`−420 ÷ 3 ÷ 5 ÷ 4 ⚖ −2 + ? → −5`<br>`3 × −6 × −9 × 2 ⚖ 108 × 3 → ⚖` | `5200 − −64000 − −60000 ⚖ ? − 32300 → 161500` |
| 80 | An | find both fill tilt find | `−2 × −4 × −6 × 7 ⚖ ? → −336`<br>`−336 ÷ −4 ÷ 3 ÷ −4 ⚖ −63 ÷ ? → 9`<br>`−6900 + −320000 + 2500 + 6600 ⚖ 49000 + ? → −366800`<br>`420 ÷ −3 ÷ 5 ÷ 4 ⚖ −3 + −4 → ⚖`<br>`−6600 − −3600 − 5400 − −810000 ⚖ ? → 801600` | `9 × −3 × 2 × 5 ⚖ ? → −270` |
| 81 | B | find find find find find | `0,2 − 0,1 ⚖ ? → 0,1`<br>`5,4 ÷ 3 ⚖ ? → 1,8`<br>`0,1 + 0,7 ⚖ ? → 0,8`<br>`0,1 + 0,8 ⚖ ? → 0,9`<br>`7 × 2,2 ⚖ ? → 15,4` | `0,8 − 0,1 ⚖ ? → 0,7` |
| 82 | B | fill both tilt find both | `2 × 1,1 ⚖ 0,4 + ? → 1,8`<br>`0,7 − 0,1 ⚖ 2 × ? → 0,3`<br>`0,8 − 0,2 − 0,1 ⚖ 2 × 0,2 → ⬅`<br>`38 ÷ 5 ⚖ ? → 7,6`<br>`0,3 + 0,1 + 0,5 ⚖ ? ÷ 3 → 2,7` | `2 × 1,6 ⚖ 0,8 + ? → 2,4` |
| 83 | B | both tilt tilt fill find | `0,9 − 0,1 − 0,1 ⚖ 2,8 ÷ ? → 4`<br>`6 × 3,5 ⚖ 30,4 − 9,1 → ➡`<br>`0,4 + 0,2 + 0,3 ⚖ 4 × 0,2 → ⬅`<br>`7,1 × 5 ⚖ 7,6 + ? → 27,9`<br>`46,5 ÷ 5 ⚖ ? → 9,3` | `0,9 − 0,4 − 0,4 ⚖ ? − 0,1 → 0,2` |
| 84 | B | find find fill tilt both | `1,3 − 0,4 ⚖ ? → 0,9`<br>`19,5 ÷ 5 ⚖ ? → 3,9`<br>`15,6 ÷ 6 ⚖ 0,7 + ? → 1,9`<br>`1,7 + 2,8 ⚖ 0,5 + 3,1 → ⬅`<br>`4,7 × 7 ⚖ 2 × ? → 16,45` | `5,3 − 1,4 ⚖ ? → 3,9` |
| 85 | B | find fill both fill tilt | `7 × 2,4 ⚖ ? → 16,8`<br>`2,6 + 5,8 ⚖ 4,5 + ? → 3,9`<br>`52,8 ÷ 6 ⚖ 14,2 − ? → 5,4`<br>`3,5 + 0,8 ⚖ 0,9 + ? → 3,4`<br>`4,6 − 3,7 ⚖ 2 × 0,55 → ➡` | `8,6 × 3 ⚖ ? → 25,8` |
| 86 | B | tilt both both find fill | `39,2 ÷ 7 ⚖ 10,6 − 5 → ⚖`<br>`5,1 − 4,9 ⚖ 0,8 ÷ ? → 4`<br>`5,7 + 3,8 ⚖ ? − 6,6 → 16,1`<br>`9 × 6,6 ⚖ ? → 59,4`<br>`5,8 − 4,9 ⚖ 0,5 + ? → 0,4` | `40,6 ÷ 7 ⚖ 2 × 3,3 → ➡` |
| 87 | B | fill find tilt tilt both | `0,1 ÷ 2 ⚖ 0,02 + ? → 0,03`<br>`0,75 × 2 ⚖ ? → 1,5`<br>`0,65 × 4 ⚖ 5,7 ÷ 3 → ⬅`<br>`2,8 + 3 ⚖ 4,9 + 0,9 → ⚖`<br>`8,2 − 7 ⚖ 1,3 − ? → 0,1` | `0,2 ÷ 4 ⚖ 0,04 + ? → 0,01` |
| 88 | B | find both tilt fill find | `3 + 2,1 ⚖ ? → 5,1`<br>`7,9 − 6 ⚖ 3,8 ÷ ? → 2`<br>`0,6 ÷ 4 ⚖ 3 × 0,05 → ⚖`<br>`3,4 ÷ 4 ⚖ 0,27 + ? → 0,58`<br>`2,05 × 5 ⚖ ? → 10,25` | `4,9 + 1 ⚖ ? → 5,9` |
| 89 | B | fill both find tilt fill | `2,8 ÷ 8 ⚖ 0,13 + ? → 0,22`<br>`4,7 − 3 − 0,8 ⚖ 0,1 × ? → 9`<br>`8 × 0,65 ⚖ ? → 5,2`<br>`7,4 + 1 + 2,8 ⚖ 20,2 − 9,9 → ⬅`<br>`4,9 + 8 + 1,7 ⚖ 5,2 + ? → 9,4` | `2,75 ÷ 5 ⚖ 0,49 + ? → 0,06` |
| 90 | B | both fill find both tilt | `8 − 2,9 − 1,1 ⚖ 5 − ? → 1`<br>`4,1 + 9,3 + 8 ⚖ 3,4 + ? → 18`<br>`2,75 × 5 ⚖ ? → 13,75`<br>`6 − 4,4 − 0,7 ⚖ ? × 0,1125 → 8`<br>`14 ÷ 8 ⚖ 5,52 ÷ 3 → ➡` | `8 − 6,4 − 0,4 ⚖ 6 ÷ ? → 5` |
| 91 | B | find both fill tilt tilt | `5 × 2,15 ⚖ ? → 10,75`<br>`8 × 2,15 ⚖ 2 × ? → 8,6`<br>`5,37 + 1,52 ⚖ 1,11 + ? → 5,78`<br>`13,2 ÷ 8 ⚖ 0,68 + 0,97 → ⚖`<br>`5,94 − 2,4 ⚖ 4,19 − 0,6 → ➡` | `4 × 1,85 ⚖ ? → 7,4` |
| 92 | B | fill find both tilt find | `1,4 ÷ 10 ⚖ 0,03 + ? → 0,11`<br>`0,6 − 0,26 ⚖ ? → 0,34`<br>`0,22 + 2,09 ⚖ 4,09 − ? → 1,78`<br>`55,3 × 10 ⚖ 730 − 83 → ➡`<br>`385,2 ÷ 100 ⚖ ? → 3,852` | `20,4 ÷ 10 ⚖ 0,78 + ? → 1,26` |
| 93 | B | both find fill tilt fill | `2,75 − 1,8 − 0,27 ⚖ 3,4 ÷ ? → 5`<br>`2,4 + 2,24 + 2,79 ⚖ ? → 7,43`<br>`1,3 + 1,96 + 3,8 ⚖ 0,92 + ? → 6,14`<br>`623,5 ÷ 100 ⚖ 24,94 ÷ 4 → ⚖`<br>`8,725 × 10 ⚖ 65,6 + ? → 21,65` | `5,7 − 4,81 − 0,22 ⚖ ? − 0,06 → 0,73` |
| 94 | B | fill find both tilt both | `18,7 × 100 ⚖ 880 + ? → 990`<br>`5,23 − 4,35 − 0,79 ⚖ ? → 0,09`<br>`3,91 + 0,21 + 5,9 ⚖ 2 × ? → 5,01`<br>`648,4 ÷ 10 ⚖ 11 + 47,14 → ⬅`<br>`5,2 − 2,36 − 1,97 ⚖ ? ÷ 5 → 4,35` | `95,1 × 100 ⚖ 1410 + ? → 8100` |
| 95 | B | tilt tilt fill both find | `12,801 × 10 ⚖ 8 × 16,07 → ➡`<br>`60,498 × 10 ⚖ 1062,2 − 458 → ⬅`<br>`506,95 ÷ 10 ⚖ 39 + ? → 11,695`<br>`6,57 − 1 − 0,6 ⚖ 24,85 ÷ ? → 5`<br>`5,44 + 9 + 20,1 ⚖ ? → 34,54` | `78,68 × 100 ⚖ 8733 − 865 → ⚖` |
| 96 | B | find fill tilt find both | `4 ÷ 8 ⚖ ? → 0,5`<br>`17,09 − 9 − 3,84 ⚖ 3,04 + ? → 1,21`<br>`5,1 × 0,3 ⚖ 5,88 ÷ 4 → ⬅`<br>`8,08 + 1,17 + 6,5 + 4 ⚖ ? → 19,75`<br>`46 ÷ 5 ⚖ 2 × ? → 4,6` | `3 ÷ 5 ⚖ ? → 0,6` |
| 97 | B | both find fill fill tilt | `19 + 5,04 + 7,36 + 12,4 ⚖ 50,8 − ? → 7`<br>`16 − 10,3 − 1,88 − 0,3 ⚖ ? → 3,52`<br>`1,9 × 0,3 ⚖ 0,5 + ? → 0,07`<br>`14 + 14,9 + 9,56 + 10,1 ⚖ 8,48 + ? → 40,08`<br>`36 ÷ 8 ⚖ 2,2 + 3,2 → ➡` | `2 + 0,47 + 9,6 + 1,4 ⚖ ? × 2,245 → 6` |
| 98 | B | tilt fill find both both | `5,6 × 0,2 ⚖ 0,224 × 5 → ⚖`<br>`2,865 − 2,435 ⚖ 0,05 + ? → 0,38`<br>`3,215 − 2,005 ⚖ ? → 1,21`<br>`0,7 + 0,915 ⚖ 4,845 ÷ ? → 3`<br>`13 ÷ 4 ⚖ ? − 0,71 → 3,96` | `2,6 × 0,5 ⚖ 6 ÷ 4 → ➡` |
| 99 | B | both tilt fill tilt find | `8,3 × 0,4 ⚖ 4,51 − ? → 1,19`<br>`3,4 × 0,8 ⚖ 2,95 − 0,32 → ⬅`<br>`3,7 − 1,005 − 0,4 ⚖ 1,34 + ? → 0,955`<br>`72 ÷ 5 ⚖ 2,88 × 5 → ⚖`<br>`3,35 + 1,465 + 0,5 ⚖ ? → 5,315` | `5,3 × 0,5 ⚖ ? × 0,6625 → 4` |
| 100 | B | both tilt find find fill | `3,605 + 1,15 + 2,45 ⚖ 36,025 ÷ ? → 5`<br>`4,5 × 0,5 ⚖ 0,88 + 1,37 → ⚖`<br>`90 ÷ 4 ⚖ ? → 22,5`<br>`3,55 − 0,725 − 0,055 ⚖ ? → 2,77`<br>`3 ÷ 8 ⚖ 0,126 + ? → 0,249` | `0,075 + 1,95 + 1,95 ⚖ ? − 0,965 → 4,94` |
| 101 | B | both find tilt fill fill | `10 ÷ 8 ⚖ 2 × ? → 0,625`<br>`3,7 × 0,8 ⚖ ? → 2,96`<br>`4,2 + 2 + 17,255 ⚖ 4,523 × 5 → ⬅`<br>`15,05 + 16 + 16,305 ⚖ 5,09 + ? → 42,265`<br>`12 − 11,3 − 0,145 ⚖ 0,073 + ? → 0,482` | `54 ÷ 8 ⚖ ? ÷ 5 → 33,75` |
| 102 | B | fill find both tilt both | `12,375 + 14,3 + 11 ⚖ 8,93 + ? → 28,745`<br>`0,4 × 0,1 ⚖ ? → 0,04`<br>`16,1 − 8,1 − 3,85 − 3 ⚖ 1,88 − ? → 0,73`<br>`15,965 − 5,205 − 2 − 0,25 ⚖ 13,28 − 4,41 → ➡`<br>`1,5 ÷ 0,5 ⚖ ? × 1 → 3` | `6,15 + 11,335 + 2 ⚖ 17,4 + ? → 2,085` |
| 103 | B | fill both find tilt tilt | `19,8 − 15 − 0,8 − 0,275 ⚖ 0,611 + ? → 3,114`<br>`12 + 3,2 + 12,9 + 0,925 ⚖ 5,805 × ? → 5`<br>`1,2 ÷ 0,4 ⚖ ? → 3`<br>`0,01 × 0,05 ⚖ 0,0025 ÷ 5 → ⚖`<br>`0,03 × 0,3 ⚖ 0,008 + 0,002 → ➡` | `18,7 − 14,4 − 2 − 1,415 ⚖ 0,223 + ? → 0,662` |
| 104 | B | fill tilt find both find | `0,8985 − 0,2535 ⚖ 0,207 + ? → 0,438`<br>`0,03 × 0,4 ⚖ 0,044 ÷ 4 → ⬅`<br>`0,5105 + 0,7865 ⚖ ? → 1,297`<br>`5,6 ÷ 0,7 ⚖ 11 − ? → 3`<br>`1,8 ÷ 0,9 ⚖ ? → 2` | `0,7435 − 0,0405 ⚖ 0,24 + ? → 0,463` |
| 105 | B | fill find fill both tilt | `1,4575 − 0,7405 ⚖ 0,134 + ? → 0,583`<br>`7 ÷ 0,7 ⚖ ? → 10`<br>`0,6365 + 0,6295 ⚖ 0,308 + ? → 0,958`<br>`0,25 × 0,12 ⚖ 0,09 ÷ ? → 3`<br>`1,4385 + 2,9115 ⚖ 8 × 0,545 → ➡` | `2,6985 − 0,7665 ⚖ 0,575 + ? → 1,357` |
| 106 | B | fill tilt both find both | `1,8775 + 1,4515 ⚖ 1,6 + ? → 1,729`<br>`0,12 × 0,5 ⚖ 0,01 + 0,05 → ⚖`<br>`2,5335 − 2,2555 ⚖ 4 × ? → 0,0695`<br>`2,0165 − 0,1175 ⚖ ? → 1,899`<br>`10,8 ÷ 0,9 ⚖ ? ÷ 5 → 60` | `1,6365 + 2,6435 ⚖ 0,45 + ? → 3,83` |
| 107 | B | find both tilt tilt fill | `8,55 − 2 − 0,35 ⚖ ? → 6,2`<br>`6 ÷ 3 ÷ 5 ⚖ 0,8 ÷ ? → 2`<br>`5 × 0,8 × 4 ⚖ 16,7 − 3,3 → ⬅`<br>`2,945 + 4,55 + 5 ⚖ 7 × 1,785 → ⚖`<br>`5 × 1,2 × 3 ⚖ 6 + ? → 12` | `8,95 − 5 − 0,85 ⚖ ? → 3,1` |
| 108 | B | find tilt fill find both | `7,45 − 2,5 − 2 − 1,9225 ⚖ ? → 1,0275`<br>`24 ÷ 4 ÷ 4 ⚖ 6 × 0,25 → ⚖`<br>`6,4 ÷ 2 ÷ 4 ÷ 2 ⚖ 0,2 + ? → 0,2`<br>`2,3 + 3 + 10,65 + 6,0765 ⚖ ? → 22,0265`<br>`0,4 × 3 × 0,4 × 3 ⚖ 0,72 × ? → 2` | `9,75 − 4,4 − 3 − 1,6185 ⚖ ? → 0,7315` |
| 109 | B | find fill tilt fill both | `7,785 − 2,6795 − 2 − 0,1 ⚖ ? → 3,0055`<br>`0,25 × 4 × 0,8 ⚖ 0,3 + ? → 0,5`<br>`100 ÷ 5 ÷ 2 ÷ 4 ⚖ 1,4 + 0,5 → ⬅`<br>`4 + 6,25 + 5,95 + 6,4035 ⚖ 8,44 + ? → 14,1635`<br>`1 + 1,05 + 0,8 + 6,35 + 5,7405 ⚖ 17,7705 − ? → 2,83` | `8,7205 − 4 − 3,3 − 1,225 ⚖ ? → 0,1955` |
| 110 | B | both find both fill tilt | `45 ÷ 3 ÷ 5 ÷ 4 ⚖ 1,5 ÷ ? → 2`<br>`0,1 + 9,6 + 8,3 + 3,545 + 2 ⚖ ? → 23,545`<br>`0,25 × 0,6 × 2 × 2,5 ⚖ ? − 0,32 → 1,07`<br>`9,535 − 3 − 1,9 − 0,525 − 0,5 ⚖ 1,63 + ? → 1,98`<br>`9,785 − 4,55 − 3 − 1,25 − 0,155 ⚖ 1,5 − 0,5 → ➡` | `12 ÷ 5 ÷ 4 ÷ 3 ⚖ 0,025 × ? → 8` |
| 111 | Bn | find find find find find | `−1,5 − −0,3 ⚖ ? → −1,2`<br>`0,2 + −1,3 ⚖ ? → −1,1`<br>`−2,7 × 3 ⚖ ? → −8,1`<br>`17,8 ÷ −2 ⚖ ? → −8,9`<br>`5,4 × −3 ⚖ ? → −16,2` | `−4,8 − −0,3 ⚖ ? → −4,5` |
| 112 | Bn | fill find both tilt find | `−5,2 ÷ 2 ⚖ −0,3 + ? → −2,3`<br>`−3,6 + −0,3 ⚖ ? → −3,9`<br>`2,9 − 4,9 ⚖ −2,6 − ? → −0,6`<br>`3 × −7,1 ⚖ −42,6 ÷ 2 → ⚖`<br>`−27,3 ÷ 3 ⚖ ? → −9,1` | `−4,4 ÷ 2 ⚖ 0,4 + ? → −2,6` |
| 113 | Bn | tilt fill fill both find | `37,1 ÷ −7 ⚖ −1,9 × 3 → ⬅`<br>`−1,8 × 8 ⚖ −0,6 + ? → −13,8`<br>`−3,2 + 5,2 ⚖ −0,8 + ? → 2,8`<br>`−2,6 − 4,9 ⚖ −15 ÷ ? → 2`<br>`2,8 + −4,6 ⚖ ? → −1,8` | `36,4 ÷ −7 ⚖ −26 ÷ 5 → ⚖` |
| 114 | Bn | both find fill tilt both | `0,8 + −4,4 ⚖ 3 × ? → −1,2`<br>`−4,2 − 0,8 ⚖ ? → −5`<br>`−65,6 ÷ 8 ⚖ −0,4 + ? → −7,8`<br>`−8,8 × 6 ⚖ −43,6 + −0,7 → ➡`<br>`4,8 − 5,7 ⚖ ? ÷ 4 → −3,6` | `−2,9 + 3,7 ⚖ 1,2 − ? → 0,4` |
| 115 | Bn | both tilt fill find tilt | `−0,02 − 5,17 ⚖ −15,57 ÷ ? → 3`<br>`−2,2 × −0,5 ⚖ 1,3 − 0,2 → ⚖`<br>`−1,8 ÷ −0,3 ⚖ 9 + ? → −3`<br>`−6,2 × −0,3 ⚖ ? → 1,86`<br>`6,92 + −7,65 ⚖ −0,0875 × 8 → ➡` | `−8,12 − 1,31 ⚖ ? − −1,85 → −11,28` |
| 116 | Bn | find find tilt both fill | `−0,6 ÷ −0,2 ⚖ ? → 3`<br>`−1,2 ÷ −0,2 ⚖ ? → 6`<br>`−3,4 × −0,5 ⚖ 2 × 0,95 → ➡`<br>`−6,5 − −5,35 ⚖ −0,575 × ? → 2`<br>`8,23 + −2,9 + 10,28 ⚖ 9,77 + ? → 5,84` | `−0,4 ÷ −0,2 ⚖ ? → 2` |
| 117 | Bn | fill find both fill tilt | `−5,5 × −0,7 ⚖ 0,55 + ? → 3,3`<br>`−7,2 ÷ −0,9 ⚖ ? → 8`<br>`1,17 + −5,09 + −10,75 ⚖ −18,01 − ? → −3,34`<br>`9,34 + 6,75 + −5,79 ⚖ 2,2 + ? → 8,1`<br>`4,57 − −9,81 − 6,34 ⚖ 1,02 + 7,02 → ⚖` | `−7,2 × −0,8 ⚖ 0,02 + ? → 5,74` |
| 118 | Bn | find both tilt fill both | `−4,5 ÷ −0,9 ⚖ ? → 5`<br>`10,65 − −10,43 − 5,87 ⚖ 76,05 ÷ ? → 5`<br>`1,7 − −9,13 − −8,41 ⚖ 26,23 − 7,37 → ⬅`<br>`7,4 + −10,1 + 3,11 ⚖ 0,05 + ? → 0,36`<br>`−8,9 × −0,9 ⚖ ? − 6,96 → 14,97` | `−8,1 ÷ −0,9 ⚖ ? → 9` |
| 119 | Bn | both tilt find tilt fill | `−0,205 − −0,815 ⚖ 0,42 − ? → −0,19`<br>`−0,7 ÷ 2 ⚖ −1,16 ÷ 4 → ➡`<br>`−4 × 0,35 ⚖ ? → −1,4`<br>`−2,355 + 0,3 ⚖ −3,516 − −1,46 → ⬅`<br>`−28,2 × −100 ⚖ −240 + ? → 3060` | `−3,995 − −3,595 ⚖ ? × 4 → −0,1` |
| 120 | Bn | find find both tilt fill | `2,6 ÷ −10 ⚖ ? → −0,26`<br>`10,3 × −100 ⚖ ? → −1030`<br>`179,5 ÷ −1000 ⚖ −0,8975 ÷ ? → 5`<br>`3,175 + 2,55 + −1,535 ⚖ 3,7 + 0,4 → ⬅`<br>`−1,55 − 0,535 − 2,85 ⚖ −0,793 + ? → −4,142` | `5,3 ÷ −10 ⚖ ? → −0,53` |
| 121 | Bn | fill fill tilt find both | `70,335 × −10 ⚖ −5,8 + ? → −697,55`<br>`−2,925 + −3,7 + 0,25 ⚖ −0,004 + ? → −6,371`<br>`−1,965 − 1,975 − 3,15 ⚖ −14,03 − −6,95 → ➡`<br>`−11,6 ÷ −8 ⚖ ? → 1,45`<br>`−3,245 + 2,995 + 2,9 ⚖ 1,325 × ? → 2` | `62,504 × −10 ⚖ −483 + ? → −142,04` |
| 122 | Bn | both fill find tilt both | `−5,3 − −4,8 − −4,7485 ⚖ 5,1555 − ? → 0,907`<br>`−1,2 + −4,4905 + 4,2715 ⚖ −0,001 + ? → −1,418`<br>`−0,4285 − 4,7 − 4,565 ⚖ ? → −9,6935`<br>`38,399 × −100 ⚖ −2892,9 − 947 → ⚖`<br>`−927,27 ÷ 10 ⚖ ? × 5 → −18,5454` | `−5,5605 − −2,05 − 4,9 ⚖ −16,821 ÷ ? → 2` |
| 123 | Bn | find tilt tilt fill both | `−3,2315 − 5,5 − 1,75 ⚖ ? → −10,4815`<br>`4 × −0,5 × −5 ⚖ 1,96 × 5 → ⬅`<br>`−3,75 + −5,6445 + 1,8 ⚖ −37,9725 ÷ 5 → ⚖`<br>`4 × −0,1 × −5 ⚖ 0,3 + ? → 1,7`<br>`−1,5 ÷ −5 ÷ −3 ⚖ 2 × ? → −0,05` | `−5,155 − −2,245 − −2,9495 ⚖ ? → 0,0395` |
| 124 | Bn | find fill find both tilt | `−1,9 + −4,7 + −0,8295 + 4,15 ⚖ ? → −3,2795`<br>`−12 ÷ 4 ÷ 5 ⚖ 0,9 + ? → −1,5`<br>`0,6 × −5 × 3 ⚖ ? → −9`<br>`1,6 ÷ −4 ÷ 4 ⚖ −0,2 − ? → −0,1`<br>`−3,1 − 5,45 − 2,3395 − 1,6 ⚖ −20,4195 − −7,93 → ⚖` | `−2,6 + −1,1335 + 3,1 + 0,45 ⚖ ? → −0,1835` |
| 125 | Bn | find both fill fill tilt | `−3 × 0,5 × 0,4 × 0,25 ⚖ ? → −0,15`<br>`−0,4725 + 0,9095 + 3,4 + −2,85 ⚖ 2,961 ÷ ? → 3`<br>`−2,565 − −0,175 − 0,05 − −2,4885 ⚖ −0,005 + ? → 0,0535`<br>`−18 ÷ −3 ÷ −4 ÷ 2 ⚖ −0,06 + ? → −0,69`<br>`−3,5085 + 2,2135 + 1,415 + −3,9 ⚖ −15,8 ÷ 4 → ⬅` | `1,2 × −2 × 0,5 × 3 ⚖ ? → −3,6` |
| 126 | C | find find find find find | `1/3 + 1/3 ⚖ ? → 2/3`<br>`5 × 1/6 ⚖ ? → 5/6`<br>`1/6 ÷ 3 ⚖ ? → 1/18`<br>`5/7 − 1/7 ⚖ ? → 4/7`<br>`6/7 − 1/7 ⚖ ? → 5/7` | `1/5 + 3/5 ⚖ ? → 4/5` |
| 127 | C | fill tilt tilt both find | `1/4 × 4 ⚖ 3/4 + ? → 1/4`<br>`4/11 − 2/11 ⚖ 1/22 × 6 → ➡`<br>`1/11 + 3/11 ⚖ 9/11 ÷ 3 → ⬅`<br>`1/4 ÷ 5 ⚖ ? ÷ 5 → 1/4`<br>`1/4 × 2 ⚖ ? → 1/2` | `3 × 1/3 ⚖ 1/3 + ? → 2/3` |
| 128 | C | find both fill find tilt | `1/4 ÷ 6 ⚖ ? → 1/24`<br>`2 × 1/6 ⚖ 1 − ? → 2/3`<br>`8/11 − 1/11 ⚖ 2/11 + ? → 5/11`<br>`5/8 ÷ 3 ⚖ ? → 5/24`<br>`3/11 + 7/11 ⚖ 1 1/11 − 4/11 → ⬅` | `4/7 ÷ 3 ⚖ ? → 4/21` |
| 129 | C | tilt both fill find fill | `3/11 + 4/11 ⚖ 3 7/11 ÷ 5 → ➡`<br>`4/7 × 3 ⚖ 5 1/7 ÷ ? → 3`<br>`5/11 + 3/11 ⚖ 6/11 + ? → 2/11`<br>`8/11 − 6/11 ⚖ ? → 2/11`<br>`6/7 ÷ 2 ⚖ 1/7 + ? → 2/7` | `7/11 + 3/11 ⚖ 1 7/11 − 9/11 → ⬅` |
| 130 | C | fill find tilt both both | `3/4 − 1/4 ⚖ 1/4 + ? → 1/4`<br>`3/7 × 14 ⚖ ? → 6`<br>`6/7 ÷ 5 ⚖ 2/5 ÷ 2 → ➡`<br>`7/8 + 1/8 ⚖ 9 × ? → 1/9`<br>`7/15 − 1/15 ⚖ ? ÷ 4 → 1 3/5` | `3/8 − 1/8 ⚖ 1/8 + ? → 1/8` |
| 131 | C | tilt tilt both fill find | `7/8 ÷ 4 ⚖ 3/4 − 1/2 → ➡`<br>`6/7 + 5/7 ⚖ 9/14 × 2 → ⬅`<br>`6/7 × 9 ⚖ 30 6/7 ÷ ? → 4`<br>`28 × 6/7 ⚖ 7 + ? → 17`<br>`11/12 − 1/12 − 1/12 ⚖ ? → 3/4` | `5/6 ÷ 6 ⚖ 5/18 ÷ 2 → ⚖` |
| 132 | C | tilt find find fill both | `1/4 + 1/4 + 3/4 ⚖ 5 × 1/5 → ⬅`<br>`1/3 × 2/3 ⚖ ? → 2/9`<br>`4 ÷ 2/3 ⚖ ? → 6`<br>`8/15 − 2/15 − 1/15 ⚖ 1/6 + ? → 1/6`<br>`7 ÷ 1/2 ⚖ 7 × ? → 2` | `1/8 + 7/8 + 3/8 ⚖ 6 7/8 ÷ 5 → ⚖` |
| 133 | C | tilt fill both find both | `9/14 − 1/14 − 1/14 ⚖ 2/3 + 1/3 → ➡`<br>`8/9 + 4/9 + 2/9 ⚖ 2/9 + ? → 1 1/3`<br>`1/6 × 1/3 ⚖ 1/9 − ? → 1/18`<br>`11/12 + 5/12 + 7/12 ⚖ ? → 1 11/12`<br>`8 ÷ 1/2 ⚖ ? × 7 → 2 2/7` | `11/12 − 7/12 − 1/12 ⚖ 1/2 − 1/4 → ⚖` |
| 134 | C | both fill tilt find both | `1/4 × 1/5 ⚖ ? ÷ 4 → 1/5`<br>`2/5 − 1/10 ⚖ 1/10 + ? → 1/5`<br>`4/5 − 1/10 ⚖ 3 × 4/15 → ➡`<br>`1/10 + 2/5 ⚖ ? → 1/2`<br>`9 ÷ 1/3 ⚖ ? ÷ 3 → 81` | `1/3 × 5/6 ⚖ 1/3 − ? → 1/18` |
| 135 | C | fill find tilt both tilt | `7 ÷ 1/4 ⚖ 3 + ? → 25`<br>`4/5 − 7/10 ⚖ ? → 1/10`<br>`4/5 × 1/2 ⚖ 1/15 × 9 → ➡`<br>`1/3 × 3/5 ⚖ 1 ÷ ? → 5`<br>`11/12 + 2/3 ⚖ 4 1/4 ÷ 3 → ⬅` | `6 ÷ 2/5 ⚖ 5 + ? → 10` |
| 136 | C | tilt find fill find both | `6 ÷ 1/5 ⚖ 37 1/4 − 9 → ⬅`<br>`3/4 − 5/8 ⚖ ? → 1/8`<br>`2/5 × 1/2 ⚖ 1/10 + ? → 1/10`<br>`1/4 + 7/8 ⚖ ? → 1 1/8`<br>`4 ÷ 3/5 ⚖ 2 × ? → 3 1/3` | `5 ÷ 1/6 ⚖ 4 2/7 × 7 → ⚖` |
| 137 | C | both tilt both find fill | `4/5 × 4/5 ⚖ 3 1/5 ÷ ? → 5`<br>`8/9 + 8/9 + 1/3 ⚖ 4 8/9 ÷ 2 → ➡`<br>`8 ÷ 3/4 ⚖ ? × 1 1/3 → 8`<br>`2/3 + 11/12 + 1/12 ⚖ ? → 1 2/3`<br>`5/8 − 1/12 − 1/12 ⚖ 1/8 + ? → 1/3` | `1/6 × 5/6 ⚖ 5/12 ÷ ? → 3` |
| 138 | C | both tilt find both fill | `1/2 + 1/6 + 3/8 ⚖ 5/24 × ? → 5`<br>`7/10 − 1/5 − 1/5 ⚖ 1/10 × 3 → ⚖`<br>`1/3 ÷ 4/5 ⚖ ? → 5/12`<br>`5/6 − 5/9 − 1/9 ⚖ ? ÷ 5 → 5/6`<br>`1/3 × 9/10 ⚖ 1/10 + ? → 1/5` | `2/3 + 1/9 + 7/12 ⚖ 1 7/9 − ? → 5/12` |
| 139 | C | both tilt fill tilt find | `1/2 × 2/7 ⚖ 3/7 ÷ ? → 3`<br>`5/6 − 4/9 − 2/9 ⚖ 1/12 + 1/12 → ⚖`<br>`5/8 + 3/4 + 1/12 ⚖ 1/6 + ? → 1 7/24`<br>`2/3 × 5/8 ⚖ 1 1/2 − 1 → ➡`<br>`1/6 ÷ 1/2 ⚖ ? → 1/3` | `2/7 × 1/2 ⚖ ? − 1/7 → 2/7` |
| 140 | C | tilt find find both fill | `2/5 ÷ 1/5 ⚖ 3 × 7/12 → ⬅`<br>`2/3 × 7/10 ⚖ ? → 7/15`<br>`4/5 ÷ 1/2 ⚖ ? → 1 3/5`<br>`3/4 − 1/3 ⚖ 5 × ? → 1/12`<br>`1/4 + 4/7 ⚖ 1/14 + ? → 3/4` | `1/4 ÷ 3/7 ⚖ 2 1/3 ÷ 4 → ⚖` |
| 141 | C | fill both tilt both find | `1/6 + 2/5 ⚖ 1/15 + ? → 1/2`<br>`1/6 × 8/9 ⚖ 4/9 ÷ ? → 3`<br>`1/2 − 2/7 ⚖ 1/7 + 1/7 → ➡`<br>`3/4 ÷ 1/5 ⚖ ? × 1 7/8 → 2`<br>`1/4 + 5/7 ⚖ ? → 27/28` | `2/3 + 1/4 ⚖ 1/4 + ? → 2/3` |
| 142 | C | fill find both both tilt | `4/7 × 1/6 ⚖ 1/21 + ? → 1/21`<br>`2/3 − 2/7 ⚖ ? → 8/21`<br>`2/7 ÷ 3/7 ⚖ 5 × ? → 2/15`<br>`1/5 + 1/6 + 1/6 ⚖ ? ÷ 3 → 1 3/5`<br>`3/4 − 4/7 − 1/7 ⚖ 1/14 ÷ 2 → ⚖` | `1/5 × 5/9 ⚖ 1/18 + ? → 1/18` |
| 143 | C | find tilt fill tilt both | `2/7 ÷ 5/7 ⚖ ? → 2/5`<br>`2/7 + 2/3 + 1/3 ⚖ 2 2/7 ÷ 2 → ⬅`<br>`7/9 × 3/8 ⚖ 1/8 + ? → 1/6`<br>`7/10 × 5/7 ⚖ 1 − 1/2 → ⚖`<br>`5/6 − 2/5 − 2/5 ⚖ 1/6 ÷ ? → 5` | `3/8 ÷ 1/4 ⚖ ? → 1 1/2` |
| 144 | C | find tilt fill find both | `1 1/2 ÷ 1/2 ⚖ ? → 3`<br>`1 1/4 ÷ 3 ⚖ 1/3 + 1/12 → ⚖`<br>`6/7 + 1/2 + 1/2 ⚖ 1/7 + ? → 1 5/7`<br>`4/7 − 1/4 − 1/4 ⚖ ? → 1/14`<br>`1/6 × 3 2/5 ⚖ ? ÷ 5 → 2 5/6` | `1 1/2 ÷ 2 ⚖ ? → 3/4` |
| 145 | C | fill both tilt fill find | `1 2/3 × 1/3 ⚖ 4/9 + ? → 1/9`<br>`1 2/3 ÷ 6 ⚖ ? × 5 → 1/18`<br>`8/9 − 5/9 − 1/6 ⚖ 2 × 1/12 → ⚖`<br>`3/10 + 3/5 + 1/5 ⚖ 2/5 + ? → 7/10`<br>`1/4 + 5/8 + 1/4 ⚖ ? → 1 1/8` | `1 1/2 × 4 ⚖ 1 1/3 + ? → 4 2/3` |
| 146 | C | fill tilt both both find | `2 1/3 ÷ 2 ⚖ 1/3 + ? → 5/6`<br>`1/4 + 5/8 + 1/2 ⚖ 2 1/2 − 1 1/4 → ⬅`<br>`1/3 − 1/12 − 1/12 ⚖ ? − 1/6 → 1/3`<br>`3 1/6 × 1/2 ⚖ 2 × ? → 19/24`<br>`9/10 − 2/5 − 1/5 − 1/5 ⚖ ? → 1/10` | `3 1/2 ÷ 3 ⚖ 5/6 + ? → 1/3` |
| 147 | C | find both tilt tilt fill | `7/9 − 2/9 − 1/6 − 1/6 ⚖ ? → 2/9`<br>`3 1/4 ÷ 4 ⚖ 3 1/4 ÷ ? → 4`<br>`1/4 + 1/6 + 1/4 + 1/4 ⚖ 5 ÷ 5 → ➡`<br>`1 3/4 × 2/3 ⚖ 1/2 + 1/2 → ⬅`<br>`3 4/5 × 5 ⚖ 4 + ? → 15` | `5/6 − 1/3 − 1/6 − 1/12 ⚖ ? → 1/4` |
| 148 | C | find both find fill tilt | `5/6 − 1/4 − 1/6 − 1/8 ⚖ ? → 7/24`<br>`1 1/4 ÷ 1/3 ⚖ ? − 2 → 5 3/4`<br>`6 × 1 5/6 ⚖ ? → 11`<br>`7/10 + 3/5 + 4/5 + 1/5 ⚖ 3/10 + ? → 2`<br>`3 3/4 ÷ 2 ⚖ 9 × 1/6 → ⬅` | `5/6 − 1/3 − 2/9 − 1/6 ⚖ ? → 1/9` |
| 149 | C | fill tilt both fill find | `3 1/5 × 3 ⚖ 1 1/5 + ? → 8 2/5`<br>`3 1/2 ÷ 3/4 ⚖ 5 2/3 − 1/3 → ➡`<br>`1 − 4/5 ⚖ ? ÷ 5 → 1`<br>`2 + 2/5 ⚖ 2/5 + ? → 2`<br>`5 + 1/3 ⚖ ? → 5 1/3` | `2 4/5 × 1/2 ⚖ 1 + ? → 2/5` |
| 150 | C | tilt find both fill both | `2 ÷ 1/2 ÷ 4 ⚖ 5 ÷ 5 → ⚖`<br>`2 + 4/5 ⚖ ? → 2 4/5`<br>`2 − 4/5 ⚖ ? × 2 → 3/5`<br>`5/6 × 1/2 × 1/2 ⚖ 1/24 + ? → 1/6`<br>`4 − 4/5 ⚖ 12 4/5 ÷ ? → 4` | `2 ÷ 2/3 ÷ 3 ⚖ 1 + 1/2 → ➡` |
| 151 | C | fill both tilt find both | `5 − 1/6 ⚖ 1 1/6 + ? → 3 2/3`<br>`4 × 1/5 × 1/3 ⚖ ? ÷ 5 → 1 1/3`<br>`1/4 × 1/2 × 5 ⚖ 3/4 − 1/8 → ⚖`<br>`3 + 1/4 ⚖ ? → 3 1/4`<br>`3/5 ÷ 2 ÷ 4 ⚖ 1/8 − ? → 1/20` | `2 − 3/5 ⚖ 4/5 + ? → 3/5` |
| 152 | C | both fill tilt find find | `1 1/4 − 1 1/8 ⚖ ? − 1/4 → 3/8`<br>`6 ÷ 3/5 ÷ 5 ⚖ 1/2 + ? → 1 1/2`<br>`4 ÷ 4/5 ÷ 3 ⚖ 4 ÷ 3 → ⬅`<br>`1 5/6 + 3 1/2 ⚖ ? → 5 1/3`<br>`2/5 × 2/3 × 1/2 × 1/2 ⚖ ? → 1/15` | `1 1/2 − 1 1/8 ⚖ 1/8 × ? → 3` |
| 153 | C | fill find tilt both fill | `9 ÷ 3/4 ÷ 3 ÷ 3 ⚖ 1 + ? → 1/3`<br>`1 5/8 + 2 1/2 ⚖ ? → 4 1/8`<br>`3 1/6 + 3 1/2 ⚖ 2 1/3 × 3 → ➡`<br>`1/4 × 5 × 2/5 × 5/6 ⚖ ? ÷ 2 → 5/6`<br>`3 3/8 − 1 3/4 − 1 1/2 ⚖ 1/16 + ? → 1/16` | `2/3 ÷ 3 ÷ 2 ÷ 3 ⚖ 1/9 ÷ ? → 3` |
| 154 | C | both both tilt fill find | `7 ÷ 1/2 ÷ 2 ÷ 4 ⚖ 5 1/4 ÷ ? → 3`<br>`1 1/8 + 1 1/2 + 1 1/8 ⚖ ? − 1 3/4 → 5 1/2`<br>`1/5 × 3 × 3/4 × 5 ⚖ 1 1/4 + 1 → ⚖`<br>`3 7/8 − 2 1/4 − 1 1/4 ⚖ 1/4 + ? → 1/8`<br>`2 5/12 − 1 1/4 − 1 1/12 ⚖ ? → 1/12` | `2/5 ÷ 2 ÷ 3 ÷ 2 ⚖ ? ÷ 2 → 1/15` |
| 155 | C | fill both tilt find tilt | `3/5 × 1/2 × 1/2 × 5/6 ⚖ 1/16 + ? → 1/16`<br>`2 ÷ 1/6 ÷ 5 ÷ 3 ⚖ 1 − ? → 1/5`<br>`5/6 × 1/4 × 6 × 1/4 ⚖ 1/2 − 1/4 → ⬅`<br>`1 1/4 + 3 1/2 + 2 5/6 ⚖ ? → 7 7/12`<br>`3 5/6 − 1 11/12 − 1 2/3 ⚖ 1/8 × 2 → ⚖` | `1/4 × 3/4 × 2 × 6 ⚖ 3/4 + ? → 1 1/2` |
| 156 | Cn | find find find find find | `1/3 − −1/3 ⚖ ? → 2/3`<br>`1/5 + −4/5 ⚖ ? → −3/5`<br>`−1/6 × 12 ⚖ ? → −2`<br>`1/6 ÷ −4 ⚖ ? → −1/24`<br>`2/7 ÷ −3 ⚖ ? → −2/21` | `2/5 − −1/5 ⚖ ? → 3/5` |
| 157 | Cn | tilt fill fill both find | `1/2 ÷ −2 ⚖ −1/12 × 3 → ⚖`<br>`−1/5 × 5 ⚖ −1 3/4 + ? → 3/4`<br>`−6/7 + 2/7 ⚖ 3/7 + ? → −1`<br>`−5/7 + 4/7 ⚖ −5/7 ÷ ? → 5`<br>`−4/7 − 4/7 ⚖ ? → −1 1/7` | `1/2 ÷ −3 ⚖ 3/16 + −3/16 → ➡` |
| 158 | Cn | both both tilt fill find | `−5/9 − −2/9 ⚖ −1/6 × ? → 2`<br>`4 × −5/6 ⚖ ? ÷ 4 → −13 1/3`<br>`1/6 + −5/6 ⚖ −2 + 1 → ⬅`<br>`−6/7 ÷ 4 ⚖ 1/14 + ? → −2/7`<br>`6/7 − −4/7 ⚖ ? → 1 3/7` | `−5/8 − −3/8 ⚖ −3/4 − ? → −1/2` |
| 159 | Cn | tilt fill find both tilt | `1/9 − 4/9 ⚖ 2/3 − 2/3 → ➡`<br>`2 × −5/6 ⚖ −2/3 + ? → −1`<br>`16 × −7/8 ⚖ ? → −14`<br>`9/10 + −1/10 ⚖ 4 ÷ ? → 5`<br>`3/8 ÷ −6 ⚖ −1/16 × 2 → ⬅` | `1/10 − 3/10 ⚖ −1 ÷ 5 → ⚖` |
| 160 | Cn | tilt both find find fill | `1/4 + −1/2 ⚖ −1/10 × 5 → ⬅`<br>`−1/3 × −1/3 ⚖ 1/18 × ? → 2`<br>`−5/12 − −1/3 ⚖ ? → −1/12`<br>`−2/5 ÷ −1/5 ⚖ ? → 2`<br>`−1/4 ÷ −2/7 ⚖ 1/8 + ? → 3/4` | `−1/4 + 1/2 ⚖ 1 ÷ 4 → ⚖` |
| 161 | Cn | tilt fill both find fill | `−3/5 − −1/10 ⚖ −1/24 + 1/24 → ➡`<br>`−1/6 ÷ −1/6 ⚖ 1/2 + ? → 1/2`<br>`1/2 + −7/8 ⚖ −5/8 − ? → −1/4`<br>`−1/4 × −1/6 ⚖ ? → 1/24`<br>`7/12 + −1/4 + 1/8 ⚖ −7/24 + ? → 3/4` | `−1/2 − −3/4 ⚖ −1/4 + 1/4 → ⬅` |
| 162 | Cn | tilt both both find fill | `−1/4 ÷ −7/8 ⚖ 4/7 − 2/7 → ⚖`<br>`1/4 − −7/8 − 5/8 ⚖ 2 ÷ ? → 4`<br>`−5/6 × −2/3 ⚖ ? − 2/9 → 7/9`<br>`−8/9 − 7/9 − 7/12 ⚖ ? → −2 1/4`<br>`1/8 + 3/4 + −11/12 ⚖ −1/8 + ? → 1/12` | `−3/4 ÷ −1/5 ⚖ 4 × 1 1/16 → ➡` |
| 163 | Cn | fill both tilt find tilt | `−1/4 × −3/4 ⚖ 1/4 + ? → −1/16`<br>`−2/5 × −3/4 ⚖ 1/5 − ? → −1/10`<br>`1/3 − 5/12 − −8/9 ⚖ 3 11/18 ÷ 5 → ⬅`<br>`−4/9 + −5/12 + 2/3 ⚖ ? → −7/36`<br>`−7/8 ÷ −3/8 ⚖ 4 2/3 − 2 1/3 → ⚖` | `−2/3 × −3/5 ⚖ 3/5 + ? → −1/5` |
| 164 | Cn | fill find both find tilt | `1 1/3 ÷ −2/3 ⚖ 1/3 + ? → −2 1/3`<br>`−1/4 + −1/5 ⚖ ? → −9/20`<br>`2 1/2 ÷ −4 ⚖ −2 1/2 ÷ ? → 4`<br>`1/4 × −2 5/6 ⚖ ? → −17/24`<br>`−1/3 − 3/7 ⚖ −13/21 + −1/7 → ⚖` | `1 1/3 ÷ −5 ⚖ −7/15 + ? → 1/5` |
| 165 | Cn | both find fill tilt fill | `2/3 − −1/5 ⚖ ? ÷ 4 → 3 7/15`<br>`−1/3 + −3/8 ⚖ ? → −17/24`<br>`1/7 + −2/3 ⚖ −1/21 + ? → −10/21`<br>`−6 × −3 1/2 ⚖ 16 − −3 → ⬅`<br>`−2 1/2 ÷ −1/3 ⚖ 1 1/2 + ? → 6` | `2/5 − −1/3 ⚖ ? ÷ 3 → 2 1/5` |
| 166 | Cn | both fill find tilt both | `3 1/2 ÷ −2/5 ⚖ −7 3/4 − ? → 1`<br>`−1/2 + −2/7 + 1/2 ⚖ −4/7 + ? → 2/7`<br>`−5/7 − 1/4 − 5/7 ⚖ ? → −1 19/28`<br>`3 3/5 × −4/5 ⚖ −12 3/5 ÷ 5 → ➡`<br>`1/4 − 1/3 − −1/3 ⚖ ? × 1/16 → 4` | `2 1/4 ÷ −2 ⚖ −5 5/8 ÷ ? → 5` |
| 167 | Cn | tilt fill find both tilt | `−3/7 + −1/3 + 1/3 ⚖ 9 × −1/21 → ⚖`<br>`2/3 × −1 4/5 ⚖ −4/5 + ? → −2/5`<br>`−3 × −3 1/6 ⚖ ? → 9 1/2`<br>`3/4 − −2/3 − −2/3 ⚖ 5/12 × ? → 5`<br>`−3 5/6 ÷ 3/4 ⚖ −9 1/3 ÷ 2 → ➡` | `1/6 + −1/5 + −2/5 ⚖ 1/15 + −8/15 → ⬅` |
| 168 | Cn | both tilt find fill find | `2 ÷ −1/2 ÷ 2 ⚖ −2 2/3 − ? → −2/3`<br>`6 × −1/3 × −1/5 ⚖ 4/5 − 1/5 → ➡`<br>`1 1/2 − −2 1/6 ⚖ ? → 3 2/3`<br>`2 3/5 + −2 7/10 ⚖ 1/10 + ? → −1/5`<br>`1/6 ÷ 2 ÷ −3 ⚖ ? → −1/36` | `2 ÷ 1/2 ÷ −4 ⚖ ? × −1/2 → 2` |
| 169 | Cn | fill tilt both find fill | `1/2 × 2 × −1/2 ⚖ −1 + ? → 1/2`<br>`−2 1/2 − −2 5/6 ⚖ 1 1/3 ÷ 4 → ⚖`<br>`1 5/8 + −1 1/2 + −3 5/8 ⚖ −7 ÷ ? → 2`<br>`−3 5/8 + 3 3/8 + 3 3/4 ⚖ ? → 3 1/2`<br>`1/2 ÷ −5 ÷ −4 ⚖ −1/10 + ? → 1/8` | `−2 × 1/2 × −1/3 ⚖ 1/6 + ? → 1/6` |
| 170 | Cn | find both both fill tilt | `−2 1/5 − 1 1/5 − −2 3/10 ⚖ ? → −1 1/10`<br>`−7 ÷ −1/2 ÷ −4 ÷ 5 ⚖ 7 × ? → −1/10`<br>`−1 3/4 + 3 1/4 + 1 1/6 ⚖ ? ÷ 4 → 10 2/3`<br>`1 2/5 − −2 2/5 − 1 3/10 ⚖ 1/2 + ? → 2`<br>`−1/4 × −6 × −3/4 × 1/3 ⚖ 2 × −1/4 → ⬅` | `−2 1/6 − −1 2/3 − 1 11/12 ⚖ ? → −2 5/12` |
| 171 | D | find find find find find | `0,1 × 3/10 ⚖ ? → 0,03`<br>`3/5 − 0,5 ⚖ ? → 0,1`<br>`1/5 × 0,8 ⚖ ? → 0,16`<br>`1,2 ÷ 3/10 ⚖ ? → 4`<br>`5,6 + 1/5 ⚖ ? → 5,8` | `2/5 × 0,1 ⚖ ? → 0,04` |
| 172 | D | both tilt find find fill | `0,2 ÷ 1/10 ⚖ 8 ÷ ? → 4`<br>`0,1 × 3/5 ⚖ 0,03 + 0,04 → ➡`<br>`1 2/5 ÷ 0,2 ⚖ ? → 7`<br>`5,5 − 2/5 ⚖ ? → 5,1`<br>`1/10 + 4,9 ⚖ 2 + ? → 3` | `1/5 ÷ 0,1 ⚖ ? − 2 → 4` |
| 173 | D | fill fill find tilt both | `3/10 + 0,9 ⚖ 1,1 + ? → 0,1`<br>`4,7 − 1/5 ⚖ 1 1/2 + ? → 3`<br>`1/2 + 5,5 ⚖ ? → 6`<br>`3,5 ÷ 1/2 ⚖ 9 1/4 − 2 1/4 → ⚖`<br>`2,5 × 3/10 ⚖ 0,25 × ? → 3` | `2/5 + 0,6 ⚖ 1/2 + ? → 1/2` |
| 174 | D | both both fill tilt find | `1/4 − 0,2 ⚖ 1/10 − ? → 1/20`<br>`3/10 + 2,9 ⚖ ? × 5 → 0,64`<br>`2/5 × 2,5 ⚖ 0,1 + ? → 0,9`<br>`3,6 ÷ 9/10 ⚖ 15 ÷ 4 → ⬅`<br>`0,9 − 3/4 ⚖ ? → 0,15` | `3/4 − 0,5 ⚖ 1,25 ÷ ? → 5` |
| 175 | D | both fill tilt tilt find | `2/5 × 0,25 ⚖ 0,025 × ? → 4`<br>`5,5 − 7/10 ⚖ 0,6 + ? → 4,2`<br>`1/4 + 4,7 ⚖ 0,998 × 5 → ➡`<br>`22 1/2 ÷ 2,5 ⚖ 34 ÷ 4 → ⬅`<br>`1,2 × 3/4 ⚖ ? → 0,9` | `0,4 × 1/4 ⚖ ? ÷ 4 → 0,4` |
| 176 | D | fill find both find tilt | `6,4 ÷ 4/5 ⚖ 1 1/3 + ? → 6 2/3`<br>`3/4 × 0,4 ⚖ ? → 0,3`<br>`13/20 − 0,58 ⚖ 0,08 − ? → 0,01`<br>`2 2/5 ÷ 1,2 ⚖ ? → 2`<br>`0,4 + 18/25 ⚖ 1,75 − 0,64 → ⬅` | `2,4 ÷ 4/5 ⚖ 2 1/2 + ? → 1/2` |
| 177 | D | find fill fill tilt both | `1,5 + 1/20 ⚖ ? → 1,55`<br>`1,19 − 19/20 ⚖ 0,06 + ? → 0,18`<br>`2,09 + 3/20 ⚖ 0,71 + ? → 1,53`<br>`0,8 × 5/8 ⚖ 5 ÷ 5 → ➡`<br>`5,25 ÷ 7/8 ⚖ 30 ÷ ? → 5` | `4/25 + 3,6 ⚖ ? → 3,76` |
| 178 | D | both tilt both find fill | `2,9 − 1/20 ⚖ 19/20 × ? → 3`<br>`2,01 − 21/25 ⚖ 0,585 × 2 → ⚖`<br>`3,5 + 13/20 ⚖ ? ÷ 5 → 20 3/4`<br>`4/5 ÷ 0,2 ÷ 4 ⚖ ? → 1`<br>`5 × 0,2 × 3/4 ⚖ 1/4 + ? → 1/2` | `1,9 − 17/20 ⚖ 1 1/2 − ? → 9/20` |
| 179 | D | tilt find both tilt fill | `2,3 − 13/20 ⚖ 1,12 + 0,47 → ⬅`<br>`13/20 + 2,55 ⚖ ? → 3,2`<br>`0,5 × 1/2 × 2 ⚖ 1 ÷ ? → 2`<br>`4 4/5 ÷ 0,8 ÷ 3 ⚖ 0,9 + 1,1 → ⚖`<br>`0,75 × 4 × 1/2 ⚖ 1 + ? → 1/2` | `1,74 − 1/8 ⚖ 2 5/8 − 1 → ➡` |
| 180 | D | find find tilt both fill | `3,6 ÷ 2/5 ÷ 3 ⚖ ? → 3`<br>`4 − 1,3 − 1/5 ⚖ ? → 2,5`<br>`1/5 × 1,5 × 5 ⚖ 6 ÷ 4 → ⚖`<br>`1 1/5 ÷ 0,6 ÷ 4 ⚖ 0,125 × ? → 4`<br>`4 + 4/5 + 6,5 ⚖ 8 1/10 + ? → 3 1/5` | `0,8 ÷ 2/5 ÷ 2 ⚖ ? → 1` |
| 181 | D | find fill fill tilt both | `5 + 8,2 + 3/5 ⚖ ? → 13,8`<br>`4/5 + 8 + 9,9 ⚖ 16 1/5 + ? → 2 1/2`<br>`2,1 ÷ 3/10 ÷ 2 ⚖ 0,6 + ? → 2,9`<br>`8,06 − 3 − 2/25 ⚖ 2 × 2 2/5 → ⬅`<br>`1/5 × 1,2 × 6 ⚖ 7 1/5 ÷ ? → 5` | `8,3 + 6 + 1/2 ⚖ ? → 14,8` |
| 182 | D | find tilt fill both both | `1/2 × 5 × 0,5 ⚖ ? → 1,25`<br>`3 − 1,6 − 1/4 ⚖ 0,32 + 0,9 → ➡`<br>`1 1/10 ÷ 0,1 ÷ 4 ⚖ 2 1/4 + ? → 1/2`<br>`3 − 1,15 − 3/25 ⚖ 6,92 ÷ ? → 4`<br>`5/8 + 8,1 + 1 ⚖ ? − 2,83 → 12,555` | `0,8 × 3 × 3/5 ⚖ ? → 1,44` |
| 183 | D | tilt tilt fill find both | `9/10 × 0,4 × 6 ⚖ 2,88 − 0,72 → ⚖`<br>`2,1 ÷ 7/10 ÷ 4 ⚖ 1/3 × 3 → ➡`<br>`4 − 1,95 − 11/25 ⚖ 0,3 + ? → 1,31`<br>`9/10 × 1,5 × 3 ⚖ ? → 4,05`<br>`9,56 + 24/25 + 6 ⚖ 49,56 ÷ ? → 3` | `3 × 2,5 × 2/5 ⚖ 11,2 ÷ 4 → ⬅` |
| 184 | D | tilt both fill find find | `9 3/5 ÷ 0,8 ÷ 3 ⚖ 1,075 × 4 → ➡`<br>`4 1/2 ÷ 0,75 ÷ 2 ⚖ 5 × ? → 0,6`<br>`3 × 4/5 × 1,5 ⚖ 0,6 + ? → 3`<br>`6 − 4 − 0,7 − 1/4 ⚖ ? → 1,05`<br>`4 + 3/4 + 2 + 0,2 ⚖ ? → 6,95` | `5 3/5 ÷ 0,8 ÷ 2 ⚖ 15 ÷ 5 → ⬅` |
| 185 | D | fill fill find both tilt | `0,4 ÷ 1/10 ÷ 2 ÷ 2 ⚖ 1/2 + ? → 1/2`<br>`4 + 7 + 3,6 + 1/4 ⚖ 9,19 + ? → 5,66`<br>`0,25 × 2 × 3/5 × 0,2 ⚖ ? → 0,06`<br>`8 + 1,1 + 4/5 + 2,37 ⚖ 61 7/20 ÷ ? → 5`<br>`9,83 − 1,34 − 1 − 1/10 ⚖ 5,87 + 1,52 → ⚖` | `1,2 ÷ 1/10 ÷ 2 ÷ 2 ⚖ 1 3/4 + ? → 1 1/4` |
| 186 | D | fill both find tilt both | `7 + 1/2 + 3 + 3,14 ⚖ 10,4 + ? → 3,24`<br>`9,78 − 4 − 3,86 − 1/2 ⚖ ? ÷ 5 → 7 1/10`<br>`2,44 − 1 − 8/25 − 0,2 ⚖ ? → 0,92`<br>`2 × 0,4 × 0,5 × 3/4 ⚖ 0,4 − 0,2 → ⬅`<br>`2 2/5 ÷ 0,6 ÷ 2 ÷ 4 ⚖ ? − 1/2 → 1` | `4 + 1/2 + 2,6 + 3/4 ⚖ 0,87 + ? → 6,98` |
| 187 | D | tilt fill both tilt find | `9,66 − 2 − 3/5 − 0,3 ⚖ 7,3 − 0,98 → ⬅`<br>`1 1/2 ÷ 0,5 ÷ 3 ÷ 2 ⚖ 1/4 + ? → 1/4`<br>`4 × 1/2 × 3/5 × 0,5 ⚖ 4/5 − ? → 1/5`<br>`2/5 × 1,5 × 1/2 × 2 ⚖ 4 × 0,15 → ⚖`<br>`4 + 2,26 + 4/5 + 4,72 ⚖ ? → 11,78` | `6,47 − 4 − 0,5 − 1/10 ⚖ 8 ÷ 4 → ➡` |
| 188 | D | find tilt both find fill | `0,8 ÷ 1/5 ÷ 4 ÷ 2 ⚖ ? → 0,5`<br>`7,2 ÷ 9/10 ÷ 4 ÷ 2 ⚖ 2/3 + 1/3 → ⚖`<br>`7 − 3,6 − 3 − 1/10 − 1/10 ⚖ 1 ÷ ? → 5`<br>`0,2 × 0,25 × 3/10 × 6 ⚖ ? → 0,09`<br>`1,9 + 1/10 + 4 + 9/10 + 12 ⚖ 9,3 + ? → 9,6` | `1 1/5 ÷ 0,1 ÷ 4 ÷ 4 ⚖ ? → 0,75` |
| 189 | D | fill tilt both fill find | `1 4/5 ÷ 0,6 ÷ 3 ÷ 2 ⚖ 1/4 + ? → 1/4`<br>`0,5 × 5 × 1/5 × 1/2 ⚖ 0,75 ÷ 3 → ⚖`<br>`12,5 − 2,6 − 2 − 1 − 1/2 ⚖ 4 × ? → 1,6`<br>`1 + 4 + 4,1 + 1/20 + 6,8 ⚖ 3 2/5 + ? → 12 11/20`<br>`7/10 + 7 + 10,2 + 2 + 12 ⚖ ? → 31,9` | `3 1/5 ÷ 0,4 ÷ 4 ÷ 4 ⚖ 0,3 + ? → 0,2` |
| 190 | D | find both fill both tilt | `8,79 − 5 − 2 − 1 − 1/5 ⚖ ? → 0,59`<br>`1 1/5 ÷ 0,4 ÷ 3 ÷ 4 ⚖ 3/4 − ? → 1/2`<br>`5 − 2,5 − 1 − 1/2 − 1/2 ⚖ 1/4 + ? → 1/4`<br>`7 + 3/10 + 9 + 8,1 + 1 ⚖ ? × 8 → 3,175`<br>`7/10 × 6 × 1/2 × 0,1 ⚖ 2 × 1/10 → ⬅` | `9,88 − 3 − 2 − 1,78 − 1/5 ⚖ ? → 2,9` |
| 191 | Dn | find find find find find | `0,3 + −9/10 ⚖ ? → −0,6`<br>`−4/5 ÷ −0,1 ⚖ ? → 8`<br>`−4/5 × 0,1 ⚖ ? → −0,08`<br>`3,1 − −1/10 ⚖ ? → 3,2`<br>`−4 × −1/2 × −1,2 ⚖ ? → −2,4` | `−0,2 + 2/5 ⚖ ? → 0,2` |
| 192 | Dn | find both tilt fill find | `1/2 − 2,8 ⚖ ? → −2,3`<br>`−0,1 × −9/10 ⚖ 0,01 × ? → 9`<br>`−1 2/5 ÷ 0,2 ⚖ −2,6 + −3,6 → ➡`<br>`3/10 ÷ 0,1 ÷ −2 ⚖ −0,3 + ? → −1,2`<br>`−1/10 + −4,9 ⚖ ? → −5` | `2/5 − 2,4 ⚖ ? → −2` |
| 193 | Dn | fill tilt fill find both | `1/2 × 6 × −0,5 ⚖ 1 + ? → −2 1/2`<br>`−2/5 + 2,7 ⚖ 2 1/10 − −1/5 → ⚖`<br>`−3,5 ÷ 1/2 ⚖ 2 + ? → −9`<br>`−1/2 − −7/10 − −3,3 ⚖ ? → 3,5`<br>`3/10 + 9/10 + −5,2 ⚖ −7 − ? → −3` | `0,2 × −1/5 × −6 ⚖ −0,25 + ? → 0,49` |
| 194 | Dn | tilt fill both both find | `−2/5 + 4,6 + 3/10 ⚖ 8,4 ÷ 2 → ⬅`<br>`9/10 − 0,3 − −3/4 ⚖ 1/10 + ? → 1 1/4`<br>`−5,6 ÷ 7/10 ÷ 2 ⚖ −8 ÷ ? → 2`<br>`0,5 × −1/2 × 2 ⚖ ? − 0,2 → −0,3`<br>`7/10 − −1/2 − −1,8 ⚖ ? → 3` | `1/10 + −5,8 + 2/5 ⚖ −4 1/2 − 4/5 → ⚖` |
| 195 | Dn | fill tilt find tilt both | `2,5 × 4/5 × −2 ⚖ −2 2/3 + ? → −1 1/3`<br>`2,1 + 3/10 + −1/4 ⚖ 11 3/4 ÷ 5 → ➡`<br>`4/5 − −9/10 − −0,4 ⚖ ? → 2,1`<br>`−6,4 ÷ −4/5 ⚖ 15,4 ÷ 2 → ⬅`<br>`−0,25 × −3/5 ⚖ 1/5 − ? → 1/20` | `4 × −2,5 × −2/5 ⚖ 2 2/3 + ? → 1 1/3` |
| 196 | Dn | fill find both find tilt | `−2,5 × 4 × −1/2 ⚖ 2 + ? → 3`<br>`−1,8 ÷ −3/5 ⚖ ? → 3`<br>`−9/10 − 8 − 8,7 ⚖ −52,8 ÷ ? → 3`<br>`−1/10 + −5,11 + 5 ⚖ ? → −0,21`<br>`−3,3 ÷ −3/10 ⚖ 18,9 − 8,8 → ⬅` | `−4 × −2,5 × −3/10 ⚖ −1 + ? → −2` |
| 197 | Dn | fill fill find tilt both | `−0,9 + 9 + 1/2 ⚖ 1 1/5 + ? → 7 2/5`<br>`−9/10 − −9/10 − −7 − −0,1 ⚖ 0,9 + ? → 6,2`<br>`7/10 + −2/5 + 4,6 + −8 ⚖ ? → −3,1`<br>`−0,75 × −1/2 ⚖ 1,134 ÷ 3 → ➡`<br>`0,7 ÷ −1/10 ÷ −4 ⚖ 2 × ? → 7/8` | `−5,1 + 9 + −1/2 ⚖ 0,8 + ? → 2,6` |
| 198 | Dn | both find fill both tilt | `7,8 − −9/10 − 3 − 2,9 ⚖ 4 3/5 − ? → 1 4/5`<br>`7 − 4/5 − −3/10 − 4,5 ⚖ ? → 2`<br>`−4 4/5 ÷ −0,4 ⚖ −4 + ? → 16`<br>`−9 + 7 + −3,49 + −24/25 ⚖ ? × −2 3/20 → 3`<br>`−4/5 × −0,75 ⚖ 0,15 × 4 → ⚖` | `−1/2 − 5,7 − 6,1 − 6 ⚖ −73,2 ÷ ? → 4` |
| 199 | Dn | fill find tilt both tilt | `−8 4/5 ÷ −0,8 ⚖ 7 1/2 + ? → 3 1/2`<br>`−3/4 × −0,6 ⚖ ? → 0,45`<br>`2/5 − 2/5 − −2,1 − −9 ⚖ 10 1/2 + −1/5 → ⬅`<br>`−4,9 + 7 + 7 + 0,4 + −4/5 ⚖ 3 × ? → 2 9/10`<br>`−3/8 × −0,5 ⚖ 0,0001 + 0,1874 → ⚖` | `−8,8 ÷ −4/5 ⚖ 3 + ? → 8` |
| 200 | Dn | fill find both tilt find | `1/2 − −0,3 − 2/5 − −1/2 − −9 ⚖ −3,4 + ? → 13,3`<br>`3 + −1 + −3 + 1/4 + 0,07 ⚖ ? → −0,68`<br>`−5/8 × −0,1 ⚖ 0,0701 − ? → 0,0076`<br>`−4,5 ÷ −3/4 ⚖ 12 ÷ 2 → ⚖`<br>`−6,75 ÷ −3/4 ⚖ ? → 9` | `−2 − 3 − −4 − 1/5 − −0,43 ⚖ 0,05 + ? → −0,82` |
| 201 | E | find find find find find | `11 + 32 − 22 ⚖ ? → 21`<br>`30 + 8 − 15 + 4 ⚖ ? → 27`<br>`30 + 27 − 14 ⚖ ? → 43`<br>`36 + 3 − 21 ⚖ ? → 18`<br>`51 − 31 + 53 ⚖ ? → 73` | `24 + 5 − 15 ⚖ ? → 14` |
| 202 | E | both fill tilt find both | `4 + 19 − 12 + 21 ⚖ 64 ÷ ? → 2`<br>`46 + 19 − 25 + 2 ⚖ 8 + ? → 34`<br>`25 − 19 + 30 ⚖ 17 × 2 → ⬅`<br>`32 + 35 − 48 + 33 ⚖ ? → 52`<br>`4 + 10 − 7 + 28 ⚖ ? − 18 → 53` | `11 + 18 − 5 + 8 ⚖ 4 × ? → 8` |
| 203 | E | fill tilt find both tilt | `63 − 14 + 50 ⚖ 23 + ? → 76`<br>`4 + 38 − 19 ⚖ 21 + 3 → ➡`<br>`42 − 7 + 36 ⚖ ? → 71`<br>`39 + 65 − 59 + 50 ⚖ 154 − ? → 59`<br>`79 + 62 − 72 + 76 ⚖ 70 + 66 → ⬅` | `61 − 13 + 51 ⚖ 91 + ? → 8` |
| 204 | E | find fill tilt both find | `2 × 2 − 3 ⚖ ? → 1`<br>`3 × 2 + 13 ⚖ 5 + ? → 14`<br>`2 × 7 + 12 ⚖ 175 ÷ 7 → ⬅`<br>`16 − 3 × 4 ⚖ 12 ÷ ? → 3`<br>`4 × 5 + 26 ⚖ ? → 46` | `2 × 2 − 2 ⚖ ? → 2` |
| 205 | E | find fill fill tilt both | `5 × 3 + 20 ⚖ ? → 35`<br>`23 − 4 × 3 ⚖ 7 + ? → 4`<br>`9 × 3 − 23 ⚖ 3 + ? → 1`<br>`37 − 8 × 3 ⚖ 7 × 2 → ➡`<br>`48 − 9 × 4 ⚖ 6 × ? → 2` | `3 × 4 + 6 ⚖ ? → 18` |
| 206 | E | fill both find tilt both | `2 × 3 + 7 ⚖ 3 + ? → 10`<br>`6 + 2 × 3 ⚖ ? × 4 → 3`<br>`3 × 3 + 4 ⚖ ? → 13`<br>`13 + 3 × 3 ⚖ 19 + 3 → ⚖`<br>`35 − 3 × 3 ⚖ 156 ÷ ? → 6` | `8 × 5 + 23 ⚖ 14 + ? → 49` |
| 207 | E | both fill tilt tilt find | `16 + 3 × 3 ⚖ ? ÷ 7 → 175`<br>`18 + 2 × 8 ⚖ 7 + ? → 27`<br>`7 + 3 × 6 ⚖ (7 + 3) × 6 → ➡`<br>`47 − 9 × 2 ⚖ 232 ÷ 8 → ⚖`<br>`9 × 9 − 28 ⚖ ? → 53` | `37 + 2 × 4 ⚖ 54 − ? → 9` |
| 208 | E | find find both tilt fill | `4 + 3 × 2 ÷ 2 ⚖ ? → 7`<br>`6 ÷ 3 + 5 ⚖ ? → 7`<br>`11 + 8 ÷ 2 ⚖ ? × 3 → 5`<br>`3 × 8 ÷ 3 ⚖ 4 × 2 → ⚖`<br>`6 ÷ 2 + 21 ⚖ 14 + ? → 10` | `3 + 2 × 2 ÷ 2 ⚖ ? → 5` |
| 209 | E | fill tilt find fill both | `4 ÷ 2 + 31 ⚖ 9 + ? → 24`<br>`29 − 4 ÷ 2 ⚖ 22 + 3 → ⬅`<br>`45 − 6 ÷ 2 ⚖ ? → 42`<br>`8 × 4 ÷ 4 ⚖ 7 + ? → 1`<br>`25 − 6 ÷ 3 ⚖ ? − 5 → 28` | `4 ÷ 2 + 37 ⚖ 23 + ? → 16` |
| 210 | E | tilt both fill find both | `13 + 6 ÷ 3 ⚖ 19 − 3 → ➡`<br>`16 + 9 ÷ 3 ⚖ ? ÷ 6 → 114`<br>`8 ÷ 4 + 25 ⚖ 7 + ? → 20`<br>`9 ÷ 3 + 10 ⚖ ? → 13`<br>`6 × 9 ÷ 9 ⚖ 12 − ? → 6` | `31 + 6 ÷ 3 ⚖ 6 × 5 → ⬅` |
| 211 | E | fill tilt find both tilt | `12 + 6 × 3 ÷ 2 ⚖ 18 + ? → 3`<br>`9 + 8 ÷ 2 ⚖ 65 ÷ 5 → ⚖`<br>`8 ÷ 2 + 27 ⚖ ? → 31`<br>`31 − 9 ÷ 3 ⚖ ? − 9 → 37`<br>`50 − 8 ÷ 4 ⚖ (50 − 8) ÷ 4 → ⬅` | `28 + 3 × 4 ÷ 4 ⚖ 4 + ? → 27` |
| 212 | E | find tilt find both fill | `2 × (4 − 2) ⚖ ? → 4`<br>`(3 + 6) × 3 ⚖ 3 + 6 × 3 → ⬅`<br>`(2 + 10) × 2 ⚖ ? → 24`<br>`5 × (19 − 17) ⚖ ? ÷ 6 → 60`<br>`3 × (15 + 2) ⚖ 9 + ? → 42` | `2 × (6 − 4) ⚖ ? → 4` |
| 213 | E | both fill tilt fill find | `(7 + 12) × 2 − 20 ⚖ ? × 3 → 6`<br>`(5 + 7) × 2 − 10 ⚖ 6 + ? → 8`<br>`(9 − 5) × 9 ⚖ 41 − 5 → ⚖`<br>`2 × (25 − 3) ⚖ 7 + ? → 37`<br>`4 × (23 + 4) ⚖ ? → 108` | `(3 + 15) × 2 − 6 ⚖ 90 ÷ ? → 3` |
| 214 | E | find tilt both both fill | `3 × (14 + 2) ⚖ ? → 48`<br>`7 × (29 − 22) ⚖ 7 × 29 − 22 → ➡`<br>`(2 + 13) × 2 − 3 ⚖ ? − 6 → 33`<br>`(4 + 8) × 2 − 6 ⚖ 9 × ? → 2`<br>`3 × (10 − 5) ⚖ 2 + ? → 13` | `3 × (10 + 6) ⚖ ? → 48` |
| 215 | E | fill both tilt tilt find | `2 × (21 − 18) ⚖ 4 + ? → 2`<br>`3 × (8 + 7) ⚖ ? × 3 → 15`<br>`(13 + 18) × 7 − 7 ⚖ 13 + 18 × 7 − 7 → ⬅`<br>`5 × (19 − 2) ⚖ 5 × 19 − 2 → ➡`<br>`4 × (13 − 4) ⚖ ? → 36` | `3 × (11 − 9) ⚖ 1 + ? → 5` |
| 216 | E | both find tilt fill find | `(9 + 10) × 5 ⚖ ? − 29 → 124`<br>`(30 − 22) × 3 ⚖ ? → 24`<br>`5 × (12 − 4) ⚖ 5 × 12 − 4 → ➡`<br>`7 × (18 + 3) ⚖ 75 + ? → 72`<br>`(19 + 7) × 8 − 15 ⚖ ? → 193` | `(2 + 9) × 8 ⚖ 4 × ? → 22` |
| 217 | E | both fill find fill tilt | `60 ÷ (10 + 10) ⚖ ? ÷ 7 → 21`<br>`12 ÷ (9 − 6) ⚖ 1 + ? → 3`<br>`(6 + 10) ÷ 4 + 15 ⚖ ? → 19`<br>`18 ÷ (7 + 2) ⚖ 1 + ? → 1`<br>`(5 + 20) ÷ 5 ⚖ 24 ÷ 4 → ➡` | `30 ÷ (4 + 6) ⚖ 6 − ? → 3` |
| 218 | E | fill find both tilt both | `5 × 3 ÷ (2 + 3) ⚖ 2 + ? → 1`<br>`(18 − 6) ÷ 4 ⚖ ? → 3`<br>`60 ÷ (16 + 4) ⚖ 15 ÷ ? → 5`<br>`(5 + 7) ÷ 2 ⚖ 5 + 7 ÷ 2 → ➡`<br>`52 ÷ (10 + 3) ⚖ 12 ÷ ? → 3` | `4 × 3 ÷ (4 + 2) ⚖ 1 + ? → 1` |
| 219 | E | tilt find fill tilt both | `4 × 6 ÷ (6 + 2) ⚖ 4 × 6 ÷ 6 + 2 → ➡`<br>`6 × 7 ÷ (3 + 4) ⚖ ? → 6`<br>`90 ÷ (17 − 15) ⚖ 17 + ? → 28`<br>`75 ÷ (11 + 4) ⚖ 75 ÷ 11 + 4 → ➡`<br>`9 × 5 ÷ (4 + 11) ⚖ ? ÷ 7 → 21` | `6 × 4 ÷ (5 + 3) ⚖ 6 × 4 ÷ 5 + 3 → ➡` |
| 220 | E | both find fill find tilt | `(9 + 6) ÷ 5 ⚖ 9 ÷ ? → 3`<br>`(13 − 5) ÷ 2 ⚖ ? → 4`<br>`22 ÷ (6 + 5) ⚖ 1 + ? → 1`<br>`(5 + 9) ÷ 2 + 15 ⚖ ? → 22`<br>`88 ÷ (4 + 7) ⚖ 56 ÷ 7 → ⚖` | `(8 + 6) ÷ 7 ⚖ 6 ÷ ? → 3` |
| 221 | E | both fill find fill tilt | `8 × 6 ÷ (12 + 12) ⚖ ? − 2 → 4`<br>`(20 − 12) ÷ 4 ⚖ 1 + ? → 1`<br>`(25 + 15) ÷ 8 ⚖ ? → 5`<br>`(8 + 8) ÷ 8 + 19 ⚖ 9 + ? → 12`<br>`(19 + 9) ÷ 7 + 29 ⚖ 19 + 9 ÷ 7 + 29 → ➡` | `6 × 8 ÷ (6 + 10) ⚖ ? ÷ 7 → 21` |
| 222 | E | both find tilt fill both | `(6 − 4) × 2 + 3 ⚖ ? ÷ 9 → 63`<br>`4 × (2 + 3) − 3 ⚖ ? → 17`<br>`(15 − 13) × 3 + 10 ⚖ 9 + 8 → ➡`<br>`2 × 5 + (25 − 21) × 4 ⚖ 7 + ? → 19`<br>`2 × (7 + 7) − 8 ⚖ 26 − ? → 6` | `(7 − 4) × 2 + 2 ⚖ ? × 2 → 4` |
| 223 | E | fill find tilt both tilt | `(12 + 15) × (9 − 6) ⚖ 8 + ? → 73`<br>`(7 + 5) × 3 − 10 ⚖ ? → 26`<br>`(16 + 4) × (17 − 7) ⚖ 290 − 90 → ⚖`<br>`2 × (19 + 2) − 22 ⚖ ? − 8 → 28`<br>`(12 − 8) × 3 + 15 ⚖ 7 × 4 → ➡` | `(5 + 14) × (9 − 6) ⚖ 32 + ? → 25` |
| 224 | E | both tilt find fill find | `3 × 5 + (14 − 3) × 4 ⚖ ? ÷ 8 → 472`<br>`2 × (7 + 10) − 18 ⚖ 2 × 7 + 10 − 18 → ⬅`<br>`(26 + 8) × (29 − 27) ⚖ ? → 68`<br>`7 × 6 + (17 − 4) × 4 ⚖ 86 + ? → 8`<br>`(8 + 3) × 4 − 15 ⚖ ? → 29` | `4 × 3 + (13 − 2) × 5 ⚖ 107 − ? → 40` |
| 225 | E | find tilt fill both fill | `(10 − 5) × 4 + 5 ⚖ ? → 25`<br>`7 × 3 + (11 − 7) × 7 ⚖ 40 + 9 → ⚖`<br>`(3 + 8) × (14 − 5) ⚖ 31 + ? → 68`<br>`(19 + 19) × 3 − 2 ⚖ ? × 56 → 2`<br>`9 × (23 + 11) − 13 ⚖ 41 + ? → 252` | `(15 − 8) × 3 + 20 ⚖ ? → 41` |
| 226 | E | both fill both tilt find | `(12 + 12) ÷ 4 + 7 × 4 ⚖ ? − 27 → 61`<br>`(6 + 8) ÷ 2 + 4 × 4 ⚖ 8 + ? → 15`<br>`(22 + 25) × (10 − 3) ⚖ 7 × ? → 47`<br>`(30 − 24) × 9 + 27 ⚖ 150 − 70 → ⬅`<br>`(26 − 7) × 4 + 4 ⚖ ? → 80` | `(2 + 25) ÷ 3 + 8 × 4 ⚖ ? ÷ 3 → 123` |
| 227 | E | both tilt fill find tilt | `2 × (6 − (2 + 2)) ⚖ ? × 2 → 2`<br>`2 × (19 − (3 + 13)) ⚖ 2 × 19 − 3 + 13 → ➡`<br>`((9 + 11) ÷ 2 + 10) × 5 ⚖ 90 + ? → 10`<br>`2 × (11 − (5 + 4)) ⚖ ? → 4`<br>`((2 + 8) × 3 − 6) ÷ 2 ⚖ 14 − 3 → ⬅` | `2 × (8 − (3 + 3)) ⚖ 24 ÷ ? → 6` |
| 228 | E | find tilt both fill find | `((25 + 20) × 4 − 20) ÷ 4 ⚖ ? → 40`<br>`((7 + 11) ÷ 3 + 8) × 3 ⚖ 7 + 11 ÷ 3 + 8 × 3 → ⬅`<br>`4 × (11 − (4 + 5)) ⚖ ? − 3 → 11`<br>`2 × (12 − (3 + 3)) ⚖ 2 + ? → 10`<br>`5 × (15 − (7 + 4)) ⚖ ? → 20` | `((21 + 5) × 5 − 10) ÷ 2 ⚖ ? → 60` |
| 229 | E | both fill find fill tilt | `((12 + 12) ÷ 2 + 8) × 2 ⚖ ? ÷ 2 → 80`<br>`(16 + (12 − 8) × 8) ÷ 8 ⚖ 2 + ? → 4`<br>`((17 + 3) ÷ 2 + 13) × 5 ⚖ ? → 115`<br>`((36 + 34) × 8 − 40) ÷ 4 ⚖ 60 + ? → 70`<br>`((22 + 7) × 4 − 30) ÷ 2 ⚖ 50 − 6 → ➡` | `((14 + 14) ÷ 2 + 3) × 3 ⚖ 94 − ? → 43` |
| 230 | E | fill find both both tilt | `5 × (11 − (2 + 4)) ⚖ 5 + ? → 20`<br>`((2 + 18) ÷ 4 + 8) × 3 ⚖ ? → 39`<br>`((17 + 11) × 5 − 4) ÷ 2 ⚖ ? × 17 → 4`<br>`((6 + 32) × 8 − 2) ÷ 2 ⚖ 604 ÷ ? → 4`<br>`7 × (23 − (5 + 5)) ⚖ 7 × 23 − 5 + 5 → ➡` | `4 × (11 − (2 + 3)) ⚖ 9 + ? → 15` |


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


# Бізнес-специфікації (Gherkin)


## 📄 docs/specs/README.md

### docs/specs — виконувані бізнес-специфікації

`features/*.feature` — вимоги бізнесу мовою Gherkin (українською), **єдине джерело правди про поведінку**, яку перевіряють машини. Пишуться й погоджуються власником **до** коду; потім ті самі файли виконують:

- `@api` — Cucumber проти справжнього API й PostgreSQL (`api/…/bdd/BddTest`, у кожному `mvn test`);
- `@ui` — Playwright-BDD у браузері: гра + справжній API (`npm run e2e -w @pulsar/game`);
- `@stripe` — разом з `@api` чи `@ui`: сценарій оплати, іде проти пісочниці Stripe і пропускається без її ключа (`docs/architecture/testing.md`).
- `@wip` — сценарій погоджено, а кроків ще немає: не виконується (`@ui and not @wip`). Що його тим часом перевіряє — у шапці файлу.

Як усе влаштовано — `docs/architecture/testing.md`.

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
| `features/first-child-wizard.feature` | Майстер першого профілю дитини: коли відкривається, «Створити», «Пропустити», «Більше не показувати» — налаштування акаунта на сервері | `@ui` ×9, `@api` ×1 |
| `features/founders.feature` | Засновники: акаунт до першого ввімкнення оплати отримує в Stripe Family безкоштовно; повторне ввімкнення не додає засновників; нова родина — за правилами плану | `@api @stripe` ×3 |
| `features/subscription-cancel.feature` | Скасування Family одразу з причиною в Stripe і без повернення за решту періоду; знижка, щоб залишитися (−25 % місяць / −20 % рік), лише раз на підписку | `@api @stripe` ×3 |
| `features/showcase-offers.feature` | Вітрина й акції: тема Classic / Black Friday, стрічка «Знижки до N %» (авто чи свій відсоток 1–99), офер кожного періоду Family (вимкнено / звичайний / Black Friday — купони Stripe), бейдж року −46 % (UA −45 %), розклад акцій за київським часом без перетинів, Basic завжди | `@api @stripe` ×6, `@api` ×6, `@ui @stripe @wip` ×3 |
| `features/one-game-session.feature` | Одна гра дитини за раз: другий пристрій чи друга вкладка не відкриває гру, тиша 1 хвилину звільняє гру, «Вийти на всіх пристроях», кабінет не змінює гру дитини, крім кроків, які батьки переставили самі | `@api` ×10 (одна — таблиця з 4 випадків), `@ui @wip` ×2 |
| `features/trial-after-signup.feature` | Пробна гра лише після реєстрації: адреса `/try` веде на реєстрацію батьків зі збереженим джерелом; обрана гра чекає в кабінеті | `@ui` ×3 |
| `features/four-plans.feature` | Чотири плани: Безкоштовний, Базовий, Сімейний, Максимальний; скасування, зміна плану власником | `@api @stripe` / `@wip` |
| `features/plans-configurator.feature` | Конфігуратор планів в адмінці: ігри, фічі, видимість — у нашій базі | `@api @stripe` / `@wip` |
| `features/locked-games.feature` | Закрита гра без оплати в дитячому просторі; вечірній лист батькам | `@api @stripe` / `@wip` |
| `features/mistake-analytics.feature` | Перші й повторні помилки для батьків | `@api @stripe` / `@wip` |
| `features/games/history_250_upgrade.feature` | Історія: чотири ігри за країною дитини, контрольний рівень кожен 5-й, пазл у лотку й на полі, детективна валіза, перенесення прогресу старих ігор країн | `@ui @wip` ×10 (правила — `game/tests/checkpoints.test.ts`, `check:content`) |

Ручні тест-кейси (`docs/test-cases/`) лишаються для того, що ще не описано тут; переносяться в `.feature`, коли до відповідної фічі доходить робота.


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


## 📄 docs/specs/features/first-child-wizard.feature

### language: uk
### Майстер першого профілю дитини (рішення власника 2026-11-24).
### Батьки увійшли, а дитини в акаунті ще немає — кабінет сам пропонує створити профіль.
### Форма та сама, що «➕ Додати дитину» (components/parent/ChildManager.tsx): ім'я, нікнейм, стать, PIN.
### «Більше не показувати» — налаштування акаунта в базі (wk_parents.child_wizard_off, PUT /api/state/prefs),
### тож діє на всіх пристроях. «Пропустити» без галочки діє до наступного входу.
### Перший вхід: само нічого не відкривається; «Додати дитину» без плану відкриває вибір плану, що закривається ✕ / Escape.
### З другого входу: без плану — вибір плану, який не закрити (mustChoose), потім майстер.
### @ui — виконує Playwright-BDD у браузері: гра + справжній API (game/e2e/).

Функціонал: Майстер створення профілю дитини після входу
  Як батьки, які щойно увійшли
  Я хочу одразу побачити, як створити профіль дитини
  Щоб дитина могла почати грати без пошуку потрібної кнопки

  Rule: Майстер з'являється після входу, поки в акаунті немає жодної дитини

    @ui
    Сценарій: Новий акаунт без дітей
      Коли батьки входять в акаунт "wizard-new@example.com" без жодної дитини
      Тоді відкривається вікно «Створімо профіль дитини» з короткою інструкцією
      І внизу є кнопки «Створити» і «Пропустити»
      І є галочка «Більше не показувати»

    @ui
    Сценарій: Акаунт, у якому вже є дитина
      Коли батьки входять в акаунт "wizard-has-child@example.com" з дитиною "Оля"
      Тоді вікно майстра не відкривається

  Rule: «Створити» веде до створення профілю

    @ui
    Сценарій: Батьки створюють профіль із майстра
      Припустимо батьки увійшли в акаунт "wizard-create@example.com" без жодної дитини
      Коли батьки натискають «Створити» у вікні майстра
      І заповнюють ім'я "Макс" і нікнейм "maks-wizard"
      Тоді у кабінеті з'являється дитина "Макс"
      І під час наступного входу майстер не відкривається

  Rule: «Пропустити» без галочки — майстер повернеться під час наступного входу

    @ui
    Сценарій: Пропустити без галочки
      Припустимо батьки увійшли в акаунт "wizard-skip@example.com" без жодної дитини
      Коли батьки натискають «Пропустити» у вікні майстра
      Тоді вікно закривається і відкривається кабінет
      Коли батьки виходять і входять знову
      Тоді вікно майстра відкривається знову

    @ui
    Сценарій: Пропустити з галочкою «Більше не показувати»
      Припустимо батьки увійшли в акаунт "wizard-never@example.com" без жодної дитини
      Коли батьки ставлять галочку «Більше не показувати» і натискають «Пропустити»
      Тоді вікно закривається
      Коли батьки виходять і входять знову
      Тоді вікно майстра не відкривається

  Rule: Перший вхід — нічого не відкривається само (рішення власника 2026-11-24)

    @ui
    Сценарій: Перший вхід нового акаунта
      Припустимо платний режим увімкнено
      Коли батьки входять в акаунт "wizard-first@example.com" вперше
      Тоді вибір плану не відкривається
      І вікно майстра не відкривається

    @ui
    Сценарій: «Додати дитину» без обраного плану
      Припустимо платний режим увімкнено
      І батьки вперше увійшли в акаунт "wizard-add@example.com" без плану
      Коли батьки натискають «Додати дитину»
      Тоді відкривається вікно «Спершу оберіть план» з однією кнопкою «Обрати план» і без хрестика
      Коли батьки натискають «Обрати план»
      Тоді відкривається вибір плану, який закривається хрестиком або клавішею Escape
      Коли батьки обирають безкоштовний план
      Тоді відкривається форма нової дитини

  Rule: З другого входу — спершу план, потім майстер

    @ui
    Сценарій: Другий вхід без плану і без дитини
      Припустимо платний режим увімкнено
      І батьки входять в акаунт "wizard-plan@example.com" вдруге, без плану і без жодної дитини
      Тоді спершу відкривається вибір плану, який не можна закрити без вибору
      Коли батьки обирають безкоштовний план
      Тоді відкривається вікно майстра

    @ui
    Сценарій: План є, дитини немає — майстер при кожному вході з другого
      Припустимо батьки входять в акаунт "wizard-plan-chosen@example.com" вдруге, з обраним планом і без жодної дитини
      Тоді вибір плану не відкривається
      І відкривається вікно майстра

  Rule: «Більше не показувати» — налаштування акаунта, а не пристрою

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
      Тоді дитина бачить і чує «Ця гра поки що закрита. Обери іншу!»
      І під ним — неозвучений рядок «Для батьків: які ігри відкриті, видно в кабінеті батьків»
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
  #               SubscriptionService.change додає купон intro_/promo_coupon_<period>; off — перехід заборонено).
  # Новий вибір офера «без знижки» (OfferChoice PLAIN, 'plain' у @pulsar/plans): період є, купона немає.
  # Сховище wk_settings.showcase: base { site, newcomers, members }, campaign { id, name, startsAt, endsAt, site,
  # newcomers, members }. Стара форма читається як site = newcomers = як було, members = Classic, без стрічки, plain.
  # Аудиторію визначає сервер із сесії (SubscriptionService.plan → access), клієнт її не передає; відповідь з сесією —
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

  Rule: Перехід на Безкоштовний теж діє з кінця періоду: тоді починається Безкоштовний, а діти, яким у ньому немає місця, видаляються назавжди (власник, 2026-11-26)
    @api @stripe
    Сценарій: Родина переходить з Family на Базовий
      Припустимо власник уперше вмикає оплату
      І родина "down@example.com" має Family з оплатою "year"
      І в родини "down@example.com" є діти "Оля" і "Тарас" з прогресом у грі
      Коли родина "down@example.com" переходить на Безкоштовний з причиною "unused" і видаляє дитину "Тарас"
      Тоді Family родини "down@example.com" очікує скасування, після нього — "free"
      І родина "down@example.com" бачить дітей "Оля" і "Тарас"
      Коли Family родини "down@example.com" закінчується
      Тоді план родини "down@example.com" — "free"
      І родина "down@example.com" бачить лише дитину "Оля"

    @api @stripe
    Сценарій: Чужу дитину до видалення не записати
      Припустимо власник уперше вмикає оплату
      І родина "own@example.com" має Family з оплатою "month"
      Коли родина "own@example.com" переходить на Безкоштовний і просить видалити чужу дитину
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
Код: `game/src/games/history/` (`config.ts`, `tasks.ts`, `boards.ts`), `game/src/core/game/engine/recall.ts`, `game/src/components/hub/PathModal.tsx`, `game/src/core/child/store/useGameStore.ts`, `game/src/components/templates/TilePuzzleLayout.tsx`, `game/src/components/templates/MysteryCaseLayout.tsx`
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
Код: `game/src/components/paywall/CheckoutStep.tsx`, `game/src/pages/parent/SubscriptionPage.tsx`, `api/…/web/CheckoutController.java`, `api/…/web/StripeWebhookController.java`, `api/…/service/{SubscriptionService,ConsentService,BillingNoticeService,InvoiceService}.java`, `api/…/mail/service/BillingLetterSender.java`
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
  - Крок 3: під адресою 🎟️ `FREE-XXXXXX`; у розгорнутому рядку «Офер: FREE-XXXXXX», кнопки «Відкрити в Auth0» (сторінка цього користувача) і «Відкрити в Stripe» — клієнт з підпискою Family (active), знижка 100 % назавжди, рахунок на 0. У Stripe в коду `times_redeemed = 1`, код неактивний.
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

#### TC-BILL-016 — перехід на Безкоштовний у вікні планів: той самий шлях, «кого видалити» → «Видалити назавжди?», Безкоштовний з кінця періоду

- **Пріоритет:** P1
- **Тип:** manual (сервер — `subscription-cancel.feature`, «Родина переходить з Family на Безкоштовний»)
- **Мова:** усі
- **Передумови:** Family з 3 профілями дітей
- **Кроки:**
  1. Сторінка підписки → «Змінити план» → на картці Безкоштовного — «Перейти на план «Безкоштовний»».
  2. Причина → «Далі» → «Так, скасувати» → (якщо є знижка) «Ні, дякую — скасувати підписку».
  3. У вікні про дітей позначити одну дитину, потім другу → «Видалити й перейти на «Безкоштовний»» → у «Видалити назавжди?» — «Так, видалити назавжди».
  4. Подивитися на картку плану; потім у Stripe Dashboard скасувати підписку одразу й оновити кабінет.
  5. Повторити з Family з одною дитиною.
- **Очікування:**
  - Крок 1: широке вікно з картками плавно звужується до кроку «Чому ви вирішили скасувати?». ✕ і Escape закривають вікно на будь-якому кроці, крім часу, поки йде запит.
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

#### TC-BILL-029 — «Змінити план» для Family: без −30 % на старт, «Перейти на план «Безкоштовний»», вікно не розтягується при відкритті
- **Пріоритет:** P2
- **Тип:** manual
- **Мова:** усі
- **Передумови:** Family, річна оплата
- **Кроки:**
  1. «Змінити план» — дивитися на вікно, поки воно відкривається.
  2. Перемкнути на «Щомісяця».
- **Очікування:**
  - Крок 1: вікно з'являється одразу свого розміру, без анімації висоти. Кнопка Безкоштовного — «Перейти на план «Безкоштовний»».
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
  3. Акаунт на Family: сторінка підписки → «Змінити план»; перемкнути період; «Перейти на план «Безкоштовний»».
- **Очікування:**
  - Кроки 1–2: те саме вікно з вітриною «Без плану або «Безкоштовний»» з адмінки: її оформлення, стрічка, знижки на старт і «Найнижча ціна за 30 днів».
  - Крок 3: те саме вікно з заголовком «Змінити план» і вітриною «З платним планом»: її оформлення й стрічка; знижка — лише на іншому періоді й застосовується до підписки при переході (після підтвердження «Змінити періодичність оплати?»); період «вимкнено» — перейти не можна. Безкоштовний веде в кроки скасування (причина → що зміниться → знижка → діти).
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
  - Відкривається форма: ім’я, нік, PIN (3–4 цифри), стать.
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

#### Історія змін

| Дата | Кейси | Що | Джерело |
|---|---|---|---|
| 2026-11-12 | TC-CABINET-001…006 | створено | `docs/archive/2026-11-12/1/code_artifact (3).md` |
| 2026-11-12 | TC-CABINET-001, 002, 007 | «Вийти» внизу сторінки, без «Копії даних родини», сімейні цілі окремим розділом перед «Навчання та гра», валюта списком | запит власника |
| 2026-11-17 | TC-CABINET-008…010 | без підказок під полями (нік і PIN — в «i»), вік біля дати народження, мови й екранний час рядами, без «Поповнити час зараз» і «Шкала повна», сходинку можна стерти — «Зберегти» неактивна | запит власника (скриншоти) |
| 2026-11-20 | TC-CABINET-011 | створено: перемикач підказок інтерфейсу | `docs/new/cr_v5_6_core_ux.md` (частина хвилі 1) |
| 2026-11-20 | TC-CABINET-011 | змінено: перемикач тепер у «Доступності» | рішення власника 2026-11-20 |
| 2026-11-20 | TC-CABINET-012 | створено: розділ «Доступність» | рішення власника 2026-11-20 |
| 2026-11-20 | TC-CABINET-013 | створено: країна дитини | рішення власника 2026-11-20 |
| 2026-11-21 | TC-CABINET-013 | змінено: країна й валюта в два стовпці, «Як у родини» | запит власника (скриншоти, `improvements/20`) |
| 2026-11-21 | TC-CABINET-014, 015 | створено: пояснення під «?», країна родини, розділ «Дозволи й підказки» | запит власника (скриншоти, `improvements/20`) |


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
- **Передумови:** нова скринька (напр. yopmail), Auth0 відкрито польською (TC-LOGINLANG-003).
- **Кроки:**
  1. Зареєструватися поштою й паролем.
  2. Відкрити лист; повторити англійською та українською з іншими скриньками.
  3. На формі входу натиснути «Забули пароль?» для тієї ж пошти.
- **Очікування:**
  - Тема й текст листа польською («Potwierdź adres e-mail w Pulsar Kids»), посилання на сайт — `/pl/`.
  - Англійською — «Confirm your email for Pulsar Kids», українською — «Підтвердьте пошту для Pulsar Kids».
  - Лист зміни пароля — мовою останнього входу (`user_metadata.lang`).
  - Нагорі логотип Pulsar Kids (PNG; у yopmail — після «показати малюнки»).
- **Автоматизація:** рендер шаблонів — `node ../scripts/auth0/emails/build.mjs` (без перевірок); немає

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


## 📄 docs/test-cases/parents/mail.md

### Розсилка — щотижневий дайджест і підписки

Область: parents
Код: `api/…/mail/` (`MailOutbox`, `DigestService`, `MailSubscriptions`, `MailScheduler`, контролери), `game/src/pages/parent/MailPage.tsx`, `game/src/components/parent/AccountSettingsModal.tsx`, `game/src/pages/admin/MailOutboxPage.tsx`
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
  - Один лист «Тиждень у Pulsar Kids: <імена>»: для кожної дитини — виконано завдань, зароблено нагород, пройдено кроків по галактиках, нові ігри, сімейна ціль.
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

#### Історія змін

| Дата | Кейси | Що | Джерело |
|---|---|---|---|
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
- **Очікування:** іконка розмита, замок; вікно «Ця гра поки що закрита. Обери іншу!» озвучено, рядок для батьків — ні (і дотиком теж); єдина кнопка «Добре»; **жодних** планів, цін, посилань на оплату.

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
- **Очікування:** «20 ігор із 50» у Безкоштовному, «Усі 50 ігор» у Базовому; схованих у «Доступності» ігор у числах немає.

#### TC-PLAN-014 — вікно планів: вибір і одна кнопка

- **Пріоритет:** P1
- **Кроки:** відкрити ціни на сайті й «Змінити план» у кабінеті (1440×780, 1280×700, 390×844; uk, en, pl; рік і місяць) → вибрати кожну картку → натиснути кнопку.
- **Очікування:** прокрутки немає; «Входить у кожен план» над картками; вибрана одна картка, кнопка називає її; поточний план позначено, кнопка для нього неактивна; на сайті кнопка веде на реєстрацію з обраним планом.

#### Історія змін

| Дата | Кейси | Що | Джерело |
|---|---|---|---|
| 2026-11-29 | TC-PLAN-001…010 | Створено | `docs/archive/2026-11-29/[PK] SPEC_Four_Tier_Stripe_Paywall_And_Admin_Configurator_v1` |
| 2026-11-30 | TC-PLAN-011…013 | Створено | `docs/specs/features/plan-offer.feature` |
| 2026-11-30 | TC-PLAN-014 | Створено | Зразок власника: одна кнопка, без прокрутки |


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
Код: `api/…/promo/web/PromoController.java`, `api/…/service/SubscriptionService.java` (`signedIn`, `takeCode`, `codeView`, `freeSubscription`), `game/src/core/app/promo.ts`, `game/src/pages/auth/PromoBanner.tsx`, `game/src/components/parent/AccountSettingsModal.tsx`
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
Код: `api/…/core/Availability.java`, `game/src/core/app/availability.ts`, `game/src/pages/admin/AvailabilityPage.tsx`, `game/src/components/hub/TaskCard.tsx`
Опис: `docs/architecture/code-guide/availability.md`

#### TC-AVAIL-001 — Сховану в адмінці гру дитина не бачить

- **Пріоритет:** P1
- **Тип:** e2e
- **Мова:** усі
- **Передумови:** `/admin/settings/availability`, гра «Магазин» (`math:shop`) → «🚫 Сховано», збережено.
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
- **Передумови:** гра → «📅 З дати…», день — завтра, «До цього дня» → «🚫 Не показувати».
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
- **Передумови:** гра → «📅 З дати…», день — 1 грудня, «До цього дня» → «⏳ Показувати замкненою з написом».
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
- **Передумови:** у галактиці «Екологія» кожна гра → «🚫 Сховано» (або «З дати…» + «Не показувати»), сама галактика — «✅ Увімкнено».
- **Кроки:**
  1. Відкрити хаб, відкрити вибір галактики.
- **Очікування:**
  - «Екології» немає в списку; хаб відкриває першу з тих, що є.
  - В адмінці в заголовку розділу — «усі ігри сховано — розділ не видно».
  - Досить відкрити (чи позначити «Незабаром») одну гру — галактика повертається.
- **Автоматизація:** немає

#### TC-AVAIL-006 — Галактика з датою

- **Пріоритет:** P2
- **Тип:** e2e
- **Передумови:** «Увесь розділ» → «📅 З дати…», «Показувати замкненою з написом».
- **Очікування:** у виборі галактики — «з 1 грудня» замість «скоро»; на місці ігор — «Планети тут відкриються 1 грудня! 🚀». Із дня — звичайна галактика.
- **Автоматизація:** `RulesTest` (серверна частина)

#### TC-AVAIL-007 — Схована гра зникає з публічного сайту, числа перераховуються

- **Пріоритет:** P1
- **Тип:** e2e
- **Мова:** усі
- **Передумови:** на сервері задано `SITE_BUILD_TOKEN`; гра «Магазин» → «🚫 Сховано», «Зберегти».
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

#### Історія змін

| Дата | Кейси | Що | Джерело |
|---|---|---|---|
| 2026-11-17 | TC-AVAIL-001…006 | створено: дата відкриття гри й галактики, ховання порожньої галактики | запит власника |
| 2026-11-17 | TC-AVAIL-007…010 | публічний сайт будується з правил адмінки, перезбірка після збереження й щоночі | запит власника |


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
Код: `game/src/core/game/engine/recall.ts`, `game/src/components/game/useGameSession.ts`, `game/src/components/hub/PathModal.tsx`, `game/src/core/child/progress/path.ts`, `game/src/core/child/store/useGameStore.ts` (`withCheckpoints`)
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
  - Крок 2: одразу слайд до надсилання — **без прикладу для дорослих**; звучить «Надішли запрошення другові — і «…» відкриється… Не знаєш як? Попроси маму чи тата допомогти.»; завжди видно поле «Ім’я друга (можна не писати)», під ним «Обери, як надіслати запрошення:» і кнопки в порядку «💬 Розшарити» (де є системне меню), «📱 Надіслати SMS», «📷 QR-код», «✉️ Email», «📋 Копіювати»; поля пошти до вибору «Email» немає. Дотик до заголовка поля читає його вголос (Tap-to-Read, золоте кільце).
- **Автоматизація:** немає

#### TC-GIFT-003 — запрошення поштою та швидкі способи

- **Пріоритет:** P1
- **Тип:** e2e
- **Кроки:**
  1. На кроці надсилання ввести ім'я «Яків» → «✉️ Email» → з'являється поле «Email друга або його батьків» і «Надіслати запрошення» → ввести пошту й надіслати.
  2. «📷 QR-код», «📋 Копіювати», «📱 Надіслати SMS» (на телефоні), «💬 Розшарити».
  3. Те саме без імені; те саме з мовою гри дитини English («Jacob») і Polski («Kuba»).
- **Очікування:**
  - Крок 1: обрана кнопка підсвічена; «Запрошення полетіло! ✈️»; подарунок — пунктирний золотий контур і 🕊️✉️; лист мовою дитини, що вітається «Привіт, Якове!», з кнопкою реєстрації й посиланням `parent-login?ref=…`, унизу «Не хочете отримувати запрошень?».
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

#### TC-GIFT-006 — запрошена адреса може відмовитись від листів

- **Пріоритет:** P2
- **Тип:** e2e
- **Кроки:**
  1. У листі-запрошенні натиснути «Відписатися від розсилки» → «Більше не надсилати».
  2. Надіслати на ту саму адресу нове запрошення.
- **Очікування:**
  - «Готово: листів на цю адресу більше не буде»; нового листа немає (інші способи — копіювання, QR — працюють).
- **Автоматизація:** `ApiTest.aFriendsGiftOpensWhenTheInvitedFamilySignsUp`

#### TC-GIFT-007 — адмінка «🎁 Запрошення»

- **Пріоритет:** P2
- **Тип:** e2e
- **Кроки:**
  1. `/admin/referrals`.
- **Очікування:**
  - Угорі: усього, успішні реєстрації (%), активні, анульовані, чекають розпакування, відкриті.
  - Таблиця: ID і дата, пошта батьків, дитина з `@нікнеймом`, «Нептун → №3 «Перлинна мушля-трон»», канал і отримувач, мова, статус, запрошений акаунт; анульовані притемнені.
- **Автоматизація:** `ApiTest.aFriendsGiftOpensWhenTheInvitedFamilySignsUp`

#### TC-GIFT-007 — картки подарунків однакової висоти

- **Пріоритет:** P3
- **Тип:** manual
- **Платформа:** телефон 390×844
- **Кроки:**
  1. Подивитися на три подарунки, де одна назва в три рядки («Ворота полярного сяйва»), інша — в один.
- **Очікування:**
  - Усі три картки однакової висоти, назви — посередині під малюнком.
- **Автоматизація:** немає

#### Історія змін

| Дата | Кейси | Що | Джерело |
|---|---|---|---|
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

### Хаб: шапка, привітання, картки ігор, ряди карток

Область: platform
Код: `game/src/pages/child/HubPage.tsx`, `components/hub/ProfileBar.tsx`, `components/hub/TaskCard.tsx`, `components/layout/TimeHeader.tsx`, `components/templates/CardRows.tsx`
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

#### TC-HUB-002 — привітання над вибором галактики

- **Пріоритет:** P3
- **Тип:** e2e
- **Мова:** усі
- **Кроки:**
  1. Відкрити хаб.
- **Очікування:**
  - Порядок: шапка → «Привіт, <ім’я>! Куди полетимо сьогодні?» → «Галактика» → фільтри → картки.
- **Автоматизація:** немає

#### TC-HUB-003 — гра з іконки на робочому столі — без порожнього поясу зверху

- **Пріоритет:** P2
- **Тип:** manual
- **Платформа:** iPhone, гра додана на робочий стіл
- **Кроки:**
  1. Відкрити гру з іконки.
- **Очікування:**
  - Під смугою ігрового часу одразу шапка з дитиною; порожнього поясу заввишки з виріз екрана немає.
- **Автоматизація:** немає

#### TC-HUB-004 — опис гри на картці — одне коротке речення

- **Пріоритет:** P2
- **Тип:** manual
- **Мова:** усі
- **Кроки:**
  1. Пройти картками всіх галактик.
- **Очікування:**
  - Під назвою кожної гри — одне коротке мотиваційне речення (до ~60 знаків), без переліків і без чисел («300 пазлів», «80 столиць» — ні).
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

#### Історія змін

| Дата | Кейси | Що | Джерело |
|---|---|---|---|
| 2026-11-21 | TC-HUB-001…005 | створено | запит власника (скриншоти, `improvements/20`) |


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
  1. У хабі торкнутися «Сходинка 3 / 140» під шкалою гри; на новій грі — «Сходинка 1 / 140».
  2. У шторці торкнутися рядка цілі «ще 5 🍎 (12 / 20)».
- **Очікування:**
  - Звучить «Позаду дві сходинки з… ста сорока»; на новій — «Шлях тільки починається. Сходинок на ньому: сто сорок.»
  - Ціль: «Ще 5 яблук — і ціль твоя! Уже є 12 з 20.» Скісних рисок, «·» і емодзі не чути.
- **Автоматизація:** немає

#### Історія змін

| Дата | Кейси | Що | Джерело |
|---|---|---|---|
| 2026-11-26 | TC-TTS-004, 006 змінено, TC-TTS-010 новий | 🔊 лише на кнопках: з тексту завдання, питань і вступу щоденника, слів пошуку, доказів валізи, цілі BubblePop прибрано (читаються тапом, `data-read-lang`); кнопка станції без 🗝, 🔊 у ній | запит власника (скриншоти, `improvements/26`) |
| 2026-11-21 | TC-TTS-009 | показане і промовлене — два поля | запит власника (скриншоти, `improvements/20`) |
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

#### TC-CONSENT-001 — Питання в ЄС: дві рівні кнопки й налаштування

- **Пріоритет:** P1
- **Тип:** manual / unit
- **Платформа:** телефон 390×844
- **Мова:** усі
- **Передумови:** відвідувач із Польщі (чи без відомої країни), локальне сховище порожнє, не localhost.
- **Кроки:**
  1. Відкрити головну.
  2. Натиснути «Налаштувати параметри».
  3. Увімкнути лише «Аналітичні (Google Analytics)», натиснути «Зберегти вибір».
  4. Перезавантажити сторінку.
- **Очікування:**
  - Унизу картка «Ми цінуємо вашу приватність» з одним реченням і «Дізнатися більше» (на `/…privacy/`); «Прийняти» і «Відхилити» поруч і однакові; «Налаштувати параметри» — посиланням під ними.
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


## 📄 docs/test-cases/site/language-pricing-links.md

### Сайт: мова за країною, логотип, посилання з цін

Область: site
Код: `website/src/scripts/language.ts` (`countryFirst`), `website/src/scripts/pricing/flow.ts` (`start`), `packages/brand/icons.ts` (`logoMarkSvg`), `website/build/pages.ts` (`{{@logoIcon}}`), `scripts/aws/Caddyfile`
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

