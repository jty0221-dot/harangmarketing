"use client";

import { useEffect, useState } from "react";
import YouTubeCard from "./YouTubeCard";
import { FALLBACK_LATEST, type YTVideo } from "../lib/youtube-rss";
import { SITE } from "../lib/seo";

// 채널 주소는 app/lib/seo.ts 의 SITE.youtube 한 곳에서만 온다. 구독 버튼은 거기에 확인 창 파라미터만 붙인다.
const CHANNEL_URL = SITE.youtube;
const SUBSCRIBE_URL = `${SITE.youtube}?sub_confirmation=1`;

const YT_ICON = (
  <svg viewBox="0 0 24 24" className="fill-current">
    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
  </svg>
);

const CURRICULUM = [
  {
    step: "STEP 1",
    stepColor: "bg-blue-600",
    videoId: "1oiqvVTtF_w",
    title: "네이버 플레이스 등록부터 SEO 최적화 세팅까지, 이 영상 하나로 종결",
    desc: "플레이스 신규 등록 방법과 정보 정비를 위한 SEO 세팅 완전 정복. 대행사에 맡기기 전 이것만 알아도 됩니다.",
    duration: "11분 43초",
    badge: "플레이스 기초",
  },
  {
    step: "STEP 2",
    stepColor: "bg-blue-600",
    videoId: "owgcIulD8xk",
    title: "네이버 스마트 플레이스 예약·쿠폰·마케팅 메시지 완벽 활용 가이드",
    desc: "1페이지 노출됐는데 매출이 그대로인 이유. 예약·쿠폰·메시지로 방문 전환율 높이는 실전 가이드.",
    duration: "7분 28초",
    badge: "플레이스 활용",
  },
  {
    step: "STEP 3",
    stepColor: "bg-blue-600",
    videoId: "LWjHEAujJr0",
    title: "2026년 네이버 정책 변경, 리뷰 하나 잘못 썼다가 가게 망한다",
    desc: "영수증 리뷰 100개보다 키워드 리뷰 10개가 강한 이유. 합법적인 리뷰 마케팅 전략 완전 공개.",
    duration: "5분 32초",
    badge: "리뷰 마케팅",
  },
  {
    step: "필독",
    stepColor: "bg-blue-600",
    videoId: "YA2mETS3y0w",
    title: "마케팅 대행사에 300만 원 입금 전, 제발 이 영상 보세요 (2026 최신 사기수법)",
    desc: "'월 5만 원에 정보 정비 보장' 그 말 믿고 입금하는 순간 돈은 사라집니다. 사기꾼들의 3가지 수법 폭로.",
    duration: "11분 25초",
    badge: "주의 필독",
  },
];

// variant="latest" 는 최신 영상 칸만 그린다 (회사소개 등 다른 페이지용). 커리큘럼·구독 배너는 홈 전용.
export default function YouTubeSection({ variant = "full" }: { variant?: "full" | "latest" }) {
  // 초기엔 최신 fallback 을 보여주고(SSR·즉시 표시), 마운트 후 API 로 실시간 최신을 받아 교체한다.
  // 채널에 새 영상이 올라오면 별도 배포 없이 최대 1시간 안에 자동 반영된다.
  const [latest, setLatest] = useState<YTVideo[]>(FALLBACK_LATEST);

  useEffect(() => {
    let alive = true;
    fetch("/api/youtube")
      .then((r) => r.json())
      .then((d) => {
        if (alive && Array.isArray(d.videos) && d.videos.length > 0) setLatest(d.videos);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  return (
    <>
      {/* 1. 최신 영상 */}
      <section className="py-10 md:py-16 bg-[var(--w-blue-99)]">
        <div className="max-w-6xl mx-auto px-4 md:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-10">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <div className="w-7 h-7 rounded-lg bg-red-600 flex items-center justify-center text-white">
                  <span className="w-4 h-4">{YT_ICON}</span>
                </div>
                <span className="text-[11px] font-black text-red-500 uppercase tracking-[0.18em]">마대남 YouTube</span>
              </div>
              <h2 className="text-2xl md:text-3xl font-black text-gray-900 leading-tight mb-1.5" style={{ letterSpacing: "-0.03em" }}>
                마케팅 노하우,<br className="md:hidden" /> 영상으로 무료 공개합니다
              </h2>
              <p className="text-gray-600 text-sm">최신 영상이 올라올 때마다 자동 업데이트됩니다. 구독하면 놓치지 않아요</p>
            </div>
            <a
              href={SUBSCRIBE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 inline-flex items-center gap-2.5 px-6 py-3 rounded-xl bg-red-600 hover:bg-red-500 text-white font-black text-sm transition-colors"
            >
              <span className="w-4 h-4">{YT_ICON}</span>
              채널 구독하기
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {latest.map((v, i) => (
              <div key={v.videoId} className="relative">
                {i === 0 && (
                  <span className="absolute -top-2.5 left-3 z-10 bg-red-600 text-white text-[11px] font-black px-2.5 py-0.5 rounded-full">
                    최신
                  </span>
                )}
                <YouTubeCard
                  videoId={v.videoId}
                  title={v.title}
                  desc={v.published ? `업로드 ${new Date(v.published).toLocaleDateString("ko-KR", { year: "numeric", month: "long", day: "numeric" })}` : ""}
                />
              </div>
            ))}
          </div>

          <p className="text-center text-gray-600 text-xs mt-6">
            채널에 새 영상이 업로드되면 이 목록이 자동으로 바뀝니다 ·{" "}
            <a href={CHANNEL_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center min-h-11 md:min-h-0 text-gray-600 hover:text-gray-900 underline transition-colors">
              채널 전체 보기
            </a>
          </p>
        </div>
      </section>

      {variant === "full" && (<>
      {/* 2. 구독 유도 CTA 배너 */}
      <section className="relative overflow-hidden bg-red-600">
        <div className="relative max-w-4xl mx-auto px-4 md:px-6 lg:px-8 py-10 md:py-12 flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
          <div>
            <p className="text-white text-xs font-bold uppercase tracking-widest mb-1.5">무료 마케팅 강의</p>
            <h3 className="text-xl md:text-2xl font-black text-white mb-1" style={{ letterSpacing: "-0.02em" }}>
              새 영상 올라올 때마다 알림 받아보세요
            </h3>
            <p className="text-white text-sm">
              네이버 플레이스 · 블로그 · 리뷰 · SNS 실전 노하우를 무료로 공개합니다
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <a
              href={SUBSCRIBE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-white text-red-600 font-black text-sm hover:bg-red-50 transition-colors"
            >
              <span className="w-4 h-4 text-red-600">{YT_ICON}</span>
              구독하기
            </a>
            <a
              href={CHANNEL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl border border-white/30 text-white font-bold text-sm hover:border-white/60 transition-colors"
            >
              채널 방문
            </a>
          </div>
        </div>
      </section>

      {/* 3. 교육교재 커리큘럼 */}
      <section className="py-10 md:py-16" style={{ background: "var(--h-surface)" }}>
        <div className="max-w-4xl mx-auto px-4 md:px-6 lg:px-8">
          <div className="mb-10">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-6 h-[2px]" style={{ background: "var(--h-amber)" }} />
              <span className="text-[11px] font-black uppercase tracking-[0.22em]" style={{ color: "var(--w-primary-strong)" }}>마케팅 교과서</span>
              <div className="w-6 h-[2px]" style={{ background: "var(--h-amber)" }} />
            </div>
            <h2 className="text-2xl md:text-3xl font-black mb-2" style={{ color: "var(--h-dark)", letterSpacing: "-0.03em" }}>
              대표님이 꼭 봐야 할 영상 4편
            </h2>
            <p className="text-sm" style={{ color: "var(--h-muted)" }}>
              순서대로 보시면 네이버 플레이스 마케팅의 전체 그림이 잡힙니다
            </p>
          </div>

          <div className="space-y-4">
            {CURRICULUM.map((item) => (
              <CurriculumCard key={item.videoId} {...item} />
            ))}
          </div>

          <div className="mt-8 pt-8 border-t border-gray-200 text-center">
            <p className="text-sm mb-4" style={{ color: "var(--h-muted)" }}>
              영상이 도움됐다면 구독과 좋아요로 응원해주세요. 더 좋은 콘텐츠를 만드는 힘이 됩니다
            </p>
            <a
              href={SUBSCRIBE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-red-600 hover:bg-red-500 text-white font-black text-sm transition-colors"
            >
              <span className="w-4 h-4">{YT_ICON}</span>
              마대남 채널 구독하기
            </a>
          </div>
        </div>
      </section>
      </>)}
    </>
  );
}

function CurriculumCard({
  step, stepColor, videoId, title, desc, duration, badge,
}: {
  step: string; stepColor: string; videoId: string; title: string;
  desc: string; duration: string; badge: string;
}) {
  const thumb = `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`;
  return (
    <a
      href={`https://www.youtube.com/watch?v=${videoId}`}
      target="_blank"
      rel="noopener noreferrer"
      className="group grid grid-cols-1 gap-4 sm:flex sm:items-start sm:gap-6 p-5 md:p-6 rounded-2xl bg-white border border-gray-100 hover:border-gray-300 hover:shadow-md transition-all"
    >
      <div className="shrink-0 flex flex-col items-start sm:items-center gap-2 sm:pt-0.5">
        <span className={`${stepColor} text-white text-[11px] font-black px-2.5 py-1 rounded-lg whitespace-nowrap`}>
          {step}
        </span>
        <div className="hidden sm:block w-px flex-1 bg-gray-100 min-h-[20px]" />
      </div>

      <div className="shrink-0 self-start w-full sm:w-36 md:w-44 rounded-xl overflow-hidden aspect-video bg-gray-100 relative">
        <img loading="lazy"
          src={thumb}
          alt={title}
          className="w-full h-full object-contain transition-transform duration-300"
        />
        <div className="absolute inset-0 bg-black/10 group-hover:bg-black/0 transition-colors" />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-8 h-8 rounded-full bg-red-600/90 flex items-center justify-center group-hover:scale-110 transition-transform">
            <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-white ml-0.5">
              <path d="M8 5v14l11-7z" />
            </svg>
          </div>
        </div>
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-2 mb-1.5">
          <span className="text-[11px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">{badge}</span>
          <span className="text-[11px] text-gray-600">{duration}</span>
        </div>
        <h3 className="text-base md:text-lg font-bold leading-relaxed [word-break:keep-all] [overflow-wrap:anywhere]" style={{ color: "var(--h-dark)" }}>
          {title}
        </h3>
        <p className="mt-3 text-sm leading-7 [word-break:keep-all] [overflow-wrap:anywhere]" style={{ color: "var(--h-muted)" }}>
          {desc}
        </p>
      </div>
    </a>
  );
}
