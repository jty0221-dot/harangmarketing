import Film14 from "@/app/components/Film14";
import type { Metadata } from "next";
import Header from "../components/Header";
import Footer from "../components/Footer";
import JsonLd from "../components/JsonLd";
import AnswerBlock from "../components/AnswerBlock";
import { SITE, ANSWER_SENTENCES, CORE_FAQ, PAGE_UPDATED, faqLd, webPageLd, breadcrumbLd, type FaqItem, ogImage } from "../lib/seo";
import { BLOG_UNIT_WITH_COPY, BLOG_UNIT_WITHOUT_COPY, CAFE_TIER_MIN, won } from "../lib/cafe-distribution";
import Link from "next/link";
import {
  ArrowRight, MessageCircle, Phone, CheckCircle2,
  Clock, DollarSign, Users, TrendingUp, FileText,
  MapPin, HelpCircle, ShieldCheck, Calculator, Stethoscope,
} from "lucide-react";

// FAQ JSON-LD will be injected in the component for rich results

export const metadata: Metadata = {
  title: "자주 묻는 질문 (FAQ) | 소상공인 마케팅 대행사",
  description: "하랑마케팅 상담 전 가장 많이 물어보시는 질문들을 모았습니다. 비용, 계약 기간, 효과, 지역, 업종 등 궁금한 것을 미리 확인하세요.",
  keywords: ["마케팅 대행사 FAQ", "소상공인 마케팅 비용", "네이버 플레이스 마케팅 가격", "마케팅 대행사 계약", "하랑마케팅 자주묻는질문"],
  alternates: { canonical: "https://www.harangmarketing.com/faq" },
  openGraph: {
    title: "하랑마케팅 FAQ | 상담 전 미리 확인하세요",
    description: "비용, 계약, 효과, 업종별 질문 등 상담 전에 궁금한 것들을 정리했습니다.",
    url: "https://www.harangmarketing.com/faq",
    images: [ogImage()],
  },
};

/*
 * 병원·치과·피부과 문답은 seo.ts 의 CORE_FAQ 에 있는 세 문답을 그대로 가져온다 (2026-09-20 · 요청 68 · D-0290).
 * 진우가 의료법(제56조) 기준으로 판정한 원문이라 여기서 글자를 새로 쓰지 않는다. 질문이 CORE_FAQ 에서 빠지면
 * 이 분류도 같이 비어 화면과 FAQPage 가 어긋나지 않는다.
 */
const CLINIC_FAQ_QS = [
  "하랑마케팅은 병원·치과·피부과 마케팅도 하나요?",
  "병원 순위를 몇 위까지 올려 주시나요?",
  "병원에 체험단을 쓸 수 있나요?",
];
const CLINIC_FAQ = CLINIC_FAQ_QS
  .map((q) => CORE_FAQ.find((f) => f.q === q))
  .filter((f): f is FaqItem => !!f);

const FAQ_CATEGORIES = [
  {
    id: "cost",
    icon: DollarSign,
    label: "비용·가격",
    color: "from-blue-500 to-blue-700",
    questions: [
      {
        q: "마케팅 상담 비용이 있나요?",
        a: "상담 비용은 완전 무료입니다. 업종 분석, 경쟁사 현황, 맞춤 전략 제안까지 0원에 진행됩니다. 상담 후 계약 여부는 전적으로 대표님이 결정하시면 됩니다.",
      },
      {
        q: "한 달에 얼마나 드나요?",
        a: `월 금액은 매장마다 다릅니다. 항목별 단가를 정해두고 매장에 꼭 필요한 항목만 골라 더하며, 카페 게시 대행은 확정한 게시 건수와 원고 범위로 안내합니다. 플레이스 SEO 최적화 10~15만원(1회 · 업종별), 대표키워드 관리는 키워드를 확인한 뒤 안내드리고, 블로그 관리대행 평균 3~5만원(편), 블로그 원고·게시 대행 ${won(BLOG_UNIT_WITH_COPY)}(건 · 원고 포함) · ${won(BLOG_UNIT_WITHOUT_COPY)}(건 · 원고 직접 제공), 카페 단건 배포 ${won(CAFE_TIER_MIN)}부터(건), 파워컨텐츠 5만원(편)이 기준 단가입니다. 기준 단가는 고정가가 아닙니다. 특히 블로그 원고는 업종에 따라 손이 크게 달라져서, 병원 · 법률처럼 단가가 높은 키워드는 확인할 것이 많아 따로 안내합니다. 플레이스 SEO 도 음식점 · 카페처럼 메뉴를 전부 넣고 메뉴마다 설명을 써야 하는 업종은 작업이 더 많습니다. 같은 업종이어도 출발점·현재 순위·상권 경쟁도에 따라 붙는 항목과 물량이 달라져 월 금액도 같이 달라집니다. 모두 부가세 별도이고 광고 집행비는 실비로 따로 나갑니다.`,
      },
      {
        q: "블로그 포스팅 단가는 업종마다 다른가요?",
        a: "네, 다릅니다. 1편 평균 3~5만원이고 고정가가 아닙니다. 원고 내용이 단순한 업종은 낮은 쪽이고, 병원 · 법률처럼 단가가 높은 키워드는 따로 안내합니다. 특히 병의원·한의원·치과·피부과처럼 의료광고 사전심의가 걸리는 분야는 쓸 수 있는 표현이 정해져 있어 원고를 쓰기 전에 확인할 것이 많고, 잘못 쓰면 글 하나가 아니라 계정이 위험해집니다. 그만큼 손이 더 들어가 단가가 올라갑니다. 업종과 원고 난이도를 본 뒤에 단가를 정해 안내드립니다.",
      },
      {
        q: "스마트스토어 상세페이지 제작은 얼마인가요?",
        a: "기획형 15만원(3영업일), 제작형 35만원(7영업일), 제작+영상형 55만원(10영업일) 세 등급입니다. 상품 3종을 묶는 브랜드 패키지 150만원(20영업일)이 따로 있습니다. 만들 사람이 이미 있으면 기획형, 없으면 제작형을 권해 드립니다. 수정은 텍스트·문구 2회와 이미지 재생성 컷당 3회가 금액 안에 들어 있고 초과분만 따로 계산합니다. 모두 부가세 별도입니다.",
      },
      {
        q: "여러 서비스를 함께 하면 할인되나요?",
        a: "여러 서비스를 함께 진행하면 중복되는 기획과 관리 항목을 덜어 견적을 다시 계산합니다. 할인 폭을 미리 약속하지 않고, 필요한 항목과 예산을 확인한 뒤 조합별 견적을 보여드립니다.",
      },
      {
        q: "광고비(매체 집행비)는 별도인가요?",
        a: "네이버 검색광고·인스타그램 광고 등 매체 집행비는 대행 수수료와 별도입니다. 단, 블로그·플레이스 SEO·체험단 등 콘텐츠 마케팅은 별도 매체비 없이 진행됩니다. 광고 운영이 필요한 경우 예산을 함께 설정합니다.",
      },
    ],
  },
  {
    id: "contract",
    icon: FileText,
    label: "계약·진행",
    color: "from-blue-500 to-blue-700",
    questions: [
      {
        q: "계약 기간은 최소 얼마나 되나요?",
        a: "월 단위 계약이 기본입니다. 다만 마케팅을 처음 하시는 분은 기초공사와 인테리어 같은 기본 세팅부터 잡아야 해서 2~3개월 이상은 진행하셔야 합니다.",
      },
      {
        q: "계약하면 바로 시작하나요?",
        a: "계약 당일 온보딩 미팅 후 즉시 착수합니다. 초기 분석(업종·경쟁사·키워드)은 1주일 내 완료하고 2주차부터 콘텐츠가 발행됩니다.",
      },
      {
        q: "중도에 해지할 수 있나요?",
        a: "위약금은 없습니다. 월 단위로 진행하기 때문에 다음 달부터 중단하시겠다고 말씀만 주시면 진행 중인 달까지만 하고 멈춥니다. 억지로 잡지 않는 것이 하랑의 방침입니다.",
      },
      {
        q: "계약서가 있나요?",
        a: "네, 서비스 범위·기간·금액·비밀유지가 명시된 표준 계약서를 작성합니다. 계약 전 충분히 검토할 시간을 드립니다.",
      },
    ],
  },
  {
    id: "result",
    icon: TrendingUp,
    label: "효과·성과",
    color: "from-blue-600 to-indigo-700",
    questions: [
      {
        q: "효과가 언제 나오나요?",
        a: "서비스와 출발 상태에 따라 다릅니다. 현재 순위, 콘텐츠 누적량, 상권 경쟁도를 먼저 확인하고 첫 상담에서 확인 주기와 판단 기준을 안내드립니다. 특정 기간 안의 성과를 미리 약속하지 않습니다.",
      },
      {
        q: "결과가 안 나오면 어떻게 되나요?",
        a: "매월 성과 리포트를 함께 검토하며, 목표 미달 시 전략을 즉시 조정합니다. 단, 초기에 현실적인 기대치를 함께 설정하는 것이 중요합니다.",
      },
      {
        q: "성과는 어떻게 확인하나요?",
        a: "매월 플랫폼별 순위 · 리뷰 수 · 게시 URL 처럼 저희가 직접 잰 숫자로 리포트를 드립니다. 좋은 숫자만 골라 보여드리지 않고, 복잡한 용어 없이 설명합니다. 매출과 방문객은 저희가 잴 수 없는 값이라 리포트에 넣지 않습니다.",
      },
      {
        q: "몇 위까지 올려 주시나요?",
        a: "몇 위까지 올려 드린다는 말을 계약서에도 화면에도 쓰지 않습니다. 순위를 정하는 것은 네이버이고, 경쟁 매장이 무엇을 하는지도 저희가 정하지 못하기 때문입니다. 대신 계약 전 진단에서 이 키워드가 어느 정도 걸리는 자리인지 먼저 말씀드리고, 매월 리포트에 순위가 몇 위에서 몇 위로 움직였는지 잰 숫자를 그대로 적어 드립니다.",
      },
      {
        q: "무조건 올려 준다는 곳도 있던데요.",
        a: "어떤 키워드든 무조건 올려 준다고 말하는 곳이 있다면 오히려 의심하셔야 합니다. 순위를 움직이는 요인은 업종마다 다르고, 네이버가 기준을 바꾸는 시점도 저희가 정하지 못합니다. 하랑은 목표에 못 미치면 전략을 즉시 수정하고, 잰 숫자를 그대로 공개하고, 대표가 직접 관리한다는 원칙으로 진행합니다.",
      },
    ],
  },
  {
    id: "industry",
    icon: Users,
    label: "업종·규모",
    color: "from-blue-500 to-blue-700",
    questions: [
      {
        q: "작은 매장도 효과가 있나요?",
        a: "매장 규모보다 지역과 업종의 경쟁 강도, 현재 플레이스 상태가 더 중요합니다. 예산이 작으면 한 채널부터 시작하고, 현재 순위와 경쟁 매장을 확인한 뒤 우선순위를 정합니다.",
      },
      {
        q: "어떤 업종에 가장 효과가 좋나요?",
        a: "카페·음식점·미용실·학원·한의원·피부과처럼 동네에서 검색해 찾아오는 업종을 중심으로 설계했습니다. 한의원·피부과 같은 의료기관은 의료법 기준을 먼저 확인하고 병원 명의 정보 글 위주로 진행합니다. 온라인 쇼핑몰은 블로그·체험단 중심으로 설계합니다. 업종 특성에 맞는 전략을 상담에서 안내드립니다.",
      },
      {
        q: "이미 다른 대행사를 이용 중인데 바꿔도 되나요?",
        a: "네, 기존 계약 범위와 종료일을 먼저 확인한 뒤 전환할 수 있습니다. 이전 작업 내역과 계정 상태를 살펴보고 이어갈 항목과 중단할 항목을 구분해드립니다.",
      },
      {
        q: "개업 전 매장도 마케팅이 필요한가요?",
        a: "개업 전에 미리 해두면 오픈 시점에 이미 검색에 잡히는 상태로 시작할 수 있습니다. 플레이스 세팅, 블로그 사전 노출, 인스타 계정 준비를 먼저 끝내두는 방식입니다. 다만 오픈 후 얼마나 빨리 오르는지는 상권 경쟁도에 따라 달라 미리 약속드리지 않습니다.",
      },
    ],
  },
  {
    id: "clinic",
    icon: Stethoscope,
    label: "병원·치과·피부과",
    color: "from-blue-600 to-blue-800",
    questions: CLINIC_FAQ,
  },
  {
    id: "process",
    icon: Clock,
    label: "상담·진행 방식",
    color: "from-blue-700 to-indigo-800",
    questions: [
      {
        q: "상담은 어디서 어떻게 진행되나요?",
        a: "전화·카카오톡·화상·방문 중 원하시는 방식으로 진행합니다. 20~30분 무료 상담에서 업종 분석 결과와 맞춤 전략을 공유합니다. 대부분의 분들은 전화나 화상으로 진행합니다.",
      },
      {
        q: "지역 제한이 있나요?",
        a: "전국 어디서나 비대면으로 진행합니다. 현장 촬영이 필요한 경우에는 사전에 안내드리고 별도 협의합니다.",
      },
      {
        q: "트래픽이나 매크로 같은 프로그램을 쓰나요?",
        a: "프로그램이나 매크로로 기계가 자동 클릭하는 방식은 쓰지 않습니다. 네이버가 금지하는 방식입니다. 사람이 아니라서 들어와 아무것도 하지 않고 나가는데, 네이버가 그 흔적을 봅니다. 한 번 걸리면 복구가 어렵고 그동안 쌓으신 리뷰까지 같이 묻힙니다. 플레이스 정보 정비은 글과 실제 손님 리뷰가 함께 쌓여야 유지되기 때문에, 저희는 그쪽을 관리합니다.",
      },
      {
        q: "담당자가 자주 바뀌지 않나요?",
        // 담당자 문장은 전역 1-C 「상담한 사람이 그대로 끝까지 맡는다」 와 services · about · process 의 같은 문답에 맞춘다 (2026-10-02)
        a: "상담한 하랑 대표가 계약부터 운영과 성과 보고까지 그대로 맡습니다. 촬영처럼 협력사와 함께 하는 작업이 있어도 연락과 보고는 대표가 직접 합니다.",
      },
      {
        q: "상담 신청 후 얼마나 기다려야 하나요?",
        // 응답 약속은 2026-09-30 (수) 대표 결정값 (하루 이내) 이다. 이 페이지 아래 띠 · Footer · FloatingCTA · contact 와 같은 말
        a: "카카오톡 문의는 24시간 접수하고, 하랑 대표가 직접 확인해 하루 이내에 답변드립니다. 전화 상담은 평일 09:00~18:00에 받습니다.",
      },
    ],
  },
  {
    id: "platform",
    icon: MapPin,
    label: "플랫폼·채널",
    color: "from-blue-500 to-indigo-600",
    questions: [
      {
        q: "네이버 플레이스 순위는 얼마나 올릴 수 있나요?",
        a: "업종·지역·현재 순위·경쟁 강도에 따라 다릅니다. 몇 주 안에 몇 위라고 미리 약속드리지 않습니다. 상담 때 지금 몇 위인지부터 재 보고, 이 상권이 어느 정도 걸리는 자리인지 실제 계측 기록으로 말씀드립니다.",
      },
      {
        q: "인스타그램만 해도 될까요?",
        a: "업종에 따라 다릅니다. 카페·미용·음식점처럼 사진을 보고 고르는 업종은 인스타그램만으로 시작하셔도 됩니다. 다만 손님이 길을 찾을 때는 네이버 플레이스를 보기 때문에, 인스타그램은 고르게 하고 플레이스는 찾아오게 하는 식으로 두 채널이 맡는 자리가 다릅니다.",
      },
      {
        q: "블로그 운영을 직접 안 해도 되나요?",
        a: "네, 대표님이 직접 작성할 필요 없습니다. 글 작성부터 업로드·SEO 최적화·성과 모니터링까지 전부 대행합니다. 대표님은 결과 리포트만 확인하시면 됩니다.",
      },
      {
        q: "블로그 상위노출은 무엇이 정하나요?",
        a: "네이버가 정합니다. 글의 내용과 함께 그 블로그가 한 주제로 꾸준히 믿을 만한 글을 써 왔는지를 봅니다. 매장은 구체적인 키워드를 고르고 직접 찍은 사진과 답을 담는 일을 준비할 수 있습니다. 몇 위까지 올린다고 약속드리지는 않습니다.",
      },
      {
        q: "카카오맵도 관리해주나요?",
        a: "네, 카카오맵 플레이스 최적화 서비스가 있습니다. 카카오맵 정보 정비와 리뷰 관리로, 지역 검색에서 매장 정보를 찾기 쉽게 정리하는 작업입니다.",
      },
      {
        /* 매스티지 뉴스레터 03 번 질문에 대한 우리 답 (2026-09-17 (목)).
           robots 는 AI 봇 20종을 열어 두고 llms.txt 도 내보내는데 화면에 그 얘기가 한 줄도 없었다.
           보장하지 않는다는 말을 먼저 두는 것이 핵심이다 (C-36). 같은 문답이 lib/seo.ts 의
           CORE_FAQ 에도 있어 홈 화면 · 홈 FAQPage · llms.txt 가 같은 문장을 쓴다. 한쪽만 고치지 않는다. */
        q: "ChatGPT 같은 AI 검색에도 노출되나요?",
        a: "AI 답변에는 순위표가 없어서 몇 위인지 잴 수가 없습니다. 그래서 노출을 보장한다는 말씀은 드리지 않습니다. 대신 읽힐 수 있게 만들어 둡니다. 하랑마케팅 홈페이지는 AI 크롤러 접근을 막지 않고, 자주 묻는 질문을 질문과 답 형태로 정리하고, 회사 · 서비스 · 지역 정보를 구조화 데이터로 붙여 두었습니다. 숫자로 보여 드릴 수 있는 것은 지금도 꾸준히 재고 있는 네이버 플레이스 순위 기록입니다.",
      },
    ],
  },
  {
    id: "estimate",
    icon: Calculator,
    label: "견적·패키지",
    color: "from-blue-700 to-blue-900",
    questions: [
      {
        q: "가장 저렴하게 시작할 수 있는 방법은 무엇인가요?",
        a: "한 채널만 집중하는 구성으로 시작하실 수 있습니다. 플레이스 SEO 최적화 1회에 대표키워드 5개 관리를 붙이는 조합이 소규모 예산에서 가장 효율이 좋습니다. 세팅이 끝나면 다음 달부터 세팅비가 빠지므로 실제 부담은 더 줄어듭니다.",
      },
      {
        q: "패키지를 중간에 변경할 수 있나요?",
        a: "네, 월 단위로 진행하기 때문에 다음 달부터 성과와 예산에 맞게 조정하실 수 있습니다. 성과가 좋으면 채널을 추가하고, 예산이 부담되면 핵심 채널만 유지하는 방식으로 유연하게 운영합니다.",
      },
    ],
  },
];

/* 화면에 렌더링되는 FAQ_CATEGORIES 를 그대로 FAQPage 로 변환한다.
   (구조화 데이터와 본문이 어긋나면 구글이 리치 결과를 제거함) */
const FAQ_LD = [
  faqLd(
    FAQ_CATEGORIES.flatMap((cat) => cat.questions.map((f) => ({ q: f.q, a: f.a }))),
    `${SITE.base}/faq`
  ),
  // QAPage 가 아니라 WebPage — QAPage 는 사용자 답변형 단일 질문 페이지를 뜻하므로
  // 공식 FAQ 목록에 쓰면 FAQPage 와 신호가 충돌한다.
  webPageLd({
    path: "/faq",
    name: "자주 묻는 질문 | 하랑마케팅",
    description:
      "하랑마케팅 상담 전 가장 많이 물어보시는 질문과 답변. 비용, 계약 기간, 성과, 지역, 업종별 궁금증을 정리했습니다.",
    dateModified: PAGE_UPDATED["/faq"],
  }),
  breadcrumbLd([
    { name: "홈", path: "/" },
    { name: "자주 묻는 질문", path: "/faq" },
  ]),
];

export default function FAQPage() {
  return (
    <>
      <JsonLd data={FAQ_LD} />
      <Header />
      <main className="pt-[104px] md:pt-[108px]">
        <Film14 path="/faq" />
        {/* Hero */}
        <section className="bg-[var(--w-blue-99)] py-14 md:py-20 relative overflow-hidden">
          <div className="absolute top-0 right-1/3 w-72 h-72 bg-blue-50 rounded-full blur-3xl pointer-events-none" />
          <div className="relative max-w-4xl mx-auto px-4 md:px-6 lg:px-8">
            <p className="text-xs font-bold text-blue-700 uppercase tracking-widest mb-4">FAQ</p>
            <h1 className="text-3xl md:text-4xl font-black text-gray-900 mb-4 leading-tight">
              상담 전 궁금한 것들,<br /><span className="text-blue-700">미리 확인하세요</span>
            </h1>
            <p className="text-gray-700 text-base md:text-lg leading-relaxed max-w-xl mb-6">
              하랑 대표가 10년 동안 상담에서 가장 많이 받은 질문들을 주제별로 정리했습니다.
            </p>
            <div className="flex flex-wrap gap-2">
              {FAQ_CATEGORIES.map((cat) => {
                const Icon = cat.icon;
                return (
                  <a key={cat.id} href={`#${cat.id}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-11 md:min-h-0 rounded-xl bg-white border border-gray-200 text-gray-900 text-xs font-semibold hover:bg-gray-100 transition-colors">
                    <Icon size={11} />
                    {cat.label}
                  </a>
                );
              })}
            </div>
          </div>
        </section>

        {/* Quick trust bar */}
        <section className="py-5 bg-white border-b border-gray-100">
          <div className="max-w-4xl mx-auto px-4 md:px-6 lg:px-8">
            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
              {[
                { icon: ShieldCheck, text: "상담 비용 0원", color: "text-blue-500" },
                { icon: CheckCircle2, text: "계약 강요 없음", color: "text-blue-500" },
                { icon: Clock, text: "카카오톡 24시간 접수", color: "text-blue-500" },
                { icon: HelpCircle, text: "더 궁금하면 카카오 문의", color: "text-blue-500" },
              ].map(({ icon: Icon, text, color }) => (
                <span key={text} className="flex items-center gap-1.5 text-xs text-gray-500">
                  <Icon size={13} className={color} strokeWidth={2.5} />
                  {text}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* AEO — 가장 많이 묻는 두 질문의 한 줄 정답 */}
        <AnswerBlock
          question="하랑마케팅 마케팅 비용은 얼마이고, 상담은 유료인가요?"
          answer={ANSWER_SENTENCES.price}
          facts={[
            { label: "견적 방식", value: "항목 조합형" },
            { label: "기준 단가", value: "블로그 편당 평균 3~5만원 · 업종마다 다름" },
            { label: "월 금액", value: "업체별 맞춤" },
            { label: "상담·진단", value: "0원" },
          ]}
        />

        {/* FAQ Categories */}
        <section className="py-12 md:py-20 bg-gray-50">
          <div className="max-w-4xl mx-auto px-4 md:px-6 lg:px-8 space-y-10">
            {FAQ_CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              return (
                <div key={cat.id} id={cat.id} className="scroll-mt-24">
                  {/* Category header */}
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center shadow-sm" style={{ background: "var(--w-primary)" }}>
                      <Icon size={16} className="text-white" strokeWidth={2} />
                    </div>
                    <h2 className="text-lg font-black text-gray-900">{cat.label}</h2>
                    <div className="h-px flex-1 bg-gray-200" />
                  </div>

                  {/* Questions */}
                  <div className="space-y-2">
                    {cat.questions.map((faq, i) => (
                      <details key={i} className="group bg-white rounded-xl border border-gray-100 overflow-hidden hover:border-blue-100 transition-colors shadow-sm">
                        <summary className="flex items-start gap-3 p-5 cursor-pointer list-none select-none hover:bg-blue-50/30 transition-colors">
                          <div className="w-5 h-5 rounded-lg text-white text-[11px] font-black flex items-center justify-center shrink-0 mt-0.5" style={{ background: "var(--w-primary)" }}>
                            Q
                          </div>
                          <h3 className="font-bold text-gray-800 text-sm flex-1 leading-snug">{faq.q}</h3>
                          <svg className="w-4 h-4 text-gray-500 shrink-0 mt-0.5 transition-transform group-open:rotate-180" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                          </svg>
                        </summary>
                        <div className="speakable px-5 pb-5 pt-3 ml-8 text-sm text-gray-500 leading-relaxed border-t border-blue-50">
                          {faq.a}
                        </div>
                      </details>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Still have questions CTA */}
        <section className="py-14 md:py-20 bg-white border-t border-gray-100">
          <div className="max-w-3xl mx-auto px-4 md:px-6 lg:px-8 text-center">
            <div className="w-14 h-14 rounded-2xl bg-blue-600 flex items-center justify-center mx-auto mb-5 shadow-lg">
              <HelpCircle size={24} className="text-white" strokeWidth={2} />
            </div>
            <h2 className="text-2xl md:text-3xl font-black text-gray-900 mb-3">
              더 궁금한 것이 있으신가요?
            </h2>
            <p className="text-gray-500 text-sm leading-relaxed mb-8 max-w-md mx-auto">
              위 내용으로 해결이 안 된 경우 바로 물어보세요.<br />
              카카오톡 24시간 접수 · 하루 이내 답변
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <a
                href="https://pf.kakao.com/_MuUkG/chat"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-gray-900 font-black text-sm transition-colors shadow-sm"
              >
                <MessageCircle size={15} strokeWidth={2.5} />
                카카오톡으로 바로 질문하기
              </a>
              <a
                href="tel:010-7905-3788"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-gray-900 hover:bg-gray-800 text-white font-bold text-sm transition-colors"
              >
                <Phone size={15} strokeWidth={2.5} />
                010-7905-3788
              </a>
              <Link
                href="/contact"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm transition-colors shadow-sm"
              >
                무료 진단 신청 <ArrowRight size={14} />
              </Link>
            </div>
            <p className="text-xs text-gray-500 mt-5">상담 비용 없음 · 계약 강요 없음 · 대표가 직접 연락</p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
