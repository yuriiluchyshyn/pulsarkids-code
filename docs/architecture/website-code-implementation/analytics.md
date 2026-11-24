# Аналітика: що рахується і куди йде

Станом на 2026-11-17 (додано кліки, прокрутку й блоки сайту).

## Як це влаштовано

Один спільний модуль і два «входи»: сайт і гра. Обидва звітують в один ресурс Google Analytics 4.

```
@pulsar/analytics (packages/analytics)    назви подій і параметрів, хаб createAnalytics()
   │
   ├── website/src/scripts/analytics/
   │     index.ts      що рахує сайт (site_visit, trial_click)
   │     interactions.ts  кліки, прокрутка, перегляд блоків (site_click, scroll_depth, section_view)
   │     trackers.ts   ← СПИСОК ТРЕКЕРІВ САЙТУ: сюди додавати нові
   │     google.ts     GA4 через gtag — лише після згоди на cookie (те саме питання, що й піксель Meta)
   │
   └── game/src/core/app/analytics/
         index.ts      track(), trackOnce(), useTrackOpen(), <AnalyticsPages/>
         trackers.ts   ← СПИСОК ТРЕКЕРІВ ГРИ: сюди додавати нові
         apiRelay.ts   GA4 через наш API: POST /api/events → Measurement Protocol
         consoleTracker.ts  у dev — кожна подія в консолі браузера
```

Підключення — один рядок на старті: `installAnalytics()` у `game/src/main.tsx`, `wireAnalytics()` у `website/src/scripts/main.ts` та `inner.ts`. Код, що рахує, викликає лише `track(AnalyticsEvent.X, {...})` і не знає, хто слухає.

**Чому в грі немає скрипта Google.** У грі грає дитина, тому там немає жодного стороннього скрипта (COPPA, GDPR; тест `website/tests/consent.test.ts` падає, якщо `googletagmanager` чи `gtag(` з’явиться в `game/src`). Гра шле події на наш API (`AnalyticsController`). API пропускає лише назви й параметри зі списків (`AnalyticsEvent.java`, `AnalyticsParam.java`), замінює ідентифікатор пристрою ключованим хешем, додає країну і передає в Google зі свого сервера. Без cookie, без IP-адреси, без імен, ніків, пошти й id акаунта чи дитини.

## Події

| Подія | Де | Коли | Параметри |
|---|---|---|---|
| `site_visit` | сайт | відкрито сторінку | `page_path`, `lang` |
| `trial_click` | сайт | натиснуто «Почати безкоштовно» / «Грати» (веде на реєстрацію) | `game` (якщо зі сторінки гри) |
| `sheet_print` | сайт | аркуш надіслано на друк | `game` (гра теми аркуша), `link` не передається |
| `site_click` | сайт | натиснуто будь-яке посилання чи кнопку (`interactions.ts`) | `label` (текст кнопки), `target` (шлях або чужий сайт, без query), `section` (блок сторінки), `page_path` |
| `scroll_depth` | сайт | сторінку прокручено за 25 / 50 / 75 / 90 % (кожен поріг раз за сторінку) | `percent`, `page_path` |
| `section_view` | сайт | блок сторінки (`about`, `games`, `parents`, `start`, `faq`, `feedback`) наполовину на екрані, раз за сторінку | `section`, `page_path` |
| `trial_start` | гра | відкрито адресу пробної гри (`/try`); з 2026-11-24 вона одразу веде на реєстрацію батьків | `via`, `link`, `game` |
| `trial_end` | гра | пробну гру дограно | `via` |
| `trial_signup` | гра | «Створити акаунт» після пробної гри | — |
| `parent_open` | гра | батьки відкрили кабінет (раз за завантаження) | — |
| `child_open` | гра | дитина відкрила свою гру — хаб (раз за завантаження, не в пробній) | — |
| `galaxy_select` | гра | дитина обрала галактику | `galaxy` |
| `game_select` | гра | відкрито гру | `galaxy`, `game` |
| `world_open` | гра | відкрито «Мій світ» (планети) | — |
| `page_view` | гра | будь-який екран гри | `page_path` |
| `purchase` | API | Stripe повідомив про оплачений рахунок (`invoice.paid`, лише бойовий режим) — шле сервер (`AnalyticsService.purchased`, Measurement Protocol), тож подія не губиться, коли платник закрив вкладку | `transaction_id` (рахунок Stripe — подвійні не рахуються), `value`, `currency`, `items` (`subscription`); `client_id` — хеш адреси, без самої адреси |

**Гра рахує лише людей.** `apiRelay.ts` тримає події в черзі до першого дотику, кліку чи клавіші. Сторінка, яку відкрили й закрили, нічого не торкнувшись, не рахується: так скрипти у справжньому браузері не потрапляють у звіти. Наслідок для воронки: `trial_start` тепер означає «почав і торкнувся». API приймає зі своєї адреси до 120 запитів на хвилину (`AnalyticsService`), а Caddy відповідає 404 на адреси Auth0 `/u/*`. З 22.10 до деплою цього виправлення звіти GA4 засмічені такими сесіями (2026-10-30: близько 270 тис.). Для того періоду дивитись лише сегмент із `customEvent:page_path`, що не починається з `/u/`, і країну не США, або брати Search Console.

Кожна подія гри несе ще `portal` (`kid` / `parent` / `dev`), `trial` (1/0) і `lang`.

**Нова подія чи параметр** додається у ДВОХ місцях: `packages/analytics/src/events.ts` і `api/…/model/AnalyticsEvent.java` (або `AnalyticsParam.java`). Інакше API тихо відкине її. Параметр, щоб бачити його в звітах, також потребує кастомного виміру (`../scripts/ga-setup.mjs` — додати в `DIMENSIONS` і запустити). Нічого, що називає людину, у параметри не кладемо.

**Новий трекер** (Mixpanel, PostHog, свій): написати `Tracker` (`name` + `track(event, params)`), додати в `trackers.ts` гри чи сайту. На сайті трекер із cookie чи чужим скриптом чекає згоди, як `google.ts`, і згадується в політиці приватності. У грі лише через наш API.

## Налаштування в Google (один раз, власник)

1. **Ресурс.** analytics.google.com → Адміністратор → «Створити» → Обліковий запис «Pulsar Kids» → Ресурс «Pulsar Kids» (часовий пояс Europe/Warsaw). Бізнес-дані — як є.
2. **Потік даних.** Платформа «Веб» → URL `pulsarkids.com`, назва `pulsarkids.com`. Скопіювати **Measurement ID** (`G-…`). «Розширене вимірювання» можна лишити.
3. **Секрет Measurement Protocol.** У цьому ж потоці → «Секретні ключі API Measurement Protocol» → прийняти умови → «Створити» → назва `pulsar-api` → скопіювати **значення секрету**.
4. **Приватність.** Адміністратор → Збирання даних → **Сигнали Google — вимкнено**. Адміністратор → «Персоналізація реклами» → вимкнути для всіх регіонів.
5. **Виміри, ключові події, зберігання 14 міс.** Скрипт `../scripts/ga-setup.mjs` (див. його шапку про `gcloud auth application-default login`): `GA_PROPERTY_ID=<номер ресурсу> node scripts/ga-setup.mjs`. Або руками: Адміністратор → Спеціальні визначення → вимір події для кожного з `lang, portal, trial, via, link, galaxy, game, page_path`; Ключові події → `trial_click, trial_start, trial_end, trial_signup`; Зберігання даних → 14 місяців.
6. **API (гра).** У Vercel-проєкті `pulsarkids-api` → Environment Variables (Production): `GA_MEASUREMENT_ID=G-…`, `GA_API_SECRET=…` → redeploy API.
7. **Сайт.** `GA_MEASUREMENT_ID` у `website/src/consent.ts` (публічний, як id пікселя) → деплой сайту.
8. **Перевірка.** GA → Звіти → «У реальному часі»: відкрити `pulsarkids.com/play/try` і сайт (погодитися на cookie). Поки щось не так, локально в `game/.env.local` можна поставити `GA_ENDPOINT=https://www.google-analytics.com/debug/mp/collect`. Тоді Google перевіряє payload і нічого не рахує.

## Доступ для Claude (MCP)

Офіційний сервер Google — `googleanalytics/google-analytics-mcp` (GitHub). Він **лише читає**: список ресурсів, звіти, звіти реального часу, кастомні виміри. Налаштування робить `ga-setup.mjs`.

1. Google Cloud: проєкт → увімкнути **Google Analytics Admin API** і **Google Analytics Data API**.
2. `gcloud auth application-default login --scopes=https://www.googleapis.com/auth/analytics.readonly,https://www.googleapis.com/auth/analytics.edit,https://www.googleapis.com/auth/cloud-platform`
   і `gcloud auth application-default set-quota-project <проєкт>`.
   Акаунт Google — той, що має доступ до ресурсу GA (Viewer для звітів, Editor для `ga-setup.mjs`).
3. `pipx` (`brew install pipx`), потім:
   `claude mcp add analytics-mcp --scope user -e GOOGLE_CLOUD_PROJECT=<проєкт> -- pipx run analytics-mcp`
4. Перезапустити Claude Code. `/mcp` має показати `analytics-mcp`.

## Meta: Conversions API

Сервер сам повідомляє Meta (`ConversionsService`, `core/MetaConversions.java`; потрібні `META_PIXEL_ID` і `META_CAPI_TOKEN` у змінних API):

- `CompleteRegistration` — створено акаунт батьків, якщо браузер приніс `fbp`/`fbc` пікселя; `event_id` `reg-<id>`.
- `Purchase` — оплачений рахунок Stripe (`invoice.paid`, бойовий режим): сума й валюта (`custom_data`), хеш адреси платника; `event_id` `pay-<рахунок>`, тож повтор вебхука рахується раз.

Піксель на сайті шле `PageView`, `ViewContent` (сторінки ігор і цін) і `Lead` (кнопка «Почати безкоштовно» чи «Грати» на сторінці гри — з 2026-11-24 вона веде на реєстрацію батьків, пробної гри без акаунта більше немає; до того — `StartTrial`) — лише після згоди на cookie. Після того як `CompleteRegistration` і `Purchase` видно в Events Manager → Test Events, нові кампанії варто ставити на оптимізацію за реєстрацією, а не за кліками (рішення власника, `scripts/ads/campaigns.json`).
