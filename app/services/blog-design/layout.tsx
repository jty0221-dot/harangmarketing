import type { Metadata } from "next";
import { SITE, ogImage } from "../../lib/seo";
import { BLOG_DESIGN_TITLE, BLOG_DESIGN_DESC } from "../../lib/keyword-pages";

const URL = `${SITE.base}/services/blog-design`;

// 루트 layout 의 title.template 이 " | 하랑마케팅" 을 붙인다
export const metadata: Metadata = {
  title: BLOG_DESIGN_TITLE,
  description: BLOG_DESIGN_DESC,
  alternates: { canonical: URL },
  openGraph: { type: "website", title: "네이버 블로그를 홈페이지처럼, 홈페이지형 블로그 제작 · 하랑마케팅", description: BLOG_DESIGN_DESC, url: URL, images: [ogImage(BLOG_DESIGN_TITLE)] },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
