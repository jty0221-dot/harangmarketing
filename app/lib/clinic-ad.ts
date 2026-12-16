const messages: Record<string, [string,string,string]> = {
  clinic_blog_261217: ["병원 블로그,","이번 주엔 무슨 글을 쓸까요?","접수실에 자주 걸려오는 전화부터 살펴봅니다. 첫 방문 안내와 예약 질문을 글감으로 정리하고 원고 작성부터 발행까지 맡습니다."],
  derma_blog_261217: ["피부과 블로그,","상담실에 글감이 있습니다","방문 전 준비와 예약 절차처럼 상담실에서 반복하는 설명을 읽기 쉬운 글로 정리합니다."],
  plastic_blog_261217: ["성형외과 원고,","누가 확인하고 올리나요?","의료진이 직접 확인할 문장과 발행 일정을 먼저 정합니다. 현재 원고 한 편부터 함께 살펴보세요."],
  dental_blog_261217: ["치과 블로그,","동네 이름만 바꾸고 있나요?","첫 방문 전에 동네에서 자주 찾는 질문을 정리해 글마다 다른 주제를 잡습니다."],
  clinic_place_261217: ["우리 병원은","어떤 검색어로 보일까요?","병원 이름과 지역을 알려주세요. 지역명과 진료과를 조합해 현재 순위와 지도 정보를 확인합니다."],
  derma_place_261217: ["같은 피부과도","동네마다 순위가 다릅니다","같은 진료과도 검색하는 지역명에 따라 결과가 달라집니다. 동네별 순위와 빠진 정보를 확인하세요."],
  plastic_place_261217: ["성형외과 이전 후,","지도도 바꾸셨나요?","이전한 주소와 지도 핀, 건물 입구부터 주차장 안내까지 처음 오는 분의 입장에서 확인합니다."],
  dental_place_261217: ["치과 플레이스,","한 번 잰 순위로 충분할까요?","같은 시간에 지역 검색어별 순위를 기록합니다. 지난주와 비교해 어느 검색어에서 달라졌는지 짚어드립니다."],
  clinic_integrated_261217: ["병원 마케팅,","어디부터 맡길까요?","블로그와 지도, 홈페이지를 함께 보고 병원 안에서 처리할 일과 대행이 필요한 일을 나눕니다."],
  derma_integrated_261217: ["피부과 마케팅,","읽고 나서 예약까지 갈까요?","글을 읽고 지도로 넘어가 예약하는 과정에서 찾기 어려운 버튼과 끊긴 링크를 짚어드립니다."],
  plastic_integrated_261217: ["성형외과 마케팅,","대행사를 바꾸기 전에","블로그와 홈페이지의 의료진 소개, 상담 방법이 서로 일치하는지 확인하고 고칠 순서를 정합니다."],
  dental_integrated_261217: ["치과 마케팅,","광고비를 더 쓰기 전에","지역 검색에서 전화 문의까지 직접 따라가 보고 광고비를 늘리기 전에 손볼 곳을 찾습니다."],
};
const departments:Record<string,string> = {clinic:'병원·의원',derma:'피부과',plastic:'성형외과',dental:'치과'};
const services:Record<string,[string,string,string]> = {
  blog:['/services/blog-marketing','블로그 운영 대행','원고 상담하기'],
  place:['/services/place','네이버 플레이스 관리','순위 점검 요청'],
  integrated:['/services/clinic','통합 마케팅','채널 진단 요청'],
};

export function clinicAd(tag:string) {
  if (!Object.prototype.hasOwnProperty.call(messages,tag)) return null;
  const [dept,key] = tag.split('_');
  const [route,service,action] = services[key];
  const [a,b,lead] = messages[tag];
  return {industry:departments[dept], service, action, route, a, b, lead, campaign:'clinic_'+key};
}
