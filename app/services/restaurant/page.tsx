import Film14 from "@/app/components/Film14";
import type { Metadata } from "next";
import { Plain, SearchSketch, CaseShots } from "../../components/PlainBlock";
import { PLAIN_TERMS } from "../../lib/plain-terms";
import IndustrySteps from "../../components/IndustrySteps";
import { INDUSTRY_EXTRA } from "../../lib/industry-extra";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import AnswerBlock from "../../components/AnswerBlock";
import RankRecords from "../../components/RankRecords";
import FaqAccordion from "../../components/FaqAccordion";
import JsonLd from "../../components/JsonLd";
import { SITE, faqLd, webPageLd, type FaqItem, PAGE_UPDATED, ogImage } from "../../lib/seo";
import { byIndustry, byKeyword, fmt, fmtSentence, gap } from "../../lib/rank-records";

/*
 * 순위 문장 — 손으로 적지 않는다.
 * 여기 숫자를 직접 써 뒀더니 셋 중 둘이 틀린 값이 됐다. 56위 → 1위는 08-31 스냅샷에
 * 아예 없는 기록이었고, 역세권 맛집도 13위가 아니라 11위에서 시작한 기록이다.
 * 기록이 없으면 그 절이 통째로 빠진다 (C-42).
 */
const FOOD_TOP = [...byIndustry("음식점")]
  .filter((r) => r.keyword === "지역 맛집 키워드")
  .sort((a, b) => gap(b) - gap(a));
const FOOD_1 = FOOD_TOP[0];
const FOOD_2 = FOOD_TOP[1];
const FOOD_STN = byKeyword("지역 역세권 맛집 키워드");

const FOOD_DURATIONS = [
  FOOD_1 && `지역 맛집 키워드가 ${FOOD_1.from}위에서 ${FOOD_1.to}위까지 ${FOOD_1.days}일`,
  FOOD_2 && `다른 곳은 ${FOOD_2.from}위에서 ${FOOD_2.to}위까지 ${FOOD_2.days}일`,
  FOOD_STN && `지역 역세권 맛집 키워드가 ${FOOD_STN.from}위에서 ${FOOD_STN.to}위까지 ${FOOD_STN.days}일`,
]
  .filter(Boolean)
  .join(", ");

const FOOD_STORY = [
  FOOD_1 && `하랑마케팅이 진행한 음식점은 지역 맛집 키워드에서 ${fmtSentence(FOOD_1)}.`,
  FOOD_2 && `다른 매장은 같은 유형 키워드에서 ${fmtSentence(FOOD_2)}.`,
  FOOD_STN && `지역 역세권 맛집 키워드에서는 ${fmtSentence(FOOD_STN)}.`,
]
  .filter(Boolean)
  .join(" ");
/* 기록이 없으면 FOOD_STORY 가 비어 문장 사이에 빈칸이 두 번 남는다. 끼울 때는 뒤 칸까지 같이 붙인다 */
const FOOD_STORY_SP = FOOD_STORY ? `${FOOD_STORY} ` : "";

const FOOD_FACTS = [
  ...(FOOD_1 ? [{ label: FOOD_1.keyword, value: fmt(FOOD_1) }, { label: "계측 기간", value: `${FOOD_1.days}일` }] : []),
  { label: "순위 계측", value: "순위 스냅샷" },
  { label: "상담·진단", value: "0원" },
];

/*
 * WebPage 구조화 데이터 - 이 페이지가 무엇인지 · 언제 바뀌었는지 · 어느 문장을 소리 내 읽어도 되는지(speakable) 를
 * AI 검색과 답변 엔진에 알린다 (2026-09-20 · 요청 68 · D-0290). 문장은 layout metadata 와 FOOD_STORY(순위 정본이
 * 찍은 문장) 를 그대로 재사용해 손으로 적은 숫자가 없다.
 */
const FOOD_PAGE_LD = webPageLd({
  path: "/services/restaurant",
  name: "음식점·식당 마케팅 대행 | 네이버 플레이스 정보 정비·순위 계측",
  description: `음식점·식당 전문 마케팅. 플레이스 리뷰 전략, 맘카페 바이럴, 블로그 맛집 등록. ${FOOD_STORY_SP}방문객·매출·예약 건수는 계측 대상이 아니어서 수치로 제시하지 않습니다.`,
  dateModified: PAGE_UPDATED["/services/restaurant"],
});
import Link from "next/link";
import { ArrowRight, UtensilsCrossed, TrendingUp, Star, Users, CheckCircle2 } from "lucide-react";

export const metadata: Metadata = {
  title: "음식점마케팅 · 식당 마케팅 대행사 | 네이버 플레이스 정보 정비",
  description: "음식점·한식당·중식당·일식당·분식집 맞춤 마케팅입니다. 네이버 플레이스 SEO, 블로그 체험단, 맘카페 바이럴을 하며 상권 진단은 0원입니다.",
  keywords: ["음식점 마케팅", "식당 마케팅 대행사", "맛집 마케팅", "음식점 플레이스 SEO", "식당 블로그 마케팅"],
  openGraph: {
    title: "손님이 검색할 때 보이게, 음식점 마케팅 · 하랑마케팅",
    description: "네이버 플레이스와 블로그로 음식점 검색 노출을 만듭니다.",
    url: "https://www.harangmarketing.com/services/restaurant",
    images: [ogImage("음식점 마케팅 하랑마케팅")],
  },
};

const CHECKLIST = [
  "리뷰가 몇 개 없어서 손님이 그냥 지나간다",
  "네이버 플레이스에 내 가게가 안 보인다",
  "블로그 체험단을 어디서 구해야 할지 모른다",
  "점심·저녁 피크 외 시간대 매출이 너무 없다",
  "단골이 생기지 않고 신규 고객이 재방문을 안 한다",
  "주변 경쟁 식당보다 검색 순위가 항상 낮다",
];

/* 카페·치과 기록이 음식점 페이지 히어로에 걸려 있던 것을 음식점 기록으로 바꾼다.
   숫자 정본은 app/lib/rank-records.ts — 손으로 고치지 않는다 */
const RESULTS = byIndustry("음식점").slice(0, 3).map((r) => ({
  label: `${r.keyword}-${r.from}`,
  value: `${r.to}위`,
  sub: `${r.from}위에서 · ${r.days}일`,
}));

/* 화면에 보이는 문답을 그대로 FAQPage 로 내보낸다.
   (구조화 데이터와 본문이 어긋나면 구글이 리치 결과를 제거한다)
   숫자는 app/lib/rank-records.ts 계측값만 쓴다 - 손으로 적지 않는다. */
const SERVICE_FAQ: FaqItem[] = [
  {
    q: "네이버 검색광고와 플레이스·블로그 중 어디에 돈을 써야 하나요?",
    a:
      "성격이 다릅니다. 검색광고는 켜는 동안만 노출되는 비용이고, 네이버 플레이스와 블로그는 쌓아 두면 광고를 끄고도 남는 자산입니다. 당장 이번 달이 급한 곳은 두 가지를 같이 쓰고, 길게 보는 곳은 플레이스부터 세웁니다. 어느 쪽이든 지금 손님이 어디서 오는지 먼저 보고 정합니다.",
  },
  {
    q: "음식점 플레이스 순위는 얼마나 올라가나요?",
    a: FOOD_DURATIONS
      ? `저장해 둔 스냅샷 기준으로 ${FOOD_DURATIONS} 걸린 기록이 있습니다. 같은 기간에 순위가 내려간 곳도 있고 첫 페이지에 못 올라간 키워드도 있습니다. 그래서 몇 위까지 올려드린다는 약속은 하지 않습니다. 시작 전에 현재 순위를 재서 그 숫자부터 보여드립니다.`
      : "오르는 속도는 매장과 키워드마다 달라 한 숫자로 말씀드리기 어렵습니다. 순위가 내려가는 곳도 있고 첫 페이지에 못 올라가는 키워드도 있습니다. 그래서 몇 위까지 올려드린다는 약속은 하지 않습니다. 시작 전에 현재 순위를 재서 그 숫자부터 보여드립니다.",
  },
  {
    q: "리뷰에 악평이 달렸는데 지울 수 있나요?",
    a:
      "사실에 근거한 리뷰는 지울 수 없고 지우려 해서도 안 됩니다. 다만 욕설이나 명백한 허위 · 다른 가게와 혼동한 글은 플랫폼에 신고해 처리할 수 있습니다. 실제로 효과가 있는 것은 삭제보다 답글입니다. 어떻게 고쳤는지 적힌 답글은 그 리뷰를 읽는 다음 손님에게 설명이 됩니다.",
  },
  {
    q: "음식 사진은 전문가가 찍어야 하나요?",
    a:
      "꼭 그렇지는 않습니다. 창가 자리에서 낮에 찍고 접시를 정리하는 것만으로도 크게 달라집니다. 다만 대표 메뉴 서너 개는 제대로 찍어 두시는 편이 오래 남습니다. 저희는 밝기와 색온도를 맞추는 보정까지만 하고 양이나 크기를 실물과 다르게 만들지 않습니다.",
  },
  {
    q: "신메뉴를 낼 때마다 알려야 하나요?",
    a:
      "알리는 편이 낫습니다. 플레이스 소식과 블로그에 신메뉴가 올라가면 새 검색어가 하나 생기고, 기존 손님에게는 다시 올 이유가 됩니다. 다만 메뉴판과 가격을 같이 맞춰 두지 않으면 손님이 헛걸음합니다. 저희는 가격을 최신 메뉴판에서만 가져오고 지난 행사가를 쓰지 않습니다.",
  },
];

export default function RestaurantPage() {
  return (
    <>
      <Header />
      <main className="pt-[104px] md:pt-[108px]">
        <Film14 path="/services/restaurant" />
        <section className="bg-[var(--w-blue-99)] py-16 md:py-24 relative overflow-hidden">
          <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: "linear-gradient(#fff 1px,transparent 1px),linear-gradient(90deg,#fff 1px,transparent 1px)", backgroundSize: "60px 60px" }} />
          <div className="relative max-w-4xl mx-auto px-4 md:px-6 lg:px-8">
            <div className="inline-flex items-center gap-2 border border-gray-200 rounded-full px-4 py-1.5 mb-6">
              <UtensilsCrossed size={12} className="text-orange-600" />
              <span className="text-gray-600 text-xs font-medium">음식점·식당 전문 마케팅</span>
            </div>
            <h1 className="text-[36px] md:text-[52px] font-black text-gray-900 leading-tight mb-5">
              음식점 마케팅,<br />
              <span className="text-orange-600">네이버부터</span> 제대로 합니다
            </h1>
            <p className="text-gray-600 text-base md:text-lg leading-relaxed mb-8 max-w-2xl">
              네이버 플레이스 SEO부터 블로그 체험단, 지역 맘카페 바이럴까지, 손님이 가게를 고르는 자리에 집중하는 마케팅만 합니다.
            </p>
            {RESULTS.length > 0 && (
              <div className="grid grid-cols-3 gap-4 max-w-sm mb-8">
                {RESULTS.map(r => (
                  <div key={r.label} className="bg-white border border-gray-200 rounded-2xl p-3 text-center">
                    <div className="text-xl font-black text-orange-600 mb-0.5">{r.value}</div>
                    <div className="text-[11px] text-gray-600 leading-tight">{r.sub}</div>
                  </div>
                ))}
              </div>
            )}
            <div className="flex flex-col sm:flex-row gap-3">
              <Link href="/contact?industry=음식점"
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-orange-700 hover:bg-orange-800 text-white font-bold text-sm transition-colors">
                음식점 무료 상담 <ArrowRight size={15} />
              </Link>
              <Link href="/free-check"
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl border border-gray-200 hover:border-gray-200 text-gray-900 font-medium text-sm transition-colors">
                내 가게 무료 진단
              </Link>
            </div>
            <p className="mt-4 text-sm">
              <Link href="/services#pricing" className="inline-flex items-center min-h-11 text-gray-700 underline underline-offset-4 hover:text-gray-900 transition-colors">
                항목별 비용 보기
              </Link>
            </p>
          </div>
        </section>

        {/* AEO — 업종별 한 줄 정답 (AI 답변 엔진 인용 대상) */}
        <AnswerBlock
          question="음식점·식당 마케팅은 무엇부터 해야 하나요?"
          answer={`음식점·식당 마케팅은 네이버 플레이스 맛집 키워드 노출, 플레이스 리뷰 관리, 지역 맘카페 바이럴 순으로 접근하는 것이 효과적입니다. 검색해서 찾아오는 손님은 순위와 리뷰를 먼저 보기 때문입니다. ${FOOD_STORY_SP}네이버 플레이스 순위는 스냅샷으로 저장해 월 리포트로 공유합니다. 방문객·매출·예약 건수는 계측 대상이 아니어서 수치로 제시하지 않습니다. 음식점 마케팅 비용은 진행 범위에 따라 달라져 현황 진단 후 안내드리며, 상담과 진단은 0원입니다.`}
          facts={FOOD_FACTS}
        />

        {/* 처음 보는 대표님용 쉬운 풀이 · 뜻풀이는 app/lib/plain-terms.ts */}
        <Plain
          what="손님이 동네 맛집을 검색했을 때 우리 가게가 보이도록 네이버 플레이스 정보와 사진, 방문 후기, 지역 커뮤니티 글을 채우는 일입니다."
          who="단골은 있는데 새 손님이 검색으로 들어오지 않는 음식점 대표님께 필요합니다."
          terms={[PLAIN_TERMS.place, PLAIN_TERMS.placeSeo, PLAIN_TERMS.review, PLAIN_TERMS.momcafe]}
        >
          <SearchSketch focus={["place", "post"]} />
        </Plain>


        <CaseShots slug="food" label="음식점" />

        {/* 순위 계측 기록 — 숫자는 app/lib/rank-records.ts 한 곳에서만 온다 */}
        <RankRecords industries={["음식점"]} industryLabel="음식점·식당" caseIndustries={["샤브샤브집", "고깃집", "횟집", "돈가스집"]} />

        <section className="py-14 md:py-20 bg-white">
          <div className="max-w-4xl mx-auto px-4 md:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
              <div>
                <h2 className="text-2xl font-black text-gray-900 mb-2">이런 문제 겪고 계신가요?</h2>
                <p className="text-gray-500 text-sm mb-6">음식점 대표님들이 가장 많이 말씀하시는 고민들입니다</p>
                <div className="space-y-3">
                  {CHECKLIST.map(item => (
                    <div key={item} className="flex items-start gap-3 p-3 bg-orange-50 border border-orange-100 rounded-xl">
                      <CheckCircle2 size={15} className="text-orange-500 mt-0.5 shrink-0" strokeWidth={2.5} />
                      <span className="text-sm text-gray-700">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <h2 className="text-2xl font-black text-gray-900 mb-2">이렇게 해결합니다</h2>
                <p className="text-gray-500 text-sm mb-6">음식점 채널별 맞춤 전략</p>
                <div className="space-y-4">
                  {[
                    { icon: TrendingUp, color: "from-blue-500 to-indigo-600", title: "네이버 플레이스 SEO", desc: "지역 키워드 '맛집', '역세권 맛집' 등 롱테일 키워드 공략. 리뷰 수·답글률·사진 수를 알고리즘 기준에 맞춰 최적화합니다." },
                    { icon: Star, color: "from-blue-600 to-orange-500", title: "블로그 체험단 운영", desc: "파워블로거, 인플루언서 체험단 섭외·운영. 1회성이 아니라 콘텐츠를 꾸준히 쌓아 검색에 걸릴 글을 늘립니다." },
                    { icon: Users, color: "from-blue-500 to-blue-700", title: "지역 맘카페 바이럴", desc: "동네 맘카페와 지역 커뮤니티에 매장 소식을 배포합니다. 게시 URL 과 매체사 전달 내역을 그대로 드립니다." },
                  ].map(s => (
                    <div key={s.title} className="flex gap-4 p-4 bg-gray-50 rounded-2xl border border-gray-100">
                      <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 shadow-sm" style={{ background: "var(--w-primary)" }}>
                        <s.icon size={16} className="text-white" strokeWidth={2.5} />
                      </div>
                      <div>
                        <div className="font-black text-gray-900 text-sm mb-1">{s.title}</div>
                        <div className="text-xs text-gray-500 leading-relaxed">{s.desc}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <IndustrySteps industry="restaurant" />

        {/* 자주 묻는 질문 - 화면 노출 + FAQPage 구조화 데이터 */}
        <JsonLd data={FOOD_PAGE_LD} />
        <JsonLd data={faqLd([...SERVICE_FAQ, ...INDUSTRY_EXTRA.restaurant.faqs], `${SITE.base}/services/restaurant`)} />
        <FaqAccordion
          items={SERVICE_FAQ}
          title="음식점 대표님들이 가장 많이 묻는 질문"
          subtitle="상담에서 실제로 나온 질문을 그대로 옮겼습니다. 순위 숫자는 저장해 둔 스냅샷 실측값입니다."
          showMoreHref="/faq"
        />

        <section className="py-14 bg-[var(--w-blue-99)]">
          <div className="max-w-2xl mx-auto px-4 text-center">
            <h2 className="text-2xl md:text-3xl font-black text-gray-900 mb-3">음식점 무료 진단 받기</h2>
            <p className="text-gray-600 text-sm mb-7">현재 검색 순위 확인부터 경쟁 식당 비교까지 0원.</p>
            <Link href="/contact?industry=음식점"
              className="inline-flex items-center gap-2 bg-orange-500 hover:bg-orange-400 text-white font-bold px-7 py-3.5 rounded-xl transition-colors text-sm">
              무료 상담 신청 <ArrowRight size={15} />
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
