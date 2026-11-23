#!/usr/bin/env bash
#
# Android emulators for Pulsar Kids — an interactive console app: create and
# start devices (phones, tablets, foldables), open the site or the game in the
# device's Chrome, and poke the device while watching how the page behaves
# (rotation, slow network, reduced motion, font size, screenshots, video).
#
#   ./scripts/android.sh
#
# Local servers are reached through `adb reverse`, so the device opens
# http://localhost:4321 (game) and http://localhost:4322 (site) exactly as the
# Mac does — start them with ./scripts/dev.sh, or let this script do it.
#
# Needs the Android SDK command-line tools, emulator and platform-tools in
# ~/Library/Android/sdk (or $ANDROID_HOME) and Java for sdkmanager/avdmanager.
# Written for the bash 3.2 that ships with macOS.
#

export ANDROID_HOME="${ANDROID_HOME:-$HOME/Library/Android/sdk}"
export ANDROID_SDK_ROOT="$ANDROID_HOME"
export PATH="$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/emulator:$ANDROID_HOME/platform-tools:$PATH"

SDKMANAGER="$ANDROID_HOME/cmdline-tools/latest/bin/sdkmanager"
AVDMANAGER="$ANDROID_HOME/cmdline-tools/latest/bin/avdmanager"
EMULATOR="$ANDROID_HOME/emulator/emulator"
ADB="$ANDROID_HOME/platform-tools/adb"
AVD_HOME="${ANDROID_AVD_HOME:-$HOME/.android/avd}"

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
CAPTURE_DIR="$SCRIPT_DIR/android-captures"
LOG_DIR="${TMPDIR:-/tmp}/pulsar-android"

GAME_PORT=4321
SITE_PORT=4322
API_PORT=4323
CHROME_PKG="com.android.chrome"
BOOT_TIMEOUT=300
# The emulator wants this much free disk (plus ~2 GB) before it starts; the
# 10G of a stock AVD is far more than a browser needs.
DATA_PARTITION="4G"
NO_SPACE_RETRIED=""

if [ "$(uname -m)" = "arm64" ]; then SYS_ARCH="arm64-v8a"; else SYS_ARCH="x86_64"; fi

# "API level|Android version" — newest first.
API_LEVELS=(
  "36|Android 16"
  "35|Android 15"
  "34|Android 14"
  "33|Android 13"
  "31|Android 12"
  "30|Android 11"
)

# "avdmanager device id|what it is" — see `avdmanager list device -c` for all.
DEVICE_PROFILES=(
  "small_phone|Малий телефон (4.6\", 720×1280)"
  "medium_phone|Середній телефон (6.4\", 1080×2400)"
  "pixel_8|Pixel 8 (6.2\", 1080×2400)"
  "pixel_9_pro_xl|Pixel 9 Pro XL (6.8\", 1344×2992)"
  "pixel_fold|Pixel Fold (складаний, 7.6\")"
  "Nexus 7 2013|Nexus 7 — малий планшет (7\", 1200×1920)"
  "medium_tablet|Середній планшет (10\", 2560×1600)"
  "pixel_tablet|Pixel Tablet (11\", 2560×1600)"
)

if [ -t 1 ]; then
  B=$'\033[1m'; D=$'\033[2m'; G=$'\033[32m'; R=$'\033[31m'; Y=$'\033[33m'; C=$'\033[36m'; N=$'\033[0m'
else
  B=""; D=""; G=""; R=""; Y=""; C=""; N=""
fi

ok()   { echo "${G}✅  $*${N}"; }
warn() { echo "${Y}⚠️   $*${N}"; }
err()  { echo "${R}❌  $*${N}"; }
info() { echo "${C}$*${N}"; }
rule() { echo "${D}──────────────────────────────────────────────────────${N}"; }

trap 'echo; exit 0' INT

# ── Input ────────────────────────────────────────────────────────────────────

# ask "question" ["default"] → $ANSWER
ask() {
  if [ -n "${2:-}" ]; then printf "%s [%s]: " "$1" "$2"; else printf "%s: " "$1"; fi
  IFS= read -r ANSWER || { echo; exit 0; }
  [ -z "$ANSWER" ] && ANSWER="${2:-}"
}

confirm() {
  ask "$1 (y/n)" "${2:-n}"
  case "$ANSWER" in y|Y|yes|т|Т|так) return 0 ;; *) return 1 ;; esac
}

pause() { printf "\n${D}Enter — далі…${N}"; IFS= read -r _ || exit 0; }

# menu "title" "option 1" "option 2" … → $CHOICE (1-based; 0 = back)
menu() {
  local title="$1" i=1 opt
  shift
  echo ""
  echo "${B}$title${N}"
  for opt in "$@"; do
    printf "  ${C}%2d)${N} %s\n" "$i" "$opt"
    i=$((i + 1))
  done
  printf "  ${C}%2d)${N} %s\n" 0 "${MENU_BACK:-Назад}"
  while :; do
    printf "› "
    IFS= read -r CHOICE || { echo; exit 0; }
    case "$CHOICE" in
      ""|*[!0-9]*) ;;
      *) [ "$CHOICE" -le "$#" ] && return 0 ;;
    esac
    echo "  Введи число від 0 до $#."
  done
}

# ── Devices ──────────────────────────────────────────────────────────────────

load_avds() {
  AVDS=()
  local line
  while IFS= read -r line; do
    case "$line" in ""|INFO*|WARNING*|ERROR*|*"|"*) continue ;; esac
    AVDS+=("$line")
  done < <("$EMULATOR" -list-avds 2>/dev/null)
}

# "pixel_8, API 34" for an AVD, from its config.ini (no device name when the
# AVD was made without a profile).
avd_desc() {
  local dir cfg dev api
  dir=$(sed -n 's/^path=//p' "$AVD_HOME/$1.ini" 2>/dev/null)
  cfg="${dir:-$AVD_HOME/$1.avd}/config.ini"
  [ -f "$cfg" ] || return 0
  dev=$(sed -n 's/^hw\.device\.name *= *//p' "$cfg" | head -1)
  api=$(sed -n 's/^image\.sysdir\.1 *= *//p' "$cfg" | sed -n 's/.*android-\([0-9A-Za-z.]*\).*/\1/p' | head -1)
  echo "${dev:+$dev, }API ${api:-?}"
}

avd_config() {
  local dir
  dir=$(sed -n 's/^path=//p' "$AVD_HOME/$1.ini" 2>/dev/null)
  echo "${dir:-$AVD_HOME/$1.avd}/config.ini"
}

# set_config <config.ini> <key> <value>
set_config() {
  [ -f "$1" ] || return 0
  grep -v "^$2 *=" "$1" > "$1.tmp" && mv "$1.tmp" "$1"
  echo "$2=$3" >> "$1"
}

# avdmanager creates AVDs with the GPU off — every frame is then drawn by the
# Mac's CPU, and the page crawls. Turn on the host GPU and give the device the
# memory of a current phone. Returns 0 when the config was changed.
tune_avd() {
  local cfg ram=2048
  cfg=$(avd_config "$1")
  [ -f "$cfg" ] || return 1
  grep -q '^hw\.gpu\.enabled *= *yes' "$cfg" && grep -q '^hw\.gpu\.mode *= *host' "$cfg" && return 1
  [ "$(sysctl -n hw.memsize 2>/dev/null || echo 0)" -ge 16000000000 ] && ram=4096
  set_config "$cfg" hw.gpu.enabled yes
  set_config "$cfg" hw.gpu.mode host
  set_config "$cfg" hw.ramSize "${ram}M"
  set_config "$cfg" hw.cpu.ncore 4
  set_config "$cfg" vm.heapSize 512M
  return 0
}

# Everything adb sees: running emulators (also the ones still booting) and
# phones on a cable. Fills RUN_SERIALS / RUN_NAMES.
load_running() {
  RUN_SERIALS=(); RUN_NAMES=()
  local serial state name
  while read -r serial state; do
    case "$serial" in
      emulator-*)
        name=$("$ADB" -s "$serial" emu avd name 2>/dev/null </dev/null | head -1 | tr -d '\r')
        ;;
      *)
        [ "$state" = "device" ] || continue
        name="📲 $("$ADB" -s "$serial" shell getprop ro.product.model 2>/dev/null </dev/null | tr -d '\r')"
        ;;
    esac
    RUN_SERIALS+=("$serial"); RUN_NAMES+=("${name:-?}")
  done < <("$ADB" devices 2>/dev/null | awk 'NR > 1 && NF >= 2 { print $1, $2 }')
}

# The serial of a running AVD, by its name.
serial_of() {
  local i=0
  load_running
  while [ "$i" -lt "${#RUN_SERIALS[@]}" ]; do
    if [ "${RUN_NAMES[$i]}" = "$1" ]; then echo "${RUN_SERIALS[$i]}"; return 0; fi
    i=$((i + 1))
  done
  return 1
}

is_emulator() { case "$SERIAL" in emulator-*) return 0 ;; *) return 1 ;; esac; }

# Choose one of the running devices → $SERIAL, $SERIAL_NAME
pick_device() {
  load_running
  local n="${#RUN_SERIALS[@]}" i=0 labels=()
  if [ "$n" -eq 0 ]; then
    warn "Жоден пристрій не запущено — спершу «Запустити пристрій»."
    return 1
  fi
  if [ "$n" -gt 1 ]; then
    while [ "$i" -lt "$n" ]; do
      labels+=("${RUN_NAMES[$i]} ${D}(${RUN_SERIALS[$i]})${N}")
      i=$((i + 1))
    done
    menu "На якому пристрої?" "${labels[@]}"
    [ "$CHOICE" -eq 0 ] && return 1
    i=$((CHOICE - 1))
  fi
  SERIAL="${RUN_SERIALS[$i]}"; SERIAL_NAME="${RUN_NAMES[$i]}"
}

# adb reads the keyboard unless told not to — it would swallow the next answer.
dev()  { "$ADB" -s "$SERIAL" "$@" </dev/null; }
dsh()  { "$ADB" -s "$SERIAL" shell "$@" </dev/null; }

# Start an AVD (extra emulator flags after the name) and wait until Android has
# booted → $SERIAL. The emulator outlives this script.
launch_avd() {
  local name="$1" log pid waited=0 booted=""
  shift
  if SERIAL=$(serial_of "$name"); then
    SERIAL_NAME="$name"
    ok "$name уже працює ($SERIAL)."
    return 0
  fi
  mkdir -p "$LOG_DIR"
  log="$LOG_DIR/$name.log"
  if tune_avd "$name"; then
    info "⚡  Вмикаю для ${name} апаратну графіку (GPU Mac) і більше пам'яті — цей старт буде холодним."
    set -- "$@" -no-snapshot-load
  fi
  set -- "$@" -gpu host
  echo "🚀  Запускаю ${name}…  ${D}(лог: $log)${N}"
  nohup "$EMULATOR" -avd "$name" "$@" >"$log" 2>&1 &
  pid=$!
  disown "$pid" 2>/dev/null

  while [ "$waited" -lt "$BOOT_TIMEOUT" ]; do
    if ! kill -0 "$pid" 2>/dev/null; then
      echo ""
      if grep -q "Not enough space to create userdata partition" "$log"; then
        no_space "$name" "$log" "$@"
        return
      fi
      err "Емулятор зупинився під час старту. Кінець логу:"
      tail -n 15 "$log"
      return 1
    fi
    if SERIAL=$(serial_of "$name"); then
      booted=$(dsh getprop sys.boot_completed 2>/dev/null | tr -d '\r')
      [ "$booted" = "1" ] && break
    fi
    printf "\r⏳  Android завантажується… %3d с" "$waited"
    sleep 2
    waited=$((waited + 2))
  done
  echo ""
  if [ "$booted" != "1" ]; then
    err "За $BOOT_TIMEOUT с Android не завантажився — глянь у вікно емулятора й у лог."
    return 1
  fi
  SERIAL_NAME="$name"
  dsh input keyevent 82 >/dev/null 2>&1   # unlock the screen
  ok "$name готовий ($SERIAL)."
}

# The emulator refused to start: the disk has less free space than the AVD's
# data partition asks for. Offers to shrink the partition and start again.
no_space() {
  local name="$1" log="$2" cfg size
  shift 2
  cfg=$(avd_config "$name")
  size=$(sed -n 's/^disk\.dataPartition\.size *= *//p' "$cfg" 2>/dev/null | head -1)
  err "На диску замало місця для ${name}:"
  echo "    $(grep "Not enough space" "$log" | sed 's/^[A-Z]* *| *//' | tail -1)"
  echo "    Вільно на диску: $(df -h "$AVD_HOME" | awk 'NR == 2 { print $4 }')."
  # Newer images raise a too-small partition themselves, so one try is all there is.
  if [ -n "$NO_SPACE_RETRIED" ]; then
    echo "    Менший розділ даних не допоміг — звільни місце на диску або видали зайві пристрої."
    return 1
  fi
  echo "    Розділ даних пристрою — ${size:-?}; для браузера досить $DATA_PARTITION."
  confirm "Зменшити його до $DATA_PARTITION і запустити ще раз? (дані пристрою буде стерто)" y || return 1
  set_config "$cfg" disk.dataPartition.size "$DATA_PARTITION"
  NO_SPACE_RETRIED=1
  launch_avd "$name" -wipe-data
  local rc=$?
  NO_SPACE_RETRIED=""
  return $rc
}

action_start() {
  load_avds
  if [ "${#AVDS[@]}" -eq 0 ]; then
    warn "Ще немає жодного пристрою."
    confirm "Створити?" y && action_create
    return
  fi
  local labels=() name mark i
  for name in "${AVDS[@]}"; do
    mark=""
    serial_of "$name" >/dev/null && mark=" ${G}● працює${N}"
    labels+=("$name ${D}($(avd_desc "$name"))${N}$mark")
  done
  menu "Який пристрій запустити?" "${labels[@]}"
  [ "$CHOICE" -eq 0 ] && return
  name="${AVDS[$((CHOICE - 1))]}"

  local flags=()
  if ! serial_of "$name" >/dev/null; then
    menu "Як запустити $name?" \
      "Звичайний старт ${D}(швидко, зі знімка стану)${N}" \
      "Холодний старт ${D}(як після вимкнення)${N}" \
      "Стерти дані й запустити ${D}(пристрій «з коробки»)${N}"
    case "$CHOICE" in
      0) return ;;
      2) flags=(-no-snapshot-load) ;;
      3) confirm "Усі дані на $name буде стерто. Продовжити?" || return
         flags=(-wipe-data) ;;
    esac
  fi
  launch_avd "$name" ${flags[@]+"${flags[@]}"} || return
  confirm "Відкрити на ньому сайт або гру?" y && open_url_menu
}

# ── Creating a device ────────────────────────────────────────────────────────

image_dir() { echo "$ANDROID_HOME/system-images/android-$1/$2/$SYS_ARCH"; }

# Make sure the system image is on disk; downloads it (~1.5 GB) when it is not.
ensure_image() {
  local api="$1" tag="$2" pkg="system-images;android-$1;$2;$SYS_ARCH"
  if [ -d "$(image_dir "$api" "$tag")" ]; then
    ok "Образ Android API $api ($tag) уже завантажено."
    return 0
  fi
  echo "⬇️   Завантажую образ Android API $api ($tag) — близько 1.5 ГБ, це кілька хвилин…"
  yes 2>/dev/null | "$SDKMANAGER" --sdk_root="$ANDROID_HOME" --licenses >/dev/null 2>&1
  "$SDKMANAGER" --sdk_root="$ANDROID_HOME" "$pkg"
  if [ ! -d "$(image_dir "$api" "$tag")" ]; then
    err "Не вдалося завантажити $pkg — можливо, такого образу для $SYS_ARCH немає."
    echo "    Доступні: $SDKMANAGER --list | grep system-images"
    return 1
  fi
  ok "Образ завантажено."
}

action_create() {
  local labels=() entry api tag profile name default i

  for entry in "${API_LEVELS[@]}"; do
    api="${entry%%|*}"
    if [ -d "$(image_dir "$api" google_apis)" ] || [ -d "$(image_dir "$api" google_apis_playstore)" ]; then
      labels+=("${entry#*|} (API $api) ${G}✓ завантажено${N}")
    else
      labels+=("${entry#*|} (API $api) ${D}— буде завантажено${N}")
    fi
  done
  labels+=("Інша версія — ввести номер API")
  menu "Крок 1 з 3 · Версія Android" "${labels[@]}"
  [ "$CHOICE" -eq 0 ] && return
  if [ "$CHOICE" -le "${#API_LEVELS[@]}" ]; then
    api="${API_LEVELS[$((CHOICE - 1))]%%|*}"
  else
    ask "Номер API (наприклад 29)"
    api="$ANSWER"
    case "$api" in ""|*[!0-9]*) err "Це не номер API."; return ;; esac
  fi

  tag="google_apis"
  if [ ! -d "$(image_dir "$api" google_apis)" ] && [ -d "$(image_dir "$api" google_apis_playstore)" ]; then
    tag="google_apis_playstore"
  elif [ ! -d "$(image_dir "$api" google_apis)" ]; then
    menu "Який образ завантажити?" \
      "Google APIs ${D}(з Chrome; рекомендовано)${N}" \
      "Google Play ${D}(з Chrome і Play Store — Chrome можна оновити до найновішого)${N}"
    case "$CHOICE" in 0) return ;; 2) tag="google_apis_playstore" ;; esac
  fi

  labels=()
  for entry in "${DEVICE_PROFILES[@]}"; do labels+=("${entry#*|}"); done
  labels+=("Інший — ввести id профілю (avdmanager list device -c)")
  menu "Крок 2 з 3 · Тип пристрою" "${labels[@]}"
  [ "$CHOICE" -eq 0 ] && return
  if [ "$CHOICE" -le "${#DEVICE_PROFILES[@]}" ]; then
    profile="${DEVICE_PROFILES[$((CHOICE - 1))]%%|*}"
  else
    ask "Id профілю (наприклад pixel_7a)"
    profile="$ANSWER"
    [ -z "$profile" ] && return
  fi

  echo ""
  echo "${B}Крок 3 з 3 · Ім'я${N}"
  default=$(echo "${profile}_api${api}" | tr ' ' '_' | tr -cd 'A-Za-z0-9._-')
  while :; do
    ask "Ім'я пристрою (латиниця, цифри, . _ -)" "$default"
    name="$ANSWER"
    case "$name" in
      ""|*[!A-Za-z0-9._-]*) echo "  Лише латинські літери, цифри, крапка, _ і -." ;;
      *) break ;;
    esac
  done
  if [ -f "$AVD_HOME/$name.ini" ]; then
    confirm "Пристрій $name уже є — створити заново (його дані зникнуть)?" || return
    if serial_of "$name" >/dev/null; then err "$name зараз працює — спершу зупини його."; return; fi
  fi

  echo ""
  ensure_image "$api" "$tag" || return
  echo "🔨  Створюю ${name}…"
  if ! echo no | "$AVDMANAGER" create avd -n "$name" \
        -k "system-images;android-$api;$tag;$SYS_ARCH" -d "$profile" --force; then
    err "avdmanager не зміг створити пристрій (див. повідомлення вище)."
    return
  fi
  # The Mac's keyboard types into the device.
  set_config "$(avd_config "$name")" hw.keyboard yes
  set_config "$(avd_config "$name")" disk.dataPartition.size "$DATA_PARTITION"
  tune_avd "$name"
  ok "Пристрій $name створено."

  if confirm "Запустити його зараз?" y; then
    launch_avd "$name" || return
    confirm "Відкрити на ньому сайт або гру?" y && open_url_menu
  fi
}

# ── Opening the site and the game ────────────────────────────────────────────

port_up() { curl -s -o /dev/null --max-time 2 "http://localhost:$1" 2>/dev/null; }

# Chrome's first-run screens (welcome, sign-in) would cover the page.
prepare_chrome() {
  dsh "echo 'chrome --disable-fre --no-first-run --no-default-browser-check' > /data/local/tmp/chrome-command-line" >/dev/null 2>&1
  dsh am set-debug-app --persistent "$CHROME_PKG" >/dev/null 2>&1
}

open_url() {
  prepare_chrome
  echo "🌐  Відкриваю $1 на ${SERIAL_NAME}…"
  if dsh pm path "$CHROME_PKG" >/dev/null 2>&1; then
    dsh am start -a android.intent.action.VIEW -d "$1" "$CHROME_PKG" >/dev/null 2>&1
  else
    warn "На пристрої немає Chrome (образ без Google APIs) — відкриваю у стандартному браузері."
    dsh am start -a android.intent.action.VIEW -d "$1" >/dev/null 2>&1
  fi
}

# Make localhost:<port> on the device mean this Mac; start the dev server in a
# new Terminal window when it is not running. $1 — what dev.sh calls it.
open_local() {
  local what="$1" port="$2" waited=0
  if ! port_up "$port"; then
    warn "Локальний сервер на порту $port не відповідає."
    if confirm "Запустити «./scripts/dev.sh ${what}» у новому вікні Terminal?" y; then
      osascript -e "tell application \"Terminal\" to do script \"'$SCRIPT_DIR/dev.sh' $what\"" >/dev/null
      while ! port_up "$port" && [ "$waited" -lt 180 ]; do
        printf "\r⏳  Чекаю на сервер… %3d с" "$waited"
        sleep 2
        waited=$((waited + 2))
      done
      echo ""
      port_up "$port" || warn "Сервер досі мовчить — перевір вікно Terminal. Сторінку відкрию, онови її згодом."
    fi
  fi
  # The game's own /api goes through the Vite proxy; the site's links lead to the game.
  for p in "$GAME_PORT" "$SITE_PORT" "$API_PORT"; do
    dev reverse "tcp:$p" "tcp:$p" >/dev/null 2>&1
  done
  open_url "http://localhost:$port"
}

# Works on $SERIAL — call pick_device (or launch_avd) first.
open_url_menu() {
  menu "Що відкрити на $SERIAL_NAME?" \
    "Гра — локально ${D}(localhost:$GAME_PORT)${N}" \
    "Сайт — локально ${D}(localhost:$SITE_PORT)${N}" \
    "Сайт — pulsarkids.com" \
    "Гра — pulsarkids.com/play" \
    "Кабінет батьків — pulsarkids.com/parents" \
    "Інша адреса"
  case "$CHOICE" in
    0) return ;;
    1) open_local game "$GAME_PORT" ;;
    2) open_local site "$SITE_PORT" ;;
    3) open_url "https://pulsarkids.com" ;;
    4) open_url "https://pulsarkids.com/play/login" ;;
    5) open_url "https://pulsarkids.com/parents/parent-login" ;;
    6) ask "Адреса"
       [ -z "$ANSWER" ] && return
       case "$ANSWER" in http://*|https://*) ;; *) ANSWER="https://$ANSWER" ;; esac
       open_url "$ANSWER" ;;
  esac
  echo "${D}    DevTools для цієї сторінки: пункт «DevTools» у головному меню.${N}"
}

action_open() { pick_device && open_url_menu; }

# ── Device tools ─────────────────────────────────────────────────────────────

emulator_only() {
  is_emulator && return 0
  warn "Це працює лише на емуляторі, а $SERIAL_NAME — справжній пристрій."
  return 1
}

tool_network() {
  emulator_only || return
  menu "Мережа на $SERIAL_NAME" \
    "Без обмежень" \
    "LTE ${D}(до 100 Мбіт/с)${N}" \
    "3G ${D}(~384 кбіт/с, затримка 35–200 мс)${N}" \
    "EDGE ${D}(~240 кбіт/с, затримка 80–400 мс)${N}" \
    "GPRS ${D}(~40 кбіт/с, затримка 150–550 мс)${N}" \
    "Офлайн ${D}(Wi-Fi і мобільні дані вимкнено)${N}"
  local speed="" delay=""
  case "$CHOICE" in
    0) return ;;
    1) speed=full; delay=none ;;
    2) speed=lte;  delay=none ;;
    3) speed=umts; delay=umts ;;
    4) speed=edge; delay=edge ;;
    5) speed=gprs; delay=gprs ;;
    6) dsh svc wifi disable; dsh svc data disable
       ok "Пристрій офлайн. (localhost і далі відкривається — він іде через adb, не через мережу.)"
       return ;;
  esac
  dsh svc wifi enable; dsh svc data enable
  dev emu network speed "$speed" >/dev/null
  dev emu network delay "$delay" >/dev/null
  ok "Мережа: швидкість $speed, затримка $delay."
  [ "$speed" != "full" ] && echo "${D}    Обмеження діє на інтернет пристрою; localhost через adb reverse воно не сповільнює —
    для локальної сторінки вмикай Throttling у DevTools.${N}"
}

tool_animations() {
  menu "Системні анімації на $SERIAL_NAME" \
    "Звичайні (1×)" \
    "Вимкнені ${D}— Chrome повідомляє сторінці prefers-reduced-motion: reduce${N}" \
    "Повільні (5×) ${D}— лише анімації самого Android${N}"
  local scale
  case "$CHOICE" in 0) return ;; 1) scale=1 ;; 2) scale=0 ;; 3) scale=5 ;; esac
  for key in window_animation_scale transition_animation_scale animator_duration_scale; do
    dsh settings put global "$key" "$scale"
  done
  ok "Масштаб анімацій: ${scale}×. Онови сторінку, щоб вона це побачила."
}

tool_font() {
  menu "Розмір шрифту на $SERIAL_NAME" "Малий (0.85)" "Звичайний (1.0)" "Великий (1.15)" "Найбільший (1.3)"
  local scale
  case "$CHOICE" in 0) return ;; 1) scale=0.85 ;; 2) scale=1.0 ;; 3) scale=1.15 ;; 4) scale=1.3 ;; esac
  dsh settings put system font_scale "$scale"
  ok "Розмір шрифту: $scale."
}

tool_screenshot() {
  mkdir -p "$CAPTURE_DIR"
  local file="$CAPTURE_DIR/$(date +%Y%m%d-%H%M%S)-$(echo "$SERIAL_NAME" | tr -cd 'A-Za-z0-9._-').png"
  if dev exec-out screencap -p > "$file" && [ -s "$file" ]; then
    ok "Знімок: $file"
    open -R "$file" 2>/dev/null
  else
    rm -f "$file"
    err "Не вдалося зняти екран."
  fi
}

tool_record() {
  ask "Скільки секунд записувати (до 180)" 15
  local secs="$ANSWER" file remote="/sdcard/pulsar-record.mp4"
  case "$secs" in ""|*[!0-9]*) err "Це не число."; return ;; esac
  [ "$secs" -gt 180 ] && secs=180
  mkdir -p "$CAPTURE_DIR"
  file="$CAPTURE_DIR/$(date +%Y%m%d-%H%M%S)-$(echo "$SERIAL_NAME" | tr -cd 'A-Za-z0-9._-').mp4"
  echo "🔴  Записую $secs с — працюй із пристроєм…"
  if dsh screenrecord --time-limit "$secs" "$remote" && dev pull "$remote" "$file" >/dev/null 2>&1; then
    dsh rm -f "$remote"
    ok "Відео: $file"
    open -R "$file" 2>/dev/null
  else
    err "Запис не вдався (на деяких образах screenrecord недоступний)."
  fi
}

action_tools() {
  pick_device || return
  local night touches
  while :; do
    menu "Інструменти · $SERIAL_NAME ${D}($SERIAL)${N}" \
      "Повернути екран ${D}(портрет ↔ ландшафт)${N}" \
      "Мережа ${D}(LTE / 3G / EDGE / офлайн)${N}" \
      "Анімації ${D}(звичайні / вимкнені / повільні)${N}" \
      "Темна ↔ світла тема" \
      "Розмір шрифту" \
      "Показувати дотики ${D}(увімк. / вимк. — зручно для відео)${N}" \
      "Знімок екрана" \
      "Записати відео екрана" \
      "Оновити сторінку" \
      "Очистити дані Chrome ${D}(кеш, вхід, localStorage)${N}" \
      "Відкрити сайт / гру"
    case "$CHOICE" in
      0) return ;;
      1) if emulator_only; then dev emu rotate >/dev/null; ok "Повернуто."; fi ;;
      2) tool_network ;;
      3) tool_animations ;;
      4) night=$(dsh cmd uimode night 2>/dev/null | tr -d '\r')
         case "$night" in
           *yes*) dsh cmd uimode night no  >/dev/null; ok "Світла тема." ;;
           *)     dsh cmd uimode night yes >/dev/null; ok "Темна тема." ;;
         esac ;;
      5) tool_font ;;
      6) touches=$(dsh settings get system show_touches 2>/dev/null | tr -d '\r')
         if [ "$touches" = "1" ]; then
           dsh settings put system show_touches 0; ok "Дотики приховано."
         else
           dsh settings put system show_touches 1; ok "Дотики видно."
         fi ;;
      7) tool_screenshot ;;
      8) tool_record ;;
      9) dsh input keyevent KEYCODE_F5 >/dev/null 2>&1; ok "Сторінку оновлено." ;;
      10) if confirm "Стерти всі дані Chrome на $SERIAL_NAME?"; then
            dsh pm clear "$CHROME_PKG" >/dev/null && ok "Дані Chrome стерто."
          fi ;;
      11) open_url_menu ;;
    esac
  done
}

# ── DevTools, stopping, deleting ─────────────────────────────────────────────

action_devtools() {
  echo ""
  echo "🔧  chrome://inspect/#devices — сторінка з пристрою з'явиться там під назвою пристрою; тисни «inspect»."
  if ! osascript -e 'tell application "Google Chrome"' -e 'activate' \
        -e 'open location "chrome://inspect/#devices"' -e 'end tell' >/dev/null 2>&1; then
    warn "Не вдалося відкрити Chrome автоматично — встав адресу в Chrome на Mac сам."
  fi
  echo "${D}    Там само: Performance (FPS і кадри анімацій), CPU throttling 4×/6× (слабкий планшет),
    Network throttling (працює й для localhost).${N}"
}

# Processes of the emulators themselves — also the ones adb no longer sees.
emulator_pids() { pgrep -f 'qemu-system-.* -avd ' 2>/dev/null; }

# Stop one emulator: ask it politely, then kill the process if it will not go.
kill_emulator() {
  local serial="$1" pid waited=0
  pid=$(lsof -nP -iTCP:"${serial#emulator-}" -sTCP:LISTEN -t 2>/dev/null | head -1)
  "$ADB" -s "$serial" emu kill >/dev/null 2>&1 </dev/null
  while [ "$waited" -lt 10 ]; do
    if [ -n "$pid" ]; then
      kill -0 "$pid" 2>/dev/null || return 0
    else
      "$ADB" devices 2>/dev/null | grep -q "^$serial[[:space:]]" || return 0
    fi
    sleep 1
    waited=$((waited + 1))
  done
  [ -n "$pid" ] || return 1
  kill -9 "$pid" 2>/dev/null
  sleep 1
  ! kill -0 "$pid" 2>/dev/null
}

action_stop() {
  load_running
  local i=0 labels=() idx=() pids
  while [ "$i" -lt "${#RUN_SERIALS[@]}" ]; do
    case "${RUN_SERIALS[$i]}" in
      emulator-*) labels+=("${RUN_NAMES[$i]} ${D}(${RUN_SERIALS[$i]})${N}"); idx+=("$i") ;;
    esac
    i=$((i + 1))
  done
  pids=$(emulator_pids)
  if [ "${#labels[@]}" -eq 0 ] && [ -z "$pids" ]; then warn "Жоден емулятор не працює."; return; fi
  labels+=("Усі — примусово ${D}(kill -9 усіх процесів емулятора, також завислих)${N}")
  menu "Який емулятор зупинити?" "${labels[@]}"
  [ "$CHOICE" -eq 0 ] && return
  if [ "$CHOICE" -gt "${#idx[@]}" ]; then
    for i in ${idx[@]+"${idx[@]}"}; do "$ADB" -s "${RUN_SERIALS[$i]}" emu kill >/dev/null 2>&1 </dev/null; done
    sleep 2
    pids=$(emulator_pids)
    [ -n "$pids" ] && kill -9 $pids 2>/dev/null
    sleep 1
    if [ -z "$(emulator_pids)" ]; then ok "Усі емулятори зупинено."; else err "Деякі процеси емулятора ще живі: $(emulator_pids | tr '\n' ' ')"; fi
  else
    i="${idx[$((CHOICE - 1))]}"
    echo "🛑  Зупиняю ${RUN_NAMES[$i]}…"
    if kill_emulator "${RUN_SERIALS[$i]}"; then
      ok "${RUN_NAMES[$i]} зупинено."
    else
      err "${RUN_NAMES[$i]} не зупиняється — спробуй пункт «Усі — примусово»."
    fi
  fi
}

# Delete one AVD with its data; a running one is stopped first.
delete_avd() {
  local name="$1" serial dir
  if serial=$(serial_of "$name"); then
    echo "🛑  ${name} працює — зупиняю…"
    kill_emulator "$serial" || { err "Не вдалося зупинити ${name} — не видаляю."; return 1; }
  fi
  dir=$(sed -n 's/^path=//p' "$AVD_HOME/$name.ini" 2>/dev/null)
  "$AVDMANAGER" delete avd -n "$name" >/dev/null 2>&1
  # avdmanager leaves the files behind when the AVD's config is broken.
  case "${dir:-$AVD_HOME/$name.avd}" in
    */"$name.avd") rm -rf "${dir:-$AVD_HOME/$name.avd}" ;;
  esac
  rm -f "$AVD_HOME/$name.ini"
  if [ -e "$AVD_HOME/$name.ini" ] || [ -d "$AVD_HOME/$name.avd" ]; then
    err "Не вдалося видалити ${name}."
    return 1
  fi
  ok "${name} видалено."
}

action_delete() {
  load_avds
  if [ "${#AVDS[@]}" -eq 0 ]; then warn "Немає жодного пристрою."; return; fi
  local labels=() name mark
  for name in "${AVDS[@]}"; do
    mark=""
    serial_of "$name" >/dev/null && mark=" ${G}● працює${N}"
    labels+=("$name ${D}($(avd_desc "$name"))${N}$mark")
  done
  [ "${#AVDS[@]}" -gt 1 ] && labels+=("Усі пристрої")
  menu "Який пристрій видалити?" "${labels[@]}"
  [ "$CHOICE" -eq 0 ] && return
  if [ "$CHOICE" -gt "${#AVDS[@]}" ]; then
    confirm "Видалити всі ${#AVDS[@]} пристроїв разом з їхніми даними?" || return
    for name in "${AVDS[@]}"; do delete_avd "$name"; done
    return
  fi
  name="${AVDS[$((CHOICE - 1))]}"
  if serial_of "$name" >/dev/null; then
    confirm "${name} зараз працює. Зупинити й видалити разом з усіма даними?" || return
  else
    confirm "Видалити ${name} разом з усіма його даними?" || return
  fi
  delete_avd "$name"
}

# ── Main ─────────────────────────────────────────────────────────────────────

check_sdk() {
  local missing=""
  [ -x "$EMULATOR" ]   || missing="$missing emulator"
  [ -x "$ADB" ]        || missing="$missing platform-tools"
  [ -x "$AVDMANAGER" ] || missing="$missing cmdline-tools;latest"
  if [ -n "$missing" ]; then
    err "В Android SDK ($ANDROID_HOME) бракує:$missing"
    echo "    Command-line tools: https://developer.android.com/studio#command-line-tools-only"
    echo "    Розпакуй у $ANDROID_HOME/cmdline-tools/latest, далі:"
    echo "      sdkmanager \"platform-tools\" \"emulator\""
    exit 1
  fi
  if ! java -version >/dev/null 2>&1; then
    err "Потрібна Java (для sdkmanager і avdmanager): brew install openjdk@21"
    exit 1
  fi
  "$ADB" start-server >/dev/null 2>&1
}

header() {
  local i=0 game site
  [ -t 1 ] && clear
  echo "${B}🪐  Pulsar Kids • Android-пристрої${N}  ${D}Mac $(uname -m) → $SYS_ARCH${N}"
  rule
  load_running
  if [ "${#RUN_SERIALS[@]}" -eq 0 ]; then
    echo "  Пристрої:  ${D}жоден не запущено${N}"
  else
    while [ "$i" -lt "${#RUN_SERIALS[@]}" ]; do
      if [ "$i" -eq 0 ]; then printf "  Пристрої:  "; else printf "             "; fi
      echo "${G}●${N} ${RUN_NAMES[$i]} ${D}(${RUN_SERIALS[$i]})${N}"
      i=$((i + 1))
    done
  fi
  if port_up "$GAME_PORT"; then game="${G}працює${N}"; else game="${D}не запущено${N}"; fi
  if port_up "$SITE_PORT"; then site="${G}працює${N}"; else site="${D}не запущено${N}"; fi
  echo "  Сервери:   гра :$GAME_PORT $game   ·   сайт :$SITE_PORT $site"
  rule
}

main() {
  check_sdk
  while :; do
    header
    MENU_BACK="Вихід" menu "Що робимо?" \
      "Запустити пристрій" \
      "Створити новий пристрій ${D}(версія Android, тип, ім'я)${N}" \
      "Відкрити сайт / гру на пристрої" \
      "Інструменти ${D}(поворот, мережа, анімації, тема, знімок, відео)${N}" \
      "DevTools ${D}(chrome://inspect на Mac)${N}" \
      "Зупинити емулятор ${D}(також примусово, якщо завис)${N}" \
      "Видалити пристрій ${D}(один або всі; запущений спершу зупинить)${N}"
    case "$CHOICE" in
      0) echo "👋  Емулятори, що працюють, лишаються відкритими."; exit 0 ;;
      1) action_start ;;
      2) action_create ;;
      3) action_open ;;
      4) action_tools; continue ;;
      5) action_devtools ;;
      6) action_stop ;;
      7) action_delete ;;
    esac
    pause
  done
}

main
