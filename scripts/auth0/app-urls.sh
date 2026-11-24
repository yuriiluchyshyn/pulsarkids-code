#!/usr/bin/env bash
# Adds the portals' addresses of 20.11.2026 (pulsarkids.com/parents, pulsarkids.com/play) to the Auth0 application
# «Pulsar Kids Parents» — callback, logout, web origins — keeping every address it already has (old tabs, dev).
# First: auth0 login --scopes read:clients,update:clients   (device code approved in the browser)
set -euo pipefail
TENANT="dev-7l08kilgmxhlt387.us.auth0.com"
CLIENT_ID="${VITE_AUTH0_CLIENT_ID:-$(grep -h '^VITE_AUTH0_CLIENT_ID=' "$(dirname "$0")/../../game/.env.local" 2>/dev/null | cut -d= -f2)}"
[ -n "$CLIENT_ID" ] || { echo "VITE_AUTH0_CLIENT_ID is not known"; exit 1; }

# The parent login is a logout URL too: «Sign in with another email» signs out of Auth0 and comes back there.
# localhost:4321 — the game's dev server (scripts/dev.sh, scripts/dev-billing.sh), which signs in on the same tenant.
NEW_CALLBACKS='["https://pulsarkids.com/parents/parent-login","https://dev.pulsarkids.com/parents/parent-login","http://localhost:4321/parent-login"]'
NEW_LOGOUTS='["https://pulsarkids.com/play/login","https://dev.pulsarkids.com/play/login","http://localhost:4321/login","https://pulsarkids.com/parents/parent-login","https://dev.pulsarkids.com/parents/parent-login","http://localhost:4321/parent-login"]'
NEW_ORIGINS='["https://pulsarkids.com","https://dev.pulsarkids.com","http://localhost:4321"]'

current=$(auth0 api get "clients/$CLIENT_ID" --tenant "$TENANT" < /dev/null)
body=$(echo "$current" | python3 -c '
import json, sys
c = json.load(sys.stdin)
add = lambda old, new: sorted(set((old or []) + new))
print(json.dumps({
  "callbacks": add(c.get("callbacks"), json.loads(sys.argv[1])),
  "allowed_logout_urls": add(c.get("allowed_logout_urls"), json.loads(sys.argv[2])),
  "web_origins": add(c.get("web_origins"), json.loads(sys.argv[3])),
  "allowed_origins": add(c.get("allowed_origins"), json.loads(sys.argv[3])),
}))' "$NEW_CALLBACKS" "$NEW_LOGOUTS" "$NEW_ORIGINS")
echo "$body" | auth0 api patch "clients/$CLIENT_ID" --tenant "$TENANT" > /dev/null
echo "✓ Auth0: callbacks, logout URLs and origins now include pulsarkids.com/parents and /play, the parent login, localhost:4321"
