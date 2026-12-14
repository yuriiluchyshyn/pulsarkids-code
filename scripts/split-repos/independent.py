"""Make every repository stand on its own (RFC-002, second round, 2026-12-14).

No repository names another one's folder: what one part takes from another comes as a package
(`github:pulsar-kids/<repo>#<tag>`), a copy refreshed by `WonderKids/scripts/sync.sh`, or a check
in `WonderKids/scripts/contracts/` (the only place that sees all repositories at once).

Steps (run from WonderKids/, after split.py + restructure.py):
  core       pulsar-kids-core from pulsar-kids-ui: the shared logic (app/, packages/); ui keeps the theme
             and the components that need no logic
  consumers  the apps import @pulsar/core / @pulsar/ui by package, never by path
"""
import json, os, re, shutil, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
WK = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
sys.path.insert(0, HERE)
from imports import code_files, rewrite, relative  # noqa: E402

ORG = 'github:pulsar-kids'
# the tag each package is taken at: ui and core are libraries (vX.Y.Z); game and mail-templates are deployed parts,
# tagged <part>-v<version> by the deploy (scripts/version.mjs)
VERSION = {'ui': 'v2.0.0', 'core': 'v1.0.1', 'game': 'game-v1.7.1', 'mail-templates': 'mail-v1.6.1'}
PURE = ['FeatureIcon.tsx', 'GalaxyIcon.tsx', 'GameIcon.tsx', 'GenderIcon.tsx', 'IconTitle.tsx', 'IconTitle.module.css',
        'LogoMark.tsx', 'ParentsIcon.tsx', 'SpaceLoader.tsx', 'SpaceLoader.module.css', 'SpeakerIcon.tsx',
        'sheetContext.ts', 'SplashButton.module.css']
STYLES = ['global.css', 'theme-fonts.css', 'speaker.module.css']
# subpaths of the old @pulsar/ui that are the shared logic now (@pulsar/core)
CORE_SUBPATHS = ['i18n', 'platform/browser', 'platform', 'plans', 'analytics', 'orbit/layout', 'orbit',
                 'catalog/printables', 'catalog/counts', 'catalog']


def repo(name):
    return os.path.join(WK, 'pulsar-kids-' + name)


def git(root, *args):
    return subprocess.run(['git', *args], cwd=root, check=True, capture_output=True, text=True).stdout


def load(path):
    return json.load(open(path, encoding='utf-8'))


def save(path, data):
    with open(path, 'w', encoding='utf-8') as f:
        json.dump(data, f, indent=2, ensure_ascii=False)
        f.write('\n')


def edit(path, pairs, regex=False):
    text = open(path, encoding='utf-8').read()
    for a, b in pairs:
        if regex:
            assert re.search(a, text), (path, a[:80])
            text = re.sub(a, b, text)
        else:
            assert a in text, (path, a[:80])
            text = text.replace(a, b)
    open(path, 'w', encoding='utf-8').write(text)


def dep(name):
    return f'{ORG}/pulsar-kids-{name}#{VERSION[name]}'


# --------------------------------------------------------------------------- core + ui
def core():
    ui, core = repo('ui'), repo('core')
    old_exports = load(os.path.join(ui, 'package.json'))['exports']

    # ---- ui: the theme + the components that need no logic
    os.makedirs(os.path.join(ui, 'components'), exist_ok=True)
    for f in PURE:
        git(ui, 'mv', f'app/components/ui/{f}', f'components/{f}')
    for f in STYLES:
        git(ui, 'mv', f'app/styles/{f}', f'src/styles/{f}')
    git(ui, 'rm', '-r', '-q', 'app', 'packages')
    # a pure component imports its neighbours and the icons relatively
    icon_of = {'@pulsar/ui/' + k[2:]: os.path.join(ui, v[2:]) for k, v in old_exports.items() if v.startswith('./src/')}

    def ui_spec(path, spec):
        if spec in icon_of:
            return relative(path, icon_of[spec], keep_ext=False)
        return None
    rewrite(list(code_files(os.path.join(ui, 'components'))), ui_spec)
    pkg = load(os.path.join(ui, 'package.json'))
    pkg['version'] = VERSION['ui'].split('v')[-1]
    pkg['description'] = 'Pulsar Kids — the look every part shares: the theme (colours, sizes, typefaces, styles), drawn icons, the loader and the components that hold no logic'
    pkg['exports'] = {k: v for k, v in old_exports.items() if v.startswith('./src/') or k == './assets/*'}
    # one entry a component (named without its extension, as the apps import it); stylesheets with theirs
    for f in sorted(PURE):
        pkg['exports']['./components/' + (f if f.endswith('.css') else re.sub(r'\.tsx?$', '', f))] = './components/' + f
    pkg['exports'].update({'./styles/*': './src/styles/*', './package.json': './package.json'})
    peers = {'react': pkg['peerDependencies']['react'], 'vite': pkg['peerDependencies']['vite']}
    pkg['peerDependencies'] = peers
    keep_dev = ('react', 'react-dom', 'vite', 'typescript', '@types/react', '@types/react-dom', '@types/node', '@fontsource/handjet', '@fontsource/press-start-2p')
    pkg['devDependencies'] = {k: v for k, v in pkg['devDependencies'].items() if k in keep_dev}
    pkg['scripts'] = {'test': 'node --test "tests/*.test.ts"', 'typecheck': 'tsc -p tsconfig.json --noEmit'}
    save(os.path.join(ui, 'package.json'), pkg)
    ts = load(os.path.join(ui, 'tsconfig.json'))
    ts['include'] = ['src', 'components', 'tests', 'env.d.ts']
    save(os.path.join(ui, 'tsconfig.json'), ts)
    if os.path.exists(os.path.join(ui, 'spectral.d.ts')):
        git(ui, 'rm', '-q', 'spectral.d.ts')

    # the build helpers of the shared logic go with it
    vite = open(os.path.join(ui, 'src', 'vite.ts'), encoding='utf-8').read()
    cut = vite.index('/**\n * The shared front-end core')
    core_vite = vite[cut:]
    vite = vite[:cut].rstrip() + '\n'
    vite = vite.replace("import { readFileSync, realpathSync } from 'node:fs';", "import { readFileSync } from 'node:fs';")
    vite = vite.replace("import { fileURLToPath } from 'node:url';\n", '').replace("import { searchForWorkspaceRoot, type Plugin } from 'vite';", "import type { Plugin } from 'vite';")
    open(os.path.join(ui, 'src', 'vite.ts'), 'w', encoding='utf-8').write(vite)

    # ---- core: everything else of app/ and packages/
    for f in PURE:
        git(core, 'rm', '-q', f'app/components/ui/{f}')
    git(core, 'rm', '-r', '-q', 'app/styles')
    pure_new = {os.path.join(core, 'app/components/ui', f): '@pulsar/ui/components/' + re.sub(r'\.tsx?$', '', f) for f in PURE}
    pure_new.update({os.path.join(core, 'app/styles', f): '@pulsar/ui/styles/' + f for f in STYLES})
    sub_to_file = {}
    for k, v in old_exports.items():
        name = k[2:]
        if name in CORE_SUBPATHS:
            sub_to_file['@pulsar/ui/' + name] = os.path.join(core, v[2:])

    def core_spec(path, spec):
        if spec.startswith('.'):
            target = os.path.normpath(os.path.join(os.path.dirname(path), spec))
            for ext in ('', '.ts', '.tsx', '.css'):
                if target + ext in pure_new:
                    return pure_new[target + ext]
            return None
        if spec in sub_to_file:
            return relative(path, sub_to_file[spec], keep_ext=spec.endswith('.json') or sub_to_file[spec].endswith('.json'))
        if spec.startswith('@pulsar/ui/app/'):
            raise SystemExit(f'{path}: {spec}')
        return None
    n = rewrite(list(code_files(core)), core_spec)
    print(f'core: {n} files point to @pulsar/ui or relatively now')

    core_vite = core_vite.replace("const app = fileURLToPath(new URL('../app/', import.meta.url));",
                                  "const app = fileURLToPath(new URL('./app/', import.meta.url));")
    core_vite = core_vite.replace("alias: [{ find: /^@pulsar\\/ui\\/app\\//, replacement: app }]",
                                  "alias: [{ find: /^@pulsar\\/core\\/app\\//, replacement: app }]")
    core_vite = core_vite.replace("optimizeDeps: { exclude: ['@pulsar/ui'] }", "optimizeDeps: { exclude: ['@pulsar/core', '@pulsar/ui'] }")
    core_vite = core_vite.replace("fileURLToPath(new URL('..', import.meta.url))]", "fileURLToPath(new URL('.', import.meta.url)), uiRoot()]")
    core_vite = core_vite.replace('`@pulsar/ui/app/<path>`', '`@pulsar/core/app/<path>`')
    core_vite = core_vite.replace('when the package is linked from a folder beside the app (`file:../pulsar-kids-ui`)', 'when a developer links the packages (`WonderKids/scripts/link.sh`)')
    head = ("import { realpathSync } from 'node:fs';\n"
            "import { createRequire } from 'node:module';\n"
            "import { dirname, join } from 'node:path';\n"
            "import { fileURLToPath } from 'node:url';\n"
            "import { searchForWorkspaceRoot, type Plugin } from 'vite';\n\n"
            "/** Where @pulsar/ui is (its real folder: a linked package lives outside the app). */\n"
            "function uiRoot(): string {\n"
            "  return realpathSync(dirname(createRequire(import.meta.url).resolve('@pulsar/ui/package.json')));\n"
            "}\n\n")
    open(os.path.join(core, 'vite.ts'), 'w', encoding='utf-8').write(head + core_vite)

    pkg = load(os.path.join(core, 'package.json'))
    pkg['name'] = '@pulsar/core'
    pkg['version'] = VERSION['core'].split('v')[-1]
    pkg['description'] = 'Pulsar Kids — the logic the game, the parents\' cabinet and the admin share: account, languages, the child, plans, analytics, the catalogue of games, and the components built on them'
    exports = {k: v for k, v in old_exports.items() if k[2:] in CORE_SUBPATHS}
    exports.update({'./app/*': './app/*', './vite': './vite.ts', './package.json': './package.json'})
    pkg['exports'] = exports
    pkg['dependencies'] = {**pkg.get('dependencies', {}), '@pulsar/ui': dep('ui')}
    pkg['scripts'] = {'test': 'node --test "packages/*/tests/*.test.ts"', 'typecheck': 'tsc -p tsconfig.json --noEmit'}
    save(os.path.join(core, 'package.json'), pkg)
    ts = load(os.path.join(core, 'tsconfig.json'))
    ts['include'] = ['app', 'packages/*/src', 'vite.ts', 'env.d.ts', 'spectral.d.ts']
    save(os.path.join(core, 'tsconfig.json'), ts)
    print('core: done')


# --------------------------------------------------------------------------- the apps
def consumer_spec(spec):
    for f in PURE:
        stem = re.sub(r'\.tsx?$', '', f)
        for old in (f'@pulsar/ui/app/components/ui/{stem}', f'@pulsar/ui/app/components/ui/{f}'):
            if spec == old:
                return '@pulsar/ui/components/' + (f if f.endswith('.css') else stem)
    for f in STYLES:
        if spec == f'@pulsar/ui/app/styles/{f}':
            return '@pulsar/ui/styles/' + f
    if spec.startswith('@pulsar/ui/app/'):
        return '@pulsar/core/app/' + spec[len('@pulsar/ui/app/'):]
    for sub in CORE_SUBPATHS:
        if spec == '@pulsar/ui/' + sub:
            return '@pulsar/core/' + sub
    return None


def consumers():
    roots = {'game': repo('game'), 'parent': repo('parent'), 'admin': os.path.join(repo('admin'), 'web'), 'web': repo('web')}
    for name, root in roots.items():
        n = rewrite(list(code_files(root)), lambda path, spec: consumer_spec(spec))
        # the vite helpers: brandAssets/versionStamp stay in ui, sharedCore/scopedAtAlias are core's
        vc = os.path.join(root, 'vite.config.ts')
        text = open(vc, encoding='utf-8').read()
        m = re.search(r"import \{([^}]*)\} from '@pulsar/ui/vite';\n", text)
        if m:
            names = [x.strip() for x in m.group(1).split(',') if x.strip()]
            ui_names = [x for x in names if x not in ('sharedCore', 'scopedAtAlias')]
            core_names = [x for x in names if x in ('sharedCore', 'scopedAtAlias')]
            new = ''
            if core_names:
                new += f"import {{ {', '.join(core_names)} }} from '@pulsar/core/vite';\n"
            if ui_names:
                new += f"import {{ {', '.join(ui_names)} }} from '@pulsar/ui/vite';\n"
            text = text.replace(m.group(0), new)
            open(vc, 'w', encoding='utf-8').write(text)
        for tsn in ('tsconfig.app.json', 'tsconfig.json', 'tsconfig.node.json'):
            p = os.path.join(root, tsn)
            if os.path.exists(p):
                t = open(p, encoding='utf-8').read()
                t2 = t.replace('"@pulsar/ui/app/*"', '"@pulsar/core/app/*"').replace('./node_modules/@pulsar/ui/app/*', './node_modules/@pulsar/core/app/*')
                if t2 != t:
                    open(p, 'w', encoding='utf-8').write(t2)
        pkg = load(os.path.join(root, 'package.json'))
        deps = pkg.setdefault('dependencies', {})
        uses_core = any('@pulsar/core' in open(f, encoding='utf-8').read() for f in code_files(root))
        if '@pulsar/ui' in deps:
            deps['@pulsar/ui'] = dep('ui')
        if uses_core:
            deps['@pulsar/core'] = dep('core')
        if '@pulsar/game' in deps:
            deps['@pulsar/game'] = dep('game')
        pkg['dependencies'] = dict(sorted(deps.items()))
        save(os.path.join(root, 'package.json'), pkg)
        print(f'{name}: {n} files rewritten, core={uses_core}')


def literal_text(text):
    """@pulsar/ui/app/… and the old subpaths named in strings, paths and docs (not only import specifiers)."""
    for f in PURE:
        stem = re.sub(r'\.tsx?$', '', f)
        text = re.sub(r'@pulsar/ui/app/components/ui/' + re.escape(f if f.endswith('.css') else stem) + r'(\.tsx?)?\b',
                      '@pulsar/ui/components/' + (f if f.endswith('.css') else stem), text)
    for f in STYLES:
        text = text.replace('node_modules/@pulsar/ui/app/styles/' + f, 'node_modules/@pulsar/ui/src/styles/' + f)
        text = text.replace('@pulsar/ui/app/styles/' + f, '@pulsar/ui/styles/' + f)
    text = text.replace('@pulsar/ui/app/', '@pulsar/core/app/').replace('@pulsar/ui/app\'', "@pulsar/core/app'")
    text = text.replace('node_modules/@pulsar/ui/packages/', 'node_modules/@pulsar/core/packages/')
    for sub in CORE_SUBPATHS:
        text = re.sub(r'@pulsar/ui/' + re.escape(sub) + r'(?![\w-])', '@pulsar/core/' + sub, text)
    return text


TEXT = ('.ts', '.tsx', '.mts', '.mjs', '.js', '.css', '.html', '.sh', '.md', '.feature')


def literals():
    for name in ('game', 'parent', 'admin', 'web', 'api', 'platform', 'core'):
        root = repo(name)
        n = 0
        for dp, dns, fns in os.walk(root):
            dns[:] = [d for d in dns if d not in ('node_modules', 'dist', '.git', 'target', 'split-repos')]
            for f in fns:
                if not f.endswith(TEXT) or f == 'CLAUDE.md' or 'gemini-notebook' in f:
                    continue
                p = os.path.join(dp, f)
                try:
                    text = open(p, encoding='utf-8').read()
                except UnicodeDecodeError:
                    continue
                new = literal_text(text)
                if new != text:
                    open(p, 'w', encoding='utf-8').write(new)
                    n += 1
        print(f'{name}: {n} files name @pulsar/core now')


def tsx():
    """Node strips types only outside node_modules, and @pulsar/ui / @pulsar/core are installed there: what node runs
    of them (tests, generators) goes through tsx."""
    for root in (repo('core'), repo('game'), os.path.join(repo('admin'), 'web'), repo('web'), repo('mail-templates')):
        pkg = load(os.path.join(root, 'package.json'))
        pkg['scripts'] = {k: re.sub(r'(^|&& )node (?!--import)', r'\1node --import tsx ', v) for k, v in pkg.get('scripts', {}).items()}
        pkg.setdefault('devDependencies', {})['tsx'] = '^4.23.16'
        pkg['devDependencies'] = dict(sorted(pkg['devDependencies'].items()))
        save(os.path.join(root, 'package.json'), pkg)
    print('tsx: test and generator scripts run through tsx')


STEPS = {'core': core, 'consumers': consumers, 'literals': literals, 'tsx': tsx}

if __name__ == '__main__':
    for step in sys.argv[1:]:
        STEPS[step]()

# ---- done by hand after the steps above (2026-12-14), to repeat if the split is run again ----------------------------
# ui:    per-component exports in package.json; src/vite.ts keeps only brandAssets + versionStamp; brand-icons.mjs moved in
#        from the game (writes assets/ and assets/mail/); own node_modules.
# core:  @pulsar/ui as a dependency; the analytics test that read Java became WonderKids/scripts/contracts/analytics.test.ts.
# mail-templates: git filter-repo --path mail-templates/ --path-rename mail-templates/: (+ docs emails/mail-templates.md,
#        skill mail-templates) from admin; assets/mail/ copied from web; scripts read '..' paths, @pulsar/ui imports,
#        BREVO_ENV_FILE; admin: web/* lifted to the root, @mail-templates alias → the package.
# game:  scripts/outputs.mjs (PULSAR_CATALOG_DIR, PULSAR_API_CONTENT_DIR, default generated/); e2e webServers only with
#        PULSAR_API_DIR / PULSAR_SITE_DIR; platform.test reads ui's styles from node_modules.
# parent: own .env.local for the Stripe/Auth0 scripts; dev-billing.sh → api/scripts.
# api:   Env reads only .env.local; docker-compose.yml (db) moved in; test copies under src/test/resources/{specs,mail-templates};
#        dev-prod.sh moved in from the platform.
# root:  WonderKids/scripts (own git repo): dev.sh, test.sh, deploy.sh(+prod/dev), version.mjs, run-progress.mjs, lib/tty.sh
#        moved from the platform; new link.sh, sync.sh, contracts/.
