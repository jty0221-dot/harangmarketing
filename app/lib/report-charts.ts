/**
 * 진행 보고서 그림 자료 : 날짜별 순위 · 유입에서 계약까지
 *
 * DB(reports.charts) · 관리자 API · 보고서 화면이 같은 규칙으로 읽는다. 브라우저에서도 쓰므로 DB 코드를 넣지 않는다.
 * 상담 · 계약 수는 사장님이 알려 주신 값만 넣는다. 추정값을 만들어 채우지 않는다.
 */

export interface RankSeries {
  label: string;
  /** rank 가 null 이면 그날은 재지 못했거나 순위 밖이다. 선을 잇지 않는다 */
  points: { date: string; rank: number | null }[];
}

export interface FlowChannel {
  name: string;
  visits: number;
  leads: number;
  contracts: number;
}

export interface ReportCharts {
  ranks: RankSeries[];
  channels: FlowChannel[];
  note: string;
}

export const MAX_RANKS = 3;
export const MAX_CHANNELS = 4;

const obj = (v: unknown) => (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
const list = (v: unknown) => (Array.isArray(v) ? v : []);
const text = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const isDate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v) && new Date(`${v}T00:00:00Z`).toJSON()?.slice(0, 10) === v;
const isCount = (v: unknown): v is number => typeof v === "number" && Number.isSafeInteger(v) && v >= 0;

/** 맞으면 정리한 값, 비어 있으면 null, 틀리면 무엇이 틀렸는지 문장으로 돌려준다 */
export function parseCharts(input: unknown): ReportCharts | null | string {
  if (input == null) return null;
  if (typeof input !== "object" || Array.isArray(input)) return "그래프 자료 형식이 올바르지 않습니다";
  const raw = obj(input);

  const ranks: RankSeries[] = [];
  for (const item of list(raw.ranks)) {
    const label = text(obj(item).label);
    if (!label) return "순위 그래프에 키워드 이름이 없습니다";
    const byDate = new Map<string, number | null>();
    for (const p of list(obj(item).points)) {
      const date = text(obj(p).date);
      const rank = obj(p).rank ?? null;
      if (!isDate(date)) return `${label} 순위의 날짜는 2026-12-26 형식이어야 합니다`;
      if (rank !== null && !(isCount(rank) && rank >= 1)) return `${label} ${date} 순위는 1 이상의 숫자여야 합니다`;
      if (byDate.has(date)) return `${label} 순위에 ${date} 이 두 번 있습니다`;
      byDate.set(date, rank);
    }
    const points = [...byDate].map(([date, rank]) => ({ date, rank })).sort((a, b) => a.date.localeCompare(b.date));
    if (points.filter((p) => p.rank !== null).length < 2) return `${label} 순위는 잰 날이 이틀 이상 있어야 합니다`;
    ranks.push({ label, points });
  }
  if (ranks.length > MAX_RANKS) return `순위 그래프는 키워드 ${MAX_RANKS}개까지 넣을 수 있습니다`;

  const channels: FlowChannel[] = [];
  for (const item of list(raw.channels)) {
    const { visits, leads, contracts } = obj(item);
    const name = text(obj(item).name);
    if (!name) return "유입 경로 이름이 없습니다";
    if (!isCount(visits) || !isCount(leads) || !isCount(contracts)) return `${name} 의 유입 · 상담 · 계약은 0 이상의 숫자여야 합니다`;
    channels.push({ name, visits, leads, contracts });
  }
  if (channels.length > MAX_CHANNELS) return `유입 경로는 ${MAX_CHANNELS}개까지 넣을 수 있습니다. 나머지는 그 밖으로 합쳐 주세요`;
  if (channels.length > 0 && !channels.some((c) => c.visits > 0)) return "유입 수가 모두 0 입니다";

  if (ranks.length === 0 && channels.length === 0) return null;
  return { ranks, channels, note: text(raw.note) };
}
