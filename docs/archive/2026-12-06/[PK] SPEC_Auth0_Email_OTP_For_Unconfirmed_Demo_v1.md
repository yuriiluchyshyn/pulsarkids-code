# [PK] SPEC: Гібридний вхід Auth0 — Passwordless Email OTP (6-значний код) для демо-акаунтів та пароль / Google для зареєстрованих

* **Статус:** Погоджено власником (2026-12-06) · Готово до імплементації (`inbox-processor`)
* **Область коду:** `game/` (`Auth0Login.tsx`, `CheckoutStep.tsx`), `website/` (`demo.ts`), `api/` (`DemoService.java`, `Auth0.java`, `AccountService.java`), `scripts/auth0/` (налаштування Dashboard та шаблони листів OTP)
* **Базові документи проєкту:**
  * `docs/architecture/demo-access.md` (поточна реалізація демо через `wk_parents.confirmed_at IS NULL`)
  * `docs/specs/features/email-demo-access.feature` (бізнес-сценарії демо та підтвердження)
  * `docs/architecture/api-code-implementation/external-services.md` (Auth0: «чужий сервіс робить сам усе, що вміє — ми не дублюємо»)

---

## 1. Проблема та продуктова мета

### 1.1. Що є зараз (`docs/architecture/demo-access.md`)
1. Відвідувач вводить лише `email` на сайті → створюється непідтверджений акаунт у `wk_parents` (`confirmed_at = NULL`) + дитина «Зірочка», і гра відкривається одразу.
2. Але якщо батьки закрили вкладку, відкрили інший пристрій або перейшли до оплати (`confirm_required`), натискання **«Підтвердити акаунт»** веде на `parent-login?signup=1&email=...`, де Auth0 вимагає **створити пароль і натиснути посилання підтвердження в листі**.
3. Для користувачів зі звичайними поштовими скриньками (`ukr.net`, `i.ua`, `wp.pl`, `outlook.com`, без входу через Google в 1 клік) вигадування пароля та очікування посилання створює зайве тертя для простого продовження гри або першої оплати.

### 1.2. Цільова поведінка (два потоки без власних «костилів»)
Відповідно до правила архітектури (*«Вхід — Auth0: підтвердження адреси, код входу, вхід — листи й сторінки Auth0, ніколи наш код»*), ми використовуємо вбудований механізм **Auth0 Passwordless Email OTP** (одноразовий 6-значний код на пошту):

1. **Якщо акаунт уже підтверджений (`confirmed_at IS NOT NULL` — зареєстровані батьки):**
   * Відкривається стандартний вхід Auth0 (**пароль або Google**), як і раніше.
2. **Якщо це демо-акаунт (`confirmed_at IS NULL`) або користувач тисне «Підтвердити акаунт» / входить повторно в демо (`demo_exists`):**
   * Auth0 відкривається в режимі **Email OTP (`connection=email`)** з підставленою поштою (`login_hint=<email>`).
   * Auth0 сам надсилає **6-значний код підтвердження** на будь-яку пошту (локалізованим шаблоном `uk` / `en` / `pl`).
   * Батьки вводять 6 цифр → Auth0 повертає `id_token` з `email_verified: true` → наш `LoginController` викликає `AccountService.confirm`, ставить `confirmed_at = now()`, і **вся історія дитини («Зірочки» або перейменованого профілю), ключі та налаштування залишаються на місці без жодного пароля**.

---

## 2. Налаштування Auth0 та шаблонів листів (`scripts/auth0/` + Dashboard)

### 2.1. Вмикання Passwordless Email (Code) у тенанті Auth0
У панелі керування Auth0 (`dev-7l08kilgmxhlt387.us.auth0.com` / `auth.pulsarkids.com`):
1. **Authentication → Passwordless → Email:** увімкнути перемикач, обрати режим **Code** (6-значний одноразовий код, термін дії 5–10 хв; **не** Magic Link, щоб лист не викидав зі вбудованого браузера або мобільного додатка).
2. **Applications → Pulsar Kids (SPA) → Connections:** увімкнути `email` (Passwordless) поруч із `Username-Password-Authentication` та `google-oauth2`.
3. **Authentication → Authentication Profile (опційно для кнопки «Увійти» з нуля):**
   * Залишити за замовчуванням `Username-Password-Authentication` + `google-oauth2` для звичайного входу зареєстрованих користувачів;
   * А при явному переході з демо (`otp=1` / `demo=1`) передавати в `authorize` параметр `connection: 'email'` та `login_hint: email`, щоб екран вводу 6-значного коду відкривався одразу без вибору способу входу.

### 2.2. Локалізація листа з 6-значним кодом (`scripts/auth0/emails/`)
Згідно з вимогами проєкту (`TC-LOGINLANG-004` та `architecture-docs`), лист із кодом має приходити тією мовою (`uk`, `en`, `pl`), якою батьки почали демо:
1. У шаблоні листа Auth0 Passwordless Email (`scripts/auth0/emails/` + `scripts/auth0/emails.sh`) використати Liquid-розмітку Auth0 (`{% if user.user_metadata.lang == 'pl' %} ... {% elsif user.user_metadata.lang == 'en' %} ... {% else %} ... {% endif %}` або `request.language` / `ui_locales`) із виводом змінної `{{ code }}`:
   * **`uk`:** Тема: `Ваш код входу в Pulsar Kids: {{ code }}` · Текст: коротке пояснення + великий 6-значний код + логотип Pulsar Kids.
   * **`en`:** Тема: `Your Pulsar Kids verification code: {{ code }}`.
   * **`pl`:** Тема: `Twój kod logowania do Pulsar Kids: {{ code }}`.
2. Синхронізувати шаблон у Auth0 через `scripts/auth0/emails.sh` (спочатку перевірити рендер локально через `node scripts/auth0/emails/build.mjs`).

---

## 3. Зміни у фронтенді та бекенді

### 3.1. Фронтенд сайту (`website/src/scripts/demo.ts`)
Коли відвідувач вводить email у вікно/поле демо (`POST /api/demo/start`):
* **Якщо відповідь `account_exists (409)`** *(підтверджений акаунт із паролем/Google уже існує)*:
  * Повідомлення: *«Акаунт із цією поштою вже є»* + кнопка **«Увійти в кабінет батьків»** → веде на `/parents/parent-login?email=<email>` (стандартний вхід Auth0: пароль / Google).
* **Якщо відповідь `demo_exists (409)`** *(демо з цією адресою вже почали в іншому браузері / вкладці, `confirmed_at IS NULL`)*:
  * Повідомлення: *«Демо з цією адресою вже почали. Введіть код із пошти, щоб продовжити гру»* + кнопка **«Отримати код на пошту →»** → веде на `/parents/parent-login?otp=1&email=<email>` (без вимоги вигадувати пароль!).

### 3.2. Фронтенд порталу та кабінету (`game/`)
1. **`game/src/pages/auth/Auth0Login.tsx`:**
   * Додати підтримку query-параметра `otp=1` (поряд із існуючими `signup=1`, `email=...`, `lang=...`).
   * Якщо `otp=1` і передано `email`: викликати `loginWithRedirect` з параметрами:
     * `authorizationParams: { connection: 'email', login_hint: email, ui_locales: lang }` (плюс збереження `plan`, `period`, `children`, `offer` у `appState` / URL повернення, як це вже працює для `CheckoutStep`).
   * Якщо `otp=1` не передано (звичайний клік «Увійти» або «Створити акаунт батьків»): поведінка лишається без змін (стандартний Universal Login: пароль / Google).
2. **`game/src/components/paywall/CheckoutStep.tsx` та банер «Зберегти прогрес» у демо-кабінеті:**
   * Коли демо-батьки натискають **«Підтвердити акаунт»** перед оплатою або **«Зберегти прогрес»** у кабінеті/меню гри, посилання веде на `/parents/parent-login?otp=1&email=<адреса_демо>&plan=...&period=...&children=...&offer=...` (з можливістю на екрані входу перемкнутися на «Увійти з паролем або Google», якщо користувач хоче використати Google).

### 3.3. Бекенд (`api/`)
1. **`Auth0.java` та `LoginController`:**
   * Перевірити, що при верифікації JWT від Auth0 Passwordless Email (`sub` починається з `email|...`) коректно зчитуються `email` та `email_verified = true` (для Passwordless Email OTP Auth0 автоматично виставляє `email_verified: true` після вводу 6-значного коду).
   * `AccountService.confirm` знаходить існуючий непідтверджений рядок у `wk_parents` за `email_key`, проставляє `confirmed_at = now()`, повертає `created = true` (для аналітики `CompleteRegistration` / `sign_up`) і **зберігає профіль дитини («Зірочку») та весь прогрес**.
2. **Оновлення статусу відповіді в `DemoService.java` (за потреби):**
   * Переконатися, що `DemoService.start` чітко розрізняє `account_exists` (`confirmed_at != null` → вхід за паролем/Google) та `demo_exists` (`confirmed_at == null` → вхід за 6-значним OTP-кодом).

---

## 4. Оновлення бізнес-специфікацій і тест-кейсів

1. **`docs/specs/features/email-demo-access.feature`:**
   * Оновити сценарії правила *«Чужа адреса не відкриває чужого акаунта»* та *«Підтвердити акаунт — лише перед оплатою»*: уточнити, що підтвердження непідтвердженого демо (`demo_exists` або перед оплатою) відбувається через 6-значний одноразовий код на пошту (Email OTP) без створення пароля, тоді як підтверджений акаунт (`account_exists`) веде на звичайний вхід (пароль / Google).
2. **`docs/test-cases/site/email-demo.md` (`TC-DEMO-004`, `TC-DEMO-005`):**
   * Зафіксувати перевірку двох шляхів:
     * `account_exists` → форма Auth0 з паролем / Google;
     * `demo_exists` та «Підтвердити акаунт» перед оплатою → Auth0 Email OTP (6 цифр із листа мовою `uk`/`en`/`pl`) → повернення в кабінет / оплату зі збереженим прогресом дитини.
3. **`docs/architecture/demo-access.md`:**
   * Дописати секцію про Passwordless Email OTP для непідтверджених демо-акаунтів.

---

## 5. План виконання та критерії приймання

1. **Етап 1 (Специфікація та шаблон листа Auth0):**
   * Узгодити правку в `docs/specs/features/email-demo-access.feature` із власником.
   * Оновити шаблон Passwordless Email OTP (`uk` / `en` / `pl`) у `scripts/auth0/emails/` та вивантажити в Auth0 через `scripts/auth0/emails.sh` (із ручним вмиканням `Passwordless → Email (Code)` у Auth0 Dashboard, якщо Management API потребує підтвердження).
2. **Етап 2 (Фронтенд `website/` та `game/`):**
   * Додати `otp=1` (`connection: 'email'`, `login_hint`) у `game/src/pages/auth/Auth0Login.tsx`.
   * Оновити посилання «Отримати код на пошту →» при `demo_exists` у `website/src/scripts/demo.ts` та «Підтвердити акаунт» у `CheckoutStep.tsx` / демо-кабінеті.
3. **Етап 3 (Бекенд `api/` та верифікація):**
   * Перевірити обробку `sub = email|...` у `Auth0.java` + `AccountService.confirm` (unit/BDD-тест у `DemoSteps` / `ApiTest`).
   * Прогнати `npm test`, `./mvnw test` у `api/`, перевірити на `dev` вхід за 6-значним кодом на звичайну пошту (`ukr.net` / `yopmail`) і переконатися, що дитина «Зірочка» та її прогрес зберігаються без пароля.