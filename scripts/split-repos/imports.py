"""Rewrite import specifiers in TS/TSX/CSS files (RFC-002 restructuring).

`rewrite(files, fn)` calls `fn(file, spec)` for every `from '…'`, `import '…'`,
`import('…')`, `export … from '…'` and CSS `@import '…'`; `fn` returns the new
specifier or None to keep it.
"""
import os, re

SPEC = re.compile(r"""(\bfrom\s*|\bimport\s*\(\s*|\bimport\s+|@import\s+)(['"])([^'"\n]+)\2""")
CODE = ('.ts', '.tsx', '.mts', '.mjs', '.js', '.css')
EXTS = ('', '.ts', '.tsx', '.js', '.mjs', '/index.ts', '/index.tsx')


def code_files(root, skip=('node_modules', 'dist', '.git')):
    for dp, dns, fns in os.walk(root):
        dns[:] = [d for d in dns if d not in skip]
        for f in fns:
            if f.endswith(CODE):
                yield os.path.join(dp, f)


def rewrite(files, fn):
    changed = 0
    for path in files:
        text = open(path, encoding='utf-8').read()

        def sub(m):
            new = fn(path, m.group(3))
            return m.group(0) if new is None else f'{m.group(1)}{m.group(2)}{new}{m.group(2)}'

        out = SPEC.sub(sub, text)
        if out != text:
            open(path, 'w', encoding='utf-8').write(out)
            changed += 1
    return changed


def resolve(base_dir, spec_path):
    """The file a specifier path (without alias) points to, or None."""
    for ext in EXTS:
        p = os.path.normpath(os.path.join(base_dir, spec_path) + ext)
        if os.path.isfile(p):
            return p
    return None


def has_ext(spec):
    return bool(re.search(r'\.(ts|tsx|js|mjs|json|css)$', spec))


def relative(from_file, to_path, keep_ext):
    """A relative specifier from `from_file` to `to_path` (a file), with or without its extension."""
    rel = os.path.relpath(to_path, os.path.dirname(from_file))
    if not rel.startswith('.'):
        rel = './' + rel
    if not keep_ext:
        rel = re.sub(r'/index\.tsx?$', '', rel)
        rel = re.sub(r'\.(tsx?|js|mjs)$', '', rel)
    return rel
