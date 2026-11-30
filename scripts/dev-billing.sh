#!/usr/bin/env bash
#
# Pulsar Kids on this machine WITH PAYING — the sandbox of Stripe, never real money,
# never the production database:
#
#   1. Docker, started if it is not running, and the local PostgreSQL in it (docker-compose.yml, port 54329) — `api/.env.local`
#      points the API there, so nothing touches the Neon database `game/.env.local` names;
#   2. `api/.env.local` made once (gitignored; it wins over `game/.env.local`): the local
#      database, a JWT secret and an admin key of its own, the sandbox's Stripe keys
#      (taken from ../.secrets/aws/api.env), PARENTS_URL for the letters' links, and no
#      Resend key — letters are not sent, they are kept in the admin panel's «Пошта» —, and
#      Auth0 as in production (the production tenant, from the same file): sign-up with the
#      confirmation letter, as on pulsarkids.com; only the data lands in the local database;
#   3. `stripe listen` forwards the sandbox's events to the local API
#      (http://localhost:4323/api/billing/webhook); its signing secret is written into
#      `api/.env.local` as STRIPE_WEBHOOK_SECRET on every start;
#   4. `scripts/dev.sh all` — the game (4321), the site (4322) and the API (4323).
#
# Ctrl+C stops everything. How to check paying step by step:
# docs/architecture/api-code-implementation/billing.md, «Локальна перевірка».
#
#   ./scripts/dev-billing.sh            # everything
#   ./scripts/dev-billing.sh --reset    # make api/.env.local anew (a new admin key)
#   ./scripts/dev-billing.sh --prepare  # only steps 1–3 checked (database, env, webhook secret); starts nothing
#
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
APP_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
ENV_FILE="$APP_DIR/api/.env.local"
SERVER_ENV="$APP_DIR/../.secrets/aws/api.env"
LOCAL_DB="postgres://wonderkids:wonderkids@localhost:54329/wonderkids"
WEBHOOK="localhost:4323/api/billing/webhook"
# The same list as WEBHOOK_EVENTS of scripts/stripe-setup.mjs and StripeWebhookController.
EVENTS="checkout.session.completed,customer.subscription.created,customer.subscription.updated,customer.subscription.deleted,customer.subscription.paused,customer.subscription.resumed,customer.subscription.trial_will_end,invoice.paid,invoice.payment_failed,invoice.payment_action_required,charge.refunded,charge.dispute.created"

RESET=0
PREPARE=0
for arg in "$@"; do
  case "$arg" in
    --reset)   RESET=1 ;;
    --prepare) PREPARE=1 ;;
    *) echo "✋  Не розумію «$arg». Приклад: ./scripts/dev-billing.sh [--reset] [--prepare]"; exit 1 ;;
  esac
done

cd "$APP_DIR"
command -v stripe >/dev/null || { echo "✋  Немає Stripe CLI: brew install stripe/stripe-cli/stripe"; exit 1; }
command -v docker >/dev/null || { echo "✋  Немає Docker — потрібен для локальної бази."; exit 1; }

# A value of an env file (the last line that names it).
value_of() { grep -E "^$2=" "$1" 2>/dev/null | tail -1 | cut -d= -f2- || true; }
# Set NAME=VALUE in the env file: replace its line, or add one.
set_value() {
  if grep -qE "^$2=" "$1"; then
    local tmp; tmp="$(mktemp)"
    awk -v k="$2" -v v="$3" 'BEGIN{FS=OFS="="} $1==k{print k "=" v; next} {print}' "$1" > "$tmp" && mv "$tmp" "$1"
  else
    echo "$2=$3" >> "$1"
  fi
}

# Docker that does not answer is started (Rancher Desktop, else Docker Desktop) and waited for, two minutes at most.
ensure_docker() {
  docker info >/dev/null 2>&1 && return 0
  local app=""
  for name in "Rancher Desktop" "Docker"; do
    if [ -d "/Applications/$name.app" ]; then app="$name"; break; fi
  done
  [ -n "$app" ] || { echo "✋  Docker не запущений, а Rancher Desktop чи Docker Desktop в /Applications немає — запусти його вручну."; exit 1; }
  echo "🐳  Docker не запущений — запускаю $app (до двох хвилин)…"
  open -a "$app" || { echo "✋  Не вдалося запустити $app."; exit 1; }
  local deadline=$((SECONDS + 120))
  until docker info >/dev/null 2>&1; do
    [ "$SECONDS" -lt "$deadline" ] || { echo "✋  Docker не відповів за дві хвилини — подивись, що показує вікно $app."; exit 1; }
    sleep 2
  done
  echo "🐳  Docker готовий."
}

# --- 1. The local database ---------------------------------------------------
ensure_docker
echo "🐘  Локальна база (Docker, порт 54329)…"
docker compose up -d db >/dev/null
until docker exec wonderkids-db pg_isready -U wonderkids >/dev/null 2>&1; do sleep 1; done

# --- 2. api/.env.local --------------------------------------------------------
if [ "$RESET" = 1 ] || [ ! -f "$ENV_FILE" ]; then
  SECRET_KEY="$(value_of "$SERVER_ENV" STRIPE_SECRET_KEY)"
  PUBLISHABLE_KEY="$(value_of "$SERVER_ENV" STRIPE_PUBLISHABLE_KEY)"
  AUTH0_DOMAIN="$(value_of "$SERVER_ENV" VITE_AUTH0_DOMAIN)"
  AUTH0_CLIENT_ID="$(value_of "$SERVER_ENV" VITE_AUTH0_CLIENT_ID)"
  [ -n "$AUTH0_DOMAIN" ] && [ -n "$AUTH0_CLIENT_ID" ] || { echo "✋  У $SERVER_ENV немає VITE_AUTH0_DOMAIN / VITE_AUTH0_CLIENT_ID."; exit 1; }
  case "$SECRET_KEY" in sk_test_*|rk_test_*) ;; *) echo "✋  У $SERVER_ENV немає тестового STRIPE_SECRET_KEY (sk_test_…)."; exit 1 ;; esac
  case "$PUBLISHABLE_KEY" in pk_test_*) ;; *) echo "✋  У $SERVER_ENV немає тестового STRIPE_PUBLISHABLE_KEY (pk_test_…)."; exit 1 ;; esac
  umask 077
  cat > "$ENV_FILE" <<EOF
# Made by scripts/dev-billing.sh — the API on this machine with the SANDBOX of Stripe.
# Gitignored. It wins over ../game/.env.local (the first file that names a variable decides).
DATABASE_URL=$LOCAL_DB
DATABASE_URL_UNPOOLED=$LOCAL_DB
JWT_SECRET=local-$(openssl rand -hex 16)
ADMIN_KEY=local-admin-$(openssl rand -hex 6)
STRIPE_SECRET_KEY=$SECRET_KEY
STRIPE_PUBLISHABLE_KEY=$PUBLISHABLE_KEY
STRIPE_WEBHOOK_SECRET=
# No live side here, ever.
STRIPE_LIVE_SECRET_KEY=
STRIPE_LIVE_PUBLISHABLE_KEY=
STRIPE_LIVE_WEBHOOK_SECRET=
# Letters are not sent from this machine: they are kept in /admin/mail («Пошта»).
# To get them into your own mailbox, put a Resend key here (they go to the account's address).
RESEND_API_KEY=
FEEDBACK_TO=owner@localhost
# The links in letters lead to the local cabinet.
PARENTS_URL=http://localhost:4321
# Parents sign in through Auth0 as in production (the production tenant; the game takes the same
# pair from game/.env.local). Accounts made here live only in the local database.
VITE_AUTH0_DOMAIN=$AUTH0_DOMAIN
VITE_AUTH0_CLIENT_ID=$AUTH0_CLIENT_ID
EOF
  echo "📝  Створено api/.env.local (тестовий Stripe, локальна база)."
fi

# An older run of this script made the game's dev server sign in by email only — that file goes.
GAME_DEV_ENV="$APP_DIR/game/.env.development.local"
if grep -q "Made by scripts/dev-billing.sh" "$GAME_DEV_ENV" 2>/dev/null; then
  rm -f "$GAME_DEV_ENV"
  echo "🧹  Прибрано game/.env.development.local — вхід батьків через Auth0, як на проді."
fi

# --- 3. Stripe's events to the local API --------------------------------------
SECRET_KEY="$(value_of "$ENV_FILE" STRIPE_SECRET_KEY)"
WEBHOOK_SECRET="$(stripe listen --api-key "$SECRET_KEY" --print-secret 2>/dev/null)"
case "$WEBHOOK_SECRET" in whsec_*) ;; *) echo "✋  Stripe CLI не дав секрет вебхука (stripe listen --print-secret)."; exit 1 ;; esac
set_value "$ENV_FILE" STRIPE_WEBHOOK_SECRET "$WEBHOOK_SECRET"
if [ "$PREPARE" = 1 ]; then
  echo "✅  Готово: база працює, api/.env.local має тестові ключі й секрет вебхука. Запуск: ./scripts/dev-billing.sh"
  exit 0
fi
LOG="$APP_DIR/api/target/stripe-listen.log"
mkdir -p "$(dirname "$LOG")"
stripe listen --api-key "$SECRET_KEY" --events "$EVENTS" --forward-to "$WEBHOOK" > "$LOG" 2>&1 &
LISTEN_PID=$!
trap 'kill $LISTEN_PID 2>/dev/null || true' EXIT

ADMIN_KEY="$(value_of "$ENV_FILE" ADMIN_KEY)"
cat <<EOF

💳  Оплата локально — тестовий Stripe (sandbox), справжні гроші неможливі.
    Події Stripe → $WEBHOOK   (журнал: api/target/stripe-listen.log)

    1. Адмінка:   http://localhost:4321/admin        ключ адміна: $ADMIN_KEY
                  Налаштування → «💳 Білінг» → 🧪 Тестовий → Зберегти
    2. Ціни:      http://localhost:4322/pricing/   (або вікно «Ціни» на сайті)
    3. Кабінет:   http://localhost:4321/parent-login  (вхід через Auth0, як на проді)
    Картки: 4242 4242 4242 4242 · 3-D Secure 4000 0025 0000 3155 · відмова 4000 0000 0000 9995
    Перевірка крок за кроком: docs/architecture/api-code-implementation/billing.md → «Локальна перевірка»

EOF

# --- 4. The game, the site and the API -----------------------------------------
"$SCRIPT_DIR/dev.sh" all
