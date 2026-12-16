import Header from "../../components/Header";
import Footer from "../../components/Footer";
import { SITE, ORG_ID } from "../../lib/seo";
import MapCover from "./MapCover";
import s from "./profile.module.css";

const title = "구글 마케팅 · 비즈니스 프로필 대행과 홈페이지 SEO 최적화";
const description = "구글 비즈니스 프로필 대행과 홈페이지 관리를 함께 상담하세요. 구글 지도 등록부터 지점별 정보 수정, 구글 SEO 최적화와 AI 검색을 위한 GEO까지 점검합니다.";
const url = SITE.base + "/services/google-business-profile";
export const metadata = {title, description, alternates:{canonical:url}, openGraph:{title,description,url}};
const plans = [
  ["신규 등록","처음 문을 열어요","같은 장소에 이미 등록된 프로필이 있는지 살핍니다. 매장과 출장 업체에 맞춰 주소 공개 여부와 서비스 지역을 정하고 인증에 필요한 자료를 안내합니다."],
  ["정보 수정","주소나 시간이 달라요","실제 영업 정보와 지도 표시를 대조합니다. 위치 핀, 휴일 영업시간, 전화번호와 지점별 홈페이지 링크를 바로잡고 공개 화면에서 다시 확인합니다."],
  ["정기 관리","지점마다 관리가 필요해요","새 사진과 서비스 설명을 정리하고 소식과 리뷰 답글 초안을 준비합니다. 승인받은 범위에서 반영하고, 지점별 변경 내역과 확인 가능한 실적을 공유합니다."],
];
const faq = [
  ["구글에 등록하는 데 비용이 드나요?","구글 비즈니스 프로필 등록과 사용은 무료입니다. 하랑은 독립 대행사로, 지점 수와 작업 범위에 따른 대행료를 계약 전에 안내합니다."],
  ["비밀번호를 알려드려야 하나요?","소유권은 사장님이 유지하고 하랑은 관리자 초대로 참여합니다. 비밀번호나 인증 코드를 보내지 마세요. 계약이 끝나면 관리자 권한을 정리합니다."],
  ["동영상 인증까지 맡길 수 있나요?","구글이 동영상 인증을 요청하면 현장 담당자가 실제 운영 장소와 장비, 관리 권한을 보여줄 수 있도록 촬영 순서를 안내합니다. 촬영과 제출은 현장 담당자가 직접 진행합니다."],
  ["등록하면 바로 지도 상단에 나오나요?","구글이 인증과 변경 사항을 검토합니다. 승인 시점과 검색 순위는 보장할 수 없습니다. 반영 후에는 실제 검색 화면과 제공되는 전화 버튼 클릭, 길찾기 요청 등으로 변화를 확인합니다."],
];
export default function Profile(){
  return <><Header/><main className={s.page}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({"@context":"https://schema.org","@type":"Service",name:title,url,description,provider:{"@id":ORG_ID}})}}/>
    <section className={s.hero}>
      <div><strong>구글 마케팅 · 비즈니스 프로필 대행</strong>
      <h1>구글 검색부터<br/>매장 예약까지</h1>
      <p>구글 지도에는 영업 중인데 홈페이지엔 휴무라고 뜨면 손님은 어디로 갈까요? 두 곳의 정보를 맞추고 검색부터 전화와 예약까지 직접 확인합니다.</p>
      <a href="#scope">우리 매장에 필요한 작업 찾기 ↓</a></div>
      <MapCover/>
    </section>
    <section className={s.scope} id="scope">
      <h2>어떤 도움이 필요하세요?</h2>
      <div>{plans.map(([label,heading,body])=><article key={label}><strong>{label}</strong><h3>{heading}</h3><p>{body}</p>
      <a href={"/contact?service=google-business-profile&plan="+encodeURIComponent(label)}>{label} 상담하기 →</a></article>)}</div>
      <p>구글 프로필은 무료입니다. 대행 비용은 매장 수와 선택한 작업에 따라 별도로 안내합니다.</p>
    </section>
    <section className={s.guide} id="google-seo">
      <strong>구글 마케팅과 홈페이지 관리</strong>
      <h2>지도에서 찾고, 홈페이지에서 결정합니다.</h2>
      <div><h3>구글 지도와 지역 검색</h3><p>‘근처 일요일 영업’으로 찾는 손님에게는 이번 주 일요일에 문을 여는지가 중요합니다. 구글 비즈니스 프로필의 업종과 특별 영업시간을 확인하고 검색한 지점의 안내 페이지로 연결합니다.</p></div>
      <div><h3>홈페이지 구글 SEO 최적화</h3><p>지점별 페이지 제목과 본문에 지역, 제공 서비스, 찾아오는 방법을 명확히 적습니다. 검색엔진이 페이지를 읽을 수 있는지 확인하고, 화면의 주소와 영업시간이 구조화 데이터와 일치하는지도 살핍니다.</p></div>
      <div><h3>AI 검색을 위한 GEO</h3><p>‘주차가 가능한가요?’, ‘첫 방문은 어떻게 예약하나요?’처럼 실제 문의에 근거한 답을 홈페이지에 남깁니다. 지도와 홈페이지에서 같은 사실을 확인할 수 있어야 고객과 AI 검색 서비스가 지점을 혼동할 여지가 줄어듭니다.</p></div>
      <p>홈페이지 수정과 검색 관리는 별도 협의합니다. 프로필 등록만으로 구글 순위나 AI 답변 인용이 보장되지는 않습니다.</p>
      <a href="/contact?service=google-business-profile&plan=홈페이지%20관리·구글%20SEO·GEO">지도와 홈페이지 함께 점검하기 →</a>
    </section>
    <section className={s.record}><strong>출장 서비스 업체 관리 사례</strong><h2>세 지점의 영업시간과 링크를<br/>한 곳씩 대조했습니다.</h2>
      <dl>{[["3곳","관리 상태 점검"],["2곳","신규 프로필 생성"],["각 7건","신규 지점별 서비스 설명 저장"]].map(([n,t])=><div key={n}><dt>{t}</dt><dd>{n}</dd></div>)}</dl>
      <p>신규 두 곳의 소개와 영업시간, 연결 링크를 저장한 뒤 다시 열어 확인했습니다. 점검 당시 세 지점 모두 동영상 인증이 남아 있어 지도 공개 여부는 확인 전이었습니다.</p>
    </section>
    <section className={s.faq}><h2>맡기기 전에 자주 묻는 질문</h2>
      {faq.map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}
      <a href="https://support.google.com/business/answer/7353941?hl=ko">구글의 대행사 관리 정책 보기 ↗</a>
    </section>
    <section className={s.end}><h2>매장명과 지역을 알려주세요.</h2><p>구글 지도 링크가 있으면 함께 남겨주세요. 지금 고객에게 어떻게 보이는지부터 살펴보겠습니다.</p>
      <a href="/contact?service=google-business-profile">구글 지도 관리 문의하기 →</a>
    </section>
  </main><Footer/></>
}
