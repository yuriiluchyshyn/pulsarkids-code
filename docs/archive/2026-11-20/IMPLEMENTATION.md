# Імплементація 2026-11-20

Прогін скіла `pulsar-new-docs` за новими правилами (розкладання на ігрові й технічні частини). Власник погодив хвилі 1, 2, 3; кількість кроків — у future; «День і ніч» і правки «Частин світу» — не робити (гру видалено 13.11 / перебудовано в «Склади Карту»). Хвиля 3 — далі по пунктах; її документи поки в `Docs/new/`.

## Документи і розкладання

- `prd_game_spec_v2_5_wonderkids.md` — реалізовано, крім відкладеного
  - гра «Вгадай прапор» (оновлення) → `Docs/games/implemented/вгадай_прапор/README.md`
  - технічне: нагорода кроку — один раз; серії `streak` (нове) → `Docs/architecture/progress-and-rewards.md`
  - правило для всіх ігор → `Docs/games/implemented/ПРАВИЛА_ІГОР.md` (правило 11)
  - відкладено: приховати кількість кроків від дитини → `Docs/future/to_do.md` (рішення власника)
- `bugfix_game_spec_v2_0_200.md` — реалізовано
  - гра «Космічний навігатор» (оновлення, своєї папки не було — нова) → `Docs/games/implemented/космічний_навігатор/README.md`
  - баг «підказка залипає до кінця рівня» — у поточному коді причини немає (дошка перемонтовується за `session.index`, лічильник помилок обнуляється, панель допомоги чиститься на кожне нове завдання); додано регресійний кейс TC-SKY-004
- `ui_template_ux_spec_v2_0_ui_chrono_sequence.md` — реалізовано
  - технічне: часова лінія (нове рішення) → `Docs/architecture/timeline.md`; правило 10 у `ПРАВИЛА_ІГОР.md`
- `cr_v5_6_core_ux.md` — частково (хвиля 1), лишається в `Docs/new/` до хвилі 3 (глобус і «Моря та океани»)
  - технічне: підказки інтерфейсу вимкнені + перемикач; нове завдання в кадрі → `Docs/architecture/game-screen.md`
  - відкладено: кількість кроків → `Docs/future/to_do.md`; `<ThemeIcon />` → `Docs/future/architecture/theme-icons.md`
  - не робиться: «День і ніч» (гру видалено 2026-11-13), правки й озвучка «Частин світу» (гру перебудовано в «Склади Карту»)

## Що зроблено

- «Вгадай прапор»: 210 кроків (6 на першому, +1 до 187-го, 188–210 — марафон двійників), зворотне завдання з 6 озвученими назвами, підказки столиця → земля/материк/розмір/мова (+ вигляд прапора або перша літера) → два варіанти, факт про столицю + 10 спільних → `games/geography/tasks.ts`, `config.ts`, `content/countryGeo.ts`, `grammar/{shared,types,uk,en,pl}.ts`, `locales/app/*/games/geography.json` (`flags.world`: 192 країни × столиця, мова, факт)
- Серії: `core/game/engine/streak.ts`, `TaskConfig.streaks`, `TaskInstance.streak`, `components/game/useGameSession.ts` (`recordStreak`)
- Повтор кроку без нагород: `useGameSession` (`replay`), `GameScreen/useLevelEnd.ts`, `WinSummary.tsx`, `GameScreen.tsx`, `common.json` (`game.win.replay`)
- Підказки інтерфейсу: `useGameStore.ts` (`TIPS_ON`, `setInterfaceTips`), `coach/CoachTips.tsx`, `parent/ParentDashboard.tsx`, `common.json` (`parent.interfaceTips`)
- Нове завдання в кадрі: `GameScreen.tsx` (`screenRef`), `GameScreen.module.css` (`clamp`)
- Часова лінія: `templates/SequenceLayout.tsx` (переписано), `Timeline.module.css` (новий), `templates/types.ts` (`validationMode`, `nodes`, `timelineTheme`), `validate.ts` (`sequenceCheckMode`); теми осі в `astronomy`, `history`, `nature`; підказка `tip.how.UI_CHRONO_SEQUENCE`; старі стилі ряду карток прибрано
- «Космічний навігатор»: 48 сузір’їв (+31: `content/data.ts` `MORE`, тексти uk/en/pl), 200 кроків у чотирьох секторах неба (`SKY_SECTORS`, `findAt`), власний `skyLevel` із кешем розкладки зір, `DotToDotLayout.tsx` + стилі (дрібні й тьмяні зорі, пульсація, туманності), 10 фактів про зорі, зірочки 1–3, вступи на кроках 41/91/141/171
- Перевірки: `tests/content.check.mjs` — третій прогін як дитина з усіма серіями; `tests/streak.test.ts`; dev-помічник знімків `__pulsarShots.progress`

## Відхилення від документів

- Серії й одноразові нагороди — у збереженні дитини (`progress`, `treasures`), а не в нових таблицях `child_flag_mastery` / `child_completed_steps` і ендпоінтах: так працюють наявні ключі, мешканці й підказки, синхронізуються без зміни схеми.
- Кількість країн — 192 (усі, що вже є в грі), тому шлях: 187 кроків нових прапорів + 23 кроки марафону = 210.
- Окремого вступу «з’явились зворотні завдання» немає: вступ кроку не знає серій дитини; про зворотне завдання каже загальний вступ гри.
- Тексти всіма трьома мовами (у документах — лише українська).
- «Космічний навігатор»: перші 15 кроків (з’єднати за числами й буквами) лишились, сектори пошуку — 16–40 / 41–90 / 91–140 / 141–200. Контури 31 нового сузір’я спрощені. «Зоряний пил» при дотику під хмаркою не зроблено: зоря просто засвічується поверх хмарки. Механіка картки лишилась `UI_CHRONO_SEQUENCE` (так її описує сайт).
- Часова лінія: режим перевірки за замовчуванням вибирається кількістю карток (≤ 3 — по місцю, 4–5 — вся лінія), бо дошка не знає зірочок гри; генератор може задати `validationMode`. Кнопки «Перевірити лінію часу» немає — лінія перевіряється сама, коли заповнена.
- Нескінченний режим після кінця шляху нагороди дає (це не повтор кроку).

## Перевірки

- `npm run build` ✅ · `npm test` ✅ (гра 143, решта пакетів) · `npm run check:content` ✅ — 289 026 завдань, 0 проблем (з усіма серіями) · `npm run catalog` — переписано
- Браузер (localhost, пробна гра, режим `?shots`): «Вгадай прапор» крок 20 — зворотне завдання (прапор + 6 назв із динаміками), підказка-столиця після помилки, третя сходинка — два прапори; часова лінія «Парад планет» — 3 і 4 картки, обидва режими, повернення в лоток, перемога зі світінням осі; «Космічний навігатор» крок 150 — туманність і дрібні зорі. Під час перевірки знайдено й виправлено: дотик до картки в лотку одразу знімав її виділення; серії не доходили до генератора (порівнювалось «упаковане» значення з кількістю).
- `mvn test` — не запускався: API не змінювався

## Оновлена документація

- Ігри: `Docs/games/implemented/вгадай_прапор/README.md`, новий `Docs/games/implemented/космічний_навігатор/README.md`, `ПРАВИЛА_ІГОР.md` (правила 10, 11)
- Архітектура: нові `Docs/architecture/progress-and-rewards.md`, `timeline.md`, `game-screen.md`; індекс `README.md`; `app/CLAUDE.md` (прапори й серії, сузір’я, часова лінія, підказки інтерфейсу, повтор кроку)
- Тест-кейси: `games/geo_flags_quiz.md` (змінено TC-FLAGS-001, нові 005…009), `games/astro_space_navigator.md` (TC-SKY-004…007), `platform/game-screen.md` (TC-SCREEN-006), `platform/my-world.md` (TC-WORLD-010), `parents/cabinet.md` (TC-CABINET-011), новий `platform/timeline.md` (TC-TIMELINE-001…005)
- Future: `Docs/future/to_do.md` (кількість кроків), `Docs/future/architecture/theme-icons.md`

---

## Хвиля 3 (рішення власника 2026-11-20: аватари — через Kling; мікрофон — лише з дозволу батьків у новому розділі «Доступність»; сузір’їв — усі 88)

### Документи і розкладання

- `game_spec_speech_architecture_v1_0.md` — реалізовано (uk, pl)
  - нова гра «Читайко» → `Docs/games/implemented/читайко/README.md`
  - нове технічне рішення: запис голосу, розпізнавання, оцінка, приватність → `Docs/architecture/speech-reading.md`
  - відкладено: англійський пакет → `Docs/future/games/читайко.md`
- рішення власника (без документа): розділ кабінету «♿ Доступність» (мікрофон + перенесені підказки інтерфейсу) → `Docs/architecture/game-screen.md`, `speech-reading.md`; 88 сузір’їв → `Docs/games/implemented/космічний_навігатор/README.md`

### Що зроблено

- «Космічний навігатор»: +40 сузір’їв (усі 88 офіційних) — `astronomy/content/data.ts` (`MORE`), тексти uk/en/pl
- «Доступність»: `ParentDashboard.tsx` (група 4), `useGameStore.ts` (`MIC_ON`, `setMicAllowed`), `common.json` (`parent.access`)
- «Читайко»: `games/language/reading.ts`, `config.ts` (`readingCard`), `index.ts`; `Mechanics.VoiceRead`, `VoiceReadPayload`; `components/templates/VoiceReadLayout.tsx`, `VoiceRead.module.css`; `core/audio/voiceRecorder.ts`; `api.evaluateReading` (multipart); тексти `language.json` (`reading`), `common.json` (`voiceRead`, `tip.how.UI_VOICE_READ`), сайт `catalog.mechanics.UI_VOICE_READ`; адмінка — назва механіки; `check:content` перевіряє UI_VOICE_READ, каталог показує текст
- API: `SpeechController` (`POST /api/v1/speech/evaluate-reading`), `core/Stt.java`, `core/Reading.java`, `ReadingStage`, `ReadingStatus`, помилки `MIC_NOT_ALLOWED`, `INVALID_AUDIO`, `SPEECH_FAILED` (3 мови), `Vars.GOOGLE_STT_ENDPOINT`; тест `ReadingTest`

### Відхилення

- Запис — сирий PCM 16 кГц, а не webm/ogg: однаково працює в усіх браузерах, iPhone теж.
- Google Speech-to-Text v1 (`speech:recognize`) з ключем API, а не `chirp_2` (v2 потребує сервісного акаунта); Whisper як запасний не підключено.
- Помилка в слові від 5 літер прощається, лише якщо одна голосна почута як інша (документ суперечить сам собі: «≤ 1 літера» і приклад «МОЛОКО» → «МОЛОТО» як помилка).
- Текст відгуку складає гра мовою пакета, сервер віддає лише результат.
- Підказка — лише після двох помилок (кнопки «💡 Підказка» в продукті немає).

### Перевірки

- `npm run build` ✅ · `npm test` ✅ · `check:content` ✅ 295 716 завдань, 0 проблем · `mvn test` ✅ (з `ReadingTest`, `MessagesTest`, `ApiTest`)
- Браузер: «Читайко» крок 70 — слово «ГО-РА», кнопка 🔒, вікно «Покличи когось із батьків» з неозвученою інструкцією. **Справжній запис і розпізнавання не перевірені**: потрібні мікрофон, бекенд і ключ Google з увімкненим Cloud Speech-to-Text API.

### Документація

- Ігри: `читайко/README.md` (нова), `космічний_навігатор/README.md` (88)
- Архітектура: `speech-reading.md` (нова), `game-screen.md`, індекс; `app/CLAUDE.md`
- Тест-кейси: нові `games/language_reading.md` (TC-READ-001…008), `parents/cabinet.md` (TC-CABINET-012, змінено 011), `games/astro_space_navigator.md` (TC-SKY-006)

### «Моря та океани» на 3D-глобусі і країна дитини

**Документи і розкладання**
- `cr_v5_6_core_ux.md` — опрацьовано повністю: хвиля 1 (вище) + глобус і «Моря та океани»
  - технічне: 3D-глобус (нове рішення) → `Docs/architecture/globe.md`
  - гра «Моря та океани» (переписано) → `Docs/games/implemented/моря_та_океани/README.md`
  - відкладено: кількість кроків → `Docs/future/to_do.md`; `<ThemeIcon />` → `Docs/future/architecture/theme-icons.md`
  - не робиться (рішення власника): «День і ніч» (гру видалено), правки «Частин світу» (перебудовано в «Склади Карту»)
- `code_artifact (4).md` (паспорт пакета «Моря та океани», без завдань) — реалізовано; завдання згенеровано (власник: «нагенеруй сам») → пакет і збирач `Docs/games/implemented/моря_та_океани/{build,pack}/`
- рішення власника: країна дитини (дропдаун у кабінеті, за замовчуванням — геолокація реєстрації батьків) → `Docs/architecture/child-country.md`

**Що зроблено**
- Пакет: 238 вод і річок (`build/objects.tsv`: назви uk/en/pl, 162 факти, рідні рівні), 24 історії (`history.tsv`), `geometry.py` (Natural Earth → геометрія глобуса + обчислене: океан, береги, сусіди, гирла, площі), `pack.py` → 1229 завдань трьома мовами, 200 рівнів (`pack/oceans.json`, `game/src/games/geography/content/globe.ts`, `globe` у трьох `geography.json`)
- Гра: `Mechanics.GlobeExplorer`, `GlobeExplorerPayload`, `components/templates/GlobeExplorerLayout.tsx` + `Globe.module.css`, `core/game/templates/globeMath.ts` (тест `tests/globe.test.ts`), `globeArt.ts` + `globeArt/{land,water}.json`; `geography/tasks.ts` (`oceansLevel`, старий генератор пласкої карти прибрано), картка `config.ts` (200 кроків, зірочки 2–3); тексти `tpl.globe*`, `tip.how.UI_GLOBE_EXPLORER`, сайт `catalog.mechanics.UI_GLOBE_EXPLORER`; `check:content` перевіряє UI_GLOBE_EXPLORER, каталог показує ціль
- Країна дитини: `wk_parents.country`, `wk_child_settings.country` (`schema.sql`), `Parent`, `ChildSettings`, `AccountService.rememberCountry` (з `GeoIp` при вході), `parentCountry` у збереженні (лише коли відома), `LoginController`; гра — `settings.country`, `parentCountry`, `TaskConfig.country`, `useGameSession`, `core/app/countries.ts`, кабінет «🌍 Країна дитини» (`parent.country` трьома мовами); `check:content` — прогони як для UA і PL

**Відхилення**
- Пакет не 1200 завдань, написаних вручну, а 1229 зібраних: назви й факти головних об’єктів — вручну, решта фактів і питань обчислено з карти Natural Earth.
- Режими `globe_choice`, `globe_river_flow` (з анімацією русла), `globe_sequence` замінено завданнями на дотик: «куди впадає», «що більше», «між якими водами»; канали (Суецький, Панамський) і Маріанська западина — лише у фактах (у Natural Earth їх немає як вод).
- Рельєф гір, айсберги, кити, кораблики й «Сонце» на глобусі не намальовано (`Docs/architecture/globe.md`, «Чого ще немає»).
- Рідні рівні — для України, Польщі й США; ключ — країна дитини, а не мова (завдання будується двома мовами й мусить збігатися).

**Перевірки**
- `check:content` ✅ 309 218 завдань, 0 проблем (з прогонами UA/PL) · `npm test` ✅ (гра 148) · `mvn test` ✅ (з `ApiTest`) · `npm run catalog` — переписано
- Браузер (localhost, пробна гра): «Моря та океани» крок 26 — глобус, завдання «Знайди на глобусі: Азовське море.», помилка → глобус сам повернувся до місця, перша підказка. Знайдено й виправлено: кліматичні смуги, що заходили за горизонт, розмазували кольори по чужих материках — тепер малюються клітинками 5° лише на видимому боці.

**Документація**
- Ігри: `моря_та_океани/README.md` (нова, з пакетом і збирачем)
- Архітектура: `globe.md`, `child-country.md` (нові), індекс; `app/CLAUDE.md`
- Тест-кейси: новий `games/geo_oceans.md` (TC-OCEANS-001…005), `parents/cabinet.md` (TC-CABINET-013)

### Аналітика (`analytics-ads-visibility/README.md`)

**Розкладання**
- технічне (оновлення) → `app/docs/analytics.md` (подія `purchase`, розділ «Meta: Conversions API»)
- маркетинг і дії власника → `wonderkids-marketing-handoff/projects/pulsar-kids/docs/strategy/03-todo.md` (Meta-борг і оптимізація кампаній, чистка GA4, Search Console ↔ GA4, Bing Webmaster, згадки на сайтах)

**Що зроблено**
- `Purchase` у Meta Conversions API (`MetaConversions.purchase`, `ConversionsService.purchased`) і `purchase` у GA4 через Measurement Protocol (`Analytics.purchase`, `AnalyticsService.purchased`) — з вебхука Stripe `invoice.paid`, лише бойовий режим; `event_id` / `transaction_id` — рахунок, щоб повтор не рахувався. Тести в `MetaConversionsTest`, `AnalyticsTest`.
- Уже було до цього прогону: піксель `PageView` / `ViewContent` / `StartTrial`, Conversions API `CompleteRegistration`, `LearningResource` + `FAQPage` + хлібні крихти на кожній сторінці гри.

**Відхилення**
- `Lead` у пікселі сайту не додано: реєстрація відбувається в грі (`parents.`), а не на сайті, і її вже рахує сервер (`CompleteRegistration`).
- Налаштування в кабінетах GA4, Meta, Bing не змінював — це дії власника.

**Перевірки** — `mvn test` ✅

### Аватари (`mvp.md`)

**Рішення власника:** не 6 вікових стадій, а одна дитина ≈8 років, мультяшна, по груди; два аркуші по шість дітей (хлопчики, дівчатка) — схвалено й «використовуй».

**Розкладання**
- нове технічне рішення (аватар дитини) → `Docs/architecture/child-avatar.md`; зображення й збирач → `Docs/games/implemented/аватари/`
- відкинуто: вікові стадії 5–11, `birthYear` для аватара, `gender: 'male'|'female'` (у застосунку вже `boy`/`girl`)

**Що зроблено**
- Kling: 3 генерації по 4 кредити (перша спроба з віками — відкинута; хлопчики; дівчатка); `slice.py` → 12 прозорих WebP 512×512 у `game/public/assets/avatars/`
- Гра: `core/child/avatars.ts`, `components/avatar/ChildAvatar.{tsx,module.css}`, `ProfileBar`, `ChildDrawer` (аватар угорі шторки відкриває вікно «Обери свого героя» з 6 героями статі дитини; `Modal raised` — над шторкою), `store.setAvatar` (`avatar:<id>` у `treasures`), тексти `drawer.avatar*` (3 мови)

**Перевірки:** `npm test` ✅ · `npm run build` ✅ · браузер: шторка з шістьма дівчатками, вибір одразу в шапці й шторці.

**Документація:** `Docs/architecture/child-avatar.md`, `Docs/games/implemented/аватари/README.md`, тест-кейси `platform/avatar.md`, `app/CLAUDE.md`.

## `Docs/new/` — порожня

---

# Імплементація 2026-11-20 (друга партія): розсилка, озвучення кнопок, промокоди

## Документи і розкладання
- `ui_pulsar_kids_v2_0.md` — реалізовано (хвилі 1–2), крім Web-Push
  - технічне «Модуль листів: черга, дайджест, підписки» (нове) → `Docs/architecture/emails.md`
  - правило для всіх ігор «Два стани озвучення» (оновлення) → `Docs/games/implemented/ПРАВИЛА_ІГОР.md` §6, `Docs/architecture/voice-ui.md` (нове), `app/CLAUDE.md` «Text and voice»
  - технічне «Промокоди, партнерські посилання, довічний VIP» (нове + оновлення білінгу) → `Docs/architecture/promo-codes.md`, `app/docs/billing.md`
  - відкладено «Web-Push тизер дайджесту» → `Docs/future/architecture/web-push.md` (потрібен service worker, VAPID, підписки)
- `pulsar_kids_v3_0.md` — погоджено як хвиля 3, ще не реалізовано
  - «Подарунки друзів», запрошення, адмінка запрошень + додане власником «адреси `pulsarkids.com/play` і `/parents`» → `Docs/future/architecture/referrals.md` (одне відкрите питання: перевірка для дорослого)
  - Web-Push «запрошення прийнято» → `Docs/future/architecture/web-push.md`
  - AI-анімації розпакування (беклог за документом) → `Docs/future/architecture/unboxing-animations.md`

## Рішення власника (2026-11-20)
- Маркетингові листи й дайджест — увімкнені за замовчуванням, і для старих акаунтів (реальних акаунтів, яких це зачепило б, немає).
- Транспорт — Resend + черга в базі, окремим модулем, з технічними документами (не SQS/Lambda/SES).
- Світ — як зараз: форма від планети, фарбує стиль планети, тема на світ не впливає; станції знань лишаються.

## Що зроблено
- **Модуль `mail/`** (бекенд, окремий пакет): `MailOutbox` (черга `wk_mail_outbox`, повтори 5 · n² хв, `failed` після 5, повторна перевірка підписки, ліміт `MAIL_DAILY_LIMIT`), `DigestService` (п'ятниця від 18:30 за `wk_parents.time_zone`, знімки `wk_digest_base`, `wk_digest_log`, спокійний «тихий тиждень», перегляд для власника), `MailSubscriptions`, `MailScheduler` (лише `MAIL_SENDING=on`), `MailTokens` (токен відписки ≠ сесія), `MailHtml`, `Digest`; адреси `/api/mail/subscriptions`, `/api/mail/unsubscribe` (RFC 8058), `/api/admin/mail`; `core/Mail` — HTML і заголовки; тексти `mail.*` трьома мовами.
- **Гра:** сторінка «Розсилка» `/parent/mail` (`MailPage`, працює за токеном листа без входу), вхід із «⚙️ Налаштування акаунта»; часовий пояс браузера після кожного завантаження стану (`useRemoteSync` → `mailApi.tellTimeZone`); адмінка «Звіти → ✉️ Листи» (`MailOutboxPage`).
- **Модуль `promo/`** (бекенд): `wk_promo_codes`, `wk_promo_redemptions`, `PromoService`, `GET/POST /api/promo`, `/api/admin/promocodes`; `POST /api/auth/login { promo }`; білінг — `GiftSource.VIP`, `SubscriptionService.grantVip` (обидві сторони Stripe), `load` повертає VIP, `allowanceOf` для VIP без рядка; помилки `invalid_promo`, `promo_taken`, `promo_not_found`.
- **Гра:** `core/app/promo.ts` (код на пристрої, 7 днів), плашка `PromoBanner` на `/parent-login` (Auth0 чекає «Продовжити»), `/register?promo=` → `/parent-login`, передача коду з `play.*`; поле «🎟️ Промокод» у налаштуваннях акаунта; адмінка «🎫 Промокоди» (`PromoCodesPage`: форма, 🎲, картка з посиланням, текст для Direct, таблиця з акаунтами, вимкнення); «👑 VIP назавжди» на `/admin`.
- **Озвучення кнопок:** `core/app/childScreen.ts`; спільний `Button` на дитячих екранах додає `SpeakButton` до свого тексту (`speak` / `speak={false}`); 🔊 на кнопках панелі «Мій світ» (побудувати, грати, продати, так/ні, відкрити станцію).
- **Середовище:** `scripts/aws/api.env.example` (`MAIL_SENDING`, `MAIL_DAILY_LIMIT`, `PARENTS_URL`); `.secrets/aws/api.env` — `MAIL_SENDING=on`, `MAIL_DAILY_LIMIT=100`; `api.dev.env` — `MAIL_SENDING=off`.
- **Правове:** політика конфіденційності (uk/en/pl): рядок «Листи батькам і промокод», Resend надсилає й листи батькам; `LEGAL_UPDATED.privacy = 2026-11-20`.

## Відхилення від документа
- SQS → Lambda → SES/SNS замінено чергою в Postgres + Resend (рішення власника); трекінг баунсів SNS не зроблено (Resend показує їх у своєму кабінеті).
- `child_activity_logs` немає — тиждень рахується різницею знімків прогресу (`wk_digest_base`), а не журналом подій; категорії звіту — наші галактики; формулювання без роду й множини («Виконано завдань: 42»), щоб звучали правильно трьома мовами.
- «Прогрес до сімейної цілі»: у листі назва першої цілі й її вартість, без «залишилось N» — баланс (зароблене − витрачене на світ) рахує гра, а не сервер.
- «Маскот сумує за {child_name}» замінено спокійним текстом (правило «без тиску й докорів»).
- Відписка відкриває лише перемикачі за безстроковим токеном, а не «автовхід» у кабінет (безпека: посилання з листа можна переслати).
- Адреса сторінки — `/parent/mail`, а не `/settings/notifications` (у кабінеті всі сторінки під `/parent`).
- `<SpeakableText>` не створено: стан 1 уже дає глобальний Tap-to-Read, стан 2 — наявний `SpeakButton`, тепер вбудований у `Button`. Два вимикачі батьків лишились: «Голос» (вимикає все) і «Кнопки озвучення тексту» (лише 🔊).
- Таблиці промокодів — `SERIAL`, не `UUID` (як решта `wk_*`); колонки в `wk_parents`, не в `users`. Знижкові види коду не роблять власного чекауту: вони посилаються на наявний промокод Stripe (`offer_code`), який уже вміє 100 % без картки й знижки.
- Код можна взяти й пізніше (у кабінеті чи при вході), якщо акаунт ще не мав коду, — не лише при реєстрації.

## Перевірки
- `mvn test` ✅ (ApiTest 21 з новими `theWeeklyDigest…`, `aPartnersLifetimeVipCode…`; `mail/MailRulesTest` 5; `MessagesTest`) · `npm test` ✅ · `npm run build` ✅ · `npm run check:content` ✅ (309 216 завдань, 0 проблем)
- У браузері не перевірялось (локальний бекенд дивиться в продакшн-базу; e2e — за тест-кейсами нижче).

## Оновлена документація
- Тест-кейси: `app/docs/test-cases/parents/mail.md` (TC-MAIL-001…007, нові), `parents/promo-codes.md` (TC-PROMO-001…006, нові), `platform/tap-to-read.md` (TC-TTS-002 змінено, TC-TTS-006…008 нові)
- Архітектура: `Docs/architecture/emails.md`, `promo-codes.md`, `voice-ui.md` (нові), `README.md`, `modules.md`, `environment.md`; `app/docs/billing.md`; `app/CLAUDE.md`
- Ігри: `Docs/games/implemented/ПРАВИЛА_ІГОР.md` §6
- Future: `Docs/future/architecture/referrals.md`, `web-push.md`, `unboxing-animations.md`

## `Docs/new/` — порожня

---

# Імплементація 2026-11-20 (третя партія): пошта власника і хвиля 3 «Подарунки друзів»

## Рішення власника
- Відправник листів родинам — `Pulsar Kids <hello@pulsarkids.com>` (не `feedback@`); окрема реєстрація адреси в Resend не потрібна — підтверджено весь домен.
- В адмінці «📬 Пошта» — і надіслані, і вхідні листи (Resend Inbound).
- Перевірка для дорослого — множення двоцифрових чисел (на кшталт 33 × 56): 7 × 8 дитина-першокласник уже розв'яже.
- Спершу «Подарунки друзів», переїзд на `pulsarkids.com/play` і `/parents` — наступним кроком (`Docs/future/architecture/portal-paths.md`).

## Документи і розкладання
- `pulsar_kids_v3_0.md` — реалізовано (окрім Web-Push і AI-анімацій)
  - технічне + світ «Подарунки друзів» (нове) → `Docs/architecture/referrals.md` (з розділом 8 — звіт генерації об'єктів)
  - відкладено: Web-Push → `Docs/future/architecture/web-push.md`; AI-анімації → `Docs/future/architecture/unboxing-animations.md`; адреси порталів → `Docs/future/architecture/portal-paths.md`
- Прохання власника про пошту → оновлено `Docs/architecture/emails.md`

## Що зроблено
- **Пошта:** `MailSender` — єдині двері для всіх листів (черга, рахунки, листи з сайту, відповіді) з журналом `wk_mail_log`; `Mail.familyFrom()` / `ownerFrom()`, `MAIL_FROM`; вхідні — `POST /api/mail/inbound` (Svix, `RESEND_INBOUND_SECRET`), `MailInbox`, `Mail.received`; адмінка «📬 Пошта» (`MailboxPage`: розмови, непрочитані, HTML у пісочниці, відповідь із hello@; «📤 Черга»); список відмов `wk_mail_suppressed` для адрес, що не є акаунтами.
- **Реферали:** бекенд `referral/` (`wk_referrals`, `ReferralService`, `/api/v1/play/referrals`, `…/send`, `…/claim`, `/api/referrals/invite`, `/api/admin/referrals`, `ref` при вході, ліміт 20 на день, лист `MailKind.REFERRAL` трьома мовами); гра — 24 малюнки подарунків (`giftShapes.tsx`), назви трьома мовами (`world.json → friendGifts`), `FriendGifts.tsx` (розділ угорі планети, вікно з голосом, перевірка для дорослого, крок батьків: пошта, копія, Web Share, SMS, QR), `core/app/referral.ts`, `InviteBanner` на вході (Auth0 — форма реєстрації), сторінка відмови `/parent/mail?e=&s=`, адмінка «🎁 Запрошення».
- **Середовище:** `scripts/aws/api.env.example` (`MAIL_FROM`, `RESEND_INBOUND_SECRET`); залежність гри `qrcode-generator`.
- **Правове:** політика конфіденційності (uk/en/pl): рядок «Запрошення друзів», листування 24 місяці, Resend приймає копії листів на hello@.

## Відхилення від документа
- Колір подарунків — від стилю планети, а не від теми (рішення власника: «світ як зараз»).
- «Встановлено на планеті» = повнокольоровий подарунок у рядку «Подарунки друзів» угорі екрана планети; на самій кулі (глобус) його ще немає.
- Тексти листа: імена в називному відмінку («🚀 Василько запрошує вас у Pulsar Kids — допоможіть відкрити «Вітрова арфа»!»), бо шаблон документа ламав відмінки; без QR-картинки в листі (пошта блокує вбудовані картинки) — кнопка-посилання.
- Зараховується лише новий акаунт, не той, хто запросив; «готово» — коли в нового акаунта є профіль дитини (перевіряється під час читання).
- `referrals.id` — `SERIAL`, планета — номер 1–8 (як у світі), а не рядок.
- Текст очікування без «його» (стать отримувача невідома): «Запрошення для «{ім'я}» уже в дорозі…».

## Перевірки
- `mvn test` ✅ (101: нові `aLetterToHelloIsKeptInItsConversationAndTheOwnerAnswersFromHello`, `aFriendsGiftOpensWhenTheInvitedFamilyMakesAChildsProfile`) · `npm test` ✅ (+ `game/tests/friendGifts.test.ts`) · `npm run build` ✅
- Браузер (локальний бекенд на Docker-базі, без продакшн-даних): розділ подарунків у трьох станах, вікно з голосом, перевірка 43 × 65, крок батьків, QR, відкриття готового подарунка з конфеті, адмінка «Запрошення», «Пошта», плашка неактивного запрошення на вході — працює; виправлено фон великого малюнка у вікні.

## Оновлена документація
- Тест-кейси: `platform/friend-gifts.md` (TC-GIFT-001…007, нові), `parents/mail.md` (TC-MAIL-008…010 нові, TC-MAIL-006 змінено)
- Архітектура: `referrals.md` (новий), `emails.md`, `README.md`, `modules.md`, `environment.md`; `app/CLAUDE.md`
- Future: `portal-paths.md` (новий), `README.md`

## `Docs/new/` — порожня

---

# 2026-11-20 (четверта партія): подарунки під планетою, переїзд на шляхи, без Vercel

- «Подарунки друзів» пересунуто під планету (прохання власника).
- **Переїзд адрес**: сайт `/`, портал дитини `/play/…`, кабінет `/parents/…`, файли гри `/app/…` на одному домені; старі `play.` і `parents.` — переадресація 301 (їхній `/api` ще відповідає). Код: `@pulsar/platform` (`PORTAL_PATHS`, `GAME_BASE`, `portalOfPath`, `publicUrls`), `game/src/core/app/portal.ts` (портал за шляхом, `basename`, `portalUrl`, `addressOf`, `appPath`, `gameFile`), Vite `base: '/app/'`, маніфести, окремий ключ сесії дитячого порталу (і передача гри дитині не стирає сесію батьків), бекенд `core/Portals` (листи, Stripe, «Відповісти»; відписка одним кліком — на `api.`), сайт (картинки з `/app/`), `scripts/aws/Caddyfile`, `scripts/auth0/login-page.liquid`, новий `scripts/auth0/app-urls.sh`, `scripts/stripe-setup.mjs` (домен `pulsarkids.com`).
- **Vercel видалено**: `vercel.json` ×3, `backend/Dockerfile.vercel`, `.dockerignore`, `@vercel/analytics`, `/_vercel/insights`, скрипти Vercel, `isPreviewHost`, `Env.onVercel` (тепер `onServer` — `INVOCATION_ID` systemd), тести `vercel.json`; політика конфіденційності — хостинг AWS (Швеція) замість Vercel, без Vercel Web Analytics.
- **Перевірки**: `npm test` ✅ · `npm run build` ✅ · `mvn test` ✅ (102) · Caddyfile — `caddy adapt` ✅ · наживо (Caddy в Docker + бекенд на локальній базі + Chrome, `pulsar.localhost`): маршрути й переадресації, кабінет `/parents/parent`, передача гри дитині (обидві сесії живі), `/play/world`, `/play/play/math/add`, адмінка `/parents/admin/referrals`, посилання сайту в гру.
- **Документи**: `Docs/architecture/portals.md` (новий), `referrals.md`, `emails.md`, `environment.md`, `README.md`; `app/CLAUDE.md`; `app/docs/*` (адреси); тест-кейси `platform/portals.md` (TC-PORTAL-001…004).
- **Власнику**: `./scripts/auth0/app-urls.sh` (Auth0), деплой `caddy site game api` разом, Stripe-домен — перед увімкненням оплати; усім треба буде увійти ще раз.
