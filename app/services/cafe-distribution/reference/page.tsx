import Film14 from "@/app/components/Film14";
import type { Metadata } from "next";
import Link from "next/link";
import Header from "../../../components/Header";
import Footer from "../../../components/Footer";
import JsonLd from "../../../components/JsonLd";
import ReferenceClient from "./ReferenceClient";
import InfluencerReference from "./InfluencerReference";
import { INFLUENCER_REF_TOTAL, INFLUENCER_REF_LATEST, INFLUENCER_CTA_HREF, shortDate } from "../../../lib/influencer-distribution";
import { SITE, ORG_ID, breadcrumbLd, webPageLd, updatedAt, ogImage } from "../../../lib/seo";
import { REF_CATEGORIES, REF_TOTAL } from "../../../lib/cafe-distribution";
import { ArrowRight, MessageCircle, ChevronDown } from "lucide-react";

const PATH = "/services/cafe-distribution/reference";
const URL = `${SITE.base}${PATH}`;

export const metadata: Metadata = {
  // 루트 layout 의 title.template 이 " | 하랑마케팅" 을 붙이므로 여기서는 브랜드명을 넣지 않는다
  title: "카페 배포 레퍼런스 | 업종별 카페 검색 결과 실사 캡처",
  description: `카페 배포 레퍼런스입니다. 사진관·헬스·인테리어·반려동물·뷰티·여행·가구 등 ${REF_CATEGORIES.length}개 업종 ${REF_TOTAL}개 키워드의 네이버 카페 검색 결과 캡처입니다.`,
  keywords: [
    "카페 배포 레퍼런스", "카페 배포 협력망 노출 캡처",
    "카페 배포 후기", "카페 마케팅 사례", "키워드 검색 결과 캡처",
  ],
  alternates: { canonical: URL },
  openGraph: {
    title: "검색 화면 그대로 보는 카페 배포 레퍼런스 · 하랑마케팅",
    description: `${REF_CATEGORIES.length}개 업종 ${REF_TOTAL}개 키워드의 네이버 카페 영역 노출 화면을 그대로 공개합니다.`,
    url: URL,
    images: [ogImage("카페 배포 협력망 노출 캡처")],
  },
};

/* 키워드 목록 자체가 이 페이지의 핵심 콘텐츠다.
   업종별 키워드를 구조화 데이터로도 노출해 AI 가 "어떤 키워드를 올려봤나"에 답할 수 있게 한다. */
const LD = [
  webPageLd({
    path: PATH,
    type: "CollectionPage",
    name: "카페 배포 레퍼런스 | 하랑마케팅",
    description: `${REF_CATEGORIES.length}개 업종 ${REF_TOTAL}개 키워드의 네이버 카페 영역 검색 결과 실사 캡처 모음. 하랑이 함께 쓰는 협력 배포망의 게시 실적입니다.`,
    dateModified: updatedAt(PATH),
  }),
  breadcrumbLd([
    { name: "홈", path: "/" },
    { name: "서비스", path: "/services" },
    { name: "최적화 블로그 · 카페 배포", path: "/services/cafe-distribution" },
    { name: "레퍼런스", path: PATH },
  ]),
  {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "@id": `${URL}#keywords`,
    name: "카페 검색 결과 진행 키워드",
    numberOfItems: REF_TOTAL,
    publisher: { "@id": ORG_ID },
    itemListElement: REF_CATEGORIES.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "ItemList",
        name: c.label,
        numberOfItems: c.keywords.length,
        itemListElement: c.keywords.map((kw, j) => ({
          "@type": "ListItem",
          position: j + 1,
          name: kw,
        })),
      },
    })),
  },
];

export default async function ReferencePage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; page?: string; type?: string }>;
}) {
  const { category, page, type } = await searchParams;
  /* ?type=influencer 면 인플루언서 배포 레퍼런스를 보여 준다. 주소는 하나로 두고 canonical 도 그대로다 */
  const inf = type === "influencer";
  const initialSlug = category ?? REF_CATEGORIES[0].slug;
  const initialPage = Math.max(1, Number(page) || 1);

  return (
    <>
      <JsonLd data={LD} />
      <Header />
      <main className="cafe-dist pt-[104px] md:pt-[108px]" style={{ background: "var(--cd-dark)" }}>
        <Film14 path="/services/cafe-distribution/reference" />

        {/* ══ 배너 ══ */}
        <div className="px-3 pt-5 md:px-8 md:pt-8">
          <div className="mx-auto w-full max-w-[1080px] overflow-hidden rounded-t-[20px] md:rounded-t-[26px]">
            {/* 상단 띠 */}
            <div className="h-3" style={{ background: "var(--cd-primary-lt)" }} />

            <div
              className="px-5 py-10 text-center md:px-12 md:py-14"
              style={{ background: "var(--cd-primary-deep)" }}
            >
              <Link
                href="/services/cafe-distribution"
                className="mx-auto mb-6 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-white px-4 text-[14px] font-black transition-opacity hover:opacity-90 md:text-[15px]"
                style={{ color: "var(--cd-primary-deep)" }}
              >
                <img src="/harang-icon-solid.svg" alt="" width={18} height={18} className="h-[18px] w-[18px]" />
                하랑마케팅
              </Link>

              <p
                className="mx-auto mb-7 w-full max-w-[560px] rounded-full px-5 py-3 text-[14px] font-bold text-white md:text-[17px]"
                style={{ background: "rgba(255,255,255,.14)", border: "1px solid rgba(255,255,255,.35)" }}
              >
                {inf ? "인플루언서 배포 검색 화면 캡처 모음" : "카페배포 검색 결과 캡처 모음"}
              </p>

              <h1
                className="cd-display text-[52px] leading-[.98] text-white md:text-[88px]"
                style={{ letterSpacing: "-4px", textShadow: "0 8px 0 rgba(0,0,0,.18)" }}
              >
                {inf ? "인플루언서" : "카페배포"}
                <br />
                레퍼런스
              </h1>

              <div className="mx-auto mt-8 flex w-full max-w-[620px] flex-col gap-3">
                {(inf
                  ? [
                      "네이버 인플루언서 계정에 올린 글",
                      "실제 검색 화면을 캡처한 자료",
                      `${INFLUENCER_REF_TOTAL}건 · 최근 캡처 ${shortDate(INFLUENCER_REF_LATEST)}`,
                    ]
                  : [
                      "모바일 통합검색 카페 영역 노출",
                      "실제 게시 화면을 캡처한 자료",
                      "지역맘 카페 · 대형 카페 커뮤니티 배포",
                    ]
                ).map((t) => (
                  <span
                    key={t}
                    className="rounded-full bg-white px-3 py-2.5 text-[12.5px] font-black leading-snug sm:px-4 sm:py-3 sm:text-[14px] md:px-6 md:py-3.5 md:text-[21px]"
                    style={{ color: "var(--cd-primary-deep)" }}
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ══ 카페 · 인플루언서 전환 ══ */}
        <div className="px-3 py-7 md:px-8 md:py-9" style={{ background: "var(--cd-dark)" }}>
          <div className="mx-auto flex w-full max-w-[420px] gap-2 rounded-full p-1.5" style={{ background: "var(--cd-dark-3)" }}>
            {[
              { href: PATH, label: "카페 배포", n: REF_TOTAL, on: !inf },
              { href: `${PATH}?type=influencer`, label: "인플루언서 배포", n: INFLUENCER_REF_TOTAL, on: inf },
            ].map((t) => (
              <Link
                key={t.label}
                href={t.href}
                aria-current={t.on ? "page" : undefined}
                className="flex min-h-[44px] flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-3 text-[14px] font-bold transition-colors md:text-[15px]"
                style={t.on ? { background: "var(--cd-primary)", color: "#fff" } : { color: "var(--cd-on-dark)" }}
              >
                {t.label}
                <span className="text-[12px] tabular-nums" style={{ opacity: 0.85 }}>{t.n}</span>
              </Link>
            ))}
          </div>
          {!inf && (
            <p className="mt-6 flex items-center justify-center gap-2 text-center text-[15px] font-black text-white md:text-[26px]">
              <ChevronDown size={18} strokeWidth={3} className="shrink-0" />
              <span>인기주제 · 인기카페글 · 인기글 각 영역 레퍼런스</span>
              <ChevronDown size={18} strokeWidth={3} className="shrink-0" />
            </p>
          )}
        </div>

        {inf ? <InfluencerReference /> : <ReferenceClient initialSlug={initialSlug} initialPage={initialPage} />}

        {/* ══ 하단 CTA ══ */}
        <section
          className="px-5 py-14 text-center md:px-8 md:py-20"
          style={{ background: "var(--cd-dark-2)" }}
        >
          <div className="mx-auto w-full max-w-[720px]">
            <h2 className="text-[20px] font-bold leading-[1.4] text-white md:text-[26px]">
              노출된 결과만 증빙으로 남깁니다
            </h2>
            <p className="mt-3 text-[14px] md:text-[16px]" style={{ color: "var(--cd-on-dark-2)" }}>
              진행 건별 게시 URL과 검색 결과 캡처를 함께 전달드립니다. 상담 비용 0원.
            </p>

            <div className="mx-auto mt-8 flex w-full max-w-[520px] flex-col gap-3">
              <Link
                href={inf ? INFLUENCER_CTA_HREF : "/contact?service=cafe-distribution"}
                className="flex items-center justify-center gap-2 rounded-full py-4 text-[17px] font-black text-white transition-opacity hover:opacity-90 md:py-5 md:text-[21px]"
                style={{ background: "var(--cd-primary)" }}
              >
                {inf ? "인플루언서 배포 견적 문의" : "카페 배포 문의 바로가기"} <ArrowRight size={17} />
              </Link>
              <a
                href="https://pf.kakao.com/_MuUkG/chat"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 rounded-full py-3.5 text-[15px] font-bold text-gray-900 transition-opacity hover:opacity-90"
                style={{ background: "#FAE100" }}
              >
                <MessageCircle size={16} /> 카카오톡 상담
              </a>
            </div>
          </div>
        </section>

      </main>
      <Footer />
    </>
  );
}
