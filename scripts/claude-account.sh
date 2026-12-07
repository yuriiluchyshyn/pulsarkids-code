#!/usr/bin/env bash
# Перемикач акаунтів Claude Code (macOS).
#
#   ./claude-account.sh              меню: список акаунтів і вибір
#   ./claude-account.sh list         збережені акаунти (* — поточний)
#   ./claude-account.sh current      хто зараз увійшов
#   ./claude-account.sh save         запам'ятати поточний акаунт
#   ./claude-account.sh add          увійти ще в один акаунт (браузер) і запам'ятати його
#   ./claude-account.sh use <email>  перемкнутися (можна частину пошти: ./claude-account.sh use tinykits)
#   ./claude-account.sh remove <email>
#
# Як працює: Claude Code тримає токени в Keychain («Claude Code-credentials»),
# а профіль акаунта — у ~/.claude.json (.oauthAccount). Скрипт зберігає ці дві
# речі для кожного акаунта: токени — у Keychain (сервіс «claude-account-switch»),
# профіль без токенів — у ~/.claude-accounts/<email>.json, і підставляє їх при
# перемиканні. Перед кожним перемиканням поточний акаунт зберігається заново,
# бо Claude оновлює токени, і старий збережений токен міг уже згоріти.
# `claude auth logout` скрипт не викликає — він відкликає токени на сервері.
#
# Після перемикання перезапустіть відкриті сесії Claude Code (вони тримають старий акаунт у пам'яті).
set -euo pipefail

KC_SVC="Claude Code-credentials"
KC_ACCT="$USER"
STORE_SVC="claude-account-switch"
CFG="$HOME/.claude.json"
DIR="$HOME/.claude-accounts"

die() { echo "✗ $*" >&2; exit 1; }
need() { command -v "$1" >/dev/null || die "потрібен $1 (brew install $1)"; }
need jq
need security
[[ "$(uname)" == Darwin ]] || die "скрипт лише для macOS"
[[ -f "$CFG" ]] || die "немає $CFG — спершу запустіть claude і увійдіть"

mkdir -p "$DIR"; chmod 700 "$DIR"

cur_email() { jq -r '.oauthAccount.emailAddress // empty' "$CFG"; }

kc_read()  { security find-generic-password -s "$1" -a "$2" -w 2>/dev/null; }
kc_write() { security add-generic-password -U -s "$1" -a "$2" -w "$3"; }

saved_emails() { for f in "$DIR"/*.json; do [[ -e "$f" ]] && basename "$f" .json; done; }

save_current() {
  local email creds
  email=$(cur_email)
  [[ -n "$email" ]] || { echo "• зараз ніхто не увійшов — нічого зберігати"; return 0; }
  creds=$(kc_read "$KC_SVC" "$KC_ACCT") || die "у Keychain немає «$KC_SVC» — увійдіть у claude"
  kc_write "$STORE_SVC" "$email" "$creds"
  jq '.oauthAccount' "$CFG" > "$DIR/$email.json"
  chmod 600 "$DIR/$email.json"
  echo "✓ збережено: $email"
}

resolve() {  # повна пошта або її унікальна частина
  local q="$1" hits=()
  [[ -f "$DIR/$q.json" ]] && { echo "$q"; return; }
  while IFS= read -r e; do [[ "$e" == *"$q"* ]] && hits+=("$e"); done < <(saved_emails)
  [[ ${#hits[@]} -eq 1 ]] || die "«$q»: знайдено ${#hits[@]} акаунтів. Дивіться: $0 list"
  echo "${hits[0]}"
}

warn_running() {
  if pgrep -qx claude 2>/dev/null; then
    echo "⚠ Зараз працюють сесії claude. Перемкнути можна, але вони лишаться на старому акаунті до перезапуску,"
    echo "  а оновлення їхніх токенів може перезаписати перемикання. Краще закрити їх перед цим."
    read -r -p "  Продовжити? [y/N] " a; [[ "$a" == [yYтТ]* ]] || exit 1
  fi
}

use_account() {
  local target creds tmp
  target=$(resolve "$1")
  [[ "$target" == "$(cur_email)" ]] && { echo "• вже на $target"; return; }
  warn_running
  save_current
  creds=$(kc_read "$STORE_SVC" "$target") || die "токени для $target не знайдено — зробіть: $0 add"
  cp "$CFG" "$CFG.switch-backup"
  tmp=$(mktemp "$CFG.XXXX")
  jq --slurpfile a "$DIR/$target.json" '.oauthAccount = $a[0]' "$CFG" > "$tmp"
  chmod 600 "$tmp"; mv "$tmp" "$CFG"
  kc_write "$KC_SVC" "$KC_ACCT" "$creds"
  echo "✓ тепер: $target"
  claude auth status 2>/dev/null | jq -r '"  claude бачить: \(.email // "?") (\(.loggedIn))"' || true
}

add_account() {
  warn_running
  save_current
  echo "→ Зараз відкриється вхід у браузері. Увійдіть в ІНШИЙ акаунт."
  claude auth login
  save_current
}

remove_account() {
  local t; t=$(resolve "$1")
  security delete-generic-password -s "$STORE_SVC" -a "$t" >/dev/null 2>&1 || true
  rm -f "$DIR/$t.json"
  echo "✓ забуто: $t (поточний вхід у claude не змінено)"
}

list_accounts() {
  local cur; cur=$(cur_email)
  local any=0
  while IFS= read -r e; do
    any=1
    local org; org=$(jq -r '.organizationName // ""' "$DIR/$e.json")
    [[ "$e" == "$cur" ]] && printf '* %s  %s\n' "$e" "$org" || printf '  %s  %s\n' "$e" "$org"
  done < <(saved_emails)
  [[ $any == 1 ]] || echo "(немає збережених акаунтів — $0 save)"
}

menu() {
  local list=() i=1 e
  while IFS= read -r e; do list+=("$e"); done < <(saved_emails)
  echo "Поточний: $(cur_email || echo '—')"
  for e in "${list[@]+"${list[@]}"}"; do printf '  %d) %s\n' $i "$e"; i=$((i+1)); done
  echo "  a) додати акаунт   s) зберегти поточний   q) вийти"
  read -r -p "Вибір: " c
  case "$c" in
    q|"") exit 0 ;;
    a) add_account ;;
    s) save_current ;;
    *[!0-9]*) die "невідомий вибір" ;;
    *) (( c >= 1 && c <= ${#list[@]} )) || die "немає пункту $c"; use_account "${list[c-1]}" ;;
  esac
}

case "${1:-}" in
  "")      menu ;;
  list|ls) list_accounts ;;
  current) cur_email ;;
  save)    save_current ;;
  add)     add_account ;;
  use)     [[ -n "${2:-}" ]] || die "вкажіть акаунт: $0 use <email>"; use_account "$2" ;;
  remove|rm) [[ -n "${2:-}" ]] || die "вкажіть акаунт"; remove_account "$2" ;;
  -h|--help|help) sed -n '2,20p' "$0" ;;
  *) die "невідома команда: $1 (див. $0 help)" ;;
esac
