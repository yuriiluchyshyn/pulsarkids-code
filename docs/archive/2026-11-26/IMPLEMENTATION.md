# Імплементація 2026-11-26

## Документи і розкладання
- `[PK] ARCH_Site_Themes_And_Offer_Manager_v1`: реалізовано (з погодженими змінами нижче).
  - Технічне «теми вітрини, офери, розклад акцій» (нове) → `docs/architecture/showcase-themes-and-offers.md` і рядок у `docs/architecture/README.md`.
  - Технічне «оплата: купони Black Friday, офер у Checkout» (оновлення) → `docs/architecture/api-code-implementation/billing.md` («Акції: Black Friday», таблиця metadata).
  - Бізнес-вимоги → `docs/specs/features/showcase-offers.feature` (погоджено власником до коду).
  - Продукт «економіка знижок Black Friday» (з дозволу власника) → `docs/product/00-business-overview.md` §8.3а.
  - Скіл (на прохання власника) → `.claude/skills/showcase-campaigns/SKILL.md`: акція з наявними купонами, новий офер, нова тема.
  - Тест-кейси → `docs/test-cases/parents/showcase-offers.md`.

## Що зроблено
- **Stripe (sandbox):**
  - купони `BF_MONTH_50` (−50 %, repeating 1 міс.) і `BF_YEAR_35` (−35 %, once);
  - metadata Family `promo_coupon_month`, `promo_coupon_year` (`scripts/stripe-setup.mjs`, запущено);
  - сід тепер додає відсутні ключі купонів у наявний продукт.
- **API:**
  - енуми `model/SiteTheme`, `model/OfferChoice`;
  - `core/Showcase` (база + акції, перетини, `activeAt`);
  - `core/Catalog` (`promo_coupon_*`, `offered`, `promoPercent`, `yearSaving`, `offersView`, `order(…, OfferChoice)`);
  - `service/ShowcaseService` (`wk_settings.showcase`, годинник), `service/BillingService` (`plansFor` з вітриною, `showcase`);
  - `web/AdminShowcaseController` (`GET/PUT /api/admin/showcase`, `POST /end`);
  - `CheckoutController` (`409 period_unavailable`);
  - `siteTheme` і `ticker` у `/api/health`, `/api/state`, `/api/site/visitor`;
  - `site/service/ShowcaseBuilds` (перебудова сайту, коли змінилось, що діє);
  - нові відмови в `ApiError` і трьох `messages_*.properties`.
- **`@pulsar/plans`:** `periodsOf`, `offeredView`, `yearBadge`, `maxPromoDiscountPercent`, `offeredCatalog`, `tickerPercent`, `afterCoupon`, типи вітрини.
- **Гра:**
  - стрічка у вікні планів (`PromoTicker`);
  - бейджі −50 % / −46 %, перший рік зі знижкою, без перемикача з одним періодом (`PlanCards`, `Paywall`, `ChangePlanDialog`);
  - вигляд Black Friday (`Paywall.module.css`);
  - адмінка: «🎨 Стиль сайту та пейволу» в «⚙️ Основне» і вкладка «🏷️ Вітрина та офери» з прев'ю цін і розкладом акцій (`pages/admin/ShowcasePage.tsx`);
  - тексти трьома мовами (`billing.ticker.*`, `billing.paywall.introYear*`).
- **Сайт:**
  - стрічка над шапкою на всіх сторінках (`src/scripts/ticker.ts`, `styles/ticker.css`, чотири шаблони);
  - `data-theme="black-friday"`;
  - сторінка цін з акційними бейджами й без перемикача з одним періодом (`src/plans.ts`);
  - тексти трьома мовами.

## Відхилення від документа (погоджено власником)
- Таблиця `wk_showcase_config` не потрібна: вибір лежить одним рядком `wk_settings` (ключ `showcase`, JSONB).
- Замість п'яти чекбоксів для кожного періоду вибір «вимкнено / стандарт / Black Friday»: Stripe приймає одну знижку на сесію.
- Basic вимкнути не можна (`basic_required`).
- Id купонів записано в metadata продукту Family у Stripe (`promo_coupon_*`), а не в коді.
- **Додано на прохання власника:** розклад акцій (назва, початок і кінець за київським часом, тема, стрічка, офери). Акція вмикається й вимикається сама, її можна завершити достроково.
- Бейдж року в Україні −45 %, а не −46 %: Stripe спише 519,35 ₴.
- Текст стрічки каже «без ліміту 15 хвилин на день» і не обіцяє «без реклами», бо Basic теж без реклами.
- Стрічка й тема поширюються також через `/api/site/visitor`: так сайт отримує їх тим самим запитом, що й платний режим.

## Перевірки
- `npm run build` ✅, `npm test` ✅ (сайт 35, гра 170, `@pulsar/plans` 8 і решта).
- `(cd api && mvn test)` ✅: 199 тестів, серед них `ShowcaseTest` і усі `@api` / `@api @stripe` сценарії `showcase-offers.feature` проти пісочниці Stripe.
  - ArchUnit: сховище циклів перезаписано (`refreeze`), бо нових шляхів циклів немає (`testing.md`).
- `npm run e2e -w @pulsar/game` ❌ — не через цю зміну. Бракує кроків `@ui` у `first-child-wizard.feature` (31 крок). Сценарії `@ui` вітрини позначено `@wip`, причина — у шапці `.feature`.

## Оновлена документація
- Тест-кейси: `docs/test-cases/parents/showcase-offers.md` (нові TC-SHOW-001…008).
- Специфікації: `docs/specs/features/showcase-offers.feature`, рядок у `docs/specs/README.md`.
- Архітектура: `docs/architecture/showcase-themes-and-offers.md` (нове), `docs/architecture/README.md`, `docs/architecture/api-code-implementation/billing.md`.
- Продукт: `docs/product/00-business-overview.md` §8.3а.
- Скіли: `.claude/skills/showcase-campaigns` (нове; ярлики в `WonderKids/.claude/skills` і `.kiro/skills`), `WonderKids/.claude/skills/README.md`, `CLAUDE.md`.

## Що лишилось власнику
- Продакшн-Stripe: `node scripts/stripe-promote.mjs` (сухий прогін) → переглянути план → `--apply`. Без цього в продакшні немає `BF_*` і `promo_coupon_*`, і акційний офер там діятиме як стандарт.
- Деплой (API, гра, сайт).
- Запланувати акцію в адмінці: «⚙ Налаштування → 🏷️ Вітрина та офери → 🗓 Розклад акцій».
- Юрист: закреслена ціна в ЄС і PL (Omnibus, найнижча за 30 днів).
