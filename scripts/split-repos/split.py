#!/usr/bin/env python3
"""Cut pulsar-kids into the RFC-002 repositories, keeping each file's history.

    scripts/split-repos/split.py --check            # which tracked files no repository takes
    scripts/split-repos/split.py [repo ...]         # build ../<repo> (all seven by default)
    scripts/split-repos/split.py --force [repo ...] # rebuild even if ../<repo> exists

Every repository is a fresh clone of this one, rewritten by `git filter-repo`:
a path goes to the repository whose rule (mapping.py) is the LONGEST matching
prefix, so `scripts/card-art/` goes to the game while the rest of `scripts/`
goes to the platform. Ties go to both. Re-runnable:
the repositories are built from this repository's current `main`.
"""
import json, os, shutil, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.abspath(os.path.join(HERE, '..', '..'))          # pulsar-kids/
OUT = os.path.dirname(SRC)                                       # WonderKids/
sys.path.insert(0, HERE)
from mapping import REPOS  # noqa: E402


def rules():
    table = {}
    for repo, entries in REPOS.items():
        out = []
        for e in entries:
            src, dst = e if isinstance(e, tuple) else (e, e)
            out.append((src, dst))
        table[repo] = out
    # The shared front-end core goes to pulsar-kids-ui/app/; what turned out to be used by one app only
    # (single-use.txt, made by usage.py) goes to that app instead.
    single = {}
    for line in open(os.path.join(HERE, 'single-use.txt'), encoding='utf-8').read().split('\n'):
        if line.strip():
            app, path = line.split('\t')
            single[path] = app
    where = {'cabinet': ('pulsar-kids-parent', 'src/'), 'admin': ('pulsar-kids-admin', 'web/src/')}
    for line in open(os.path.join(HERE, 'shared.txt'), encoding='utf-8').read().split():
        for base in ('game/src/', 'src/'):
            app = single.get(line)
            if app is None:
                table['pulsar-kids-ui'].append((base + line, 'app/' + line))
            elif app in where:
                table[where[app][0]].append((base + line, where[app][1] + line))
            # the game's own: game/ → the game's root already takes it
    return table


def matches(path, prefix):
    return path == prefix or (prefix.endswith('/') and path.startswith(prefix))


def owner(path, table):
    """{repo: new path} for the longest matching rule(s)."""
    best, found = -1, {}
    for repo, rs in table.items():
        for src, dst in rs:
            if matches(path, src):
                n = len(src)
                if n > best:
                    best, found = n, {}
                if n == best:
                    found[repo] = dst + path[len(src):] if src.endswith('/') else dst
    return found


def check(table):
    files = subprocess.run(['git', '-c', 'core.quotePath=false', 'ls-files'], cwd=SRC, capture_output=True, text=True).stdout.split('\n')
    lost = [f for f in files if f and not owner(f, table)]
    for f in lost:
        print('  not taken:', f)
    print(f'{len(lost)} of {len(files)} tracked files are not taken by any repository')


CALLBACK = r'''
import json
T = json.load(open(%r))
REPO = %r
def matches(p, s): return p == s or (s.endswith('/') and p.startswith(s))
p = filename.decode('utf-8', 'surrogateescape')
best, found = -1, None
for repo, rs in T.items():
    for src, dst in rs:
        if matches(p, src):
            n = len(src)
            if n > best: best, found = n, {}
            if n == best: found[repo] = dst + p[len(src):] if src.endswith('/') else dst
if not found or REPO not in found: return None
return found[REPO].encode('utf-8', 'surrogateescape')
'''


def build(repo, table, force):
    dest = os.path.join(OUT, repo)
    if os.path.exists(dest):
        if not force:
            print(f'{repo}: {dest} exists, skipped (--force to rebuild)')
            return
        shutil.rmtree(dest)
    rules_file = os.path.join(tempfile.gettempdir(), f'split-{repo}.json')
    json.dump(table, open(rules_file, 'w'))
    subprocess.run(['git', 'clone', '--quiet', '--no-local', '--single-branch', '--branch', 'main', SRC, dest], check=True)
    subprocess.run(['git', 'filter-repo', '--quiet', '--force',
                    '--filename-callback', CALLBACK % (rules_file, repo)], cwd=dest, check=True)
    subprocess.run(['git', 'remote', 'remove', 'origin'], cwd=dest, stderr=subprocess.DEVNULL)
    n = subprocess.run(['git', 'rev-list', '--count', 'HEAD'], cwd=dest, capture_output=True, text=True).stdout.strip()
    f = subprocess.run(['git', 'ls-files'], cwd=dest, capture_output=True, text=True).stdout.count('\n')
    print(f'{repo}: {n} commits, {f} files')


def main():
    args = sys.argv[1:]
    table = rules()
    if '--check' in args:
        return check(table)
    force = '--force' in args
    names = [a for a in args if not a.startswith('--')] or list(REPOS)
    for name in names:
        build(name, table, force)


if __name__ == '__main__':
    main()
