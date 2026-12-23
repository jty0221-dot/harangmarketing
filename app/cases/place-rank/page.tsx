import Film14 from "@/app/components/Film14";
import RankSetsFilm from "@/app/components/RankSetsFilm";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Filter } from "lucide-react";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import JsonLd from "../../components/JsonLd";
import AnswerBlock from "../../components/AnswerBlock";
import { SketchCard, SearchSketch } from "../../components/PlainBlock";
import { PLAIN_TERMS } from "../../lib/plain-terms";
import PlaceRankExplorer from "./PlaceRankExplorer";
import { RANK_CASE_NOTE } from "../../components/PlaceRankCases";
import PlaceRankMonitoring from "../../components/PlaceRankMonitoring";
import { SITE, breadcrumbLd, faqLd, itemListLd, webPageLd, updatedAt, type FaqItem, ogImage, META_DESC_MAX } from "../../lib/seo";
import FaqAccordion from "../../components/FaqAccordion";
import {
  PLACE_RANK_CASES,
  PLACE_RANK_GENERATED,
  PLACE_RANK_EXCLUSIONS,
  PLACE_RANK_EXCLUSIONS_NOTE,
  PLACE_RANK_LABEL_NOTE,
  PLACE_RANK_MEASURE_TIME,
  PLACE_RANK_BIGGEST_GAIN,
  PLACE_RANK_INDUSTRIES,
  fmtArrow,
  fmtMoveDays,
} from "../../lib/place-rank-cases";

/**
 * 매장별 순위 계측 사례 전체 목록.
 *
 * 숫자와 표기는 app/lib/place-rank-cases.ts 에서만 온다. 이 파일에 순위를 적지 않는다.
 * 병 · 의원 사례는 lib 의 필터에서 걸러지므로 여기서 다시 거르지 않는다.
 */

const PATH = "/cases/place-rank";
/**
 * 순위 기록을 볼 때 자주 묻는 것 — 화면 FAQ 와 FAQPage JSON-LD 가 같은 배열을 쓴다 (seo.ts 원칙 1 · 3).
 * 답은 이 페이지에 이미 있는 문장(제외 기준 · 재는 시각)을 그대로 옮긴 것이라 손으로 적은 숫자가 없다.
 * 질문형 소제목과 직답 한 문단이 AI 검색 · 답변 엔진에 인용되는 단위다 (2026-09-20 · D-0290 · 요청 68).
 */
const RANK_FAQ: FaqItem[] = [
  {
    q: "순위는 언제 재나요?",
    a: `${PLACE_RANK_MEASURE_TIME}에 재서 그날 값으로 남깁니다. 재지 못한 날은 빈칸으로 두고, 내려간 키워드는 원인을 찾아 손본 뒤 다시 잽니다.`,
  },
  { q: "여기 적힌 순위는 언제 잰 값인가요?", a: PLACE_RANK_EXCLUSIONS[2].body },
  { q: "상호와 지역명은 왜 없나요?", a: PLACE_RANK_EXCLUSIONS[1].body },
  { q: "1페이지는 어디까지인가요?", a: PLACE_RANK_EXCLUSIONS[0].body },
  { q: "방문객이나 매출도 보여 주시나요?", a: PLACE_RANK_EXCLUSIONS[3].body },
  { q: "몇 위까지 올려 주시나요?", a: PLACE_RANK_EXCLUSIONS[4].body },
];
/** 업종은 기록에서 뽑는다. 손으로 적으면 기록이 빠진 업종이 설명에 남는다 */
const DESCRIPTION_LISTED = `네이버 플레이스 순위 계측 기록입니다. ${PLACE_RANK_INDUSTRIES.join("·")}의 시작 순위와 확인된 순위, 걸린 일수만 적었습니다.`;
// 업종이 늘어 80자(META_DESC_MAX · npm run check:meta)를 넘으면 업종 나열만 '업종별' 로 줄인다
const DESCRIPTION = [...DESCRIPTION_LISTED].length <= META_DESC_MAX
  ? DESCRIPTION_LISTED
  : "네이버 플레이스 순위 계측 기록입니다. 업종별 시작 순위와 확인된 순위, 걸린 일수만 적었습니다.";

export const metadata: Metadata = {
  title: "네이버 플레이스 순위 계측 사례 | 업종·지역별 기록",
  description: DESCRIPTION,
  keywords: [
    "네이버 플레이스 순위",
    "플레이스 정보 정비 사례",
    "업종별 플레이스 순위 사례",
    "청소업체 플레이스 마케팅",
    "카페 플레이스 순위",
    "플레이스 순위 계측",
  ],
  alternates: { canonical: `https://www.harangmarketing.com${PATH}` },
  openGraph: {
    title: "네이버 플레이스 순위 계측 사례 | 하랑마케팅",
    description: DESCRIPTION,
    url: `https://www.harangmarketing.com${PATH}`,
    images: [ogImage("하랑마케팅 순위 계측 사례")],
  },
};

const LIST_LD = itemListLd({
  path: PATH,
  name: "네이버 플레이스 순위 계측 사례",
  items: PLACE_RANK_CASES.map((c) => ({
    name: `${c.keywords[0].detail} 키워드 ${fmtMoveDays(c.keywords[0])}`,
    path: `${PATH}#case-${c.code.toLowerCase()}`,
    description: `${c.industry} · ${c.label} · ${fmtMoveDays(c.keywords[0])} · ${c.asOf} 계측`,
  })),
});

const PAGE_LD = webPageLd({
  path: PATH,
  name: "네이버 플레이스 순위 계측 사례",
  description: DESCRIPTION,
  type: "CollectionPage",
  // 페이지 코드가 바뀐 날(PAGE_UPDATED)과 순위 데이터를 다시 만든 날 중 늦은 쪽. sitemap 도 같은 값을 쓴다 (2026-09-20 · 요청 69)
  dateModified: updatedAt(PATH, PLACE_RANK_GENERATED),
});

const CRUMB_LD = breadcrumbLd([
  { name: "홈", path: "/" },
  { name: "사례", path: "/cases" },
  { name: "플레이스 순위 계측", path: PATH },
]);

const LINKS = [
  { href: "/services/place", label: "네이버 플레이스 SEO", desc: "이 기록을 만든 작업이 무엇인지 봅니다" },
  { href: "/cases", label: "전체 성공 사례", desc: "업종별 순위 기록과 맡아 온 매장 수" },
  { href: "/portfolio", label: "업종별 마케팅 사례", desc: "블로그에 공개한 사례와 관리 매장 이력" },
  { href: "/free-check", label: "무료 진단 신청", desc: "지금 우리 매장 순위부터 재 봅니다" },
];

const recordGuide = {
  title: "측정 당시의 순위를 표시합니다",
  body: "키워드마다 처음 측정한 순위와 이후 확인한 순위를 기록합니다. 이후에 순위가 달라진 경우에도 사례에는 당시 측정값을 남깁니다.",
};

export default function PlaceRankCasesPage() {
  return (
    <>
      <JsonLd data={PAGE_LD} />
      <JsonLd data={LIST_LD} />
      <JsonLd data={CRUMB_LD} />
      <Header />
      <main className="pt-[104px] md:pt-[108px]">
        <Film14 path="/cases/place-rank" />
        <section className="bg-[var(--w-blue-99)] py-12 md:py-16">
          <div className="max-w-6xl mx-auto px-4 md:px-6 lg:px-8">
            <h1 className="w-section-title text-gray-900">
              네이버 플레이스 순위,
              <br />
              잰 그대로 적었습니다
            </h1>
            <p className="mt-5 text-sm md:text-base text-gray-700 leading-relaxed max-w-2xl">
              하랑마케팅이 관리하는 매장의 네이버 플레이스 순위를 정해진 시각에 재서 남긴 기록입니다.
              시작 순위와 확인된 순위, 걸린 일수만 적었습니다.
            </p>
            <p className="mt-3 text-xs md:text-sm text-gray-600 leading-relaxed max-w-2xl">
              {PLACE_RANK_LABEL_NOTE}
            </p>
          </div>
        </section>

        <AnswerBlock
          question="하랑마케팅의 네이버 플레이스 순위 계측 결과는 어떤가요?"
          answer={`직접 저장한 네이버 플레이스 순위를 키워드마다 한 장씩 공개합니다. 검색량이 큰 키워드부터 보면 ${PLACE_RANK_CASES.slice(0, 4)
            .map((c) => `${c.industry} ${c.keywords[0].detail} 키워드 ${fmtMoveDays(c.keywords[0])}`)
            .join(", ")}. ${RANK_CASE_NOTE}`}
          facts={[
            { label: "순위 계측", value: "정해진 시각" },
            { label: "최대 상승", value: PLACE_RANK_BIGGEST_GAIN ? fmtArrow(PLACE_RANK_BIGGEST_GAIN.best) : "계측 중" },
            { label: "측정 방식", value: "순위 추적 도구" },
          ]}
        />

        {/* 처음 보는 대표님용 · 카드 읽는 법. 뜻풀이는 app/lib/plain-terms.ts */}
        <SketchCard
          eyebrow="처음이시라면"
          title="이 기록은 이렇게 읽습니다"
          desc="카드 한 장이 키워드 하나입니다. 상호와 지역명은 적지 않았습니다."
          terms={[PLAIN_TERMS.place, PLAIN_TERMS.keyword, PLAIN_TERMS.snapshot, PLAIN_TERMS.exposure]}
        >
          <SearchSketch focus={["place"]} />
        </SketchCard>

        {/* 올린 뒤에도 계속 재고 있다는 것 — 세는 값 없이 재는 방식만 보여준다 (2026-09-07 (월) 대표 지시) */}
        <PlaceRankMonitoring background="bg-white" />

        {/* 순위 추적 화면을 세트째 잘라 만든 영상 (2026-12-23 (수) 대표 지시 · 날짜 · 업종 · 주소 줄이 보이게) */}
        <section className="py-12 md:py-16 bg-white border-t border-gray-100">
          <div className="max-w-6xl mx-auto px-4 md:px-6 lg:px-8">
            <h2 className="w-section-title text-gray-900">순위 추적 화면을 그대로 보여 드립니다</h2>
            <p className="mt-2 mb-6 md:mb-8 text-sm text-gray-500 leading-relaxed max-w-2xl">
              업종마다 한 세트씩, 처음 잰 날과 마지막으로 잰 날의 순위를 나란히 놓았습니다.
            </p>
            <RankSetsFilm />
          </div>
        </section>

        <section className="py-12 md:py-16 bg-gray-50">
          <div className="max-w-6xl mx-auto px-4 md:px-6 lg:px-8">
            <PlaceRankExplorer />
            <p className="mt-6 text-xs text-gray-500 leading-relaxed max-w-3xl">
              {RANK_CASE_NOTE}
            </p>
          </div>
        </section>

        {/*
          화면에 올리지 않는 것 — /cases 의 「계측 방법과 제외 기준 보기」 가 약속한 쪽.
          문구는 전부 app/lib/place-rank-cases.ts 에서 온다. 여기서 기준을 새로 만들지 않는다.
        */}
        <section className="py-12 md:py-16 bg-white">
          <div className="max-w-6xl mx-auto px-4 md:px-6 lg:px-8">
            <p
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest mb-3"
              style={{ color: "var(--w-primary)" }}
            >
              <Filter size={13} strokeWidth={2.5} />
              Exclusions
            </p>
            <h2 className="text-lg md:text-xl font-black text-gray-900">화면에 올리지 않는 것</h2>
            <p className="mt-2 text-sm text-gray-600 leading-relaxed max-w-3xl">
              {PLACE_RANK_EXCLUSIONS_NOTE}
            </p>
            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
              {PLACE_RANK_EXCLUSIONS.map(x => x === PLACE_RANK_EXCLUSIONS[2] ? recordGuide : x).map((x, i) => (
                <div
                  key={x.title}
                  className="bg-gray-50 border border-gray-100 rounded-2xl p-4 md:p-5"
                >
                  <p className="flex items-start gap-2 text-sm font-bold text-gray-900">
                    <span
                      className="shrink-0 text-xs font-black tabular-nums"
                      style={{ color: "var(--w-primary)" }}
                    >
                      {i + 1})
                    </span>
                    {x.title}
                  </p>
                  <p className="mt-2 text-xs md:text-[13px] text-gray-600 leading-relaxed">
                    {x.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <JsonLd data={faqLd(RANK_FAQ, `${SITE.base}${PATH}`)} />
        <FaqAccordion
          items={RANK_FAQ.map(item => item.a === PLACE_RANK_EXCLUSIONS[2].body ? { ...item, a: recordGuide.body } : item)}
          title="순위 기록을 보실 때 자주 묻는 것"
          subtitle="여기 적힌 답은 위 카드와 제외 기준의 문장을 그대로 옮긴 것입니다."
          showMoreHref="/faq"
        />

        <section className="py-12 md:py-16 bg-white border-t border-gray-100">
          <div className="max-w-6xl mx-auto px-4 md:px-6 lg:px-8">
            <h2 className="text-lg md:text-xl font-black text-gray-900 mb-5">이어서 볼 곳</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
              {LINKS.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className="group bg-gray-50 hover:bg-white border border-gray-100 hover:border-gray-200 rounded-2xl p-4 md:p-5 transition-colors"
                >
                  <p className="text-sm font-semibold text-gray-900">{l.label}</p>
                  <p className="mt-1 text-xs text-gray-500 leading-relaxed">{l.desc}</p>
                  <span
                    className="mt-3 inline-flex items-center gap-1 text-xs font-bold"
                    style={{ color: "var(--w-primary)" }}
                  >
                    바로 가기
                    <ArrowRight size={12} />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
