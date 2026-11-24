# Промокоди й партнерські посилання

Область: parents
Код: `api/…/promo/web/PromoController.java`, `api/…/service/SubscriptionService.java` (`signedIn`, `takeCode`, `codeView`, `freeSubscription`), `game/src/core/app/promo.ts`, `game/src/pages/auth/PromoBanner.tsx`, `game/src/components/parent/AccountSettingsModal.tsx`
Опис: `docs/architecture/promo-codes.md`, `docs/architecture/api-code-implementation/billing.md`

Промокод партнера — промокод Stripe. Кейси проходять на пісочниці Stripe (🧪 тестовий режим).

## TC-PROMO-001 — власник створює код у Stripe

- **Пріоритет:** P1
- **Тип:** manual
- **Передумови:** пісочниця Stripe
- **Кроки:**
  1. Stripe → Coupons → `FREE_100_FOREVER` → **+ Add promotion code**: код `OLENA_FREE`, ліміт 1, metadata `app = pulsar-kids`, `partner = Олена`.
  2. Відкрити `https://pulsarkids.com/parents/parent-login?promo=olena_free`.
- **Очікування:**
  - Крок 2: банер «✨ Активовано партнерське запрошення OLENA_FREE — …безкоштовно назавжди!» (регістр літер не важить).
- **Автоматизація:** `docs/specs/features/promo-codes.feature` (@api @stripe, @ui @stripe)

## TC-PROMO-002 — реєстрація за посиланням партнера дає Family безкоштовно назавжди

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

## TC-PROMO-003 — неактивний чи використаний код не заважає зареєструватися

- **Пріоритет:** P1
- **Тип:** manual
- **Кроки:**
  1. Відкрити посилання з кодом, вичерпаним у TC-PROMO-002 (або вимкненим у Stripe).
  2. Зареєструватися.
- **Очікування:**
  - Крок 1: «Промокод … уже неактивний — але зареєструватися можна, як завжди.»
  - Крок 2: акаунт створено, плану немає.
- **Автоматизація:** `promo-codes.feature` (@api @stripe «Одноразовий код отримує лише перша родина»; @ui «Посилання з неактивним кодом…»)

## TC-PROMO-004 — код, введений у кабінеті

- **Пріоритет:** P2
- **Тип:** manual
- **Передумови:** поле «Промокод» у налаштуваннях акаунта зараз приховано (власник, 2026-11-21) — кейс для дня, коли його повернуть; сервер (`POST /api/promo`) уже працює зі Stripe.
- **Кроки:**
  1. Кабінет → «Налаштування акаунта» → «Промокод» → ввести новий код `FREE_100_FOREVER` з лімітом 1.
- **Очікування:**
  - «✨ Готово! Ваш акаунт тепер безкоштовний назавжди.»; план Family у подарунок. Для знижкового коду — «✅ Промокод застосовано.», і знижку дає оплата.

## TC-PROMO-005 — хто з яким кодом прийшов

- **Пріоритет:** P2
- **Тип:** manual
- **Кроки:**
  1. Створити в Stripe знижковий код `MARIA_KIDS` (−20 %) з `app = pulsar-kids`.
  2. Зареєструватися за `…/parent-login?promo=MARIA_KIDS`.
  3. Адмінка → «Акаунти» → цей акаунт.
- **Очікування:**
  - Крок 3: під адресою «🎫 MARIA_KIDS»; у розгорнутому рядку «Промокод: MARIA_KIDS» і кнопка «Відкрити в Stripe» (клієнт з metadata `signup_promo`).
  - Оплата Family для цього акаунта сама застосовує −20 %.

## Історія змін

| Дата | Кейси | Що | Джерело |
|---|---|---|---|
| 2026-11-24 | TC-PROMO-001…005 | коди — промокоди Stripe; власних кодів, «довічного» подарунка й сторінки «Промокоди» в адмінці більше немає; TC-PROMO-006 (🎁) прибрано | рішення власника 2026-11-24 |
| 2026-11-21 | TC-PROMO-004 | поле промокоду в налаштуваннях акаунта приховано | запит власника 2026-11-21 |
| 2026-11-20 | TC-PROMO-001…006 | створено | `docs/archive/2026-11-20/ui_pulsar_kids_v2_0.md` ч. 3 |
