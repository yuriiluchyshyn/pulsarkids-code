#!/usr/bin/env bash
# Pulsar Kids — production (pulsarkids.com) on AWS (EC2). `deploy-prod.sh help` lists the steps (scripts/aws/deploy.sh).
exec "$(dirname "${BASH_SOURCE[0]}")/deploy.sh" prod "$@"
