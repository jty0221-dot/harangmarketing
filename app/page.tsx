import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import styles from './home.module.css';
import ServiceFinder from "./components/ServiceFinder";
import Header from "./components/Header";
import ClientLogosSection from './components/ClientLogosSection';
import Footer from "./components/Footer";
import HeroSection from "./components/HeroSection";
import YouTubeSectionNew from "./components/YouTubeSection";
import { SNS_STORE_ENABLED } from "./lib/feature-flags";
import JsonLd from "./components/JsonLd";
import FaqAccordion from "./components/FaqAccordion";
import GlossarySection from "./components/GlossarySection";
import {
  SITE, CORE_FAQ, ANSWER_SENTENCES, PAGE_UPDATED,
  faqLd, webPageLd, breadcrumbLd, definitionsLd,
} from "./lib/seo";
import PlaceRankCasesSection from "./components/PlaceRankCases";
import RankSetsGallery from "./components/RankSetsGallery";
import {
  byVolume, heroRankCases, heroLabel, heroStore, heroLink, fromText,
} from "./lib/place-rank-cases";

/* ─── AEO/GEO 구조화 데이터 (홈) ───────────────────
   FAQPage·DefinedTermSet 는 아래 화면에 실제로 렌더링되는
   FaqAccordion / GlossarySection 과 1:1로 대응한다.
   둘 중 하나를 지우면 나머지도 반드시 함께 지울 것. */
const HOME_LD = [
  webPageLd({
    path: "/",
    name: "하랑마케팅 | 소상공인 마케팅 대행사",
    description: ANSWER_SENTENCES.whoWeAre,
    dateModified: PAGE_UPDATED["/"],
  }),
  breadcrumbLd([{ name: "홈", path: "/" }]),
  faqLd(CORE_FAQ, `${SITE.base}/`),
  definitionsLd("/"),

];

const industries = [
  ['카페·베이커리', '시그니처 메뉴와 좌석 사진이 충분한가요?'],
  ['음식점·식당', '점심 메뉴와 주문 마감 시간을 바로 찾을 수 있나요?'],
  ['청소·시설관리', '작업 전후 사진과 견적에 포함되는 범위가 보이나요?'],
  ['미용·네일·뷰티', '원하는 시술 사진에서 가격과 예약까지 이어지나요?'],
  ['의원·한의원·피부과', '진료 시간과 접수 마감 시간을 구분해 두셨나요?'],
  ['학원·교육', '대상 학년과 수업 시간표를 쉽게 찾을 수 있나요?'],
  ['온라인 쇼핑몰', '상품을 고르기 전에 배송일과 교환 조건을 알 수 있나요?'],
  ['기타 업종', '손님이 전화로 가장 자주 묻는 내용이 첫 화면에 있나요?'],
];

// 올리기 어려운 검색어를 앞에 둔다 (2026-12-23 대표 지시 '어렵게 띄는것들 맛집, 치과, 피부과, 카페 이런것들 전부 앞쪽으로 땡겨줘').
// 같은 묶음 안에서는 byVolume 의 검색량 순서를 그대로 지킨다. RankSetsGallery 의 FRONT 와 같은 순서다
const RANK_FRONT = ['맛집', '치과', '피부과', '카페'];
const frontOrder = (type: string) => {
  const i = RANK_FRONT.findIndex(word => type.includes(word));
  return i < 0 ? RANK_FRONT.length : i;
};

export default function HomePage() {
  // 첫 화면에 돌릴 순위 기록. 고르는 기준은 lib 에 있고 여기서는 화면에 쓸 값만 그대로 옮긴다
  const rankCases = heroRankCases().map(c => {
    const k = c.keywords[0];
    return {
      id: c.code,
      link: heroLink(c),
      industry: heroLabel(c),
      store: heroStore(c),
      keyword: k.detail,
      start: fromText(k),
      from: k.from,
      to: k.to,
    };
  });
  return (
    <>
      <JsonLd data={HOME_LD} />
      <Header />
      <main className={styles.home}>
        <HeroSection rankCases={rankCases} />
        <section className={styles.workStrip} aria-label="분야별 작업물">
          {[
            ['/services/photo/food/63','/photo-partner/restaurant/63/01.jpg','조리 현장 촬영','숯불에 불꽃이 튀는 순간'],
            ['/services/photo/stay/83','/photo-partner/stay/83/04.jpg','숙소 야경 촬영','저녁 불빛이 깃든 한옥 마당'],
            ['/services/photo/food/chungmuro-2cheungjip','/photo-partner/restaurant/chungmuro-2cheungjip/menu-03.jpg','상차림 촬영','한 상에 담은 고기와 곁들임'],
          ].map(([href,src,label,text])=><Link href={href} key={src}>
            <div><Image src={src} alt={text} fill sizes="(max-width:650px) 74vw, (max-width:1340px) 30vw, 384px" /></div>
            <small>{label}</small><strong>{text}<ArrowUpRight size={18}/></strong>
          </Link>)}
        </section>
        <section className={styles.catalog} aria-labelledby="services-title">
          <div className={styles.wrap}>
            <div className={styles.heading}>
              <h2 id="services-title">지금 필요한 일부터 골라보세요</h2>
              <Link href="/services#pricing">서비스별 비용 <ArrowUpRight size={18} /></Link>
            </div>
            <ServiceFinder />
            <div className={styles.links}>
              <Link href="/services">전체 서비스 안내</Link>
              <Link href="/services/photo/price">촬영 견적 보기</Link>
              <Link href="/portfolio">포트폴리오</Link>
              {/* 정적 페이지라 Link 가 아니라 a 로 연다 */}
              <a href="/bucheon-map">부천 3D 업체 지도</a>
              {SNS_STORE_ENABLED && <><Link href="/sns">SNS 스토어</Link><Link href="/sns/track">주문 조회</Link></>}
            </div>
          </div>
        </section>
        <PlaceRankCasesSection
          cases={[...byVolume()].sort((a, b) => frontOrder(a.keywordType) - frontOrder(b.keywordType))}
          eyebrow="네이버 플레이스"
          title="검색 순위가 어떻게 달라졌을까요?"
          description="같은 검색어로 측정한 순위를 비교해 보세요. 매장 이름과 지역은 공개하지 않습니다."
          cta={{ href: '/cases/place-rank', label: '순위 기록 전체 보기' }}
          compact
          fold={12}
          media={<RankSetsGallery />}
        />
        <ClientLogosSection />
        <section className={styles.story} aria-labelledby="belief-heading">
          <div>
            <p className={styles.label}>하랑의 상담 방식</p>
            <h2 id="belief-heading">광고를 더 해야 할까요?</h2>
          </div>
          <div>
            <p>광고비는 계속 나가는데 점심마다 빈자리가 보이면 더 써야 할지, 멈춰야 할지 막막합니다. 이럴 때는 먼저 대표님과 평일 점심 손님을 늘리는 일에 집중할지 정합니다.</p>
            <p>첫 달에는 평일 점심 문의와 예약 건수를 기록하고, 근처 직장인이 휴대폰으로 매장을 찾는 과정을 살펴봅니다. 저녁 술상만 보인다면 점심 메뉴와 가격이 먼저 보이게 바꿉니다.</p>
            <p>이후 같은 요일과 시간대의 기록을 비교합니다. 문의는 늘었는데 예약이 그대로라면 손님이 자주 물어본 내용부터 살펴보고 예약 안내를 고칩니다.</p>
            <Link href="/blog">하랑의 마케팅 글 읽기 <ArrowRight size={18} /></Link>
            <p className={styles.byline}>하랑마케팅 대표가 직접 상담하고 관리합니다.</p>
          </div>
        </section>
        <YouTubeSectionNew />
        <GlossarySection />
        <FaqAccordion
          items={CORE_FAQ}
          groups={[
            { label: '비용 · 계약', items: [1, 4, 7, 19, 20].map(index => CORE_FAQ[index]) },
            { label: '상담 · 진행 · 개업 준비', items: [0, 8, 14, 15, 18].map(index => CORE_FAQ[index]) },
            { label: '검색 노출 · 성과', items: [2, 3, 5, 6, 16, 21].map(index => CORE_FAQ[index]) },
            { label: '채널별 마케팅', items: [9, 10, 11, 12, 13, 17].map(index => CORE_FAQ[index]) },
            { label: '병원 · 치과 마케팅', items: [22, 23, 24, 25].map(index => CORE_FAQ[index]) },
          ]}
          title="대표님들이 가장 많이 묻는 질문"
          subtitle="궁금한 주제를 선택해 질문을 확인하세요."
          showMoreHref="/faq"
        />

        <section className={styles.consult} aria-labelledby="consult-title">
          <div className={styles.wrap}>
            <h2 id="consult-title">어떤 가게를 운영하세요?</h2>
            <p>아래 질문을 읽고 우리 매장에 해당하는 항목을 눌러 상담을 신청하세요.</p>
            <div className={styles.industries}>
              {industries.map(([name, question]) => <Link key={name} href={`/contact?industry=${encodeURIComponent(name)}`}><span>{name}<small>{question}</small></span><ArrowUpRight size={18} /></Link>)}
            </div>
            <div className={styles.links}>
              <Link href="/contact">일반 상담 신청</Link>
              <a href={`${SITE.kakao}/chat`} target="_blank" rel="noopener noreferrer">카카오톡 상담</a>
              <a href={`tel:${SITE.phone}`}>{SITE.phone}</a>
              <Link href="/location">오시는 길</Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
