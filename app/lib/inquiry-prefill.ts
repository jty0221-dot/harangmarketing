import {clinicAd} from './clinic-ad';
const SERVICES: Record<string, string> = {
  "google-business-profile": "구글 비즈니스 프로필 대행",
  place: "플레이스 마케팅",
  review: "체험단 모집",
  "review-marketing": "리뷰 마케팅",
  instagram: "인스타그램 마케팅",
  "detail-page": "상세페이지 제작",
  "cafe-distribution": "카페 배포",
  "influencer-distribution": "인플루언서 배포",
  homepage: "홈페이지 제작",
  photo: "사진촬영",
  blog: "블로그 마케팅",
  powercontents: "파워컨텐츠 원고",
  "naver-ads": "네이버 광고 운영대행",
  kakaomap: "카카오맵 매장관리",
  "blog-design": "홈페이지형 블로그",
};

export function inquiryPrefill(query: URLSearchParams) {
  const text = (key: string) => (query.get(key) || "").replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, 120);
  const ad = clinicAd(query.get("clinicAd") || "");
  const industry = ad?.industry || text("industry");
  const service = ad?.service || text("service");
  const region = text("region");
  const plan = text("plan");
  const rawCount = Number(query.get("checklist") || 0);
  const count = Number.isFinite(rawCount) ? Math.min(99, Math.max(0, Math.floor(rawCount))) : 0;
  const known: [string, RegExp][] = [
    ["medical", /의원|병원|치과|한의원|피부과|성형외과/],
    ["cafe", /카페|베이커리/], ["food", /음식점|식당/],
    ["clean", /청소|시설관리/], ["beauty", /미용|네일|뷰티/],
    ["edu", /학원|교육/], ["shop", /쇼핑몰|스토어|온라인/],
  ];
  const industryId = industry ? (known.find(([, pattern]) => pattern.test(industry))?.[0] || "other") : "";
  const message = [
    industry && `관심 업종·분야: ${industry}`,
    service && `관심 서비스: ${SERVICES[service] || service}`,
    plan && `선택한 상품: ${plan}`,
    region && `지역: ${region}`,
    count > 0 && `홈페이지 자가진단에서 ${count}가지 문제를 확인했습니다.`,
  ].filter(Boolean).join("\n");
  return { count, industryId, message, ...(ad ? {quickClinic:ad.industry} : {}) };
}
