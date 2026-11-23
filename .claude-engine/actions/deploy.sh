#!/bin/bash
# @group: Деплой
# @title: 🚀 Деплой (scripts/deploy.sh)
# @terminal: yes
# The button of Claude Code Control Plane (ai.pulsarkids.com → «⚡ Скрипти»): runs the deploy in a console on the
# page, where its questions are answered — the same as running scripts/deploy.sh in a terminal here.
cd "$(dirname "$0")/../.." || exit 1
exec scripts/deploy.sh
