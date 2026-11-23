# Аналітика, реклама Meta і видимість у пошуку та ШІ

Аудит від 2026-11-12: Meta Ads (через `scripts/ads/meta-ads.mjs`), GA4 (property 559878564), Google Search Console (`sc-domain:pulsarkids.com`), код сайту `app/site`.

## Що вже є (не чіпати)

- `robots.txt` пускає пошукових і ШІ-ботів; є `llms.txt` і `llms-full.txt`.
- hreflang uk/en/pl + x-default, canonical, sitemap (261 адреса, подана в GSC, без помилок).
- Головна: JSON-LD `FAQPage`, `LearningResource`, `BreadcrumbList`.
- Старі адреси `/en/…` віддають 301 на нові — правильно.
- Вибіркова перевірка в GSC (`/`, `/uk/`, `/pl/games/math/`, `/games/math/add/`) — усі «Submitted and indexed». Лічильник «indexed 0» у звіті sitemap — особливість GSC, не проблема.
- IndexNow повідомляється під час деплою (`app/site/scripts/indexnow.mjs`).
- Піксель Meta (`app/site/src/scripts/pixel.ts`) — `PageView`, `ViewContent`, через згоду на cookies.

## Стан на 2026-11-12 (для порівняння потім)

| Що | Значення |
|---|---|
| Meta, кабінет | `account_status 3` — несплачений борг €5.96 (VISA *4413); реклама не крутиться. **Оплачує власник.** |
| Meta, Польща (тест) | €1.43 · 552 покази · 7 кліків · €0.20/клік · CTR 1.8 % |
| Meta, Техас (тест) | €7.52 · 771 показ · 14 кліків · €0.54/клік · CTR 2.1 % |
| GA4, справжні сесії за 30 днів | ≈200: direct 108, facebook-реферали ≈45, google organic 24, fb/ig paid 20 |
| GA4, воронка за 30 днів | trial_start 93 · game_select 90 · trial_click 16 · trial_signup 4 · purchase 0 |
| GSC, 30 днів | 29 кліків · 424 покази · середня позиція 19; Польща 139 показів, Україна 96 |
| GSC, запити | майже всі кліки — бренд «pulsar kids» (поз. 3.8); «astronomy games for kids» поз. 47, «dinozaury gry dla dzieci» поз. 40 |

## Що зробити — від найважливішого

### 1. Події конверсій для Meta: піксель + Conversions API

**Проблема.** Піксель шле лише `PageView` / `ViewContent` і кастомні події. Стандартних `Lead` / `StartTrial` / `Purchase` немає, серверного Conversions API немає. Тому кампанії можна оптимізувати тільки на кліки — Meta вчиться приводити клікерів, а не тих, хто реєструється й платить.

**Зробити.**
- Піксель (браузер): `StartTrial` на початку пробної гри, `Lead` (або `CompleteRegistration`) на реєстрації (`trial_signup`), `Purchase` з `value` і `currency` на успішній оплаті.
- Conversions API (бекенд Spring Boot): ті самі події з сервера — реєстрація після Auth0, `Purchase` з вебхука Stripe (`checkout.session.completed` / `invoice.paid`). Спільний `event_id` для дедуплікації з пікселем; хешовані email/ip/user-agent, `fbp`/`fbc` з cookies.
- Поважати згоду на cookies так само, як піксель зараз; дитячі дані не передавати — лише батьківський акаунт.
- Токен CAPI — у секретах сервера, не в коді.

**Перевірка.** Meta Events Manager → Test Events: кожна подія приходить з браузера і з сервера, «Deduplicated». Після цього нові кампанії ставити на оптимізацію `Lead` замість `LINK_CLICKS` (`campaigns.json`, рішення власника).

### 2. Подія `purchase` у GA4

**Проблема.** Оплата працює з 2026-11-11, а `purchase` у GA4 ще жодного разу не спрацювала.

**Зробити.** Переконатися, що після успішної оплати відправляється `purchase` з `transaction_id`, `value`, `currency`, `items` (план: місяць/рік). Найнадійніше — з сервера через Measurement Protocol за вебхуком Stripe, щоб не губилось, коли користувач закрив вкладку. `transaction_id` = id сесії/рахунку Stripe, щоб не було дублів.

**Перевірка.** GA4 DebugView на тестовій оплаті Stripe (test mode) → подія з правильною сумою; через добу — у звіті Monetization.

### 3. Почистити GA4 від ботів і зайвого

**Проблема.** 22–31.10 прийшло ≈314 000 фальшивих «сесій» (США, hostname `(not set)`, 0,3 с, без взаємодії) — спам прямо в GA4. Зараз припинився, але спотворює всі звіти.

**Зробити.**
- Якщо є Measurement Protocol API secrets, які не використовуються, — видалити; новий (для пункту 2) — тримати лише на сервері.
- У звітах і дослідженнях — порівняння/сегмент «hostName містить pulsarkids.com»; зберегти як стандартне порівняння.
- Прибрати шаблонні ключові події `close_convert_lead` і `qualify_lead`; ключовими лишити `trial_start`, `trial_signup`, `purchase` (`trial_click`, `trial_end` — звичайними подіями).
- Зв'язати Search Console з GA4 (Admin → Product links).
- Анотація в GA4 на 22–31.10: «спам-трафік, не враховувати».

### 4. Bing Webmaster Tools

**Чому.** ChatGPT і Copilot шукають через Bing. IndexNow вже шле нові адреси, але чи підтверджено сайт у Bing Webmaster Tools — невідомо.

**Зробити.** Підтвердити `pulsarkids.com` (найпростіше — імпорт із Google Search Console), подати `sitemap.xml`, перевірити, що сторінки в індексі. Може зробити Автопілот порталу.

### 5. Розмітка й текст на сторінках ігор

**Проблема.** На сторінці гри (перевірено `/games/math/add/`) лише один JSON-LD. Сторінки, які Google вже показує (астрономія, динозаври), стоять на 40–47 позиції.

**Зробити.**
- На кожну сторінку гри — `LearningResource` (або `VideoGame` + `LearningResource`): назва, опис, вік (`typicalAgeRange`), предмет (`educationalAlignment`/`about`), мова, `isAccessibleForFree` за фактичною ціною, посилання на гру.
- Перші: астрономія (`/games/astronomy/…`) та історія/динозаври (`/games/history/dinosaurs/`) у трьох мовах — більше тексту: чого вчить, для якого віку, як грати, 3–4 питання-відповіді (`FAQPage`).
- Не вписувати в текст і розмітку кількість ігор/галактик як фіксоване число, якщо воно не генерується з каталогу — вони змінюються.

**Перевірка.** Rich Results Test на 3 сторінках; через 2–4 тижні — позиції цих запитів у GSC.

### 6. Згадки на інших сайтах (видимість у ШІ)

**Чому.** Технічно сайт для ШІ готовий; ШІ-відповіді найчастіше цитують сторонні сторінки — каталоги, добірки, форуми.

**Зробити (маркетинг, не код).** Каталоги навчальних застосунків і ігор для дітей, батьківські форуми та групи (UA/PL), Reddit, добірки «найкращі навчальні ігри для дітей». План — скіли `directory-submissions`, `link-building`, `pulsar-community-and-tags` у `wonderkids-marketing-handoff`.

## Не в цьому документі

- Оплата боргу в Meta і запуск нових кампаній — власник.
- Ролик-знайомство з двома дітьми — окрема робота в `wonderkids-marketing-handoff`.
