#!/usr/bin/env bash
# Once (and again after a new `login`): lets GitHub Actions put the documents on the owner's Google Drive
# (.github/workflows/docs-drive.yml). Writes two secrets into the repository, as the private account:
#   GOOGLE_OAUTH_CLIENT          ← WonderKids/.secrets/google/oauth-client.json
#   GOOGLE_DRIVE_REFRESH_TOKEN   ← WonderKids/.secrets/google/drive-token.json (written by `node scripts/docs-sync.mjs login`)
# Nothing is printed. The token can read and write the owner's whole Drive: revoke it at
# https://myaccount.google.com/permissions if the repository is ever exposed.
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"   # pulsar-kids/
WS="$(cd "$ROOT/.." && pwd)"                               # WonderKids/
REPO="${REPO:-yuriiluchyshyn/wonderkids}"
GH_USER="${GH_USER:-yuriiluchyshyn}"
CLIENT="$WS/.secrets/google/oauth-client.json"
TOKEN="$WS/.secrets/google/drive-token.json"

[ -f "$CLIENT" ] || { echo "No $CLIENT"; exit 1; }
[ -f "$TOKEN" ] || { echo "No Google sign-in yet: node scripts/docs-sync.mjs login"; exit 1; }
refresh="$(jq -r .refresh_token "$TOKEN")"
[ -n "$refresh" ] && [ "$refresh" != null ] || { echo "$TOKEN has no refresh token: sign in again"; exit 1; }

# As the account that owns the repository, whichever gh account is active.
export GH_TOKEN="$(gh auth token --user "$GH_USER")"
gh secret set GOOGLE_OAUTH_CLIENT --repo "$REPO" < "$CLIENT"
printf '%s' "$refresh" | gh secret set GOOGLE_DRIVE_REFRESH_TOKEN --repo "$REPO"
echo "✓ GOOGLE_OAUTH_CLIENT and GOOGLE_DRIVE_REFRESH_TOKEN set in $REPO — the next push to main that touches docs/ sends them to Drive"
echo "  (or now: GitHub → Actions → «Docs to Google Drive» → Run workflow)"
