---
name: mail-templates
description: Як у Pulsar Kids створити чи змінити шаблон листа в Brevo (раніше Resend) — HTML трьома мовами в стилі сайту, змінні, тексти в messages/mail*.properties, приклади даних для перегляду в адмінці («Пошта» → «Шаблони»), тести й перенесення в Resend. Використовувати, коли просять «новий лист», «новий шаблон листа», «змінити вигляд листа», «додати змінну в лист», «приклад даних для шаблону», «чому шаблон в адмінці без даних», або перед будь-якою зміною pulsar-kids-mail-templates/email-templates/.
---

# Шаблон листа: від ідеї до Brevo і перегляду в адмінці

З 2026-12-07 листи шле Brevo (`docs/architecture/emails.md`, «З 2026-12-07 усю пошту шле Brevo»); тека джерела — `pulsar-kids-mail-templates/email-templates/` (до 2026-12-08 — `resend/`): `uk/`, `en/`, `pl/` — джерела кожною мовою, `templates.json`, `mocks/`, а **`brevo/` — автогенерована** (`node scripts/brevo-templates.mjs --build`; кожен лист рівно таким, яким іде в Brevo, — руками не правити); синтаксис джерела `{{{X}}}`. **У Brevo один шаблон на лист, три мови всередині** (`scripts/brevo-templates.mjs`): лист сервера (`WITHDRAWAL-receipt`, `LOCKED_GAMES-evening`, `INACTIVE-account-deletion`, `NOTICE-terms-change`, `OWNER_ANSWER-reply`, `SITE_LETTER-to-owner`) обирає мову за `params.LANG`, а `{{{X}}}` стає `{{ params.X | safe }}`; лист сценарію Brevo (`DEMO-started`, `WEEKLY_REPORT-digest`, `PLAN_WELCOME-new-plan`, `ENGAGEMENT-day-…`) читає все з атрибутів контакту (`DEMO_X`, `WEEK_X`, `PLAN_X`, `E<день>_X`; їх пише `mail/service/brevo/BrevoLetters` чи `EngagementService.forBrevo`), мову — з `contact.MAIL_LANG`.

Шляхи — від `pulsar-kids/`. Як усе влаштовано — `docs/architecture/mail-templates.md`; черга, відписка, домен — `docs/architecture/emails.md`. Лист, який уміє надіслати сервіс, яким ми користуємося (оплата — Stripe, вхід — Auth0), шаблоном у нас не робиться.

## 1. Вирішити, що буде змінною

- Назва шаблону — **ключове слово сценарію великими літерами**, дефіс, далі латиницею через дефіс, **без цифр** (`ENGAGEMENT-day-one-new`, `NOTICE-terms-change`, не `engagement-1`). Новий сценарій — ще й рядок у `game/src/pages/admin/mailScenarios.ts` (адмінка «Пошта» → «Сценарії»). Назва в Brevo — сама назва листа, без мови; її знає `mail/model/MailTemplate` (тест звіряє з `templates.json`).
- Лист сервера чи лист сценарію Brevo? Лист у відповідь на дію, який має піти одразу з нашими даними (квитанція відмови, попередження) — сервер. Лист, час і долю якого власник хоче бачити й міняти в Brevo (демо, звіт, план, залучення) — сценарій: префікс атрибутів і список у `MailTemplate`, запис в `AUTOMATED` (`scripts/brevo-templates.mjs`) і сценарій у `WORKFLOWS` (`scripts/brevo-workflow.mjs`).
- Змінна — те, що різниться від родини до родини або залежить від плану, дня, акції: імена, числа, код, дата, адреси, пропозиція. Слова змінної пишуться в `api/src/main/resources/messages{,_uk,_pl}.properties` (ключ у `MailText`), не в Java.
- Слова, що однакові для всіх, — прямо в HTML шаблону, своїми для кожної мови.
- Число в тексті — форми на кожне число: ключі `<ключ>.one|few|many` і `MailText(…, true)` (`common/i18n/Plural`). «Днів: 7» замість форми не пиши.
- Не покладайся на умови в шаблоні (`{% if %}` ставить лише скрипт — мова, `PLAYED` дня залучення): якщо частини листа може не бути, зроби змінну, що буває порожньою (`YEAR_LOWEST` поза ЄС, `TRIAL` у `PLAN_WELCOME-new-plan`), або окреме джерело (`-played` / `-new`).
- Змінна до 2000 символів (`Mail.MAX_VARIABLE`).

## 2. HTML трьома мовами

- `pulsar-kids-mail-templates/email-templates/uk/<назва>.html`, `en/<назва>.html`, `pl/<назва>.html` пишуть скрипти (після них — `node scripts/brevo-templates.mjs --build`, щоб оновити `brevo/`): `scripts/engagement-templates.mjs` (програма залучення) і `scripts/service-templates.mjs` (решта). Вигляд спільний — `scripts/mail-layout.mjs`; HTML руками не правити. Таблиці й inline-стилі, 600 px, `@media (max-width: 480px)`, кнопка з VML для Outlook. Без SVG, без скриптів, без шрифтів із Google.
- Вигляд (власник, 2026-12-01, SPEC_Email_Funnel v2): темно-фіолетова шапка `#1e0a45 → #4c1d95` (під градієнтом суцільний `#2E1065`) зі знаком `logo-spin.gif` і «Pulsar» білим, «Kids» жовтим; одна думка; тези — картками з іконкою й жирним заголовком (`point`); акцент — картка з фіолетовою рамкою зліва (`card`), пропозиція з кодом — `period`; кнопка в усіх листах одна — золота «пігулка» пейволу (`button`), картка плану — фіолетове небо бренду з градієнтом і рівною рамкою (`payCard`, `payLine`, кольори `PAY`; власник, 2026-12-02); на телефоні кнопки на всю ширину, довгий напис ділиться на два цілі рядки (нерозривні пробіли), без самотньої стрілки; підпис «Команда Pulsar Kids» (без імен людей).
- Кілька картинок — `gallery`: усе, що ховає картку, питає `:checked`, бо Gmail і Outlook радіокнопки викидають і мають показати всі.
- Знижка для Польщі та ЄС — сума без відсотка й одразу під нею «Найнижча ціна за 30 днів до знижки»; для решти — відсоток і сума. Завжди «далі звичайна ціна».
- Питання в листі — посилання-кнопки на сторінку, де відповідь надсилають (`MailAnswerPage`); форм у листі немає, сам клік нічого не записує (сканери пошти відкривають посилання).
- Картинка — лише PNG чи JPEG з `https://pulsarkids.com/brand/mail/` (шапка — `logo-spin.gif`, `node scripts/brand-icons.mjs`; іконки — `node scripts/mail-icons.mjs`; завдання гри — `tasks/`, `node scripts/mail-tasks.mjs`); GIF — лише знак у шапці, перший кадр повний.
- **Шаблон сценарію Brevo** (`DEMO-started`, `WEEKLY_REPORT-digest`, `PLAN_WELCOME-new-plan`, `ENGAGEMENT-day-…`): сценарій шле власну копію шаблону — після `brevo-templates.mjs --apply` ще `node scripts/brevo-workflow.mjs --only "<сценарій>" --apply`, інакше родини отримають стару версію (`emails.md`).
- Підвал: чому прийшов лист + `{{{MANAGE_URL}}}` «Керувати листами або відписатися» — **у кожному листі родині** (і в службових: `manage(w.account, w.manage)`; без нього лише `WITHDRAWAL-receipt`, особиста відповідь `OWNER_ANSWER-reply` і лист власнику `SITE_LETTER-to-owner`), адреса компанії й `hello@pulsarkids.com`. Жодного листа з HTML у Java-коді: новий лист — новий шаблон.
- Правила бренду: без тиску, страху й вигаданих доказів, без «безліміт», «необмежено», «безкоштовно назавжди»; ціну числом — лише з продукту (скіл `pulsar-sales-funnel`).

## 3. Зареєструвати шаблон

`pulsar-kids-mail-templates/email-templates/templates.json` — новий об'єкт: `name`, `about` (англійською: що за лист і хто його шле), `subject` трьома мовами, `variables` — точний список змінних HTML.

## 4. Приклади даних для адмінки

`pulsar-kids-mail-templates/email-templates/mocks/<назва>.json` — без нього тест не пройде:

```json
{
  "about": "Що це за лист і хто його надсилає (українською, для власника)",
  "hints": { "NAME": "що в змінній" },
  "examples": [
    { "id": "main", "name": "Звичайний стан",
      "values": { "all": { "BUTTON_URL": "https://pulsarkids.com/…", "MANAGE_URL": "https://pulsarkids.com/parents/parent/mail?t=example" },
                  "uk": { … }, "en": { … }, "pl": { … } } }
  ]
}
```

- Кожен приклад дає значення **кожній** змінній кожною мовою, без зайвих (порожній рядок — теж значення). `all` — спільне, мова — зверху.
- Значення — такі, які дав би API: ті самі слова з `messages/mail*.properties`, правдоподібні числа й дати, адреси на `pulsarkids.com`, пошта `…@example.com`, без справжніх людей.
- Окремий приклад на кожен стан листа (з кодом / без коду, звичайний / тихий тиждень, з поверненням грошей / без).

## 5. API

- Лист сервера: `MailSender.sendTemplate(kind, to, MailTemplate.X.getBrevoName(), variables + MailTemplate.LANG → lang.wire(), subject, text, …)` (через чергу — `MailOutbox.Letter.ofTemplate(…, MailTemplate.X, …)`, `LANG` додає вона). Лист сценарію Brevo: `BrevoLetters.hand(new BrevoLetters.Letter(kind, MailTemplate.X, to, variables, subject, text))` — слова в контакт, контакт у список сценарію. Новий вид листа — константа `MailKind` і рядок у `game/src/pages/admin/mailKinds.ts` (`MAIL_KIND`), тип шаблону — рядок у `TEMPLATE_KIND`.
- Передавай рівно ті змінні, що в `templates.json`; слова — через `MailHtml.escape`, адреси — як є.
- Нова поведінка — спершу сценарій у `docs/specs/features/` (spec-first), потім код і кроки `@api`.
- **Таймлайн акаунта (адмінка, картка «Листи») має бачити кожен лист.** Назва шаблону починається з ключового слова сценарію (`START_PROGRAM-`, `ENGAGEMENT-`…). Новий сценарій — значення `mail/model/MailScenario` і рядок у `game/src/pages/admin/mailScenarios.ts`. Кожен сценарій має рівно одне джерело в `mail/timeline/MailTimelineSources.ALL`:
  - є передбачуваний час — своє джерело `MailTimelineSource`, що рахує тими самими правилами, якими лист іде (як `InfoProgrammeLetters` через `Programmes.forecast`);
  - іде лише за подією — сценарій у `EventLetters.scenarios()`.

  Тест `admin-mail-timeline.feature` («Жоден лист не обминає таймлайн») падає, доки цього немає. Деталі — `emails.md`, «Таймлайн листів акаунта».

## 6. Перевірити

```bash
node --test scripts/brevo-templates.test.mjs  # три мови, змінні = templates.json, назви = MailTemplate, вигляд у Brevo
(cd game && node --test tests/mail-preview.test.ts)  # приклади заповнюють кожну змінну
node scripts/brevo-templates.mjs                      # що зміниться в Brevo (нічого не змінює)
(cd api && mvn test -Dtest=MessagesTest)              # тексти є всіма мовами
(cd api && mvn test -Dtest=BddTest -Dcucumber.features=../docs/specs/features/admin-mail-timeline.feature)  # лист видно в таймлайні акаунта
```

Переглянути лист: відкрий HTML із підставленими значеннями прикладу (рушій — `game/src/pages/admin/mailPreview.ts`, `fill`) у браузері на 760 і 390 px; або після деплою — адмінка «Пошта» → «Шаблони».

## 7. Перенести

Лише коли власник просить деплой, і в такому порядку: сайт (якщо є нові іконки) → API → `scripts/deploy.sh` «Шаблони листів» (`deploy.sh prod templates`, іде після коду): переносить змінені шаблони, сам зберігає знову сценарії зі застарілими копіями (`brevo-workflow.mjs --stale --apply`) і, коли в деплої йде API, видаляє шаблони, яких жоден лист не називає (`--prune --apply`). Згода власника — один Enter під планом деплою; після нього більше нічого не питається. Поза деплоєм `--apply`/`--prune --apply` сам не запускай без «так» власника.

## 8. Документація

`docs/architecture/emails.md` — розділ листа (коли, кому, що); `docs/architecture/mail-templates.md` — лише якщо змінився сам механізм; тест-кейс у `docs/test-cases/parents/` (як лист виглядає в Gmail, Apple Mail, Outlook).
