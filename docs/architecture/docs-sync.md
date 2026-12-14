# Документи ↔ Google Диск ↔ Gemini

Навіщо: власник працює з документацією в блокноті Gemini і там же створює нові документи (архітектура, ігри, продукт). Тож:

- **Два зібрані джерела для блокнота Gemini.** `docs/docs-gemini-notebook.md` («Docs Gemini Notebook») — уся чинна документація проєкту; `.claude/skills-gemini-notebook.md` («Skills Gemini Notebook») — усі наші скіли, тобто як Claude Code робить роботу. На Диску кожен файл лежить окремим Google Doc.
- **Третє джерело — «Gemini Skill Pulsar Kids»** (`docs/skill-gemini-notebook.md`): інструкція для Gemini — що в джерелах, як шукати (мапа, заголовки `📄 <шлях>`), як відповідати і як готувати новий документ для `inbox_NotebookLM`. Збирається тим самим скриптом, список розділів і частин у ньому — з поточних блокнотів.
- **Мапа навігації.** На початку кожної частини блокнота — «🧭 Мапа навігації»: розділ → документ (шлях, назва, перший рядок) → у якій частині він лежить; та сама мапа в усіх частинах. У заголовку — «Версія вмісту» і «Оновлено» (час, коли вміст востаннє змінився; при перезбиранні без змін не рухається).
- **Нічого не губиться.** Документ із папки, якої немає в списку розділів (нова підпапка `architecture/`, нова папка в `docs/`), потрапляє в розділ «Інші документи»; поза блокнотом лише `archive/`, `inbox/`, `future/`, `env-aws-prod/`. (До 2026-11-28 `architecture/code-guide/` у блокнот не потрапляв.)
- **Розбиття на частини.** Якщо блокнот не вміщається в один Google Doc (понад 900 тис. символів; Google Doc тримає близько 1 млн), скрипт продовжує його у файлах `_2`, `_3`…: `docs-gemini-notebook_2.md` → Google Doc «Docs Gemini Notebook_2». Ріже між розділами або між документами, а не посеред документа. У кожній частині є свій заголовок («частина 2 з 2»), зайві частини видаляються. До блокнота Gemini треба підключити всі частини.
- **Документи живуть на GitHub, на Диск іде лише зібране для Gemini.** Самі документи (`docs/`) і скіли (`.claude/skills/`) на Диск більше не копіюються (до 2026-12-11 там були дзеркала `docs/` і `.claude/`). Команда читає їх у репозиторії `pulsar-kids-team` (розділ «Копія для команди» нижче).
- **Gemini → `docs/inbox/`.** Документ, який власник затвердив у Gemini, зберігається в папку Диска `inbox`. Скрипт забирає його в `docs/inbox/`, а далі все йде звичним процесом `inbox-processor` (розкладання → approve → імплементація → `docs/archive/<дата>/`).

## Папка на Диску

Усе лежить в одній папці власника — «Pulsar Kids», <https://drive.google.com/drive/folders/1J5ntE2C1pUOdKjh9zO65WhTQ7asHkIgM> (`DRIVE_ROOT` у скрипті; `GDRIVE_ROOT_FOLDER_ID` підміняє):

| На Диску | Що | Звідки |
|---|---|---|
| `Docs Gemini Notebook` (+ `_2`, `_3`…) | Зібрана чинна документація | `docs/docs-gemini-notebook.md` (+ `_2.md`…) |
| `Skills Gemini Notebook` (+ `_2`…) | Зібрані наші скіли | `.claude/skills-gemini-notebook.md` (+ `_2.md`…) |
| `Gemini Skill Pulsar Kids` | Інструкція для Gemini: як працювати з блокнотами | `docs/skill-gemini-notebook.md` |
| `inbox_NotebookLM/` (+ `taken/`) | Спільна вхідна папка другого акаунта (NotebookLM, Gemini) | шлюз копіює звідси в `inbox/` (розділ нижче) |
| `inbox/` (+ `inbox/synced/`) | Приватна вхідна папка основного акаунта: копії з `inbox_NotebookLM` | → `docs/inbox/`; забране переноситься в `inbox/synced/` |

## Що входить у блокноти

Обидва збирає `scripts/docs-notebook.mjs` (Node, без залежностей). Перезбір без змін дає ті самі файли: дати в них немає, лише хеш вмісту.

**Docs Gemini Notebook:**

| Входить (чинне) | Не входить |
|---|---|
| `docs/README.md`, `product/`, `games/implemented/ПРАВИЛА_ІГОР.md` | `archive/`: історія |
| `architecture/` (рішення) і `architecture/api-code-implementation/`, `game-code-implementation/`, `website-code-implementation/` | `inbox/`, `future/`: не опрацьоване, не погоджене |
| `games/implemented/<гра>/…`: опис гри; з пакета завдань (`<!-- game-task-pack v1 -->`) лише паспорт | `env-aws-prod/`: IP сервера й номери акаунтів |
| `test-cases/` | файли лише з JSON-завданнями, `build/`, `pack/`, `.venv`, історичні файли зі списку `HISTORICAL` у скрипті |

**Skills Gemini Notebook** — наші скіли по рівнях (шляхи від `WonderKids/`): карта `WonderKids/.claude/skills/README.md`, загальні скіли робочої папки (справжні папки, якщо є), `pulsar-kids/.claude/skills/` (сайт і гра), `wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/` (маркетинг) і `wonderkids-marketing-handoff/.claude/skills/` (портал: Автопілот, студія, `connect-project`). Від кожного скіла йдуть `SKILL.md` і решта його `.md`. Сторонні скіли (`npx skills`, `.agents/skills/`) не входять. Папки поза репозиторієм читаються, якщо вони є на машині, тож повний skills-блокнот збирається на комп'ютері власника.

У кожному блокноті документи йдуть розділами із заголовком `📄 <шлях>`, а власні заголовки документа опущено на два рівні.

## Коли збирається і як потрапляє на Диск

- **Лише з деплоєм у prod.** `scripts/deploy.sh` запускає `docs-notebook.mjs` перед `git add`, лише коли деплой іде в prod (prod або dev + prod); деплой лише в dev блокнотів не збирає й на Диск нічого не шле. `scripts/autopush.sh` збирає їх лише на гілці `main` (push у `main` — це деплой у prod). Тож у продакшн-коміті блокноти завжди свіжі, а в dev-комітах можуть відставати.
- **На Диск** їх кладе `scripts/docs-sync.mjs push`: збирає заново й надсилає кожен файл окремим Google Doc, а зайві частини видаляє. `push` запускає лише деплой у prod (`deploy.sh`, пункт «Документи», типово увімкнений для prod і недоступний для dev) або GitHub `docs-drive.yml` на push у `main`. Старт сесії Claude Code і `inbox-processor` нічого на Диск не шлють. Вручну: `node scripts/docs-sync.mjs push`.
- `node scripts/docs-notebook.mjs --check` повертає помилку, якщо блокнот застарів: це готова перевірка для CI.

**З GitHub Actions** (`.github/workflows/docs-drive.yml`): кожен push у `main`, що зачіпає `docs/` чи `.claude/`, кладе на Диск блокноти (і лише їх) **як закомічені** (`push --prebuilt`: у CI немає папки маркетингу, тож Skills Notebook там не перезбирається). Потрібні два секрети репозиторію: `GOOGLE_OAUTH_CLIENT` і `GOOGLE_DRIVE_REFRESH_TOKEN`. Їх один раз кладе `scripts/docs-drive-ci-setup.sh` після `login` на Mac власника. Без секретів workflow лише попереджає й нічого не ламає. Токен має доступ до всього Диска власника; якщо репозиторій колись стане публічним, токен треба відкликати на <https://myaccount.google.com/permissions>.

### Коли що синхронізується

| Напрям | Коли |
|---|---|
| Репозиторій → Диск (лише блокноти Gemini й інструкція для Gemini) | `deploy.sh` у prod з пунктом «Документи» (до деплою); GitHub `docs-drive.yml` — push у `main`, якщо коміт не з `deploy.sh`; вручну `node scripts/docs-sync.mjs push`. Деплой у dev — ніколи |
| `docs/`, `.claude/skills/` → репозиторій `pulsar-kids-team` (`projects/`) | GitHub `team-docs.yml` — кожен push у `main`, що їх зачіпає; вручну в Actions |
| `inbox_NotebookLM` → `inbox` (копія від основного акаунта) | GitHub `drive-intake.yml`: кожен push у `main`, запит із Mac (старт сесії, `pull --fresh`), вручну в Actions |
| Диск `inbox` → `docs/inbox/` | старт сесії Claude Code; `node scripts/docs-sync.mjs pull --fresh` (так починає скіл `inbox-processor`) |
| База даних → «Pulsar Kids Backups» | щоночі GitHub `db-backup.yml` (`backups.md`) |

### Журнал змін блокнотів

Поруч із кожним блокнотом — його журнал: `docs/docs-gemini-notebook.changelog.md` і `.claude/skills-gemini-notebook.changelog.md`. Кожен рядок — нова версія: коли зібрано (UTC), версія (та сама, що «Версія вмісту» в заголовку блокнота), які документи додано / змінено / прибрано, і колонка **«На Диску»**: `—`, доки версію не надіслано, і `✓ <час>`, коли всі частини блокнота вже на Диску. Рядок пише `docs-notebook.mjs` (лише коли блокнот змінився), відмітку — `docs-sync.mjs push`. Журнали лежать у репозиторії (на Диск не йдуть). Останні 300 версій.

### Помилка зупиняє все

`scripts/deploy.sh` збирає блокноти й надсилає їх на Диск **одразу після тестів, до будь-якого деплою й коміту**. Якщо блокнот не зібрався або хоч одну частину не надіслано — деплой зупиняється, нічого не задеплоєно, не закомічено, не запушено. Так само `scripts/autopush.sh` не комітить, якщо блокнот не зібрався. Тому відмітка «✓ на Диску» потрапляє в той самий коміт. Поки йдуть блокноти, Диск і Terraform, у фоні вже збираються API й гра першого середовища: збірка лише створює файли тут, а якщо щось зупинило деплой, її теж зупиняють.

### Як виглядає заливка

- Надсилаються лише блокноти Gemini (частини одночасно) й інструкція для Gemini; наприкінці — підсумок «N з N надіслано, N без змін, N видалено».
- Надіслане раніше й незмінене (md5) не повторюється.
- **Помилки** не зупиняють решту: наприкінці — список «⚠️ Не надіслано на Диск» з причиною кожного файла: «немає доступу (403)» (акаунт не має права на файл чи папку — поділіться нею як «Редактор» або увійдіть іншим акаунтом), «не знайдено (404)», «немає доступу до файла на диску» (локальний файл не читається). Тоді скрипт завершується з кодом 1. Прострочений вхід (401) зупиняє одразу: `node scripts/docs-sync.mjs login`.
- **Під час деплою** — пункт меню `scripts/deploy.sh` **«Документи»** (увімкнений за замовчуванням; з командного рядка — `deploy.sh prod drive …`): одразу після тестів, до деплою й коміту, `push` усього, що змінилось; помилка зупиняє деплой. Без цього пункту блокноти все одно перезбираються перед комітом, але на Диск не йдуть. Коміти з рядком `Deploy:` GitHub (`docs-drive.yml`) пропускає, щоб файли не надсилались двічі одночасно.

## Шлюз `inbox_NotebookLM` → `inbox` (захист від другого акаунта)

NotebookLM і Gemini працюють під **другим** акаунтом. Він кладе документи в спільну папку `Pulsar Kids/inbox_NotebookLM` (там у нього права «Редактор»), а сам приватний `inbox` не бачить.

- Файл, який поклав другий акаунт, **належить йому**: він може видалити його будь-коли й звідки завгодно, тож перенесення в іншу папку від цього не захищає.
- Тому шлюз робить **копію від імені основного акаунта** в приватний `inbox`. Власник копії — основний акаунт; другий акаунт її не бачить і видалити не може. Основний акаунт може видаляти все.
- Оригінал переноситься в `inbox_NotebookLM/taken/`, щоб другий акаунт бачив, що документ уже забрано. Якщо Диск цього не дозволить, оригінал лишається на місці: копія вже в безпеці. Повторно файл не копіюється, бо на копії записано ID оригіналу (`appProperties.pulsarSrc`).
- **Копіює одне місце — GitHub Actions** (`.github/workflows/drive-intake.yml`, команда `docs-sync.mjs intake` від імені основного акаунта, секрети `GOOGLE_OAUTH_CLIENT`, `GOOGLE_DRIVE_REFRESH_TOKEN`). Його запускають:
  - кожен push у `main`;
  - старт сесії Claude Code на Mac (хук просить `gh workflow run`, сам не копіює);
  - `node scripts/docs-sync.mjs pull --fresh` — просить запуск, чекає на нього, потім забирає `inbox` → `docs/inbox/` (так починає скіл `inbox-processor`);
  - вручну: Actions → «Drive intake» → Run workflow.
- Поки шлюз не відпрацював, файл лежить лише в `inbox_NotebookLM` і належить другому акаунту.
- `node scripts/docs-sync.mjs share <email другого акаунта>`: читання всієї папки «Pulsar Kids» (блокноти) і запис лише в `inbox_NotebookLM`, ніколи в `inbox`.
- Інфраструктура шлюзу в Terraform — `infra/environments/drive` (`infrastructure.md`): Drive API в GCP і секрети GitHub. Папки на Диску Terraform не описує (такого ресурсу немає): їх створює й тримає `docs-sync.mjs`.

Чому не Cloud Run з ТЗ (`docs/archive/2026-11-23/google_drive_pulsar_kids (2).md`): функція працює від сервісного акаунта, а він на особистому Диску не може створювати файли, тобто зробити копію, а перенесення не міняє власника. Workload Identity Federation теж не діє від імені особистого Gmail. Деталі — `docs/future/architecture/drive-vault-cloud-run.md`.

## Скрипт синхронізації

`scripts/docs-sync.mjs` (Node 18+, без залежностей, Google Drive REST API v3):

| Команда | Що робить |
|---|---|
| `login` | Один раз: вхід власним Google-акаунтом власника (відкривається браузер), токен → `WonderKids/.secrets/google/drive-token.json`. Створює `docs/` і `inbox/` у папці «Pulsar Kids» |
| `pull` | Файли з кореня `inbox/` → `docs/inbox/`. Google Doc експортується в `.md`, Google Sheet — у `.csv`, звичайні файли завантажуються як є. Після збереження файл на Диску переноситься в `inbox/synced/`. Ім'я, що вже зайняте, отримує суфікс ` (2)` |
| `push [--dry-run]` | Блокноти (зібрані заново, з частинами `_2`…) → Google Docs `Docs Gemini Notebook…`, `Skills Gemini Notebook…`, `Gemini Skill Pulsar Kids`. Лише змінене (md5 у `appProperties`); зайві частини видаляються. Нічого іншого з репозиторію на Диск не йде. З `PULSAR_LIVE_PROGRESS=1` (так його запускає `deploy.sh`) друкує рядки «▶ …» про частини блокнотів |
| `share <email>` | Інший Google-акаунт (якщо Gemini працює не під акаунтом власника): папка «Pulsar Kids» на читання, `inbox/` на запис |
| `status` | Чи є вхід і посилання на папки |
| `hook` | Для SessionStart hook (`WonderKids/.claude/settings.json`, таймаут 30 с): лише `pull` (Диск `inbox/` → `docs/inbox/`); `push` — справа деплою в prod. Без входу мовчить, а помилка мережі дає один рядок |

Вхід власника (OAuth), а не сервісний акаунт: сервісний акаунт не має місця на особистому Диску, і кожне його завантаження падає з помилкою `storageQuotaExceeded`.

## Налаштування (один раз)

Файли — у `WonderKids/.secrets/google/` (поза git):

| Файл | Що |
|---|---|
| `oauth-client.json` | OAuth-клієнт «Desktop app» проєкту Google Cloud `pulsarkids-512310` (той самий, що для GA4) |
| `drive-token.json` | Refresh-токен, який пише `login` |
| `drive-docs.json` | ID папок `docs`, `inbox`, `synced` усередині «Pulsar Kids» (скрипт пише сам) |

1. Увімкнути **Google Drive API**: <https://console.cloud.google.com/apis/library/drive.googleapis.com?project=pulsarkids-512310> (без нього скрипт покаже це посилання).
2. **OAuth consent screen → Publishing status: «In production».** У режимі «Testing» Google відкликає токен через 7 днів. Верифікація для власного використання не потрібна: Google лише покаже «застосунок не перевірено» → «Продовжити».
3. `node scripts/docs-sync.mjs login` — увійти акаунтом, який має право редагувати папку «Pulsar Kids».
4. Якщо Gemini під іншим акаунтом: `node scripts/docs-sync.mjs share <email>`.
5. `node scripts/docs-sync.mjs push` — перше заливання.
6. У блокноті Gemini додати джерела → Google Диск → «Pulsar Kids» → `Gemini Skill Pulsar Kids`, `Docs Gemini Notebook` і `Skills Gemini Notebook` (з усіма частинами `_2`…). Нові документи з Gemini зберігати в `inbox_NotebookLM/`.

## Копія для команди (`pulsar-kids-team`)

Команда (QA, дизайнер) працює в репозиторії `yuriiluchyshyn/pulsar-team` без коду. Туди копіюються:

| Звідси | Туди | Без |
|---|---|---|
| `docs/` | `projects/project_docs/` | `env-aws-prod/` (IP, номери акаунтів), `inbox/` (ще не опрацьоване), файлів блокнотів Gemini |
| `.claude/skills/` | `projects/project_skills/` | файлів блокнотів Gemini |

- Копіює `scripts/team-docs-sync.sh <шлях до pulsar-kids-team>` в один бік (видалене тут зникає й там). Його запускає GitHub `.github/workflows/team-docs.yml` на кожен push у `main`, що зачіпає `docs/` чи `.claude/skills/`.
- Доступ — deploy key репозиторію `pulsar-kids-team` з правом запису (лише в цей один репозиторій); приватна половина — секрет `TEAM_REPO_DEPLOY_KEY` цього репозиторію. Без секрету workflow лише попереджає.
- У `pulsar-kids-team` ці папки не правлять: зміна — pull request сюди.

## Обмеження

- Блокноти оновлюються лише в один бік: правки на Диску перезапишуться наступним `push`. Правити треба `docs/` (або через Gemini → `inbox/` → `docs/inbox/`).
- Картинки, PDF і дані пакетів ігор на Диск не йдуть: Gemini потрібен текст.
- Інші типи Google (Slides, Forms) `pull` пропускає з повідомленням.
