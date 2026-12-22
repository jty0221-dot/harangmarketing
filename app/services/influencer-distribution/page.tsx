import type { Metadata } from "next";
import Link from "next/link";
import InfluencerPreview from "../../components/InfluencerPreview";
import KeywordServicePage from "../../components/KeywordServicePage";
import { INFLUENCER_DESC, INFLUENCER_PAGE, INFLUENCER_TITLE } from "../../lib/exposure-pages";
import {
  INFLUENCER_COMPARE,
  INFLUENCER_CTA_HREF,
  INFLUENCER_FIT,
  INFLUENCER_OFFER,
} from "../../lib/influencer-distribution";
import { SITE, ogImage } from "../../lib/seo";
import { Check } from "lucide-react";

const URL = `${SITE.base}${INFLUENCER_PAGE.path}`;

// 루트 layout 의 title.template 이 " | 하랑마케팅" 을 붙인다
export const metadata: Metadata = {
  title: INFLUENCER_TITLE,
  description: INFLUENCER_DESC,
  keywords: ["인플루언서 배포", "인플루언서 블로그 상위노출", "네이버 인플루언서 배포", "인플루언서 블로그 배포", "블로그 배포 대행", "인플루언서 마케팅 비용"],
  alternates: { canonical: URL },
  openGraph: { type: "website", title: "검색 화면으로 확인하는 인플루언서 배포 · 하랑마케팅", description: INFLUENCER_DESC, url: URL, images: [ogImage(INFLUENCER_TITLE)] },
};

export default function Page() {
  return (
    <KeywordServicePage
      d={INFLUENCER_PAGE}
      top={<InfluencerPreview />}
    >
      <section className="bg-[var(--w-blue-99)] py-14 md:py-20">
        <div className="mx-auto max-w-5xl px-4 md:px-6 lg:px-8">
          <h2 className="text-2xl font-black text-gray-900 md:text-3xl">블로그 · 카페 · 인플루언서 비교</h2>
          <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
            {INFLUENCER_COMPARE.map((c) => (
              <div key={c.name} className={`rounded-2xl bg-white p-5 shadow-sm md:p-6 ${"current" in c ? "border-2 border-blue-600" : "border border-gray-200"}`}>
                <h3 className="text-lg font-bold text-gray-900">{c.name}</h3>
                <p className="mt-1 text-sm font-semibold text-blue-700">{c.where}</p>
                <p className="mt-3 text-sm leading-relaxed text-gray-700">{c.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm md:p-6">
              <h2 className="text-lg font-bold text-gray-900">이런 대표님께 맞습니다</h2>
              <ul className="mt-4 space-y-3">
                {INFLUENCER_FIT.map((t) => (
                  <li key={t} className="flex items-start gap-2.5 text-sm leading-relaxed text-gray-700 md:text-base">
                    <Check size={18} strokeWidth={2.5} className="mt-1 shrink-0 text-blue-700" />
                    {t}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm md:p-6">
              <h2 className="text-lg font-bold text-gray-900">금액</h2>
              <ul className="mt-4 divide-y divide-gray-200">
                {INFLUENCER_OFFER.tiers.map((t) => (
                  <li key={t.name} className="flex flex-wrap items-baseline justify-between gap-2 py-3 first:pt-0">
                    <span className="text-sm font-semibold text-gray-700 md:text-base">
                      {t.name}
                      {t.recommended && <span className="ml-2 rounded-md bg-blue-600 px-1.5 py-0.5 text-xs font-bold text-white">추천</span>}
                    </span>
                    <span className="text-xl font-black tabular-nums text-gray-900">{t.price}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-sm leading-relaxed text-gray-700">{INFLUENCER_OFFER.recommend}</p>
              <p className="mt-1 text-sm leading-relaxed text-gray-600">{INFLUENCER_OFFER.priceNote}</p>
              <Link href={INFLUENCER_CTA_HREF} className="mt-5 inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-blue-600 px-5 font-bold text-white transition-colors hover:bg-blue-700">
                {INFLUENCER_OFFER.cta}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </KeywordServicePage>
  );
}
