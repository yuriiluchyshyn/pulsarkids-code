# Плани й що вони відкривають

Чотири плани: **Безкоштовний** (`free`), **Базовий** (`basic`), **Сімейний** (`family`), **Максимальний** (`max`). Специфікації: `docs/specs/features/four-plans.feature`, `plans-configurator.feature`, `locked-games.feature`, `mistake-analytics.feature`. Оплата — [`billing.md`](api-code-implementation/billing.md).

## Що де живе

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

## Права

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

## Адмінка

`/admin/settings/plans` (`PlansPage`, `plansDraft.ts`; API `/api/admin/plans-config`): видимість і вітрина, фічі, ігри. Зберігається лише те, що змінилося. «Акаунти» → «Змінити план»: Безкоштовний або Максимальний; родину, що платить, — лише з підтвердженням, що її попереджено (`paid_subscription_requires_notice`).

## Безкоштовні місяці від власника

«Акаунти» → акаунт → «Подарувати безкоштовно» — 1 або 2 місяці плану, який родина має (`docs/specs/features/admin-gift.feature`, `OwnerBillingService.giveMonths`, `PUT /api/admin/users { giftMonths }`). Лише Базовий і Сімейний, що платитимуть далі: 409 `gift_no_plan`, `gift_plan_ends`, `gift_not_paid`, `gift_already`.

- **У Stripe** переноситься `trial_end` тієї самої підписки: кінець оплаченого (чи пробного) часу + N календарних місяців, `proration_behavior: none`. У metadata — `gift_free_months` і `gift_free_from` (кінець того, що родина має сама). Подарунок діє, поки підписка `trialing` (`GiftSource.FREE_MONTHS`, `plan.giftUntil`). Купонів, нових цін і даних у базі немає. Лист Stripe про кінець пробного періоду прийде й тут.
- **Батькам** це «Безкоштовно до …» і наступна оплата, без слів «пробний період» і «подарунок».
- **Базовий → Сімейний** під час подарунка: для Stripe це пробний період без залишку, тож невикористане з оплачених рахунків кладе на баланс `cancelGifted`; подаровані місяці згорають.
- **Відмова за 14 днів** рахує повернення до `gift_free_from`; **скасування** — план діє до кінця подарунка; **нова дитина** до кінця подарунка безкоштовна.
- Стара позначка `gift_months` («Безкоштовно 2 місяці», прибрано 2026-11-29) — інше: лише для підписок, даних раніше.

## Зміна платного плану

Базовий → Сімейний: нова оплата без пробного періоду; Базовий закінчується одразу, залишок Stripe кладе на баланс клієнта й знімає з наступного рахунку (`cancelToBalance` закриває рахунок залишку одразу). Сімейний → Базовий: лише коли Сімейний закінчиться.

## Вікно планів саме

`docs/specs/features/plan-offer.feature`. З другого входу (`logins` ≥ 2), раз на вхід, на Безкоштовному (і поки його підписки ще немає, `none`) й Базовому (`core/account/billing/planOffer.ts`, `PaywallGate remind` у кабінеті). Галочка «Більше не показувати ці пропозиції» — `wk_parents.plan_offer_off`, `PUT /api/state/prefs { planOfferOff }`. Посилання, лист чи оплата, що відкрили вікно, скасовують нагадування цього входу; майстер першої дитини чекає, поки вікно закриють.

## Числа ігор на картці

`core/plans/PlanGames` → `games: { <мова>: { open, all, topics } }` кожного плану в `GET /api/billing/plans` і `/api/site/plans`: ігри мови без схованих і ще не відкритих (`Availability`), з них відкриті в плані. У рядках Stripe: `{open_games}` («33 гри з 42» або «Усі 42 гри»), `{games}`, `{topics}`. Кілька рядків в одному ключі metadata розділяє `|` (у продукту Stripe не більше 50 ключів); рядок із `{keep}` видно на картці кожного плану («Якісна озвучка»). **Рядок про право** починається з мітки `{if_time}`, `{if_minutes}`, `{if_goals}`, `{if_progress}`, `{if_themes}` чи `{if_level}` і видно його лише поки план має це право в адмінці (`core/plans/PlanLines`); `{kids}` і `{minutes}` — числа плану звідти ж. Тобто права й числа редагуються в адмінці (наша база), а картка на сайті й у кабінеті йде за ними сама; слова лишаються в Stripe. Зміна планів в адмінці чи каталогу Stripe замовляє нову збірку сайту (`ShowcaseBuilds`). Лист «Вітаємо з планом» (`PlanWelcomeLetter`) каже ті самі рядки так само: `PlanLines.said` прибирає мітки й рядки прав, яких план не має, ставить числа плану (слова — `mail.plan_welcome.kids|minutes|games|topics|gamesSome|gamesAll` у `messages/mail*.properties`), знімає `{keep}`, а рядок із незаповненим місцем `{…}` не показує зовсім — лист ніколи не показує мітку.

## Закрита гра

Уся картка трохи розмита, але читається, замок чіткий; такі ігри стоять останніми (`HubPage`); дотик будь-де по картці відкриває `ClosedGameModal` — без планів, цін і прохань (правило `NO_PAYWALL_IN_CHILD_MODE` у скілі `game-implementation`). Рядок для батьків не озвучується (`data-no-read`). Сервер не починає сеанс такої гри (`POST /api/v1/session/start` із `gameId` → 403 `game_closed`).

Торкання рахує `POST /api/child/locked-game` (`wk_blurred_game_interest`). Увечері 19:00–20:00 за часом батьків іде один лист на акаунт (`mail/service/letters/LockedGamesLetter`, правила — `core/plans/LockedGames`): ігри з 3+ торканнями, повтор не частіше ніж раз на 3 дні. Вимикач — «Розсилка» й відписка в листі. Посилання `?openPaywall=1&games=…` відкриває вікно планів (`core/app/closedGames.ts`).

## Якість завдань

`useToldFacts` так само шле номери розказаних фактів (`POST /api/child/facts`, [`emails.md`](emails.md)). `useTaskQuality` шле підсумок гри під час виходу з неї (`POST /api/child/quality` → `wk_task_quality`, тиждень за часом батьків). Кабінет: `TaskQuality`, останні 8 тижнів.

## Нова гра

Картка може мати `defaultPlans`; без нього гра відкрита в basic, family, max. Уже наявну в `games.json` гру скрипт не змінює; вибір власника завжди головніший.

## Перехід на чотири плани

`scripts/stripe-four-plans.mjs`: `prepare` (лише пісочниця) і `migrate` (пісочниця; `--live` — після «так» власника на сухий прогін). Порядок для продакшну:

1. деплой коду;
2. `stripe-promote.mjs --without pulsar_basic` (сухий прогін → «так» → `--apply`);
3. `stripe-four-plans.mjs migrate --live` (сухий прогін → «так» → `--apply`);
4. `stripe-promote.mjs` (без прапорця): `pulsar_basic` стає платним; скрипт відмовить, якщо на ціні 0 ще є підписки;
5. архівувати `pulsar_family_pro`, коли на ньому не лишилося підписок.

Родина зі старою ціною переходить на ціну плану з наступної оплати (у сухому прогоні — `PRICE CHANGES`); родина з іншою валютою зупиняє скрипт. Поки `pulsar_family_pro` активний, такі підписки читаються як family чи max.
