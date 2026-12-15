"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  RefreshCw, Loader2, Check, CheckCircle2, RotateCcw, Phone, MessageSquare, ChevronDown,
  Copy, ClipboardCheck, Send, Smartphone, StickyNote, Save,
} from "lucide-react";
import { CaptureInbox } from "./Captures";
import Dispatch from "./Dispatch";
import Ops from "./Ops";
import BaselinePanel from "./BaselinePanel";
import { AdminHeader, AdminFooter } from "../AdminNav";
import {
  INQUIRY_MEMO_MAX, INQUIRY_STATUS_LABEL, inquirySourceLabel, type InquiryStatus,
} from "../../lib/inquiry-status";
import { receiptText } from "../../lib/inquiry-receipt";
import { buildInquiryReply, smsHref, type InquiryReply } from "../../lib/inquiry-reply";
import { type InquiryResearch } from "../../lib/inquiry-links";
import { inquiryServiceLabel } from "../../lib/inquiry-understanding";

/**
 * 홈페이지 문의 목록 (관리자)
 * /contact 상담 신청 폼과 /free-check 무료 진단에서 들어온 문의를 본다.
 * 데이터는 /api/admin/inquiries 에서만 받는다. 이름·연락처는 관리자 세션이 있을 때만 나간다.
 * 상태는 셋뿐이다 : 새 문의 → 확인함 → 응대 완료.
 * 펼치면 관리자 메모 칸이 있다 (최대 2000자 · 저장 버튼을 눌러야 남는다). 메모는 이 화면에서만 보는 내부 기록이다.
 * 펼치면 그 문의에 맞춘 첫 답 문안(카톡용 · 문자용)이 같이 나온다. 문안은 lib/inquiry-reply.ts 가 만든다.
 * 화면은 복사와 문자 앱 열기까지만 한다. 보내는 것은 사람이고, 상태도 자동으로 바꾸지 않는다.
 * 카카오 알림의 링크(/admin/inquiries?id=N)로 들어오면 그 문의를 펼쳐서 보여준다.
 */

interface Inquiry {
  id: number;
  name: string;
  phone: string;
  industry: string | null;
  budget: string | null;
  goals: string | null;
  message: string | null;
  source: string | null;
  status: InquiryStatus;
  memo: string | null;
  createdAt: string;
}

/** open = 진행 중 (새 문의 + 확인함). 처음 화면이 open 이라 응대 완료로 바꾼 건은 목록에서 빠지고 응대 완료 탭으로 간다 */
type Filter = InquiryStatus | "all" | "open";
type ReplyChannel = "kakao" | "sms" | "receipt";

const STATUS_CHIP: Record<InquiryStatus, string> = {
  new: "bg-blue-50 text-blue-700 ring-blue-200",
  checked: "bg-amber-50 text-amber-700 ring-amber-200",
  done: "bg-emerald-50 text-emerald-700 ring-emerald-200",
};

const FILTERS: { key: Filter; label: string }[] = [
  { key: "open", label: "진행 중" },
  { key: "new", label: INQUIRY_STATUS_LABEL.new },
  { key: "checked", label: INQUIRY_STATUS_LABEL.checked },
  { key: "done", label: INQUIRY_STATUS_LABEL.done },
  { key: "all", label: "전체" },
];

function fmt(iso: string) {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleString("ko-KR");
}

export default function AdminInquiriesPage() {
  const router = useRouter();
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [blocked,guard]=useState<number[]|null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<number | null>(null);
  const [filter, setFilter] = useState<Filter>("open");
  const [message, setMessage] = useState("");
  const [openId, setOpenId] = useState<number | null>(null);
  const [mask,hide]=useState(false);
  const [query,search]=useState("");
  const [panel,select]=useState(0);
  const [channel,pick]=useState("");
  const reset=()=>{search("");pick("");setFilter("all")};
  const reveal=(id:number)=>{reset();select(0);setOpenId(id)};
  const [replyChannel, setReplyChannel] = useState<ReplyChannel>("kakao");
  const [copied, setCopied] = useState<string | null>(null);
  const [researchedReplies, setResearchedReplies] = useState<Record<number, { reply: InquiryReply; research: InquiryResearch }>>({});
  const [researchErrors, setResearchErrors] = useState<Record<number, string>>({});
  // 저장 전 메모 입력값 (문의 번호별). 저장하면 지운다
  const [memoDrafts, setMemoDrafts] = useState<Record<number, string>>({});
  const [memoBusy, setMemoBusy] = useState<number | null>(null);
  const [memoSaved, setMemoSaved] = useState<number | null>(null);
  // 링크로 들어온 문의 번호 · 목록이 오면 그 카드로 한 번 스크롤한다
  const scrollTo = useRef<number | null>(null);

  useEffect(() => {
    if (mask || openId === null || researchedReplies[openId] || researchErrors[openId]) return;
    const q = inquiries.find(row => row.id === openId);
    if (!q || !buildInquiryReply(q).needsResearch || buildInquiryReply(q).reviewed) return;
    const controller = new AbortController();
    fetch(`/api/admin/inquiries/research?id=${q.id}`, { cache: "no-store", signal: controller.signal })
      .then(async res => {
        const data = await res.json();
        if (!res.ok || !data.ok) throw new Error(data.error || "링크 내용을 확인하지 못했습니다");
        if (!controller.signal.aborted) setResearchedReplies(prev => ({ ...prev, [q.id]: { reply: data.reply, research: data.research } }));
      })
      .catch(error => {
        if (!controller.signal.aborted) setResearchErrors(prev => ({ ...prev, [q.id]: error instanceof Error ? error.message : "링크 내용을 확인하지 못했습니다" }));
      });
    return () => controller.abort();
  }, [mask, openId, inquiries, researchedReplies, researchErrors]);

  const load = useCallback(async (): Promise<Inquiry[] | null> => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/inquiries", { cache: "no-store" });
      if (res.status === 401) {
        hide(true);setInquiries([]);search("");select(0);pick("");
        router.push("/admin/login");
        return null;
      }
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || "목록을 불러오지 못했습니다");
      const list = data.inquiries as Inquiry[];
      setInquiries(list);
      return list;
    } catch (e) {
      setMessage(e instanceof Error ? e.message : String(e));
      return null;
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    // 첫 불러오기 · effect 안에서 바로 setState 하지 않도록 한 틱 미룬다
    const t = setTimeout(() => {
      const raw = new URLSearchParams(window.location.search).get("id");
      const id = raw ? Number(raw) : NaN;
      const linked = Number.isInteger(id) && id > 0 ? id : null;
      if (linked != null) {
        setOpenId(linked);
        scrollTo.current = linked;
      }
      void load().then((list) => {
        // 링크로 연 문의가 이미 응대 완료면 처음 화면 (진행 중) 에는 없으므로 응대 완료 탭을 연다
        if(linked!=null&&list&&!list.some(q=>q.id===linked))void openCapture(linked,list);
        if (linked != null && list?.some((q) => q.id === linked && q.status === "done")) setFilter("done");
      });
    }, 0);
    return () => clearTimeout(t);
  }, [load]);

  useEffect(() => {
    if (loading || scrollTo.current == null) return;
    const el = document.getElementById(`inq-${scrollTo.current}`);
    // 아직 화면에 없으면 (응대 완료 탭으로 넘어가기 전) 다음 렌더에서 다시 찾는다
    if (!el) return;
    scrollTo.current = null;
    el.scrollIntoView({ block: "center" });
  }, [loading, inquiries, filter]);

  async function openCapture(id:number, list=inquiries) {
    reset();select(0);
    if(!list.some(q=>q.id===id)){
      try{
        const r=await fetch("/api/admin/inquiries?exact="+id,{cache:"no-store"});
        const q=(await r.json()).inquiries?.[0] as Inquiry|undefined;
        if(!r.ok||q?.id!==id)throw Error();
        setInquiries(old=>old.some(x=>x.id===id)?old:[...old,q]);
        scrollTo.current=id;
      }catch{setMessage("해당 문의를 불러오지 못했습니다. 로그인과 문의 번호를 확인하세요.");return}
    }
    reveal(id);
    requestAnimationFrame(()=>document.getElementById("inq-"+id)?.scrollIntoView({block:"start"}));
  }

  async function setStatus(id: number, status: InquiryStatus) {
    setBusy(id);
    setMessage("");
    try {
      const res = await fetch("/api/admin/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ op: "status", id, status }),
      });
      if (res.status === 401) {
        hide(true);setInquiries([]);search("");select(0);pick("");
        router.push("/admin/login");
        return;
      }
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || "상태를 바꾸지 못했습니다");
      setInquiries((prev) => prev.map((q) => (q.id === id ? { ...q, status } : q)));
      if (status === "done") setMessage("응대 완료로 옮겼습니다. 응대 완료 탭에서 다시 볼 수 있습니다.");
    } catch (e) {
      setMessage(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(null);
    }
  }

  async function copyReply(id: number, channel: ReplyChannel, text: string) {
    const key = `${id}:${channel}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      setTimeout(() => setCopied((cur) => (cur === key ? null : cur)), 2000);
    } catch {
      setMessage("복사하지 못했습니다. 문안을 길게 눌러 직접 복사해 주세요.");
    }
  }

  async function saveMemo(id: number, text: string) {
    if (text.length > INQUIRY_MEMO_MAX) {
      setMessage(`메모는 ${INQUIRY_MEMO_MAX}자까지 적을 수 있습니다.`);
      return;
    }
    setMemoBusy(id);
    setMessage("");
    try {
      const res = await fetch("/api/admin/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ op: "memo", id, memo: text }),
      });
      if (res.status === 401) {
        hide(true);setInquiries([]);search("");select(0);pick("");
        router.push("/admin/login");
        return;
      }
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || "메모를 저장하지 못했습니다");
      const saved = typeof data.memo === "string" ? data.memo : null;
      setInquiries((prev) => prev.map((q) => (q.id === id ? { ...q, memo: saved } : q)));
      setMemoDrafts((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
      setMemoSaved(id);
      setTimeout(() => setMemoSaved((cur) => (cur === id ? null : cur)), 2000);
    } catch (e) {
      setMessage(e instanceof Error ? e.message : String(e));
    } finally {
      setMemoBusy(null);
    }
  }

  const source=(q:Inquiry)=>inquirySourceLabel(q.source).split(" · ")[0];
  const channels=Array.from(new Set(inquiries.map(source)));
  const key=query.trim().toLowerCase().replace(/[\s-]/g,"");
  const list=inquiries.filter(q=>(!channel||source(q)===channel)&&(!key||[q.id,q.name,q.phone,q.message,q.industry,q.budget,q.goals,q.memo,q.source].some(v=>String(v??"").toLowerCase().replace(/[\s-]/g,"").includes(key))));
  const counts:Record<Filter,number>={all:list.length,open:0,new:0,checked:0,done:0};
  for(const q of list)counts[q.status]++;
  counts.open=counts.new+counts.checked;
  const shown=list.filter(q=>filter==="all"||(filter==="open"?q.status!=="done":q.status===filter));
  const states=["new","checked","done"] as const;
  const names=new Map(inquiries.map(q=>[q.id,q]));
  return (
    <main className="min-h-screen bg-gray-50">
      <style>{'@media print { main { display:none!important } }'}</style>
      <AdminHeader />
      <div className="max-w-6xl mx-auto px-4 md:px-8 py-6 text-slate-900 [overflow-wrap:anywhere]">
        <header className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <h1 className="text-2xl font-bold tracking-tight">문의 관리</h1>
          <div className="flex gap-2">
            <button aria-pressed={mask} onClick={()=>{hide(!mask);search("");pick("");select(0);setMessage("")}} className="rounded-lg border border-slate-300 bg-white px-3 py-3 text-sm font-semibold">{mask?"내부 보기":"개인정보 가리기"}</button>
            <button onClick={load} disabled={loading} className="flex gap-2 items-center text-sm font-bold rounded-lg bg-slate-900 text-white px-3 py-3">{loading?<Loader2 size={15} className="animate-spin"/>:<RefreshCw size={15}/>}새로고침</button>
          </div>
        </header>
        <nav aria-label="상담 관리 메뉴" className="flex flex-wrap gap-3 sm:gap-5 mb-5 border-b border-slate-200">
          {["문의함","일정·계약","전화·문자"].map((x,i)=><button key={x} hidden={mask&&i!==0} aria-pressed={i===panel} onClick={()=>select(i)} className={"pb-3 text-sm font-bold border-b-2 "+(i===panel?"border-blue-700 text-blue-700":"border-transparent text-slate-600")}>{x}</button>)}
          {!mask&&<a className="pb-3 text-sm font-bold text-blue-700" href="/admin/ranks">애드랭크 순위</a>}
          {!mask&&<a className="pb-3 text-sm font-bold text-blue-700" href="/admin/attribution">광고별 계약</a>}
        </nav>
        <div hidden={panel!==2||mask}>
          <a href="/admin/connection" className="block mb-4 rounded-xl bg-slate-900 text-white p-5 font-bold">전화 수신 상태 · 갤럭시 연결 시험 →</a>
          {!mask&&<Dispatch/>}
        </div>
        <div hidden={panel!==1||mask}>
          <Ops open={id=>void openCapture(id)} guard={guard} revision={inquiries} describe={id=>{const q=names.get(id);return q&&!mask?[q.name,q.industry,q.goals||q.message].filter(Boolean).join(" · "):""}}/>
        </div>
        <div hidden={panel!==0} id="inbox">
        <section className="mb-5 bg-slate-950 text-white rounded-2xl p-5 md:p-7">
          <div className="flex items-center justify-between text-sm text-slate-300"><h2>{query||channel?"검색 결과":"불러온 문의"} · {list.length.toLocaleString()}건</h2><span>응대 완료율 {list.length?Math.round(counts.done/list.length*100)+"%":"—"}</span></div>
          <div aria-hidden className="flex mt-5 mb-3 bg-slate-700 h-2 rounded-full overflow-hidden">{states.map((s,i)=><span key={s} className={["bg-sky-400","bg-amber-300","bg-emerald-400"][i]} style={{width:100*counts[s]/(list.length||1)+"%"}}/>)}</div>
          <div className="grid grid-cols-3 gap-1">{states.map((s,i)=><button key={s} onClick={()=>setFilter(s)} aria-pressed={filter===s} className="text-left rounded-lg p-1.5 hover:bg-slate-800 aria-pressed:bg-slate-800">
            <span className={"text-xs sm:text-sm "+["text-sky-300","text-amber-200","text-emerald-300"][i]}>{INQUIRY_STATUS_LABEL[s]}</span>
            <strong className="block text-2xl md:text-3xl tabular-nums mt-1">{counts[s]}</strong>
          </button>)}</div>
        </section>
        {!mask&&<div className="mb-4 grid gap-2 md:grid-cols-[minmax(0,1fr)_minmax(220px,32%)] items-start">
          <div className="flex gap-2 flex-wrap">
            <input type="search" value={query} aria-label="문의 검색" placeholder="업체명, 연락처, 문의 내용, 메모 검색" className="min-w-0 w-full sm:w-auto flex-auto rounded-xl border border-slate-300 bg-white px-4 py-3" onChange={e=>{search(e.target.value);setFilter("all")}}/>
            <select aria-label="접수 경로" className="max-w-full bg-white border border-slate-300 rounded-xl px-3 py-3 text-sm" value={channel} onChange={e=>{pick(e.target.value);setFilter("all")}}><option value="">전체 경로</option>{channels.map(x=><option key={x}>{x}</option>)}</select>
            {(query||channel)&&<button className="text-sm px-2 text-blue-700" onClick={reset}>초기화</button>}
          </div>
          <div className="min-w-0 max-w-full md:max-w-lg"><CaptureInbox revision={inquiries} onOpen={id=>openCapture(id)} onRegistered={id=>{setMessage("문의 #"+id+" 등록 완료");void load().then(rows=>{if(rows)openCapture(id,rows)})}}/></div>
        </div>}
        {message && !mask && (
          <div className="mb-4 text-xs font-bold text-blue-700 bg-blue-50 border border-blue-100 rounded-xl px-4 py-2.5">
            {message}
          </div>
        )}

        <div className="flex flex-wrap gap-2 pb-1 mb-4">
          {FILTERS.filter(f=>f.key==="open"||f.key==="all"||f.key===filter).map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setFilter(f.key)}
              className={`whitespace-nowrap rounded-lg px-3 py-2 text-xs font-black ring-1 ${
                filter === f.key
                  ? "bg-gray-900 text-white ring-gray-900"
                  : "bg-white text-gray-500 ring-gray-200 hover:bg-gray-100"
              }`}
            >
              {f.label}
              <span className={`ml-1 ${filter === f.key ? "text-blue-300" : "text-blue-600"}`}>{counts[f.key]}</span>
            </button>
          ))}
        </div>

        {loading && inquiries.length === 0 ? (
          <div className="text-sm text-gray-400 bg-white rounded-2xl ring-1 ring-gray-100 p-8 text-center">
            불러오는 중입니다.
          </div>
        ) : shown.length === 0 ? (
          <div className="text-sm text-gray-400 bg-white rounded-2xl ring-1 ring-gray-100 p-8 text-center">
            {inquiries.length === 0 ? "들어온 문의가 없습니다." : "조건에 맞는 문의가 없습니다."}
          </div>
        ) : (
          <div className="space-y-4">
            {shown.map((q) => {
              const open = openId === q.id;
              const restricted=blocked===null||blocked.includes(q.id);
              const working = busy === q.id;
              const reply = open && !mask ? researchedReplies[q.id]?.reply || buildInquiryReply(q) : null;
              const researching = open && !!reply?.needsResearch && !reply.reviewed && !researchedReplies[q.id] && !researchErrors[q.id];
              const replyText = reply ? (replyChannel === "kakao" ? reply.kakao : replyChannel === "receipt" ? receiptText(q.source) : reply.sms) : "";
              const copiedThis = copied === `${q.id}:${replyChannel}`;
              const memoText = memoDrafts[q.id] ?? q.memo ?? "";
              const memoDirty = memoText.trim() !== (q.memo ?? "");
              const memoWorking = memoBusy === q.id;
              return (
                <div
                  key={q.id}
                  id={`inq-${q.id}`}
                  className={`scroll-mt-24 rounded-2xl ring-1 ring-slate-200 overflow-hidden ${q.status === "done" && !open ? "bg-white" : "bg-white"}`}
                >
                  <button
                    type="button"
                    aria-expanded={open} onClick={() => setOpenId(open ? null : q.id)}
                    className="w-full flex items-center justify-between gap-3 p-4 text-left hover:bg-gray-50/60"
                  >
                    <span className="min-w-0 flex-1 block">
                      <span className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                        <span className={"font-bold px-2 py-1 rounded-md ring-1 "+STATUS_CHIP[q.status]}>{INQUIRY_STATUS_LABEL[q.status]}</span>
                        <span>#{q.id}</span>{!mask&&<span>{inquirySourceLabel(q.source)}</span>}
                        <time className="sm:ml-auto">{fmt(q.createdAt)}</time>
                      </span>
                      {!mask&&<>
                        <span className="block mt-3 text-lg tracking-tight font-bold">{q.name} <span className="text-sm font-medium text-slate-600">{q.industry}</span></span>
                        <span className="flex flex-wrap gap-x-4 gap-y-1 mt-1 text-sm font-semibold text-blue-800">{q.goals&&<span>{q.goals}</span>}{q.budget&&<span>예산 {q.budget}</span>}</span>
                        {!open&&<span className="block mt-2 text-[15px] leading-6 whitespace-pre-line text-slate-800">{q.message||"별도 요청 사항 없음"}</span>}
                        {!open&&q.memo&&<span className="block mt-3 text-sm text-amber-950 bg-amber-50 px-3 py-2 rounded-lg whitespace-pre-wrap">메모 · {q.memo}</span>}
                      </>}
                      <span className="flex mt-3 gap-2 flex-wrap items-center text-sm">
                        {restricted?<span className="text-red-700">{blocked===null?"연락 가능 여부 확인 중":"연락 금지"}</span>:!mask&&<span className="text-slate-600">{(q.phone||"").replace(/\d(?=(?:\D*\d){4,7}\D*$)/g,"•")}</span>}
                        <span className="ml-auto font-semibold text-blue-700">{open?"접기":mask?"익명 비교":"답변 · 메모 · 전후 비교"}</span>
                      </span>
                    </span>
                    <ChevronDown
                      size={16}
                      className={`shrink-0 text-gray-400 transition-transform ${open ? "rotate-180" : ""}`}
                    />
                  </button>

                  {open&&mask&&<BaselinePanel id={q.id} masked/>}
                  {open && !mask && (
                    <div className="border-t border-gray-100 p-4 space-y-4 bg-slate-50">
                      <nav className="flex flex-wrap gap-2 text-sm font-semibold text-blue-800">{["문의 내용","답변","메모","전후 비교","상태 변경"].map((x,i)=><a key={x} className="rounded-lg border border-blue-100 bg-white px-3 py-2" href={"#part-"+q.id+"-"+i}>{x}</a>)}</nav>
                      <div className="scroll-mt-24" id={"part-"+q.id+"-0"}/>
                      <div className="flex items-center gap-2 text-xs text-gray-600">
                        <Phone size={13} className="text-gray-400" />
                        {restricted?<strong className="text-red-700">{blocked===null?"연락 허용 상태 확인 필요":"연락 금지 · 발신 제한"}</strong>:q.phone ? (
                          <a href={"tel:" + q.phone} className="font-bold text-blue-600 underline underline-offset-2">
                            {q.phone}
                          </a>
                        ) : (
                          <span>-</span>
                        )}
                      </div>
                      <div className="flex items-start gap-2">
                        <MessageSquare size={13} className="mt-0.5 shrink-0 text-gray-400" />
                        <div className="flex-1 min-w-0 text-sm text-gray-800 whitespace-pre-wrap bg-white rounded-xl ring-1 ring-gray-100 p-3">
                          {q.message ? q.message : <span className="text-gray-400">문의 내용 없이 연락처만 남겼습니다.</span>}
                        </div>
                      </div>
                      <div id={"part-"+q.id+"-1"} className="scroll-mt-24"/>
                      {reply && (
                        <div className="rounded-xl bg-white ring-1 ring-gray-100 p-3 space-y-2">
                          {reply.assessment && (
                            <div className="rounded-lg bg-gray-50 p-3 text-xs text-gray-600 space-y-1">
                              {reply.assessment.services.length > 0 && <p>문의 서비스: {reply.assessment.services.map(inquiryServiceLabel).join(" · ")}</p>}
                              {reply.assessment.supplied.length > 0 && <p>이미 받은 정보: {reply.assessment.supplied.join(" · ")}</p>}
                              {reply.assessment.needsHumanReview && !reply.reviewed && <p className="text-amber-700">대표 확인 필요: {reply.assessment.reviewReasons.join(" · ")}</p>}
                              {researching && <p>공개 안내와 제공 자료를 확인하고 있습니다.</p>}
                              {researchErrors[q.id] && !reply.providedLinks.length && <p className="text-amber-700">{researchErrors[q.id]} 공개 안내를 직접 대조한 뒤 보내주세요.</p>}
                            </div>
                          )}
                          {reply.providedLinks.length > 0 && (
                            <div className="rounded-lg bg-blue-50 p-3 text-xs text-gray-700 space-y-2">
                              <p>{reply.reviewed ? "담당자가 실제 페이지를 확인한 검토 문안입니다." : researching ? "보내주신 링크 내용을 읽고 있습니다." : "고객이 보내주신 링크를 기준으로 검토합니다."}</p>
                              {reply.providedLinks.map(url => {
                                const evidence = researchedReplies[q.id]?.research.links.find(item => item.url === url);
                                return <div key={url} className="break-all">
                                  <a href={url} target="_blank" rel="noopener noreferrer" className="text-blue-700 underline">{url}</a>
                                  <p className="mt-1 text-gray-500">{reply.reviewed ? "담당자 검토 문안에 반영" : evidence ? (evidence.state === "read" ? `읽은 공개 정보: ${evidence.title || "소개 정보"}` : evidence.reason) : "페이지 내용 확인 전"}</p>
                                  {evidence?.description && <p className="mt-1">{evidence.description}</p>}
                                </div>;
                              })}
                              {researchedReplies[q.id]?.research.truncated && <p>앞의 다섯 링크를 확인했습니다. 나머지는 링크를 열어 검토해 주세요.</p>}
                              {researchErrors[q.id] && <p className="text-amber-700">{researchErrors[q.id]} 제공된 링크를 직접 열어 확인해 주세요. 아래 문안은 문의 내용에 근거한 초안입니다.</p>}
                            </div>
                          )}
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <div className="flex items-center gap-1.5 text-xs font-black text-gray-700">
                              <Send size={13} className="text-gray-400" />
                              보낼 문안
                              <span className="font-bold text-gray-400">{reply.kindLabel}</span>
                            </div>
                            <div className="flex gap-1">
                              {(["kakao", "sms", "receipt"] as const).map((ch) => (
                                <button
                                  key={ch}
                                  type="button"
                                  onClick={() => setReplyChannel(ch)}
                                  className={`rounded-lg px-3 py-2 text-xs font-black ring-1 ${
                                    replyChannel === ch
                                      ? "bg-gray-900 text-white ring-gray-900"
                                      : "bg-white text-gray-500 ring-gray-200 hover:bg-gray-100"
                                  }`}
                                >
                                  {ch === "kakao" ? "카톡용" : ch === "receipt" ? "접수 문자" : "문자용"}
                                </button>
                              ))}
                            </div>
                          </div>
                          <div className="text-sm text-gray-800 whitespace-pre-wrap break-words bg-gray-50 rounded-lg ring-1 ring-gray-100 p-3">
                            {replyText}
                          </div>
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              disabled={researching||restricted}
                              onClick={() => copyReply(q.id, replyChannel, replyText)}
                              className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-black text-white hover:bg-blue-700 disabled:opacity-50"
                            >
                              {copiedThis ? <ClipboardCheck size={13} /> : <Copy size={13} />}
                              {copiedThis ? "복사했습니다" : "문안 복사"}
                            </button>
                            {q.phone && !researching && !restricted && (
                              <a
                                href={smsHref(q.phone, replyChannel === "receipt" ? replyText : reply.sms)}
                                className="flex items-center gap-1.5 rounded-xl bg-white ring-1 ring-gray-200 px-4 py-2.5 text-xs font-black text-gray-600 hover:bg-gray-100"
                              >
                                <Smartphone size={13} />
                                {replyChannel === "receipt" ? "접수 문자 앱 열기" : "문자 앱 열기"}
                              </a>
                            )}
                          </div>
                          <p className="text-[11px] text-gray-400">
                            {replyChannel === "receipt" ? "이미 답변한 문의인지 확인하세요. 긴 문자는 장문으로 전환될 수 있습니다. 문자 앱에서 직접 전송합니다." : "카톡은 복사해서 붙여 넣고, 문자 앱에서는 문자용 문안을 확인하고 보내세요."}
                          </p>
                        </div>
                      )}
                      <div id={"part-"+q.id+"-2"} className="scroll-mt-24"/>
                      <div className="rounded-xl bg-white ring-1 ring-gray-100 p-3 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <label
                            htmlFor={`inq-memo-${q.id}`}
                            className="flex items-center gap-1.5 text-xs font-black text-gray-700"
                          >
                            <StickyNote size={13} className="text-gray-400" />
                            관리자 메모
                          </label>
                          <span
                            className={`text-[11px] font-bold ${
                              memoText.length > INQUIRY_MEMO_MAX ? "text-red-600" : "text-gray-400"
                            }`}
                          >
                            {memoText.length.toLocaleString("ko-KR")} / {INQUIRY_MEMO_MAX.toLocaleString("ko-KR")}
                          </span>
                        </div>
                        <textarea
                          id={`inq-memo-${q.id}`}
                          value={memoText}
                          onChange={(e) => {
                            const v = e.target.value;
                            setMemoDrafts((prev) => ({ ...prev, [q.id]: v }));
                          }}
                          maxLength={INQUIRY_MEMO_MAX}
                          rows={3}
                          placeholder="통화 결과나 다음에 할 일을 적어 두세요. 고객에게는 보이지 않습니다."
                          className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-base md:text-sm text-gray-800 outline-none focus:border-blue-400 resize-y"
                        />
                        <div className="flex items-center gap-2 flex-wrap">
                          <button
                            type="button"
                            disabled={memoWorking || !memoDirty}
                            onClick={() => saveMemo(q.id, memoText)}
                            className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-black text-white hover:bg-blue-700 disabled:opacity-50"
                          >
                            {memoWorking ? (
                              <Loader2 size={13} className="animate-spin" />
                            ) : memoSaved === q.id && !memoDirty ? (
                              <Check size={13} />
                            ) : (
                              <Save size={13} />
                            )}
                            {memoSaved === q.id && !memoDirty ? "저장했습니다" : "메모 저장"}
                          </button>
                          {memoDirty && !memoWorking && (
                            <span className="text-[11px] text-gray-400">저장하지 않은 내용이 있습니다.</span>
                          )}
                        </div>
                      </div>
                      <div id={"part-"+q.id+"-3"} className="scroll-mt-24"><BaselinePanel key={q.id} id={q.id}/></div>
                      <div id={"part-"+q.id+"-4"} className="scroll-mt-24"/>
                      <div className="flex flex-wrap gap-2 pt-1">
                        {q.status === "new" && (
                          <button
                            type="button"
                            disabled={working}
                            onClick={() => setStatus(q.id, "checked")}
                            className="flex items-center gap-1.5 rounded-xl bg-white ring-1 ring-gray-200 px-4 py-2.5 text-xs font-black text-gray-600 hover:bg-gray-100 disabled:opacity-50"
                          >
                            {working ? <Loader2 size={13} className="animate-spin" /> : <Check size={13} />}
                            확인함
                          </button>
                        )}
                        {q.status !== "done" && (
                          <button
                            type="button"
                            disabled={working}
                            onClick={() => setStatus(q.id, "done")}
                            className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-black text-white hover:bg-blue-700 disabled:opacity-50"
                          >
                            {working ? <Loader2 size={13} className="animate-spin" /> : <CheckCircle2 size={13} />}
                            응대 완료
                          </button>
                        )}
                        {q.status !== "new" && (
                          <button
                            type="button"
                            disabled={working}
                            onClick={() => setStatus(q.id, "new")}
                            className="flex items-center gap-1.5 rounded-xl bg-white ring-1 ring-gray-200 px-4 py-2.5 text-xs font-black text-gray-600 hover:bg-gray-100 disabled:opacity-50"
                          >
                            {working ? <Loader2 size={13} className="animate-spin" /> : <RotateCcw size={13} />}
                            새 문의로 되돌리기
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
      </div>
      <AdminFooter />
    </main>
  );
}
