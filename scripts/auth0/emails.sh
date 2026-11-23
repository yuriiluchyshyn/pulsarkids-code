#!/usr/bin/env bash
# The Auth0 emails of Pulsar Kids in the parent's language (uk / en / pl):
#   1. builds the templates (emails/build.mjs → emails/dist/) and uploads them —
#      the confirmation link, the password reset, the sign-in code;
#   2. puts up the Action actions/remember-lang.js twice — on pre-user-registration
#      and on post-login — and binds each to its trigger (keeping the others bound),
#      so user_metadata.lang always holds the language the parent last signed in in.
# Run it again after changing the words (emails/words.json) or the Action: it updates in place.
# First: auth0 login --scopes read:email_templates,update:email_templates,read:actions,create:actions,update:actions
#   ./scripts/auth0/emails.sh            all of it
#   ./scripts/auth0/emails.sh templates  only the emails
#   ./scripts/auth0/emails.sh actions    only the Actions
set -euo pipefail
TENANT=dev-7l08kilgmxhlt387.us.auth0.com
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
api() { auth0 api "$@" --tenant "$TENANT" < /dev/null 2>/dev/null; }
apiIn() { auth0 api "$@" --tenant "$TENANT" 2>/dev/null; }

templates() {
  node "$HERE/emails/build.mjs" >/dev/null
  for file in "$HERE"/emails/dist/*.json; do
    name="$(basename "$file" .json)"
    jq 'del(.template)' "$file" | apiIn patch "email-templates/$name" >/dev/null
    echo "✓  email $name"
  done
}

# action <name> <trigger>: create or update the Action, deploy it, bind it last on its trigger.
action() {
  local name="$1" trigger="$2" id body bindings
  id="$(api get actions/actions | jq -r --arg n "$name" '.actions[] | select(.name == $n) | .id')"
  body="$(jq -n --arg n "$name" --arg t "$trigger" --rawfile code "$HERE/actions/remember-lang.js" \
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
  action "Remember language (sign-up)" pre-user-registration
  action "Remember language (sign-in)" post-login
}

case "${1:-all}" in
  all)       templates; actions ;;
  templates) templates ;;
  actions)   actions ;;
  *)         sed -n '2,12p' "${BASH_SOURCE[0]}"; exit 1 ;;
esac
