import type { Metadata } from "next";
import { SITE, ogImage } from "../../lib/seo";
import { NAVER_ADS_TITLE, NAVER_ADS_DESC } from "../../lib/keyword-pages";

const URL = `${SITE.base}/services/naver-ads`;

// 루트 layout 의 title.template 이 " | 하랑마케팅" 을 붙인다
export const metadata: Metadata = {
  title: NAVER_ADS_TITLE,
  description: NAVER_ADS_DESC,
  alternates: { canonical: URL },
  openGraph: { type: "website", title: "광고비와 대행비를 나눠서, 네이버 광고 세팅과 운영 · 하랑마케팅", description: NAVER_ADS_DESC, url: URL, images: [ogImage(NAVER_ADS_TITLE)] },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
