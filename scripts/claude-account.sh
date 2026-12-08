#!/usr/bin/env bash
# Перемикач акаунтів Claude (macOS): консоль (Claude Code), сайт claude.ai і програма Claude.app.
#
#   ./claude-account.sh            інтерактивне меню: ↑/↓ — вибір, Enter — обрати, q — вийти
#   ./claude-account.sh 1|2|3      одразу перемкнути все (консоль, сайт, розширення, програму) на акаунт 1, 2 чи 3
#   ./claude-account.sh status     хто де увійшов
#   ./claude-account.sh save       запам'ятати поточні входи (без перемикання)
#
# Акаунти:
#   1) hello@pulsarkids.com — організація Pulsarkids (Team)
#   2) hello@pulsarkids.com — особистий акаунт (та сама пошта, інша організація:
#      при вході в браузері оберіть особисту організацію, у застосунку — в меню організацій)
#   3) Gmail — вхід через SSO (`claude auth login --sso`); пошту скрипт спитає один раз
#   Акаунти з однією поштою скрипт розрізняє за організацією (organizationUuid).
#
# «Де перемкнути?» — галочки (усі ввімкнені): консоль, сайт claude.ai, розширення Claude
# в Chrome, програма на компі.
#
# Як працює
#   Сайт: кожному акаунту відповідає свій профіль Chrome (скрипт спитає один раз, запам'ятає
#   у ~/.claude-accounts/<акаунт>/chrome-profile) — перемикання відкриває claude.ai в ньому.
#   Розширення: вхід лежить у сховищі розширення в профілі Chrome. Скрипт закриває Chrome,
#   підставляє сховище потрібного акаунта і відкриває Chrome з тими самими вкладками.
#   Консоль: токени — у Keychain («Claude Code-credentials»), профіль — у ~/.claude.json
#   (.oauthAccount). Для кожного акаунта скрипт тримає копію токенів у Keychain
#   (сервіс «claude-account-switch») і профіль у ~/.claude-accounts/<акаунт>/.
#   Застосунок: вхід живе у ~/Library/Application Support/Claude (cookies, сховища
#   сторінки, config.json з oauth). Скрипт закриває застосунок, зберігає ці файли
#   поточного акаунта, ставить файли потрібного і відкриває застосунок знову.
#   Кеші, vm_bundles і сесії Claude Code в застосунку спільні — їх не чіпаємо.
#   Перший раз для нового акаунта застосунок відкриється без входу: увійдіть, і при
#   наступному перемиканні вхід збережеться.
#   Перед кожним перемиканням поточний вхід зберігається заново, бо Claude оновлює
#   токени. `claude auth logout` не викликаємо: він відкликає токени на сервері.
set -euo pipefail
trap '[[ -t 1 ]] && tput cnorm 2>/dev/null; true' EXIT

# ---- акаунти: мітка | пошта | спосіб входу (normal|sso) ----
LABELS=(pulsarkids personal gmail)
TITLES=("Pulsarkids (Team)" "Особистий" "Gmail (SSO)")
DEFAULT_EMAILS=("hello@pulsarkids.com" "hello@pulsarkids.com" "")
LOGIN_MODES=(normal normal sso)

KC_SVC="Claude Code-credentials"
KC_ACCT="$USER"
STORE_SVC="claude-account-switch"
CFG="$HOME/.claude.json"
DIR="$HOME/.claude-accounts"
APP_NAME="Claude"
APP_DIR="$HOME/Library/Application Support/Claude"
# what holds the desktop app's sign-in
APP_ITEMS=("config.json" "Cookies" "Cookies-journal" "Local Storage" "Session Storage" "IndexedDB" "WebStorage")

die()  { echo "✗ $*" >&2; exit 1; }
info() { echo "  $*"; }
[[ "$(uname)" == Darwin ]] || die "скрипт лише для macOS"
command -v jq >/dev/null || die "потрібен jq (brew install jq)"
command -v claude >/dev/null || die "немає команди claude"
mkdir -p "$DIR"; chmod 700 "$DIR"

idx_of() { local i; for i in "${!LABELS[@]}"; do [[ "${LABELS[$i]}" == "$1" ]] && { echo "$i"; return; }; done; return 1; }

email_of() {  # remembered email of a label (or the default one)
  local i; i=$(idx_of "$1")
  if [[ -f "$DIR/$1/email" ]]; then cat "$DIR/$1/email"; else echo "${DEFAULT_EMAILS[$i]}"; fi
}

acct_field() { [[ -f "$DIR/$1/cli-account.json" ]] && jq -r ".$2 // empty" "$DIR/$1/cli-account.json" || true; }
uuid_of() { acct_field "$1" accountUuid; }
org_of()  { acct_field "$1" organizationUuid; }

# labels whose account uuid matches (several when one person has several organizations)
labels_by_uuid() { local l; for l in "${LABELS[@]}"; do [[ -n "$1" && "$(uuid_of "$l")" == "$1" ]] && echo "$l"; done; return 0; }

# ---------------- console (Claude Code) ----------------
cli_email() { [[ -f "$CFG" ]] && jq -r '.oauthAccount.emailAddress // empty' "$CFG" || true; }
cli_org()   { [[ -f "$CFG" ]] && jq -r '.oauthAccount.organizationUuid // empty' "$CFG" || true; }
cli_org_name() { [[ -f "$CFG" ]] && jq -r '.oauthAccount.organizationName // empty' "$CFG" || true; }

cli_label() {  # which label the console is signed in to: email + organization
  local l e o; e=$(cli_email); o=$(cli_org)
  [[ -n "$e" ]] || return 1
  for l in "${LABELS[@]}"; do
    [[ "$(email_of "$l")" == "$e" && -n "$o" && "$(org_of "$l")" == "$o" ]] && { echo "$l"; return; }
  done
  return 1
}

cli_save_current() {  # [label] — without it, only a known sign-in is saved
  local email label creds
  email=$(cli_email)
  [[ -n "$email" ]] || return 0
  label="${1:-}"
  [[ -n "$label" ]] || label=$(cli_label) || { info "консоль: $email ($(cli_org_name)) — ще не прив'язано до пункту, не зберігаю"; return 0; }
  creds=$(security find-generic-password -s "$KC_SVC" -a "$KC_ACCT" -w 2>/dev/null) || return 0
  mkdir -p "$DIR/$label"; chmod 700 "$DIR/$label"
  security add-generic-password -U -s "$STORE_SVC" -a "$label" -w "$creds"
  jq '.oauthAccount' "$CFG" > "$DIR/$label/cli-account.json"
  echo "$email" > "$DIR/$label/email"
  chmod 600 "$DIR/$label/cli-account.json" "$DIR/$label/email"
}

cli_login() {  # sign in to a label for the first time
  local label="$1" i email mode args=()
  i=$(idx_of "$label"); email=$(email_of "$label"); mode="${LOGIN_MODES[$i]}"
  if [[ -z "$email" ]]; then
    read -r -p "  Пошта для «${TITLES[$i]}»: " email
    [[ "$email" == *@* ]] || die "це не пошта"
    mkdir -p "$DIR/$label"; echo "$email" > "$DIR/$label/email"
  fi
  [[ "$mode" == sso ]] && args+=(--sso)
  echo "→ Консоль: вхід у $email у браузері${args[*]:+ (SSO)}…"
  claude auth login "${args[@]+"${args[@]}"}" --email "$email"
  local got other; got=$(cli_email)
  if other=$(cli_label) && [[ "$other" != "$label" ]]; then
    local j; j=$(idx_of "$other")
    echo "⚠ Ви увійшли в «${TITLES[$j]}» ($(cli_org_name)), а не в «${TITLES[$i]}»."
    echo "  Запустіть ще раз і в браузері оберіть іншу організацію."
    cli_save_current "$other"
    exit 1
  fi
  if [[ "$got" != "$email" ]]; then
    echo "⚠ увійшли як «$got», а чекали «$email». Запам'ятовую цю пошту для «${TITLES[$i]}»."
  fi
  cli_save_current "$label"
}

cli_switch() {
  local target="$1" creds tmp
  if [[ "$(cli_label || true)" == "$target" ]]; then info "консоль: вже тут"; return; fi
  cli_save_current
  if creds=$(security find-generic-password -s "$STORE_SVC" -a "$target" -w 2>/dev/null) \
     && [[ -f "$DIR/$target/cli-account.json" ]]; then
    cp "$CFG" "$CFG.switch-backup"
    tmp=$(mktemp "$CFG.XXXX")
    jq --slurpfile a "$DIR/$target/cli-account.json" '.oauthAccount = $a[0]' "$CFG" > "$tmp"
    chmod 600 "$tmp"; mv "$tmp" "$CFG"
    security add-generic-password -U -s "$KC_SVC" -a "$KC_ACCT" -w "$creds"
  else
    cli_login "$target"
  fi
  info "консоль: $(cli_email) — $(cli_org_name)"
}

# ---------------- desktop app (Claude.app) ----------------
app_running() { pgrep -xq "$APP_NAME"; }
app_uuid()    { [[ -f "$APP_DIR/config.json" ]] && jq -r '.lastKnownAccountUuid // empty' "$APP_DIR/config.json" || true; }
app_signed_in() { [[ -f "$APP_DIR/config.json" ]] && jq -e '."oauth:tokenCacheV2" // ."oauth:tokenCache"' "$APP_DIR/config.json" >/dev/null 2>&1; }

app_current_label() {
  local cands last=""
  app_signed_in || return 1
  [[ -f "$DIR/app-current" ]] && last=$(cat "$DIR/app-current")
  cands=$(labels_by_uuid "$(app_uuid)")
  # one person, several organizations: the uuid is the same, so trust what we switched to last
  if [[ -n "$cands" ]]; then
    if [[ -n "$last" ]] && grep -qx "$last" <<<"$cands"; then echo "$last"; else head -1 <<<"$cands"; fi
    return
  fi
  [[ -n "$last" ]] && echo "$last" || return 1
}

app_quit() {
  app_running || return 0
  echo "→ Закриваю Claude.app…"
  osascript -e "quit app \"$APP_NAME\"" >/dev/null 2>&1 || true
  local n=0
  while app_running; do
    sleep 1; n=$((n+1))
    if (( n == 20 )); then
      confirm "  Застосунок не закривається. Закрити примусово?" || die "скасовано"
      pkill -x "$APP_NAME" || true; sleep 2
    fi
  done
}

app_save() {  # copy the app's sign-in into the label's snapshot
  local label="$1" snap="$DIR/$1/app" it
  rm -rf "$snap"; mkdir -p "$snap"; chmod 700 "$DIR/$label" "$snap"
  for it in "${APP_ITEMS[@]}"; do
    [[ -e "$APP_DIR/$it" ]] && ditto "$APP_DIR/$it" "$snap/$it"
  done
  return 0
}

app_restore() {  # put the label's snapshot in place (or leave the app signed out)
  local label="$1" snap="$DIR/$1/app" it
  for it in "${APP_ITEMS[@]}"; do rm -rf "${APP_DIR:?}/$it"; done
  if [[ -d "$snap" ]]; then
    for it in "${APP_ITEMS[@]}"; do [[ -e "$snap/$it" ]] && ditto "$snap/$it" "$APP_DIR/$it"; done
    return 0
  fi
  return 1
}

app_switch() {
  local target="$1" cur
  [[ -d "$APP_DIR" ]] || { info "застосунок: не встановлено / не запускався — пропускаю"; return; }
  cur=$(app_current_label || true)
  if [[ "$cur" == "$target" ]]; then info "застосунок: вже тут"; return; fi
  app_quit
  if [[ -n "$cur" ]]; then
    app_save "$cur"
  elif app_signed_in; then
    # signed in, but we don't know as whom: keep it aside rather than lose it
    local keep="$DIR/_app-unknown-$(date +%Y%m%d-%H%M%S)"
    mkdir -p "$keep"; for it in "${APP_ITEMS[@]}"; do [[ -e "$APP_DIR/$it" ]] && ditto "$APP_DIR/$it" "$keep/$it"; done
    info "застосунок: невідомий вхід збережено в $keep"
  fi
  local i; i=$(idx_of "$target")
  if app_restore "$target"; then
    echo "$target" > "$DIR/app-current"
    open -a "$APP_NAME"
    info "застосунок: ${TITLES[$i]} — $(email_of "$target")"
    return
  fi
  # same email saved under another label: reuse that sign-in, only the organization differs
  local sib="" l
  for l in "${LABELS[@]}"; do
    [[ "$l" != "$target" && "$(email_of "$l")" == "$(email_of "$target")" && -d "$DIR/$l/app" ]] && { sib="$l"; break; }
  done
  if [[ -n "$sib" ]]; then
    app_restore "$sib"
    echo "$target" > "$DIR/app-current"
    open -a "$APP_NAME"
    echo "→ Застосунок відкрито з входом $(email_of "$target")."
    echo "  Перший раз оберіть організацію «${TITLES[$i]}» у меню акаунта (ліворуч унизу)."
    echo "  Вибір збережеться сам при наступному перемиканні."
  else
    echo "$target" > "$DIR/app-current"
    open -a "$APP_NAME"
    echo "→ Застосунок відкрито без входу. Увійдіть у «${TITLES[$i]}» $(email_of "$target")"
    [[ "${LOGIN_MODES[$i]}" == sso ]] && echo "  (Continue with SSO / Google)."
    echo "  Вхід збережеться сам при наступному перемиканні."
  fi
}

# ---------------- website (claude.ai in Chrome) ----------------
# Each account has its own Chrome profile; switching the site opens claude.ai in it.
CHROME_APP="Google Chrome"
CHROME_STATE="$HOME/Library/Application Support/Google/Chrome/Local State"
WEB_URL="https://claude.ai/new"

chrome_profiles() {  # dir<TAB>name<TAB>email
  [[ -f "$CHROME_STATE" ]] || return 0
  jq -r '.profile.info_cache | to_entries | sort_by(.key)[] | "\(.key)\t\(.value.name)\t\(.value.user_name // "")"' "$CHROME_STATE"
}

web_profile_of() { [[ -f "$DIR/$1/chrome-profile" ]] && cat "$DIR/$1/chrome-profile" || true; }

web_choose_profile() {  # ask once which Chrome profile belongs to the label
  local label="$1" i dirs=() opts=() d n e def=0 k=0 want
  i=$(idx_of "$label"); want=$(email_of "$label")
  while IFS=$'\t' read -r d n e; do
    dirs+=("$d"); opts+=("$(pad "$n" 18) ${e:-—}")
    [[ -n "$want" && "$e" == "$want" ]] && def=$k
    [[ -z "$want" || $def == 0 ]] && [[ "$label" == pulsarkids && "$n" == *[Pp]ulsar* ]] && def=$k
    k=$((k + 1))
  done < <(chrome_profiles)
  (( ${#dirs[@]} )) || { info "сайт: у Chrome немає профілів — відкриваю звичайним вікном"; echo ""; return; }
  echo "У якому профілі Chrome відкривати claude.ai для «${TITLES[$i]}»? (спитаю один раз)" >&2
  pick "$def" "${opts[@]}" >&2
  (( PICK >= 0 )) || exit 0
  mkdir -p "$DIR/$label"; echo "${dirs[PICK]}" > "$DIR/$label/chrome-profile"
  echo "${dirs[PICK]}"
}

web_switch() {
  local target="$1" prof i; i=$(idx_of "$target")
  [[ -d "/Applications/$CHROME_APP.app" ]] || { open "$WEB_URL"; info "сайт: відкрито в браузері за замовчуванням"; return; }
  prof=$(web_profile_of "$target")
  [[ -n "$prof" ]] || prof=$(web_choose_profile "$target")
  if [[ -n "$prof" ]]; then
    open -na "$CHROME_APP" --args --profile-directory="$prof" "$WEB_URL"
    info "сайт: claude.ai у профілі Chrome «$(chrome_profiles | awk -F'\t' -v d="$prof" '$1==d{print $2}')»"
  else
    open -a "$CHROME_APP" "$WEB_URL"
  fi
  # one sign-in, several organizations: the site remembers the last one per browser
  local l
  for l in "${LABELS[@]}"; do
    if [[ "$l" != "$target" && "$(email_of "$l")" == "$(email_of "$target")" && "$(web_profile_of "$l")" == "$prof" ]]; then
      info "      якщо claude.ai відкрився не в «${TITLES[$i]}» — перемкніть організацію в меню акаунта (ліворуч унизу)"
      break
    fi
  done
  return 0
}

# ---------------- Claude in Chrome (the extension) ----------------
# The extension keeps its sign-in in chrome.storage of the profile it is installed in.
# Chrome locks that storage while running, so: quit Chrome, swap it, start Chrome again
# with the same tabs.
EXT_ID="fcoeoabgfenejglbffodgkkbkcdhcgfn"
CHROME_DIR="$HOME/Library/Application Support/Google/Chrome"
EXT_STORE="Local Extension Settings/$EXT_ID"

ext_profiles() {  # Chrome profiles that have the extension installed
  local d
  for d in "$CHROME_DIR"/Default "$CHROME_DIR"/Profile*; do
    [[ -d "$d/Extensions/$EXT_ID" ]] && basename "$d"
  done
  return 0
}

chrome_running() { pgrep -xq "Google Chrome"; }

chrome_quit() {
  chrome_running || return 0
  echo "→ Закриваю Chrome (відкриється знову з тими самими вкладками)…"
  osascript -e 'quit app "Google Chrome"' >/dev/null 2>&1 || true
  local n=0
  while chrome_running; do
    sleep 1; n=$((n + 1))
    if (( n == 20 )); then
      confirm "  Chrome не закривається (можливо, питає про завантаження). Закрити примусово?" || die "скасовано"
      pkill -x "Google Chrome" || true; sleep 2
    fi
  done
}

ext_current_label() {
  [[ -f "$DIR/ext-current" ]] && { cat "$DIR/ext-current"; return; }
  local opts=() i
  for i in "${!LABELS[@]}"; do opts+=("$(pad "${TITLES[$i]}" 20) $(email_of "${LABELS[$i]}")"); done
  opts+=("Не знаю / ніхто не увійшов")
  echo "Під яким акаунтом зараз розширення Claude в Chrome? (спитаю один раз)" >&2
  pick 0 "${opts[@]}" >&2
  (( PICK >= 0 )) || exit 0
  (( PICK < ${#LABELS[@]} )) && echo "${LABELS[PICK]}"
  return 0
}

ext_switch() {
  local target="$1" cur prof profs=() was_running=0 i; i=$(idx_of "$target")
  while IFS= read -r prof; do [[ -n "$prof" ]] && profs+=("$prof"); done < <(ext_profiles)
  (( ${#profs[@]} )) || { info "розширення: у Chrome не встановлено — пропускаю"; return 0; }
  cur=$(ext_current_label)
  if [[ "$cur" == "$target" ]]; then info "розширення: вже тут"; return 0; fi
  if [[ -z "$cur" && ! -d "$DIR/$target/chrome-ext/${profs[0]}" ]]; then
    # we don't know whose sign-in is there and have nothing to put instead: keep it
    echo "$target" > "$DIR/ext-current"; chmod 600 "$DIR/ext-current"
    info "розширення: не чіпаю (невідомо, чий вхід). Якщо в бічній панелі не «${TITLES[$i]}», увійдіть там —"
    info "             з наступного перемикання вхід зберігатиметься сам"
    return 0
  fi
  chrome_running && was_running=1
  chrome_quit
  for prof in "${profs[@]}"; do
    local live="$CHROME_DIR/$prof/$EXT_STORE" mine="$DIR/$target/chrome-ext/$prof"
    if [[ -n "$cur" ]]; then
      rm -rf "$DIR/$cur/chrome-ext/$prof"; mkdir -p "$DIR/$cur/chrome-ext"
      [[ -d "$live" ]] && ditto "$live" "$DIR/$cur/chrome-ext/$prof"
    elif [[ -d "$live" ]]; then
      local keep="$DIR/_ext-unknown-$(date +%Y%m%d-%H%M%S)/$prof"
      mkdir -p "$(dirname "$keep")"; ditto "$live" "$keep"
      info "розширення: невідомий вхід збережено в $keep"
    fi
    rm -rf "$live"
    [[ -d "$mine" ]] && ditto "$mine" "$live"
  done
  echo "$target" > "$DIR/ext-current"
  chmod -R go-rwx "$DIR" 2>/dev/null || true
  if (( was_running )); then open -a "Google Chrome" --args --restore-last-session; else open -a "Google Chrome"; fi
  if [[ -d "$DIR/$target/chrome-ext/${profs[0]}" ]]; then
    info "розширення: ${TITLES[$i]} — $(email_of "$target")"
  else
    echo "→ Розширення Claude відкриється без входу: увійдіть у «${TITLES[$i]}» $(email_of "$target")."
    echo "  Вхід збережеться сам при наступному перемиканні."
  fi
}

# ---------------- UI ----------------
warn_cli_sessions() {
  if pgrep -xq claude; then
    echo "⚠ Працюють сесії Claude Code в терміналі. Вони лишаться на старому акаунті до перезапуску,"
    echo "  і можуть перезаписати токен. Краще їх закрити."
    confirm "  Продовжити?" || exit 1
  fi
}

status() {
  local a; a=$(app_current_label || true)
  local c; c=$(cli_label || true)
  echo "Консоль:     $(cli_email || true) — $(cli_org_name)${c:+  [${TITLES[$(idx_of "$c")]}]}"
  if app_signed_in; then if [[ -n "$a" ]]; then echo "Застосунок:  $(email_of "$a")  [${TITLES[$(idx_of "$a")]}]"; else echo "Застосунок:  увійшли (акаунт ще не визначено)"; fi
  else echo "Застосунок:  без входу"; fi
  local x=""; [[ -f "$DIR/ext-current" ]] && x=$(cat "$DIR/ext-current")
  if [[ -n "$x" ]]; then echo "Розширення:  $(email_of "$x")  [${TITLES[$(idx_of "$x")]}]"; else echo "Розширення:  ще не визначено"; fi
}

switch_to() {  # label cli web ext app  (1 = switch there)
  local target="$1" do_cli="$2" do_web="$3" do_ext="$4" do_app="$5" i; i=$(idx_of "$target")
  echo "→ Перемикаю на ${TITLES[$i]}"
  if [[ "$do_cli" == 1 ]]; then
    [[ "$(cli_label || true)" == "$target" ]] || warn_cli_sessions
    cli_switch "$target"
  fi
  [[ "$do_ext" == 1 ]] && ext_switch "$target"
  [[ "$do_web" == 1 ]] && web_switch "$target"
  [[ "$do_app" == 1 ]] && app_switch "$target"
  echo "✓ Готово."
  [[ "$do_cli" == 1 ]] && echo "  Відкриті сесії Claude Code перезапустіть."
  return 0
}

# arrow-key picker: pick <default-index> <option>...  → PICK (index, -1 = quit)
# ↑/↓ or k/j move, Enter picks, a digit picks at once, q or Esc quits
PICK=-1
_pick_draw() {  # sel, options...
  local sel="$1" i=0 o; shift
  for o in "$@"; do
    if (( i == sel )); then printf '\e[2K  \e[1;36m❯ %s\e[0m\n' "$o"; else printf '\e[2K    %s\n' "$o"; fi
    i=$((i + 1))
  done
  printf '\e[2K  \e[2m↑/↓ — вибір · Enter — обрати · q — вийти\e[0m\n'
}
pick() {
  local sel="$1"; shift
  local n=$# key rest done=0
  [[ -t 0 ]] || die "меню потребує терміналу"
  tput civis 2>/dev/null || true
  _pick_draw "$sel" "$@"
  while (( ! done )); do
    IFS= read -rsn1 key || key=q
    case "$key" in
      $'\e')
        rest=""; IFS= read -rsn2 -t 1 rest || true
        case "$rest" in
          '[A'|'OA') sel=$(( (sel - 1 + n) % n )) ;;
          '[B'|'OB') sel=$(( (sel + 1) % n )) ;;
          '') sel=-1; done=1 ;;
        esac ;;
      k) sel=$(( (sel - 1 + n) % n )) ;;
      j) sel=$(( (sel + 1) % n )) ;;
      q|Q) sel=-1; done=1 ;;
      '') done=1 ;;
      [1-9]) (( key <= n )) && { sel=$((key - 1)); done=1; } ;;
    esac
    (( sel < 0 )) && break
    printf '\e[%dA' $((n + 1))
    _pick_draw "$sel" "$@"
  done
  tput cnorm 2>/dev/null || true
  PICK=$sel
}

# checkbox picker: pick_multi <option>...  (all ticked) → CHECKED[i]=0|1, returns 1 on quit
# ↑/↓ move, Space ticks, Enter confirms, q/Esc quits
CHECKED=()
_multi_draw() {  # sel, options...
  local sel="$1" i=0 o box; shift
  for o in "$@"; do
    [[ "${CHECKED[$i]}" == 1 ]] && box="\e[32m[✓]\e[0m" || box="[ ]"
    if (( i == sel )); then printf "\e[2K  \e[1;36m❯\e[0m $box \e[1;36m%s\e[0m\n" "$o"
    else printf "\e[2K    $box %s\n" "$o"; fi
    i=$((i + 1))
  done
  printf '\e[2K  \e[2m↑/↓ — рух · Пробіл — галочка · Enter — далі · q — вийти\e[0m\n'
}
pick_multi() {
  local n=$# sel=0 key rest i
  CHECKED=(); for ((i = 0; i < n; i++)); do CHECKED[i]=1; done
  [[ -t 0 ]] || die "меню потребує терміналу"
  tput civis 2>/dev/null || true
  _multi_draw "$sel" "$@"
  while true; do
    IFS= read -rsn1 key || key=q
    case "$key" in
      $'\e')
        rest=""; IFS= read -rsn2 -t 1 rest || true
        case "$rest" in
          '[A'|'OA') sel=$(( (sel - 1 + n) % n )) ;;
          '[B'|'OB') sel=$(( (sel + 1) % n )) ;;
          '') tput cnorm 2>/dev/null || true; return 1 ;;
        esac ;;
      k) sel=$(( (sel - 1 + n) % n )) ;;
      j) sel=$(( (sel + 1) % n )) ;;
      ' ') CHECKED[sel]=$(( 1 - CHECKED[sel] )) ;;
      [1-9]) (( key <= n )) && { sel=$((key - 1)); CHECKED[sel]=$(( 1 - CHECKED[sel] )); } ;;
      q|Q) tput cnorm 2>/dev/null || true; return 1 ;;
      '')
        if [[ " ${CHECKED[*]} " == *" 1 "* ]]; then tput cnorm 2>/dev/null || true; return 0; fi ;;
    esac
    printf '\e[%dA' $((n + 1))
    _multi_draw "$sel" "$@"
  done
}

pad() {  # pad by letters, not bytes (bash 3.2 printf counts bytes)
  local LC_ALL=en_US.UTF-8 t="$1"
  while (( ${#t} < $2 )); do t+=" "; done
  printf '%s' "$t"
}

confirm() {  # confirm "питання" → 0 when «Так»
  echo "$1"
  pick 1 "Так" "Ні"
  [[ $PICK == 0 ]]
}

menu() {
  echo "Claude — акаунти"
  status | sed 's/^/  /'
  echo
  local i cur opts=() def=0 e mark
  cur=$(cli_label || true)
  for i in "${!LABELS[@]}"; do
    e=$(email_of "${LABELS[$i]}"); mark=""
    [[ "${LABELS[$i]}" == "$cur" ]] && { mark="  ● зараз"; def=$(( (i + 1) % ${#LABELS[@]} )); }
    opts+=("$(pad "${TITLES[$i]}" 20) ${e:-пошту спитаю при вході}$mark")
  done
  echo "На який акаунт?"
  pick "$def" "${opts[@]}"
  (( PICK >= 0 )) || exit 0
  local target="${LABELS[PICK]}"
  echo "Де перемкнути?"
  pick_multi "Консоль (Claude Code)" "Сайт claude.ai (Chrome)" "Розширення Claude в Chrome" "Програма на компі (Claude.app)" || exit 0
  switch_to "$target" "${CHECKED[0]}" "${CHECKED[1]}" "${CHECKED[2]}" "${CHECKED[3]}"
}

case "${1:-}" in
  "")            menu ;;
  status)        status ;;
  save)          cli_save_current; a=$(app_current_label || true); [[ -n "$a" ]] && app_save "$a"; status ;;
  [0-9])         (( $1 >= 1 && $1 <= ${#LABELS[@]} )) || die "немає акаунта $1"; switch_to "${LABELS[$1-1]}" 1 1 1 1 ;;
  -h|--help|help) sed -n '2,34p' "$0" ;;
  *)             die "невідома команда: $1 (див. $0 help)" ;;
esac
