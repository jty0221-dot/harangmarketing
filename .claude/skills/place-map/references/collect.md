# 네이버 플레이스 자료 모으기

Firecrawl 의 알렉산드리아(Alexandria) 자료실을 쓴다. 도구는 `alexandria_library_read`, provider 는 `naver-com`. **호출 1건에 5크레딧**, 한 번에 20건까지 묶는다.

| 하려는 일 | capability | options |
|---|---|---|
| 업종 상위 업체 | `places/place_search` | `{"query":"부천 카페","x":"126.7660","y":"37.5035","display":50,"start":1}` 과 `start:51` |
| 업체 한 곳 위치 찾기 | `places/place_search` | `{"query":"부천 또올", ..., "display":3}` |
| 번호를 아는 업체 | `places/place_detail` | `{"place_id":"1463314293"}` |

- 업종 하나 상위 100곳은 2건, 10크레딧. 8개 업종이면 80크레딧이다.
- `x`, `y` 는 검색 중심이다. 시청이나 역 좌표로 정하고, 다음 달 비교할 때도 같은 값을 쓴다.
- 결과가 커서 작업공간에 보관되면 provider `firecrawl`, capability `bash` 로 필요한 값만 `jq` 로 뽑는다. 보관 시간이 5분쯤이라 바로 뽑는다.
  ```
  jq -c '.data.alexandria[].data | .query as $q | .places[] | {q:$q, id:.place_id, n:.name, v:.visitor_review_count, b:.blog_cafe_review_count, bk:.has_booking, d:(.common_address|split(" ")|last), lon:.x, lat:.y}' response.json
  ```
- 순위 `r` 은 응답에 나온 순서다 (`start` 부터 센다).

## 확인할 것

- 이름 검색은 비슷한 다른 업체를 돌려주기도 한다. 이름, 업종, 동네를 다 대조한다.
- 0건이면 띄어쓰기나 짧은 이름으로 한 번만 더 찾고, 그래도 없으면 핀 없이 둔다.
- 지점이 여럿이면 지점마다 핀을 따로 만든다.
- 리뷰 수가 `null` 이면 0 으로 센다.
- 업종명과 상호가 똑같은 곳이 많으면(부천 입주청소는 100곳 중 65곳) 오류가 아니라 실제 등록명일 수 있다. 두 곳쯤 `place_detail` 로 확인한다.
