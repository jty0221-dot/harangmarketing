import { BLOG_UNIT_WITH_COPY, BLOG_UNIT_WITHOUT_COPY, CAFE_COPY_FEE, CAFE_TIER_MIN, CAFE_TIERS, won } from "./cafe-distribution";
import { googleProfilePlans, profileWon } from "./google-profile-prices";

/** 공개 단가표. /services 와 /guides 가 같이 읽는다. 숫자를 바꾸는 것은 대표 결재다 (C-35). */
export const UNIT_PRICES: { item: string; unit: string; price: string; note?: string; link?: { href: string; label: string } }[] = [
  { item: "플레이스 SEO 최적화", unit: "1회 세팅", price: "10~15만원", note: "업종마다 다릅니다. 음식점 · 카페는 메뉴를 전부 넣고 메뉴마다 설명을 써야 해 작업이 더 많습니다." },
  { item: "대표키워드 정보 정비·계측", unit: "키워드 1개 · 월", price: "키워드 확인 후 안내" },
  { item: "블로그 관리대행", unit: "1편", price: "평균 3~5만원", note: "업종마다 다릅니다. 병원 · 법률처럼 단가가 높은 키워드는 확인할 것이 많아 따로 안내합니다." },
  { item: "블로그 원고·게시 대행", unit: "1건", price: won(BLOG_UNIT_WITH_COPY), note: `원고 작성 포함 10건 패키지 기준. 원고를 직접 주시면 ${won(BLOG_UNIT_WITHOUT_COPY)}.` },
  { item: "카페 단건 배포 (등급별)", unit: "1건", price: `${won(CAFE_TIER_MIN)}~`, note: `카페 등급별 ${CAFE_TIERS.map((t) => t.price.toLocaleString("ko-KR")).join(" · ")}원. 원고 작성까지 맡기시면 건당 ${won(CAFE_COPY_FEE)} 추가.` },
  // 단가표 행을 고치면 llms.txt 단가표도 같이 맞춘다
  { item: "체험단", unit: "1회 (5~30명)", price: "상담 시 안내", note: "업종과 인원에 따라 달라집니다. 병·의원은 체험단을 권하지 않습니다." },
  { item: "파워컨텐츠 원고 설계·검수 대응", unit: "1편", price: "5만원" },
  { item: "홈페이지형 블로그 디자인 (위젯 5개)", unit: "1회", price: "10만원", note: "모바일 커버 포함" },
  { item: "홈페이지형 블로그 디자인 (위젯 6개 이상)", unit: "1회", price: "15만원", note: "위젯이 많고 세팅 범위가 넓은 구성 · 모바일 커버 포함" },
  { item: "홈페이지 제작", unit: "건별", price: "1,000,000원부터", note: "부가세 별도", link: { href: "/services/homepage", label: "업종별 시안 보기" } },
  ...googleProfilePlans.map(({name,unit,fee}) => ({item:"구글 비즈니스 프로필 "+name, unit, price:profileWon(fee)})),
  { item: "네이버 광고 세팅·운영대행", unit: "월", price: "15만원" },
  { item: "키워드 설계 · 리뷰 동선 · 순위 모니터링", unit: "월", price: "계약 시 포함" },
];
