// No internal UTMs: preserve the visitor's original paid or organic source.
export const diagnosisRoutes = [
  {"path":"/","key":"home","title":"메인","copy":"먼저 할 일을 함께 정해 보세요","hook":"어디부터 손볼지 막막하다면"},
  {"path":"/services","key":"services","title":"전체 서비스","copy":"필요한 업무만 골라 맡기세요","hook":"여러 서비스를 비교하고 있다면"},
  {"path":"/services/place","key":"place","title":"네이버 플레이스","copy":"검색에서 전화까지, 막히는 곳을 살펴보세요","hook":"지도는 보는데 예약이 적다면"},
  {"path":"/services/blog-marketing","key":"blog-marketing","title":"블로그 운영","copy":"원고와 게시 중 맡길 일을 정해 보세요","hook":"영업이 끝나면 글 쓸 시간이 없다면"},
  {"path":"/services/cafe-distribution","key":"cafe-distribution","title":"카페 게시","copy":"게시 주소와 진행 내역을 확인할 방법을 정해 보세요","hook":"어떤 글이 어디에 올라갈지 궁금하다면"},
  {"path":"/services/review-marketing","key":"review-marketing","title":"리뷰 관리","copy":"답글 작성과 확인 주기를 함께 정해 보세요","hook":"답하지 못한 리뷰가 쌓인다면"},
  {"path":"/services/review","key":"review","title":"체험단","copy":"모집부터 방문 확인까지 필요한 단계만 골라보세요","hook":"처음 체험단을 운영한다면"},
  {"path":"/services/instagram","key":"instagram","title":"인스타그램","copy":"사진 선택과 게시 일정을 나눠 맡겨보세요","hook":"올릴 사진은 있는데 계정이 조용하다면"},
  {"path":"/services/photo","key":"photo","title":"매장 사진 촬영","copy":"촬영할 장면과 필요한 수량부터 정해 보세요","hook":"사진만 새로 찍고 싶다면"},
  {"path":"/services/homepage","key":"homepage","title":"홈페이지 제작","copy":"방문자가 상담을 신청하는 과정을 점검해 보세요","hook":"홈페이지에 방문은 해도 문의가 없다면"},
  {"path":"/services/detail-page","key":"detail-page","title":"상세페이지","copy":"촬영부터 디자인까지 필요한 범위를 정해 보세요","hook":"상품 기획을 실행할 팀이 필요하다면"},
  {"path":"/services/powercontents","key":"powercontents","title":"파워컨텐츠","copy":"검색어와 원고 방향부터 함께 정해 보세요","hook":"검색광고에 쓸 글을 처음 준비한다면"},
  {"path":"/services/naver-ads","key":"naver-ads","title":"네이버 광고","copy":"광고 클릭 뒤 문의로 이어지는 경로를 확인해 보세요","hook":"광고비만큼 문의가 오는지 궁금하다면"},
  {"path":"/services/google-business-profile","key":"google-business-profile","title":"구글 비즈니스 프로필","copy":"지도에 표시할 영업 정보부터 준비하세요","hook":"구글 지도에 가게를 처음 올린다면"},
  {"path":"/services/kakaomap","key":"kakaomap","title":"카카오맵","copy":"영업시간과 위치, 방문 안내를 점검하세요","hook":"카카오맵에 가게를 등록할 때"},
  {"path":"/services/blog-design","key":"blog-design","title":"홈페이지형 블로그","copy":"첫 화면과 상담 버튼을 함께 설계해 보세요","hook":"블로그를 가게의 첫 홈페이지로 쓴다면"},
  {"path":"/studio","key":"studio","title":"하랑 스튜디오","copy":"사진 정리와 게시 업무를 나눠 보세요","hook":"사진을 고르다 하루가 다 간다면"},
  {"path":"/kakao-sender","key":"kakao-sender","title":"카톡 예약 발송","copy":"반복되는 안내 업무를 정리해 보세요","hook":"정기 안내를 매번 직접 챙긴다면"},
];

export function diagnosisHref(path: string | null) {
  const source = diagnosisRoutes.find(r => r.path === path);
  return source ? "/free-check?via=" + source.key + "#needs" : "/free-check";
}
