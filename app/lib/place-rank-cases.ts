import raw from "../../content/place-rank-cases.json";

/**
 * 네이버 플레이스 순위 계측 사례 — 홈페이지 표시용 정본
 *
 * 원본은 E:\하랑\순위모니터\성과대장.tsv 이고,
 * scripts/place-rank/build_cases.py 가 가림 처리까지 끝낸 뒤 content 파일을 쓴다.
 * 대장이 바뀌면 그 스크립트를 다시 돌린다. 손으로 숫자를 고치지 않는다.
 *
 *   python scripts/place-rank/build_cases.py --write
 *
 * 규칙 (헌장 C-36 · C-41 · C-42 · C-50)
 * 1) storeLabel · keywordLabel 을 화면에서 다시 만들지 않는다. 이미 가림이 끝난 값이다.
 *    상호를 유추해 넣거나 새 이름을 붙이지 않는다.
 * 2) 상호와 지역명을 적지 않는다. 업종과 행정단위까지만 공개한다 (2026-09-04 (금) 대표 지시).
 *    00시 · 00동 의 00 을 화면에서 실제 지명으로 되살리지 않는다.
 * 3) 쓸 수 있는 문장은 `67위에서 3위 (21일)` 하나뿐이다.
 *    보장 · 확약 · 며칠 만에 몇 위 같은 말을 붙이지 않고, 평균 몇 계단 같은 집계값도 만들지 않는다.
 * 4) medical 이 true 인 카드는 진우 검수를 통과하기 전까지 화면에 오르지 않는다.
 *    생성기가 pendingReview 로 빼내므로 cases 에는 애초에 오지 않는다.
 * 5) 카드마다 그 순위를 잰 날짜(asOf)를 적는다. 그 뒤 순위가 내려간 건은 내려가기 전에 게시한
 *    순위와 그 계측일을 그대로 둔다 (2026-11-12 (목) 대표 지시 '떨어진건 그냥 이전 좋은 순위로 냅두고').
 *    kept 가 true 인 카드가 그것이다. 지금 순위처럼 읽히지 않게 날짜를 늘 붙인다.
 *    (2026-09-04 대표 지시 '현재 순위만' 은 이 지시로 바뀌었다)
 * 6) 올라간 건과 지키고 있는 건을 함께 싣는다 (2026-09-05 (토) 대표 지시).
 *    시작보다 떨어진 건만 뺀다. trend 가 유지인 카드에 올랐다고 적지 않는다 — 3위에서 3위는 지킨 것이다.
 * 7) 카드 순서의 기본은 그 키워드의 실제 월 검색수다 (2026-11-12 (목) 대표 지시 '검색량이 얼마인지 측정해서').
 *    화면에는 조회한 값 그대로(volumeLabel · 월 87,800회) 적는다 (2026-11-23 (월) 대표 지시 '검색량 그대로 표기하고').
 *    11/12 부터 11/23 까지는 내림한 값(월 8만 회 이상)만 적었다.
 *    키워드 표기는 00맛집 꼴이고 행정단위도 적지 않는다 (같은 대표 지시).
 *
 * 한 카드가 한 작품이다. 같은 매장이 키워드 셋을 올렸으면 카드도 셋이고,
 * 표기가 겹쳐도 묶지 않는다 — 대표 지시가 겹치는 게 있다면 그래도 추가해 별도의 작품이니깐 이다.
 *
 * app/lib/rank-records.ts 와는 다른 데이터다. 그쪽은 키워드 단위 스냅샷 집계고
 * 여기는 성과대장에 등재된 개별 상승 기록이다.
 * 다만 일수의 정의는 이제 같다 — 둘 다 계측을 시작한 날부터 표시 순위가 확인된 날까지다.
 */

export interface PlaceRankKeyword {
  /** 가림 처리가 끝난 키워드 표기. `00시 맛집` */
  detail: string;
  /** 계측 시작 순위 */
  from: number;
  /**
   * 시작 순위 대신 적는 표기. `미노출` · 있으면 화면은 from 숫자 대신 이것을 적는다.
   * content/place-rank-from-override.tsv 에 카드 ID 로 적어 두면 생성기가 붙인다 (2026-11-23 대표 지시).
   */
  fromLabel?: string;
  /** 최신 스냅샷의 현재 순위 */
  to: number;
  /** 계측 시작일부터 그 순위가 확인된 날까지의 일수 */
  days: number;
  /** 성과대장 등급 */
  grade: string;
  /** 성과대장 원장 ID */
  ids: string[];
}

export interface PlaceRankCase {
  /** 화면에 그대로 나가는 업종 표기. `00청소업체` */
  label: string;
  industry: string;
  /** 이 카드의 키워드. 한 카드에 하나다 */
  keywords: PlaceRankKeyword[];
  /** 대표 기록 — 카드가 하나의 키워드라 keywords[0] 과 같다 */
  best: { from: number; to: number; days: number };
  /** 1~5위 안에 있는가 */
  page1: boolean;
  /** 이 순위를 확인한 스냅샷 날짜 */
  asOf: string;
  /** 성과대장 ID. 앵커와 key 로 쓴다 */
  code: string;
  /** 상승 · 유지 — 떨어진 건은 애초에 오지 않는다 */
  trend: "상승" | "유지";
  /** 이 키워드의 월 검색수. 정렬용 */
  volume: number;
  /** 화면에 적는 검색량 문구. `월 87,800회` · 없으면 빈 문자열 */
  volumeLabel: string;
  /** 내려가기 전에 게시한 순위를 그대로 둔 카드인가 */
  kept: boolean;
  /** 가림 처리된 키워드 종류. `맛집` `청소업체` — 지역명이 빠진 형태다 */
  keywordType: string;
}

interface RawCase {
  id: string;
  industry: string;
  storeLabel: string;
  keywordLabel: string;
  from: number;
  fromLabel?: string;
  to: number;
  days: number;
  startDate: string;
  asOf: string;
  page1: boolean;
  grade: string;
  trend: "상승" | "유지";
  volume: number;
  volumeLabel?: string;
  kept?: boolean;
  keywordType: string;
  /** 첫 화면 둘째 판에 적는 순위와 잰 날 (2026-12-21 측정값으로 묶어 둔다). 게시 순위(to)와 다를 수 있다 (2026-12-23 · TR-0509) */
  recent?: number;
  recentAsOf?: string;
}

interface PlaceRankFile {
  generated: string;
  source: string;
  note: string;
  volumeAsOf: string;
  monitoring: {
    stores: number;
    keywords: number;
    page1Keywords: number;
    page1Stores: number;
    asOf: string;
  };
  cases: RawCase[];
  pendingReview: { id: string; why: string }[];
}

const FILE = raw as unknown as PlaceRankFile;

/** 계측값을 뽑은 날짜 */
export const PLACE_RANK_GENERATED = FILE.generated;

/** 가장 최근 순위 계측일 */
export const PLACE_RANK_AS_OF = FILE.monitoring.asOf;

/**
 * 화면에 싣는 순위 상한 — 여기보다 아래에 있는 키워드는 카드로 만들지 않는다.
 *
 * 왜 데이터가 아니라 화면에서 거르나 (2026-09-07 (월) 대표 지시)
 *   「순위가 5위권 밖은 굳이 안 보여줘도 될 것 같음. 이후 순위가 돌아오면 보일 수 있게」
 *   대장(content/place-rank-cases.json)에는 스물여섯 건이 그대로 남는다.
 *   여기서만 걸러 두면 다음 계측에서 순위가 돌아오는 날 카드가 저절로 다시 올라온다.
 *   대장에서 지우면 돌아와도 되살릴 근거가 사라진다.
 */
const SHOW_WITHIN = 5;

const toCase = (c: RawCase): PlaceRankCase => {
  const kw: PlaceRankKeyword = {
    detail: c.keywordLabel,
    from: c.from,
    ...(c.fromLabel ? { fromLabel: c.fromLabel } : {}),
    to: c.to,
    days: c.days,
    grade: c.grade,
    ids: [c.id],
  };
  return {
    label: c.storeLabel,
    industry: c.industry,
    keywords: [kw],
    best: { from: c.from, to: c.to, days: c.days },
    page1: c.page1,
    asOf: c.asOf,
    code: c.id,
    trend: c.trend,
    volume: c.volume,
    volumeLabel: c.volumeLabel ?? "",
    kept: c.kept ?? false,
    keywordType: c.keywordType,
  };
};

/** 화면에 올릴 수 있는 사례. 한 카드가 한 작품이다 */
export const PLACE_RANK_CASES: PlaceRankCase[] = (FILE.cases ?? []).map(toCase)
  // 카드마다 계측일을 적으므로 최근 계측일이 아닌 카드도 올린다 (2026-11-12 (목) 대표 지시 · 규칙 5).
  .filter((c) => c.best.to <= SHOW_WITHIN);

/** 검색수를 잰 날 */
export const PLACE_RANK_VOLUME_AS_OF = FILE.volumeAsOf;

/**
 * 지금 순위를 재고 있는 규모 (매장 · 키워드 · 그 가운데 1~5위). 생성기가 대장에서 센다.
 * 화면에 실은 카드 장수가 아니라 계측 대상 전체다. 카드 장수는 아래 지시대로 세지 않는다.
 */
export const PLACE_RANK_MONITORING = FILE.monitoring;

/*
 * 화면에 실은 카드가 몇 장인지 세는 값은 두지 않는다 (2026-09-07 (월) 대표 지시).
 *   「이런 멘트 자체를 넣지마 고객이 보았을 때 이것밖에 안하는 매장처럼 보이잖아」
 *
 * 여기 실리는 카드는 그날 1~5위 안에 있던 키워드를 골라 담은 발췌다. 그 장수를 옆에
 * 적어 두면 보는 사람이 그것을 회사가 맡은 전부로 읽는다. 맡아 온 매장 수와 업종 수는
 * app/lib/track-record.ts 에 따로 있고, 규모를 말해야 하는 자리에는 그 값을 쓴다.
 *
 * PLACE_RANK_RISEN · PLACE_RANK_HELD · PLACE_RANK_TOTALS 를 이 지시로 지웠다. 다시
 * 만들면 지운 이유가 같이 지워진다. 카드 한 장의 상승 · 유지 표시는 c.trend 에서 오므로
 * 이 삭제와 상관없이 그대로 남는다 (2026-09-07 (월) 대표 지시 「유지하는 것도 올려놔」).
 */

/** 시작 순위 글자. 덮어쓰기 표기(미노출)가 있으면 그것, 없으면 `190위` */
export function fromText(k: { from: number; fromLabel?: string }): string {
  return k.fromLabel ?? `${k.from}위`;
}

/** 계단 수 — 시작 순위에서 현재 순위까지 몇 칸 올라왔나 */
export const caseGap = (c: PlaceRankCase) => c.best.from - c.best.to;

/**
 * 계단 수가 가장 큰 사례.
 * 「최대」는 손으로 적지 않는다. 대장이 바뀌면 이 값도 같이 바뀐다.
 */
export const PLACE_RANK_BIGGEST_GAIN = PLACE_RANK_CASES.reduce<PlaceRankCase | undefined>(
  (a, b) => (a === undefined || caseGap(b) > caseGap(a) ? b : a),
  undefined,
);

/**
 * 업종 대표 사례 — 그 업종에서 계단 수가 가장 큰 것.
 * 없는 업종이면 undefined 다. 없는 업종에 남의 기록을 붙이지 않는다 (C-42).
 */
export function bestCase(industry: string): PlaceRankCase | undefined {
  return byIndustry(industry).reduce<PlaceRankCase | undefined>(
    (a, b) => (a === undefined || caseGap(b) > caseGap(a) ? b : a),
    undefined,
  );
}

/**
 * 정답 블록에 들어가는 한 줄 — 계단 수 상위 여섯 건.
 * 화면에 손으로 적어 두면 대장에서 빠진 기록이 그대로 남는다. 매번 다시 뽑는다.
 */
export const PLACE_RANK_TOP_LINES = [...PLACE_RANK_CASES]
  .filter((c) => c.trend === "상승")
  .sort((a, b) => caseGap(b) - caseGap(a))
  .slice(0, 6)
  .map((c) => `${c.keywords[0].detail} ${fromText(c.keywords[0])}에서 ${c.keywords[0].to}위(${c.keywords[0].days}일 계측)`)
  .join(", ");

/** 업종 목록 — 필터 칩에 쓴다 */
export const PLACE_RANK_INDUSTRIES: string[] = Array.from(
  new Set(PLACE_RANK_CASES.map((c) => c.industry))
);

/**
 * `67위에서 3위` · 자리를 지킨 기록은 `3위 유지`.
 * from 과 to 가 같으면 올랐다고 적지 않는다 (2026-09-05 (토) 대표 지시).
 */
export const fmtMove = (k: { from: number; to: number; fromLabel?: string }) =>
  k.from === k.to ? `${k.to}위 유지` : `${fromText(k)}에서 ${k.to}위`;

/** `67위에서 3위 (21일)` — 밖으로 나갈 수 있는 유일한 형태 */
export const fmtMoveDays = (k: { from: number; to: number; days: number; fromLabel?: string }) =>
  `${fmtMove(k)} (${k.days}일)`;

/**
 * `67위 → 3위` — 좁은 자리에서 쓰는 짧은 형태 (헌장 C-36 예시 표기).
 * 자리를 지킨 기록은 `3위 유지`.
 */
export const fmtArrow = (k: { from: number; to: number; fromLabel?: string }) =>
  k.from === k.to ? `${k.to}위 유지` : `${fromText(k)} → ${k.to}위`;

/** 업종으로 고른다. 없으면 빈 배열 — 없는 업종에 남의 기록을 붙이지 않는다 */
export function byIndustry(...industries: string[]): PlaceRankCase[] {
  return PLACE_RANK_CASES.filter((c) => industries.includes(c.industry));
}

/**
 * 검색수가 큰 키워드부터 고른다. 정렬일 뿐이고 평균 같은 집계값을 만들지 않는다.
 * 같은 검색수면 계단 수가 큰 쪽, 그다음은 현재 순위가 높은 쪽이다.
 *
 * skip 은 자리마다 다른 카드를 싣기 위한 것이다 (홈 0 · 사례 4 · 플레이스 8).
 * 대장 ID 를 페이지에 박아 두면 그 ID 가 대장에서 빠질 때 조용히 빈 배열이 되고,
 * 카드 컴포넌트가 빈 배열에서 null 을 돌려주므로 섹션 하나가 통째로 사라진다.
 * 타입 오류도 런타임 오류도 없이 사라져서 ID 로 고르는 방식을 걷었다.
 */
export function byVolume(limit?: number, skip = 0): PlaceRankCase[] {
  const sorted = [...PLACE_RANK_CASES].sort(
    (a, b) => b.volume - a.volume || caseGap(b) - caseGap(a) || a.best.to - b.best.to,
  );
  if (typeof limit !== "number") return sorted.slice(skip);
  const start = sorted.length > skip ? skip : 0;
  return sorted.slice(start, start + limit);
}

/**
 * 홈 첫 화면 순위 모션에 돌릴 기록을 고른다. 값은 손대지 않는다.
 *
 * 2026-12-23 (수) 대표 지시 「최고 상승한 키워드들 위치로 날짜빼고 그대로 상승했다라는걸 보여주라」
 * 「아시바 안전발판 이런건 좀 빼주고 검색량이 그래도 1000이넘는 키워드들 위주로 … 앞에 지명만 빼서」.
 * 월 검색수 1,000 이상이고 5위 안까지 오른 기록에서 업종마다 가장 많이 오른 한 건을 뽑아, 많이 오른 limit 건을 담는다.
 * 내려가기 전 게시 순위를 그대로 둔 카드(kept)도 쓴다. 화면 순서는 byVolume 그대로다.
 * 그 뒤에 둘째 판 기록(HERO_KEPT)을 붙인다 (같은 날 대표 「아니 둘다 넣어」 · 둘째 판은 5위 안까지 오른 기록). 두 묶음은 겹치지 않는다.
 * 병 · 의원으로 읽힐 글자가 업종 · 키워드 · 표기 어디에든 있으면 뺀다 (의료광고 문구는 따로 검수받는다).
 */
const HERO_RANK_EXCLUDE = /병원|의원|클리닉|치과|한의|피부|성형|약국|외과|내과|안과|이비인후|산부인|비뇨|재활(?!용)|소아|정신|신경|가정의학|한방|요양|가설재/;
const HERO_MIN_VOLUME = 1000;
/**
 * 첫 화면 둘째 판 「5위 안까지 오른 기록」 에 싣는 기록. 성과대장 ID 로 적고 실제 검색어는 적지 않는다.
 * 첫 화면 영상(rank_film.py 의 KEPT)과 같아야 한다.
 */
const HERO_KEPT = ["W-0035", "W-0025", "W-0026", "W-0055", "W-0050", "W-0049", "W-0056", "W-0069"];
/** 첫 화면에서 업종 이름 대신 적는 표기. 지역명을 뺀 검색어 종류다 (맛집 · 카페) */
export const heroLabel = (c: PlaceRankCase) => c.keywordType || c.industry;
/** 첫 화면 카드 줄에 적는 가린 매장 이름. 이름 속 업종 말도 같은 표기로 바꾼다 (00횟집 → 00맛집) */
export const heroStore = (c: PlaceRankCase) => c.label.replace(c.industry, heroLabel(c));
/** 첫 화면 기록이 가리키는 곳. 순위 사례 쪽에 같은 숫자의 카드가 있을 때만 그 카드로 가고, 아니면 목록으로 간다 */
export const heroLink = (c: PlaceRankCase) =>
  PLACE_RANK_CASES.some((x) => x.code === c.code && x.best.to === c.best.to)
    ? `/cases/place-rank#case-${c.code.toLowerCase()}`
    : `/cases/place-rank`;

const hasRecent = (c: RawCase): c is RawCase & { recent: number; recentAsOf: string } =>
  typeof c.recent === "number" && typeof c.recentAsOf === "string";

/**
 * 둘째 판 기록. 숫자는 게시 순위(to)가 아니라 자료 파일의 recent 다 (2026-12-21 측정값으로 묶어 둔다). 순서는 그 순위, 그다음 검색량이다.
 * 그 뒤 오르내린 것은 따지지 않는다 (2026-12-23 대표 결정 · 민수 세션). 그래서 화면에 최근 · 지금 · 유지라고 적지 않는다.
 * 자료 파일을 새 측정으로 바꾸면 이 판이 달라진다. 그때는 영상(rank_film.py)과 같이 다시 본다.
 * recent 가 없거나 5위 밖이거나 시작보다 오르지 않은 기록은 싣지 않는다.
 * 영상은 그런 기록이 하나라도 있으면 만들어지지 않는다(rank_film.py 의 load_kept). 자료가 바뀌면 영상도 다시 만든다.
 */
function heroKeptCases(): PlaceRankCase[] {
  return (FILE.cases ?? [])
    .filter(hasRecent)
    .filter((c) => HERO_KEPT.includes(c.id) && c.recent <= SHOW_WITHIN && c.volume >= HERO_MIN_VOLUME)
    .filter((c) => c.from > c.recent || c.fromLabel === "미노출")
    .filter((c) => !HERO_RANK_EXCLUDE.test(c.industry + c.keywordLabel + c.storeLabel))
    .map((c) =>
      toCase({
        ...c,
        to: c.recent,
        asOf: c.recentAsOf,
        days: Math.round((Date.parse(c.recentAsOf) - Date.parse(c.startDate)) / 86400000),
        page1: true,
        kept: false,
      }),
    )
    .sort((a, b) => a.best.to - b.best.to || b.volume - a.volume);
}

export function heroRankCases(limit = 8): PlaceRankCase[] {
  const best = new Map<string, PlaceRankCase>();
  for (const c of PLACE_RANK_CASES) {
    const k = c.keywords[0];
    if (!k || HERO_KEPT.includes(c.code) || c.trend !== "상승" || k.to > 5 || c.volume < HERO_MIN_VOLUME) continue;
    if (!(k.from > k.to || k.fromLabel === "미노출")) continue;
    if (HERO_RANK_EXCLUDE.test(c.industry + k.detail + c.label)) continue;
    const b = best.get(c.industry);
    if (!b || caseGap(c) > caseGap(b)) best.set(c.industry, c);
  }
  const top = [...best.values()].sort((a, b) => caseGap(b) - caseGap(a)).slice(0, limit);
  return [...byVolume().filter((c) => top.includes(c)), ...heroKeptCases()];
}

/**
 * 시작 순위가 낮았던 순서로 고른다. 정렬일 뿐이고 평균 같은 집계값을 만들지 않는다.
 *
 * 기본 정렬은 이제 byVolume 이다 (2026-09-05 (토) 대표 지시 — 많이 찾는 키워드를 앞에).
 * byDepth 는 계단 수를 앞세우고 싶은 자리에만 남겨 둔다.
 */
export function byDepth(limit?: number, skip = 0): PlaceRankCase[] {
  const sorted = [...PLACE_RANK_CASES].sort((a, b) => b.best.from - a.best.from);
  if (typeof limit !== "number") return sorted.slice(skip);
  // 대장이 줄어 skip 이 목록보다 커져도 자리가 비지 않게 앞에서 다시 채운다
  const start = sorted.length > skip ? skip : 0;
  return sorted.slice(start, start + limit);
}

/**
 * 언제 잰 값인지 — 화면에 적는 시각을 한 곳에서만 만든다.
 *
 * 순위 계측 예약작업(place-rank-watch)은 매일 10:00 과 14:00 두 번 돈다.
 * 화면에 싣는 것은 오후 회차다 — 오전 값은 그날 순위가 아직 덜 움직인 값이다.
 * 2026-09-17 (목) 대표 지시 : 업체는 매일 현시각 오후2~3시를 기준으로 만들고.
 * 하루 한 번 이라고만 적던 자리를 전부 이 문장으로 바꾼다. 재는 시각을 적어야 잰 값으로 읽힌다.
 * 2026-09-25 (금) 결재 : 09/21 · 09/22 스냅샷이 비어 있어 「매일」은 뺐다. 시각만 적는다.
 */
export const PLACE_RANK_MEASURE_TIME = `네이버 순위가 바뀌는 자정 이후`;

/** 화면 · JSON-LD · llms.txt 가 같은 문장을 쓰도록 한 곳에서 만든다 */
export const PLACE_RANK_NOTE =
  `순위 측정 기록을 기준으로 한 네이버 플레이스 실측값입니다. ` +
  `${PLACE_RANK_MEASURE_TIME}에 재서 그날 값으로 남기고, 재지 못한 날은 빈칸으로 둡니다. ` +
  `카드마다 그 순위를 잰 날짜를 적었고(가장 최근 계측 ${PLACE_RANK_AS_OF}), 그 뒤 순위가 내려간 건은 내려가기 전 계측 순위와 날짜를 그대로 둡니다. ` +
  `검색량은 그 키워드의 네이버 월 검색수를 ${FILE.volumeAsOf}에 잰 값을 내림해 적었고, ` +
  `괄호 안 일수는 계측을 시작한 날부터 그 순위가 확인된 날까지의 기간입니다. ` +
  `업종 · 지역 경쟁 강도에 따라 결과는 달라집니다. 몇 위까지 올려 드린다는 말을 하지 않습니다.`;

/**
 * 1페이지가 무엇인지 설명하는 문장.
 *
 * 예전에는 여기에 「계측 키워드 몇 개 가운데 몇 개」라는 총계가 붙어 있었다.
 * 2026-09-07 (월) 대표 지시로 총계를 걷고, 1페이지가 어디까지인지만 남긴다.
 * 실제 순위는 바로 아래 카드가 키워드마다 한 장씩 말한다.
 */
export const PLACE_RANK_PAGE1_NOTE =
  `네이버 플레이스 1페이지는 광고 지면 3개와 순위 1~5위로 구성됩니다. ` +
  `아래 카드는 계측에서 그 1~5위 안에 든 키워드를 한 장에 하나씩 옮긴 것이고, 카드마다 잰 날짜를 적었습니다.`;

export const PLACE_RANK_LABEL_NOTE =
  `상호와 지역명은 적지 않고 업종과 행정단위까지만 적었습니다. ` +
  `방문객과 매출은 계측 대상이 아니어서 수치로 적지 않습니다.`;

/**
 * 화면에 올리지 않는 것 — 카드 목록의 제외 기준.
 *
 * /cases 가 「계측 방법과 제외 기준 보기」 라는 문구로 이 페이지를 걸어 두고 있는데
 * 계측 방법(PlaceRankMonitoring)만 있고 제외 기준은 화면에 없었다. 링크가 약속한 쪽을 채운다.
 * (2026-09-17 (목) · 매스티지 뉴스레터 기준 홈페이지 점검에서 나온 공백)
 *
 * 다섯 줄 전부 이 파일과 생성기가 이미 그렇게 돌고 있는 것을 옮긴 것이다. 새로 한 약속이 아니다.
 *   1) 5위 밖 — SHOW_WITHIN 필터 (대장에서 지우지 않고 화면에서만 거른다)
 *   2) 상호 · 지역명 — 규칙 1 · 2 · PLACE_RANK_LABEL_NOTE
 *   3) 최신 스냅샷 — 규칙 5 · PLACE_RANK_NOTE
 *   4) 방문객 · 매출 — PLACE_RANK_LABEL_NOTE 후단
 *   5) 몇 위까지 — 헌장 C-36
 *
 * 2026-09-17 (목) 대표 지시로 두 줄을 화면에서 걷었다 — 떨어진 건과 병 · 의원이다.
 *   문장만 걷었고 동작은 그대로다. 규칙 6 의 trend 필터도 규칙 4 의 pendingReview 도 생성기에서 계속 돈다.
 *   고객이 굳이 알 필요 없는 우리 쪽 사정이라 안 적는 것이지, 안 거르는 것이 아니다.
 * 이 문장을 고칠 때는 위 동작도 같이 고친다. 한쪽만 고치면 적힌 것과 도는 것이 갈린다.
 */
export const PLACE_RANK_EXCLUSIONS_NOTE =
  `이 페이지의 카드는 계측 기록 전부가 아닙니다. 아래 기준에 걸리는 건은 화면에 올리지 않습니다.`;

export const PLACE_RANK_EXCLUSIONS: { title: string; body: string }[] = [
  {
    title: `${SHOW_WITHIN}위 밖은 화면에서 거릅니다`,
    body:
      `네이버 플레이스 1페이지는 순위 1~${SHOW_WITHIN}위입니다. ${SHOW_WITHIN}위 밖으로 내려간 키워드는 카드에서 빠집니다. ` +
      `기록 자체를 지우는 것이 아니라 화면에서만 거르기 때문에, 다음 계측에서 순위가 돌아오면 그 카드가 다시 올라옵니다.`,
  },
  {
    title: `상호와 지역명은 적지 않습니다`,
    body:
      `업종과 행정단위까지만 적습니다. 상호는 서면으로 공개에 동의하신 곳만 따로 적습니다.`,
  },
  {
    title: `카드마다 잰 날짜를 적습니다`,
    body:
      `카드의 순위는 그 아래 적힌 날짜에 잰 값입니다. 그 뒤 순위가 내려간 키워드는 내려가기 전에 잰 순위와 날짜를 그대로 둡니다. ` +
      `가장 최근 계측은 ${PLACE_RANK_AS_OF} 입니다.`,
  },
  {
    title: `방문객과 매출은 적지 않습니다`,
    body:
      `저희가 재는 것은 순위입니다. 방문객 수 · 예약 건수 · 매출은 계측 대상이 아니어서 수치로 적지 않습니다. ` +
      `재지 않은 숫자를 적으면 그 숫자가 약속이 됩니다.`,
  },
  {
    title: `몇 위까지 올려 드린다는 말을 하지 않습니다`,
    body:
      `이 페이지에 있는 것은 전부 이미 잰 값입니다. 앞으로 몇 위가 된다는 말은 적지 않습니다. ` +
      `업종과 지역 경쟁 강도에 따라 결과는 달라집니다.`,
  },
];
