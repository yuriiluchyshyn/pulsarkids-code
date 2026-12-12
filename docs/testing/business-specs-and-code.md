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
- **CI паралельно:** сценарій оплати — це ~11 с запитів до пісочниці, тож у `.github/workflows/tests.yml` (його кличе `deploy.yml`) сценарії `@stripe` поділено за файлами на три job-и `api-tests (scenarios of paying 1/2/3)` (вибір — `-Dtest=BddTest -Dcontract.skip=true -Dcucumber.features=…`). Новий `.feature` з `@stripe` треба дописати в один зі списків `features` і в рядок `all` кроку-перевірки, інакше job падає. **Кожен сценарій має йти один раз**: до 2026-12-11 з `-Dcucumber.features` сценарії запускали два рушії JUnit (сам Cucumber і набір `BddTest`), а з `-Dtest` ще й окремий запуск surefire `contract` ганяв ті самі тести вдруге. Тепер `api/pom.xml` лишає лише рушії `junit-jupiter` і `junit-platform-suite`, а `contract` завжди ганяє тільки `ContractSnapshotTest` (`-Dcontract.skip=true` його вимикає). `promo-codes.feature` має фіксовані тексти кодів — він завжди цілий в одному job-і.

Відхилення від RFC: замість Testcontainers — вбудований PostgreSQL, як у наявних тестах. Ефект той самий (справжня база для кожного прогону), а Docker не потрібен ні локально, ні в CI.

## Рівень браузера: Playwright-BDD (`game/`)

| Що | Де |
|---|---|
| Запуск | `npm run e2e -w @pulsar/game` (з `pulsar-kids/`) або `scripts/test.sh here e2e`; у CI — `tests.yml` на двох машинах (`--shard`), його кличуть `quality.yml` і деплой з «Тести+» |
| Конфіг | `game/playwright.config.ts`: фічі з `../docs/specs/features` (і вкладених папок, `games/`), фільтр `@ui and not @wip` (`… and not @stripe`, доки не дано `STRIPE_SANDBOX_KEY` — тоді й `E2eServer` бере цей ключ), телефон (Pixel 7) |
| Сервери | сам піднімає **справжній** API на одноразовому PostgreSQL (`mvn -Pe2e test-compile exec:java` → `api/…/support/E2eServer`, порт 4390) і dev-сервер гри (4391, `/api` → 4390). Нічого не підмінюється |
| Page Object Model | `game/e2e/pages/` — сторінки, знайдені лише за роллю й текстом (`getByRole`, `getByLabel`, `getByTestId`) |
| Кроки | `game/e2e/steps/*.steps.ts`; фікстури — `game/e2e/fixtures.ts`; «Припустимо» власника — `e2e/support/OwnerApi.ts` (через API, не через екран; промокоди — прямо в пісочниці Stripe) |
| Згенероване | `.features-gen/`, `test-results/`, `playwright-report/` — поза git |
| Версії | `@playwright/test` 1.65.0, `playwright-bdd` 9.2.1; браузер — `npm run e2e:install -w @pulsar/game` |

На dev-сервері всі сторінки лежать у корені (`core/app/portal.ts` → `'dev'`), тож сторінка входу батьків там — `/parent-login`, а на pulsarkids.com — `/parents/parent-login`.

## ArchUnit (`api/…/architecture/ArchitectureTest.java`)

Іде в `mvn test`. Правила:

| Правило | Стан на 2026-12-09 |
|---|---|
| Лише конструкторна ін'єкція (без `@Autowired` на полях) | 1 давнє порушення заморожено |
| Без `System.out` / `System.err` | чисто (`Env`, `GeoIp` пишуть через SLF4J з 2026-12-09) |
| Без java.util.logging | чисто |
| Модулі (`com.pulsarkids.api.*` — шари `web`, `service`, `core`, `data`, `model`, `common`, `http`, `config`, `aspect` і модулі `mail`, `site`, `referral`, `promo`, `asyncjobs`) без циклів | чисто |
| `@RestController` — лише в пакетах `..web..` | чисто |
| `..data..` не залежить від `..web..` / `..service..` | чисто, заморожене правило |
| `@Service` не залежить від контролерів | чисто, заморожене правило |
| `..model..` не залежить від `..web..` / `..service..` / `..data..` | чисто, заморожене правило |
| Кожен `@Scheduled` — це `@Job` (`aspect/JobAspect`) | чисто |
| Кожен `Admin*Controller` позначено `@AdminOnly` | чисто |
| `SchemaService` викликає лише `aspect/SchemaAspect` | чисто |
| Ніхто не залежить від `aspect/` | чисто |

`FreezingArchRule`: давні порушення записано в `api/src/test/resources/archunit_store/` (у git), падає лише **нове** порушення; виправлене старе зникає зі сховища саме.

**Обережно з правилом циклів між модулями** (`modulesFreeOfCycles`). Цикл записано в сховище цілим текстом, разом з усіма залежностями. Тому нова залежність у звичному напрямку (`web → service`, `mail → service`) усередині вже записаного циклу змінює його текст. ArchUnit тоді вважає старий запис «виправленим» і видаляє його зі сховища (файл змінюється сам), а цикл називає «новим». Що робити:
1. Порівняти **шляхи** циклів («Slice mail -> Slice service -> Slice mail») у звіті `target/surefire-reports/…ArchitectureTest.txt` і в сховищі з git. Новий шлях — це справжній новий цикл, його треба прибрати з коду (наприклад, подією Spring замість прямого виклику, як `BillingLetter`).
2. Якщо нових шляхів немає: `git checkout -- api/src/test/resources/archunit_store`, потім один раз `mvn test -Dtest=ArchitectureTest -Darchunit.freeze.refreeze=true` і закомітити сховище разом із кодом. Правила шарів `domain`/`infrastructure` з RFC не взято. З 2026-12-09 угорі шари (`web`, `service`, `core`, `data`, `model`), а в кожному — домени (`account`, `billing`, `child`…); модулі `mail`, `promo`, `referral`, `site` — окремі зрізи (`code-guide/api.md`).

## PITest (мутаційне тестування)

- `mvn -Ppitest test-compile org.pitest:pitest-maven:mutationCoverage` (з `api/`); у CI — `quality.yml` (через `tests.yml`). Звіт — `api/target/pit-reports/index.html`.
- Мутує класи, правила яких закріплені модульними тестами (`core.Pauses`, `Reading`, `ScreenTime`, `RateWindow`, `FeedbackRules`, `Emails`, `Analytics`, `MetaConversions`, `Secrets`, `mail.core.*`), а не Spring-контекст: так прогін займає ~20 с.
- Базовий рівень 2026-11-23: 506 мутантів, знищено 73%, сила тестів 84%. 2026-12-09: 907 мутантів, знищено 84% (модульні тести `mail/core`: `ProgrammesRulesTest`, `DiscoverRulesTest`, `RhythmRulesTest`). Поріг — 80% (`mutationThreshold` у `pom.xml`): нижче — збірка падає. Піднімати разом із тестами; новий клас із модульними тестами додавати в `targetClasses`.

## Цикл нової фічі чи гри (Spec-First)

1. Бізнес-специфікація `docs/specs/features/<фіча>.feature` з вимог із `docs/inbox/` → **зупинка до погодження власника**.
2. Код API + кроки Cucumber (`@api`) → `mvn test` (з ArchUnit), PITest для нових правил.
3. Код гри / сайту + кроки Playwright-BDD (`@ui`) → `npm run e2e -w @pulsar/game`.
4. Усі сценарії зелені на обох рівнях → документи по місцях, оригінали в `docs/archive/<дата>/` (скіл `inbox-processor`).

## Знімок обличчя API (`ContractSnapshotTest`) і покриття (JaCoCo)

Страховка для переміщень і рефакторингу, де поведінка не має змінитися (з 2026-12-09). `ContractSnapshotTest` записує у `api/src/test/resources/contract/`:

- `routes.txt` — кожна адреса з методом і обробником (`Клас#метод`, без пакета);
- `answers.txt` — що кожна адреса відповідає незнайомцю, батькам, дитині й власникові (статус + JSON; мінливе — токени, дати, ідентифікатори — замінено на `<v>`);
- `texts.txt` — кожен текст кожною мовою так, як його віддає `MessageSource`.

Він іде окремим запуском surefire (`<execution id="contract">`) у власній JVM і без лінивих бінів: інші тести змінюють `Env` для всієї JVM, а бін, що не створюється, має впасти тут, а не на першому запиті в проді. Якщо попередній запуск `mvn test` упав, цей не стартує — тоді його звіт у `target/` старий.

Свідома зміна обличчя (нова адреса, новий текст): `mvn test-compile surefire:test@contract -Dsnapshot.update=true` у `api/`, переглянути diff файлів у git і закомітити разом із кодом. Diff, якого ти не чекав, — це помилка, а не привід оновити знімок.

JaCoCo пише звіт після `mvn test`: `api/target/site/jacoco/index.html` (без порогу). На 2026-12-09: рядки 70 %, гілки 55 %; найслабше — `service/billing/subscription/` (17 %), листи `ProgrammeLetters`, `RhythmLetters`, `DiscoverLetters` (< 10 %). Великий рефакторинг такого класу — лише після тестів на нього.
