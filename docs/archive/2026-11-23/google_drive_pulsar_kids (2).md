# Технічне завдання та специфікація інфраструктури: Автоматизований шлюз синхронізації документів (NotebookLM → Private Google Drive Vault)

**Проєкт:** Pulsar Kids  
**Роль:** Solution Architect Specification (Prompt-ready для AI-асистента розробки)  
**Мета:** Забезпечити автоматичне перенесення створених/експортованих документів зі спільної вхідної папки Google Drive у захищену (закриту від видалення основним акаунтом) папку приватного Google Drive під час кожного успішного `deploy` у GitHub Actions, з повним керуванням інфраструктурою через Terraform (IaC).

---

## 1. Архітектурний огляд та потік даних

1. **Джерело даних (NotebookLM / Основний акаунт):** Користувач експортує документ із NotebookLM та розміщує його у спільній вхідній папці (`INBOX_FOLDER_ID`), до якої надано права доступу лише для перенесення/додавання.
2. **Тригер (GitHub Actions CD Pipeline):** Після завершення основного процесу деплою проєкту *Pulsar Kids* у GitHub Actions, фінальний крок проходить автентифікацію в Google Cloud через **Workload Identity Federation (OIDC)** без використання статичних JSON-ключів та викликає захищений HTTP-ендпоінт Cloud Run Function.
3. **Обробник (GCP Cloud Run Function Gen 2):** Безсерверна функція на Python 3.12 виконується від імені виділеного сервісного акаунта (`vault_worker`), зчитує ID папок зі своїх змінних середовища (`environment_variables`), знаходить усі файли в `INBOX_FOLDER_ID` та переміщує їх у захищену папку `VAULT_FOLDER_ID` (зміна батьківської директорії через Google Drive API v3 `addParents` / `removeParents`).
4. **Конфігурація (Terraform + `.tfvars`):** Усі ідентифікатори папок (`inbox_folder_id`, `vault_folder_id`) та налаштування інфраструктури зберігаються в конфігураційних файлах Terraform (`variables.tf` / `terraform.tfvars` або через `TF_VAR_*` environment properties у CI/CD) і передаються у Cloud Function як змінні оточення.

---

## 2. Інструкції для AI-асистента (Claude) щодо модифікації репозиторію

Проаналізуй поточну структуру репозиторію проєкту **Pulsar Kids** (знайди існуючі `.tf` файли Terraform та `.github/workflows/*.yml` файли деплою) і виконай наступні зміни:

### Завдання 1. Конфігурація змінних середовища (Terraform Environment Properties)
1. Знайди місце в репозиторії, де оголошуються змінні інфраструктури (наприклад, `variables.tf`, `terraform.tfvars`, `env/*.tfvars` або змінні оточення у workflow деплою).
2. Додай наступні вхідні змінні (позначивши ID папок як `sensitive = true`):
   * `inbox_folder_id` — ID спільної вхідної папки на Google Диску (звідки забираються файли).
   * `vault_folder_id` — ID закритої цільової папки-сейфа на приватному Google Диску (куди переміщуються файли).
   * `github_repo` — назва репозиторію у форматі `owner/repo` (якщо ще не визначена в існуючому Terraform-коді).
3. Додай приклади заповнення цих змінних у `terraform.tfvars.example` (або аналогічний шаблонний файл конфігурації проєкту), щоб розробник міг легко вказати свої ID папок без зміни основного коду. Якщо Terraform запускається через GitHub Actions, прокинь ці значення через `TF_VAR_inbox_folder_id` та `TF_VAR_vault_folder_id` із GitHub Secrets.

### Завдання 2. Реалізація коду Cloud Run Function (Python)
Створи директорію `infra/functions/drive_vault_sync/` (або розмісти її відповідно до поточної конвенції шляхів у репозиторії) з двома файлами:

**Файл `requirements.txt`:**
```text
functions-framework==3.*
google-api-python-client==2.*
google-auth==2.*
```

**Файл `main.py`:**
```python
import os
import logging
import functions_framework
from googleapiclient.discovery import build
import google.auth

logging.basicConfig(level=logging.INFO)

@functions_framework.http
def sync_drive_vault(request):
    """HTTP Cloud Function для переміщення файлів із вхідної папки у захищений архів."""
    inbox_id = os.environ.get("INBOX_FOLDER_ID")
    vault_id = os.environ.get("VAULT_FOLDER_ID")

    if not inbox_id or not vault_id:
        logging.error("Missing INBOX_FOLDER_ID or VAULT_FOLDER_ID environment variables.")
        return ({"status": "error", "message": "Missing folder IDs in environment variables"}, 500)

    credentials, _ = google.auth.default(
        scopes=["https://www.googleapis.com/auth/drive"]
    )
    service = build("drive", "v3", credentials=credentials, cache_discovery=False)

    query = f"'{inbox_id}' in parents and trashed = false"
    results = service.files().list(
        q=query,
        fields="files(id, name, parents)",
        supportsAllDrives=True,
        includeItemsFromAllDrives=True
    ).execute()

    files = results.get("files", [])
    moved_files = []

    for f in files:
        file_id = f["id"]
        file_name = f["name"]
        previous_parents = ",".join(f.get("parents", []))

        service.files().update(
            fileId=file_id,
            addParents=vault_id,
            removeParents=previous_parents,
            fields="id, parents",
            supportsAllDrives=True
        ).execute()

        logging.info(f"Moved file '{file_name}' ({file_id}) to vault.")
        moved_files.append({"id": file_id, "name": file_name})

    return ({"status": "ok", "moved_count": len(moved_files), "files": moved_files}, 200)
```

### Завдання 3. Оновлення інфраструктури Terraform
Інтегруй наступні ресурси в існуючий Terraform-код проєкту (перевір, чи деякі з API, бакетів або Workload Identity Pool вже існують у репозиторії — якщо так, перевикористай їх замість дублювання):

```hcl
# --- APIs ---
resource "google_project_service" "drive_vault_apis" {
  for_each = toset([
    "cloudfunctions.googleapis.com",
    "run.googleapis.com",
    "cloudbuild.googleapis.com",
    "artifactregistry.googleapis.com",
    "drive.googleapis.com",
    "iamcredentials.googleapis.com"
  ])
  project            = var.project_id
  service            = each.key
  disable_on_destroy = false
}

# --- Service Account для роботи з Google Drive ---
resource "google_service_account" "drive_vault_worker" {
  account_id   = "pulsar-drive-vault-worker"
  display_name = "Pulsar Kids Drive Vault Worker"
  project      = var.project_id
}

# --- Пакування коду функції ---
data "archive_file" "drive_vault_zip" {
  type        = "zip"
  source_dir  = "${path.module}/infra/functions/drive_vault_sync" # Адаптувати шлях до реальної структури
  output_path = "${path.module}/.terraform/tmp/drive_vault_sync.zip"
}

resource "google_storage_bucket" "drive_vault_source" {
  name                        = "${var.project_id}-drive-vault-fn-src"
  location                    = var.region
  uniform_bucket_level_access = true
  force_destroy               = true
}

resource "google_storage_bucket_object" "drive_vault_archive" {
  name   = "drive-vault-${data.archive_file.drive_vault_zip.output_md5}.zip"
  bucket = google_storage_bucket.drive_vault_source.name
  source = data.archive_file.drive_vault_zip.output_path
}

# --- Cloud Run Function (Gen 2) ---
resource "google_cloudfunctions2_function" "drive_vault_sync" {
  name     = "pulsar-drive-vault-sync"
  location = var.region
  project  = var.project_id

  build_config {
    runtime     = "python312"
    entry_point = "sync_drive_vault"
    source {
      storage_source {
        bucket = google_storage_bucket.drive_vault_source.name
        object = google_storage_bucket_object.drive_vault_archive.name
      }
    }
  }

  service_config {
    max_instance_count    = 1
    available_memory      = "256M"
    timeout_seconds       = 60
    service_account_email = google_service_account.drive_vault_worker.email

    # ID папок прокидаються сюди з конфігураційних змінних Terraform
    environment_variables = {
      INBOX_FOLDER_ID = var.inbox_folder_id
      VAULT_FOLDER_ID = var.vault_folder_id
    }
  }

  depends_on = [google_project_service.drive_vault_apis]
}

# --- IAM та Workload Identity Federation для виклику з GitHub Actions ---
# ПРИМІТКА ДЛЯ AI: Якщо Workload Identity Pool для GitHub вже існує в репозиторії,
# прив'яжи google_service_account.github_vault_invoker до існуючого пулу.

resource "google_iam_workload_identity_pool" "github_pool" {
  workload_identity_pool_id = "github-actions-vault-pool"
  display_name              = "GitHub Actions Vault Pool"
  project                   = var.project_id
}

resource "google_iam_workload_identity_pool_provider" "github_provider" {
  workload_identity_pool_id          = google_iam_workload_identity_pool.github_pool.workload_identity_pool_id
  workload_identity_pool_provider_id = "github-provider"
  display_name                       = "GitHub Provider"
  project                            = var.project_id

  attribute_mapping = {
    "google.subject"       = "assertion.sub"
    "attribute.repository" = "assertion.repository"
  }

  attribute_condition = "assertion.repository == '${var.github_repo}'"

  oidc {
    issuer_uri = "https://token.actions.githubusercontent.com"
  }
}

resource "google_service_account" "github_vault_invoker" {
  account_id   = "github-vault-invoker"
  display_name = "GitHub Actions Drive Vault Invoker"
  project      = var.project_id
}

resource "google_service_account_iam_member" "vault_wif_binding" {
  service_account_id = google_service_account.github_vault_invoker.name
  role               = "roles/iam.workloadIdentityUser"
  member             = "principalSet://iam.googleapis.com/${google_iam_workload_identity_pool.github_pool.name}/attribute.repository/${var.github_repo}"
}

resource "google_cloud_run_service_iam_member" "vault_invoker_permission" {
  location = google_cloudfunctions2_function.drive_vault_sync.location
  project  = var.project_id
  service  = google_cloudfunctions2_function.drive_vault_sync.name
  role     = "roles/run.invoker"
  member   = "serviceAccount:${google_service_account.github_vault_invoker.email}"
}

# --- Outputs ---
output "drive_vault_function_url" {
  value       = google_cloudfunctions2_function.drive_vault_sync.service_config[0].uri
  description = "URL Cloud Function для виклику з GitHub Actions"
}

output "drive_vault_worker_email" {
  value       = google_service_account.drive_vault_worker.email
  description = "Email сервісного акаунта, якому потрібно надати права Редактора на обидві папки в Google Drive"
}

output "drive_vault_wif_provider" {
  value       = google_iam_workload_identity_pool_provider.github_provider.name
  description = "Workload Identity Provider для GitHub Actions"
}

output "drive_vault_invoker_sa" {
  value       = google_service_account.github_vault_invoker.email
  description = "Service Account для автентифікації GitHub Actions"
}
```

### Завдання 4. Оновлення GitHub Actions Workflow (`deploy.yml`)
1. Знайди основний workflow деплою проєкту в `.github/workflows/`.
2. Переконайся, що у джобі деплою встановлено дозвіл `id-token: write` (необхідно для отримання OIDC-токена Google Cloud).
3. Якщо в репозиторії є крок запуску `terraform apply` у CI/CD, додай передачу змінних середовища `TF_VAR_inbox_folder_id` та `TF_VAR_vault_folder_id` із секретів репозиторію.
4. У самий кінець кроків успішного деплою (`steps`) додай виклик синхронізації:

```yaml
      - name: Authenticate to Google Cloud for Drive Vault
        id: gcp-vault-auth
        uses: google-github-actions/auth@v2
        with:
          workload_identity_provider: ${{ secrets.GCP_WORKLOAD_IDENTITY_PROVIDER }}
          service_account: ${{ secrets.GCP_VAULT_INVOKER_SA }}
          token_format: id_token
          id_token_audience: ${{ secrets.VAULT_FUNCTION_URL }}

      - name: Sync NotebookLM Documents to Private Drive Vault
        run: |
          curl -f -s -S -X POST "${{ secrets.VAULT_FUNCTION_URL }}" \
            -H "Authorization: Bearer ${{ steps.gcp-vault-auth.outputs.id_token }}" \
            -H "Content-Type: application/json"
```

---

## 3. Чеклист ручних дій після застосування коду (Post-Deploy Setup)

Після того як AI-асистент оновить файли, а ти виконаєш `terraform apply`, зроби 3 фінальні налаштування:

1. **Заповни ID папок у конфігурації Terraform:** Вкажи актуальні `inbox_folder_id` та `vault_folder_id` у твоєму `.tfvars` файлі (або в `TF_VAR_*` змінних середовища).
2. **Надай доступ сервісному акаунту в Google Диску:** Візьми email зі значення `drive_vault_worker_email` (з виводу `terraform output`) і надай йому права **Редактора (Editor)** на обидві папки (`INBOX_FOLDER_ID` та `VAULT_FOLDER_ID`) у твоєму приватному Google Диску.
3. **Додай секрети в GitHub Actions:** У налаштуваннях репозиторію (*Settings → Secrets and variables → Actions*) додай 3 значення з `terraform output`:
   * `GCP_WORKLOAD_IDENTITY_PROVIDER` ← `drive_vault_wif_provider`
   * `GCP_VAULT_INVOKER_SA` ← `drive_vault_invoker_sa`
   * `VAULT_FUNCTION_URL` ← `drive_vault_function_url`