"use client";

import Film14 from "@/app/components/Film14";
import { useState, useEffect, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Header from "../components/Header";
import Footer from "../components/Footer";
import {
  Phone, Mail, MapPin, MessageCircle, Send, CheckCircle2,
  Clock, ArrowRight, ChevronRight, AlertCircle,
  Coffee, UtensilsCrossed, Scissors, Stethoscope, GraduationCap, ShoppingBag, HelpCircle, Sparkles,
  Handshake, Search,
} from "lucide-react";
import Link from "next/link";
import { GA_EVENTS, newEventId } from "../components/Analytics";
import { attributionLabel } from "../lib/attribution";
import KakaoSendNotice from "../components/KakaoSendNotice";
import { INQUIRY_LIMITS, submitInquiry, validateInquiryInput } from "../lib/inquiry-submission";
import { inquiryPrefill } from "../lib/inquiry-prefill";

import { best, fmt } from "../lib/rank-records";
import { LANDING_RANK_PROOF } from "../lib/landing-gate";



/*
 * 업종별 순위 문구 — 손으로 적지 않는다.
 * 여기 숫자를 직접 써 뒀더니 스냅샷이 6회에서 11회로 바뀌는 동안 넷이 틀린 값이 됐다
 * (치과 5위 → 1위는 RECORDS 에서 사라진 기록이었다). rank-records 에서 그때그때 만든다.
 */
/*
 * 광고 착지 화면이라 순위 사례 스위치를 따른다 (lib/landing-gate.ts).
 * 꺼져 있으면 순위 대신 다른 업종 칸과 같은 꼴 (진행 방향 · 무료 진단 후 목표 설정) 으로 적는다.
 */
const rank = (industry: string, direction: string) => {
  const r = LANDING_RANK_PROOF ? best(industry) : undefined;
  return r
    ? { result: fmt(r), case: `${r.keyword} · ${r.days}일 계측` }
    : { result: direction, case: "무료 진단 후 목표 설정" };
};

const INDUSTRY_ICONS = [
  { id: "cafe", icon: Coffee, label: "카페·베이커리", rec: ["플레이스 SEO", "인스타그램 마케팅", "리뷰 마케팅"], ...rank("카페", "플레이스 SEO 중심") },
  { id: "food", icon: UtensilsCrossed, label: "음식점·식당", rec: ["리뷰 마케팅", "맘카페 바이럴", "블로그 배포"], ...rank("음식점", "리뷰 마케팅 중심") },
  { id: "clean", icon: Sparkles, label: "청소·시설관리", rec: ["플레이스 SEO", "블로그 관리", "리뷰 마케팅"], ...rank("청소", "플레이스 SEO 중심") },
  { id: "beauty", icon: Scissors, label: "미용·네일·뷰티", rec: ["인스타그램 마케팅", "체험단 모집", "카카오맵 마케팅"], result: "인스타그램 중심", case: "무료 진단 후 목표 설정" },
  { id: "medical", icon: Stethoscope, label: "의원·한의원·피부과", rec: ["블로그 관리", "리뷰 답글 관리", "플레이스 SEO"], result: "의료법 검수 후 진행", case: "게시 전 의료광고 심의 대상 확인" },
  { id: "edu", icon: GraduationCap, label: "학원·교육", rec: ["맘카페 바이럴", "홈페이지형 블로그", "블로그 관리"], result: "맘카페 바이럴 중심", case: "무료 진단 후 목표 설정" },
  { id: "shop", icon: ShoppingBag, label: "온라인 쇼핑몰", rec: ["블로그 SEO", "체험단 모집", "블로그 배포"], result: "블로그 SEO 중심", case: "무료 진단 후 목표 설정" },
  { id: "other", icon: HelpCircle, label: "기타 업종", rec: ["무료 상담 후 맞춤 추천"], result: "맞춤 분석 제공", case: "상담 후 업종별 전략 수립" },
];

const BUDGETS = [
  "월 30만원 미만", "월 30~50만원", "월 50~100만원",
  "월 100~200만원", "월 200만원 이상", "아직 미정",
];

const GOALS = [
  "네이버 플레이스 순위 올리기", "리뷰·후기 늘리기",
  "SNS 팔로워·인지도 올리기", "블로그 검색 노출 늘리기",
  "매장 방문객 늘리기", "온라인 매출 올리기",
  "브랜드 신뢰도 높이기", "아직 잘 모르겠어요",
];

const PROCESS_STEPS = [
  { step: "01", title: "목표 정하기", desc: "늘리고 싶은 문의와 예약" },
  { step: "02", title: "진단과 견적", desc: "예산에 맞춰 할 일 선택" },
  { step: "03", title: "첫 달 실행", desc: "현재 수치 기록 후 개선" },
  { step: "04", title: "비교와 조정", desc: "문의와 예약 변화 확인" },
];

/**
 * 서비스·지역·자가진단에서 넘어온 문의 맥락을 읽는 잎 컴포넌트.
 *
 * useSearchParams 는 이 훅을 부른 컴포넌트부터 가장 가까운 Suspense 경계까지를
 * 미리 그린 HTML 에서 빼 버린다. 전에는 페이지 전체가 이 훅을 부르고 fallback 이
 * null 이라 /contact 서버 HTML 이 통째로 비어 있었다 (h1 0개 · 제목 문구 0회).
 * 그래서 훅을 이 잎 하나에 가두고 나머지 화면은 그대로 미리 그려지게 둔다.
 */
function ContactParams({ onPrefill }: { onPrefill: (value: ReturnType<typeof inquiryPrefill>) => void }) {
  const searchParams = useSearchParams();
  const query = searchParams.toString();
  useEffect(() => {
    onPrefill(inquiryPrefill(new URLSearchParams(query)));
  }, [query, onPrefill]);
  return null;
}

export default function ContactPage() {
  // 주소창 쿼리는 아래 ContactParams 가 하이드레이션 뒤에 채운다.
  // 값이 안 와도 화면은 그대로 동작한다. 문구 한 줄과 메모 초안이 더 붙을 뿐이다.
  const [clinicLabel,setClinicLabel] = useState("");
  const [checklistCount, setChecklistCount] = useState(0);

  const [step, setStep] = useState<"industry" | "form" | "done" | "blocked">("industry");
  // 접수가 막혔을 때 사장님이 적은 내용을 그대로 다시 보낼 수 있게 링크를 들고 있는다
  const [kakaoUrl, setKakaoUrl] = useState("");
  // 신청 내용을 손님 클립보드에 복사했는지 · 완료 화면이 붙여넣기 안내를 붙일지 정한다
  const [kakaoCopied, setKakaoCopied] = useState(false);
  const [selectedIndustry, setSelectedIndustry] = useState("");
  const [selectedGoals, setSelectedGoals] = useState<string[]>([]);
  const [form, setForm] = useState({ name: "", phone: "", budget: "", message: "", business: "", channel: "", homepage:"",keyword:"",area:"" });
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState("");
  // 봇 트랩 — 사람 눈에 안 보이는 칸이라 값이 차 있으면 자동 도배로 본다
  const [receiptRequested, setReceipt] = useState(false);
  const [website, setWebsite] = useState("");

  const applyPrefill = useCallback((value: ReturnType<typeof inquiryPrefill>) => {
    setChecklistCount(value.count);
    setClinicLabel(value.quickClinic || "");
    if (value.quickClinic) setStep(current => current === "industry" ? "form" : current);
    if (value.industryId) setSelectedIndustry((current) => current || value.industryId);
    if (value.message) setForm((current) => current.message ? current : { ...current, message: value.message });
  }, []);

  const toggleGoal = (g: string) => {
    setSelectedGoals((prev) => prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g]);
  };

  const selectedInd = INDUSTRY_ICONS.find((i) => i.id === selectedIndustry);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setSubmitError("");
    const valid = validateInquiryInput(form);
    if (!valid.ok) {
      setSubmitError(valid.error);
      return;
    }
    setLoading(true);

    const indLabel = INDUSTRY_ICONS.find((i) => i.id === selectedIndustry)?.label ?? selectedIndustry;
    const goalsText = selectedGoals.length > 0 ? `\n목표: ${selectedGoals.join(", ")}` : "";
    const budgetText = form.budget ? `\n예산: ${form.budget}` : "";
    const msgText = form.message ? `\n메모: ${form.message}` : "";

    const kakaoPlain = `[하랑마케팅 상담 신청]\n담당자: ${form.name}\n업체명: ${form.business}\n연락처: ${form.phone}\n업종: ${indLabel}${budgetText}${goalsText}${msgText}`;
    const kakaoMsg = encodeURIComponent(kakaoPlain);
    // 채널 주소의 text 미리 채우기는 카카오가 보장하지 않는다. 붙여넣기로도 보낼 수 있게 같은 내용을 복사해 둔다
    navigator.clipboard?.writeText(kakaoPlain).then(
      () => setKakaoCopied(true),
      () => setKakaoCopied(false)
    );

    GA_EVENTS.contactFormSubmit(indLabel);
    // 카카오 창은 보조 상담 경로다. 창이 막혀도 서버 접수는 계속한다.
    const kakaoLink = `https://pf.kakao.com/_MuUkG/chat?text=${kakaoMsg}`;
    setKakaoUrl(kakaoLink);
    try { window.open(kakaoLink, "_blank", "noopener,noreferrer"); } catch { /* 인앱 브라우저 제한 */ }

    // 서버 접수 (저장 + 알림). 카톡 창이 막혀도 이 길이 살아 있으면 접수된 것이다
    // 픽셀과 서버 전환이 같은 신청을 하나로 세도록 같은 id 를 쓴다
    const eventId = newEventId();
    const result = await submitInquiry({
      receiptRequested,
      name: form.name,
      phone: form.phone,
      industry: indLabel,
      budget: form.budget,
      goals: selectedGoals,
      message: form.message, business: form.business, channel: form.channel,homepage:form.homepage,keyword:form.keyword,area:form.area,
      // 광고 유입 경로. 없으면 서버가 'web' 으로 둔다
      source: attributionLabel() ? `web · ${attributionLabel()}` : "web",
      website,
      eventId,
    });
    if (result.ok) GA_EVENTS.leadSaved("contact", attributionLabel() || "direct", eventId);
    else setSubmitError(result.error);

    setLoading(false);
    // 카카오 창이 열려도 손님이 보내기를 눌렀는지는 알 수 없다. 저장 응답만 기준으로 삼는다.
    setStep(result.ok ? "done" : "blocked");
  };

  return (
    <>
      <Suspense fallback={null}>
        <ContactParams onPrefill={applyPrefill} />
      </Suspense>
      <Header />
      <main className="pt-[104px] md:pt-[108px]">
        <Film14 path="/contact" />
        {/* Hero */}
        <section className="bg-[var(--w-blue-99)] border-b border-blue-100 py-14 md:py-20 relative overflow-hidden">
          <div className="absolute top-0 right-1/4 w-72 h-72 bg-blue-600/8 rounded-full blur-3xl pointer-events-none" />
          <div className="relative max-w-4xl mx-auto px-4 md:px-6 lg:px-8">
            {checklistCount >= 3 && (
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-50 border border-blue-200 mb-5">
                <span className="w-2 h-2 rounded-full bg-blue-600" />
                <span className="text-blue-800 text-sm font-bold">자가진단에서 {checklistCount}가지 문제를 확인하셨군요. 어디부터 손볼지 함께 정해보세요.</span>
              </div>
            )}
            <p className="text-xs font-bold text-blue-600 uppercase tracking-widest mb-4">Contact</p>
            <h1 className="text-3xl md:text-4xl font-black text-gray-900 mb-4 leading-tight">
              무료 전략 진단 신청
            </h1>
            <p className="text-gray-600 text-base md:text-lg leading-relaxed max-w-xl mb-6">
              지금 가장 늘리고 싶은 건 전화 문의인가요, 매장 방문인가요?<br />
              <span className="text-blue-700 font-semibold">하랑 대표와 목표를 정하고, 예산 안에서 먼저 할 일과 미뤄도 될 일을 나눕니다. 첫 달에는 현재 상황을 기록하고 필요한 작업부터 시작합니다.</span>
            </p>
            <div className="flex flex-wrap gap-3 text-sm">
              {[
                { icon: CheckCircle2, text: "무료 상담" },
                { icon: CheckCircle2, text: "계약 강요 없음" },
                { icon: Clock, text: "신청 24시간 접수 · 하랑 대표 직접 연락" },
                { icon: CheckCircle2, text: "게시 URL 전체 전달" },
              ].map(({ icon: Icon, text }) => (
                <span key={text} className="flex items-center gap-1.5 text-gray-600">
                  <Icon size={14} className="text-blue-600" strokeWidth={2.5} /> {text}
                </span>
              ))}
            </div>

            {/* 상담 전에 바로 진단부터 해 보도록 권한다 (2026-12-10 대표 지시) */}
            <Link
              href="/free-check"
              className="group mt-7 flex flex-col sm:flex-row sm:items-center gap-4 rounded-2xl bg-white border border-blue-200 p-4 md:p-5 shadow-sm hover:border-blue-400 transition-colors max-w-2xl"
            >
              <div className="w-10 h-10 rounded-xl bg-[var(--h-blue)] flex items-center justify-center shrink-0 shadow-sm">
                <Search size={18} className="text-white" strokeWidth={2.5} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-blue-700 mb-0.5">상담 전에 먼저 해 보세요</p>
                <p className="text-base font-black text-gray-900 leading-snug">업체명과 동네만 넣으면 바로 진단</p>
                <p className="text-sm text-gray-600 mt-1 leading-relaxed">우리 가게를 손님이 어떤 말로 찾는지, 한 달에 몇 번 검색되는지 그 자리에서 보여 드립니다.</p>
              </div>
              <span className="inline-flex items-center justify-center gap-1.5 min-h-11 px-4 py-2.5 rounded-xl bg-[var(--h-blue)] text-white text-sm font-bold shrink-0 group-hover:opacity-90 transition-opacity">
                바로 진단하기 <ArrowRight size={14} />
              </span>
            </Link>
          </div>
        </section>

        {/* Process bar */}
        <section className="py-6 bg-white border-b border-gray-100">
          <div className="max-w-4xl mx-auto px-4 md:px-6 lg:px-8">
            <div className="flex items-center justify-between md:justify-start md:gap-8">
              {PROCESS_STEPS.map((s, i) => (
                <div key={s.step} className="flex items-center gap-2 md:gap-3">
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black shrink-0 transition-colors ${
                    (step === "form" && i <= 1) || step === "done" ? "bg-blue-600 text-white" : i === 0 ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-600"
                  }`}>
                    {s.step}
                  </div>
                  <div className="hidden sm:block">
                    <div className="text-xs font-bold text-gray-700">{s.title}</div>
                    <div className="text-[11px] text-gray-600">{s.desc}</div>
                  </div>
                  {i < PROCESS_STEPS.length - 1 && <ChevronRight size={12} className="text-gray-200 hidden md:block" />}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="consult-start" style={{scrollMarginTop:108}} className="py-10 md:py-14 bg-gray-50">
          <div className="max-w-5xl mx-auto px-4 md:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-6 md:gap-8">

              {/* Main form area */}
              <div>
                {/* Step 1: 업종 선택 */}
                {step === "industry" && (
                  <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-gray-100">
                    <h2 className="text-lg font-black text-gray-900 mb-1">어떤 업종을 운영하고 계신가요?</h2>
                    <p className="text-xs text-gray-500 mb-6">업종에 맞는 전략을 추천해드립니다</p>

                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 mb-6">
                      {INDUSTRY_ICONS.map((ind) => {
                        const Icon = ind.icon;
                        return (
                          <button
                            key={ind.id}
                            type="button"
                            aria-pressed={selectedIndustry === ind.id}
                            onClick={() => setSelectedIndustry(ind.id)}
                            className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all text-center ${
                              selectedIndustry === ind.id
                                ? "border-blue-500 bg-blue-50"
                                : "border-gray-100 bg-gray-50 hover:border-blue-200"
                            }`}
                          >
                            <Icon size={22} className={selectedIndustry === ind.id ? "text-blue-600" : "text-gray-500"} strokeWidth={1.5} />
                            <span className={`text-xs font-bold leading-tight ${selectedIndustry === ind.id ? "text-blue-700" : "text-gray-600"}`}>
                              {ind.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {selectedInd && (
                      <div className="rounded-xl border border-blue-100 overflow-hidden mb-6">
                        <div className="bg-blue-600 px-4 py-3 flex items-center justify-between">
                          <div>
                            <p className="text-[11px] font-black text-white/70 uppercase tracking-wider">업종별 진행 방향</p>
                            <p className="text-white font-black text-base">{selectedInd.result}</p>
                          </div>
                          <p className="text-white/70 text-[11px] text-right">{selectedInd.case}</p>
                        </div>
                        <div className="bg-blue-50 px-4 py-3">
                          <p className="text-[11px] font-black text-blue-600 uppercase tracking-wider mb-2">추천 서비스</p>
                          <div className="flex flex-wrap gap-1.5">
                            {selectedInd.rec.map((r) => (
                              <span key={r} className="px-2.5 py-1 rounded-full bg-blue-600 text-white text-xs font-semibold">{r}</span>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="mb-6">
                      <h3 id="contact-goal-label" className="text-sm font-black text-gray-700 mb-3">마케팅 목표를 선택해주세요 (복수 선택 가능)</h3>
                      <div role="group" aria-labelledby="contact-goal-label" className="flex flex-wrap gap-2">
                        {GOALS.map((g) => (
                          <button
                            key={g}
                            type="button"
                            aria-pressed={selectedGoals.includes(g)}
                            onClick={() => toggleGoal(g)}
                            className={`inline-flex items-center gap-1 min-h-11 px-3 py-2 rounded-xl border text-xs font-medium transition-all ${
                              selectedGoals.includes(g)
                                ? "border-blue-500 bg-blue-50 text-blue-700 font-bold"
                                : "border-gray-200 text-gray-500 hover:border-blue-200"
                            }`}
                          >
                            {selectedGoals.includes(g) && <CheckCircle2 size={11} className="text-blue-500 shrink-0" strokeWidth={2.5} />}{g}
                          </button>
                        ))}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setStep("form")}
                      disabled={!selectedIndustry}
                      className="w-full flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-gray-200 disabled:text-gray-400 text-white font-bold text-base transition-colors"
                    >
                      다음 단계: 연락처 입력
                      <ArrowRight size={16} />
                    </button>
                    {!selectedIndustry && <p className="text-xs text-gray-500 text-center mt-2">업종을 먼저 선택해주세요</p>}
                  </div>
                )}

                {/* Step 2: 연락처 */}
                {step === "form" && (
                  <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-gray-100">
                    <div className="flex items-center gap-3 mb-5">
                      <button type="button" onClick={() => setStep("industry")} className="inline-flex items-center min-h-11 text-xs text-blue-600 font-bold hover:underline">
                        ← 업종 다시 선택
                      </button>
                      {selectedInd && (
                        <span className="px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-bold">
                          {selectedInd.id === "medical" && clinicLabel || selectedInd.label}
                        </span>
                      )}
                    </div>

                    <h2 className="text-lg font-black text-gray-900 mb-1">어디로 연락드릴까요?</h2>
                    <p className="text-xs text-gray-500 mb-6">신청은 24시간 접수하고 하랑 대표가 직접 연락드립니다 · 무료 상담</p>

                    <form onSubmit={handleSubmit} className="space-y-4">
                      <input
                        type="text"
                        name="website"
                        value={website}
                        onChange={(e) => setWebsite(e.target.value)}
                        tabIndex={-1}
                        autoComplete="off"
                        aria-hidden="true"
                        className="absolute w-px h-px -left-[9999px] opacity-0"
                      />
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label htmlFor="contact-name" className="block text-xs font-bold text-gray-700 mb-1.5">담당자 이름 <span className="text-blue-500">*</span></label>
                          <input id="contact-name" type="text" required maxLength={INQUIRY_LIMITS.name} autoComplete="name" value={form.name}
                            onChange={(e) => setForm({ ...form, name: e.target.value })}
                            placeholder="홍길동"
                            className="w-full px-4 py-3 rounded-xl border border-gray-200 text-base focus:outline-none focus:border-[var(--w-primary)] focus:ring-[3px] focus:ring-[rgba(0,102,255,0.12)] transition placeholder:text-gray-300" />
                        </div>
                        <div>
                          <label htmlFor="contact-phone" className="block text-xs font-bold text-gray-700 mb-1.5">연락처 <span className="text-blue-500">*</span></label>
                          <input id="contact-phone" type="tel" required maxLength={INQUIRY_LIMITS.phone} autoComplete="tel" inputMode="tel" value={form.phone}
                            onChange={(e) => setForm({ ...form, phone: e.target.value })}
                            placeholder="010-0000-0000"
                            className="w-full px-4 py-3 rounded-xl border border-gray-200 text-base focus:outline-none focus:border-[var(--w-primary)] focus:ring-[3px] focus:ring-[rgba(0,102,255,0.12)] transition placeholder:text-gray-300" />
                        </div>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2">
                        <label className="text-xs font-bold text-gray-700">매장·업체명 <span className="text-blue-500">*</span>
                          <input className="mt-1.5 w-full rounded-xl border border-gray-200 px-4 py-3 text-base font-normal" required pattern=".*\S.*" autoComplete="organization" value={form.business} maxLength={80} onChange={e=>setForm({...form,business:e.target.value})} placeholder="지점명까지 입력해 주세요" />
                        </label>
                        <label className="text-xs font-bold text-gray-700">네이버 플레이스 주소 (선택)
                          <input className="mt-1.5 w-full rounded-xl border border-gray-200 px-4 py-3 text-base font-normal" inputMode="url" value={form.channel} maxLength={500} onChange={e=>setForm({...form,channel:e.target.value})} placeholder="플레이스 주소 또는 공유 링크" />
                        </label>
                        <label className="text-xs font-bold">홈페이지 (선택)<input className="mt-1.5 w-full rounded-xl border border-gray-200 px-4 py-3 text-base font-normal" value={form.homepage} maxLength={500} placeholder="https://" onChange={e=>setForm({...form,homepage:e.target.value})}/></label>
<label className="text-xs font-bold">매장 지역 (선택)<input className="mt-1.5 w-full rounded-xl border border-gray-200 px-4 py-3 text-base font-normal" value={form.area} maxLength={35} placeholder="예) 울산 남구" onChange={e=>setForm({...form,area:e.target.value})}/></label>
<label className="text-xs font-bold sm:col-span-2">대표 검색어 (선택)<input className="mt-1.5 w-full rounded-xl border border-gray-200 px-4 py-3 text-base font-normal" value={form.keyword} maxLength={60} placeholder="예) 삼산동 베이커리" onChange={e=>setForm({...form,keyword:e.target.value})}/></label>
<p className="text-xs text-gray-500 sm:col-span-2">상담 전후 비교를 위해 공개된 플레이스와 홈페이지 첫 화면부터 페이지 하단까지 캡처해 내부 보관합니다. 개업 전이라면 ‘상호 미정’으로 입력해 주세요. 상담 전 공개 검색 현황 확인과 추후 비교에 사용합니다. 비공개 링크와 개인정보는 제외해 주세요.</p>
                      </div>
                      <div>
                        <span id="contact-budget-label" className="block text-xs font-bold text-gray-700 mb-2">예상 월 예산 (미정 선택 가능)</span>
                        <div role="group" aria-labelledby="contact-budget-label" className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                          {BUDGETS.map((b) => (
                            <button key={b} type="button" aria-pressed={form.budget === b} onClick={() => setForm({ ...form, budget: b })}
                              className={`min-h-11 px-3 py-2 rounded-xl border text-xs font-medium transition-all ${form.budget === b ? "border-blue-500 bg-blue-50 text-blue-700 font-bold" : "border-gray-200 text-gray-500 hover:border-gray-300"}`}>
                              {b}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label htmlFor="contact-message" className="block text-xs font-bold text-gray-700 mb-1.5">추가 문의 사항</label>
                        <textarea id="contact-message" rows={3} maxLength={INQUIRY_LIMITS.message} value={form.message}
                          onChange={(e) => setForm({ ...form, message: e.target.value })}
                          placeholder="현재 상황, 가장 큰 고민, 기대하는 결과 등을 자유롭게 적어주세요"
                          className="w-full px-4 py-3 rounded-xl border border-gray-200 text-base focus:outline-none focus:border-[var(--w-primary)] focus:ring-[3px] focus:ring-[rgba(0,102,255,0.12)] transition resize-none placeholder:text-gray-300" />
                      </div>

                      {selectedGoals.length > 0 && (
                        <div className="bg-gray-50 rounded-xl p-3 text-xs text-gray-500">
                          <span className="font-bold text-gray-700">선택한 목표: </span>
                          {selectedGoals.join(", ")}
                        </div>
                      )}

                      {/* 제출 전 보증 */}
                      <div className="bg-blue-50 border border-blue-100 rounded-xl px-4 py-3 flex items-start gap-3">
                        <CheckCircle2 size={14} className="text-blue-500 shrink-0 mt-0.5" strokeWidth={2.5} />
                        <div>
                          <p className="text-xs font-bold text-blue-800">제출하셔도 아무런 계약 의무가 없습니다</p>
                          <p className="text-[11px] text-blue-600 mt-0.5">분석 리포트와 전략을 먼저 확인하신 후 진행 여부를 결정하세요</p>
                        </div>
                      </div>

                      {submitError && <p role="alert" className="text-sm text-red-700">{submitError}</p>}
                      {process.env.NEXT_PUBLIC_RECEIPT_OPTION==="yes" && <label className="flex items-start gap-2 text-sm py-3"><input type="checkbox" checked={receiptRequested} onChange={e=>setReceipt(e.target.checked)}/> (선택) 상담 접수 안내 문자 1회 받기 · 본인 번호만 입력해 주세요.</label>}
                  <button type="submit" disabled={loading}
                        className="w-full flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-bold text-base transition-colors shadow-sm">
                        {loading ? (
                          <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />처리 중...</>
                        ) : (
                          <><Send size={15} />무료 전략 진단 신청하기</>
                        )}
                      </button>

                      <p className="text-xs text-gray-400 text-center">상담 비용 없음 · 계약 강요 없음 · 대표가 직접 연락</p>
                    </form>
                  </div>
                )}

                {/* Done */}
                {step === "done" && (
                  <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 text-center">
                    <div className="w-16 h-16 rounded-2xl bg-blue-600 flex items-center justify-center mx-auto mb-5 shadow-md">
                      <CheckCircle2 size={28} className="text-white" strokeWidth={2} />
                    </div>
                    <h2 className="text-xl font-black text-gray-900 mb-2">신청이 완료됐습니다</h2>
                    <p className="text-gray-500 text-sm leading-relaxed mb-4">
                      <span className="font-black text-gray-800">{form.name || "대표님"}</span>, 소중한 신청 감사합니다.<br />
                      신청은 24시간 접수되며, <span className="font-semibold text-blue-600">하랑 대표가 직접</span> 확인하고 연락드립니다.
                    </p>

                    <KakaoSendNotice href={kakaoUrl || "https://pf.kakao.com/_MuUkG/chat"} copied={kakaoCopied} />

                    {/* 다음 단계 안내 */}
                    <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 mb-6 text-left">
                      <p className="text-xs font-bold text-blue-600 mb-2 uppercase tracking-wider">앞으로의 과정</p>
                      <ol className="space-y-1.5">
                        {["대표가 신청 내용 확인 후 연락드립니다", "20~30분 무료 전략 상담 진행", "업종·경쟁사 분석 리포트 전달", "필요한 작업과 항목별 견적 안내"].map((s, i) => (
                          <li key={i} className="flex items-center gap-2.5 text-xs text-gray-600">
                            <span className="w-4 h-4 rounded-full bg-blue-600 text-white text-[11px] font-black flex items-center justify-center shrink-0">{i + 1}</span>
                            {s}
                          </li>
                        ))}
                      </ol>
                    </div>

                    <p className="text-xs text-gray-500 mb-4">급하신 경우 아래로 바로 연락주세요</p>
                    <div className="flex flex-col sm:flex-row gap-3 justify-center mb-5">
                      <a href="https://pf.kakao.com/_MuUkG/chat" target="_blank" rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-yellow-400 text-gray-900 font-bold text-sm hover:bg-yellow-300 transition-colors">
                        <MessageCircle size={15} />카카오톡 바로 상담
                      </a>
                      <a href="tel:010-7905-3788" className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gray-900 text-white font-bold text-sm hover:bg-gray-800 transition-colors">
                        <Phone size={15} />010-7905-3788
                      </a>
                    </div>
                    <div className="flex justify-center items-center gap-1.5">
                      <Handshake size={13} className="text-blue-400" strokeWidth={2.5} />
                      <p className="text-xs text-gray-500">10년 경력 누적 500건 프로젝트</p>
                    </div>
                  </div>
                )}

                {/* 서버 접수가 확인되지 않았을 때 입력을 보존하고 직접 연락 수단을 준다. */}
                {step === "blocked" && (
                  <div className="bg-white rounded-2xl p-8 shadow-sm border border-orange-200 text-center">
                    <div className="w-16 h-16 rounded-2xl bg-orange-500 flex items-center justify-center mx-auto mb-5 shadow-md">
                      <AlertCircle size={28} className="text-white" strokeWidth={2} />
                    </div>
                    <h2 className="text-xl font-black text-gray-900 mb-2">접수 완료를 확인하지 못했습니다</h2>
                    <p className="text-gray-500 text-sm leading-relaxed mb-5">
                      {submitError}<br />
                      <span className="font-semibold text-gray-800">입력한 내용은 유지됩니다.</span> 카카오톡에서는 내용을 확인하고 보내기를 눌러 주세요.
                    </p>

                    <div className="flex flex-col sm:flex-row gap-3 justify-center mb-5">
                      <a href={kakaoUrl || "https://pf.kakao.com/_MuUkG/chat"} target="_blank" rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-yellow-400 text-gray-900 font-bold text-sm hover:bg-yellow-300 transition-colors">
                        <MessageCircle size={15} />카카오톡으로 보내기
                      </a>
                      <a href="tel:010-7905-3788"
                        className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gray-900 text-white font-bold text-sm hover:bg-gray-800 transition-colors">
                        <Phone size={15} />010-7905-3788
                      </a>
                    </div>

                    <button type="button" onClick={() => setStep("form")}
                      className="min-h-11 text-xs text-gray-500 underline underline-offset-2 hover:text-gray-700">
                      입력한 내용으로 다시 시도
                    </button>
                  </div>
                )}
              </div>

              {/* Sidebar */}
              <div className="space-y-4">
                {/* Direct contact */}
                <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                  <h3 className="font-bold text-gray-900 text-sm mb-4">지금 바로 연락하기</h3>
                  <div className="space-y-2.5">
                    <a href="https://pf.kakao.com/_MuUkG/chat" target="_blank" rel="noopener noreferrer"
                      className="flex items-center gap-3 p-3.5 rounded-xl bg-yellow-50 hover:bg-yellow-100 transition-colors group">
                      <div className="w-9 h-9 rounded-xl bg-yellow-400 flex items-center justify-center shadow-sm shrink-0">
                        <MessageCircle size={16} className="text-gray-900" strokeWidth={2.5} />
                      </div>
                      <div className="flex-1">
                        <div className="font-bold text-gray-900 text-sm">카카오톡 채널</div>
                        <div className="text-xs text-gray-500">하루 이내 답변</div>
                      </div>
                      <ArrowRight size={13} className="text-gray-500 group-hover:text-yellow-500 transition-colors" />
                    </a>
                    <a href="tel:010-7905-3788"
                      className="flex items-center gap-3 p-3.5 rounded-xl bg-blue-50 hover:bg-blue-100 transition-colors group">
                      <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center shadow-sm shrink-0">
                        <Phone size={16} className="text-white" strokeWidth={2.5} />
                      </div>
                      <div className="flex-1">
                        <div className="font-bold text-gray-900 text-sm">010-7905-3788</div>
                        <div className="text-xs text-gray-600">평일 09:00~18:00</div>
                      </div>
                      <ArrowRight size={13} className="text-gray-600 group-hover:text-blue-500 transition-colors" />
                    </a>
                    <a href="mailto:harangmarketing@naver.com"
                      className="flex items-center gap-3 p-3.5 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors group">
                      <div className="w-9 h-9 rounded-xl bg-gray-600 flex items-center justify-center shadow-sm shrink-0">
                        <Mail size={16} className="text-white" strokeWidth={2.5} />
                      </div>
                      <div className="flex-1">
                        <div className="font-bold text-gray-900 text-sm">이메일 문의</div>
                        <div className="text-xs text-gray-500 truncate">harangmarketing@naver.com</div>
                      </div>
                      <ArrowRight size={13} className="text-gray-500 group-hover:text-gray-700 transition-colors" />
                    </a>
                  </div>
                </div>

                {/* Address */}
                <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-xl bg-slate-600 flex items-center justify-center shadow-sm shrink-0">
                      <MapPin size={15} className="text-white" strokeWidth={2.5} />
                    </div>
                    <div>
                      <div className="font-bold text-gray-900 text-sm mb-1">주소</div>
                      <p className="text-xs text-gray-500 leading-relaxed">
                        경기 고양시 일산동구 장백로19<br />더루벤투스카운티 501호
                      </p>
                    </div>
                  </div>
                </div>

                {/* Industry results mini · 광고 착지 화면이라 순위 사례 스위치를 따른다 (lib/landing-gate.ts) */}
                {LANDING_RANK_PROOF && (
                  <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                    <h4 className="font-bold text-gray-900 text-sm mb-3">업종별 순위 계측 기록</h4>
                    <div className="space-y-2.5">
                      {[
                        { ind: "음식점·식당", industry: "음식점" },
                        { ind: "청소·시설관리", industry: "청소" },
                        { ind: "카페·베이커리", industry: "카페" },
                        { ind: "의원·치과", industry: "치과", clinic: true },
                      ].flatMap((row) => {
                        const r = best(row.industry);
                        if (!r) return [];
                        return [
                          <div key={row.ind} className="flex items-center gap-2">
                            <div className="flex-1 min-w-0">
                              <div className="text-xs font-bold text-gray-800 truncate">{row.ind}</div>
                              <div className="text-[11px] text-gray-600">{r.keyword}</div>
                            </div>
                            <div className="shrink-0 px-2.5 py-1 rounded-lg border text-[11px] font-black text-blue-700 bg-blue-50 border-blue-100 tabular-nums">
                              {row.clinic
                                ? (r.heldPage1 ? `${r.days}일 계측 동안 1페이지 · 확인 순위 ${r.to}위` : `${r.days}일 계측 · 시작 ${r.from}위 · 확인 ${r.to}위`)
                                : `${r.days}일 계측 ${fmt(r)}`}
                            </div>
                          </div>,
                        ];
                      })}
                    </div>
                  </div>
                )}

                {/* What you get */}
                <div className="bg-blue-600 rounded-2xl p-5">
                  <h4 className="font-bold text-white text-sm mb-3">무료 진단에서 받는 것</h4>
                  <ul className="space-y-2">
                    {["업종·경쟁사 현황 분석", "최적 마케팅 채널 추천", "현실적인 목표 기간 안내", "우선할 작업과 제외할 항목", "예산별 우선순위 가이드"].map((item) => (
                      <li key={item} className="flex items-center gap-2 text-xs text-blue-50">
                        <CheckCircle2 size={12} className="text-blue-300 shrink-0" strokeWidth={2.5} />
                        {item}
                      </li>
                    ))}
                  </ul>
                  <Link
                    href="/free-check"
                    className="mt-4 flex items-center justify-center gap-1.5 min-h-11 rounded-xl bg-white text-blue-700 text-sm font-bold hover:bg-blue-50 transition-colors"
                  >
                    <Search size={14} strokeWidth={2.5} /> 업체명으로 바로 진단해 보기
                  </Link>
                </div>

              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
