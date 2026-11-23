"""
«Водойми» (колишні «Моря та океани») — пакет завдань (game-task-pack, механіка UI_GLOBE_EXPLORER), зібраний з objects.tsv (назви й факти
вручну), history.tsv (історія відкриттів) і computed.json (що видно з карти: океан, береги, сусіди, гирла річок).

Пише:
  ../pack/oceans.json                              — увесь пакет: завдання, рівні, підказки, факти, три мови
  game/src/games/geography/content/globe.ts    — завдання без слів (ключ, рівень, ціль, куди дивиться глобус)
  game/src/locales/app/<мова>/games/geography.json → globe.{names,tasks} — слова

Запуск: .venv/bin/python pack.py (після geometry.py)
"""
import csv
import json
import math
from pathlib import Path

HERE = Path(__file__).parent
APP = HERE / '../../../../../game/src'
LANGS = ['uk', 'en', 'pl']
TIERS = {'A': (1, 10), 'H': (11, 25), 'C': (26, 60), 'D': (61, 95), 'E': (96, 130), 'F': (131, 165), 'G': (166, 200)}
STEPS = 200
# A water of one country (tier R, `only` in objects.tsv — the Southern Bug, Svitiaz, Śniardwy) is asked only of a child
# from there, on the steps its `home` names; the oceans, the seas and the great rivers and lakes are for everyone.
# The other questions about a home water come a few steps after its «find».
HOME_SPACING = 3
# What the globe names by itself: the seas of at least this many km² (with the task's own waters), the rivers and
# lakes within this many degrees of the target.
BIG_SEA = 350_000
NEAR_DEG = {'seas': 35, 'rivers': 14, 'lakes': 20}

W = {
    'uk': dict(
        compare='Що більше: {a} чи {b}? Торкнись більшого.', h1Compare='Подивись на обидва: {a} і {b}.', h2Compare='Більше те, що займає більше місця на глобусі.', fBigger='{big} більше, ніж {small}, приблизно в {k} {times}.', times2='рази', times5='разів', between='Знайди протоку між такими водами: {a} і {b}.', riverInto='Знайди річку, що впадає сюди: {mouth}.', oceanCountry='Знайди океан, що омиває країну {country}.', seaCountry='Знайди море, що омиває країну {country}.',
        lakeShores='Знайди озеро на землях таких країн: {list}.', h1Land='Шукай на землях таких країн: {list}.', h1LandOne='Шукай у країні {list}.', fLand='{name} лежить на землях таких країн: {list}.', fLandOne='{name} лежить у країні {list}.',
        find='Знайди на глобусі: {name}.', findRiver='Знайди на глобусі річку {name}.',
        ocean='До якого океану належить {name}? Торкнись цього океану.',
        shores='Знайди воду, що омиває береги таких країн: {list}.',
        near='Знайди на глобусі: {name}. Вона поруч із: {other}.',
        mouth='Куди впадає річка {name}? Торкнись того, у що вона впадає.',
        through='Знайди річку, що тече через такі країни: {list}.',
        record={'pacific': 'Знайди найбільший океан Землі.', 'arctic': 'Знайди найменший і найхолодніший океан.', 'indian': 'Знайди найтепліший океан.', 'southern': 'Знайди океан, що оточує Антарктиду.', 'atlantic': 'Знайди океан між Америкою з одного боку та Європою й Африкою з другого.'},
        h1Ocean='Шукай у такому океані: {ocean}.', h1Big='Поверни глобус — потрібна вода вже перед тобою.', h1River='Ця річка тече через: {list}.', h1Mouth='Простеж річку пальцем до самого кінця.',
        h2Shores='Тут береги країн: {list}.', h2Near='Поруч лежить: {other}.', h2Mouth='Річка впадає сюди: {mouth}.', h2Letter='Назва починається на літеру «{letter}».', h2Kind='Це {kind}.',
        h3='Дивись: глобус сам повертається до потрібного місця. Торкнись того, що світиться.', h2Label='Пошукай на глобусі підпис із цією назвою.', h2Look='Поверни глобус і наблизь його двома пальцями — так легше роздивитися підписи.', isKind={'ocean': 'Це океан.', 'sea': 'Це море.', 'gulf': 'Це затока.', 'strait': 'Це протока.', 'river': 'Це річка.', 'lake': 'Це озеро.'},
        fShores='{name} омиває береги таких країн: {list}.', fOcean='{name} належить до океану: {ocean}.', fNoOcean='{name} не з’єднане з жодним океаном.',
        fThrough='{name} тече через такі країни: {list}.', fMouth='{name} несе свою воду сюди: {mouth}.', fNear='Поруч із місцем {name} лежить: {other}.',
        kind={'ocean': 'океан', 'sea': 'море', 'gulf': 'затока', 'strait': 'протока', 'river': 'річка', 'lake': 'озеро'},
        andw='і', antarctica='Антарктида'),
    'en': dict(
        compare='Which is bigger: {a} or {b}? Tap the bigger one.', h1Compare='Look at both: {a} and {b}.', h2Compare='The bigger one takes up more room on the globe.', fBigger='{big} is about {k} times bigger than {small}.', times2='', times5='', between='Find the strait between {a} and {b}.', riverInto='Find the river that flows into {mouth}.', oceanCountry='Find the ocean that washes {country}.', seaCountry='Find the sea that washes {country}.',
        lakeShores='Find the lake shared by these countries: {list}.', h1Land='Look in these countries: {list}.', h1LandOne='Look in {list}.', fLand='{name} lies in these countries: {list}.', fLandOne='{name} lies in {list}.',
        find='Find on the globe: {name}.', findRiver='Find the river {name} on the globe.',
        ocean='Which ocean does {name} belong to? Tap that ocean.',
        shores='Find the water that washes the shores of: {list}.',
        near='Find on the globe: {name}. It lies next to {other}.',
        mouth='Where does the river {name} flow to? Tap the water it flows into.',
        through='Find the river that flows through: {list}.',
        record={'pacific': 'Find the largest ocean on Earth.', 'arctic': 'Find the smallest and coldest ocean.', 'indian': 'Find the warmest ocean.', 'southern': 'Find the ocean that surrounds Antarctica.', 'atlantic': 'Find the ocean between the Americas on one side and Europe and Africa on the other.'},
        h1Ocean='Look in this ocean: {ocean}.', h1Big='Turn the globe — the water you need is right in front of you.', h1River='This river flows through: {list}.', h1Mouth='Follow the river with your finger to its very end.',
        h2Shores='The shores here belong to: {list}.', h2Near='Next to it lies {other}.', h2Mouth='The river flows into {mouth}.', h2Letter='Its name starts with the letter “{letter}”.', h2Kind='It is a {kind}.',
        h3='Watch: the globe turns to the right place by itself. Tap what glows.', h2Label='Look for a label with this name on the globe.', h2Look='Turn the globe and zoom in with two fingers — the labels are easier to see.', isKind={'ocean': 'It is an ocean.', 'sea': 'It is a sea.', 'gulf': 'It is a gulf.', 'strait': 'It is a strait.', 'river': 'It is a river.', 'lake': 'It is a lake.'},
        fShores='{name} washes the shores of: {list}.', fOcean='{name} belongs to {ocean}.', fNoOcean='{name} is not joined to any ocean.',
        fThrough='{name} flows through: {list}.', fMouth='{name} carries its water into {mouth}.', fNear='Next to {name} lies {other}.',
        kind={'ocean': 'ocean', 'sea': 'sea', 'gulf': 'gulf', 'strait': 'strait', 'river': 'river', 'lake': 'lake'},
        andw='and', antarctica='Antarctica'),
    'pl': dict(
        compare='Co jest większe: {a} czy {b}? Dotknij większego.', h1Compare='Popatrz na oba: {a} i {b}.', h2Compare='Większe jest to, co zajmuje więcej miejsca na globusie.', fBigger='{big} jest około {k} razy większe niż {small}.', times2='', times5='', between='Znajdź cieśninę między: {a} i {b}.', riverInto='Znajdź rzekę, która wpada tutaj: {mouth}.', oceanCountry='Znajdź ocean, który obmywa kraj {country}.', seaCountry='Znajdź morze, które obmywa kraj {country}.',
        lakeShores='Znajdź jezioro na ziemiach tych krajów: {list}.', h1Land='Szukaj w tych krajach: {list}.', h1LandOne='Szukaj w kraju {list}.', fLand='{name} leży na ziemiach tych krajów: {list}.', fLandOne='{name} leży w kraju {list}.',
        find='Znajdź na globusie: {name}.', findRiver='Znajdź na globusie rzekę {name}.',
        ocean='Do jakiego oceanu należy {name}? Dotknij tego oceanu.',
        shores='Znajdź wodę, która obmywa brzegi krajów: {list}.',
        near='Znajdź na globusie: {name}. Leży obok: {other}.',
        mouth='Dokąd wpada rzeka {name}? Dotknij miejsca, do którego wpada.',
        through='Znajdź rzekę, która płynie przez kraje: {list}.',
        record={'pacific': 'Znajdź największy ocean na Ziemi.', 'arctic': 'Znajdź najmniejszy i najzimniejszy ocean.', 'indian': 'Znajdź najcieplejszy ocean.', 'southern': 'Znajdź ocean, który otacza Antarktydę.', 'atlantic': 'Znajdź ocean między Amerykami z jednej strony a Europą i Afryką z drugiej.'},
        h1Ocean='Szukaj w tym oceanie: {ocean}.', h1Big='Obróć globus — potrzebna woda jest już przed tobą.', h1River='Ta rzeka płynie przez: {list}.', h1Mouth='Prowadź palcem wzdłuż rzeki aż do jej końca.',
        h2Shores='Tu są brzegi krajów: {list}.', h2Near='Obok leży: {other}.', h2Mouth='Rzeka wpada tutaj: {mouth}.', h2Letter='Nazwa zaczyna się na literę „{letter}”.', h2Kind='To jest {kind}.',
        h3='Patrz: globus sam obraca się do właściwego miejsca. Dotknij tego, co świeci.', h2Label='Poszukaj na globusie podpisu z tą nazwą.', h2Look='Obróć globus i przybliż go dwoma palcami — łatwiej zobaczyć podpisy.', isKind={'ocean': 'To jest ocean.', 'sea': 'To jest morze.', 'gulf': 'To jest zatoka.', 'strait': 'To jest cieśnina.', 'river': 'To jest rzeka.', 'lake': 'To jest jezioro.'},
        fShores='{name} obmywa brzegi krajów: {list}.', fOcean='{name} należy do oceanu: {ocean}.', fNoOcean='{name} nie łączy się z żadnym oceanem.',
        fThrough='{name} płynie przez kraje: {list}.', fMouth='{name} niesie swoją wodę tutaj: {mouth}.', fNear='Obok miejsca {name} leży: {other}.',
        kind={'ocean': 'ocean', 'sea': 'morze', 'gulf': 'zatoka', 'strait': 'cieśnina', 'river': 'rzeka', 'lake': 'jezioro'},
        andw='i', antarctica='Antarktyda'),
}


def country_names():
    out = {}
    uk = json.load(open(APP / 'locales/app/uk/games/geography.json', encoding='utf-8'))
    en = json.load(open(APP / 'locales/app/en/games/geography.json', encoding='utf-8'))
    pl = json.load(open(APP / 'locales/app/pl/games/geography.json', encoding='utf-8'))
    import re
    src = open(APP / 'games/geography/content/countries.ts', encoding='utf-8').read()
    codes = re.findall(r"\['([A-Z]{2})', J\.RANKED\[(\d+)\]", src)
    ranked = uk['content']['countries']['RANKED']
    out['uk'] = {c.lower(): ranked[i]['1'] for c, i in codes}
    out['en'] = {k: v.replace('the ', '', 1) if v.startswith('the ') else v for k, v in en['data']['places']['COUNTRIES'].items()}
    out['pl'] = {k: v.split('|')[0] for k, v in pl['data']['places']['COUNTRIES'].items()}
    return out


def cap(s):
    return s[:1].upper() + s[1:]


LAKE_WORDS = ('озеро ', 'lake ', 'jezioro ', 'the ')


def initial(n):
    """The letter a water's own name starts with — not the «озеро» / «Lake» / «the» before it."""
    low = n.lower()
    for w in LAKE_WORDS:
        if low.startswith(w):
            n = n[len(w):]
            break
    return n[:1].upper()


def main():
    objects = {r['id']: r for r in csv.DictReader(open(HERE / 'objects.tsv'), delimiter='\t')}
    history = list(csv.DictReader(open(HERE / 'history.tsv'), delimiter='\t'))
    comp = json.load(open(HERE / 'computed.json'))
    water = json.load(open(APP / 'core/game/templates/globeArt/water.json'))
    C = country_names()

    def name(oid, lang):
        return objects[oid][lang]

    def countries(codes, lang, most=3):
        names = [W[lang]['antarctica'] if c == 'aq' else C[lang].get(c) for c in codes]
        names = [n for n in names if n][:most]
        if not names:
            return None
        return names[0] if len(names) == 1 else f"{', '.join(names[:-1])} {W[lang]['andw']} {names[-1]}"

    def focus(oid):
        return water[oid]['at']

    def zoom(oid):
        a = comp[oid].get('area', 0)
        if objects[oid]['kind'] == 'ocean':
            return 1.0
        if objects[oid]['kind'] in ('river', 'lake'):
            # The visible half-width of the globe is about 57° / zoom: the water fills a good part of the disc.
            return round(max(1.3, min(10.0, 60 / max(6.0, comp[oid]['extent'] * 1.6))), 1)
        return 1.0 if a > 1_500_000 else 1.4 if a > 300_000 else 1.9 if a > 40_000 else 2.5

    tasks = []

    def only_of(ids):
        """The countries a task is for: those of every water of one country it names (None — everyone, set() — no one)."""
        sets = [set(objects[i]['only'].split(',')) for i in ids if objects.get(i, {}).get('only')]
        if not sets:
            return None
        return set.intersection(*sets)

    def layer_of(oid):
        k = objects[oid]['kind']
        return 'oceans' if k == 'ocean' else 'rivers' if k == 'river' else 'lakes' if k == 'lake' else 'seas'

    def degrees(a, b):
        (x1, y1), (x2, y2) = a, b
        p1, p2, dl = math.radians(y1), math.radians(y2), math.radians(x2 - x1)
        return math.degrees(math.acos(max(-1, min(1, math.sin(p1) * math.sin(p2) + math.cos(p1) * math.cos(p2) * math.cos(dl)))))

    def labels_for(layer, target, refs, only):
        """The names the globe shows by itself (the owner, 2026-11-20): the oceans for a question about oceans; the
        great seas around, for one about seas; the rivers or the lakes around, for one about them — and the waters the
        task names. A water of one country is named only to a child from there."""
        def mine(i):
            o = objects[i]['only']
            return not o or (only is not None and set(o.split(',')) & only)
        around = focus(target)
        if layer == 'oceans':
            out = [i for i, o in objects.items() if o['kind'] == 'ocean']
        elif layer == 'seas':
            out = [i for i, o in objects.items() if o['kind'] in ('sea', 'gulf') and comp[i].get('area', 0) >= BIG_SEA and degrees(water[i]['at'], around) < NEAR_DEG['seas']]
        else:
            kind = 'river' if layer == 'rivers' else 'lake'
            out = [i for i, o in objects.items() if o['kind'] == kind and degrees(water[i]['at'], around) < NEAR_DEG[layer] and mine(i)]
        return list(dict.fromkeys([target, *refs, *out]))

    def task(key, tier, target, prompt, hints, facts, home=None, mode='globe_tap', near=(), refs=()):
        ids = [target, *near, *refs]
        only = only_of(ids)
        if only is not None and not only:
            return
        layer = layer_of(target)
        start = None
        if objects[target]['kind'] in ('river', 'lake') and not key.startswith('compare:'):
            # A river or a lake: the globe opens on it, close enough to see it (the owner: «зазумлена до цієї річки»).
            start = {'focus': focus(target), 'zoom': zoom(target)}
        tasks.append({'key': key, 'tier': 'R' if only else tier, 'target': target, 'mode': mode, 'focus': focus(target), 'zoom': zoom(target), 'near': list(near)[:4],
                      'layer': layer, 'labels': labels_for(layer, target, [r for r in [*near, *refs] if r in objects], only), 'start': start,
                      'only': sorted(c.upper() for c in only) if only else None,
                      'home': home, 'prompt': prompt, 'hints': hints, 'facts': facts})

    def by_lang(fn):
        return {l: fn(l) for l in LANGS}

    def fill(t, **kw):
        return t.format(**kw)

    def facts_of(oid):
        o, c = objects[oid], comp[oid]
        out = []
        if o['fact_uk']:
            out.append(by_lang(lambda l: o[f'fact_{l}']))
        if o['kind'] == 'lake':
            if countries(c['shores'], 'uk'):
                one = len([s for s in c['shores'] if C['uk'].get(s)]) == 1
                out.append(by_lang(lambda l: fill(W[l]['fLandOne' if one else 'fLand'], name=cap(name(oid, l)), list=countries(c['shores'], l, 5))))
            return out
        if o['kind'] == 'river':
            if countries(c['countries'], 'uk'):
                out.append(by_lang(lambda l: fill(W[l]['fThrough'], name=cap(name(oid, l)), list=countries(c['countries'], l, 5))))
            out.append(by_lang(lambda l: fill(W[l]['fMouth'], name=cap(name(oid, l)), mouth=name(c['mouth'], l))))
            return out
        if countries(c['shores'], 'uk') and o['kind'] != 'ocean':
            out.append(by_lang(lambda l: fill(W[l]['fShores'], name=cap(name(oid, l)), list=countries(c['shores'], l, 5))))
        if o['kind'] != 'ocean':
            if c['ocean'] == '-':
                out.append(by_lang(lambda l: fill(W[l]['fNoOcean'], name=cap(name(oid, l)))))
            else:
                out.append(by_lang(lambda l: fill(W[l]['fOcean'], name=cap(name(oid, l)), ocean=name(c['ocean'], l))))
        if c.get('near'):
            out.append(by_lang(lambda l: fill(W[l]['fNear'], name=name(oid, l), other=name(c['near'][0], l))))
        return out

    def hints_water(oid, second):
        c = comp[oid]
        ocean = c.get('ocean')
        h1 = by_lang(lambda l: fill(W[l]['h1Ocean'], ocean=name(ocean, l)) if ocean and ocean not in ('-', oid) else W[l]['h1Big'])
        return [h1, second, by_lang(lambda l: W[l]['h3'])]

    def second_for(oid):
        c = comp[oid]
        if objects[oid]['kind'] == 'lake' and countries(c['shores'], 'uk'):
            one = len([x for x in c['shores'] if C['uk'].get(x)]) == 1
            return by_lang(lambda l: fill(W[l]['h1LandOne' if one else 'h1Land'], list=countries(c['shores'], l)))
        if c.get('near'):
            return by_lang(lambda l: fill(W[l]['h2Near'], other=name(c['near'][0], l)))
        if countries(c.get('shores', []), 'uk'):
            return by_lang(lambda l: fill(W[l]['h2Shores'], list=countries(c['shores'], l)))
        return by_lang(lambda l: fill(W[l]['h2Letter'], letter=initial(name(oid, l))))

    # Oceans: find, the records, the shores they wash.
    for oid, o in objects.items():
        if o['kind'] != 'ocean':
            continue
        facts = facts_of(oid)
        task(f'find:{oid}', 'A', oid, by_lang(lambda l: fill(W[l]['find'], name=name(oid, l))), hints_water(oid, by_lang(lambda l: fill(W[l]['h2Letter'], letter=initial(name(oid, l))))), facts)
        task(f'record:{oid}', 'A', oid, by_lang(lambda l: W[l]['record'][oid]), hints_water(oid, by_lang(lambda l: fill(W[l]['h2Kind'], kind=W[l]['kind']['ocean']))), facts)
    # History of discovery.
    for h in history:
        t = h['target']
        task(f'history:{h["key"]}', 'H', t, by_lang(lambda l: h[f'ask_{l}']), hints_water(t, second_for(t)), [by_lang(lambda l: h[f'fact_{l}'])] + facts_of(t)[:1])
    # Waters: find, which ocean, whose shores, next to whom.
    for oid, o in objects.items():
        if o['kind'] in ('ocean', 'river', 'lake'):
            continue
        c = comp[oid]
        tier, home = o['tier'], o['home'] or None
        facts = facts_of(oid)
        task(f'find:{oid}', tier, oid, by_lang(lambda l: fill(W[l]['find'], name=name(oid, l))), hints_water(oid, second_for(oid)), facts, home, near=c['near'])
        if c['ocean'] not in ('-', None):
            ocean = c['ocean']
            task(f'ocean:{oid}', tier, ocean, by_lang(lambda l: fill(W[l]['ocean'], name=name(oid, l))),
                 [by_lang(lambda l: W[l]['h1Big']), by_lang(lambda l: fill(W[l]['h2Letter'], letter=initial(name(ocean, l)))), by_lang(lambda l: W[l]['h3'])], facts[::-1], home, refs=[oid])
        if len([s for s in c['shores'] if C['uk'].get(s) or s == 'aq']) >= 2:
            task(f'shores:{oid}', tier, oid, by_lang(lambda l: fill(W[l]['shores'], list=countries(c['shores'], l))), hints_water(oid, by_lang(lambda l: fill(W[l]['h2Kind'], kind=W[l]['kind'][o['kind']]))), facts[1:] + facts[:1], home)
        if c['near']:
            other = c['near'][-1]
            task(f'near:{oid}', tier, oid, by_lang(lambda l: fill(W[l]['near'], name=name(oid, l), other=name(other, l))), hints_water(oid, by_lang(lambda l: fill(W[l]['h2Kind'], kind=W[l]['kind'][o['kind']]))), facts[-1:] + facts[:-1], home, near=[other])
    # Rivers: find, where it flows, through whom.
    for oid, o in objects.items():
        if o['kind'] != 'river':
            continue
        c = comp[oid]
        tier, home = o['tier'], o['home'] or None
        facts = facts_of(oid)
        through = countries(c['countries'], 'uk')
        h1 = by_lang(lambda l: fill(W[l]['h1River'], list=countries(c['countries'], l))) if through else by_lang(lambda l: W[l]['h1Big'])
        task(f'river:{oid}', tier, oid, by_lang(lambda l: fill(W[l]['findRiver'], name=name(oid, l))), [h1, by_lang(lambda l: fill(W[l]['h2Mouth'], mouth=name(c['mouth'], l))), by_lang(lambda l: W[l]['h3'])], facts, home)
        task(f'mouth:{oid}', tier, c['mouth'], by_lang(lambda l: fill(W[l]['mouth'], name=name(oid, l))), [by_lang(lambda l: W[l]['h1Mouth']), by_lang(lambda l: fill(W[l]['h2Kind'], kind=W[l]['kind'][objects[c['mouth']]['kind']])), by_lang(lambda l: W[l]['h3'])], facts[::-1], home, refs=[oid])
        if len([x for x in c['countries'] if C['uk'].get(x)]) >= 2:
            task(f'through:{oid}', tier, oid, by_lang(lambda l: fill(W[l]['through'], list=countries(c['countries'], l))), [by_lang(lambda l: fill(W[l]['h2Mouth'], mouth=name(c['mouth'], l))), by_lang(lambda l: fill(W[l]['h2Letter'], letter=initial(name(oid, l)))), by_lang(lambda l: W[l]['h3'])], facts[1:] + facts[:1], home)


    # Lakes: find, whose land they lie on.
    for oid, o in objects.items():
        if o['kind'] != 'lake':
            continue
        c = comp[oid]
        tier, home = o['tier'], o['home'] or None
        facts = facts_of(oid)
        letter = by_lang(lambda l: fill(W[l]['h2Letter'], letter=initial(name(oid, l))))
        first = second_for(oid) if countries(c['shores'], 'uk') else by_lang(lambda l: fill(W[l]['h2Kind'], kind=W[l]['kind']['lake']))
        task(f'find:{oid}', tier, oid, by_lang(lambda l: fill(W[l]['find'], name=name(oid, l))), [first, letter, by_lang(lambda l: W[l]['h3'])], facts, home)
        if len([s for s in c['shores'] if C['uk'].get(s)]) >= 2:
            task(f'land:{oid}', tier, oid, by_lang(lambda l: fill(W[l]['lakeShores'], list=countries(c['shores'], l))), [by_lang(lambda l: fill(W[l]['h2Kind'], kind=W[l]['kind']['lake'])), letter, by_lang(lambda l: W[l]['h3'])], facts[1:] + facts[:1], home)

    # Bigger or smaller: two seas (or gulfs) of a tier, at least twice apart in size.
    import random
    rnd = random.Random(7)
    for tier, kinds in (('C', ('sea', 'gulf')), ('E', ('sea', 'gulf')), ('F', ('sea', 'gulf')), ('G', ('sea', 'gulf')), ('D', ('lake',)), ('G', ('lake',))):
        pool = [oid for oid, o in objects.items() if o['tier'] == tier and o['kind'] in kinds and comp[oid].get('area', 0) > 0 and (o['kind'] == 'lake' or comp[oid]['ocean'] != '-')]
        if len(pool) < 2:
            continue
        pairs = set()
        for _ in range(len(pool) * 6):
            a, b = rnd.sample(pool, 2)
            big, small = (a, b) if comp[a]['area'] > comp[b]['area'] else (b, a)
            k = comp[big]['area'] / max(1, comp[small]['area'])
            if 2 <= k <= 40 and (big, small) not in pairs and len(pairs) < len(pool) * 1.75:
                pairs.add((big, small))
        for big, small in sorted(pairs):
            k = round(comp[big]['area'] / comp[small]['area'])
            first, second = (big, small) if rnd.random() < 0.5 else (small, big)
            few = k % 10 in (2, 3, 4) and k % 100 not in (12, 13, 14)
            times = lambda l: W[l]['times2'] if few else W[l]['times5']
            task(f'compare:{first}:{second}', tier, big, by_lang(lambda l: fill(W[l]['compare'], a=name(first, l), b=name(second, l))),
                 [by_lang(lambda l: fill(W[l]['h1Compare'], a=name(first, l), b=name(second, l))), by_lang(lambda l: W[l]['h2Compare']), by_lang(lambda l: W[l]['h3'])],
                 [by_lang(lambda l: ' '.join(fill(W[l]['fBigger'], big=cap(name(big, l)), small=name(small, l), k=k, times=times(l)).split()))] + facts_of(big)[:1], near=[small], refs=[first, second])
    # A strait between two waters.
    for oid, o in objects.items():
        near = comp[oid].get('near', [])
        if o['kind'] == 'strait' and len(near) >= 2:
            a, b = near[0], near[1]
            task(f'between:{oid}', o['tier'], oid, by_lang(lambda l: fill(W[l]['between'], a=name(a, l), b=name(b, l))), hints_water(oid, by_lang(lambda l: fill(W[l]['h2Letter'], letter=initial(name(oid, l))))), facts_of(oid), o['home'] or None, near=[a, b])
    # The river that flows into a water — where it is the only one of ours.
    into = {}
    for oid, o in objects.items():
        if o['kind'] == 'river':
            into.setdefault(comp[oid]['mouth'], []).append(oid)
    for mouth, rivers in into.items():
        if len(rivers) == 1:
            r = rivers[0]
            task(f'into:{r}', objects[r]['tier'], r, by_lang(lambda l: fill(W[l]['riverInto'], mouth=name(mouth, l))),
                 [by_lang(lambda l: fill(W[l]['h1River'], list=countries(comp[r]['countries'], l) or name(mouth, l))), by_lang(lambda l: fill(W[l]['h2Letter'], letter=initial(name(r, l)))), by_lang(lambda l: W[l]['h3'])], facts_of(r), objects[r]['home'] or None, refs=[mouth])
    # The ocean (or the sea) that washes a country — where it washes only that one country of ours.
    import re
    ranked = [c.lower() for c in re.findall(r"\['([A-Z]{2})', J\.RANKED", open(APP / 'games/geography/content/countries.ts', encoding='utf-8').read())]
    # The ocean of a country is asked only where the country lies on that open ocean itself and on no other ocean, not
    # even through a sea: Lithuania is on the Baltic, so no ocean «washes Lithuania» (the owner, 2026-11-20); Norway
    # is on the Atlantic's and the Arctic's seas, so it has no single answer.
    direct = {oid: set(comp[oid]['shores']) for oid, o in objects.items() if o['kind'] == 'ocean'}
    for kind, tpl in (('ocean', 'oceanCountry'), ('sea', 'seaCountry')):
        washers = {}
        for oid, o in objects.items():
            if comp[oid].get('ocean') in (None, '-') or o['kind'] in ('river', 'lake'):
                continue
            # A country is washed by an ocean also through that ocean's seas and gulfs.
            whose = oid if kind == 'sea' else (oid if o['kind'] == 'ocean' else comp[oid]['ocean'])
            if kind == 'sea' and o['kind'] != 'sea':
                continue
            for cc in comp[oid].get('shores', []):
                if whose not in washers.setdefault(cc, []):
                    washers[cc].append(whose)
        for cc, ws in washers.items():
            if len(ws) != 1 or cc not in C['uk'] or cc not in ranked:
                continue
            w = ws[0]
            if kind == 'ocean' and cc not in direct[w]:
                continue
            rank = ranked.index(cc)
            tier = ('A' if rank < 60 else 'G') if kind == 'ocean' else ('C' if objects[w]['tier'] == 'C' and rank < 80 else 'F' if objects[w]['tier'] in ('C', 'F') else 'G')
            task(f'{kind}Of:{cc}', tier, w, by_lang(lambda l: fill(W[l][tpl], country=C[l][cc])), hints_water(w, second_for(w)), facts_of(w)[::-1] or facts_of(w))

    # The ladder of every task (the owner, 2026-11-21): 1 — words: what kind of water it is and where (the shores of the
    # best-known countries, its ocean, the countries a river flows through) — never what the task already says;
    # 2 — the first letter of its name, only when the name was not in the task (else another clue, else «find its
    # label»); 3 — the globe turns there by itself (closer for a small water) and the place glows. A question «which is
    # bigger» keeps its own two rungs.
    fame = {c: i for i, c in enumerate(ranked)}

    def by_fame(codes, skip=''):
        return [c for c in sorted(codes, key=lambda c: fame.get(c, 10_000)) if c == 'aq' or (C['uk'].get(c) and C['uk'][c] not in skip)]

    def clues(oid, prompt):
        """The clues about a water as (words by language, the names they mention in Ukrainian)."""
        o, c = objects[oid], comp[oid]
        out = []
        k = o['kind']
        if k == 'river':
            if countries(c.get('countries', []), 'uk'):
                out.append((by_lang(lambda l: fill(W[l]['h1River'], list=countries(by_fame(c['countries']), l))), [C['uk'].get(x, '') for x in c['countries']]))
            if c.get('mouth'):
                out.append((by_lang(lambda l: fill(W[l]['h2Mouth'], mouth=name(c['mouth'], l))), [name(c['mouth'], 'uk')]))
        elif k == 'lake':
            shores = by_fame(c.get('shores', []))
            if shores:
                one = len(shores) == 1
                out.append((by_lang(lambda l: fill(W[l]['h1LandOne' if one else 'h1Land'], list=countries(shores, l))), [C['uk'].get(x, '') for x in shores]))
        else:
            if k != 'ocean' and c.get('ocean') not in (None, '-', oid):
                out.append((by_lang(lambda l: fill(W[l]['h1Ocean'], ocean=name(c['ocean'], l))), [name(c['ocean'], 'uk')]))
            shores = by_fame(c.get('shores', []), prompt['uk'])
            if len(shores) >= 1:
                out.append((by_lang(lambda l: fill(W[l]['h2Shores'], list=countries(shores, l))), [C['uk'].get(x, '') for x in shores[:3]]))
        for other in c.get('near', [])[:1]:
            out.append((by_lang(lambda l: fill(W[l]['h2Near'], other=name(other, l))), [name(other, 'uk')]))
        # A clue that repeats the task says nothing new.
        return [(words, names) for words, names in out if not any(n and n.lower() in prompt['uk'].lower() for n in names)]

    def bare(n):
        low = n.lower()
        for w in LAKE_WORDS:
            if low.startswith(w):
                return low[len(w):]
        return low

    for t in tasks:
        if t['key'].startswith('compare:'):
            t['hints'] = [t['hints'][0], t['hints'][1], by_lang(lambda l: W[l]['h3'])]
            continue
        oid, prompt = t['target'], t['prompt']
        kind = objects[oid]['kind']
        found = clues(oid, prompt)
        # «Це річка. Ця річка тече через …» says it twice: a river's clue names its kind itself.
        said_kind = W['uk']['kind'][kind] in prompt['uk'].lower() or kind == 'river'
        first = found.pop(0)[0] if found else None
        h1 = by_lang(lambda l: ' '.join(x for x in ('' if said_kind else W[l]['isKind'][kind], first[l] if first else '') if x) or W[l]['h2Label'])
        named = bare(name(oid, 'uk')) in prompt['uk'].lower()
        if not named:
            h2 = by_lang(lambda l: fill(W[l]['h2Letter'], letter=initial(name(oid, l))))
        elif found:
            h2 = found.pop(0)[0]
        else:
            h2 = by_lang(lambda l: W[l]['h2Label'])
        if h2['uk'] == h1['uk']:
            h2 = by_lang(lambda l: W[l]['h2Look'])
        t['hints'] = [h1, h2, by_lang(lambda l: W[l]['h3'])]

    # Levels: each tier spread over its range — first every «find», then the other ways to ask about the same waters.
    first = ('find:', 'river:', 'record:', 'history:')
    for tier, (lo, hi) in TIERS.items():
        ours = [t for t in tasks if t['tier'] == tier and not t['only']]
        ours.sort(key=lambda t: (not t['key'].startswith(first),))
        # Then deal the rest out by answer, in turn: six «which ocean washes …» in a row were all the Atlantic, and a
        # level made of neighbouring steps asked the same water five times (the owner, 2026-11-21).
        head = [t for t in ours if t['key'].startswith(first)]
        rest = [t for t in ours if not t['key'].startswith(first)]
        piles = {}
        for t in rest:
            piles.setdefault(t['target'], []).append(t)
        dealt = []
        while any(piles.values()):
            for target in sorted(piles, key=lambda x: -len(piles[x])):
                if piles[target]:
                    dealt.append(piles[target].pop(0))
        ours = head + dealt
        span = hi - lo + 1
        for i, t in enumerate(ours):
            # Ten tasks on the very first level; the rest of a tier evenly over its levels.
            t['level'] = lo if (lo == 1 and i < 10) else min(hi, lo + (i * span) // max(1, len(ours)))
            if lo == 1 and i >= 10:
                t['level'] = min(hi, 2 + ((i - 10) * (span - 1)) // max(1, len(ours) - 10))
    # Waters of one country: on the steps of that country only — «find» on its `home` step, every next question a few steps on.
    regional = {}
    for t in tasks:
        if t['only']:
            t['level'] = STEPS
            regional.setdefault(t['target'] if t['key'].startswith(('find:', 'river:')) else t['key'], []).append(t)
    for t in tasks:
        if not t['only']:
            continue
        subject = t['key'].split(':')[1]
        homes = objects[subject]['home'] if subject in objects and objects[subject]['home'] else objects[t['target']]['home']
        order = [x for x in tasks if x['only'] and x['key'].split(':')[1] == subject]
        k = order.index(t) if t in order else 0
        t['levelOverrides'] = {}
        for pair in (homes or '').split(','):
            if not pair:
                continue
            land, lvl = pair.split(':')
            if land in t['only']:
                t['levelOverrides'][land] = max(1, min(STEPS, int(lvl) + k * HOME_SPACING))
    tasks[:] = [t for t in tasks if not t['only'] or t['levelOverrides']]
    # Home waters come sooner: the level of an object's «find» moved, its other questions with it.
    for t in tasks:
        if t['only']:
            continue
        overrides = {}
        if t['home']:
            for pair in t['home'].split(','):
                land, lvl = pair.split(':')
                shift = int(lvl) - next(x['level'] for x in tasks if x['key'].split(':', 1)[1] == t['key'].split(':', 1)[1] and x['key'].startswith(('find:', 'river:')))
                overrides[land] = max(1, min(STEPS, t['level'] + shift))
        t['levelOverrides'] = overrides

    # Write: the pack for people, the content for the game.
    pack_dir = HERE / '../pack'
    pack_dir.mkdir(exist_ok=True)
    json.dump([{k: v for k, v in t.items() if k not in ('tier', 'home')} for t in tasks], open(pack_dir / 'oceans.json', 'w'), ensure_ascii=False, indent=1)

    def ts_value(v):
        return json.dumps(v, ensure_ascii=False, separators=(', ', ': '))

    lines = ['/**', ' * «Моря та океани» — завдання на 3D-глобусі (UI_GLOBE_EXPLORER), без слів: слова — `globe.tasks` у `geography.json`.',
             ' * Згенеровано `docs/games/implemented/моря_та_океани/build/pack.py` — не правити вручну.', ' */',
             "export interface GlobeTask {\n  key: string;\n  level: number;\n  /** The level for a child of this country (`UA`, `PL`, `US`), where the water is home. */\n  levelOverrides: Record<string, number>;\n  /** Asked only of a child of these countries — a water of one country (the Southern Bug, Svitiaz); null — of everyone. */\n  only: string[] | null;\n  mode: 'globe_tap';\n  /** What is to be tapped: a water's or a river's id in `globeArt/water.json`. */\n  target: string;\n  /** Where the globe turns for the first hint: [longitude, latitude]. */\n  focus: [number, number];\n  zoom: number;\n  /** Waters lit up with the second hint. */\n  near: string[];\n  /** What the globe draws as borders: the oceans, the seas, the rivers or the lakes. */\n  layer: 'oceans' | 'seas' | 'rivers' | 'lakes';\n  /** The waters the globe names by itself. */\n  labels: string[];\n  /** Where the globe opens, when not on the far side: a river or a lake, close up. */\n  start: { focus: [number, number]; zoom: number } | null;\n}", '',
             '// prettier-ignore', 'export const GLOBE_TASKS: GlobeTask[] = [']
    for t in sorted(tasks, key=lambda t: t['level']):
        lines.append('  ' + ts_value({k: t[k] for k in ('key', 'level', 'levelOverrides', 'only', 'mode', 'target', 'focus', 'zoom', 'near', 'layer', 'labels', 'start')}) + ',')
    lines.append('];\n')
    (APP / 'games/geography/content/globe.ts').write_text('\n'.join(lines), encoding='utf-8')

    for l in LANGS:
        p = APP / f'locales/app/{l}/games/geography.json'
        d = json.load(open(p, encoding='utf-8'))
        d['globe'] = {
            'names': {oid: o[l] for oid, o in objects.items()},
            'tasks': {t['key']: {'prompt': t['prompt'][l], 'hints': [h[l] for h in t['hints']], 'facts': list(dict.fromkeys(f[l] for f in t['facts']))} for t in tasks},
        }
        json.dump(d, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
        open(p, 'a').write('\n')

    by_tier = {k: sum(1 for t in tasks if t['tier'] == k) for k in [*TIERS, 'R']}
    print(f'{len(tasks)} tasks', by_tier, 'levels', min(t["level"] for t in tasks), max(t["level"] for t in tasks))


if __name__ == '__main__':
    main()
