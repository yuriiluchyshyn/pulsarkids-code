#!/bin/sh
# Terraform for what Pulsar Kids runs on (docs/architecture/infrastructure.md): the binary kept in the workspace
# (WonderKids/.tools/terraform, never a global install), run in pulsar-kids/infra/environments/<environment>.
#   scripts/terraform.sh [prod] <command>   production in AWS (the default)
#   scripts/terraform.sh drive <command>    the documents' gateway: Drive API in GCP, the GitHub secrets of the workflows
#   scripts/terraform.sh plan                                   # what differs between the files and reality — changes nothing
# `apply` is the owner's to run, never a script's or Claude's.
#
# The state travels in git ENCRYPTED (infra/state/<environment>.tfstate.enc, AES-256 with the owner's passphrase
# WonderKids/.secrets/pulsar-kids.passphrase): it holds real values — account numbers, addresses, the secrets of the
# drive environment. Terraform itself works with the plain copy in WonderKids/.secrets/terraform/ (outside git):
#   before a command — that copy is made from git's when there is none, or when git's is newer and different;
#   after a command  — when the state changed, it is encrypted back into infra/state/ (to be committed).
HERE="$(cd "$(dirname "$0")" && pwd)"
WS="$(cd "$HERE/../.." && pwd)"   # WonderKids/
ENVS="$HERE/../infra/environments"
STATES="$HERE/../infra/state"
PASS="$WS/.secrets/pulsar-kids.passphrase"
ENV=prod
if [ -n "$1" ] && [ -d "$ENVS/$1" ]; then ENV="$1"; shift; fi

TF="$WS/.tools/terraform/terraform"
# In the dev container (Linux) the workspace's macOS binary does not run: the container's own terraform does.
if ! "$TF" -version >/dev/null 2>&1; then TF="$(command -v terraform || true)"; fi
[ -n "$TF" ] || { echo "No Terraform: WonderKids/.tools/terraform or the dev container — see docs/architecture/infrastructure.md"; exit 1; }

# Google: the workspace's own sign-in (WonderKids/.gcloud), never ~/.config/gcloud.
[ -z "$GOOGLE_APPLICATION_CREDENTIALS" ] && [ -f "$WS/.gcloud/application_default_credentials.json" ] \
  && export GOOGLE_APPLICATION_CREDENTIALS="$WS/.gcloud/application_default_credentials.json"
# GitHub: as the account that owns the repository, whichever gh account is active.
if [ "$ENV" = drive ] && [ -z "$GITHUB_TOKEN" ] && command -v gh >/dev/null 2>&1; then
  GITHUB_TOKEN="$(gh auth token --user "${GITHUB_OWNER_USER:-yuriiluchyshyn}" 2>/dev/null)" && export GITHUB_TOKEN
fi

# --- the encrypted state -----------------------------------------------------------------------------------------
LOCAL="$WS/.secrets/terraform/$ENV.tfstate"
ENC="$STATES/$ENV.tfstate.enc"
SUM="$STATES/$ENV.tfstate.sha256"
sha() { shasum -a 256 "$1" 2>/dev/null | cut -d' ' -f1; }
crypt() { BACKUP_PASSPHRASE="$(cat "$PASS")" openssl enc -aes-256-cbc -pbkdf2 -iter 600000 -salt -pass env:BACKUP_PASSPHRASE "$@"; }

if [ -f "$ENC" ]; then
  if [ ! -f "$PASS" ]; then
    echo "⚠️  $ENC is in git, but there is no passphrase ($PASS): working with the local state only"
  elif [ ! -f "$LOCAL" ] || { [ "$(sha "$LOCAL")" != "$(cat "$SUM" 2>/dev/null)" ] && [ "$ENC" -nt "$LOCAL" ]; }; then
    mkdir -p "$(dirname "$LOCAL")"
    [ -f "$LOCAL" ] && cp "$LOCAL" "$LOCAL.before-git"
    crypt -d -in "$ENC" -out "$LOCAL" || { echo "❌ cannot decrypt $ENC (wrong passphrase?)"; exit 1; }
    echo "🔓 state of «${ENV}» taken from git (infra/state/$ENV.tfstate.enc)"
  fi
fi

"$TF" -chdir="$ENVS/$ENV" "$@"
code=$?

if [ -f "$LOCAL" ] && [ "$(sha "$LOCAL")" != "$(cat "$SUM" 2>/dev/null)" ]; then
  if [ -f "$PASS" ]; then
    mkdir -p "$STATES"
    crypt -in "$LOCAL" -out "$ENC" && sha "$LOCAL" > "$SUM" \
      && echo "🔒 state of «${ENV}» encrypted into infra/state/$ENV.tfstate.enc — commit it" \
      || { echo "❌ the state could not be encrypted into infra/state/"; exit 1; }
  else
    echo "⚠️  no passphrase ($PASS): the state of «${ENV}» is NOT saved to git"
  fi
fi
exit $code
