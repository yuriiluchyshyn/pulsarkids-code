# infra — Terraform

Продакшн Pulsar Kids в AWS **як він уже є** (`import`, нічого нового). Як влаштовано, як підтягнути наявне й правила — `docs/architecture/infrastructure.md`.

- `environments/prod/` — конфіг; `ids.auto.tfvars` (ідентифікатори) і стан — поза git.
- Запуск — `scripts/terraform.sh <команда>`; ідентифікатори з AWS — `scripts/terraform-ids.sh`.
- `apply` запускає лише власник.
