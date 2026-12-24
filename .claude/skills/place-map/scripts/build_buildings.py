"""3D 용 건물 자료를 만든다. fetch_basemap.py 와 build_base.py 다음에 실행한다.

  python3 build_buildings.py <geo 폴더> <base.json> <buildings.json>

한 줄이 건물 하나: [높이m, 추정이면 1, x, y, dx, dy, ...]  좌표 단위는 0.5m, 기준점은 base.json 과 같다.
높이는 실제 높이 → 층수×3.1m → 쓰임새와 넓이로 추정 순으로 쓴다. 추정 비율을 화면에 밝힌다.
"""
import json, os, sys
import shapely
from shapely.geometry import shape
from shapely.geometry.polygon import orient
from shapely.prepared import prep

geo, base, out = sys.argv[1:4]
B = json.load(open(base, encoding='utf-8'))
dong = json.load(open(f'{geo}/dong.geojson', encoding='utf-8'))['features']
to_m = lambda g: shapely.transform(shapely.force_2d(g), lambda a: (a - [B['lon0'], B['lat0']]) * [B['kx'], -B['ky']])
city = prep(to_m(shapely.union_all([shape(f['geometry']) for f in dong])).buffer(150))


def guess(area, sub):
    if sub == 'industrial' or area > 3000:
        return 11
    if sub in ('commercial', 'medical'):
        return 17 if area > 250 else 12
    if sub in ('education', 'civic'):
        return 14
    return 5 if area < 60 else 10 if area < 200 else 13


rows, est = [], 0
for f in json.load(open(f'{geo}/building.geojson', encoding='utf-8'))['features']:
    g, p = to_m(shape(f['geometry'])), f['properties']
    for q in getattr(g, 'geoms', [g]):
        if q.geom_type != 'Polygon' or q.area < 25 or not city.contains(q.representative_point()):
            continue
        h = p['height'] or (p['num_floors'] or 0) * 3.1
        e = 0 if h else 1
        h = h or guess(q.area, p['subtype'])
        c = [(round(x * 2), round(y * 2)) for x, y in orient(shapely.Polygon(q.exterior).simplify(.7)).exterior.coords[:-1]]
        c = [a for i, a in enumerate(c) if a != c[i - 1]]
        if len(c) < 3:
            continue
        r = [*c[0]]
        for a, b in zip(c, c[1:]):
            r += [b[0] - a[0], b[1] - a[1]]
        rows.append([round(h), e, *r])
        est += e
with open(out, 'w', encoding='utf-8') as f:
    f.write('[\n' + ',\n'.join(json.dumps(r, separators=(',', ':')) for r in rows) + '\n]\n')
print(out, os.path.getsize(out) // 1024, 'KB', len(rows), '채, 높이 추정', f'{est / len(rows):.0%}', '최고', max(r[0] for r in rows))
