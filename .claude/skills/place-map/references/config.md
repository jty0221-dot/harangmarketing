# config 형식

## promo

```json
{
 "title": "가나동 상점가 지도",
 "search": "페이지 설명 두세 문장 (600자 미만)",
 "lead": "핀을 누르면 가게 소개와 혜택이 보입니다.",
 "perkLabel": "상점가 방문 혜택",
 "groups": [["eat", "먹거리"], ["life", "생활"]],
 "offTitle": "핀 없이 소개하는 업체",
 "offNote": "출장 · 온라인으로 만나는 곳입니다.",
 "places": [
  {"id": "a1", "name": "예시식당", "cat": "한식", "group": "eat", "icon": "food",
   "line": "소개 한 줄", "perk": "음료 서비스", "place": "네이버 플레이스 번호",
   "lon": 126.7660, "lat": 37.5035, "area": "중동", "addr": "주소", "note": "덧붙일 말"},
  {"id": "a2", "name": "예시출장", "cat": "누수", "group": "life", "icon": "fix", "line": "소개 한 줄", "url": "https://..."}
 ]
}
```

- 꼭 있어야 하는 값: `id name cat group icon line`. 나머지는 없으면 화면에서 빠진다.
- `place` 가 있으면 버튼이 네이버 플레이스로, 없으면 `url` 로 간다.
- `icon`: food cafe hair beauty office gym play flower school wear fix

## market

```json
{
 "title": "부천 상권 분석 지도", "search": "...", "lead": "...",
 "note": "언제, 어디 기준, 표본이라는 단서",
 "sets": [
  {"key": "cafe", "label": "카페", "query": "부천 카페", "total": 4320,
   "find": "가장 중요한 발견 한두 문장", "use": ["제안할 것 1", "제안할 것 2"], "care": "법적 주의 (없으면 빈 값)"}
 ]
}
```

`places.json` 은 한 줄에 한 곳씩 적은 배열이다.

```json
{"k":"cafe","id":"플레이스 번호","n":"이름","r":1,"v":1785,"b":349,"bk":1,"d":"중동","lon":126.7695,"lat":37.5015}
```

`k` 업종 키, `r` 순위, `v` 방문자 리뷰, `b` 블로그·카페 리뷰, `bk` 네이버 예약(1/0), `d` 동.
중앙값, 비율, 동네 분포, 반경 집계는 화면에서 계산한다. `find` 와 `use` 에 숫자를 적을 때는 화면 숫자와 맞춘다.

## city (컬러판)

promo 의 항목에 아래를 더한다.

| 항목 | 내용 |
|---|---|
| `start` | 처음 보여 줄 상자 `[서, 남, 동, 북]`. 건물이 빽빽한 중심가로 잡는다 |
| `landmarks` | `{id, name, kind, lon, lat, tier, fact?}`. `kind` 는 civic shop play med edu park move high. `tier` 1 은 늘 보이고 2, 3 은 가까이 가면 보인다 |
| `cta` | `{lead, ask, kakao, check, note}`. `ask` 는 문의 글 첫 줄, `kakao` 는 채널 채팅 주소, `check` 는 무료 진단 주소 |

`places` 의 `group` 은 eat play beauty life 를 쓴다. 핀 색이 여기에 묶여 있다.
좌표는 `building.geojson` 에서 이름으로 찾는다. 이름 있는 건물이 부천만 4,938동이다.

## 홈페이지에 올릴 때 (`--site`)

- `desc` : 검색 설명과 공유 카드 문구. 80자 이내, 꼭 있어야 한다
- `brand` : 제목 뒤에 붙는 상호 (선택)
- 업체의 `card: false` : 업체별 공유 카드를 만들지 않는다 (컬러판, 선택). 담배처럼 광고가 제한되는 업종에 쓴다
- `links` : 목록 끝에 붙는 링크 `[[이름, 주소], ...]` (컬러판, 선택). 방문 집계를 켜면 개인정보처리방침을 넣는다
