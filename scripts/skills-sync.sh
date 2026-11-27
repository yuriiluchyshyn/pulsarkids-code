#!/bin/sh
# Keeps the skill links in step, so Claude Code and Kiro see the same skills. Run by hand
# (pulsar-kids/scripts/skills-sync.sh) or as a SessionStart hook of Claude Code. Works from WonderKids/, the workspace:
# skills are in levels — the workspace's general ones on top, then each project's own.
#   .agents/skills/*                     third-party skills (npx skills) → linked from .claude/skills and .kiro/skills
#   wonderkids-marketing-handoff/.agents/skills/*   third-party marketing skills → linked from its .claude/skills and .kiro/skills
#   .claude/skills/<real folder>         general skills of the workspace  → linked from .kiro/skills
#   pulsar-kids/.claude/skills/*         Pulsar Kids' own skills (site, game, docs, voice) → linked from the root's .claude/skills and .kiro/skills
#   wonderkids-marketing-handoff/.claude/skills/*   skills the portal shares between projects → linked from .kiro/skills
#   wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills/*   the one copy of Pulsar Kids' skills → linked from the root's
#     .claude/skills (sessions and the studio below the root find it there, so no --add-dir; a closed studio run reads no skills) and .kiro/skills
#   .claude/skills/account-skills.json   skills that also live in the claude.ai account → linked from the project folder
#     (Claude Code keeps that copy in ~/.claude/skills/synced/<id>/; a real folder of the same name is left alone,
#     and one line says how many differ: scripts/skills-export-for-account.sh packs them for the account)
# Adds the missing links and removes links that lead nowhere; never touches a real folder.
# Prints only what it changed.
cd "$(dirname "$0")/../.." || exit 0   # WonderKids/ (this script is pulsar-kids/scripts/skills-sync.sh)
exec python3 - <<'PY'
import filecmp, glob, json, os

def skills(d):
    if not os.path.isdir(d):
        return []
    return sorted(n for n in os.listdir(d) if os.path.isfile(os.path.join(d, n, 'SKILL.md')))

MARKETING = 'wonderkids-marketing-handoff'
PROJECT = f'{MARKETING}/projects/pulsar-kids'
want = {'.claude/skills': {}, '.kiro/skills': {}, f'{MARKETING}/.claude/skills': {}, f'{PROJECT}/.claude/skills': {}}
for n in skills('.agents/skills'):
    want['.claude/skills'][n] = f'../../.agents/skills/{n}'
    want['.kiro/skills'][n] = f'../../.agents/skills/{n}'
for n in skills(f'{MARKETING}/.agents/skills'):
    want[f'{MARKETING}/.claude/skills'][n] = f'../../.agents/skills/{n}'
    want['.kiro/skills'][n] = f'../../{MARKETING}/.agents/skills/{n}'
for n in skills('.claude/skills'):
    if not os.path.islink(f'.claude/skills/{n}'):
        want['.kiro/skills'][n] = f'../../.claude/skills/{n}'
for n in skills(f'{PROJECT}/.claude/skills'):
    want['.claude/skills'][n] = f'../../{PROJECT}/.claude/skills/{n}'
APP = 'pulsar-kids'
for n in skills(f'{APP}/.claude/skills'):
    want['.claude/skills'][n] = f'../../{APP}/.claude/skills/{n}'
for part in (APP, PROJECT, MARKETING):
    for n in skills(f'{part}/.claude/skills'):
        want['.kiro/skills'].setdefault(n, f'../../{part}/.claude/skills/{n}')

def files(d):
    return {os.path.relpath(os.path.join(r, x), d) for r, _, fs in os.walk(d) for x in fs if x != '.DS_Store'}

def same(a, b):
    return files(a) == files(b) and all(filecmp.cmp(f'{a}/{f}', f'{b}/{f}', False) for f in files(a))

ACCOUNT = glob.glob(os.path.expanduser('~/.claude/skills/synced/*/'))
differs = []
if ACCOUNT and os.path.isfile('.claude/skills/account-skills.json'):
    d = f'{PROJECT}/.claude/skills'
    for n in sum(json.load(open('.claude/skills/account-skills.json')).values(), []):
        a, p = os.path.join(ACCOUNT[0], n), os.path.join(d, n)
        if not os.path.isfile(os.path.join(a, 'SKILL.md')):
            continue
        if os.path.isdir(p) and not os.path.islink(p):
            if not same(a, p):
                differs.append(n)
            continue
        want[d][n] = a
        want['.claude/skills'][n] = f'../../{PROJECT}/.claude/skills/{n}'
        want['.kiro/skills'][n] = f'../../{PROJECT}/.claude/skills/{n}'
# The project's copies are the only ones since 2026-11-27 (`syncClaudeAiSkills: false`): no notice then.
if differs and json.load(open('.claude/settings.json')).get('syncClaudeAiSkills', True):
    print(f'skills: {len(differs)} skills here are newer than the claude.ai account; ./pulsar-kids/scripts/skills-export-for-account.sh packs them for upload')

for d, links in want.items():
    os.makedirs(d, exist_ok=True)
    for n in os.listdir(d):
        p = os.path.join(d, n)
        if os.path.islink(p) and not os.path.exists(p):
            os.remove(p)
            print(f'skills: removed dead link {p}')
    for n, target in links.items():
        p = os.path.join(d, n)
        if os.path.islink(p) and os.readlink(p) != target:
            os.remove(p)  # the skill moved, or the account's id in the path changed
        if os.path.lexists(p):
            continue  # a link that already leads somewhere, or a real folder of that name: leave it
        os.symlink(target, p)
        print(f'skills: linked {p} -> {target}')
PY
