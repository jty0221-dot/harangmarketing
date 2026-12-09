import type { Metadata } from "next";
import JsonLd from "../components/JsonLd";
import { SITE, ORG_ID, webPageLd, updatedAt, breadcrumbLd, ogImage } from "../lib/seo";

export const metadata: Metadata = {
  title: "무료 플레이스 진단 | 지금 내 매장 순위 확인",
  description: "내 매장의 네이버 플레이스 10칸과 손님이 찾는 말, 채널 현황을 직접 잰 숫자로 무료 진단해 드립니다. 먼저 할 일을 5분 · 하루 · 한 달로 나눠 알려 드립니다.",
  alternates: { canonical: `${SITE.base}/free-check` },
  openGraph: {
    title: "무료 플레이스 진단 신청 | 하랑마케팅",
    description: "플레이스 10칸 점검과 먼저 할 일 순서를 링크 한 장으로 무료로 받아 보세요.",
    url: "https://www.harangmarketing.com/free-check",
    images: [ogImage("무료 플레이스 진단 | 하랑마케팅")],
  },
};

const FREE_CHECK_LD = [
  webPageLd({
    path: "/free-check",
    name: "무료 플레이스 진단 | 하랑마케팅",
    description:
      "내 매장의 네이버 플레이스 10칸, 손님이 찾는 말, 채널 현황, 같은 검색 결과의 가게와 차이를 직접 잰 숫자로 진단해 1영업일 내 링크 한 장으로 보내드립니다. 비용 0원, 계약 강요 없음.",
    dateModified: updatedAt("/free-check"),
  }),
  {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${SITE.base}/free-check#service`,
    name: "네이버 플레이스 무료 진단",
    serviceType: "마케팅 현황 진단",
    provider: { "@id": ORG_ID },
    url: `${SITE.base}/free-check`,
    inLanguage: "ko-KR",
    description:
      "매장명과 업종만 알려주시면 플레이스 10칸 점검, 키워드별 월 검색량, 채널 현황, 5분 · 하루 · 한 달로 나눈 할 일 순서를 정리해 1영업일 내 무료로 보내드립니다.",
    areaServed: { "@type": "Country", name: "대한민국" },
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "KRW",
      description: "진단 비용 0원. 계약 의무 없음.",
      availability: "https://schema.org/InStock",
    },
  },
  breadcrumbLd([
    { name: "홈", path: "/" },
    { name: "무료 진단", path: "/free-check" },
  ]),
];

export default function FreeCheckLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd data={FREE_CHECK_LD} />
      {children}
    </>
  );
}
