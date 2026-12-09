---
name: add-language
description: Як додати в Pulsar Kids нову мову (зараз uk, en, pl) — повний перелік місць, де потрібні тексти й код, у правильному порядку — гра, сайт, API, листи Brevo, Auth0, Stripe, Caddy, SEO, юридичні документи, голос. Використовувати, коли власник каже «додай мову», «нова мова», «перекласти на <мову>», «запускаємо ринок <країна> іншою мовою», або перед будь-якою зміною списку мов.
---

# Нова мова в Pulsar Kids

Мова — це тексти **в кожному сервісі**, який бачить батько чи дитина. Пропущене місце не ламає збірку: людина просто отримує текст українською чи англійською. Тому йди за цим списком від початку до кінця. Позначай кожен пункт у плані, а наприкінці запусти перевірки з розділу «Перевірка».

Код мови нижче позначено `xx` (ISO 639-1, наприклад `de`). Мова за замовчуванням: на сайті та в Stripe це англійська, у листах — українська (гілка `else`).

## 0. Спершу узгодь із власником

- Які аудиторії отримують мову: сайт, кабінет батьків, гра дитини, листи. Можна додати мову не всюди: сайт має власний список мов, гра — власний.
- Країни, де ця мова пропонується першою (`countries`), і валюта за замовчуванням.
- Хто перекладає і хто вичитує на слух. Тексти для дитини мають ті самі правила: без «не», спершу називаємо, що дитина обрала (див. `code-guide/content-rules.md`).
- Голос: який голос Google Cloud TTS (`xx-XX-…`) і чи є для мови голоси ElevenLabs. Генерацію без «так» власника не запускати.

## 1. Гра і кабінет батьків (`game/`)

| Що | Де |
|---|---|
| Двигун мови | нова тека `src/core/language/xx/`: `config.ts` (назва, `short`, прапор, `locale`, `currency`, `countries`), `numbers.ts`, `letters.ts`, `voice.ts` (правила читання), `index.ts` |
| Реєстр | `LANG_CODES` у `src/core/language/types.ts`, рядок у `LANGUAGES` (`src/core/language/index.ts`) |
| Тексти інтерфейсу | `src/locales/app/xx/`: `common.json`, `billing.json`, `parent.json`, `themes.json`, `world.json`, `games/<subject>.json`; злиття відбувається в `core/translator/app.ts`. Тест `tests/i18n.test.ts` показує пропущені ключі, плейсхолдери й форми множини |
| SEO гри | `src/locales/seo/xx.json` |
| Слова самих ігор | `games/*/grammar/xx.ts`, `games/*/talk.ts` (рід дитини, див. пам'ять про рід), `games/shared/talk.ts`, `games/language/config.ts` і `tasks.ts`, `games/history/boards.ts`, `core/child/world/planetWorlds.ts`, `geography/content/mapLooks.ts`. Шукай за `'uk', 'en', 'pl'` та `lang === '…'` |
| Друковані аркуші | `src/core/printables/data.ts` |
| Скрипти контенту | `game/scripts/catalog.mjs` (`LANGS`), `talk.mjs`, `facts.mjs`, `arithmetic.mjs`, `balance.mjs`; потім запусти `(cd game && npm run catalog)`. `packages/catalog` генерується, руками його не правлять (`CATALOG_LANGS`) |
| Адмінка | лишається українською, але `pages/admin/NoticesPage.tsx` і `mailKinds.ts` перелічують мови листів і оголошень |
| Клієнт API | тип `Lang` у `src/core/account/api/client.ts` |

## 2. Публічний сайт (`website/`)

- `src/languages.ts`: `SITE_LANGS` і рядок у `LANGUAGES` (`name`, `short`, `ogLocale`).
- Словник `src/locales/xx.json`, `src/locales/pages/xx.json`, `src/locales/seo/xx.json`.
- Юридичні сторінки: `src/legal/xx/`. Тексти погоджує власник; дату зміни записують у `LEGAL_UPDATED`.
- Генератори збірки: `build/games.ts`, `build/extras.ts`, `src/scripts/faq.ts`. hreflang і sitemap (`build/pages.ts`, `build/seo.ts`) беруть мови з `SITE_LANGS` самі.
- `tests/printables.test.ts`.

## 3. Адреси й переадресації (`scripts/aws/Caddyfile`)

- Перехід із `/` за cookie `pk_lang` і за `Accept-Language` (`@chooseXx`, `@browserXx`).
- Кожен `path_regexp` вигляду `^/((uk|pl)/)?…` треба доповнити: `(uk|pl|xx)`.
- `header /xx/ Link …index.md`.
- Зміни в Caddy набирають чинності після деплою, який запускає власник.

## 4. API (`api/`)

- Константа в `model/Lang.java` (код, голос Google, локалі). Більше ніде немає списку, який треба доповнювати.
- `src/main/resources/messages/<bundle>_xx.properties` для кожного файла в `messages/` (`errors`, `texts`, `mail`, `mail-digest`, `mail-engagement`, `mail-rhythm` — список у `spring.messages.basename`): усі ключі англійського `<bundle>.properties`. Тест `MessagesTest` знаходить пропуски й зайві ключі.
- `common/i18n/Plural.java`: правило множини мови (`case XX ->`).
- `core/speech/Tts.java` / `Lang`: хмарний голос.
- `facts.tsv`, `talk.tsv`: колонка мови.
- Портал оплати Stripe: `PaymentDetailsService.portal…`, `.setLocale(...)` біля рядка `Locale.PL`. Додай гілку, бо інакше буде англійська.
- Країна → мова: `common/geo/GeoIp` + `offeredLang` (гра) і `Lang.of(locale)`.
- `ApiTest` і всі `*.feature`, які перелічують мови.

## 5. Листи (Brevo)

Усі листи йдуть через Brevo, один шаблон містить усі мови (`skill mail-templates`, `docs/architecture/emails.md`).

- `pulsar-kids-mail-templates/email-templates/templates.json`: у кожного листа є `subject.xx`.
- HTML кожною мовою: `pulsar-kids-mail-templates/email-templates/xx/<name>.html` (нова тека мови; `LANGS` і `byLanguage` у `scripts/brevo-templates.mjs` — нова гілка `{% elif … == "xx" %}`, потім `--build` для `brevo/`). Генератори: `scripts/service-templates.mjs`, `scripts/engagement-templates.mjs`, `scripts/mail-tasks.mjs`, `scripts/mail-layout.mjs` (підвал, «Налаштувати листи»). Приклади даних для перегляду лежать у `email-templates/mocks/`.
- `scripts/brevo-templates.mjs`: `LANGS`. Порядок має значення: гілки `{% if params.LANG == "xx" %}` / `{% elif … %}` пишуться в цьому порядку, а **`else` — завжди українська**.
- `core/brevo/MailTemplates.java` (`OTHERWISE`) розбирає ці гілки для адмінки. Нова мова з'являється там сама, якщо шаблон має гілку.
- Атрибут контакту `MAIL_LANG` у Brevo — текстовий, нового значення не потребує. Але сценарії (`scripts/brevo-workflow.mjs`) нічого не знають про мову, бо мова живе в шаблоні.
- Після змін: `node scripts/brevo-templates.mjs` (сухий прогін), потім `--apply`. Старі шаблони видаляються тільки за «так» власника.

## 6. Auth0 (вхід, листи Auth0)

- `scripts/auth0/emails/words.json`: слова листів підтвердження, скидання пароля й одноразового коду для `xx`; `emails/build.mjs` (список мов).
- `scripts/auth0/login-look.sh`: тексти сторінки входу (`text xx …`); `login-page.liquid`.
- `scripts/auth0/actions/remember-lang.js`: список мов, які запам'ятовуються в `user_metadata.lang`.
- Мову тенанта Auth0 треба ввімкнути в Tenant Settings → Languages. Завжди передавай `--tenant` для Pulsar Kids: CLI за замовчуванням дивиться в TinyKits.
- Запуск: `./scripts/auth0/emails.sh` і `login-look.sh` (оновлюють на місці).

## 7. Stripe (лише пісочниця → `stripe-promote.mjs`, skill `stripe-changes`)

- Метадані продуктів: `name_xx`, `tagline_xx`, `feature_<n>_xx`, `badge_xx`. Джерело — `scripts/stripe-four-plans.mjs` / `stripe-setup.mjs`.
- Ціни: якщо в країні мови своя валюта, потрібна ціна з `countries` і `langs`.
- Мова Checkout і порталу — див. пункт 4. Рахунки Stripe шле сам, мовою клієнта (`preferred_locales`).
- У продакшн переносити тільки після сухого прогону й «так» власника.

## 8. Решта

- `packages/i18n` нічого не знає про мови. Зміни не потрібні, але `check.ts` перевіряє форми множини мови (`Intl.PluralRules`).
- Аналітика (GA4): мова передається як параметр; нового налаштування немає.
- Маркетинг (реклама, допис, ролики) — окремий репозиторій `wonderkids-marketing-handoff`, skill `pulsar-video-languages`.
- Документи: `code-guide/languages-and-texts.md`, `voice.md`, `public-site.md`, `seo.md`, `emails.md`, рядок «Three languages» у `CLAUDE.md`.

## Перевірка

```bash
npm test                         # i18n.test.ts, printables, catalog, mail-templates
npm run build                    # типи: LangCode / SiteLang з новим кодом
(cd game && npm run catalog) && npm run check:content
(cd api && mvn -o test)          # MessagesTest, ApiTest, специфікації листів
node --test scripts/brevo-templates.test.mjs
grep -rn "'uk', 'en', 'pl'\|(uk|pl)" --include=*.ts --include=*.mjs --include=Caddyfile .   # що ще перелічує мови
```

Потім передай власнику: що задеплоїти (сайт, гра, API, Caddy), що запустити (Brevo `--apply`, Auth0 скрипти, `stripe-promote.mjs`) і які тексти він має вичитати.
