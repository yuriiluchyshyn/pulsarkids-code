# Шлюз Диска через Cloud Run (не взято, 2026-11-23)

**Джерело:** `docs/archive/2026-11-23/google_drive_pulsar_kids (2).md` — ТЗ «NotebookLM → Private Google Drive Vault»: Cloud Run Function (Python) від сервісного акаунта, виклик із GitHub Actions через Workload Identity Federation, усе в Terraform для GCP.

**Чому не взято (рішення власника — «копія від основного акаунта»):**

- Мета — щоб другий акаунт (NotebookLM, Gemini) не міг видалити документ, який потрапив в `inbox`. Файл, який він поклав, належить йому; **перенесення** (`addParents` / `removeParents`) власника не змінює, тож файл лишається видимим і видаляним для нього.
- Захист дає лише **копія від основного акаунта**. Сервісний акаунт не може створювати файли на особистому Диску (немає квоти, `storageQuotaExceeded`), а Workload Identity Federation не діє від імені особистого Gmail. Тобто Cloud Run усе одно мусив би працювати з токеном основного акаунта (у Secret Manager) — це ті самі ключі, що вже в секретах GitHub, плюс функція, бакет, два сервісні акаунти, пул WIF і шість API.

**Що зроблено замість:** `.github/workflows/drive-intake.yml` + `scripts/docs-sync.mjs intake` (`docs/architecture/docs-sync.md`, «Шлюз»), Terraform — `infra/environments/drive`.

**Коли повернутися:** якщо Диск переїде в Google Workspace (Shared Drive, делегування на рівні домену) — тоді сервісний акаунт зможе володіти файлами, і функція без особистого токена має сенс.
