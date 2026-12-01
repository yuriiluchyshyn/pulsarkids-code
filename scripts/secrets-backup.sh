#!/usr/bin/env bash
# An encrypted copy of the project's secrets (WonderKids/.secrets: SECRETS_KEY, JWT_SECRET, every service's key).
#
#   scripts/secrets-backup.sh                    a copy into ~/PulsarKidsKeys (deploy.sh does it before every deploy)
#   scripts/secrets-backup.sh <folder>           a copy into another folder: a flash drive, a password manager's
#   scripts/secrets-backup.sh --set-pass         the passphrase, once: it goes to this Mac's Keychain
#   scripts/secrets-backup.sh --has-pass         whether it is there
#   scripts/secrets-backup.sh --list <file>      what is inside (nothing is written to the disk)
#   scripts/secrets-backup.sh --restore <file> <empty folder>
#
# Every copy is opened right after it is made. In ~/PulsarKidsKeys the newest 30 are kept. The passphrase must also be
# written down elsewhere (a lost Mac takes its Keychain with it), and must NOT be the one of the database's backups:
# whoever has both has the children's data (docs/architecture/backups.md).
set -euo pipefail
cd "$(dirname "$0")/.."
SECRETS="${SECRETS_DIR:-$PWD/../.secrets}"
OWN="${SECRETS_BACKUP_DIR:-$HOME/PulsarKidsKeys}"
SERVICE="${SECRETS_KEYCHAIN:-pulsar-secrets-backup}"
KEEP=30
CIPHER=(-aes-256-cbc -pbkdf2 -iter 600000)

stop() { echo "✗ $*" >&2; exit 1; }
kept() { security find-generic-password -s "$SERVICE" -w 2>/dev/null; }
pass() { # into PASS: the Keychain's, else typed (another Mac)
  if [ -n "${SECRETS_PASS:-}" ]; then PASS="$SECRETS_PASS"; return; fi
  PASS="$(kept || true)"
  [ -z "$PASS" ] || return 0
  { : </dev/tty; } 2>/dev/null || stop "Немає пароля копії ключів. Один раз: scripts/secrets-backup.sh --set-pass"
  read -r -s -p "Пароль копії ключів: " PASS </dev/tty; echo >/dev/tty
}
opened() { PASS="$PASS" openssl enc -d "${CIPHER[@]}" -pass env:PASS -in "$1"; }
set_pass() {
  local one two
  echo "Пароль копії ключів (від 16 знаків). Запиши його в менеджер паролів: без нього копію не відкрити." >/dev/tty
  read -r -s -p "Пароль: " one </dev/tty; echo >/dev/tty
  read -r -s -p "Ще раз: " two </dev/tty; echo >/dev/tty
  [ "$one" = "$two" ] || stop "Паролі різні"
  [ "${#one}" -ge 16 ] || stop "Замало: щонайменше 16 знаків"
  case "$one" in *[\"\\]*) stop "Без лапок і зворотної скісної риски" ;; esac
  # Through the standard input: an argument would be seen in the list of processes.
  printf 'add-generic-password -U -s "%s" -a "%s" -w "%s"\n' "$SERVICE" "$USER" "$one" | security -i >/dev/null
  [ "$(kept)" = "$one" ] || stop "У Keychain не записалось"
  echo "✓ пароль у Keychain («$SERVICE»)"
}
copy() { # folder
  [ -d "$SECRETS" ] || stop "Немає $SECRETS"
  pass
  umask 077
  local file="$1/pulsar-secrets-$(date +%F-%H%M%S).tar.enc" part
  part="$file.part"
  tar -C "$SECRETS" --exclude .DS_Store --exclude kling-home -cf - . | PASS="$PASS" openssl enc "${CIPHER[@]}" -salt -pass env:PASS -out "$part"
  # Whole, not only its list: a copy that cannot be read to the end is no copy.
  opened "$part" | tar -tf - > "$part.list" || { rm -f "$part" "$part.list"; stop "Копія не читається"; }
  grep -q 'aws/api.env$' "$part.list" || { rm -f "$part" "$part.list"; stop "У копії немає aws/api.env"; }
  rm -f "$part.list"
  mv "$part" "$file"
  echo "✓ копія ключів: $file — перевірено, відкривається"
}

case "${1:-}" in
  '')
    mkdir -p "$OWN" && chmod 700 "$OWN"
    copy "$OWN"
    # shellcheck disable=SC2012 — the names are ours, with the date in them
    ls -1 "$OWN"/pulsar-secrets-*.tar.enc | sort -r | tail -n +$((KEEP + 1)) | while read -r old; do rm -f "$old"; done ;;
  --set-pass) set_pass ;;
  --has-pass) [ -n "$(kept || true)" ] ;;
  --list) pass; opened "$2" | tar -tf - ;;
  --restore)
    [ -d "$3" ] && [ -z "$(ls -A "$3")" ] || stop "Потрібна порожня папка"
    pass; umask 077; opened "$2" | tar -xf - -C "$3"; echo "✓ відновлено в $3" ;;
  -*) sed -n '2,16p' "$0"; exit 1 ;;
  *) [ -d "$1" ] || stop "Немає папки $1"; copy "$1" ;;
esac
