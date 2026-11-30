#!/usr/bin/env bash
#
# Lets GitHub Actions deploy to the AWS server (.github/workflows/deploy.yml). Once, and safe again:
#   1. makes an SSH key for GitHub only (github-actions@wonderkids) and adds its public half to the server's
#      user ubuntu — a run again replaces the old one, so this is also how the key is rotated;
#   2. writes into the repository yuriiluchyshyn/wonderkids (as that account, `gh auth token --user`):
#      secret DEPLOY_SSH_KEY, variables DEPLOY_HOST, DEPLOY_KNOWN_HOSTS, VITE_AUTH0_DOMAIN, VITE_AUTH0_CLIENT_ID
#      (the last two from game/.env.local — public values the game is built with).
# The private key is kept nowhere but GitHub. Nothing is printed but names.
#
#   github-ci-setup.sh stripe   only this: the Stripe SANDBOX key of game/.env.local (never a live one) → secret
#                               STRIPE_SANDBOX_KEY, so that GitHub runs the tests of paying (deploy.yml, api-tests)
#
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"   # pulsar-kids/ (the git repository)
WS="$(cd "$ROOT/.." && pwd)"   # WonderKids/: secrets and credentials stay outside the repository
export AWS_CONFIG_FILE="$WS/.aws/config" AWS_SHARED_CREDENTIALS_FILE="$WS/.aws/credentials" AWS_PROFILE=pulsarkids
REPO=yuriiluchyshyn/wonderkids
COMMENT=github-actions@wonderkids

if [ "${1:-}" = stripe ]; then
  key="$(grep '^STRIPE_SECRET_KEY=' "$ROOT/game/.env.local" | head -1 | cut -d= -f2- | tr -d "\"' ")"
  case "$key" in sk_test_*|rk_test_*) ;; *) echo "❌  STRIPE_SECRET_KEY in game/.env.local is not a sandbox key"; exit 1 ;; esac
  printf '%s' "$key" | GH_TOKEN="$(gh auth token --user yuriiluchyshyn)" gh secret set STRIPE_SANDBOX_KEY -R "$REPO"
  echo "✓  GitHub: STRIPE_SANDBOX_KEY (sandbox) — $REPO"
  exit 0
fi

HOST="$(aws ec2 describe-instances --filters "Name=tag:Name,Values=pulsarkids-1" "Name=instance-state-name,Values=running" --query 'Reservations[0].Instances[0].PublicIpAddress' --output text)"
[ -n "$HOST" ] && [ "$HOST" != None ] || { echo "❌  No running instance pulsarkids-1"; exit 1; }
SSH_OPTS=(-i "$WS/.aws/lightsail_ed25519" -o StrictHostKeyChecking=accept-new -o UserKnownHostsFile="$WS/.aws/known_hosts" -o ConnectTimeout=15)

GH_TOKEN="$(gh auth token --user yuriiluchyshyn)"; export GH_TOKEN

TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT
ssh-keygen -q -t ed25519 -N "" -C "$COMMENT" -f "$TMP/key"

# The old GitHub key out, the new one in.
ssh "${SSH_OPTS[@]}" "ubuntu@$HOST" "grep -vF '$COMMENT' ~/.ssh/authorized_keys > ~/.ssh/ak.new || true; cat >> ~/.ssh/ak.new && chmod 600 ~/.ssh/ak.new && mv ~/.ssh/ak.new ~/.ssh/authorized_keys" < "$TMP/key.pub"
ssh -i "$TMP/key" -o IdentitiesOnly=yes -o UserKnownHostsFile="$WS/.aws/known_hosts" "ubuntu@$HOST" 'sudo -n true && command -v rsync >/dev/null' \
  || { echo "❌  The new key does not get in (or ubuntu cannot sudo rsync)"; exit 1; }
echo "✓  key on the server"

gh secret set DEPLOY_SSH_KEY -R "$REPO" < "$TMP/key"
gh variable set DEPLOY_HOST -R "$REPO" --body "$HOST"
gh variable set DEPLOY_KNOWN_HOSTS -R "$REPO" --body "$(ssh-keyscan -t ed25519,ecdsa,rsa "$HOST" 2>/dev/null)"
for name in VITE_AUTH0_DOMAIN VITE_AUTH0_CLIENT_ID; do
  value="$(grep "^$name=" "$ROOT/game/.env.local" | head -1 | cut -d= -f2- | sed -e 's/^"//' -e 's/"$//')"
  if [ -n "$value" ]; then gh variable set "$name" -R "$REPO" --body "$value"; else echo "⚠️   $name is not in game/.env.local — the game will be built without Auth0"; fi
done
echo "✓  GitHub: DEPLOY_SSH_KEY, DEPLOY_HOST, DEPLOY_KNOWN_HOSTS, VITE_AUTH0_* — $REPO"
