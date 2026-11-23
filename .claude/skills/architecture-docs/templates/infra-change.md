## Зміна інфраструктури: <що>

| | |
|---|---|
| Що змінюється | ресурс AWS / сервер / DNS / Caddy |
| Навіщо | |
| Ціна на місяць | до і після (AWS Pricing, `docs/env-aws-prod/aws-pricing.md`) |
| Регіон | `eu-north-1` |
| Пам'ять сервера | чи вміщається в 2 GB (два JVM + Postgres) |

### План

1. Правка `infra/environments/prod/*.tf` (або нового модуля).
2. `scripts/terraform.sh plan` — вивід додається сюди.
3. Approve власника → `scripts/terraform.sh apply` запускає **власник**.
4. Ручні кроки на сервері, якщо є (`scripts/aws/deploy.sh … setup`).

### Відкат

Як повернути попередній стан (попередня версія `.tf` + `apply`, знімок диска, DNS TTL).

### Перевірка після

- `curl https://api.pulsarkids.com/api/health`, сайт, гра.
- CloudWatch → PulsarKids: тривоги тихі.
- `scripts/terraform.sh plan` → «No changes».
