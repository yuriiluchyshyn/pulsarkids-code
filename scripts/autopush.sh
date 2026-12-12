#!/usr/bin/env bash
#
# Auto-commit & push for the Pulsar Kids repository (pulsar-kids/: website/, game/, api/, pulsar-kids-ui/, pulsar-kids-mail-templates/, packages/, docs/, scripts/).
#
# Checks each repo for changes and, if there are any, stages everything,
# commits with a timestamped message (authored as the owner's private account),
# and pushes to the configured remote. Repos with no changes are left alone.
#
# A push to main is a deploy: GitHub Actions deploys every part whose folder has
# changed — the site (website/), the game (game/), the API (api/) — with no
# tests run first. To choose a part and have it checked, use ./scripts/deploy.sh.
#
# Usage:
#   ./scripts/autopush.sh                 # default commit message
#   ./scripts/autopush.sh "fix: wording"  # custom commit message
#
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
MSG="${1:-chore: auto update $(date '+%Y-%m-%d %H:%M:%S')}"

# Commit identity (private account) applied per-command — never persisted,
# so your global git config stays untouched.
GIT_NAME="Yurii Luchyshyn"
# Private GitHub no-reply address — keeps your gmail out of the public commit
# history while still linking commits to the yuriiluchyshyn account.
GIT_EMAIL="8182389+yuriiluchyshyn@users.noreply.github.com"

# GitHub account that OWNS the remotes. Pushes must authenticate as this
# account (not whichever gh account happens to be "active" on the machine).
GH_USER="yuriiluchyshyn"

# Make the active GitHub account correct before any push, and route git auth
# through the gh credential helper for THIS account. Nothing is persisted into
# your global git config — the helper is passed per `git push` invocation.
PUSH_CRED=()
if command -v gh >/dev/null 2>&1; then
  if gh auth switch --hostname github.com --user "$GH_USER" >/dev/null 2>&1; then
    echo "🔑  GitHub-акаунт для пушу: $GH_USER"
  else
    echo "⚠️  Не вдалося переключити gh на $GH_USER (чи він залогінений?). Пушитиму поточним креденшелом."
  fi
  # Clear inherited helpers (e.g. osxkeychain), then use gh's for this account.
  PUSH_CRED=(-c "credential.helper=" -c "credential.helper=!gh auth git-credential")
else
  echo "⚠️  gh CLI не знайдено — пушитиму тим, що в git credential helper."
fi

# The skills for the claude.ai account: packed on every run, so a push never leaves them behind. A failure here stops no push.
"$ROOT/scripts/skills-export-for-account.sh" || echo "⚠️  Скіли для акаунта не запаковано"

# Repositories managed by this project.
REPOS=("$ROOT")

# The Gemini notebooks are rebuilt only for a push to main — that is a production deploy; other branches skip them.
if [ "$(git -C "$ROOT" rev-parse --abbrev-ref HEAD)" = main ]; then
  node "$ROOT/scripts/docs-notebook.mjs" || { echo "❌  Gemini-блокноти не зібрано (вивід вище) — нічого не закомічено"; exit 1; }
fi

pushed_any=0
for repo in "${REPOS[@]}"; do
  if [ ! -d "$repo/.git" ]; then
    echo "⏭️  Пропускаю (не git-репозиторій): $repo"
    continue
  fi

  cd "$repo"
  if [ -z "$(git status --porcelain)" ]; then
    echo "✓  Без змін: $repo"
    continue
  fi

  echo "→  Зміни знайдено в $repo — коміт і пуш..."
  git add -A
  git -c user.name="$GIT_NAME" -c user.email="$GIT_EMAIL" commit -m "$MSG"
  # What GitHub Actions will deploy — read off the commit just made (the code only).
  rebuilt=""
  if [ "$repo" = "$ROOT" ]; then
    files="$(git diff-tree --no-commit-id --name-only -r HEAD)"
    shared=0
    if echo "$files" | grep -qE '^(packages/|pulsar-kids-ui/|pulsar-kids-mail-templates/|package(-lock)?\.json$)'; then shared=1; fi
    if [ "$shared" -eq 1 ] || echo "$files" | grep -q '^website/'; then rebuilt="$rebuilt сайт"; fi
    if [ "$shared" -eq 1 ] || echo "$files" | grep -q '^game/'; then rebuilt="$rebuilt гра"; fi
    if echo "$files" | grep -q '^api/'; then rebuilt="$rebuilt API"; fi
  fi
  git "${PUSH_CRED[@]}" push
  echo "✅ Запушено: $repo"
  if [ -n "$rebuilt" ]; then echo "🚀 GitHub Actions задеплоїть:$rebuilt   (API: curl https://api.pulsarkids.com/api/health)"; fi
  pushed_any=1
done

if [ "$pushed_any" -eq 0 ]; then
  echo "Нічого пушити — усі репозиторії актуальні."
fi
