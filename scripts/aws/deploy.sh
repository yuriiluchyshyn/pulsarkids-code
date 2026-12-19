#!/usr/bin/env bash
#
# Pulsar Kids on AWS — one EC2 server (pulsarkids-1: t4g.small, eu-north-1 Stockholm, Elastic IP) for the API, the site and the game,
# twice: production (pulsarkids.com) and the developer's copy (dev.pulsarkids.com).
# Deploys to the one EC2 server (no Vercel: removed from the project for good on 2026-11-20).
#
# Run it bare — ./scripts/deploy.sh or ./scripts/aws/deploy.sh — and it asks, once, at the start: where to
# (dev / dev + prod / prod) and what (ticks: site, game, API, templates, variables, Caddyfile, logs, ssh); what is ticked
# is the owner's yes to all of it — deploys and carrying data into Stripe, Brevo, Terraform — so it asks nothing more
# (the commit's message Claude writes, or -m). Or name them: ./scripts/aws/deploy.sh both game api -m "feat: …";
# the shortcuts deploy-prod.sh / deploy-dev.sh name the first.
#
#   dev       the working tree built here and copied to dev → commit, push («Deploy: dev»: GitHub only checks;
#             the script does not wait for it — the link to the run is printed)
#   both      the same, then GitHub Actions deploys main to PRODUCTION once its own checks are green
#   prod      commit, push → GitHub Actions deploys main to PRODUCTION once its checks are green
# No tests run here: every check is GitHub's (deploy.yml), on main and development (another branch — at its merge). The site, the game and the API reach
# production only through GitHub, and only from main; the variables, the Caddyfile, logs and ssh are done from here.
# Only without a push (--no-commit, on main) is production deployed from here, and then its tests run here first.
# The script follows GitHub's production run to its end (Ctrl+C stops following only).
# Off the environment's branch (dev ← development, prod and dev + prod ← main) it first asks «Зробити PR?»:
#   prod      «Так» — this branch committed and pushed, a PR into main opened; the owner merges it by hand on GitHub,
#             the script only waits for the merge, then checks main out and deploys from it. «Ні» — nothing deployed.
#             With -y or --no-commit off main production is refused.
#   dev       «Так» — the same into development, but merged by the script once the owner approves the PR (Approve,
#             a comment «ок» / «так» / «approve», or 👍 — GitHub never lets the author approve). «Ні» — dev from
#             the current branch, as before.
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
#   deploy.sh prod drive   # the Gemini notebooks → the owner's Google Drive (on by default in the menu)
#   deploy.sh dev tests    # «Тести+»: the browser scenarios (e2e) and the layout check on 8 devices, and the deploy
#                          # waits for them — dev: here, before anything goes out (scripts/test.sh, with npm test / mvn
#                          # test for what goes); prod: on GitHub, side by side with the usual checks (a «Checks: e2e
#                          # layout» line of the commit, tests.yml). Off by default; with dev + prod, dev goes without them
#   deploy.sh prod infra   # Terraform (infra/: AWS, GitHub secrets, GCP): plan, and apply only what changed (off by default)
#   deploy.sh prod stripe  # Stripe's sandbox → production (scripts/stripe-promote.mjs): the plan, then applied at once;
#                          # runs last, once the code is in production; never with dev (dev uses the sandbox)
#   deploy.sh prod templates  # the letters' templates, pulsar-kids-mail-templates/email-templates/ → Brevo (scripts/brevo-templates.mjs
#                          # builds email-templates/brevo/ and carries over what differs); then every automation whose steps,
#                          # waits, lists or letters' copies differ from the code is saved anew, new ones as drafts
#                          # (scripts/brevo-workflow.mjs --stale --apply); what only Brevo's editor can do is shown in orange
#                          # with what to do; the templates no letter names are deleted (--prune --apply) when the API goes
#                          # too, or production already runs this very API (scripts/version.mjs live);
#                          # once the code is in production, never with dev
# Versions (docs/architecture/versions.md): a production release with a commit raises each part it carries (api, site,
# game; mail with templates, infra with infra) by what changed — major, minor or patch, scripts/version.mjs decides; the
# plan shows it, the commit carries it and is tagged <part>-v<version>; at the end, what production runs is shown.
# drive and infra are not per environment: they run once, after the checks and BEFORE anything is deployed — an error
# in either stops everything (docs/architecture/docs-sync.md, docs/architecture/infrastructure.md).
# Meanwhile the first environment's build (API, game) already runs in the background; it only makes files here.
# The Stripe and Brevo dry runs before the menu, and npm test with mvn test (when both run here), go side by side.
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
# The tests run on GitHub (deploy.yml) after a push to main or development (a merge): production is never deployed past a red
# one, dev — which is the developer's copy — is. Nothing is tested here, unless GitHub cannot (--no-commit to
# production) or --local-checks asks for it: then they all run here first, and a red one deploys, commits and pushes nothing. The commit takes everything changed in the repository pulsar-kids/ — website/, game/, api/, packages/, docs/, scripts/ (one commit, as
# the private GitHub account) and ends with a «Deploy: dev | dev, prod | prod» line GitHub reads.
#   -m, --message <text>   the commit message; without it Claude writes one from the diff (a list of the
#                          changed folders when `claude` is not installed)
#       --no-ai            do not send the diff to Claude: the folder list only
#       --no-commit        deploy only, commit and push nothing
#       --local-checks     all the tests here too, before anything goes out
#       --skip-checks      no tests here at all (the same as unticking «Тести» in the menu)
#       --changed / --full how much the tests here cover (asked in a menu when tests run here): changed — only what the
#                          changed files touch (scripts/test.sh --scope changed: the changed workspaces, the API's tests
#                          of the changed classes, Stripe's sandbox only when paying changed, layout on 2 devices);
#                          full — the whole regression, layout on all 8. Default: full for production with «Тести+»,
#                          changed otherwise. The tests here run through scripts/test.sh: one live line per suite with
#                          its progress (test 12/180, 23/80 pages…), what failed so far and how long is left
#       --from local|github  where the checks and the production deploy run (asked in a menu without it; the last
#                          choice is remembered in .deploy-from). local — everything on this Mac: the tests here, prod
#                          and dev deployed from here, the live checks (tests/smoke/) here, and the commit carries
#                          «[skip ci]» so GitHub starts nothing and spends no minutes. github — as before: the checks
#                          and production on GitHub Actions. --local / --github — the same, shorter
#   -y, --yes              no question after the plan: go at once (otherwise Enter under the plan starts the deploy)
#
set -euo pipefail
# The whole script is one block, read to its end before it starts: editing this file while a deploy runs cannot break it.
{

# ---- how it looks: numbered blocks, colours, one line per outcome --------------------------------------------
# ━━ [2/6] Block — what is being done now · ✓ done · • what happens · ⚠ worth a look · ✗ stopped here.
# Colours, ok/info/warn/fail, banner, the menus: scripts/lib/tty.sh (shared with scripts/test.sh).
source "$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)/lib/tty.sh"
T0=$SECONDS SEC_N=0 SEC_TOTAL=0 SEC_NAME="" SEC_T0=$SECONDS
DONE_LINES=()
section_end() {
  [ -z "$SEC_NAME" ] || DONE_LINES+=("${C_GRN}✓${C_OFF} ${SEC_NAME} ${C_DIM}· $(took $((SECONDS - SEC_T0)))${C_OFF}")
  SEC_NAME=""
}
section() { # title, [what — dim]
  section_end
  SEC_N=$((SEC_N + 1)); SEC_NAME="$1"; SEC_T0=$SECONDS
  local ahead; ahead="$(plan_left)"
  printf '\n%s━━ [%d/%d] %s%s%s%s%s\n' "$C_B$C_CYN" "$SEC_N" "$SEC_TOTAL" "$1" "$C_OFF" "$C_DIM" "${2:+  · $2}$([ "$ahead" -eq 0 ] || echo "  · до кінця ~$(took "$ahead")")" "$C_OFF"
}

# ---- how long is left ------------------------------------------------------------------------------------------
# Every long step has a key; how long it took is kept in .deploy-times (not in git), so the next run tells how long it
# and the whole deploy have to go. PLAN_KEYS — the steps of this run not begun yet.
PLAN_KEYS="" CHILD=""
estimate() { # key → seconds
  local s=""
  [ ! -f "$TIMES" ] || s="$(awk -F'\t' -v k="$1" '$1 == k { v = $2 } END { print v }' "$TIMES")"
  [ -n "$s" ] || case "$1" in
    tests.changed.*) s=120 ;; tests.full.*) s=900 ;; test.api) s=480 ;; test.web) s=60 ;; tests.plus) s=600 ;; notebooks) s=10 ;; drive) s=40 ;; infra.*) s=30 ;;
    build) s=60 ;; keys) s=3 ;; ship.*) s=25 ;; site) s=30 ;; env|caddy) s=10 ;; commit) s=60 ;; github) s=480 ;; *) s=30 ;;
  esac
  echo "$s"
}
remember() { # key, seconds — half the old, half the new: one slow run does not spoil the guess
  local old=""
  [ ! -f "$TIMES" ] || old="$(awk -F'\t' -v k="$1" '$1 == k { v = $2 } END { print v }' "$TIMES")"
  # Three times the usual and more: the Mac slept (a closed lid) or a service hung — not how long it takes.
  [ -z "$old" ] || [ "$1" = github ] || [ "$2" -le $((old * 3 + 30)) ] || return 0
  { [ ! -f "$TIMES" ] || awk -F'\t' -v k="$1" '$1 != k' "$TIMES"; printf '%s\t%s\n' "$1" "$(( ${old:-$2} / 2 + $2 - $2 / 2 ))"; } > "$TIMES.new" && mv "$TIMES.new" "$TIMES"
}
plan_left() { local k n=0; for k in $PLAN_KEYS; do n=$((n + $(estimate "$k"))); done; echo "$n"; }
begin_key() { # key — it is no longer ahead
  local k out="" gone=0
  for k in $PLAN_KEYS; do if [ "$gone" = 0 ] && [ "$k" = "$1" ]; then gone=1; else out="$out $k"; fi; done
  PLAN_KEYS="$out"
}
kill_tree() { local c; for c in $(pgrep -P "$1" 2>/dev/null); do kill_tree "$c"; done; kill "$1" 2>/dev/null || true; }
# Runs a command with its output in a log and one live line: the step, what it is on, how long it and the whole deploy
# have to go. Afterwards the lines of outcome (✓ ⚠); a failure shows the log's end and stops the deploy.
# A step may be started early in the background (bg_start): run_step with its key then only waits for it.
BG_KEY="" BG_PID="" BG_LOG="" BG_T0=0
bg_start() { # key, command…
  BG_KEY="$1"; shift
  BG_LOG="$(mktemp "$STATE/step.XXXXXX")"; BG_T0=$SECONDS
  begin_key "$BG_KEY"
  ( set -e; "$@" ) >"$BG_LOG" 2>&1 </dev/null & BG_PID=$!
}
run_step() { # key, label, what to say when it fails, command…
  local key="$1" label="$2" broken="$3"; shift 3
  local log est t0=$SECONDS rc=0 after now passed left cols text tick=0
  est="$(estimate "$key")"
  begin_key "$key"; after="$(plan_left)"
  if [ -n "$BG_PID" ] && [ "$key" = "$BG_KEY" ]; then
    log="$BG_LOG" t0=$BG_T0 CHILD=$BG_PID; BG_KEY="" BG_PID=""
  else
    log="$(mktemp "$STATE/step.XXXXXX")"
    ( set -e; "$@" ) >"$log" 2>&1 </dev/null & CHILD=$!
  fi
  if [ -t 1 ]; then
    cols="$(stty size </dev/tty 2>/dev/null | cut -d' ' -f2 || true)"; [ "${cols:-0}" -ge 40 ] || cols=100
    while kill -0 "$CHILD" 2>/dev/null; do
      # Where it is now, every second: a script's own «▶ …» line (how far it has got: files, folders, parts) when it
      # prints one; else the test class or the plugin of Maven, the script of npm, the last line said.
      now="$(tail -c 4000 "$log" | LC_ALL=C tr '\r' '\n' | sed $'s/\x1b\\[[0-9;?]*[A-Za-z]//g' > "$log.tail"; { grep '^▶' "$log.tail" || grep -E '\[INFO\] Running |^\[INFO\] --- |^> |^# Subtest|^vite|transforming|✓|•' "$log.tail"; } | tail -1 | sed -e 's/^\[INFO\] //' -e 's/Running com\.pulsarkids\.api\./тест /' -e 's/^--- //' -e 's/^[ >]*//' -e 's/^▶ //' || true)"
      tick=$((tick + 1)); passed=$((SECONDS - t0)); left=$((est - passed)); [ "$left" -ge 1 ] || left=0
      text="⏳ $label · $(took "$passed")"
      if [ "$left" -gt 0 ]; then text="$text · ще ~$(took "$left")"; else text="$text · довше, ніж зазвичай"; fi
      text="$text · увесь деплой ~$(took $((left + after)))${now:+ · $now}"
      printf '\r\033[K  %s' "${text:0:$((cols - 4))}"
      sleep 1
    done
    printf '\r\033[K'
  else
    info "$label (≈ $(took "$est"))"
  fi
  wait "$CHILD" || rc=$?
  CHILD=""
  if [ "$rc" -ne 0 ]; then tail -60 "$log"; fail "$broken"; exit 1; fi
  remember "$key" $((SECONDS - t0))
  grep -E '^ *(.\[[0-9;]*m)*(✓|⚠)' "$log" || true
  ok "$label ${C_DIM}· $(took $((SECONDS - t0)))${C_OFF}"
}

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"   # pulsar-kids/ (the git repository)
WS="$(cd "$ROOT/.." && pwd)"   # WonderKids/: secrets and credentials stay outside the repository
APP="$ROOT"   # the npm workspaces root: website/, game/, pulsar-kids-ui/, pulsar-kids-mail-templates/, packages/; the API is api/
export AWS_CONFIG_FILE="$WS/.aws/config" AWS_SHARED_CREDENTIALS_FILE="$WS/.aws/credentials" AWS_PROFILE=pulsarkids
INSTANCE=pulsarkids-1
TIMES="$ROOT/.deploy-times"
REPO=yuriiluchyshyn/wonderkids
KEY="$WS/.aws/lightsail_ed25519"


# ---- where, and what -----------------------------------------------------------------
# The options may stand anywhere; what is left is the environment and the steps.
TEST_SCOPE="${TEST_SCOPE:-}" FROM="${DEPLOY_FROM:-}" MSG="" NO_AI="${NO_AI:-0}" NO_COMMIT="${NO_COMMIT:-0}" SKIP_CHECKS="${SKIP_CHECKS:-0}" LOCAL_CHECKS="${LOCAL_CHECKS:-0}" ASSUME_YES=0 ARGS=()
while [ $# -gt 0 ]; do
  case "$1" in
    -m|--message) [ $# -ge 2 ] || { printf "✗  Після %s потрібен текст повідомлення.\n" "$1" >&2; exit 1; }; MSG="$2"; shift ;;
    --no-ai)      NO_AI=1 ;;
    --no-commit)  NO_COMMIT=1 ;;
    --skip-checks) SKIP_CHECKS=1 ;;
    --local-checks) LOCAL_CHECKS=1 ;;
    --changed)    TEST_SCOPE=changed ;;
    --full)       TEST_SCOPE=full ;;
    --from)       [ $# -ge 2 ] || { printf "✗  Після --from потрібно local або github.\n" >&2; exit 1; }; FROM="$2"; shift ;;
    --local)      FROM=local ;;
    --github)     FROM=github ;;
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
           "both|dev + prod   — dev, потім ПРОДАКШН, коли чеки зелені" \
           "prod|prod         — ПРОДАКШН (pulsarkids.com), коли чеки зелені"
         WHERE="$PICKED" ;;
  *) usage; exit 1 ;;
esac
# Where the checks and production run: this Mac or GitHub Actions (minutes of the GitHub plan). Remembered.
FROM_FILE="$ROOT/.deploy-from"
if [ -z "$FROM" ]; then
  last="$(cat "$FROM_FILE" 2>/dev/null || echo local)"
  local_item="local|Звідси       — тести тут, деплой звідси, GitHub нічого не запускає (хвилини GitHub не витрачаються)"
  github_item="github|Через GitHub — тести й продакшн на GitHub Actions (витрачає хвилини GitHub)"
  if [ "$ASSUME_YES" = 1 ] || ! { : </dev/tty; } 2>/dev/null; then FROM="$last"
  elif [ "$last" = github ]; then radio_menu "Звідки деплоїмо?" "$github_item" "$local_item"; FROM="$PICKED"
  else radio_menu "Звідки деплоїмо?" "$local_item" "$github_item"; FROM="$PICKED"; fi
fi
case "$FROM" in local|github) echo "$FROM" > "$FROM_FILE" ;; *) printf "✗  --from: local або github, а не «%s»\n" "$FROM" >&2; exit 1 ;; esac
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
# Both dry runs (Stripe's and Brevo's) are started side by side by dry_runs; these read what they printed.
STRIPE_PENDING=""
DRY_DIR=""
# Shown live on the terminal: what each check compares, how long it has been at it, and then what it found.
dry_runs() { # → $DRY_DIR/{stripe,brevo} and their exit codes in *.rc; CH_STRIPE, CH_TEMPLATES
  DRY_DIR="$(mktemp -d)"
  local t0=$SECONDS first=1 st_done="" br_done="" st_line br_line git_line n
  ( rc=0; cd "$ROOT" && node scripts/stripe-promote.mjs >"$DRY_DIR/stripe" 2>/dev/null || rc=$?; echo "$rc" >"$DRY_DIR/stripe.tmp"; mv "$DRY_DIR/stripe.tmp" "$DRY_DIR/stripe.rc" ) &
  ( rc=0; cd "$ROOT" && node scripts/brevo-templates.mjs >"$DRY_DIR/brevo" 2>/dev/null || rc=$?; echo "$rc" >"$DRY_DIR/brevo.tmp"; mv "$DRY_DIR/brevo.tmp" "$DRY_DIR/brevo.rc" ) &
  # Git is local and instant: the files that differ from what GitHub had at the last fetch.
  n="$(changed_files .)"
  if [ "$n" -gt 0 ]; then git_line="${C_GRN}✓${C_OFF} Git     — файли, що відрізняються від origin/$BRANCH (GitHub на час останнього fetch) ${C_YEL}· $(files_word "$n")${C_OFF}"
  else git_line="${C_GRN}✓${C_OFF} Git     — файли, що відрізняються від origin/$BRANCH (GitHub на час останнього fetch) ${C_DIM}· без змін${C_OFF}"; fi
  tput civis 2>/dev/null >/dev/tty || true
  while :; do
    if [ -z "$st_done" ] && [ -f "$DRY_DIR/stripe.rc" ]; then stripe_changes; st_done=$((SECONDS - t0)); fi
    if [ -z "$br_done" ] && [ -f "$DRY_DIR/brevo.rc" ]; then
      templates_changes; br_done=$((SECONDS - t0))
      n="$(grep -cE '^. [a-z0-9-]+$' "$DRY_DIR/brevo" || true)"; [ "$n" -gt 0 ] && BR_COUNT="$n " || BR_COUNT=""
    fi
    st_line="Stripe  — пісочниця ↔ продакшн: продукти, ціни, купони, промокоди, портал клієнта"
    if [ -n "$st_done" ]; then st_line="${C_GRN}✓${C_OFF} $st_line $CH_STRIPE ${C_DIM}· $(took "$st_done")${C_OFF}"
    else st_line="⏳ $st_line ${C_DIM}· $(took $((SECONDS - t0)))${C_OFF}"; fi
    br_line="Brevo   — ${BR_COUNT:-}шаблонів листів email-templates (uk, en, pl) ↔ Brevo"
    if [ -n "$br_done" ]; then br_line="${C_GRN}✓${C_OFF} $br_line $CH_TEMPLATES ${C_DIM}· $(took "$br_done")${C_OFF}"
    else br_line="⏳ $br_line ${C_DIM}· $(took $((SECONDS - t0)))${C_OFF}"; fi
    [ "$first" = 1 ] || printf '\033[3A' >/dev/tty
    printf '\r\033[K  %s\n\r\033[K  %s\n\r\033[K  %s\n' "$git_line" "$st_line" "$br_line" >/dev/tty
    first=0
    { [ -n "$st_done" ] && [ -n "$br_done" ]; } && break
    sleep 0.5
  done
  tput cnorm 2>/dev/null >/dev/tty || true
  wait
}
# Sets STRIPE_PENDING and CH_STRIPE in this shell (not through $(…): a subshell would lose STRIPE_PENDING, and with it
# the menu's tick on «Stripe»).
stripe_changes() {
  local out rc
  out="$(cat "$DRY_DIR/stripe")"; rc="$(cat "$DRY_DIR/stripe.rc")"
  # 3 — the script refused: another step must come first.
  [ "$rc" -ne 3 ] || { STRIPE_PENDING=0; CH_STRIPE="${C_YEL}· зачекає: $(printf '%s' "$out" | sed -n 's/^Next: \(.*[^ ]\)   (.*/спершу \1/p')${C_OFF}"; return 0; }
  [ "$rc" -eq 0 ] || { STRIPE_PENDING=""; CH_STRIPE="${C_RED}· не вдалося перевірити${C_OFF}"; return 0; }
  if printf '%s' "$out" | grep -q 'nothing to carry over'; then STRIPE_PENDING=0; CH_STRIPE="${C_DIM}· без змін${C_OFF}"; return 0; fi
  STRIPE_PENDING="$(printf '%s' "$out" | sed -n 's/.*carry over (\([0-9]*\)):.*/\1/p' | head -1)"
  CH_STRIPE="${C_YEL}· змін: ${STRIPE_PENDING:-?}${C_OFF}"
}

# The letters' templates: how many differ from Brevo's — a dry run of brevo-templates.mjs (it changes nothing).
TEMPLATES_PENDING=""
templates_changes() { # sets TEMPLATES_PENDING and CH_TEMPLATES
  local out rc
  out="$(cat "$DRY_DIR/brevo")"; rc="$(cat "$DRY_DIR/brevo.rc")"
  [ "$rc" -ne 3 ] || { CH_TEMPLATES="${C_YEL}· немає ключа: .secrets/brevo.env${C_OFF}"; return 0; }
  # A failed run ends with «error: <why and what to do>» (brevo-templates.mjs failure()).
  [ "$rc" -eq 0 ] || { CH_TEMPLATES="${C_RED}· $(printf '%s\n' "$out" | sed -n 's/^error: //p' | tail -1)${C_OFF}"; [ "$CH_TEMPLATES" != "${C_RED}· ${C_OFF}" ] || CH_TEMPLATES="${C_RED}· не вдалося перевірити${C_OFF}"; return 0; }
  TEMPLATES_PENDING="$(printf '%s\n' "$out" | sed -n 's/^changes: \([0-9]*\)$/\1/p')"
  if [ "${TEMPLATES_PENDING:-0}" = 0 ]; then CH_TEMPLATES="${C_DIM}· без змін${C_OFF}"; else CH_TEMPLATES="${C_YEL}· змін: ${TEMPLATES_PENDING}${C_OFF}"; fi
}

MENU_SHOWN=0
if [ -z "$STEPS_CHOSEN" ]; then
  MENU_SHOWN=1
  printf '\n%sПеревіряю, що змінилось і що чекає перенесення:%s\n' "$C_B" "$C_OFF" >/dev/tty
  dry_runs
  rm -rf "$DRY_DIR"
  DEFAULTS="site game api checks smoke drive"
  # Stripe is ticked when something waits there and production is deployed; the plan is printed and applied.
  [ "$WHERE" = dev ] || [ "${STRIPE_PENDING:-0}" = 0 ] || DEFAULTS="$DEFAULTS stripe"
  [ "$WHERE" = dev ] || [ "${TEMPLATES_PENDING:-0}" = 0 ] || DEFAULTS="$DEFAULTS templates"
  TEMPLATES_ITEM="templates|Шаблони листів — pulsar-kids-mail-templates/email-templates → Brevo (що змінилось і перенесення; після коду)  $CH_TEMPLATES"
  [ "$WHERE" != dev ] || TEMPLATES_ITEM="templates|Шаблони листів — лише з prod: у Brevo вони одні на prod і dev  $CH_TEMPLATES"
  STRIPE_ITEM="stripe|Stripe       — пісочниця → продакшн-Stripe (план і перенесення; після коду)  $CH_STRIPE"
  [ "$WHERE" != dev ] || STRIPE_ITEM="stripe|Stripe       — лише з prod: dev працює з пісочницею  $CH_STRIPE"
  checkbox_menu "Що деплоїмо?" "$DEFAULTS" \
    "site|Сайт        — website → pulsarkids.com  $(changes_of website packages pulsar-kids-ui)" \
    "game|Гра         — game → pulsarkids.com/play, /parents  $(changes_of game packages pulsar-kids-ui pulsar-kids-mail-templates)" \
    "api|API         — api → api.  $(changes_of api)" \
    "checks|Тести        — npm test / mvn test того, що йде, тут перед деплоєм; далі — лише зміни чи повний регрес (зняти — без тестів)" \
    "tests|Тести+       — браузерні сценарії й розкладка на 8 пристроях; деплой чекає на них ($([ "$WHERE" = dev ] && echo "тут, ~10 хв" || echo "на GitHub, паралельно"))" \
    "smoke|Живі перевірки — після деплою на GitHub: API і WEB паралельно, тестова родина (tests/smoke/)" \
    "drive|Документи    — Gemini-блокноти → Google Диск  $(changes_of docs .claude)" \
    "infra|Інфраструктура — Terraform: AWS, секрети GitHub, GCP (plan; apply, лише якщо є зміни)  $(changes_of infra)" \
    "$STRIPE_ITEM" \
    "$TEMPLATES_ITEM" \
    "env|Змінні       — .secrets/aws/api[.dev].env → сервер, перезапуск API" \
    "caddy|Caddyfile    — домени, редіректи (спільний для prod і dev)  $(changes_of scripts/aws/Caddyfile)" \
    "logs|Логи API     — останні 80 рядків" \
    "ssh|SSH          — термінал на сервері"
  STEPS_CHOSEN="$PICKED"
fi
STEPS_CHOSEN=" ${STEPS_CHOSEN//all/api site game} "
CODE=""; for p in api site game; do case "$STEPS_CHOSEN" in *" $p "*) CODE="$CODE $p" ;; esac; done; CODE="${CODE# }"
has_step() { case "$STEPS_CHOSEN" in *" $1 "*) return 0 ;; esac; return 1; }
# «Тести» unticked in the menu: no tests here at all, the same as --skip-checks.
[ "$MENU_SHOWN" = 1 ] && ! has_step checks && SKIP_CHECKS=1
# The live checks after GitHub's deploy (deploy.yml «smoke») go unless unticked in the menu: then «Skip: smoke».
SKIP_LINE=""; [ "$MENU_SHOWN" = 1 ] && ! has_step smoke && SKIP_LINE="Skip: smoke"
# Deployed from here: the push must start nothing on GitHub (GitHub skips a push whose head commit says so).
[ "$FROM" != local ] || SKIP_LINE="${SKIP_LINE:+$SKIP_LINE
}[skip ci]"
SMOKE_HERE=0; [ "$FROM" = local ] && [ -n "$CODE" ] && { [ "$MENU_SHOWN" = 0 ] || has_step smoke; } && SMOKE_HERE=1
# Terraform's state travels in git (encrypted, infra/state/): an infrastructure run is committed like code.
COMMIT=0; { [ -n "$CODE" ] || has_step infra; } && [ "$NO_COMMIT" != 1 ] && COMMIT=1

# dev is deployed from development, production only from main. From another branch: a pull request first
# (pull_request_flow) — into main merged by the owner by hand, into development by the script after the owner's
# approval; then that branch is checked out and the deploy goes on from it. See the header.
case "$WHERE" in dev) TARGET_BRANCH=development ;; *) TARGET_BRANCH=main ;; esac
PR_FROM=""
if { [ "$COMMIT" = 1 ] || [ -n "$CODE" ]; } && [ "$BRANCH" != "$TARGET_BRANCH" ]; then
  if [ "$COMMIT" = 1 ] && [ "$ASSUME_YES" != 1 ] && command -v gh >/dev/null 2>&1 && { : </dev/tty; } 2>/dev/null; then
    if [ "$TARGET_BRANCH" = main ]; then
      radio_menu "Ти на гілці $BRANCH, а продакшн деплоїться лише з main. Зробити PR у main?" \
        "pr|Так — PR $BRANCH → main: мерджиш його сам на GitHub, після мерджу деплою з main" \
        "no|Ні  — скасувати деплой"
      [ "$PICKED" = pr ] || { echo "Гаразд, продакшн лише з main — нічого не чіпаю." >/dev/tty; exit 0; }
    else
      radio_menu "Ти на гілці $BRANCH, а dev деплоїться з development. Зробити PR у development?" \
        "pr|Так — PR $BRANCH → development: чекаю на твій апрув на GitHub, мерджу й тоді деплою з development" \
        "here|Ні  — деплоїти з $BRANCH, як є"
    fi
    if [ "$PICKED" = pr ]; then PR_FROM="$BRANCH"; BRANCH="$TARGET_BRANCH"; fi
  elif [ "$TARGET_BRANCH" = main ]; then
    fail "Продакшн деплоїться лише з main, а ти на гілці $BRANCH. Запусти без -y/--no-commit (запропоную PR) або перейди на main"
    exit 1
  fi
fi

# Production gets the code from GitHub, which deploys the pushed branch (deploy.yml: main always; another branch
# when its head commit's «Deploy:» line names prod). Only without a push is it deployed from here.
PROD_BY_GITHUB=0
[ "$FROM" = github ] && [ "$WHERE" != dev ] && [ -n "$CODE" ] && [ "$COMMIT" = 1 ] && PROD_BY_GITHUB=1
# The tests are GitHub's: a push to main or development runs them (deploy.yml). Here only when GitHub cannot — no push
# while production is deployed from here — or when --local-checks asks; --skip-checks drops even those.
TESTS_ON_GITHUB=0; [ "$FROM" = github ] && [ -n "$CODE" ] && [ "$COMMIT" = 1 ] && TESTS_ON_GITHUB=1
TESTS_HERE=0
if [ -n "$CODE" ] && [ "$SKIP_CHECKS" != 1 ]; then
  if [ "$LOCAL_CHECKS" = 1 ] || [ "$FROM" = local ]; then TESTS_HERE=1
  elif [ "$TESTS_ON_GITHUB" = 0 ] && [ "$WHERE" != dev ]; then TESTS_HERE=1; fi
fi
# «Тести+» (scripts/test.sh, tests.yml): e2e and layout on top of the usual checks; the deploy waits for them.
# Production through GitHub — there, as a «Checks:» line of the commit; dev (and production without a push) — here first.
PLUS_SUITES="e2e layout" TESTS_PLUS_HERE=0 TESTS_PLUS_GITHUB=0 CHECKS_LINE=""
if has_step tests; then
  if [ -z "$CODE" ]; then warn "Тести+ — лише разом із сайтом, грою чи API: пропускаю"
  else
    [ "$PROD_BY_GITHUB" = 0 ] || { TESTS_PLUS_GITHUB=1; CHECKS_LINE="Checks: $PLUS_SUITES"; }
    { [ "$WHERE" = dev ] || [ "$PROD_BY_GITHUB" = 0 ]; } && TESTS_PLUS_HERE=1
  fi
fi
in_code() { case " $CODE " in *" $1 "*) return 0 ;; esac; return 1; }
# What scripts/test.sh runs here, in one go, side by side: the usual tests of what goes (unit — the site, the game,
# the packages; api — mvn test) and «Тести+» (e2e, layout; with only «Тести+» the usual ones come too).
HERE_SUITES=""
if [ "$TESTS_HERE" = 1 ] || [ "$TESTS_PLUS_HERE" = 1 ]; then
  { in_code site || in_code game; } && HERE_SUITES="unit"
  ! in_code api || HERE_SUITES="$HERE_SUITES api"
  [ "$TESTS_PLUS_HERE" = 0 ] || HERE_SUITES="$HERE_SUITES $PLUS_SUITES"
  HERE_SUITES="${HERE_SUITES# }"
fi
# How much: only what the changes touch, or the whole regression. Asked once, with the rest, before the plan.
if [ -n "$HERE_SUITES" ] && [ -z "$TEST_SCOPE" ]; then
  if [ "$WHERE" != dev ] && [ "$TESTS_PLUS_HERE" = 1 ]; then scope_default=full; else scope_default=changed; fi
  scope_changed="changed|Лише зміни    — тести того, чого торкнулись змінені файли; Stripe лише коли мінялась оплата; розкладка на 2 пристроях"
  scope_full="full|Повний регрес — усі тести; розкладка на 8 пристроях (довго)"
  if [ "$ASSUME_YES" = 1 ] || ! { : </dev/tty; } 2>/dev/null; then TEST_SCOPE="$scope_default"
  elif [ "$scope_default" = full ]; then radio_menu "Тести тут ($HERE_SUITES) — скільки?" "$scope_full" "$scope_changed"; TEST_SCOPE="$PICKED"
  else radio_menu "Тести тут ($HERE_SUITES) — скільки?" "$scope_changed" "$scope_full"; TEST_SCOPE="$PICKED"; fi
fi
case "${TEST_SCOPE:-changed}" in changed|full) ;; *) fail "Обсяг тестів: changed або full, а не «$TEST_SCOPE»"; exit 1 ;; esac
TESTS_KEY="tests.${TEST_SCOPE:-changed}.${HERE_SUITES// /-}"
SCOPE_WORDS="лише зміни"; [ "$TEST_SCOPE" != full ] || SCOPE_WORDS="повний регрес"
case "$WHERE" in dev) ENVS_HERE=dev ;; both) ENVS_HERE="dev prod" ;; prod) ENVS_HERE=prod ;; esac
steps_for() { # env → the steps this machine runs there
  local s="$STEPS_CHOSEN"
  # Not per environment: run once, before the rest (below).
  s="${s// drive / }"; s="${s// infra / }"; s="${s// stripe / }"; s="${s// templates / }"; s="${s// tests / }"; s="${s// checks / }"
  if [ "$1" = prod ] && [ "$PROD_BY_GITHUB" = 1 ]; then s="${s// api / }"; s="${s// site / }"; s="${s// game / }"; fi
  # One Caddyfile serves both: once is enough.
  if [ "$1" = prod ] && [ "$WHERE" = both ]; then s="${s// caddy / }"; fi
  echo "$s"
}

# Before anything is deployed the keys are copied, encrypted, to this Mac (scripts/secrets-backup.sh); looking at logs
# or the server changes nothing and needs no copy.
KEYS_COPY=0
for s in $STEPS_CHOSEN; do case "$s" in logs|ssh|checks|tests|smoke) ;; *) KEYS_COPY=1 ;; esac; done
if [ "$KEYS_COPY" = 1 ] && ! "$ROOT/scripts/secrets-backup.sh" --has-pass; then
  # Only the first time, and before the last Enter: after it nothing more is asked.
  { : </dev/tty; } 2>/dev/null || { fail "Немає пароля копії ключів. Один раз: scripts/secrets-backup.sh --set-pass"; exit 1; }
  "$ROOT/scripts/secrets-backup.sh" --set-pass
fi

# The plan, block by block, in the order it will run — and how many blocks there are, for the [n/N] counter.
PLAN_LINES=()
plan_add() { PLAN_LINES+=("$1"); SEC_TOTAL=$((SEC_TOTAL + 1)); }
plan_key() { PLAN_KEYS="$PLAN_KEYS $*"; }
[ "$KEYS_COPY" = 0 ] || { plan_add "Копія ключів: .secrets → ~/PulsarKidsKeys, зашифровано"; plan_key keys; }
# The versions (scripts/version.mjs, docs/architecture/versions.md): every part that goes to production with a commit
# is raised by what changed in it since its last release — major, minor or patch, the script decides. A deploy to dev
# only raises nothing: the next production release counts those changes too.
VERSION_PARTS=""
if [ "$COMMIT" = 1 ] && [ "$WHERE" != dev ]; then
  VERSION_PARTS="$CODE"
  ! has_step templates || VERSION_PARTS="$VERSION_PARTS mail"
  ! has_step infra || VERSION_PARTS="$VERSION_PARTS infra"
fi
VERSION_PLAN="" VERSION_SUMMARY=""
if [ -n "${VERSION_PARTS// /}" ]; then
  VERSION_PLAN="$(cd "$ROOT" && node scripts/version.mjs plan --parts "$VERSION_PARTS" --base "origin/$BRANCH" ${MSG:+--message "$MSG"})" \
    || { fail "Версії не визначено (scripts/version.mjs plan)"; exit 1; }
  VERSION_SUMMARY="$(printf '%s\n' "$VERSION_PLAN" | awk -F'\t' '$3 != "=" { printf "%s%s %s → %s (%s)", (n++ ? ", " : ""), $1, $2, $3, $4 } END { if (!n) printf "без змін" }')"
  plan_add "Версії: $VERSION_SUMMARY"; plan_key versions
fi
if [ -n "$HERE_SUITES" ]; then
  plan_add "Тести тут ($SCOPE_WORDS): $HERE_SUITES — паралельно, з прогресом кожного; червоне зупиняє деплой"
  plan_key "$TESTS_KEY"
fi
if [ "$SKIP_CHECKS" = 1 ] && [ -n "$CODE" ] && [ "$TESTS_ON_GITHUB" = 0 ]; then note "Тести вимкнено — деплой без жодних тестів"; fi
if [ "$COMMIT" != 0 ] || has_step drive; then plan_add "Gemini-блокноти: перезібрати з docs/ і .claude/"; plan_key notebooks; fi
! has_step drive || { plan_add "Gemini-блокноти → Google Диск (лише змінені частини)"; plan_key drive; }
! has_step infra || { plan_add "Інфраструктура: terraform plan (prod, drive), apply — лише якщо є зміни"; plan_key infra.prod infra.drive; }
if [ -n "$PR_FROM" ] && [ "$BRANCH" = main ]; then plan_add "PR $PR_FROM → main: коміт і пуш $PR_FROM, чекаю, поки ти змерджиш PR на GitHub, перехід на main"; plan_key pr
elif [ -n "$PR_FROM" ]; then plan_add "PR $PR_FROM → $BRANCH: коміт і пуш $PR_FROM, чекаю на твій апрув на GitHub, мердж, перехід на $BRANCH"; plan_key pr; fi
for e in $ENVS_HERE; do
  s="$(steps_for "$e")"
  [ -n "${s// /}" ] || continue
  plan_add "Деплой у $e звідси:$s"
  case "$s" in *" api "*|*" game "*) plan_key build ;; esac
  case "$s" in *" api "*) plan_key ship.api ;; esac
  case "$s" in *" site "*) plan_key site ;; esac
  case "$s" in *" game "*) plan_key ship.game ;; esac
  case "$s" in *" env "*) plan_key env ;; esac
  case "$s" in *" caddy "*) plan_key caddy ;; esac
done
if [ "$COMMIT" = 1 ] && [ -n "$PR_FROM" ]; then plan_add "Пуш у $BRANCH: перевірка, що все вже там (після мерджу PR)"; plan_key commit
elif [ "$COMMIT" = 1 ]; then plan_add "Коміт усього в pulsar-kids/ і пуш у $BRANCH"; plan_key commit; fi
[ "$SMOKE_HERE" = 0 ] || plan_add "Живі перевірки тут (tests/smoke/, API і WEB паралельно): $ENVS_HERE"
[ "$PROD_BY_GITHUB" = 0 ] || { plan_add "ПРОДАКШН через GitHub Actions: $CODE — після пушу, коли чеки зелені$([ "$TESTS_PLUS_GITHUB" = 0 ] || echo " (і Тести+: $PLUS_SUITES)")"; plan_key github; }
if [ "$TESTS_PLUS_GITHUB" = 1 ] && [ "$WHERE" = both ]; then note "Тести+ чекає продакшн на GitHub; dev іде звідси без них"; fi
if has_step stripe; then
  if [ "$WHERE" = dev ]; then warn "Stripe → продакшн лише з prod (dev працює з пісочницею) — пропускаю"
  else plan_add "Stripe → продакшн: план зі stripe-promote.mjs і одразу перенесення"; fi
fi
if has_step templates; then
  if [ "$WHERE" = dev ]; then warn "Шаблони листів → Brevo лише з prod (вони одні на prod і dev) — пропускаю"
  else plan_add "Шаблони листів → Brevo: перенесення змінених, оновлення сценаріїв, що їх шлють, видалення непотрібних (з API)"; fi
fi
plan_show=(); i=0; for l in ${PLAN_LINES[@]+"${PLAN_LINES[@]}"}; do i=$((i + 1)); plan_show+=("${C_DIM}$i.${C_OFF} $l"); done
banner "$C_CYN" "План: $WHERE · разом ~$(took "$(plan_left)")" ${plan_show[@]+"${plan_show[@]}"}
if [ "$WHERE" != dev ] && [ -n "$CODE" ] && [ "$PROD_BY_GITHUB" = 0 ]; then
  if [ "$FROM" = local ]; then note "Деплой звідси: тести тут, коміт з «[skip ci]» — GitHub нічого не запускає"
  else warn "ПРОДАКШН звідси, з робочої теки (--no-commit)"; fi
fi
# The owner's one yes: Enter under the plan. After it nothing more is asked — every step below runs on its own.
if [ "$ASSUME_YES" != 1 ] && { : </dev/tty; } 2>/dev/null; then
  printf '\n  %sEnter — почати деплой за цим планом (далі нічого не питаю), q — вийти%s\n' "$C_B" "$C_OFF" >/dev/tty
  while true; do
    menu_keys
    case "$MENU_KEY" in enter) break ;; quit) menu_quit ;; esac
  done
fi

# From here on the Mac must stay awake: a nap mid-test once made a 3-minute test «take» 40 (no idle sleep while this
# runs; a closed lid on battery still sleeps).
command -v caffeinate >/dev/null 2>&1 && { caffeinate -i -w $$ & } 2>/dev/null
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
  [ -z "$CHILD" ] || kill_tree "$CHILD"
  [ -z "$BG_PID" ] || kill_tree "$BG_PID"
  [ -z "${HOST:-}" ] || ssh -o ControlPath="$STATE/ssh" -O exit "ubuntu@$HOST" >/dev/null 2>&1 || true
  rm -rf "$STATE"
  if [ "$code" -ne 0 ] && [ "$SEC_N" -gt 0 ]; then
    banner "$C_RED" "ДЕПЛОЙ ЗУПИНЕНО на кроці [$SEC_N/$SEC_TOTAL] ${SEC_NAME:-}" \
      "Причина — у виводі вище (рядок з ✗)." \
      "Що вже зроблено:" "${DONE_LINES[@]+"${DONE_LINES[@]}"}" \
      "${C_DIM}Минуло $(took $((SECONDS - T0)))${C_OFF}"
  fi
}
trap on_exit EXIT
trap 'printf "\n"; exit 130' INT TERM

# The server is the EC2 instance tagged Name=pulsarkids-1 (Lightsail is closed to this account).
HOST="$(aws ec2 describe-instances --filters "Name=tag:Name,Values=$INSTANCE" "Name=instance-state-name,Values=running" --query 'Reservations[0].Instances[0].PublicIpAddress' --output text)"
[ -n "$HOST" ] && [ "$HOST" != None ] || { fail "Сервер $INSTANCE не запущений"; exit 1; }
SSH_OPTS=(-i "$KEY" -o StrictHostKeyChecking=accept-new -o UserKnownHostsFile="$WS/.aws/known_hosts" -o ConnectTimeout=15
  # One connection for the whole deploy: every ssh and rsync after the first starts at once.
  -o ControlMaster=auto -o ControlPath="$STATE/ssh" -o ControlPersist=120)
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

step_env_restart() { step_env; remote "sudo systemctl restart $SERVICE"; health; }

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

build_api()  { (cd "$APP/api" && mvn -B -Dmaven.test.skip=true package); }
build_game() { (cd "$APP" && VITE_SITE_URL="$SITE_URL" VITE_API_URL="$API_URL" npm run build:game); }
# The API and the game have nothing to do with each other: built side by side. (The site waits: it asks the new API.)
build_side_by_side() {
  local one two rc=0
  build_api & one=$!
  build_game & two=$!
  wait "$one" || { echo "✗ збірка API"; rc=1; }
  wait "$two" || { echo "✗ збірка гри"; rc=1; }
  return "$rc"
}

step_api() {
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
  # A game built without VITE_API_URL (e.g. a plain `npm run build`) calls /api on the site's domain, where Caddy
  # has no API: the cabinet then shows only «Упс!». Never ship such a build.
  grep -qF "$API_URL" "$APP"/game/dist/assets/index-*.js \
    || { echo "✗ game/dist зібрано не для $API_URL — збери гру заново (build_game)"; return 1; }
  # A failed or skipped build leaves the previous game/dist in place: never ship a build older than the code.
  local newer
  # Source only: game/public holds files the build itself rewrites (the web manifests).
  newer="$(find "$APP/game/src" "$APP/game/index.html" "$APP"/packages/*/src "$APP/pulsar-kids-ui/src" \
    -type f -newer "$APP/game/dist/index.html" -print 2>/dev/null | head -3)"
  [ -z "$newer" ] || { printf '✗ game/dist старіший за код (напр. %s) — гру не зібрано, збери заново (build_game)\n' "${newer//$'\n'/, }"; return 1; }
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

# A file renamed only in letter case (engagement-… → ENGAGEMENT-…) is no change to macOS's disk, so `git add -A`
# keeps the old name and Linux CI then misses the file. Every tracked path whose name on disk differs only in
# case is renamed in the index here, before anything is committed.
fix_case_renames() {
  git ls-files -z | python3 -c '
import os, sys
for p in sys.stdin.buffer.read().decode().split("\0"):
    if not p: continue
    d, b = os.path.split(p)
    try: names = os.listdir(d or ".")
    except OSError: continue
    if b in names: continue
    same = [n for n in names if n.lower() == b.lower()]
    if len(same) == 1: sys.stdout.write(p + "\t" + os.path.join(d, same[0]) + "\0")
' | while IFS=$'\t' read -r -d '' old new; do
    git mv -f "$old" "$new" && note "регістр імені: $old → $new"
  done
}

# A subshell: it changes the folder and may stop early without touching the rest of the script.
commit_and_push() (
  cd "$ROOT"
  branch="$(git rev-parse --abbrev-ref HEAD)"
  tmp="$(mktemp -d)"; trap 'rm -rf "$tmp"' EXIT
  fix_case_renames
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
        if claude -p --tools "" --no-session-persistence --strict-mcp-config --output-format text \
            "$(printf "$AI_PROMPT" "$WHERE")" < "$tmp/diff" > "$tmp/answer" 2>/dev/null; then
          sed -e '/^```/d' "$tmp/answer" | awk 'NF { body = 1 } body' > "$tmp/message"
        fi
        # Claude out of its limit (or failing) answers with a notice, not a message: «You've hit your 5-hour
        # limit…» once became a commit's subject. Only a conventional first line is taken.
        head -1 "$tmp/message" 2>/dev/null | grep -qE '^(feat|fix|refactor|style|perf|docs|test|chore)(\([^)]*\))?!?: ' \
          || : > "$tmp/message"
      fi
      [ -s "$tmp/message" ] || staged diff --cached --name-status | fallback_message > "$tmp/message"
    fi
    if [ -n "$VERSION_PLAN" ]; then
      versions="$(printf '%s\n' "$VERSION_PLAN" | awk -F'\t' '$3 != "=" { printf "%s%s %s", (n++ ? ", " : ""), $1, $3 }')"
      [ -z "$versions" ] || printf '\nVersions: %s\n' "$versions" >> "$tmp/message"
    fi
    printf '\n%s\n' "$DEPLOY_LINE" >> "$tmp/message"
    [ -z "$CHECKS_LINE" ] || [ "$DEPLOY_LINE" = "Deploy: checks only" ] || printf '%s\n' "$CHECKS_LINE" >> "$tmp/message"
    [ -z "$SKIP_LINE" ] || printf '%s\n' "$SKIP_LINE" >> "$tmp/message"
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
  # Each raised part's release is tagged <part>-v<version> on this commit: the next release counts changes from it.
  if [ -n "$VERSION_PLAN" ]; then
    tags="$(node scripts/version.mjs tag --parts "$VERSION_PARTS")" || { fail "Теги версій не створено (scripts/version.mjs tag)"; exit 1; }
    if [ -n "$tags" ]; then
      # shellcheck disable=SC2086
      git push -q origin $tags || { fail "Теги версій не запушено: $(echo $tags)"; exit 1; }
      ok "теги версій: $(echo $tags)"
    fi
  fi
)

# ---- the live checks, from here ------------------------------------------------------------
# What GitHub's «smoke» job does (deploy.yml), on this Mac: per environment, API and WEB side by side, with the test
# family's 30-minute tokens (scripts/aws/smoke-account.sh). A red one says what went out broken; nothing is rolled back.
step_smoke() {
  local e tokens rc=0 api web
  for e in $ENVS_HERE; do
    tokens="$(DEPLOY_HOST="$HOST" bash "$ROOT/scripts/aws/smoke-account.sh" token "$e" 2>&1)" \
      || { warn "Живі перевірки $e: токенів тестової родини немає ($tokens) — лише без входу"; tokens=""; }
    api="$(mktemp)" web="$(mktemp)"
    ( cd "$ROOT" && env $(printf '%s\n' "$tokens" | grep '^SMOKE_') SMOKE_ENV="$e" \
        node --test --test-reporter=dot tests/smoke/api.smoke.mjs >"$api" 2>&1 ) & local p1=$!
    ( cd "$ROOT" && SMOKE_ENV="$e" node --test --test-reporter=dot tests/smoke/web.smoke.mjs >"$web" 2>&1 ) & local p2=$!
    local a=0 w=0; wait "$p1" || a=$?; wait "$p2" || w=$?
    if [ "$a" = 0 ]; then ok "$e · API: усе як треба"; else fail "$e · API: є червоні"; grep -E '^✖|Error|!==' "$api" | head -20 | sed 's/^/    /'; rc=1; fi
    if [ "$w" = 0 ]; then ok "$e · WEB: усе як треба"; else fail "$e · WEB: є червоні"; grep -E '^✖|Error|!==' "$web" | head -20 | sed 's/^/    /'; rc=1; fi
    rm -f "$api" "$web"
  done
  return "$rc"
}

# ---- production through GitHub ---------------------------------------------------------------
# Follows the run the push started; when nothing new was pushed, starts one by hand (Run workflow → prod).
follow_github() {
  local sha event start id="" _
  if [ "$PROD_BY_GITHUB" = 0 ] && [ ! -s "$STATE/pushed" ]; then ok "Нового коміту немає — GitHub цей код уже перевіряв"; begin_key github; return 0; fi
  if ! command -v gh >/dev/null 2>&1; then info "Деплой у прод іде на GitHub: https://github.com/$REPO/actions"; return 0; fi
  GH_TOKEN="$(gh auth token --user yuriiluchyshyn 2>/dev/null || true)"; export GH_TOKEN
  sha="$(git -C "$APP" rev-parse HEAD)"
  start="$(date -u -v-2M +%Y-%m-%dT%H:%M:%SZ 2>/dev/null || date -u -d '-2 min' +%Y-%m-%dT%H:%M:%SZ)"
  # After a PR the push run started at the merge, maybe long before (dev was deployed from here meanwhile).
  [ -z "${PR_MERGED_AT:-}" ] || start="$PR_MERGED_AT"
  if [ -s "$STATE/pushed" ]; then
    event=push
  else
    info "Нового коміту немає — запускаю деплой у прод на GitHub (Run workflow)…"
    start="$(date -u +%Y-%m-%dT%H:%M:%SZ)"
    gh workflow run deploy.yml -R "$REPO" --ref "$BRANCH" -f environment=prod ${CHECKS_LINE:+-f checks="$PLUS_SUITES"} ${SKIP_LINE:+-f smoke=false} >/dev/null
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
  # The jobs, their steps and how long is left (run-progress.mjs) — the run's own conclusion is the answer.
  local rc=0 t0=$SECONDS options=(--parts "$CODE")
  [ "$PROD_BY_GITHUB" = 1 ] || options+=(--no-deploy)
  begin_key github
  node "$ROOT/scripts/aws/run-progress.mjs" "$REPO" "$id" "${options[@]}" || rc=$?
  case "$rc" in
    0) remember github $((SECONDS - t0))
       if [ "$PROD_BY_GITHUB" = 1 ]; then ok "ПРОДАКШН: GitHub перевірив і задеплоїв — https://pulsarkids.com"; PROD_DONE=1
       else ok "GitHub: усі тести зелені"; fi ;;
    1) fail "GitHub: чеки або деплой не пройшли — https://github.com/$REPO/actions/runs/$id"; return 1 ;;
    *) warn "GitHub API не відповідає — не знаю, чим скінчилось; гляньте самі: https://github.com/$REPO/actions/runs/$id"; return 1 ;;
  esac
}

# ---- the pull request: this branch → the environment's branch ----------------------------------------------------
# Into main (production) the owner merges it by hand on GitHub; the script never merges into main, it waits for that.
# Into development it merges after the owner's approval. GitHub never lets a PR's author approve it, and the PR is
# opened by the same account the owner uses — so a «yes» is any of: an approving review, a comment «ок» / «так» /
# «approve» / «lgtm» / «👍», a 👍 under the PR, or the PR merged by hand. Closed without a merge — the deploy stops.
pr_state() { # PR number → approved | merged | closed | waiting
  local s
  s="$(gh pr view "$1" -R "$REPO" --json state,reviewDecision,reviews,comments --jq '
        if .state == "MERGED" then "merged" elif .state == "CLOSED" then "closed"
        elif .reviewDecision == "APPROVED" or any(.reviews[]; .state == "APPROVED")
          or any(.comments[]; .body | test("(?i)^\\s*(/?approved?|lgtm|ok|ок|окей|так|апрув|👍|\\+1)\\s*[.!]*\\s*$")) then "approved"
        else "waiting" end' 2>/dev/null)" || s=waiting
  if [ "$s" = waiting ] && [ "$(gh api "repos/$REPO/issues/$1/reactions" --jq '[.[] | select(.content == "+1")] | length' 2>/dev/null || echo 0)" != 0 ]; then
    s=approved
  fi
  echo "$s"
}
# A PR GitHub cannot merge is caught before the wait for the approval and again right before the merge: the files
# are named and the owner is asked whether to fix it here — origin/$BRANCH is merged into $PR_FROM, Claude resolves
# the conflicting files (Read/Edit only), no conflict marker may remain, the merge commit is pushed to the PR.
pr_mergeable() { # PR number → MERGEABLE | CONFLICTING | UNKNOWN (GitHub works it out lazily: asked a few times)
  local m="" i
  for i in 1 2 3 4 5 6 7 8; do
    m="$(gh pr view "$1" -R "$REPO" --json mergeable --jq .mergeable 2>/dev/null || true)"
    [ -z "$m" ] || [ "$m" = UNKNOWN ] || break
    sleep 3
  done
  echo "${m:-UNKNOWN}"
}
pr_conflict_files() { # the files HEAD and origin/$BRANCH both changed in clashing ways
  git -C "$ROOT" fetch -q origin "$BRANCH"
  # merge-tree exits 1 exactly when there are conflicts: under `set -e -o pipefail` that must not end the deploy.
  { git -C "$ROOT" merge-tree --write-tree --name-only --no-messages HEAD "origin/$BRANCH" 2>/dev/null || true; } | tail -n +2 | sed '/^$/d'
}
fix_pr_conflicts() { # PR number, url
  local n="$1" url="$2" files ans left prompt
  files="$(pr_conflict_files)"
  if [ -z "$files" ] && [ "$(pr_mergeable "$n")" != CONFLICTING ]; then ok "PR #$n без конфліктів із $BRANCH"; return 0; fi
  warn "PR #$n має конфлікти з $BRANCH — GitHub його не змерджить. Файли:"
  printf '%s\n' "${files:-(GitHub не назвав — гляньте PR)}" | sed 's/^/      • /'
  if [ "$ASSUME_YES" = 1 ] || ! { : </dev/tty; } 2>/dev/null; then
    fail "Конфлікти PR #$n не розв’язано (з -y чи без термінала не питаю) — $url. Нічого не задеплоєно"; exit 1
  fi
  printf '\n  %sВиправити автоматично? Enter / y — так (злию %s у %s, конфлікти розв’яже Claude, коміт і пуш у PR); n — зупинити деплой%s\n  > ' \
    "$C_B" "origin/$BRANCH" "$PR_FROM" "$C_OFF" >/dev/tty
  read -r ans </dev/tty || ans=n
  case "$ans" in ""|y|Y|yes|так|Так|т|ok|ок) ;;
    *) fail "Зупинено: розв’яжи конфлікти PR #$n — $url (cd pulsar-kids && git merge origin/$BRANCH). Нічого не задеплоєно"; exit 1 ;;
  esac
  command -v claude >/dev/null 2>&1 || { fail "Немає claude CLI — розв’яжи конфлікти вручну: $url. Нічого не задеплоєно"; exit 1; }
  if ! git -C "$ROOT" -c user.name="$GIT_NAME" -c user.email="$GIT_EMAIL" merge -q --no-ff --no-commit "origin/$BRANCH" >/dev/null 2>&1; then
    files="$(git -C "$ROOT" diff --name-only --diff-filter=U)"
    info "Claude розв’язує конфлікти: $(echo $files)"
    prompt="You are resolving git merge conflicts in this repository (Pulsar Kids). Branch $PR_FROM is being merged with origin/$BRANCH.
Conflicting files:
$files
For each file: read it, understand what each side changed (git conflict markers <<<<<<< ======= >>>>>>>), and edit it so BOTH sides' intent is kept; when they truly contradict, prefer $PR_FROM (ours, the newer work). Remove every conflict marker. Change nothing outside the conflicting hunks. Answer with one short line per file: what you kept."
    (cd "$ROOT" && claude -p --tools "Read,Edit" --allowedTools "Read,Edit" --permission-mode acceptEdits \
        --no-session-persistence --strict-mcp-config --output-format text "$prompt") \
      || { git -C "$ROOT" merge --abort; fail "Claude не розв’язав конфлікти (вивід вище) — злиття скасовано, $url. Нічого не задеплоєно"; exit 1; }
    left="$(cd "$ROOT" && grep -lE '^(<<<<<<<|>>>>>>>)( |$)' $files 2>/dev/null || true)"
    if [ -n "$left" ]; then
      git -C "$ROOT" merge --abort
      fail "У файлах лишились маркери конфлікту: $(echo $left) — злиття скасовано, $url. Нічого не задеплоєно"; exit 1
    fi
    (cd "$ROOT" && git add -- $files)
  fi
  git -C "$ROOT" -c user.name="$GIT_NAME" -c user.email="$GIT_EMAIL" commit -q \
    -m "Merge origin/$BRANCH into $PR_FROM (conflicts resolved by deploy.sh)" -m "Deploy: checks only" \
    || { git -C "$ROOT" merge --abort 2>/dev/null; fail "Коміт злиття не вдався (вивід вище) — $url. Нічого не задеплоєно"; exit 1; }
  git -C "$ROOT" push -q origin "HEAD:$PR_FROM" || { fail "Пуш злиття не вдався — коміт лишився тут; $url. Нічого не задеплоєно"; exit 1; }
  ok "конфлікти розв’язано ($(git -C "$ROOT" log -1 --format=%h)) і запушено в $PR_FROM — GitHub перевірить PR ще раз"
  [ "$(pr_mergeable "$n")" != CONFLICTING ] || { fail "GitHub досі бачить конфлікт у PR #$n — $url. Нічого не задеплоєно"; exit 1; }
}
pull_request_flow() {
  local n url state sha by_hand=0 how
  [ "$BRANCH" != main ] || by_hand=1
  if [ "$by_hand" = 1 ]; then how="змерджиш PR сам на GitHub, після мерджу скрипт задеплоїть $WHERE з main"
  else how="апрув — Approve (якщо GitHub дозволяє), коментар «ок» / «так» / «approve» чи 👍 під PR; далі скрипт сам змерджить і задеплоїть $WHERE"; fi
  section "PR $PR_FROM → $BRANCH" "коміт і пуш $PR_FROM, $([ "$by_hand" = 1 ] && echo "твій мердж" || echo "апрув і мердж") на GitHub"
  begin_key pr
  GH_TOKEN="$(gh auth token --user yuriiluchyshyn 2>/dev/null || true)"; export GH_TOKEN
  # On the branch still checked out (PR_FROM): GitHub only checks it, it deploys nothing.
  DEPLOY_LINE="Deploy: checks only" commit_and_push
  git -C "$ROOT" fetch -q origin "$BRANCH"
  if [ "$(git -C "$ROOT" rev-list --count "origin/$BRANCH..HEAD")" = 0 ]; then
    fail "У $PR_FROM немає нічого, чого б не було в $BRANCH — PR не потрібен. Деплой зупинено; перейди на $BRANCH і запусти ще раз"
    exit 1
  fi
  n="$(gh pr list -R "$REPO" --head "$PR_FROM" --base "$BRANCH" --state open --json number --jq '.[0].number // empty')"
  if [ -n "$n" ]; then
    url="$(gh pr view "$n" -R "$REPO" --json url --jq .url)"
    ok "PR уже відкритий: #$n"
  else
    url="$(gh pr create -R "$REPO" --head "$PR_FROM" --base "$BRANCH" --title "Деплой у $WHERE: $PR_FROM → $BRANCH" \
      --body "$(printf 'Відкрито scripts/deploy.sh: %s.\n\nКоміти:\n%s\n' \
                "$how" "$(git -C "$ROOT" log --format='- %h %s' "origin/$BRANCH..HEAD" | head -50)")")" \
      || { fail "PR не створено (вивід вище) — нічого не задеплоєно"; exit 1; }
    n="${url##*/}"
    ok "PR #$n створено"
  fi
  info "$url"
  fix_pr_conflicts "$n" "$url"
  command -v open >/dev/null 2>&1 && open "$url" >/dev/null 2>&1 || true
  if [ "$by_hand" = 1 ]; then info "Чекаю, поки ти змерджиш PR у main на GitHub"
  else info "Чекаю на твій апрув: Approve, коментар «ок» / «так» / «approve» чи 👍 під PR"; fi
  note "Ctrl+C — перестати чекати (PR лишиться відкритим, нічого не задеплоєно)"
  while :; do
    state="$(pr_state "$n")"
    case "$state" in
      merged) break ;;
      approved) [ "$by_hand" = 1 ] || break ;;
      closed) fail "PR #$n закрито без мерджу — нічого не задеплоєно"; exit 1 ;;
    esac
    sleep 10
  done
  if [ "$state" = approved ]; then
    ok "PR #$n апрувнуто — мерджу"
    fix_pr_conflicts "$n" "$url" # $BRANCH may have moved while the PR waited
    # The merge commit's last line tells GitHub's deploy.yml where this push goes (as a deploy commit does).
    gh pr merge "$n" -R "$REPO" --merge --subject "Merge #$n: $PR_FROM → $BRANCH" --body "$DEPLOY_LINE${CHECKS_LINE:+
$CHECKS_LINE}${SKIP_LINE:+
$SKIP_LINE}" \
      || { fail "Мердж PR #$n не вдався (конфлікт? вивід вище) — $url. Нічого не задеплоєно"; exit 1; }
  else
    ok "PR #$n змерджено на GitHub"
  fi
  PR_MERGED_AT="$(date -u -v-1M +%Y-%m-%dT%H:%M:%SZ 2>/dev/null || date -u -d '-1 min' +%Y-%m-%dT%H:%M:%SZ)"
  sha="$(gh pr view "$n" -R "$REPO" --json mergeCommit --jq '.mergeCommit.oid')"
  git -C "$ROOT" fetch -q origin "$BRANCH"
  git -C "$ROOT" checkout -q "$BRANCH" || { fail "Не вдалося перейти на $BRANCH (вивід вище) — PR змерджено, нічого не задеплоєно"; exit 1; }
  git -C "$ROOT" merge -q --ff-only "origin/$BRANCH" \
    || { fail "Локальна $BRANCH розійшлася з origin/$BRANCH — PR змерджено, нічого не задеплоєно. Розв’яжи: cd pulsar-kids && git pull --rebase"; exit 1; }
  # The merge is the push GitHub deploys from: follow_github follows its run and starts no other.
  echo "${sha:-$(git -C "$ROOT" rev-parse HEAD)}" > "$STATE/pushed"
  ok "змерджено ($(git -C "$ROOT" log -1 --format='%h')) — тепер на гілці $BRANCH, деплою звідси"
}

# ---- Stripe: the sandbox carried over to production -----------------------------------------
# Only scripts/stripe-promote.mjs changes production's Stripe (skill stripe-changes): its dry run prints the plan
# and it is applied at once — choosing «Stripe» in the deploy is the owner's yes. Runs after the code is in
# production: the products' words may hold placeholders only the new code fills.
step_stripe() {
  section "Stripe → продакшн" "пісочниця → живий Stripe (scripts/stripe-promote.mjs)"
  local out rc=0
  out="$(mktemp)"
  (cd "$ROOT" && node scripts/stripe-promote.mjs) >"$out" 2>&1 || rc=$?
  sed 's/^/    /' "$out"
  # 3 — the script refused: another step must come first; the deploy goes on.
  [ "$rc" -ne 3 ] || { rm -f "$out"; warn "Stripe поки не переношу: спершу інший крок (рядок «Next» вище). Stripe не змінено"; return 0; }
  [ "$rc" -eq 0 ] || { rm -f "$out"; fail "Сухий прогін Stripe не вдався (вивід вище) — Stripe не змінено"; exit 1; }
  if grep -q 'nothing to carry over' "$out"; then rm -f "$out"; ok "Stripe у продакшні вже такий, як у пісочниці"; return 0; fi
  rm -f "$out"
  (cd "$ROOT" && node scripts/stripe-promote.mjs --apply) || { fail "Stripe: перенесення не вдалося (вивід вище)"; exit 1; }
  ok "Stripe: план перенесено в продакшн"
}

# ---- the letters' templates: pulsar-kids-mail-templates/email-templates/ carried over to Brevo ------------------------
# Only scripts/brevo-templates.mjs changes them: its dry run shows what differs and it is carried over at once —
# choosing «Шаблони листів» in the deploy is the owner's yes (it also overwrites what was edited in Brevo by hand).
# After the code: a template's variables are the ones the code in production fills.
step_templates() {
  section "Шаблони листів → Brevo" "pulsar-kids-mail-templates/email-templates → Brevo (scripts/brevo-templates.mjs, brevo-workflow.mjs)"
  local out rc=0
  out="$(mktemp)"
  (cd "$ROOT" && node scripts/brevo-templates.mjs) >"$out" 2>&1 || rc=$?
  sed 's/^/    /' "$out"
  [ "$rc" -eq 0 ] || { local why; why="$(sed -n 's/^error: //p' "$out" | tail -1)"; rm -f "$out"; fail "Шаблони не перевірено: ${why:-вивід вище} — Brevo не змінено"; exit 1; }
  if grep -q '^changes: 0$' "$out"; then ok "Шаблони в Brevo такі самі, як у pulsar-kids-mail-templates/email-templates"
  else
    (cd "$ROOT" && node scripts/brevo-templates.mjs --apply) || { rm -f "$out"; fail "Brevo: перенесення не вдалося (вивід вище)"; exit 1; }
    ok "Шаблони перенесено в Brevo"
  fi
  rm -f "$out"
  # Brevo's automations (scripts/brevo-workflow.mjs): those whose steps, waits or lists differ from the code, or whose
  # letters are stale copies of the templates, are saved anew (their state — draft or on — stays; families waiting keep
  # their place); new ones come as drafts. What only Brevo's editor can do comes back as MANUAL lines: shown in orange.
  rc=0
  out="$(mktemp)"
  (cd "$ROOT" && node scripts/brevo-workflow.mjs --stale --apply) >"$out" 2>&1 || rc=$?
  grep -v '^MANUAL: ' "$out" | sed 's/^/    /'
  case "$rc" in
    0) ok "Сценарії Brevo такі, як у коді, і шлють шаблони такими, як вони є" ;;
    3) warn "Сценарії Brevo не оновлено: немає повного ключа (BREVO_ADMIN_API_KEY у .secrets/brevo.env)" ;;
    *) rm -f "$out"; fail "Сценарії Brevo не оновлено (вивід вище)"; exit 1 ;;
  esac
  while IFS= read -r line; do manual "${line#MANUAL: }"; done < <(grep '^MANUAL: ' "$out")
  rm -f "$out"
  # The templates no letter names any more go once production runs the API that names only these: the one just
  # deployed, or the same version as here with nothing changed in it since its tag (scripts/version.mjs live).
  local live_api=""
  in_code api || live_api="$(cd "$ROOT" && node scripts/version.mjs live --part api --url "https://api.pulsarkids.com/api/health" 2>&1)" && live_api="ok"
  if in_code api || [ "$live_api" = ok ]; then
    (cd "$ROOT" && node scripts/brevo-templates.mjs --prune --apply) || { fail "Старі шаблони Brevo не видалено (вивід вище)"; exit 1; }
    ok "Шаблони, яких жоден лист більше не називає, видалено з Brevo"
  else
    info "Старі шаблони Brevo не чіпаю: у продакшні не цей API ($live_api) — їх може ще називати код там"
  fi
}

# ---- the tests here --------------------------------------------------------------------------------------
# Only when they run here (from this Mac, no push to production, or --local-checks; «Тести+» for dev): scripts/test.sh
# on the terminal itself — a live line per suite with how far it has got (test 12/180 · ApiTest.x, pages 23/80, the
# workspace and the tests passed), what failed so far, how long each and all have left. Logs: .test-runs/last/.
tests_here() {
  local t0=$SECONDS layout=all
  [ "$TEST_SCOPE" != changed ] || layout=quick
  section "Тести" "$SCOPE_WORDS · scripts/test.sh — паралельно; логи .test-runs/last/"
  begin_key "$TESTS_KEY"
  # shellcheck disable=SC2086
  if "$ROOT/scripts/test.sh" here $HERE_SUITES --scope "$TEST_SCOPE" --layout "$layout" -y; then
    remember "$TESTS_KEY" $((SECONDS - t0))
    ok "тести ($SCOPE_WORDS): $HERE_SUITES ${C_DIM}· $(took $((SECONDS - t0)))${C_OFF}"
  else
    fail "Тести не пройшли (вивід вище, логи .test-runs/last/) — нічого не задеплоєно"; exit 1
  fi
}
if [ "$KEYS_COPY" = 1 ]; then
  section "Копія ключів" "scripts/secrets-backup.sh"
  run_step keys "копія ключів" "Копію ключів не зроблено (вивід вище) — нічого не задеплоєно й не закомічено" "$ROOT/scripts/secrets-backup.sh"
fi
if [ -n "$VERSION_PLAN" ]; then
  section "Версії" "scripts/version.mjs — major / minor / patch за змінами"
  begin_key versions
  printf '%s\n' "$VERSION_PLAN" | while IFS=$'\t' read -r part from to level why; do
    if [ "$to" = "=" ]; then note "$part $from — $why"; else info "$part $from → $to  ($level: $why)"; fi
  done
  (cd "$ROOT" && node scripts/version.mjs apply --parts "$VERSION_PARTS" --base "origin/$BRANCH" ${MSG:+--message "$MSG"} >/dev/null) \
    || { fail "Версії не записано (scripts/version.mjs apply) — нічого не задеплоєно й не закомічено"; exit 1; }
  ok "версії записано у файли частин (піде в коміт)"
fi
[ -z "$HERE_SUITES" ] || tests_here

# The first environment's build (the API, the game) only makes files here, so it starts now, side by side with
# the notebooks, Drive and Terraform; it is waited for under «Деплой у …». An error before that kills it.
build_for() { # « steps » → the build: «key|label|function», or nothing
  # Each word checked on its own: in « game api » the space between them is shared, so a pattern like
  # *" game "*" api "* never matches and the game silently went unbuilt.
  local api=0 game=0
  case "$1" in *" api "*) api=1 ;; esac
  case "$1" in *" game "*) game=1 ;; esac
  if [ "$api$game" = 11 ]; then echo "збірка API і гри (разом)|build_side_by_side"
  elif [ "$api" = 1 ]; then echo "збірка API|build_api"
  elif [ "$game" = 1 ]; then echo "збірка гри|build_game"; fi
}
# With a PR the branch changes before the deploy: the build waits for it.
for e in $ENVS_HERE; do
  [ -z "$PR_FROM" ] || break
  here=" $(steps_for "$e") "
  [ -n "${here// /}" ] || continue
  b="$(build_for "$here")"
  if [ -n "$b" ]; then use_env "$e"; bg_start build "${b#*|}"; fi
  break
done

# The Gemini notebooks and the documents on Google Drive (docs/architecture/docs-sync.md) — before anything is
# deployed or committed. The notebooks are rebuilt for every commit (git keeps them current) and go to Drive
# (only the changed parts) when «Документи» is chosen, so the commit carries the changelog's
# «на Диску» mark. Any error stops the whole deploy here: nothing deployed, committed or pushed.
if [ "$COMMIT" != 0 ] || has_step drive; then
  section "Gemini-блокноти" "з docs/ і .claude/ — docs-notebook.mjs"
  run_step notebooks "Gemini-блокноти" "Gemini-блокноти не зібрано (вивід вище) — нічого не задеплоєно й не закомічено" node "$ROOT/scripts/docs-notebook.mjs"
fi
if has_step drive; then
  section "Gemini-блокноти → Google Диск" "лише змінені частини"
  run_step drive "блокноти → Google Диск" "Блокноти на Google Диск не надіслано (вивід вище) — нічого не задеплоєно й не закомічено" env PULSAR_LIVE_PROGRESS=1 node "$ROOT/scripts/docs-sync.mjs" push
fi

# The infrastructure (docs/architecture/infrastructure.md): for each Terraform environment a plan; only when it
# changes something, exactly that plan is applied — chosen in the menu by the owner, so no second question. Before
# the code goes out (a new piece of infrastructure the code may need). Any error stops the whole deploy.
if has_step infra; then
  section "Інфраструктура" "terraform: prod (AWS), drive (GCP, секрети GitHub)"
  for tf in prod drive; do
    info "terraform plan — $tf"; begin_key "infra.$tf"; tf_t0=$SECONDS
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
    rm -f "$plan"; remember "infra.$tf" $((SECONDS - tf_t0))
  done
fi

# Off the environment's branch and «Так» to the PR: merged (by the owner into main, by the script into development),
# then deployed from that branch. After the versions, the notebooks, Drive and Terraform — what they change goes into it.
[ -z "$PR_FROM" ] || pull_request_flow

# In the order that makes sense, whatever order they were named in: the API first, so the
# front ends never call an endpoint that is not there yet.
for e in $ENVS_HERE; do
  here=" $(steps_for "$e") "
  [ -n "${here// /}" ] || continue
  use_env "$e"
  section "Деплой у $e" "$SITE_URL —$here"
  b="$(build_for "$here")"
  [ -z "$b" ] || run_step build "${b%%|*}" "Збірка не вдалася — у $e нічого не задеплоєно" "${b#*|}"
  for step in setup env caddy api site game logs ssh; do
    case "$here" in *" $step "*) ;; *) continue ;; esac
    case "$step" in
      setup) step_setup ;;
      env)   run_step env "змінні → $e, перезапуск API" "Змінні не застосовано (вивід вище)" step_env_restart ;;
      caddy) run_step caddy "Caddyfile" "Caddyfile не застосовано (вивід вище)" step_caddy ;;
      api)   run_step ship.api "API → $e" "API у $e не піднявся (вивід вище)" step_api ;;
      site)  run_step site "сайт → $e" "Сайт у $e не задеплоєно (вивід вище)" step_site ;;
      game)  run_step ship.game "гра → $e" "Гру в $e не задеплоєно (вивід вище)" step_game ;;
      logs)  remote "sudo journalctl -u $SERVICE -n 80 --no-pager" ;;
      ssh)   ssh "${SSH_OPTS[@]}" "ubuntu@$HOST" ;;
    esac
  done
done
if [ "$COMMIT" != 0 ]; then section "Коміт і пуш" "pulsar-kids → GitHub ($BRANCH)"; begin_key commit; commit_t0=$SECONDS; commit_and_push; remember commit $((SECONDS - commit_t0)); fi
if [ "$SMOKE_HERE" = 1 ]; then
  section "Живі перевірки" "tests/smoke/: API і WEB паралельно"
  step_smoke || warn "Живі перевірки червоні — деплой уже пішов, нічого не відкочено. Подивись вивід вище"
fi
if [ "$PROD_BY_GITHUB" != 0 ]; then section "Продакшн через GitHub Actions" "чеки й деплой на GitHub"; follow_github
elif [ "$TESTS_ON_GITHUB" = 1 ]; then
  # dev is already out. GitHub checks only main and development (deploy.yml): another branch — at its PR's merge.
  case "$BRANCH" in
    main|development) info "Тести йдуть на GitHub без очікування: https://github.com/$REPO/actions?query=branch%3A$BRANCH" ;;
    *) info "Гілка $BRANCH: GitHub перевірить її, коли PR змерджать у development чи main" ;;
  esac
fi
# Stripe goes only once the code is surely in production: deployed from here, or GitHub's run seen to succeed.
if has_step stripe && [ "$WHERE" != dev ]; then
  if [ -z "$CODE" ] || [ "$PROD_BY_GITHUB" = 0 ] || [ "${PROD_DONE:-0}" = 1 ]; then step_stripe
  else warn "Stripe не чіпаю: не бачу, що код дійшов до продакшну. Коли дійде — ./scripts/deploy.sh prod stripe"; fi
fi
if has_step templates && [ "$WHERE" != dev ]; then
  if [ -z "$CODE" ] || [ "$PROD_BY_GITHUB" = 0 ] || [ "${PROD_DONE:-0}" = 1 ]; then step_templates
  else warn "Шаблони листів не чіпаю: не бачу, що код дійшов до продакшну. Коли дійде — ./scripts/deploy.sh prod templates"; fi
fi
# What production runs now, part by part, beside what was meant to go (scripts/version.mjs check).
if [ "$WHERE" != dev ] && [ -n "$CODE" ] && { [ "$PROD_BY_GITHUB" = 0 ] || [ "${PROD_DONE:-0}" = 1 ]; }; then
  info "Що працює в продакшні:"
  (cd "$ROOT" && node scripts/version.mjs check --parts "$CODE" || true) | while IFS=$'\t' read -r part here there state; do
    if [ "$state" = ok ]; then ok "$part $there"; else warn "$part: у продакшні $there, а мало бути $here"; fi
  done
fi
section_end
banner "$C_GRN" "ГОТОВО за $(took $((SECONDS - T0)))" "${DONE_LINES[@]+"${DONE_LINES[@]}"}"
exit
}
