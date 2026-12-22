import type { KeywordServiceData } from "../components/KeywordServicePage";
import { INFLUENCER_CTA_HREF, INFLUENCER_FAQ, INFLUENCER_OFFER, INFLUENCER_REF_HREF, INFLUENCER_REF_TOTAL } from "./influencer-distribution";

/**
 * 인플루언서 배포 상품 페이지 · 블로그 상위노출 안내 페이지 데이터 (2026-12-22 대표 지시 · 민수)
 * 「인플루언서 배포 레퍼런스 … 지난번 카페 배포처럼 만들어」 · 「블로그 상위노출이라는 키워드도 여기저기 노출 될 수 있게」
 *
 * 상위노출은 10/13 네이버가 이 도메인 광고를 막은 사유에 적힌 말이다. 대표 지시로 다시 쓰되
 *   · 손님이 검색하는 말로만 쓴다. 우리가 해 준다 · 보장한다 는 문장과 붙이지 않는다.
 *   · 첫 화면 · 공통 머리말 · 꼬리말 · 병의원 · 플레이스 페이지에는 넣지 않는다.
 *   · 한 번에 뺄 수 있게 이 파일의 BLOG_EXPOSURE_LINK 를 모든 연결 자리가 같이 읽는다. null 이면 연결 자리가 모두 사라진다.
 * 금액은 INFLUENCER_OFFER.tiers 한 곳에서만 말한다 (C-35).
 */
/** 원고 발행 구성 (2026-12-22 대표 지시 · 월 4~60건). 60건은 매일 2건이다 */
export const MANUSCRIPT_RANGE = "4~60건";
export const MANUSCRIPT_PLANS = [
  { count: "월 4건", pace: "1주일에 1편" },
  { count: "월 8건", pace: "1주일에 2편" },
  { count: "월 10건", pace: "3일에 1편" },
  { count: "월 30건", pace: "매일 1편" },
  { count: "월 60건", pace: "매일 2편" },
] as const;

export const BLOG_EXPOSURE_PATH = "/services/blog-exposure";
export const BLOG_EXPOSURE_LINK: { label: string; href: string } | null = { label: "블로그 상위노출 안내", href: BLOG_EXPOSURE_PATH };

export const INFLUENCER_PATH = "/services/influencer-distribution";
export const INFLUENCER_TITLE = "인플루언서 배포 | N사 블로그 상위노출을 준비하는 원고 게시 대행";
export const INFLUENCER_DESC =
  `인플루언서 배포로 N사 블로그 상위노출을 준비합니다. 업종에 맞는 네이버 인플루언서 계정에 글을 올립니다. ${INFLUENCER_OFFER.tiers[0].price}부터(부가세 별도), 검색 화면 캡처 ${INFLUENCER_REF_TOTAL}건을 공개합니다.`;

export const INFLUENCER_PAGE: KeywordServiceData = {
  path: INFLUENCER_PATH,
  badge: "인플루언서 배포",
  h1: "인플루언서 배포로 준비하는 N사 블로그 상위노출",
  intro:
    "한 주제로 글을 쌓아 온 네이버 인플루언서 계정에 우리 매장 이야기를 올립니다. 블로그를 막 시작해 쌓인 글이 적거나, 이미 하던 블로그 말고 소개될 채널이 하나 더 필요한 대표님께 맞습니다.",
  answer: {
    question: "인플루언서 배포는 블로그 원고 대행과 무엇이 다른가요?",
    answer:
      "블로그 원고 대행은 우리 매장 블로그에 글을 쌓는 일이고, 인플루언서 배포는 이미 글과 구독자가 쌓인 인플루언서의 계정에 글을 올리는 일입니다. 글 안에 홈페이지나 예약 페이지, 스토어 링크를 넣을 수 있습니다. 두 가지를 같이 하는 매장도 있고 하나만 하는 매장도 있습니다.",
  },
  facts: [
    { label: "진행 단위", value: "1건" },
    { label: INFLUENCER_OFFER.tiers[0].name, value: INFLUENCER_OFFER.tiers[0].price },
    { label: INFLUENCER_OFFER.tiers[1].name, value: INFLUENCER_OFFER.tiers[1].price },
    { label: "공개한 캡처", value: `${INFLUENCER_REF_TOTAL}건` },
  ],
  serviceName: "네이버 인플루언서 배포",
  serviceDesc: "업종과 키워드에 맞는 네이버 인플루언서 계정에 원고를 게시하고 게시 주소와 검색 화면 캡처를 전달하는 콘텐츠 배포 대행.",
  includes: [
    { title: "계정 배정", body: "업종과 키워드를 받아 주제가 맞는 인플루언서 계정부터 고릅니다. 맞는 계정이 없으면 진행이 어렵다고 먼저 말씀드립니다." },
    { title: "원고와 사진", body: "대표님이 주신 사진과 매장 정보로 글을 씁니다. 확인되지 않은 내용은 비워 두고 여쭤봅니다." },
    { title: "링크 삽입", body: "홈페이지, 예약 페이지, 스토어 가운데 손님이 넘어올 곳을 글에 넣습니다." },
    { title: "게시 확인", body: "글이 올라가면 게시 주소를 드리고, 검색 화면에서 보이면 그날 화면을 캡처해 같이 드립니다." },
  ],
  steps: [
    { name: "키워드 상담", text: "업종과 지역, 손님이 검색할 말을 정합니다." },
    { name: "가능 여부 안내", text: "맞는 계정이 있는지 확인하고 키워드 종류와 건수, 총액을 말씀드립니다." },
    { name: "원고 확인", text: "사진과 매장 정보를 받아 글을 쓰고, 사실이 맞는지 대표님이 봅니다." },
    { name: "게시와 전달", text: "글을 올리고 게시 주소를 드립니다." },
  ],
  never: [
    { title: "순위를 약속하지 않습니다", body: "글이 어디에 얼마나 오래 보이는지는 네이버가 정합니다. 캡처도 그날의 화면입니다." },
    { title: "대가를 받은 사실을 숨기지 않습니다", body: "돈이나 제품을 받고 쓴 글에는 그 사실을 적습니다." },
  ],
  faqs: [
    INFLUENCER_FAQ,
    { q: "일반 키워드와 특수 키워드는 어떻게 나누나요?", a: "병원 · 법률 · 건기식 등은 특수 키워드로 건당 60,000원이고, 그 밖의 업종은 일반 키워드로 건당 40,000원입니다. 모두 부가세 별도입니다. 어느 쪽인지는 업종과 키워드를 받은 뒤 먼저 말씀드립니다." },
    { q: "공개한 캡처는 전부 하랑이 진행한 건인가요?", a: "하랑이 함께 쓰는 협력 배포망의 게시 실적입니다. 하랑이 단독으로 진행한 건만 모은 것은 아닙니다." },
    { q: "병원도 진행할 수 있나요?", a: "병 · 의원은 의료법 검수를 먼저 거칩니다. 치료 경험담이 되는 글은 진행하지 않습니다." },
  ],
  faqTitle: "인플루언서 배포 자주 묻는 질문",
  ctaTitle: "업종과 키워드를 알려 주시면 계정부터 찾아봅니다",
  ctaBody: "맞는 계정이 있는지 확인한 뒤 키워드 종류와 건수, 총액을 말씀드립니다. 상담 비용은 0원입니다.",
  ctaHref: INFLUENCER_CTA_HREF,
  related: [
    { label: `인플루언서 캡처 ${INFLUENCER_REF_TOTAL}건 전체 보기`, href: INFLUENCER_REF_HREF },
    ...(BLOG_EXPOSURE_LINK ? [BLOG_EXPOSURE_LINK] : []),
    { label: "블로그 원고 · 카페 게시 대행", href: "/services/cafe-distribution" },
    { label: "블로그마케팅", href: "/services/blog-marketing" },
  ],
};

export const BLOG_EXPOSURE_TITLE = "블로그 상위노출 | 인플루언서 배포와 월 4~60건 원고로 준비";
export const BLOG_EXPOSURE_DESC =
  "블로그 상위노출을 알아보는 대표님께 드리는 안내입니다. 인플루언서 배포와 월 4~60건 원고 구성, 네이버가 보는 것, 키워드 고르는 순서를 정리했습니다.";

export const BLOG_EXPOSURE: KeywordServiceData = {
  path: BLOG_EXPOSURE_PATH,
  badge: "블로그 상위노출 안내",
  h1: "N사 블로그 상위노출, 인플루언서 배포와 원고로 준비합니다",
  intro:
    "블로그 상위노출은 손님이 네이버에서 검색했을 때 우리 글이 앞쪽에 보이는 상태를 말합니다. 그 자리는 네이버가 정합니다. 매장이 정할 수 있는 것은 어떤 말을 노릴지, 글에 무엇을 담을지, 얼마나 꾸준히 쓸지입니다. 하랑은 네이버 인플루언서 계정에 글을 올리는 인플루언서 배포와, 매장 블로그에 월 4건부터 60건까지 쌓는 원고로 준비를 돕습니다.",
  answer: {
    question: "블로그 상위노출은 무엇이 정하나요?",
    answer:
      "네이버는 글 하나의 내용과 함께 그 글이 올라온 블로그를 믿을 만한지도 본다고 밝혔습니다. 세부 점수와 비중은 공개하지 않습니다. 그래서 한 주제로 꾸준히 쓴 블로그에, 검색한 사람이 궁금해하는 답을 직접 찍은 사진과 함께 담는 것이 매장이 할 수 있는 준비입니다.",
  },
  facts: [
    { label: "순위 결정", value: "네이버" },
    { label: "월 원고", value: MANUSCRIPT_RANGE },
    { label: "인플루언서 캡처", value: `${INFLUENCER_REF_TOTAL}건` },
    { label: "상담 · 진단", value: "0원" },
  ],
  serviceName: "네이버 블로그 키워드 점검 · 원고 작성",
  serviceDesc: "블로그 상위노출을 준비하는 매장의 키워드를 점검하고 원고를 써서 게시한 뒤 게시 주소와 월간 순위를 전달하는 콘텐츠 대행. 순위는 약속하지 않습니다.",
  includesTitle: "블로그 상위노출을 준비할 때 챙길 네 가지",
  includes: [
    { title: "노릴 말을 좁힙니다", body: "검색이 많은 말일수록 오래된 블로그가 앞자리를 차지하고 있습니다. 동네 이름과 메뉴, 상황이 붙은 말부터 시작합니다." },
    { title: "검색한 이유에 답합니다", body: "주차가 궁금한 사람에게는 주차를, 가격이 궁금한 사람에게는 가격을 첫 화면에 적습니다. 인사말은 짧을수록 좋습니다." },
    { title: "직접 찍은 사진을 씁니다", body: "매장 입구, 메뉴, 작업 과정처럼 그 자리에 있어야 찍을 수 있는 사진이 글의 근거가 됩니다." },
    { title: "한 주제로 꾸준히 씁니다", body: "맛집 블로그에 보험 글이 섞이면 무엇을 잘 아는 블로그인지 흐려집니다. 주제를 정하고 발행 간격을 지킵니다." },
  ],
  stepsTitle: "블로그 상위노출 준비 순서",
  steps: [
    { name: "지금 상태 확인", text: "업체명과 동네로 검색해 우리 글이 어디에 보이는지 먼저 봅니다." },
    { name: "키워드 고르기", text: "손님이 쓰는 말을 모으고, 지금 앞에 있는 글을 읽어 빠진 내용을 찾습니다." },
    { name: "글쓰기", text: "한 글에 질문 하나만 다룹니다. 답을 먼저 쓰고 사진과 설명을 붙입니다." },
    { name: "순위 기록", text: "같은 말로 검색한 순위를 날짜와 함께 적습니다. 움직이지 않으면 제목을 바꾸기보다 새 질문으로 글을 하나 더 씁니다." },
  ],
  never: [
    { title: "몇 위를 약속하는 말은 믿지 않으셔도 됩니다", body: "순위는 네이버가 정하고 날마다 바뀝니다. 저희도 약속하지 않습니다." },
    { title: "같은 글을 여러 곳에 붙여 넣지 않습니다", body: "단어만 바꾼 글을 여러 계정에 올리는 방식은 쓰지 않습니다." },
    { title: "방문자 수를 사지 않습니다", body: "숫자를 사서 채워도 손님이 늘지는 않습니다." },
    { title: "병 · 의원은 따로 봅니다", body: "병 · 의원 글은 의료법 검수를 마친 뒤 진행합니다." },
  ],
  report:
    "맡겨 주시면 올린 글의 게시 주소를 전부 드리고 한 달에 한 번 순위를 적어 드립니다. 오른 글과 그대로인 글을 같이 적습니다.",
  faqs: [
    { q: "블로그 상위노출까지 얼마나 걸리나요?", a: "키워드 경쟁과 블로그 상태에 따라 달라서 기간을 미리 말씀드리지 않습니다. 진단할 때 지금 앞에 있는 글을 같이 보면서 어느 정도 걸릴 자리인지 설명해 드립니다." },
    { q: "원고는 한 달에 몇 건까지 되나요?", a: "월 4건부터 60건까지 있습니다. 1주일에 1편이면 4건, 1주일에 2편이면 8건, 3일에 1편이면 10건, 매일 1편이면 30건입니다. 키워드 경쟁과 예산을 보고 편수를 함께 정합니다." },
    { q: "인플루언서 배포와 블로그 원고를 같이 할 수 있나요?", a: "같이 하셔도 됩니다. 매장 블로그에는 원고를 꾸준히 쌓고, 먼저 소개하고 싶은 키워드는 인플루언서 계정에 올립니다. 어느 쪽이든 순위를 약속하지는 않습니다." },
    { q: "새로 만든 블로그도 괜찮을까요?", a: "시작할 수 있습니다. 다만 쌓인 글이 없으니 검색이 적은 구체적인 말부터 쓰는 편이 좋습니다. 급하게 소개할 일이 있으면 인플루언서 배포나 체험단을 함께 검토합니다." },
    { q: "키워드를 많이 반복하면 도움이 되나요?", a: "읽기 불편해질 만큼 반복하지 않습니다. 제목과 첫 문단에 손님이 쓰는 말을 자연스럽게 넣고, 나머지는 궁금한 점에 답하는 데 씁니다." },
    { q: "맡기기 전에 업체에 무엇을 물어보면 되나요?", a: "어느 블로그에 올리는지, 게시 주소를 다 주는지, 순위를 무엇으로 언제 재는지, 계약 기간과 해지 조건이 어떤지 물어보세요. 답이 문서로 오는지도 확인하시면 좋습니다." },
    { q: "블로그 상위노출 비용은 얼마인가요?", a: "글 편수와 업종에 따라 다릅니다. 항목별 기준 단가를 서비스 가격표에 적어 두었고, 진단 뒤에 필요한 항목만 골라 총액을 말씀드립니다." },
  ],
  faqTitle: "블로그 상위노출 자주 묻는 질문",
  ctaTitle: "지금 우리 글이 어디에 보이는지부터 확인해 보세요",
  ctaBody: "무료 진단에 업체명과 동네를 넣으면 손님이 검색하는 말을 바로 보여 드립니다. 블로그까지 자세히 보고 싶으시면 상담을 신청해 주세요.",
  ctaHref: "/contact?service=blog",
  related: [
    { label: "무료 진단 먼저 해보기", href: "/free-check" },
    { label: "블로그마케팅", href: "/services/blog-marketing" },
    { label: "인플루언서 배포", href: INFLUENCER_PATH },
    { label: `인플루언서 캡처 ${INFLUENCER_REF_TOTAL}건`, href: INFLUENCER_REF_HREF },
    { label: "카페 배포 캡처", href: "/services/cafe-distribution/reference" },
    { label: "마케팅 인사이트", href: "/blog" },
  ],
};
