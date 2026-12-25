import { usePathname } from "next/navigation";
import CafeNoticePopup from "./CafeNoticePopup";
import CafeOffersCard from "./CafeOffersCard";
import SearchCarePopup from "./SearchCarePopup";
import InfluencerPopup from "./InfluencerPopup";
import { noticeShowsOn } from "../lib/cafe-notice";

export default function ServiceNotices({allowOffers}: {allowOffers:boolean}) {
  // 카페 배포 페이지는 안내 카드 한 장만 띄운다. 운영 공지 창은 카드나 페이지 버튼을 눌렀을 때 열린다
  if (noticeShowsOn(usePathname() || "")) return <><CafeNoticePopup />{allowOffers && <CafeOffersCard />}</>;
  return <>
      {/* 블로그 마케팅에서 뜨는 통합검색 월 관리 안내. 경로는 app/lib/search-care-offer.ts */}
      {allowOffers && <SearchCarePopup />}
      {/* 인플루언서 배포 안내. 이 안내가 먼저 뜬다 (app/lib/influencer-distribution.ts) */}
      {allowOffers && <InfluencerPopup />}
  </>;
}
