#!/usr/bin/env bash
#
# Moves the database from Neon (bought through Vercel) onto the EC2 server — once.
#
#   1. the server becomes a t4g.small (2 GB: two JVMs and PostgreSQL); the Elastic IP stays, ~2 min down
#   2. deploy.sh prod setup — installs PostgreSQL 18 (server-setup.sh)
#   3. the API stops; on the server Neon is dumped and restored twice: `pulsar` (prod) and
#      `pulsar_dev` (dev starts as a copy of prod), each with a role of its own
#   4. every table's rows are counted on both sides — any difference stops here, Neon untouched
#   5. DATABASE_URL in .secrets/aws/api.env and api.dev.env → the local database
#      (Neon's address is kept there as a comment), both APIs restarted and asked /api/health
#   6. the first nightly dump is made and the timer switched on
#
# Neon is only read, so until step 5 nothing has changed for visitors but the minute the API is stopped.
# Run again after a failure: it starts over (the local databases are made anew from Neon).
#
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"   # pulsar-kids/ (the git repository)
WS="$(cd "$ROOT/.." && pwd)"   # WonderKids/: secrets and credentials stay outside the repository
export AWS_CONFIG_FILE="$WS/.aws/config" AWS_SHARED_CREDENTIALS_FILE="$WS/.aws/credentials" AWS_PROFILE=pulsarkids
INSTANCE=pulsarkids-1
SIZE=t4g.small
KEY="$WS/.aws/lightsail_ed25519"
PROD_ENV="$WS/.secrets/aws/api.env"
DEV_ENV="$WS/.secrets/aws/api.dev.env"

NEON="$(grep '^DATABASE_URL=' "$PROD_ENV" | cut -d= -f2-)"
case "$NEON" in *neon.tech*) ;; *) echo "✓  DATABASE_URL already points elsewhere than Neon — nothing to move."; exit 0 ;; esac
# pg_dump wants a session of its own, which Neon's pooler does not give.
NEON="${NEON/-pooler./.}"

if [ -t 0 ]; then
  read -r -p "⚠️  Продакшн буде недоступний ~3–5 хв (зміна сервера й перенесення бази). Продовжити? [y/N] " sure
  [ "$sure" = y ] || [ "$sure" = Y ] || { echo "Скасовано."; exit 1; }
fi

ID="$(aws ec2 describe-instances --filters "Name=tag:Name,Values=$INSTANCE" "Name=instance-state-name,Values=running,stopped" --query 'Reservations[0].Instances[0].InstanceId' --output text)"
[ -n "$ID" ] && [ "$ID" != None ] || { echo "❌  No instance $INSTANCE"; exit 1; }

# ---- 1. the bigger server -------------------------------------------------------
TYPE="$(aws ec2 describe-instances --instance-ids "$ID" --query 'Reservations[0].Instances[0].InstanceType' --output text)"
if [ "$TYPE" != "$SIZE" ]; then
  echo "…  $TYPE → $SIZE"
  aws ec2 stop-instances --instance-ids "$ID" >/dev/null
  aws ec2 wait instance-stopped --instance-ids "$ID"
  aws ec2 modify-instance-attribute --instance-id "$ID" --instance-type "{\"Value\":\"$SIZE\"}"
  aws ec2 start-instances --instance-ids "$ID" >/dev/null
  aws ec2 wait instance-running --instance-ids "$ID"
  echo "✓  $SIZE"
fi
HOST="$(aws ec2 describe-instances --instance-ids "$ID" --query 'Reservations[0].Instances[0].PublicIpAddress' --output text)"
SSH_OPTS=(-i "$KEY" -o StrictHostKeyChecking=accept-new -o UserKnownHostsFile="$WS/.aws/known_hosts" -o ConnectTimeout=10)
remote() { ssh "${SSH_OPTS[@]}" "ubuntu@$HOST" "$@"; }
for _ in $(seq 1 30); do remote true 2>/dev/null && break; sleep 5; done

# ---- 2. PostgreSQL ----------------------------------------------------------------
"$ROOT/scripts/aws/deploy.sh" prod setup </dev/null

# ---- 3–4. Neon → the two local databases, counted -----------------------------------
PROD_PASS="$(openssl rand -hex 24)"
DEV_PASS="$(openssl rand -hex 24)"
remote 'sudo systemctl stop pulsar-api pulsar-api-dev'
# Stopped here, something failed: prod goes back up on Neon, as it was.
trap 'echo "❌  Stopped — prod is started again on Neon."; remote "sudo systemctl start pulsar-api" || true' ERR
echo "…  Neon → pulsar, pulsar_dev"
remote 'sudo bash -s' <<REMOTE
set -euo pipefail
NEON='$NEON'
dump=/var/backups/pulsar/neon-\$(date -u +%F-%H%M).dump
sudo -u postgres pg_dump "\$NEON" -Fc --no-owner --no-acl -f "\$dump"
for pair in pulsar:$PROD_PASS pulsar_dev:$DEV_PASS; do
  db=\${pair%%:*}; pass=\${pair#*:}
  sudo -u postgres psql -q -v ON_ERROR_STOP=1 <<SQL
DROP DATABASE IF EXISTS \$db WITH (FORCE);
DO \\\$\\\$ BEGIN
  IF EXISTS (SELECT FROM pg_roles WHERE rolname = '\$db') THEN ALTER ROLE \$db LOGIN PASSWORD '\$pass';
  ELSE CREATE ROLE \$db LOGIN PASSWORD '\$pass'; END IF;
END \\\$\\\$;
CREATE DATABASE \$db OWNER \$db;
SQL
  sudo -u postgres pg_restore --no-owner --no-acl --role="\$db" --exit-on-error -d "\$db" "\$dump"
done
# Every table, both sides: the same number of rows or nothing goes further.
count() { sudo -u postgres psql "\$1" -Atq -c "select string_agg(format('%s=%s', t, (xpath('/row/c/text()', query_to_xml(format('select count(*) as c from public.%I', t), false, true, '')))[1]::text), ' ' order by t) from (select tablename as t from pg_tables where schemaname = 'public') s"; }
there="\$(count "\$NEON")"
for db in pulsar pulsar_dev; do
  here="\$(count "\$db")"
  if [ "\$there" != "\$here" ]; then echo "❌  \$db differs from Neon:"; echo "Neon: \$there"; echo "here: \$here"; exit 1; fi
done
echo "✓  rows match: \$there"
REMOTE

# ---- 5. the APIs on the local database -------------------------------------------------
switch() { # env file, database, password
  local file="$1" tmp
  tmp="$(mktemp)"
  { echo "# Neon (Vercel) until $(date +%F): $(grep '^DATABASE_URL=' "$file" | cut -d= -f2-)"
    grep -v '^DATABASE_URL=' "$file" | grep -v '^PGSSL'
    echo "DATABASE_URL=postgres://$2:$3@127.0.0.1:5432/$2"; } > "$tmp"
  mv "$tmp" "$file" && chmod 600 "$file"
}
trap - ERR
switch "$PROD_ENV" pulsar "$PROD_PASS"
switch "$DEV_ENV" pulsar_dev "$DEV_PASS"
"$ROOT/scripts/aws/deploy.sh" prod env </dev/null
"$ROOT/scripts/aws/deploy.sh" dev env </dev/null

# ---- 6. nightly dumps --------------------------------------------------------------------
remote 'sudo systemctl enable --now pulsar-db-backup.timer >/dev/null && sudo /usr/local/bin/pulsar-db-backup && sudo ls -lh /var/backups/pulsar | tail -3'
echo "✓  The database is on the server. Neon is no longer used (and was not changed)."
