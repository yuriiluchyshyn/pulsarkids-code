# Структура документації inbox/ + docs/ (не погоджено)

**2026-11-23 · джерело:** `docs/archive/2026-11-23/pulsar_kids.md` (розділи 2, 3, 4, 6, 7).
**Чому відкладено:** власник обрав варіант А: синхронізація з Google Диском без перебудови `docs/` (`docs/architecture/docs-sync.md`). Причини:

- `docs/` і `docs/` на macOS — одна папка, тож можна лише перейменувати;
- `WonderKids/` не є git-репо (`docs/env-aws-prod/` має IP і номери акаунтів), тому GitHub Action «на push docs/ у main» не має чого запускати;
- сервісний акаунт не може писати на особистий Диск (`storageQuotaExceeded`);
- `inbox/draft → ready → docs` повторює `docs/new → old/future` скіла `inbox-processor`;
- нумеровані папки зламають посилання у ~24 файлах скілів і скриптів та імпорт ігор (`docs/games/implemented/<гра>/pack`);
- маркетинг живе в `wonderkids-marketing-handoff`, а не в `docs/03-marketing-and-seo`.

## Що пропонував документ

- Дві кореневі папки: `inbox/draft/` (у роботі + вивантажене з Диска), `inbox/ready/` (текст затверджено, чекає опрацювання) і `docs/` з тематичними `00-product/`, `01-architecture-and-rules/`, `02-games/{implemented,planned}/<gameId>.md`, `03-marketing-and-seo/` + реєстр `docs/README.md`.
- Змінні `DOCS_ROOT_DIR`, `DOCS_INBOX_DIR`, `DOCS_INBOX_DRAFT_DIR`, `DOCS_INBOX_READY_DIR` у `.env.example`.
- `.github/workflows/sync-docs-to-gdrive.yml`: `rclone sync ./docs` із сервісним акаунтом (`GDRIVE_SERVICE_ACCOUNT_JSON`, `GDRIVE_MIRROR_FOLDER_ID` у GitHub Secrets).
- Кореневий `package.json` зі скриптами `docs:pull` / `docs:watch` (`googleapis`).
- Окремий скіл `docs-sync-workflow` з правилом «документи лише в `inbox/` або `docs/`».
- Оновити `CLAUDE.md`, `CLAUDE.md` і шляхи в скілах під нову структуру.

## Що зроблено пізніше (2026-11-23, друге рішення власника)

- Папку `Docs` перейменовано на `docs`, і вона разом з `app/` і `scripts/` тепер лежить у git-репозиторії `pulsar-kids/` (`WonderKids/` лишився робочою папкою без git). Отже, «docs у git» зроблено, тільки без `inbox/` і без нумерованих папок.
- Джерела для Gemini: `docs/docs-gemini-notebook.md` і `docs/skills-gemini-notebook.md` (з частинами `_2`, `_3`…). Його збирає `scripts/docs-notebook.mjs` перед кожним комітом, на Диск кладе `docs-sync.mjs push` (папка власника «Pulsar Kids»).
- `docs/old/` і `docs/archive/` зведено в одну `docs/archive/`; детальні документи коду — у `docs/architecture/*-code-implementation/`.
- Скіли розкладено по рівнях: загальні в `WonderKids/`, проєктні в `pulsar-kids/.claude/skills/` і маркетингові в handoff. Окремого скіла `docs-sync-workflow` немає: процес описують `inbox-processor` і `docs/architecture/docs-sync.md`.

Досі не зроблено (і не потрібно, поки не попросять): `inbox/draft` і `inbox/ready`, нумеровані папки, GitHub Action, що пише на Диск.

## Що вже зроблено інакше (варіант А)

Дзеркало `docs/` → Диск і Диск → `docs/new/` робить `scripts/docs-sync.mjs` з входом власника; `pull` і `push` запускаються на старті сесії та в скілі `inbox-processor`. Якщо колись `docs/` переїде в git-репо, `push` можна перенести в GitHub Action, але лише з OAuth-токеном власника, не із сервісним акаунтом.
