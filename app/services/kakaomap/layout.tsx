import type { Metadata } from "next";
import { SITE, ogImage } from "../../lib/seo";
import { KAKAOMAP_TITLE, KAKAOMAP_DESC } from "../../lib/keyword-pages";

const URL = `${SITE.base}/services/kakaomap`;

// 루트 layout 의 title.template 이 " | 하랑마케팅" 을 붙인다
export const metadata: Metadata = {
  title: KAKAOMAP_TITLE,
  description: KAKAOMAP_DESC,
  alternates: { canonical: URL },
  openGraph: { type: "website", title: "영업시간부터 지도 위치까지, 카카오맵 매장관리 대행 · 하랑마케팅", description: KAKAOMAP_DESC, url: URL, images: [ogImage(KAKAOMAP_TITLE)] },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
