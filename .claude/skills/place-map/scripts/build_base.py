"""GeoJSON 바탕지도를 화면용 base.json 하나로 줄인다. (6MB 도로가 수백 KB 로 줄어든다)

  python3 build_base.py <geo 폴더> <base.json>

좌표는 중심점 기준 미터(동쪽 +x, 남쪽 +y) 정수, 선은 첫 점 다음부터 차이값이다. map.js 가 이 형식을 읽는다.
"""
import json, math, os, sys
from shapely import LineString, Point
from shapely.geometry import shape
from shapely.geometry.polygon import orient
from shapely.ops import linemerge, transform, unary_union

geo, out = sys.argv[1:3]
load = lambda n: json.load(open(f'{geo}/{n}.geojson', encoding='utf-8'))['features']

dongs = load('dong')
city_ll = unary_union([shape(f['geometry']) for f in dongs])
lon0, lat0 = round((city_ll.bounds[0] + city_ll.bounds[2]) / 2, 5), round((city_ll.bounds[1] + city_ll.bounds[3]) / 2, 5)
KX, KY = 111320 * math.cos(math.radians(lat0)), 110990
m = lambda g: transform(lambda x, y, z=None: ((x - lon0) * KX, (lat0 - y) * KY), g)

city = m(city_ll).buffer(5).buffer(-5)
near, wide = city.buffer(120), city.buffer(2500)  # 골목길은 시 안쪽만, 큰길은 바깥 2.5km 까지


def enc(coords):
    pts = [(round(x), round(y)) for x, y, *_ in coords]
    o, (px, py) = [*pts[0]], pts[0]
    for x, y in pts[1:]:
        if (x, y) != (px, py):
            o += [x - px, y - py]
            px, py = x, y
    return o


def lines(gs, clip, tol, minlen=0):
    g = unary_union(gs).intersection(clip)
    g = linemerge(g) if g.geom_type == 'MultiLineString' else g
    parts = [p for p in getattr(g, 'geoms', [g]) if p.geom_type == 'LineString' and p.length > minlen]
    return [e for e in (enc(p.simplify(tol).coords) for p in parts) if len(e) >= 4]


def polys(g, tol, minarea=0):
    r = []
    for p in getattr(g, 'geoms', [g]):
        if p.geom_type == 'Polygon' and p.area > minarea:
            p = orient(p.simplify(tol))  # 바깥 고리와 구멍을 방향으로 구분한다 (map3d.js)
            r += [enc(c.coords) for c in [p.exterior, *p.interiors]]
    return r


seg = [(f['properties'], m(shape(f['geometry']))) for f in load('segment')]
pick = lambda sub, *cls: [g for p, g in seg if p['subtype'] == sub and (not cls or p['class'] in cls)]
water = [m(shape(f['geometry'])) for f in load('water')]
walk = pick('road', 'residential', 'living_street', 'unclassified', 'pedestrian')

seen, stations = set(), []
for f in load('infrastructure'):
    p, g = f['properties'], m(shape(f['geometry'])).centroid
    if p['class'] in ('subway_station', 'railway_station') and p['name'] and p['name'] not in seen and city.buffer(500).contains(g):
        seen.add(p['name'])
        stations.append([p['name'].removesuffix('역') + '역', round(g.x), round(g.y)])

base = {
    'lon0': lon0, 'lat0': lat0, 'kx': round(KX, 2), 'ky': KY,
    'box': [round(v) for v in city.bounds],
    'city': polys(city, 6),
    'dong': [[f['properties']['emdnm'], *(round(v) for v in m(shape(f['geometry'])).representative_point().coords[0])] for f in dongs],
    'dongline': lines([m(shape(f['geometry'])).boundary for f in dongs], wide, 8),
    'green': polys(unary_union([m(shape(f['geometry'])).buffer(0) for n in ('land', 'land_use') for f in load(n) if 'Polygon' in f['geometry']['type'] and f['properties']['subtype'] in ('forest', 'park')]).intersection(wide), 6, 900),
    'farm': polys(unary_union([m(shape(f['geometry'])).buffer(0) for f in load('land_use') if 'Polygon' in f['geometry']['type'] and f['properties']['subtype'] == 'agriculture']).intersection(wide), 6, 900),
    'water': polys(unary_union([g.buffer(0) for g in water if 'Polygon' in g.geom_type]).intersection(wide), 5, 400),
    'stream': lines([g for g in water if g.geom_type == 'LineString'], wide, 5, 60),
    'rail': lines(pick('rail'), wide, 5, 80),
    'r0': lines(pick('road', 'motorway', 'trunk'), wide, 4),
    'r1': lines(pick('road', 'primary'), wide, 4),
    'r2': lines(pick('road', 'secondary'), wide, 4),
    'r3': lines(pick('road', 'tertiary'), near, 4),
    'r4': lines(walk, near, 3, 25),
    'stations': stations,
}
with open(out, 'w', encoding='utf-8') as f:  # 항목마다 한 줄
    f.write('{\n' + ',\n'.join(f'{json.dumps(k)}:{json.dumps(v, ensure_ascii=False, separators=(",", ":"))}' for k, v in base.items()) + '\n}\n')
print(out, os.path.getsize(out) // 1024, 'KB', {k: len(v) for k, v in base.items() if isinstance(v, list)})
