#!/usr/bin/env bash
#
# Regenerate the games catalogue for the public site.
#
# Runs `npm run catalog` in game: every registered game is loaded through
# Vite and written to packages/catalog/src/<lang>.json (uk, en, pl). The
# files are committed, and tests/catalog.test.ts fails when they are stale —
# so run this after changing a game's config, texts or tasks.
#
# Usage:
#   ./scripts/update-catalog.sh           # write the files
#   ./scripts/update-catalog.sh --check   # only check: fail if they would change
#
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
GAME="$ROOT/game"
CATALOG="packages/catalog/src"

if [ ! -d "$GAME/node_modules" ]; then
  echo "✗ $GAME/node_modules is missing — run: (cd \"$GAME\" && npm install)" >&2
  exit 1
fi

cd "$GAME"
if [ "${1:-}" = "--check" ]; then
  echo "→ Checking the catalogue is up to date…"
  node scripts/catalog.mjs --check
  echo "✓ The catalogue is up to date."
  exit 0
fi

echo "→ Updating the catalogue…"
npm run --silent catalog

# Show what changed.
if git -C "$ROOT" rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  CHANGES="$(git -C "$ROOT" status --porcelain -- packages/catalog/src)"
  if [ -n "$CHANGES" ]; then
    echo "✓ Catalogue updated:"
    git -C "$ROOT" diff --stat -- packages/catalog/src
  else
    echo "✓ Catalogue already up to date — nothing changed."
  fi
else
  echo "✓ Done: $CATALOG/{uk,en,pl}.json"
fi
