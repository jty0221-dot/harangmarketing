"""템플릿과 자료를 합쳐 게시용 폴더를 만든다.

  python3 build_site.py promo  <base.json> <config.json> <출력폴더>
  python3 build_site.py city   <base.json> <config.json> <출력폴더>      컬러판: 주요 건물 + 업체 + 내 가게 올려 보기
  python3 build_site.py market <base.json> <config.json> <출력폴더> <places.json>
  --site <주소> 를 붙이면 그 주소의 정적 페이지로 만든다 (홈페이지에 올릴 때). 검색 설명, 대표 주소, 공유 카드(og.jpg)가 들어간다
  --ga <G-측정ID> 를 --site 와 같이 붙이면 그 주소에서 열렸을 때만 구글 애널리틱스로 방문과 업체별 클릭을 센다
  --site 폴더에 s/<업체id>.jpg(make_cards.js 로 만든다)가 있으면 업체별 페이지 s/<업체id>.html 도 만든다. 메신저에 보내면 그 업체 카드가 뜬다
  --inline 을 붙이면 single.html 한 파일로도 저장한다 (메일·카톡으로 보내거나 홈페이지에 올릴 때)

config 의 title, search 는 <title> 과 검색 설명에 들어간다. 화면 문구에 긴 대시와 별표가 있으면 멈춘다.
"""
import html, json, os, re, shutil, sys

args = [a for a in sys.argv[1:] if a != '--inline']
site = ''
if '--site' in args:
    i = args.index('--site')
    site = args[i + 1].rstrip('/')
    del args[i:i + 2]
ga = ''
if '--ga' in args:
    i = args.index('--ga')
    ga = args[i + 1]
    del args[i:i + 2]
    if not site or not re.fullmatch(r'G-[A-Z0-9]+', ga):
        sys.exit('--ga 는 --site 와 함께 G- 로 시작하는 측정 ID 로 씁니다')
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
if site:
    desc = cfg.get('desc', '')
    if not desc or len(desc) > 80:
        sys.exit(f'--site 에는 config 의 desc 가 80자 이내로 있어야 합니다 (지금 {len(desc)}자)')
    e = lambda v: html.escape(v, quote=True)
    path = '/' + site.split('/', 3)[3]
    name = e(cfg['title'] + (' | ' + cfg['brand'] if cfg.get('brand') else ''))
    # 주소 끝에 빗금이 없어도 자료를 찾도록 base 를 둔다
    head = f'''<base href="{e(path)}/">
<meta name="description" content="{e(desc)}">
<link rel="canonical" href="{e(site)}">
<meta property="og:type" content="website"><meta property="og:locale" content="ko_KR">
<meta property="og:title" content="{name}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:url" content="{e(site)}">
<meta property="og:image" content="{e(site)}/og.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.ico">
'''
    if ga:
        # 미리보기 주소나 로컬에서 연 방문은 세지 않는다
        head += f'''<script>if(location.hostname==={json.dumps(site.split('/')[2])}){{window.dataLayer=[];window.gtag=function(){{dataLayer.push(arguments)}};gtag('js',new Date());gtag('config','{ga}');const s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id={ga}';document.head.append(s)}}</script>
'''
    # 업체별 공유 카드. 화면은 같고 메신저가 읽는 제목과 그림만 업체 것으로 바꾼다
    cards = [p for p in cfg.get('places', []) if p.get('card') is not False and os.path.exists(f"{out}/s/{p['id']}.jpg")]
    head += f'<script>window.SHARE={json.dumps({"site": site, "ids": [p["id"] for p in cards]})}</script>\n'
    start, end = page.index('<title>'), page.index('<meta name="viewport"')
    page = page[:start] + f'<title>{name}</title>\n' + head + page[end:]
open(f'{out}/index.html', 'w', encoding='utf-8').write(page)
if site:
    for f in os.listdir(f'{out}/s') if os.path.isdir(f'{out}/s') else []:
        if f.endswith('.html'):
            os.remove(f'{out}/s/{f}')
    for p in cards:
        t, d = e(p['name']) + ' | ' + e(' '.join(filter(None, [p.get('area'), p['cat']]))), e(p['line'])
        one = page
        for a, b in ((f'<title>{name}</title>', f'<title>{t}</title>'), (f'name="description" content="{e(desc)}"', f'name="description" content="{d}"'),
                     (f'og:title" content="{name}"', f'og:title" content="{t}"'), (f'og:description" content="{e(desc)}"', f'og:description" content="{d}"'),
                     (f'og:url" content="{e(site)}"', f'og:url" content="{e(site)}/{p["id"]}"'), (f'{e(site)}/og.jpg', f'{e(site)}/s/{p["id"]}.jpg'),
                     ('window.SHARE={', f'window.SHARE={{"open": "{p["id"]}", ')):
            if one.count(a) != 1:
                sys.exit(f'업체별 페이지에서 바꿀 자리를 못 찾았습니다: {a}')
            one = one.replace(a, b)
        open(f'{out}/s/{p["id"]}.html', 'w', encoding='utf-8').write(one)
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
