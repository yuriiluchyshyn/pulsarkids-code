<!-- Зібрано скриптом scripts/docs-notebook.mjs. НЕ РЕДАГУВАТИ ВРУЧНУ: перезбирається перед кожним комітом. -->

# Pulsar Kids — Docs Gemini Notebook (частина 3 з 3)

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

