"""
«Склади Карту» — the drawings of every map puzzle, made from Natural Earth (public domain).

    .venv/bin/python geometry.py ../geography_continents.md <out dir>

writes `<out dir>/s<stage>.json` — the drawings of the maps first met in that stage of the path
(the game loads one stage at a time). In the app: `game/src/games/geography/content/mapArt/`.

Reads the pieces' sources (`specs*.txt`, format in specs1.txt) and the pack's tasks, and writes
one drawing per outline: a 1000-wide board (`w`, `h`), the land and rivers behind the slots, and
every piece as an area (`a`, a path), a line (`l`, a river) or a place (`d`, a round slot), all in
the board's own units. A scene (`scene: true`) is a 100×100 drawing scaled to 1000×1000.

Data: `ne/` (Natural Earth 1:50m and 1:10m GeoJSON, nvkelso/natural-earth-vector). Python 3.14 + shapely 2
in `.venv` (`python3.14 -m venv .venv && .venv/bin/pip install shapely`).
"""
import json
import math
import re
import sys
from pathlib import Path

from shapely import affinity
from shapely.geometry import LineString, MultiLineString, MultiPoint, MultiPolygon, Point, Polygon, box, shape
from shapely.ops import unary_union, voronoi_diagram

HERE = Path(__file__).parent
NE = HERE / 'ne'
W = 1000.0
SIMPLIFY = 1.6  # board units
DOT = 34  # a place's radius, board units
MIN_AREA_SIZE = 34  # an area smaller than this across is shown as a place

_cache = {}


def features(name):
    if name not in _cache:
        _cache[name] = json.load(open(NE / f'{name}.geojson'))['features']
    return _cache[name]


def prop(f, *keys):
    p = f['properties']
    for k in keys:
        for kk in (k, k.upper(), k.lower()):
            if p.get(kk):
                return p[kk]
    return None


def clean(g):
    return g if g.is_valid else g.buffer(0)


def by_name(layer, name, keys=('name', 'name_en', 'NAME', 'NAME_EN')):
    want = name.lower()
    hits = [clean(shape(f['geometry'])) for f in features(layer) if any((f['properties'].get(k) or '').lower() == want for k in keys)]
    return unary_union(hits) if hits else None


def countries(fine):
    return features('ne_10m_admin_0_countries' if fine else 'ne_50m_admin_0_countries')


# Crimea is Ukraine. Natural Earth draws it inside Russia's polygon; we take it out of there.
CRIMEA = box(32.4, 44.3, 36.7, 46.25)


def country(code, fine):
    code = code.upper()
    hits = []
    for f in countries(fine):
        p = f['properties']
        if code in (p.get('ISO_A2'), p.get('ISO_A2_EH')):
            hits.append(clean(shape(f['geometry'])))
    g = unary_union(hits) if hits else None
    if g is not None and code in ('UA', 'RU'):
        ru = unary_union([clean(shape(f['geometry'])) for f in countries(fine) if f['properties'].get('ISO_A2_EH') == 'RU'])
        crimea = ru.intersection(CRIMEA)
        g = g.union(crimea) if code == 'UA' else g.difference(CRIMEA)
    return g


CONT = {'af': ['Africa'], 'eu': ['Europe'], 'as': ['Asia'], 'na': ['North America'], 'sa': ['South America'],
        'oc': ['Oceania'], 'an': ['Antarctica'], 'eurasia': ['Europe', 'Asia']}


def continent(cid, fine):
    if cid == 'au':
        return country('AU', fine)
    parts = []
    for f in countries(fine):
        p = f['properties']
        if p.get('CONTINENT') not in CONT[cid]:
            continue
        g = clean(shape(f['geometry']))
        name = p.get('ADMIN') or p.get('NAME')
        if name == 'France' and cid in ('eu', 'eurasia'):
            g = g.intersection(box(-10, 35, 20, 55))
        if name == 'Russia':
            if cid == 'eu':
                g = g.intersection(box(-180, 0, 60, 90))
        parts.append(g)
    if cid == 'as':
        parts.append(country('RU', fine).intersection(box(60, 0, 180, 90)))
    return unary_union(parts)


def land(fine):
    key = f'land{fine}'
    if key not in _cache:
        _cache[key] = unary_union([clean(shape(f['geometry'])) for f in features('ne_10m_land' if fine else 'ne_50m_land')])
    return _cache[key]


# ------------------------------------------------------------------ specs —

def read_specs():
    outlines = {}
    current = None
    for file in sorted(HERE.glob('specs*.txt')):
        for raw in open(file):
            line = raw.split('#', 1)[0].strip() if not raw.lstrip().startswith('#') else ''
            if not line:
                continue
            if line.startswith('= '):
                parts = line[2:].split()
                current = {'view': 'auto', 'pieces': {}, 'center': None}
                for word in parts[1:]:
                    if word.startswith('center='):
                        current['center'] = float(word[7:])
                    else:
                        current['view'] = word
                outlines[parts[0]] = current
            else:
                item, spec = line.split(None, 1)
                current['pieces'][item] = spec.strip()
    return outlines


# ------------------------------------------------------------------ the view —

class View:
    def __init__(self, lon0, lat0, lon1, lat1):
        if lon1 < lon0:
            lon1 += 360
        self.lon0, self.lat0, self.lon1, self.lat1 = lon0, lat0, lon1, lat1
        # Around a pole the map is drawn as seen from above it: a disc, the pole in the middle.
        self.pole = (1 if lat0 >= 50 else -1 if lat1 <= -50 else 0) if lon1 - lon0 >= 200 else 0
        if self.pole:
            self.radius = 90 - (lat0 if self.pole > 0 else -lat1)
            self.scale = W / (2 * self.radius)
            self.kx = 1.0
            self.h = W
            self.fine = False
            return
        mid = (lat0 + lat1) / 2
        self.kx = 1.0 if (lon1 - lon0) >= 300 else math.cos(math.radians(mid))
        span_x = (lon1 - lon0) * self.kx
        self.scale = W / span_x
        self.h = (lat1 - lat0) * self.scale
        self.fine = (lon1 - lon0) < 12

    @property
    def box(self):
        return box(self.lon0, self.lat0, self.lon1, self.lat1)

    def wrap(self, g):
        """The geometry as seen in this window, copies shifted by ±360° included."""
        if g is None or g.is_empty:
            return g
        copies = [g, affinity.translate(g, 360), affinity.translate(g, -360)]
        return unary_union([c.intersection(self.box) for c in copies if c.intersects(self.box)])

    def polar(self, x, y):
        r = (90 - y * self.pole) * self.scale
        a = math.radians(x)
        # North up for the Arctic: Greenwich at the bottom, as on a globe seen from above.
        return (W / 2 + r * math.sin(a), W / 2 + r * math.cos(a) * self.pole)

    def project(self, g):
        if self.pole:
            import numpy as np
            from shapely import segmentize, transform
            return transform(segmentize(g, 1.0), lambda pts: np.array([self.polar(x, y) for x, y in pts]))
        g = affinity.translate(g, -self.lon0, -self.lat1)
        return affinity.scale(g, self.kx * self.scale, -self.scale, origin=(0, 0))

    def to_board(self, x, y):
        if self.pole:
            return self.polar(x, y)
        return ((x - self.lon0) * self.kx * self.scale, (self.lat1 - y) * self.scale)


def fit(lon0, lat0, lon1, lat1, center=None):
    """A window no taller than 1.15× and no flatter than 0.42× its width, grown around its middle."""
    if lon1 < lon0:
        lon1 += 360
    v = View(lon0, lat0, lon1, lat1)
    if v.pole:
        return View(-180, lat0, 180, lat1) if v.pole > 0 else View(-180, lat0, 180, lat1)
    if v.pole:
        return v
    if v.h > 1150:
        extra = (v.h / 1150 - 1) * (lon1 - lon0) / 2
        lon0, lon1 = lon0 - extra, lon1 + extra
    elif v.h < 420 and lat1 - lat0 < 170:
        need = (420 / v.h - 1) * (lat1 - lat0) / 2
        lat0, lat1 = max(-90, lat0 - need), min(90, lat1 + need)
    return View(lon0, lat0, lon1, lat1)


# ------------------------------------------------------------------ pieces —

def base_of(spec, view):
    """What a part (`…@lon,lat`) is cut from."""
    if spec == 'A':
        return view.wrap(land(view.fine))
    if spec == 'W':
        return view.box.difference(view.wrap(land(view.fine)))
    kind, _, arg = spec.partition(':')
    if kind == 'C':
        return view.wrap(country(arg, view.fine))
    if kind == 'K':
        return view.wrap(continent(arg, view.fine))
    raise ValueError(spec)


def components(g):
    if g is None or g.is_empty:
        return []
    if isinstance(g, Polygon):
        return [g]
    return [p for p in getattr(g, 'geoms', []) if isinstance(p, Polygon)]


def cut_parts(base, anchors, view):
    """Each piece of `base`: the islands its anchors stand on (or near), and where one island
    holds anchors of several pieces, their Voronoi cells of it. Anchors are put into the window."""
    reach = (view.lon1 - view.lon0) * 0.025
    points = []
    for k, pts in anchors.items():
        for x, y in pts:
            while x < view.lon0:
                x += 360
            while x > view.lon1:
                x -= 360
            points.append((k, Point(x, y)))
    pieces = {k: [] for k in anchors}
    for comp in components(base):
        here = [(k, p) for k, p in points if comp.distance(p) <= reach]
        owners = {k for k, _ in here}
        if not owners:
            continue
        if len(owners) == 1:
            pieces[here[0][0]].append(comp)
            continue
        cells = voronoi_diagram(MultiPoint([p for _, p in here]), envelope=view.box.buffer(50))
        for cell in cells.geoms:
            owner = min(here, key=lambda kp: cell.distance(kp[1]))[0]
            pieces[owner].append(cell.intersection(comp))
    return {k: unary_union(v) if v else None for k, v in pieces.items()}


def source(spec, view, style):
    """A piece that is not a part: its geometry in lon/lat (or a place)."""
    if spec.startswith('U:') or '|' in spec:
        parts = [source(s, view, style) for s in spec.removeprefix('U:').split('|')]
        if any(p is None for p in parts):
            return None
        return unary_union([p for p in parts])
    kind, _, arg = spec.partition(':')
    if kind == 'C':
        return view.wrap(country(arg, view.fine))
    if kind == 'K':
        return view.wrap(continent(arg, view.fine))
    if kind == 'M':
        g = by_name('ne_10m_geography_marine_polys', arg) or by_name('ne_50m_geography_marine_polys', arg)
        return view.wrap(g) if g else None
    if kind == 'L':
        g = by_name('ne_10m_lakes', arg) or by_name('ne_50m_lakes', arg) or by_name('ne_10m_geography_marine_polys', arg)
        return view.wrap(g) if g else None
    if kind == 'G':
        g = by_name('ne_10m_geography_regions_polys', arg) or by_name('ne_50m_geography_regions_polys', arg)
        return view.wrap(g) if g else None
    if kind == 'R':
        g = by_name('ne_10m_rivers_lake_centerlines', arg, ('name', 'name_en', 'name_alt'))
        return view.wrap(g) if g else None
    if kind == 'B':
        x0, y0, x1, y1 = map(float, arg.split(','))
        g = box(x0, y0, x1, y1)
        if style == 'map_relief':
            g = g.intersection(land(view.fine))
        return view.wrap(g)
    if kind == 'P':
        x, y = map(float, arg.split(','))
        if x < view.lon0:
            x += 360
        return Point(x, y)
    raise ValueError(spec)


# ------------------------------------------------------------------ writing —

def path(g, min_area=0.0):
    """An SVG path of a projected polygon or line, in whole board units, drawn in relative steps
    («m12 34 5-2 …z») — a third shorter than absolute points. Rings smaller than `min_area` go."""
    out = []

    def ring(coords, close):
        pts = [(round(x), round(y)) for x, y in coords]
        dedup = [pts[0]] + [p for i, p in enumerate(pts[1:], 1) if p != pts[i - 1]]
        if close and len(dedup) > 1 and dedup[-1] == dedup[0]:
            dedup = dedup[:-1]
        if len(dedup) < (3 if close else 2):
            return
        steps = [f'M{dedup[0][0]} {dedup[0][1]}l']
        nums = []
        for (x0, y0), (x1, y1) in zip(dedup, dedup[1:]):
            nums += [x1 - x0, y1 - y0]
        text = ''
        for i, n in enumerate(nums):
            text += (str(n) if (n < 0 or i == 0) else ' ' + str(n))
        steps.append(text)
        out.append(''.join(steps) + ('z' if close else ''))

    def walk(geom):
        if geom.is_empty:
            return
        if isinstance(geom, Polygon):
            if min_area and geom.area < min_area:
                return
            ring(geom.exterior.coords, True)
            for hole in geom.interiors:
                if not min_area or Polygon(hole).area >= min_area:
                    ring(hole.coords, True)
        elif isinstance(geom, LineString):
            ring(geom.coords, False)
        elif hasattr(geom, 'geoms'):
            for part in geom.geoms:
                walk(part)

    walk(g)
    return ''.join(out)


def main_part(g):
    """The parts of a shape that make it what it is: far islets (the Aleutians of North
    America, Hawaii of the USA) do not decide where it is or how big its picture is."""
    parts = components(g)
    if len(parts) < 2:
        return g
    biggest = max(p.area for p in parts)
    return unary_union([p for p in parts if p.area >= biggest * 0.04])


def area_piece(g, view):
    pg = view.project(g)
    if view.pole:
        # The halves cut at the date line meet again around the pole: no seam inside a piece.
        pg = pg.buffer(1.5).buffer(-1.5)
    pg = pg.simplify(SIMPLIFY, preserve_topology=True)
    minx, miny, maxx, maxy = main_part(pg).bounds
    c = pg.representative_point() if not pg.is_empty else Point((minx + maxx) / 2, (miny + maxy) / 2)
    if max(maxx - minx, maxy - miny) < MIN_AREA_SIZE:
        return {'t': 'd', 'x': round(c.x), 'y': round(c.y)}
    # Specks of a big piece (islets, slivers of a cut) are dropped; a piece of specks keeps them.
    d = path(pg, 12.0 if pg.area > 400 else 0.0) or path(pg)
    return {'t': 'a', 'd': d, 'x': round(c.x), 'y': round(c.y), 'b': [round(minx), round(miny), round(maxx), round(maxy)]}


def line_piece(g, view):
    pg = view.project(g).simplify(SIMPLIFY)
    minx, miny, maxx, maxy = pg.bounds
    c = pg.interpolate(0.5, normalized=True) if isinstance(pg, LineString) else Point((minx + maxx) / 2, (miny + maxy) / 2)
    return {'t': 'l', 'd': path(pg), 'x': round(c.x), 'y': round(c.y), 'b': [round(minx), round(miny), round(maxx), round(maxy)]}


def scene(outline):
    """A drawing of its own: the frame cut into cells, rings, places and arrows."""
    frame = box(0, 0, 100, 100)
    anchors = {}
    out = {}
    for item, spec in outline['pieces'].items():
        if spec.startswith('S@'):
            x, y = map(float, spec[2:].split(','))
            anchors[item] = (x, y)
    if anchors:
        pts = MultiPoint([Point(*a) for a in anchors.values()])
        cells = voronoi_diagram(pts, envelope=frame.buffer(50))
        for cell in cells.geoms:
            owner = min(anchors, key=lambda k: cell.distance(Point(*anchors[k])))
            g = affinity.scale(cell.intersection(frame), 10, 10, origin=(0, 0))
            out[owner] = {'t': 'a', 'd': path(g.simplify(0.5)), 'x': round(anchors[owner][0] * 10), 'y': round(anchors[owner][1] * 10)}
    for item, spec in outline['pieces'].items():
        kind, _, arg = spec.partition(':')
        if kind == 'ring':
            r0, r1 = map(float, arg.split(','))
            g = Point(50, 50).buffer(r1, 64)
            if r0 > 0:
                g = g.difference(Point(50, 50).buffer(r0, 64))
            g = affinity.scale(g, 10, 10, origin=(0, 0))
            y = 500 - (r0 + r1) / 2 * 10 if r0 > 0 else 500
            out[item] = {'t': 'a', 'd': path(g.simplify(0.5)), 'x': 500, 'y': round(y)}
        elif kind == 'dot':
            x, y = map(float, arg.split(','))
            out[item] = {'t': 'd', 'x': round(x * 10), 'y': round(y * 10)}
        elif kind == 'arrow':
            x, y, d = arg.split(',')
            x, y = float(x), float(y)
            arrow = Polygon([(0, -18), (11, -2), (4, -2), (4, 18), (-4, 18), (-4, -2), (-11, -2)])
            arrow = affinity.rotate(arrow, {'n': 0, 'e': 90, 's': 180, 'w': 270}[d], origin=(0, 0))
            g = affinity.scale(affinity.translate(arrow, x, y), 10, 10, origin=(0, 0))
            out[item] = {'t': 'a', 'd': path(g), 'x': round(x * 10), 'y': round(y * 10)}
    for item, piece in out.items():
        if piece['t'] == 'a':
            nums = [int(n) for n in re.findall(r'-?\d+', piece['d'])]
            piece['b'] = boxed(piece['d'])
    return {'scene': True, 'w': 1000, 'h': 1000, 'pieces': out}


def boxed(d):
    """The box of a relative path («M x y l dx dy …z»)."""
    xs, ys = [], []
    for sub in re.findall(r'M(-?\d+) (-?\d+)l([^Mz]*)', d):
        x, y = int(sub[0]), int(sub[1])
        xs.append(x)
        ys.append(y)
        nums = [int(n) for n in re.findall(r'-?\d+', sub[2])]
        for dx, dy in zip(nums[::2], nums[1::2]):
            x += dx
            y += dy
            xs.append(x)
            ys.append(y)
    return [min(xs), min(ys), max(xs), max(ys)]


def build(outline_id, outline, styles):
    if outline['view'] == 'scene':
        return scene(outline), []
    problems = []
    geo = {}
    parts = {}
    for item, spec in outline['pieces'].items():
        m = re.fullmatch(r'([^@|]+)((?:@-?[\d.]+,-?[\d.]+)+)', spec)
        if m:
            pts = [tuple(map(float, a.split(','))) for a in m.group(2)[1:].split('@')]
            parts.setdefault(m.group(1), {})[item] = pts
        else:
            geo[item] = spec
    # The window: given, the whole world, or around the pieces.
    if outline['view'] == 'world':
        c = outline['center'] or 0
        view = View(c - 180, -90, c + 180, 90)
    elif outline['view'] != 'auto':
        view = fit(*map(float, outline['view'].split(',')))
    else:
        rough = View(-180, -90, 180, 90)
        bounds = []
        for item, spec in geo.items():
            g = source(spec, rough, styles.get(item))
            if g is not None and not g.is_empty:
                bounds.append(main_part(g) if g.geom_type.endswith('Polygon') else g)
        for base, anchors in parts.items():
            every = [p for pts in anchors.values() for p in pts]
            for x, y in every:
                bounds.append(Point(x, y))
            b = base_of(base, rough)
            near = [c for c in components(b) if any(c.distance(Point(x, y)) < 3 for x, y in every)]
            bounds.extend(near)
        x0, y0, x1, y1 = unary_union(bounds).bounds
        mx, my = (x1 - x0) * 0.12 + 0.5, (y1 - y0) * 0.12 + 0.5
        view = fit(x0 - mx, max(-90, y0 - my), x1 + mx, min(90, y1 + my))
    pieces = {}
    for base, anchors in parts.items():
        cut = cut_parts(base_of(base, view), anchors, view)
        for item, g in cut.items():
            if g is None or g.is_empty:
                problems.append(f'{outline_id}/{item}: nothing at {anchors[item]} in {base}')
                continue
            pieces[item] = area_piece(g, view)
    for item, spec in geo.items():
        g = source(spec, view, styles.get(item))
        if g is None or g.is_empty:
            problems.append(f'{outline_id}/{item}: no {spec}')
            continue
        if isinstance(g, Point):
            x, y = view.to_board(g.x, g.y)
            pieces[item] = {'t': 'd', 'x': round(x), 'y': round(y)}
        elif isinstance(g, (LineString, MultiLineString)) or g.geom_type == 'GeometryCollection' and all(p.geom_type.endswith('LineString') for p in g.geoms):
            pieces[item] = line_piece(g, view)
        else:
            polys = unary_union([p for p in getattr(g, 'geoms', [g]) if p.geom_type.endswith('Polygon')])
            pieces[item] = area_piece(polys, view)
    # Behind the slots: the land and, close up, the rivers.
    back = view.project(view.wrap(land(view.fine)))
    if view.pole:
        back = back.buffer(1.5).buffer(-1.5)
    back = back.simplify(SIMPLIFY * 2, preserve_topology=True)
    out = {'w': 1000, 'h': round(view.h), 'land': path(back, 30.0), 'pieces': pieces}
    if view.lon1 - view.lon0 < 40:
        rivers = view.wrap(unary_union([shape(f['geometry']) for f in features('ne_10m_rivers_lake_centerlines' if view.fine else 'ne_50m_rivers_lake_centerlines')]))
        if rivers is not None and not rivers.is_empty:
            out['rivers'] = path(view.project(rivers).simplify(SIMPLIFY * 2))
    return out, problems


# The path's nine stages: the first level of each.
STAGES = [1, 4, 11, 16, 21, 26, 31, 41, 47]


def stage_of(level):
    return max(i + 1 for i, first in enumerate(STAGES) if level >= first)


def read_pack(md):
    """The tasks of the pack: every JSON array in the document."""
    text = open(md).read()
    tasks = []
    for m in re.finditer(r'```json\n(.*?)\n```', text, re.S):
        tasks += json.loads(m.group(1))
    return tasks


def spread_places(pieces, w, h):
    """Round places that overlap are pushed apart, so every one can be tapped."""
    dots = [p for p in pieces.values() if p['t'] == 'd']
    gap = DOT * 2.3
    for _ in range(80):
        moved = False
        for i, a in enumerate(dots):
            for b in dots[i + 1:]:
                dx, dy = b['x'] - a['x'], b['y'] - a['y']
                dist = math.hypot(dx, dy)
                if dist < gap:
                    if dist < 0.01:
                        dx, dy, dist = 1.0, 0.0, 1.0
                    push = (gap - dist) / 2 + 0.5
                    a['x'] -= dx / dist * push
                    a['y'] -= dy / dist * push
                    b['x'] += dx / dist * push
                    b['y'] += dy / dist * push
                    moved = True
        for p in dots:
            p['x'] = min(max(p['x'], DOT + 4), w - DOT - 4)
            p['y'] = min(max(p['y'], DOT + 4), h - DOT - 4)
        if not moved:
            break
    for p in dots:
        p['x'], p['y'] = round(p['x']), round(p['y'])


def main():
    pack = read_pack(sys.argv[1])
    out_dir = Path(sys.argv[2])
    out_dir.mkdir(parents=True, exist_ok=True)
    specs = read_specs()
    result = {}
    first_level = {}
    problems = []
    for task in pack:
        oid = task['payload']['outline']
        first_level[oid] = min(first_level.get(oid, 99), task['level'])
        if oid in result:
            continue
        items = {}
        outline = specs.get(oid, {'view': 'auto', 'pieces': {}, 'center': None})
        # Every piece of every task with this outline needs a source.
        for t in pack:
            if t['payload']['outline'] != oid:
                continue
            for i in t['payload']['items']:
                items[i['id']] = i['style']
        for item, style in items.items():
            if item in outline['pieces']:
                continue
            m = re.fullmatch(r'flag_([a-z]{2})', style)
            if m:
                outline['pieces'][item] = 'C:' + {'uk': 'GB'}.get(m.group(1), m.group(1).upper())
            else:
                problems.append(f'{oid}/{item}: no source')
        try:
            drawing, issues = build(oid, outline, items)
        except Exception as e:  # noqa: BLE001 — report and go on
            problems.append(f'{oid}: {e!r}')
            continue
        spread_places(drawing['pieces'], drawing['w'], drawing['h'])
        missing = [i for i in items if i not in drawing['pieces']]
        if missing:
            problems.append(f'{oid}: no drawing for {missing}')
        result[oid] = drawing
        problems.extend(issues)
    by_stage = {}
    for oid, drawing in result.items():
        by_stage.setdefault(stage_of(first_level[oid]), {})[oid] = drawing
    total = 0
    for stage, drawings in sorted(by_stage.items()):
        file = out_dir / f's{stage}.json'
        json.dump(drawings, open(file, 'w'), separators=(',', ':'), sort_keys=True)
        total += file.stat().st_size
    print(f'{len(result)} drawings in {len(by_stage)} stages, {total // 1024} KB')
    if problems:
        print(f'{len(problems)} problem(s):')
        print('\n'.join(problems))
        sys.exit(1)


if __name__ == '__main__':
    main()
