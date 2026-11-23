#!/bin/sh
# Packs every skill of account-skills.json that differs from the claude.ai account's copy into .skills-backup/for-account/<name>.zip,
# ready to upload in claude.ai (Settings → Skills). The project's folder is the newest copy; nothing else changes.
# After the upload and the next `claude` start, ./scripts/skills-switch-to-account.sh turns the identical ones into links.
cd "$(dirname "$0")/../.." || exit 1   # WonderKids/ (the workspace above pulsar-kids/)
exec python3 - <<'PY'
import filecmp, glob, json, os, re, shutil, zipfile

PROJECT = 'wonderkids-marketing-handoff/projects/pulsar-kids/.claude/skills'
OUT = '.skills-backup/for-account'
account = glob.glob(os.path.expanduser('~/.claude/skills/synced/*/'))

def files(d):
    return {os.path.relpath(os.path.join(r, x), d) for r, _, fs in os.walk(d) for x in fs if x != '.DS_Store'}

def same(a, b):
    return os.path.isdir(a) and files(a) == files(b) and all(filecmp.cmp(f'{a}/{f}', f'{b}/{f}', False) for f in files(a))

shutil.rmtree(OUT, ignore_errors=True)
os.makedirs(OUT)
packed = []
for n in sum(json.load(open('.claude/skills/account-skills.json')).values(), []):
    p = os.path.join(PROJECT, n)
    if os.path.islink(p) or (account and same(os.path.join(account[0], n), p)):
        continue
    head = open(os.path.join(p, 'SKILL.md'), encoding='utf8').read().split('---')[1]
    description = re.search(r'^description:(.*(?:\n[ \t].*)*)', head, re.M)
    if description and re.search('[<>]', description.group(1)):
        print(f'skip    {n}: claude.ai rejects angle brackets in the description')
        continue
    with zipfile.ZipFile(f'{OUT}/{n}.zip', 'w', zipfile.ZIP_DEFLATED) as z:
        for f in sorted(files(p)):
            z.write(os.path.join(p, f), os.path.join(n, f))
    packed.append(n)
print(f'{len(packed)} skills packed in {OUT}/' if packed else 'nothing to pack: the account copy matches')
for n in packed:
    print(f'  {n}.zip')
if packed:
    # claude.ai has no upload API for account skills (Claude Code only downloads them), so the upload stays a manual step:
    # show the archives and say where they go. SKILLS_EXPORT_QUIET=1 skips opening Finder.
    print('⬆️  Завантажте ці архіви в claude.ai → Settings → Capabilities → Skills («Upload skill», замінюючи наявний).')
    print('   Після наступного запуску claude: ./scripts/skills-switch-to-account.sh')
    if os.environ.get('SKILLS_EXPORT_QUIET') != '1' and shutil.which('open'):
        os.system(f'open "{OUT}"')
PY
