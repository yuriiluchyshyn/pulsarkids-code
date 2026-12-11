#!/usr/bin/env bash
# The test family the live checks (tests/smoke/, deploy.yml «smoke») play with, on dev or production.
#
#   scripts/aws/smoke-account.sh create dev|prod   once, by the owner: makes the parent smoke@pulsarkids.com and its
#                                                  child «Smoke» (nickname smoke_kid) in that environment's database,
#                                                  if they are not there yet — a database change, so only by hand
#   scripts/aws/smoke-account.sh token  dev|prod   prints SMOKE_PARENT_TOKEN=… and SMOKE_CHILD_TOKEN=…, tokens of that
#                                                  family good for 30 minutes, signed on the server with its JWT_SECRET
#                                                  (the secret never leaves the server); reads, writes nothing
#
# Over SSH as ubuntu@$DEPLOY_HOST — in GitHub Actions the deploy's key; here the workspace's .aws/lightsail_ed25519.
# The family is a normal free account: the checks turn its letters off themselves (PUT /api/mail/subscriptions).
set -euo pipefail

SMOKE_EMAIL="smoke@pulsarkids.com"
SMOKE_CHILD_ID="smoke-kid"
SMOKE_NICKNAME="smoke_kid"
TOKEN_SECONDS=1800

what="${1:-}"; env="${2:-}"
case "$env" in
  prod) db=pulsar     remote_env=/etc/pulsar/api.env ;;
  dev)  db=pulsar_dev remote_env=/etc/pulsar/api.dev.env ;;
  *) echo "usage: $0 create|token dev|prod" >&2; exit 2 ;;
esac

HERE="$(cd "$(dirname "$0")" && pwd)"
WS="$(cd "$HERE/../../.." && pwd)"
SSH_OPTS=(-o ConnectTimeout=20 -o BatchMode=yes)
if [ -z "${DEPLOY_HOST:-}" ]; then
  # Locally: the server and its key as scripts/aws/deploy.sh finds them (the EC2 instance tagged pulsarkids-1).
  export AWS_CONFIG_FILE="$WS/.aws/config" AWS_SHARED_CREDENTIALS_FILE="$WS/.aws/credentials" AWS_PROFILE=pulsarkids
  DEPLOY_HOST="$(aws ec2 describe-instances --filters Name=tag:Name,Values=pulsarkids-1 Name=instance-state-name,Values=running \
    --query 'Reservations[0].Instances[0].PublicIpAddress' --output text)"
  [ "$DEPLOY_HOST" != None ] || DEPLOY_HOST=""
fi
# On this Mac the workspace's key (GitHub Actions has its own in ~/.ssh).
[ ! -f "$WS/.aws/lightsail_ed25519" ] || SSH_OPTS+=(-i "$WS/.aws/lightsail_ed25519" -o StrictHostKeyChecking=accept-new -o UserKnownHostsFile="$WS/.aws/known_hosts")
[ -n "${DEPLOY_HOST:-}" ] || { echo "DEPLOY_HOST is not set" >&2; exit 1; }

remote() { ssh "${SSH_OPTS[@]}" "ubuntu@$DEPLOY_HOST" "$@"; }

case "$what" in
  create)
    remote "sudo -u postgres psql -v ON_ERROR_STOP=1 -q $db" <<SQL
INSERT INTO wk_parents (email, email_key, lang, confirmed_at, signup_source)
  VALUES ('$SMOKE_EMAIL', '$SMOKE_EMAIL', 'uk', now(), 'smoke')
  ON CONFLICT (email) DO NOTHING;
INSERT INTO wk_children (id, parent_id, name, nickname, gender)
  SELECT '$SMOKE_CHILD_ID', id, 'Smoke', '$SMOKE_NICKNAME', 'girl' FROM wk_parents WHERE email = '$SMOKE_EMAIL'
  ON CONFLICT (id) DO NOTHING;
INSERT INTO wk_child_settings (child_id) VALUES ('$SMOKE_CHILD_ID') ON CONFLICT (child_id) DO NOTHING;
SELECT 'account ' || p.id || ', child ' || c.id FROM wk_parents p JOIN wk_children c ON c.parent_id = p.id
  WHERE p.email = '$SMOKE_EMAIL' AND c.id = '$SMOKE_CHILD_ID';
SQL
    ;;
  token)
    # The id is read with a plain SELECT; the tokens are made by python3 on the server from the service's own secret.
    remote "id=\$(sudo -u postgres psql -tAq $db -c \"SELECT id FROM wk_parents WHERE email = '$SMOKE_EMAIL'\");
      [ -n \"\$id\" ] || { echo 'no smoke account in $env — scripts/aws/smoke-account.sh create $env' >&2; exit 1; }
      secret=\$(sudo grep -m1 '^JWT_SECRET=' $remote_env | cut -d= -f2- | sed -e 's/^[\"\\x27]//' -e 's/[\"\\x27]\$//');
      [ -n \"\$secret\" ] || { echo 'JWT_SECRET is not set in $remote_env' >&2; exit 1; }
      SECRET=\"\$secret\" ID=\"\$id\" python3 - <<'PY'
import base64, hashlib, hmac, json, os, time
def b64(b): return base64.urlsafe_b64encode(b).rstrip(b'=').decode()
def token(claims):
    now = int(time.time())
    body = dict(claims, iat=now, iatMs=now * 1000, exp=now + $TOKEN_SECONDS, sub=os.environ['ID'])
    signed = b64(b'{\"alg\":\"HS256\",\"typ\":\"JWT\"}') + '.' + b64(json.dumps(body, separators=(',', ':')).encode())
    return signed + '.' + b64(hmac.new(os.environ['SECRET'].encode(), signed.encode(), hashlib.sha256).digest())
print('SMOKE_PARENT_TOKEN=' + token({'email': '$SMOKE_EMAIL'}))
print('SMOKE_CHILD_TOKEN=' + token({'childId': '$SMOKE_CHILD_ID'}))
PY"
    ;;
  *) echo "usage: $0 create|token dev|prod" >&2; exit 2 ;;
esac
