import CafeNoticePopup from "./CafeNoticePopup";
import SearchCarePopup from "./SearchCarePopup";
import InfluencerPopup from "./InfluencerPopup";

export default function ServiceNotices({allowOffers}: {allowOffers:boolean}) {
  return <>
      <CafeNoticePopup />
      {/* 블로그 마케팅 · 카페 배포에서만 뜨는 통합검색 월 관리 안내. 경로는 app/lib/search-care-offer.ts */}
      {allowOffers && <SearchCarePopup />}
      {/* 인플루언서 배포 안내. 위 두 장이 떠 있으면 기다렸다가 닫힌 자리에 뜬다 (app/lib/influencer-distribution.ts) */}
      {allowOffers && <InfluencerPopup />}
  </>;
}
