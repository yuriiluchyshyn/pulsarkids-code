# Реєстрація з реклами Meta зараховується рекламі

Область: parents
Код: `game/src/core/app/adClick.ts`, `game/src/pages/auth/Auth0Login.tsx`, `game/src/components/parent/AdConsentBar.tsx`, `scripts/auth0/actions/remember-ad-click.js` (ставить `scripts/auth0/emails.sh actions`), `api/…/web/StateController.java` (`/api/state/ad-consent`)
Специфікація: `docs/specs/features/ad-click-attribution.feature`

Автоматично: `node --test scripts/auth0/actions/remember-ad-click.test.mjs` (що Auth0 зберігає, віддає й стирає). Решта — тут, вручну: у тестах гри Auth0 вимкнено.

Як дивитися: Meta Events Manager → піксель → «Перевірити події» (Test events) або «Огляд» → `CompleteRegistration`, джерело «Сервер», параметр `fbc`; Auth0 Dashboard → User Management → Users → користувач → `app_metadata.fbc`.

## TC-ADC-001 — клік іде в Auth0

- **Пріоритет:** P1
- **Тип:** manual
- **Передумови:** продакшн або dev з Auth0; нова пошта
- **Кроки:** відкрити `/parents/parent-login?signup=1&fbclid=IwAR3xTest12345`; на формі Auth0 подивитися адресу.
- **Очікування:** у адресі `/authorize` є `ext-fbc=fb.1.<13 цифр>.IwAR3xTest12345`. Після реєстрації в Auth0 у користувача `app_metadata.fbc` з тим самим значенням.

## TC-ADC-002 — Україна: пошту підтверджено в іншому браузері

- **Пріоритет:** P1
- **Тип:** manual
- **Передумови:** продакшн; телефон в Україні; реклама або посилання з `fbclid`, відкрите в застосунку Facebook
- **Кроки:**
  1. У вбудованому браузері Facebook зареєструватися поштою.
  2. Відкрити лист «Підтвердіть пошту» в поштовому застосунку — сторінка відкриється в Safari/Chrome.
  3. Увійти там (кабінет відкривається).
- **Очікування:** смуги згоди немає; у Events Manager за кілька хвилин — `CompleteRegistration` з сервера з `fbc`; у звіті кампанії — лід (до кількох годин).

## TC-ADC-003 — Польща: лише після згоди

- **Пріоритет:** P1
- **Тип:** manual
- **Передумови:** як TC-ADC-002, але з Польщі (або VPN PL)
- **Кроки:** 1–3 як у TC-ADC-002; потім «Дозволити» на смузі внизу кабінету. Окремо інший акаунт — «Ні».
- **Очікування:** до «Дозволити» в Meta нічого; після — `CompleteRegistration` з `fbc`. На «Ні» — нічого, смуга більше не з'являється на цьому пристрої.

## TC-ADC-004 — без реклами і з відмовою

- **Пріоритет:** P2
- **Тип:** manual
- **Кроки:** а) реєстрація без `fbclid`; б) на сайті в «Налаштуваннях cookie» вимкнути рекламні, потім реєстрація з `fbclid`.
- **Очікування:** в обох випадках в адресі Auth0 немає `ext-fbc`, в акаунті немає `app_metadata.fbc`.

## TC-ADC-005 — клік старший за тиждень

- **Пріоритет:** P3
- **Тип:** manual
- **Передумови:** в Auth0 у тестового користувача вручну `app_metadata.fbc` = `fb.1.<час 8 днів тому в мс>.IwAR3xTest12345`
- **Кроки:** увійти цим користувачем.
- **Очікування:** `app_metadata.fbc` зник; у кабінеті смуги згоди немає; у Meta нічого.
