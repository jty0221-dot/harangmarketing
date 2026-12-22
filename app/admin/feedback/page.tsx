import { AdminHeader, AdminFooter } from "../AdminNav";
import { listFeedback, type FeedbackRow } from "../../lib/program-feedback";

/** 프로그램 의견 보기. 로그인 확인은 proxy.ts 가 /admin 전체에 건다. */
export const dynamic = "force-dynamic";

const NAMES: Record<string, string> = { neighbor: "이웃 매니저" };
const when = (s: string) => new Date(s).toLocaleString("ko-KR", { timeZone: "Asia/Seoul", dateStyle: "medium", timeStyle: "short" });

export default async function FeedbackPage() {
  let rows: FeedbackRow[] | null = null;
  try {
    rows = await listFeedback();
  } catch {
    console.error("프로그램 의견 조회 실패");
  }
  return (
    <>
      <AdminHeader />
      <main className="mx-auto max-w-4xl space-y-4 px-4 py-8 text-slate-900 md:px-6">
        <h1 className="text-xl font-black md:text-2xl">프로그램 의견</h1>
        {rows === null && <p className="text-sm text-red-700">의견을 불러오지 못했습니다. 잠시 뒤 다시 열어 주세요.</p>}
        {rows?.length === 0 && <p className="text-sm text-slate-600">아직 들어온 의견이 없습니다.</p>}
        {rows?.map((r) => (
          <article key={r.id} className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 md:p-5">
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
              <span className="rounded-lg bg-slate-100 px-2 py-1 font-bold text-slate-800">{r.kind}</span>
              <span>{NAMES[r.program] ?? r.program}{r.version && ` ${r.version}`}</span>
              <span>{when(r.created_at)}</span>
            </p>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed [overflow-wrap:anywhere]">{r.message}</p>
            {r.contact && <p className="mt-3 text-sm font-semibold [overflow-wrap:anywhere]">연락처 {r.contact}</p>}
          </article>
        ))}
      </main>
      <AdminFooter />
    </>
  );
}
