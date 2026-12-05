#!/usr/bin/env bash
# The Auth0 emails of Pulsar Kids in the parent's language (uk / en / pl):
#   1. builds the templates (emails/build.mjs → emails/dist/) and uploads them —
#      the confirmation link, the password reset, the sign-in code;
#   2. puts up the Action actions/remember-lang.js twice — on pre-user-registration
#      and on post-login — and binds each to its trigger (keeping the others bound),
#      so user_metadata.lang always holds the language the parent last signed in in;
#   3. the same for actions/remember-ad-click.js — the click on a Meta ad kept with the account for a week
#      (app_metadata.fbc → the ID token's claim), so a sign-up confirmed in another browser is still the ad's.
#   4. the one-time code by email (Passwordless «Email», mode Code — six digits, ten minutes): the connection `email`
#      with its three-language letter (emails/dist/connections/email.json), sign-up allowed, turned on for the
#      parents' app «Pulsar Kids Parents» — how a demo account is confirmed with no password (`?otp=1` of the login);
#      and the tenant's Identifier First, without which Auth0 shows the password form even for `connection=email`.
# Run it again after changing the words (emails/words.json) or the Action: it updates in place.
# First: auth0 login --scopes read:email_templates,update:email_templates,read:actions,create:actions,update:actions,read:connections,create:connections,update:connections,read:clients,read:prompts,update:prompts
#   ./scripts/auth0/emails.sh              all of it
#   ./scripts/auth0/emails.sh templates    only the emails
#   ./scripts/auth0/emails.sh actions      only the Actions
#   ./scripts/auth0/emails.sh passwordless only the code by email
set -euo pipefail
TENANT=dev-7l08kilgmxhlt387.us.auth0.com
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
api() { auth0 api "$@" --tenant "$TENANT" < /dev/null 2>/dev/null; }
apiIn() { auth0 api "$@" --tenant "$TENANT" 2>/dev/null; }
# The calls above are quiet, so an expired CLI session would do nothing without a word: ask once, out loud.
if ! auth0 api get actions/actions --tenant "$TENANT" < /dev/null >/dev/null 2>&1; then
  echo "✗  Auth0 CLI is not signed in to $TENANT — run: auth0 login --scopes read:email_templates,update:email_templates,read:actions,create:actions,update:actions" >&2
  exit 1
fi

templates() {
  node "$HERE/emails/build.mjs" >/dev/null
  for file in "$HERE"/emails/dist/*.json; do
    name="$(basename "$file" .json)"
    jq 'del(.template)' "$file" | apiIn patch "email-templates/$name" >/dev/null
    echo "✓  email $name"
  done
}

# action <name> <trigger> <file>: create or update the Action, deploy it, bind it last on its trigger.
action() {
  local name="$1" trigger="$2" file="$3" id body bindings
  id="$(api get actions/actions | jq -r --arg n "$name" '.actions[] | select(.name == $n) | .id')"
  body="$(jq -n --arg n "$name" --arg t "$trigger" --rawfile code "$HERE/actions/$file" \
    '{name: $n, supported_triggers: [{id: $t, version: "v2"}], runtime: "node22", code: $code}')"
  if [ -z "$id" ]; then
    id="$(echo "$body" | apiIn post actions/actions | jq -r .id)"
  else
    echo "$body" | jq 'del(.supported_triggers)' | apiIn patch "actions/actions/$id" >/dev/null
  fi
  # A new draft builds for a moment before it can be deployed.
  for _ in $(seq 1 20); do
    [ "$(api get "actions/actions/$id" | jq -r .status)" = built ] && break
    sleep 1
  done
  api post "actions/actions/$id/deploy" >/dev/null
  bindings="$(api get "actions/triggers/$trigger/bindings" | jq --arg id "$id" --arg n "$name" '
    [.bindings[] | select(.action.id != $id) | {ref: {type: "action_id", value: .action.id}, display_name}]
    + [{ref: {type: "action_id", value: $id}, display_name: $n}] | {bindings: .}')"
  echo "$bindings" | apiIn patch "actions/triggers/$trigger/bindings" >/dev/null
  echo "✓  action «${name}» on $trigger"
}

actions() {
  action "Remember language (sign-up)" pre-user-registration remember-lang.js
  action "Remember language (sign-in)" post-login remember-lang.js
  action "Remember ad click (sign-up)" pre-user-registration remember-ad-click.js
  action "Remember ad click (sign-in)" post-login remember-ad-click.js
}

# The Passwordless connection `email` (strategy email): its letter and code from emails/dist/connections/email.json —
# the rest of its options kept as they are — and the parents' app among its applications.
APP_NAME="Pulsar Kids Parents"
passwordless() {
  node "$HERE/emails/build.mjs" >/dev/null
  local file="$HERE/emails/dist/connections/email.json" client id
  client="$(api get clients | jq -r --arg n "$APP_NAME" '.[] | select(.name == $n) | .client_id')"
  [ -n "$client" ] || { echo "✗  no application «${APP_NAME}» in $TENANT" >&2; exit 1; }
  id="$(api get "connections?strategy=email" | jq -r '.[] | select(.name == "email") | .id')"
  if [ -z "$id" ]; then
    id="$(jq '{name: "email", strategy: "email", options: (. + {name: "email", disable_signup: false, brute_force_protection: true})}' "$file" \
      | apiIn post connections | jq -r .id)"
  else
    api get "connections/$id" | jq --slurpfile mine "$file" '{options: (.options + $mine[0] + {disable_signup: false, brute_force_protection: true})}' \
      | apiIn patch "connections/$id" >/dev/null
  fi
  # The applications of a connection: its own endpoint (`enabled_clients` on the connection is gone from the API).
  jq -n --arg c "$client" '[{client_id: $c, status: true}]' | apiIn patch "connections/$id/clients" >/dev/null
  api get "connections/$id/clients" | jq -e --arg c "$client" '.clients | map(.client_id) | index($c)' >/dev/null \
    || { echo "✗  the connection «email» is not on for «${APP_NAME}»" >&2; exit 1; }
  # Universal Login opens the code screen for `connection=email` only with Identifier First (Authentication Profile):
  # the usual sign-in then asks the address first (Google on that screen), the password next. Owner's «так» 2026-12-06.
  echo '{"identifier_first": true}' | apiIn patch prompts >/dev/null
  api get prompts | jq -e '.identifier_first == true' >/dev/null || { echo "✗  Identifier First is off" >&2; exit 1; }
  echo "✓  passwordless «email» (code, 6 digits) on for «${APP_NAME}», Identifier First on"
}

case "${1:-all}" in
  all)          templates; actions; passwordless ;;
  templates)    templates ;;
  actions)      actions ;;
  passwordless) passwordless ;;
  *)            sed -n '2,19p' "${BASH_SOURCE[0]}"; exit 1 ;;
esac
