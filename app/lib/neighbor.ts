/**
 * 하랑 이웃 매니저 · 내려받기 페이지 데이터 (/neighbor)
 *
 * 버전은 여기 박지 않는다. 프로그램 공개 저장소의 최신 배포에 붙은 version.json 을 읽는다
 * (/kakao-sender 와 같은 방식). 새 버전을 공개하면 이 페이지는 몇 분 안에 따라 바뀐다.
 */
import type { FaqItem } from "./seo";

const REPO = "https://github.com/jty0221-dot/harang-neighbor/releases";
const VERSION_RE = /^\d{1,3}(\.\d{1,3}){1,3}$/;

export const NB = { name: "하랑 이웃 매니저", trialCount: 30 } as const;

export type NeighborRelease = { version: string | null; date: string | null; size: string | null; downloadUrl: string };

export async function getNeighborRelease(): Promise<NeighborRelease> {
  // 정보를 못 읽어도 사람은 받을 수 있게 배포 목록으로 보낸다
  const fallback: NeighborRelease = { version: null, date: null, size: null, downloadUrl: `${REPO}/latest` };
  try {
    const res = await fetch(`${REPO}/latest/download/version.json`, {
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return fallback;
    const d = (await res.json()) as Record<string, unknown>;
    const version = typeof d.version === "string" ? d.version.trim() : "";
    if (!VERSION_RE.test(version)) return fallback;
    const text = (v: unknown, re: RegExp) => (typeof v === "string" && re.test(v) ? v : null);
    return {
      version,
      date: text(d.date, /^\d{4}-\d{2}-\d{2}( \([월화수목금토일]\))?$/),
      size: text(d["크기"], /^\d+(\.\d+)?MB$/),
      downloadUrl: `${REPO}/download/v${version}/HarangNeighbor-${version}.zip`,
    };
  } catch {
    return fallback;
  }
}

export const NB_SHOTS = [
  { src: "/neighbor/send.png", title: "서로이웃 신청", caption: "오늘 보낼 수 있는 건수와 속도를 보고 시작합니다" },
  { src: "/neighbor/collect.png", title: "대상 모으기", caption: "키워드로 신청할 블로그를 찾아 담습니다" },
  { src: "/neighbor/accounts.png", title: "업체 관리", caption: "업체마다 계정과 키워드, 신청 글을 따로 둡니다" },
  { src: "/neighbor/clean.png", title: "이웃 정리", caption: "답 없는 신청을 확인하고 골라서 취소합니다" },
] as const;

export const NB_STEPS = [
  { step: "내려받아 압축 풀기", detail: "받은 압축 파일을 원하는 폴더에 풀어 주세요." },
  { step: "실행하기", detail: "압축을 푼 폴더에서 하랑 이웃 매니저를 실행하세요." },
  { step: "업체 등록하기", detail: "네이버 계정과 키워드, 신청 글을 넣고 저장합니다." },
  { step: "대상 모으고 신청하기", detail: "목록을 확인하고 신청 시작을 누르세요. 로그인하면 신청이 시작됩니다." },
] as const;

export const NB_CAUTIONS = [
  "하루 신청은 업체별 100건을 넘지 않게 막아 두었습니다. 받는 분께 폐가 되지 않게 꼭 필요한 만큼만 보내 주세요.",
  "자동으로 움직이는 프로그램이라 네이버 운영정책에 따라 추가 확인이나 이용 제한이 생길 수 있습니다. 제한이 생기지 않는다고 약속드리지 않습니다.",
  "추가 확인 화면이 뜨면 프로그램은 멈추고 기다립니다. 대신 풀어 주지 않으니 창에서 직접 확인해 주세요.",
  "네이버와 제휴한 프로그램이 아닙니다. 하랑마케팅이 따로 만들었습니다.",
] as const;

export const NB_FAQ: FaqItem[] = [
  { q: "서이추가 무슨 뜻인가요?", a: "서이추는 ‘서로이웃 추가’를 줄인 말입니다. 한쪽에서 신청하고 상대방이 수락하면 서로이웃이 됩니다. 신청 건수와 실제로 늘어난 이웃 수는 다를 수 있습니다." },
  { q: "블로그 서이추 작업은 어디까지 자동화되나요?", a: "키워드로 블로그를 모으고, 선택한 대상에게 신청을 보내고, 결과를 이력에 기록합니다. 이미 이웃이거나 신청을 받지 않는 곳은 건너뜁니다. 로그인과 추가 인증은 직접 해 주세요." },
  { q: "블로그 이웃 삭제와 서로이웃 신청 취소는 어떻게 다른가요?", a: "신청 취소는 상대가 수락하지 않은 요청을 거두는 일입니다. 이웃 삭제는 이미 추가한 이웃을 목록에서 지우는 일입니다. 일반 이웃에는 처음부터 한쪽만 추가한 경우도 있으니 삭제 전에 명단을 확인하세요." },
  { q: "오래된 신청은 어떻게 정리하나요?", a: "이웃 정리에서 로그인하면 기본 15일 이상 지난 보낸신청을 보여 줍니다. 날짜와 명단을 확인하고 취소하세요. 일반 이웃도 따로 조회할 수 있습니다." },
  { q: "100건이 10분 안에 끝나나요?", a: "10분과 30분은 목표 시간입니다. 네이버 응답과 추가 인증에 따라 달라집니다. 이미 이웃이거나 신청을 받지 않는 곳은 건너뜁니다." },
  { q: "휴대폰이나 맥에서도 되나요?", a: "윈도우 10 또는 11 PC 에서만 쓸 수 있습니다. 크롬이나 엣지 브라우저도 설치되어 있어야 합니다." },
  { q: "무료로 어디까지 써 볼 수 있나요?", a: `정품키 없이 신청 ${NB.trialCount}건까지 보내실 수 있습니다. 대상 모으기와 이웃 정리는 건수에 들어가지 않습니다.` },
  { q: "이미 쓰고 있는데 새 버전으로 바꾸려면 어떻게 하나요?", a: "프로그램을 끄고 새로 받은 실행 파일로 바꿔 주세요. 같은 폴더에 있는 data 폴더에 업체와 이력이 들어 있으니 지우지 말고 그대로 두셔야 합니다." },
  { q: "네이버 비밀번호는 어디에 저장되나요?", a: "내 PC 안에 잠가서 저장합니다. 하랑마케팅으로 보내지 않습니다. 저장하지 않고 창에서 직접 로그인하셔도 됩니다." },
];
