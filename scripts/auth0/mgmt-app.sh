#!/usr/bin/env bash
# The machine-to-machine application the API deletes a parent's Auth0 users with, when an account is deleted
# (`core/account/auth0/Auth0Users`, `AccountErasureService`): «Pulsar Kids API (delete users)», granted read:users + delete:users + update:users (marking a password user confirmed after the code by email) on
# the tenant's Management API and nothing else. Run again, it keeps the application and only re-checks the grant.
# It writes AUTH0_MGMT_DOMAIN / _CLIENT_ID / _CLIENT_SECRET into ../.secrets/aws/api.env and api.dev.env (replacing
# old values); upload them with `scripts/deploy.sh prod env` / `dev env`. Without them deleting an account leaves the
# Auth0 user behind (the admin page says so).
# First: auth0 login --scopes read:clients,create:clients,read:client_grants,create:client_grants,update:client_grants,read:client_keys
set -euo pipefail
TENANT="dev-7l08kilgmxhlt387.us.auth0.com"
NAME="Pulsar Kids API (delete users)"
AUDIENCE="https://$TENANT/api/v2/"
SCOPES='["read:users","delete:users","update:users"]'
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SECRETS="$HERE/../../../.secrets/aws"
api() { auth0 api "$@" --tenant "$TENANT" < /dev/null; }
apiIn() { auth0 api "$@" --tenant "$TENANT"; }

id="$(api get clients -q 'fields=client_id,name' -q per_page=100 | jq -r --arg n "$NAME" '.[] | select(.name == $n) | .client_id' | head -1)"
if [ -z "$id" ]; then
  id="$(jq -n --arg n "$NAME" '{name: $n, app_type: "non_interactive", grant_types: ["client_credentials"]}' | apiIn post clients | jq -r .client_id)"
  echo "✓  application «${NAME}» created"
else
  echo "✓  application «${NAME}» exists"
fi

grant="$(api get client-grants -q "client_id=$id" -q "audience=$AUDIENCE" | jq -r '.[0].id // empty')"
if [ -z "$grant" ]; then
  jq -n --arg c "$id" --arg a "$AUDIENCE" --argjson s "$SCOPES" '{client_id: $c, audience: $a, scope: $s}' | apiIn post client-grants >/dev/null
else
  jq -n --argjson s "$SCOPES" '{scope: $s}' | apiIn patch "client-grants/$grant" >/dev/null
fi
echo "✓  grant: read:users, delete:users, update:users"

secret="$(api get "clients/$id" -q 'fields=client_secret' | jq -r .client_secret)"
[ -n "$secret" ] && [ "$secret" != null ] || { echo "the secret was not read (auth0 login with read:client_keys)"; exit 1; }

for file in "$SECRETS/api.env" "$SECRETS/api.dev.env"; do
  [ -f "$file" ] || continue
  grep -v '^AUTH0_MGMT_' "$file" > "$file.tmp" || true
  printf 'AUTH0_MGMT_DOMAIN=%s\nAUTH0_MGMT_CLIENT_ID=%s\nAUTH0_MGMT_CLIENT_SECRET=%s\n' "$TENANT" "$id" "$secret" >> "$file.tmp"
  mv "$file.tmp" "$file"
  chmod 600 "$file"
  echo "✓  $(basename "${file}"): AUTH0_MGMT_* written"
done
echo "Upload: scripts/deploy.sh prod env   (and: dev env)"
