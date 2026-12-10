# Імплементація 2026-12-10

## Документи і розкладання
- `[PK] SPEC_Child_Onboarding_Wizard_And_Activation_Emails_v1 (2).md` + `image.png` (дизайн) — реалізовано повністю, двома хвилями (майстер і діп-лінки → листи)
  - технічне «майстер профілю дитини» (оновлення) → `docs/specs/features/first-child-wizard.feature`, `docs/architecture/code-guide/pricing-and-stripe.md` (абзац «The child's wizard»)
  - технічне «діп-лінки листів» (нове) → той самий `.feature`, той самий абзац
  - технічне «листи активації» (нове) → `docs/specs/features/activation-letters.feature`, `docs/architecture/emails.md` («Листи активації»)

## Що зроблено
- Майстер — `game/src/components/parent/wizard/` (`ChildWizard.tsx`, `WizardParts.tsx` — прогрес-бар із кометою, стрічки років/місяців, PIN-клітинки, `useVisibleScreen`; `StarBurst.tsx`; `useNewChild.ts` — чернетка, перевірка ніка, збереження). Ним створюється кожна дитина (`ChildManager.tsx` більше не має своєї форми). `FirstChildWizard.tsx` лише вирішує, коли він відкривається сам.
- Іконки — `pulsar-kids-ui/src/icons/icons.ts` (`NEXT_ARROW` — стрілка «далі» з зірочкою, `CHECK_MARK` — галочка жовтої кнопки сайту), `game/src/components/ui/NextIcon.tsx`.
- Діп-лінки — `game/src/core/app/childWizardLinks.ts`, `adoptChildLink` у `useAuthStore.ts`, `main.tsx`, `HubOrFirstGame` у `App.tsx`, нікнейм у `ChildLoginPage.tsx`.
- Стартова гра — `game/src/core/child/starterGame.ts` (за віком: 4–5 «Тіньове лото», 6–7 «Більше, менше, дорівнює», 8+ «Вгадай прапор»; закрита в плані чи прихована — наступна зі списку), `firstGame.ts` (гра з сайту має перевагу).
- Тексти uk/en/pl — `game/src/locales/app/*/parent.json` (`parent.wizard.*`).
- Листи — `api/…/mail/core/Activation.java`, `mail/service/letters/ActivationLetters.java`, `asyncjobs/MailJobs.activation` (щохвилини), `MailKind`/`MailSwitch`/`MailTemplate`/`MailScenario`/`MailText`, `EventLetters`, `MailLinks.noChild/firstGame`, `Portals.play`, запити `ParentRepository.findByCreatedAtAfterOrConfirmedAtAfter`, `ChildRepository.parentsWithChildSince`; тексти `messages/mail*.properties`; шаблони `scripts/service-templates.mjs` → `pulsar-kids-mail-templates/email-templates/{uk,en,pl}/NO_CHILD_REMINDER-add-a-child.html`, `CHILD_NO_FIRST_GAME-start-playing.html`, `templates.json`, `mocks/`, `brevo/`; адмінка `mailKinds.ts`, `mailScenarios.ts`, `MailKind` у `client.ts`.

- Аналітика GA4 — події `child_wizard_open` / `child_wizard_step` / `child_wizard_later` / `first_game_launch` (гра) і `activation_email_sent` (API); `packages/analytics/src/events.ts` + `AnalyticsEvent`/`AnalyticsParam` Java, вимір `step` і ключові події в `scripts/ga-setup.mjs`; опис — `docs/architecture/code-guide/analytics.md`.

## Відхилення від документа (погоджено власником 2026-12-10)
- Замість трьох крапок — тонкий прогрес-бар із трьох частин із «кометою», «←» і «1 / 3»; кроки перегортаються вбік.
- Вік — стрічка років і стрічка місяців (дата лишається місяць+рік, як на сервері), над ними вік «· 7 р.».
- Кнопки «Пропустити» немає — лише «Налаштувати пізніше».
- «Почати першу гру зараз» — у тій самій вкладці, з вибухом зірок; жовта кнопка з галочкою сайту; стрілки «→» — намальовані в стилі сайту.
- Перший вхід, як і раніше, нічого не відкриває сам (рішення 2026-11-24): майстер — з «Додати дитину», після вибору плану, з другого входу або за посиланням листа.
- Заголовки з іменем без відмінків: «Марія: вік і герой», «Готово! Профіль створено»; у листі №2 — «Марія: профіль готовий!» (замість «для Марії»).
- Посилання листа №2 несе ще й `nick` — щоб на іншому пристрої вхід дитини був із вписаним нікнеймом без запиту до сервера.
- Лист, запізнілий більш ніж на два дні, не йде (інакше в день запуску лист №1 отримали б усі старі акаунти без дитини). Демо без підтвердження листів не отримує.
- Кроки `@api` для `activation-letters.feature` ще не написані (`@wip`); правила покриває JUnit `ActivationRulesTest`.

## Перевірки
- `npm run build` (game) ✅ · `node --test tests/*.test.ts` (game, 199) ✅ · `scripts/brevo-templates.test.mjs` ✅ · `mail-preview`/`mail-timeline` ✅
- `mvn test` — див. нижче
- Візуально в браузері (локальний перегляд без входу): кроки 1–3, «Готово», вибух зірок, шторка на 390 px ✅. Клавіатура телефону — лише на справжньому пристрої (TC-CABINET-018).

## Оновлена документація
- Специфікації: `docs/specs/features/first-child-wizard.feature` (переписано), `docs/specs/features/activation-letters.feature` (нове), `docs/specs/README.md`
- Тест-кейси: `docs/test-cases/parents/cabinet.md` (TC-CABINET-018), `docs/test-cases/parents/mail.md` (TC-MAIL-011)
- Архітектура: `docs/architecture/emails.md`, `docs/architecture/code-guide/pricing-and-stripe.md`

## Що лишилось власнику
- Деплой: гра + API + «Шаблони листів» (нові шаблони в Brevo).
- GA4: `GA_PROPERTY_ID=559878564 node scripts/ga-setup.mjs` — вимір «Wizard step» і ключові події `child_created`, `first_game_launch`.
