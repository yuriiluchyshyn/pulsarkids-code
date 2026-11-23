#!/usr/bin/env bash
# Uploads login-page.liquid as the Universal Login page template of the Pulsar Kids tenant
# (it needs the custom domain auth.pulsarkids.com, which the tenant has).
# First: auth0 login --scopes read:branding,update:branding,delete:branding
#   ./scripts/auth0/login-page.sh          upload
#   ./scripts/auth0/login-page.sh show     what is there now
#   ./scripts/auth0/login-page.sh remove   back to Auth0's own page
set -euo pipefail
TENANT=dev-7l08kilgmxhlt387.us.auth0.com
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
auth0 tenants use "$TENANT" >/dev/null
case "${1:-upload}" in
  show)   auth0 api get branding/templates/universal-login ;;
  remove) auth0 api delete branding/templates/universal-login --force && echo "✓  Auth0's own page again" ;;
  upload) jq -Rs '{template: .}' "$HERE/login-page.liquid" | auth0 api put branding/templates/universal-login >/dev/null && echo "✓  login page template uploaded" ;;
  *)      sed -n '2,6p' "${BASH_SOURCE[0]}"; exit 1 ;;
esac
