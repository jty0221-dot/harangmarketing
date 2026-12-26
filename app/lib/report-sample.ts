import type { Report } from "./reports";

/** 화면 확인용 가상 보고서. 개발 서버의 /r/sample 에서만 열리고 업체와 숫자는 모두 가상이다. */
const RANKS: Record<string, (number | null)[]> = {
  "○○동 카페": [18, 18, 17, 17, 15, 14, 14, 12, 12, 11, 9, 9, 8, 8, 7, 7, 6, 5, 5, 5, 4, 4, 3, 3, 3, 3, 3, 3],
  "○○동 디저트": [24, 25, 23, 23, 22, 20, 20, 19, 17, 17, null, null, 14, 13, 13, 11, 11, 10, 10, 9, 8, 8, 8, 7, 7, 7, 7, 7],
};

export const SAMPLE_REPORT: Report = {
  code: "sample",
  clientId: null,
  clientName: "○○카페 A",
  title: "2026년 12월 진행 보고 (가상 시안)",
  period: "2026-11-28 ~ 2026-12-25",
  summary: "대표 키워드 두 개가 네 주 동안 꾸준히 올라 마지막 주까지 순위를 지켰습니다.",
  metrics: [
    { label: "○○동 카페 순위", before: "18위", after: "3위" },
    { label: "○○동 디저트 순위", before: "24위", after: "7위" },
  ],
  charts: {
    ranks: Object.entries(RANKS).map(([label, ranks]) => ({
      label,
      points: ranks.map((rank, i) => ({ date: new Date(Date.UTC(2026, 10, 28 + i)).toISOString().slice(0, 10), rank })),
    })),
    channels: [
      { name: "플레이스", visits: 1240, leads: 46, contracts: 15 },
      { name: "블로그", visits: 520, leads: 14, contracts: 4 },
      { name: "광고", visits: 310, leads: 12, contracts: 3 },
    ],
    note: "가상 업체의 가상 숫자입니다. 실제 보고서에서 상담과 계약 수는 대표님이 알려 주신 값만 넣습니다.",
  },
  body: "<h2>진행사항</h2><ul><li>플레이스 상세설명과 대표 키워드 정리</li><li>블로그 글 8건 발행</li></ul><h2>남은 작업</h2><ul><li>겨울 메뉴 사진 교체</li></ul>",
  requests: "이번 달 단체 예약 상담 건수와 실제 예약 건수를 알려 주세요.",
  status: "published",
  viewCount: 0,
  createdAt: "2026-12-26T01:00:00Z",
  updatedAt: "2026-12-26T01:00:00Z",
  publishedAt: "2026-12-26T01:00:00Z",
  lastViewedAt: null,
};
