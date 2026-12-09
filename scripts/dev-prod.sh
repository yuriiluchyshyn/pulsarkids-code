#!/usr/bin/env bash
# The local API (http://localhost:4323) on PRODUCTION's database and variables — to see on this machine
# what production sees (the admin panel at http://localhost:4321/admin with production's ADMIN_KEY).
#
#   scripts/dev-prod.sh            # tunnel to the server's PostgreSQL + the API in the foreground (Ctrl+C stops both)
#   scripts/dev-prod.sh --build    # rebuild api/target/pulsar-api.jar first
#   scripts/dev-prod.sh --check    # only open the tunnel and count production's accounts
#   scripts/dev-prod.sh --close    # close the tunnel
#
# ⚠️  Everything done here is done to REAL data: deleting an account in the admin panel deletes a real family,
#     the API's start applies this machine's api/src/main/resources/db/schema.sql to production's database.
#
# What differs from production on purpose: no letters are sent (no MAIL_SENDING — the outbox stays for
# production's own sender), no site rebuilds are ordered (no SITE_BUILD_*), links lead to localhost (PARENTS_URL).
# The variables come from ../.secrets/aws/api.env; the copy with the tunnel's address is
# ../.secrets/aws/api.local-prod.env (outside git, written anew on every start).
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
WS="$(cd "$ROOT/.." && pwd)"
export AWS_CONFIG_FILE="$WS/.aws/config" AWS_SHARED_CREDENTIALS_FILE="$WS/.aws/credentials" AWS_PROFILE=pulsarkids
KEY="$WS/.aws/lightsail_ed25519"
SOURCE_ENV="$WS/.secrets/aws/api.env"
LOCAL_ENV="$WS/.secrets/aws/api.local-prod.env"
SOCKET="$WS/.aws/pulsar-prod-db.sock"
TUNNEL_PORT="${TUNNEL_PORT:-54330}"
API_PORT=4323

MODE=run
for arg in "$@"; do
  case "$arg" in
    --build) BUILD=1 ;;
    --check) MODE=check ;;
    --close) MODE=close ;;
    *) echo "Невідомий параметр: $arg" >&2; exit 2 ;;
  esac
done

tunnel_up() { [ -S "$SOCKET" ] && ssh -S "$SOCKET" -O check x 2>/dev/null; }

close_tunnel() {
  if tunnel_up; then ssh -S "$SOCKET" -O exit x 2>/dev/null || true; echo "🔌  Тунель до бази продакшну закрито."; fi
}

if [ "$MODE" = close ]; then close_tunnel; exit 0; fi

[ -f "$SOURCE_ENV" ] || { echo "Немає $SOURCE_ENV" >&2; exit 1; }

if ! tunnel_up; then
  HOST="$(aws ec2 describe-instances --region eu-north-1 --filters "Name=tag:Name,Values=pulsarkids-1" "Name=instance-state-name,Values=running" \
    --query 'Reservations[0].Instances[0].PublicIpAddress' --output text)"
  [ -n "$HOST" ] && [ "$HOST" != None ] || { echo "Сервер pulsarkids-1 не запущений" >&2; exit 1; }
  ssh -i "$KEY" -o StrictHostKeyChecking=accept-new -o UserKnownHostsFile="$WS/.aws/known_hosts" -o ConnectTimeout=15 \
    -o ExitOnForwardFailure=yes -o ServerAliveInterval=30 \
    -M -S "$SOCKET" -f -N -L "127.0.0.1:$TUNNEL_PORT:127.0.0.1:5432" "ubuntu@$HOST"
  echo "🔐  Тунель: localhost:$TUNNEL_PORT → база продакшну на $HOST"
fi

# Production's variables, with the database reached through the tunnel and nothing sent from here.
umask 077
grep -vE '^(MAIL_SENDING|SITE_BUILD_[A-Z_]*|PARENTS_URL)=' "$SOURCE_ENV" \
  | sed -E "s#^(DATABASE_URL=postgres(ql)?://[^@]*@)[^/]*/#\1127.0.0.1:$TUNNEL_PORT/#" > "$LOCAL_ENV"
echo "PARENTS_URL=http://localhost:4321" >> "$LOCAL_ENV"

if [ "$MODE" = check ]; then
  URL="$(grep '^DATABASE_URL=' "$LOCAL_ENV" | cut -d= -f2-)"
  psql "$URL" -Atc "SELECT 'Акаунтів у продакшні: ' || count(*) FROM wk_parents"
  exit 0
fi

PIDS="$(lsof -tiTCP:$API_PORT -sTCP:LISTEN || true)"
if [ -n "$PIDS" ]; then
  echo "⏹   Зупиняю API, що вже працює на :$API_PORT (pid $PIDS)"
  kill $PIDS
  for _ in $(seq 1 30); do lsof -tiTCP:$API_PORT -sTCP:LISTEN >/dev/null || break; sleep 0.5; done
fi

cd "$ROOT/api"
if [ "${BUILD:-}" = 1 ] || [ ! -f target/pulsar-api.jar ]; then mvn -q -DskipTests package; fi

trap close_tunnel EXIT
echo ""
echo "☕  API на базі ПРОДАКШНУ: http://localhost:$API_PORT/api/health"
echo "🛠️   Адмінка: http://localhost:4321/admin — ключ ADMIN_KEY продакшну (../.secrets/aws/api.env)"
echo "⚠️   Усе, що тут зробити, змінює справжні дані. Ctrl+C — зупинити API й закрити тунель."
echo ""
ENV_FILE="$LOCAL_ENV" java -jar target/pulsar-api.jar
