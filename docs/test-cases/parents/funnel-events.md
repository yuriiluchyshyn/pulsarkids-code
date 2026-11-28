# Події воронки продажів у GA4 і Meta

Область: parents
Код: `game/src/core/app/analytics/apiRelay.ts`, `game/src/core/app/attribution.ts`, `game/src/core/account/auth/useAuthStore.ts`, `game/src/components/parent/ChildManager.tsx`, `game/src/components/game/{useGameSession,useScreenTime}.ts`, `game/src/core/account/billing/usePlan.ts`, `game/src/components/paywall/{Paywall,CheckoutStep}.tsx`, `api/…/web/StripeWebhookController.java`, `api/…/core/{Analytics,MetaConversions}.java`
Специфікація: `docs/specs/features/funnel-events.feature`
Опис: `docs/architecture/website-code-implementation/analytics.md`

Автоматично (Playwright-BDD, `game/e2e/steps/funnel.steps.ts`): `sign_up` і джерело сесії (`campaign_details`). Решта — тут, вручну.

Як дивитися події гри: локально — консоль браузера (`consoleTracker`, кожна подія); на продакшні — GA4 → Звіти → «У реальному часі» → «Кількість подій за назвою». Гра шле події лише після першого дотику чи клавіші.

## TC-FUN-001 — дитина додана: child_created

- **Пріоритет:** P2
- **Тип:** manual
- **Передумови:** новий акаунт батьків
- **Кроки:** у майстрі першої дитини заповнити ім'я, нікнейм, PIN → «Створити».
- **Очікування:** подія `child_created` з `children` = 1; для другої дитини — 2. Ні імені, ні нікнейма в параметрах.

## TC-FUN-002 — перше завдання дитини: first_task

- **Пріоритет:** P2
- **Тип:** manual
- **Передумови:** нова дитина, ще без жодного виконаного завдання
- **Кроки:** відкрити гру «Додавання», правильно відповісти на перше завдання, потім на друге.
- **Очікування:** після першого — `first_task` з `game` = `math:add`; після другого — нічого нового.

## TC-FUN-003 — денна межа: daily_limit_reached

- **Пріоритет:** P2
- **Тип:** manual
- **Передумови:** платний режим увімкнено; родина на Базовому (15 хв на день); дитина майже вичерпала день (або в адмінці поставити малу межу)
- **Кроки:** грати, доки не з'явиться «Час відпочити»; відкрити гру ще раз того ж дня.
- **Очікування:** одна подія `daily_limit_reached` з `plan` = `basic`; того ж дня на цьому пристрої — більше жодної. Межа сеансу (не дня) подію не дає.

## TC-FUN-004 — вибір плану: paywall_view, plan_choose, begin_checkout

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

## TC-FUN-005 — тріал і кінець Family з сервера (лише бойовий Stripe)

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
