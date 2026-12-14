import Film14 from "@/app/components/Film14";
import type { Metadata } from "next";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import AnswerBlock from "../../components/AnswerBlock";
import RankRecords from "../../components/RankRecords";
import FaqAccordion from "../../components/FaqAccordion";
import JsonLd from "../../components/JsonLd";
import { SITE, ORG_ID, LOCAL_ID, faqLd, webPageLd, breadcrumbLd, type FaqItem, PAGE_UPDATED, ogImage } from "../../lib/seo";
import {
  byKeyword,
  CLINIC_INDUSTRIES, CLINIC_LINES, CLINIC_NOTE,
  CLINIC_KEYWORDS, CLINIC_SUMMARY, CLINIC_STATUS_LINES,
} from "../../lib/rank-records";

/*
 * 순위 문장 — 손으로 적지 않는다.
 * 병·의원 화면이라 더 엄하다. 이미 계측한 것만 적고 앞으로 어떻게 된다는 말은 적지 않는다
 * (C-50 · D-0177). 그런데 여기 숫자를 직접 써 뒀더니 세 줄이 다 틀린 값이 됐다.
 * 지역 치과 5위에서 1위는 08-31 스냅샷에서 사라진 기록이고, 역세권 치과와 피부과도 값이 달라졌다.
 * 기록이 없으면 문장이 통째로 빠진다 (C-42).
 *
 * 문장까지 이 파일에서 만들지 않는다. 같은 말을 화면과 JSON-LD 와 llms.txt 가 같이 쓰는데
 * 세 곳에서 따로 만들면 스냅샷이 바뀌는 날 서로 다른 말을 한다.
 * app/lib/rank-records.ts 의 CLINIC_ 상수들이 그 한 곳이다 (진우 판정 제4-C절 · 2026-09-06 (일)).
 */
const DENTAL = byKeyword("지역 치과 키워드");
const DERMA = byKeyword("지역 피부과 키워드");

/** 병·의원 서술문 — 공통 한 줄 뒤에 업종 줄이 붙는다 */
const CLINIC_STORY = [CLINIC_NOTE, ...CLINIC_LINES].filter(Boolean).join(" ");

const clinicRecord = (r: { days: number; from: number; to: number }) =>
  `${r.days}일 계측 · 시작 ${r.from}위 · 확인 ${r.to}위`;
const clinicSummary = "병·의원별로 검색 키워드를 정하고 네이버 플레이스 순위를 측정했습니다. 표에는 그중 일부 사례를 실었습니다.";

/*
 * WebPage 구조화 데이터 - 이 페이지가 무엇인지 · 언제 바뀌었는지 · 어느 문장을 소리 내 읽어도 되는지(speakable) 를
 * AI 검색과 답변 엔진에 알린다 (2026-09-20 · 요청 68 · D-0290). 문장은 layout metadata 와 CLINIC_ 상수를 그대로
 * 재사용해 손으로 적은 숫자가 없다. 타입은 WebPage 하나다 - 의료기관 타입(MedicalBusiness 류)은 우리 도메인에
 * 쓰지 않는다 (진우 판정 제8절 · 의료법 제56조 제1항 · C-50).
 */
const CLINIC_PAGE_LD = webPageLd({
  path: "/services/clinic",
  name: "의원·한의원·피부과 마케팅 대행 | 의료법 준수 · 플레이스 SEO",
  description: `의원·한의원·피부과 전문 마케팅. 의료법 준수 블로그, 플레이스 SEO, 리뷰 답글 관리. ${CLINIC_STORY} 방문객·매출·예약 건수는 계측 대상이 아니어서 수치로 제시하지 않습니다.`,
  dateModified: PAGE_UPDATED["/services/clinic"],
});

/* Service · 빵부스러기 JSON-LD (2026-09-21 · 요청 70 · layout.tsx 에서 옮김)
   레이아웃에 두면 하위 경로 medical-ad-guide 까지 Service 와 빵부스러기가 두 벌 실렸다.
   문구는 옮기기 전과 글자까지 같다 (진우 판정 제4-C절 · 제8절 · 의료기관 타입 금지). */
const CLINIC_SERVICE_LD = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "의원·한의원·피부과 마케팅 대행",
  provider: { "@id": LOCAL_ID },
  brand: { "@id": ORG_ID },
  inLanguage: "ko-KR",
  serviceOutput: {
    "@type": "Thing",
    name: "플레이스 순위 계측 기록",
    description: `의원·한의원·피부과 전문 마케팅. ${CLINIC_STORY} 순위는 저장한 스냅샷 실측값이며 방문객·매출은 계측 대상이 아니다.`,
  },
  offers: { "@type": "Offer", description: "의원·한의원 전문 마케팅. 진료 과목·진행 범위에 따라 견적 산정, 상담·진단 0원." },
  description: "의원·한의원·피부과 전문 네이버 블로그 마케팅, 플레이스 SEO, 리뷰 답글 관리 대행",
  areaServed: "대한민국",
  serviceType: "의료기관 마케팅 대행",
  url: "https://www.harangmarketing.com/services/clinic",
};
const CLINIC_CRUMB_LD = breadcrumbLd([
  { name: "홈", path: "/" },
  { name: "서비스", path: "/services" },
  { name: "의원·한의원·피부과 마케팅", path: "/services/clinic" },
]);

/*
 * 순위 문답 답변.
 * 병·의원 순위 답변은 CLINIC_NOTE 와 CLINIC_LINES 의 과거형 문장만 쓴다 (app/lib/rank-records.ts · 진우 2026-09-24 (목) 판정 · D-0177 · C-50).
 * 「A위에서 B위까지 N일」 상승 기간 문장은 몇 위까지 며칠이라는 금지 형식이라 뺐다 (2026-09-25 (금)).
 */
const CLINIC_RANK_ANSWER = [
  CLINIC_NOTE,
  ...CLINIC_LINES,
  "다만 이 숫자는 순위이지 환자 수가 아닙니다. 방문 환자와 예약 건수 · 매출은 저희가 계측할 수 있는 값이 아니라서 수치로 제시하지 않습니다. 앞으로 몇 위가 될지는 말씀드리지 않습니다.",
]
  .filter(Boolean)
  .join(" ");

/*
 * 병·의원 순위 칸 표기 : `32일 계측 · 시작 1위 · 9월 23일 1위` (rank-records.ts 의 clinicFact).
 * fmt 는 `1위 유지` · `7위 → 1위` 로 찍는데, 병·의원 화면에서는 유지 · 지켰다 · 화살표가 앞으로도 지킨다는 말이나
 * 몇 위까지 올렸다는 말로 읽힌다 (D-0177 · C-50). 계측 일수 · 시작 순위 · 기준일 순위를 따로 적어 닫힌 기록으로 둔다.
 */

/*
 * 「계측 기간」 칸은 뺐다. 진료과가 둘이 되면서 두 기간 중 큰 값을 적게 되는데,
 * 그러면 한 진료과의 기간이 다른 진료과의 기간처럼 읽힌다.
 */
const CLINIC_FACTS = [
  ...(DENTAL ? [{ label: DENTAL.keyword, value: clinicRecord(DENTAL) }] : []),
  ...(DERMA ? [{ label: DERMA.keyword, value: clinicRecord(DERMA) }] : []),
  { label: "순위 계측", value: "스냅샷 기록" },
  { label: "상담·진단", value: "0원" },
];
import Link from "next/link";
import {
  CheckCircle2, ArrowRight, TrendingUp, Star, MapPin,
  Stethoscope, MessageSquare,
  ShieldCheck, ScrollText,
  Globe2 } from "lucide-react";
import { MEDICAL_PROCESS } from "../../lib/medical-process";
import { C04, C05, CLINIC_HUB_PATH, CLINIC_GEO_PATH } from "../../lib/clinic-homepage";
import { Plain, SearchSketch } from "../../components/PlainBlock";
import { PLAIN_TERMS, CLINIC_PLAIN_TERMS } from "../../lib/plain-terms";

// 의료광고 검수 공정 네 줄은 app/lib/medical-process.ts (허브와 같이 쓴다 · 글자 변경 0)

export const metadata: Metadata = {
  title: "병원마케팅 · 치과 · 피부과 · 한의원 · 의료법 검수 플레이스 · 블로그 · 홈페이지", // C-03
  description: "의원·한의원·피부과 전문 마케팅입니다. 의료법을 준수하는 블로그와 플레이스 SEO, 리뷰 답글 관리를 진행하며 상담과 진단은 0원입니다.", // N-31 · layout 과 한 벌
  keywords: ["병원마케팅", "치과마케팅", "의원 마케팅", "한의원 마케팅", "피부과 마케팅", "병원 플레이스 SEO", "병원 마케팅 대행", "병원마케팅 대행사"],
  openGraph: {
    title: "의료법 검수부터 거치는 병원마케팅 · 하랑마케팅",
    description: "의료법을 준수하며 진행하는 병원 마케팅 전략입니다.",
    url: "https://www.harangmarketing.com/services/clinic",
    images: [ogImage()],
  },
};

const SERVICES = [
  {
    icon: MapPin,
    color: "from-blue-500 to-blue-700",
    title: "플레이스 SEO",
    desc: "진료과목 키워드 최적화 · 지역+과목 검색어 세팅",
  },
  {
    icon: Star,
    color: "from-blue-600 to-orange-600",
    title: "리뷰 답글 관리",
    desc: "리뷰 답글 작성 · 부정 리뷰 대응 전략",
  },
  {
    icon: MessageSquare,
    color: "from-purple-500 to-purple-700",
    title: "의료법 준수 블로그",
    desc: "의료광고 심의 대상 판정 · 원장님 명의 진료 정보 글 기획",
  },
  {
    icon: ShieldCheck,
    color: "from-green-500 to-green-700",
    title: "신뢰도 콘텐츠",
    desc: "원장님 진료 원칙 소개 · 진료 과정 안내 콘텐츠",
  },
  {
    icon: Globe2,
    color: "",
    title: "병원 홈페이지 · AI 읽기 정비", // C-01
    desc: "진료 정보를 글자와 구조화 데이터로 정리하는 홈페이지 제작과 정비", // C-02
    href: CLINIC_HUB_PATH,
  },
];

const CHECKLIST = [
  "네이버 플레이스에서 우리 의원이 어디에 나오는지 모르시나요?",
  "진료 시간·주차·예약 방법이 플레이스에 비어 있나요?",
  "리뷰에 답글이 달리지 않은 채 쌓여 있나요?",
  "블로그 포스팅이 불규칙하거나 월 4개 미만인가요?",
  "근처에 같은 과목 경쟁 의원이 3곳 이상인가요?",
];

/* 화면에 보이는 문답을 그대로 FAQPage 로 내보낸다.
   (구조화 데이터와 본문이 어긋나면 구글이 리치 결과를 제거한다)
   숫자는 app/lib/rank-records.ts 계측값만 쓴다 - 손으로 적지 않는다. */
const SERVICE_FAQ: FaqItem[] = [
  {
    q: "병원 광고는 심의를 꼭 받아야 하나요?",
    a:
      "매체에 따라 다릅니다. 의료법 제57조는 신문과 정기간행물 · 현수막과 전단 · 전광판 · 이용자가 많은 인터넷 매체와 애플리케이션을 심의 대상으로 정하고 있습니다. 반대로 의료기관 명칭과 소재지 · 전화번호, 진료과목, 소속 의료인의 성명과 성별 및 면허의 종류만 알리는 광고는 심의를 받지 않아도 됩니다. 저희는 원고를 쓰기 전에 이 매체가 심의 대상인지부터 확인하고 시작합니다.",
  },
  {
    q: "환자 후기를 블로그에 올려도 되나요?",
    a:
      "치료경험담은 의료법 제56조 제2항이 금지하는 항목에 들어갑니다. 환자가 자발적으로 쓴 글이라도 병원이 그것을 시키거나 대가를 주면 제27조 제3항의 소개 · 알선 · 유인을 사주하는 행위가 될 수 있습니다. 그래서 저희는 병원에 체험단이나 후기 대가 지급을 권하지 않습니다. 대신 진료 과정과 장비 · 원장 이력처럼 사실로 확인되는 것을 씁니다.",
  },
  {
    q: "심의를 한 번 받으면 계속 쓸 수 있나요?",
    a:
      "심의 유효기간은 승인일부터 3년입니다. 기간이 끝나고도 같은 광고를 계속 쓰려면 만료 6개월 전에 다시 심의를 신청해야 합니다. 문제는 이 날짜를 관리하는 곳이 없으면 조용히 지나간다는 점입니다. 저희는 병원별로 심의 번호와 승인일 · 만료일을 대장에 적어 두고 만료 전에 먼저 알려드립니다.",
  },
  {
    q: "병원도 플레이스 순위가 올라가나요?",
    a:
      CLINIC_RANK_ANSWER,
  },
  C04,
  C05,
  {
    q: "광고에 문제가 생기면 누가 책임지나요?",
    a:
      "의료법 제56조 제1항은 의료광고를 할 수 있는 주체를 의료기관 개설자와 의료기관의 장 또는 의료인으로 정하고 있습니다. 즉 광고의 주체는 병원이고 행정처분도 병원에 갑니다. 대행사가 썼다는 것은 면책 사유가 되지 않습니다. 그래서 저희는 원장님 확인을 받기 전에는 어떤 원고도 게시하지 않고, 심의가 필요한 매체는 심의필증을 받은 뒤에 올립니다.",
  },
];

export default function ClinicLandingPage() {
  return (
    <>
      <Header />
      <main className="pt-[104px] md:pt-[108px]">
        <Film14 path="/services/clinic" />
        {/* Hero */}
        <section className="bg-[var(--w-blue-99)] py-16 md:py-24">
          <div className="max-w-4xl mx-auto px-4 md:px-6 lg:px-8 text-center">
            <div className="inline-flex items-center gap-2 bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold px-3 py-1.5 rounded-full mb-6">
              <Stethoscope size={12} strokeWidth={2.5} />
              의원 · 한의원 마케팅
            </div>
            <h1 className="text-3xl md:text-5xl font-black text-gray-900 leading-tight mb-4">
              병원 검색 마케팅은<br />
              <span className="text-blue-700">잰 숫자로 말합니다</span>
            </h1>
            <p className="text-gray-700 text-base md:text-lg max-w-2xl mx-auto mb-8">
              의료법 제56조와 제57조를 기준으로 원고를 검수합니다.<br />
              순위는 저장해 둔 스냅샷 그대로 월 리포트로 보여드립니다.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                href="/contact"
                className="inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold px-6 py-3.5 rounded-xl transition-colors text-sm"
              >
                무료 상담 신청 <ArrowRight size={15} />
              </Link>
              <Link
                href="/free-check"
                className="inline-flex items-center justify-center gap-2 border border-gray-200 hover:border-gray-200 text-gray-900 font-semibold px-6 py-3.5 rounded-xl transition-colors text-sm"
              >
                내 의원 무료 진단
              </Link>
            </div>
            <p className="mt-4 text-sm">
              <Link href="/services#pricing" className="inline-flex items-center min-h-11 text-gray-700 underline underline-offset-4 hover:text-gray-900 transition-colors">
                항목별 비용 보기
              </Link>
            </p>
          </div>
        </section>

        {/* 처음 보는 원장님용 쉬운 풀이 · 문장은 2026-11-12 진우 판정 통과분 그대로다. 글자를 바꾸면 재판정 (C-50 · D-0177) */}
        <Plain
          what="병원 이름, 진료과목, 진료시간, 오시는 길 같은 정보를 네이버 지도와 블로그에 빠짐없이 정리하고, 올리는 글이 의료법에 걸리지 않는지 먼저 확인하는 일입니다. 지도 검색 순위는 재서 저장한 기록 그대로 보여 드립니다."
          who="네이버에 병원 정보가 비어 있거나, 블로그에 무엇을 써도 되는지 의료법 기준을 몰라 손을 못 대고 계신 원장님께 필요합니다."
          terms={[CLINIC_PLAIN_TERMS.place, CLINIC_PLAIN_TERMS.review, CLINIC_PLAIN_TERMS.testimonial, PLAIN_TERMS.snapshot]}
        >
          <SearchSketch clinic focus={["place", "post"]} />
        </Plain>

        {/* AEO — 업종별 한 줄 정답 (AI 답변 엔진 인용 대상) */}
        <AnswerBlock
          question="병원·의원 마케팅은 무엇이 중요한가요?"
          answer={`의원·한의원·피부과 마케팅은 신뢰도가 전부이므로 원장님의 이력과 진료 과목을 사실대로 정리한 블로그 콘텐츠가 가장 중요합니다. 치료경험담은 의료법 제56조 제2항이 금지하는 항목이라 후기를 만들어 내는 방식은 쓰지 않습니다. ${clinicSummary} 네이버 플레이스 순위는 저장한 스냅샷 그대로 월 리포트로 공유합니다. 방문객·매출·예약 건수는 계측 대상이 아니어서 수치로 제시하지 않습니다. 의료법 제56조와 제57조를 기준으로 원고를 검수한 뒤 병원 명의 채널에 올립니다. 비용은 진료 과목과 진행 범위에 따라 달라져 현황 진단 후 안내드립니다. 상담과 진단은 0원입니다.`}
          facts={CLINIC_FACTS}
        />


        {/* 체크리스트 */}
        <section className="py-12 md:py-16 bg-gray-50">
          <div className="max-w-3xl mx-auto px-4 md:px-6">
            <h2 className="text-xl md:text-2xl font-black text-gray-900 text-center mb-2">
              이 중 하나라도 해당되면 플레이스 정보부터 점검해 보세요
            </h2>
            <p className="text-gray-500 text-sm text-center mb-8">플레이스에 비어 있는 칸부터 무료로 확인해 드립니다</p>
            <div className="space-y-3">
              {CHECKLIST.map((item, i) => (
                <div key={i} className="flex items-center gap-3 bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
                  <CheckCircle2 size={18} className="text-blue-500 flex-shrink-0" strokeWidth={2.5} />
                  <span className="text-gray-800 text-sm font-medium">{item}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 순위 계측 기록 — 숫자는 app/lib/rank-records.ts 한 곳에서만 온다 */}
        {/* 진료과를 늘리려면 진우 판정이 먼저다. 생성기 MED_OK 와 CLINIC_INDUSTRIES 를 같이 늘린다 (C-50) */}
        <RankRecords industries={CLINIC_INDUSTRIES} industryLabel="병·의원" />

        {/*
          병·의원 순위 현황 — 진우 인계서 3-C 다섯 문장 + 3-D 표 (D-0280 · D-0282).
          문장도 숫자도 app/lib/rank-records.ts 에서 온다. 화면에서 만들지 않는다.
          위 RankRecords 는 진우 판정을 통과한 진료과의 개선 카드고, 여기는 골라 실은 키워드와 잰 날짜다 (H-1143).
          계약 대장을 못 읽으면 생성기가 아무것도 쓰지 않고 멈춰 이 절이 통째로 사라진다.
        */}
        {CLINIC_SUMMARY.keywords > 0 && (
          <section className="py-12 md:py-16 bg-white">
            <div className="max-w-4xl mx-auto px-4 md:px-6">
              <div className="text-center mb-8 md:mb-10">
                <div
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 mb-3"
                  style={{ background: "#F0F6FF", color: "var(--w-primary-strong)" }}
                >
                  <Stethoscope size={13} strokeWidth={2.5} />
                  <span className="text-xs font-bold">병·의원</span>
                </div>
                <h2 className="text-xl md:text-2xl font-black text-gray-900">플레이스 순위 기록</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-[1fr_300px] gap-4 md:gap-6 items-start">
                <div className="bg-gray-50 border border-gray-200 rounded-2xl p-5 md:p-7 shadow-sm space-y-2">
                  {[...CLINIC_STATUS_LINES.slice(0, 3), "표의 순위는 측정 당시의 기록으로 현재 순위와 다를 수 있습니다."].map((line, i) => (
                    <p
                      key={i}
                      className={
                        i === 3
                          ? "text-sm md:text-[15px] leading-relaxed text-gray-900 font-semibold"
                          : "text-sm md:text-[15px] leading-relaxed text-gray-700"
                      }
                    >
                      {line}
                    </p>
                  ))}
                </div>

                <div className="min-w-0">
                  <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white shadow-sm">
                    <table className="w-full text-sm" style={{ fontVariantNumeric: "tabular-nums" }}>
                      <thead className="bg-gray-50 text-gray-500 text-xs">
                        <tr>
                          <th className="text-left font-semibold px-4 py-2.5">병원</th>
                          <th className="text-left font-semibold px-4 py-2.5">키워드</th>
                          <th className="text-right font-semibold px-4 py-2.5">순위</th>
                        </tr>
                      </thead>
                      <tbody>
                        {CLINIC_KEYWORDS.map((k, i) => (
                          <tr key={i} className="border-t border-gray-100">
                            <td className="px-4 py-3 font-semibold text-gray-900 whitespace-nowrap">{k.display}</td>
                            <td className="px-4 py-3 text-gray-600 whitespace-nowrap">{k.shape}</td>
                            <td
                              className="px-4 py-3 text-right font-black whitespace-nowrap"
                              style={{ color: k.page1 ? "var(--w-primary)" : "#70737C" }}
                            >
                              {k.rank === null ? "계측 중" : `${k.rank}위`}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p className="text-xs text-gray-500 mt-3">네이버 플레이스 측정 기록 · 골라 실은 키워드 {CLINIC_SUMMARY.keywords}개</p>
                </div>
              </div>
            </div>
          </section>
        )}
        {/* 서비스 구성 */}
        <section className="py-12 md:py-16 bg-gray-50">
          <div className="max-w-4xl mx-auto px-4 md:px-6">
            <h2 className="text-xl md:text-2xl font-black text-gray-900 text-center mb-8">의원 전용 마케팅 패키지</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {SERVICES.map((s, i) => {
                const body = (
                  <>
                    <div className="w-9 h-9 rounded-xl shadow-sm flex items-center justify-center flex-shrink-0" style={{ background: "var(--w-primary)" }}>
                      <s.icon size={16} className="text-white" strokeWidth={2.5} />
                    </div>
                    <div>
                      <p className="font-bold text-gray-900 text-sm mb-0.5">{s.title}</p>
                      <p className="text-xs text-gray-500">{s.desc}</p>
                    </div>
                  </>
                );
                const cls = "bg-white border border-gray-200 rounded-2xl p-5 shadow-sm flex items-start gap-4";
                return s.href ? (
                  <Link key={i} href={s.href} className={`${cls} hover:border-blue-200 transition-colors`}>{body}</Link>
                ) : (
                  <div key={i} className={cls}>{body}</div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 의료광고 검수 공정 + 심의 판정 자료.
            순위는 위 「플레이스 순위 기록」 절이 보여 준다 (진우 2026-10-03 · 현황은 지금이라는 말이라 쓰지 않는다). 진우 판단으로 공정 설명을 가운데 둔다.
            자료 본문은 /services/clinic/medical-ad-guide 가 정본이다 */}
        <section className="py-12 md:py-16 bg-white">
          <div className="max-w-4xl mx-auto px-4 md:px-6">
            <div className="text-center mb-8 md:mb-10">
              <div
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 mb-3"
                style={{ background: "#F0F6FF", color: "var(--w-primary-strong)" }}
              >
                <ShieldCheck size={13} strokeWidth={2.5} />
                <span className="text-xs font-bold">의료광고 검수 공정</span>
              </div>
              <h2 className="text-xl md:text-2xl font-black text-gray-900 mb-2">
                병원 · 의원은 한 단계를 더 거칩니다
              </h2>
              <p className="text-sm text-gray-600 leading-relaxed max-w-2xl mx-auto">
                의료광고는 표현이 틀리면 광고 심사에서 반려되는 것으로 끝나지 않고 원장님이 행정처분을 받습니다.
                그래서 하랑마케팅은 원고를 쓰는 사람과 그 원고가 의료법에 걸리는지 보는 사람을 따로 둡니다.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {MEDICAL_PROCESS.map((m, i) => (
                <div key={i} className="bg-gray-50 border border-gray-200 rounded-2xl p-5 shadow-sm flex items-start gap-4">
                  <div
                    className="w-9 h-9 rounded-xl shadow-sm flex items-center justify-center flex-shrink-0"
                    style={{ background: "var(--w-primary)" }}
                  >
                    <m.icon size={16} className="text-white" strokeWidth={2.5} />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-gray-900 text-sm mb-1">{m.title}</p>
                    <p className="text-xs md:text-[13px] text-gray-600 leading-relaxed">{m.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <Link
              href="/services/clinic/medical-ad-guide"
              className="group block mt-4 bg-gray-50 hover:bg-white border border-gray-200 hover:border-blue-200 rounded-2xl p-5 md:p-7 shadow-sm transition-colors"
            >
              <div className="flex items-start gap-4">
                <div
                  className="w-9 h-9 rounded-xl shadow-sm flex items-center justify-center flex-shrink-0"
                  style={{ background: "var(--w-primary)" }}
                >
                  <ScrollText size={16} className="text-white" strokeWidth={2.5} />
                </div>
                <div className="min-w-0">
                  <p className="text-base md:text-lg font-black text-gray-900 mb-1.5 flex items-center gap-1.5">
                    의료광고 심의 대상 판정 자료
                    <ArrowRight
                      size={15}
                      className="text-gray-500 group-hover:text-blue-600 transition-colors"
                    />
                  </p>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    어느 채널이 사전심의 대상인지, 심의 없이 쓸 수 있는 항목이 무엇인지를 의료법 제57조와
                    시행령 제24조 순서대로 정리했습니다. 채널 16곳 판정과 금지 15가지, 전후 사진 요건,
                    심의 유효기간까지 조문 번호와 함께 적었습니다.
                  </p>
                </div>
              </div>
            </Link>

            <Link
              href="/services/homepage/clinic"
              className="group block mt-4 bg-gray-50 hover:bg-white border border-gray-200 hover:border-blue-200 rounded-2xl p-5 md:p-7 shadow-sm transition-colors"
            >
              <div className="flex items-start gap-4">
                <div
                  className="w-9 h-9 rounded-xl shadow-sm flex items-center justify-center flex-shrink-0"
                  style={{ background: "var(--w-primary)" }}
                >
                  <Globe2 size={16} className="text-white" strokeWidth={2.5} />
                </div>
                <div className="min-w-0">
                  <p className="text-base md:text-lg font-black text-gray-900 mb-1.5 flex items-center gap-1.5">
                    병원 홈페이지 제작
                    <ArrowRight
                      size={15}
                      className="text-gray-500 group-hover:text-blue-600 transition-colors"
                    />
                  </p>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    진료과목 · 의료진 · 진료시간 · 오시는 길을 환자가 찾기 쉽게 정리하고, 의료법 문구 검수와
                    검색 기본 세팅을 함께 합니다. 플레이스와 홈페이지의 병원 정보를 같게 맞춥니다.
                  </p>
                </div>
              </div>
            </Link>
          </div>
        </section>

        {/* 이어서 볼 곳 (세팅안 다-5 · N-32) */}
        <section className="py-10 md:py-12 bg-white">
          <div className="max-w-4xl mx-auto px-4 md:px-6">
            <h2 className="text-lg md:text-xl font-black text-gray-900 mb-4">이어서 볼 곳</h2>
            <div className="flex flex-wrap gap-2">
              {[
                { label: "병원 홈페이지 제작", href: CLINIC_HUB_PATH },
                { label: "병원 GEO · AEO 세팅", href: CLINIC_GEO_PATH },
                { label: "의료광고 심의 판정 자료", href: "/services/clinic/medical-ad-guide" },
                { label: "네이버 플레이스 SEO", href: "/services/place" },
              ].map((l) => (
                <Link key={l.href} href={l.href} className="inline-flex items-center min-h-11 px-4 rounded-xl border border-gray-200 text-sm font-semibold text-gray-700 hover:border-blue-300 hover:text-blue-700 transition-colors">
                  {l.label}
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* 자주 묻는 질문 - 화면 노출 + FAQPage 구조화 데이터 */}
        <JsonLd data={CLINIC_SERVICE_LD} />
        <JsonLd data={CLINIC_CRUMB_LD} />
        <JsonLd data={CLINIC_PAGE_LD} />
        <JsonLd data={faqLd(SERVICE_FAQ, `${SITE.base}/services/clinic`)} />
        <FaqAccordion
          items={SERVICE_FAQ.map(item => item.a === CLINIC_RANK_ANSWER ? { ...item, a: clinicSummary + " 방문 환자와 예약 건수, 매출은 측정하지 않았습니다. 특정 순위를 보장하지 않습니다." } : item)}
          title="병원 · 의원에서 가장 많이 받는 질문"
          subtitle="의료법과 심의 기준이 걸리는 질문을 조문과 함께 정리했습니다. 상담 전에 미리 확인해보세요."
          showMoreHref="/faq"
        />

        {/* CTA */}
        <section className="py-14 md:py-20 bg-blue-600">
          <div className="max-w-2xl mx-auto px-4 text-center">
            <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center mx-auto mb-5">
              <TrendingUp size={22} className="text-white" strokeWidth={2.5} />
            </div>
            <h2 className="text-2xl md:text-3xl font-black text-white mb-3">
              우리 의원에 맞는 전략이 궁금하신가요?
            </h2>
            <p className="text-blue-50 text-sm mb-7">
              진료과목 · 지역 · 경쟁 현황을 분석해서<br />
              맞춤 전략을 무료로 제안해드립니다.
            </p>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 bg-white text-blue-700 font-bold px-7 py-3.5 rounded-xl hover:bg-blue-50 transition-colors text-sm"
            >
              의원 마케팅 무료 상담 <ArrowRight size={15} />
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
