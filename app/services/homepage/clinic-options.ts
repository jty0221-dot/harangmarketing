const root = "/services/homepage/clinic";
export const clinicOptions = [
  {path: root, label: "병원·의원", focus: "진료과별 의료진과 요일별 진료시간"},
  {path: root + "/derma", label: "피부과", focus: "진료 분야별 안내와 상담 예약"},
  {path: root + "/plastic", label: "성형외과", focus: "의료진 소개와 상담 전 자주 묻는 질문"},
  {path: root + "/dental", label: "치과", focus: "초진 안내와 진료별 예약 절차"},
];

export function clinicQuote(path: string, plan: string) {
  const item = clinicOptions.find(option => option.path === path);
  if (!item) return null;
  const industry = item.path === root ? "병의원" : item.label;
  return "/contact?" + new URLSearchParams({ industry, service: "homepage", plan });
}
