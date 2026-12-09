# Промокоди й партнерські посилання

**Промокод партнера — це промокод Stripe** (рішення власника 2026-11-24). Наша база кодів не має: ні таблиць кодів, ні лічильника використань, ні «довічного» подарунка. Код створюється в Stripe, і скільки разів його взято, рахує Stripe. Адмінка розділу «Промокоди» більше не має.

## Як створити код для партнера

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

## Посилання

`https://pulsarkids.com/parents/parent-login?promo=OLENA_FREE` — або той самий `?promo=` на дитячому порталі чи старому `/register` (`game/src/core/app/promo.ts` тримає код на пристрої, доки батьки не ввійдуть).

- **Сторінка входу** показує банер (`PromoBanner`, `GET /api/promo?code=…` → `{ code, valid, reward }`): «✨ Активовано партнерське запрошення …», «Промокод … закріпиться за вашим акаунтом» або «… уже неактивний — але зареєструватися можна, як завжди». Код не залежить від регістру.
- **Вхід** (`POST /api/auth/login`, поле `promo`) пише код на клієнта Stripe акаунта (metadata `signup_promo`, перший код). Код `lifetime_free` одразу дає Family: підписку на 0, яку погашає Stripe. Це відбувається незалежно від платного режиму: Family чекає на родину, коли оплату ввімкнуть.
- **Кабінет** → «Налаштування акаунта» → «Промокод» (`POST /api/promo { code }`) — те саме для вже створеного акаунта.
- **Оплата** сама підставляє партнерський код, якщо посилання не несе свого `?offer=`.
- Код, якого Stripe не має, або вичерпаний чи вимкнений, ніколи не заважає зареєструватися.

## Особисті коди з листів залучення

`PK-XXXXXX`, два на родину: −30 % на перший рік і −40 % на перший місяць Сімейного (дні 7 і 14). Роблять їх листи, сам сервер (`service/billing/perks/EngagementPerksService`) на тій стороні Stripe, якою йде оплата, і в live теж — виняток із правила «лише через `stripe-promote`» (власник, 2026-11-30). Купони `ENGAGEMENT_YEAR_30` (`once`) і `ENGAGEMENT_MONTH_40` (`repeating`, 1 міс.) переносяться звичайним шляхом; `ENGAGEMENT_YEAR_20` більше не береться. У коді: `customer` — лише ця родина, `max_redemptions = 1`, `expires_at` — кінець десятого дня, metadata `engagement_period = year | month`. Мітки `app` немає навмисно: `stripe-promote.mjs` такі коди не переносить.

- Кнопка листа: `/parent-login?plan=family&period=year|month&offer=PK-…` (механізм `?offer=`), код уже застосовано.
- «Маєте промокод?» на екрані оплати (`CheckoutStep`): `POST /api/billing/promo { code, period }`; код починає нову сесію оплати. Відмови: `promo_not_found`, `promo_expired`, `promo_other_account`, `promo_campaign`, `promo_year_only`, `promo_month_only` — ті самі перевірки сервер робить і в `POST /api/billing/checkout`.
- На сайті місячний Сімейний лишається зі своєю знижкою −30 % на перший місяць без коду; код із листа її замінює.

## Хто з чим прийшов

Адмінка → «Акаунти»: під адресою 🎫 партнерський код і 🎟️ код посилання (`signup_offer`). Обидва — metadata клієнта Stripe. У розгорнутому рядку — «Відкрити в Stripe». У самому Stripe: Coupons → купон → промокод → **Redemptions**.

## Як зупинити код

Stripe → промокод → **Archive / Deactivate**: нових використань більше не буде. Family, уже даний кодом, — це підписка; щоб забрати й її, скасуйте підписку клієнта в Stripe.

Тест-кейси: `docs/test-cases/parents/promo-codes.md`. Тести: `ApiTest.aCodeFreeForEverIsRedeemedAndCountedByStripeAndTheCodesAFamilyCameWithAreOnItsCustomer`, BDD `docs/specs/features/promo-codes.feature` (@api @stripe; @ui @stripe — e2e з `STRIPE_SANDBOX_KEY`).
