# [PK] SPEC_Legal_Docs_And_Cookie_Banner_v1

> **Призначення документа:** Готові тексти для оновлення юридичних сторінок сайту (`website/src/legal/{uk,pl,en}/privacy.md` та `terms.md`) і спливаючого вікна згоди на cookie (`website/src/consent.ts` / локалі сайту) за зразком лаконічного формату (як на `projectebeauty.com`), адаптованого під вимоги ЄС (GDPR, UODO), США (COPPA, CCPA/CPRA, GPC) та Канади (PIPEDA) для дитячої освітньої платформи **Pulsar Kids**.
>
> **Враховані норми та стан проєкту:**
> * **Модель доступу:** Згідно з чинним правилом проєкту (`pricing-messaging.md`), до офіційного ввімкнення оплати сервіс описується як безкоштовний (пункти про Stripe зарезервовані та приховані).
> * **Архітектура приватності:** Сервери в ЄС (`AWS eu-north-1`, Стокгольм); у дитячому хабі (`/play`) немає реклами та сторонніх трекерів; мікрофон вимкнений за замовчуванням і вмикається лише батьками; шрифти локальні (без звернень до Google Fonts); геолокація пристрою вимкнена (`Permissions-Policy: geolocation=()`).

---

## Частина 1. Спливаюче вікно Cookie (Cookie Banner — стиль «We value your privacy»)

*Візуальна та текстова структура за зразком скріншота:*
* *Короткий заголовок + 1 лаконічне речення з посиланням «Дізнатися більше» (`Learn more`).*
* *Дві рівноцінні кнопки поруч: `[ ПРИЙНЯТИ ]` та `[ ВІДХИЛИТИ ]` (вимога GDPR / EDPB без «темних патернів»).*
* *Під кнопками — текстове посилання `Налаштувати параметри` (`Manage preferences`), яке відкриває перемикачі категорій.*

### 1.1. Англійська (`en`)
* **Title:** We value your privacy
* **Body:** We use cookies and similar technologies to collect analytics and ensure you get the best experience on our parent website (zero ads or trackers inside the kids' game). [Learn more](/privacy/)
* **Primary buttons (side by side):**
  * `[ ACCEPT ]`
  * `[ DECLINE ]`
* **Secondary link below:** `Manage preferences`
* **Inside «Manage preferences»:**
  * **Essential cookies** *(Always active)* — Required for site functionality, security, parent login, and language preference.
  * **Analytics (Google Analytics)** *(Off by default in EU/UK)* — Helps us understand how parents interact with our website.
  * **Marketing (Meta Pixel)** *(Off by default in EU/UK)* — Helps us measure the relevance of our ads for parents.
  * **Save button:** `[ SAVE PREFERENCES ]`

### 1.2. Українська (`uk`)
* **Заголовок:** Ми цінуємо вашу приватність
* **Текст:** Ми використовуємо файли cookie та подібні технології для збору аналітики та найкращого досвіду користування сайтом для батьків (у самій грі для дітей немає реклами й трекерів). [Дізнатися більше](/uk/privacy/)
* **Основні кнопки (поруч):**
  * `[ ПРИЙНЯТИ ]`
  * `[ ВІДХИЛИТИ ]`
* **Посилання знизу:** `Налаштувати параметри`
* **Всередині «Налаштувати параметри»:**
  * **Необхідні файли cookie** *(Завжди активні)* — Потрібні для роботи сайту, безпеки, входу батьків та збереження мови.
  * **Аналітичні (Google Analytics)** *(Вимкнено за замовчуванням у ЄС)* — Допомагають розуміти, як батьки користуються сторінками сайту.
  * **Маркетингові (Meta Pixel)** *(Вимкнено за замовчуванням у ЄС)* — Допомагають оцінювати ефективність нашої реклами для батьків.
  * **Кнопка збереження:** `[ ЗБЕРЕГТИ ВИБІР ]`

### 1.3. Польська (`pl`)
* **Nagłówek:** Cenimy Twoją prywatność
* **Treść:** Używamy plików cookie i podobnych technologii do zbierania analityki oraz zapewnienia najlepszego doświadczenia na stronie dla rodziców (w samej grze dla dzieci nie ma reklam ani trackerów). [Dowiedz się więcej](/pl/privacy/)
* **Główne przyciski (obok siebie):**
  * `[ AKCEPTUJ ]`
  * `[ ODRZUĆ ]`
* **Link poniżej:** `Zarządzaj preferencjami`
* **Wewnątrz «Zarządzaj preferencjami»:**
  * **Niezbędne pliki cookie** *(Zawsze aktywne)* — Wymagane do działania strony, bezpieczeństwa, logowania rodziców i zapamiętania języka.
  * **Analityczne (Google Analytics)** *(Domyślnie wyłączone w UE)* — Pomagają zrozumieć, jak rodzice korzystają ze strony.
  * **Marketingowe (Meta Pixel)** *(Domyślnie wyłączone w UE)* — Pozwalają mierzyć skuteczność naszych reklam dla rodziców.
  * **Przycisk zapisu:** `[ ZAPISZ PREFERENCJE ]`

---

## Частина 2. Політика конфіденційності (Privacy Policy — секційний формат)

### 2.1. Англійська версія (`website/src/legal/en/privacy.md`)

# Privacy Policy

**Last updated:** November 24, 2026

**Pulsar Kids** (`pulsarkids.com`) is operated by an entrepreneur registered in the Republic of Poland *(current operator registration details are displayed in the website footer and operator block)*. This Privacy Statement explains how we collect, use, and protect personal information under European Union law (GDPR) and United States privacy laws (including COPPA and CCPA/CPRA).

#### SECTION 1 - WHAT DO WE DO WITH YOUR INFORMATION?
When you create a parent account on Pulsar Kids, we collect the personal information you give us, such as your email address and preferred interface language.

To personalize educational activities for your child (aged 4–10), you may create a child profile using only a **nickname (alias)** and an **age or grade level**, along with learning progress and screen-time preferences. We do not ask for or collect children's real full names, photos, phone numbers, or home addresses.

When you browse our website, we also automatically receive technical information such as your IP address and browser type to help ensure security, prevent abuse, and determine your country (using a local database without sharing your IP with third parties) for language localization.

**Transactional & product emails:** With your account registration or request, we may send you essential service emails (such as login verification or printable worksheets you request).

#### SECTION 2 - CONSENT
**How do you get my consent?**
When you provide us with personal information to register a parent account, configure a child profile, or send us a support message, we process that information to provide the requested service (performance of a contract, Art. 6(1)(b) GDPR).

For optional analytics and marketing cookies on our parent-facing website (`pulsarkids.com`), we ask for your explicit consent via our cookie banner before loading any tracking scripts in the EU, EEA, UK, and Switzerland (Art. 6(1)(a) GDPR).

**How do I withdraw my consent?**
If after you opt-in, you change your mind, you may withdraw your consent at any time by clicking **"Cookie settings"** in the website footer, deleting your account in the parent dashboard, or contacting us at `hello@pulsarkids.com`.

#### SECTION 3 - DISCLOSURE
We never sell, rent, or trade personal information of parents or children. We may disclose your personal information only if we are required by law to do so or if you violate our Terms of Use.

#### SECTION 4 - HOSTING AND THIRD-PARTY SERVICES
Our primary servers and database are hosted in the European Union at **Amazon Web Services (AWS), `eu-north-1` region (Stockholm, Sweden)**.

In general, the third-party service providers (sub-processors) used by us will only collect, use, and disclose your information to the extent necessary to allow them to perform the technical services they provide to us under Data Processing Agreements (DPAs):
* **Amazon Web Services (AWS, EU):** cloud infrastructure and database hosting.
* **Auth0 (Okta):** secure parent authentication and login management.
* **Google Cloud (Text-to-Speech & Speech-to-Text):** voice narration and real-time speech recognition for reading activities (microphone access is off by default, enabled only by parents, and audio is **never stored** on our servers or logs).
* **Resend & ImprovMX:** delivery of transactional emails, printable worksheets, and support correspondence.
* **Google Analytics 4 & Meta Platforms:** website analytics and ad measurement on our parent-facing website only (never loaded inside the children's game `/play`).

Where technical providers process data outside the European Economic Area (such as in the United States), transfers are protected by European Commission Standard Contractual Clauses (SCCs) or the EU–US Data Privacy Framework.

#### SECTION 5 - SECURITY
To protect your personal information, we take reasonable technical and organizational precautions and follow industry best practices to ensure it is not inappropriately lost, misused, accessed, disclosed, altered, or destroyed. All data in transit is encrypted via HTTPS/TLS, and precise device geolocation is disabled at the browser policy level.

#### SECTION 6 - COOKIES AND PRIVACY SIGNALS
We use essential cookies to keep you logged in and remember your language settings. On our public website for parents, we also use optional analytics (Google Analytics 4) and marketing (Meta Pixel) cookies to understand traffic and measure ad performance.

* **Zero Trackers in the Kids' Game:** Inside `/play`, there are no ads and no third-party advertising cookies.
* **Global Privacy Control (GPC):** If your browser sends a `Sec-GPC: 1` signal, our website automatically treats it as a valid opt-out request and disables analytics and marketing cookies.
* You can opt out of cookies at any time via **"Cookie settings"** in the footer or through your browser settings.

#### SECTION 7 - AGE OF CONSENT & CHILDREN'S PRIVACY (COPPA / GDPR-K)
By creating an account or using this Service, you represent that you are at least **18 years of age** (a parent or legal guardian) and that you consent to your minor dependent's use of the educational games under your supervision. Children cannot register accounts independently.

#### SECTION 8 - YOUR PRIVACY RIGHTS (EU & US)
* **EU / EEA / UK Residents (GDPR):** You have the right to access, correct, delete ("right to be forgotten"), restrict, or export your personal data, and the right to lodge a complaint with a supervisory authority, including the President of the Personal Data Protection Office in Poland (**UODO**, `uodo.gov.pl`).
* **US Residents (CCPA/CPRA & State Laws):** You have the right to request disclosure of collected data, request deletion, and opt out of cross-context behavioral advertising ("Cookie settings" in the footer or via GPC).
* **Data Retention:** Account and learning data are kept while your account is active. When you delete your account in the parent dashboard, live data is erased immediately and removed from encrypted backups within 30 days.

#### SECTION 9 - CHANGES TO THIS PRIVACY POLICY
We reserve the right to modify this privacy policy at any time, so please review it frequently. Changes and clarifications will take effect immediately upon their posting on the website. If we make material changes to this policy, we will notify registered parents by email so that you are aware of what information we collect, how we use it, and under what circumstances we use or disclose it.

#### QUESTIONS AND CONTACT INFORMATION
If you would like to access, correct, amend, or delete any personal information we have about you, register a complaint, or simply want more information, contact us at **`hello@pulsarkids.com`**.

---

### 2.2. Українська версія (`website/src/legal/uk/privacy.md`)

# Політика конфіденційності

**Останнє оновлення:** 24.11.2026

Оператором сервісу **Pulsar Kids** (`pulsarkids.com`) є підприємець, зареєстрований у Республіці Польща *(актуальні реєстраційні реквізити оператора наведено у футері сайту та в блоці реквізитів)*. Ця Політика конфіденційності пояснює, як ми збираємо, використовуємо та захищаємо персональні дані відповідно до законодавства Європейського Союзу (GDPR) і Сполучених Штатів Америки (зокрема COPPA та CCPA/CPRA).

#### РОЗДІЛ 1 — ЩО МИ РОБИМО З ВАШОЮ ІНФОРМАЦІЄЮ?
Коли ви створюєте обліковий запис батьків у Pulsar Kids, ми збираємо персональну інформацію, яку ви нам надаєте, зокрема адресу електронної пошти та обрану мову інтерфейсу.

Щоб адаптувати навчальні ігри для вашої дитини (віком 4–10 років), ви можете створити профіль дитини, вказавши лише **псевдонім (нікнейм)** і **вік або клас**, а також налаштування екранного часу та прогрес завдань. Ми не запитуємо та не збираємо реальні імена, прізвища, фотографії, номери телефонів чи домашні адреси дітей.

Під час перегляду нашого сайту ми також автоматично отримуємо технічну інформацію, таку як IP-адреса та тип браузера, щоб забезпечувати безпеку, захист від зловживань і визначати країну (за локальною базою без передачі вашої IP-адреси стороннім сервісам) для коректного вибору мови.

**Транзакційні листи:** Після реєстрації або за вашим запитом ми можемо надсилати сервісні електронні листи (наприклад, для входу в акаунт або з робочими аркушами для друку, які ви замовили).

#### РОЗДІЛ 2 — ЗГОДА
**Як ви отримуєте мою згоду?**
Коли ви надаєте нам персональну інформацію для реєстрації облікового запису батьків, налаштування профілю дитини або звернення до підтримки, ми обробляємо ці дані для надання запитаної послуги (виконання договору, ст. 6(1)(b) GDPR).

Для необов'язкових аналітичних і маркетингових файлів cookie на нашому сайті для батьків (`pulsarkids.com`) ми запитуємо вашу явну згоду через спливаючий банер cookie перед завантаженням будь-яких скриптів відстеження у ЄС, ЄЕЗ, Великій Британії та Швейцарії (ст. 6(1)(a) GDPR).

**Як відкликати згоду?**
Якщо після надання згоди ви змінили рішення, ви можете будь-коли відкликати її, натиснувши **«Налаштування cookie»** у футері сайту, видаливши свій обліковий запис у кабінеті батьків або написавши нам на `hello@pulsarkids.com`.

#### РОЗДІЛ 3 — РОЗКРИТТЯ ІНФОРМАЦІЇ
Ми ніколи не продаємо, не здаємо в оренду та не обмінюємо персональні дані батьків чи дітей. Ми можемо розкрити вашу персональну інформацію лише у випадках, прямо передбачених законом, або у разі порушення вами наших Умов користування.

#### РОЗДІЛ 4 — ХОСТИНГ ТА СТОРОННІ СЕРВІСИ
Наші основні сервери та база даних розміщені в Європейському Союзі — у дата-центрі **Amazon Web Services (AWS), регіон `eu-north-1` (Стокгольм, Швеція)**.

Залучені нами сторонні постачальники послуг (субпроцесори) збирають, використовують і обробляють дані виключно в обсязі, необхідному для надання нам технічних послуг на підставі угод про обробку даних (DPA):
* **Amazon Web Services (AWS, ЄС):** хмарна інфраструктура та хостинг бази даних.
* **Auth0 (Okta):** безпечна автентифікація та керування входом батьків.
* **Google Cloud (Text-to-Speech та Speech-to-Text):** озвучування завдань і розпізнавання мовлення в реальному часі для вправ із читання (доступ до мікрофона вимкнений за замовчуванням, вмикається лише батьками, а аудіо **ніколи не зберігається** на наших серверах чи в логах).
* **Resend та ImprovMX:** доставка транзакційних листів, аркушів для друку та обробка звернень користувачів.
* **Google Analytics 4 та Meta Platforms:** аналітика сайту та вимірювання ефективності реклами виключно на публічному сайті для батьків (ніколи не завантажуються всередині дитячої гри `/play`).

Якщо технічні постачальники обробляють дані за межами Європейської економічної зони (наприклад, у США), така передача захищена Стандартними договірними положеннями Європейської Комісії (SCC) або рамковою угодою EU–US Data Privacy Framework.

#### РОЗДІЛ 5 — БЕЗПЕКА
Для захисту вашої персональної інформації ми вживаємо розумних технічних та організаційних заходів і дотримуємося галузевих стандартів безпеки, щоб запобігти втраті, неправомірному використанню, несанкціонованому доступу, розголошенню, зміні чи знищенню даних. Усі дані під час передачі шифруються за протоколом HTTPS/TLS, а доступ до точної GPS-геолокації пристрою вимкнено на рівні політик браузера.

#### РОЗДІЛ 6 — ФАЙЛИ COOKIE ТА СИГНАЛИ ПРИВАТНОСТІ
Ми використовуємо необхідні файли cookie, щоб підтримувати вашу сесію входу та зберігати обрану мову. На публічному сайті для батьків ми також використовуємо необов'язкові аналітичні (Google Analytics 4) та маркетингові (Meta Pixel) файли cookie для аналізу відвідуваності та оцінки реклами.

* **Жодних трекерів у дитячій грі:** У розділі `/play` немає реклами та сторонніх рекламних cookie.
* **Global Privacy Control (GPC):** Якщо ваш браузер передає сигнал `Sec-GPC: 1`, наш сайт автоматично сприймає його як відмову від відстеження та вимикає аналітичні й маркетингові cookie.
* Ви можете відмовитися від cookie у будь-який момент через посилання **«Налаштування cookie»** у футері сайту або в налаштуваннях браузера.

#### РОЗДІЛ 7 — ВІК ЗГОДИ ТА ПРИВАТНІСТЬ ДІТЕЙ (COPPA / GDPR-K)
Створюючи обліковий запис або користуючись цим Сервісом, ви підтверджуєте, що вам виповнилося щонайменше **18 років** (ви є батьком/матір'ю або законним опікуном) і що ви надаєте згоду на користування освітніми іграми вашою неповнолітньою дитиною під вашим наглядом. Діти не можуть створювати облікові записи самостійно.

#### РОЗДІЛ 8 — ВАШІ ПРАВА ЩОДО ПРИВАТНОСТІ (ЄС ТА США)
* **Для мешканців ЄС / ЄЕЗ / Великої Британії (GDPR):** ви маєте право на доступ, виправлення, видалення («право на забуття»), обмеження обробки або експорт своїх персональних даних, а також право подати скаргу до наглядового органу, зокрема до Президента Управління захисту персональних даних Польщі (**UODO**, `uodo.gov.pl`).
* **Для резидентів США (CCPA/CPRA та закони штатів):** ви маєте право запитати інформацію про зібрані дані, вимагати їх видалення та відмовитися від передачі даних для рекламної атрибуції («Налаштування cookie» у футері або через сигнал GPC).
* **Термін зберігання:** дані облікового запису та навчання зберігаються, доки акаунт активний. Після видалення акаунта в кабінеті батьків дані миттєво видаляються з робочої бази та очищаються із зашифрованих резервних копій протягом 30 днів.

#### РОЗДІЛ 9 — ЗМІНИ ДО ЦІЄЇ ПОЛІТИКИ КОНФІДЕНЦІЙНОСТІ
Ми залишаємо за собою право вносити зміни до цієї Політики конфіденційності в будь-який час, тому радимо періодично її переглядати. Зміни та уточнення набувають чинності одразу після їх публікації на сайті. Якщо ми внесемо суттєві зміни до цієї Політики, ми повідомимо зареєстрованих батьків електронною поштою, щоб ви знали, яку інформацію ми збираємо, як її використовуємо та за яких обставин розкриваємо.

#### ПИТАННЯ ТА КОНТАКТНА ІНФОРМАЦІЯ
Якщо ви бажаєте отримати доступ до своїх персональних даних, виправити, змінити або видалити їх, подати скаргу чи отримати додаткову інформацію, напишіть нам на **`hello@pulsarkids.com`**.

---

### 2.3. Польська версія (`website/src/legal/pl/privacy.md`)

# Polityka prywatności

**Ostatnia aktualizacja:** 24.11.2026

Operatorem serwisu **Pulsar Kids** (`pulsarkids.com`) jest przedsiębiorca zarejestrowany w Rzeczypospolitej Polskiej *(aktualne dane rejestrowe operatora znajdują się w stopce strony oraz w sekcji danych operatora)*. Niniejsza Polityka prywatności wyjaśnia, w jaki sposób gromadzimy, wykorzystujemy i chronimy dane osobowe zgodnie z prawem Unii Europejskiej (RODO / GDPR) oraz przepisami Stanów Zjednoczonych (w tym COPPA oraz CCPA/CPRA).

#### SEKCJA 1 — CO ROBIMY Z TWOIMI INFORMACJAMI?
Gdy zakładasz konto rodzica w Pulsar Kids, gromadzimy podane przez Ciebie dane osobowe, takie jak adres e-mail oraz wybrany język interfejsu.

Aby dopasować gry edukacyjne do Twojego dziecka (w wieku 4–10 lat), możesz utworzyć profil dziecka, podając wyłącznie **pseudonim (nick)** oraz **wiek lub klasę**, wraz z postępami w nauce i ustawieniami czasu ekranowego. Nie wymagamy ani nie gromadzimy prawdziwych imion, nazwisk, zdjęć, numerów telefonu ani adresów zamieszkania dzieci.

Podczas przeglądania naszej strony internetowej automatycznie otrzymujemy również dane techniczne, takie jak adres IP i typ przeglądarki, aby zapewnić bezpieczeństwo, chronić przed nadużyciami oraz określić kraj (na podstawie lokalnej bazy danych bez przekazywania adresu IP podmiotom trzecim) w celu doboru języka.

**Wiadomości transakcyjne:** Po rejestracji konta lub na Twoje żądanie możemy wysyłać wiadomości serwisowe (np. w celu weryfikacji logowania lub dostarczenia zamówionych kart pracy do druku).

#### SEKCJA 2 — ZGODA
**W jaki sposób uzyskujemy Twoją zgodę?**
Gdy podajesz nam dane osobowe w celu rejestracji konta rodzica, konfiguracji profilu dziecka lub wysłania wiadomości do pomocy technicznej, przetwarzamy te dane w celu realizacji usługi (wykonanie umowy, art. 6 ust. 1 lit. b RODO).

W przypadku opcjonalnych analitycznych i marketingowych plików cookie na naszej stronie dla rodziców (`pulsarkids.com`) prosimy o wyraźną zgodę za pośrednictwem banera cookie przed załadowaniem jakichkolwiek skryptów śledzących w UE, EOG, Wielkiej Brytanii i Szwajcarii (art. 6 ust. 1 lit. a RODO).

**Jak mogę wycofać zgodę?**
Jeśli po wyrażeniu zgody zmienisz zdanie, możesz ją w dowolnym momencie wycofać, klikając **„Ustawienia plików cookie”** w stopce strony, usuwając konto w panelu rodzica lub kontaktując się z nami pod adresem `hello@pulsarkids.com`.

#### SEKCJA 3 — UJAWNIANIE DANYCH
Nigdy nie sprzedajemy, nie wynajmujemy ani nie wymieniamy danych osobowych rodziców ani dzieci. Możemy ujawnić Twoje dane osobowe wyłącznie wtedy, gdy wymagają tego przepisy prawa lub w przypadku naruszenia naszego Regulaminu.

#### SEKCJA 4 — HOSTING I USŁUGI PODMIOTÓW TRZECICH
Nasze główne serwery oraz baza danych znajdują się na terenie Unii Europejskiej — w centrum danych **Amazon Web Services (AWS), region `eu-north-1` (Sztokholm, Szwecja)**.

Zewnętrzni dostawcy usług (podmioty przetwarzające), z których korzystamy, gromadzą, wykorzystują i przetwarzają dane wyłącznie w zakresie niezbędnym do świadczenia nam usług technicznych na podstawie umów powierzenia przetwarzania danych (DPA):
* **Amazon Web Services (AWS, UE):** infrastruktura chmurowa i hosting bazy danych.
* **Auth0 (Okta):** bezpieczne uwierzytelnianie i logowanie rodziców.
* **Google Cloud (Text-to-Speech oraz Speech-to-Text):** synteza mowy oraz rozpoznawanie mowy w czasie rzeczywistym do ćwiczeń czytania (dostęp do mikrofonu jest domyślnie wyłączony, włączany wyłącznie przez rodzica, a nagrania głosowe **nigdy nie są zapisywane** na naszych serwerach ani w logach).
* **Resend oraz ImprovMX:** dostarczanie wiadomości transakcyjnych, kart pracy do druku oraz obsługa korespondencji e-mail.
* **Google Analytics 4 oraz Meta Platforms:** analityka strony i pomiar skuteczności reklam wyłącznie na publicznej stronie dla rodziców (nigdy nie są ładowane wewnątrz gry dla dzieci `/play`).

Jeżeli dostawcy techniczni przetwarzają dane poza Europejskim Obszarem Gospodarczym (np. w USA), transfery te są zabezpieczone Standardowymi Klauzulami Umownymi Komisji Europejskiej (SCC) lub programem EU–US Data Privacy Framework.

#### SEKCJA 5 — BEZPIECZEŃSTWO
Aby chronić Twoje dane osobowe, stosujemy odpowiednie środki techniczne i organizacyjne oraz postępujemy zgodnie z najlepszymi praktykami branżowymi, aby zapobiec ich utracie, niewłaściwemu wykorzystaniu, nieuprawnionemu dostępowi, ujawnieniu, zmianie lub zniszczeniu. Wszystkie przesyłane dane są szyfrowane za pomocą protokołu HTTPS/TLS, a dostęp do dokładnej lokalizacji GPS urządzenia jest wyłączony na poziomie polityki przeglądarki.

#### SEKCJA 6 — PLIKI COOKIE I SYGNAŁY PRYWATNOŚCI
Używamy niezbędnych plików cookie, aby utrzymać sesję logowania oraz zapamiętać ustawienia języka. Na publicznej stronie dla rodziców korzystamy również z opcjonalnych plików cookie analitycznych (Google Analytics 4) i marketingowych (Meta Pixel), aby analizować ruch i mierzyć skuteczność reklam.

* **Brak trackerów w grze dla dzieci:** W strefie `/play` nie ma żadnych reklam ani zewnętrznych reklamowych plików cookie.
* **Global Privacy Control (GPC):** Jeśli Twoja przeglądarka wysyła sygnał `Sec-GPC: 1`, nasza strona automatycznie traktuje go jako rezygnację ze śledzenia i wyłącza analityczne oraz marketingowe pliki cookie.
* Możesz zrezygnować z plików cookie w dowolnym momencie poprzez link **„Ustawienia plików cookie”** w stopce strony lub w ustawieniach przeglądarki.

#### SEKCJA 7 — WIEK ZGODY I PRYWATNOŚĆ DZIECI (COPPA / RODO art. 8)
Zakładając konto lub korzystając z Serwisu, oświadczasz, że masz ukończone **18 lat** (jesteś rodzicem lub opiekunem prawnym) oraz wyrażasz zgodę na korzystanie z gier edukacyjnych przez Twoje małoletnie dziecko pod Twoim nadzorem. Dzieci nie mogą samodzielnie zakładać kont.

#### SEKCJA 8 — TWOJE PRAWA DOTYCZĄCE PRYWATNOŚCI (UE I USA)
* **Mieszkańcy UE / EOG / Wielkiej Brytanii (RODO):** masz prawo dostępu do swoich danych osobowych, ich sprostowania, usunięcia („prawo do bycia zapomnianym”), ograniczenia przetwarzania lub przenoszenia danych, a także prawo wniesienia skargi do organu nadzorczego, w tym Prezesa Urzędu Ochrony Danych Osobowych (**UODO**, `uodo.gov.pl`).
* **Mieszkańcy USA (CCPA/CPRA i przepisy stanowe):** masz prawo zażądać informacji o zgromadzonych danych, zażądać ich usunięcia oraz zrezygnować z udostępniania danych do celów reklamowych („Ustawienia plików cookie” w stopce lub poprzez GPC).
* **Okres przechowywania:** dane konta i nauki są przechowywane tak długo, jak konto jest aktywne. Po usunięciu konta w panelu rodzica dane są natychmiast kasowane z aktywnej bazy danych oraz usuwane z zaszyfrowanych kopii zapasowych w ciągu 30 dni.

#### SEKCJA 9 — ZMIANY W NINIEJSZEJ POLITYCE PRYWATNOŚCI
Zastrzegamy sobie prawo do wprowadzania zmian w niniejszej Polityce prywatności w dowolnym czasie, dlatego prosimy o jej regularne przeglądanie. Zmiany i wyjaśnienia wchodzą w życie natychmiast po ich opublikowaniu na stronie internetowej. Jeśli wprowadzimy istotne zmiany w niniejszej Polityce, powiadomimy zarejestrowanych rodziców drogą mailową, abyś wiedział, jakie informacje gromadzimy, w jaki sposób ich używamy i w jakich okolicznościach je ujawniamy.

#### PYTANIA I DANE KONTAKTOWE
Jeśli chcesz uzyskać dostęp do swoich danych osobowych, poprawić je, zmienić lub usunąć, złożyć skargę lub uzyskać więcej informacji, skontaktuj się z nami pod adresem **`hello@pulsarkids.com`**.

---

## Частина 3. Умови користування (Terms of Use / Regulamin)

### 3.1. Англійська версія (`website/src/legal/en/terms.md`)

# Terms of Use

**Last updated:** November 24, 2026

Please read these Terms of Use carefully before using the `pulsarkids.com` website and the **Pulsar Kids** educational web platform (the "Service").

#### SECTION 1 - GENERAL PROVISIONS & ELIGIBILITY
1. Pulsar Kids provides interactive educational games and printable learning worksheets designed for children aged 4 to 10.
2. Only individuals who are at least **18 years old** (parents or legal guardians) may create an account, accept these Terms of Use, and permit a child to use the Service.
3. By accessing the Service or registering an account, you represent that you are at least 18 years of age and agree to be bound by these Terms.

#### SECTION 2 - ACCESS TO THE SERVICE
1. All games, learning activities, printable worksheets, and progress-tracking features in Pulsar Kids are provided free of charge.
2. While we strive to keep the Service continuously available, we may periodically update games, add new content, or perform technical maintenance.

#### SECTION 3 - ACCOUNT & ACCEPTABLE USE
1. Parents are responsible for maintaining the confidentiality of their login credentials and managing settings for their children (including screen-time limits and microphone permissions).
2. You agree not to misuse the Service, attempt unauthorized access to our systems, copy source code, or scrape content through automated means.

#### SECTION 4 - INTELLECTUAL PROPERTY
1. All components of the Service—including software code, game mechanics, text, voice narration, artwork, characters, and printable PDF worksheets—are the intellectual property of the Pulsar Kids operator and are protected by copyright laws.
2. We grant you a limited, non-exclusive, revocable license for personal, non-commercial family use (including printing worksheets for your own children). Commercial redistribution or resale of any materials without prior written permission is prohibited.

#### SECTION 5 - EDUCATIONAL PURPOSE & DISCLAIMER
1. The Service is provided on an "as is" and "as available" basis. Pulsar Kids is an educational play tool designed for home learning.
2. The Service is not a medical, speech-therapy, or diagnostic tool and does not guarantee specific academic outcomes or school grades.

#### SECTION 6 - CHANGES & GOVERNING LAW
1. We may update these Terms from time to time. For material changes, we will notify registered parents by email at least 14 days before the updated Terms take effect.
2. These Terms are governed by the laws of the Republic of Poland. For consumers residing in the European Union, this does not deprive you of the protection afforded by mandatory consumer laws of your country of residence.

#### CONTACT INFORMATION
Questions about the Terms of Use should be sent to us at **`hello@pulsarkids.com`**.

---

### 3.2. Українська версія (`website/src/legal/uk/terms.md`)

# Умови користування

**Останнє оновлення:** 24.11.2026

Будь ласка, уважно ознайомтеся з цими Умовами користування перед використанням вебсайту `pulsarkids.com` та освітньої вебплатформи **Pulsar Kids** (далі — «Сервіс»).

#### РОЗДІЛ 1 — ЗАГАЛЬНІ ПОЛОЖЕННЯ ТА ВИМОГИ ДО КОРИСТУВАЧІВ
1. Сервіс Pulsar Kids надає інтерактивні розвивальні ігри та матеріали для друку, створені для дітей віком від 4 до 10 років.
2. Створювати обліковий запис, приймати ці Умови користування та надавати згоду на користування Сервісом дітьми можуть виключно особи, яким виповнилося **18 років** (батьки або законні опікуни).
3. Користуючись Сервісом або реєструючи обліковий запис, ви підтверджуєте, що є повнолітньою особою та приймаєте ці Умови.

#### РОЗДІЛ 2 — ДОСТУП ДО СЕРВІСУ
1. Усі ігри, навчальні матеріали, робочі аркуші для друку та функції відстеження прогресу в Pulsar Kids надаються користувачам безкоштовно.
2. Ми прагнемо підтримувати безперебійну роботу Сервісу, проте можемо періодично оновлювати ігри, додавати нові завдання або проводити технічне обслуговування.

#### РОЗДІЛ 3 — ПРАВИЛА КОРИСТУВАННЯ ТА ОБЛІКОВИЙ ЗАПИС
1. Батьки несуть відповідальність за збереження конфіденційності даних для входу у свій обліковий запис та за налаштування параметрів використання Сервісу дитиною (зокрема обмеження екранного часу та дозволу на використання мікрофона).
2. Забороняється використовувати Сервіс у незаконних цілях, намагатися отримати несанкціонований доступ до систем, копіювати вихідний код або автоматизовано вивантажувати контент.

#### РОЗДІЛ 4 — ІНТЕЛЕКТУАЛЬНА ВЛАСНІСТЬ
1. Усі елементи Сервісу — програмний код, ігрові механіки, тексти, озвучення, графіка, персонажі та PDF-аркуші для друку — є об'єктами інтелектуальної власності оператора Pulsar Kids і захищені законодавством про авторське право.
2. Ми надаємо вам обмежену, невиключну, відкличну ліцензію на особисте некомерційне використання Сервісу в родинному колі (включно з роздруківкою робочих аркушів для власних дітей). Комерційне розповсюдження або перепродаж матеріалів без письмового дозволу заборонені.

#### РОЗДІЛ 5 — ОСВІТНІЙ ХАРАКТЕР І ОБМЕЖЕННЯ ВІДПОВІДАЛЬНОСТІ
1. Сервіс надається за принципом «як є» (*as is*). Pulsar Kids є освітньо-ігровим інструментом для домашнього дозвілля та навчання.
2. Сервіс не є медичним, логопедичним чи терапевтичним продуктом і не гарантує досягнення конкретних академічних результатів чи шкільних оцінок.

#### РОЗДІЛ 6 — ЗМІНИ ДО УМОВ ТА ЗАСТОСОВНЕ ПРАВО
1. Ми можемо оновлювати ці Умови. У разі суттєвих змін ми повідомимо зареєстрованих батьків електронною поштою щонайменше за 14 днів до набрання змінами чинності.
2. Ці Умови регулюються законодавством Республіки Польща. Для споживачів із країн Європейського Союзу це не обмежує обов'язкових норм захисту прав споживачів країни їхнього постійного проживання.

#### КОНТАКТНА ІНФОРМАЦІЯ
Запитання щодо Умов користування надсилайте на електронну адресу **`hello@pulsarkids.com`**.

---

### 3.3. Польська версія (`website/src/legal/pl/terms.md`)

# Regulamin korzystania z serwisu

**Ostatnia aktualizacja:** 24.11.2026

Przed rozpoczęciem korzystania ze strony internetowej `pulsarkids.com` oraz platformy edukacyjnej **Pulsar Kids** (dalej: „Serwis”) prosimy o uważne zapoznanie się z niniejszym Regulaminem.

#### SEKCJA 1 — POSTANOWIENIA OGÓLNE
1. Serwis Pulsar Kids oferuje interaktywne gry edukacyjne oraz materiały do druku przeznaczone dla dzieci w wieku od 4 do 10 lat.
2. Założyć konto, zaakceptować niniejszy Regulamin oraz wyrazić zgodę na korzystanie z Serwisu przez dziecko mogą wyłącznie osoby, które ukończyły **18 lat** (rodzice lub opiekunowie prawni).
3. Korzystając z Serwisu lub rejestrując konto, oświadczasz, że jesteś osobą pełnoletnią i akceptujesz postanowienia Regulaminu.

#### SEKCJA 2 — DOSTĘP DO SERWISU
1. Wszystkie gry, materiały edukacyjne, karty pracy do druku oraz funkcje śledzenia postępów w Pulsar Kids są udostępniane użytkownikom bezpłatnie.
2. Dokładamy starań, aby zapewnić ciągłość działania Serwisu, zastrzegamy jednak prawo do okresowej aktualizacji gier, dodawania nowych zadań oraz prowadzenia prac konserwacyjnych.

#### SEKCJA 3 — ZASADY KORZYSTANIA I KONTO UŻYTKOWNIKA
1. Rodzic ponosi odpowiedzialność za poufność danych logowania do swojego konta oraz za konfigurację ustawień dla dziecka (w tym limitów czasu ekranowego i dostępu do mikrofonu).
2. Zabrania się wykorzystywania Serwisu w sposób bezprawny, podejmowania prób nieautoryzowanego dostępu do systemów, kopiowania kodu źródłowego lub automatycznego pobierania treści.

#### SEKCJA 4 — WŁASNOŚĆ INTELEKTUALNA
1. Wszelkie elementy Serwisu — w tym kod źródłowy, mechaniki gier, teksty, nagrania lektorskie, grafiki, postacie oraz karty pracy PDF — stanowią własność intelektualną operatora Pulsar Kids i podlegają ochronie prawnej.
2. Udzielamy użytkownikowi ograniczonej, niewyłącznej licencji na osobisty, niekomercyjny użytek domowy (w tym drukowanie kart pracy dla własnych dzieci). Komercyjne rozpowszechnianie lub odsprzedaż materiałów bez pisemnej zgody są zabronione.

#### SEKCJA 5 — CHARAKTER EDUKACYJNY I WYŁĄCZENIE ODPOWIEDZIALNOŚCI
1. Serwis jest udostępniany w stanie „takim, jaki jest” (*as is*). Pulsar Kids stanowi narzędzie edukacyjno-rozrywkowe do nauki przez zabawę w domu.
2. Serwis nie jest wyrobem medycznym ani narzędziem terapeutycznym i nie gwarantuje osiągnięcia określonych wyników w nauce czy ocen szkolnych.

#### SEKCJA 6 — ZMIANY REGULAMINU I PRAWO WŁAŚCIWE
1. Zastrzegamy sobie prawo do aktualizacji Regulaminu. O istotnych zmianach poinformujemy zarejestrowanych rodziców drogą mailową co najmniej na 14 dni przed ich wejściem w życie.
2. Regulamin podlega prawu Rzeczypospolitej Polskiej. W przypadku konsumentów zamieszkałych w Unii Europejskiej wybór ten nie ogranicza ochrony wynikającej z bezwzględnie obowiązujących przepisów prawa kraju ich zwykłego pobytu.

#### DANE KONTAKTOWE
Pytania dotyczące Regulaminu prosimy kierować na adres e-mail **`hello@pulsarkids.com`**.

---

## Частина 4. Інструкція для Claude Code (при обробці з `docs/inbox/`)

1. Оновити тексти та дизайн-логіку спливаючого вікна cookie на сайті (`website/src/consent.ts` / відповідний компонент банера та локалі `en`, `uk`, `pl`) згідно з **Частиною 1**: заголовок *«We value your privacy» / «Ми цінуємо вашу приватність» / «Cenimy Twoją prywatność»*, одне речення + посилання *Learn more*, дві рівноцінні кнопки поруч (`ACCEPT` / `DECLINE`) і посилання `Manage preferences` знизу. Перевірити, що в ЄС/ЄЕЗ/UK/CH GA4 та Meta Pixel не завантажуються до кліку `ACCEPT`, а сигнал `Sec-GPC: 1` вимикає їх автоматично.
2. Замінити вміст файлів `website/src/legal/en/privacy.md`, `website/src/legal/uk/privacy.md`, `website/src/legal/pl/privacy.md` текстами з **Частини 2** (секційний формат `SECTION 1` – `SECTION 9`).
3. Замінити вміст файлів `website/src/legal/en/terms.md`, `website/src/legal/uk/terms.md`, `website/src/legal/pl/terms.md` текстами з **Частини 3**.
4. Оновити дату `LEGAL_UPDATED` на `2026-11-24` і переконатися, що реквізити оператора з `website/src/operator.ts` коректно відображаються на правових сторінках.
5. Запустити тести сайту (`npm test` / `website/tests/consent.test.ts` та `visibility.test.ts`), щоб переконатися, що жоден трекер не потрапив у `game/` і дата оновлення відображається лише у футері.