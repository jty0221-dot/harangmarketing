# 부천 사장님 지도(bucheon-bbc.vercel.app/map.html) 만들기
# 1) 지금 운영 중인 파일을 해시로 확인해 base 에 모은다  2) 지도 화면을 고친다  3) 업체별·동네별 공유 페이지를 만든다
# 새 폴더에 만들고 브라우저 검사까지 통과했을 때만 release.json 을 바꾼다. 원본 폴더는 읽기만 한다.
# 올리기는 deploy.cjs. 그 사이 다른 작업이 공개됐으면 그 내용을 이어받아 다시 만든 뒤에 올린다.
# 업체 자료(이름·메뉴·좌표)는 작업 폴더의 data24.json 에만 둔다. 이 저장소는 공개라서 여기에 적지 않는다.
#   new    더하는 업체 [이름, 업종, 분류 번호(5는 묶음 없음), 동, 소개, 링크, 링크 이름, 플레이스 번호, 그림 설명, 그림]
#   photos 대표 이미지 {업체: [사진 주소나 photos24 안의 파일 이름, 설명, 종류(업체 사진·업체 로고·브랜드 이미지), 맞춤]}. 업체가 직접 올린 것만 쓴다 (방문자 후기 사진은 쓰지 않는다)
#          맞춤: 잘라 넣을 때는 '가로% 세로% 확대', 통째로 얹을 때는 '#바탕색 여백% 옆으로%'(#blend 는 그림의 바탕을 번지게). 비우면 사진은 가운데를 자르고 로고는 얹는다
#          끝에 whole 을 붙이면 글자가 있는 그림이라 업체 페이지에서도 자르지 않는다. 사진이 없는 업체는 이름을 적은 간판 그림이 된다
#   link   링크 바꾸기 {업체: [주소, 링크 이름]}. 보안 주소(https)가 고장 난 홈페이지만 http 로 적는다
#   quiet  업종과 위치만 보여 주고 따로 권하지 않는 업체      total  지도에 있어야 할 업체 수 (다르면 멈춘다)
#   closed 지도에서 내린 업체. 이름만 적으면 다른 칸에 자료가 남아 있어도 함께 빠지고, 이름을 지우면 되돌아온다. 이미 나간 주소에는 안내를 남긴다
#   item   업체가 직접 적은 메뉴와 서비스 (할인·증정·자랑 문구는 넣지 않는다)      alias  네이버에 다르게 등록된 이름
#   notes  방문 전 안내 (빈 글이면 지운다)      geo  지도 칸으로 바꾼 위치. 확인한 곳만 적고 지어내지 않는다
#   rank   업체 카드에 '진단·순위' 단추를 보일지      tag  새 업종과 같이 찾는 말      away, visit  부천 밖 지역, 방문하지 않는 업체의 자리 이름
import hashlib, html, json, math, os, re, shutil, subprocess, sys, time, urllib.request
from datetime import datetime
from pathlib import Path

sys.stdout.reconfigure(encoding='utf-8', errors='replace', line_buffering=True)
HERE = Path(__file__).resolve().parent
SITE = 'https://bucheon-bbc.vercel.app/'
DATA = json.loads((HERE / 'data24.json').read_text(encoding='utf8'))
DAY = DATA['day']
OFFLINE = os.environ.get('BBC_OFFLINE') == '1'
J = lambda o: json.dumps(o, ensure_ascii=False)
Jm = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))
sha = lambda b: hashlib.sha1(b).hexdigest()
e = lambda t: html.escape(str(t), quote=True)
src = lambda n: (HERE / 'src24' / n).read_text(encoding='utf8')


def once(s, a, b):
    if s.count(a) != 1:
        raise SystemExit(f'[중단] 바꿀 자리를 찾지 못했습니다 ({s.count(a)}곳): {a[:70]}')
    return s.replace(a, b)


def fetch(path):
    if OFFLINE:
        raise SystemExit('[중단] 없는 파일: ' + path)
    q = urllib.request.Request(os.environ.get('BBC_SITE', SITE).rstrip('/') + '/' + urllib.request.quote(path) + '?v=' + str(int(time.time())), headers={'User-Agent': 'Mozilla/5.0', 'Accept-Encoding': 'identity'})
    return urllib.request.urlopen(q, timeout=20).read()


# ---- 1. 운영본 확인 ----
def walk(nodes, p=''):
    for x in nodes:
        q = p + x['name']
        if x.get('children') is not None:
            yield from walk(x['children'], q + '/')
        else:
            yield q.removeprefix('src/'), x['uid']


live = dict(walk(json.loads((HERE / 'live_files.json').read_text(encoding='utf8'))))
assert len(live) > 50 and {'map.html', 'index.html'} <= set(live), '운영 파일 목록이 이상합니다'
base, found = {}, {}
(HERE / 'base').mkdir(exist_ok=True)
for d in (HERE / 'base', *HERE.glob('public_*'), *(HERE.parent / p for p in DATA['sources'])):
    if d.is_dir():
        for f in d.rglob('*'):
            if f.is_file() and f.suffix in ('.html', '.jpg', '.png', '.svg', '.webp') and f.stat().st_size < 9e6:
                b = f.read_bytes()
                found.setdefault(sha(b), b)
got = 0
for p, h in live.items():
    b = found.get(h)
    if b is None:
        b = fetch(p)
        got += 1
        if sha(b) != h:
            raise SystemExit('[중단] 운영에서 받은 파일이 목록과 다릅니다: ' + p)
    base[p] = b
    t = HERE / 'base' / p
    t.parent.mkdir(parents=True, exist_ok=True)
    if not t.exists() or t.read_bytes() != b:
        t.write_bytes(b)
print(f'기준본 {len(base)}개 확인 (운영에서 새로 받음 {got}개)')
out = dict(base)

# live_files.json 은 고치기 전 원본(업체 34곳) 목록이라 바꾸지 않는다. 지금 공개된 것은 deploy.cjs 가 적은 두 파일에서 읽는다
load = lambda n: json.loads((HERE / n).read_text(encoding='utf8')) if (HERE / n).exists() else {}
done, now = load('published.json'), load('live_now.json')  # 우리가 마지막으로 올린 것, 그 뒤 다른 작업이 올린 것
cur = now or done or {'id': DATA['base_id'], 'files': live}
if cur['files']['map.html'] not in (live['map.html'], done.get('files', live)['map.html']):
    raise SystemExit('[중단] 다른 작업이 지도 화면(map.html)을 바꿨습니다. 두 작업을 합쳐야 합니다.')


def take(p):
    h = cur['files'][p]
    if h not in found:
        found[h] = fetch(p)
        if sha(found[h]) != h:
            raise SystemExit('[중단] 운영에서 받은 파일이 목록과 다릅니다: ' + p)
        t = HERE / 'base' / '_now' / (h + Path(p).suffix)
        t.parent.mkdir(exist_ok=True)
        t.write_bytes(found[h])
    return found[h]

# ---- 2. 업체 자료 ----
CLOSED = set(DATA['closed'])
still = lambda v: {n: x for n, x in v.items() if n not in CLOSED}
NEW, QUIET = [r for r in DATA['new'] if r[0] not in CLOSED], set(DATA['quiet']) - CLOSED
ITEM, ALIAS, SPOT, PHOTO, LINK = (still(DATA.get(k, {})) for k in ('item', 'alias', 'geo', 'photos', 'link'))
# 업종별로 같이 찾는 말 (화면에는 보이지 않는다)
TAG = {
    '고깃집': '맛집 밥집 식당 식사 고기 고기집 구이 회식', '닭칼국수': '맛집 밥집 식당 식사 국수 국수집 점심', '오리 전문점': '맛집 밥집 식당 식사 오리고기 회식', '아구찜': '맛집 밥집 식당 식사 해물 아귀찜',
    '이자카야': '맛집 술집 일식 회 사시미 회식', '주점': '맛집 술집 안주 회식', '수제 퓨전한식 주점': '맛집 술집 안주 한식주점 식사', '국수': '맛집 밥집 식당 식사 점심', '꼬마김밥 · 분식': '맛집 밥집 식당 식사 떡볶이 점심',
    '카페': '커피 디저트 케이크 빵 빵집', '파티룸': '모임 대관 공간대여 노래방 보드게임', '보드게임방': '보드게임카페 놀거리 모임 데이트',
    '미용실': '뷰티 헤어 머리 헤어샵 염색 탈색 파마 펌 컷 커트', '네일케어': '뷰티 네일샵 네일아트 손톱 발톱 뷰티샵', '속눈썹샵': '속눈썹펌 속눈썹연장 뷰티샵', '눈썹문신': '반영구 눈썹샵 뷰티샵', '토탈 뷰티테라피': '피부관리 속눈썹 뷰티샵 에스테틱', '재활 PT': '피티 헬스 헬스장 운동 트레이닝', '건강 뉴트리션': '영양제 건강식품',
    '맞춤양복점': '정장 양복 수트 예복 옷', '꽃집': '꽃 꽃다발 플라워 화분 화환', '입시학원': '학원 교육 공부 국어학원 영어학원 수학학원 과학학원 중학생 고등학생', '영어교습': '교육 영어학원 영어회화', '사주상담': '사주 타로 운세 역학',
    '세무사': '세금 세무 회계 기장 부가세 종소세', '홈페이지 제작': '웹사이트 웹제작 디자인', '촬영 스튜디오': '사진 영상 사진관 스튜디오', '소방공사': '소방 소방시설 인허가 공사', '법인차 렌트': '렌트카 렌터카 장기렌트 리스 자동차',
    '부수입 멘토링': '공공조달 나라장터 부업', '보험': '보험설계사 보장분석', '마케팅 대행': '광고 홍보 블로그 플레이스', '마케팅': '광고 홍보 브랜딩 디자인',
}
SLUG = {'원미동': 'wonmi', '약대동': 'yakdae', '도당동': 'dodang', '계수동': 'gyesu', '작동': 'jak', '대장동': 'daejang', '고강동': 'gogang', '내동': 'nae', '삼정동': 'samjeong', '송내동': 'songnae', '괴안동': 'goean', '소사동': 'sosa', '역곡동': 'yeokgok',
        '오정동': 'ojeong', '원종동': 'wonjong', '여월동': 'yeowol', '춘의동': 'chunui', '상동': 'sangdong', '중동': 'jungdong', '심곡동': 'simgok', '심곡본동': 'simgokbon', '소사본동': 'sosabon',
        '범박동': 'beombak', '옥길동': 'okgil', '타지역': 'away', '상담·출장': 'visit', '식사·술집': 'food', '카페·모임': 'cafe', '뷰티·운동': 'beauty', '생활·교육': 'life', '사업 지원': 'biz'}

M = base['map.html'].decode()
data = [r for r in json.loads(re.search(r'^const data=(\[\[.*?\]\]), labels=', M, re.M)[1]) if r[0] not in CLOSED]
labels = json.loads(re.search(r'^const data=\[\[.*?\]\], labels=(\[.*?\]);', M, re.M)[1].replace("'", '"'))
photos = still(json.loads(re.search(r'^const photos85=(\{.*?\});$', M, re.M)[1]))
gu = json.loads(re.search(r'const gu96=(\{.*?\})', M)[1])
notes = json.loads(re.search(r'notes96=(\{.*?\});', M)[1])
away = json.loads(re.search(r'away96=(\[.*?\])', M)[1]) + DATA.get('away', [])
visit = ['담당자 상담', '개별 상담', '서울·경기 시공'] + DATA.get('visit', [])
TAG.update(DATA.get('tag', {}))
stop = lambda m: (_ for _ in ()).throw(SystemExit('[중단] ' + m))
assert not {r[0] for r in NEW} & {r[0] for r in data}
data += [r[:7] for r in NEW]
if (set(PHOTO) | set(LINK)) - {r[0] for r in data}:
    stop('photos 나 link 에 업체 목록에 없는 이름이 있습니다: ' + str((set(PHOTO) | set(LINK)) - {r[0] for r in data}))
for r in data:
    r[5:7] = LINK.get(r[0], r[5:7])
notes = {n: t for n, t in still({**notes, **DATA['notes']}).items() if t}
roles = still(json.loads(re.search(r'^const roles631=(\{.*?\});', M, re.M)[1]))
pid = {x['name']: x['pid'] for x in json.loads((HERE.parent / DATA['catalog']).read_bytes()) if x['pid']}
pid.update({r[0]: r[7] for r in NEW if r[7]})
# 한번 나간 공유 주소는 계속 열리게 한다: 같은 업체는 전에 쓴 주소를 그대로 쓰고, 빠진 업체 주소에는 안내를 남긴다
KEYS = HERE / 'share_keys.json'
if not KEYS.exists() and (HERE / 'published.json').exists():
    stop('share_keys.json 이 없습니다. 새로 만들면 카톡에 이미 나간 공유 주소가 바뀔 수 있습니다.')
sent = json.loads(KEYS.read_text(encoding='utf8')) if KEYS.exists() else {}
used_key = {n: k for k, n in sent.items()}
lost = {k: n for k, n in sent.items() if n not in {r[0] for r in data} | CLOSED}
if lost:
    raise SystemExit('[중단] 이름이 바뀐 업체면 share_keys.json 의 이름을 새 이름으로 고치고, 내린 업체면 data24.json 의 closed 에 적어 주세요: ' + str(lost))
keys = {r[0]: used_key.get(r[0]) or pid.get(r[0]) or 'b' + sha(r[0].encode())[:9] for r in data}
if len(data) != DATA['total']:
    stop(f'업체가 {len(data)}곳인데 data24.json 의 total 에는 {DATA["total"]}곳으로 적혀 있습니다. 넣거나 뺀 업체 이름을 확인해 주세요.')
assert len(set(keys.values())) == len(data)
town = dict(reversed(x.split(' ')) for x in re.findall(r'<title>([가-힣]+구 [가-힣]+동)</title>', M))  # 지도에 그려진 부천 24개 동
assert len(town) == 24
for r in data:
    if r[3] not in {*town, *away, *visit}:
        stop(f'지도에 자리가 없는 동네입니다. 부천 밖이면 data24.json 의 away 에 적어 주세요: {r[0]} · {r[3]}')
    if not r[5].startswith(('https://', 'http://') if r[0] in LINK else 'https://') or re.search('[<>]', ''.join(map(str, r)) + notes.get(r[0], '')):
        stop(f'링크는 https:// 로 시작해야 하고 글에 꺾쇠는 쓸 수 없습니다: {r[0]}')
    if r[1] not in TAG and r[0] not in QUIET:
        stop(f'처음 보는 업종입니다. data24.json 의 tag 에 같이 찾는 말을 적어 주세요: {r[0]} · {r[1]}')
    if r[3] in town:
        gu.setdefault(r[3], town[r[3]])
gu = {d: g for d, g in gu.items() if d in {r[3] for r in data}}  # 업체가 모두 빠진 동네는 이름표도 뺀다
if (set(ITEM) | set(ALIAS) | QUIET | set(SPOT)) - set(keys):
    stop('data24.json 에 업체 목록에 없는 이름이 있습니다: ' + str((set(ITEM) | set(ALIAS) | QUIET | set(SPOT)) - set(keys)))
for r in NEW:
    n = 'shops/' + sha(r[0].encode())[:14] + '.svg'
    out[n] = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180"><rect width="320" height="180" fill="#dcf4f1"/><circle cx="160" cy="90" r="86" fill="#c0ece6"/>'
              '<g stroke="#163767" stroke-width="6" fill="white" stroke-linecap="round" stroke-linejoin="round">' + (r[9] if r[9].startswith('<') else '<path fill="#59d4be" d="M96 72 108 40h104l12 32z"/><path d="M104 72v78h112V72"/>') + '</g></svg>').encode()
    photos[r[0]] = [n, r[8], '업종 그림']
    if not r[9].startswith('<'):  # 업체가 보내 준 사진: photos24 폴더의 파일 이름
        PHOTO.setdefault(r[0], [r[9], r[8], '업체 사진'])

# ---- 2-2. 대표 이미지 ----
# 받은 원본과 다 만든 그림은 photos24 에 두고 다시 쓴다. 하나를 못 받아도 멈추지 않고, 그 업체는 이름을 적은 간판 그림으로 두고 알려 준다
PIC, SIGN, missed = HERE / 'photos24', '업종 그림', []
PIC.mkdir(exist_ok=True)
picture = lambda b: b[:3] in (b'\xff\xd8\xff', b'\x89PN', b'GIF') or b[:4] == b'RIFF' and b[8:12] == b'WEBP'


def original(n, src):
    # 사진 주소면 받아 온 파일의 이름을, 파일 이름이면 그대로 돌려준다. 못 쓰는 사진이면 이유를 적고 빈 글
    f, why = PIC / ('from_' + sha(src.encode())[:16] if '://' in src else src), '파일이 없음'
    if '://' in src and not f.exists():
        why, part = '사진 주소에서 받지 못함', PIC / (f.name + '.part')
        for u in [] if OFFLINE else [src] * 2:
            try:
                b = urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0', 'Accept': 'image/*'}), timeout=30).read(30_000_000)
            except Exception:
                # 파이썬이 인증서를 못 찾는 컴퓨터에서는 윈도우에 들어 있는 curl 로 받는다
                b = subprocess.run(['curl', '-fsL', '-m', '40', '-A', 'Mozilla/5.0', '-o', str(part), u]).returncode == 0 and part.read_bytes() if shutil.which('curl') else b''
            if b and picture(b):
                part.write_bytes(b)
                os.replace(part, f)
                break
        part.unlink(missing_ok=True)
    if f.is_file() and picture(f.read_bytes()):
        return f.name
    missed.append(f'{n} ({why if not f.is_file() else "그림 파일이 아님"})')
    return ''


def draw(jobs):
    # {업체: 할 일} 을 {업체: 그림} 으로. 못 그린 업체는 빠진다
    code, made = src('photo.cjs'), {}
    to = {n: PIC / (sha((n + Jm(j) + code + (sha((PIC / j['from']).read_bytes()) if 'from' in j else '')).encode())[:16] + '.webp') for n, j in jobs.items()}
    need = [{**j, 'name': n, 'to': to[n].name} for n, j in jobs.items() if not to[n].exists()]
    if need:
        (PIC / 'todo.json').write_text(Jm(need), encoding='utf8')
        if subprocess.run(['node', str(HERE / 'src24' / 'photo.cjs')], cwd=HERE, encoding='utf8', errors='replace').returncode:
            stop('대표 이미지를 만들지 못했습니다.')
    for n, f in to.items():
        b = f.read_bytes() if f.exists() else b''
        if b[8:12] == b'WEBP' and 1000 < len(b) < 400000:
            made[n] = 'shops/' + sha(b)[:14] + '.webp'  # 그림이 바뀌면 이름도 바뀌어 옛 그림이 남지 않는다
            out[made[n]] = b
    return made


def fitting(kind, how):
    if kind not in ('업체 사진', '업체 로고', '브랜드 이미지'):
        stop('photos 의 종류는 업체 사진, 업체 로고, 브랜드 이미지 가운데 하나입니다: ' + kind)
    v = [x for x in how.split() if x != 'whole']
    if v and v[0][0] == '#' or not v and kind != '업체 사진':
        return {'how': 'logo', **({'color': v[0]} if v else {}), **dict(zip(('pad', 'dx'), map(float, v[1:])))}
    return {'how': 'photo', **dict(zip(('x', 'y', 'zoom'), map(float, v)))}


PHOTO = {n: (p + [''])[:4] for n, p in PHOTO.items()}
jobs = {n: {'from': f, **fitting(p[2], p[3])} for n, p in PHOTO.items() if (f := original(n, p[0]))}
ready = draw(jobs)
missed += [n + ' (열리지 않는 그림)' for n in jobs if n not in ready]
for n, f in ready.items():
    photos[n] = [f, *PHOTO[n][1:3]]
# 간판 색은 지도 간판(app24.css 의 .c0 부터 .c5)과 같게
signs = {r[0]: {'how': 'sign', 'color': ('#d63c12', '#7a35d6', '#cf2370', '#0b7d62', '#1a5fe0', '#56636b')[r[2]], 'icon': out[photos[r[0]][0]].decode()} for r in data if photos[r[0]][2] == SIGN and photos[r[0]][0].endswith('.svg')}
kinds = {r[0]: r[1] for r in data}
for n, f in draw(signs).items():
    photos[n] = [f, f'{n}, {kinds[n]}', SIGN]
fill = lambda n: n in ready or photos[n][2] in ('업체 사진', SIGN)  # 칸을 꽉 채울 그림. 여기서 만들지 않은 로고는 잘리지 않게 맞춘다


def along(line, step=11):
    # 도로를 따라 11칸마다 이름을 놓을 자리 (x, y, 기울기)
    spots, left = [], step / 2
    for x0, y0, x1, y1 in zip(line[::2], line[1::2], line[2::2], line[3::2]):
        n, a = math.hypot(x1 - x0, y1 - y0), round((math.degrees(math.atan2(y1 - y0, x1 - x0)) + 90) % 180 - 90)
        while left <= n:
            spots += [round(x0 + (x1 - x0) * left / n), round(y0 + (y1 - y0) * left / n), a]
            left += step
        left -= n
    return spots


geo = {**json.loads(src('map24.json')), 'geo': SPOT}
geo['roads'] = [''.join(x) for x in geo['roads']]
geo['names'] = [[n, [t for line in lines for t in along(line)]] for n, *lines in geo['names']]
cat = lambda r: labels[r[2] + 1] if r[2] < 5 else ''
area = lambda d: '부천 ' + d + ' ' if d in gu else d + ' ' if d in away else ''
group = lambda d: '부천' if d in gu else '타지역' if d in away else '상담·출장'
PX = 17.7  # 지도 1칸 = 17.7m


def way(n):
    # 위치를 아는 곳은 목적지가 채워진 길찾기(카카오맵 공식 주소: /link/to/이름,위도,경도), 모르는 곳은 네이버 플레이스
    if n in geo['geo']:
        (a, b, c, d, f, g), (x, y) = geo['aff'], geo['geo'][n]
        x, y, z = x - a, y - d, b * g - c * f
        return 'https://map.kakao.com/link/to/' + urllib.request.quote(n.replace(',', ''), safe='') + f',{37.5 + (b * y - f * x) / z:.6f},{126.78 + (g * x - c * y) / z:.6f}'
    return naver.get(n, '')


# 대표 링크가 네이버플레이스가 아닌 업체의 네이버 지도 주소 (전화·영업시간·리뷰를 볼 수 있게)
naver = {r[0]: 'https://map.naver.com/p/entry/place/' + pid[r[0]] for r in data if r[0] in pid and r[6] != '네이버플레이스'}
ways = {r[0]: way(r[0]) for r in data if way(r[0])}
gap = lambda a, b: math.dist(a, b) * PX
meter = lambda m: f'{max(10, round(m / 50) * 50)}m' if m < 975 else f'{m / 1000:.1f}km'


def station(n):
    if n not in geo['geo']:
        return None
    s = min(geo['stations'], key=lambda s: gap(s[1:], geo['geo'][n]))
    m = gap(s[1:], geo['geo'][n])
    return (s[0], m) if m <= 1500 else None


# ---- 3. 지도 화면 (map.html 과 모임 홈 안의 지도는 같은 코드다) ----
START, END = "document.querySelector('style').textContent=", "el('back74').onclick=()=>el('areas').scrollIntoView({block:'start'});"
block = M[M.index(START):M.index(END) + len(END)]
css = json.loads(block[len(START):block.index('\n')].rstrip(';'))
body = json.loads(re.search(r'^document\.body\.innerHTML=(".*");?$', block, re.M)[1])
body = once(body, '동네를 누르면 그곳의 회원 가게를 볼 수 있어요.', '동네나 간판을 누르면 가게 위치와 길찾기가 나와요.')
body = once(body, '<input type="search" id="q" aria-label="업체 검색" placeholder="동네·상호·업종 검색">', '<div class="find24"><input type="search" id="q" aria-label="업체 검색" placeholder="역 이름·동네·업종·상호 검색" enterkeyhint="search" maxlength="40"><div class="ask24"><button id="near24" aria-pressed="false" aria-label="내 주변 가까운 순">내 주변<span> 가까운 순</span></button></div></div>')
body = once(body, '<div class="send9">', '<div class="send9" id="send24">')
body = once(body, '<button id="share9">카톡에 공유하기</button>', '<button id="share9">카톡에 공유하기</button><button id="put24" hidden>휴대폰 홈 화면에 추가</button>')
body = once(body, '<button id="mine">', '<button id="top24">공유</button><button id="mine">')
body = once(body, '<strong>부천시 동네별 업체</strong><small>', '<strong id="folio24">부천시 동네별 업체</strong><small id="gu24">')
body = once(body, '<button id="chartMode">', '<button id="found24" hidden></button><button id="chartMode">')

body = re.sub(r'<g role="button" class="loc96" tabindex="0" id="([^"]+)".*?</g>', lambda m: m[0] if m[1] in gu else '', body)
# 이름표를 놓을 수 없는 자리: 구 이름, 북쪽 표시, 축척, 이미 있는 이름표와 점
full = [(306, 194, 402, 226), (272, 308, 368, 340), (387, 454, 483, 486), (636, 10, 676, 82), (20, 586, 150, 636)]
for q in re.findall(r'translate\(([\d.]+) ([\d.]+)\)"><path d="M(-?[\d.]+),(-?[\d.]+) L0 0".*?<rect x="-[\d.]+" y="-29" width="([\d.]+)"', body):
    x, y, a, b, w = map(float, q)
    full += [(x - w / 2 - 5, y - 34, x + w / 2 + 5, y + 34), (x + a - 12, y + b - 12, x + a + 12, y + b + 12)]
assert len(full) == 5 + 2 * body.count('class="loc96"')


def sign(d):
    # 이름표가 없던 동네에 업체가 생기면, 다른 이름표와 겹치지 않는 가장 가까운 빈자리에 이름표를 만든다
    shape = max(([tuple(map(float, p.split(','))) for p in part.strip(' Z').split()] for part in re.search(rf'id="dong-{d}" d="([^"]+)"', body)[1].split('M')[1:]), key=len)
    edge = list(zip(shape, shape[1:] + shape[:1]))

    def depth(x, y):
        odd, near = False, 1e9
        for (x0, y0), (x1, y1) in edge:
            odd ^= (y0 > y) != (y1 > y) and x < (x1 - x0) * (y - y0) / (y1 - y0) + x0
            t = max(0, min(1, ((x - x0) * (x1 - x0) + (y - y0) * (y1 - y0)) / ((x1 - x0) ** 2 + (y1 - y0) ** 2 or 1)))
            near = min(near, math.hypot(x - x0 - t * (x1 - x0), y - y0 - t * (y1 - y0)))
        return near if odd else -near
    xs, ys = [p[0] for p in shape], [p[1] for p in shape]
    px, py = max(((x, y) for x in range(int(min(xs)), int(max(xs)) + 1, 3) for y in range(int(min(ys)), int(max(ys)) + 1, 3)), key=lambda p: depth(*p))
    px, py, w = px + 106, py + 9, 146 if len(d) < 4 else 166
    full.append((px - 12, py - 12, px + 12, py + 12))
    for k in (1, .85, .7, .55):  # 자리가 없으면 조금씩 줄인다
        a, b = w * k / 2, 29 * k
        free = [(x, y) for x in range(int(a) + 5, 699 - int(a), 3) for y in range(int(b) + 5, 660 - int(b), 3) if not any(x - a < q[2] and x + a > q[0] and y - b < q[3] and y + b > q[1] for q in full)]
        if free:
            break
    else:
        stop('지도에 이름표를 놓을 자리가 없습니다: ' + d)
    x, y = min(free, key=lambda p: math.dist(p, (px, py)))
    full.append((x - a - 5, y - b - 5, x + a + 5, y + b + 5))
    c, px, py = w / 2 - 27, round((px - x) / k, 1), round((py - y) / k, 1)
    return (f'<g role="button" class="loc96" tabindex="0" id="{d}" transform="translate({x} {y})' + (f' scale({k})' if k < 1 else '') + f'"><path d="M{px},{py} L0 0" stroke="#244e74" stroke-width="2.5"/><circle cx="{px}" cy="{py}" r="10" fill="#083f63" stroke="white" stroke-width="4"/>'
            f'<rect x="-{w / 2}" y="-29" width="{w}" height="58" rx="22" fill="white" stroke="#adc3d7" stroke-width="2"/><text x="-19" y="9" font-weight="bold" font-size="25" text-anchor="middle" fill="#133452">{d}</text>'
            f'<circle cx="{c}" cy="0" r="21" fill="#087864"/><text x="{c}" y="8" font-size="23" font-weight="bold" text-anchor="middle" fill="white">0</text></g>')


for d in gu:
    if f'class="loc96" tabindex="0" id="{d}"' not in body:
        k = body.index('<g role="button" class="loc96"')
        body = body[:k] + sign(d) + body[k:]
road = ''.join(f'<path class="r{i}" d="{geo["roads"][i]}"/>' for i in (2, 1, 0, 3))
body = once(body, '</g><g fill="#355778"', f'</g><g class="road24" transform="translate(106 9) scale(.5)" pointer-events="none">{road}</g><g fill="#355778"')
icon = lambda d: '<svg aria-hidden="true" viewBox="0 0 24 24">' + d + '</svg>'
tools = ('<div id="tools24" data-ui24 role="group" aria-label="지도 움직이기" hidden>'
         '<button id="big24" aria-pressed="false" aria-label="지도 크게 보기">' + icon('<path class="a" d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5"/><path class="b" d="M4 9h5V4M20 9h-5V4M4 15h5v5M20 15h-5v5"/>') + '</button>'
         '<button id="in24" aria-label="확대">' + icon('<path d="M5 12h14M12 5v14"/>') + '</button><button id="out24" aria-label="축소">' + icon('<path d="M5 12h14"/>') + '</button>'
         '<button id="turn24" aria-label="지도 돌리기">' + icon('<path class="n" d="M12 2.5l4.6 9.5H7.4z"/><path class="s" d="M12 21.5L7.4 12h9.2z"/>') + '</button>'
         '<button id="night24" aria-pressed="false" aria-label="밤 풍경">' + icon('<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/>') + '</button></div>'
         '<button id="tour24" data-ui24 aria-pressed="false" hidden>' + icon('<path class="a" d="M8 5.5v13l10.5-6.5z"/><path class="b" d="M7.5 5.5h3v13h-3zM13.5 5.5h3v13h-3z"/>') + '<span>업체 둘러보기</span></button><p id="wait24" data-ui24 hidden>3D 지도를 준비하고 있어요</p><p id="own24" data-ui24 hidden>© OpenStreetMap, Overture Maps</p>')
body = once(body, '<div class="map" id="chart">', '<div class="stage24"><div class="map" id="chart">')
body = once(body, '</svg></div><div class="legend">', '</svg><div id="ink24"></div></div>' + tools + '<div id="pick24" data-ui24 hidden></div></div><div class="legend"><div id="bydong" role="group" aria-label="동네 바로가기"></div>')
body = once(body, '<summary>동네별 목록과 지도 출처</summary><div id="bydong"></div>', '<summary>지도 출처</summary>')
body = once(body, '<p>점은 동네 안의 기준점이고 숫자는 업체 수입니다. 방문 전 업체 링크에서 상세 위치를 확인하세요.</p>', '<p id="tip24"></p>')
body = once(body, '경계 자료 ↗</a>', '경계 자료 ↗</a><p class="src24">확대 지도의 도로·철도·역은 <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap contributors ↗</a>, Overture Maps 자료이고, 업체 핀은 네이버 지도에 등록된 위치입니다. 거리는 직선 기준입니다.</p><p class="src24">3D 지도의 땅과 건물은 OpenStreetMap contributors, Overture Maps 자료입니다. 높이 자료가 없는 건물(열 곳 가운데 여덟 곳쯤)은 둘레에 맞춘 추정 높이이고, 건물 색과 나무는 보기 좋게 꾸민 것입니다. 화면은 three.js(MIT)로 그립니다.</p>')
body = once(body, '2026.12.21 기준 · ', '목록 갱신 ' + DAY + ' · 업체 순서는 매일 바뀝니다. ')
app = src('app24.js')
app = once(app, '/*__COPY__*/', src('copy.js').strip())
app = once(app, '/*__PHOTOS__*/', 'const photos85=' + Jm(photos) + ',roles631=' + Jm(roles) + ';')
app = once(app, '/*__CONST__*/', f'const site24={J(SITE)},gu96={Jm(gu)},away96={Jm(away)},notes96={Jm(notes)};\nconst keys24={Jm(keys)},way24={Jm(ways)},norank24={Jm([r[0] for r in (NEW if DATA['rank'] else data)])},quiet24={Jm(sorted(QUIET))},slug24={Jm({k: v for k, v in SLUG.items() if k in gu or k not in town})},tag24={Jm(TAG)},item24={Jm(ITEM)},alias24={Jm(ALIAS)};\n'
           'const map24=' + Jm({k: geo[k] for k in ('aff', 'geo', 'stations', 'marks', 'names')}) + ';')
new = START + J(css + src('app24.css')) + '\ndocument.body.innerHTML=' + J(body) + '\nconst data=' + J(data) + ', labels=' + J(labels) + ';\n' + app.rstrip()
assert '</script' not in new.lower()
out['map.html'] = once(M, block, new)
# 모임 홈 안에 있던 같은 지도는 빼고 지도 화면으로 바로 보낸다 (옛 주소의 업체·동네 선택은 그대로 넘긴다)
I = take('index.html').decode()
if "location.replace('/map.html'" not in I:  # 옛 지도가 아직 들어 있는 홈만 고친다
    assert '\r\n' in I
    I = once(I, "document.title='우리 방 업체 지도 | 부천 사업자 모임'\r\n" + block.replace('\n', '\r\n'),
             "const to=new URLSearchParams(location.search);to.delete('m');location.replace('/map.html'+(String(to)?'?'+to:'')+location.hash)")
    assert I.count('href="?m=member"') == 4
    I = I.replace('href="?m=member"', 'href="/map.html"')
out['index.html'] = I
shown = [r for r in data if r[0] not in QUIET]
s = out['map.html']
s = once(s, '부천에서 가게를 찾을 때, 동네와 업종으로 둘러보세요. 업체 사진과 방문 링크를 한곳에 모았습니다.', '신중동역, 상동역처럼 역 이름으로도 찾아보세요. 부천 사업자 모임 회원 가게의 위치와 방문 링크를 한곳에 모았습니다.')
# 카톡에 보낼 때 뜨는 큰 그림. src24/cover.cjs 로 다시 만들 수 있다. 그림을 바꾸면 카톡이 옛 그림을 기억하지 않게 파일 이름도 따라 바뀐다
cover = (HERE / 'src24' / 'cover.jpg').read_bytes()
assert cover[:2] == b'\xff\xd8' and len(cover) < 400000
COVER = f'map-cover-{sha(cover)[:6]}.jpg'
out[COVER] = cover
s = once(s, 'map-cover.png', COVER)
s = once(s, '<meta property="og:title" content="부천 사장님 지도 · 부천 사업자 모임">', '<meta property="og:title" content="부천 사장님 지도 · 3D로 둘러보는 우리 동네 가게">')
s = once(s, '<meta property="og:type" content="website">', '<meta name="description" content="부천 사업자 모임 회원 가게를 동네, 역, 업종으로 찾는 지도입니다. 위치와 길찾기, 네이버플레이스 링크를 함께 봅니다."><link rel="canonical" href="' + SITE + 'map.html"><meta property="og:type" content="website">')
s = once(s, '<noscript><a href="/?m=member">부천 사업자 모임 지도</a></noscript>', '<noscript><h1>부천 사장님 지도</h1><ul>' + ''.join(f'<li><a href="/s/{keys[r[0]]}.html">{e(r[0])}</a> {e(r[3])} · {e(r[1])}</li>' for r in shown) + '</ul></noscript>')
out['map.html'] = s

# 3D 지도가 쓰는 파일. 내용이 바뀌면 알 수 있게 해시로 고정하고, 한 번 받은 것은 d3 폴더에 두고 다시 쓴다
RAW = 'https://raw.githubusercontent.com/jty0221-dot/harangmarketing/f3a23146e423ea41e3883b3f3ee4a05aaa0bed32/public/bucheon-map/'
D3 = {'three.module.min.js': ('512c8b83df15a015a5ed8fcf7e580be4b46ce4ee', ['https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js', 'https://unpkg.com/three@0.170.0/build/three.module.min.js']),
      'base.json': ('a738dc24ea093660391ad35c888d2601892bd137', [RAW + 'base.json']), 'buildings.json': ('3b79396f2e7f1110d92eaac45f5d8acecec00af5', [RAW + 'buildings.json'])}


def exact(f, want, urls):
    # 정해 둔 것과 똑같은 파일일 때만 쓴다. 한 곳이 막히면 다음 곳에서 받는다
    good, last = lambda: f.exists() and sha(f.read_bytes()) == want, ''
    f.parent.mkdir(exist_ok=True)
    for u in [] if OFFLINE else urls:
        if good():
            break
        try:
            f.write_bytes(urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0', 'Accept-Encoding': 'identity'}), timeout=60).read())
        except Exception as x:
            last = str(x)
            # 파이썬이 인증서를 못 찾는 컴퓨터에서는 윈도우에 들어 있는 curl 로 한 번 더 받는다
            if shutil.which('curl'):
                subprocess.run(['curl', '-fsSL', '--retry', '2', '-m', '90', '-o', str(f), u])
    return good(), last


for name, (want, urls) in D3.items():
    f = HERE / 'd3' / name
    ok, last = exact(f, want, urls)
    if not ok:
        stop(f'3D 지도 파일을 받지 못했습니다: {name} {last}')
    out['d3/' + name] = f.read_bytes()
out['d3/sky24.js'] = src('sky24.js')
# 미리보기 그림과 QR 안내판에 쓰는 글꼴(프리텐다드). 받지 못하면 컴퓨터에 있는 글꼴로 그린다
if not os.environ.get('BBC_FONT'):
    f = HERE / 'd3' / 'PretendardVariable.woff2'
    if exact(f, '2c1029bc9d8a62ba0388faf0aa19cddbd996e7e4', [h + 'pretendard@1.3.9/dist/web/variable/woff2/PretendardVariable.woff2' for h in ('https://cdn.jsdelivr.net/npm/', 'https://unpkg.com/')])[0]:
        os.environ['BBC_FONT'] = str(f)
    else:
        print('[확인] 그림용 글꼴을 받지 못해 컴퓨터에 있는 글꼴로 만듭니다. 다음에 올릴 때 다시 받습니다.')
FONT = 'Pretendard' if os.environ.get('BBC_FONT') else ''

# ---- 4. 업체별 위치 그림 ----
roads = {i: [] for i in range(4)}
for i, d in enumerate(geo['roads']):
    for part in re.findall(r'M(-?\d+) ?(-?\d+)l([^M]*)', d):
        x, y = int(part[0]), int(part[1])
        line = [(x, y)]
        v = [int(t) for t in re.findall(r'-?\d+', part[2])]
        for a, b in zip(v[::2], v[1::2]):
            x += a
            y += b
            line.append((x, y))
        roads[i].append([(a / 2 + 106, b / 2 + 9) for a, b in line])


def little_map(n):
    g = geo['geo'].get(n)
    if not g:
        return ''
    W, H = 360, 210
    pts = [g]
    st = station(n)
    if st and st[1] <= 1000:
        pts.append(next(s[1:] for s in geo['stations'] if s[0] == st[0]))
    x0, x1, y0, y1 = min(p[0] for p in pts), max(p[0] for p in pts), min(p[1] for p in pts), max(p[1] for p in pts)
    w = max(56, (x1 - x0) * W / (W - 130), (y1 - y0) * H / (H - 90) * W / H)
    k = W / w
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    X, Y = lambda x: (x - cx) * k + W / 2, lambda y: (y - cy) * k + H / 2
    svg = [f'<svg viewBox="0 0 {W} {H}" role="img" aria-label="{e(n)} 위치 그림"><rect width="{W}" height="{H}" fill="#f4f6f0"/>']
    for i, c, sw in ((2, '#d6ddd3', 4), (1, '#f6cf80', 6), (0, '#efb45b', 7), (3, '#8a949c', 2)):
        d = ''
        for line in roads[i]:
            p = [(X(x), Y(y)) for x, y in line]
            run = []
            for a, b in zip(p, p[1:]):
                if max(a[0], b[0]) > -20 and min(a[0], b[0]) < W + 20 and max(a[1], b[1]) > -20 and min(a[1], b[1]) < H + 20:
                    run = run or [a]
                    run.append(b)
                elif run:
                    d += 'M' + ' '.join(f'{x:.0f},{y:.0f}' for x, y in run)
                    run = []
            if run:
                d += 'M' + ' '.join(f'{x:.0f},{y:.0f}' for x, y in run)
        if d:
            svg.append(f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{sw}" stroke-linejoin="round" stroke-linecap="round"' + (' stroke-dasharray="7 4"' if i == 3 else '') + '/>')
    px, py = X(g[0]), Y(g[1])
    lw = len(n) * 13.5 + 20
    lx = min(max(px, lw / 2 + 6), W - lw / 2 - 6)
    used = [(px - 14, py - 34, px + 14, py + 3), (lx - lw / 2, py + 4, lx + lw / 2, py + 30)]
    inside = lambda b: b[0] > 3 and b[1] > 3 and b[2] < W - 3 and b[3] < H - 3
    free = lambda b: inside(b) and not any(b[0] < u[2] and b[2] > u[0] and b[1] < u[3] and b[3] > u[1] for u in used)

    def label(t, x, y, size, color, dot, rect):
        if not (6 < x < W - 6 and 6 < y < H - 6):
            return
        tw, th, r = len(t) * size * .95 + 4, size + 4, dot + 3
        for a, b in ((x + r, y - th / 2), (x - r - tw, y - th / 2), (x - tw / 2, y - r - th), (x - tw / 2, y + r)):
            q = (a, b, a + tw, b + th)
            if free(q) and not any(x > u[0] and x < u[2] and y > u[1] and y < u[3] for u in used):
                used.extend([q, (x - dot, y - dot, x + dot, y + dot)])
                svg.append((f'<rect x="{x - dot:.1f}" y="{y - dot:.1f}" width="{dot * 2}" height="{dot * 2}" rx="3" fill="#fff" stroke="#1f56a5" stroke-width="3"/>' if rect else f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{dot}" fill="#7d8d85"/>')
                           + f'<text x="{a + 2:.1f}" y="{b + th - 4:.1f}" font-size="{size}" font-weight="{800 if rect else 500}" fill="{color}" paint-order="stroke" stroke="#fff" stroke-width="3">{e(t)}</text>')
                return
    for s in geo['stations']:
        label(s[0], X(s[1]), Y(s[2]), 13, '#163e78', 5, True)
    for m in sorted(geo['marks'], key=lambda m: m[3]):
        label(m[0], X(m[1]), Y(m[2]), 11.5, '#54645d', 2.5, False)
    c = 0
    for name, v in geo['names']:
        for x, y, a in sorted(((X(v[i]), Y(v[i + 1]), v[i + 2]) for i in range(0, len(v), 3)), key=lambda t: math.hypot(t[0] - W / 2, t[1] - H / 2)):
            tw, r = len(name) * 11.5 + 4, math.radians(a)
            bw, bh = abs(tw * math.cos(r)) + abs(12 * math.sin(r)), abs(tw * math.sin(r)) + abs(12 * math.cos(r))
            q = (x - bw / 2, y - bh / 2, x + bw / 2, y + bh / 2)
            if free(q):
                used.append(q)
                c += 1
                svg.append(f'<text transform="translate({x:.1f} {y:.1f}) rotate({a})" y="4" text-anchor="middle" font-size="11.5" fill="#75653f" paint-order="stroke" stroke="#fff" stroke-width="3">{e(name)}</text>')
                break
        if c >= 5:
            break
    svg.append(f'<path d="M{px:.1f} {py:.1f}c-3-7-12-11-12-20a12 12 0 0 1 24 0c0 9-9 13-12 20z" fill="#c2410c" stroke="#fff" stroke-width="2.5"/><circle cx="{px:.1f}" cy="{py - 20:.1f}" r="4.5" fill="#fff"/>'
               f'<rect x="{lx - lw / 2:.1f}" y="{py + 4:.1f}" width="{lw:.1f}" height="26" rx="13" fill="#123d38"/><text x="{lx:.1f}" y="{py + 22:.1f}" text-anchor="middle" font-size="13.5" font-weight="700" fill="#fff">{e(n)}</text></svg>')
    return ''.join(svg)


# ---- 5. 같이 보여 줄 다른 업체 ----
# 같은 분류(경쟁 업종)는 빼고, 모든 업체가 똑같이 세 번씩 나오게 짝지은 뒤 가까운 곳끼리 바꿔 간다
order = [r for r in data if r[0] not in QUIET]


def far(a, b):
    g = geo['geo']
    if a[0] in g and b[0] in g:
        return gap(g[a[0]], g[b[0]])
    return 800 if a[3] == b[3] else 3000 if gu.get(a[3]) == gu.get(b[3]) else 6000


seen, picks = {r[0]: 0 for r in order}, {}
for r in sorted(order, key=lambda r: (sum(x[2] != r[2] for x in order), sum(x[3] == r[3] for x in order))):
    pool = sorted((x for x in order if x is not r and x[2] != r[2]), key=lambda x: (seen[x[0]] >= 3, seen[x[0]], far(r, x)))
    picks[r[0]] = pool[:3]
    for x in pool[:3]:
        seen[x[0]] += 1
assert set(seen.values()) == {3}, seen
changed = True
while changed:
    changed = False
    for a in order:
        for b in order:
            for i in range(3):
                for j in range(3):
                    A, B = picks[a[0]], picks[b[0]]
                    x, y = A[i], B[j]
                    if a is b or x is y or y is a or x is b or y in A or x in B or y[2] == a[2] or x[2] == b[2]:
                        continue
                    if far(a, y) + far(b, x) < far(a, x) + far(b, y) - 1:
                        A[i], B[j], changed = y, x, True
for r in order:
    picks[r[0]].sort(key=lambda x: far(r, x))
    assert len({x[0] for x in picks[r[0]]} - {r[0]} - QUIET) == 3

# ---- 5-2. 업체가 어디 있는지 보여 주는 3D 그림 ----
def drop(f):
    # 다른 프로그램이 붙잡고 있으면 그냥 둔다. 다음에 만들 때 지워진다
    try:
        f.unlink()
    except OSError:
        pass


# 핀이 있는 업체마다 페이지용과 미리보기용 두 장을 찍는다. 한 번 찍은 것은 지도나 위치가 바뀔 때까지 다시 쓴다
SPOTS = HERE / 'spots24'
stamp = ''.join(src(f) for f in ('sky24.js', 'app24.js', 'app24.css', 'map24.json', 'spots.cjs')) + ''.join(w for w, _ in D3.values()) + FONT
where = {r[0]: sha((stamp + Jm([*r[:3], geo['geo'][r[0]]])).encode())[:16] for r in data if r[0] in geo['geo']}
shots = {n: dict(page=k + '.webp', card=k + '-w.webp') for n, k in where.items()}
todo = [dict(name=n, **new) for n, v in shots.items() if (new := {a: f for a, f in v.items() if not (SPOTS / f).exists()})]
if todo:
    shutil.rmtree(SPOTS / 'site', ignore_errors=True)
    for p in ['map.html', *('d3/' + f for f in (*D3, 'sky24.js'))]:
        t = SPOTS / 'site' / p
        t.parent.mkdir(parents=True, exist_ok=True)
        t.write_bytes(out[p].encode() if isinstance(out[p], str) else out[p])
    (SPOTS / 'todo.json').write_text(Jm(todo), encoding='utf8')
    subprocess.run(['node', str(HERE / 'src24' / 'spots.cjs')], cwd=HERE, encoding='utf8', errors='replace')
    shutil.rmtree(SPOTS / 'site', ignore_errors=True)
shots = {n: {a: (SPOTS / f).read_bytes() for a, f in v.items()} for n, v in shots.items() if all((SPOTS / f).exists() for f in v.values())}
for n, v in shots.items():
    assert all(b[8:12] == b'WEBP' and 9000 < len(b) < 400000 for b in v.values()), n
    out[f's/{keys[n]}-{where[n][:6]}.webp'] = v['page']
for f in SPOTS.glob('*.webp'):
    if f.name[:16] not in where.values():
        drop(f)

# ---- 6. 카톡 미리보기 그림 ----
uri = lambda n: photos[n][0]
cards = [dict(key=keys[r[0]], kind='shop', title=r[0], sub=r[1], place=r[3], line=r[4], photo=[uri(r[0])], fit='cover' if fill(r[0]) else 'contain',
              near=(lambda s: f'{s[0]}에서 직선 {meter(s[1])}' if s else '')(station(r[0])), spot=where[r[0]] + '-w.webp' if r[0] in shots else '') for r in shown]
groups = []


def mixed(rows):
    # 업종을 골고루 섞고 날마다 시작을 바꿔, 미리보기에 늘 같은 업체만 나오지 않게 한다
    n = {c: [r for r in rows if r[2] == c] for c in {r[2] for r in rows}}
    rows = sorted(rows, key=lambda r: (n[r[2]].index(r) + .5) / len(n[r[2]]))
    k = datetime.strptime(DAY, '%Y.%m.%d').toordinal() % len(rows) if rows else 0
    return rows[k:] + rows[:k]


for g, slug in SLUG.items():
    rows = [r for r in data if g in (r[3], cat(r)) or g == group(r[3]) and g != '부천']
    vis = mixed([r for r in rows if r[0] not in QUIET])
    if not rows:
        continue
    q = f'cat={labels.index(g)}' if g in labels else f'dong={slug}'
    groups.append((g, slug, rows, vis, q))
    real = [r for r in vis if photos[r[0]][2] == '업체 사진'] or vis
    cards.append(dict(key=slug, kind='group', title=('부천 ' if g in gu else '') + g, sub=f'업체 {len(rows)}곳', place='', line=', '.join(r[0] for r in vis[:4]) + ('\u00a0등' if len(vis) > 4 else ''), photo=[uri(r[0]) for r in real[:4]], fit='cover', near=''))
work = HERE / 'cards24'
work.mkdir(exist_ok=True)
need = []
for c in cards:
    c['file'] = sha((Jm(c) + src('card.html') + FONT + ''.join(sha(out[p]) for p in c['photo'])).encode())[:16] + '.jpg'
    if not (work / c['file']).exists():
        need.append(c)
if need:
    for c in need:
        for p in c['photo']:
            t = work / 'photo' / Path(p).name
            t.parent.mkdir(exist_ok=True)
            t.write_bytes(out[p])
        if c.get('spot'):
            (work / 'photo' / c['spot']).write_bytes((SPOTS / c['spot']).read_bytes())
    (work / 'todo.json').write_text(Jm(dict(mark='mark.png', cards=need)), encoding='utf8')
    (work / 'mark.png').write_bytes(out['mark.png'])
    r = subprocess.run(['node', str(HERE / 'src24' / 'cards.cjs')], cwd=HERE, encoding='utf8', errors='replace')
    if r.returncode:
        raise SystemExit('[중단] 카톡 미리보기 그림을 만들지 못했습니다.')
for c in cards:
    b = (work / c['file']).read_bytes()
    assert b[:2] == b'\xff\xd8' and 8000 < len(b) < 400000, c
    c['og'] = f's/{c["key"]}-{c["file"][:6]}.jpg'
    out[c['og']] = b
og = {c['key']: c['og'] for c in cards}

# ---- 6-2. 가게에 붙일 QR 안내판과 휴대폰 앱 그림 ----
# 손님이 비추면 그 업체 페이지가 열린다. 주소 끝의 ?q 는 안내판으로 들어온 방문을 나중에 따로 셀 수 있게 남긴 표시다
QR, draws = HERE / 'qr24', ''.join(src(f) for f in ('poster.html', 'poster.cjs', 'qr.cjs')) + sha(out['mark.png']) + FONT
ICONS = {'icon192': (192, .92, 112), 'icon512': (512, .92, 112), 'iconfull': (512, .76, 0), 'icon180': (180, .92, 0)}
app = {k: f'{k}-{sha((draws + Jm(v)).encode())[:6]}.png' for k, v in ICONS.items()}
papers = {}
for r in data:
    n, quiet, st = r[0], r[0] in QUIET, station(r[0])
    pinned = n in geo['geo']
    j = dict(url=f'{SITE}s/{keys[n]}.html?q', name=n, kind=r[1], at=[(gu[r[3]] + ' ' if r[3] in gu else '') + r[3]] + ([f'{st[0]}에서 직선 {meter(st[1])}'] if st else []), quiet=quiet, map=n in shots,
             fit=n not in shots and not fill(n), can=['위치 보기', '길찾기'] if quiet else ['가게 위치 보내기', '길찾기', '근처 가게 찾기'] if pinned else ['업체 소개 보기', '링크 보내기', '부천 가게 찾기'])
    pic = shots[n]['page'] if n in shots else out[uri(n)]
    j['pic'] = sha(pic)[:16] + ('.webp' if n in shots else Path(uri(n)).suffix)
    j['file'] = sha((draws + Jm(j)).encode())[:16] + '.jpg'
    papers[n] = (j, pic)
posters, icons = [v for v in papers.values() if not (QR / v[0]['file']).exists()], [[f, *ICONS[k]] for k, f in app.items() if not (QR / f).exists()]
if posters or icons:
    (QR / 'use').mkdir(parents=True, exist_ok=True)
    (QR / 'use' / 'mark.png').write_bytes(out['mark.png'])
    for j, pic in posters:
        (QR / 'use' / j['pic']).write_bytes(pic)
    (QR / 'todo.json').write_text(Jm(dict(mark='mark.png', posters=[j for j, _ in posters], icons=icons)), encoding='utf8')
    if subprocess.run(['node', str(HERE / 'src24' / 'poster.cjs')], cwd=HERE, encoding='utf8', errors='replace').returncode:
        raise SystemExit('[중단] QR 안내판 그림을 만들지 못했습니다.')
    shutil.rmtree(QR / 'use', ignore_errors=True)
sheet = {}
for n, (j, _) in papers.items():
    b = (QR / j['file']).read_bytes()
    assert b[:2] == b'\xff\xd8' and 60000 < len(b) < 900000, n
    sheet[n] = f's/{keys[n]}-qr-{j["file"][:6]}.jpg'
    out[sheet[n]] = b
for k, f in app.items():
    out[f] = (QR / f).read_bytes()
for f in QR.glob('*.*'):
    if f.suffix in ('.jpg', '.png') and f.name not in {j['file'] for j, _ in papers.values()} | set(app.values()):
        drop(f)
# 컴퓨터에서 바로 꺼내 보낼 수 있게 업체 이름으로도 한 벌 둔다
hand, was = HERE / 'QR안내판', json.loads((QR / 'names.json').read_text(encoding='utf8')) if (QR / 'names.json').exists() else []
hand.mkdir(exist_ok=True)
mine = {re.sub(r'[\\/:*?"<>|]', ' ', n).strip() + '.jpg': out[p] for n, p in sheet.items()}
for f in set(was) - set(mine):
    drop(hand / f)
held = []
for f, b in mine.items():
    try:
        if not (hand / f).exists() or (hand / f).read_bytes() != b:
            (hand / f).write_bytes(b)
    except OSError:
        held.append(f)
if held:
    print('[확인] QR안내판 폴더에서 바꾸지 못한 그림: ' + ' / '.join(held[:6]) + '. 열어 둔 그림을 닫고 한 번 더 만들면 됩니다.')
(QR / 'names.json').write_text(Jm(sorted({*mine, *(f for f in was if (hand / f).exists())})), encoding='utf8')
# 휴대폰 홈 화면에 까는 앱 정보. 옛 화면이 남지 않게 저장해 두는 기능(서비스 워커)은 쓰지 않는다
out['app24.webmanifest'] = Jm({'id': '/map.html', 'name': '부천 사장님 지도', 'short_name': '부천 사장님 지도', 'description': '우리 동네 가게를 3D 지도로 찾아보세요', 'lang': 'ko', 'start_url': '/map.html', 'scope': '/', 'display': 'standalone', 'background_color': '#f6f5f1', 'theme_color': '#123d38',
                              'icons': [{'src': '/' + app[k], 'sizes': f'{ICONS[k][0]}x{ICONS[k][0]}', 'type': 'image/png', 'purpose': 'maskable' if k == 'iconfull' else 'any'} for k in ('icon192', 'icon512', 'iconfull')]})
phone = f'<meta name="theme-color" content="#123d38"><link rel="apple-touch-icon" href="/{app["icon180"]}">'
s = once(out['map.html'], '<link rel="icon" href="mark.png">', '<link rel="icon" href="mark.png"><link rel="manifest" href="/app24.webmanifest"><meta name="apple-mobile-web-app-title" content="부천 사장님 지도">' + phone)
out['map.html'] = once(s, '<a href=\\"/?m=member&amp;intro=1\\">회원 소개 작성</a>', '<a href=\\"/?m=member&amp;intro=1\\">회원 소개 작성</a><a href=\\"/qr.html\\">가게용 QR 안내판</a>')

# ---- 7. 업체별 페이지와 동네·업종 공유 주소 ----
PAGE = src('shop.css').strip()


def head(title, desc, path, image, robots='', url=True):
    return ('<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="referrer" content="no-referrer">'
            f'{robots}<title>{e(title)} | 부천 사장님 지도</title><meta name="description" content="{e(desc)}"><meta property="og:type" content="website"><meta property="og:site_name" content="부천 사장님 지도">'
            f'<meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(desc)}">' + (f'<meta property="og:url" content="{SITE}{path}">' if url else '') +
            f'<meta property="og:image" content="{SITE}{image}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image"><link rel="icon" href="/mark.png">' + phone)


for r in data:
    n, kind, c, d, line, url, site_name = r
    k, quiet, st = keys[n], n in QUIET, station(n)
    place = (gu[d] + ' ' if d in gu else '') + d
    far = f'{st[0]}에서 직선 {meter(st[1])}' if st else ''
    path = f's/{k}.html'
    desc = line + ('' if quiet else '. 위치와 길찾기를 확인하세요.' if n in geo['geo'] else '. 상담 링크를 확인하세요.')
    title = f'{n} · {area(d)}{kind}'
    ld = ''
    if not quiet:
        o = {'@context': 'https://schema.org', '@type': 'LocalBusiness', 'name': n, 'description': line, 'url': SITE + path, 'image': SITE + og[k], 'sameAs': [url]}
        if d in gu:
            o['address'] = {'@type': 'PostalAddress', 'addressCountry': 'KR', 'addressRegion': '경기도', 'addressLocality': '부천시 ' + gu[d], 'streetAddress': d}
        ld = '<script type="application/ld+json">' + Jm(o).replace('<', '\\u003c') + '</script>'
    # 지도에 핀이 없는 업체는 빈 동네나 다른 업체의 핀으로 보내지 않는다
    back = (f'/map.html?dong={SLUG[d]}&at={k}', '3D 지도에서 둘러보기') if n in geo['geo'] else (f'/map.html?at={k}', '모임 업체 지도 보기')
    go = (f'<a class="go" rel="noopener noreferrer" target="_blank" href="{ways[n]}">{"길찾기" if n in geo["geo"] else "네이버 지도"} ↗</a>' if n in ways else '')
    if n in naver and n in geo['geo']:
        go += f'<a class="nv" rel="noopener noreferrer" target="_blank" href="{naver[n]}">네이버 지도 ↗</a>'
    more = ''
    if not quiet:
        more = '<section><h2>부천 사업자 모임의 다른 업체</h2><div class="more">' + ''.join(
            f'<a href="/s/{keys[x[0]]}.html"><img loading="lazy" alt="" src="/{uri(x[0])}"' + ('' if fill(x[0]) else ' class="fit"') + f'><b>{e(x[0])}</b><small>{e(x[3])} · {e(x[1])}</small></a>' for x in picks[n]) + '</div></section>'
    pic = photos[n]
    note = ' · '.join(x for x in (notes.get(n), far) if x)
    fix = f'[부천 사장님 지도 수정 요청]\n업체: {title}\n지금 소개: {line}\n바꿀 내용:\n지도에서 내리려면 내림이라고 적어 주세요.'
    out[path] = (head(title, desc, path, COVER if quiet else og[k], '<meta name="robots" content="noindex">' if quiet else '') + f'{ld}<style>{PAGE}</style></head><body>'
                 '<header><a href="/map.html"><img alt="" src="/mark.png"><span>부천 <b>사장님 지도</b></span></a><a class="all" href="/map.html">전체 업체</a></header>'
                 f'<main><img class="photo{" whole" if n in ready and "whole" in PHOTO[n][3] else "" if fill(n) else " fit"}" alt="{e(pic[1])}" src="/{pic[0]}"><div class="info"><p class="tags"><b>{e(kind)}</b> {e(place)}</p><h1>{e(n)}</h1><p class="line">{e(line)}</p>'
                 + (f'<p class="item"><b>메뉴·서비스</b>{e(ITEM[n])}</p>' if n in ITEM else '')
                 + (f'<p class="note">{e(note)}</p>' if note else '') +
                 f'<div class="act"><a class="main" rel="noopener noreferrer" target="_blank" href="{e(url)}">{e(site_name)} ↗</a>{go}<button id="share" type="button">카톡에 공유하기</button></div></div>'
                 + ('' if n not in geo['geo'] else f'<figure><a href="{e(back[0])}"><img loading="lazy" width="1170" height="876" alt="{e(n)} 위치를 표시한 3D 지도{e(". " + far if far else "")}" src="/s/{k}-{where[n][:6]}.webp"></a><figcaption>© OpenStreetMap contributors, Overture Maps · 건물 높이는 일부 추정 · 업체 위치는 네이버 지도 등록 기준</figcaption></figure>' if n in shots
                    else f'<figure>{little_map(n)}<figcaption>도로·역 © OpenStreetMap contributors, Overture Maps · 업체 위치는 네이버 지도 등록 기준</figcaption></figure>') +
                 f'<a class="wide" href="{e(back[0])}">{back[1]}</a>{more}</main>'
                 f'<footer>목록 갱신 {DAY} · 방문 전 영업 여부와 예약 조건을 확인해 주세요.<br><a href="/#join">부천 사업자 모임 카톡방</a><a href="/qr.html?at={k}">가게용 QR 안내판</a><button id="fix" type="button" data-text="{e(fix)}">정보 수정 요청</button></footer><div id="toast" role="status"></div>'
                 f'<script>{src("copy.js").strip()}\n{src("shop.js").strip()}</script></body></html>')
for g, slug, rows, vis, q in groups:
    path = f's/{slug}.html'
    names = ', '.join(r[0] for r in vis[:5]) + (' 등' if len(vis) > 5 else '')
    out[path] = (head(f'{"부천 " if g in gu else ""}{g} 업체 {len(rows)}곳', f'{names}. 부천 사업자 모임 회원 업체를 지도에서 보세요.', path, og[slug])
                 + f'<noscript><meta http-equiv="refresh" content="0;url=/map.html?{q}"></noscript></head><body><p><a href="/map.html?{q}">{e(g)} 업체를 지도에서 보기</a></p><script>location.replace("/map.html?{q}")</script></body></html>')

plain = lambda title, text, robots='<meta name="robots" content="noindex">': (head(title, text, 'map.html', COVER, robots) + f'<style>{PAGE}</style></head><body><header><a href="/map.html"><img alt="" src="/mark.png"><span>부천 <b>사장님 지도</b></span></a></header>'
                                f'<main style="display:block"><div class="info"><h1>{e(title)}</h1><p class="line">{e(text)}</p></div><a class="wide" href="/map.html">부천 사장님 지도 보기</a></main></body></html>')
out['s/pick.html'] = head('골라 보낸 부천 업체 목록', '보내신 분이 고른 업체를 지도에서 보세요.', 's/pick.html', COVER, '<meta name="robots" content="noindex">', False) + '</head><body><p><a href="/map.html">부천 사장님 지도 보기</a></p><script>location.replace("/map.html"+location.search)</script></body></html>'
out['qr.html'] = (head('가게용 QR 안내판', '계산대나 출입문에 붙여 두면 손님이 휴대폰으로 가게 위치를 보고 친구에게 보낼 수 있어요.', 'qr.html', COVER, '<meta name="robots" content="noindex">') + f'<style>{PAGE}{src("qr.css").strip()}</style></head><body>'
                  '<header><a href="/map.html"><img alt="" src="/mark.png"><span>부천 <b>사장님 지도</b></span></a><a class="all" href="/map.html">전체 업체</a></header>' + src('qr.html').strip()
                  + f'<script>{src("copy.js").strip()}\n' + once(once(src('qr.js').strip(), '__LIST__', Jm([[keys[n], n, p] for n, p in sorted(sheet.items())]).replace('<', '\\u003c')), '__SITE__', J(SITE)) + '</script></body></html>')
out['404.html'] = plain('찾으시는 페이지가 없어요', '주소가 바뀌었거나 지금은 없는 페이지입니다. 지도에서 다시 찾아보세요.')
for k in set(sent) - set(keys.values()):
    out[f's/{k}.html'] = plain('지금은 이 지도에 없는 업체입니다', '부천 사업자 모임의 다른 업체를 지도에서 둘러보세요.')

# ---- 8. 검색에 알리는 목록 ----
out['robots.txt'] = 'User-agent: *\nAllow: /\nSitemap: ' + SITE + 'sitemap.xml\n'
out['sitemap.xml'] = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + ''.join(
    f'<url><loc>{SITE}{p}</loc><lastmod>{DAY.replace(".", "-")}</lastmod></url>' for p in ['map.html'] + [f's/{keys[r[0]]}.html' for r in shown]) + '</urlset>\n'

# ---- 8-2. 지도 파일이 아닌 것은 지금 공개된 것을 그대로 넘겨받는다 ----
made = set(out) - set(live) | {'map.html', 'version24.txt'}
ours = made | set(done.get('made', [])) | {'index.html'}
for p in set(out) - ours - set(cur['files']):
    del out[p]
theirs = {p: take(p) for p in set(cur['files']) - ours}
out.update(theirs)
n = sum(live.get(p) != cur['files'][p] for p in theirs)
if n:
    print(f'다른 작업이 공개한 파일 {n}개를 이어받음')

# ---- 9. 검사하고 public 바꾸기 ----
out = {p: b.encode() if isinstance(b, str) else b for p, b in out.items()}
for p, h in cur['files'].items():
    assert p in ours or sha(out[p]) == h, p
for p, b in out.items():
    if p.startswith('s/') and p.endswith('.html'):
        t = re.sub(r'<(style|script)[^>]*>.*?</\1>', '', b.decode(), flags=re.S)
        assert not re.search('[\u2013\u2014\u3161\U0001f300-\U0001faff]', t), p
        for a in re.findall(r'(?:href|src)="/([^"?#]*)', t):
            assert not a or a in out, (p, a)
build = sha(''.join(sorted(p + sha(b) for p, b in out.items())).encode())[:12]
out['version24.txt'] = (build + '\n').encode()
pub = HERE / time.strftime('public_%m%d_%H%M%S')
for p, b in out.items():
    t = pub / p
    t.parent.mkdir(parents=True, exist_ok=True)
    t.write_bytes(b)
KEYS.write_text(json.dumps({**sent, **{k: n for n, k in keys.items()}}, ensure_ascii=False, indent=1), encoding='utf8')
if subprocess.run(['node', str(HERE / 'src24' / 'check.cjs'), str(pub)]).returncode:
    raise SystemExit('[중단] 화면 검사에서 걸렸습니다. 올릴 파일은 바꾸지 않았습니다: ' + pub.name)
new = HERE / 'release.new'
new.write_text(Jm(dict(build=build, dir=pub.name, shops=len(data), project=DATA['project'], team=DATA['team'], base=dict(id=cur['id'], files=cur['files']), made=sorted(made), files={p: sha(b) for p, b in out.items()})), encoding='utf8')
os.replace(new, HERE / 'release.json')
for d in HERE.glob('public_????_??????'):
    if d != pub:
        shutil.rmtree(d, ignore_errors=True)
if gone := sorted(CLOSED & {n for k in ('geo', 'item', 'notes', 'photos') for n in DATA.get(k, {})} | CLOSED & {r[0] for r in DATA['new']} | CLOSED & set(sent.values())):
    print(f'지도에서 뺀 업체 {len(gone)}곳: ' + ' / '.join(gone))
if left := [n for n in sorted(CLOSED) if n in out['index.html'].decode()]:
    print('[확인] 모임 홈의 도구 목록에는 아직 남아 있는 업체: ' + ' / '.join(left))
if signs:
    print(f'사진이 없어 이름 간판을 보여 주는 업체 {len(signs)}곳: ' + ', '.join(signs))
if missed:
    print('[확인] 정해 둔 사진을 넣지 못한 업체: ' + ', '.join(missed))
print(f'QR 안내판 {len(sheet)}장: 사이트의 /qr.html 과 이 폴더의 QR안내판 폴더')
print(f'업체 {len(data)}곳, 위치 핀 {len(geo["geo"])}곳, 업체 페이지 {len(data)}개, 동네·업종 공유 주소 {len(groups)}개, 3D 위치 그림 {len(shots)}곳, 미리보기 그림 {len(cards)}장')
print(f'파일 {len(out)}개, {sum(map(len, out.values())) / 1e6:.1f}MB, 버전 {build}, 폴더 {pub.name}')
