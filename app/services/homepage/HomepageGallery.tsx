"use client";

import { useEffect, useMemo, useState } from "react";
import { ExternalLink, Search } from "lucide-react";
import { HP_DRAFTS, HP_GROUPS, HP_MOODS, hpDemoUrl, hpThumb } from "../../lib/homepage-portfolio";
import { GA_EVENTS } from "../../components/Analytics";

import PremiumGallery from "./PremiumGallery";

const PAGE = 24;

const on = { background: "var(--w-label-strong)", color: "#fff" } as const;
const off = { background: "var(--w-bg)", color: "var(--w-label-alt)", border: "1px solid var(--w-line-strong)" } as const;

/** 업종군 · 무드 · 검색으로 시안을 걸러 보여준다. 카드를 누르면 시안이 새 창으로 열린다 */
export default function HomepageGallery() {
  const [compare,choose]=useState<string[]>([]);
  const [group, setGroup] = useState("all");
  const [mood, setMood] = useState("all");
  const [q, setQ] = useState("");
  const [shown, setShown] = useState(PAGE);
  const [petKind,setPetKind]=useState("all");
  const [archiveOpen,setArchiveOpen]=useState(false);
  const browsePets=(query:string)=>{setQ(query);setGroup("all");setMood("all");setPetKind("all");setShown(PAGE);setArchiveOpen(true);setTimeout(()=>document.getElementById("legacy-gallery")?.scrollIntoView({block:"start"}),0)};

  // 광고 · 홍보 링크가 업종으로 바로 열리게 ?group=medical · ?q=피부과 를 읽는다
  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    const g = sp.get("group");
    const query = sp.get("q");
    if (!g && !query) return;
    queueMicrotask(() => {
      if (g && HP_GROUPS.some((x) => x.key === g)) setGroup(g);
      if (query) setQ(query.slice(0, 30));
      setArchiveOpen(true);
      // 광고 링크는 #gallery 를 붙일 수 없다 (플랫폼이 뒤에 추적 값을 붙인다) → 업종으로 열리면 갤러리로 내려 준다
      document.getElementById("gallery")?.scrollIntoView({ block: "start" });
    });
  }, []);

  const visible = useMemo(() => {
    if (!archiveOpen) return [];
    const key = q.trim().toLowerCase();
    return HP_DRAFTS.filter((d) => group === "all" || d.group === group)
      .filter((d) => mood === "all" || d.moods.includes(mood))
      .filter((d)=>petKind==="all"||d.slug.startsWith(petKind+"-"))
      .filter((d) => !key || (["반려동물","펫","애견","pet","동물"].includes(key)?/^(pet|vet|pethotel)-/.test(d.slug):`${d.name} ${d.industry} ${d.design} ${d.moods.join(" ")}`.toLowerCase().includes(key)));
  }, [archiveOpen, group, mood, q,petKind]);

  const pick = (fn: () => void) => {
    fn();
    setShown(PAGE);
  };

  return (
    <>
      <PremiumGallery onBrowseArchive={browsePets} />
      <details id="legacy-gallery" className="mt-10 scroll-mt-28" open={archiveOpen} onToggle={e=>setArchiveOpen(e.currentTarget.open)}><summary className="w-heading-3 mb-6 cursor-pointer">기존 업종별 시안 {HP_DRAFTS.length}개 더 살펴보기</summary>
      {archiveOpen && <>
      <div className="relative mb-4">
        <Search size={16} strokeWidth={2.5} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: "var(--w-label-assistive)" }} />
        <input
          value={q}
          onChange={(e) => pick(() => setQ(e.target.value))}
          placeholder="업종 · 디자인으로 검색 (예: 카페, 치과, 다크)"
          aria-label="시안 검색"
          className="w-input text-base"
          style={{ paddingLeft: 44 }}
        />
      </div>

      <div className="mb-3 flex gap-1.5 overflow-x-auto scrollbar-hide pb-1" role="tablist" aria-label="업종">
        <button role="tab" aria-selected={group === "all"} onClick={() => pick(() => setGroup("all"))} className="w-btn w-btn-sm shrink-0 min-h-[44px] md:min-h-0" style={group === "all" ? on : off}>
          전체 {HP_DRAFTS.length}
        </button>
        {HP_GROUPS.map((g) => (
          <button key={g.key} role="tab" aria-selected={group === g.key} onClick={() => pick(() => setGroup(g.key))} className="w-btn w-btn-sm shrink-0 min-h-[44px] md:min-h-0" style={group === g.key ? on : off}>
            {g.label} {g.count}
          </button>
        ))}
      </div>

      <div className="mb-4"><label className="w-caption-1" htmlFor="pet-kind">반려동물 세부 업종</label><select id="pet-kind" value={petKind} onChange={e=>pick(()=>{setPetKind(e.target.value);setGroup("all");setMood("all");setQ(e.target.value==="all"?"":"반려동물")})} className="w-input mt-2"><option value="all">모든 세부 업종</option><option value="pet">반려동물 미용 · 2개</option><option value="vet">동물병원 · 2개</option><option value="pethotel">호텔·유치원 · 2개</option></select></div>
      <div className="mb-6 flex gap-1.5 overflow-x-auto scrollbar-hide pb-1" aria-label="무드">
        {["all", ...HP_MOODS].map((m) => (
          <button key={m} onClick={() => pick(() => setMood(m))} aria-pressed={mood === m} className="w-btn w-btn-sm shrink-0 min-h-[44px] md:min-h-0" style={mood === m ? { ...on, background: "var(--w-primary)" } : off}>
            {m === "all" ? "모든 무드" : m === "실사형" ? "실사형 (구조가 다른 업체)" : m}
          </button>
        ))}
      </div>

      <p className="w-caption-1 mb-4" style={{ color: "var(--w-label-alt)" }}>
        시안 {visible.length}개
      </p>

      {compare.length>0&&<section aria-label="선택한 디자인 비교" className="mb-6 rounded-xl bg-slate-100 p-4 text-slate-950">
       <div className="flex justify-between items-center"><h3 className="text-lg font-bold">시안 비교 · {compare.length}/2</h3><button type="button" className="p-3" onClick={()=>choose([])}>초기화</button></div>
       <div className="grid grid-cols-2 gap-3">{compare.map(slug=>{
        const d=HP_DRAFTS.find(x=>x.slug===slug)!;
        return <div key={slug} className="min-w-0"><a href={hpDemoUrl(slug)} target="_blank" rel="noopener noreferrer"><img alt={d.industry+" 시안"} src={hpThumb(slug)} className="w-full aspect-[8/5] object-cover object-top"/><strong className="block mt-2">{d.name} ↗</strong></a><p className="text-sm my-1">{d.industry} · {d.moods.join(" / ")}</p><button type="button" onClick={()=>choose(compare.filter(x=>x!==slug))} className="py-2 text-sm underline">비교에서 빼기</button></div>})}
        {compare.length===1&&<p className="self-center text-sm">아래에서 한 가지 더 골라보세요.</p>}</div>
        <a className="w-btn w-btn-primary mt-4" href={"/contact?service=homepage&plan="+encodeURIComponent("시안 비교 "+compare.join(" + "))}>선택한 시안으로 상담하기</a></section>}
      {visible.length === 0 ? (
        <p className="w-body-2 py-16 text-center" style={{ color: "var(--w-label-assistive)" }}>
          조건에 맞는 시안이 없습니다. 다른 업종이나 무드를 골라 보세요.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.slice(0, shown).map((d) => (
            <article key={d.slug} className="flex flex-col min-w-0">
            <a
              href={hpDemoUrl(d.slug)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => GA_EVENTS.demoView(d.slug)}
              className="w-card group flex flex-1 flex-col overflow-hidden transition-shadow hover:shadow-[var(--w-shadow-md)]"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden" style={{ background: "var(--w-cn-98)" }}>
                {/* 공장에서 1280 화면을 560px webp 로 줄여 저장한 시안 첫 화면 */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={hpThumb(d.slug)} alt={`${d.industry} 홈페이지 시안 PC 화면`} width={1280} height={800} loading="lazy"
                  className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={hpThumb(d.slug, true)} alt={`${d.industry} 홈페이지 시안 모바일 화면`} width={390} height={760} loading="lazy"
                  className="absolute bottom-2 right-2 w-[22%] rounded-lg border-2 shadow-sm" style={{ borderColor: "var(--w-label-strong)" }} />
              </div>
              <div className="flex flex-1 flex-col p-4 md:p-5">
                <div className="mb-2 flex flex-wrap items-center gap-1.5">
                  <span className="w-chip w-chip-blue">{d.industry}</span>
                  {d.moods.map((m) => (
                    <span key={m} className="w-chip w-chip-neutral">{m}</span>
                  ))}
                </div>
                <p className="w-label-1 font-bold leading-snug" style={{ color: "var(--w-label-strong)" }}>
                  {d.name}
                </p>
                <p className="w-caption-1 mt-1 flex-1" style={{ color: "var(--w-label-alt)" }}>
                  {d.real ? "실사형 레이아웃" : `디자인 · ${d.design}`}
                </p>
                <span className="w-caption-1 mt-3 inline-flex items-center gap-1 font-bold" style={{ color: "var(--w-primary)" }}>
                  시안 열어 보기
                  <ExternalLink size={11} strokeWidth={2.5} />
                </span>
              </div>
            </a>
            <button type="button" disabled={!compare.includes(d.slug)&&compare.length===2} aria-pressed={compare.includes(d.slug)} className="mt-2 min-h-11 rounded-lg border text-sm disabled:opacity-50 aria-pressed:bg-blue-100" onClick={()=>{choose(compare.includes(d.slug)?compare.filter(x=>x!==d.slug):[...compare,d.slug]);if(compare.length===1&&!compare.includes(d.slug))requestAnimationFrame(()=>document.querySelector('[aria-label="선택한 디자인 비교"]')?.scrollIntoView({block:'center'}))}}>{compare.includes(d.slug)?"선택 해제":compare.length===2?"두 개 선택 완료":"비교에 담기"}</button>
            </article>
          ))}
        </div>
      )}

      {shown < visible.length && (
        <div className="mt-6 text-center">
          <button onClick={() => setShown((n) => n + PAGE)} className="w-btn w-btn-secondary min-h-[44px]">
            시안 더 보기 ({visible.length - shown}개 남음)
          </button>
        </div>
      )}
      </>}
      </details>
    </>
  );
}
