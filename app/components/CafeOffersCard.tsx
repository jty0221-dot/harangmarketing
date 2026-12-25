"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Megaphone, Search, Users, X } from "lucide-react";
import { SITE } from "../lib/seo";
import { NOTICE_OPEN_EVENT } from "../lib/cafe-notice";
import { SEARCH_CARE_OFFER, todayKst } from "../lib/search-care-offer";

/**
 * 카페 배포 페이지 안내 카드 한 장 (2026-12-25 대표 지시 「팝업 세 개를 하나로 줄여서」).
 * 연달아 뜨던 운영 공지 · 인플루언서 배포 · 통합검색 월 관리를 세 줄로 모았다.
 * 운영 공지 줄은 기존 공지 창(CafeNoticePopup)을 눌렀을 때만 연다.
 */
const STORAGE_KEY = "harang_offer_cafe-card-2026-12-25";
// 영상이 다시 보이면 이 카드는 내려갔다가 새로 올라온다. 닫은 사람에게 또 뜨지 않게 밖에 적어 둔다 (새로고침하면 풀린다)
let closed = false;
const ROW = "flex min-h-14 w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-[var(--w-fill)]";

function RowBody({ icon: Icon, title, sub }: { icon: typeof Search; title: string; sub: string }) {
  return (
    <>
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg" style={{ background: "var(--w-primary)" }}>
        <Icon size={16} strokeWidth={2.5} aria-hidden="true" style={{ color: "var(--w-text-inverse)" }} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-bold" style={{ color: "var(--w-label-strong)" }}>{title}</span>
        <span className="w-caption-1 block" style={{ color: "var(--w-label-alt)" }}>{sub}</span>
      </span>
      <ArrowRight size={16} aria-hidden="true" className="shrink-0" style={{ color: "var(--w-label-alt)" }} />
    </>
  );
}

export default function CafeOffersCard() {
  const [open, setOpen] = useState(false);

  const close = () => {
    closed = true;
    setOpen(false);
  };

  useEffect(() => {
    if (closed) return;
    try {
      if (localStorage.getItem(STORAGE_KEY) === todayKst()) return;
    } catch {
      /* 저장소를 못 쓰는 브라우저. 그냥 띄운다 */
    }
    const timer = setTimeout(() => setOpen(true), 1200);
    // 공지 창은 같은 자리에 뜬다. 어디서 열든 이 카드가 비켜 준다
    const hide = () => {
      clearTimeout(timer);
      close();
    };
    window.addEventListener(NOTICE_OPEN_EVENT, hide);
    return () => {
      clearTimeout(timer);
      window.removeEventListener(NOTICE_OPEN_EVENT, hide);
    };
  }, []);

  const hideToday = () => {
    try {
      localStorage.setItem(STORAGE_KEY, todayKst());
    } catch {
      /* 못 적어도 닫히기는 해야 한다 */
    }
    close();
  };

  if (!open) return null;

  return (
    <aside
      aria-label="카페 배포 안내"
      onKeyDown={(e) => {
        if (e.key === "Escape" && !e.nativeEvent.isComposing) close();
      }}
      className="fixed z-[9998] left-4 right-4 bottom-24 rounded-2xl p-2 sm:left-auto sm:right-6 sm:w-[360px] md:right-24"
      style={{ background: "var(--w-bg)", border: "1px solid var(--w-line-strong)", boxShadow: "var(--w-shadow-lg)" }}
    >
      <div className="flex items-center justify-between pl-3">
        <h2 className="text-sm font-bold" style={{ color: "var(--w-primary-strong)" }}>함께 보시면 좋은 안내</h2>
        <button
          type="button"
          onClick={close}
          aria-label="안내 닫기"
          className="flex h-11 w-11 items-center justify-center rounded-lg transition-colors hover:bg-[var(--w-fill)]"
        >
          <X size={16} style={{ color: "var(--w-label-alt)" }} />
        </button>
      </div>
      <Link href="/services/influencer-distribution" className={ROW}>
        <RowBody icon={Users} title="인플루언서 배포" sub="업종에 맞는 네이버 인플루언서 계정에 글을 올립니다" />
      </Link>
      <a href={SITE.kakaoChat} target="_blank" rel="noopener noreferrer" className={ROW}>
        <RowBody icon={Search} title="통합검색 월 관리" sub={`${SEARCH_CARE_OFFER.price} · 부가세 별도 · 카카오톡 문의`} />
      </a>
      <button type="button" onClick={() => window.dispatchEvent(new Event(NOTICE_OPEN_EVENT))} className={ROW}>
        <RowBody icon={Megaphone} title="대표카페 목록과 운영 공지" sub="바뀐 운영 내용과 카페별 단가를 봅니다" />
      </button>
      <button
        type="button"
        onClick={hideToday}
        className="flex min-h-11 w-full items-center justify-center rounded-xl text-sm transition-colors hover:bg-[var(--w-fill)]"
        style={{ color: "var(--w-label-alt)" }}
      >
        {SEARCH_CARE_OFFER.later}
      </button>
    </aside>
  );
}
