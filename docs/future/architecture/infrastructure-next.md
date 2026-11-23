# Інфраструктура: що покращити далі (відкладено 2026-11-23)

**Джерело:** огляд інфраструктури після переведення продакшну під Terraform (`docs/architecture/infrastructure.md`). Власник відклав ці пункти на потім. Кожен робиться в Terraform: `plan` показує зміну, `apply` запускає власник.

## Тривога, коли падає сайт чи API (п. 2 огляду)

Зараз тривоги дивляться на сервер (CPU, кредити, пам'ять, диск, «не відповідає», «залізо AWS»). Якщо сервер живий, а впала Java-служба API чи Caddy, листа не буде.

- Route 53 health check на `https://api.pulsarkids.com/api/health` (і, можливо, `https://pulsarkids.com/`) + тривога CloudWatch → SNS `pulsarkids-alerts`.
- Ціна: близько $0.50–1 на місяць за перевірку.
- Нюанс: метрики health check живуть в `us-east-1`, тож тривогу на них створюють там (SCP акаунта дозволяє лише `eu-north-1` — перевірити, чи це не заблокує; інакше — перевірка зсередини `eu-north-1`, напр. CloudWatch Synthetics, дорожче).

## Ролі замість ключа `claude-deployer`, OIDC для GitHub (п. 5 огляду)

- Зараз Terraform і скрипти ходять в AWS довгоживучим ключем IAM-користувача `claude-deployer` (власна політика + з 2026-11-23 `ReadOnlyAccess`).
- Краще: окремі ролі під задачі (читання для `plan`, запис — лише власнику), а GitHub Actions — вхід в AWS через OIDC без статичних ключів, з правом лише читати.
- Тоді GitHub може сам запускати `scripts/terraform.sh plan` і попереджати, якщо хтось змінив щось у консолі AWS (drift).
- Пов'язано з закриттям SSH (нижче): той самий OIDC-вхід дає GitHub доступ до сервера через Session Manager.

## Закрити SSH (порт 22) — після OIDC (п. 4 огляду)

Порт 22 відкритий для всього інтернету (IPv4 і IPv6). Просто закрити його зараз не можна: через SSH працюють деплой з Mac (`scripts/aws/deploy.sh`: ssh, rsync) і з GitHub (`deploy.yml`, ключ `DEPLOY_SSH_KEY`, адреси раннерів GitHub змінюються).

План: SSH через тунель Session Manager (`ProxyCommand aws ssm start-session --document-name AWS-StartSSHSession`) — роль сервера вже має `AmazonSSMManagedInstanceCore`. Потрібно: плагін Session Manager на Mac і в раннері, права `ssm:StartSession` для деплою (на Mac — ключ, у GitHub — роль OIDC), після цього правило порту 22 прибирається з `aws_security_group.web`.

## Перенести домен у Route 53 (п. 7 огляду)

`pulsarkids.com` зареєстровано через Vercel (реєстратор Name.com) 07.10.2026; ICANN дозволяє перенос через 60 днів — **після 6 грудня 2026**. DNS уже в Route 53. Покроково — `docs/env-aws-prod/infra-aws.md` («Домен»). Після переносу — `aws_route53domains_registered_domain` у Terraform (auto-renew, privacy).

## Оновити посилання на дашборді CloudWatch `PulsarKids`

Текст дашборда застарів: посилання на `play.`/`parents.` піддомени (тепер `pulsarkids.com/play`, `/parents`), на `./scripts/aws/deploy-prod.sh all` і `doc/infra-aws.md` (тепер `pulsar-kids/scripts/deploy.sh`, `pulsar-kids/docs/env-aws-prod/infra-aws.md`), немає посилання на Terraform. Правка — у `infra/environments/prod/generated.tf` (`aws_cloudwatch_dashboard.main`, перший віджет). 2026-11-23 `apply` відмовив: ключ `claude-deployer` не має `cloudwatch:PutDashboard` (лише читання), власник права не міняв — зробити разом із ролями для запису (розділ про ролі вище).
