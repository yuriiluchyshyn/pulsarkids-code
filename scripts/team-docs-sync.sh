#!/usr/bin/env bash
# Copies the project's documentation and skills into the team repository (yuriiluchyshyn/pulsar-team):
#   docs/            → projects/project_docs/
#   .claude/skills/  → projects/project_skills/
# One way: what is deleted here is deleted there. The team reads them there and changes them here (a pull request).
# Left out: docs/env-aws-prod/ (server addresses, account numbers), docs/inbox/ (not yet processed),
# the generated Gemini notebooks (Drive only), tool folders.
#
#   scripts/team-docs-sync.sh <path to a pulsar-kids-team checkout>
# GitHub runs it on every push to main that touches docs/ or .claude/skills/ (.github/workflows/team-docs.yml).
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
TEAM="${1:?path to the pulsar-kids-team checkout}"
COMMON=(--delete --exclude node_modules/ --exclude .venv/ --exclude __pycache__/ --exclude .DS_Store --exclude '*gemini-notebook*')

mkdir -p "$TEAM/projects/project_docs" "$TEAM/projects/project_skills"
rsync -a "${COMMON[@]}" --exclude /env-aws-prod/ --exclude /inbox/ "$ROOT/docs/" "$TEAM/projects/project_docs/"
rsync -a "${COMMON[@]}" "$ROOT/.claude/skills/" "$TEAM/projects/project_skills/"
echo "docs → $TEAM/projects/project_docs, skills → $TEAM/projects/project_skills"
