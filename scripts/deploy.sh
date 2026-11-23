#!/usr/bin/env bash
# Deploy Pulsar Kids — asked once, at the start: where to (dev / dev + prod / prod), what, the commit message.
# Everything runs on one AWS server now; the work is scripts/aws/deploy.sh (see docs/env-aws-prod/infra-aws.md).
# Names work too: ./scripts/deploy.sh both game api -m "feat: …". Checks, dev from the working tree, then a commit
# of pulsar-kids/ pushed to main; production is deployed by GitHub Actions once its checks are green.
# Everything runs on AWS; Vercel was removed from the project for good on 2026-11-20.
exec "$(dirname "${BASH_SOURCE[0]}")/aws/deploy.sh" "$@"
