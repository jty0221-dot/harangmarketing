import type { Metadata } from "next";
import InfluencerPreview from "../../components/InfluencerPreview";
import ManuscriptPlans from "../../components/ManuscriptPlans";
import KeywordServicePage from "../../components/KeywordServicePage";
import { BLOG_EXPOSURE, BLOG_EXPOSURE_DESC, BLOG_EXPOSURE_TITLE } from "../../lib/exposure-pages";
import { SITE, ogImage } from "../../lib/seo";

const URL = `${SITE.base}${BLOG_EXPOSURE.path}`;

// 루트 layout 의 title.template 이 " | 하랑마케팅" 을 붙인다
export const metadata: Metadata = {
  title: BLOG_EXPOSURE_TITLE,
  description: BLOG_EXPOSURE_DESC,
  keywords: ["블로그 상위노출", "네이버 블로그 상위노출", "인플루언서 블로그 상위노출", "블로그 상위노출 방법", "블로그 상위노출 비용", "블로그 키워드 고르기"],
  alternates: { canonical: URL },
  openGraph: { type: "website", title: `${BLOG_EXPOSURE.h1} · 하랑마케팅`, description: BLOG_EXPOSURE_DESC, url: URL, images: [ogImage(BLOG_EXPOSURE_TITLE)] },
};

export default function Page() {
  return (
    <KeywordServicePage d={BLOG_EXPOSURE} top={<><InfluencerPreview /><ManuscriptPlans /></>}>
      <section className="bg-[var(--w-blue-99)] py-10 md:py-12">
        <p className="mx-auto max-w-4xl px-4 text-sm leading-relaxed text-gray-700 md:px-6 md:text-base lg:px-8">
          네이버는 2018년 보도자료에서 믿을 수 있는 문서를 오랜 기간 꾸준히 만들어 왔는지가 블로그 검색 순위의 중요한 요소라고 설명했습니다.{" "}
          <a href="https://www.navercorp.com/media/pressReleasesDetail?seq=29672" target="_blank" rel="noopener noreferrer" className="font-semibold text-blue-700 underline underline-offset-4">
            네이버 보도자료 원문
          </a>
        </p>
      </section>
    </KeywordServicePage>
  );
}
