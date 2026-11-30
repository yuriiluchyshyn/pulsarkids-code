# Перевірки: бізнес-специфікації, архітектура, мутації

Навіщо: вимоги бізнесу мають перевірятися не тестами, які той самий агент дописав під власний код, а окремим документом, який власник погодив заздалегідь. Звідси три рівні (RFC-001, п. 4, 10, 12):

1. **Бізнес-специфікація** — `docs/specs/features/*.feature` (Gherkin українською). Пишеться й погоджується **до** коду.
2. **Її виконання** — ті самі `.feature` на двох рівнях: API (Cucumber) і браузер (Playwright-BDD).
3. **Запобіжники коду** — ArchUnit (форма коду API) і PITest (чи тести справді ловлять зламану логіку).

Поряд лишаються наявні тести: `npm test` (сайт, гра, пакети, `node:test`), `npm run check:content`, `mvn test` (`ApiTest` — усе API по HTTP), і ручні тест-кейси `docs/test-cases/`.

## Gherkin: `docs/specs/features/`

- Мова — українська (`# language: uk`: `Функціонал`, `Rule`, `Сценарій`, `Структура сценарію`, `Приклади`, `Припустимо`, `Коли`, `Тоді`, `І`).
- Кожен сценарій має тег рівня: `@api` — виконує Cucumber, `@ui` — Playwright-BDD; обидва теги — обидва рівні. Тег `@stripe` — сценарій оплати: плани живуть лише в Stripe (власник, 2026-11-24), тож він іде проти **пісочниці Stripe** і пропускається, коли її ключа немає (нижче).
- Мова бізнесу: ні SQL, ні JSON, ні CSS-селекторів, ні HTTP-кодів. Граничні значення — `Структура сценарію` + `Приклади`.
- «Припустимо …» описує стан (його кроки ідемпотентні), «Коли» — дію, «Тоді» — результат.
- Перший файл — `promo-codes.feature` (промокоди партнерів — промокоди Stripe). Формат і правила — `docs/specs/README.md`.

## Рівень API: Cucumber (`api/`)

| Що | Де |
|---|---|
| Запуск | `BddTest` (JUnit Platform Suite, рушій `cucumber`), бере `../docs/specs/features`, фільтр `@api and not @wip` — у `junit-platform.properties`, тож частину сценаріїв вибирає `mvn test -Dtest=BddTest "-Dcucumber.filter.tags=@api and not @stripe and not @wip"` (секунди); іде в `mvn test` / `mvn verify`, тож тримає кожен деплой |
| Кроки | `api/src/test/java/com/pulsarkids/api/bdd/*Steps.java` — лише через адреси API (як клієнт), ніколи через внутрішні класи |
| Контекст | `SpringContext`: увесь сервіс на випадковому порту (`@SpringBootTest`), один на всі сценарії |
| База | `support/TestEnv`: PostgreSQL із jar (`embedded-postgres`), без Docker і ніколи не продакшн; зовнішні сервіси вимкнено |
| Версії | Cucumber 7.34 (8.x вимагає JUnit 6), JUnit 5.14 (`junit-jupiter.version` у `pom.xml`: Cucumber 7.34 потребує Platform 1.13+) |

**Сценарії й тести оплати — на пісочниці Stripe.** Ключ — `support/StripeSandbox`:
- береться змінна `STRIPE_SANDBOX_KEY`, а якщо її немає — `STRIPE_SECRET_KEY` з `game/.env.local`;
- приймається лише ключ пісочниці (`sk_test_` / `rk_test_`).

Як це влаштовано:
- **BDD:** хук `bdd/StripeHooks` для `@stripe` дає сервісу цей ключ. Без ключа він пропускає сценарій через assumption — це не помилка.
- **`ApiTest`:** тести оплати (`paying…`, `aCodeFreeForEver…`, `aFounder…`) працюють так само через `inSandbox`.
- **Прибирання:** усе, що тест створив у Stripe, він прибирає. Акаунти видаляються через видалення акаунта, а з ними клієнти й підписки. Коди вимикаються, тимчасові купони видаляються.
- **CI:** секрет `STRIPE_SANDBOX_KEY` (кладе `scripts/aws/github-ci-setup.sh stripe`); без нього ці тести там пропускаються з попередженням, а `deploy.sh` тоді сам ганяє всі тести API локально.

Відхилення від RFC: замість Testcontainers — вбудований PostgreSQL, як у наявних тестах. Ефект той самий (справжня база для кожного прогону), а Docker не потрібен ні локально, ні в CI.

## Рівень браузера: Playwright-BDD (`game/`)

| Що | Де |
|---|---|
| Запуск | `npm run e2e -w @pulsar/game` (з `pulsar-kids/`); у CI — `.github/workflows/quality.yml` |
| Конфіг | `game/playwright.config.ts`: фічі з `../docs/specs/features` (і вкладених папок, `games/`), фільтр `@ui and not @wip` (`… and not @stripe`, доки не дано `STRIPE_SANDBOX_KEY` — тоді й `E2eServer` бере цей ключ), телефон (Pixel 7) |
| Сервери | сам піднімає **справжній** API на одноразовому PostgreSQL (`mvn -Pe2e test-compile exec:java` → `api/…/support/E2eServer`, порт 4390) і dev-сервер гри (4391, `/api` → 4390). Нічого не підмінюється |
| Page Object Model | `game/e2e/pages/` — сторінки, знайдені лише за роллю й текстом (`getByRole`, `getByLabel`, `getByTestId`) |
| Кроки | `game/e2e/steps/*.steps.ts`; фікстури — `game/e2e/fixtures.ts`; «Припустимо» власника — `e2e/support/OwnerApi.ts` (через API, не через екран; промокоди — прямо в пісочниці Stripe) |
| Згенероване | `.features-gen/`, `test-results/`, `playwright-report/` — поза git |
| Версії | `@playwright/test` 1.65.0, `playwright-bdd` 9.2.1; браузер — `npm run e2e:install -w @pulsar/game` |

На dev-сервері всі сторінки лежать у корені (`core/app/portal.ts` → `'dev'`), тож сторінка входу батьків там — `/parent-login`, а на pulsarkids.com — `/parents/parent-login`.

## ArchUnit (`api/…/architecture/ArchitectureTest.java`)

Іде в `mvn test`. Правила:

| Правило | Стан на 2026-11-23 |
|---|---|
| Лише конструкторна ін'єкція (без `@Autowired` на полях) | 1 давнє порушення заморожено |
| Без `System.out` / `System.err` | 2 давні (`Env`, `GeoIp`) заморожено |
| Без java.util.logging | чисто |
| Модулі (`com.pulsarkids.api.*`) без циклів | наявні цикли заморожено |
| `@RestController` — лише в пакетах `..web..` | чисто |
| `..data..` не залежить від `..web..` / `..service..` | чисто, заморожене правило |
| `@Service` не залежить від контролерів | чисто, заморожене правило |
| `..model..` не залежить від `..web..` / `..service..` / `..data..` | чисто, заморожене правило |

`FreezingArchRule`: давні порушення записано в `api/src/test/resources/archunit_store/` (у git), падає лише **нове** порушення; виправлене старе зникає зі сховища саме.

**Обережно з правилом циклів між модулями** (`modulesFreeOfCycles`). Цикл записано в сховище цілим текстом, разом з усіма залежностями. Тому нова залежність у звичному напрямку (`web → service`, `mail → service`) усередині вже записаного циклу змінює його текст. ArchUnit тоді вважає старий запис «виправленим» і видаляє його зі сховища (файл змінюється сам), а цикл називає «новим». Що робити:
1. Порівняти **шляхи** циклів («Slice mail -> Slice service -> Slice mail») у звіті `target/surefire-reports/…ArchitectureTest.txt` і в сховищі з git. Новий шлях — це справжній новий цикл, його треба прибрати з коду (наприклад, подією Spring замість прямого виклику, як `BillingLetter`).
2. Якщо нових шляхів немає: `git checkout -- api/src/test/resources/archunit_store`, потім один раз `mvn test -Dtest=ArchitectureTest -Darchunit.freeze.refreeze=true` і закомітити сховище разом із кодом. Правила шарів `domain`/`infrastructure` з RFC не взято: у API пакети за функціями (`mail`, `promo`, `referral`…), а не за шарами.

## PITest (мутаційне тестування)

- `mvn -Ppitest test-compile org.pitest:pitest-maven:mutationCoverage` (з `api/`); у CI — `quality.yml`. Звіт — `api/target/pit-reports/index.html`.
- Мутує класи, правила яких закріплені модульними тестами (`core.Pauses`, `Reading`, `ScreenTime`, `RateWindow`, `FeedbackRules`, `Emails`, `Analytics`, `MetaConversions`, `Secrets`, `mail.core.*`), а не Spring-контекст: так прогін займає ~20 с.
- Базовий рівень 2026-11-23: 506 мутантів, знищено 73%, сила тестів 84%. Поріг — 70% (`mutationThreshold` у `pom.xml`): нижче — збірка падає. Піднімати разом із тестами; новий клас із модульними тестами додавати в `targetClasses`.

## Цикл нової фічі чи гри (Spec-First)

1. Бізнес-специфікація `docs/specs/features/<фіча>.feature` з вимог із `docs/inbox/` → **зупинка до погодження власника**.
2. Код API + кроки Cucumber (`@api`) → `mvn test` (з ArchUnit), PITest для нових правил.
3. Код гри / сайту + кроки Playwright-BDD (`@ui`) → `npm run e2e -w @pulsar/game`.
4. Усі сценарії зелені на обох рівнях → документи по місцях, оригінали в `docs/archive/<дата>/` (скіл `inbox-processor`).
