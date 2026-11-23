#!/usr/bin/env bash
# Pulsar Kids — the developer's copy (dev.pulsarkids.com) on AWS (EC2). `deploy-dev.sh help` lists the steps (scripts/aws/deploy.sh).
exec "$(dirname "${BASH_SOURCE[0]}")/deploy.sh" dev "$@"
