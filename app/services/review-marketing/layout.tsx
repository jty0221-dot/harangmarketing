import type { Metadata } from "next";
import { SITE, ogImage } from "../../lib/seo";
import { REVIEW_MARKETING_TITLE, REVIEW_MARKETING_DESC } from "../../lib/keyword-pages";

const URL = `${SITE.base}/services/review-marketing`;

// 루트 layout 의 title.template 이 " | 하랑마케팅" 을 붙인다
export const metadata: Metadata = {
  title: REVIEW_MARKETING_TITLE,
  description: REVIEW_MARKETING_DESC,
  alternates: { canonical: URL },
  openGraph: { type: "website", title: "안내 문구부터 답글까지, 매장 리뷰 관리 대행 · 하랑마케팅", description: REVIEW_MARKETING_DESC, url: URL, images: [ogImage(REVIEW_MARKETING_TITLE)] },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
