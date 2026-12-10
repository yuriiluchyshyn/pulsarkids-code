# Pulsar Kids (WonderKids) • scripts

Допоміжні скрипти для проєкту Pulsar Kids. З 2026-11-23 вони лежать у репозиторії `pulsar-kids/` разом із кодом (`website/`, `game/`, `api/`, `packages/`) і `docs/` (окремий репозиторій `wonderkids-scripts` більше не ведеться; його історія — у `WonderKids/.git-archive/wonderkids-scripts.git`). Секрети скрипти читають з `WonderKids/.aws/` і `WonderKids/.secrets/`, поза репозиторієм. Скрипти скілів (`skills-*.sh`) і `kling` працюють на весь `WonderKids/`.

- **`dev.sh`** — запускає dev-сервери. Сайт, гра й API — три окремі проєкти (`website/`, `game/`, `api/`), у кожного свій сервер; сайт і гра доступні по локальній мережі (для телефона/планшета).
  ```bash
  ./dev.sh            # гра: http://localhost:4321 + API за нею (Java, api, порт 4323)
  ./dev.sh 4500       # те саме, гра на іншому порту
  ./dev.sh site       # сайт: http://localhost:4322 (/, /en/, /pl/)
  ./dev.sh api        # лише API: http://localhost:4323/api/health
  ./dev.sh all        # усе одразу
  ```
  API збирається Maven-ом (потрібні Java 21+ і `mvn`) лише коли змінились його файли. Без Java гру можна запустити проти задеплоєного API: `VITE_API_TARGET=https://api.pulsarkids.com ./dev.sh`.

- **`android.sh`** — Android-емулятори: інтерактивний застосунок у консолі. Створює й запускає пристрої (телефони, планшети, складаний; будь-яка версія Android — образ завантажить сам), відкриває в Chrome пристрою сайт або гру — локальні (через `adb reverse`, тож на пристрої це той самий `localhost:4321` / `:4322`; сервер, якщо не працює, запустить у новому вікні Terminal) чи задеплоєні, і дає інструменти: поворот екрана, повільна мережа й офлайн, вимкнені анімації (`prefers-reduced-motion`), темна тема, розмір шрифту, знімок і відео екрана (у `android-captures/`), DevTools через `chrome://inspect`.
  ```bash
  ./android.sh
  ```
  Потрібні Android SDK у `~/Library/Android/sdk` (command-line tools, emulator, platform-tools) і Java.

- **`autopush.sh`** — спершу пакує скіли для акаунта claude.ai (`skills-export-for-account.sh`), потім збирає `docs/gemini-notebook.md` і, якщо в репозиторії `pulsar-kids/` є зміни, автоматично комітить та пушить їх. Те саме пакування робить `wonderkids-marketing-handoff/push.sh`.
  ```bash
  ./autopush.sh                 # авто-повідомлення з датою/часом
  ./autopush.sh "fix: ..."      # власне повідомлення коміту
  ```
  Коміти створюються від імені приватного акаунта (через `git -c`, без зміни глобального конфіга).

- **`claude-account.sh`** — інтерактивний перемикач акаунтів Claude (macOS): 1) hello@pulsarkids.com — Pulsarkids (Team), 2) hello@pulsarkids.com — особистий (та сама пошта, інша організація), 3) Gmail через SSO (пошту спитає при першому вході). Акаунт обирається стрілками, а «де перемкнути» — галочками (усі ввімкнені): консоль (Claude Code), сайт claude.ai, розширення Claude в Chrome, програма на компі (Claude.app).
  - консоль: токени кожного акаунта — у Keychain (сервіс `claude-account-switch`), профіль — у `~/.claude-accounts/<акаунт>/`;
  - сайт: кожному акаунту — свій профіль Chrome (спитає один раз), claude.ai відкривається в ньому;
  - розширення Claude в Chrome: скрипт закриває Chrome, ставить вхід розширення потрібного акаунта (копія в `~/.claude-accounts/<акаунт>/chrome-ext/`) і відкриває Chrome з тими самими вкладками;
  - програма: скрипт закриває Claude.app, ставить файли входу потрібного акаунта (копія в `~/.claude-accounts/<акаунт>/app/`) і відкриває знову.
  ```bash
  ./claude-account.sh          # меню: ↑/↓ + Enter — акаунт, Пробіл — галочки «де»
  ./claude-account.sh 3        # одразу все на Gmail
  ./claude-account.sh status   # хто де увійшов
  ./claude-account.sh save     # запам'ятати поточні входи
  ```

- **`auth0/`** — тенант Auth0 Pulsar Kids (`dev-7l08kilgmxhlt387`; спершу `auth0 login`, обрати цей тенант):
  - `emails.sh` — листи Auth0 (підтвердження пошти, зміна пароля, код) трьома мовами: збирає `emails/build.mjs` зі слів `emails/words.json` і завантажує; ставить Action `actions/remember-lang.js` (мова входу → `user_metadata.lang`, за нею й обирається мова листа). Тексти листів правити тут, не в дашборді. `./auth0/emails.sh [templates|actions]`.
  - `login-page.sh` — сторінка `auth.pulsarkids.com` навколо форми (`login-page.liquid`: посилання на сайт, вхід дитини, вибір мови). **Потрібен платний план Auth0** — на Free API відповідає 402, тож зараз її немає.

- **Бекапи бази** — `.github/workflows/db-backup.yml` щоночі; `node docs-sync.mjs backup-list` — список копій на Диску, `backup-upload <файл>` — покласти зашифрований дамп (`docs/architecture/backups.md`).
- **Як читати вивід `deploy.sh`**: спершу блок «План» (усі кроки по порядку), далі кожен крок — `━━ [n/N] Назва · що робить`; у кроці `✓` — зроблено, `•` — що відбувається, `⚠` — варто глянути, `✗` — тут зупинилось. Наприкінці — зелений «ГОТОВО за …» з часом кожного кроку або червоний «ДЕПЛОЙ ЗУПИНЕНО на кроці [n/N] …» з тим, що встигло пройти. Кольори — лише в терміналі (`NO_COLOR=1` вимикає, `FORCE_COLOR=1` вмикає в лозі).
- **`deploy.sh` → пункти «Документи» й «Інфраструктура»** — блокноти й документи на Google Диск (за замовчуванням увімкнено) і Terraform (`plan`, `apply` лише змін; за замовчуванням вимкнено); обидва — до деплою коду, помилка зупиняє все. З командного рядка: `./deploy.sh prod drive infra`.
- **`brevo-templates.mjs`** (`deploy.sh` → «Шаблони листів») — збирає з `pulsar-kids-mail-templates/email-templates/<мова>/` автогенеровану `email-templates/brevo/` (`--build`; кожен лист таким, яким іде в Brevo), порівнює її з Brevo і переносить змінене (`--apply`); **`brevo-workflow.mjs`** — сценарії Brevo як код: ланцюжок «Залучення · день N» і листи демо, звіту, плану; `--stale --apply` оновлює лише ті, що відрізняються будовою чи копіями листів, а ручні кроки пише рядками `MANUAL:` (у деплої — помаранчевим); ключі — `WonderKids/.secrets/brevo.env` (`docs/architecture/emails.md`, § Brevo).
- `secrets-backup.sh` — зашифрована копія `.secrets` у `~/PulsarKidsKeys`, сама перед кожним деплоєм (`docs/architecture/backups.md`).
- **`terraform.sh`** — Terraform (`docs/architecture/infrastructure.md`); стан у git лише зашифрований (`infra/state/`), розшифровує й шифрує сам.
- **`docs-notebook.mjs`** — збирає джерела для блокнота Gemini: `docs/docs-gemini-notebook.md` (уся чинна документація, без історії, неопрацьованого, планів і даних сервера) і `.claude/skills-gemini-notebook.md` (усі наші скіли). Те, що не вміщається в один Google Doc, продовжується у файлах `_2`, `_3`… Запускається перед кожним комітом (`deploy.sh`, `autopush.sh`); `--check` — лише перевірити, чи він актуальний.
- **`docs-sync.mjs`** — документи ↔ Google Диск власника ↔ Gemini (`docs/architecture/docs-sync.md`). Усе в папці «Pulsar Kids» на Диску: `push` кладе туди блокноти (кожен файл — окремий Google Doc: `Docs Gemini Notebook`, `Docs Gemini Notebook_2`…, `Skills Gemini Notebook`) і дзеркала `docs/` (без `env-aws-prod/` і `inbox/`) та `.claude/` — з лічильником, орієнтовним часом і списком того, що не надіслалось; `pull` забирає затверджене в Gemini з її `inbox/` у `docs/inbox/`. Запускається SessionStart hook-ом; без входу мовчить.
  ```bash
  node docs-sync.mjs login            # один раз: вхід Google, токен у WonderKids/.secrets/google/drive-token.json
  node docs-sync.mjs push --dry-run   # що змінилось би на Диску
  node docs-sync.mjs share a@gmail.com  # акаунт Gemini: читає папку, пише в inbox/
  ```

- **`update-catalog.sh`** — оновлює каталог ігор для сайту (`npm run catalog` в `game` → `packages/catalog/src/{uk,en,pl}.json`). Запускати після змін у конфігах, текстах чи завданнях ігор: `tests/catalog.test.ts` падає, якщо каталог застарів.
  ```bash
  ./update-catalog.sh           # перегенерувати файли і показати, що змінилось
  ./update-catalog.sh --check   # лише перевірити, чи каталог актуальний
  ```

- **`ads/meta-ads.mjs`** — реклама у Facebook / Instagram через Meta Marketing API. Кампанії, аудиторії й тексти описані в `ads/campaigns.json`, ключі — в `ads/.env` (зразок у `.env.example`).
  ```bash
  node ads/meta-ads.mjs check                      # токен, рекламний акаунт і сторінка доступні
  node ads/meta-ads.mjs search "батьки"            # критерії таргетингу для campaigns.json
  node ads/meta-ads.mjs plan                       # показати, що буде створено, без звернення до Meta
  node ads/meta-ads.mjs create                     # створити все на паузі (Польща, США, Канада; українська зібрана вручну)
  node ads/meta-ads.mjs launch pulsar-parents-pl   # увімкнути — звідси списуються гроші; 7 днів рахуються від цієї миті
  node ads/meta-ads.mjs stats                      # статус і результати
  ```

- **`ads/creative/`** — вихідники рекламних картинок і відео трьома мовами (слова — у `texts.js`, мова — `?lang=en|pl`; `render.mjs` знімає сторінку headless-браузером, `encode.swift` збирає кадри в mp4); готові файли лежать поруч у `ads/`. Як усе влаштовано — `wonderkids-marketing-handoff/projects/pulsar-kids/docs/strategy/06-meta-ads.md`.

- **`deploy.sh`** (= `aws/deploy.sh`) — деплой на сервер AWS: сайт (`website`), гра (`game`), API (`api`), а також змінні API, Caddyfile, логи, ssh. **Питає лише в меню, на початку**: куди (dev / dev + prod / prod) і що. Вибір у меню — це згода на все вибране (деплой, перенесення в Stripe, Brevo, Terraform); далі — без жодних запитань, повідомлення коміту пише Claude (своє — `-m "…"`):
  1. **тут тестів немає** — усі перевірки йдуть на GitHub після пушу, з будь-якої гілки (`npm test`, `mvn verify`, `ApiTest`, сценарії зі Stripe — паралельно). Тут — лише з `--no-commit` у прод (GitHub коду не бачить) або на прохання `--local-checks`; `--skip-checks` — без жодних тут;
  2. **dev**: збирає робочу теку тут і копіює на dev;
  3. коміт усього зміненого в `pulsar-kids/` (від приватного акаунта) з рядком `Deploy: dev` / `Deploy: dev, prod` / `Deploy: prod` і пуш у поточну гілку;
  4. **prod**: деплоїть GitHub Actions, коли його чеки зелені; скрипт показує кожну джобу GitHub, її крок і скільки лишилось (`aws/run-progress.mjs`; Ctrl+C — перестати стежити). З `dev` не чекає: дає посилання на перевірки GitHub. З іншої гілки, ніж `main`, GitHub деплоїть у прод саме її (рядок `Deploy: … prod`); без prod у рядку — лише перевіряє. Якщо нового коміту немає — запускає деплой на GitHub сам.
  Під час довгого кроку — живий рядок: що саме йде, скільки минуло, скільки лишилось кроку й усьому деплою. Час береться з минулих запусків (`.deploy-times`, поза git); збірки API й гри йдуть одночасно, ssh — одним з’єднанням.
  ```bash
  ./deploy.sh                          # меню
  ./deploy.sh dev game                 # гра в dev; GitHub лише перевірить коміт
  ./deploy.sh both game api -m "feat: …"   # dev звідси, потім prod через GitHub
  ./deploy.sh prod all -y              # усе в prod через GitHub, нічого не питаючи
  ./deploy.sh prod env                 # змінні API в prod (звідси, без git)
  ./deploy.sh dev game --no-commit     # лише деплой; з prod — деплой у prod звідси, по-старому
  ```
- **GitHub Actions** (`.github/workflows/deploy.yml` у корені `pulsar-kids/`) — пуш у `main`: тести й збірка, і лише коли все зелене — деплой у **prod** усіх частин, що змінились з останнього деплою в prod (який коміт де стоїть, записано на сервері в `/srv/pulsar[-dev]/.deployed/`). Коміт із `Deploy: dev` лише перевіряється. Пуш у `development` — те саме в dev. Вручну — Actions → Deploy → Run workflow.
- **`aws/github-ci-setup.sh`** — один раз (і для заміни ключа): окремий SSH-ключ для GitHub на сервері, секрет `DEPLOY_SSH_KEY` і змінні `DEPLOY_HOST`, `DEPLOY_KNOWN_HOSTS`, `VITE_AUTH0_*` у репозиторії. `github-ci-setup.sh stripe` — лише ключ **пісочниці** Stripe з `game/.env.local` у секрет `STRIPE_SANDBOX_KEY` (тести оплати на GitHub).
- **`deploy-vercel.sh`** — старий деплой через Vercel (коміт вибраної теки й пуш); з 26.10.2026 не використовується.

## Одноразове налаштування Vercel після розділення

До розділення був один Vercel-проєкт (корінь репозиторію) на всі домени. Тепер їх два, з одного репозиторію `yuriiluchyshyn/wonderkids`. Порядок такий, щоб сайт не зник ні на хвилину:

1. **Новий проєкт для сайту** (Add New → Project → той самий репозиторій): Root Directory — `site`, Framework — Vite. Змінні оточення не потрібні. Увімкнути Web Analytics. Перший деплой дасть адресу `*.vercel.app` — перевірити на ній сторінку трьома мовами.
2. **Перенести домени сайту** зі старого проєкту в новий: `pulsarkids.com` (і `www`, якщо є) та `wonderkids.yluch.app`. У старому лишаються `play.` і `parents.` (та `play.` / `parents.wonderkids.yluch.app`).
3. **Старий проєкт стає проєктом гри**: Settings → Build and Deployment → Root Directory — `game`. Змінні оточення (база, JWT, Auth0, Resend…) лишаються як є.
4. Запушити розділений репозиторій: `./deploy.sh all`.

Кроки 1–2 можна зробити ще до пушу, якщо задеплоїти сайт із локальної теки: `cd website && vercel link && vercel deploy --prod`.

Після цього `/api` живе лише на порталах гри: перевірка здоров’я — `curl https://play.pulsarkids.com/api/health` (адреса `pulsarkids.com/api/...` більше не відповідає).

## Одноразове налаштування Vercel для API (Java)

API більше не живе у функціях проєкту гри (там був ліміт Hobby — 12 функцій на деплой, і всі 12 були зайняті). Тепер це окремий сервіс `api` (Spring Boot) і окремий Vercel-проєкт `pulsarkids-api`: Vercel збирає з `backend/Dockerfile.vercel` контейнерний образ і запускає його як одну функцію, тож ендпоінтів може бути скільки завгодно.

Порядок такий, щоб гра не лишилась без API ні на хвилину (до кроку 5 для відвідувачів нічого не змінюється):

```bash
./setup-vercel-api.sh status    # що де зараз (нічого не змінює)
./setup-vercel-api.sh project   # 1. створити проєкт pulsarkids-api (Root Directory: backend)
./setup-vercel-api.sh env       # 2. скопіювати змінні API з проєкту гри (значення не друкуються)
./setup-vercel-api.sh deploy    # 3. зібрати й задеплоїти API з локальної теки
./setup-vercel-api.sh domain    # 4. api.pulsarkids.com → новий проєкт
./setup-vercel-api.sh check     #    API відповідає і знає країну відвідувача
./deploy.sh all                 # 5. пуш: гра й сайт починають ходити на api.pulsarkids.com
```

- Якщо на кроці 2 скрипт каже, що якусь змінну не прочитано (у Vercel вона позначена Sensitive), додай її в `pulsarkids-api` → Settings → Environment Variables руками. `JWT_SECRET` мусить бути той самий, що в грі: ним підписані сесії батьків і зашифровані ключі озвучки.
- `VITE_AUTH0_DOMAIN` і `VITE_AUTH0_CLIENT_ID` потрібні в обох проєктах: гра з ними збирається, API ними перевіряє токени.
- Після кроку 5 змінні бази, JWT, Resend у проєкті гри (`wonderkids`) більше не потрібні — їх можна прибрати, коли впевнишся, що все працює.
- Перевірка: `curl https://api.pulsarkids.com/api/health`. Перший запит після кількох хвилин тиші повільніший — Vercel будить контейнер.
