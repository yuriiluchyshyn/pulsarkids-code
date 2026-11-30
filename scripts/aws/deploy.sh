#!/usr/bin/env bash
#
# Pulsar Kids on AWS — one EC2 server (pulsarkids-1: t4g.small, eu-north-1 Stockholm, Elastic IP) for the API, the site and the game,
# twice: production (pulsarkids.com) and the developer's copy (dev.pulsarkids.com).
# Deploys to the one EC2 server (no Vercel: removed from the project for good on 2026-11-20).
#
# Run it bare — ./scripts/deploy.sh or ./scripts/aws/deploy.sh — and it asks, once, at the start: where to
# (dev / dev + prod / prod), what (ticks: site, game, API, variables, Caddyfile, logs, ssh) and the commit's message;
# after Enter it asks nothing more. Or name them: ./scripts/aws/deploy.sh both game api -m "feat: …";
# the shortcuts deploy-prod.sh / deploy-dev.sh name the first.
#
#   dev       checks → the working tree built here and copied to dev → commit, push («Deploy: dev»: GitHub only checks)
#   both      the same, then GitHub Actions deploys main to PRODUCTION once its own checks are green
#   prod      checks → commit, push → GitHub Actions deploys to PRODUCTION once its checks are green
# The site, the game and the API reach production only through GitHub (.github/workflows/deploy.yml); the
# variables, the Caddyfile, logs and ssh are done from here. Without a push (--no-commit) or off main, production
# is deployed from here, the old way. The script follows GitHub's run to its end (Ctrl+C stops following only).
#
#   deploy-prod.sh setup   # once (and safe again): Java, Caddy, swap, services, the Caddyfile, the variables
#   deploy-prod.sh api     # mvn package → the jar → restart the API → its /api/health
#   deploy-prod.sh site    # build website for this environment → its folder
#   deploy-prod.sh game    # build game for this environment (VITE_API_URL = its api.) → its folder
#   deploy-prod.sh all     # the three
#   deploy-prod.sh env     # only the variables (.secrets/aws/api[.dev].env), then restart the API
#   deploy-prod.sh caddy   # only the Caddyfile (one for both environments)
#   deploy-prod.sh logs    # the API's last log lines
#   deploy-prod.sh ssh     # a shell on the server
#   deploy.sh prod drive   # the Gemini notebooks, docs/ and .claude/ → the owner's Google Drive (on by default in the menu)
#   deploy.sh prod infra   # Terraform (infra/: AWS, GitHub secrets, GCP): plan, and apply only what changed (off by default)
#   deploy.sh prod stripe  # Stripe's sandbox → production (scripts/stripe-promote.mjs): the plan, then «так» to apply it;
#                          # runs last, once the code is in production; never with dev (dev uses the sandbox)
# drive and infra are not per environment: they run once, after the checks and BEFORE anything is deployed — an error
# in either stops everything (docs/architecture/docs-sync.md, docs/architecture/infrastructure.md).
#
#              prod                          dev
#   addresses  pulsarkids.com, play. …       dev.pulsarkids.com, play.dev. …
#   variables  .secrets/aws/api.env          .secrets/aws/api.dev.env
#   service    pulsar-api (:8080)            pulsar-api-dev (:8081)
#   folders    /opt/pulsar/api, /srv/pulsar  /opt/pulsar/api-dev, /srv/pulsar-dev
#
# Credentials stay in the workspace, never in ~/.aws: .aws/config, .aws/credentials (profile pulsarkids),
# the SSH key .aws/lightsail_ed25519. Variables are never printed.
#
# The checks come first (npm test for the site and the game — their builds type-check them —, mvn test for the
# API): a red one deploys, commits and pushes nothing. The commit takes everything changed in the repository pulsar-kids/ — website/, game/, api/, packages/, docs/, scripts/ (one commit, as
# the private GitHub account) and ends with a «Deploy: dev | dev, prod | prod» line GitHub reads.
#   -m, --message <text>   the commit message; without it Claude writes one from the diff (a list of the
#                          changed folders when `claude` is not installed)
#       --no-ai            do not send the diff to Claude: the folder list only
#       --no-commit        deploy only, commit and push nothing
#       --skip-checks      no tests before the deploy (GitHub still runs them before production)
#   -y, --yes              ask nothing, not even the Enter to start
#
set -euo pipefail

# ---- how it looks: numbered blocks, colours, one line per outcome --------------------------------------------
# ━━ [2/6] Block — what is being done now · ✓ done · • what happens · ⚠ worth a look · ✗ stopped here.
# Colours only on a terminal (and never with NO_COLOR): a log or CI gets the plain text.
if { [ -t 1 ] || [ -n "${FORCE_COLOR:-}" ]; } && [ -z "${NO_COLOR:-}" ]; then
  C_B=$'\033[1m' C_DIM=$'\033[2m' C_RED=$'\033[31m' C_GRN=$'\033[32m' C_YEL=$'\033[33m' C_BLU=$'\033[34m' C_CYN=$'\033[36m' C_OFF=$'\033[0m'
else
  C_B='' C_DIM='' C_RED='' C_GRN='' C_YEL='' C_BLU='' C_CYN='' C_OFF=''
fi
T0=$SECONDS SEC_N=0 SEC_TOTAL=0 SEC_NAME="" SEC_T0=$SECONDS
DONE_LINES=()
took() { local s=$(( $1 )); if [ "$s" -lt 60 ]; then printf '%d с' "$s"; else printf '%d хв %02d с' $((s / 60)) $((s % 60)); fi; }
section_end() {
  [ -z "$SEC_NAME" ] || DONE_LINES+=("${C_GRN}✓${C_OFF} ${SEC_NAME} ${C_DIM}· $(took $((SECONDS - SEC_T0)))${C_OFF}")
  SEC_NAME=""
}
section() { # title, [what — dim]
  section_end
  SEC_N=$((SEC_N + 1)); SEC_NAME="$1"; SEC_T0=$SECONDS
  printf '\n%s━━ [%d/%d] %s%s%s%s%s\n' "$C_B$C_CYN" "$SEC_N" "$SEC_TOTAL" "$1" "$C_OFF" "$C_DIM" "${2:+  · $2}" "$C_OFF"
}
ok()   { printf '  %s✓%s %s\n' "$C_GRN" "$C_OFF" "$*"; }
info() { printf '  %s•%s %s\n' "$C_BLU" "$C_OFF" "$*"; }
note() { printf '  %s%s%s\n' "$C_DIM" "$*" "$C_OFF"; }
warn() { printf '  %s⚠  %s%s\n' "$C_YEL" "$*" "$C_OFF"; }
fail() { printf '  %s✗  %s%s\n' "$C_RED$C_B" "$*" "$C_OFF" >&2; }
banner() { # colour, title, lines…
  local c="$1" t="$2"; shift 2
  printf '\n%s┏━━ %s%s\n' "$c$C_B" "$t" "$C_OFF"
  local l; for l in "$@"; do printf '%s┃%s  %s\n' "$c" "$C_OFF" "$l"; done
  printf '%s┗━━%s\n' "$c$C_B" "$C_OFF"
}

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"   # pulsar-kids/ (the git repository)
WS="$(cd "$ROOT/.." && pwd)"   # WonderKids/: secrets and credentials stay outside the repository
APP="$ROOT"   # the npm workspaces root: website/, game/, packages/; the API is api/
export AWS_CONFIG_FILE="$WS/.aws/config" AWS_SHARED_CREDENTIALS_FILE="$WS/.aws/credentials" AWS_PROFILE=pulsarkids
INSTANCE=pulsarkids-1
KEY="$WS/.aws/lightsail_ed25519"

# ---- the menus: ↑/↓ to move, space to tick, Enter to go on (bash 3.2, as on macOS) ----
# Drawn on the terminal itself, so a menu works inside $(…) too; the answer is left in PICKED.
menu_keys() { # → MENU_KEY: up, down, space, enter, quit, or a digit
  local k rest=""
  IFS= read -rsn1 k </dev/tty || k=q
  case "$k" in
    $'\x1b') IFS= read -rsn2 -t 1 rest </dev/tty || true
             case "$rest" in '[A'|'OA') MENU_KEY=up ;; '[B'|'OB') MENU_KEY=down ;; *) MENU_KEY=none ;; esac ;;
    k) MENU_KEY=up ;; j) MENU_KEY=down ;; ' ') MENU_KEY=space ;; '') MENU_KEY=enter ;; q|Q) MENU_KEY=quit ;; [1-9]) MENU_KEY="$k" ;; a|A) MENU_KEY=all ;; *) MENU_KEY=none ;;
  esac
}
menu_draw() { # first?, current, hint, then «mark|label» rows
  local first="$1" cur="$2" hint="$3" i=0 row; shift 3
  [ "$first" = 1 ] || printf '\033[%dA' "$(($# + 1))" >/dev/tty
  for row in "$@"; do
    printf '\r\033[K  %s %s %d) %s\n' "$([ "$i" -eq "$cur" ] && echo '❯' || echo ' ')" "${row%%|*}" "$((i + 1))" "${row#*|}" >/dev/tty
    i=$((i + 1))
  done
  printf '\r\033[K  \033[2m%s\033[0m\n' "$hint" >/dev/tty
}
menu_quit() { tput cnorm 2>/dev/null || true; echo "Гаразд, нічого не чіпаю." >/dev/tty; exit 0; }
# One of several: title, then «key|label» items → PICKED=key.
radio_menu() {
  local title="$1"; shift
  local items=("$@") n=$# cur=0 first=1 i rows
  printf '\n%s\n' "$title" >/dev/tty
  tput civis 2>/dev/null || true
  while true; do
    rows=(); for ((i = 0; i < n; i++)); do rows[i]="$([ "$i" -eq "$cur" ] && echo '(•)' || echo '( )')|${items[i]#*|}"; done
    menu_draw "$first" "$cur" "↑/↓ — вибір, Enter — далі, q — вийти" "${rows[@]}"; first=0
    menu_keys
    case "$MENU_KEY" in
      up) cur=$(((cur + n - 1) % n)) ;; down) cur=$(((cur + 1) % n)) ;; quit) menu_quit ;;
      [1-9]) [ "$MENU_KEY" -le "$n" ] && cur=$((MENU_KEY - 1)) ;;
      enter) PICKED="${items[cur]%%|*}"; break ;;
    esac
  done
  tput cnorm 2>/dev/null || true
}
# Any of several: title, the keys ticked from the start, then «key|label» items → PICKED="key key …".
checkbox_menu() {
  local title="$1" ticked=" $2 "; shift 2
  local items=("$@") n=$# cur=0 first=1 i rows sel=() hint="↑/↓ — рух, пробіл — позначити, a — усе, Enter — далі, q — вийти"
  for ((i = 0; i < n; i++)); do case "$ticked" in *" ${items[i]%%|*} "*) sel[i]=1 ;; *) sel[i]=0 ;; esac; done
  printf '\n%s\n' "$title" >/dev/tty
  tput civis 2>/dev/null || true
  while true; do
    rows=(); for ((i = 0; i < n; i++)); do rows[i]="$([ "${sel[i]}" -eq 1 ] && echo '[x]' || echo '[ ]')|${items[i]#*|}"; done
    menu_draw "$first" "$cur" "$hint" "${rows[@]}"; first=0
    menu_keys
    case "$MENU_KEY" in
      up) cur=$(((cur + n - 1) % n)) ;; down) cur=$(((cur + 1) % n)) ;; quit) menu_quit ;;
      space) sel[cur]=$((1 - sel[cur])) ;;
      [1-9]) if [ "$MENU_KEY" -le "$n" ]; then cur=$((MENU_KEY - 1)); sel[cur]=$((1 - sel[cur])); fi ;;
      all) local on=0; for ((i = 0; i < n; i++)); do [ "${sel[i]}" -eq 1 ] || on=1; done
           for ((i = 0; i < n; i++)); do sel[i]=$on; done ;;
      enter) PICKED=""; for ((i = 0; i < n; i++)); do [ "${sel[i]}" -eq 0 ] || PICKED="$PICKED ${items[i]%%|*}"; done
             PICKED="${PICKED# }"
             [ -n "$PICKED" ] && break
             hint="Нічого не позначено — пробіл позначає, q — вийти" ;;
    esac
  done
  tput cnorm 2>/dev/null || true
}

# ---- where, and what -----------------------------------------------------------------
# The options may stand anywhere; what is left is the environment and the steps.
MSG="" NO_AI="${NO_AI:-0}" NO_COMMIT="${NO_COMMIT:-0}" SKIP_CHECKS="${SKIP_CHECKS:-0}" ASSUME_YES=0 ARGS=()
while [ $# -gt 0 ]; do
  case "$1" in
    -m|--message) [ $# -ge 2 ] || { printf "✗  Після %s потрібен текст повідомлення.\n" "$1" >&2; exit 1; }; MSG="$2"; shift ;;
    --no-ai)      NO_AI=1 ;;
    --no-commit)  NO_COMMIT=1 ;;
    --skip-checks) SKIP_CHECKS=1 ;;
    -y|--yes)     ASSUME_YES=1 ;;
    *)            ARGS+=("$1") ;;
  esac
  shift
done
set -- ${ARGS[@]+"${ARGS[@]}"}

usage() { sed -n '2,/^set -euo/p' "${BASH_SOURCE[0]}" | sed -e '$d' -e 's/^# \{0,1\}//'; }

WHERE="${1:-}"
case "$WHERE" in
  dev|prod) shift ;;
  both|dev+prod|prod+dev) WHERE=both; shift ;;
  ""|-*) radio_menu "Куди деплоїмо?" \
           "dev|dev          — dev.pulsarkids.com, звідси" \
           "both|dev + prod   — dev звідси, потім ПРОДАКШН через GitHub, коли чеки зелені" \
           "prod|prod         — ПРОДАКШН (pulsarkids.com) через GitHub, коли чеки зелені"
         WHERE="$PICKED" ;;
  *) usage; exit 1 ;;
esac
STEPS_CHOSEN="$*"
BRANCH="$(git -C "$APP" rev-parse --abbrev-ref HEAD)"

# ---- what has changed, shown beside every item of the menu ----------------------------------
files_word() { # n → «1 файл», «3 файли», «12 файлів»
  local n=$1 m10=$(($1 % 10)) m100=$(($1 % 100))
  if [ "$m10" -eq 1 ] && [ "$m100" -ne 11 ]; then echo "$n файл"
  elif [ "$m10" -ge 2 ] && [ "$m10" -le 4 ] && { [ "$m100" -lt 12 ] || [ "$m100" -gt 14 ]; }; then echo "$n файли"
  else echo "$n файлів"; fi
}
# How many files of a part differ from what GitHub has (origin/<branch>, as last fetched): committed but not
# pushed, changed, or new. GitHub deploys production from there, so this is what a deploy would carry.
changed_files() { # paths… → count
  local base
  base="$(git -C "$ROOT" rev-parse -q --verify "origin/$BRANCH" 2>/dev/null || git -C "$ROOT" rev-parse HEAD)"
  { git -C "$ROOT" diff --name-only "$base" -- "$@"; git -C "$ROOT" ls-files --others --exclude-standard -- "$@"; } \
    | sort -u | grep -c . || true
}
changes_of() { # paths… → «· змін: 3 файли» or «· без змін»
  local n; n="$(changed_files "$@")"
  if [ "$n" -gt 0 ]; then printf '%s· змін: %s%s' "$C_YEL" "$(files_word "$n")" "$C_OFF"; else printf '%s· без змін%s' "$C_DIM" "$C_OFF"; fi
}
# Stripe: how many things the sandbox has that production lacks — a dry run of stripe-promote.mjs (it changes nothing).
STRIPE_PENDING=""
stripe_changes() {
  local out
  local rc=0
  out="$(cd "$ROOT" && node scripts/stripe-promote.mjs 2>/dev/null)" || rc=$?
  # 3 — the script refused: another step must come first.
  [ "$rc" -ne 3 ] || { STRIPE_PENDING=0; printf '%s· зачекає: %s%s' "$C_YEL" "$(printf '%s' "$out" | sed -n 's/^Next: \(.*[^ ]\)   (.*/спершу \1/p')" "$C_OFF"; return; }
  [ "$rc" -eq 0 ] || { STRIPE_PENDING=""; printf '%s· не вдалося перевірити%s' "$C_RED" "$C_OFF"; return; }
  if printf '%s' "$out" | grep -q 'nothing to carry over'; then STRIPE_PENDING=0; printf '%s· без змін%s' "$C_DIM" "$C_OFF"; return; fi
  STRIPE_PENDING="$(printf '%s' "$out" | sed -n 's/.*carry over (\([0-9]*\)):.*/\1/p' | head -1)"
  printf '%s· змін: %s%s' "$C_YEL" "${STRIPE_PENDING:-?}" "$C_OFF"
}

if [ -z "$STEPS_CHOSEN" ]; then
  printf '\n%sДивлюсь, що змінилось (відносно GitHub, origin/%s) і що чекає в Stripe…%s\n' "$C_DIM" "$BRANCH" "$C_OFF" >/dev/tty
  CH_STRIPE="$(stripe_changes)"
  DEFAULTS="site game api drive"
  # Stripe is ticked when something waits there and production is deployed; the plan is still asked about before it is applied.
  [ "$WHERE" = dev ] || [ "${STRIPE_PENDING:-0}" = 0 ] || DEFAULTS="$DEFAULTS stripe"
  STRIPE_ITEM="stripe|Stripe       — пісочниця → продакшн-Stripe (план, потім «так»; після коду)  $CH_STRIPE"
  [ "$WHERE" != dev ] || STRIPE_ITEM="stripe|Stripe       — лише з prod: dev працює з пісочницею  $CH_STRIPE"
  checkbox_menu "Що деплоїмо?" "$DEFAULTS" \
    "site|Сайт        — website → pulsarkids.com  $(changes_of website packages)" \
    "game|Гра         — game → pulsarkids.com/play, /parents  $(changes_of game packages)" \
    "api|API         — api → api.  $(changes_of api)" \
    "drive|Документи    — Gemini-блокноти, docs/, .claude/ → Google Диск  $(changes_of docs .claude)" \
    "infra|Інфраструктура — Terraform: AWS, секрети GitHub, GCP (plan; apply, лише якщо є зміни)  $(changes_of infra)" \
    "$STRIPE_ITEM" \
    "env|Змінні       — .secrets/aws/api[.dev].env → сервер, перезапуск API" \
    "caddy|Caddyfile    — домени, редіректи (спільний для prod і dev)  $(changes_of scripts/aws/Caddyfile)" \
    "logs|Логи API     — останні 80 рядків" \
    "ssh|SSH          — термінал на сервері"
  STEPS_CHOSEN="$PICKED"
fi
STEPS_CHOSEN=" ${STEPS_CHOSEN//all/api site game} "
CODE=""; for p in api site game; do case "$STEPS_CHOSEN" in *" $p "*) CODE="$CODE $p" ;; esac; done; CODE="${CODE# }"
has_step() { case "$STEPS_CHOSEN" in *" $1 "*) return 0 ;; esac; return 1; }
# Terraform's state travels in git (encrypted, infra/state/): an infrastructure run is committed like code.
COMMIT=0; { [ -n "$CODE" ] || has_step infra; } && [ "$NO_COMMIT" != 1 ] && COMMIT=1

# Production gets the code from GitHub, which deploys main. Without a push, or off main, it is deployed from here.
PROD_BY_GITHUB=0
[ "$WHERE" != dev ] && [ -n "$CODE" ] && [ "$COMMIT" = 1 ] && [ "$BRANCH" = main ] && PROD_BY_GITHUB=1
case "$WHERE" in dev) ENVS_HERE=dev ;; both) ENVS_HERE="dev prod" ;; prod) ENVS_HERE=prod ;; esac
steps_for() { # env → the steps this machine runs there
  local s="$STEPS_CHOSEN"
  # Not per environment: run once, before the rest (below).
  s="${s// drive / }"; s="${s// infra / }"; s="${s// stripe / }"
  if [ "$1" = prod ] && [ "$PROD_BY_GITHUB" = 1 ]; then s="${s// api / }"; s="${s// site / }"; s="${s// game / }"; fi
  # One Caddyfile serves both: once is enough.
  if [ "$1" = prod ] && [ "$WHERE" = both ]; then s="${s// caddy / }"; fi
  echo "$s"
}

# The plan, block by block, in the order it will run — and how many blocks there are, for the [n/N] counter.
PLAN_LINES=()
plan_add() { PLAN_LINES+=("$1"); SEC_TOTAL=$((SEC_TOTAL + 1)); }
if [ "$SKIP_CHECKS" != 1 ] && { [ -n "$CODE" ]; }; then plan_add "Перевірки: тести того, що йде ($CODE)"; fi
if [ "$COMMIT" != 0 ] || has_step drive; then plan_add "Gemini-блокноти: перезібрати з docs/ і .claude/"; fi
! has_step drive || plan_add "Документи → Google Диск: блокноти, docs/, .claude/ (лише змінене)"
! has_step infra || plan_add "Інфраструктура: terraform plan (prod, drive), apply — лише якщо є зміни"
for e in $ENVS_HERE; do
  s="$(steps_for "$e")"
  [ -z "${s// /}" ] || plan_add "Деплой у $e звідси:$s"
done
[ "$COMMIT" = 0 ] || plan_add "Коміт усього в pulsar-kids/ і пуш у $BRANCH"
[ "$PROD_BY_GITHUB" = 0 ] || plan_add "ПРОДАКШН через GitHub Actions: $CODE — після пушу, коли чеки зелені"
if has_step stripe; then
  if [ "$WHERE" = dev ]; then warn "Stripe → продакшн лише з prod (dev працює з пісочницею) — пропускаю"
  else plan_add "Stripe → продакшн: план зі stripe-promote.mjs, перенесення — лише після «так»"; fi
fi
plan_show=(); i=0; for l in ${PLAN_LINES[@]+"${PLAN_LINES[@]}"}; do i=$((i + 1)); plan_show+=("${C_DIM}$i.${C_OFF} $l"); done
banner "$C_CYN" "План: $WHERE" ${plan_show[@]+"${plan_show[@]}"}
if [ "$WHERE" != dev ] && [ -n "$CODE" ] && [ "$PROD_BY_GITHUB" = 0 ]; then
  warn "ПРОДАКШН звідси, з робочої теки ($([ "$COMMIT" = 0 ] && echo "--no-commit" || echo "гілка $BRANCH, не main"))"
fi
if [ "$ASSUME_YES" != 1 ] && [ -t 0 ]; then
  if [ "$COMMIT" = 1 ] && [ -z "$MSG" ]; then
    read -r -p "Повідомлення коміту (Enter — напише Claude; Ctrl+C — скасувати): " MSG </dev/tty
  else
    read -r -p "Enter — почати, Ctrl+C — скасувати: " _ </dev/tty
  fi
fi

# What the commit tells GitHub: «Deploy: dev» — checks only; with prod — deploy to production.
case "$WHERE" in dev) DEPLOY_LINE="Deploy: dev" ;; both) DEPLOY_LINE="Deploy: dev, prod" ;; prod) DEPLOY_LINE="Deploy: prod" ;; esac

use_env() {
  TARGET="$1"
  case "$1" in
    prod) SITE_URL=https://pulsarkids.com     SERVICE=pulsar-api     JAR_DIR=/opt/pulsar/api     SRV=/srv/pulsar     ENV_FILE="$WS/.secrets/aws/api.env"     REMOTE_ENV=/etc/pulsar/api.env ;;
    dev)  SITE_URL=https://dev.pulsarkids.com SERVICE=pulsar-api-dev JAR_DIR=/opt/pulsar/api-dev SRV=/srv/pulsar-dev ENV_FILE="$WS/.secrets/aws/api.dev.env" REMOTE_ENV=/etc/pulsar/api.dev.env ;;
  esac
  API_URL="${SITE_URL/:\/\//://api.}"
}
STATE="$(mktemp -d)"
on_exit() {
  local code=$?
  rm -rf "$STATE"
  if [ "$code" -ne 0 ] && [ "$SEC_N" -gt 0 ]; then
    banner "$C_RED" "ДЕПЛОЙ ЗУПИНЕНО на кроці [$SEC_N/$SEC_TOTAL] ${SEC_NAME:-}" \
      "Причина — у виводі вище (рядок з ✗)." \
      "Що вже зроблено:" "${DONE_LINES[@]+"${DONE_LINES[@]}"}" \
      "${C_DIM}Минуло $(took $((SECONDS - T0)))${C_OFF}"
  fi
}
trap on_exit EXIT

# The server is the EC2 instance tagged Name=pulsarkids-1 (Lightsail is closed to this account).
HOST="$(aws ec2 describe-instances --filters "Name=tag:Name,Values=$INSTANCE" "Name=instance-state-name,Values=running" --query 'Reservations[0].Instances[0].PublicIpAddress' --output text)"
[ -n "$HOST" ] && [ "$HOST" != None ] || { fail "Сервер $INSTANCE не запущений"; exit 1; }
SSH_OPTS=(-i "$KEY" -o StrictHostKeyChecking=accept-new -o UserKnownHostsFile="$WS/.aws/known_hosts" -o ConnectTimeout=15)
remote() { ssh "${SSH_OPTS[@]}" "ubuntu@$HOST" "$@"; }
push()   { rsync -az --delete -e "ssh ${SSH_OPTS[*]}" --rsync-path="sudo rsync" "$@"; }

health() {
  for _ in $(seq 1 40); do
    if remote "curl -fs -m 5 http://127.0.0.1:$(port)/api/health" >/dev/null 2>&1; then ok "$SERVICE відповідає (/api/health)"; return 0; fi
    sleep 3
  done
  fail "$SERVICE не відповідає — останні рядки журналу:"; remote "sudo journalctl -u $SERVICE -n 40 --no-pager"; return 1
}
port() { [ "$TARGET" = prod ] && echo 8080 || echo 8081; }

step_env() {
  [ -f "$ENV_FILE" ] || { fail "Немає $ENV_FILE (зразок — scripts/aws/api.env.example)"; exit 1; }
  if grep -q 'ВСТАВ' "$ENV_FILE"; then fail "У $ENV_FILE лишилися заглушки:"; grep 'ВСТАВ' "$ENV_FILE" | cut -d= -f1; exit 1; fi
  remote 'sudo mkdir -p /etc/pulsar'
  # macOS's rsync (openrsync) has no --chmod; the mode is set on the server.
  push "$ENV_FILE" "ubuntu@$HOST:$REMOTE_ENV"
  remote "sudo chmod 640 $REMOTE_ENV && (sudo chown root:pulsar $REMOTE_ENV 2>/dev/null || true) && sudo systemctl enable $SERVICE >/dev/null 2>&1 || true"
  ok "змінні → $REMOTE_ENV"
}

step_caddy() {
  push "$ROOT/scripts/aws/Caddyfile" "ubuntu@$HOST:/tmp/pulsar-Caddyfile"
  # `caddy validate` runs as root and opens the access log: a log it creates is root's, and the reload (as caddy) then fails.
  remote 'sudo caddy validate --config /tmp/pulsar-Caddyfile --adapter caddyfile >/dev/null && sudo chown -R caddy:caddy /var/log/caddy && sudo install -m 644 /tmp/pulsar-Caddyfile /etc/caddy/Caddyfile && sudo systemctl reload caddy'
  ok "Caddyfile перевірено й застосовано"
}

step_setup() {
  push "$ROOT/scripts/aws/server-setup.sh" "ubuntu@$HOST:/tmp/pulsar-setup.sh"
  push "$ROOT/scripts/aws/Caddyfile" "ubuntu@$HOST:/tmp/pulsar-Caddyfile"
  push "$ROOT/scripts/aws/cloudwatch-agent.json" "ubuntu@$HOST:/tmp/pulsar-cloudwatch-agent.json"
  step_env
  remote 'sudo bash /tmp/pulsar-setup.sh'
}

step_api() {
  (cd "$APP/api" && mvn -q -DskipTests package)
  push "$APP/api/target/pulsar-api.jar" "ubuntu@$HOST:$JAR_DIR/pulsar-api.jar"
  remote "sudo chown pulsar:pulsar $JAR_DIR/pulsar-api.jar && sudo systemctl restart $SERVICE"
  health
  mark api
}

# What stands on the server came from the working tree, not from a commit: GitHub, which deploys only what
# changed since the commit recorded here, then deploys this part again whole.
mark() { remote "sudo mkdir -p $SRV/.deployed && echo local | sudo tee $SRV/.deployed/$1 >/dev/null"; }

# Both front ends find every address from the site's (publicUrls of @pulsar/platform).
step_site() {
  # Which games have pages is the owner's (/admin/settings/availability, website/build/visibility.ts): asked from
  # this environment's API, which goes out before the site — no answer, no site.
  (cd "$APP" && VITE_SITE_URL="$SITE_URL" SITE_AVAILABILITY=required npm run build:site)
  push --exclude .availability.json "$APP/website/dist/" "ubuntu@$HOST:$SRV/site/"
  mark site
  remote "sudo tee $SRV/.deployed/site-availability.json >/dev/null" < "$APP/website/dist/.availability.json"
  ok "сайт → $SITE_URL"
}

step_game() {
  (cd "$APP" && VITE_SITE_URL="$SITE_URL" VITE_API_URL="$API_URL" npm run build:game)
  push "$APP/game/dist/" "ubuntu@$HOST:$SRV/game/"
  mark game
  ok "гра → $SITE_URL/play, /parents"
}

# ---- git: what went out is committed and pushed ------------------------------------------
# Commit identity (private account) applied per command — never persisted, so the global git config stays
# untouched; the no-reply address keeps the gmail out of the public history. The push goes through the
# repo-local credential helper of pulsar-kids/.git/config (the account yuriiluchyshyn).
GIT_NAME="Yurii Luchyshyn"
GIT_EMAIL="8182389+yuriiluchyshyn@users.noreply.github.com"

AI_PROMPT='You write git commit messages for the Pulsar Kids repository: a learning game for
children. website/ is the public site, game/ the game (React + Vite), api/ the API
(Java, Spring Boot), packages/ what the site and the game share, docs/ the documentation,
scripts/ the deploy and helper scripts.
Standard input holds the --stat and the diff of ONE commit, deployed to %s.

Write its message:
- first line: a conventional prefix (feat, fix, refactor, style, perf, docs, test,
  chore), a colon and a plain summary of the main change as a user or a developer
  would notice it; at most 90 characters, no trailing period;
- an empty line, then 3 to 8 lines starting with "- ", one concrete change each:
  what was done and why, in plain words (file names only where they help); wrap
  at 80 characters, continuation lines indented by two spaces;
- for a fix, say what was wrong before;
- if the diff changes the database schema, adds environment variables, changes
  API endpoints or breaks compatibility, say so in a line of its own; if it
  does not, do not mention it at all.
Write in English. Print only the message: no code fences, no preamble, no
Co-Authored-By line.'

# Without Claude: «chore: deploy …» and, line by line, how many files changed in which folder.
fallback_message() { # name-status listing on stdin
  awk -F'\t' -v env="$WHERE" '
    NF { n = split($NF, p, "/"); d = (n > 2) ? p[1] "/" p[2] : p[1]; c[d]++ }
    END { printf "chore: deploy to %s\n\n", env; for (d in c) printf "- %s: %d file(s)\n", d, c[d] }'
}

# A subshell: it changes the folder and may stop early without touching the rest of the script.
commit_and_push() (
  cd "$ROOT"
  branch="$(git rev-parse --abbrev-ref HEAD)"
  tmp="$(mktemp -d)"; trap 'rm -rf "$tmp"' EXIT
  if [ -n "$(git status --porcelain)" ]; then
    # The message is written from a throwaway copy of the index, so a «no» leaves the real one as it was.
    cp "$(git rev-parse --git-path index)" "$tmp/index"
    staged() { GIT_INDEX_FILE="$tmp/index" git "$@"; }
    staged add -A
    info "Коміт у $branch:"
    staged diff --cached --stat=100 | sed 's/^/    /'
    if [ -n "$MSG" ]; then
      printf '%s\n' "$MSG" > "$tmp/message"
    else
      if [ "$NO_AI" != 1 ] && command -v claude >/dev/null 2>&1; then
        note "Claude пише опис змін…"
        { staged diff --cached --stat=120; echo; staged diff --cached --no-color -- . ':(exclude)**/package-lock.json' ':(exclude)package-lock.json'; } \
          | head -c 150000 > "$tmp/diff" || true
        # shellcheck disable=SC2059
        claude -p --tools "" --no-session-persistence --strict-mcp-config --output-format text \
            "$(printf "$AI_PROMPT" "$WHERE")" < "$tmp/diff" 2>/dev/null \
          | sed -e '/^```/d' | awk 'NF { body = 1 } body' > "$tmp/message" || true
      fi
      [ -s "$tmp/message" ] || staged diff --cached --name-status | fallback_message > "$tmp/message"
    fi
    printf '\n%s\n' "$DEPLOY_LINE" >> "$tmp/message"
    echo ""
    sed 's/^/    /' "$tmp/message"
    git add -A
    git -c user.name="$GIT_NAME" -c user.email="$GIT_EMAIL" commit -q -F "$tmp/message"
    ok "коміт $(git log -1 --format='%h %s')"
  else
    ok "git: нових змін немає"
  fi
  # Pushes whatever is not on GitHub yet; when GitHub has commits this machine lacks, they come first.
  before="$(git ls-remote origin "refs/heads/$branch" | cut -f1)"
  if ! git push -q origin "HEAD:$branch" 2>/dev/null; then
    info "На GitHub є нові коміти — підтягую (rebase) і пушу ще раз…"
    if ! git pull -q --rebase --autostash origin "$branch"; then
      git rebase --abort 2>/dev/null || true
      fail "Конфлікт із GitHub: коміт лишився тут, не запушено. Розв’яжи вручну: cd pulsar-kids && git pull --rebase && git push"
      exit 1
    fi
    git push -q origin "HEAD:$branch" || { fail "git push не вдався (cd pulsar-kids && git push — щоб побачити чому)"; exit 1; }
  fi
  if [ "$before" = "$(git rev-parse HEAD)" ]; then ok "GitHub уже має все"; else git rev-parse HEAD > "$STATE/pushed"; ok "запушено в origin/$branch"; fi
)

# ---- production through GitHub ---------------------------------------------------------------
# Follows the run the push started; when nothing new was pushed, starts one by hand (Run workflow → prod).
REPO=yuriiluchyshyn/wonderkids
follow_github() {
  local sha event start id="" _
  if ! command -v gh >/dev/null 2>&1; then info "Деплой у прод іде на GitHub: https://github.com/$REPO/actions"; return 0; fi
  GH_TOKEN="$(gh auth token --user yuriiluchyshyn 2>/dev/null || true)"; export GH_TOKEN
  sha="$(git -C "$APP" rev-parse HEAD)"
  start="$(date -u -v-2M +%Y-%m-%dT%H:%M:%SZ 2>/dev/null || date -u -d '-2 min' +%Y-%m-%dT%H:%M:%SZ)"
  if [ -s "$STATE/pushed" ]; then
    event=push
  else
    info "Нового коміту немає — запускаю деплой у прод на GitHub (Run workflow)…"
    start="$(date -u +%Y-%m-%dT%H:%M:%SZ)"
    gh workflow run deploy.yml -R "$REPO" --ref main -f environment=prod >/dev/null
    event=workflow_dispatch
  fi
  info "Чекаю на GitHub Actions…"
  for _ in $(seq 1 40); do
    id="$(gh run list -R "$REPO" --workflow deploy.yml --commit "$sha" --event "$event" --limit 5 --json databaseId,createdAt \
          --jq "[.[] | select(.createdAt >= \"$start\")][0].databaseId // empty" 2>/dev/null || true)"
    [ -z "$id" ] || break
    sleep 3
  done
  [ -n "$id" ] || { warn "Не бачу запуску — https://github.com/$REPO/actions"; return 1; }
  note "https://github.com/$REPO/actions/runs/$id   (Ctrl+C — перестати стежити; деплой на GitHub піде далі)"
  # `gh run watch` also fails when GitHub's API stumbles (HTTP 500 on …/jobs) while the run goes on —
  # so a failed watch is only a question: the run's own conclusion is the answer.
  local state tries=0
  while :; do
    gh run watch "$id" -R "$REPO" --exit-status --interval 10 >/dev/null 2>&1 && state="completed success" \
      || state="$(gh run view "$id" -R "$REPO" --json status,conclusion --jq '.status + " " + .conclusion' 2>/dev/null || true)"
    case "$state" in
      "completed success") ok "ПРОДАКШН: GitHub перевірив і задеплоїв — https://pulsarkids.com"; PROD_DONE=1; return 0 ;;
      completed\ *) fail "GitHub: чеки або деплой не пройшли (${state#completed }) — https://github.com/$REPO/actions/runs/$id"; return 1 ;;
    esac
    tries=$((tries + 1))
    if [ "$tries" -ge 6 ]; then
      warn "GitHub API не відповідає — не знаю, чим скінчилось; гляньте самі: https://github.com/$REPO/actions/runs/$id"
      return 1
    fi
    note "GitHub API тимчасово не відповів — стежу далі…"
    sleep 10
  done
}

# ---- Stripe: the sandbox carried over to production -----------------------------------------
# Only scripts/stripe-promote.mjs changes production's Stripe (skill stripe-changes): its dry run prints the plan,
# and it is applied only after the owner's «так» to that very plan — asked even with -y. Runs after the code is
# in production: the products' words may hold placeholders only the new code fills.
step_stripe() {
  section "Stripe → продакшн" "пісочниця → живий Stripe (scripts/stripe-promote.mjs)"
  local out ans rc=0
  out="$(mktemp)"
  (cd "$ROOT" && node scripts/stripe-promote.mjs) >"$out" 2>&1 || rc=$?
  sed 's/^/    /' "$out"
  # 3 — the script refused: another step must come first; the deploy goes on.
  [ "$rc" -ne 3 ] || { rm -f "$out"; warn "Stripe поки не переношу: спершу інший крок (рядок «Next» вище). Stripe не змінено"; return 0; }
  [ "$rc" -eq 0 ] || { rm -f "$out"; fail "Сухий прогін Stripe не вдався (вивід вище) — Stripe не змінено"; exit 1; }
  if grep -q 'nothing to carry over' "$out"; then rm -f "$out"; ok "Stripe у продакшні вже такий, як у пісочниці"; return 0; fi
  rm -f "$out"
  if [ ! -r /dev/tty ]; then
    warn "Немає термінала, щоб спитати «так» — Stripe не змінено. План вище; застосувати: node scripts/stripe-promote.mjs --apply"
    return 0
  fi
  read -r -p "  Перенести саме цей план у продакшн-Stripe? (так / ні): " ans </dev/tty
  case "$ans" in
    так|Так|ТАК|т|Т|y|Y|yes|Yes)
      (cd "$ROOT" && node scripts/stripe-promote.mjs --apply) || { fail "Stripe: перенесення не вдалося (вивід вище)"; exit 1; }
      ok "Stripe: план перенесено в продакшн" ;;
    *) warn "Stripe не змінено (відповідь «${ans:-порожньо}»)" ;;
  esac
}

# ---- checks: nothing red goes out ----------------------------------------------------------
# The same as GitHub runs before production, here before the deploy: npm test when the site or the game goes
# (their builds, in step_site / step_game, are the type-check), mvn test when the API does.
checks() {
  [ -n "$CODE" ] || return 0
  section "Перевірки" "тести, як на GitHub перед продакшном"
  case "$STEPS_CHOSEN" in
    *" site "*|*" game "*)
      [ -d "$APP/node_modules" ] || (cd "$APP" && npm install)
      info "npm test (сайт, гра, спільні пакети)…"
      local log; log="$(mktemp)"
      (cd "$APP" && npm test) >"$log" 2>&1 || { tail -60 "$log"; rm -f "$log"; fail "npm test не пройшов — нічого не задеплоєно"; exit 1; }
      rm -f "$log"; ok "npm test" ;;
  esac
  case "$STEPS_CHOSEN" in
    *" api "*)
      info "mvn test (API, бізнес-специфікації @api, ArchUnit)…"
      (cd "$APP/api" && mvn -q test) || { fail "mvn test не пройшов — нічого не задеплоєно"; exit 1; }
      ok "mvn test" ;;
  esac
}
[ "$SKIP_CHECKS" = 1 ] || checks

# The Gemini notebooks and the documents on Google Drive (docs/architecture/docs-sync.md) — before anything is
# deployed or committed. The notebooks are rebuilt for every commit (git keeps them current); they and docs/,
# .claude/ go to Drive when «Документи» is chosen (only what changed), so the commit carries the changelog's
# «на Диску» mark. Any error stops the whole deploy here: nothing deployed, committed or pushed.
if [ "$COMMIT" != 0 ] || has_step drive; then
  section "Gemini-блокноти" "з docs/ і .claude/ — docs-notebook.mjs"
  node "$ROOT/scripts/docs-notebook.mjs" || { fail "Gemini-блокноти не зібрано (вивід вище) — нічого не задеплоєно й не закомічено"; exit 1; }
fi
if has_step drive; then
  section "Документи → Google Диск" "блокноти, docs/, .claude/ — лише змінене"
  node "$ROOT/scripts/docs-sync.mjs" push || { fail "Документи на Google Диск не надіслано (вивід вище) — нічого не задеплоєно й не закомічено"; exit 1; }
fi

# The infrastructure (docs/architecture/infrastructure.md): for each Terraform environment a plan; only when it
# changes something, exactly that plan is applied — chosen in the menu by the owner, so no second question. Before
# the code goes out (a new piece of infrastructure the code may need). Any error stops the whole deploy.
if has_step infra; then
  section "Інфраструктура" "terraform: prod (AWS), drive (GCP, секрети GitHub)"
  for tf in prod drive; do
    info "terraform plan — $tf"
    plan="${TMPDIR:-/tmp}/pulsar-$tf-$$.tfplan"
    set +e
    "$ROOT/scripts/terraform.sh" "$tf" plan -input=false -detailed-exitcode -out="$plan"
    code=$?
    set -e
    case "$code" in
      0) ok "$tf: без змін" ;;
      2) info "$tf: є зміни — застосовую саме цей план"
         "$ROOT/scripts/terraform.sh" "$tf" apply -input=false "$plan" \
           || { fail "terraform apply ($tf) не вдався (вивід вище)"; rm -f "$plan"; exit 1; }
         ok "$tf: застосовано" ;;
      *) fail "terraform plan ($tf) не вдався (вивід вище)"; rm -f "$plan"; exit 1 ;;
    esac
    rm -f "$plan"
  done
fi

# In the order that makes sense, whatever order they were named in: the API first, so the
# front ends never call an endpoint that is not there yet.
for e in $ENVS_HERE; do
  here=" $(steps_for "$e") "
  [ -n "${here// /}" ] || continue
  use_env "$e"
  section "Деплой у $e" "$SITE_URL —$here"
  for step in setup env caddy api site game logs ssh; do
    case "$here" in *" $step "*) ;; *) continue ;; esac
    case "$step" in
      setup) step_setup ;;
      env)   step_env; remote "sudo systemctl restart $SERVICE"; health ;;
      caddy) step_caddy ;;
      api)   step_api ;;
      site)  step_site ;;
      game)  step_game ;;
      logs)  remote "sudo journalctl -u $SERVICE -n 80 --no-pager" ;;
      ssh)   ssh "${SSH_OPTS[@]}" "ubuntu@$HOST" ;;
    esac
  done
done
if [ "$COMMIT" != 0 ]; then section "Коміт і пуш" "pulsar-kids → GitHub ($BRANCH)"; commit_and_push; fi
if [ "$PROD_BY_GITHUB" != 0 ]; then section "Продакшн через GitHub Actions" "чеки й деплой на GitHub"; follow_github; fi
# Stripe goes only once the code is surely in production: deployed from here, or GitHub's run seen to succeed.
if has_step stripe && [ "$WHERE" != dev ]; then
  if [ -z "$CODE" ] || [ "$PROD_BY_GITHUB" = 0 ] || [ "${PROD_DONE:-0}" = 1 ]; then step_stripe
  else warn "Stripe не чіпаю: не бачу, що код дійшов до продакшну. Коли дійде — ./scripts/deploy.sh prod stripe"; fi
fi
section_end
banner "$C_GRN" "ГОТОВО за $(took $((SECONDS - T0)))" "${DONE_LINES[@]+"${DONE_LINES[@]}"}"
