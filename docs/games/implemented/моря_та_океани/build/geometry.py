"""
«Моря та океани» — збирач геометрії й обчислених фактів з Natural Earth (../../склади_карту/build/ne).

Що робить:
  1. Бере водні об'єкти (океани, моря, затоки, бухти, протоки, канали) з ne_10m_geography_marine_polys,
     річки з ne_10m_rivers_lake_centerlines і озера з ne_10m_lakes — список і назви в objects.tsv (вручну: uk-назва, факт).
     Озеро, замале для карти світу (Світязь, Морське Око), записане в `ne` як `@довгота,широта,км` — на глобусі це крапка.
  2. Рахує те, що видно з карти: до якого океану належить об'єкт, береги яких країн омиває (ISO2),
     з якими морями межує, куди впадає річка і через які країни тече, приблизну площу.
  3. Пише спрощену геометрію для глобуса гри: суша (land.json), рельєф — гори й плато (relief.json), водні об'єкти,
     озера й річки (water.json) у game/src/core/game/templates/globeArt/, і обчислене — в computed.json поруч (його
     читає pack.py). Океан на глобусі — разом зі своїми морями й затоками: дотик до Середземного моря, коли питають
     Атлантичний океан, — правильна відповідь, і межі океанів малюються там, де вони справді сходяться.

Запуск (з цієї папки):
  python3.14 -m venv .venv && .venv/bin/pip install shapely     # один раз
  .venv/bin/python geometry.py
"""
import csv
import json
import math
from pathlib import Path

from shapely.geometry import LineString, MultiLineString, Point, box, shape
from shapely.ops import unary_union

HERE = Path(__file__).parent
NE = HERE / '../../склади_карту/build/ne'
OUT = HERE / '../../../../../game/src/core/game/templates/globeArt'
# Where the nearest ocean is not the right answer for a child: enclosed seas, the Baltic's gulfs, the archipelago seas.
# '-' — no ocean at all (the Caspian is a lake).
OCEAN_OF = {
    'black': 'atlantic', 'azov': 'atlantic', 'bothnia': 'atlantic', 'finland': 'atlantic', 'riga': 'atlantic',
    'honduras': 'atlantic', 'campeche': 'atlantic', 'davisstrait': 'atlantic', 'caspian': '-',
    'southchina': 'pacific', 'java': 'pacific', 'flores': 'pacific', 'bali': 'pacific', 'makassar': 'pacific',
    'thailand': 'pacific', 'tonkin': 'pacific', 'singapore': 'pacific', 'james': 'arctic',
}
# A river named twice in Natural Earth: keep the parts west of this longitude (the Colorado of the USA, not Argentina's).
WEST_OF = {'colorado': -100}
OCEANS = {
    'pacific': ['North Pacific Ocean', 'South Pacific Ocean'],
    'atlantic': ['North Atlantic Ocean', 'South Atlantic Ocean'],
    'indian': ['INDIAN OCEAN'],
    'arctic': ['Arctic Ocean'],
    'southern': ['SOUTHERN OCEAN'],
}


def load(name):
    return json.load(open(NE / f'{name}.geojson'))['features']


def rings(geom, tol, digits=1):
    """Outer rings of a (multi)polygon, simplified, as [[lon, lat], ...] lists."""
    g = geom.simplify(tol, preserve_topology=True)
    polys = [g] if g.geom_type == 'Polygon' else list(getattr(g, 'geoms', []))
    out = []
    for p in polys:
        if p.is_empty or p.geom_type != 'Polygon' or p.area < tol * tol:
            continue
        out.append([[round(x, digits), round(y, digits)] for x, y in p.exterior.coords])
    return out


def lines(geom, tol, digits=1):
    g = geom.simplify(tol)
    parts = [g] if g.geom_type == 'LineString' else list(getattr(g, 'geoms', []))
    return [[[round(x, digits), round(y, digits)] for x, y in p.coords] for p in parts if p.length > 0]


def area_km2(geom):
    """Rough area: degrees² scaled by the cosine of the latitude."""
    lat = geom.representative_point().y
    return round(geom.area * 111.32 * 111.32 * math.cos(math.radians(lat)))


def extent(geom):
    """The larger side of a shape's box, in degrees — how far the globe zooms in to show it whole."""
    x0, y0, x1, y1 = geom.bounds
    return round(max(x1 - x0, y1 - y0), 2)


def main():
    rows = list(csv.DictReader(open(HERE / 'objects.tsv'), delimiter='\t'))
    marine = {f['properties']['name']: f for f in load('ne_10m_geography_marine_polys')}
    rivers_ne = load('ne_10m_rivers_lake_centerlines')
    countries = [(f['properties'].get('ISO_A2_EH') or f['properties'].get('ISO_A2'), shape(f['geometry']).buffer(0)) for f in load('ne_50m_admin_0_countries')]
    countries = [(c.lower(), g) for c, g in countries if c and c != '-99']

    ocean_geom = {o: unary_union([shape(marine[n]['geometry']).buffer(0) for n in names]) for o, names in OCEANS.items()}
    geom, water, computed = {}, {}, {}
    kind_of = {r['id']: r['kind'] for r in rows}

    lakes_ne = {}
    for f in load('ne_10m_lakes'):
        n = f['properties'].get('name')
        if n:
            lakes_ne.setdefault(n, []).append(shape(f['geometry']).buffer(0))
    dots = {}
    for r in rows:
        if r['kind'] == 'river':
            continue
        if r['kind'] == 'lake':
            if r['ne'].startswith('@'):
                lon, lat, km = (float(x) for x in r['ne'][1:].split(','))
                dots[r['id']] = km
                # A dot of the lake's own size, in degrees (a degree of latitude is ~111 km).
                geom[r["id"]] = Point(lon, lat).buffer(km / 111)
                continue
            parts = lakes_ne.get(r['ne'])
            if not parts:
                raise SystemExit(f'no lake {r["ne"]}')
            geom[r['id']] = unary_union(parts)
            continue
        if r['kind'] == 'ocean':
            g = ocean_geom[r['id']]
        else:
            f = marine.get(r['ne'])
            if not f:
                raise SystemExit(f'not in Natural Earth: {r["ne"]}')
            g = shape(f['geometry']).buffer(0)
        geom[r['id']] = g

    # Rivers flow into seas and oceans (or into another river, written by hand in `mouth`); lakes have no neighbours.
    bodies = [b for b in geom if kind_of[b] != 'lake']
    for r in rows:
        oid = r['id']
        if r['kind'] == 'river':
            parts = [shape(f['geometry']) for f in rivers_ne if f['properties']['name'] in r['ne'].split('|')]
            if oid in WEST_OF:
                parts = [p for p in parts if p.centroid.x < WEST_OF[oid]]
            if not parts:
                raise SystemExit(f'no river {r["ne"]}')
            line = unary_union(parts)
            ends = []
            for p in (line.geoms if isinstance(line, MultiLineString) else [line]):
                ends += [Point(p.coords[0]), Point(p.coords[-1])]
            # The mouth: the end nearest to a sea or an ocean (not the river's own source).
            best = min(((min(e.distance(geom[b]) for e in ends), b) for b in bodies if b not in OCEANS or True), key=lambda t: t[0])
            mouth = r.get('mouth') or best[1]
            through = sorted({c for c, cg in countries if cg.intersects(line)})
            drawn = lines(line, 0.05 if r['tier'] == 'R' else 0.15)
            longest = max(drawn, key=len)
            water[oid] = {'kind': 'river', 'lines': drawn, 'at': longest[len(longest) // 2]}
            computed[oid] = {'mouth': mouth, 'countries': through, 'length_deg': round(line.length, 1), 'extent': extent(line)}
            continue
        if r['kind'] == 'lake':
            g = geom[oid]
            c = g.representative_point()
            land = sorted({cc for cc, cg in countries if cg.intersects(g.buffer(0.03))})
            if oid in dots:
                water[oid] = {'kind': 'lake', 'at': [round(c.x, 2), round(c.y, 2)], 'dot': dots[oid]}
                area = round(math.pi * dots[oid] ** 2)
            else:
                water[oid] = {'kind': 'lake', 'rings': rings(g, 0.02, 2), 'at': [round(c.x, 2), round(c.y, 2)]}
                area = area_km2(g)
            computed[oid] = {'ocean': '-', 'shores': land, 'near': [], 'area': area, 'extent': extent(g)}
            continue
        g = geom[oid]
        coast = g.buffer(0.35)
        shores = sorted({c for c, cg in countries if cg.intersects(coast)})
        near = sorted(b for b in bodies if b != oid and b not in OCEANS and r['kind'] != 'ocean' and kind_of[b] != 'river' and geom[b].buffer(0.05).intersects(g))
        ocean = r['kind'] == 'ocean' and oid or min(OCEANS, key=lambda o: ocean_geom[o].distance(g.representative_point()) if not ocean_geom[o].intersects(g) else -ocean_geom[o].intersection(g.buffer(0.5)).area)
        c = g.representative_point()
        tol = 0.5 if r['kind'] == 'ocean' else 0.08
        water[oid] = {'kind': r['kind'], 'rings': rings(g, tol), 'at': [round(c.x, 1), round(c.y, 1)]}
        computed[oid] = {'ocean': OCEAN_OF.get(oid, ocean), 'shores': shores, 'near': near, 'area': area_km2(g), 'extent': extent(g)}
        if r['kind'] != 'ocean' and computed[oid]['ocean'] != '-':
            water[oid]['ocean'] = computed[oid]['ocean']

    # An ocean on the globe is the ocean with its own seas, gulfs and straits: one shape whose edges are the true borders
    # of the oceans. Its shores (computed above) stay those of the open ocean — Lithuania is on the Baltic, not on the Atlantic.
    for o in OCEANS:
        mine = [geom[o]] + [geom[b] for b in bodies if b not in OCEANS and kind_of[b] != 'river' and computed[b].get('ocean') == o]
        whole = unary_union([m.buffer(0.15) for m in mine]).buffer(-0.15)
        water[o]['rings'] = rings(whole, 0.5)
        # Its borders to draw: the outline without the seam Natural Earth cuts every ocean along at ±180°.
        edges = []
        for ring in water[o]['rings']:
            run = [ring[0]]
            for a, b in zip(ring, ring[1:]):
                if abs(a[0]) >= 179.5 and abs(b[0]) >= 179.5:
                    if len(run) > 1:
                        edges.append(run)
                    run = [b]
                else:
                    run.append(b)
            if len(run) > 1:
                edges.append(run)
        water[o]['edges'] = edges
        # Where its name may stand: a point in each 60° of longitude it spans, so that some name shows whichever side
        # of the globe is turned to the child.
        marks = []
        for lon in range(-180, 180, 60):
            part = geom[o].intersection(box(lon, -80, lon + 60, 88))
            if not part.is_empty and part.area > 60:
                q = part.representative_point()
                marks.append([round(q.x, 1), round(q.y, 1)])
        water[o]['marks'] = marks

    land = unary_union([shape(f['geometry']).buffer(0) for f in load('ne_50m_land')])
    OUT.mkdir(parents=True, exist_ok=True)
    json.dump({'rings': rings(land, 0.25)}, open(OUT / 'land.json', 'w'), separators=(',', ':'))
    # The relief: mountain ranges and plateaus (Natural Earth's physical regions), drawn over the land instead of
    # climate bands — the board shows what the Earth looks like, not what the weather is.
    regions = load('ne_50m_geography_regions_polys')
    relief = {}
    for key, classes in (('mountains', {'Range/mtn'}), ('plateaus', {'Plateau'})):
        shapes = [shape(f['geometry']).buffer(0) for f in regions if f['properties'].get('FEATURECLA') in classes]
        relief[key] = rings(unary_union(shapes).intersection(land), 0.2)
    json.dump(relief, open(OUT / 'relief.json', 'w'), separators=(',', ':'))
    json.dump(water, open(OUT / 'water.json', 'w'), separators=(',', ':'), ensure_ascii=False)
    json.dump(computed, open(HERE / 'computed.json', 'w'), ensure_ascii=False, indent=1)
    print(f'{len(water)} objects; land {(OUT / "land.json").stat().st_size // 1024} KB, water {(OUT / "water.json").stat().st_size // 1024} KB, relief {(OUT / "relief.json").stat().st_size // 1024} KB')


if __name__ == '__main__':
    main()
