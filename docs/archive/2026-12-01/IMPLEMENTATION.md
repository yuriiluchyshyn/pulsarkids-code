# Імплементація 2026-12-01

## Документи і розкладання
- `pulsar_kids.html` — реалізовано повністю (прев'ю листа від власника; текст відповідає листу дня 0 програми залучення)
  - технічне «вигляд листів програми залучення» (оновлення) → `docs/architecture/emails.md`, «Програма залучення» і «Шаблони в Resend»
  - нова фіча «Пошта» → «Шаблони» в адмінці (з прохання власника) → `docs/specs/features/admin-mail-templates.feature`, `docs/architecture/emails.md`, `docs/architecture/code-guide/admin-area.md`

## Що зроблено
- Чотири листи (дні 0, 1, 3, 7) трьома мовами в стилі сайту: нічне небо, Baloo 2 / Fredoka, жовта кнопка-«пігулка», намальовані іконки сайту (PNG). Свій шаблон Resend на кожен день: `templates/resend/engagement-day-{zero,one,three,seven}.<мова>.html`, пише `scripts/engagement-templates.mjs`; іконки — `website/public/brand/mail/` (`scripts/mail-icons.mjs`). Старий шаблон `engagement.*` прибрано з `templates/`.
- API: `EngagementService` передає кожному шаблону свої змінні (вступ, план, рядки з числами, бірка й текст пропозиції, код); тексти `mail.engagement.*` переписано трьома мовами, слова з числом — у формах `.one|few|many` (`core/Plural`).
- Адмінка «Пошта» → «Шаблони» (`MailTemplatesPage`): список і шаблон читаються з Resend (`GET /api/admin/mail-templates`, `core/MailTemplates`, `MailTemplatesService`), фільтри «Мова» і «Тип», перегляд на 600 / 375 px.

## Відхилення від документа
- Inline SVG з прев'ю замінено на PNG: Gmail і Outlook SVG не показують.
- Планета-логотип шаблону замінена справжнім знаком Pulsar Kids; світлий фон — нічним небом сайту.
- Шрифти з Google Fonts не підключено (сайт свідомо від них відмовився); Baloo 2 / Fredoka стоять першими, далі системні.

## Перевірки
- `mvn test` — 447 тестів, увесь набір; одна помилка (нерозривний пробіл у «−30 %») виправлена, після цього `engagement-letters.feature` + `admin-mail-templates.feature` — 50/50 ✅, ArchUnit ✅
- `node --test scripts/resend-templates.test.mjs` ✅ · `npm run build` ✅
- Сторінка «Шаблони» переглянута в браузері з реальним списком із Resend.

## Оновлена документація
- Тест-кейси: `docs/test-cases/parents/engagement-letters.md` (нові TC-ENG-006, 007)
- Архітектура: `docs/architecture/emails.md`, `docs/architecture/code-guide/admin-area.md`
- Специфікація: `docs/specs/features/admin-mail-templates.feature`
