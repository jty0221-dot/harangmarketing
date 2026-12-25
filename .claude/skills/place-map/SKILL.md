---
name: place-map
description: 동네를 건물까지 입체(3D)로 세운 웹 지도에 업체를 핀으로 띄운다. 협력업체·상점가·고객사 홍보 지도(promo)와 네이버 플레이스 상위 100곳을 찍어 비교하는 상권 분석 지도(market), 건물을 용도별 색으로 칠하고 주요 건물 이름표·야경·내 가게 올려 보기를 넣은 컬러판(city) 세 종류다. "지도로 만들어줘", "3D 지도", "상권 지도", "업체 지도", "경쟁사 지도", "부천 지도처럼 우리 동네도", "컬러 지도", "주요 건물 지도", "플레이스 지도", "출장 지역 지도"라고 하거나, 업체 위치·리뷰·순위를 지도에서 보여 주면 좋은 제안서·영업 자료·홍보물을 만들 때 쓴다.
---

# 동네 업체 지도

지도 타일이나 지도 API 키 없이 공개 지도 자료를 직접 그린다. 그래서 아티팩트에서도 열리고, 파일 하나로 묶어 보낼 수도 있다.

건물은 외곽선을 높이만큼 세워 3D 로 그린다(`assets/map3d.js`, three.js). 3D 를 못 여는 기기나 three.js 를 못 받는 곳에서는 저절로 평면 지도(`assets/map.js`)로 열린다.

## 먼저 정할 것

| | 홍보 지도 `promo` | 상권 분석 지도 `market` |
|---|---|---|
| 보는 사람 | 손님, 모임 회원 | 대표, 상담 중인 사장님 |
| 내용 | 우리 업체 핀, 소개, 혜택, 가까운 업체, 둘러보기 | 업종별 상위 100곳, 반경 경쟁, 순위 구간별 리뷰 |
| 공개 | 업체 동의를 받고 공개 | **내부용.** 경쟁사 실명과 수치가 들어 있다 |

컬러판 `city` 는 홍보 지도에 주요 건물 이름표, 용도별 건물 색, 낮·밤, 내 가게 올려 보기(가게 자리를 눌러 핀을 세우고 카카오톡으로 문의)를 더한 것이다. 첫 화면은 업체다. 업체마다 업종 색 간판과 빛기둥이 서고 다른 건물은 색을 조금 눌러 준다. 주요 건물은 길잡이로 작게 남는다. 핀이 없는 출장·온라인 업체도 둘러보기에서 부천 전체를 배경으로 소개한다. 주소 뒤에 `#업체id` 를 붙이면 그 업체가 바로 열린다(아티팩트 말고 사이트에 올렸을 때). 처음 보는 사장님에게 보여 주는 고객 모집용이다.

홍보용과 분석용을 한 페이지에 섞지 않는다. 페이지를 연 사람은 화면에 안 보이는 자료까지 다 읽을 수 있다.

업종별로 무엇을 팔 수 있는지는 `references/industries.md` 를 본다.

## 만드는 순서

작업 폴더는 저장소 밖에 둔다. **수집한 업체 자료와 회원 혜택은 커밋하지 않는다.**

1. **바탕지도** (지역마다 한 번)
   ```bash
   pip install pyarrow shapely admdongkor
   python3 scripts/fetch_basemap.py 2026-12-16.0 126.735,37.450,126.850,37.560 부천시 ./geo
   python3 scripts/build_base.py ./geo ./base.json
   python3 scripts/build_buildings.py ./geo ./base.json ./buildings.json
   ```
   좌표 상자는 시 경계보다 사방 2km 쯤 넉넉히 잡는다. 도로 20,380개(6MB)가 200KB, 부천 건물 16,595채가 700KB 로 줄어드는 것이 정상이다. `buildings.json` 은 `base.json` 과 같은 폴더에 둔다. 없으면 평면 지도로 만들어진다.
2. **업체 자료** : `references/collect.md` 대로 네이버 플레이스에서 가져온다.
3. **config.json** : 형식은 `references/config.md`. 소개 문구와 혜택은 업체가 확정한 것만 그대로 쓴다.
4. **합치기**
   ```bash
   python3 scripts/build_site.py promo  base.json promo.json  ./site-promo --inline
   python3 scripts/build_site.py city   base.json city.json   ./site-city --inline
   python3 scripts/build_site.py market base.json market.json ./site-market places.json --inline
   ```
   `--inline` 은 `single.html` 한 파일도 만든다. 메일로 보낼 때 쓴다.
   홈페이지에 올릴 때는 `--site https://www.harangmarketing.com/<이름>` 을 붙여 `public/<이름>/` 에 만들고, `next.config.ts` 의 `rewrites` 와 `app/sitemap.ts` 에 주소를 더한다. 방문과 업체별 클릭을 세려면 `--ga <G-측정ID>` 도 붙인다(측정 ID 는 `app/layout.tsx`). 업체 클릭은 `select_content` 이벤트로 가고 `content_type` 은 `map_view`(소개 열기), `map_visit`(네이버 플레이스나 업체 페이지로 이동), `content_id` 는 업체 이름이다. 공유 카드 `og.jpg`(1200x630)는 화면을 캡처해 넣는다. 업체별 공유 카드는 `node scripts/make_cards.js public/<이름>` 으로 `s/<업체id>.jpg` 를 만들고 `build_site.py` 를 한 번 더 돌리면 `s/<업체id>.html` 까지 생긴다. `next.config.ts` 의 `rewrites` 에 `/<이름>/<업체id>` 도 더한다. 업체 소개를 고치면 그 업체 카드도 다시 만든다. 저장소가 공개라 업체 자료도 공개된다. 대표 확인을 받은 자료만 올린다.
5. **확인** : 폴더를 로컬 서버로 띄워 1280px, 375px, 밝은 화면, 어두운 화면을 캡처해 본다. 핀을 하나 누르고, 검색하고, 둘러보기를 켜 본다. 끌기, 오른쪽 버튼 회전, 평면/입체 단추도 눌러 본다. 화면 없는 크롬은 `--use-angle=swiftshader --enable-unsafe-swiftshader` 로 띄우고, three.js 주소가 막힌 곳에서는 `npm pack three@0.170.0` 으로 받은 `three.module.min.js` 를 대신 물려 준다.
6. **게시** : `index.html map.js map3d.js style.css base.json buildings.json config.json`(market 은 `places.json` 도)을 아티팩트로 올린다. `single.html` 은 올리지 않는다.

## 운영 중인 업체 지도 고치기 (`bucheon-bbc/`)

부천 사장님 지도(`bucheon-bbc.vercel.app/map.html`)를 다시 만드는 코드다. 열면 도심의 건물이 서고 업종 그림이 든 색 간판이 붙는 3D 지도이고, 3D 를 못 쓰는 기기에서는 동네별 평면 지도로 나온다. 길찾기, 내 주변 가까운 순, 역 이름 검색, 업체별·동네별 공유 페이지와 카톡 미리보기 그림을 더한다.

- **업체 이름, 메뉴, 좌표는 작업 폴더의 `data24.json` 에만 둔다.** 이 폴더에는 코드만 둔다. 적는 법은 `build.py` 맨 위에 있다.
- 작업 폴더에는 이 폴더의 파일과 `data24.json`, `live_files.json`(고치기 전 운영 파일 목록), `node_modules/playwright-core` 가 있어야 한다.
- 순서: `python -X utf8 build.py` → `node test.cjs` → `node deploy.cjs --check` → 대표 확인 → `node deploy.cjs`.
- 업체를 더할 때는 `new`, `geo`, `total` 을, 내릴 때는 `closed`, `total` 을 고친다. 처음 나오는 동네는 이름표가 빈자리에 저절로 생긴다.
- 그 사이 다른 작업이 공개됐으면 `deploy.cjs` 가 그 내용을 이어받아 다시 만든다. 지도 화면까지 바뀌었으면 멈춘다. 이때 억지로 올리지 않는다.
- **공개 주소에서 받은 파일이 새 파일과 같을 때만 공개됐다고 보고한다.** 배포 명령이 끝난 것과 공개된 것은 다르다.
- 3D 화면은 `src24/sky24.js` 한 파일이다. 간판, 동네 이름표, 시점, 밤낮, 간판 자리 잡기가 모두 여기 있고, 업체 목록과 단추는 `app24.js` 가 맡는다. 땅과 건물 자료, three.js 는 `build.py` 의 `D3` 표에 적은 주소에서 해시를 맞춰 받는다.
- 처음 시점은 가게가 가장 많이 모인 곳을 스스로 고른다(`front`). 업체를 더해도 시점을 따로 고칠 필요가 없다.
- 지도 링크를 카톡에 보낼 때 뜨는 큰 그림은 `src24/cover.jpg` 다. 업체 이름 없이 업종 그림만 보인다. 도심 모습이 크게 바뀌면 `node src24/cover.cjs <public_ 폴더>` 로 다시 만들고 눈으로 확인한다.
- 지도 오른쪽 아래 `© OpenStreetMap, Overture Maps`(`own24`)는 자료 사용 조건이라 지우지 않는다.
- `deploy.cjs` 는 명령마다 제한 시간이 있다. 답이 없으면 여기서 띄운 것만 끄고 어디서 멈췄는지 적는다. 기록은 `지도올리기_결과.txt` 에 남는다.
- 고치는 자리가 이 사이트의 화면에 맞춰져 있어 다른 지역에 그대로 쓸 수는 없다. 3D 화면(`sky24.js`), 카톡 공유(`copy.js`), 미리보기 그림(`cards.cjs`, `card.html`), 업체 페이지(`shop.css`, `shop.js`)는 가져다 쓸 수 있다.

## 지킬 것

- **좌표를 지어내지 않는다.** 이름과 동네가 둘 다 맞을 때만 핀을 찍는다. 못 찾은 곳과 출장·온라인 업체는 `lon`, `lat` 을 비우면 핀 없는 목록으로 간다.
- 분석 문장은 숫자를 계산한 뒤에 쓴다. 상위 100곳 표본이고 상관관계라는 단서(`note`)를 지우지 않는다.
- 화면 문구에 긴 대시와 별표를 쓰지 않는다. `build_site.py` 가 config 를 검사해 멈춘다.
- 병원은 의료법 제56조를 확인한 뒤에만 홍보 지도에 넣는다. 담배는 넣지 않는다.
- 오른쪽 아래 `© OpenStreetMap, Overture Maps` 표기는 도로 자료의 사용 조건이다. 지우지 않는다.
- 건물 높이는 자료에 있는 값, 층수×3.1m, 쓰임새·넓이 추정 순으로 쓴다. 부천은 79%가 추정이다. 화면에 저절로 붙는 `건물 높이 N%는 추정` 표기를 지우지 않고, 높이를 사실처럼 말하지 않는다.
- 컬러판의 건물 색은 건물 자료 → 건물 이름 → 땅의 쓰임새 순으로 정한 용도다. 부천은 53%가 자료 없음(모래색)이다. 나무는 녹지에 심은 장식이다. 화면의 두 문장을 지우지 않는다.
- 주요 건물은 지금도 그 이름으로 운영하는지 네이버 플레이스로 확인하고 넣는다. 층수와 높이는 자료에 있는 것만 `fact` 에 적는다.
- 화면이 버벅이면 `map3d.js` 의 `pace`, `detail` 을 본다. 화면 밖 1km 칸은 그리지 않고, 멀리서는 작은 집과 나무 일부를 뺀다. 느린 기기는 움직이는 동안만 해상도, 나무, 창문을 단계별로 줄이고 멈추면 다시 선명하게 그린다. 홍보 영상은 성능이 좋은 PC 에서 녹화한다.
- 네이버 자료를 외부에 공개로 다시 싣기 전에는 약관을 확인한다. 상담용으로 화면을 보여 주는 선에서 쓴다.
- 색을 바꿀 때는 `assets/style.css` 의 `--pri`, `--prit`, `--navy` 만 고친다.
