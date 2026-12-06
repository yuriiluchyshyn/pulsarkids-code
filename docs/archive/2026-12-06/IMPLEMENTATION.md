# Імплементація 2026-12-06

## Документи і розкладання
- `[PK] SPEC_Demo_Started_Email_Upgrade_v1.md` — реалізовано (крім розгортання й синхронізації з Resend)
  - технічне «демо-тиждень: права Базового 7 днів, далі Безкоштовний» (оновлення) → `docs/architecture/demo-access.md`, рядки в `docs/architecture/plans.md`, `docs/architecture/code-guide/accounts.md`
  - технічне «лист `demo-started`» (оновлення) → `docs/architecture/emails.md`, `docs/architecture/demo-access.md`
  - специфікація → `docs/specs/features/email-demo-access.feature` (правило «Демо — це Безкоштовний план» замінено; нові `@api` і `@ui @wip` сценарії)
  - тест-кейси → `docs/test-cases/site/email-demo.md` (змінено TC-DEMO-006, нові TC-DEMO-012, TC-DEMO-013)

## Що зроблено
- Права: `SubscriptionService.allowanceOf` — непідтверджений акаунт на Безкоштовному перші `Defaults.DEMO_FULL_GAMES_DAYS` = 7 днів від `created_at` отримує `planRights.of(BASIC)`; `Allowance.demoFullGamesUntil`; `AccountService.getState` віддає `demoFullGamesUntil` (`Fields.DEMO_FULL_GAMES_UNTIL`), поки тиждень триває і платний режим увімкнено.
- Друга кнопка листа: `MailLinks.demoFamily` (`/api/demo/resume?token=…&next=family`), `DemoResumeController` + `DemoService.resume(token, next)` додає `plan=family&period=year` до кабінету демо або до входу підтвердженого акаунта.
- Лист: `DemoLetter` (змінні `EMAIL`, `CABINET_URL`, `UPGRADE_URL`), тема й текстова версія в `messages{,_uk,_pl}.properties`; `scripts/service-templates.mjs` (нова структура), `scripts/mail-layout.mjs` (`gallery(items, url)`), `templates.json`, `mocks/demo-started.json`, згенеровані `demo-started.{uk,en,pl}.html`.
- Гра: `DemoModeBadge` (демо-тиждень з лічильником днів / базові ігри + «Відкрити всі ігри» / старий текст при вимкненому платному режимі), `useGameStore.demoFullGamesUntil`, `ParentDashboard`, `core/app/closedGames.ts` + `PaywallGate` (`?openPaywall=1` без ігор відкриває плани), локалі uk/en/pl (`demo.week`, `demo.basic`, `demo.openAll`).
- Тести: `DemoSteps` — кроки нових сценаріїв.

## Відхилення від документа
- Шляхи скриптів: генератори листів лежать у `scripts/`, не в `pulsar-kids-mail-templates/resend/scripts/`; синхронізація з Resend — `scripts/resend-templates.mjs` (пункт деплою «Шаблони листів»), не `resend-sync.mjs`. У Resend нічого не переносилось — лише разом із деплоєм.
- `demoFullGamesUntil` віддається в `GET /api/state` (там, де `confirmed`), не в `/api/billing/me`.
- Тему листа змінено на «Демо Pulsar Kids відкрито — усі ігри на 7 днів» (у документі тема не згадана), щоб вона відповідала новому заголовку.
- Пробні дні «Сімейного» в листі — змінні `TRIAL_BADGE` і `UPGRADE_BUTTON` зі Stripe (`EngagementPerks.facts().trialDays()`), а не текст «7 днів» у шаблоні (рішення власника 2026-12-06); без пробного періоду — «Без реклами» / «Обрати «Сімейний»». Новий `@api` «Без пробного періоду «Сімейного» лист не обіцяє безкоштовних днів».
- Бейдж після 7 днів показує «Демо-режим: відкрито базові ігри» лише коли план справді закриває ігри; з вимкненим платним режимом лишається старий текст.

## Перевірки
- `mvn test -Dtest=BddTest` для `email-demo-access.feature` ✅ (усі `@api`, разом із `@stripe` у пісочниці)
- `node --test scripts/resend-templates.test.mjs` ✅ · `game/tests/mail-preview.test.ts` ✅ · `npm test` ✅ · `tsc -b` (гра) ✅
- повний `mvn test` ✅ (572 тести, 0 падінь; пропущені — `@ui`/`@wip`) · ArchUnit ✅ · MessagesTest ✅

## Оновлена документація
- Тест-кейси: `docs/test-cases/site/email-demo.md` (TC-DEMO-006 змінено; нові TC-DEMO-012, TC-DEMO-013)
- Архітектура: `docs/architecture/demo-access.md`, `emails.md`, `plans.md`, `code-guide/accounts.md`
- Специфікація: `docs/specs/features/email-demo-access.feature`
