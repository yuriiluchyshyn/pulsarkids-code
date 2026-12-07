# Інфраструктура як код: Terraform для того, що вже є

Навіщо: продакшн в AWS (один EC2 + Caddy, `docs/env-aws-prod/infra-aws.md`) налаштовано руками й скриптами `scripts/aws/`. Terraform фіксує цей стан у файлах, щоб будь-яку зміну було видно в `plan` ще до того, як вона станеться. **Рішення власника.** Спершу (RFC-001, п. 13) Terraform лише описує наявне. З 2026-11-23 інфраструктуру можна розширювати, але кожна нова частина описується тут, у Terraform, і `apply` запускає власник.

## Як влаштовано

| Що | Де |
|---|---|
| Конфіг продакшну | `infra/environments/prod/` |
| Що підтягується `import` | `imports.tf`: EC2 `pulsarkids-1`, Elastic IP і його прив'язка, security group `pulsarkids-web`, key pair, роль `pulsarkids-ec2` + instance profile + політики, SNS `pulsarkids-alerts` + підписка, тривоги CloudWatch сервера, дашборд `PulsarKids`, resource group `PulsarKids`, зона Route 53 `pulsarkids.com` та її записи |
| Ідентифікатори | `imports.tf` (по блоку `import` на ресурс, з реальними ID) і `ids.auto.tfvars` (номер акаунта, IP сервера) — **поза git**, як `docs/env-aws-prod`; пише `scripts/terraform-ids.sh` (лише читає AWS). У `generated.tf` номер акаунта й IP — лише як `var.aws_account_id`, `var.server_ip`. `imports.tf` потрібен один раз, до першого `apply` |
| Ресурси | `generated.tf` — пише сам Terraform з того, що відповідає AWS (`plan -generate-config-out`), після перегляду лишається в git |
| Стан | Terraform працює з локальною копією `WonderKids/.secrets/terraform/<середовище>.tfstate` (`backend "local"`), а в git вона їде **зашифрованою**: `infra/state/<середовище>.tfstate.enc` (AES-256, пароль `WonderKids/.secrets/pulsar-kids.passphrase`) + `.sha256` відкритого стану. `scripts/terraform.sh` перед командою розшифровує копію з git, якщо локальної немає або git-ова новіша й інша (стару локальну кладе в `.before-git`), а після команди, якщо стан змінився, шифрує його назад — комітьте `infra/state/`. У відкритому вигляді стан у git не потрапляє ніколи: у ньому номери, адреси й значення секретів |
| Terraform | 1.17.1 у `WonderKids/.tools/terraform/` (контрольна сума перевірена), запуск — `scripts/terraform.sh`; у dev-контейнері — його власний |
| Провайдер | `hashicorp/aws ~> 6.70.0`, версія закріплена в `.terraform.lock.hcl` (у git) |
| Доступи | `WonderKids/.aws`, профіль `pulsarkids` (як `scripts/aws/deploy.sh`), регіон `eu-north-1` (SCP акаунта дозволяє лише його) |

**Права.** Ключ `claude-deployer` (через нього працює Terraform): власна вбудована політика (EC2 t4g, бюджети, CloudWatch) + з 2026-11-23 керована `ReadOnlyAccess` (за рішенням власника) — тож `plan` читає все. Для `apply` змінених IAM, Route 53, SNS, Resource Groups потрібні права на запис — їх дає власник окремо, коли дійде до змін. З 2026-12-07 є вбудована політика `route53-pulsarkids-records`: `route53:ChangeResourceRecordSets` лише на зону `pulsarkids.com` + `route53:GetChange` (записи DNS Brevo — `infra/environments/prod/brevo.tf`).

Поза Terraform свідомо: IAM-користувач `claude-deployer` і його політика (через нього Terraform і працює), S3 для медіа маркетингу (проєкт `wonderkids-marketing-handoff`), реєстрація домену (у Vercel / Name.com до перенесення).

## Під час деплою

Пункт меню `scripts/deploy.sh` **«Інфраструктура»** (за замовчуванням вимкнений; з командного рядка — `deploy.sh prod infra …`): після тестів і документів, **до** деплою коду, для `prod` і `drive` — `terraform plan`; якщо змін немає — далі, якщо є — застосовується саме цей план (власник обрав пункт сам, тож другого «yes» немає). Помилка plan чи apply зупиняє весь деплой. Змінений зашифрований стан (`infra/state/`) іде в той самий коміт.

## Середовище `drive`: шлюз документів (GCP + GitHub)

`infra/environments/drive/main.tf` (стан — `WonderKids/.secrets/terraform/drive.tfstate`): Drive API в проєкті GCP `pulsarkids-512310` і секрети репозиторію `GOOGLE_OAUTH_CLIENT`, `GOOGLE_DRIVE_REFRESH_TOKEN` (значення — з `WonderKids/.secrets/google`), якими входять у Диск `drive-intake.yml` і `docs-drive.yml`. Поза Terraform свідомо: OAuth-клієнт «Desktop app» (Google не дає для нього API) і папки на особистому Диску (немає провайдера; їх тримає `scripts/docs-sync.mjs`). Секрет `BACKUP_PASSPHRASE` (шифрування бекапів бази, `backups.md`) — теж тут. Запуск — `scripts/terraform.sh drive <команда>`; доступ — `WonderKids/.gcloud` (GCP) і `gh` акаунта `yuriiluchyshyn` (GitHub).

## `ai.pulsarkids.com`: пульт Claude Code власника

Не частина продукту. Окремий приватний репозиторій `claude-control-plane` (поруч, у `WonderKids/`): на цьому ж сервері працює relay без стану (systemd `claude-relay`, `127.0.0.1:8484`, 64 МБ), Caddy проксує на нього `ai.pulsarkids.com` (`scripts/aws/Caddyfile`), запис DNS — `infra/environments/prod/control-plane.tf`. Секрети — `WonderKids/.secrets/claude-relay.env` → `/etc/claude-relay.env`. Деплой — `claude-control-plane/deploy/deploy-relay.sh`. Сторінка `noindex`, вхід за секретом.

## Один раз: підтягнути наявне

```bash
scripts/terraform-ids.sh                                  # ids.auto.tfvars з AWS (лише читання)
scripts/terraform.sh init
scripts/terraform.sh plan -generate-config-out=generated.tf
```

**Стан на 2026-11-23:** 36 ресурсів імпортовано (`apply` власника), `scripts/terraform.sh plan` → **No changes**. Запит групи ресурсів записано рядком дослівно, як його тримає AWS (з пробілами), інакше `jsonencode` давав би вічну «зміну». Сервер, Elastic IP і зона DNS мають `prevent_destroy`, сервер ігнорує зміну образу (`ami`), key pair — свого відкритого ключа (його беремо з `WonderKids/.aws/lightsail_ed25519.pub`). Середовище `drive`: `3 to import, 2 to change` (секрети GitHub — ті самі значення: GitHub не віддає їх для порівняння).

Як прибирали: прибрати атрибути, які AWS лише показує (лічильники, дати), і зайве для `key_pair` (відкритий ключ AWS не віддає — його беремо з `WonderKids/.aws/lightsail_ed25519.pub`). Мета — `scripts/terraform.sh plan` каже **«No changes»**. Тоді `scripts/terraform.sh apply` (запускає лише власник) записує стан — у AWS при цьому нічого не міняється, бо тільки імпортується.

## Далі

- Будь-яка зміна сервера, тривог чи DNS — правкою `.tf`, `plan`, потім `apply` власником. Руками в консолі AWS — лише з наступним `plan`, щоб файли не відстали.
- `terraform apply` ніколи не запускає Claude чи скрипт деплою.
