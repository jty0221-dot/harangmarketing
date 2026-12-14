import Film14 from "@/app/components/Film14";
import Link from "next/link";
import { Plain } from "../../components/PlainBlock";
import { PLAIN_TERMS } from "../../lib/plain-terms";
import Image from "next/image";
import {
  AtSign, ClipboardList, Layers, Camera, TrendingUp, Ban, ShieldCheck,
  Phone, ArrowRight, Search, MessageCircle, Link2, Image as ImageIcon,
  BarChart3, Clock, Users, Target, Sparkles, ListOrdered,
} from "lucide-react";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import AnswerBlock from "../../components/AnswerBlock";
import FaqAccordion from "../../components/FaqAccordion";
import JsonLd from "../../components/JsonLd";
import {
  SITE, ORG_ID, LOCAL_ID, faqLd, breadcrumbLd, webPageLd, howToLd, itemListLd, type FaqItem, PAGE_UPDATED,
} from "../../lib/seo";
import { HL_WORKS, HL_TOTAL, HL_SHOP_TOTAL } from "../../lib/highlight-reference";

/**
 * 인스타그램 계정 관리 랜딩.
 *
 * 왜 만들었나 (대표 지시 2026-09-05) · 서비스 허브(app/services/page.tsx)의
 * SNS 카드에는 href 가 없었다. 인스타를 파는데 착지할 페이지가 없었다는 뜻이다.
 * /sns 는 NEXT_PUBLIC_SNS_STORE 플래그로 통째로 404 라 그 아래 두면 안 된다.
 *
 * 문구의 근거 (지어내지 않았다)
 *   - 하랑 공식 블로그가 이 주제로 여덟 편을 썼고 논조가 일관된다.
 *     대표 글 제목이 계정 세팅 없이 광고비만 날리고 계시나요 이고,
 *     본문 도입이 많은 대행사가 노출 보장을 말한다는 지적으로 시작한다.
 *     그래서 이 페이지의 뼈대는 순서다. 세팅이 먼저고 확산이 나중이다.
 *   - 하이라이트 표는 본부장/인스타/하이라이트-표준.md 를 예시 한 벌로 낮춰 옮겼다.
 *     실제 사례는 칸 수와 끝 칸이 업종마다 달라 규칙처럼 쓰면 사례와 어긋난다 (2026-10-24 지은 · 대표 지시).
 *   - 진단 30항목(8+6+5+6+5)은 본부장/인스타/진단-체크리스트.md 의 실제 구성이다.
 *   - 좋아요 · 팔로워는 통째로 부정하지 않는다 (2026-10-24 대표 지시 · 업체에 맞게 필요한 곳에만).
 *     세팅 뒤 · 업체에 맞을 때 · 숫자 약속 없이 쓰는 보조 수단으로 적는다. 주문 동선(/sns)은 걸지 않는다.
 *
 * 옮기지 않은 것
 *   - 도매 단가. 부스트-정책.md 의 금액은 전부 원가라 화면에 적지 않는다.
 *   - 상품명. 계정상위노출 과 알고리즘 폭발 은 도매 스토어의 상품명이다.
 *     그대로 쓰면 노출 보장으로 읽혀 광고 심사에서 반려된다. 하는 일로 바꿔 적었다.
 *   - 사례 수치. 지은(인스타 팀장)에게 받기 전이라 비워 두었다.
 *     대신 무엇을 재서 보고하는지를 적어 페이지가 숫자 없이도 완결되게 했다.
 *     받으면 REPORT_METRICS 섹션 아래에 사례 섹션 하나를 끼우면 된다.
 *
 * 가격은 넣지 않는다. /services#pricing 한 곳에만 둔다. 새 가격 표기는 결재 사항이다.
 */

const PATH = "/services/instagram";
const URL = `${SITE.base}${PATH}`;
const CTA_HREF = "/contact?service=instagram";
const KAKAO_HREF = SITE.kakaoChat;

/* 이 페이지의 뼈대. 순서가 거꾸로면 돈이 샌다는 것을 두 줄로 보여 준다. */
const ORDER_WRONG = [
  "광고부터 돌립니다",
  "사람이 프로필에 들어옵니다",
  "무엇 하는 곳인지 3초 안에 모릅니다",
  "그대로 나갑니다. 광고비만 나갑니다",
];

const ORDER_RIGHT = [
  "점검표로 계정을 재고 업체에 맞는 항목을 고릅니다",
  "막고 있는 것부터 고칩니다",
  "하이라이트로 들어온 사람이 지나갈 복도를 만듭니다",
  "그다음에 콘텐츠를 올리고 반응을 확인합니다",
  "숫자를 더 키울 필요가 있는지는 그 뒤에 판단합니다",
];

/* 대표가 말한 네 가지를 하는 일 로 바꿔 적은 것 */
const WORKS = [
  {
    icon: ClipboardList,
    name: "계정 진단과 최적화",
    lead: "지금 무엇이 막고 있는지부터 잽니다",
    body:
      "프로필부터 계정 안전까지 30개 항목 점검표로 재고, 업종과 지금 계정 상태에 맞는 것을 골라 고칩니다. 문제 다섯 가지와 4주 실행표로 정리하고, 확인할 수 없는 값은 그렇다고 적어 둡니다.",
  },
  {
    icon: Layers,
    name: "하이라이트 세팅",
    lead: "프로필에 들어온 사람이 나가기 전에 거치는 복도입니다",
    body:
      "칸 수와 순서를 업종과 방문자가 묻는 순서에 맞춰 정합니다. 커버 시안 중 하나를 고르시면 그 계열로 맞추고, 칸마다 스토리를 서너 장씩 채웁니다.",
  },
  {
    icon: Camera,
    name: "콘텐츠 정기 발행",
    lead: "피드와 스토리와 릴스를 정해진 간격으로 올립니다",
    body:
      "무엇을 언제 올릴지 저희가 정하고 릴스는 영상팀이 만듭니다. 반응이 났던 글을 다시 쓰고, 몰아 올리고 비우지 않습니다.",
  },
  {
    icon: TrendingUp,
    name: "콘텐츠 반응 분석",
    lead: "조회·저장·문의 동선을 보고 다음 콘텐츠를 준비합니다",
    body:
      "실제 콘텐츠 반응을 분석해 후속 원고와 발행 계획을 안내합니다. 반응을 더 키울 보조 수단이 필요한지도 이 결과를 보고 업체 상황에 맞춰 판단합니다.",
  },
];

/* 예시 한 벌. 실제 칸 수 · 이름 · 순서는 업종에 맞춰 바꾼다 (아래 실제 사례가 그 증거다). */
const HIGHLIGHT_SLOTS = [
  { no: "1", ask: "여기 뭐 하는 데지", name: "무슨 일", fill: "한 줄 소개 · 서비스 셋 · 안 하는 일" },
  { no: "2", ask: "진짜 하긴 하나", name: "작업물", fill: "실제 결과물 캡처 여러 장" },
  { no: "3", ask: "다른 사람은 뭐래", name: "후기", fill: "고객 후기 캡처 · 이름은 가림" },
  { no: "4", ask: "얼마고 어떻게 하지", name: "가격·절차", fill: "공개한 가격 · 진행 단계" },
  { no: "5", ask: "언제 어떻게 가지", name: "안내", fill: "영업시간 · 위치 · 주차 · 공지" },
  { no: "6", ask: "어떻게 문의하지", name: "문의", fill: "상담 방법 · 링크 · 응답 시간" },
];

const HIGHLIGHT_RULES = [
  {
    icon: ListOrdered,
    title: "첫 줄에 보이는 칸이 중요합니다",
    body: "휴대폰 첫 줄에는 네 칸 반 정도가 보이고 나머지는 옆으로 밀어야 나옵니다. 칸 수는 업종에 맞춰 정하되 손님이 가장 많이 묻는 것을 첫 줄에 둡니다.",
  },
  {
    icon: Search,
    title: "이름은 여덟 자를 넘기지 않습니다",
    body: "넘으면 말줄임으로 잘려서 무슨 칸인지 알아볼 수 없게 됩니다.",
  },
  {
    icon: MessageCircle,
    title: "연락할 길은 꼭 남깁니다",
    body: "칸이든 프로필 링크든 여기까지 본 사람이 바로 연락할 길이 있어야 합니다. 예약 · 위치 · 카카오 채널처럼 업종에 맞는 이름으로 둡니다.",
  },
];

/* 하이라이트 한 벌을 만드는 공정 4단계.
   아래 STEPS(계정 운영 진행 절차 5단계)와 다른 것이다. 저건 계약 전체의 흐름이고
   이건 그 03 안에서 실제로 손이 가는 순서다. 대표 지시 어떤식으로 구축하고 보일지. */
const HL_STEPS = [
  {
    icon: Search,
    title: "지금 프로필부터 셉니다",
    body: "칸이 몇 개인지, 이름이 잘리는지, 커버 톤이 제각각인지 먼저 봅니다. 여기서 고칠 것이 정해집니다.",
  },
  {
    icon: ListOrdered,
    title: "칸 이름을 업종에 맞춰 정합니다",
    body: "아래 실제 화면의 칸 수와 이름이 곳마다 다른 이유입니다. 펜션에서는 이용 안내를 묻고 왁싱에서는 가격을 먼저 묻습니다.",
  },
  {
    icon: ImageIcon,
    title: "커버를 한 벌로 그립니다",
    body: "아이콘과 여백과 글자 크기를 같은 값으로 맞춥니다. 한 장씩 예쁜 것보다 모든 칸이 한 벌로 보이는 것이 먼저입니다.",
  },
  {
    icon: Layers,
    title: "칸 안까지 채우고 프로필에서 확인합니다",
    body: "커버만 드리고 끝내지 않습니다. 칸 안에 들어갈 장면까지 올린 뒤 프로필에서 실제로 어떻게 보이는지 보고 마칩니다.",
  },
];

/* 진단 30항목. 8+6+5+6+5 = 30 */
const DIAG_GROUPS = [
  {
    icon: Target,
    name: "프로필",
    count: 8,
    items: ["계정 유형", "검색되는 이름 칸", "소개글 첫 줄", "소개글 마지막 줄", "링크 도착지", "액션 버튼", "프로필 사진", "연결 계정"],
  },
  {
    icon: ImageIcon,
    name: "콘텐츠",
    count: 6,
    items: ["최근 게시일", "발행 간격의 규칙성", "릴스 비중", "첫 화면 세 장", "캡션 첫 두 줄", "해시태그"],
  },
  {
    icon: Layers,
    name: "하이라이트",
    count: 5,
    items: ["칸 개수와 순서", "커버 통일", "이름 길이", "안쪽 스토리 장수", "문의 동선"],
  },
  {
    icon: BarChart3,
    name: "지표",
    count: 6,
    items: ["도달", "프로필 방문", "저장", "공유", "외부 링크 클릭", "참여율"],
  },
  {
    icon: ShieldCheck,
    name: "계정 안전",
    count: 5,
    items: ["2단계 인증", "권한 위임 방식", "연동 앱 정리", "제재 이력", "복구 수단"],
  },
];

const DIAG_TOTAL = DIAG_GROUPS.reduce((sum, g) => sum + g.count, 0);

/* 좋아요 · 팔로워 같은 보조 수단을 쓰는 조건 셋. 금액 · 상품명 · 주문 링크는 옮기지 않는다. */
const SPREAD_RULES = [
  { title: "계정 세팅이 끝난 뒤에 씁니다", body: "프로필과 하이라이트와 링크가 정리되지 않은 계정에 숫자만 붙이면 들어온 사람이 그대로 나갑니다. 세팅을 먼저 끝냅니다." },
  { title: "업체 상황과 목적을 보고 고릅니다", body: "새로 연 계정의 첫인상을 갖춰야 하는지, 반응이 난 게시물을 더 보이게 할지에 따라 쓰는 곳이 다릅니다. 상담에서 맞는지 먼저 보고, 필요 없는 곳에는 권하지 않습니다." },
  { title: "숫자를 약속하지 않고 실제 반응으로 확인합니다", body: "늘어난 숫자보다 도달과 프로필 방문, 링크 클릭이 어떻게 움직였는지를 보고드립니다. 특정 수치나 순위를 약속하지 않습니다." },
];

const NOT_DOING = [
  {
    title: "몇 번째로 올려 드린다는 말을 하지 않습니다",
    body: "몇 위까지 올려 드린다는 말을 화면에도 계약서에도 쓰지 않습니다. 인스타가 기준을 언제 바꾸는지는 저희가 정하지 못합니다.",
  },
  {
    title: "숫자만 채우는 운영은 하지 않습니다",
    body: "세팅 없이 숫자만 올리면 들어온 사람이 남지 않고 참여율이 내려갑니다. 좋아요와 팔로워는 업체에 맞을 때 세팅 뒤 보조로만 씁니다.",
  },
  {
    title: "비밀번호를 받지 않습니다",
    body: "계정 권한은 인스타가 정한 방식으로만 받습니다. 아이디와 비밀번호를 알려 달라고 하지 않습니다.",
  },
  {
    title: "병원과 의원에는 체험단을 하지 않습니다",
    body: "후기는 의료법에서 치료경험담으로 봅니다. 시술을 무상이나 할인으로 주고 후기를 받는 구조는 제안한 대행사도 같이 걸립니다.",
  },
];

/* 숫자를 지어내지 않기 위한 자리. 무엇을 재는지만 적는다. */
const REPORT_METRICS = [
  { icon: Users, label: "도달", note: "몇 명에게 닿았는지" },
  { icon: AtSign, label: "프로필 방문", note: "글을 보고 프로필까지 들어온 수" },
  { icon: Sparkles, label: "저장과 공유", note: "다시 보려고 담아 둔 수" },
  { icon: Link2, label: "링크 클릭", note: "예약과 상담으로 넘어간 수" },
];

const STEPS = [
  {
    no: "01",
    name: "계정을 잽니다",
    text: "계정 아이디만 주시면 로그인 없이 먼저 재 봅니다. 여기까지 비용이 들지 않습니다.",
  },
  {
    no: "02",
    name: "진단서를 드립니다",
    text: "문제 다섯 가지와 4주 실행표를 드립니다. 보고 진행 여부를 정하시면 됩니다.",
  },
  {
    no: "03",
    name: "프로필과 하이라이트를 세팅합니다",
    text: "이름 칸, 소개글, 링크를 먼저 고치고 업종에 맞춘 하이라이트를 채웁니다.",
  },
  {
    no: "04",
    name: "정기 발행을 시작합니다",
    text: "피드, 스토리, 릴스를 정해진 간격으로 올립니다.",
  },
  {
    no: "05",
    name: "매달 무엇이 움직였는지 보고드립니다",
    text: "도달, 프로필 방문, 저장과 공유, 링크 클릭을 재서 드립니다.",
  },
];

const FAQS: FaqItem[] = [
  {
    q: "인스타 계정 최적화는 정확히 무슨 작업인가요?",
    a: "프로필, 콘텐츠, 하이라이트, 지표, 계정 안전 다섯 갈래 30개 항목 점검표로 재 보는 일부터 시작합니다. 항목을 다 같은 무게로 보지 않고 업종과 계정 상태에 맞춰 먼저 손볼 곳을 고릅니다. 검색되는 것은 아이디가 아니라 이름 칸이라 거기에 무엇이 들어 있는지, 소개글 마지막 줄에 행동 지시가 있는지, 링크를 눌렀을 때 상담으로 이어지는지 같은 것을 하나씩 봅니다. 재고 나서 잘하고 있는 것과 문제 다섯 가지, 손대지 않을 것, 4주 동안 무엇을 할지를 정리해 드립니다.",
  },
  {
    q: "하이라이트 세팅은 왜 따로 하나요?",
    a: "프로필에 들어온 사람이 게시물을 처음부터 보지 않기 때문입니다. 대부분 하이라이트를 눌러 보고 나갈지 남을지 정합니다. 그래서 방문자가 묻는 순서에 맞춰 칸을 세웁니다. 칸 수와 이름은 업종마다 다릅니다. 무슨 일을 하는지, 실제 작업물, 후기, 가격, 위치와 예약 안내 가운데 그 업종 손님이 먼저 찾는 것을 첫 줄에 둡니다. 이름은 여덟 자를 넘기지 않고, 연락할 길은 칸이나 프로필 링크로 꼭 남깁니다. 인스타는 하이라이트를 손으로 정렬할 수 없어서 원하는 순서의 역순으로 올려야 합니다.",
  },
  {
    q: "콘텐츠 반응 분석은 무엇을 하나요?",
    a: "실제 게시물의 도달과 프로필 방문, 링크 클릭을 보고 다음 원고와 촬영 계획을 정합니다. 반응을 더 키울 보조 수단이 필요한지도 이 결과를 보고 업체 상황에 맞춰 판단합니다.",
  },
  {
    q: "팔로워나 좋아요도 늘려 주시나요?",
    a: "무작정 늘리지는 않습니다. 프로필이 준비되지 않은 채 숫자만 채우면 들어온 사람이 그대로 나가고 참여율도 내려갑니다. 다만 새로 연 계정의 첫인상을 갖추거나 반응이 난 게시물을 더 보이게 하는 것처럼 업체 상황에 따라 필요한 때가 있습니다. 그럴 때는 계정 세팅을 먼저 끝내고, 상담에서 업체에 맞는지 판단해 필요한 곳에만 보조로 씁니다. 몇 명, 몇 개처럼 숫자를 약속하지는 않습니다.",
  },
  {
    q: "인기 게시물에 몇 번째로 올려 주시나요?",
    a: "인기 게시물에 몇 번째로 올려 드린다는 말을 하지 않습니다. 인스타가 기준을 언제 바꾸는지, 같은 해시태그를 쓰는 다른 계정이 무엇을 올리는지는 저희가 정하지 못하기 때문입니다. 대신 도달과 프로필 방문과 저장이 어떻게 움직였는지를 매달 재서 그대로 보여 드립니다.",
  },
  {
    q: "계정 비밀번호를 드려야 하나요?",
    a: "아닙니다. 인스타가 정한 권한 위임 방식으로만 받습니다. 아이디와 비밀번호를 알려 달라고 하지 않습니다. 진단은 로그인 없이 되는 범위까지 먼저 하고, 그 범위에서 확인할 수 없는 값은 그렇다고 적어 드립니다.",
  },
  {
    q: "블로그나 플레이스도 같이 해야 하나요?",
    a: "업종에 따라 다릅니다. 검색해서 찾아오는 손님이 많은 곳은 플레이스가 먼저이고, 보고 나서 마음이 움직이는 업종은 인스타가 먼저입니다. 상담 때 지금 어디에서 손님이 오고 있는지부터 보고 순서를 말씀드립니다. 다 하시라고 말씀드리지 않습니다.",
  },
];

const LD = [
  webPageLd({
    path: PATH,
    name: "인스타그램 계정 관리 · 하이라이트 세팅 · 릴스 발행",
    description:
      "인스타그램 계정을 점검표로 재고 업체에 맞춰 막힌 곳부터 고칩니다. 업종에 맞춘 하이라이트 세팅, 피드와 스토리와 릴스 정기 발행, 콘텐츠 반응 분석과 후속 기획까지 진행합니다.",
    dateModified: PAGE_UPDATED[PATH],
  }),
  {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${URL}#service`,
    name: "인스타그램 계정 관리 대행",
    description:
      "인스타그램 프로필 최적화, 업종에 맞춘 하이라이트 세팅, 피드와 스토리와 릴스 정기 발행, 콘텐츠 반응 분석과 후속 기획. 좋아요와 팔로워는 업체에 맞을 때 계정 세팅 뒤 보조로만 쓰고, 수치나 순위를 약속하지 않습니다.",
    serviceType: "인스타그램 계정 운영 대행",
    provider: { "@id": ORG_ID },
    areaServed: "대한민국",
    availableChannel: {
      "@type": "ServiceChannel",
      serviceUrl: URL,
      servicePhone: SITE.phoneIntl,
      serviceLocation: { "@id": LOCAL_ID },
    },
    offers: {
      "@type": "Offer",
      priceCurrency: "KRW",
      url: `${SITE.base}/services#pricing`,
      description: "상담과 계정 진단 비용 0원. 업종과 진행 범위에 따라 견적을 드립니다.",
    },
  },
  howToLd({
    path: PATH,
    name: "인스타그램 하이라이트 칸 세팅하는 법 (예시 한 벌)",
    description:
      "프로필에 들어온 사람이 묻는 순서대로 하이라이트를 배치하는 방법입니다. 칸 수와 이름은 업종에 맞춰 바꿉니다. 인스타는 하이라이트를 손으로 정렬할 수 없어 원하는 순서의 역순으로 올려야 합니다.",
    totalTime: "PT2H",
    steps: HIGHLIGHT_SLOTS.slice()
      .reverse()
      .map((s) => ({
        name: `${s.name} 칸 만들기`,
        text: `${s.ask} 에 답하는 칸입니다. ${s.fill} 을 스토리로 올린 뒤 이 이름의 하이라이트로 담습니다. 역순으로 올리므로 이 칸을 먼저 만듭니다.`,
      })),
  }),
  // 실제로 세팅한 곳 여덟 - 카드마다 id 를 달아 ItemList 가 화면의 그 카드를 가리킨다. 제목은 업종만이라 상호가 없다
  // (2026-09-07 대표 지시 · 업체명은 어떤 업체든 적지 않는다). 장수는 데이터에서 세므로 손으로 적은 숫자가 없다.
  itemListLd({
    path: PATH,
    name: "실제로 세팅한 곳",
    items: HL_WORKS.map((w) => ({
      name: w.title,
      path: `${PATH}#hl-${w.slug}`,
      description: `${w.industry} · 하이라이트 ${w.covers.length + w.stories.length}장`,
    })),
  }),
  faqLd(FAQS, URL),
  breadcrumbLd([
    { name: "홈", path: "/" },
    { name: "서비스", path: "/services" },
    { name: "인스타그램", path: PATH },
  ]),
];

export default function InstagramServicePage() {
  return (
    <>
      <JsonLd data={LD} />
      <Header />

      <main className="pt-[104px] md:pt-[108px]">
        <Film14 path="/services/instagram" />
        {/* 히어로 */}
        <section className="bg-[var(--w-blue-99)] py-16 md:py-24">
          <div className="max-w-4xl mx-auto px-4 md:px-6">
            <div className="inline-flex items-center gap-2 rounded-lg bg-white border border-gray-200 px-3 py-1.5 mb-6">
              <AtSign size={14} className="text-blue-700" strokeWidth={2.5} />
              <span className="text-xs md:text-[13px] font-semibold text-blue-700">
                인스타그램 · 계정 운영
              </span>
            </div>

            <h1 className="text-2xl md:text-4xl font-black text-gray-900 leading-snug tracking-tight">
              숫자를 늘리기 전에
              <br />
              계정부터 고칩니다
            </h1>

            <p className="mt-5 text-sm md:text-base text-gray-700 leading-relaxed max-w-2xl">
              프로필에 들어온 사람이 나가는 이유는 대개 게시물이 아니라 세팅입니다. 뭐 하는 곳인지 바로 안 보이고, 하이라이트가 비었고, 링크가 상담으로 안 이어집니다. 업체에 맞는 항목을 골라 막힌 곳부터 찾습니다.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row gap-3">
              <Link
                href={CTA_HREF}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-blue-700"
              >
                계정 진단 받기
                <ArrowRight size={16} strokeWidth={2.5} />
              </Link>
              <a
                href={KAKAO_HREF}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-white border border-gray-200 px-5 py-3 text-sm font-bold text-gray-900 transition-colors hover:bg-gray-100"
              >
                <MessageCircle size={16} strokeWidth={2.5} />
                카카오톡으로 묻기
              </a>
            </div>

            <p className="mt-4 text-xs md:text-[13px] text-gray-500">
              상담과 계정 진단 비용은 0원입니다.
            </p>
          </div>
        </section>

        <AnswerBlock
          question="인스타그램 계정 최적화는 무슨 작업인가요?"
          answer="인스타그램 계정 최적화는 방문자가 프로필에서 나가는 지점을 찾아 고치는 작업입니다. 프로필과 콘텐츠와 하이라이트와 지표와 계정 안전 다섯 갈래 30개 항목 점검표를 기본으로 두고, 업종과 지금 계정 상태에 맞춰 손볼 곳을 고릅니다. 하랑마케팅은 문제 다섯 가지와 4주 실행표를 드리고, 업종에 맞춘 하이라이트를 세팅한 다음 피드와 스토리와 릴스를 정기 발행합니다. 좋아요나 팔로워는 무작정 늘리지 않고 업체에 필요할 때 세팅 뒤 보조로만 쓰며, 몇 번째로 올려 드린다는 말은 하지 않습니다."
          facts={[
            { label: "점검표", value: `${DIAG_TOTAL}개 항목` },
            { label: "하이라이트", value: "업종별 칸 구성" },
            { label: "상담·진단", value: "0원" },
          ]}
        />

        {/* 처음 보는 대표님용 쉬운 풀이 · 뜻풀이는 app/lib/plain-terms.ts */}
        <Plain
          what="인스타그램 프로필과 하이라이트, 게시물을 정리해서 들어온 사람이 무슨 가게인지 바로 알고 문의까지 갈 수 있게 하는 일입니다."
          who="계정은 있는데 올려도 반응이 없거나, 프로필을 본 사람이 예약과 문의로 이어지지 않는 대표님께 필요합니다."
          terms={[PLAIN_TERMS.highlight, PLAIN_TERMS.conversion]}
        />

        {/* 순서 · 이 페이지의 뼈대 */}
        <section className="py-14 md:py-20 bg-white">
          <div className="max-w-4xl mx-auto px-4 md:px-6">
            <h2 className="text-xl md:text-3xl font-black text-gray-900 leading-snug tracking-tight">
              순서가 거꾸로면 돈이 샙니다
            </h2>
            <p className="mt-4 text-sm md:text-base text-gray-600 leading-relaxed">
              광고로 데려오는 것과 데려온 사람이 남는 것은 다른 일입니다. 계정이 준비되지 않으면 들어온 사람이 그대로 나가서 진단부터 합니다.
            </p>

            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4 md:p-6">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-9 h-9 rounded-xl bg-gray-400 shadow-sm flex items-center justify-center shrink-0">
                    <Ban size={16} className="text-white" strokeWidth={2.5} />
                  </div>
                  <p className="text-base md:text-lg font-bold text-gray-700">흔한 순서</p>
                </div>
                <ol className="space-y-3">
                  {ORDER_WRONG.map((t, i) => (
                    <li key={t} className="flex gap-3 text-sm text-gray-600 leading-relaxed">
                      <span className="shrink-0 font-bold text-gray-400 tabular-nums">{i + 1}</span>
                      <span>{t}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="rounded-2xl border border-blue-200 bg-blue-50 p-4 md:p-6">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-9 h-9 rounded-xl bg-blue-600 shadow-sm flex items-center justify-center shrink-0">
                    <ShieldCheck size={16} className="text-white" strokeWidth={2.5} />
                  </div>
                  <p className="text-base md:text-lg font-bold text-gray-900">저희 순서</p>
                </div>
                <ol className="space-y-3">
                  {ORDER_RIGHT.map((t, i) => (
                    <li key={t} className="flex gap-3 text-sm text-gray-700 leading-relaxed">
                      <span className="shrink-0 font-bold text-blue-600 tabular-nums">{i + 1}</span>
                      <span>{t}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </section>

        {/* 네 가지 작업 */}
        <section className="py-14 md:py-20" style={{ background: "var(--h-surface)" }}>
          <div className="max-w-4xl mx-auto px-4 md:px-6">
            <h2 className="text-xl md:text-3xl font-black text-gray-900 leading-snug tracking-tight">
              하는 일은 네 가지입니다
            </h2>
            <p className="mt-4 text-sm md:text-base text-gray-600 leading-relaxed">
              앞의 둘이 세팅이고 뒤의 둘이 운영입니다.
              세팅을 건너뛰고 운영만 하면 올리는 만큼 나가고, 세팅만 하고 멈추면 그 자리에 그대로 있습니다.
            </p>

            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4">
              {WORKS.map((w) => (
                <div
                  key={w.name}
                  className="rounded-2xl bg-white p-4 md:p-6 shadow-sm"
                  style={{ border: "1px solid var(--h-border)" }}
                >
                  <div className="w-9 h-9 rounded-xl bg-blue-600 shadow-sm flex items-center justify-center mb-4">
                    <w.icon size={16} className="text-white" strokeWidth={2.5} />
                  </div>
                  <h3 className="text-base md:text-lg font-bold text-gray-900">{w.name}</h3>
                  <p className="mt-1.5 text-sm font-semibold text-blue-700">{w.lead}</p>
                  <p className="mt-3 text-sm text-gray-600 leading-relaxed">{w.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 진단 30항목 */}
        <section className="py-14 md:py-20 bg-white">
          <div className="max-w-4xl mx-auto px-4 md:px-6">
            <h2 className="text-xl md:text-3xl font-black text-gray-900 leading-snug tracking-tight">
              무엇을 재는지 먼저 보여 드립니다
            </h2>
            <p className="mt-4 text-sm md:text-base text-gray-600 leading-relaxed">
              감으로 좋다 나쁘다를 말하지 않기 위해 점검표를 미리 정해 두었습니다.
              다섯 갈래 {DIAG_TOTAL}개 항목을 다 같은 무게로 보지 않고, 업종과 계정 상태에 따라 먼저 손볼 곳을 고릅니다.
              로그인 없이 되는 범위는 상담 전에 먼저 재 보고, 확인할 수 없는 값은 아는 척하지 않고 그렇다고 적어 둡니다.
            </p>

            <div className="mt-8 space-y-4">
              {DIAG_GROUPS.map((g) => (
                <div
                  key={g.name}
                  className="rounded-2xl border border-gray-200 bg-white p-4 md:p-6 shadow-sm"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-9 h-9 rounded-xl bg-blue-600 shadow-sm flex items-center justify-center shrink-0">
                      <g.icon size={16} className="text-white" strokeWidth={2.5} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-base md:text-lg font-bold text-gray-900">{g.name}</p>
                      <p className="text-xs md:text-[13px] text-gray-500 tabular-nums">{g.count}개 항목</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {g.items.map((it) => (
                      <span
                        key={it}
                        className="inline-flex items-center rounded-lg bg-gray-100 px-2.5 py-1.5 text-xs md:text-[13px] font-medium text-gray-700"
                      >
                        {it}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 하이라이트 칸 구성 */}
        <section className="py-14 md:py-20" style={{ background: "var(--h-surface)" }}>
          <div className="max-w-4xl mx-auto px-4 md:px-6">
            <h2 className="text-xl md:text-3xl font-black text-gray-900 leading-snug tracking-tight">
              하이라이트는 장식이 아니라 복도입니다
            </h2>
            <p className="mt-4 text-sm md:text-base text-gray-600 leading-relaxed">
              프로필에 들어온 사람은 게시물을 처음부터 보지 않습니다.
              하이라이트를 눌러 보고 남을지 나갈지를 정합니다.
              그래서 방문자가 묻는 순서에 맞춰 칸을 세웁니다. 아래 표는 예시 한 벌이고, 실제 칸 수와 이름은 업종마다 다릅니다.
            </p>

            <div className="mt-8 overflow-x-auto">
              <table className="w-full min-w-[560px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-gray-300">
                    <th className="py-3 pr-3 text-xs md:text-[13px] font-bold text-gray-500 w-10">칸</th>
                    <th className="py-3 pr-3 text-xs md:text-[13px] font-bold text-gray-500">방문자가 묻는 것</th>
                    <th className="py-3 pr-3 text-xs md:text-[13px] font-bold text-gray-500">이름</th>
                    <th className="py-3 text-xs md:text-[13px] font-bold text-gray-500">안에 넣는 것</th>
                  </tr>
                </thead>
                <tbody>
                  {HIGHLIGHT_SLOTS.map((s) => (
                    <tr key={s.no} className="border-b border-gray-200">
                      <td className="py-3 pr-3 text-sm font-bold text-blue-600 tabular-nums align-top">{s.no}</td>
                      <td className="py-3 pr-3 text-sm text-gray-700 align-top">{s.ask}</td>
                      <td className="py-3 pr-3 text-sm font-semibold text-gray-900 align-top whitespace-nowrap">{s.name}</td>
                      <td className="py-3 text-sm text-gray-600 align-top">{s.fill}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
              {HIGHLIGHT_RULES.map((r) => (
                <div
                  key={r.title}
                  className="rounded-2xl bg-white p-4 md:p-6 shadow-sm"
                  style={{ border: "1px solid var(--h-border)" }}
                >
                  <div className="w-9 h-9 rounded-xl bg-gray-900 shadow-sm flex items-center justify-center mb-3">
                    <r.icon size={16} className="text-white" strokeWidth={2.5} />
                  </div>
                  <p className="text-sm md:text-base font-bold text-gray-900">{r.title}</p>
                  <p className="mt-2 text-sm text-gray-600 leading-relaxed">{r.body}</p>
                </div>
              ))}
            </div>

            <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 md:p-6">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-amber-500 shadow-sm flex items-center justify-center shrink-0">
                  <Clock size={16} className="text-white" strokeWidth={2.5} />
                </div>
                <div className="min-w-0">
                  <p className="text-sm md:text-base font-bold text-gray-900">
                    인스타에는 하이라이트를 손으로 정렬하는 기능이 없습니다
                  </p>
                  <p className="mt-2 text-sm text-gray-700 leading-relaxed">
                    최근에 스토리를 담은 칸이 왼쪽으로 옵니다.
                    그래서 원하는 순서의 역순으로 올려야 합니다.
                    맨 왼쪽에 둘 칸을 가장 나중에 만듭니다.
                    이걸 모르고 순서대로 만들면 맨 끝에 둘 칸이 맨 왼쪽에 서게 됩니다.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 하이라이트 세팅 포트폴리오 · 3층
            대표 지시 2026-09-07 (월) 세 줄로 이 구조가 정해졌다.
              1) 각 업체 인스타도 들어가서 보여주는 형태로 이미지도 확립했으면 좋겠음
                 → 커버 낱장이 아니라 프로필에 걸린 줄(band)을 그대로 건다.
              2) 단순하게 커버만 보여줄게 아니라 어떤식으로 구축하고 보일지에 대한 포트폴리오
                 → 만드는 순서(4단계) → 완성 화면(밴드) → 칸 이름(목차) → 커버·스토리 순으로 쌓았다.
              3) 업체명이 오픈되는 건 없애라 · 아래 상세설명이든
                 → 화면 · 파일명 · alt · 칸 이름 어디에도 상호를 넣지 않는다.
                    사진 안 원에 박힌 워드마크는 모자이크로 지웠고, 칸 이름이 상호였던 곳은
                    그 자리에 업종을 다시 써 넣었다(만두 전문점 · Cafe).
                    가려도 화면이 남지 않는 컷은 아예 뺐다.
            밴드는 업체마다 원본 크기가 달라서 한 틀에 맞추지 않는다. maxWidth 를 원본 폭으로
            잡아 확대를 막고, 그 아래에서만 폭에 맞춰 줄어들게 뒀다. 늘리면 칸 이름이 뭉갠다.
            밴드 캡처가 없는 곳은 band 가 undefined 라 밴드 · 목차를 통째로 안 그린다
            (C-42 : 모르면 비워둔다. 없는 화면을 그려 넣지 않는다).
            곳 수 · 장수는 손으로 적지 않는다. HL_SHOP_TOTAL · HL_TOTAL 이 데이터에서 온다.
            가격은 이 페이지에 넣지 않는다 (머리 주석 참조). */}
        <section className="py-14 md:py-20 bg-white">
          <div className="max-w-4xl mx-auto px-4 md:px-6">
            <h2 className="text-xl md:text-3xl font-black text-gray-900 leading-snug tracking-tight">
              하이라이트 한 벌은 이렇게 만듭니다
            </h2>
            <p className="mt-4 text-sm md:text-base text-gray-600 leading-relaxed">
              커버 몇 장을 그리는 일이 아닙니다.
              무엇을 묻는지 먼저 세고, 칸 이름을 정하고, 그다음에 그립니다.
              올린 뒤 프로필에서 실제로 어떻게 보이는지까지 확인하고 끝냅니다.
            </p>

            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              {HL_STEPS.map((st, i) => (
                <div
                  key={st.title}
                  className="rounded-2xl bg-white p-4 md:p-5 shadow-sm"
                  style={{ border: "1px solid var(--h-border)" }}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className="w-9 h-9 rounded-xl shadow-sm flex items-center justify-center shrink-0"
                      style={{ background: "var(--h-blue)" }}
                    >
                      <st.icon size={16} className="text-white" strokeWidth={2.5} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm md:text-base font-bold text-gray-900 leading-snug">
                        <span className="tabular-nums" style={{ color: "var(--h-blue)" }}>
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span className="ml-2">{st.title}</span>
                      </p>
                      <p className="mt-2 text-sm text-gray-600 leading-relaxed">{st.body}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-14 md:py-20" style={{ background: "var(--h-surface)" }}>
          <div className="max-w-4xl mx-auto px-4 md:px-6">
            <h2 className="text-xl md:text-3xl font-black text-gray-900 leading-snug tracking-tight">
              실제로 세팅한 곳입니다
            </h2>
            <p className="mt-4 text-sm md:text-base text-gray-600 leading-relaxed">
              프로필에 걸린 줄을 그대로 가져왔습니다. 업종마다 방문자가 묻는 것이 달라 칸 이름과 장면도 다릅니다. 지금까지 {HL_SHOP_TOTAL}곳에 {HL_TOTAL}장을 만들었습니다.
            </p>

            <div className="mt-8 space-y-4">
              {HL_WORKS.map((w) => {
                const shots = [...w.covers, ...w.stories];
                const shown = shots.slice(0, 6);
                const rest = shots.length - shown.length;
                return (
                  <div
                    key={w.slug}
                    id={`hl-${w.slug}`}
                    className="rounded-2xl bg-white p-4 md:p-6 shadow-sm"
                    style={{ border: "1px solid var(--h-border)" }}
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm md:text-base font-bold text-gray-900">{w.title}</p>
                      {/* 제목이 이미 업종이라 칩이 같은 말이면 안 그린다 (카페 · 카페 로 두 번 서던 자리) */}
                      {w.industry !== w.title && (
                        <span className="inline-flex items-center rounded-lg bg-gray-100 px-2 py-1 text-[11px] font-medium text-gray-700">
                          {w.industry}
                        </span>
                      )}
                      <span
                        className="inline-flex items-center rounded-lg bg-blue-50 px-2 py-1 text-[11px] font-bold tabular-nums"
                        style={{ color: "var(--h-blue)" }}
                      >
                        {shots.length}장
                      </span>
                    </div>

                    {w.band ? (
                      <>
                        <div
                          className="mt-4 overflow-hidden rounded-xl"
                          style={{ border: "1px solid var(--h-border)", maxWidth: w.band.w }}
                        >
                          <Image
                            src={`/highlight-ref/band/${w.band.file}`}
                            alt={`${w.industry} 프로필에 걸린 하이라이트 줄`}
                            width={w.band.w}
                            height={w.band.h}
                            sizes="(max-width: 640px) 92vw, 540px"
                            className="w-full h-auto"
                          />
                        </div>
                        {w.menu && w.menu.length > 0 && (
                          <div className="mt-3 flex flex-wrap items-center gap-1.5">
                            <span className="text-[11px] font-medium text-gray-500 mr-0.5">칸 이름</span>
                            {w.menu.map((m, k) => (
                              <span
                                key={`${w.slug}-m${k}`}
                                className="inline-flex items-center rounded-lg bg-gray-100 px-2 py-1 text-[11px] font-medium text-gray-700"
                              >
                                {m}
                              </span>
                            ))}
                          </div>
                        )}
                      </>
                    ) : (
                      <p className="mt-3 text-[13px] text-gray-500 leading-relaxed">
                        세팅한 커버와 칸 안 장면입니다.
                      </p>
                    )}

                    <div className="mt-4 flex flex-wrap gap-2">
                      {shown.map((sh) => (
                        <div
                          key={sh.file}
                          className={`relative h-24 sm:h-28 overflow-hidden rounded-lg ${
                            sh.kind === "cover" ? "aspect-square" : "aspect-[9/16]"
                          }`}
                          style={{ background: "var(--h-surface)" }}
                        >
                          <Image
                            src={`/highlight-ref/${sh.file}`}
                            alt={`${w.industry} 하이라이트 ${sh.kind === "cover" ? "커버" : "스토리"}`}
                            fill
                            sizes="120px"
                            className="object-cover"
                          />
                        </div>
                      ))}
                      {rest > 0 && (
                        <div
                          className="flex h-24 sm:h-28 w-16 items-center justify-center rounded-lg text-[12px] font-bold tabular-nums text-gray-500"
                          style={{ background: "var(--h-surface)" }}
                        >
                          +{rest}장
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 flex items-start gap-3 rounded-2xl bg-white p-4 md:p-6 shadow-sm" style={{ border: "1px solid var(--h-border)" }}>
              <div className="w-9 h-9 rounded-xl bg-gray-900 shadow-sm flex items-center justify-center shrink-0">
                <ShieldCheck size={16} className="text-white" strokeWidth={2.5} />
              </div>
              <div className="min-w-0">
                <p className="text-sm md:text-base font-bold text-gray-900">
                  업체명은 저희가 먼저 공개하지 않습니다
                </p>
                <p className="mt-2 text-sm text-gray-700 leading-relaxed">
                  화면에 상호가 보이던 자리는 전부 가려 두었습니다.
                  칸 이름이 상호였던 곳은 그 자리에 업종을 대신 적었습니다.
                  가려도 화면이 남지 않는 컷은 아예 빼고 올렸습니다.
                  맡겨 주신 곳의 상호는 동의를 받기 전에는 내보내지 않습니다.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 확산의 원칙 */}
        <section className="py-14 md:py-20 bg-white">
          <div className="max-w-4xl mx-auto px-4 md:px-6">
            <h2 className="text-xl md:text-3xl font-black text-gray-900 leading-snug tracking-tight">
              좋아요와 팔로워는 업체에 맞을 때만 씁니다
            </h2>
            <p className="mt-4 text-sm md:text-base text-gray-600 leading-relaxed">
              숫자를 무작정 늘리는 일은 하지 않습니다. 다만 업종과 계정 상황에 따라 숫자가 필요한 때가 있어서, 아래 세 가지를 지키며 필요한 곳에만 보조로 씁니다.
            </p>

            <div className="mt-8 space-y-3">
              {SPREAD_RULES.map((r, i) => (
                <div
                  key={r.title}
                  className="rounded-2xl border border-gray-200 bg-white p-4 md:p-6 shadow-sm"
                >
                  <div className="flex gap-3">
                    <span className="shrink-0 text-sm font-black text-blue-600 tabular-nums pt-0.5">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm md:text-base font-bold text-gray-900">{r.title}</p>
                      <p className="mt-2 text-sm text-gray-600 leading-relaxed">{r.body}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 무엇을 보고하는가. 사례 수치는 인스타 팀장에게 받아 이 아래에 붙인다 */}
        <section className="py-14 md:py-20" style={{ background: "var(--h-surface)" }}>
          <div className="max-w-4xl mx-auto px-4 md:px-6">
            <h2 className="text-xl md:text-3xl font-black text-gray-900 leading-snug tracking-tight">
              매달 무엇이 움직였는지 재서 드립니다
            </h2>
            <p className="mt-4 text-sm md:text-base text-gray-600 leading-relaxed">
              팔로워 수만으로는 손님이 늘었는지 알 수 없어서 맨 앞에 두지 않습니다. 대신 아래 넷을 보고, 재지 않은 숫자는 말씀드리지 않습니다.
            </p>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {REPORT_METRICS.map((m) => (
                <div
                  key={m.label}
                  className="rounded-2xl bg-white p-4 md:p-6 shadow-sm"
                  style={{ border: "1px solid var(--h-border)" }}
                >
                  <div className="w-9 h-9 rounded-xl bg-blue-600 shadow-sm flex items-center justify-center mb-3">
                    <m.icon size={16} className="text-white" strokeWidth={2.5} />
                  </div>
                  <p className="text-sm md:text-base font-bold text-gray-900">{m.label}</p>
                  <p className="mt-1.5 text-xs md:text-[13px] text-gray-500 leading-relaxed">{m.note}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 안 하는 일 */}
        <section className="py-14 md:py-20 bg-white">
          <div className="max-w-4xl mx-auto px-4 md:px-6">
            <h2 className="text-xl md:text-3xl font-black text-gray-900 leading-snug tracking-tight">
              안 하는 일을 먼저 말씀드립니다
            </h2>
            <p className="mt-4 text-sm md:text-base text-gray-600 leading-relaxed">
              할 수 있는 것보다 안 하는 것을 먼저 말하는 편이 나중에 서로 덜 곤란합니다.
            </p>

            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4">
              {NOT_DOING.map((n) => (
                <div
                  key={n.title}
                  className="rounded-2xl border border-gray-200 bg-gray-50 p-4 md:p-6"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-xl bg-gray-900 shadow-sm flex items-center justify-center shrink-0">
                      <Ban size={16} className="text-white" strokeWidth={2.5} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm md:text-base font-bold text-gray-900">{n.title}</p>
                      <p className="mt-2 text-sm text-gray-600 leading-relaxed">{n.body}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 진행 순서 */}
        <section className="py-14 md:py-20" style={{ background: "var(--h-surface)" }}>
          <div className="max-w-4xl mx-auto px-4 md:px-6">
            <h2 className="text-xl md:text-3xl font-black text-gray-900 leading-snug tracking-tight">
              진행은 이 순서로 갑니다
            </h2>

            <div className="mt-8 space-y-3">
              {STEPS.map((s) => (
                <div
                  key={s.no}
                  className="rounded-2xl bg-white p-4 md:p-6 shadow-sm"
                  style={{ border: "1px solid var(--h-border)" }}
                >
                  <div className="flex gap-4">
                    <span className="shrink-0 text-lg md:text-xl font-black text-blue-600 tabular-nums">
                      {s.no}
                    </span>
                    <div className="min-w-0">
                      <p className="text-base md:text-lg font-bold text-gray-900">{s.name}</p>
                      <p className="mt-2 text-sm text-gray-600 leading-relaxed">{s.text}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <FaqAccordion
          items={FAQS}
          title="인스타그램 운영에서 자주 받는 질문"
          subtitle="상담 때 가장 많이 나오는 것들을 그대로 적었습니다."
          showMoreHref="/faq"
        />

        {/* CTA */}
        <section className="bg-[var(--w-blue-99)] py-14 md:py-20">
          <div className="max-w-4xl mx-auto px-4 md:px-6 text-center">
            <h2 className="text-xl md:text-3xl font-black text-gray-900 leading-snug tracking-tight">
              지금 계정이 어디가 막혀 있는지부터 재 드립니다
            </h2>
            <p className="mt-4 text-sm md:text-base text-gray-700 leading-relaxed">
              계정 아이디만 알려 주시면 로그인 없이 되는 범위까지 먼저 재 봅니다.
              진단서를 보고 진행 여부를 정하시면 됩니다.
              상담하는 사람이 그대로 끝까지 맡습니다.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                href={CTA_HREF}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-blue-700"
              >
                계정 진단 받기
                <ArrowRight size={16} strokeWidth={2.5} />
              </Link>
              <a
                href={`tel:${SITE.phone}`}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-white border border-gray-200 px-5 py-3 text-sm font-bold text-gray-900 transition-colors hover:bg-gray-100"
              >
                <Phone size={16} strokeWidth={2.5} />
                전화로 묻기
              </a>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
