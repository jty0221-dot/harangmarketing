# 카페 배포 레퍼런스 자동 수집

`/services/cafe-distribution/reference` 의 업종별 캡처를 늘리는 파이프라인이다.
수집 대상은 윌메이드 카페 배포 게시판이며, 게재 허락을 받고 쓴다.

## 왜 두 단계인가

키워드는 캡처 이미지 안 네이버 검색창에 **그려진 글자**라 코드로 읽을 수 없다.
그래서 네트워크·자르기·중복제거·용량최적화·데이터반영은 전부 자동이고,
**키워드 판독 한 단계만** 사람(또는 Claude)이 한다.

판독을 쉽게 하려고 검색창 띠만 모은 대조표를 자동으로 만들어준다.
한 장에 22줄씩 들어가므로 100장짜리 배치도 대조표 5장이면 다 읽는다.

## 사용법

```bash
# 1) 새 게시글에서 캡처를 긁어온다
npm run refs:collect          # 새 글만 (ledger 기준)
npm run refs:collect -- --full  # 전체 다시 훑기

# 2) work/sheets/sheet_NN.png 를 보고
#    work/pending/keywords.json 의 null 을 모두 채운다. 하나라도 남으면 3) 이 멈춘다
#    버릴 조각은 "" 로 적는다. 검색창이 안 보이는 조각, 그리고 검색어 자체가 업체나
#    시설 이름인 조각이다 (검색창은 가리지 않아 이름이 그대로 보인다)

# 3) 사이트에 반영한다
npm run refs:apply -- --dry-run   # 어디로 갈지 미리보기
npm run refs:apply                # 실제 반영

# 4) 빌드 확인 → 캡처까지 커밋 → 커밋 후 재검증
npm run build
git add public/cafe-ref-m app/lib/cafe-distribution.ts scripts/cafe-ref/classify.py
git commit
npm run refs:verify   # 0 이 나와야 배포해도 된다
```

### 중간에 끊겨도 캡처가 빠지지 않는다

본 글 기록(`ledger.json`)은 `apply.py` 가 끝까지 되어야 적힌다. 수집만 하고 끊기면 다음 `collect.py` 는
새 글을 가져오지 않고 남은 묶음부터 하라고 알린다. 그림을 하나라도 못 받은 글도 본 글로 치지 않는다.
2026-12-25 이전에는 수집이 끝나는 순간 적었고, 판독 전에 끊긴 회차의 캡처 348장이 그렇게 빠졌다.
다 넣은 묶음은 가리지 않은 원본째 `work/batch_날짜` 로 옮겨진다.

### push 를 하면 자동으로 검사한다

`npm install` 을 한 번 돌리면 `core.hooksPath` 가 `scripts/hooks` 로 붙는다
(`scripts/install-hooks.js` · `npm run hooks:install` 로 따로 돌려도 된다).
그 뒤로는 `git push` 할 때마다 `scripts/hooks/pre-push` 가 위 검증을 돌리고,
커밋 안 된 캡처가 있으면 push 자체를 막는다.

훅을 repo 안에 두는 이유는 `.git/hooks` 가 clone 을 따라오지 않기 때문이다.
급하면 `git push --no-verify` 로 건너뛸 수 있지만, 건너뛴 만큼 화면이 깨진다.

### 4단계에서 `public/cafe-ref-m` 를 빼먹지 말 것

`apply.py` 는 **캡처(`public/cafe-ref-m/*.png`)** 와 **데이터(`cafe-distribution.ts`)**
두 곳을 같이 고친다. 둘 중 데이터만 커밋되면 로컬에는 파일이 남아 있어서
`npm run build` 도 통과하고 눈으로 봐도 멀쩡하다. **배포 화면에서만 빈 칸이 된다.**

2026-08-22 배치가 정확히 이렇게 새서 캡처 277장이 사흘 동안 깨진 채로 나가 있었다.
그래서 `refs:verify` 는 '파일이 있나' 가 아니라 **'커밋됐나'** 를 묻는다.

```bash
npm run refs:verify
```

커밋이 빠졌으면 접두어별 범위와 붙여넣을 `git add` 명령을 찍고 **종료코드 1** 로 끝난다.

## 인플루언서 배포(올인원 게시판) 레퍼런스

같은 두 단계를 `--board allinone` 으로 돌린다. 기본값은 `cafe` 라 위 명령은 그대로다.
작업 폴더(`work/allinone/`) · 캡처(`public/influencer-ref-m/inf-NNN.png`) ·
데이터(`app/lib/influencer-ref.json`)가 카페와 따로 있다.

```bash
# 1) 「인플루언서」 카테고리의 새 글에서 긁어온다 (글마다 6장씩 고르게)
npm run refs:inf:collect -- --max-posts 14 --per-post 6

# 2) work/allinone/pending 의 조각을 직접 보고 keywords.json 을 채운다 (아래 기준에 걸리면 "" 로 둔다)

# 3) 반영 · 검증
npm run refs:inf:apply -- --dry-run
npm run refs:inf:apply
git add public/influencer-ref-m app/lib/influencer-ref.json
git commit
npm run refs:inf:verify   # 0 이 나와야 한다
```

카페와 다른 점

- 썸네일 속 초록색이 N 뱃지로 잡혀서 뱃지를 왼쪽 80px 안에서만 찾고, 한 행을 400px 로 막는다.
- 키워드마다 날짜가 붙는다. 글 제목의 「11월17일」 에서 읽고 화면에 「11/17 캡처」 로 나온다.
- 업종 탭은 카페와 같은 `classify.py` 를 쓴다.
- **대조표(sheets)만 보지 말고 조각 전체를 본다.** 아래에 걸리면 빈 칸으로 둬서 버린다 (카페 쪽 숨김 선례와 같은 기준).
  전화번호 · 주소 · 링크가 보이는 조각 / 발톱 교정 · 의약품 같은 의료 인접 글 / 얼굴이 식별되는 사진 /
  N 뱃지 없이 확대된 캡처 · 잘린 조각 · 다음 캡처가 꼬리로 붙은 조각 / 한 조각에 키워드가 여러 개인 목록형 글
- 이미 올린 캡처를 내릴 때는 파일을 지우지 않고 `app/lib/influencer-distribution.ts` 의 `INFLUENCER_HIDDEN` 에 적는다.
- `pre-push` 훅은 아직 카페 · 상세페이지 두 곳만 본다. 인플루언서 캡처는 커밋 뒤 `refs:inf:verify` 를 직접 돌린다.

## 자동으로 처리되는 것

- **중복 제거** — 전에 읽은 캡처와 검색창 글자 그림이 똑같으면 버린다. 게시판은 지난 캡처를 그대로
  다시 붙이므로 이걸로 충분하다. 화면 전체를 비교하면 검색어만 다른 캡처를 같은 것으로 본다
  (2026-12-25 실측: 서로 다른 2,297장이 498장으로 줄었다).
- **이름 가리기** — `mask.py` 가 검색창 · 탭 · 제목 속 검색어만 남기고 카페 이름 · 글쓴이 · 본문 · 사진을
  전부 덮는다. 제목이 잘렸거나 글자가 남은 캡처(스무 장에 한 장꼴)는 넣지 않고 이름을 알린다.
  다시 가져와도 또 실패하므로 읽은 것으로 적고, 원본과 검색어는 `work/batch_날짜` 에 남긴다.
  윈도우 기본 한국어 글자 인식과 `opencv-python` 을 쓴다.
- **업종 분류** — 게시판 카테고리가 아니라 키워드 문자열로 판정한다.
  게시글 한 건에 여러 업종이 섞여 올라오기 때문이다
  (뷰티 게시글 안에 점집·썬팅·세탁방 키워드가 함께 있었다).
  규칙은 `classify.py` 에 있고, 위에서부터 먼저 맞는 것을 채택한다.
- **같은 키워드 중복 제거** — 이미 그 업종에 있는 키워드면 캡처째 버린다.
- **용량 최적화** — 팔레트 192색. 장당 80KB → 30KB, 육안 차이 없음.
- **검증** — 키워드 개수와 캡처 파일이 1:1 로 맞는지 확인하고,
  안 맞으면 실패로 끝낸다.

`REF_TOTAL` 이 파생값이라 상세페이지·레퍼런스·서비스목록 본문과
JSON-LD(`numberOfItems`), `llms.txt` 는 손댈 필요 없이 따라온다.

## 분류 규칙 손보기

새 업종 키워드가 엉뚱한 탭으로 가면 `classify.py` 를 고친다.

- `RULES` 는 **순서가 곧 우선순위**다. 장례식장이 병의원으로 가야 하니
  `clinic` 이 맨 위에 있고, `용산강아지카페` 가 맛집으로 새지 않도록
  `pet` 이 `restaurant` 보다 위에 있다.
- 토큰으로 못 가르는 개별 키워드는 `OVERRIDE` 에 완전일치로 박는다
  (`청주중문`=시공 / `중문 갈치조림`=제주 지명 같은 경우).

## 파일

| 파일 | 역할 |
|---|---|
| `common.py` | 게시판 크롤링, 행 자르기, 검색어 글자 지문, `cafe-distribution.ts` 읽기/쓰기 |
| `collect.py` | 1단계 — 수집 + 중복제거 + 대조표 생성 |
| `classify.py` | 키워드 → 업종 판정 규칙 |
| `mask.py` · `ocr.ps1` | 이름 가리기 (`apply.py` 가 부른다) |
| `apply.py` | 2단계 — 분류 + 이름 가리기 + 이미지 저장 + 데이터 반영 + 검증 |
| `test_pipeline.py` | 자체 점검. 게시판에 접속하지 않는다. 수집 · 반영 · 가리기 코드를 고치면 돌린다 |
| `work/` | 작업 산출물. git 에 올리지 않는다 |
| `work/ledger.json` | 이미 읽은 게시글과 캡처 기록. 다른 폴더에서 돌리려면 이 파일도 옮긴다 |

## 주의

`cafe-distribution.ts` 를 고칠 때 `keywords` 배열의 위치는
**파일 기준 절대 오프셋**이어야 한다. 블록 본문 기준으로 잡으면
엉뚱한 곳에 키워드가 끼어들고, 타입 검사는 통과하는데 화면에는
안 나오는 상태가 된다. `common.read_categories()` 가 이미 보정해서 돌려준다.
