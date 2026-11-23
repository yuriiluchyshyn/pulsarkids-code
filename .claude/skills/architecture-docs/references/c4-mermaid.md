# Діаграми C4 у Mermaid

GitHub і Gemini малюють Mermaid прямо з Markdown. Діаграма — блок ```mermaid усередині документа, не картинка й не окремий файл. Підписи — українською, назви з коду — як у коді.

Рівні, які нам потрібні:

- **Контекст** — хто користується системою і з якими зовнішніми сервісами вона говорить.
- **Контейнери** — сайт, гра, API, база, Caddy і як вони з'єднані.
- **Потік даних** (sequence) — для одного сценарію: хто кого питає і що повертає.

Рівень «компоненти» малюй лише для складної підсистеми; рівень «код» — ніколи (його показує сам код).

## Контекст

```mermaid
C4Context
  title Pulsar Kids — контекст
  Person(child, "Дитина 4–10", "грає в браузері")
  Person(parent, "Батьки", "кабінет, налаштування, оплата")
  System(pulsar, "Pulsar Kids", "сайт, гра, API")
  System_Ext(auth0, "Auth0", "вхід батьків")
  System_Ext(stripe, "Stripe", "оплата")
  System_Ext(google, "Google TTS / Speech", "голос")
  System_Ext(resend, "Resend", "листи")
  Rel(child, pulsar, "грає")
  Rel(parent, pulsar, "керує")
  Rel(pulsar, auth0, "перевіряє вхід")
  Rel(pulsar, stripe, "оплата")
  Rel(pulsar, google, "озвучує, розпізнає")
  Rel(pulsar, resend, "надсилає листи")
```

## Контейнери

```mermaid
C4Container
  title Pulsar Kids — контейнери (один EC2, eu-north-1)
  Person(parent, "Батьки")
  Container(site, "Сайт", "статичний HTML", "website/ → pulsarkids.com")
  Container(game, "Гра", "React + Vite", "game/ → /play, /parents")
  Container(api, "API", "Java 21, Spring Boot", "api/ → api.pulsarkids.com")
  ContainerDb(db, "PostgreSQL", "на тому ж сервері")
  Container(caddy, "Caddy", "HTTPS, роздача файлів")
  Rel(parent, caddy, "HTTPS")
  Rel(caddy, site, "файли")
  Rel(caddy, game, "файли")
  Rel(caddy, api, "проксі")
  Rel(game, api, "JSON")
  Rel(api, db, "JDBC")
```

## Потік даних

```mermaid
sequenceDiagram
  actor P as Батьки
  participant G as Гра (сторінка входу)
  participant A as API
  participant D as PostgreSQL
  P->>G: відкриває посилання партнера ?promo=КОД
  G->>A: GET /api/promo?code=КОД
  A->>D: шукає код (без регістру)
  D-->>A: код, нагорода, чи дійсний
  A-->>G: { valid, reward }
  G-->>P: банер «Активовано партнерське запрошення…»
```

Правила: одна діаграма — одна думка; до 10–12 елементів; кожна стрілка підписана дією; без IP, номерів акаунтів і ключів.
