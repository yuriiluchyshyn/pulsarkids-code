#!/usr/bin/env bash
#
# Pulsar Kids — the tests, the way deploy.sh deploys: asked once (where, what), then everything side by side with
# one live line per check and how long is left. Everything about the tests: docs/testing/README.md.
#
#   ./scripts/test.sh                                  # the menus: where (here / GitHub), what, which devices
#   ./scripts/test.sh here unit api -y                 # named: no menus, no Enter
#   ./scripts/test.sh here layout --layout quick -y    # layout on iPhone SE + desktop Chrome only
#   ./scripts/test.sh github e2e layout                # on GitHub Actions: many machines at once, this Mac stays free
#
# Where:
#   here     this Mac, the working tree as it is (uncommitted changes too)
#   github   GitHub Actions (.github/workflows/tests.yml), the last push of this branch — every check on a machine of
#            its own, the browser checks split across several; followed here live (scripts/aws/run-progress.mjs)
# What (any of):
#   types    tsc -b of the game and the site
#   unit     npm test: the site, the game, the packages
#   content  npm run check:content: every game's generators at every step
#   api      mvn test: the API over HTTP, the @api business specifications, ArchUnit, the API's contract snapshot
#   pitest   mutation testing of the API's rules
#   e2e      the @ui business specifications in a browser (Playwright-BDD) against the real API
#   layout   the layout on phones, a tablet and desktops + axe-core (skill qa-ui-layout)
# Options:
#   --layout quick|phones|all|"<device> …"   which devices for layout (quick: iphone-se desktop-chrome; default all)
#   --scope changed|full                      changed — only what the changed files touch (against origin/<branch>
#                                             and the working tree): unit — the npm workspaces changed (a shared package
#                                             or pulsar-kids-ui pulls in the site and the game), api — the test classes
#                                             of the changed classes + ArchUnit + the scenarios and ApiTest when the
#                                             service's code changed, Stripe's sandbox only when paying changed, the
#                                             contract snapshot only when web/ changed; layout — 2 devices.
#                                             full — the whole regression (default with -y; the menu asks otherwise)
#   -y, --yes                                 no Enter under the plan
#
# Here the order is what Maven allows: api (mvn test) compiles the API once; after it, the throwaway API servers of
# the browser checks (4390 for e2e, 4393 for layout) start from those classes; pitest and e2e go side by side,
# layout after e2e (two browser runs at once overload one Mac). The web checks (types, unit, content) run from the
# first second. Logs: .test-runs/last/<check>.log.
# Exit: 0 — all green, 1 — something red, 2 — nothing was run.
#
set -euo pipefail
{
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"   # pulsar-kids/
source "$ROOT/scripts/lib/tty.sh"
REPO=yuriiluchyshyn/wonderkids
TIMES="$ROOT/.test-times"
LOGS="$ROOT/.test-runs/last"
ALL_SUITES="types unit content api pitest e2e layout"
ALL_DEVICES="iphone-se iphone-15 galaxy-s8 pixel-7 ipad-mini desktop-chrome desktop-safari desktop-firefox"
E2E_API_PORT=4390 LAYOUT_API_PORT=4393

# ---- arguments ------------------------------------------------------------------------------------------------
WHERE="" SUITES="" LAYOUT="" ASSUME_YES=0 SCOPE=""
while [ $# -gt 0 ]; do
  case "$1" in
    here|github) WHERE="$1" ;;
    --layout) [ $# -ge 2 ] || { fail "Після --layout: quick, phones, all або назви пристроїв"; exit 2; }; LAYOUT="$2"; shift ;;
    --scope) [ $# -ge 2 ] || { fail "Після --scope: changed або full"; exit 2; }; SCOPE="$2"; shift ;;
    --changed) SCOPE=changed ;;
    --full) SCOPE=full ;;
    -y|--yes) ASSUME_YES=1 ;;
    -h|--help) sed -n '2,/^set -euo/p' "${BASH_SOURCE[0]}" | sed -e '$d' -e 's/^# \{0,1\}//'; exit 0 ;;
    *) case " $ALL_SUITES " in *" $1 "*) SUITES="$SUITES $1" ;; *) fail "Не знаю «$1» (є: $ALL_SUITES)"; exit 2 ;; esac ;;
  esac
  shift
done
SUITES="${SUITES# }"
BRANCH="$(git -C "$ROOT" rev-parse --abbrev-ref HEAD)"

# ---- how long things take: .test-times (not in git), half old half new -----------------------------------------
# «Лише зміни» keeps its own times (key.changed): a run of the changes is minutes shorter than the regression.
tkey() { if [ "${SCOPE:-}" = changed ]; then echo "$1.changed"; else echo "$1"; fi; }
estimate() {
  local s=""
  [ ! -f "$TIMES" ] || s="$(awk -F'\t' -v k="$(tkey "$1")" '$1 == k { v = $2 } END { print v }' "$TIMES")"
  [ -n "$s" ] || [ "${SCOPE:-}" != changed ] || case "$1" in api) s=60 ;; unit) s=30 ;; layout) s=60 ;; esac
  [ -n "$s" ] || case "$1" in
    types) s=40 ;; unit) s=60 ;; content) s=60 ;; api) s=360 ;; pitest) s=120 ;; compile) s=60 ;; servers) s=60 ;;
    e2e) s=180 ;; layout) s=200 ;; github) s=420 ;; *) s=60 ;;
  esac
  echo "$s"
}
remember() {
  local old="" key; key="$(tkey "$1")"
  [ ! -f "$TIMES" ] || old="$(awk -F'\t' -v k="$key" '$1 == k { v = $2 } END { print v }' "$TIMES")"
  # Three times the usual and more: the Mac slept (a closed lid) or a service hung — not how long it takes.
  [ -z "$old" ] || [ "$1" = github ] || [ "$2" -le $((old * 3 + 30)) ] || return 0
  { [ ! -f "$TIMES" ] || awk -F'\t' -v k="$key" '$1 != k' "$TIMES"; printf '%s\t%s\n' "$key" "$(( ${old:-$2} / 2 + $2 - $2 / 2 ))"; } > "$TIMES.new" && mv "$TIMES.new" "$TIMES"
}

# ---- what changed: the ticks the menu starts with ---------------------------------------------------------------
changed_files() {
  { git -C "$ROOT" diff --name-only "origin/$BRANCH" 2>/dev/null || true; git -C "$ROOT" status --porcelain | cut -c4-; } | sort -u
}
default_suites() {
  local files out=""
  files="$(changed_files)"
  grep -qE '^(website|game|packages|pulsar-kids-ui|pulsar-kids-mail-templates)/' <<<"$files" && out="$out types unit"
  grep -qE '^game/src/(games|core/game)/' <<<"$files" && out="$out content"
  grep -qE '^(api/|docs/specs/)' <<<"$files" && out="$out api"
  grep -qE '^(game/src/(components|pages|styles)/|website/|pulsar-kids-ui/).*\.(css|tsx|html)$' <<<"$files" && out="$out layout"
  grep -qE '^(docs/specs/|game/e2e/)' <<<"$files" && out="$out e2e"
  [ -n "$out" ] || out=" types unit"
  echo "${out# }"
}
devices_of() {
  case "$1" in
    ""|all) echo "$ALL_DEVICES" ;;
    quick) echo "iphone-se desktop-chrome" ;;
    phones) echo "iphone-se iphone-15 galaxy-s8 pixel-7" ;;
    *) echo "$1" ;;
  esac
}

# ---- the menus --------------------------------------------------------------------------------------------------
TTY=0; { : </dev/tty; } 2>/dev/null && TTY=1
if [ -z "$WHERE" ]; then
  [ "$TTY" = 1 ] || { fail "Куди: here або github"; exit 2; }
  radio_menu "Де тестуємо?" \
    "here|Тут, на цьому Mac  — робоча тека як є, з незакоміченим; Mac буде зайнятий" \
    "github|На GitHub          — паралельно на багатьох машинах, Mac вільний; останній пуш гілки $BRANCH"
  WHERE="$PICKED"
fi
if [ -z "$SUITES" ]; then
  [ "$TTY" = 1 ] || { fail "Що: $ALL_SUITES"; exit 2; }
  checkbox_menu "Що перевіряємо? (позначено те, чого торкались зміни)" "$(default_suites)" \
    "types|Типи         — tsc гри й сайту  ~$(took "$(estimate types)")" \
    "unit|Модульні     — npm test: сайт, гра, пакети  ~$(took "$(estimate unit)")" \
    "content|Вміст ігор   — кожен генератор на кожному кроці  ~$(took "$(estimate content)")" \
    "api|API          — mvn test: HTTP, сценарії @api, ArchUnit, знімок API  ~$(took "$(estimate api)")" \
    "pitest|Мутації      — PITest: чи тести API справді ловлять помилки  ~$(took "$(estimate pitest)")" \
    "e2e|Браузер      — сценарії @ui у браузері проти справжнього API  ~$(took "$(estimate e2e)")" \
    "layout|Розкладка    — 8 пристроїв, геометрія + axe (скіл qa-ui-layout)  ~$(took "$(estimate layout)")"
  SUITES="$PICKED"
fi
has() { case " $SUITES " in *" $1 "*) return 0 ;; esac; return 1; }
if has layout && [ -z "$LAYOUT" ]; then
  if [ "$TTY" = 1 ] && [ "$ASSUME_YES" != 1 ]; then
    radio_menu "Розкладка — на яких пристроях?" \
      "all|Усі 8      — iPhone SE, iPhone 15, Galaxy S8, Pixel 7, iPad Mini, десктопи Chrome, Safari, Firefox" \
      "quick|Швидко     — iPhone SE + десктоп Chrome" \
      "phones|Телефони   — iPhone SE, iPhone 15, Galaxy S8, Pixel 7"
    LAYOUT="$PICKED"
  else LAYOUT=all; fi
fi
if [ -z "$SCOPE" ]; then
  if [ "$WHERE" = here ] && [ "$TTY" = 1 ] && [ "$ASSUME_YES" != 1 ]; then
    radio_menu "Обсяг?" \
      "changed|Лише зміни    — тести того, чого торкнулись змінені файли; Stripe — лише якщо змінювалась оплата" \
      "full|Повний регрес — усе, як на продакшн-деплої"
    SCOPE="$PICKED"
  else SCOPE=full; fi
fi
case "$SCOPE" in changed|full) ;; *) fail "--scope: changed або full, а не «$SCOPE»"; exit 2 ;; esac
DEVICES="$(devices_of "$LAYOUT")"

# ---- GitHub: one dispatch of tests.yml, followed live -----------------------------------------------------------
if [ "$WHERE" = github ]; then
  command -v gh >/dev/null 2>&1 || { fail "Немає gh (GitHub CLI): brew install gh"; exit 2; }
  GH_TOKEN="$(gh auth token --user yuriiluchyshyn 2>/dev/null || gh auth token 2>/dev/null || true)"; export GH_TOKEN
  dirty="$(git -C "$ROOT" status --porcelain | head -1)"
  ahead="$(git -C "$ROOT" rev-list --count "origin/$BRANCH..HEAD" 2>/dev/null || echo "?")"
  lines=("Гілка: $BRANCH — коміт $(git -C "$ROOT" rev-parse --short "origin/$BRANCH" 2>/dev/null || echo '?') (останній пуш)" "Що: $SUITES")
  ! has layout || lines+=("Розкладка: $DEVICES")
  banner "$C_CYN" "План: GitHub Actions · ~$(took "$(estimate github)")" "${lines[@]}"
  if [ -n "$dirty" ] || [ "$ahead" != 0 ]; then
    warn "Незакомічене чи незапушене на GitHub не потрапить: там перевіряється останній пуш гілки $BRANCH"
    note "Щоб перевірити й це — ./scripts/deploy.sh dev (коміт і пуш), або тут: ./scripts/test.sh here"
  fi
  if [ "$ASSUME_YES" != 1 ] && [ "$TTY" = 1 ]; then
    printf '\n  %sEnter — запустити на GitHub, q — вийти%s\n' "$C_B" "$C_OFF" >/dev/tty
    while true; do menu_keys; case "$MENU_KEY" in enter) break ;; quit) menu_quit ;; esac; done
  fi
  start="$(date -u +%Y-%m-%dT%H:%M:%SZ)"
  gh workflow run tests.yml -R "$REPO" --ref "$BRANCH" -f suites="$SUITES" -f layout_projects="$DEVICES" >/dev/null \
    || { fail "GitHub не прийняв запуск (tests.yml має бути в main, щоб його можна було запустити)"; exit 2; }
  info "Чекаю на GitHub Actions…"
  id=""
  for _ in $(seq 1 40); do
    id="$(gh run list -R "$REPO" --workflow tests.yml --event workflow_dispatch --limit 5 --json databaseId,createdAt \
          --jq "[.[] | select(.createdAt >= \"$start\")][0].databaseId // empty" 2>/dev/null || true)"
    [ -z "$id" ] || break
    sleep 3
  done
  [ -n "$id" ] || { warn "Не бачу запуску — https://github.com/$REPO/actions/workflows/tests.yml"; exit 1; }
  note "https://github.com/$REPO/actions/runs/$id   (Ctrl+C — перестати стежити; на GitHub тести підуть далі)"
  t0=$SECONDS rc=0
  node "$ROOT/scripts/aws/run-progress.mjs" "$REPO" "$id" --workflow tests.yml --no-deploy || rc=$?
  case "$rc" in
    0) remember github $((SECONDS - t0)); banner "$C_GRN" "ЗЕЛЕНЕ за $(took $((SECONDS - t0)))" "https://github.com/$REPO/actions/runs/$id" ;;
    1) banner "$C_RED" "ЧЕРВОНЕ" "Що впало — вище; звіти (розкладка, Playwright) — Artifacts унизу запуску:" "https://github.com/$REPO/actions/runs/$id"; exit 1 ;;
    *) warn "GitHub API не відповідає — гляньте самі: https://github.com/$REPO/actions/runs/$id"; exit 1 ;;
  esac
  exit 0
fi

# ---- here: the checks as lanes, started when what they need is done ---------------------------------------------
# A lane: key, label, function, after (order only), needs (must be green). Listed so that what a lane waits for
# comes before it.
K=() LABEL=() FN=() AFTER=() NEEDS=() PID=() T0=()
lane() { K+=("$1"); LABEL+=("$2"); FN+=("$3"); AFTER+=("${4:-}"); NEEDS+=("${5:-}"); PID+=(""); T0+=(0); }

run_types()   { cd "$ROOT/game" && npx tsc -b; cd "$ROOT/website" && npx tsc -b; echo "✓ типи гри й сайту"; }
run_unit() {
  cd "$ROOT"; [ -d node_modules ] || npm install
  [ "$SCOPE" = changed ] || { npm test; return; }
  local files names="" ws=() w
  files="$(changed_files)"
  # A workspace changed → its tests; what the site and the game both build on → theirs too.
  for w in website game pulsar-kids-ui $(cd "$ROOT" && ls -d packages/*); do
    grep -q "^$w/" <<<"$files" && names="$names $w"
  done
  grep -qE '^(packages|pulsar-kids-ui)/' <<<"$files" && names="$names website game"
  for w in $(printf '%s\n' $names | sort -u); do ws+=("-w" "$w"); done
  if [ ${#ws[@]} -gt 0 ]; then echo "▶ лише змінене:$(printf ' %s' $(printf '%s\n' $names | sort -u))"; npm test --if-present "${ws[@]}"
  else echo "• воркспейси без змін"; fi
  if grep -qE '^scripts/.*\.m?js$' <<<"$files"; then echo "▶ скрипти"; node --test scripts/auth0/actions/*.test.mjs scripts/aws/*.test.mjs scripts/*.test.mjs; fi
  echo "✓ модульні тести змінених частин"
}
# The API's tests the changes touch: the test classes changed, <Class>Test of every class changed, ArchUnit and the
# messages always; ApiTest and the @api scenarios when the service's code or the specifications changed; Stripe's
# sandbox (the network: tens of seconds a test) only when paying changed — then the scenarios of paying too
# (BddPaying1Test…3, side by side); the contract snapshot only when web/ did.
api_scope_args() {
  local files tests="ArchitectureTest,MessagesTest" f n t
  files="$(changed_files)"
  while read -r f; do
    [ -n "$f" ] || continue
    n="$(basename "$f" .java)"
    case "$f" in
      api/src/test/java/*Test.java) tests="$tests,$n" ;;
      api/src/main/java/*.java) t="$(cd "$ROOT/api" && find src/test/java -name "${n}Test.java" | head -1)"; [ -z "$t" ] || tests="$tests,${n}Test" ;;
    esac
  done <<<"$(grep -E '^api/src/(main|test)/java/' <<<"$files" || true)"
  grep -qE '^(api/src/main/|api/src/test/java/com/pulsarkids/api/(ApiTest|support/)|api/pom\.xml)' <<<"$files" && tests="$tests,ApiTest"
  grep -qE '^(docs/specs/|api/src/main/|api/src/test/java/com/pulsarkids/api/bdd/)' <<<"$files" && tests="$tests,BddTest"
  local paying_specs=""
  for f in $(grep -E '^docs/specs/.*\.feature$' <<<"$files" || true); do [ ! -f "$ROOT/$f" ] || ! grep -q '@stripe' "$ROOT/$f" || paying_specs=1; done
  if [ -n "$paying_specs" ] || grep -qiE '^api/src/(main|test)/.*(billing|stripe|plans|founder|promo|catalog)' <<<"$files"; then tests="$tests,BddPaying?Test,BddPayingGroupsTest"
  else
    grep -q '^docs/specs/' <<<"$files" && tests="$tests,BddPayingGroupsTest"
    printf '%s\n' "-Dtests.stripe=off"
  fi
  tests="$(tr ',' '\n' <<<"$tests" | awk '!seen[$0]++' | paste -sd, -)"
  printf '%s\n' "-Dtest=$tests" "-Dsurefire.failIfNoSpecifiedTests=false"
  grep -qE '^api/src/main/java/com/pulsarkids/api/web/|^api/src/test/resources/contract/' <<<"$files" || printf '%s\n' "-Dcontract.skip=true"
}
run_content() { cd "$ROOT" && npm run check:content; }
run_api() {
  local args=()
  [ "$SCOPE" != changed ] || { while read -r a; do args+=("$a"); done <<<"$(api_scope_args)"; echo "▶ лише змінене: ${args[*]}"; }
  cd "$ROOT/api" && mvn -B test ${args[@]+"${args[@]}"}
}
run_compile() { cd "$ROOT/api" && mvn -B -q -Pe2e test-compile && echo "✓ API зібрано для браузерних тестів"; }
run_pitest()  { cd "$ROOT/api" && mvn -B -q -Ppitest test-compile org.pitest:pitest-maven:mutationCoverage && echo "звіт: api/target/pit-reports/index.html"; }
# The throwaway API servers (api/…/support/E2eServer), from the classes already compiled: no second compile racing
# the first. Each has its own PostgreSQL; Playwright finds them up and reuses them (reuseExistingServer).
run_servers() {
  local p waited
  for p in $SERVER_PORTS; do
    if curl -fs -m 2 "http://localhost:$p/api/health" >/dev/null 2>&1; then echo "API :$p уже працює — беру його"; continue; fi
    ( cd "$ROOT/api" && PORT=$p exec mvn -q -Pe2e exec:java ) >"$LOGS/server.$p.log" 2>&1 </dev/null &
    echo $! >>"$LOGS/servers.pids"
  done
  for p in $SERVER_PORTS; do
    waited=0
    until curl -fs -m 2 "http://localhost:$p/api/health" >/dev/null 2>&1; do
      sleep 2; waited=$((waited + 2))
      [ "$waited" -lt 240 ] || { tail -30 "$LOGS/server.$p.log"; echo "✗ API :$p не піднявся"; return 1; }
    done
    echo "✓ тестовий API :$p"
  done
}
run_e2e()    { cd "$ROOT/game" && npx bddgen && npx playwright test; }
run_layout() {
  local args=() rc=0 d
  for d in $DEVICES; do args+=("--project=$d"); done
  cd "$ROOT/game"
  LAYOUT_API_PORT=$LAYOUT_API_PORT npx playwright test -c playwright.layout.config.ts --workers=4 "${args[@]}" || rc=$?
  echo; echo "── Зведення розкладки (node e2e/layout/summary.mjs) ──"
  node e2e/layout/summary.mjs || true
  return "$rc"
}

SERVER_PORTS=""
has e2e && SERVER_PORTS="$SERVER_PORTS $E2E_API_PORT"
has layout && SERVER_PORTS="$SERVER_PORTS $LAYOUT_API_PORT"
has types   && lane types   "Типи"       run_types
has unit    && lane unit    "Модульні"   run_unit
has content && lane content "Вміст ігор" run_content
JAVA_FIRST=""
if has api; then lane api "API (mvn test)" run_api; JAVA_FIRST=api
elif has pitest || [ -n "$SERVER_PORTS" ]; then lane compile "Збірка API" run_compile; JAVA_FIRST=compile; fi
COMPILED=""; [ "$JAVA_FIRST" != compile ] || COMPILED=compile
has pitest  && lane pitest  "Мутації (PITest)" run_pitest "$JAVA_FIRST" "$COMPILED"
[ -z "$SERVER_PORTS" ] || lane servers "Тестові API" run_servers "$JAVA_FIRST" "$COMPILED"
has e2e     && lane e2e     "Браузер (BDD)"  run_e2e    "" servers
# After e2e, not beside it: two browser runs at once on one Mac starve each other (a page too slow for a check is
# a false red). On GitHub they are on machines of their own.
has layout  && lane layout  "Розкладка"      run_layout "$(has e2e && echo e2e)" servers
N=${#K[@]}
[ "$N" -gt 0 ] || { warn "Нічого не вибрано"; exit 2; }

idx_of() { local i; for ((i = 0; i < N; i++)); do [ "${K[i]}" != "$1" ] || { echo "$i"; return; }; done; echo -1; }
rc_of() { cat "$LOGS/$1.rc" 2>/dev/null || true; }   # empty — not done; 0 — green; skip; other — red
# Seconds until a lane is over: running — its estimate less what passed; waiting — after the latest of what it waits for.
left_of() {
  local i="$1" r d j w=0 own
  r="$(rc_of "${K[i]}")"; [ -z "$r" ] || { echo 0; return; }
  own="$(estimate "${K[i]}")"
  if [ -n "${PID[i]}" ]; then own=$((own - (SECONDS - T0[i]))); [ "$own" -ge 5 ] || own=5; echo "$own"; return; fi
  for d in ${AFTER[i]} ${NEEDS[i]}; do j="$(idx_of "$d")"; [ "$j" -lt 0 ] || { r="$(left_of "$j")"; [ "$r" -le "$w" ] || w=$r; }; done
  echo $((w + own))
}

ESTIMATE_ALL=0; for ((i = 0; i < N; i++)); do l="$(left_of "$i")"; [ "$l" -le "$ESTIMATE_ALL" ] || ESTIMATE_ALL=$l; done
plan=()
for ((i = 0; i < N; i++)); do
  w=""; [ -z "${AFTER[i]}${NEEDS[i]}" ] || w=" ${C_DIM}(після: $(echo ${AFTER[i]} ${NEEDS[i]} | tr ' ' '\n' | sort -u | tr '\n' ' '| sed 's/ $//'))${C_OFF}"
  plan+=("${LABEL[i]} ~$(took "$(estimate "${K[i]}")")$w")
done
! has layout || plan+=("${C_DIM}розкладка: $DEVICES${C_OFF}")
if [ "$SCOPE" = changed ]; then plan+=("${C_DIM}обсяг: лише зміни (проти origin/$BRANCH і робочої теки)${C_OFF}")
else plan+=("${C_DIM}обсяг: повний регрес${C_OFF}"); fi
banner "$C_CYN" "План: тут · паралельно · $([ "$SCOPE" = changed ] && echo "лише зміни" || echo "повний регрес") · разом ~$(took "$ESTIMATE_ALL")" "${plan[@]}"
if [ "$ASSUME_YES" != 1 ] && [ "$TTY" = 1 ]; then
  printf '\n  %sEnter — почати, q — вийти%s\n' "$C_B" "$C_OFF" >/dev/tty
  while true; do menu_keys; case "$MENU_KEY" in enter) break ;; quit) menu_quit ;; esac; done
fi

rm -rf "$LOGS"; mkdir -p "$LOGS"
cleanup() {
  local p c
  for ((c = 0; c < N; c++)); do [ -z "${PID[c]}" ] || [ -n "$(rc_of "${K[c]}")" ] || kill_tree "${PID[c]}"; done
  if [ -f "$LOGS/servers.pids" ]; then while read -r p; do kill_tree "$p"; done <"$LOGS/servers.pids"; fi
  [ "${LIVE:-0}" = 0 ] || tput cnorm 2>/dev/null || true
}
kill_tree() { local c; for c in $(pgrep -P "$1" 2>/dev/null); do kill_tree "$c"; done; kill "$1" 2>/dev/null || true; }
trap cleanup EXIT
trap 'exit 130' INT TERM

start_lane() {
  local i="$1" key="${K[$1]}"
  T0[i]=$SECONDS
  ( set +e; ( set -e; "${FN[i]}" ) >"$LOGS/$key.log" 2>&1 </dev/null; echo $? >"$LOGS/$key.rc" ) &
  PID[i]=$!
}
now_of() { # the last line a lane said, without colours
  tail -c 3000 "$LOGS/$1.log" 2>/dev/null | LC_ALL=C tr '\r' '\n' | LC_ALL=C sed $'s/\x1b\\[[0-9;?]*[A-Za-z]//g' | LC_ALL=C grep -v '^[[:space:]]*$' | tail -1 | LC_ALL=C sed -e 's/^[[:space:]]*//' -e 's/^\[INFO\] //' || true
}
# How far a lane has got, from its log: «тест 12/180 · ApiTest.x» (mvn: api/…/support/TestProgress), «23/80 ·
# ✗ 1» (Playwright), «@pulsar/game · ✓ 140» (node --test), else its last line. Failures so far in red.
progress_of() {
  local log="$LOGS/$1.log" total done bad ws now
  [ -f "$log" ] || return 0
  case "$1" in
    api|pitest)
      # Four JVMs side by side (surefire forkCount): the last line of each — «ApiTest 12/29 · BddPaying2Test 7/41 …».
      now="$(LC_ALL=C grep -a '^▶ [0-9]* ' "$log" | awk '{ last[$2] = $3 " " $4 } END { for (j in last) printf "%s%s", (n++ ? " · " : ""), last[j] }' | sed 's/Test / /g')"
      bad="$(LC_ALL=C grep -ac '^✗ ' "$log" || true)"
      [ -n "$now" ] || now="$(LC_ALL=C grep -aE '^\[INFO\] (--- |Running |Building )' "$log" | tail -1 | sed -e 's/^\[INFO\] //' -e 's/^--- //' -e 's/Running com\.pulsarkids\.api\./клас /')"
      ;;
    e2e|layout)
      total="$(LC_ALL=C grep -aoE 'Running [0-9]+ tests?' "$log" | tail -1 | grep -oE '[0-9]+' || true)"
      done="$(LC_ALL=C grep -acE '^ +(✓|✘|-|ok|x) +[0-9]+ ' "$log" || true)"
      bad="$(LC_ALL=C grep -acE '^ +(✘|x) +[0-9]+ ' "$log" || true)"
      [ -z "$total" ] || now="$done/$total · $(LC_ALL=C grep -aE '^ +(✓|✘|-) +[0-9]+ ' "$log" | tail -1 | sed -E 's/^ +(✓|✘|-) +[0-9]+ +//' | cut -c1-70)"
      ;;
    unit)
      ws="$(LC_ALL=C grep -aoE '^> @pulsar/[a-z0-9-]+' "$log" | tail -1 | sed 's/^> //')"
      done="$(LC_ALL=C grep -acE '^ *(ok [0-9]+|✔)' "$log" || true)"
      bad="$(LC_ALL=C grep -acE '^ *(not ok [0-9]+|✖)' "$log" || true)"
      [ "${done:-0}" = 0 ] || now="${ws:+$ws · }✓ $done"
      ;;
  esac
  [ -n "${now:-}" ] || now="$(now_of "$1")"
  if [ "${bad:-0}" -gt 0 ] 2>/dev/null; then printf '%s · %s✗ %s%s' "$now" "$C_RED" "$bad" "$C_CYN"; else printf '%s' "$now"; fi
}
COLS="$({ stty size </dev/tty; } 2>/dev/null | cut -d' ' -f2 || true)"; [ "${COLS:-0}" -ge 40 ] || COLS=110
LIVE=0; [ -t 1 ] && LIVE=1
DRAWN=0 SAID=""
draw() {
  local i r rows=() head left=0 l text state=""
  for ((i = 0; i < N; i++)); do l="$(left_of "$i")"; [ "$l" -le "$left" ] || left=$l; done
  head="⏳ тести · $(took $((SECONDS - START))) · до кінця ~$(took "$left")"
  for ((i = 0; i < N; i++)); do
    r="$(rc_of "${K[i]}")"
    if [ "$r" = 0 ]; then rows+=("${C_GRN}  ✓ ${LABEL[i]}${C_OFF} ${C_DIM}· $(took "$(cat "$LOGS/${K[i]}.took")")${C_OFF}"); state="$state ✓${K[i]}"
    elif [ "$r" = skip ]; then rows+=("${C_DIM}  – ${LABEL[i]} — пропущено: не вийшло те, на що чекав${C_OFF}"); state="$state –${K[i]}"
    elif [ -n "$r" ]; then rows+=("${C_RED}  ✗ ${LABEL[i]} · $(took "$(cat "$LOGS/${K[i]}.took")")${C_OFF}"); state="$state ✗${K[i]}"
    elif [ -n "${PID[i]}" ]; then
      text="  ● ${LABEL[i]} · $(took $((SECONDS - T0[i]))) · ще ~$(took "$(left_of "$i")") · $(progress_of "${K[i]}")"
      rows+=("${C_CYN}${text:0:$((COLS - 2))}${C_OFF}"); state="$state ●${K[i]}"
    else rows+=("${C_DIM}  · ${LABEL[i]} — чекає${C_OFF}"); state="$state ·${K[i]}"; fi
  done
  if [ "$LIVE" = 1 ]; then
    [ "$DRAWN" = 0 ] || printf '\033[%dA\033[J' "$DRAWN"
    printf '%s%s%s\n' "$C_B" "$head" "$C_OFF"; printf '%s\n' "${rows[@]}"
    DRAWN=$((N + 1))
  elif [ "$state" != "$SAID" ]; then
    # A log (deploy.sh's run_step): a «▶» line when something changed — it shows it as the step's progress.
    SAID="$state"; echo "▶ ${head#⏳ } ·$state"
  fi
}

START=$SECONDS
# The Mac must not fall asleep mid-run (a test that once «took» 40 minutes was a nap): no idle sleep while this runs.
# A closed lid on battery still sleeps — keep it open, or on power.
command -v caffeinate >/dev/null 2>&1 && { caffeinate -i -w $$ & } 2>/dev/null
[ "$LIVE" = 0 ] || tput civis 2>/dev/null || true
while true; do
  pending=0
  for ((i = 0; i < N; i++)); do
    r="$(rc_of "${K[i]}")"
    if [ -n "$r" ]; then
      [ -f "$LOGS/${K[i]}.took" ] || echo $((SECONDS - T0[i])) >"$LOGS/${K[i]}.took"
      continue
    fi
    pending=1
    [ -z "${PID[i]}" ] || continue
    go=1
    for d in ${AFTER[i]} ${NEEDS[i]}; do j="$(idx_of "$d")"; [ "$j" -lt 0 ] || [ -n "$(rc_of "$d")" ] || go=0; done
    [ "$go" = 1 ] || continue
    for d in ${NEEDS[i]}; do j="$(idx_of "$d")"; [ "$j" -lt 0 ] || [ "$(rc_of "$d")" = 0 ] || go=skip; done
    if [ "$go" = skip ]; then echo skip >"$LOGS/${K[i]}.rc"; echo 0 >"$LOGS/${K[i]}.took"; else start_lane "$i"; fi
  done
  draw
  [ "$pending" = 1 ] || break
  sleep 1
done
[ "$LIVE" = 0 ] || tput cnorm 2>/dev/null || true

# ---- the outcome ------------------------------------------------------------------------------------------------
red=0 lines=()
for ((i = 0; i < N; i++)); do
  r="$(rc_of "${K[i]}")" t="$(cat "$LOGS/${K[i]}.took" 2>/dev/null || echo 0)"
  case "$r" in
    0) remember "${K[i]}" "$t"; lines+=("${C_GRN}✓${C_OFF} ${LABEL[i]} ${C_DIM}· $(took "$t")${C_OFF}") ;;
    skip) red=1; lines+=("${C_DIM}– ${LABEL[i]} — пропущено${C_OFF}") ;;
    *) red=1; lines+=("${C_RED}✗${C_OFF} ${LABEL[i]} ${C_DIM}· $(took "$t") · .test-runs/last/${K[i]}.log${C_OFF}") ;;
  esac
done
for ((i = 0; i < N; i++)); do
  r="$(rc_of "${K[i]}")"
  [ "$r" != 0 ] && [ "$r" != skip ] || continue
  printf '\n%s── %s: кінець логу (.test-runs/last/%s.log) ──%s\n' "$C_RED$C_B" "${LABEL[i]}" "${K[i]}" "$C_OFF"
  if [ "${K[i]}" = layout ]; then sed -n '/── Зведення розкладки/,$p' "$LOGS/layout.log" | head -60
  else tail -40 "$LOGS/${K[i]}.log"; fi
done
has e2e && lines+=("${C_DIM}звіт браузера: cd game && npx playwright show-report${C_OFF}")
has layout && lines+=("${C_DIM}звіт розкладки зі знімками: cd game && npx playwright show-report playwright-report/layout${C_OFF}")
if [ "$red" = 0 ]; then banner "$C_GRN" "ЗЕЛЕНЕ за $(took $((SECONDS - START)))" "${lines[@]}"; exit 0; fi
banner "$C_RED" "ЧЕРВОНЕ за $(took $((SECONDS - START)))" "${lines[@]}"
exit 1
}
