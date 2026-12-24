"""템플릿과 자료를 합쳐 게시용 폴더를 만든다.

  python3 build_site.py promo  <base.json> <config.json> <출력폴더>
  python3 build_site.py city   <base.json> <config.json> <출력폴더>      컬러판: 주요 건물 + 업체 + 내 가게 올려 보기
  python3 build_site.py market <base.json> <config.json> <출력폴더> <places.json>
  --inline 을 붙이면 single.html 한 파일로도 저장한다 (메일·카톡으로 보내거나 홈페이지에 올릴 때)

config 의 title, search 는 <title> 과 검색 설명에 들어간다. 화면 문구에 긴 대시와 별표가 있으면 멈춘다.
"""
import html, json, os, shutil, sys

args = [a for a in sys.argv[1:] if a != '--inline']
kind, base, config, out = args[:4]
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets')
os.makedirs(out, exist_ok=True)
read = lambda p: open(p, encoding='utf-8').read()

cfg_text = read(config)
cfg = json.loads(cfg_text)
bad = [w for w in ('\u2014', '**') if w in json.dumps(cfg, ensure_ascii=False)]
if bad:
    sys.exit(f'config 문구에 쓰면 안 되는 부호가 있습니다: {bad}')
ids = [p['id'] for p in cfg.get('places', []) + cfg.get('landmarks', [])]
if len(ids) != len(set(ids)):
    sys.exit('places 의 id 가 겹칩니다')
# 3D 용 건물 자료는 base.json 옆에 둔다. 없으면 평면 지도로 열린다
blds = os.path.join(os.path.dirname(os.path.abspath(base)), 'buildings.json')
data = {'base': base, 'config': config, **({'buildings': blds} if os.path.exists(blds) else {})}
if kind == 'market':
    data['places'] = args[4]

page = read(f'{A}/{kind}.html').replace('{{TITLE}}', html.escape(cfg['title'])).replace('{{SEARCH}}', html.escape(cfg['search']))
open(f'{out}/index.html', 'w', encoding='utf-8').write(page)
for f in ('map.js', 'map3d.js', 'style.css'):
    shutil.copy(f'{A}/{f}', out)
for n, p in data.items():
    if os.path.abspath(p) != os.path.abspath(f'{out}/{n}.json'):
        shutil.copy(p, f'{out}/{n}.json')
if '--inline' in sys.argv:
    tags = ''.join(f'<script type="application/json" id="data-{n}">{read(p).replace("</", "<\\/")}</script>\n' for n, p in data.items())
    one = page.replace('<link rel="stylesheet" href="style.css">', f'<style>{read(A + "/style.css")}</style>')
    one = one.replace('<script src="map.js"></script>', f'{tags}<script>{read(A + "/map.js")}</script>').replace('<script src="map3d.js"></script>', f'<script>{read(A + "/map3d.js")}</script>')
    open(f'{out}/single.html', 'w', encoding='utf-8').write(one)
print(out, {f: os.path.getsize(f'{out}/{f}') for f in sorted(os.listdir(out))})
