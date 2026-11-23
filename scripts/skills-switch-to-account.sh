#!/bin/sh
# Replaces the project's real folders of the skills listed in .claude/skills/account-skills.json with links to the
# claude.ai account's copy (~/.claude/skills/synced/<id>/). Only a skill whose files are identical to the account's
# is switched; its folder goes to .skills-backup/<date>/, nothing is deleted. Others are reported and left alone.
# Run by hand from anywhere: ./scripts/skills-switch-to-account.sh
cd "$(dirname "$0")/../.." || exit 1   # WonderKids/ (the workspace above pulsar-kids/)
python3 - <<'PY'
import filecmp, glob, json, os, shutil, time

MARKETING = 'wonderkids-marketing-handoff'
account = glob.glob(os.path.expanduser('~/.claude/skills/synced/*/'))
if not account:
    raise SystemExit('no account copy in ~/.claude/skills/synced')

def files(d):
    return {os.path.relpath(os.path.join(r, x), d) for r, _, fs in os.walk(d) for x in fs if x != '.DS_Store'}

backup = f'.skills-backup/{time.strftime("%Y-%m-%d")}'
parts = json.load(open('.claude/skills/account-skills.json'))
for part, names in parts.items():
    d = f'{MARKETING}/projects/pulsar-kids/.claude/skills'
    for n in names:
        p, a = os.path.join(d, n), os.path.join(account[0], n)
        if os.path.islink(p):
            continue
        if not os.path.isdir(a):
            print(f'wait    {n}: not in the account copy yet')
            continue
        same = files(p) == files(a) and all(filecmp.cmp(f'{p}/{f}', f'{a}/{f}', False) for f in files(p))
        if not same:
            print(f'differs {n}: the account copy is not the project\'s, left alone')
            continue
        os.makedirs(os.path.join(backup, part), exist_ok=True)
        shutil.move(p, os.path.join(backup, part, n))
        print(f'switched {n}')
PY
exec ./scripts/skills-sync.sh
