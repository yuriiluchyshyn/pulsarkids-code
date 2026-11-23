# Технічна специфікація (PRD & Architecture Spec v3.0)
**Модуль:** Реферальна механіка «Поділися з другом», мультиканальне надсилання (AWS SQS/Lambda Email, Native SMS з номера батьків, QR, Copy, Messenger Share) та ексклюзивні об'єкти на планеті («Землі знань»)
**Продукт:** Pulsar Kids (`pulsarkids.com`)
**Статус:** Готово до розробки (MVP v3.0)
**Мови інтерфейсу та комунікацій:** Українська (`uk`), Англійська (`en`), Польська (`pl`)

---

## 1. Бізнес-логіка та ігрова концепція

### 1.1. Суть механіки
На екрані планети дитини («Мій світ» / «Землі знань») у **самій верхній частині екрана** (у пріоритетній зоні видимості) розміщується виділений розділ **«Подарунки друзів»**. На **кожній** планеті розміщуються **3 унікальні мегапривабливі інтерактивні об'єкти**.

- **Умова розблокування:** Кожен із 3 об'єктів відкривається **виключно** після того, як батьки надішлють запрошення іншій сім'ї, а запрошений користувач перейде за посиланням/QR-кодом і **завершить реєстрацію акаунту та профілю дитини**.
- **Вплив на прогрес:** Об'єкти є **опціональними** (бонусними). Вони **не блокують** перехід дитини на наступну планету чи проходження навчальних модулів.
- **Масштабованість (Future-Proof):** Архітектура бази даних та реферальних токенів проєктується з підтримкою типів винагород (`reward_type`), щоб у майбутньому без зміни ядра додати реферальні знижки на підписку для батьків (`subscription_discount`), бонусні кристали тощо. На поточному етапі активний тип: `planet_landmark_unlock`.

### 1.2. Правило візуалізації та AI-генерації об'єктів планет (Промпт-специфікація для Claude)

**Архітектурний принцип візуалу об'єктів:**
- **Форма vs Стиль:** Відносно візуальної теми (`activeThemeId`: *Єдинороги, Тачки, Космос, Динозаври, Підводна, Лісова* та всі майбутні теми) **НЕ змінюється форма (силует/геометрія) об'єкта** — змінюється **лише його стилістичне забарвлення, текстури та кольорова палітра** під обрану тему.
- **Типи об'єктів за планетами:** Тип і форма самого об'єкта залежать від **порядкового номера/типу планети** (Планета 1, Планета 2, ..., Планета $N$). Для кожної нової планети, яка буде додаватися в систему в майбутньому, генеруються 3 нові унікальні типи об'єктів.

> ### 🤖 AI-TASK PROMPT ДЛЯ CLAUDE (Виконати під час імплементації та при додаванні нових планет)
> **Інструкція для Claude Code / AI-агента:**
> 1. Проаналізуй поточний список планет у конфігурації проєкту Pulsar Kids (`src/core/world/` або конфіг планет).
> 2. Для **кожної** існуючої планети (а також автоматично при додаванні нових планет у майбутньому) згенеруй по **3 унікальні ексклюзивні об'єкти** (`slotIndex: 1 | 2 | 3`) з локалізованими назвами (`uk`, `en`, `pl`), описом геометрії/форми та правилами стилістичного забарвлення під усі активні теми оформлення (зберігаючи незмінну базову форму об'єкта та змінюючи лише палітру/матеріали під тему).
> 3. Додай згенерований реєстр об'єктів у конфіг кодової бази та онови **Розділ 8 («Звіт AI-генерації об'єктів планет»)** у цьому документі (`referral_planet_landmarks_spec.md`), детально описавши:
>    - алгоритм/підхід, за яким було згенеровано об'єкти;
>    - фінальну таблицю всіх згенерованих об'єктів по кожній планеті та як саме застосовується стилістичне забарвлення тем без зміни форми.

### 1.3. To-Do (Future Feature): AI-анімації розпакування та купівлі елементів на клієнті
- **[TO-DO / BACKLOG]:** У майбутніх релізах додати систему генерації ефектних анімацій розпакування/відкриття реферальних об'єктів (а також купівлі елементів світу) безпосередньо на клієнті за допомогою AI-інструментів (процедурні шейдери / Canvas / Lottie-генерація), щоб кожне відкриття об'єкта створювало для дитини унікальний «вау-ефект».

---

## 2. User Flow та UX/UI специфікація

### 2.1. Стани об'єкта на планеті (State Machine)

1. **`LOCKED` (Закрито / Силует):**
   - Напівпрозорий магічний силует у верхньому секторі планети з іконкою «Замочок із друзями» (🔒✨).
   - *Дія при тапі:* Відкривається модальне вікно №1 (Дитячий екран заклику).

2. **`INVITE_SENT` (Запрошення надіслано — очікування реєстрації):**
   - Силует набуває м'якого золотистого/блакитного контуру.
   - З'являється дружня анімована іконка очікування: **«Чарівний конверт із крильцями / паперовий літачок»** (`🕊️✉️` / Lottie `icon_invite_flying`).
   - *Дія при тапі:* Відкривається модальне вікно стану очікування (див. розділ 2.3).

3. **`READY_TO_CLAIM` (Запрошений зареєструвався — готово до відкриття!):**
   - Об'єкт яскраво пульсує, світиться зірочками, зверху стрибає іконка **«Подарункова коробка зі стрічкою»** (`🎁✨`).
   - Паралельно батькам надходить **Web-Push сповіщення** про готовність об'єкта (див. розділ 5).
   - *Дія при тапі:* Святкова анімація розпакування (Confetti + звук фанфар `SND_SUCCESS`), і об'єкт з'являється на планеті! Статус переходить у `PLACED`.

4. **`PLACED` (Встановлено на планеті):**
   - Повноцінний анімований об'єкт на планеті (форма відповідає планеті, кольорова стилістика — активній темі).
   - *Дія при тапі:* Програє унікальну інтерактивну мікроанімацію та звук.

---

### 2.2. Покроковий сценарій модального вікна (Two-Step Slide Modal — стан `LOCKED`)

> **Правило озвучення (згідно зі Стандартом TTS v2.0):** Тексти без інтерактивної дії **не мають кнопки динаміка** — дитина натискає прямо на текст, і він озвучується (якщо озвучка не вимкнена в батьківській панелі). Кнопка динаміка `🔊` додається біля кнопок дії (`Поділитись грою`, `Надіслати ще раз` тощо).

#### Крок 1: Екран для дитини (Голосовий заклик)
- **Візуал:** Велика яскрава ілюстрація обраного об'єкта та маскот.
- **Автоматичне озвучення + Tap-to-Speak:** Одразу при відкритті вікна (або при натисканні дитиною прямо на блок тексту) озвучується мовою профілю дитини:
  - 🇺🇦 **UK:** *«Для того, щоб це було відкрито, попроси батьків, щоб вони поділились грою з друзями!»*
  - 🇬🇧 **EN:** *«To unlock this wonder, ask your parents to share the game with friends!»*
  - 🇵🇱 **PL:** *«Aby to odblokować, poproś rodziców, aby podzielili się grą ze znajomymi!»*
- **CTA-кнопка знизу:** Велика кнопка **`Поділитись грою`** (із кнопкою динаміка `🔊` поруч).

#### Крок 2: Екран для батьків (Slide Transition зліва направо)
- **Анімація переходу:** Плавний слайд зліва направо (`transform: translateX`, `300ms ease-out`).
- **Блок 1 — Відправка на Email (через AWS SQS → Lambda → SES/SNS):**
  - Поле 1: **Ім'я отримувача / дитини** (`recipient_name`, наприклад: *«Степанко»*).
  - Поле 2: **Email отримувача** (`recipient_email`).
  - Кнопка: **`Надіслати запрошення`** (після натискання ставить задачу в AWS SQS, показує «Запрошення полетіло! ✈️» та переводить об'єкт у стан `INVITE_SENT`).
- **Розділювач:** `— АБО ПОДІЛИТИСЬ ШВИДКО —`
- **Блок 2 — Копіювання, Месенджери, SMS з номера батьків та QR-код:**
  1. **Кнопка `📋 Копіювати поруч` (Copy Invite Message):**
     - Копіює в буфер обміну локалізоване запрошення з унікальним посиланням:
       > *«Привіт! 👋 {child_name} зараз розбудовує свою чарівну планету у грі Pulsar Kids і дуже хоче відкрити {landmark_name}! Допоможіть нам — зареєструйтеся за посиланням, і ви отримаєте доступ до розвиваючих ігор з математики, географії, логіки та історії: https://parents.pulsarkids.com/register?ref={token} 🚀»*
  2. **Кнопка `💬 Розшарити` (Share via Messenger — Web Share API / Mobile Share Sheet):**
     - Викликає системний діалог `navigator.share({ title, text, url })` для вибору месенджера (Viber, Telegram, WhatsApp, Messenger) або поповер швидких посилань на десктопі.
  3. **Кнопка `📱 Надіслати SMS` (Відправка безпосередньо з номера батьків):**
     - **Архітектурне рішення:** SMS надсилається **не з загального сервісного шлюзу**, а **безпосередньо з особистого мобільного номера батьків** (це забезпечує максимальну довіру отримувача та 0 витрат на SMS-провайдерів).
     - **Реалізація:** Кнопка формує нативний URI `sms:?&body={encodeURIComponent(localizedInviteText)}` (або з підстановкою номера, якщо батьки ввели телефон у полі), що миттєво відкриває стандартний додаток «Повідомлення / SMS» на смартфоні батьків із уже заповненим текстом запрошення та реферальним посиланням — батькам залишається лише натиснути «Надіслати».
  4. **Унікальний QR-код:**
     - Генерується під поточний активний `referral_token`.

---

### 2.3. Модальне вікно при натисканні на об'єкт у стані `INVITE_SENT` та логіка експірації попереднього токена

Коли запрошення вже надіслано і дитина натискає на цей об'єкт на планеті, відкривається вікно очікування:

- **Текст для дитини (озвучується автоматично та при натисканні на сам текст, без кнопки динаміка):**
  - Якщо вказано ім'я (`recipient_name`, наприклад «Степанко»):
    - 🇺🇦 **UK:** *«Запрошення надіслано для {recipient_name}. Почекай, будь ласка, коли його батьки зареєструють його, або надішли запрошення ще раз!»*
    - 🇬🇧 **EN:** *«Invitation sent to {recipient_name}. Please wait until their parents sign up, or send the invitation again!»*
    - 🇵🇱 **PL:** *«Zaproszenie wysłano do {recipient_name}. Poczekaj, aż rodzice je zarejestrują, lub wyślij zaproszenie ponownie!»*
  - Якщо ім'я не вказували:
    - 🇺🇦 **UK:** *«Запрошення вже надіслано! Почекай, будь ласка, коли батьки зареєструються, або надішли запрошення ще раз!»*
- **Кнопка `🔄 Надіслати ще раз` (Resend / Нове запрошення):**
  - **КРИТИЧНА ЛОГІКА ЕКСПІРАЦІЇ (`EXPIRED`):** Якщо натискається «Надіслати ще раз» і відправляється нове реферальне повідомлення (на той самий або інший email / через інший канал):
    1. **Попередній `referral_id` (і його `token`) негайно переводиться у статус `EXPIRED` (анульований)** у базі даних.
    2. Якщо хтось пізніше перейде за старим лінком із `EXPIRED` токеном — реєстрація акаунту все одно дозволяється (щоб не втрачати користувача), але **старий `referral_id` не зараховується** і показує дружнє повідомлення, що це запрошення вже неактивне.
    3. Для цього слота планети генерується **новий активний `referral_id` та новий `token`**, який відправляється обраним каналом (Email / SMS з номера батьків / Copy / Messenger / QR).

---

## 3. Мультимовні Email-шаблони (UK / EN / PL) та кнопка відписки

Мова листа визначається автоматично на основі `child_profile.language`.
> **Важливо щодо копірайтингу:** У тексті листа **не використовується** фраза *«твій друг»* (оскільки лист отримують батьки, а не дитина). Одразу вказується ім'я дитини-відправника.

### 3.1. Тексти листів (3 мови)

#### 1. Українська (`uk`)
- **Тема (Subject):** `🚀 Допоможіть {child_name} відкрити {landmark_name} у Pulsar Kids!`
- **Заголовок (H1):** `Привіт! {child_name} запрошує вас у світ пригод Pulsar Kids!`
- **Текст:**
  > Привіт!
  > **{child_name}** зараз розбудовує свою чарівну планету у грі **Pulsar Kids** і дуже хоче відкрити особливе диво — **{landmark_name}**!
  >
  > Щоб допомогти {child_name} зібрати цей елемент, просто зареєструйтеся в грі за посиланням нижче та створіть профіль для своєї дитини. На вас чекає величезний світ ігор з математики, географії, логіки, історії та багато інших захопливих пригод без стресу й реклами!
- **Кнопка (CTA):** `Допомогти {child_name} та зареєструватися`
- **Підпис під QR:** `Або просто наведіть камеру смартфона на цей QR-код:`
- **Footer (Обов'язково):**
  - Посилання: **`Відписатися від розсилки`** → веде на `https://parents.pulsarkids.com/settings/notifications?unsub_token={signed_jwt}` (відкриває батьківську адмінпанель у розділі «Розсилка»).

#### 2. Англійська (`en`)
- **Тема (Subject):** `🚀 Help {child_name} unlock {landmark_name} in Pulsar Kids!`
- **Заголовок (H1):** `Hi there! {child_name} invites you to Pulsar Kids!`
- **Текст:**
  > Hello!
  > **{child_name}** is currently building their magical planet in **Pulsar Kids** and would love to unlock a special wonder — **{landmark_name}**!
  >
  > To help {child_name} unlock this landmark, simply sign up using the button below and create a profile for your child. A huge world of games in math, geography, logic, history, and many more exciting adventures awaits — completely ad-free and stress-free!
- **Кнопка (CTA):** `Help {child_name} & Sign Up`
- **Підпис під QR:** `Or simply scan this QR code with your phone camera:`
- **Footer:** **`Unsubscribe from emails`** → `https://parents.pulsarkids.com/settings/notifications?unsub_token={signed_jwt}`

#### 3. Польська (`pl`)
- **Тема (Subject):** `🚀 Pomóżcie {child_name} odblokować {landmark_name} w Pulsar Kids!`
- **Заголовок (H1):** `Cześć! {child_name} zaprasza Was do Pulsar Kids!`
- **Текст:**
  > Cześć!
  > **{child_name}** rozbudowuje właśnie swoją magiczną planetę w grze edukacyjnej **Pulsar Kids** i bardzo chce odblokować wyjątkowy cud — **{landmark_name}**!
  >
  > Aby pomóc {child_name} zdobyć ten element, po prostu zarejestrujcie się w grze przez poniższy link i utwórzcie profil dla swojego dziecka. Czeka na Was mnóstwo świetnych gier z matematyki, geografii, logiki, historii i wielu innych dziedzin — bez stresu i bez reklam!
- **Кнопка (CTA):** `Pomóż {child_name} i zarejestruj się`
- **Підпис під QR:** `Lub po prostu zeskanuj ten kod QR aparatem w telefonie:`
- **Footer:** **`Wypisz się z powiadomień`** → `https://parents.pulsarkids.com/settings/notifications?unsub_token={signed_jwt}`

---

## 4. AWS Архітектура розсилки Email (AWS SQS + Lambda + SES / SNS)

Оскільки інфраструктура проєкту розгорнута в **AWS**, уся відправка email-повідомлень (як реферальних запрошень, так і щотижневих дайджестів) реалізується через асинхронну event-driven чергу **AWS SQS + AWS Lambda + AWS SES (та SNS для трекінгу баунсів/доставки)**.

### 4.1. Архітектурна схема потоку
```
[Backend API (Node/TS)]
       │
       ├── 1. Перевіряє налаштування розсилки отримувача (якщо email існує в БД)
       ├── 2. Генерує signed unsubscribe URL -> parents.pulsarkids.com/settings/notifications
       └── 3. Публікує JSON-подію в чергу AWS SQS (pulsar-kids-email-queue)
                │
                ▼
[AWS SQS: pulsar-kids-email-queue] (з Dead-Letter Queue: pulsar-kids-email-dlq)
                │ (Event Source Mapping, BatchSize: 10)
                ▼
[AWS Lambda: email-dispatcher-worker]
       ├── Рендерить локалізований HTML-шаблон (uk / en / pl) із QR-кодом та кнопкою «Відписатися»
       ├── Відправляє лист через AWS SES (SendEmail / SendRawEmail)
       └── Оновлює статус відправки в БД / публікує подію в AWS SNS (Delivery / Bounce / Complaint)
```

### 4.2. Контракт SQS-повідомлення (`pulsar-kids-email-queue`)
```json
{
  "eventId": "uuid-v4",
  "emailType": "REFERRAL_INVITE", // або "WEEKLY_DIGEST" | "MARKETING"
  "locale": "uk",                 // "uk" | "en" | "pl"
  "toEmail": "friend@example.com",
  "templateData": {
    "referralId": "uuid-v4",
    "childName": "Василько",
    "recipientName": "Степанко",
    "landmarkName": "Зоряний портал",
    "inviteUrl": "https://parents.pulsarkids.com/register?ref=tok_9f8a7b6c",
    "qrCodeDataUrl": "https://cdn.pulsarkids.com/qr/tok_9f8a7b6c.png",
    "unsubscribeUrl": "https://parents.pulsarkids.com/settings/notifications?unsub_token=eyJ..."
  },
  "timestamp": "2026-11-20T12:00:00Z"
}
```

### 4.3. Конфігурація AWS ресурсів (IaC / CDK / Terraform)
- **SQS Queue:** `pulsar-kids-email-queue` (`VisibilityTimeout: 60s`, `MessageRetentionPeriod: 4 days`), прив'язана `pulsar-kids-email-dlq` (`maxReceiveCount: 3`).
- **AWS Lambda (`email-dispatcher-worker`):**
  - Runtime: `Node.js 20.x`, Memory: `256 MB`, Timeout: `30s`.
  - IAM Permissions: `sqs:ReceiveMessage`, `sqs:DeleteMessage`, `sqs:GetQueueAttributes`, `ses:SendEmail`, `ses:SendRawEmail`, `sns:Publish`.
- **AWS SNS Topic (`pulsar-kids-ses-events`):** приймає події `Bounce`, `Complaint`, `Delivery` від AWS SES, щоб автоматично позначати неіснуючі адреси як `bounced` і не спамити повторно.

---

## 5. Web-Push сповіщення (Notification Engine)

- **Тригер:** Запрошений батьківський акаунт створив профіль дитини (`status` активного реферала перейшов у `COMPLETED`, а слот на планеті — у `READY_TO_CLAIM`).
- **Отримувач:** Браузер/пристрій батьків-відправників (які надали дозвіл на Web-Push).
- **Текст Push-сповіщення (UK):**
  - *Заголовок:* `🎁 Ура! Запрошення прийнято!`
  - *Текст:* `{recipient_name} приєднався до Pulsar Kids! Заходьте з {child_name} на планету, щоб відкрити {landmark_name}!`
- **Дія при кліку:** Відкриває `play.pulsarkids.com` на планеті дитини з фокусом на об'єкт `READY_TO_CLAIM`.

---

## 6. Адмін-панель (SuperAdmin / Backoffice)

У розділі **«Запрошення»** (`/admin/referrals`) відображається повна аналітика та таблиця всіх запрошень:

- **KPI-картки:** Всього ініційовано запрошень / Успішних реєстрацій (% конверсії) / Активні (`SENT`) / Анульовані (`EXPIRED`) / Очікують розпакування (`READY_TO_CLAIM`).
- **Колонки таблиці:**
  1. **Referral ID / Дата створення та експірації**
  2. **Батьки-відправники** (Email + ID)
  3. **Дитина-відправник** (Ім'я + `@child_nik`)
  4. **Планета та Об'єкт** (напр. *Планета 3 → Об'єкт №1*)
  5. **Тип механіки** (`planet_landmark_unlock`; у майбутньому — *Знижка на підписку*)
  6. **Канал та Отримувач** (`✉️ Email (SQS)`, `📱 SMS (Parent Phone)`, `📋 Copy`, `💬 Messenger`, `📷 QR`), ім'я отримувача (`recipient_name`), мова (`UK`/`EN`/`PL`).
  7. **Статус** (`SENT` | `CLICKED` | `COMPLETED` | `CLAIMED` | `EXPIRED`).
  8. **Запрошений акаунт** (Email нового користувача та дата реєстрації).

---

## 7. Схема бази даних та API

### 7.1. Таблиця `referrals` (з підтримкою статусу `EXPIRED`)
```sql
CREATE TABLE referrals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    token VARCHAR(64) UNIQUE NOT NULL,
    inviter_parent_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    inviter_child_id UUID NOT NULL REFERENCES child_profiles(id) ON DELETE CASCADE,
    reward_type VARCHAR(50) NOT NULL DEFAULT 'planet_landmark_unlock',
    planet_id VARCHAR(50) NOT NULL,
    landmark_slot INT NOT NULL CHECK (landmark_slot IN (1, 2, 3)),
    recipient_name VARCHAR(100),
    recipient_email VARCHAR(255),
    channel VARCHAR(30) NOT NULL,                 -- 'email' | 'sms_native' | 'copy_link' | 'messenger_share' | 'qr'
    locale VARCHAR(5) NOT NULL DEFAULT 'uk',
    status VARCHAR(20) NOT NULL DEFAULT 'SENT',   -- 'SENT' | 'CLICKED' | 'COMPLETED' | 'CLAIMED' | 'EXPIRED'
    expired_at TIMESTAMP WITH TIME ZONE,
    superseded_by_id UUID REFERENCES referrals(id),
    invited_parent_id UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    completed_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_referrals_token ON referrals(token);
CREATE INDEX idx_referrals_slot_active ON referrals(inviter_child_id, planet_id, landmark_slot, status);
```

### 7.2. Логіка ендпоінту `POST /api/v1/play/referrals/send` (створення та Resend з експірацією)
1. Перевіряє, чи існує для `(inviterChildId, planetId, landmarkSlot)` попередній запис зі статусом `SENT` або `CLICKED`.
2. **Якщо існує (сценарій «Надіслати ще раз»):**
   - Генерує новий `newReferralId` та новий `newToken`.
   - Оновлює попередній запис: `status = 'EXPIRED'`, `expired_at = NOW()`, `superseded_by_id = newReferralId`.
3. Створює новий запис у `referrals` зі статусом `SENT`.
4. Якщо `channel === 'email'` — публікує задачу в **AWS SQS (`pulsar-kids-email-queue`)** для асинхронної відправки через Lambda + SES.
5. Якщо `channel === 'sms_native'` — повертає сформований `smsUri` (`sms:?&body=...`) для відкриття SMS-додатку на телефоні батьків.

---

## 8. Звіт AI-генерації об'єктів планет (Заповнюється Claude після виконання промпту з п. 1.2)

> *[Цей розділ заповнюється та оновлюється Claude автоматично при генерації/оновленні об'єктів для всіх планет Pulsar Kids згідно з інструкцією в п. 1.2: опис методу генерації, фінальний перелік об'єктів по планетах та правила їхнього стилістичного забарвлення під кожну тему.]*