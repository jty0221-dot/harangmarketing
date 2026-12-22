import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Link from "next/link";
import Header from "../../../components/Header";
import Footer from "../../../components/Footer";
import JsonLd from "../../../components/JsonLd";
import InfluencerReference from "./InfluencerReference";
import { BLOG_EXPOSURE_LINK, INFLUENCER_PATH } from "../../../lib/exposure-pages";
import {
  INFLUENCER_CTA_HREF,
  INFLUENCER_REFS,
  INFLUENCER_REF_CATEGORIES,
  INFLUENCER_REF_HREF,
  INFLUENCER_REF_LATEST,
  INFLUENCER_REF_TOTAL,
  shortDate,
} from "../../../lib/influencer-distribution";
import { SITE, breadcrumbLd, ogImage, updatedAt, webPageLd } from "../../../lib/seo";

const PATH = INFLUENCER_REF_HREF;
const URL = `${SITE.base}${PATH}`;
const DESC = `네이버 인플루언서 배포 검색 화면 캡처 ${INFLUENCER_REF_TOTAL}건을 ${INFLUENCER_REF_CATEGORIES.map((c) => c.short).slice(0, 5).join(" · ")} 등 ${INFLUENCER_REF_CATEGORIES.length}개 업종으로 나눠 공개합니다.`;

export const metadata: Metadata = {
  title: "인플루언서 배포 레퍼런스 | 업종별 네이버 검색 화면 캡처",
  description: DESC,
  keywords: ["인플루언서 배포 레퍼런스", "인플루언서 배포 후기", "네이버 인플루언서 배포 사례", "블로그 배포 사례"],
  alternates: { canonical: URL },
  openGraph: { title: "검색 화면 그대로 보는 인플루언서 배포 레퍼런스 · 하랑마케팅", description: DESC, url: URL, images: [ogImage("인플루언서 배포 레퍼런스")] },
};

const GROUPS = INFLUENCER_REF_CATEGORIES.map((c) => ({ ...c, refs: INFLUENCER_REFS.filter((r) => r.category === c.slug) }));

const LD = [
  webPageLd({ path: PATH, type: "CollectionPage", name: "인플루언서 배포 레퍼런스 | 하랑마케팅", description: DESC, dateModified: updatedAt(PATH, INFLUENCER_REF_LATEST) }),
  breadcrumbLd([
    { name: "홈", path: "/" },
    { name: "서비스", path: "/services" },
    { name: "인플루언서 배포", path: INFLUENCER_PATH },
    { name: "레퍼런스", path: PATH },
  ]),
  {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "@id": `${URL}#keywords`,
    name: "인플루언서 배포 진행 키워드",
    numberOfItems: INFLUENCER_REF_TOTAL,
    itemListElement: INFLUENCER_REFS.map((r, i) => ({ "@type": "ListItem", position: i + 1, name: r.keyword })),
  },
];

/* 뷰어는 카페 배포의 --cd-* 토큰을 쓴다. 어두운 바탕 토큰만 밝은 값으로 덮어 다른 페이지와 맞춘다 */
const LIGHT = {
  "--cd-dark": "var(--w-blue-99)",
  "--cd-dark-2": "var(--w-blue-95)",
  "--cd-on-dark": "#374151",
  background: "var(--w-blue-99)",
} as CSSProperties;

export default function InfluencerReferencePage() {
  return (
    <>
      <JsonLd data={LD} />
      <Header />
      <main className="cafe-dist pt-[104px] md:pt-[108px]" style={LIGHT}>
        <section className="px-4 py-12 md:px-8 md:py-16">
          <div className="mx-auto w-full max-w-[1080px]">
            <Link href={INFLUENCER_PATH} className="inline-flex min-h-11 items-center text-sm font-bold text-blue-700 underline-offset-4 hover:underline">
              인플루언서 배포 안내
            </Link>
            <h1 className="mt-2 text-3xl font-black leading-tight text-gray-900 md:text-5xl">인플루언서 배포 레퍼런스</h1>
            <p className="mt-4 max-w-3xl text-base leading-relaxed text-gray-700 md:text-lg">
              네이버 인플루언서 계정에 올린 글이 검색 화면에 보인 날의 캡처 {INFLUENCER_REF_TOTAL}건입니다. {INFLUENCER_REF_CATEGORIES.length}개 업종으로 나눠 두었고, 가장 최근 캡처는 {shortDate(INFLUENCER_REF_LATEST)}입니다.
            </p>
          </div>
        </section>

        <InfluencerReference />

        {/* 캡처 속 글자는 검색로봇이 읽지 못한다. 업종별 키워드를 글자로 한 번 더 적는다 */}
        <section className="bg-white px-4 py-12 md:px-8 md:py-16">
          <div className="mx-auto w-full max-w-[1080px]">
            <h2 className="text-2xl font-black text-gray-900 md:text-3xl">업종별 진행 키워드</h2>
            <dl className="mt-6 divide-y divide-gray-200 border-y border-gray-200">
              {GROUPS.map((g) => (
                <div key={g.slug} className="grid gap-1 py-4 md:grid-cols-[200px_1fr] md:gap-6">
                  <dt className="font-bold text-gray-900">
                    {g.label} <span className="text-sm font-semibold text-blue-700">{g.count}</span>
                  </dt>
                  <dd className="text-sm leading-relaxed text-gray-700">{g.refs.map((r) => r.keyword).join(" · ")}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className="px-4 py-14 text-center md:px-8 md:py-16">
          <h2 className="text-2xl font-black text-gray-900 md:text-3xl">우리 업종도 가능한지 물어보세요</h2>
          <p className="mx-auto mt-3 max-w-xl text-base leading-relaxed text-gray-700">업종과 키워드를 알려 주시면 맞는 계정이 있는지 확인해 드립니다. 상담 비용은 0원입니다.</p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href={INFLUENCER_CTA_HREF} className="inline-flex min-h-12 items-center justify-center rounded-xl bg-blue-600 px-6 font-bold text-white transition-colors hover:bg-blue-700">
              인플루언서 배포 견적 문의
            </Link>
            {BLOG_EXPOSURE_LINK && (
              <Link href={BLOG_EXPOSURE_LINK.href} className="inline-flex min-h-12 items-center justify-center rounded-xl border border-gray-300 bg-white px-6 font-bold text-gray-900 transition-colors hover:border-blue-600">
                {BLOG_EXPOSURE_LINK.label}
              </Link>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
