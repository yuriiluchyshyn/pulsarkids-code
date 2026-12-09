# Вітрина: теми оформлення, промо-стрічка, офери й розклад акцій

Рішення власника 2026-11-26 (`docs/archive/2026-11-26/[PK] ARCH_Site_Themes_And_Offer_Manager_v1`). Бізнес-специфікація — `docs/specs/features/showcase-offers.feature`. Як завести нову акцію чи тему — скіл `.claude/skills/showcase-campaigns`.

## Навіщо

Власник вмикає сезонну акцію (Black Friday) з адмінки, без зміни коду, перезапуску й дублювання продуктів у Stripe:

- **тема оформлення** сайту й вікна планів: `classic` або `black_friday`;
- **промо-стрічка** «Знижки до N %» над шапкою кожної сторінки сайту й угорі вікна планів у кабінеті;
- **офер кожного періоду Family**: вимкнено / звичайна знижка на старт / акційна знижка на старт;
- **розклад**: акція сама вмикається у свій початок і вимикається у свій кінець за київським часом.

## Інваріант: ціни й купони — лише в Stripe

У нашій базі немає цін, валют, купонів і відсотків. Там лежить тільки вибір власника: один рядок `wk_settings` з ключем `showcase` (JSONB). Купон кожного офера названо в metadata продукту Family у Stripe:

| Ключ metadata | Значення (sandbox) | Коли діє |
|---|---|---|
| `intro_coupon_month` | `FIRST_MONTH_30` (−30 %, `repeating`, 1 міс.) | місяць як «звичайна» |
| `intro_coupon_year` | немає | рік як «звичайна» — без знижки на старт, економія ≈ 17 % |
| `promo_coupon_month` | `BF_MONTH_50` (−50 %, `repeating`, 1 міс.) | місяць як «Black Friday» (`promo`) |
| `promo_coupon_year` | `BF_YEAR_35` (−35 %, `once`) | рік як «Black Friday» (`promo`) |

Акційний купон, якого Stripe не має чинним, не застосовується: тоді діє звичайний (`Catalog.startCoupon`). Купон змінити не можна, тож інша знижка означає новий купон з новим id і новий id у metadata (`stripe-changes`).

## Хто що бачить: три вітрини

Рішення власника 2026-11-27. **Жорсткого правила «акцію бачать лише нові» немає**: у бази й у кожної акції три вітрини, кожна зі своїм шаблоном оформлення, стрічкою, відсотком і офером місяця та року. Власник сам вирішує в адмінці (`/admin/settings/plans`), що кому показувати, — і для оферів, які з'являться пізніше.

| Вітрина (`ShowcaseAudience`) | Кому | Де діє |
|---|---|---|
| `site` — «🌐 Головна сторінка» | відвідувач сайту | сайт, сторінка цін (`/api/site/plans`, `/api/site/visitor`, `/api/health`), статичний сайт (`ShowcaseBuilds`) |
| `newcomers` — «🌱 Без плану або «Базовий»» | акаунт без плану або на безплатному «Базовому» | вікно планів у кабінеті (`/api/billing/plans` і `/api/state` з сесією), оплата нової підписки (Checkout) |
| `members` — «⭐ З платним планом» | акаунт з будь-яким платним планом, і подарунок теж | вікно «Змінити план»; офер діє, **коли клієнт переходить на інший період** (`SubscriptionService.change` додає купон періоду до наявних знижок; «вимкнено» — перейти на цей період не можна) |

- **Аудиторію визначає сервер** із сесії (`SubscriptionService.audienceOf` → `ShowcaseAudience.of(access)`): `none` / `free` — нові, будь-що інше — з платним планом. Клієнт аудиторію не передає; відповідь з сесією — `Cache-Control: no-store`.
- **Гра нічого не вирішує сама**: показує тему, стрічку й знижки з відповіді API (`catalog.showcase`, `intro`). Лише на поточному періоді платного плану знижок не показано.
- **Офер періоду** — `off` (вимкнено), `plain` (без знижки, повна ціна), `standard` (звичайна, `intro_coupon_<period>`), `promo` (акційна, `promo_coupon_<period>`; немає в Stripe — діє звичайна).
- **За замовчуванням**: сайт і нові — Classic, без стрічки, обидва періоди «звичайна»; з платним планом — Classic, без стрічки, обидва «без знижки». Нова акція в адмінці починає зі звичайної вітрини — власник налаштовує кожну аудиторію.
- **Стара форма** (одна вітрина) читається як вітрина сайту й нових, а вітрина з платним планом — за замовчуванням.

## Як влаштовано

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

### Дані (`core/marketing/Showcase`)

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

### Що віддає API

| Адреса | Що з вітрини |
|---|---|
| `GET /api/billing/plans`, `GET /api/site/plans` | плани як їх пропонує вітрина (`Catalog.offered`): у вимкненого періоду немає цін (ні плану, ні доплати за дитину); `intro.<period>` має купон вибраного офера, `promo: true` для акційного; блок `showcase: { siteTheme, ticker, month, year }` |
| `GET /api/health`, `GET /api/state` (`features`) | `siteTheme`, `ticker: { enabled, discountPercent, autoDiscountPercent }` |
| `GET /api/site/visitor` | `showcase: { siteTheme, ticker }` |
| `GET/PUT /api/admin/showcase`, `POST /api/admin/showcase/end` | конфіг, що діє зараз (`active`), `now`, купони періодів зі Stripe (`offers`), каталог без фільтра (`catalog`) для прев'ю; `x-admin-key` |

Коли платний режим вимкнено або Stripe не налаштовано, клієнти отримують Classic і порожню стрічку.

### Відсоток стрічки

- `autoDiscountPercent` — найбільша знижка серед періодів у `promo` (`Catalog.promoPercent`, на клієнті те саме рахує `maxPromoDiscountPercent` з `@pulsar/plans`). Місяць дає відсоток свого купона (50). Рік дає економію порівняно з дванадцятьма звичайними місяцями після знижки першого року; береться регіон, де вона найбільша (46).
- `discountPercent` — число власника (1–99), якщо його вписано, інакше `autoDiscountPercent`.
- Стрічка видима, коли `ticker = true` і відсоток більший за 0.

### Економія року (бейдж)

`round((1 − round(рік × (1 − купон)) / (12 × місяць)) × 100)`. Мінорні одиниці заокруглено так, як їх заокруглює Stripe (`Catalog.yearSaving`, `yearBadge` у `@pulsar/plans`).

| Регіон | Рік із −35 % | 12 місяців | Бейдж |
|---|---|---|---|
| UA | 519,35 ₴ | 948 ₴ | −45 % |
| PL | 129,99 zł | 239,88 zł | −46 % |
| US / EU | $32.49 / 32,49 € | $59.88 / 59,88 € | −46 % |
| CA | CA$45.49 | CA$83.88 | −46 % |

Без акції бейдж показує звичайну економію року: −17 %, в Україні −16 %. Родина, що вже має Family, знижки на старт не отримує, тож її бейдж завжди звичайний.

### Оплата

`CheckoutController` бере офер періоду, що діє зараз (`Catalog.order(…, OfferChoice)`):

- вимкнений період відхиляється з `409 period_unavailable`;
- для `promo` у `discounts` сесії Checkout іде акційний купон, для `standard` — звичайний.

Stripe приймає одну знижку на сесію, тому промокод із посилання замінює і акційну знижку. Зміни чинної підписки (період, діти) і засновники вітрини не зачіпають.

### Сайт і вікно планів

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

### Статичний сайт

Ціни на сторінці цін вписуються під час збірки (для пошукових роботів). `site/service/ShowcaseBuilds` раз на хвилину (`asyncjobs/ShowcaseBuildsJob`) порівнює, що діє, з тим, що діяло минулого разу. Якщо щось змінилось (власник зберіг або акція почалась чи закінчилась), він замовляє перебудову сайту (`SiteBuild`, потрібні `SITE_BUILD_*`). Браузер відвідувача щоразу питає API, тож людина бачить зміну одразу.

### Адмінка

- «⚙ Налаштування → ⚙️ Основне → 🎨 Стиль сайту та пейволу» (`pages/admin/ShowcasePage.tsx`, `ShowcaseStyle`): тема, стрічка, відсоток із кнопкою «Авто (N%)», текст стрічки трьома мовами. Усе це для звичайної вітрини.
- «⚙ Налаштування → 🏷️ Вітрина та офери» (`ShowcasePage`):
  - офери звичайної вітрини: Basic заблоковано, місяць і рік — вимкнено / Стандарт / Black Friday, з купонами зі Stripe;
  - прев'ю цін і бейджів для UA, PL, US, CA;
  - **🗓 Розклад акцій**: назва, початок і кінець (Київ), стиль, офери й прев'ю кожної акції; кнопки «Завершити зараз» і «Видалити»;
  - «Зберегти зміни» — плаває внизу праворуч, доки є незбережене.

## Де в коді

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

## Перевірки

- `docs/specs/features/showcase-offers.feature`: `@api` і `@api @stripe` (`api/…/bdd/ShowcaseSteps.java`); `@ui` позначені `@wip` (причина — у шапці файлу).
- `api/…/core/ShowcaseTest.java`, `packages/plans/tests/showcase.test.ts`, `website/tests/site.test.ts` («the season (Black Friday)…»).
- Ручні кейси — `docs/test-cases/parents/showcase-offers.md`.

## Обмеження й що свідомо не зроблено

- **Одна акційна знижка на період.** Нова акція з іншими відсотками означає нові купони й нові значення `promo_coupon_*` у Stripe (скіл `showcase-campaigns`). Різні купони для різних акцій одночасно не підтримано.
- **Нова тема** (не Black Friday) — це код: значення `SiteTheme`, стилі й тексти стрічки. Як це зробити — у скілі.
- **Продакшн-Stripe:** купони й metadata переносить лише `scripts/stripe-promote.mjs` після «так» власника (`stripe-changes`).
- **Закреслена ціна в ЄС і Польщі (Omnibus, art. 6a):** при оголошенні знижки контрольною ціною має бути найнижча за останні 30 днів. Базові ціни змінено 25.11.2026, тож це має перевірити юрист.
- **Текст стрічки** не обіцяє «без реклами»: Базовий план теж без реклами. Стрічка каже «без ліміту 15 хвилин на день».
