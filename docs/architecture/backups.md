# Бекапи бази даних

Навіщо: уся база Pulsar Kids (акаунти батьків, діти, прогрес, оплати) лежить на одному сервері в PostgreSQL. Якщо зникне диск чи сервер, без копії поза ним дані не повернути.

## Як влаштовано

| Що | Як |
|---|---|
| Коли | щоночі о 01:30 UTC — `.github/workflows/db-backup.yml`; вручну — GitHub → Actions → «Database backup» → Run workflow |
| Звідки | `pg_dump -Fc pulsar` запускається на сервері по SSH (ключ деплою `DEPLOY_SSH_KEY`) і йде потоком у раннер GitHub. Базу лише читає, сервер не змінює; від таймера на сервері не залежить |
| Перевірка | файл починається з `PGDMP` (формат PostgreSQL) і більший за 1 МБ; інакше запуск падає |
| Шифрування | AES-256-CBC, ключ з пароля через PBKDF2 (600 000 ітерацій), `openssl enc`. Пароль — секрет GitHub `BACKUP_PASSPHRASE` (описаний у Terraform, `infra/environments/drive`), у власника — `WonderKids/.secrets/pulsar-kids.passphrase` |
| Куди | Google Диск власника, папка **«Pulsar Kids Backups»** у корені «Мого диска» — окремо від спільної «Pulsar Kids», другий акаунт її не бачить. Файл `pulsar-<дата>-<час>.dump.enc`. Завантажує `scripts/docs-sync.mjs backup-upload` (відновлюване завантаження, повтори на 429/5xx) |
| Скільки | 14 днів (`BACKUP_KEEP_DAYS`), найновіша копія не видаляється ніколи. Одна копія ≈ 200 МБ (2026-11-23), тобто ≈ 2,8 ГБ із 15 ГБ безкоштовного Диска |
| Збій | запуск падає — GitHub надсилає власнику лист |
| Список копій | `node scripts/docs-sync.mjs backup-list` |

⚠️ **Пароль — єдиний ключ до бекапів.** Без `pulsar-kids.passphrase` жоден бекап не відкрити. Власник зберігає його ще й у менеджері паролів; файл у `WonderKids/.secrets/` — не єдина копія.

Першу копію зроблено вручну 2026-11-23 тим самим ланцюжком (перевірено: розшифровується в коректний дамп).

## Відновлення

PostgreSQL на сервері — 18-й, тож відновлювати клієнтом 18 (`brew install postgresql@18` на Mac) або прямо на сервері.

```bash
# 1. Завантажити файл з «Pulsar Kids Backups» на Google Диску
# 2. Розшифрувати
BACKUP_PASSPHRASE="$(cat WonderKids/.secrets/pulsar-kids.passphrase)" \
  openssl enc -d -aes-256-cbc -pbkdf2 -iter 600000 -pass env:BACKUP_PASSPHRASE \
  -in pulsar-2026-11-23-0130.dump.enc -out pulsar.dump
# 3. Подивитися, що всередині
pg_restore --list pulsar.dump | head
# 4. Відновити в порожню базу (НЕ в робочу без потреби — спершу в окрему, перевірити)
createdb pulsar_restore && pg_restore --no-owner -d pulsar_restore pulsar.dump
```

Після відновлення файл `pulsar.dump` видалити: у ньому дані дітей у відкритому вигляді.

## Таймер на сервері

`scripts/aws/server-setup.sh` ставить ще й нічний `pg_dump` на сам сервер (`/var/backups/pulsar`, 14 днів, таймер `pulsar-db-backup.timer`). 2026-11-23 з'ясувалося, що таймер **не ввімкнений**: setup вмикає його, лише коли база вже є, а запускали його до перенесення бази. Бекапи на Диск від нього не залежать. Увімкнути — повторний `scripts/aws/deploy.sh prod setup` (безпечний) — рішення власника; копії на тому самому диску від загибелі диска все одно не рятують.
