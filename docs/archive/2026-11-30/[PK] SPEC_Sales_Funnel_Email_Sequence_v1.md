# [PK] SPEC_Sales_Funnel_Email_Sequence_v1

**Назва:** Автоматична воронка розсилки для конверсії з плану «Базовий» на план «Family», система промокодів у Stripe та таймлайн розсилки в адмін-панелі  
**Статус:** Готово до імплементації (передати у `docs/inbox/` для Claude Code)  
**Дата:** 2026-11-28  
**Проєкт:** Pulsar Kids (`api/`, `game/`, `packages/plans/`)  
**Пов'язана документація:** `docs/architecture/emails.md`, `docs/architecture/api-code-implementation/billing.md`, `docs/architecture/docs-sync.md`, `.claude/skills/pulsar-sales-funnel/SKILL.md`

---

## 1. Мета та бізнес-контекст

Користувач зареєстрував акаунт батьків (`wk_parents`), але залишився на безкоштовному плані **«Базовий»** (або без активної підписки). Завдання механізму — провести нові родини через 4-крокову вечірню серію листів протягом перших 7 днів після реєстрації, щоб:
1. Показати конкретні налаштування та інструменти контролю, які заблоковані у плані «Базовий» і відкриваються у плані **«Family»** (індивідуальний денний ліміт часу для кожної дитини замість спільних 15 хв, окремі профілі до 3 дітей, автоматичний п'ятничний звіт прогресу на пошту батьків, доступ до всіх 56 ігор у 10 галактиках трьома мовами без реклами).
2. На кожному кроці серії підсвічувати **актуальну вигоду або знижку** (вигоду річного плану, персональний одноразовий промокод **−20%** або сезонну кампанію на вітрині).
3. Реалізувати роботу з **промокодами** виключно через **Stripe Promotion Codes API** (без створення окремої таблиці промокодів у нашій БД) із двома сценаріями застосування: автоматично через **deep link** (`?promo=PK-XXXXXX`) крізь авторизацію до самого Paywall та **вручну на Paywall**.
4. Відображати умови застосованого промокоду та суму наступного платежу у верхньому **саммарі білінгу в кабінеті батьків**.
5. Забезпечити прозорий контроль в **адмін-панелі** (картка акаунта): вертикальний таймлайн усіх надісланих і запланованих листів, індикацію помилок доставки (`FAILED`) із кнопкою **«Переслати»**, ручний тригер розсилки та захист існуючих старих акаунтів від автоматичної розсилки.

---

## 2. Порівняння можливостей і налаштувань: «Базовий» vs «Family»

У кожному листі серії спираємося на реальну різницю між планами у продукті:

| Можливість / Налаштування | План «Базовий» (Безкоштовно) | План «Family» |
| :--- | :--- | :--- |
| **Налаштування денного ліміту часу** | Заблоковано: фіксовані **15 хв на день** спільно на всю сім'ю | **Повний контроль батьків:** ви самі задаєте комфортний денний ліміт окремо для кожної дитини; гра м'яко завершується пісочним годинником без сліз |
| **Профілі дітей та прогрес** | Обмежено (спільний час, базовий старт) | **До 3 дітей** у стандартному пакеті (із можливістю додати ще), у кожної дитини — власний прогрес та інтервальне повторення |
| **Щотижневий звіт батькам у п'ятницю** | Вимкнено (не надсилається) | **Увімкнено:** щоп'ятниці на пошту приходить розгорнутий звіт про засвоєні теми та навички, де потрібна підтримка |
| **Бібліотека ігор та мови** | Базове ознайомлення в межах 15 хв/день | **Усі 56 ігор у 10 галактиках** трьома мовами (`uk`, `en`, `pl`) без жодної реклами |
| **Умови старту** | Без підписки | **Безкоштовний пробний період (тріал)** + скасування в 2 кліки у кабінеті батьків |

---

## 3. Загальні правила запуску, вечірнє вікно та захист старих акаунтів

### 3.1. Захист старих акаунтів (`funnel_enabled_since`)
* **Жоден існуючий акаунт, створений до моменту релізу цієї фічі, не потрапляє в автоматичну розсилку.**
* У налаштуваннях/конфігурації бекенду (`wk_settings` при міграції `ensureSchema`) фіксується мітка часу запуску фічі `funnel_enabled_since = now()` (якщо ще не задана).
* Планувальник автоматично обробляє виключно акаунти, у яких `wk_parents.created_at >= funnel_enabled_since` (і які створені не більше 10 днів тому).
* Старі акаунти можуть бути запущені **лише вручну адміністратором** через кнопку в картці акаунта в адмін-панелі (див. Розділ 6.2).

### 3.2. Обов'язкові умови (Guardrails) перед постановкою кожного листа в чергу
Перед постановкою будь-якого кроку (`DAY_0`, `DAY_1`, `DAY_3`, `DAY_7`) у таблицю `wk_mail_outbox` перевіряються 5 умов:
1. **План акаунта:** користувач досі на плані `Basic` або без активної підписки (`SubscriptionService.plan(parentId)` не є `FAMILY`, `GIFT` чи `FOUNDER`). Щойно користувач оформлює тріал або підписку Family — автоматична серія для нього миттєво зупиняється.
2. **Згода на розсилку:** у таблиці `wk_parents` стоїть `offer_emails = true` (перемикач «Поради та спеціальні пропозиції» у `/parents/parent/mail`).
3. **Акаунт активний:** пошта підтверджена, акаунт не видалений і не заблокований.
4. **Вечірнє вікно відправки за місцевим часом батьків (`18:00 – 20:30`):**
   * Листи приходять **ввечері, коли батьки вдома з дітьми** і можуть спокійно обговорити навчання чи оформити підписку.
   * Часовий пояс береться з `wk_parents.time_zone` (fallback за країною реєстрації: `UA → Europe/Kyiv`, `PL → Europe/Warsaw`, `US → America/New_York`, `CA → America/Toronto`, інакше `UTC`).
   * **Дозволений час відправки:** з **18:00 до 20:30** за місцевим часом батьків.
   * **Правило планування (`FunnelRules`):**
     * `anchorTime` — це `created_at` (для нових акаунтів) або `manual_funnel_started_at` (якщо серію вручну запустив адмін).
     * **День 0 (`DAY_0`):** мінімальний поріг — `anchorTime + 3 години`. Якщо цей момент настає до `18:00` поточного дня — лист ставиться в чергу о `18:00` цього ж вечора. Якщо `anchorTime + 3 год` припадає після `20:30` — лист переноситься на `18:00` наступного вечора (при цьому `DAY_1` зсувається на наступний день після `DAY_0`, щоб між листами завжди було щонайменше 20 годин).
     * **День 1 (`DAY_1`), День 3 (`DAY_3`), День 7 (`DAY_7`):** постановка в чергу відбувається у вечірнє вікно **`18:00 – 20:30`** відповідно на 1-й (або `DAY_0_date + 1`), 3-й та 7-й календарний день після `anchorTime` за місцевим часом батьків.
5. **Ідемпотентність:** кожен крок серії фіксується в таблиці `wk_funnel_emails` і не може бути відправлений автоматично двічі для одного `parent_id`.

---

## 4. Детальний план розсилки (Кроки, тригери, цілі та знижки)

### Зведена таблиця 4-крокової серії

| Крок | Коли відправляється (місцевий час) | Умова / Гілка | Маркетингова ціль | Яка знижка / вигода вказується в листі |
| :--- | :--- | :--- | :--- | :--- |
| **День 0** (`DAY_0`) | Вечір дня реєстрації (`18:00–20:30`, не раніше `anchorTime + 3 год`) | Базовий план | **Активація та цінність налаштувань:** показати різницю між спільними 15 хв у Базовому та гнучкими налаштуваннями Family | **Актуальна пропозиція на сайті:** економія при виборі річного плану (або поточна сезонна акція на вітрині) + безкоштовний пробний період |
| **День 1** (`DAY_1`) | Вечір 1-го дня після реєстрації (`18:00–20:30`) | **Гілка А:** сезонної акції немає → одноразовий код `PK-XXXXXX` на `−20%` (72 год).<br>**Гілка Б:** іде сезонна акція → без доп. коду | **Вау-ефект і зняття цінового бар'єра:** дати персональний одноразовий подарунок `−20%` | **Гілка А:** персональний промокод **−20%** (`PK-XXXXXX`, діє 72 год) + deep link.<br>**Гілка Б:** нагадування про активну сезонну знижку на сайті |
| **День 3** (`DAY_3`) | Вечір 3-го дня після реєстрації (`18:00–20:30`) | Досі на Базовому плані | **Робота із запереченнями:** закрити страх «дитина пограє 2 дні і закине» | **Гілка А:** нагадування, що персональна знижка **−20%** за кодом `PK-XXXXXX` діє останні години (закінчується сьогодні ввечері).<br>**Гілка Б:** нагадування про актуальну сезонну знижку на сайті |
| **День 7** (`DAY_7`) | Вечір 7-го дня після реєстрації (`18:00–20:30`) | Досі на Базовому плані | **Спокійне закриття серії:** підсумувати перший тиждень без тиску | **Актуальна пропозиція на сайті:** вигідні умови річного плану (або активна сезонна знижка) + безкоштовний пробний період |

---

### Опис кожного кроку

1. **День 0 (`DAY_0`) — «Знайомство та можливості налаштувань плану Family»:**
   * Показуємо, що у «Базовому» налаштування часу заблоковані (спільні 15 хв), а у **Family** батьки задають окремий ліміт часу кожній дитині та отримують п'ятничний звіт. Якщо дитина вже встигла пограти — додаємо рядок похвали про перші виконані завдання.
   * Згадуємо актуальну вигоду на сайті (економія на річному плані або сезонна акція + безкоштовний тріал).
   * **CTA:** `/parents/parent-login?plan=family&utm_source=email&utm_medium=funnel&utm_campaign=day0`

2. **День 1 (`DAY_1`) — «Персональний промокод −20% або сезонна акція»:**
   * Бекенд перевіряє `ShowcaseService.activeAt(now)`:
   * **Гілка А (`campaign == null` — звичайний режим):** бекенд створює у Stripe індивідуальний одноразовий промокод формату **`PK-XXXXXX`** на **−20%** строком дії **72 години** (щоб він діяв до вечора Дня 3). У лист вставляється deep link `?plan=family&promo=PK-XXXXXX` та сам код для ручного введення.
   * **Гілка Б (`campaign != null` — іде сезонна акція, наприклад Black Friday):** додатковий промокод не генерується, щоб не накладати знижки; лист нагадує про поточну сезонну знижку на вітрині.

3. **День 3 (`DAY_3`) — «Чому діти грають без стресу + нагадування про знижку»:**
   * Закриваємо головне заперечення батьків («пограє два дні і закине»): пояснюємо принцип *«помилка дає підказку замість червоного хрестика»* та поєднання 5 нових і 5 повторюваних завдань.
   * Якщо у День 1 був виданий код `PK-XXXXXX` (і не почалася сезонна кампанія) — нагадуємо, що персональна знижка **−20%** закінчується сьогодні ввечері; інакше нагадуємо про актуальну сезонну знижку / річний план на сайті.

4. **День 7 (`DAY_7`) — «Підсумки першого тижня та актуальна пропозиція»:**
   * Підбиваємо підсумки тижня (якщо дитина грала — показуємо, скільки завдань вона пройшла), нагадуємо про актуальну пропозицію на сайті та закриваємо серію без тиску.

---

## 5. Система промокодів (Stripe-Native: Deep Link + ручне введення + Billing Summary)

Усі промокоди створюються, валідуються й гасяться **виключно на стороні Stripe** (без створення таблиці промокодів у нашій PostgreSQL).

### 5.1. Генерація одноразового персонального промокоду (`PK-XXXXXX`) у Stripe
* **Базовий купон у Stripe:** заздалегідь створюється один багаторазовий купон:
  * `id`: `PK_FUNNEL_WELCOME_20`
  * `percent_off`: `20`
  * `duration`: `once` (знижка **−20%** на перший розрахунковий період — перший місяць або перший рік після закінчення тріалу)
  * `metadata`: `{ "app": "pulsar-kids", "purpose": "funnel_welcome" }`
* **Створення індивідуального промокоду під час відправки `DAY_1`:**
  * Бекенд генерує криптографічно випадковий 6-символьний код без неоднозначних символів (`0/O`, `1/I/L`), наприклад **`PK-8F3K9A`**.
  * Викликає `PromotionCode.create(...)` у Stripe:
    * `coupon`: `"PK_FUNNEL_WELCOME_20"`
    * `code`: `"PK-8F3K9A"`
    * `max_redemptions`: `1` (Stripe гарантує одноразове використання — код неможливо передати іншій людині чи використати двічі)
    * `expires_at`: `sentAt + 72 години` у Unix timestamp (Stripe сам деактивує код після дедлайну)
    * `metadata`: `{ "app": "pulsar-kids", "owner_parent_id": "<parentId>", "source": "funnel_day1" }`

### 5.2. Два сценарії застосування промокоду на фронтенді (`game/`)

#### Варіант 1: Автоматична передача через Deep Link
1. Користувач переходить за посиланням із листа (`?plan=family&promo=PK-8F3K9A`) або на будь-яку сторінку застосунку з параметром `?promo=...`.
2. **Наскрізне збереження (`core/app/promo.ts`):**
   * При ініціалізації застосунку перехоплювач зчитує `?promo=...`, нормалізує (`trim().toUpperCase()`) і зберігає у `sessionStorage` (`pk_active_promo`).
   * Код зберігається протягом усього шляху користувача: під час редіректу на Auth0 / вхід батьків, додавання профілю дитини чи переходу в кабінет батьків.
3. **Автозастосування на Paywall / `CheckoutStep`:**
   * При відкритті Paywall або кроку оплати компонент автоматично підставляє код із `pk_active_promo` та викликає `POST /api/billing/promo/validate`.
   * Якщо код валідний — картка плану **Family** миттєво оновлюється: стара ціна закреслюється, показується нова ціна зі знижкою **−20%** для першого платежу та зелений бейдж `Промокод PK-8F3K9A (−20%)`.

#### Варіант 2: Ручне введення промокоду на Paywall
1. На фінальному екрані оплати (**Paywall / `CheckoutStep`**, перед кнопкою переходу до оплати Stripe) розміщується компактний блок:
   * Згорнутий стан (якщо код ще не активовано): кнопка-посилання **`Маєте промокод?`** (`Have a promo code?` / `Masz kod rabatowy?`).
   * Розгорнутий стан (по кліку або при наявності deep link): поле вводу тексту (авто-uppercase) + кнопка **`Застосувати`** (із вбудованим спінером на кнопці на час запиту).
2. **Валідація та зворотний зв'язок:**
   * Клік на «Застосувати» викликає `POST /api/billing/promo/validate`.
   * У разі успіху: ціна на екрані перераховується миттєво, з'являється бейдж активного коду з кнопкою `×` (видалити/замінити код), код фіксується у `pk_active_promo`.
   * У разі помилки: під полем виводиться локалізоване пояснення (*«Промокод не знайдено»*, *«Термін дії промокоду минув»*, *«Цей промокод закріплено за іншим акаунтом»*, *«Промокод не поєднується з поточною сезонною акцією»*).

### 5.3. Бекенд-валідація та передача в Stripe Checkout (`api/`)
* **`POST /api/billing/promo/validate`** (сесія батьків):
  1. Якщо `showcaseService.activeAt(now).campaign() != null` → відхиляє (`422 PROMO_NOT_STACKABLE_WITH_CAMPAIGN`), щоб промокод не накладався на сезонну акцію.
  2. Шукає промокод у Stripe через `PromotionCode.list(PromotionCodeListParams.builder().setCode(normalizedCode).setLimit(1L).build())`.
  3. Перевіряє безпосередньо по полях Stripe:
     * `promo.getActive()` має бути `true` (Stripe сам виставляє `false`, якщо минув `expires_at` або використано `max_redemptions = 1`).
     * Якщо `promo.getMetadata().get("owner_parent_id")` задано — воно має збігатися з поточним `parentId` (інакше `422 PROMO_WRONG_ACCOUNT`).
  4. Повертає `{ valid: true, code, percentOff: 20, expiresAt }`.
* **`POST /api/billing/checkout`:**
  * Приймає опціональне поле `promoCode`, повторно виконує валідацію на сервері та передає `.addDiscount(SessionCreateParams.Discount.builder().setPromotionCode(promo.getId()).build())` у `SessionCreateParams`.

### 5.4. Відображення застосованого промокоду у верхньому саммарі білінгу в кабінеті батьків
* **Джерело даних (`GET /api/billing/status`):** бекенд читає активну знижку безпосередньо зі Stripe `Subscription` (`subscription.getDiscount()`) та майбутнього інвойсу (`Invoice.upcoming(...)`) і повертає у відповіді об'єкт `activeDiscount`:
  ```json
  {
    "code": "PK-8F3K9A",
    "percentOff": 20,
    "discountedAmountFormatted": "$6.39",
    "regularAmountFormatted": "$7.99",
    "period": "month",
    "nextBillingDate": "2026-12-28",
    "isTrial": true
  }
  ```
* **Відображення у верхній картці білінгу в кабінеті батьків (`/parents/parent/billing`):**
  * **Під час пробного періоду (тріалу):**
    * 🇺🇦 `Застосовано промокод PK-8F3K9A (−20%): перший платіж {nextBillingDate} становитиме {discountedAmount} за поточний {місяць/рік}, наступні оплати — {regularAmount}/{міс./рік}.`
    * 🇬🇧 `Promo code PK-8F3K9A (−20%) applied: your first payment on {nextBillingDate} will be {discountedAmount} for the initial {month/year}, then {regularAmount}/{mo/yr}.`
    * 🇵🇱 `Zastosowano kod rabatowy PK-8F3K9A (−20%): pierwsza płatność {nextBillingDate} wyniesie {discountedAmount} za pierwszy {miesiąc/rok}, kolejne płatności — {regularAmount}/{mies./rok}.`
  * **Після оплати першого періоду зі знижкою (до першого регулярного списання):**
    * 🇺🇦 `Застосовано промокод PK-8F3K9A (−20%) на поточний {місяць/рік} ({discountedAmount}). Наступна оплата {nextBillingDate} коштуватиме {regularAmount}.`
    * 🇬🇧 `Promo code PK-8F3K9A (−20%) applied to your current {month/year} ({discountedAmount}). Your next payment on {nextBillingDate} will be {regularAmount}.`
    * 🇵🇱 `Zastosowano kod rabatowy PK-8F3K9A (−20%) na bieżący {miesiąc/rok} ({discountedAmount}). Kolejna płatność {nextBillingDate} będzie kosztować {regularAmount}.`
  * Після завершення першого зі знижкою періоду (`subscription.getDiscount() == null`) повідомлення автоматично зникає.

---

## 6. Таймлайн розсилки в адмін-панелі, обробка збоїв (`FAILED`) та ручний запуск

У розділі **«Акаунти»** адмін-панелі (`/admin/accounts`) при розкритті картки будь-якого акаунта адміністратор бачить єдиний вертикальний блок **«Історія та графік розсилки (Таймлайн)»**.

### 6.1. Єдиний вертикальний таймлайн у картці акаунта
Таймлайн об'єднує дані з `wk_mail_outbox`, `wk_funnel_emails` та розрахований у реальному часі розклад майбутніх кроків:

1. **Минулі та поточні листи (у хронологічному порядку):**
   * Назва/тип листа (`Реєстрація / Вітання`, `Воронка · День 0`, `Воронка · День 1 (−20%)`, `Воронка · День 3`, `Воронка · День 7`, `П'ятничний звіт`, `Білінг`).
   * Точний час постановки в чергу та фактичної відправки (у форматі UTC + локальний час батьків, напр. `28.11.2026 18:05 Europe/Kyiv`).
   * Тема листа та згенерований промокод (якщо був, напр. `PK-8F3K9A · −20%`, зі статусом у Stripe: `Активний` / `Використаний` / `Прострочений`).
   * **Статус доставки з `wk_mail_outbox`:**
     * 🟢 **`SENT` (Надіслано)** — зелений бейдж + ID повідомлення Resend.
     * 🟡 **`PENDING` (У черзі)** — жовтий бейдж + лічильник спроб.
     * 🔴 **`FAILED` (Помилка доставки)** — червоний бейдж + **текст помилки від поштового провайдера (`last_error`)** та кнопка **`Переслати ще раз`**.
     * ⚪ **`SKIPPED` (Пропущено)** — сірий бейдж із причиною (`offer_emails вимкнено`, `Оформлено план Family`, `Старий акаунт до запуску воронки`).

2. **Майбутні заплановані листи воронки (прогноз для акаунта):**
   * Якщо акаунт перебуває в активній воронці (план `Basic`, `offer_emails = true`), нижче надісланих кроків пунктирною лінією відображаються заплановані кроки, що ще попереду (`DAY_1`, `DAY_3`, `DAY_7`):
     * Назва кроку (`Заплановано: Воронка · День 1`).
     * Точна розрахована дата й вечірній час відправки у часовому поясі батьків (`29.11.2026 о 18:00 Europe/Kyiv`).
     * Очікуваний сценарій (`Генерація промокоду −20%` або `Нагадування про сезонну акцію`, залежно від поточного стану `ShowcaseService`).

### 6.2. Кнопка «Переслати» та ручний запуск розсилки з адмінки
* **Повторна відправка зафейлених повідомлень (`POST /api/admin/mail-outbox/{outboxId}/retry`):**
  * Для кожного запису зі статусом `FAILED` у таймлайні доступна кнопка **`Переслати ще раз`**, яка скидає статус на `PENDING`, обнуляє лічильник спроб (`attempts = 0`), очищає `last_error` і ставить лист на негайну повторну відправку без дублювання запису в `wk_funnel_emails`.
* **Ручний запуск розсилки (`POST /api/admin/accounts/{parentId}/funnel/trigger`):**
  * **«Запустити серію воронки» (`mode = "START_SEQUENCE"`):** встановлює `manual_funnel_started_at = now()` для будь-якого акаунта на плані «Базовий» (зокрема для **старих акаунтів**, створених до `funnel_enabled_since`), включаючи його у вечірній розклад `18:00–20:30`.
  * **«Надіслати крок зараз» (`mode = "SEND_NOW"`, `step = "DAY_0" | "DAY_1" | "DAY_3" | "DAY_7"`):** негайно ставить вибраний лист у чергу `wk_mail_outbox` (ігноруючи очікування вечірнього вікна `18:00–20:30`), з генерацією промокоду `PK-XXXXXX` у Stripe, якщо вибрано `DAY_1`.

---

## 7. Схема БД (мінімальна, без дублювання даних Stripe)

У PostgreSQL (`ensureSchema`) додається лише одна таблиця для трекінгу кроків воронки (для ідемпотентності та таймлайну в адмінці), без створення таблиці промокодів:

```sql
CREATE TABLE IF NOT EXISTS wk_funnel_emails (
    parent_id    UUID        NOT NULL REFERENCES wk_parents(id) ON DELETE CASCADE,
    step         VARCHAR(16) NOT NULL, -- 'DAY_0', 'DAY_1', 'DAY_3', 'DAY_7'
    variant      VARCHAR(24) NOT NULL, -- 'DEFAULT', 'PROMO_20', 'CAMPAIGN'
    promo_code   VARCHAR(32),          -- індивідуальний код PK-XXXXXX у Stripe (для DAY_1 / DAY_3)
    outbox_id    UUID,                 -- посилання на рядок у wk_mail_outbox (статус SENT / FAILED)
    triggered_by VARCHAR(16) NOT NULL DEFAULT 'AUTO', -- 'AUTO' або 'ADMIN'
    sent_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (parent_id, step)
);

ALTER TABLE wk_parents
    ADD COLUMN IF NOT EXISTS manual_funnel_started_at TIMESTAMPTZ;
```

* При першому запуску міграції у `wk_settings` записується `funnel_enabled_since = now()` (якщо ще не існує), щоб старі акаунти не зачіпалися автоматично.

---

## 8. Правила тону та редакційні обмеження (Brand Guardrails)

Усі тексти листів та інтерфейсу промокодів дотримуються правил `pulsar-sales-funnel` та `pulsar-social`:
* **Звертання:** на «Ви» / «ви» (`uk`), на «Państwo» (`pl`), ввічливий нейтральний тон (`en`).
* **Заборонені слова та прийоми:**
  * ❌ Ніколи не писати «безлімітно» / «необмежений» / «unlimited» / «bez limitu» (замість цього: *«комфортний час гри»*, *«ви самі встановлюєте денний ліміт»*).
  * ❌ Жодного тиску, провини чи страху (*«ваша дитина відстане»*, *«погані батьки»*, КАПСЛОК).
  * ❌ Не називати гру «нянькою» (*«займіть дитину»*, *«звільніть час для себе»*).
* **Відписка:** кожен лист містить заголовок `List-Unsubscribe` та посилання внизу на `/parents/parent/mail?t=...` (відписка від категорії `offers`).

---

## 9. Готові тексти листів (Шаблони трьома мовами: `uk`, `en`, `pl`)

### 9.1. Українська (`uk`)

#### Лист 1 — День 0 (`funnel.day0`)
* **Тема:** `Як налаштувати план Family у Pulsar Kids для вашої сім'ї`
* **Прехедер:** `Власний таймер для кожної дитини, п'ятничний звіт і спеціальні умови на річний план.`
* **Текст:**
  > Добрий вечір!
  >
  > Дякуємо, що зареєстрували сімейний акаунт у Pulsar Kids. {progress_intro_uk}
  >
  > Зараз ваш акаунт працює на безкоштовному плані **«Базовий»** — у ньому налаштування часу заблоковані, а всій родині доступні лише 15 хвилин гри на день. У плані **«Family»** ви отримуєте повний контроль і зручні інструменти для батьків:
  >
  > • **Індивідуальний ліміт часу для кожної дитини:** ви самі встановлюєте комфортну тривалість гри на день у налаштуваннях. Коли час вичерпається, гра м'яко завершиться пісочним годинником без сліз і суперечок.
  > • **Щотижневий звіт щоп'ятниці:** щотижня на вашу пошту приходитиме детальний розбір того, які теми дитина засвоїла і де їй варто трохи допомогти.
  > • **Окремі профілі для всієї сім'ї:** власний прогрес для кожної дитини (до 3 дітей у стандартному пакеті) та всі 56 ігор українською, англійською й польською мовами без реклами.
  >
  > **Актуальна пропозиція на сайті:** ви можете розпочати з безкоштовного пробного періоду та суттєво заощадити, обравши річний план (або скористатися актуальною пропозицією на вітрині).
  >
  > **[Переглянути умови плану Family →]**

*(Змінна `{progress_intro_uk}`: якщо дитина вже грала — `Бачимо, у вас уже є перші виконані завдання — чудовий початок!`; якщо ще ні — `Коли матимете 10–15 вільних хвилин увечері, спробуйте пройти перший рівень разом із дитиною.`)*

#### Лист 2А — День 1 (Звичайний режим, одноразова знижка −20%) (`funnel.day1.promo`)
* **Тема:** `Ваш персональний подарунок: −20% на план Family у Pulsar Kids`
* **Прехедер:** `Одноразовий промокод {promo_code} діє 72 години і застосовується автоматично за посиланням.`
* **Текст:**
  > Добрий вечір!
  >
  > Ми підготували для вашої родини подарунок на старті — персональну знижку **−20%** на перший період підписки **Family** у Pulsar Kids.
  >
  > Ваш одноразовий промокод: **{promo_code}**  
  > Він закріплений за вашим акаунтом, діє протягом **72 годин** і застосовується як до місячного, так і до річного плану. Знижка активується автоматично, якщо перейти за кнопкою нижче, або ви можете ввести код вручну на екрані оплати.
  >
  > У плані Family ви зможете налаштувати власний денний ліміт часу для кожної дитини, відкрити всі 56 навчальних ігор у 10 галактиках та отримувати щотижневий звіт про прогрес щоп'ятниці.
  >
  > Підписка починається з безкоштовного пробного періоду — перша оплата зі знижкою **−20%** відбудеться лише після його завершення.
  >
  > **[Активувати знижку −20% →]**

#### Лист 2Б — День 1 (Під час сезонної акції на вітрині) (`funnel.day1.campaign`)
* **Тема:** `На сайті діє спеціальна сезонна знижка на план Family`
* **Прехедер:** `Вигідні сезонні умови для нових родин у Pulsar Kids.`
* **Текст:**
  > Добрий вечір!
  >
  > Нагадуємо, що зараз на сайті Pulsar Kids діє спеціальна сезонна знижка на план **Family**.
  >
  > Це хороша нагода відкрити для дітей усі 56 ігор у 10 галактиках на вигідних умовах, розблокувати індивідуальні налаштування денного часу гри для кожної дитини та отримувати щотижневий звіт про успіхи щоп'ятниці.
  >
  > Переглянути актуальну знижку та розпочати безкоштовний пробний період можна у кабінеті батьків.
  >
  > **[Переглянути сезонну знижку →]**

#### Лист 3А — День 3 (З активним промокодом −20%) (`funnel.day3.promo`)
* **Тема:** `Чому діти грають без примусу + нагадування про вашу знижку −20%`
* **Прехедер:** `Персональний промокод {promo_code} діє останні години.`
* **Текст:**
  > Добрий вечір!
  >
  > Батьки часто запитують, чи не закине дитина навчальні ігри через кілька днів, коли завдання стануть складнішими.
  >
  > Ми проєктували Pulsar Kids так, щоб дитина вчилася із цікавістю та без стресу:
  >
  > • **Помилка — це підказка:** замість червоного хрестика гра показує наочну підказку, щоб дитина сама дійшла до правильного рішення.
  > • **Збалансовані сесії:** у кожній темі поєднуються 5 нових завдань і 5 на повторення, тож знання закріплюються природно.
  > • **Гнучкі налаштування часу:** у плані Family ви самі задаєте денний ліміт для кожної дитини, а пісочний годинник м'яко завершує сесію.
  >
  > **Нагадуємо про ваш подарунок:** ваш персональний промокод **{promo_code}** на знижку **−20%** діє останні години і завершується сьогодні ввечері. Ви можете активувати його автоматично за кнопкою нижче або ввести вручну на екрані оплати перед початком безкоштовного пробного періоду.
  >
  > **[Застосувати знижку −20% →]**

#### Лист 3Б — День 3 (Під час сезонної акції на вітрині) (`funnel.day3.campaign`)
* **Тема:** `Чому діти грають без примусу + актуальна знижка на план Family`
* **Прехедер:** `Підказка замість червоного хрестика та сезонні умови на сайті.`
* **Текст:**
  > Добрий вечір!
  >
  > Батьки часто запитують, чи не закине дитина навчальні ігри через кілька днів, коли завдання стануть складнішими.
  >
  > Ми проєктували Pulsar Kids так, щоб дитина вчилася із цікавістю та без стресу:
  >
  > • **Помилка — це підказка:** замість червоного хрестика гра показує наочну підказку, щоб дитина сама дійшла до правильного рішення.
  > • **Збалансовані сесії:** у кожній темі поєднуються 5 нових завдань і 5 на повторення, тож знання закріплюються природно.
  > • **Гнучкі налаштування часу:** у плані Family ви самі задаєте денний ліміт для кожної дитини, а щоп'ятниці отримуєте звіт про її прогрес.
  >
  > **Нагадуємо про знижку:** на сайті Pulsar Kids усе ще діє спеціальна сезонна пропозиція на план Family з безкоштовним пробним періодом.
  >
  > **[Переглянути знижку на сайті →]**

#### Лист 4 — День 7 (`funnel.day7`)
* **Тема:** `Перший тиждень у Pulsar Kids та пропозиція на план Family`
* **Прехедер:** `{week_preheader_uk}`
* **Текст:**
  > Добрий вечір!
  >
  > Минув тиждень відтоді, як ви зареєструвалися в Pulsar Kids. {week_summary_uk}
  >
  > Ваш акаунт залишається на плані **«Базовий»** безкоштовно — ви завжди можете заходити з дитиною на 15 хвилин на день.
  >
  > Якщо захочете розблокувати індивідуальні налаштування денного ліміту часу для кожної дитини, окремі профілі та щотижневий п'ятничний звіт прогресу — на сайті зараз діє вигідна пропозиція на річний план **Family** (а також актуальні сезонні умови на вітрині) із безкоштовним пробним періодом.
  >
  > Це останній лист у нашій вітальній серії. Дякуємо, що ви з нами!
  >
  > **[Переглянути пропозицію на сайті →]**

---

### 9.2. Англійська (`en`)

#### Email 1 — Day 0 (`funnel.day0`)
* **Subject:** `How to customize the Family plan in Pulsar Kids`
* **Preheader:** `Individual daily timers per child, Friday progress reports, and current annual savings.`
* **Body:**
  > Good evening!
  >
  > Thank you for creating a family account in Pulsar Kids. {progress_intro_en}
  >
  > Right now, your account is on the free **Basic** plan, where screen-time controls are locked and the whole family shares 15 minutes of play per day. With the **Family** plan, you unlock full parental controls and insights:
  >
  > • **Custom daily limits per child:** Set a comfortable daily playtime for each child in your settings. When time is up, an hourglass gently wraps up the session without tears.
  > • **Friday progress reports:** Receive a weekly email every Friday showing which topics your child mastered and where they might need support.
  > • **Individual child profiles:** Separate progress paths for up to 3 children, plus all 56 games in English, Polish, and Ukrainian—100% ad-free.
  >
  > **Current offer on the site:** You can start with a free trial and save significantly when choosing the annual plan (or take advantage of our current seasonal offer on the site).
  >
  > **[Explore the Family Plan →]**

#### Email 2A — Day 1 (Regular pricing, single-use −20% promo) (`funnel.day1.promo`)
* **Subject:** `Your welcome gift: 20% off Pulsar Kids Family (for 72 hours)`
* **Preheader:** `Your personal single-use promo code {promo_code} applies automatically via the link below.`
* **Body:**
  > Good evening!
  >
  > We'd love to offer your family a welcome gift: **20% off** your first billing period on the **Family** plan in Pulsar Kids.
  >
  > Your personal single-use promo code: **{promo_code}**  
  > It is linked to your account, valid for **72 hours**, and applies to either the monthly or annual plan. Clicking the button below applies the code automatically at checkout, or you can enter it manually on the paywall.
  >
  > With the Family plan, you unlock custom daily time limits per child, all 56 educational games across 10 galaxies, and weekly Friday progress updates.
  >
  > Every Family subscription begins with a free trial—your discounted first payment only happens after the trial ends.
  >
  > **[Claim Your 20% Discount →]**

#### Email 2B — Day 1 (Active seasonal campaign) (`funnel.day1.campaign`)
* **Subject:** `A special seasonal discount is live on Pulsar Kids Family`
* **Preheader:** `Take advantage of seasonal pricing for new families.`
* **Body:**
  > Good evening!
  >
  > Just a quick note that a special seasonal discount on the **Family** plan is currently live on the Pulsar Kids website.
  >
  > It's a great time to unlock all 56 ad-free games across 10 galaxies, customize daily play limits for each child, and receive weekly Friday progress reports.
  >
  > You can check the current discount and start your free trial in the Parent Dashboard.
  >
  > **[View Seasonal Discount →]**

#### Email 3A — Day 3 (With active −20% promo code) (`funnel.day3.promo`)
* **Subject:** `Why kids keep learning without frustration + your 20% discount reminder`
* **Preheader:** `Your personal promo code {promo_code} expires tonight.`
* **Body:**
  > Good evening!
  >
  > Parents often wonder whether their child will lose interest after a couple of days once the tasks get trickier.
  >
  > We designed Pulsar Kids so children stay curious rather than frustrated:
  >
  > • **A mistake opens a hint:** Instead of a harsh red X, the game offers a visual clue so your child can find the answer on their own.
  > • **Balanced sessions:** Each topic mixes 5 new tasks with 5 review tasks, reinforcing skills naturally.
  > • **Flexible parental controls:** With the Family plan, you decide how long each child plays every day—and you can cancel anytime in two clicks.
  >
  > **Discount reminder:** Your personal promo code **{promo_code}** for **20% off** is in its final hours and expires tonight. Click below to apply it automatically—or enter it manually on the paywall before starting your free trial.
  >
  > **[Apply Your 20% Discount →]**

#### Email 3B — Day 3 (Active seasonal campaign) (`funnel.day3.campaign`)
* **Subject:** `Why kids keep learning without frustration + current Family plan discount`
* **Preheader:** `Helpful hints instead of red X's, plus our active seasonal offer.`
* **Body:**
  > Good evening!
  >
  > Parents often wonder whether their child will lose interest after a couple of days once the tasks get trickier.
  >
  > We designed Pulsar Kids so children stay curious rather than frustrated:
  >
  > • **A mistake opens a hint:** Instead of a harsh red X, the game offers a visual clue so your child can find the answer on their own.
  > • **Balanced sessions:** Each topic mixes 5 new tasks with 5 review tasks, reinforcing skills naturally.
  > • **Flexible parental controls:** With the Family plan, you set custom daily limits per child and receive Friday progress reports.
  >
  > **Offer reminder:** Our special seasonal discount on the Family plan—complete with a free trial—is still active on the site.
  >
  > **[View Current Offer →]**

#### Email 4 — Day 7 (`funnel.day7`)
* **Subject:** `Your first week with Pulsar Kids + current Family plan offer`
* **Preheader:** `{week_preheader_en}`
* **Body:**
  > Good evening!
  >
  > It's been a week since you joined Pulsar Kids. {week_summary_en}
  >
  > Your free **Basic** plan remains active—you're always welcome to enjoy 15 minutes of play per day together.
  >
  > Whenever you're ready to unlock custom daily time limits per child, separate profiles, and Friday progress reports, check out our current annual savings (and active seasonal offers) on the **Family** plan—complete with a free trial.
  >
  > This is the final email in our welcome series. Thank you for learning with us!
  >
  > **[View Offer on the Site →]**

---

### 9.3. Польська (`pl`)

#### E-mail 1 — Dzień 0 (`funnel.day0`)
* **Temat:** `Jak skonfigurować plan Family w Pulsar Kids dla Państwa rodziny`
* **Preheader:** `Własny limit czasu dla każdego dziecka, piątkowy raport i korzystna oferta roczna.`
* **Treść:**
  > Dobry wieczór!
  >
  > Dziękujemy za założenie konta rodzinnego w Pulsar Kids. {progress_intro_pl}
  >
  > Obecnie konto korzysta z bezpłatnego planu **„Podstawowy”**, w którym ustawienia czasu są zablokowane, a cała rodzina ma wspólne 15 minut gry dziennie. W planie **„Family”** zyskują Państwo pełną kontrolę i wygodne narzędzia dla rodziców:
  >
  > • **Indywidualny limit czasu dla każdego dziecka:** w ustawieniach można określić komfortowy dzienny czas gry osobno dla każdego dziecka. Gdy czas dobiega końca, klepsydra łagodnie kończy zabawę bez łez.
  > • **Piątkowy raport postępów:** co piątek na e-mail przychodzi podsumowanie, jakie tematy dziecko opanowało i gdzie warto je jeszcze wesprzeć.
  > • **Osobne profile dla całej rodziny:** własne postępy dla każdego dziecka (do 3 dzieci w standardowym pakiecie) oraz wszystkie 56 gier po polsku, angielsku i ukraińsku — bez reklam.
  >
  > **Aktualna oferta na stronie:** mogą Państwo rozpocząć od bezpłatnego okresu próbnego i sporo zaoszczędzić przy wyborze planu rocznego (lub skorzystać z bieżącej oferty sezonowej na stronie).
  >
  > **[Poznaj warunki planu Family →]**

#### E-mail 2A — Dzień 1 (Tryb zwykły, jednorazowa zniżka −20%) (`funnel.day1.promo`)
* **Temat:** `Upominek powitalny: −20% na plan Family w Pulsar Kids (przez 72 godziny)`
* **Preheader:** `Indywidualny jednorazowy kod {promo_code} naliczy się automatycznie po kliknięciu linku.`
* **Treść:**
  > Dobry wieczór!
  >
  > Przygotowaliśmy dla Państwa rodziny upominek powitalny — indywidualną zniżkę **−20%** na pierwszy okres rozliczeniowy planu **Family** w Pulsar Kids.
  >
  > Państwa jednorazowy kod rabatowy: **{promo_code}**  
  > Kod jest przypisany do Państwa konta, ważny przez **72 godziny** i obejmuje zarówno subskrypcję miesięczną, jak i roczną. Zniżka naliczy się automatycznie po kliknięciu przycisku poniżej lub można wpisać kod ręcznie na ekranie płatności.
  >
  > W planie Family odblokują Państwo indywidualne limity czasu gry dla każdego dziecka, wszystkie 56 gier edukacyjnych w 10 galaktykach oraz cotygodniowe piątkowe raporty postępów.
  >
  > Subskrypcja rozpoczyna się od bezpłatnego okresu próbnego — pierwsza płatność ze zniżką **−20%** nastąpi dopiero po jego zakończeniu.
  >
  > **[Aktywuj zniżkę −20% →]**

#### E-mail 2B — Dzień 1 (Podczas kampanii sezonowej) (`funnel.day1.campaign`)
* **Temat:** `Na stronie trwa specjalna zniżka sezonowa na plan Family`
* **Preheader:** `Korzystne warunki sezonowe dla nowych rodzin w Pulsar Kids.`
* **Treść:**
  > Dobry wieczór!
  >
  > Przypominamy, że na stronie Pulsar Kids obowiązuje obecnie specjalna zniżka sezonowa na plan **Family**.
  >
  > To świetny moment, aby odblokować wszystkie 56 gier bez reklam w 10 galaktykach, ustawić indywidualne limity czasu gry dla każdego dziecka oraz otrzymywać cotygodniowy raport w każdy piątek.
  >
  > Aktualną zniżkę oraz bezpłatny okres próbny można sprawdzić w Panelu Rodzica.
  >
  > **[Zobacz zniżkę sezonową →]**

#### E-mail 3A — Dzień 3 (Z aktywnym kodem −20%) (`funnel.day3.promo`)
* **Temat:** `Dlaczego dzieci uczą się bez stresu + przypomnienie o zniżce −20%`
* **Preheader:** `Indywidualny kod rabatowy {promo_code} wygasa dziś wieczorem.`
* **Treść:**
  > Dobry wieczór!
  >
  > Rodzice często zastanawiają się, czy dziecko nie zniechęci się po kilku dniach, gdy zadania staną się trudniejsze.
  >
  > Zaprojektowaliśmy Pulsar Kids tak, aby nauka dawała satysfakcję zamiast stresu:
  >
  > • **Błąd otwiera podpowiedź:** zamiast czerwonego krzyżyka gra pokazuje obrazkową wskazówkę, dzięki której dziecko samo dochodzi do rozwiązania.
  > • **Zbalansowane sesje:** każdy temat łączy 5 nowych zadań z 5 zadaniami powtórkowymi, co naturalnie utrwala wiedzę.
  > • **Elastyczne ustawienia czasu:** w planie Family to Państwo określają dzienny limit gry każdego dziecka, a subskrypcję można anulować dwoma kliknięciami.
  >
  > **Przypomnienie o zniżce:** Państwa indywidualny kod **{promo_code}** na **−20%** jest ważny jeszcze tylko dziś wieczorem. Można go aktywować automatycznie przyciskiem poniżej lub wpisać ręcznie na ekranie płatności przed rozpoczęciem bezpłatnego okresu próbnego.
  >
  > **[Zastosuj zniżkę −20% →]**

#### E-mail 3B — Dzień 3 (Podczas kampanii sezonowej) (`funnel.day3.campaign`)
* **Temat:** `Dlaczego dzieci uczą się bez stresu + aktualna zniżka na plan Family`
* **Preheader:** `Podpowiedź zamiast czerwonego krzyżyka oraz oferta sezonowa na stronie.`
* **Treść:**
  > Dobry wieczór!
  >
  > Rodzice często zastanawiają się, czy dziecko nie zniechęci się po kilku dniach, gdy zadania staną się trudniejsze.
  >
  > Zaprojektowaliśmy Pulsar Kids tak, aby nauka dawała satysfakcję zamiast stresu:
  >
  > • **Błąd otwiera podpowiedź:** zamiast czerwonego krzyżyka gra pokazuje obrazkową wskazówkę, dzięki której dziecko samo dochodzi do rozwiązania.
  > • **Zbalansowane sesje:** każdy temat łączy 5 nowych zadań z 5 zadaniami powtórkowymi, co naturalnie utrwala wiedzę.
  > • **Elastyczne ustawienia czasu:** w planie Family ustawiają Państwo własny limit gry dla każdego dziecka i otrzymują piątkowe raporty postępów.
  >
  > **Przypomnienie o ofercie:** na stronie Pulsar Kids nadal obowiązuje specjalna zniżka sezonowa na plan Family z bezpłatnym okresem próbnym.
  >
  > **[Zobacz zniżkę na stronie →]**

#### E-mail 4 — Dzień 7 (`funnel.day7`)
* **Temat:** `Pierwszy tydzień w Pulsar Kids oraz oferta na plan Family`
* **Preheader:** `{week_preheader_pl}`
* **Treść:**
  > Dobry wieczór!
  >
  > Minął tydzień od rejestracji w Pulsar Kids. {week_summary_pl}
  >
  > Państwa konto pozostaje w bezpłatnym planie **„Podstawowy”** — zawsze można wrócić na 15 minut wspólnej gry dziennie.
  >
  > Gdy zechcą Państwo odblokować indywidualne limity czasu gry dla każdego dziecka, osobne profile oraz piątkowe raporty postępów, na stronie czeka korzystna oferta na plan roczny **Family** (oraz bieżące warunki sezonowe) z bezpłatnym okresem próbnym.
  >
  > To ostatnia wiadomość w naszej serii powitalnej. Dziękujemy, że są Państwo z nami!
  >
  > **[Zobacz ofertę na stronie →]**

---

## 10. Технічний чекліст реалізації для Claude Code

1. **БД (`ensureSchema`):**
   * Створити таблицю `wk_funnel_emails (parent_id, step, variant, promo_code, outbox_id, triggered_by, sent_at)` (PRIMARY KEY `(parent_id, step)`). Окрему таблицю промокодів у БД **не створювати** — використовуємо Stripe Promotion Codes API.
   * Додати у `wk_parents` колонку `manual_funnel_started_at TIMESTAMPTZ` (nullable) та зберегти дату впровадження фічі `funnel_enabled_since = now()` у `wk_settings` при першому запуску міграції, щоб старі акаунти (`created_at < funnel_enabled_since`) не зачіпалися автоматично без ручного запуску з адмінки.
2. **Налаштування Stripe (`scripts/stripe-setup.mjs` та `StripeBillingService`):**
   * Забезпечити наявність базового купона `PK_FUNNEL_WELCOME_20` (`percent_off = 20`, `duration = once`, `metadata.app = pulsar-kids`) у sandbox та live Stripe.
   * Реалізувати створення одноразового `PromotionCode` (`PK-XXXXXX`, `max_redemptions = 1`, `expires_at = +72h`, `metadata.owner_parent_id`) при відправці `DAY_1` у звичайному режимі.
3. **Бекенд — розсилка (`api/src/main/java/com/pulsarkids/api/mail/`):**
   * `FunnelRules`: єдиний розрахунок вечірнього вікна `18:00 – 20:30` у `ZoneId` батьків для кроків `DAY_0`, `DAY_1`, `DAY_3`, `DAY_7` відносно `anchorTime` (`created_at` для нових або `manual_funnel_started_at` для запущених вручну), а також метод `forecastRemainingSteps(...)` для таймлайну в адмінці.
   * `FunnelEmailService` + `MailScheduler`: фільтрація за `created_at >= funnel_enabled_since OR manual_funnel_started_at IS NOT NULL`, перевірка `Basic` плану та `offer_emails = true`, вибір гілки `PROMO_20` vs `CAMPAIGN` через `ShowcaseService`, постановка в `wk_mail_outbox` з UTM-мітками та `List-Unsubscribe`.
4. **Бекенд — промокоди, білінг-саммарі та адмін-таймлайн (`api/billing/` та `api/admin/`):**
   * `POST /api/billing/promo/validate` — перевірка активного `PromotionCode` у Stripe, відповідності `owner_parent_id` та відсутності активної сезонної кампанії.
   * `POST /api/billing/checkout` — передача `promotion_code` у Stripe Checkout `SessionCreateParams`.
   * `GET /api/billing/status` — повернення `activeDiscount` (код, відсоток, сума першого/поточного платежу зі знижкою, дата та сума наступного регулярного списання) із Stripe `Subscription` / `Invoice.upcoming`.
   * `GET /api/admin/accounts/{parentId}/mail-timeline` — єдиний хронологічний список надісланих/зафейлених повідомлень (`wk_mail_outbox` + текст помилки + статус промокоду зі Stripe) та запланованих майбутніх листів.
   * `POST /api/admin/mail-outbox/{outboxId}/retry` — повторна відправка зафейленого повідомлення (`FAILED`).
   * `POST /api/admin/accounts/{parentId}/funnel/trigger` — ручний запуск серії (`START_SEQUENCE`) або негайна відправка кроку (`SEND_NOW`) для будь-якого акаунта (включно зі старими).
5. **Фронтенд (`game/`):**
   * Глобальний перехоплювач `?promo=...` при старті додатка зі збереженням у `sessionStorage` (`pk_active_promo`) крізь логін/реєстрацію.
   * UI-блок на екрані Paywall / `CheckoutStep`: автозастосування з `pk_active_promo` + кнопка «Маєте промокод?» із полем ручного вводу, миттєвим перерахунком ціни та можливістю скинути код.
   * Блок `activeDiscount` у верхньому саммарі білінгу в батьківській панелі (`/parents/parent/billing`).
   * Компонент **«Таймлайн розсилки»** у картці розкриття акаунта в адмін-панелі (`/admin/accounts`) із кнопкою **«Переслати ще раз»** біля зафейлених листів та кнопками **ручного запуску розсилки**.
6. **Тести:**
   * Unit-тести `FunnelRulesTest` (вечірнє вікно `18:00–20:30`, захист старих акаунтів до `funnel_enabled_since`, ручний старт `manual_funnel_started_at`, таймзони).
   * Integration-тести `FunnelEmailTest`, `StripePromoCodeTest` та `AdminMailTimelineTest` (генерація одноразового `PK-XXXXXX`, блокування чужого `owner_parent_id`, повторна відправка `FAILED`-листа та ручний тригер з адмінки).