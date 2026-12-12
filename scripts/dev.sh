#!/usr/bin/env bash
#
# Launch Pulsar Kids on this machine. The public SITE, the GAME and the API are
# three projects in pulsar-kids/ (website/, game/, api/), each with a server of its own:
#
#   game  http://localhost:4321   the child's portal, the parents' cabinet and the
#                                 admin panel (Vite); its /api is passed on to ↓
#   api   http://localhost:4323   the backend — api, Java (Spring Boot)
#   site  http://localhost:4322   the public page (/, /en/, /pl/); its links and
#                                 its letter form find the game on port 4321
#
# The game and the site bind to all network interfaces, so they open from a
# phone or tablet on the same Wi-Fi — the primary target devices for this project.
#
# Usage:
#   ./scripts/dev.sh              # all three: the game, the API behind it and the site
#   ./scripts/dev.sh game         # the game + the API behind it
#   ./scripts/dev.sh game 4500    # the same, the game on another port (./scripts/dev.sh 4500 — all three)
#   ./scripts/dev.sh site         # the site
#   ./scripts/dev.sh api          # the API alone (rebuilt first)
#   ./scripts/dev.sh all          # all three (the default); Ctrl+C stops them
#
# The game and the site start only once the API answers /api/health, so their
# first requests do not fail with ECONNREFUSED while Java is still starting.
#
# The API reads DATABASE_URL / JWT_SECRET / … from api/.env.local or,
# as before, game/.env.local (currently the production Neon database).
# Without DATABASE_URL it falls back to the local Docker Postgres
# (`docker compose up -d db`) — see game/.env.example.
#
# No Java on this machine? Run the game against the deployed API instead:
#   VITE_API_TARGET=https://api.pulsarkids.com ./scripts/dev.sh
#
set -euo pipefail

WHAT="all"
PORT=""
for arg in "$@"; do
  case "$arg" in
    game|site|api|all) WHAT="$arg" ;;
    *[!0-9]*|"")       echo "✋  Не розумію «${arg}». Приклад: ./scripts/dev.sh [game|site|api|all] [порт]"; exit 1 ;;
    *)                 PORT="$arg" ;;
  esac
done

# Resolve directories relative to this script, so it works from anywhere.
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
APP_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"   # pulsar-kids/: the npm workspaces root
BACKEND_DIR="$APP_DIR/api"
API_PORT=4323
cd "$APP_DIR"

if [ "$WHAT" != "api" ] && [ ! -d node_modules ]; then
  echo "📦  app: node_modules not found — installing dependencies..."
  npm install
fi

# The port is strict: if Vite moved to the next free one, the game would land on the site's 4322 (and Auth0
# rejects that address). A game or site left over from an earlier run is stopped first, like the old API below.
GAME_PORT=4321
SITE_PORT=4322
run() {
  local port="${2:-$GAME_PORT}"
  [ "$1" = "site" ] && port="${2:-$SITE_PORT}"
  free_dev_port "$port"
  npm run dev -w "@pulsar/$1" -- --port "$port" --strictPort
}

# Stop our own Vite (game or site from this repo) still holding a port; anything else is named and left alone.
free_dev_port() {
  local port="$1" pid command
  for pid in $(lsof -tnP -iTCP:"$port" -sTCP:LISTEN 2>/dev/null); do
    command="$(ps -o command= -p "$pid")"
    case "$command" in
      *"$APP_DIR"/node_modules/.bin/vite*) echo "♻️   Зупиняю старий Vite (процес $pid), що тримав порт $port"; kill "$pid" 2>/dev/null || true ;;
      *) echo "✋  Порт $port зайнято іншою програмою: $command"; exit 1 ;;
    esac
  done
  for _ in 1 2 3 4 5 6 7 8 9 10; do lsof -tnP -iTCP:"$port" -sTCP:LISTEN >/dev/null 2>&1 || return 0; sleep 1; done
  echo "✋  Порт $port досі зайнято"; exit 1
}

# Build the backend's jar (only when its sources are newer than the jar).
build_api() {
  command -v mvn >/dev/null 2>&1 || { echo "✋  Для API потрібні Java 21+ і Maven (brew install openjdk@21 maven) — або VITE_API_TARGET=https://api.pulsarkids.com."; exit 1; }
  local jar="$BACKEND_DIR/target/pulsar-api.jar"
  if [ ! -f "$jar" ] || [ -n "$(find "$BACKEND_DIR/src" "$BACKEND_DIR/pom.xml" -newer "$jar" -print -quit)" ]; then
    echo "☕  Збираю API (api)…"
    (cd "$BACKEND_DIR" && mvn -q -DskipTests package)
  fi
}

# A server left behind by an earlier run still holds its port: the new one would not start (the API) or would move to
# another port (Vite), and the browser would go on showing old code. Only our own servers are stopped — the API's jar,
# this repository's Vite; anything else on the port is named and left alone.
free_port() {
  local port="$1" mine="$2" name="$3" pid command
  for pid in $(lsof -tnP -iTCP:"$port" -sTCP:LISTEN 2>/dev/null); do
    command="$(ps -o command= -p "$pid")"
    case "$command" in
      *"$mine"*) echo "♻️   Зупиняю старий сервер ($name, процес $pid), що тримав порт $port"; kill "$pid" 2>/dev/null || true ;;
      *) echo "✋  Порт $port зайнято іншою програмою: $command"; exit 1 ;;
    esac
  done
  for _ in 1 2 3 4 5 6 7 8 9 10; do lsof -tnP -iTCP:"$port" -sTCP:LISTEN >/dev/null 2>&1 || return 0; sleep 1; done
  echo "✋  Старий сервер ($name) не зупинився — порт $port досі зайнято"; exit 1
}
free_api() { free_port "$API_PORT" "pulsar-api.jar" "API"; }
# Vite of this repository (the game or the site — both run the workspace's own node_modules/.bin/vite).
free_vite() { free_port "$1" "$APP_DIR/node_modules/.bin/vite" "$2"; }

# The API in the foreground; its working folder is api, where it finds `.env.local` (its own or ../game's).
serve_api() { (cd "$BACKEND_DIR" && PORT="$API_PORT" exec java -jar target/pulsar-api.jar); }

# The API behind the game — unless the game was told to ask another one.
api_in_background() {
  if [ -n "${VITE_API_TARGET:-}" ]; then
    echo "🔌  API: $VITE_API_TARGET (VITE_API_TARGET) — локальний бекенд не запускаю."
    return
  fi
  build_api
  free_api
  serve_api &
  echo "☕  API стартує: http://localhost:$API_PORT/api/health"
  wait_for_api
}

# Hold the game and the site back until the API answers, so the first requests do not hit a closed port.
wait_for_api() {
  for _ in $(seq 1 90); do
    curl -fsS -o /dev/null "http://localhost:$API_PORT/api/health" 2>/dev/null && { echo "✅  API готовий"; return 0; }
    sleep 1
  done
  echo "⚠️   API не відповів за 90 с — запускаю гру все одно, дивись лог API вище."
}

trap 'kill $(jobs -p) 2>/dev/null || true' EXIT

echo ""
case "$WHAT" in
  game)
    free_vite "${PORT:-4321}" "гра"
    api_in_background
    echo "🪐  Гра стартує: http://localhost:${PORT:-4321}"
    echo "    На телефоні/планшеті: відкрий 'Network' URL нижче (та сама Wi-Fi)"
    echo ""
    run game "$PORT"
    ;;
  site)
    free_vite "${PORT:-4322}" "сайт"
    echo "🌌  Сайт стартує: http://localhost:${PORT:-4322}  (/en/, /pl/ — інші мови)"
    echo "    Кнопки «Грати» і форма листа ведуть на гру на порту 4321 — запусти її окремо, якщо потрібна."
    echo ""
    run site "$PORT"
    ;;
  api)
    build_api
    free_api
    echo "☕  API стартує: http://localhost:$API_PORT/api/health"
    echo ""
    serve_api
    ;;
  all)
    free_vite "${PORT:-4321}" "гра"
    free_vite 4322 "сайт"
    api_in_background
    echo "🪐  Гра:  http://localhost:${PORT:-4321}     🌌  Сайт: http://localhost:4322"
    echo ""
    run site "" &
    run game "$PORT"
    ;;
esac
