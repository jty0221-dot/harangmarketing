"use client";
import { diagnosisHref } from "../lib/diagnosis-route";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Phone, MessageCircle, X, ChevronUp, ChevronDown, ArrowRight, Shield, Handshake, Clock } from "lucide-react";

export default function FloatingCTA() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  /** 아직 아래로 더 내려갈 여지가 있을 때만 '맨 아래로' 를 노출한다 */
  const [showScrollBottom, setShowScrollBottom] = useState(false);

  useEffect(() => {
    let frame = 0;
    let previous = -1;
    const measure = () => {
      frame = 0;
      const y = window.scrollY;
      const desktop = window.matchMedia("(min-width:768px)").matches;
      const visible = y > 300;
      const top = desktop && y > 600;
      const bottom = desktop && visible && document.documentElement.scrollHeight - y - window.innerHeight > 600;
      const state = Number(visible) + 2 * Number(top) + 4 * Number(bottom);
      if (state === previous) return;
      previous = state;
      setVisible(visible);
      setShowScrollTop(top);
      setShowScrollBottom(bottom);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  if (!visible) return null;

  return (
    <>
      {/* Desktop: 우측 플로팅 */}
      <div className="hidden md:flex fixed right-6 bottom-8 z-40 flex-col items-end gap-3">
        {/* 맨 위 / 맨 아래 이동 — 긴 페이지(레퍼런스 등)에서 왕복을 줄여준다 */}
        {(showScrollTop || showScrollBottom) && (
          <div className="flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-md">
            {showScrollTop && (
              <button
                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                className="flex h-10 w-10 items-center justify-center text-gray-400 transition-colors hover:bg-gray-50 hover:text-gray-700"
                aria-label="맨 위로"
                title="맨 위로"
              >
                <ChevronUp size={18} />
              </button>
            )}
            {showScrollTop && showScrollBottom && <div className="h-px bg-gray-200" />}
            {showScrollBottom && (
              <button
                onClick={() =>
                  window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "smooth" })
                }
                className="flex h-10 w-10 items-center justify-center text-gray-400 transition-colors hover:bg-gray-50 hover:text-gray-700"
                aria-label="맨 아래로"
                title="맨 아래로"
              >
                <ChevronDown size={18} />
              </button>
            )}
          </div>
        )}

        {expanded && (
          <div className="bg-white rounded-2xl shadow-2xl border border-gray-100 p-5 w-64 animate-fade-in">
            {/* Header */}
            <div className="mb-3">
              <div className="flex items-center justify-between mb-1.5">
                <p className="text-sm font-black text-gray-900">하랑마케팅 빠른 상담</p>
                <button type="button" onClick={() => setExpanded(false)} aria-label="닫기" className="inline-flex items-center justify-center w-11 h-11 -mr-2.5 rounded-lg hover:bg-gray-100 text-gray-500">
                  <X size={14} />
                </button>
              </div>
              <div className="flex items-center gap-1.5 mb-1">
                <Handshake size={10} className="text-blue-400" strokeWidth={2.5} />
                <span className="text-xs text-gray-600">10년 경력 누적 500건 프로젝트</span>
              </div>
              {/* 응답 약속 · 2026-09-30 대표 결정 (하루 이내) */}
              <div className="flex items-center gap-1.5 mt-1.5">
                <Clock size={10} className="text-blue-400" strokeWidth={2.5} />
                <span className="text-xs text-gray-600">카카오톡 24시간 접수 · 하루 이내 답변</span>
              </div>
            </div>

            {/* Trust badge */}
            <div className="bg-blue-50 border border-blue-100 rounded-xl px-3 py-2 mb-2 flex items-center gap-2">
              <Shield size={11} className="text-blue-500 shrink-0" strokeWidth={2.5} />
              <p className="text-xs font-bold text-blue-700">게시 URL 전체 전달 · 작업 내역 공개</p>
            </div>

            {/* Buttons */}
            <div className="space-y-2">
              <a
                href="https://pf.kakao.com/_MuUkG/chat"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-yellow-400 text-gray-900 font-bold text-sm hover:bg-yellow-300 transition-colors"
              >
                <MessageCircle size={14} strokeWidth={2.5} />
                <span className="flex-1">카카오톡 바로 상담</span>
                <span className="text-xs text-gray-600">문의 접수</span>
              </a>
              <a
                href="tel:010-7905-3788"
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-gray-900 text-white font-bold text-sm hover:bg-gray-800 transition-colors"
              >
                <Phone size={14} strokeWidth={2.5} />
                <span className="flex-1">010-7905-3788</span>
              </a>
              <Link
                href={diagnosisHref(pathname)}
                onClick={() => setExpanded(false)}
                className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[var(--w-primary)] text-white font-bold text-sm hover:bg-[var(--w-primary-strong)] transition-colors shadow-sm"
              >
                무료 진단
                <ArrowRight size={13} />
              </Link>
            </div>
          </div>
        )}

        <button
          onClick={() => setExpanded(!expanded)}
          className={`relative w-14 h-14 rounded-2xl shadow-xl flex items-center justify-center transition-all font-bold text-white ${
            expanded
              ? "bg-gray-700 hover:bg-gray-800"
              : "bg-[var(--w-primary)] hover:bg-[var(--w-primary-strong)] hover:shadow-blue-600/30 hover:shadow-2xl hover:-translate-y-0.5"
          }`}
          aria-label="상담 메뉴"
          aria-expanded={expanded}
        >
          {expanded ? <X size={20} /> : <MessageCircle size={22} />}
        </button>
      </div>

      {/* Mobile: 하단 고정 바 */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur border-t border-gray-200 shadow-[0_-8px_24px_rgba(15,23,42,0.08)] pb-[env(safe-area-inset-bottom)]">
        <div className="px-3 py-2.5 flex gap-2">
          <a
            href="https://pf.kakao.com/_MuUkG/chat"
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 flex items-center justify-center gap-1.5 min-h-12 rounded-xl bg-yellow-400 text-gray-900 font-black text-sm"
          >
            <MessageCircle size={15} />
            카카오 상담
          </a>
          <Link
            href={diagnosisHref(pathname)}
            className="flex-1 flex items-center justify-center gap-1 min-h-12 rounded-xl bg-[var(--w-primary)] hover:bg-[var(--w-primary-strong)] text-white font-black text-sm"
          >
            무료 진단
            <ArrowRight size={13} />
          </Link>
        </div>
      </div>

      {/* Mobile 하단 바 공간 확보 */}
      <div className="md:hidden h-[68px]" />
    </>
  );
}
