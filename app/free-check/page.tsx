"use client";

import Film14 from "@/app/components/Film14";
import "./diagnosis-needs.css";
import { diagnosisRoutes } from "../lib/diagnosis-route";
import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  CalendarDays, SlidersHorizontal, ArrowUpRight, CheckCircle2, ArrowRight, Phone, MessageCircle,
  Search, TrendingUp, Star, Shield, Clock,
  MapPin, BarChart3, AlertCircle, Handshake, Store, FileText, Loader2,
} from "lucide-react";

import { best, fmt } from "../lib/rank-records";
import { LANDING_RANK_PROOF } from "../lib/landing-gate";
import { GA_EVENTS, newEventId } from "../components/Analytics";
import { attributionLabel } from "../lib/attribution";
import KakaoSendNotice from "../components/KakaoSendNotice";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { INQUIRY_LIMITS, submitInquiry, validateInquiryInput } from "../lib/inquiry-submission";

const CHECKS = [
  { icon: MapPin, label: "플레이스 10칸 점검", desc: "영업시간부터 결제수단까지 칸마다 채워졌는지" },
  { icon: Search, label: "손님이 찾는 말", desc: "키워드마다 실제 월 검색량과 휴대폰 비중" },
  { icon: Star, label: "같은 검색 결과의 가게와 차이", desc: "리뷰 수와 사진 수를 나란히" },
  { icon: BarChart3, label: "채널 현황", desc: "플레이스 · 블로그 · 인스타 · 당근 · 홈페이지" },
  { icon: TrendingUp, label: "먼저 할 일 순서", desc: "5분 · 하루 · 한 달로 나눠서" },
];

/*
 * 리포트 예시. 시안이고 업체명과 숫자는 가상이다 (C-52 · 실제 업체 이름을 쓰지 않는다).
 * 칸과 순서는 harang-diagnosis-report 스킬의 양식과 같다. 양식이 바뀌면 여기도 같이 고친다.
 */
const SAMPLE = {
  name: "○○필라테스 A",
  headline: "가격표 칸이 비어 있습니다. 수업 이름과 시작 가격을 넣는 일이 가장 먼저입니다.",
  bar: [
    { label: "잘 돼 있음", n: 5, color: "bg-[var(--w-primary)]", text: "text-[var(--w-primary)]" },
    { label: "손볼 곳", n: 3, color: "bg-amber-400", text: "text-amber-600" },
    { label: "비어 있음", n: 2, color: "bg-red-500", text: "text-red-500" },
  ],
  todos: [
    { when: "5분", todo: "가격표에 수업 이름과 시작 가격을 넣습니다", check: "플레이스 홈에 가격이 보입니다" },
    { when: "하루", todo: "최근 리뷰 10건에 답글을 답니다", check: "리뷰 맨 위 10건에 답글이 붙어 있습니다" },
    { when: "한 달", todo: "동네 이름이 들어간 키워드로 글을 쌓습니다", check: "검색 첫 화면에 가게 이름이 든 글이 보입니다" },
  ],
};

/** /api/free-check/instant 응답 · 단계마다 따로 비어 있을 수 있다 */
type Instant = {
  measuredAt: string;
  place: { status: "ok"; name: string; category: string; address: string } | { status: "not_found" | "unavailable" };
  keywords:
    | { status: "ok"; items: { keyword: string; pc: number | null; mobile: number | null; total: number; use: string }[] }
    | { status: "unavailable" | "skipped" };
  blog: { status: "ok"; total: number } | { status: "unavailable" };
};
const n = (v: number) => v.toLocaleString("ko-KR");

/*
 * 숫자 정본은 app/lib/rank-records.ts — 손으로 고치지 않는다.
 * 이 주석을 달아 놓고도 아래 세 줄을 손으로 적어 뒀고, 스냅샷이 바뀌자 둘이 틀린 값이 됐다.
 * 그래서 적는 자리를 없앴다. 업종만 고르고 숫자는 RECORDS 가 만든다.
 */
const CASES = [
  { category: "음식점", industry: "음식점" },
  { category: "청소", industry: "청소" },
  { category: "카페", industry: "카페" },
].flatMap((c) => {
  const r = best(c.industry);
  if (!r) return [];
  return [
    {
      category: c.category,
      loc: r.keyword,
      result: r.to === 1 ? "플레이스 1위" : "플레이스 1페이지",
      period: `${r.days}일 계측`,
      metric: fmt(r),
    },
  ];
});

const STEPS = [
  { n: "1", text: "업체명과 지역을 넣으면 주요 키워드를 바로 보여 드립니다" },
  { n: "2", text: "1영업일 내 진단 리포트를 링크 한 장으로 전송" },
  { n: "3", text: "상담을 원하시면 우선순위와 예산에 맞춰 개별 견적 안내" },
];

const needs = [
  {
    "id": "time",
    "label": "홍보할 시간이 없어요",
    "short": "시간이 부족해요",
    "headline": "퇴근 후 글 쓰는 시간을 줄이세요",
    "detail": "영업 중 찍어 둔 사진으로 글을 만들 수 있는지 먼저 봅니다. 새 촬영이 필요 없다면 원고와 게시만 맡기세요.",
    "service": "블로그 운영",
    "path": "blog-marketing"
  },
  {
    "id": "start",
    "label": "뭘 먼저 할지 모르겠어요",
    "short": "처음이라 막막해요",
    "headline": "가장 늘리고 싶은 문의부터 정해요",
    "detail": "단체 예약이 목표라면 손님이 좌석 사진과 예약 방법을 찾을 수 있는지 살펴봅니다. 정보가 빠져 있다면 광고 전에 채울 수 있어요.",
    "service": "플레이스 관리",
    "path": "place"
  },
  {
    "id": "partner",
    "label": "실행을 맡길 팀이 필요해요",
    "short": "실행할 팀이 필요해요",
    "headline": "직접 정한 방향을 작업 목록으로 바꿔요",
    "detail": "이미 정한 기획과 일정을 바탕으로 촬영할 장면, 받을 파일과 검수 시점을 정합니다. 기존에 잘되는 업무는 그대로 두세요.",
    "service": "매장 촬영",
    "path": "photo"
  },
  {
    "id": "trust",
    "label": "지난 대행이 아쉬웠어요",
    "short": "맡긴 일이 안 보여요",
    "headline": "맡기기 전에 보고 방식부터 확인하세요",
    "detail": "지난달 보고서에서 확인이 어려웠던 항목을 알려주세요. 게시 주소와 변경 내역, 실제 문의 중 어떤 자료를 함께 볼지 정합니다.",
    "service": "광고 운영",
    "path": "naver-ads"
  },
  {
    "id": "routine",
    "label": "매번 챙기는 일이 버거워요",
    "short": "반복 업무가 버거워요",
    "headline": "매번 다시 설명하는 일을 줄여요",
    "detail": "반복해서 올리는 소식은 미리 일정을 잡고, 가격 변경이나 휴무처럼 확인이 필요한 내용은 따로 모아봅니다.",
    "service": "인스타그램 관리",
    "path": "instagram"
  },
  {
    "id": "growth",
    "label": "방문은 늘어도 문의가 적어요",
    "short": "문의가 늘지 않아요",
    "headline": "손님이 문의하기까지 한 번 따라가요",
    "detail": "광고에서 본 상품을 첫 화면에서 찾을 수 있는지, 휴대폰에서 예약 버튼이 보이는지 확인합니다. 바꾼 뒤 문의 수를 비교해요.",
    "service": "홈페이지 제작",
    "path": "homepage"
  },
  {
    "id": "partial",
    "label": "일부만 맡기고 싶어요",
    "short": "일부만 맡길래요",
    "headline": "필요한 작업만 골라 비용을 확인하세요",
    "detail": "메뉴 사진만 필요하다면 메뉴 수와 사용할 곳부터 알려주세요. 직접 작성하실 소개 글과 매월 관리 업무는 견적에서 뺄 수 있어요.",
    "service": "메뉴 사진 촬영",
    "path": "photo"
  },
  {
    "id": "open",
    "label": "개업을 준비하고 있어요",
    "short": "개업 준비 중이에요",
    "headline": "오픈 날짜에서 거꾸로 일정을 잡아요",
    "detail": "간판이 나오기 전에는 매장명과 위치, 영업시간을 정리합니다. 인테리어가 끝나면 매장 사진을 찍고 첫 방문 안내를 준비해요.",
    "service": "플레이스 관리",
    "path": "place"
  }
] as const;
type Need = (typeof needs)[number];
function listenNeed(refresh: () => void) {
  window.addEventListener("popstate", refresh);
  window.addEventListener("harang-need", refresh);
  return () => {
    window.removeEventListener("popstate", refresh);
    window.removeEventListener("harang-need", refresh);
  };
}

function readVia() {
  return new URLSearchParams(window.location.search).get("via") || "";
}

function readNeed() {
  return new URLSearchParams(window.location.search).get("need") || "";
}

function chooseNeed(id: string) {
  const url = new URL(window.location.href);
  if (id) url.searchParams.set("need", id);
  else url.searchParams.delete("need");
  url.hash = "needs";
  window.history.replaceState(window.history.state, "", url);
  window.dispatchEvent(new Event("harang-need"));
}

const needIcons = [Clock, Search, Handshake, FileText, CalendarDays, TrendingUp, SlidersHorizontal, Store];

function NeedsPanel({ active, via }: { active?: Need; via?: (typeof diagnosisRoutes)[number] }) {
  const query = new URLSearchParams({mode: "quick", service: via ? via.title + (active ? " (" + active.label + ")" : " 맞춤 상담") : active ? active.service + " (" + active.label + ")" : "마케팅 상담"});
  return (
    <section className="hm-needs" id="needs" aria-labelledby="needs-title">
      <div className="hm-choices">
        <p className="hm-eyebrow">{via ? via.title + " 맞춤 진단" : "맞춤 진단"} <span>선택 사항</span></p>
        <h2 id="needs-title">어떤 고민이 있으세요?</h2>
        <div role="group" aria-label="지금 가장 가까운 상황">
          {needs.map((item,i) => {
            const Icon = needIcons[i];
            return <button key={item.id} type="button" aria-pressed={active === item} aria-controls="need-result"
              onClick={() => chooseNeed(active === item ? "" : item.id)}>
              <Icon size={18} aria-hidden="true" />{item.short}
            </button>;
          })}
        </div>
      </div>
      <div id="need-result" className="hm-result" aria-live="polite" aria-atomic="true">
        <p className="hm-eyebrow">{active?.label ?? via?.hook ?? "내 가게에 맞는 첫 단계"}</p>
        <h3>{active?.headline ?? via?.copy ?? "가장 가까운 상황을 골라보세요"}</h3>
        <p>{active?.detail ?? "지금 먼저 할 일과 도움받을 수 있는 서비스를 안내해 드려요. 선택하지 않아도 매장 진단을 바로 시작할 수 있어요."}</p>
        <div className="hm-links">
          <a href="#instant">매장 진단 시작하기 <ArrowRight size={17} aria-hidden="true" /></a>
          <Link href={"/contact?" + query.toString() + "#consult-start"} prefetch={false}>바로 상담하기</Link>
        </div>
        {active && <Link className="hm-related" href={"/services/" + active.path} prefetch={false}>{active.service} 자세히 보기 <ArrowUpRight size={14} aria-hidden="true" /></Link>}
      </div>
    </section>
  );
}

export default function FreeCheckPage() {
  const needId = useSyncExternalStore(listenNeed, readNeed, () => "");
  const activeNeed = needs.find(item => item.id === needId);
  const viaKey = useSyncExternalStore(listenNeed, readVia, () => "");
  const via = diagnosisRoutes.find(item => item.key === viaKey);
  const concern = [via && "유입 페이지: " + via.title, activeNeed && "상담 고민: " + activeNeed.label].filter(Boolean).join("\n");
  const [name, setName] = useState("");
  const [links,setLinks]=useState({channel:"",homepage:"",keyword:""});
  const [shop, setShop] = useState("");
  const [region, setRegion] = useState("");
  const [trap, setTrap] = useState("");
  const [diag, setDiag] = useState<Instant | null>(null);
  const [diagLoading, setDiagLoading] = useState(false);
  const [diagError, setDiagError] = useState("");
  // 기존 접수(/api/contact · 카톡)에 넘기는 매장 정보 · 업체명은 다시 묻지 않는다
  const business = [shop.trim(), region.trim() && `지역 ${region.trim()}`, diag?.place.status === "ok" ? diag.place.category : ""]
    .filter(Boolean)
    .join(" · ");

  const runDiag = async (e: React.FormEvent) => {
    e.preventDefault();
    if (diagLoading) return;
    setDiagLoading(true);
    setDiagError("");
    try {
      const res = await fetch("/api/free-check/instant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: shop, region, website: trap }),
        signal: AbortSignal.timeout(25_000),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setDiag(null);
        setDiagError(data.error || "지금은 바로 보여 드리지 못했습니다.");
      } else setDiag(data as Instant);
    } catch {
      setDiag(null);
      setDiagError("지금은 바로 보여 드리지 못했습니다.");
    }
    setDiagLoading(false);
  };
  const [receiptRequested, setReceipt] = useState(false);
  const [phone, setPhone] = useState("");
  const [rank, setRank] = useState("");
  const [sent, setSent] = useState(false);
  // 서버 접수를 확인하지 못한 상태. 카카오 창 열림만으로 완료라고 하지 않는다.
  const [blocked, setBlocked] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [kakaoUrl, setKakaoUrl] = useState("");
  // 신청 내용을 손님 클립보드에 복사했는지 · 완료 화면이 붙여넣기 안내를 붙일지 정한다
  const [kakaoCopied, setKakaoCopied] = useState(false);
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sending) return;
    setSubmitError("");
    if (!shop.trim()) {
      setDiagError("위 칸에 업체명을 먼저 넣어 주세요.");
      document.getElementById("check-shop")?.focus();
      return;
    }
    const valid = validateInquiryInput({ name, phone });
    if (!valid.ok) {
      setSubmitError(valid.error);
      return;
    }
    setSending(true);
    const rankInfo = rank ? `\n현재 플레이스 순위: ${rank}위권` : "";
    const plain = `[무료 진단 신청]\n대표님 성함: ${name}\n매장명·업종: ${business}\n연락처: ${phone}${rankInfo}${concern ? "\n" + concern : ""}`;
    const msg = encodeURIComponent(plain);
    // 채널 주소의 text 미리 채우기는 카카오가 보장하지 않는다. 붙여넣기로도 보낼 수 있게 같은 내용을 복사해 둔다
    navigator.clipboard?.writeText(plain).then(
      () => setKakaoCopied(true),
      () => setKakaoCopied(false)
    );

    // 카카오 창은 보조 상담 경로다. 창이 막혀도 서버 접수는 계속한다.
    const kakaoLink = `https://pf.kakao.com/_MuUkG/chat?text=${msg}`;
    setKakaoUrl(kakaoLink);
    try { window.open(kakaoLink, "_blank", "noopener,noreferrer"); } catch { /* 인앱 브라우저 제한 */ }

    /* 서버 접수 (저장 + 알림).
       예전에는 이 길이 아예 없어서 카톡 창이 막히면 접수 경로가 0 개였다. */
    // 픽셀과 서버 전환이 같은 신청을 하나로 세도록 같은 id 를 쓴다
    const eventId = newEventId();
    const result = await submitInquiry({
      receiptRequested,
      name,
      phone,
      industry: business,
      business: shop.trim(), ...links,
      diagnosis: diag ? JSON.stringify({
        date: diag.measuredAt,
        candidate: diag.place.status==="ok"?diag.place.name.slice(0,80):"",
        category: diag.place.status==="ok"?diag.place.category.slice(0,100):"",
        blog: diag.blog.status==="ok"?diag.blog.total:null,
        keywords: diag.keywords.status==="ok"?diag.keywords.items.slice(0,8).map(k=>({ keyword:k.keyword.slice(0,70),pc:k.pc,mobile:k.mobile })):[]
      }):undefined,
      message: [concern, rankInfo.trim()].filter(Boolean).join("\n"),
      source: attributionLabel() ? `free-check · ${attributionLabel()}` : "free-check",
      eventId,
      website: trap,
    });
    if (result.ok) GA_EVENTS.leadSaved("free-check", attributionLabel() || "direct", eventId);
    else setSubmitError(result.error);

    setSending(false);
    if (!result.ok) {
      setBlocked(true);
      return;
    }
    setSent(true);
  };

  return (
    <>
    <Header />
    {/* 다른 페이지와 같은 머리 · 바탕 (2026-12-10 대표 지시 「기존 홈페이지랑 맞춰서」) */}
    <main className="pt-[104px] md:pt-[108px] bg-[var(--w-blue-99)]">
        <Film14 path="/free-check" />
      <NeedsPanel active={activeNeed} via={via} />
      <div className="max-w-5xl mx-auto px-4 md:px-6 lg:px-8 py-12 md:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-8 lg:gap-12 items-start">

          {/* Left: Info */}
          <div>
            <h1 className="w-section-title text-gray-900 mb-5">
              내 매장,<br /><span className="text-[var(--h-blue)]">무엇부터 바꿀지</span><br />무료로 알려드립니다
            </h1>

            <p className="text-gray-700 text-base md:text-lg leading-relaxed mb-8 max-w-lg">
              손님이 보는 매장 정보를 살펴보고 예약이나 문의 전에 궁금할 내용을 짚습니다.
              지금 고칠 일과 미뤄도 될 일을 나눠 안내하고, 확인하지 못한 수치는 따로 표시합니다.
              진단만 받아보셔도 됩니다.
            </p>
            <a
              href="#instant"
              className="lg:hidden -mt-4 mb-8 inline-flex items-center justify-center gap-2 min-h-11 px-5 py-3 rounded-xl bg-[var(--w-primary)] text-white font-bold text-sm"
            >
              <Search size={15} />업체명으로 바로 진단하기
            </a>

            {/* What we check */}
            <div className="mb-8">
              <p className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-4">진단 항목</p>
              <div className="space-y-3">
                {CHECKS.map((c) => {
                  const Icon = c.icon;
                  return (
                    <div key={c.label} className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-xl bg-[var(--h-blue)] shadow-sm flex items-center justify-center shrink-0">
                        <Icon size={14} className="text-white" strokeWidth={2.5} />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-gray-900">{c.label}</p>
                        <p className="text-sm text-gray-500">{c.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* How it works */}
            <div className="mb-8">
              <p className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-4">진행 방법</p>
              <div className="space-y-2.5">
                {STEPS.map((s) => (
                  <div key={s.n} className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-[var(--w-primary)] flex items-center justify-center text-white font-black text-xs shrink-0">{s.n}</span>
                    <p className="text-sm text-gray-700">{s.text}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* What you get */}
            <div className="mb-8">
              <p className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-4">진단 후 받게 되는 것</p>
              <div className="space-y-2">
                {[
                  "휴대폰에서 바로 열리는 링크 한 장",
                  "가장 먼저 고칠 한 가지와 그 이유",
                  "5분 · 하루 · 한 달로 나눈 할 일과 끝났는지 보는 법",
                  "숫자마다 붙은 잰 날짜",
                  "한 달 뒤 직접 다시 세어 볼 숫자 3개",
                ].map((item) => (
                  <div key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 size={14} className="text-[var(--h-blue)] shrink-0 mt-0.5" strokeWidth={2.5} />
                    <p className="text-sm text-gray-700">{item}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Sample report */}
            <div className="mb-8">
              <p className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-4">리포트는 이렇게 나갑니다</p>
              <div className="bg-white rounded-2xl p-4 md:p-6 shadow-sm border border-gray-200 max-w-xl">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <p className="text-sm font-bold text-gray-500 truncate">{SAMPLE.name} · 마케팅 진단 리포트</p>
                  <span className="shrink-0 text-xs font-bold text-gray-500 bg-gray-100 rounded-lg px-2 py-1">시안 · 가상</span>
                </div>
                <p className="text-base md:text-lg font-bold text-gray-900 leading-snug mb-4">{SAMPLE.headline}</p>
                <div className="flex h-3 rounded-full overflow-hidden bg-gray-100 mb-2">
                  {SAMPLE.bar.map((b) => (
                    <span key={b.label} className={b.color} style={{ width: `${b.n * 10}%` }} />
                  ))}
                </div>
                <div className="flex flex-wrap gap-x-4 gap-y-1 mb-5">
                  {SAMPLE.bar.map((b) => (
                    <span key={b.label} className={`text-sm font-bold ${b.text}`}>{b.label} {b.n}칸</span>
                  ))}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {SAMPLE.todos.map((t) => (
                    <div key={t.when} className="border border-gray-200 rounded-xl p-3">
                      <p className="text-sm font-black text-[var(--w-primary)] mb-1.5">{t.when} 안에 되는 일</p>
                      <p className="text-sm font-semibold text-gray-900 leading-snug">{t.todo}</p>
                      <p className="text-sm text-gray-500 mt-1.5 leading-snug">끝났는지 보는 법 : {t.check}</p>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-gray-500 mt-4">시안 화면입니다. 업체명과 숫자는 가상입니다.</p>
              </div>
            </div>

            {/* Cases · 광고 착지 화면이라 순위 사례 스위치를 따른다 (lib/landing-gate.ts) */}
            {LANDING_RANK_PROOF && CASES.length > 0 && (
              <div>
                <p className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-4">진단 후 진행 기록</p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {CASES.map((c) => (
                    <div key={c.category} className="bg-white border border-gray-200 rounded-xl p-3 shadow-sm">
                      <div className="flex items-center gap-1.5 mb-1.5">
                        <span className="text-sm font-bold text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded">{c.category}</span>
                        <span className="text-sm text-gray-500">{c.loc}</span>
                      </div>
                      <p className="font-black text-gray-900 text-sm">{c.result}</p>
                      <p className="text-sm text-blue-700 font-bold mt-0.5">{c.metric} · {c.period}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right: Form */}
          <div className="lg:sticky lg:top-6">
            {blocked ? (
              <div className="bg-white rounded-2xl p-8 text-center shadow-sm border border-gray-200">
                <div className="w-16 h-16 rounded-2xl bg-orange-500 flex items-center justify-center mx-auto mb-4 shadow-lg">
                  <AlertCircle size={28} className="text-white" strokeWidth={2} />
                </div>
                <h2 className="text-xl font-black text-gray-900 mb-2">접수 완료를 확인하지 못했습니다</h2>
                <p className="text-gray-500 text-sm mb-5 leading-relaxed">
                  {submitError}<br />
                  <span className="font-semibold text-gray-800">입력한 내용은 유지됩니다.</span> 카카오톡에서는 내용을 확인하고 보내기를 눌러 주세요.
                </p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <a href={kakaoUrl || "https://pf.kakao.com/_MuUkG/chat"} target="_blank" rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 min-h-11 px-5 py-3 rounded-xl bg-yellow-400 text-gray-900 font-bold text-sm hover:bg-yellow-300 transition-colors">
                    <MessageCircle size={15} />카카오톡으로 보내기
                  </a>
                  <a href="tel:010-7905-3788"
                    className="inline-flex items-center justify-center gap-2 min-h-11 px-5 py-3 rounded-xl bg-gray-900 text-white font-bold text-sm hover:bg-gray-800 transition-colors">
                    <Phone size={15} />010-7905-3788
                  </a>
                </div>
                <button type="button" onClick={() => setBlocked(false)} className="min-h-11 mt-4 text-sm text-gray-600 underline underline-offset-2">
                  입력한 내용으로 다시 시도
                </button>
              </div>
            ) : sent ? (
              <div className="bg-white rounded-2xl p-8 text-center shadow-sm border border-gray-200">
                <div className="w-16 h-16 rounded-2xl bg-[var(--w-primary)] flex items-center justify-center mx-auto mb-4 shadow-lg">
                  <CheckCircle2 size={28} className="text-white" strokeWidth={2} />
                </div>
                <h2 className="text-xl font-black text-gray-900 mb-2">신청 완료!</h2>
                <p className="text-gray-500 text-sm mb-6">홈페이지에 신청 내용이 저장됐습니다.<br />접수는 24시간 받고, 하랑 대표가 직접 확인해 연락드립니다.</p>
                <KakaoSendNotice href={kakaoUrl || "https://pf.kakao.com/_MuUkG/chat"} copied={kakaoCopied} />
                <Link
                  href="/"
                  className="inline-flex items-center gap-2 min-h-11 md:min-h-0 text-blue-600 font-bold text-sm hover:underline"
                >
                  홈으로 돌아가기 <ArrowRight size={13} />
                </Link>
              </div>
            ) : (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                {/* Form header */}
                <div className="bg-[var(--w-primary)] px-6 py-5">
                  <div className="flex items-center gap-1.5 mb-2">
                    <Handshake size={12} className="text-yellow-300" strokeWidth={2.5} />
                    <span className="text-blue-100 text-sm">10년 경력 누적 500건 프로젝트</span>
                  </div>
                  <h2 className="text-white font-black text-lg leading-tight">무료 플레이스 진단 신청</h2>
                  <p className="text-blue-100 text-sm mt-1">비용 0원 · 계약 강요 없음 · 1영업일 내 결과</p>
                </div>

                {/* 1단계 · 업체명과 지역만으로 바로 보여 준다 */}
                <form id="instant" style={{scrollMarginTop:112}} onSubmit={runDiag} className="p-6 space-y-4 border-b border-gray-100 scroll-mt-6">
                  {activeNeed && <div className="hm-summary">{activeNeed.label}<a href="#needs">변경</a></div>}
                  <p className="text-sm font-black text-gray-900">1. 업체명으로 바로 진단</p>
                  <div>
                    <label htmlFor="check-shop" className="block text-sm font-bold text-gray-700 mb-1.5">업체명</label>
                    <input
                      id="check-shop"
                      type="text"
                      value={shop}
                      onChange={(e) => { setShop(e.target.value); setDiag(null); }}
                      placeholder="예: ○○필라테스 A"
                      autoComplete="organization"
                      maxLength={40}
                      disabled={diagLoading}
                      required
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 text-base text-gray-800 placeholder-gray-400 focus:outline-none focus:border-[var(--w-primary)] focus:ring-[3px] focus:ring-[rgba(0,102,255,0.12)] transition-colors"
                    />
                  </div>
                  <div>
                    <label htmlFor="check-region" className="block text-sm font-bold text-gray-700 mb-1.5">지역 (동 또는 역)</label>
                    <input
                      id="check-region"
                      type="text"
                      value={region}
                      onChange={(e) => { setRegion(e.target.value); setDiag(null); }}
                      placeholder="예: 상동"
                      maxLength={20}
                      disabled={diagLoading}
                      required
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 text-base text-gray-800 placeholder-gray-400 focus:outline-none focus:border-[var(--w-primary)] focus:ring-[3px] focus:ring-[rgba(0,102,255,0.12)] transition-colors"
                    />
                  </div>
                  {/* 봇 트랩 · 사람 눈에는 안 보인다 */}
                  <input
                    type="text"
                    name="website"
                    value={trap}
                    onChange={(e) => setTrap(e.target.value)}
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                    className="hidden"
                  />
                  <button
                    type="submit"
                    disabled={diagLoading}
                    className="w-full min-h-11 py-3.5 rounded-xl bg-[var(--w-primary)] hover:bg-[var(--w-primary-strong)] disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-black text-sm transition-colors shadow-sm flex items-center justify-center gap-2"
                  >
                    {diagLoading ? <><Loader2 size={15} className="animate-spin" />재는 중</> : <>바로 진단하기 <Search size={15} /></>}
                  </button>

                  <div aria-live="polite">
                    {diagError && !diag && (
                      <p className="text-sm text-gray-600 leading-relaxed bg-gray-50 rounded-lg p-3">
                        {diagError} 연락처를 남기시면 직접 재서 보내드립니다.
                      </p>
                    )}
                    {diag && <InstantResult d={diag} />}
                  </div>
                </form>

                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                  <p className="text-sm font-black text-gray-900 leading-snug">
                    2. 플레이스 10칸 점검까지 들어간 전체 리포트를 1영업일 안에 링크로 받기
                  </p>
                  <div>
                    <label htmlFor="check-name" className="block text-sm font-bold text-gray-700 mb-1.5">대표님 성함</label>
                    <input
                      id="check-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="홍길동"
                      autoComplete="name"
                      maxLength={INQUIRY_LIMITS.name}
                      required
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 text-base text-gray-800 placeholder-gray-400 focus:outline-none focus:border-[var(--w-primary)] focus:ring-[3px] focus:ring-[rgba(0,102,255,0.12)] transition-colors"
                    />
                  </div>
                  <div>
                    <label htmlFor="check-phone" className="block text-sm font-bold text-gray-700 mb-1.5">연락처</label>
                    <input
                      id="check-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="010-0000-0000"
                      autoComplete="tel"
                      inputMode="tel"
                      maxLength={INQUIRY_LIMITS.phone}
                      required
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 text-base text-gray-800 placeholder-gray-400 focus:outline-none focus:border-[var(--w-primary)] focus:ring-[3px] focus:ring-[rgba(0,102,255,0.12)] transition-colors"
                    />
                  </div>
                  <div>
                    <label htmlFor="check-rank" className="block text-sm font-bold text-gray-700 mb-1.5">
                      현재 플레이스 순위 <span className="text-gray-500 font-normal">(선택)</span>
                    </label>
                    <div className="relative">
                      <input
                        id="check-rank"
                        type="number"
                        value={rank}
                        onChange={(e) => setRank(e.target.value)}
                        placeholder="예: 15"
                        min="1"
                        inputMode="numeric"
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 text-base text-gray-800 placeholder-gray-400 focus:outline-none focus:border-[var(--w-primary)] focus:ring-[3px] focus:ring-[rgba(0,102,255,0.12)] transition-colors"
                      />
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-gray-500">위</span>
                    </div>
                    <p className="text-sm text-gray-600 mt-1">모르시면 비워두셔도 됩니다</p>
                  </div>

                  {/* Trust indicators */}
                  <div className="flex flex-col gap-1.5 py-1">
                    {[
                      { icon: Shield, text: "개인정보는 상담 목적으로만 사용됩니다" },
                      { icon: Clock, text: "카카오톡 24시간 접수" },
                      { icon: AlertCircle, text: "계약·비용 강요 일절 없음" },
                    ].map(({ icon: Icon, text }) => (
                      <div key={text} className="flex items-center gap-1.5 text-sm text-gray-500">
                        <Icon size={10} className="text-gray-500" strokeWidth={2.5} />
                        {text}
                      </div>
                    ))}
                  </div>

                  <details className="my-3 text-sm"><summary className="cursor-pointer font-bold">매장 주소와 검색어 추가 (선택)</summary>
{(['channel','homepage','keyword'] as const).map((k,i)=><label key={k} className="block my-2">{['네이버 플레이스 주소','홈페이지 주소','대표 검색어'][i]}<input className="block w-full border rounded-lg p-3 text-base" maxLength={i===2?60:500} value={links[k]} onChange={e=>setLinks({...links,[k]:e.target.value})}/></label>)}</details>
<p className="text-xs text-gray-600">상담 전후 비교를 위해 공개 플레이스와 홈페이지 화면을 캡처해 내부 보관합니다. 비공개 주소는 입력하지 마세요.</p><p className="text-xs text-gray-600">상담을 신청하면 매장명과 지역으로 공개 검색 결과를 조회하고, 진단 시점의 자료를 저장해 이후 변화와 비교합니다.</p>{submitError && <p role="alert" className="text-sm text-red-700">{submitError}</p>}
                  {process.env.NEXT_PUBLIC_RECEIPT_OPTION==="yes" && <label className="flex items-start gap-2 text-sm py-3"><input type="checkbox" checked={receiptRequested} onChange={e=>setReceipt(e.target.checked)}/> (선택) 상담 접수 안내 문자 1회 받기 · 본인 번호만 입력해 주세요.</label>}
                  <button
                    type="submit"
                    disabled={sending}
                    className="w-full py-3.5 rounded-xl bg-[var(--w-primary)] hover:bg-[var(--w-primary-strong)] disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-black text-sm transition-colors shadow-sm shadow-blue-200 flex items-center justify-center gap-2"
                  >
                    {sending ? "접수하는 중" : "무료 진단 신청하기"} <ArrowRight size={15} />
                  </button>

                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-gray-100" />
                    </div>
                    <div className="relative flex justify-center">
                      <span className="px-3 bg-white text-sm text-gray-500">또는</span>
                    </div>
                  </div>

                  <a
                    href="https://pf.kakao.com/_MuUkG/chat"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-gray-900 font-black text-sm transition-colors flex items-center justify-center gap-2"
                  >
                    <MessageCircle size={15} />
                    카카오로 바로 문의
                  </a>
                </form>

                {/* Bottom badge */}
                <div className="border-t border-gray-100 px-6 py-3 bg-gray-50 flex items-center justify-center gap-4">
                  <span className="flex items-center gap-1 text-sm text-gray-500">
                    <MapPin size={10} className="text-blue-500" strokeWidth={2.5} />
                    전국 어디든
                  </span>
                  <span className="text-sm text-gray-600">10년 경력</span>
                  <span className="text-sm text-gray-600">누적 500건</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
    <Footer />
    </>
  );
}

/** 즉시 진단 결과 · 단계마다 비어 있으면 그 단계만 비었다고 적는다 */
function InstantResult({ d }: { d: Instant }) {
  const p = d.place;
  const k = d.keywords;
  return (
    <div className="mt-1 space-y-4 rounded-xl border border-gray-200 p-4">
      <div className="flex items-start gap-2.5">
        <div className="w-8 h-8 rounded-lg bg-[var(--w-primary)] flex items-center justify-center shrink-0">
          <Store size={14} className="text-white" strokeWidth={2.5} />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-bold text-gray-500">업체 확인</p>
          {p.status === "ok" ? (
            <>
              <p className="text-sm font-bold text-gray-900">{p.name}</p>
              <p className="text-sm text-gray-600">{p.category}</p>
              <p className="text-sm text-gray-500">{p.address}</p>
            </>
          ) : (
            <p className="text-sm text-gray-600 leading-relaxed">
              {p.status === "not_found"
                ? "입력하신 이름과 지역으로는 업체를 찾지 못했습니다. 지역을 동 이름으로 바꿔 보시거나, 아래에 연락처를 남기시면 직접 재서 보내드립니다."
                : "지금은 바로 보여 드리지 못했습니다. 연락처를 남기시면 직접 재서 보내드립니다."}
            </p>
          )}
        </div>
      </div>

      {p.status === "ok" && (
        <div>
          <p className="text-xs font-bold text-gray-500 mb-2">손님이 찾는 말</p>
          {k.status === "ok" && k.items.length > 0 ? (
            <table className="w-full table-fixed text-[13px]">
              <thead>
                <tr className="text-left text-gray-500 border-b border-gray-100">
                  <th className="py-1.5 font-bold w-[38%]">키워드</th>
                  <th className="py-1.5 font-bold text-right">월 검색</th>
                  <th className="py-1.5 font-bold text-right">휴대폰</th>
                  <th className="py-1.5 pl-2 font-bold w-[28%]">쓸 곳</th>
                </tr>
              </thead>
              <tbody>
                {k.items.map((r) => (
                  <tr key={r.keyword} className="border-b border-gray-50 align-top">
                    <td className="py-1.5 font-semibold text-gray-900 break-keep [overflow-wrap:anywhere]">{r.keyword}</td>
                    <td className="py-1.5 text-right text-gray-800">{r.total > 0 ? n(r.total) : "10 미만"}</td>
                    <td className="py-1.5 text-right text-gray-600">
                      {r.total > 0 && r.mobile !== null ? `${Math.round((r.mobile / r.total) * 100)}%` : "-"}
                    </td>
                    <td className="py-1.5 pl-2 text-gray-600 break-keep">{r.use}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="text-sm text-gray-600 leading-relaxed">
              지금은 바로 보여 드리지 못했습니다. 연락처를 남기시면 직접 재서 보내드립니다.
            </p>
          )}
          <p className="text-xs text-gray-500 mt-1.5">월 검색은 네이버 PC와 휴대폰을 더한 최근 한 달 숫자입니다. 맛집이 든 말은 플레이스 대표키워드로 등록되지 않아 블로그에 씁니다.</p>
        </div>
      )}

      <div className="flex items-start gap-2.5">
        <div className="w-8 h-8 rounded-lg bg-[var(--w-primary)] flex items-center justify-center shrink-0">
          <FileText size={14} className="text-white" strokeWidth={2.5} />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-bold text-gray-500">블로그 글 수</p>
          {d.blog.status === "ok" ? (
            <>
              <p className="text-sm font-bold text-gray-900">{n(d.blog.total)}건</p>
              <p className="text-xs text-gray-500">업체명으로 찾은 네이버 블로그 글 수입니다. 이름이 비슷한 다른 글이 섞일 수 있습니다.</p>
            </>
          ) : (
            <p className="text-sm text-gray-600">지금은 바로 보여 드리지 못했습니다.</p>
          )}
        </div>
      </div>

      <p className="text-xs text-gray-500">잰 날짜 {d.measuredAt} · 네이버 공개 검색 기준</p>
    </div>
  );
}
