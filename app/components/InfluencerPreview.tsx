import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  INFLUENCER_OFFER,
  INFLUENCER_REFS,
  INFLUENCER_REF_CATEGORIES,
  INFLUENCER_REF_HREF,
  INFLUENCER_REF_LATEST,
  INFLUENCER_REF_TOTAL,
  shortDate,
} from "../lib/influencer-distribution";

/** 업종마다 가장 최근 캡처 한 장씩. 같은 업종만 줄지어 보이지 않게 한다 */
const PREVIEW = INFLUENCER_REF_CATEGORIES.flatMap((c) => INFLUENCER_REFS.find((r) => r.category === c.slug) ?? []).slice(0, 6);

export default function InfluencerPreview() {
  return (
    <section className="bg-white py-14 md:py-20">
      <div className="mx-auto max-w-5xl px-4 md:px-6 lg:px-8">
        <h2 className="w-section-title text-gray-900">인플루언서 배포 검색 화면 {INFLUENCER_REF_TOTAL}건</h2>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-gray-700 md:text-base">
          {INFLUENCER_REF_CATEGORIES.length}개 업종 키워드로 검색한 날의 화면입니다. 가장 최근 캡처는 {shortDate(INFLUENCER_REF_LATEST)}입니다.
        </p>
        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
          {PREVIEW.map((r) => (
            <figure key={r.image} className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
              <figcaption className="flex items-center justify-between gap-2 border-b border-gray-200 bg-[var(--w-blue-99)] px-4 py-3">
                <span className="min-w-0 truncate text-base font-bold text-gray-900">{r.keyword}</span>
                <span className="shrink-0 text-[13px] text-gray-600">{shortDate(r.date)} 캡처</span>
              </figcaption>
              <img src={r.image} alt={`'${r.keyword}' 검색 화면의 인플루언서 글 캡처`} width={r.w} height={r.h} loading="lazy" decoding="async" className="block h-auto w-full" />
            </figure>
          ))}
        </div>
        <p className="mt-4 text-[13px] leading-relaxed text-gray-600">
          하랑이 함께 쓰는 협력 배포망의 게시 실적입니다. 하랑이 단독으로 진행한 건만 모은 것은 아닙니다. {INFLUENCER_OFFER.footnote}
        </p>
        <Link href={INFLUENCER_REF_HREF} className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[var(--w-primary)] px-6 font-bold text-white transition-colors hover:bg-[var(--w-primary-strong)] md:w-auto">
          업종별 캡처 전체 보기 <ArrowRight size={18} strokeWidth={2.5} />
        </Link>
      </div>
    </section>
  );
}
