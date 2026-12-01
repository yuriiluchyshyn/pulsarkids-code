---
name: mail-templates
description: Як у Pulsar Kids створити чи змінити шаблон листа в Resend — HTML трьома мовами в стилі сайту, змінні, тексти в messages*.properties, приклади даних для перегляду в адмінці («Пошта» → «Шаблони»), тести й перенесення в Resend. Використовувати, коли просять «новий лист», «новий шаблон листа», «змінити вигляд листа», «додати змінну в лист», «приклад даних для шаблону», «чому шаблон в адмінці без даних», або перед будь-якою зміною pulsar-kids-mail-templates/resend/.
---

# Шаблон листа: від ідеї до Resend і перегляду в адмінці

Шляхи — від `pulsar-kids/`. Як усе влаштовано — `docs/architecture/mail-templates.md`; черга, відписка, домен — `docs/architecture/emails.md`. Лист, який уміє надіслати сервіс, яким ми користуємося (оплата — Stripe, вхід — Auth0), шаблоном у нас не робиться.

## 1. Вирішити, що буде змінною

- Назва шаблону — латиницею через дефіс, **без цифр** (`engagement-day-one`, не `engagement-1`): тест шукає назви в Java за `[a-z]+-`. Псевдонім у Resend — `<назва>-<мова>`.
- Змінна — те, що різниться від родини до родини або залежить від плану, дня, акції: імена, числа, код, дата, адреси, пропозиція. Слова змінної пишуться в `api/src/main/resources/messages{,_uk,_pl}.properties` (ключ у `MailText`), не в Java.
- Слова, що однакові для всіх, — прямо в HTML шаблону, своїми для кожної мови.
- Число в тексті — форми на кожне число: ключі `<ключ>.one|few|many` і `MailText(…, true)` (`core/Plural`). «Днів: 7» замість форми не пиши.
- Resend не вміє умов: якщо частини листа може не бути, зроби стан, де ця частина має інші слова (день 1 під акцією — «Акція» замість коду), або окремий шаблон.
- Змінна до 2000 символів (`Mail.MAX_VARIABLE`).

## 2. HTML трьома мовами

- `pulsar-kids-mail-templates/resend/<назва>.uk.html`, `.en.html`, `.pl.html`. Таблиці й inline-стилі, ширина 600, `@media (max-width: 480px)`, кнопка з VML для Outlook. Без SVG, без скриптів, без шрифтів із Google.
- Стиль сайту (нічне небо, Baloo 2 / Fredoka, жовта кнопка-«пігулка», іконки сайту) — візьми блоки з `scripts/engagement-templates.mjs`. Схожих листів кілька — генеруй їх цим скриптом або таким самим поруч, а не копіюй HTML руками.
- Іконка — лише PNG з `https://pulsarkids.com/brand/mail/<id>.png`: потрібна нова — додай id у `ICONS` у `scripts/mail-icons.mjs` (id з `pulsar-kids-ui/src/icons/featureIcons.ts`) і запусти `node scripts/mail-icons.mjs`.
- Підвал: чому прийшов лист + `{{{MANAGE_URL}}}` «Керувати листами або відписатися» (для розсилок), адреса компанії й `hello@pulsarkids.com`.
- Правила бренду: без тиску, страху й вигаданих доказів, без «безліміт», «необмежено», «безкоштовно назавжди»; ціну числом — лише з продукту (скіл `pulsar-sales-funnel`).

## 3. Зареєструвати шаблон

`pulsar-kids-mail-templates/resend/templates.json` — новий об'єкт: `name`, `about` (англійською: що за лист і хто його шле), `subject` трьома мовами, `variables` — точний список змінних HTML.

## 4. Приклади даних для адмінки

`pulsar-kids-mail-templates/resend/mocks/<назва>.json` — без нього тест не пройде:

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
- Значення — такі, які дав би API: ті самі слова з `messages*.properties`, правдоподібні числа й дати, адреси на `pulsarkids.com`, пошта `…@example.com`, без справжніх людей.
- Окремий приклад на кожен стан листа (з кодом / без коду, звичайний / тихий тиждень, з поверненням грошей / без).

## 5. API

- Лист шле служба модуля `mail/` через `MailSender.sendTemplate(kind, to, "<назва>-" + lang.wire(), variables, subject, text, …)`; назва — рядковим літералом у `mail/service/` (тест шукає її там). Новий вид листа — константа `MailKind` і рядок у `game/src/pages/admin/mailKinds.ts` (`MAIL_KIND`), тип шаблону — рядок у `TEMPLATE_KIND`.
- Передавай рівно ті змінні, що в `templates.json`; слова — через `MailHtml.escape`, адреси — як є.
- Нова поведінка — спершу сценарій у `docs/specs/features/` (spec-first), потім код і кроки `@api`.

## 6. Перевірити

```bash
node --test scripts/resend-templates.test.mjs        # три мови, змінні = templates.json, назви з Java
(cd game && node --test tests/mail-preview.test.ts)  # приклади заповнюють кожну змінну
node scripts/resend-templates.mjs                     # що зміниться в Resend (нічого не змінює)
(cd api && mvn test -Dtest=MessagesTest)              # тексти є всіма мовами
```

Переглянути лист: відкрий HTML із підставленими значеннями прикладу (рушій — `game/src/pages/admin/mailPreview.ts`, `fill`) у браузері на 600 і 375 px, або після деплою — адмінка «Пошта» → «Шаблони».

## 7. Перенести

Лише коли власник просить деплой, і в такому порядку: сайт (якщо є нові іконки) → `scripts/deploy.sh` «Шаблони листів» (`deploy.sh prod templates`) → API. API, що кличе шаблон, якого ще немає в Resend, отримає відмову. Старі шаблони скрипт не видаляє — це робить власник у Resend.

## 8. Документація

`docs/architecture/emails.md` — розділ листа (коли, кому, що); `docs/architecture/mail-templates.md` — лише якщо змінився сам механізм; тест-кейс у `docs/test-cases/parents/` (як лист виглядає в Gmail, Apple Mail, Outlook).
