# Листи: черга, щотижневий дайджест, підписки

Модуль листів API — `api/src/main/java/com/pulsarkids/api/mail/` — окремий пакет зі своїми адресами, правилами, таблицями й планувальником. **Кожен** лист Pulsar Kids іде через нього: дайджести й запрошення — через чергу, решта (рахунки, листи з сайту власнику, відповіді) — одразу через `MailSender`. Усі записуються в журнал листування, і разом із вхідними листами на `hello@` власник бачить їх в адмінці «📬 Пошта».

## Відправник

- Батькам і родинам — **`Pulsar Kids <hello@pulsarkids.com>`** (`MAIL_FROM`; рішення власника 2026-11-20). Окремо реєструвати адресу в Resend не треба: там підтверджено весь домен `pulsarkids.com` (Resend → Domains). Відповіді батьків ідуть на `hello@` → ImprovMX → Gmail власника і копія в Resend Inbound → «📬 Пошта».
- Пересилання листів із форми сайту власнику — `FEEDBACK_FROM` = `Pulsar Kids <feedback@pulsarkids.com>` (з 2026-11-23; до того стояла тестова `onboarding@resend.dev`, яка доходить лише до власника акаунта Resend).

## Скриньки: де що налаштовано

Окремих поштових скриньок немає — адреса `…@pulsarkids.com` це псевдонім. Три сервіси:

| Сервіс | Що робить | Де |
|---|---|---|
| **ImprovMX** (безкоштовний план) | приймає листи на домен і пересилає | app.improvmx.com → `pulsarkids.com` → Aliases |
| **Resend** | відправляє від імені домену з DKIM (підтверджено весь домен — будь-яка адреса `@pulsarkids.com`) | resend.com → Domains |
| **Gmail власника** | читання й відповіді («Надсилати пошту як» через `smtp.resend.com`, див. нижче) | Gmail → Облікові записи та імпорт |

Псевдоніми ImprovMX (стан на 2026-11-23):

| Псевдонім | Куди | Навіщо |
|---|---|---|
| `hello` | Gmail власника | адреса для батьків (`MAIL_FROM`, `CONTACT_EMAIL`); **адреси Resend Inbound у ньому ще немає** — тому вхідні листи в «📬 Пошта» не потрапляють, лише в Gmail (як додати — «Як підключити вхідні») |
| `*` (catch-all) | Gmail власника | будь-яка інша адреса: `feedback@` і всі нові (`support@`, `info@`…) приймають листи без окремого псевдоніма |

**Нова адреса** (напр. `support@`): приймати — вже працює через `*`; окремий псевдонім потрібен лише щоб пересилати її інакше. Відповідати з неї в Gmail — «Надсилати пошту як» з тими ж SMTP-даними, що й `hello@` (ключ `gmail-hello`), інакше лист піде без DKIM `pulsarkids.com`. Сервер відправляє з неї — лише через змінну (`MAIL_FROM` / `FEEDBACK_FROM`) і `./scripts/deploy.sh prod env`. Логотип — лише в адрес з акаунтом Google (зараз тільки `hello@`, див. «Логотип відправника»). Нову адресу записати в таблицю вище.

## Домен і листи з Gmail (SPF, DKIM, DMARC)

Великі поштовики (Yahoo, Gmail, Outlook) приймають лист від `@pulsarkids.com` лише з підписом **DKIM нашого домену**; SPF сам по собі не рахується. Тому **кожен** лист від `@pulsarkids.com` має виходити через Resend — і з сервера, і з Gmail власника.

| Запис (Route 53, зона `Z0968984125QT640LUNFP`) | Значення | Навіщо |
|---|---|---|
| `pulsarkids.com` MX | `mx1/mx2.improvmx.com` | вхідна пошта → ImprovMX → Gmail власника + Resend Inbound |
| `pulsarkids.com` TXT | `v=spf1 include:spf.improvmx.com include:_spf.google.com ~all` | SPF кореня (пересилання ImprovMX) |
| `resend._domainkey.pulsarkids.com` TXT | `p=MIGf…` (ключ Resend) | **DKIM** — підпис усіх листів, що йдуть через Resend |
| `send.pulsarkids.com` MX + TXT | `feedback-smtp.eu-west-1.amazonses.com`, `v=spf1 include:amazonses.com ~all` | адреса повернень Resend (SPF для неї) |
| `_dmarc.pulsarkids.com` TXT | `v=DMARC1; p=none; rua=mailto:hello@pulsarkids.com` | DMARC (з 2026-11-23): нічого не блокує, звіти на `hello@`; вимога Gmail/Yahoo для розсилок |

`_dmarc` додано напряму через API Route 53 — у `infra/` (Terraform, лише `import`) його ще треба імпортувати. Коли звіти покажуть, що чужих відправників немає, `p=none` можна підняти до `p=quarantine`.

### Чому повертався лист із Gmail (2026-11-23)

Gmail власника надсилав від `hello@pulsarkids.com` («Надсилати як») своїми серверами (`209.85.x.x`) з підписом DKIM `gmail.com`. Yahoo відповів `550 5.7.9 … Yahoo requires this sender to authenticate with DKIM. SPF alone is not sufficient`. Рішення — Gmail надсилає `hello@` через SMTP Resend, і лист отримує DKIM `pulsarkids.com`.

### Як налаштувати Gmail (власнику, один раз)

Ключі API Claude у форми не вводить — це кроки власника.

1. **Resend** → [API Keys](https://resend.com/api-keys) → **Create API key**: назва `gmail-hello`, Permission **Sending access**, Domain **pulsarkids.com**. Скопіювати `re_…` (показується один раз). Ключ сервера (`RESEND_API_KEY` у `.secrets/aws/api.env`) **не чіпати й не використовувати** для Gmail — окремий ключ можна відкликати, не зупиняючи листи сервера.
2. **Gmail** → ⚙️ → Усі налаштування → **Облікові записи та імпорт** → «Надсилати пошту як» → біля `hello@pulsarkids.com` **змінити дані** → Далі:
   - SMTP-сервер `smtp.resend.com`, порт `465`, **SSL**;
   - ім'я користувача `resend`, пароль — ключ `re_…`.
   Зберегти зміни. (Якщо `hello@` там ще немає — «Додати іншу адресу», ті самі поля; Gmail надішле код підтвердження на `hello@`, він прийде через ImprovMX у той самий Gmail.)
3. **Перевірити**: надіслати з Gmail від `hello@` лист на будь-яку адресу Yahoo чи Outlook → у отриманому листі «Показати оригінал» має бути `DKIM: PASS` з доменом `pulsarkids.com` і `DMARC: PASS`. Лист піде й через ліміт Resend (100 на день на безкоштовному плані — спільний із сервером, `MAIL_DAILY_LIMIT`).

### Перевірка DNS

```bash
for n in pulsarkids.com _dmarc.pulsarkids.com resend._domainkey.pulsarkids.com send.pulsarkids.com; do
  echo "== $n"; dig @ns-411.awsdns-51.com +short TXT $n; done
```

Питати авторитетний сервер (`ns-411.awsdns-51.com`): локальний DNS може тримати стару порожню відповідь.

## Логотип відправника (аватар у поштовику)

Поштовик показує біля «Pulsar Kids» картинку, лише якщо знає її для адреси відправника; інакше — першу літеру адреси («h»). Кодом листа (HTML, заголовки) цього не задати.

**Як є зараз (з 2026-11-23): акаунт Google на `hello@pulsarkids.com`** з фото профілю — логотипом. Це звичайний безкоштовний акаунт Google з наявною адресою (не Gmail-скринька і не Workspace): пошта як і раніше йде через ImprovMX і Resend, MX-записи не змінювались. Ім'я в акаунті — «Pulsar Kids»; власник акаунта — власник проєкту (його дата народження, пароль у нього). Фото бачать отримувачі в **Gmail** (з'являється за кілька годин — день-два); Apple Mail, Outlook і Yahoo його не бачать.

- Картинка — `packages/brand/assets/email-avatar-1024.png` (1024×1024, квадрат без заокруглень, планета зменшена до 84 %, щоб усе влізло в коло Gmail), джерело — `email-avatar.svg` (з `favicon.svg`; PNG: `rsvg-convert -w 1024 -h 1024 email-avatar.svg -o email-avatar-1024.png`). Зміна логотипу — нова картинка тут і знову в профілі акаунта (myaccount.google.com → «Особиста інформація» → «Зображення профілю», під `hello@`).
- `feedback@pulsarkids.com` акаунта Google не має: її листи бачить лише власник.

**BIMI (логотип у всіх поштовиках) — не зроблено, свідомо.** Потрібні: DMARC `p=quarantine` або `reject` (зараз `p=none`, див. вище), логотип у SVG Tiny PS, запис `default._bimi.pulsarkids.com`. Без сертифіката логотип покажуть лише Yahoo/AOL; Gmail і Apple вимагають **VMC** (≈1000–1600 $/рік, потрібна зареєстрована торгова марка — її немає) або **CMC** (≈1000 $/рік, логотип має бути публічно на сайті щонайменше 12 місяців — сайт молодший). Ціни приблизні, перевірити перед купівлею. Повернутись — коли DMARC буде `quarantine` і з'явиться торгова марка або мине рік.

## Як влаштовано

```
DigestService / будь-який модуль ──queue──► wk_mail_outbox (pending)
                                                │  MailScheduler: щохвилини, лише MAIL_SENDING=on
                                                ▼
                                      MailOutbox.dispatch ──► Resend (core/Mail: text + html + List-Unsubscribe)
                                                │
                                   sent · failed (5 спроб) · skipped (батьки відписались)
```

- **Черга в базі, а не SQS/Lambda/SES.** Рішення власника від 2026-11-20: Resend уже налаштований на домені, а черга в Postgres дає те саме — лист переживає перезапуск, недоступний Resend пробується ще раз, запит батьків не чекає на пошту. Пам'яті сервера (2 GB) не додає. Перейти на SES — це замінити один виклик у `MailOutbox.dispatch`.
- **`wk_mail_outbox`** — лист записано повністю (тема, текст, HTML, адреса відписки) до відправки. Статуси `MailStatus`: `pending` → `sent` | `failed` (після 5 спроб; пауза між спробами 5 · n² хв) | `skipped` (перед відправкою акаунт перевіряють ще раз: відписались або акаунт вимкнено). Зберігаються 90 днів.
- **Ліміт** — `MAIL_DAILY_LIMIT` листів за 24 години (100 — безкоштовний план Resend на день); решта чекає.
- **Планувальник** `MailScheduler` (Spring `@Scheduled`, не lazy) працює лише там, де `MAIL_SENDING=on` — у production. На dev (копія бази з реальними адресами) і в тестах листи тільки накопичуються. Перші запуски — через 2–3 хв після старту: старт API не торкається бази.
- **Тексти** — `messages{,_uk,_pl}.properties`, ключі `mail.*` (`MailText`, `DigestSubject`), мовою кабінету батьків (`wk_parents.lang`), інакше країни (UA → uk, PL → pl), інакше англійською. HTML — одна вузька колонка з inline-стилями, без картинок (`MailHtml`), поруч текстова версія.

## Журнал листування й вхідні листи («📬 Пошта»)

- **`wk_mail_log`**: кожен лист, наш (`out`: тип `MailKind`, від кого, кому, тема, текст, HTML, назви вкладень, id Resend, `sent`/`failed`) і отриманий (`in`). `address` — інша сторона розмови: для пересланого листа з сайту — той, хто писав. Розмова — усі листи з однією адресою; акаунт знаходиться за поштою. Зберігається 24 місяці.
- **Вхідні** (Resend Inbound): ImprovMX пересилає `hello@pulsarkids.com` у Gmail **і** на адресу отримання Resend (`…@<id>.resend.app`, DNS не потрібен). Resend кличе `POST /api/mail/inbound` (подія `email.received`, підпис Svix — `RESEND_INBOUND_SECRET`, `WebhookSignature`; старші за 5 хв і без підпису відкидаються). Сервер читає сам лист (`GET https://api.resend.com/emails/receiving/{id}`) і кладе його в журнал; той самий лист двічі не зберігається. Файли — лише назви: самі вони в Gmail і 30 днів у Resend. На безкоштовному плані Resend вхідні рахуються в 3000 листів на місяць.
- **Адмінка «📬 Пошта»** (`/admin/mail`, `MailboxPage`): «💬 Листування» — розмови (адреса, акаунт, остання тема, надіслано/отримано, непрочитані — і лічильник біля розділу), розмова з текстами листів (HTML — у пісочниці `iframe sandbox`, без скриптів і завантажень) і відповідь, що йде з `hello@` і лягає в ту саму розмову; «📤 Черга» — черга дайджестів (колишні «Звіти → Листи»).

### Як підключити вхідні (власнику, один раз)

1. **Resend** → Emails → вкладка **Receiving** → ⋯ → **Receiving address**: скопіювати адресу виду `inbox@<id>.resend.app` (частину до `@` можна будь-яку).
2. **ImprovMX** (app.improvmx.com → домен `pulsarkids.com` → Aliases): у псевдонімі `hello` поле «Forwards to» — твій Gmail **і** через кому адреса з п. 1. Зберегти. (Якщо тариф не дає двох адрес — написати, зробимо через піддомен.)
3. **Resend** → **Webhooks** → Add endpoint: `https://api.pulsarkids.com/api/mail/inbound`, подія **email.received** → Create. Скопіювати **Signing secret** (`whsec_…`).
4. Додати в `.secrets/aws/api.env` рядок `RESEND_INBOUND_SECRET=whsec_…` і задеплоїти змінні: `./scripts/deploy.sh prod env`.
5. Перевірити: написати лист на `hello@pulsarkids.com` з особистої пошти → за хвилину він в адмінці «📬 Пошта» (і в Gmail, як раніше). У «📤 Черга» видно «📥 Вхідні листи підключено».

## Щотижневий дайджест

- **Коли:** п'ятниця від 18:30 за часовим поясом батьків (`wk_parents.time_zone`; гра передає `Intl…timeZone` після кожного завантаження стану; невідомий — `Europe/Warsaw`). Планувальник проходить кожні 10 хв; `wk_digest_log (parent_id, week_key)` — не більше одного листа за ISO-тиждень.
- **Що:** блок на кожну дитину, яка колись грала: виконано завдань, зароблено нагород (артефактів), пройдено кроків по галактиках, розпочато нових ігор, перша сімейна ціль. Різниця між тим, що є зараз, і знімком `wk_digest_base` (завдання, артефакти, крок кожної гри), зробленим під час попереднього листа. Нова дитина отримує знімок протягом 10 хв після появи, тож перший лист розповідає справжній тиждень.
- **Лише для Family** (власник, 2026-11-24): поки платний режим увімкнено, дайджест іде лише тим, чий план показує прогрес — Family, подарунок, засновник (`SubscriptionService.Allowance.progress` через `core/PlanPerks`). Базовий і акаунт без плану листа не отримують, але тиждень закривається, тож після переходу на Family перший лист розповідає лише свій тиждень. З вимкненим платним режимом дайджест іде всім. У «Розсилці» Базовий бачить 🔒 біля перемикача.
- **Тихий тиждень** — спокійний лист «шлях чекає на продовження», без «маскот сумує» (правило власника про рекламу: без тиску й докорів). Діти, які не грали ніколи, у лист не потрапляють.
- Правила без Spring — `mail/core/Digest` (коли, який тиждень, яка мова, різниця знімків), тест `mail/MailRulesTest`.

## Підписки й відписка

- `wk_parents.digest_emails`, `marketing_emails` (новини: нові ігри, тематичні планети), `offer_emails` (поради батькам і спеціальні пропозиції — окремий перемикач з 2026-11-25, `MailKind.OFFERS`) — усі `true` за замовчуванням, і для старих акаунтів теж (рішення власника 2026-11-20: реальних акаунтів, яких це зачепило б, немає). «Відписатися від усього» в листі вимикає всі три.
- **Кабінет:** «⚙️ Налаштування акаунта» → «✉️ Розсилка» → `/parents/parent/mail` (`MailPage`) — три перемикачі (звіт, новини, поради й пропозиції), кожен зберігається одразу: поки зберігається — маленьке колесо біля назви, потім «Збережено», що згасає; збої — там само.
- **Посилання з листа:** `pulsarkids.com/parents/parent/mail?t=<token>` — відкриває ту саму сторінку без входу, адресу замасковано. Токен (`MailTokens`) — `<id>.<HMAC JWT_SECRET>` з окремою метою; він безстроковий і **не є сесією**: відкриває лише перемикачі, ніколи кабінет.
- **Відписка одним кліком** (Gmail/Yahoo, RFC 8058): заголовки `List-Unsubscribe` / `List-Unsubscribe-Post` → `POST /api/mail/unsubscribe?t=…&kind=digest`.

## Адреси

| Адреса | Хто | Що |
|---|---|---|
| `GET/PUT /api/mail/subscriptions[?t=]` | сесія батьків або токен листа (дитяча сесія — лише `timeZone`) | `{ email, digest, marketing, offers, timeZone }` |
| `POST /api/mail/unsubscribe?t=&kind=` | поштовий клієнт | вимкнути цей вид листів |
| `POST /api/mail/unsubscribe?e=&s=` | поштовий клієнт або сторінка `/parent/mail?e=&s=` | адреса, що не є акаунтом (запрошена родина), більше не отримує листів (`wk_mail_suppressed`) |
| `POST /api/mail/inbound` | Resend (підпис Svix) | вхідний лист → журнал |
| `GET/POST /api/admin/mail` | `x-admin-key` | черга (`GET`), розмови (`?part=threads`), розмова (`?address=`); `preview`, `retry`, `answer` (відповідь із `hello@`), `read` |

Адмінка: «📬 Пошта» → «📤 Черга» (`MailOutboxPage`).

## Змінні середовища

`RESEND_API_KEY` (без нього листи чекають), `MAIL_FROM` (відправник листів родинам; без неї `Pulsar Kids <hello@pulsarkids.com>`), `RESEND_INBOUND_SECRET` (вхідні), `FEEDBACK_FROM` (пересилання власнику), `FEEDBACK_TO` (куди перегляд дайджесту й пересилання), `PARENTS_URL` (адреса кабінету в листах; без неї — `https://pulsarkids.com/parents`), **`MAIL_SENDING=on`** (лише production), `MAIL_DAILY_LIMIT` (100).

## Що далі

- Реферальні запрошення вже йдуть цією чергою (`MailKind.REFERRAL`, `referrals.md`).
- Web-Push батькам — `docs/future/architecture/web-push.md`.
- BIMI — логотип відправника в усіх поштовиках (умови й ціна — «Логотип відправника» вище).

Тест-кейси: `docs/test-cases/parents/mail.md` (TC-MAIL-001…010). Тести: `ApiTest.theWeeklyDigestTellsTheWeekOnFridayEveningOnceAndCanBeSwitchedOff`, `ApiTest.aLetterToHelloIsKeptInItsConversationAndTheOwnerAnswersFromHello`, `mail/MailRulesTest`.
