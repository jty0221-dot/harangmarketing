export const googleProfilePlans = [
  { name: "기본 등록", fee: 110000, unit: "1회", detail: "신규 프로필 등록을 돕고 업종, 주소, 전화번호, 영업시간을 설정합니다. 사장님이 직접 인증할 때 필요한 자료도 안내합니다." },
  { name: "최적화", fee: 220000, unit: "1회", detail: "업체 소개와 서비스 설명을 다듬고 사진과 홈페이지 링크를 정리합니다. 구글 지도에서 위치와 지점별 연결 화면을 확인합니다." },
  { name: "월 관리", fee: 110000, unit: "월", detail: "소식과 사진을 업데이트하고 리뷰 답글을 준비합니다. 영업정보 변경 사항을 반영하고 확인 가능한 실적을 매월 공유합니다." },
] as const;

export const profileWon = (fee: number) => fee.toLocaleString("ko-KR") + "원";
export const profileFeeSummary = googleProfilePlans.map(({name, fee}) =>
  name + " " + profileWon(fee)
).join(" · ") + " (부가세 별도)";
