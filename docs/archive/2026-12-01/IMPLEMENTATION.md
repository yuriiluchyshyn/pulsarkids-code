# Імплементація 2026-12-01

## Документи і розкладання
- `pulsar_kids.html` — реалізовано повністю (прев'ю листа від власника; текст відповідає листу дня 0 програми залучення)
  - технічне «вигляд листів програми залучення» (оновлення) → `docs/architecture/emails.md`, «Програма залучення» і «Шаблони в Resend»
  - нова фіча «Пошта» → «Шаблони» в адмінці (з прохання власника) → `docs/specs/features/admin-mail-templates.feature`, `docs/architecture/emails.md`, `docs/architecture/code-guide/admin-area.md`

## Що зроблено
- Чотири листи (дні 0, 1, 3, 7) трьома мовами в стилі сайту: нічне небо, Baloo 2 / Fredoka, жовта кнопка-«пігулка», намальовані іконки сайту (PNG). Свій шаблон Resend на кожен день: `templates/resend/engagement-day-{zero,one,three,seven}.<мова>.html`, пише `scripts/engagement-templates.mjs`; іконки — `website/public/brand/mail/` (`scripts/mail-icons.mjs`). Старий шаблон `engagement.*` прибрано з `templates/`.
- API: `EngagementService` передає кожному шаблону свої змінні (вступ, план, рядки з числами, бірка й текст пропозиції, код); тексти `mail.engagement.*` переписано трьома мовами, слова з числом — у формах `.one|few|many` (`core/Plural`).
- Адмінка «Пошта» → «Шаблони» (`MailTemplatesPage`): список і шаблон читаються з Resend (`GET /api/admin/mail-templates`, `core/MailTemplates`, `MailTemplatesService`), фільтри «Мова» і «Тип», перегляд на 600 / 375 px.

- Перегляд шаблону з прикладом даних (прохання власника): панель значень праворуч від листа (`MailTemplatePreview.tsx`), рушій без знання конкретних листів (`mailPreview.ts`), приклади на кожен шаблон трьома мовами — `templates/resend/mocks/<назва>.json`, тест `game/tests/mail-preview.test.ts`.
- Новий документ `docs/architecture/mail-templates.md`, скіл `mail-templates` (`.claude/skills/mail-templates/`).

## Відхилення від документа
- Inline SVG з прев'ю замінено на PNG: Gmail і Outlook SVG не показують.
- Планета-логотип шаблону замінена справжнім знаком Pulsar Kids; світлий фон — нічним небом сайту.
- Шрифти з Google Fonts не підключено (сайт свідомо від них відмовився); Baloo 2 / Fredoka стоять першими, далі системні.

## Перевірки
- `mvn test` — 447 тестів, увесь набір; одна помилка (нерозривний пробіл у «−30 %») виправлена, після цього `engagement-letters.feature` + `admin-mail-templates.feature` — 50/50 ✅, ArchUnit ✅
- `node --test scripts/resend-templates.test.mjs` ✅ · `npm run build` ✅
- Сторінка «Шаблони» переглянута в браузері з реальним списком із Resend.

## Оновлена документація
- Нове: `docs/architecture/mail-templates.md`, скіл `mail-templates`
- Тест-кейси: `docs/test-cases/parents/engagement-letters.md` (нові TC-ENG-006, 007)
- Архітектура: `docs/architecture/emails.md`, `docs/architecture/code-guide/admin-area.md`
- Специфікація: `docs/specs/features/admin-mail-templates.feature`

---

# Листи воронки v2 і щотижневий звіт-розповідь

## Документи і розкладання
- `[PK] SPEC_Email_Funnel_And_Weekly_Digest_v2` — реалізовано
  - вигляд листів, карусель, кнопка опитування, старі шаблони → `docs/architecture/emails.md`, `mail-templates.md`, скіл `mail-templates`, `engagement-letters.feature`
  - звіт і `DigestNarrativeEngine` (нове) → `docs/architecture/emails.md`, `docs/specs/features/weekly-digest.feature`
  - знак Pulsar Kids → `site-structure.md`, `code-guide/workspace-commands-hosting.md`
  - відкладено: конкретні кольори, прапори й слова завдань у звіті → `docs/future/architecture/digest-task-details.md`

## Що зроблено
- Знак: `pulsar-kids-ui/src/icons/icons.ts` (`LOGO`, `logoMarkSvg`), `src/styles/logo.css`, `scripts/brand-icons.mjs` (favicon, іконки, аватар, `logo-orbit.gif` 17 КБ), сайт, вхід батьків і дитини, кабінет.
- Листи: `scripts/mail-layout.mjs`, `engagement-templates.mjs`, `service-templates.mjs`, `mail-tasks.mjs`; усі 42 шаблони; змінні `YEAR_CODE`, `MONTH_CODE`, `BUTTON_URL` (день 3), `STORY`, `FOCUS_TITLE`, `FOCUS`, `TALK`, `NUMBERS`.
- Звіт: `mail/core/DigestNarrativeEngine`, `core/FactBook`, `facts.tsv` (`game/scripts/facts.mjs`), `POST /api/child/facts`, таблиця `wk_child_facts`, `useToldFacts`.
- Політика конфіденційності (uk, en, pl), `docs/legal/data-retention-policy.md`.
- Resend: видалено 12 старих шаблонів (`engagement-*`, `engagement-day-one|three|seven-*`, по 3 мови).

## Відхилення від документа (рішення власника 2026-12-01, якщо не сказано інше)
- Факти — окрема таблиця `wk_child_facts` (новий дозвіл на схему); замість тижня зберігаємо час, після звіту факти стираються.
- Знак — фіолетова планета з листів, усюди, і в іконках застосунку.
- У списку документа назв `engagement-three-*` у Resend не було: видалено справжні, і `engagement-day-one-*`.
- Підпис під кнопкою опитування каже про «Безкоштовний»: «Базовий» платний. Посилання — на оплату «Сімейного»; `utm_medium=engagement`, як у решті листів.
- Технічні: `packages/brand` немає → `pulsar-kids-ui`; `templates/resend` → `pulsar-kids-mail-templates/resend`; картинки — `/brand/mail/`, не `/assets/` (вічний кеш збірки); рушій — у `mail/core`; `hint-*.jpg` лишено, бо на них посилаються вже перенесені шаблони.
- Тексти: «я б звернув» → без особи; «практично не робив помилок» → частка числом; «задач закритих ігор» у листі немає — за замовчуванням ці ігри відкриті, закриває власник.

## Перевірки
- `mvn test` 521, 0 помилок (98 пропущено: Stripe / `@wip`) ✅ · ArchUnit ✅ · `npm run build` ✅ · `npm test` ✅ · `resend-templates.test.mjs` ✅
- PITest: `DigestNarrativeEngine` 60 з 61 мутації ✅; увесь набір 69 % при порозі 70 ❌ — через класи без модульних тестів (`Inactive`, `MailLinks`, `Engagement`), не через цю зміну.
- `npm run e2e` ❌ не генерується: 31 крок `first-child-wizard.feature` без коду (було до зміни). З пропуском таких сценаріїв — 14 пройшло, 9 пропущено.
- Листи переглянуто в Chromium на 700 і 390 px; у Gmail, Apple Mail, Outlook — TC-ENG-006.
