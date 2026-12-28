import { SITE } from './seo';

/**
 * 서비스 쪽 영상 목록. 화면(ServiceFilm)과 검색용 정보(VideoObject · 사이트맵)가 같이 읽는다.
 * page 는 그 영상을 대표하는 주소 하나다. 같은 영상이 다른 쪽에도 나오지만 검색용 정보는 이 주소에만 둔다.
 */
export const FILMS = {
  review: {
    page: '/services/review-marketing',
    title: '매장 리뷰 안내 문구와 답글 예시',
    label: '다녀간 손님에게 리뷰를 부탁하는 매장 안내 문구와 상황별 사장님 답글 예시, 답글 기준이 이어지는 영상',
    note: '실제 매장에 쓰려고 만든 안내 문구와 답글 예시를 옮긴 화면입니다. 업체명은 가렸습니다.',
  },
  campaign: {
    page: '/services/review',
    title: '체험단 한 회차 진행 기록',
    label: '106명의 신청자 가운데 10명을 고르고, 일정과 협찬 표시를 안내한 뒤 올라온 글 주소를 모으는 체험단 진행 영상',
    note: '실제 체험단 진행 기록과 참여자 안내문을 옮긴 화면입니다. 업체명과 참여자 이름은 가렸고, 신청자 수는 매장마다 다릅니다.',
  },
  homepage: {
    page: '/services/homepage',
    title: '협력 제작 사례와 업종별 홈페이지 시안',
    label: '협력사와 만든 홈페이지 첫 화면 네 개가 지나가고, 숙소와 건축사무소, 베이커리 시안이 PC와 휴대폰에서 스크롤되는 영상',
    note: '앞부분은 협력 제작 사례이며 업체 이름은 가렸습니다. 숙소와 건축사무소, 베이커리 화면은 디자인 시안이고 업체명과 사진은 가상입니다.',
  },
  'blog-marketing': {
    page: '/services/blog-marketing',
    title: '네이버 블로그 마케팅 업종별 검색 화면',
    label: '손님의 질문이 검색어가 되고, 업종별 네이버 블로그 검색 결과 화면으로 이어지는 영상',
    note: '협력 배포망이 올린 글의 실제 검색 화면입니다. 글쓴이와 본문은 가렸습니다.',
  },
  photo: {
    page: '/services/photo',
    title: '음식 사진과 숙소 사진촬영 포트폴리오',
    label: '음식 사진과 숙소 사진이 이어지고, 실제로 찍은 매장 사진들이 벽처럼 펼쳐지는 영상',
    note: '촬영 협력사와 함께 작업한 실제 매장 사진입니다.',
  },
  'detail-page': {
    page: '/services/detail-page',
    title: '스마트스토어 상세페이지 제작 사례',
    label: '실제로 만든 상세페이지가 첫 화면부터 구매 이유까지 차례로 넘어가는 영상',
    note: '실제로 만든 상세페이지입니다.',
  },
  instagram: {
    page: '/services/instagram',
    title: '인스타그램 릴스와 하이라이트, 카드뉴스 제작 사례',
    label: '직접 만든 릴스와 업종별 하이라이트, 카드뉴스가 이어지는 영상',
    note: '릴스와 카드뉴스는 하랑이 만든 것이고, 하이라이트는 실제 계정에 올린 화면입니다. 업체명은 가렸습니다.',
  },
  'cafe-distribution': {
    page: '/services/cafe-distribution',
    title: '네이버 카페 배포 업종별 검색 화면',
    label: '검색어를 치면 네이버 카페 글이 검색 결과에 나오는 화면이 업종별로 이어지는 영상',
    note: '협력 배포망이 올린 글의 실제 검색 화면입니다. 카페 이름과 본문은 가렸습니다.',
  },
  'blog-design': {
    page: '/services/blog-design',
    title: '홈페이지형 블로그 디자인 포트폴리오',
    label: '네이버 블로그를 홈페이지처럼 꾸민 디자인이 업종별로 이어지는 영상',
    note: '협력 디자이너와 실제로 만든 화면입니다. 업체명은 가렸습니다.',
  },
  'naver-ads': {
    page: '/services/naver-ads',
    title: '네이버 광고 세팅 순서를 보여 주는 실제 관리 화면',
    label: '손님이 될 검색과 뺄 검색을 나누고, 광고 종류와 검색어 묶음, 입찰가, 하루 예산, 지역과 시간대를 차례로 정하는 네이버 광고 영상',
    note: '첫 장면은 설명을 위해 만든 예시이고, 이어지는 화면은 실제 광고 관리 화면입니다. 업체명과 계정 정보는 가렸고, 입찰가와 예산은 매장마다 다릅니다.',
  },
  kakaomap: {
    page: '/services/kakaomap',
    title: '카카오맵 매장사진과 메뉴를 채우는 실제 관리 화면',
    label: '비어 있던 매장사진이 25장, 메뉴와 가격이 18개로 채워지고 카카오맵 트렌드 랭킹 화면으로 이어지는 영상',
    note: '실제 매장관리 화면과 카카오맵 화면이며 업체명과 사진은 가렸습니다. 사진과 메뉴를 채운 매장과 전후 랭킹의 매장은 같은 곳이고, 마지막 두 화면은 다른 음식점입니다. 랭킹은 개별 매장의 측정 사례이고 결과는 매장마다 다릅니다.',
  },
  powercontents: {
    page: '/services/powercontents',
    title: '파워컨텐츠 반려 문장을 고친 실제 사례',
    label: '검색어를 정하고, 네이버 검수에서 반려된 광고 문장을 찾아 사유에 맞게 고쳐 전달하는 파워컨텐츠 작업 영상',
    note: '실제로 고친 문장을 옮긴 화면입니다. 업체명과 지역은 가렸습니다. 검수 판정은 네이버가 하며 결과는 원고마다 다릅니다.',
  },
  google: {
    page: '/services/google-business-profile',
    title: '구글 비즈니스 프로필 직접 설정하는 화면',
    label: '구글 비즈니스 프로필에서 업종과 소개 글, 지도 위치, 사진을 차례로 채우는 실제 설정 화면 영상',
    note: '하랑마케팅 프로필을 직접 설정하는 실제 화면입니다. 다른 업체 이름과 전화번호는 가렸습니다.',
  },
  'kakao-sender': {
    page: '/kakao-sender',
    title: '카톡 예약 발송 프로그램 사용 화면',
    label: '시계가 정한 시각에 닿으면 글이 나가고, 방과 글과 시각을 정해 승인하는 카톡 예약 발송 프로그램 화면 영상',
    note: '첫 장면은 설명을 위해 만든 예시이고, 이어지는 화면은 실제 프로그램 화면입니다. 방 이름은 가상이며, 예약은 승인해야 나가고 발송 시각에 PC와 카카오톡이 켜져 있어야 합니다.',
  },
  restaurant: {
    page: '/services/restaurant',
    title: '음식점 마케팅 작업 사례',
    label: '실제로 촬영한 음식 사진과 맛집 지도 순위 기록, 카페 검색 화면이 이어지는 영상',
    note: '음식 사진은 촬영 협력사와 작업했고, 순위는 실제 추적 화면입니다. 지역과 업체명은 가렸습니다. 개별 매장의 기록이며 결과는 매장마다 다릅니다.',
  },
  cafe: {
    page: '/services/cafe',
    title: '카페 마케팅 작업 사례',
    label: '실제로 만든 카페 하이라이트와 지도 순위 기록, 릴스가 이어지는 영상',
    note: '실제로 만든 하이라이트와 릴스, 실제 순위 추적 화면입니다. 지역과 업체명은 가렸습니다. 개별 매장의 기록이며 결과는 매장마다 다릅니다.',
  },
  beauty: {
    page: '/services/beauty',
    title: '뷰티 마케팅 작업 사례',
    label: '실제로 만든 뷰티 하이라이트와 미용실, 네일숍의 지도 순위 기록이 이어지는 영상',
    note: '실제로 만든 하이라이트와 실제 순위 추적 화면입니다. 지역과 업체명은 가렸습니다. 개별 매장의 기록이며 결과는 매장마다 다릅니다.',
  },
  academy: {
    page: '/services/academy',
    title: '학원 마케팅 작업 사례',
    label: '학부모가 검색하는 말이 차례로 바뀌고, 실제로 열린 교육 홈페이지와 학원 검색 화면이 이어지는 영상',
    note: '첫 장면의 검색어 판은 설명을 위해 만든 예시입니다. 이어지는 화면은 협력 제작 홈페이지와 협력 배포망이 올린 글의 실제 검색 화면이며, 글쓴이와 업체 이름은 가렸습니다.',
  },
  shopping: {
    page: '/services/shopping',
    title: '쇼핑몰 상세페이지 작업 사례',
    label: '실제로 만든 상세페이지의 첫 화면과 본문이 상품별로 이어지는 영상',
    note: '실제로 만든 상세페이지입니다.',
  },
  stay: {
    page: '/services/photo/stay',
    title: '펜션과 숙소 사진촬영 포트폴리오',
    label: '실제로 촬영한 숙소의 객실과 외부 공간 사진이 이어지는 영상',
    note: '촬영 협력사와 함께 작업한 실제 숙소 사진입니다.',
  },
  services: {
    page: '/services',
    title: '하랑마케팅 서비스 열두 가지 작업 화면',
    label: '플레이스와 블로그, 카페 게시, 네이버 광고, 사진촬영과 상세페이지, 홈페이지까지 실제 작업 화면이 묶음별로 이어지는 영상',
    note: '하랑마케팅이 하는 일을 실제 작업 화면으로 모았습니다. 지역과 업체명은 가렸습니다. 순위는 개별 매장의 측정 사례이며 결과는 매장마다 다릅니다.',
  },
  'guide-agency': {
    page: '/guides/marketing-agency',
    title: '마케팅 대행사 상담 때 물어볼 일곱 가지',
    label: '견적서 세 장을 견주고, 상담 때 물어볼 일곱 가지와 대행료, 광고비, 제작비를 나눠 보는 방법이 이어지는 영상',
    note: '대행사와 상담할 때 물어볼 일곱 가지를 정리한 영상입니다. 견적서는 설명을 위해 만든 예시입니다.',
  },
  'guide-small': {
    page: '/guides/small-business-marketing',
    title: '소상공인 마케팅 순서 여섯 단계',
    label: '지도 위의 길을 따라 매장 정보와 사진, 질문의 답, 손님 목소리, 연락, 광고 순서로 여섯 단계를 지나는 영상',
    note: '매장 정보부터 광고까지 무엇을 먼저 할지 순서로 보여 줍니다. 지도와 대화는 설명을 위해 만든 예시이고, 사진은 촬영 협력사와 작업했습니다.',
  },
  'guide-homepage': {
    page: '/guides/homepage-company',
    title: '홈페이지 견적서에서 확인할 여덟 가지',
    label: '홈페이지 한 화면이 여덟 조각으로 나뉘며 도메인 주인, 페이지 수, 수정 횟수, 휴대폰 화면 등 견적서에서 확인할 것을 하나씩 보여 주는 영상',
    note: '홈페이지 견적서에서 확인할 여덟 가지입니다. 화면은 협력 제작 사례이며 업체 이름은 가렸습니다.',
  },
  'guide-place': {
    page: '/guides/place-agency',
    title: '플레이스 업체에 맡기기 전에 볼 여섯 가지',
    label: '돋보기가 작업 목록과 검색어, 측정 시각, 광고 자리, 계정 권한, 내려간 날의 기록을 차례로 비추는 영상',
    note: '플레이스 업체에 맡기기 전에 볼 여섯 가지입니다. 기록표와 보고서는 설명을 위해 만든 예시입니다.',
  },
  'guide-blog': {
    page: '/guides/blog-agency',
    title: '블로그 업체와 계약하기 전에 볼 여섯 가지',
    label: '블로그 글 한 편에 표시를 하나씩 붙이며 글이 남는 곳과 원고 확인, 사진 준비, 글감, 협찬 표시, 보고 내용을 짚는 영상',
    note: '블로그 업체와 계약하기 전에 볼 여섯 가지입니다. 글 화면은 설명을 위해 만든 예시입니다.',
  },
  location: {
    page: '/location',
    title: '서울과 경기, 인천의 지역 검색어 비교',
    label: '서울과 경기, 인천에서 찾는 맛집 검색어의 월간 검색수를 견주고, 동네마다 먼저 볼 채널로 이어지는 영상',
    note: '지역마다 많이 찾는 검색어가 다릅니다. 숫자는 2026년 12월 25일에 조회한 네이버 월간 검색수입니다.',
  },
  seoul: {
    page: '/location/seoul',
    title: '서울 동네별 검색어와 먼저 볼 채널',
    label: '서울 동네 검색어와 월간 검색수가 돌림판처럼 바뀌고, 동네마다 먼저 볼 채널로 이어지는 영상',
    note: '서울 손님이 쓰는 검색어입니다. 숫자는 2026년 12월 25일에 조회한 네이버 월간 검색수입니다.',
  },
  gyeonggi: {
    page: '/location/gyeonggi',
    title: '경기도 도시별 검색어와 먼저 볼 채널',
    label: '일산과 동탄, 의정부의 맛집 검색어와 월간 검색수가 쌓이고, 도시마다 먼저 볼 채널로 이어지는 영상',
    note: '경기도는 도시마다 검색하는 말이 다릅니다. 숫자는 2026년 12월 25일에 조회한 네이버 월간 검색수입니다.',
  },
  incheon: {
    page: '/location/incheon',
    title: '인천 송도와 부평 검색어와 먼저 볼 채널',
    label: '송도와 부평, 계산의 검색어와 월간 검색수를 나란히 놓고, 동네마다 먼저 볼 채널로 이어지는 영상',
    note: '인천은 송도와 부평의 검색어가 다릅니다. 숫자는 2026년 12월 25일에 조회한 네이버 월간 검색수입니다.',
  },
} as const;

export type FilmName = keyof typeof FILMS;
/** 영상을 갈아 끼우면 같이 고친다 */
const PUBLISHED = '2026-12-26T00:00:00+09:00';

export function filmLd(name: FilmName) {
  const { page, title, label } = FILMS[name];
  return {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    '@id': `${SITE.base}${page}#film-${name}`,
    name: title,
    description: label,
    thumbnailUrl: [`${SITE.base}/film-${name}.jpg`],
    contentUrl: `${SITE.base}/film-${name}.mp4`,
    uploadDate: PUBLISHED,
    duration: 'PT15S',
    inLanguage: 'ko',
  };
}

/** 사이트맵에 붙이는 영상 정보. 해당 주소에 대표 영상이 없으면 undefined */
export function sitemapVideos(url: string) {
  if (url === SITE.base + '/neighbor') return [{
    title: '하랑 이웃 매니저 사용법',
    description: '업체 등록부터 서로이웃 신청과 오래된 신청 정리까지 예시 화면으로 안내합니다.',
    thumbnail_loc: SITE.base + '/neighbor/send.png', content_loc: SITE.base + '/neighbor/guide.mp4',
    duration: 42, publication_date: '2026-12-28T19:38:00+09:00',
  }];
  const names = (Object.keys(FILMS) as FilmName[]).filter((name) => SITE.base + FILMS[name].page === url);
  if (!names.length) return undefined;
  return names.map((name) => ({
    title: FILMS[name].title,
    description: FILMS[name].label,
    thumbnail_loc: `${SITE.base}/film-${name}.jpg`,
    content_loc: `${SITE.base}/film-${name}.mp4`,
    duration: 15,
    publication_date: PUBLISHED,
  }));
}
