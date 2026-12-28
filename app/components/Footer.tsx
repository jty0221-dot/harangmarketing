import DiagnosisStrip from "./DiagnosisStrip";
import { PUBLIC_SERVICES } from "../lib/service-catalog";
import Link from "next/link";
import { Phone, Mail, MapPin, ExternalLink, MessageCircle, ArrowRight, Handshake } from "lucide-react";
import { PlatformLogo } from "../sns/PlatformLogo";
import type { PlatformId } from "../lib/sns-store";

import { SITE, companyYear, kstYear } from "../lib/seo";
import { SNS_STORE_ENABLED } from "../lib/feature-flags";
import { PRICE_MIN, won } from "../lib/cafe-distribution";
import { GUIDES, GUIDE_HUB } from "../lib/guides";

// 신규 출시 배지 만료일 · 도입(2026-08-07 · bcd085a) 60일 뒤이며 이 날이 지나면 배지를 감춘다
const NEW_BADGE_UNTIL = "2026-10-06";

/**
 * 한국 시간 기준 오늘이 만료일 이하인가.
 * 정적으로 만들어지는 페이지는 빌드 시점에 한 번 판정한다. 만료일 뒤에 다시 빌드해야 화면에서 빠진다.
 */
function isNewBadgeActive(): boolean {
  const todayKst = new Date(Date.now() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10);
  return todayKst <= NEW_BADGE_UNTIL;
}

/**
 * bands=false 는 위의 띠 두 줄(배포 상품 띠 · 무료 진단 띠)을 뺀다.
 * 2026-11-12 시안 틀 페이지는 본문 끝에 맺음 띠를 하나 두므로 띠가 셋 겹치지 않게 한다.
 */
export default function Footer({ bands = true }: { bands?: boolean } = {}) {
  const showNewBadge = isNewBadgeActive();
  return (
    <footer className="bg-gray-50 text-gray-500 border-t border-gray-200">
      {bands && (<>
      {/* 배포 상품 띠배너 — 모든 페이지 하단에서 상세페이지로 보내는 진입점 */}
      <Link
        href="/services/cafe-distribution"
        className="group block transition-opacity hover:opacity-95"
        style={{ background: "var(--w-primary)" }}
      >
        <div className="mx-auto flex w-[90%] max-w-[1200px] flex-col items-start gap-3 py-5 sm:flex-row sm:items-center sm:justify-between md:py-6">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            {/* 요소를 빼지 않고 hidden 으로 감춘다. 이 푸터는 use client 페이지(홈 · 사례 · 상담)에서도
                그려지는데, 빌드 때 만든 HTML 과 브라우저 첫 렌더가 날짜 때문에 갈리면 하이드레이션 오류가 난다 */}
            <span
              hidden={!showNewBadge}
              suppressHydrationWarning
              className="rounded-full bg-white px-2.5 py-1 text-xs font-black"
              style={{ color: "var(--w-primary)" }}
            >
              신규 출시
            </span>
            <p className="text-[15px] font-black text-white md:text-[17px]">
              블로그 원고 · 카페 게시 대행
            </p>
            <p className="text-[13px] text-white md:text-[14px]">
              원고 작성과 게시 URL 보고 · 패키지 {won(PRICE_MIN)}부터
            </p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white px-4 py-2 text-[13px] font-black transition-transform group-hover:translate-x-0.5 md:text-[14px]"
            style={{ color: "var(--w-primary)" }}>
            상품 보기 <ArrowRight size={14} />
          </span>
        </div>
      </Link>

      <DiagnosisStrip>
      {/* Pre-footer CTA strip */}
      <div style={{ background: "var(--w-blue-95)" }}>
        <div className="w-[90%] max-w-[1200px] mx-auto py-8 md:py-10">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
            <div>
              <div className="flex items-center gap-1.5 mb-2">
                <Handshake size={13} strokeWidth={2.5} style={{ color: "var(--h-blue)" }} />
                <span className="text-xs" style={{ color: "var(--h-navy)" }}>10년 경력 누적 500건 프로젝트</span>
              </div>
              <h3 className="text-lg md:text-xl font-black text-gray-900 mb-1">
                지금 바로 무료 전략 진단을 받아보세요
              </h3>
              <p className="text-sm" style={{ color: "var(--h-muted)" }}>
                상담 비용 없음 · 계약 강요 없음 · 카카오톡 24시간 접수
              </p>
            </div>
            {/* 767px 이하에서는 화면 아래 고정 바(FloatingCTA)에 카카오 상담 · 무료 진단 단추가 늘 떠 있어 여기서는 글만 남긴다 */}
            <div className="hidden md:flex gap-2.5 shrink-0">
              <Link href="/contact"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 md:py-2.5 rounded-xl text-white font-bold text-sm hover:opacity-90 transition-opacity shadow-sm"
                style={{ background: "var(--h-blue)" }}>
                무료 진단 신청 <ArrowRight size={14} />
              </Link>
              <a href="https://pf.kakao.com/_MuUkG/chat" target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 md:py-2.5 rounded-xl bg-yellow-400 text-gray-900 font-bold text-sm hover:bg-yellow-300 transition-colors">
                <MessageCircle size={14} />카카오 상담
              </a>
            </div>
          </div>
        </div>
      </div>

      </DiagnosisStrip>
      </>)}

      {/* Top band */}
      <div className="border-b border-gray-200">
        <div className="w-[90%] max-w-[1200px] mx-auto py-10 md:py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 md:gap-10">
            {/* Brand */}
            <div className="md:col-span-1">
              <Link href="/" className="flex items-center gap-2.5 mb-4 w-fit min-h-11">
                <img loading="lazy" src="/harang-icon.svg" alt="하랑마케팅 로고" width={32} height={32} className="w-8 h-8" />
                <span className="font-black text-gray-900 text-[17px]">하랑마케팅</span>
              </Link>
              <p className="text-sm text-gray-500 leading-relaxed mb-5">
                상생을 기반으로 한 마케팅.<br />
                10년 경력, 직접 담당합니다.
              </p>
              <div className="flex gap-1 md:gap-2">
                {([
                  { label: "네이버 블로그", href: "https://blog.naver.com/harangmarketing", logo: "naver" },
                  { label: "카카오톡 채널", href: "https://pf.kakao.com/_MuUkG/chat", logo: "kakao" },
                  { label: "인스타그램", href: "https://www.instagram.com/harang.marketing/", logo: "instagram" },
                  { label: "유튜브", href: SITE.youtube, logo: "youtube" },
                ] as { label: string; href: string; logo: PlatformId }[]).map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={s.label}
                    aria-label={s.label}
                    className="inline-flex items-center justify-center min-h-11 min-w-11 md:min-h-0 md:min-w-0 hover:opacity-80 transition-opacity"
                  >
                    <PlatformLogo id={s.logo} size={32} />
                  </a>
                ))}
              </div>
            </div>

            {/* Links */}
            <div>
              <h4 className="text-gray-900 text-xs font-bold uppercase tracking-widest mb-4">서비스</h4>
              <ul className="space-y-0.5 md:space-y-2.5 text-sm">
                {[
                  ["SNS 부스트 스토어 (셀프 주문)", "/sns", true],
                  ...PUBLIC_SERVICES.map(service => [service.title, service.href]),
                  ["무료 플레이스 진단", "/free-check"],
                ]
                  // SNS 부스트 스토어를 감춘 동안에는 이 줄도 뺀다 (app/lib/feature-flags.ts)
                  .filter(([, href]) => SNS_STORE_ENABLED || href !== "/sns")
                  .map(([label, href, isNew]) => (
                  <li key={label as string}>
                    <Link
                      href={href as string}
                      className={`inline-flex items-center gap-1.5 min-h-11 md:min-h-0 transition-colors ${
                        isNew ? "font-bold text-gray-700 hover:text-gray-900" : "text-gray-500 hover:text-gray-900"
                      }`}
                    >
                      {label}
                      {isNew && (
                        <span className="rounded px-1.5 py-0.5 text-xs font-black leading-none text-white"
                          style={{ background: "var(--h-blue)" }}>
                          NEW
                        </span>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-gray-900 text-xs font-bold uppercase tracking-widest mb-4">바로가기</h4>
              <ul className="space-y-0.5 md:space-y-2.5 text-sm">
                {[
                  ["회사소개", "/about"],
                  ["마케팅상품", "/services"],
                  ["하랑 스튜디오", "/studio"],
                  ["하랑 이웃 매니저", "/neighbor"],
                  ["진행사례", "/cases"],
                  ["업종별 사례", "/portfolio"],
                  ["FAQ", "/faq"],
                  ["블로그", "/blog"],
                  ["진행과정", "/process"],
                  ["상담신청", "/contact"],
                ].map(([label, href]) => (
                  <li key={label}>
                    <Link href={href} className="inline-flex items-center min-h-11 md:min-h-0 hover:text-gray-900 transition-colors text-gray-700">
                      {label}
                    </Link>
                  </li>
                ))}
                <li>
                  <a
                    href="https://blog.naver.com/harangmarketing"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 min-h-11 md:min-h-0 hover:text-gray-900 transition-colors text-gray-700"
                  >
                    네이버 블로그
                    <ExternalLink size={11} />
                  </a>
                </li>
              </ul>
            </div>

            {/* Contact */}
            <div>
              <h4 className="text-gray-900 text-xs font-bold uppercase tracking-widest mb-4">연락처</h4>
              <div className="space-y-2 mb-4">
                <a href="tel:010-7905-3788"
                  className="flex items-center gap-2.5 group bg-white hover:bg-gray-100 border border-gray-200 rounded-xl px-3 py-2.5 transition-colors">
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" style={{ background: "var(--h-blue)" }}>
                    <Phone size={12} className="text-white" />
                  </div>
                  <div>
                    <div className="text-gray-900 text-sm font-bold group-hover:text-blue-600 transition-colors">010-7905-3788</div>
                    <div className="text-xs text-gray-500">전화 상담</div>
                  </div>
                </a>
                <a href="https://pf.kakao.com/_MuUkG/chat" target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-2.5 group bg-yellow-50 hover:bg-yellow-100 border border-yellow-200 rounded-xl px-3 py-2.5 transition-colors">
                  <div className="w-7 h-7 rounded-lg bg-yellow-400 flex items-center justify-center shrink-0">
                    <MessageCircle size={12} className="text-gray-900" />
                  </div>
                  <div>
                    <div className="text-gray-900 text-sm font-bold">카카오톡 상담</div>
                    <div className="text-xs text-gray-500">빠른 답변</div>
                  </div>
                </a>
                <a href="mailto:harangmarketing@naver.com"
                  className="flex items-center gap-2.5 group bg-white hover:bg-gray-100 border border-gray-200 rounded-xl px-3 py-2.5 transition-colors">
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" style={{ background: "var(--h-blue)" }}>
                    <Mail size={12} className="text-white" />
                  </div>
                  {/* min-w-0 이 없으면 이메일 주소가 flex 아이템의 최소 너비를 밀어올려
                      태블릿 폭(768px)에서 푸터 컬럼 밖으로 삐져나간다 */}
                  <div className="min-w-0">
                    <div className="truncate text-gray-700 text-xs group-hover:text-gray-900 transition-colors">harangmarketing@naver.com</div>
                    <div className="text-xs text-gray-500">이메일 문의</div>
                  </div>
                </a>
              </div>
              <div className="flex items-start gap-2">
                <MapPin size={11} className="text-gray-500 shrink-0 mt-0.5" />
                <span className="text-gray-500 text-xs leading-relaxed">
                  경기 고양시 일산동구 장백로19<br />더루벤투스카운티 501호
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 업종·지역 진입로
          업종 6개 페이지는 /services 한 곳에서만, 지역 3개는 홈 한 곳에서만 닿았고
          /location 허브는 sitemap 에만 있고 들어갈 링크가 한 곳도 없어 고립돼 있었다.
          모든 화면 하단에서 열리도록 여기에 둔다. */}
      <div className="border-b border-gray-200">
        <div className="w-[90%] max-w-[1200px] mx-auto py-6 space-y-3">
          {[
            {
              title: "업종별",
              items: [
                { label: "카페·베이커리", href: "/services/cafe" },
                { label: "병원·의원", href: "/services/clinic" },
                { label: "뷰티·네일", href: "/services/beauty" },
                { label: "학원·교육", href: "/services/academy" },
                { label: "음식점·식당", href: "/services/restaurant" },
                { label: "쇼핑몰·소매점", href: "/services/shopping" },
              ],
            },
            {
              // 병원 홈페이지 허브로 가는 길을 모든 쪽 하단에 둔다 (TR-0080 · 내부 링크로 발견되게)
              title: "홈페이지",
              items: [
                { label: "홈페이지 제작", href: "/services/homepage" },
                { label: "병원 홈페이지", href: "/services/homepage/clinic" },
                { label: "세무사 홈페이지", href: "/services/homepage/tax" },
              ],
            },
            {
              // 구글 색인 점검에서 블로그마케팅이 내부 링크 4곳뿐이라 발견만 되고 색인되지 않았다 (2026-12-22)
              title: "블로그",
              items: [
                { label: "블로그마케팅", href: "/services/blog-marketing" },
                { label: "인플루언서 배포", href: "/services/influencer-distribution" },
                { label: "인플루언서 사례", href: "/services/influencer-distribution/reference" },
                { label: "카페 배포", href: "/services/cafe-distribution" },
                { label: "파워컨텐츠", href: "/services/powercontents" },
              ],
            },
            {
              title: "안내",
              items: [{ label: "업체 고르는 법", href: GUIDE_HUB.path }, ...GUIDES.map((g) => ({ label: g.short, href: g.path }))],
            },
            {
              title: "지역별",
              items: [
                { label: "지역 안내 전체", href: "/location" },
                { label: "서울", href: "/location/seoul" },
                { label: "경기도", href: "/location/gyeonggi" },
                { label: "인천", href: "/location/incheon" },
              ],
            },
          ].map((row) => (
            <div key={row.title} className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-4">
              <span className="shrink-0 text-xs font-bold tracking-widest text-gray-500 sm:w-12">
                {row.title}
              </span>
              <div className="flex flex-wrap gap-x-4 gap-y-0.5">
                {row.items.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="inline-flex items-center min-h-11 sm:min-h-0 text-[13px] text-gray-700 hover:text-gray-900 transition-colors"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom */}
      <div className="w-[90%] max-w-[1200px] mx-auto py-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="text-xs text-gray-500 space-y-1">
            <p>대표: 전태영 · 사업자등록번호: 706-68-00281 · 통신판매업신고: 2020-서울강서-1482</p>
            <p>개인정보보호책임자: 전태영</p>
            {/* 상호 혼선 안내 — 동명의 콜백문자 서비스 업체와 구분 (Q-0024) */}
            <p>같은 이름을 쓰는 콜백문자 서비스 회사와는 별개 회사입니다. 하랑마케팅 공식 연락처는 010-7905-3788 한 곳입니다.</p>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500">
            <Link href="/bubi" className="inline-flex items-center min-h-11 md:min-h-0 hover:text-gray-900 transition-colors">부비 운영 안내</Link>
            <Link href="/terms" className="inline-flex items-center min-h-11 md:min-h-0 hover:text-gray-900 transition-colors">이용약관</Link>
            <Link href="/privacy" className="inline-flex items-center min-h-11 md:min-h-0 hover:text-gray-900 transition-colors font-semibold text-gray-800">개인정보처리방침</Link>
            <Link href="/refund" className="inline-flex items-center min-h-11 md:min-h-0 hover:text-gray-900 transition-colors">환불/취소 정책</Link>
          </div>
        </div>
        <div className="mt-5 pt-4 border-t border-gray-200 flex flex-wrap gap-x-6 gap-y-1 text-xs text-gray-500">
          {[
            ["2020년 개업", `${companyYear()}년차`],
            ["상담 비용 0원", "계약 강요 없음"],
            ["누적 500건", "마케터 경력 10년"],
            ["카카오톡 24시간 접수", "하루 이내 답변"],
          ].map(([val, sub]) => (
            <div key={val} className="flex items-center gap-1">
              <span className="font-black" style={{ color: "var(--h-blue)" }}>{val}</span>
              <span aria-hidden="true">·</span>
              {/* 연차는 해가 바뀌면 빌드 때 값과 달라진다. 재배포 전까지 수화 오류 대신 빌드 값을 그대로 둔다 */}
              <span suppressHydrationWarning>{sub}</span>
            </div>
          ))}
        </div>
        <p className="text-xs text-gray-500 mt-3" suppressHydrationWarning>© {kstYear()} 하랑마케팅. All rights reserved.</p>
      </div>
    </footer>
  );
}
