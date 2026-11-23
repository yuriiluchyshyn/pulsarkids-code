#!/usr/bin/env bash
# Once, to bring production under Terraform (docs/architecture/infrastructure.md): reads from AWS (read only) what
# production already has and writes, OUTSIDE git, in infra/environments/prod/:
#   imports.tf        one `import` block per resource, with its real id — Terraform's config generation needs them
#                     literal and one by one (no for_each). Not needed any more once the owner's `apply` has imported.
#   ids.auto.tfvars   the account number and the server's address: the committed .tf names them only as variables.
# Credentials: WonderKids/.aws, profile pulsarkids (as scripts/aws/deploy.sh); they must be allowed to READ EC2, IAM,
# Route 53, SNS, CloudWatch and Resource Groups.
#   scripts/terraform-ids.sh   then: scripts/terraform.sh plan -generate-config-out=generated.tf
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"   # pulsar-kids/
WS="$(cd "$ROOT/.." && pwd)"                               # WonderKids/
export AWS_CONFIG_FILE="$WS/.aws/config" AWS_SHARED_CREDENTIALS_FILE="$WS/.aws/credentials" AWS_PROFILE=pulsarkids AWS_REGION=eu-north-1
DIR="$ROOT/infra/environments/prod"
NAME="${SERVER_NAME:-pulsarkids-1}"
SG="${SECURITY_GROUP_NAME:-pulsarkids-web}"
TOPIC="${ALERTS_TOPIC:-pulsarkids-alerts}"
DOMAIN="${DOMAIN:-pulsarkids.com}"

slug() { tr '[:upper:]' '[:lower:]' <<<"$1" | sed -E 's/[^a-z0-9]+/_/g; s/^_+|_+$//g'; }
block() { printf 'import {\n  to = %s\n  id = "%s"\n}\n\n' "$1" "$2"; }

account="$(aws sts get-caller-identity --query Account --output text)"
instance="$(aws ec2 describe-instances --filters "Name=tag:Name,Values=$NAME" "Name=instance-state-name,Values=running,stopped" --query 'Reservations[0].Instances[0]' --output json)"
instance_id="$(jq -r .InstanceId <<<"$instance")"
[ "$instance_id" != null ] || { echo "No EC2 instance named $NAME"; exit 1; }
profile="$(jq -r '.IamInstanceProfile.Arn | split("/") | last' <<<"$instance")"
key="$(jq -r .KeyName <<<"$instance")"
address="$(aws ec2 describe-addresses --filters "Name=instance-id,Values=$instance_id" --query 'Addresses[0]' --output json)"
sg_id="$(aws ec2 describe-security-groups --filters "Name=group-name,Values=$SG" --query 'SecurityGroups[0].GroupId' --output text)"
role="$(aws iam get-instance-profile --instance-profile-name "$profile" --query 'InstanceProfile.Roles[0].RoleName' --output text)"
policies="$(aws iam list-attached-role-policies --role-name "$role" --query 'AttachedPolicies[].PolicyArn' --output text)"
topic_arn="$(aws sns list-topics --query "Topics[?ends_with(TopicArn, ':$TOPIC')].TopicArn | [0]" --output text)"
# Only a confirmed subscription has an ARN of its own; one still waiting for the e-mail cannot be imported.
subs="$(aws sns list-subscriptions-by-topic --topic-arn "$topic_arn" --query "Subscriptions[?starts_with(SubscriptionArn, 'arn:')].SubscriptionArn" --output text)"
alarms="$(aws cloudwatch describe-alarms --query "MetricAlarms[?Dimensions[?Name=='InstanceId' && Value=='$instance_id']].AlarmName" --output json)"
zone_id="$(aws route53 list-hosted-zones-by-name --dns-name "$DOMAIN" --query 'HostedZones[0].Id' --output text | sed 's#/hostedzone/##')"
records="$(aws route53 list-resource-record-sets --hosted-zone-id "$zone_id" --output json \
  | jq -r --arg apex "$DOMAIN." '.ResourceRecordSets[] | select(.Name != $apex or (.Type != "NS" and .Type != "SOA"))
      | [(.Name | rtrimstr(".")), .Type, (.SetIdentifier // "")] | @tsv')"

{
  echo "# Written by scripts/terraform-ids.sh on $(date -u +%F): one import per resource production already has."
  echo "# Not in git. Delete it once \`scripts/terraform.sh apply\` (the owner's) has imported everything."
  echo
  block aws_instance.server "$instance_id"
  block aws_eip.server "$(jq -r .AllocationId <<<"$address")"
  block aws_eip_association.server "$(jq -r .AssociationId <<<"$address")"
  block aws_security_group.web "$sg_id"
  block aws_key_pair.ssh "$key"
  block aws_iam_role.server "$role"
  block aws_iam_instance_profile.server "$profile"
  for p in $policies; do block "aws_iam_role_policy_attachment.server_$(slug "${p##*/}")" "$role/$p"; done
  block aws_sns_topic.alerts "$topic_arn"
  n=0; for s in $subs; do n=$((n + 1)); block "aws_sns_topic_subscription.alerts_$n" "$s"; done
  jq -r '.[]' <<<"$alarms" | while IFS= read -r a; do block "aws_cloudwatch_metric_alarm.$(slug "${a#"$NAME" }")" "$a"; done
  block aws_cloudwatch_dashboard.main "PulsarKids"
  block aws_resourcegroups_group.project "PulsarKids"
  block aws_route53_zone.main "$zone_id"
  while IFS=$'\t' read -r rname rtype rset; do
    [ -n "$rname" ] || continue
    sub="${rname%"$DOMAIN"}"; sub="${sub%.}"
    block "aws_route53_record.$(slug "${sub:-apex}_$rtype${rset:+_$rset}")" "${zone_id}_${rname}_${rtype}${rset:+_$rset}"
  done <<<"$records"
} > "$DIR/imports.tf"

{
  echo "# Written by scripts/terraform-ids.sh on $(date -u +%F). Not in git."
  echo "aws_account_id = \"$account\""
  echo "server_ip      = \"$(jq -r .PublicIp <<<"$address")\""
} > "$DIR/ids.auto.tfvars"

echo "✓ $DIR/imports.tf ($(grep -c '^import' "$DIR/imports.tf") resources), ids.auto.tfvars"
echo "  next: scripts/terraform.sh plan -generate-config-out=generated.tf"
