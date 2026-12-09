# Шаблони листів: джерело, Brevo, приклади й перегляд в адмінці

Як влаштовані листи зі сталим виглядом (дайджест, програма залучення, закриті ігри, відмова від договору, неактивні акаунти, зміни умов) і як власник бачить кожен шаблон із прикладом даних, які сам міняє. Як додати новий шаблон крок за кроком — скіл `mail-templates` (`.claude/skills/mail-templates/SKILL.md`). Черга, відписка, домен і решта модуля листів — [`emails.md`](emails.md).

## Три частини одного шаблону

| Частина | Де | Хто читає |
|---|---|---|
| **Джерело** — HTML на кожну мову, назва, тема, змінні | `pulsar-kids-mail-templates/email-templates/<назва>.<мова>.html`, `pulsar-kids-mail-templates/email-templates/templates.json` | `scripts/brevo-templates.mjs` переносить у Brevo |
| **Шаблон у Brevo** — те, що справді надсилається (з 2026-12-07; до того — Resend) | Brevo → Templates, один на лист, три мови всередині (`emails.md`, «З 2026-12-07 усю пошту шле Brevo») | API (`core/Mail.sendTemplate`, сценарії Brevo) і адмінка «Шаблони» (рядок на кожну мову, `<назва>-<мова>`) |
| **Приклади даних** — значення змінних для перегляду | `pulsar-kids-mail-templates/email-templates/mocks/<назва>.json` | адмінка «Шаблони» (вбудовані в збірку гри) |

Шаблони руками не правлять: їх пишуть `scripts/engagement-templates.mjs` (програма залучення) і `scripts/service-templates.mjs` (решта) зі слів, що не змінюються, і спільного вигляду `scripts/mail-layout.mjs` — шапка зі знаком, картки (`card`, `point`, `period`), кнопка, галерея (`gallery`), підвал. Що з чого складено — [`emails.md`](emails.md), «Шаблони в Resend».

## Змінні

- Синтаксис Resend — потрійні дужки: `{{{NAME}}}`. Resend вставляє значення як є, тому API екранує слова (`MailHtml.escape`) і не екранує адреси.
- Список змінних шаблону — у `templates.json`; тест `scripts/brevo-templates.test.mjs` перевіряє, що HTML кожної мови використовує саме їх.
- Що залежить від родини, плану чи дня — змінна; її слова лежать у `api/src/main/resources/messages/mail*.properties`. Слова, що не змінюються, — у самому шаблоні, своїми для кожної мови.
- Слова з числом мають форму на кожне число (`<ключ>.one|few|many`, `common/i18n/Plural`): «22 відкриті гри», «25 відкритих ігор».

## Приклади даних (`pulsar-kids-mail-templates/email-templates/mocks/<назва>.json`)

```json
{
  "about": "Що це за лист і хто його надсилає",
  "hints": { "CODE": "Сам промокод" },
  "examples": [
    { "id": "code", "name": "З особистим кодом",
      "values": { "all": { "BUTTON_URL": "https://…" }, "uk": { "CODE_LINE": "…" }, "en": { … }, "pl": { … } } }
  ]
}
```

- `<назва>` — назва шаблону з `templates.json`, тобто псевдонім без мови.
- `values.all` — однакове для всіх мов (адреси, код); `values.<мова>` додається зверху.
- Прикладів може бути кілька: кожен — окремий стан листа (з кодом / під акцією, звичайний / тихий тиждень). Значення — такі, які дав би API, тими самими словами з `messages/mail*.properties`.
- `hints` — що в кожній змінній; панель показує їх під назвою.
- Тест `game/tests/mail-preview.test.ts`: кожен шаблон із `templates.json` має файл прикладів; кожен приклад дає значення **кожній** змінній кожною мовою і жодної зайвої; заповнений HTML не лишає `{{{…}}}`; файлів прикладів без шаблону немає; підказки — лише для наявних змінних.

## Перегляд в адмінці: «Пошта» → «Шаблони»

```
Brevo  ──GET /smtp/templates──► API (core/brevo/MailTemplates, BREVO_API_KEY) ──GET /api/admin/mail-templates──► MailTemplatesPage
                                                                                                         │ шаблон: тема, HTML, змінні
pulsar-kids-mail-templates/email-templates/mocks/*.json ──(у збірці гри, mailMocks.ts)────────────────────────────────────────────► MailTemplatePreview
                                                                                                         │ mailPreview.ts: fill()
                                                                                                         ▼
                                                                                      лист у пісочниці + панель значень
```

- **Список** (`MailTemplatesPage.tsx`) — усі шаблони, як їх зберігає Brevo, щоразу з Brevo (копії шаблонів у нас немає; гілки мов `{% if … %}` розбирає `core/brevo/MailTemplates`). Фільтри лишаються в адресі. API — `GET /api/admin/mail-templates[?id=]` (`AdminMailTemplatesController`, `MailTemplatesService`); без `BREVO_API_KEY` — `templates_not_configured`, Brevo не відповідає — `templates_unreachable`.
- **Шаблон** (`MailTemplatePreview.tsx`): ліворуч лист у `iframe sandbox` на 600 або 375 px, праворуч панель:
  - «Приклад» — приклади з файлу цього типу і «Як у Brevo, без даних» (шаблон із незаповненими `{{{…}}}`);
  - поле на кожну змінну шаблону (довгий текст — багаторядкове), з підказкою; лист змінюється одразу під час введення;
  - «Повернути приклад» і «Скопіювати як JSON» — щоб перенести вдалі значення у файл прикладів;
  - попередження: змінна без значення (у листі підсвічено жовтим), значення для змінної, якої шаблон не має, немає файлу прикладів для цього типу.
  Нічого не зберігається: змінене живе, доки не обрано інший приклад чи шаблон.
- **Рушій** (`game/src/pages/admin/mailPreview.ts`) не знає жодного листа: `variablesOf` знаходить змінні в HTML, `valuesOf` / `startingValues` складають значення прикладу для мови, `fill` вставляє їх, як Resend (екранує; порожнє — порожнє; немає значення — fallback `{{{NAME|…}}}` або підсвічений `{{{NAME}}}`), `fillText` — для теми. Новий шаблон працює в перегляді без змін коду — досить файлу прикладів.
- Тема — та, що в шаблоні Resend; API може дати листу свою (дайджест, програма залучення).

## Обмеження

- Приклади вбудовуються в збірку гри: новий чи змінений файл прикладів видно в адмінці після деплою гри. Без файлу шаблон однаково відкривається — значення можна ввести руками.
- Адмінка лише показує: правити шаблон — у `pulsar-kids-mail-templates/email-templates/` і переносити `deploy.sh prod templates`, правки в дашборді Resend наступне перенесення перезапише.
- Картинки в листі (`https://pulsarkids.com/brand/mail/…`) видно в перегляді лише після деплою сайту з ними.

Код: `api/…/core/MailTemplates.java`, `api/…/mail/service/brevo/MailTemplatesService.java`, `api/…/mail/web/admin/AdminMailTemplatesController.java`, `game/src/pages/admin/{MailTemplatesPage,MailTemplatePreview}.tsx`, `mailPreview.ts`, `mailMocks.ts`. Специфікація — `docs/specs/features/admin-mail-templates.feature`. Тест-кейси — `docs/test-cases/parents/engagement-letters.md` (TC-ENG-007).
