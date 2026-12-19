#!/usr/bin/env python3
"""Recompute shared.txt: the files of game/src that the cabinet and the admin need too.

The shared core is everything the cabinet's and the admin's own files import (transitively),
plus what the cabinet's app shell needs (the app-level pieces of game/src/App.tsx and main.tsx),
minus the cabinet's and admin's own files. Those files move to pulsar-kids-ui under app/.
"""
import os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from imports import SPEC, resolve  # noqa: E402

SRC = os.path.abspath(os.path.join(HERE, '..', '..', 'game', 'src'))

# The cabinet's and admin's own files (they move to pulsar-kids-parent/cabinet and pulsar-kids-admin/web).
OWN = ('pages/parent/', 'components/parent/', 'pages/admin/',
       'pages/auth/LoginPage.tsx', 'pages/auth/Auth0Login.tsx', 'pages/auth/PromoBanner.tsx')
# What the cabinet's app shell imports besides its own files (from App.tsx and main.tsx).
SHELL = ['core/translator', 'core/audio/voice', 'core/audio/tapToRead', 'core/app/analytics', 'core/theme/ThemeProvider',
         'core/account/auth/useAuthStore', 'core/account/sync/useRemoteSync', 'core/account/sync/gameSeat',
         'core/app/portal', 'core/app/demo', 'core/app/attribution', 'core/app/promo', 'core/app/referral',
         'core/app/childScreen', 'core/account/billing/useLimits', 'components/layout/TimeHeader',
         'components/layout/AccountClock', 'components/layout/ChildBlocked', 'components/ui/SplashButton.module.css',
         'components/ui/SpaceLoader', 'components/theme/ThemeDecor', 'components/quick/QuickAccess',
         'components/busy/BusyOverlay', 'components/portrait/PortraitOnly',
         'core/app/childWizardLinks', 'core/app/adClick', 'core/app/closedGames', 'core/app/offer',
         'core/app/mailOffers', 'core/app/shots', 'core/app/availability', 'core/app/platform',
         'core/account/api/client', 'core/app/quickAccess', 'styles/theme-fonts.css', 'styles/global.css',
         'pages/auth/LoginPage.module.css']


def files_under(rel):
    full = os.path.join(SRC, rel)
    if os.path.isdir(full):
        for dp, _, fs in os.walk(full):
            for f in fs:
                yield os.path.join(dp, f)
    else:
        r = resolve(SRC, rel)
        if r:
            yield r


def closure(starts):
    seen, stack = set(), list(starts)
    while stack:
        f = os.path.normpath(stack.pop())
        if f in seen or not os.path.isfile(f):
            continue
        seen.add(f)
        if not f.endswith(('.ts', '.tsx', '.css')):
            continue
        for m in SPEC.finditer(open(f, encoding='utf-8').read()):
            spec = m.group(3)
            if spec.startswith('@/'):
                base = os.path.join(SRC, spec[2:])
            elif spec.startswith('.'):
                base = os.path.join(os.path.dirname(f), spec)
            else:
                continue
            r = resolve('', base) if not os.path.isfile(base) else base
            if r:
                stack.append(r)
    return seen


def main():
    starts = [f for rel in OWN + tuple(SHELL) for f in files_under(rel)]
    rels = sorted(os.path.relpath(f, SRC) for f in closure(starts))
    shared = [r for r in rels if not r.startswith(OWN) and not r.startswith(('games/', 'pages/child/'))]
    # an own file a shared one imports (the cabinet's stylesheet the paywall wears) is shared as well
    for f in list(shared):
        if f.endswith(('.ts', '.tsx')):
            for m in SPEC.finditer(open(os.path.join(SRC, f), encoding='utf-8').read()):
                spec = m.group(3)
                base = os.path.join(SRC, spec[2:]) if spec.startswith('@/') else os.path.join(SRC, os.path.dirname(f), spec) if spec.startswith('.') else None
                r = base and (base if os.path.isfile(base) else resolve('', base))
                if r and os.path.relpath(r, SRC).startswith(OWN):
                    shared.append(os.path.relpath(r, SRC))
    shared = sorted(set(shared))
    leaked = [r for r in rels if r.startswith(('games/', 'pages/child/'))]
    if leaked:
        print('the shared core would pull game screens:', leaked[:10])
    open(os.path.join(HERE, 'shared.txt'), 'w', encoding='utf-8').write('\n'.join(shared) + '\n')
    print(len(shared), 'shared files')


if __name__ == '__main__':
    main()
