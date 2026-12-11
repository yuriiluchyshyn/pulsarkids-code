#!/usr/bin/env bash
# The look and the menus shared by scripts/aws/deploy.sh and scripts/test.sh: colours, one line per outcome,
# a framed banner, and the ↑/↓ menus (bash 3.2, as on macOS). Sourced, never run.
# ━━ [2/6] Block · ✓ done · • what happens · ⚠ worth a look · ✗ stopped here.

# Colours only on a terminal (and never with NO_COLOR): a log or CI gets the plain text.
if { [ -t 1 ] || [ -n "${FORCE_COLOR:-}" ]; } && [ -z "${NO_COLOR:-}" ]; then
  C_B=$'\033[1m' C_DIM=$'\033[2m' C_RED=$'\033[31m' C_GRN=$'\033[32m' C_YEL=$'\033[33m' C_BLU=$'\033[34m' C_CYN=$'\033[36m' C_ORG=$'\033[38;5;208m' C_OFF=$'\033[0m'
else
  C_B='' C_DIM='' C_RED='' C_GRN='' C_YEL='' C_BLU='' C_CYN='' C_ORG='' C_OFF=''
fi

took() { local s=$(( $1 )); if [ "$s" -lt 60 ]; then printf '%d с' "$s"; else printf '%d хв %02d с' $((s / 60)) $((s % 60)); fi; }

ok()   { printf '  %s✓%s %s\n' "$C_GRN" "$C_OFF" "$*"; }
info() { printf '  %s•%s %s\n' "$C_BLU" "$C_OFF" "$*"; }
note() { printf '  %s%s%s\n' "$C_DIM" "$*" "$C_OFF"; }
warn() { printf '  %s⚠  %s%s\n' "$C_YEL" "$*" "$C_OFF"; }
# Something only the owner can do by hand (Brevo's editor…): orange, with what to do.
manual() { printf '  %s✋ Зробіть руками: %s%s\n' "$C_ORG$C_B" "$*" "$C_OFF"; }
fail() { printf '  %s✗  %s%s\n' "$C_RED$C_B" "$*" "$C_OFF" >&2; }
banner() { # colour, title, lines…
  local c="$1" t="$2"; shift 2
  printf '\n%s┏━━ %s%s\n' "$c$C_B" "$t" "$C_OFF"
  local l; for l in "$@"; do printf '%s┃%s  %s\n' "$c" "$C_OFF" "$l"; done
  printf '%s┗━━%s\n' "$c$C_B" "$C_OFF"
}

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
