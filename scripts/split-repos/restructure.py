#!/usr/bin/env python3
"""Second step of RFC-002 after split.py: make every new repository stand on its own.

    scripts/split-repos/restructure.py ui|web|game|parent|api|admin|platform

Each step rewrites imports, package manifests and build configs of one
repository in WonderKids/pulsar-kids-<name>, and leaves the result uncommitted
for review (git diff), so it can be re-run after `split.py --force`.
"""
import json, os, re, shutil, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from imports import code_files, rewrite, resolve, has_ext, relative  # noqa: E402

WK = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
# The shared front-end core: shared.txt, less what only one app uses (single-use.txt) — that stays with the app.
SINGLE = dict(reversed(l.split('\t')) for l in open(os.path.join(HERE, 'single-use.txt'), encoding='utf-8').read().split('\n') if l.strip())
SHARED = [l for l in open(os.path.join(HERE, 'shared.txt'), encoding='utf-8').read().split() if l and l not in SINGLE]
PACKAGES = ('i18n', 'platform', 'plans', 'analytics', 'orbit', 'catalog')
OLD_PKG = re.compile(r'^@pulsar/(' + '|'.join(PACKAGES) + r')(/.*)?$')
# Where every repository finds the shared code while the GitHub organisation is not there yet.
UI_DEP = 'file:../pulsar-kids-ui'


def repo(name):
    return os.path.join(WK, 'pulsar-kids-' + name)


def load_json(path):
    """JSON, or JSON with comments (tsconfig)."""
    text = open(path, encoding='utf-8').read()
    text = re.sub(r'/\*.*?\*/', '', text, flags=re.S)
    text = re.sub(r'(?m)^\s*//.*$', '', text)
    text = re.sub(r',(\s*[}\]])', r'\1', text)
    return json.loads(text)


def save_json(path, data):
    with open(path, 'w', encoding='utf-8') as f:
        json.dump(data, f, indent=2, ensure_ascii=False)
        f.write('\n')


def new_pkg_spec(spec):
    """@pulsar/i18n → @pulsar/ui/i18n, @pulsar/platform/browser → @pulsar/ui/platform/browser."""
    m = OLD_PKG.match(spec)
    return f'@pulsar/ui/{m.group(1)}{m.group(2) or ""}' if m else None


def shared_target(spec_abs_in_src, src_root):
    """If a resolved game file is a shared one, its path inside app/ (relative, with extension)."""
    rel = os.path.relpath(spec_abs_in_src, src_root)
    return rel if rel in SHARED else None



# ------------------------------------------------------------- paths to other parts
from split import rules as _rules, owner as _owner  # noqa: E402
_TABLE = _rules()
OUTSIDE = re.compile(r"(?<![\w.])((?:\.\./)+(?:\./)?(?:api|packages|docs|website|game|pulsar-kids-ui|pulsar-kids-mail-templates|scripts|tests|infra|\.claude)(?:/[\w.\-/]*)?)")


def _new_place(old_rel, own):
    """Where a path of pulsar-kids (file or folder) lives now: (repo, path inside it)."""
    found = _owner(old_rel, _TABLE)
    if found:
        repo_name = own if own in found else sorted(found)[0]
        return repo_name, found[repo_name]
    # a folder: the repository that takes files under it (this one first)
    prefix = old_rel.rstrip('/') + '/'
    takers = {}
    for name, rs in _TABLE.items():
        for src, dst in rs:
            if src.startswith(prefix) or prefix.startswith(src):
                if prefix.startswith(src):
                    takers.setdefault(name, dst + prefix[len(src):])
                else:
                    takers.setdefault(name, dst[: len(dst) - len(src) + len(prefix)] if dst.endswith(src[len(prefix):]) else prefix)
    if not takers:
        return None
    name = own if own in takers else sorted(takers)[0]
    return name, takers[name].rstrip('/')


def fix_outside_paths(repo_name, old_base_of):
    """Rewrite `../…` paths that left the file's own part. `old_base_of(rel)` gives the file's old folder in pulsar-kids."""
    root = repo(repo_name.replace('pulsar-kids-', ''))
    pk = os.path.join(WK, 'pulsar-kids')
    files = [f for f in code_files(root) if '/node_modules/' not in f] + \
            [os.path.join(dp, f) for dp, _, fs in os.walk(root) if '.git' not in dp and 'node_modules' not in dp
             for f in fs if f.endswith(('.sh', '.json')) and not f.endswith('package-lock.json')]
    changed = 0
    for path in set(files):
        rel = os.path.relpath(path, root)
        old_dir = old_base_of(rel)
        if old_dir is None:
            continue
        text = open(path, encoding='utf-8').read()

        def sub(m):
            spec = m.group(1)
            target = os.path.normpath(os.path.join(pk, old_dir, spec))
            if not target.startswith(pk + os.sep):
                return spec
            place = _new_place(os.path.relpath(target, pk), repo_name)
            if not place:
                return spec
            new_abs = os.path.join(WK, place[0], place[1])
            new = os.path.relpath(new_abs, os.path.dirname(path))
            if spec.endswith('/') and not new.endswith('/'):
                new += '/'
            if spec.startswith('./') or spec.startswith('../'):
                new = new if new.startswith('.') else './' + new
            return new

        out = OUTSIDE.sub(sub, text)
        if out != text:
            open(path, 'w', encoding='utf-8').write(out)
            changed += 1
    return changed


IGNORE = ('node_modules/', 'dist/', '*.tsbuildinfo', '.DS_Store', '*.log', '.env', '.env.*', '!.env.example', '*.local',
          '.venv/', '__pycache__/', '.idea/', '.vscode/*', '!.vscode/extensions.json', 'test-results/', 'playwright-report/',
          'test-results-layout/', '.features-gen/', 'e2e/layout/snapshots/', 'target/')


def basics(root, ignore=IGNORE):
    """Packages from npmjs.org only (the project's .npmrc) and what git leaves out."""
    shutil.copy(os.path.join(WK, 'pulsar-kids', '.npmrc'), os.path.join(root, '.npmrc'))
    # the versions the monorepo had: npm keeps them and prunes the rest on the first install
    if os.path.exists(os.path.join(root, 'package.json')):
        shutil.copy(os.path.join(WK, 'pulsar-kids', 'package-lock.json'), os.path.join(root, 'package-lock.json'))
    with open(os.path.join(root, '.gitignore'), 'a', encoding='utf-8') as f:
        f.write('\n'.join(ignore) + '\n')


def patch(path, old, new, count=1):
    """Replace text that must be there (a changed source fails loudly instead of being skipped)."""
    text = open(path, encoding='utf-8').read()
    if new in text and old not in text:
        return
    if text.count(old) < 1:
        raise SystemExit(f'patch: {path}: not found: {old[:80]!r}')
    open(path, 'w', encoding='utf-8').write(text.replace(old, new, count))


# --------------------------------------------------------------------------- ui
def ui():
    root = repo('ui')
    basics(root)
    app = os.path.join(root, 'app')

    # 1. app/: `@/x` → relative; old package names → subpaths of @pulsar/ui.
    def fix_app(path, spec):
        if spec.startswith('@/'):
            target = resolve(app, spec[2:])
            if not target:
                print('  unresolved in app:', os.path.relpath(path, root), spec)
                return None
            return relative(path, target, has_ext(spec))
        return new_pkg_spec(spec)

    n = rewrite(code_files(app), fix_app)
    # 2. the packages and the look itself use the new names too.
    n += rewrite(list(code_files(os.path.join(root, 'packages'))) + list(code_files(os.path.join(root, 'src'))) +
                 list(code_files(os.path.join(root, 'tests'))), lambda p, s: new_pkg_spec(s))
    print(f'ui: {n} files rewritten')

    # 3. one package: the old packages become subpaths.
    pkg = load_json(os.path.join(root, 'package.json'))
    exports = dict(pkg['exports'])
    for name in PACKAGES:
        sub = load_json(os.path.join(root, 'packages', name, 'package.json'))
        for key, target in sub.get('exports', {}).items():
            exports[f'./{name}{key[1:]}'] = f'./packages/{name}/{target[2:]}'
        os.remove(os.path.join(root, 'packages', name, 'package.json'))
    exports['./app/*'] = './app/*'
    pkg['exports'] = exports
    pkg['version'] = '1.0.0'
    pkg['description'] = ('Pulsar Kids — what the site, the game, the parents\' cabinet and the admin share: the look '
                          '(icons, typefaces, colours, loader), the shared code (i18n, platform, plans, analytics, '
                          'orbit, catalog) and the shared front-end core under app/ (account, languages, plans, UI).')
    pkg['scripts'] = {'test': 'node --test "tests/*.test.ts" "packages/*/tests/*.test.ts"',
                      'build': 'tsc -p tsconfig.json'}
    game_pkg = load_json(os.path.join(WK, 'pulsar-kids', 'game', 'package.json'))
    peers = {k: v for k, v in game_pkg['dependencies'].items() if not k.startswith('@pulsar/')}
    pkg['peerDependencies'] = {'vite': pkg['peerDependencies']['vite'], **peers}
    pkg['devDependencies'] = {**peers, **{k: v for k, v in game_pkg['devDependencies'].items()
                                          if k.startswith('@types/') or k in ('typescript', 'vite')}}
    save_json(os.path.join(root, 'package.json'), pkg)

    # 4. type-checking of the package on its own.
    tsconfig = load_json(os.path.join(WK, 'pulsar-kids', 'game', 'tsconfig.app.json'))
    tsconfig['compilerOptions'].pop('baseUrl', None)
    tsconfig['compilerOptions'].pop('paths', None)
    tsconfig['compilerOptions'].pop('tsBuildInfoFile', None)
    tsconfig['include'] = ['app', 'src', 'packages/*/src', 'env.d.ts']
    tsconfig['compilerOptions']['target'] = 'ES2022'
    tsconfig['compilerOptions']['lib'] = ['ES2022', 'DOM', 'DOM.Iterable']
    save_json(os.path.join(root, 'tsconfig.json'), tsconfig)
    shutil.copy(os.path.join(WK, 'pulsar-kids', 'game', 'src', 'vite-env.d.ts'), os.path.join(root, 'env.d.ts'))
    spectral = os.path.join(WK, 'pulsar-kids', 'game', 'src', 'spectral.d.ts')
    if os.path.exists(spectral):
        shutil.copy(spectral, os.path.join(root, 'spectral.d.ts'))
        tsconfig['include'].append('spectral.d.ts')
        save_json(os.path.join(root, 'tsconfig.json'), tsconfig)

    # 4b. every app on its own dev server: the cabinet and the admin get ports; a link to the other portal names its port;
    #     the game's pictures are where the game is (the cabinet and the admin show them too).
    patch(os.path.join(root, 'packages', 'platform', 'src', 'hosts.ts'),
          'export const DEV_PORT = { game: 4321, site: 4322, api: 4323 } as const;',
          'export const DEV_PORT = { game: 4321, site: 4322, api: 4323, parents: 4324, admin: 4325 } as const;')
    hosts = os.path.join(root, 'packages', 'platform', 'src', 'hosts.ts')
    patch(hosts, "export const GAME_BASE = '/app/';",
          "export const GAME_BASE = '/app/';\n/** Where a built parents' cabinet keeps its files (pulsar-kids-parent/cabinet); its pages are `/parents/…`. */\n"
          "export const CABINET_BASE = '/cabinet/';\n/** The admin panel's own host (pulsar-kids-admin): `admin.` + the site's domain. */\nexport const ADMIN_HOST = 'admin';")
    patch(os.path.join(root, 'packages', 'platform', 'src', 'index.ts'), "export { DEFAULT_SITE_URL, DEV_PORT, GAME_BASE,",
          "export { ADMIN_HOST, CABINET_BASE, DEFAULT_SITE_URL, DEV_PORT, GAME_BASE,")
    portal = os.path.join(root, 'app', 'core', 'app', 'portal.ts')
    patch(portal, "import { DEFAULT_SITE_URL, PORTAL_PATHS,", "import { ADMIN_HOST, DEFAULT_SITE_URL, DEV_PORT, GAME_BASE, PORTAL_PATHS, rootHost,")
    patch(portal, "export function siteOrigin(): string {",
          "/** An address of the admin panel (`admin.pulsarkids.com`; a developer's machine: its own dev server). */\n"
          "export function adminUrl(path = '/'): string {\n"
          "  const { protocol, hostname } = window.location;\n"
          "  if (getPortal() === 'dev') return `${protocol}//${hostname}:${DEV_PORT.admin}${path}`;\n"
          "  return `${protocol}//${ADMIN_HOST}.${rootHost(hostname)}${path}`;\n"
          "}\n\n"
          "export function siteOrigin(): string {")
    patch(portal, "  if (getPortal() === 'dev') return path;\n  return `${window.location.origin}${PORTAL_PATHS",
          "  // A developer's machine runs the game and the cabinet on servers of their own (`DEV_PORT`).\n"
          "  if (getPortal() === 'dev') return `${window.location.protocol}//${window.location.hostname}:${DEV_PORT[portal === 'parent' ? 'parents' : 'game']}${path}`;\n"
          "  return `${window.location.origin}${PORTAL_PATHS")
    patch(portal, "  const url = `${import.meta.env.BASE_URL}${path.replace(/^\\/+/, '')}`;",
          "  const url = `${gameFiles()}${path.replace(/^\\/+/, '')}`;")
    patch(portal, "export function gameFile(path: string): string {",
          "/**\n * Where the game's own files (`public/` of pulsar-kids-game) are: the game's base in the game itself; the cabinet and\n"
          " * the admin, which show the same pictures, name it in `VITE_GAME_FILES` (`/app/` when built, the game's dev server\n"
          " * when not).\n */\nfunction gameFiles(): string {\n  return (import.meta.env.VITE_GAME_FILES as string | undefined) ?? import.meta.env.BASE_URL ?? GAME_BASE;\n}\n\n"
          "export function gameFile(path: string): string {")

    # 5. `sharedCore()` in @pulsar/ui/vite: how the apps find app/.
    vite = os.path.join(root, 'src', 'vite.ts')
    v = open(vite, encoding='utf-8').read()
    if 'sharedCore' not in v:
        v = v.replace("import { readFileSync } from 'node:fs';", "import { readFileSync, realpathSync } from 'node:fs';")
        v = v.replace("import { join } from 'node:path';", "import { join } from 'node:path';\nimport { fileURLToPath } from 'node:url';")
        v = v.replace("import type { Plugin } from 'vite';", "import { searchForWorkspaceRoot, type Plugin } from 'vite';")
        v += open(os.path.join(HERE, 'vite-shared-core.ts.txt'), encoding='utf-8').read()
        open(vite, 'w', encoding='utf-8').write(v)

    # 5. the analytics test compares its enums with the API's, now in pulsar-kids-parent.
    t = os.path.join(root, 'packages', 'analytics', 'tests', 'analytics.test.ts')
    s = open(t, encoding='utf-8').read()
    s = s.replace('`../../../api/src/main/java/', '`../../../../pulsar-kids-api/src/main/java/')
    open(t, 'w', encoding='utf-8').write(s)


# --------------------------------------------------------------------------- the game (and shared rules for the apps)
OLD_GAME = os.path.join(WK, 'pulsar-kids', 'game')


def to_shared(old_file, spec):
    """A specifier of a file once in pulsar-kids/game, if it points to the shared core: its @pulsar/ui/app/… name."""
    if spec.startswith('@/'):
        base = os.path.join(OLD_GAME, 'src', spec[2:])
    elif spec.startswith('.'):
        base = os.path.join(os.path.dirname(old_file), spec)
    else:
        return new_pkg_spec(spec)
    target = base if os.path.isfile(base) else resolve('', base)
    if not target:
        return None
    rel = os.path.relpath(target, os.path.join(OLD_GAME, 'src'))
    if rel not in SHARED:
        return None
    if not has_ext(spec):
        rel = re.sub(r'/index\.tsx?$', '', rel)
        rel = re.sub(r'\.(tsx?|js|mjs)$', '', rel)
    return '@pulsar/ui/app/' + rel


def point_to_shared(root, old_root_of):
    """Rewrite every import of a moved shared file in the files of `root` (`old_root_of(path)` — where it was)."""
    return rewrite([f for f in code_files(root)], lambda path, spec: to_shared(old_root_of(path), spec))


def app_package(root, description, drop=('@pulsar/mail-templates',), extra=None):
    pkg = load_json(os.path.join(root, 'package.json'))
    for field in ('dependencies', 'devDependencies'):
        deps = pkg.get(field, {})
        for name in [n for n in deps if n.startswith('@pulsar/')]:
            del deps[name]
    pkg['dependencies']['@pulsar/ui'] = UI_DEP
    for name in drop:
        pkg['dependencies'].pop(name, None)
    pkg.update(extra or {})
    pkg['description'] = description
    save_json(os.path.join(root, 'package.json'), pkg)


def app_tsconfig(root, extra_paths=None):
    path = os.path.join(root, 'tsconfig.app.json')
    t = load_json(path)
    paths = t['compilerOptions'].setdefault('paths', {})
    paths['@pulsar/ui/app/*'] = ['./node_modules/@pulsar/ui/app/*']
    paths.update(extra_paths or {})
    t['compilerOptions']['target'] = 'ES2022'
    t['compilerOptions']['lib'] = ['ES2022', 'DOM', 'DOM.Iterable']
    save_json(path, t)


def app_vite(root):
    v = os.path.join(root, 'vite.config.ts')
    patch(v, "import { brandAssets, versionStamp } from '@pulsar/ui/vite';",
          "import { brandAssets, sharedCore, versionStamp } from '@pulsar/ui/vite';")
    patch(v, "plugins: [react(), brandAssets(), versionStamp(root)", "plugins: [react(), sharedCore(), brandAssets(), versionStamp(root)")
    rewrite([v], lambda p, s: new_pkg_spec(s))


LITERAL = re.compile(r"""(['"`])((?:\.\./)+|\./|/)src/([^'"`$\s]*)(\$\{)?""")


def _old_game_files():
    src = os.path.join(OLD_GAME, 'src')
    return [os.path.relpath(os.path.join(dp, f), src) for dp, _, fs in os.walk(src) for f in fs]


def point_literals_to_shared(root, folders=('tests', 'scripts', 'e2e')):
    """`'../src/x'` and Vite's `'/src/x'` in tests and scripts that name a shared file (or a folder of them)."""
    old = _old_game_files()
    shared = set(SHARED)
    files = [f for d in folders for f in code_files(os.path.join(root, d))] + \
            [os.path.join(root, f) for f in os.listdir(root) if f.endswith(('.ts', '.mjs'))]

    def sub(m):
        quote, up, rest, template = m.groups()
        if rest in shared:
            hit = True
        else:
            under = [f for f in old if f.startswith(rest)] if rest.endswith('/') or template or rest == '' else []
            inside = [f for f in under if f in shared]
            hit = bool(under) and (len(inside) == len(under) or (template and inside))
            if under and inside and not hit:
                print('  mixed folder, left as is:', rest)
        if not hit:
            return m.group(0)
        new = '@pulsar/ui/app/' if up == '/' else up + 'node_modules/@pulsar/ui/app/'
        return quote + new + rest + (template or '')

    n = 0
    for f in files:
        text = open(f, encoding='utf-8').read()
        out = LITERAL.sub(sub, text)
        if out != text:
            open(f, 'w', encoding='utf-8').write(out)
            n += 1
    return n


GAME_ADMIN_TESTS = ('mail-preview.test.ts', 'plans-draft.test.ts', 'accountKind.test.ts', 'availability-draft.test.ts',
                    'gift-months.test.ts', 'mail-timeline.test.ts')


def game():
    root = repo('game')
    basics(root, ('node_modules/', 'dist/', '*.tsbuildinfo', '.DS_Store', 'playwright-report/', 'test-results/',
                  'test-results-layout/', '.features-gen/'))
    n = point_to_shared(root, lambda path: os.path.join(OLD_GAME, os.path.relpath(path, root)))
    print(f'game: {n} files point to @pulsar/ui now')
    print(f'game: {point_literals_to_shared(root)} tests and scripts name shared files by path')
    # the rules of browser-support.md are checked over the game's files and the shared core's
    pt = os.path.join(root, 'tests', 'platform.test.ts')
    patch(pt, "const SRC = new URL('../src', import.meta.url).pathname;",
          "const SRCS = [new URL('../src', import.meta.url).pathname, new URL('../node_modules/@pulsar/ui/app', import.meta.url).pathname];")
    # the shared core's own stylesheets are checked where every app that wears them is known (not here)
    patch(pt, "  const unknown = styles.flatMap(", "  const unknown = styles.filter((f) => f.own).flatMap(")
    patch(pt, "const styles = files(SRC, /\\.css$/).map((path) => ({ path: path.slice(SRC.length + 1), text: readFileSync(path, 'utf8') }));\n"
              "const code = files(SRC, /\\.tsx?$/).map((path) => ({ path: path.slice(SRC.length + 1), text: readFileSync(path, 'utf8') }));",
          "const styles = SRCS.flatMap((src, i) => files(src, /\\.css$/).map((path) => ({ path: path.slice(src.length + 1), text: readFileSync(path, 'utf8'), own: i === 0 })));\n"
          "const code = SRCS.flatMap((src) => files(src, /\\.tsx?$/).map((path) => ({ path: path.slice(src.length + 1), text: readFileSync(path, 'utf8') })));")
    for t in GAME_ADMIN_TESTS:  # they test the admin's code, which is pulsar-kids-admin's now
        p = os.path.join(root, 'tests', t)
        if os.path.exists(p):
            os.remove(p)

    app = os.path.join(root, 'src', 'App.tsx')
    patch(app, "import { lazy, Suspense, useEffect, useState, type ReactNode } from 'react';",
          "import { useEffect, useState, type ReactNode } from 'react';")
    for line in ["import { ParentPage } from '@/pages/parent/ParentPage';\n",
                 "import { SubscriptionPage } from '@/pages/parent/SubscriptionPage';\n",
                 "import { MailAnswerPage } from '@/pages/parent/MailAnswerPage';\n",
                 "import { MailPage } from '@/pages/parent/MailPage';\n",
                 "import { LoginPage } from '@/pages/auth/LoginPage';\n",
                 "// Loaded on demand: the admin tool is never part of what a child downloads.\n"
                 "const AdminPage = lazy(() => import('@/pages/admin/AdminPage').then((m) => ({ default: m.AdminPage })));\n"]:
        patch(app, line, '')
    text = open(app, encoding='utf-8').read()
    # the cabinet's reload on a developer's machine, and the cabinet inside the game's routes
    text = re.sub(r"/\*\* Routes available only once a save is loaded for the signed-in user\. \*/\n/\*\*\n \* A developer's machine:.*?\nfunction CabinetReload\(\) \{.*?\n\}\n\n",
                  "/** Routes available only once a save is loaded for the signed-in user. */\n", text, flags=re.S)
    text = re.sub(r"\n  // Parent portal \(parents\.\*\): ONLY the parent cabinet.*?\n  \}\n", "\n", text, flags=re.S)
    text = re.sub(r"  // Only the dev host may reach the parent cabinet directly;.*?const noActiveFallback = [^\n]*\n",
                  "  const noActiveFallback = '/who';\n", text, flags=re.S)
    text = text.replace("  // The game is another device's: only «Хто грає?» (another child) and, on a developer's machine, the cabinet open.\n"
                        "  const free = location.pathname === '/who' || location.pathname.startsWith('/parent');",
                        "  // The game is another device's: only «Хто грає?» (another child) opens.\n"
                        "  const free = location.pathname === '/who';")
    text = re.sub(r"      \{canReachParent && [^\n]*\n", "", text)
    text = text.replace("  const loginElement = getPortal() === 'parent' ? <Navigate to=\"/parent-login\" replace /> : <ChildLoginPage />;",
                        "  const loginElement = <ChildLoginPage />;")
    text = text.replace("<Route path=\"/parent-login\" element={getPortal() === 'kid' ? <ToParentLogin /> : <LoginPage />} />",
                        "<Route path=\"/parent-login\" element={<ToParentLogin />} />")
    text = re.sub(r"            \{/\* Admin panel — guarded by the server-side ADMIN_KEY;.*?\n            \)\}\n", "", text, flags=re.S)
    text = re.sub(r"            \{/\* «Розсилка»: every letter's «unsubscribe».*?MailAnswerPage />\} />\}\n",
                  "            {/* The cabinet's pages (pulsar-kids-parent) — an old or stray link is passed on there. */}\n"
                  "            <Route path=\"/parent/*\" element={<ToCabinet />} />\n", text, flags=re.S)
    text = text.replace("/** The old address of the sheets to print:",
                        "/** A cabinet's address in the game (`/parent/…`): the cabinet is an app of its own (`/parents/…`). */\n"
                        "function ToCabinet() {\n"
                        "  const { pathname, search } = useLocation();\n"
                        "  useEffect(() => window.location.replace(portalUrl('parent', pathname + search)), [pathname, search]);\n"
                        "  return null;\n"
                        "}\n\n"
                        "/** The old address of the sheets to print:")
    open(app, 'w', encoding='utf-8').write(text)
    text = re.sub(r"  // `/login` is the CHILD credential login;.*?it to the parents' portal\.\n",
                  "  // `/login` is the child's own sign-in; the parents sign in in the cabinet (pulsar-kids-parent), where\n"
                  "  // `/parent-login` leads.\n", text, flags=re.S)
    open(app, 'w', encoding='utf-8').write(text)
    for gone in ('ParentPage', 'SubscriptionPage', 'MailPage', 'AdminPage', 'canReachParent', 'CabinetReload', '<LoginPage'):
        if gone in text:
            print('  App.tsx still names', gone)

    app_package(root, "Pulsar Kids — the child's game: the hub, the games, the star path, «Мій світ», the child's sign-in",
                extra={'exports': {'./games': './src/games/index.ts', './package.json': './package.json'}})
    app_tsconfig(root)
    app_vite(root)
    v = os.path.join(root, 'vite.config.ts')
    patch(v, "        // The letters' templates (the dependency @pulsar/mail-templates): the admin's preview bundles their examples (`pages/admin/mailMocks.ts`).\n"
             "        '@mail-templates': dirname(createRequire(import.meta.url).resolve('@pulsar/mail-templates/templates.json')),\n", '')
    patch(v, "import { createRequire } from 'node:module';\nimport { dirname } from 'node:path';\n", '')
    n = fix_outside_paths('pulsar-kids-game', lambda rel: os.path.join('game', os.path.dirname(rel)))
    print(f'game: {n} files had paths to other parts')


# --------------------------------------------------------------------------- the parents' cabinet
TEMPLATES = os.path.join(HERE, 'templates')
NEW_GAME = lambda: repo('game')  # noqa: E731
JAVA_PATH = re.compile(r'"((?:\.\./)+[^"]+)"')
# The business specs live with the part they describe; the API (which serves all of them) runs them from beside.
FEATURE_DIRS = ('"../pulsar-kids-parent/docs/specs/features"', '"../pulsar-kids-admin/docs/specs/features"', '"../pulsar-kids-game/docs/specs/features"')


def fix_java_paths(api_root, repo_name):
    """`"../…"` in the API's tests were relative to pulsar-kids/api (Maven's working folder): point them at the new places."""
    pk = os.path.join(WK, 'pulsar-kids')
    n = 0
    for dp, _, fs in os.walk(os.path.join(api_root, 'src')):
        for f in fs:
            if not f.endswith('.java'):
                continue
            path = os.path.join(dp, f)
            text = open(path, encoding='utf-8').read()

            def sub(m):
                target = os.path.normpath(os.path.join(pk, 'api', m.group(1)))
                place = _new_place(os.path.relpath(target, pk), repo_name)
                if not place:
                    return m.group(0)
                new = os.path.relpath(os.path.join(WK, place[0], place[1]), api_root)
                return '"' + new + ('/' if m.group(1).endswith('/') else '') + '"'

            out = JAVA_PATH.sub(sub, text)
            if out != text:
                open(path, 'w', encoding='utf-8').write(out)
                n += 1
    return n


def cabinet_package(cabinet, up='../'):
    g = load_json(os.path.join(WK, 'pulsar-kids', 'game', 'package.json'))
    deps = {k: v for k, v in g['dependencies'].items() if not k.startswith('@pulsar/')}
    deps['@pulsar/ui'] = f'file:{up}pulsar-kids-ui'
    deps['@pulsar/game'] = f'file:{up}pulsar-kids-game'
    dev = {k: v for k, v in g['devDependencies'].items() if not k.startswith(('@playwright', 'playwright', '@axe-core'))}
    save_json(os.path.join(cabinet, 'package.json'), {
        'name': '@pulsar/cabinet', 'private': True, 'version': '1.0.0', 'type': 'module',
        'description': "Pulsar Kids — the parents' cabinet: the parents' sign-in, children, play time, languages, the plan",
        'engines': g['engines'],
        'scripts': {'dev': 'vite', 'build': 'tsc -b && vite build', 'preview': 'vite preview'},
        'dependencies': dict(sorted(deps.items())), 'devDependencies': dev,
    })


def parent():
    root = repo('parent')
    cabinet = root
    src = os.path.join(cabinet, 'src')
    basics(root, ('node_modules/', 'dist/', '*.tsbuildinfo', '.DS_Store'))

    # 1. the cabinet's own files: imports of the shared core
    n = point_to_shared(src, lambda path: os.path.join(OLD_GAME, 'src', os.path.relpath(path, src)))
    print(f'parent: {n} cabinet files point to @pulsar/ui now')

    # 2. the app shell: App (written for the cabinet), main (the game's, registering the same games), the rest copied
    shutil.copy(os.path.join(TEMPLATES, 'cabinet', 'src', 'App.tsx'), os.path.join(src, 'App.tsx'))
    shutil.copy(os.path.join(TEMPLATES, 'cabinet', 'vite.config.ts'), os.path.join(cabinet, 'vite.config.ts'))
    g = NEW_GAME()
    main = open(os.path.join(g, 'src', 'main.tsx'), encoding='utf-8').read()
    main = main.replace("// Register all learning modules with the micro-kernel before the UI mounts.\nimport './games';",
                        "// The game's learning modules, registered as in the game: the cabinet reads the child's progress by their rules.\n"
                        "import '@pulsar/game/games';")
    if "import '@pulsar/game/games';" not in main:
        raise SystemExit('parent: main.tsx — the games import was not found')
    open(os.path.join(src, 'main.tsx'), 'w', encoding='utf-8').write(main)
    for f in ('vite-env.d.ts', 'spectral.d.ts'):
        shutil.copy(os.path.join(g, 'src', f), os.path.join(src, f))
    shutil.copy(os.path.join(g, 'index.html'), os.path.join(cabinet, 'index.html'))
    seo = open(os.path.join(g, 'seo-plugin.ts'), encoding='utf-8').read()
    seo = seo.replace("  { file: 'login.html', portal: 'play', path: '/login', texts: 'login' },\n", '')
    seo = seo.replace("name: 'pulsar-game-seo'", "name: 'pulsar-cabinet-seo'")
    open(os.path.join(cabinet, 'seo-plugin.ts'), 'w', encoding='utf-8').write(seo)
    os.makedirs(os.path.join(cabinet, 'public'), exist_ok=True)
    for f in ('parents.webmanifest', 'site.webmanifest'):
        shutil.copy(os.path.join(g, 'public', f), os.path.join(cabinet, 'public', f))

    # 3. package, TypeScript, npm
    cabinet_package(cabinet)
    # the versions the monorepo had (a fresh install drifts @types/react and framer-motion apart from the game's)
    shutil.copy(os.path.join(WK, 'pulsar-kids', 'package-lock.json'), os.path.join(cabinet, 'package-lock.json'))
    for f in ('tsconfig.json', 'tsconfig.node.json'):
        shutil.copy(os.path.join(g, f), os.path.join(cabinet, f))
    shutil.copy(os.path.join(g, 'tsconfig.app.json'), os.path.join(cabinet, 'tsconfig.app.json'))
    app_tsconfig(cabinet, {'@/*': ['./src/*', './node_modules/@pulsar/game/src/*']})

    # Auth0's actions are CommonJS (Auth0 runs them so); the cabinet's package.json says "module" for the folder above
    save_json(os.path.join(root, 'scripts', 'auth0', 'actions', 'package.json'), {'type': 'commonjs'})
    n = fix_outside_paths('pulsar-kids-parent', lambda rel: (os.path.join('game', 'src', os.path.dirname(rel)[len('src/'):])
                                                              if rel.startswith('src/') else
                                                              os.path.dirname(rel) if rel.startswith(('scripts/', 'docs/', '.claude/')) else None))
    print(f'parent: {n} files had paths to other parts')


# --------------------------------------------------------------------------- the API
def api():
    root = repo('api')
    with open(os.path.join(root, '.gitignore'), 'a', encoding='utf-8') as f:
        f.write('target/\n.DS_Store\n.env.local\n')
    # the business specs are in three repositories now (the API serves all three); before the other paths are moved,
    # which would send the specs' folder to only one of them
    bdd = os.path.join(root, 'src', 'test', 'java', 'com', 'pulsarkids', 'api', 'bdd')
    patch(os.path.join(bdd, 'BddTest.java'), '@SelectDirectories("../docs/specs/features")',
          '@SelectDirectories({' + ', '.join(FEATURE_DIRS) + '})')
    groups = os.path.join(bdd, 'BddPayingGroupsTest.java')
    patch(groups, 'private static final Path FEATURES = Path.of("..", "docs", "specs", "features");',
          'private static final List<Path> FEATURES = List.of(' + ', '.join(f'Path.of({d})' for d in FEATURE_DIRS) + ');')
    patch(groups, '    try (Stream<Path> files = Files.walk(FEATURES)) {\n      paying = files.filter(',
          '    try (Stream<Path> files = FEATURES.stream().flatMap(BddPayingGroupsTest::walk)) {\n      paying = files.filter(')
    patch(groups, '  private static boolean hasStripe(Path file) {',
          '  private static Stream<Path> walk(Path dir) {\n    try {\n      return Files.walk(dir);\n    } catch (IOException err) {\n'
          '      throw new java.io.UncheckedIOException(err);\n    }\n  }\n\n  private static boolean hasStripe(Path file) {')
    print(f'api: {fix_java_paths(root, "pulsar-kids-api")} Java files had paths to other parts')
    n = fix_outside_paths('pulsar-kids-api', lambda rel: os.path.join('api', os.path.dirname(rel)) if rel.startswith('src/') else os.path.dirname(rel))
    print(f'api: {n} files had paths to other parts')


# --------------------------------------------------------------------------- the admin panel + the letters' templates
def admin():
    root = repo('admin')
    web = os.path.join(root, 'web')
    src = os.path.join(web, 'src')
    with open(os.path.join(root, '.gitignore'), 'a', encoding='utf-8') as f:
        f.write('node_modules/\ndist/\n*.tsbuildinfo\n.DS_Store\n')
    n = point_to_shared(src, lambda path: os.path.join(OLD_GAME, 'src', os.path.relpath(path, src)))
    print(f'admin: {n} admin files point to @pulsar/ui now')

    # the admin's own tests, once the game's
    os.makedirs(os.path.join(web, 'tests'), exist_ok=True)
    for t in GAME_ADMIN_TESTS:
        shutil.copy(os.path.join(OLD_GAME, 'tests', t), os.path.join(web, 'tests', t))
    rewrite(list(code_files(os.path.join(web, 'tests'))),
            lambda path, spec: to_shared(os.path.join(OLD_GAME, 'tests', os.path.basename(path)), spec))

    shutil.copy(os.path.join(TEMPLATES, 'admin', 'src', 'App.tsx'), os.path.join(src, 'App.tsx'))
    shutil.copy(os.path.join(TEMPLATES, 'admin', 'vite.config.ts'), os.path.join(web, 'vite.config.ts'))
    g = NEW_GAME()
    main = open(os.path.join(g, 'src', 'main.tsx'), encoding='utf-8').read()
    main = main.replace("// Register all learning modules with the micro-kernel before the UI mounts.\nimport './games';",
                        "// The game's learning modules: the admin lists and configures them.\nimport '@pulsar/game/games';")
    if "import '@pulsar/game/games';" not in main:
        raise SystemExit('admin: main.tsx — the games import was not found')
    open(os.path.join(src, 'main.tsx'), 'w', encoding='utf-8').write(main)
    for f in ('vite-env.d.ts', 'spectral.d.ts'):
        shutil.copy(os.path.join(g, 'src', f), os.path.join(src, f))
    html = open(os.path.join(g, 'index.html'), encoding='utf-8').read()
    open(os.path.join(web, 'index.html'), 'w', encoding='utf-8').write(html)
    seo = open(os.path.join(g, 'seo-plugin.ts'), encoding='utf-8').read()
    seo = re.sub(r"export const PUBLIC_PAGES: PublicPage\[\] = \[.*?\];", "export const PUBLIC_PAGES: PublicPage[] = [];", seo, flags=re.S)
    seo = seo.replace("name: 'pulsar-game-seo'", "name: 'pulsar-admin-seo'")
    open(os.path.join(web, 'seo-plugin.ts'), 'w', encoding='utf-8').write(seo)
    os.makedirs(os.path.join(web, 'public'), exist_ok=True)
    shutil.copy(os.path.join(g, 'public', 'site.webmanifest'), os.path.join(web, 'public', 'site.webmanifest'))

    cabinet_package(web, '../../')
    pkg = load_json(os.path.join(web, 'package.json'))
    pkg['name'] = '@pulsar/admin'
    pkg['description'] = "Pulsar Kids — the admin panel (admin.pulsarkids.com): accounts, letters, links, reports, plans"
    pkg['scripts']['test'] = 'node --test "tests/*.test.ts"'
    save_json(os.path.join(web, 'package.json'), pkg)
    for f in ('tsconfig.json', 'tsconfig.node.json', 'tsconfig.app.json'):
        shutil.copy(os.path.join(g, f), os.path.join(web, f))
    app_tsconfig(web, {'@/*': ['./src/*', './node_modules/@pulsar/game/src/*']})
    shutil.copy(os.path.join(WK, 'pulsar-kids', '.npmrc'), os.path.join(web, '.npmrc'))
    shutil.copy(os.path.join(WK, 'pulsar-kids', 'package-lock.json'), os.path.join(web, 'package-lock.json'))

    def old_dir(rel):
        if rel.startswith('web/tests/'):
            return 'game/tests'
        if rel.startswith('web/src/'):
            return os.path.join('game', 'src', os.path.dirname(rel)[len('web/src/'):])
        if rel.startswith('web/'):
            return None
        if rel.startswith('mail-templates/'):
            return os.path.join('pulsar-kids-mail-templates', os.path.dirname(rel)[len('mail-templates/'):])
        return os.path.dirname(rel)
    print(f"admin: {fix_outside_paths('pulsar-kids-admin', old_dir)} files had paths to other parts")
    # path.join(…, '..', 'pulsar-kids-mail-templates', …) in the scripts: the folder is mail-templates/ of this repository
    for f in code_files(os.path.join(root, 'scripts')):
        t = open(f, encoding='utf-8').read()
        u = t.replace("'..', 'pulsar-kids-mail-templates'", "'..', 'mail-templates'").replace('pulsar-kids-mail-templates/', 'mail-templates/')
        if u != t:
            open(f, 'w', encoding='utf-8').write(u)


# --------------------------------------------------------------------------- the public site
def web():
    root = repo('web')
    basics(root)
    n = rewrite(list(code_files(root)), lambda path, spec: new_pkg_spec(spec))
    print(f'web: {n} files use @pulsar/ui/… now')
    app_package(root, "Pulsar Kids — the public site (pulsarkids.com): static pages, no framework")
    n = fix_outside_paths('pulsar-kids-web', lambda rel: os.path.join('website', os.path.dirname(rel)))
    print(f'web: {n} files had paths to other parts')
    # «no Meta pixel / no Google script where a child plays»: the child's code is the game's and the shared core's
    t = os.path.join(root, 'tests', 'consent.test.ts')
    text = open(t, encoding='utf-8').read()
    text = text.replace("const game = files(new URL('../../pulsar-kids-game/src/', import.meta.url))",
                        "const game = [...files(new URL('../../pulsar-kids-game/src/', import.meta.url)), ...files(new URL('../../pulsar-kids-ui/app/', import.meta.url))]")
    open(t, 'w', encoding='utf-8').write(text)
    # git dates of pages: the repository's root is the site now (its history was rewritten to the same root)
    patch(os.path.join(root, 'build', 'dates.ts'), "const ROOT = new URL('../..', import.meta.url);", "const ROOT = new URL('..', import.meta.url);")
    d = os.path.join(root, 'build', 'dates.ts')
    text = open(d, encoding='utf-8').read()
    text = re.sub(r"/\*\*\n \* The site's folder was `site/`[\s\S]*?\nconst withHistory = [^\n]*\n",
                  "/** Paths are from this repository's root; its history was rewritten to the same root, so old commits count too. */\n"
                  "const withHistory = (paths: string[]): string[] => paths;\n", text).replace('of `website/public`', 'of `public/`')
    open(d, 'w', encoding='utf-8').write(text)
    for f in ('build/seo.ts', 'build/pages.ts', 'build/extras.ts', 'scripts/og-images.ts', 'scripts/indexnow.mjs'):
        f = os.path.join(root, f)
        text = open(f, encoding='utf-8').read()
        text = text.replace("'website/dist has", "'dist/ has").replace('file website/public/', 'file public/').replace('pictures in website/public/og', 'pictures in public/og')
        text = text.replace('`website/', '`').replace("'website/", "'")
        open(f, 'w', encoding='utf-8').write(text)


# --------------------------------------------------------------------------- the platform
def platform():
    """The server, deploy, test and dev scripts for seven repositories: platform.patch (made from the reviewed edits), plus
    the RFC's split scripts, kept beside the RFC for the record."""
    import subprocess
    root = repo('platform')
    subprocess.run(['git', 'apply', '--whitespace=nowarn', os.path.join(HERE, 'platform.patch')], cwd=root, check=True)
    dest = os.path.join(root, 'scripts', 'split-repos')
    shutil.copytree(HERE, dest, dirs_exist_ok=True, ignore=shutil.ignore_patterns('__pycache__'))
    rfc = os.path.join(WK, 'pulsar-kids', 'docs', 'rfc', 'RFC-002-split-into-repositories.md')
    shutil.copy(rfc, os.path.join(root, 'docs', 'rfc', os.path.basename(rfc)))
    # every repository's CLAUDE.md: its own index + what all seven share
    common = open(os.path.join(TEMPLATES, 'claude', '_common.md'), encoding='utf-8').read()
    for name in ('ui', 'web', 'game', 'parent', 'api', 'admin', 'platform'):
        own = open(os.path.join(TEMPLATES, 'claude', name + '.md'), encoding='utf-8').read()
        with open(os.path.join(repo(name), 'CLAUDE.md'), 'w', encoding='utf-8') as f:
            f.write(own + common)
    todo = os.path.join(root, 'TODO.md')
    text = open(todo, encoding='utf-8').read()
    if 'RFC-002' not in text:
        with open(todo, 'a', encoding='utf-8') as f:
            f.write(open(os.path.join(HERE, 'todo-rfc-002.md'), encoding='utf-8').read())
    print('platform: patch applied, split scripts and RFC-002 copied, CLAUDE.md written in all seven')


STEPS = {'ui': ui, 'game': game, 'parent': parent, 'api': api, 'admin': admin, 'web': web, 'platform': platform}

if __name__ == '__main__':
    for step in sys.argv[1:]:
        STEPS[step]()
