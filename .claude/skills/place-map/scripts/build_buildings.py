"""3D 용 건물 자료를 만든다. fetch_basemap.py 와 build_base.py 다음에 실행한다.

  python3 build_buildings.py <geo 폴더> <base.json> <buildings.json>

한 줄이 건물 하나: [높이m, 표시, x, y, dx, dy, ...]  표시 = 높이가 추정이면 1 + 용도×2  좌표 단위는 0.5m, 기준점은 base.json 과 같다.
용도는 0 자료 없음 1 주거 2 상업 3 교육 4 공공·문화 5 의료 6 산업·교통 7 종교. 건물 자료 → 건물 이름 → 땅의 쓰임새 순으로 정한다.
높이는 실제 높이 → 층수×3.1m → 쓰임새와 넓이로 추정 순으로 쓴다. 추정 비율을 화면에 밝힌다.
"""
import collections, json, os, re, sys
import shapely
from shapely.geometry import shape
from shapely.geometry.polygon import orient
from shapely.prepared import prep
from shapely import STRtree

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


USE = {'residential': 1, 'commercial': 2, 'education': 3, 'civic': 4, 'entertainment': 4, 'medical': 5, 'industrial': 6, 'transportation': 6, 'religious': 7}
NAME = [(3, r'초등학교|중학교|고등학교|대학교|유치원|어린이집|학원'), (5, r'병원|의원|보건소|의료원'), (7, r'교회|성당|사찰|선원$'),
        (4, r'시청|구청|주민센터|행정복지|경찰서|소방서|우체국|도서관|문화센터|체육관|박물관'), (6, r'테크노|공장|지식산업|차고지|환승|역$|역사$'),
        (1, r'아파트|빌라|맨션|연립|주택|마을|오피스텔|푸르지오|자이|힐스테이트|^\d{1,4}동$|\d동$'), (2, r'프라자|플라자|빌딩|타워|상가|마트|백화점|시장|은행|호텔')]
ZONE = {'residential': 1, 'developed': 6, 'education': 3, 'medical': 5, 'religious': 7}
zone = [(to_m(shape(f['geometry'])), 2 if f['properties']['class'] in ('commercial', 'retail') else ZONE.get(f['properties']['subtype'], 0))
        for f in json.load(open(f'{geo}/land_use.geojson', encoding='utf-8'))['features'] if 'Polygon' in f['geometry']['type'] and f['properties']['class'] != 'brownfield']
zone = [z for z in zone if z[1]]
tree = STRtree([z[0] for z in zone])


def use(p, at):
    if USE.get(p['subtype']):
        return USE[p['subtype']]
    for u, r in NAME:
        if re.search(r, p['name'] or ''):
            return u
    in_ = [zone[i] for i in tree.query(at, predicate='within')]
    return min(in_, key=lambda z: z[0].area)[1] if in_ else 0


rows, est, uses = [], 0, collections.Counter()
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
        u = use(p, q.representative_point())
        uses[u] += 1
        rows.append([round(h), e + 2 * u, *r])
        est += e
with open(out, 'w', encoding='utf-8') as f:
    f.write('[\n' + ',\n'.join(json.dumps(r, separators=(',', ':')) for r in rows) + '\n]\n')
print(out, os.path.getsize(out) // 1024, 'KB', len(rows), '채, 높이 추정', f'{est / len(rows):.0%}', '최고', max(r[0] for r in rows), '용도', dict(sorted(uses.items())))
