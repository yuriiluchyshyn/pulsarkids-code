import os, re, sys, collections
sys.path.insert(0, 'pulsar-kids/scripts/split-repos')
from imports import SPEC, code_files, resolve
WS='.'
UI=os.path.realpath('pulsar-kids-ui')
APP=os.path.join(UI,'app')
apps={'game':'pulsar-kids-game/src','cabinet':'pulsar-kids-parent/cabinet/src','admin':'pulsar-kids-admin/web/src','web':'pulsar-kids-web/src'}
extra={'game':['pulsar-kids-game/tests','pulsar-kids-game/scripts','pulsar-kids-game/e2e','pulsar-kids-game/seo-plugin.ts','pulsar-kids-game/vite.config.ts'],'admin':['pulsar-kids-admin/web/tests'],'cabinet':['pulsar-kids-parent/cabinet/seo-plugin.ts'],'ui':['pulsar-kids-ui/tests','pulsar-kids-ui/packages','pulsar-kids-ui/src']}
LIT=re.compile(r"ui/app/([\w/.\-]+)")
def targets(f):
    text=open(f,encoding='utf-8').read(); out=[]
    for m in SPEC.finditer(text):
        sp=m.group(3)
        if sp.startswith('@pulsar/ui/app/'): out.append(resolve(APP, sp[len('@pulsar/ui/app/'):]))
        elif sp.startswith('.'): out.append(resolve(os.path.dirname(f), sp))
        elif sp.startswith('@/') and f.startswith(APP)==False:
            root=[r for r in apps.values() if os.path.realpath(f).startswith(os.path.realpath(r))]
            if root: out.append(resolve(root[0], sp[2:]))
    for m in LIT.finditer(text):
        t=resolve(APP, m.group(1).rstrip('/'))
        if t: out.append(t)
        elif os.path.isdir(os.path.join(APP,m.group(1))):
            out.extend(os.path.join(dp,f) for dp,_,fs in os.walk(os.path.join(APP,m.group(1))) for f in fs)
    return [os.path.realpath(t) for t in out if t]
use=collections.defaultdict(set)
for app in list(apps)+['ui']:
    roots=([apps[app]] if app in apps else [])+extra.get(app,[])
    starts=[]
    for r in roots:
        starts += [r] if os.path.isfile(r) else list(code_files(r))
    seen=set(); stack=[os.path.realpath(f) for f in starts]
    while stack:
        f=stack.pop()
        if f in seen: continue
        seen.add(f)
        if f.startswith(APP): use[f].add(app)
        if f.endswith(('.ts','.tsx','.css','.mjs','.js')) and os.path.isfile(f): stack.extend(targets(f))
allf=[os.path.realpath(f) for f in code_files(APP)]
c=collections.Counter()
single=collections.defaultdict(list)
for f in allf:
    k=tuple(sorted(use.get(f,()))) or ('NONE',)
    c[k]+=1
    if len(k)==1: single[k[0]].append(os.path.relpath(f,APP))
for k,v in c.most_common(): print(v, '+'.join(k))
for k,v in single.items():
    print('\n==',k,len(v)); print('\n'.join(sorted(v)[:200]))
