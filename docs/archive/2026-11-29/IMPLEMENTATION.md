# Імплементація 2026-11-29

## Документи і розкладання
- `[PK] SPEC_Four_Tier_Stripe_Paywall_And_Admin_Configurator_v1` — реалізовано частково
  - технічне: чотири плани, права, закриті ігри, лист, якість завдань (нове) → `docs/architecture/plans.md`
  - технічне: оплата, листи, вітрина (оновлення) → `billing.md`, `emails.md`, `showcase-themes-and-offers.md`, `code-guide/pricing-and-stripe.md`
  - продукт: плани й ціни → `docs/product/00-business-overview.md` §8.2
  - специфікації → `docs/specs/features/{four-plans,plans-configurator,locked-games,mistake-analytics}.feature`; `admin-gift.feature` прибрано
  - відкладено: години гри, автоскладність, ранній доступ, подарунок «2 місяці» → `docs/future/product/plan-features-later.md`; Family Pro → `docs/future/product/family-pro.md`

## Відхилення від документа (погоджено власником)
- Права планів — у нашій базі, не в metadata Stripe (ліміт 50 ключів / 500 символів).
- Продукти: `pulsar_free`, `pulsar_basic`, `pulsar_family`, `pulsar_max`; код плану `max`, не `vip`.
- На старті всі наявні ігри відкриті в усіх планах; закриває власник.
- Вікно дитини нейтральне, без «поклич маму» і без назв планів.
- de/es, `feature-delivery`, `stripe-sync-games.mjs` — не робили.

## Погоджено пізніше того ж дня
- Вечірній лист і тижневий звіт — шаблони Resend; звіт надсилає Resend за розкладом.
- Базовий → Сімейний без пробного, залишок на баланс; платник → Безкоштовний наприкінці періоду; в адмінці два плани; стара ціна переходить на нову.

## Відхилення, які ще не погоджено
- немає

## Перевірки
- `mvn test` ✅ (BDD 66 сценаріїв / 909 кроків, з пісочницею) · `npm test` ✅ · `npm run build` ✅ · `check:content` ✅ (349 453)
- Браузерні: 12 ✅, 9 пропущено — у `first-child-wizard.feature` немає кроків (було до цієї роботи; через це `npm run e2e` сам не стартує)
- Міграція в пісочниці: 7 випадків, суми й дати ті самі; повторний запуск нічого не робить

## Не зроблено
- live-Stripe, деплой, коміт, лист батькам.
- Кроки Cucumber/Playwright для сценаріїв `@wip` нових специфікацій.
