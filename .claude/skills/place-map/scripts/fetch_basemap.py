"""Overture Maps 공개 버킷에서 도로·철도·물길·역·녹지·건물을 받아 GeoJSON 으로 저장한다. API 키가 필요 없다.

  pip install pyarrow shapely admdongkor
  python3 fetch_basemap.py <릴리스> <서,남,동,북> <시군구 이름 앞부분> <저장 폴더>
  예) python3 fetch_basemap.py 2026-12-16.0 126.735,37.450,126.850,37.560 부천시 ./geo

릴리스 이름은 https://docs.overturemaps.org/release/latest/ 에서 확인한다. 두 달쯤 지난 릴리스는 지워진다.
"""
import json, os, sys, time
from urllib.parse import urlparse
import pyarrow.compute as pc, pyarrow.dataset as ds, pyarrow.fs as fs, shapely

rel, bbox, sgg, out = sys.argv[1:5]
W, S, E, N = map(float, bbox.split(','))
os.makedirs(out, exist_ok=True)

kw = {}
p = urlparse(os.environ.get('HTTPS_PROXY', ''))
if p.hostname:
    kw['proxy_options'] = {'scheme': p.scheme or 'http', 'host': p.hostname, 'port': p.port}
    if p.username:
        kw['proxy_options'].update(username=p.username, password=p.password)
ca = os.environ.get('SSL_CERT_FILE') or os.environ.get('REQUESTS_CA_BUNDLE')
if ca:
    kw['tls_ca_file_path'] = ca
s3 = fs.S3FileSystem(anonymous=True, region='us-west-2', **kw)
b = lambda k: pc.field('bbox', k)
box = (b('xmin') < E) & (b('xmax') > W) & (b('ymin') < N) & (b('ymax') > S)


def save(name, feats):
    with open(f'{out}/{name}.geojson', 'w', encoding='utf-8') as f:
        json.dump({'type': 'FeatureCollection', 'features': feats}, f, ensure_ascii=False)
    print(name, len(feats), flush=True)


for theme, typ, extra in [('transportation', 'segment', None), ('base', 'water', None),
                          ('base', 'infrastructure', pc.field('subtype') == 'transit'),
                          ('base', 'land', pc.field('subtype') == 'forest'),
                          ('base', 'land_use', pc.field('subtype').isin(['park', 'residential', 'developed', 'education', 'medical', 'agriculture', 'religious'])),
                          ('buildings', 'building', None)]:
    d = ds.dataset(f'overturemaps-us-west-2/release/{rel}/theme={theme}/type={typ}/', filesystem=s3, format='parquet')
    more = ['height', 'num_floors'] if typ == 'building' else []
    rows = d.to_table(columns=['geometry', 'subtype', 'class', 'names', *more],
                      filter=box if extra is None else box & extra).to_pylist()
    save(typ, [{'type': 'Feature',
                'properties': {'subtype': r['subtype'], 'class': r['class'], 'name': (r['names'] or {}).get('primary'),
                               **{k: r[k] for k in more}},
                'geometry': json.loads(shapely.to_geojson(shapely.from_wkb(r['geometry'])))} for r in rows])

import admdongkor  # 행정동 경계 (geopandas 포함)

ver = os.environ.get('ADM_VERSION', '20261001')  # 다른 기준일은 admdongkor.versions() 로 확인
g = admdongkor.get(ver, crs=4326)
g = g[g['sggnm'].str.startswith(sgg)]
if g.empty:
    sys.exit(f'행정동 경계에서 "{sgg}" 를 찾지 못했습니다. sggnm 표기를 확인하세요.')
save('dong', [{'type': 'Feature', 'properties': {'emdnm': r.emdnm, 'sggnm': r.sggnm},
               'geometry': json.loads(shapely.to_geojson(r.geometry))} for r in g.itertuples()])
