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
    title: '병원 홈페이지 제작 시안과 실제로 열린 홈페이지',
    label: '빈 화면이 병원 홈페이지로 채워지고, 진료과별 시안과 휴대폰 화면, 실제로 열린 홈페이지들이 이어지는 영상',
    note: '병원 화면은 디자인 시안이며 병원명과 사진은 가상입니다. 실제로 열린 홈페이지는 협력 제작 사례이고 업체 이름은 가렸습니다.',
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
    label: '광고 종류를 고르고 검색어 묶음과 입찰가, 하루 예산, 제외 검색어, 지역과 시간대를 차례로 정하는 네이버 광고 관리 화면 영상',
    note: '실제 광고 관리 화면입니다. 업체명과 계정 정보는 가렸고, 입찰가와 예산은 매장마다 다릅니다.',
  },
  kakaomap: {
    page: '/services/kakaomap',
    title: '카카오맵 매장 정보를 정리하는 실제 관리 화면',
    label: '카카오맵 매장관리에서 지도 위치와 영업시간, 공휴일 휴무, 사진을 채우고 수정 신청까지 마치는 화면 영상',
    note: '실제 매장관리 화면입니다. 업체명과 주소, 전화번호, 주변 상호는 가렸습니다.',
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
    label: '보낼 방을 고르고 글과 시각을 정한 뒤 승인하면 예약대로 보내는 카톡 예약 발송 프로그램 화면 영상',
    note: '실제 프로그램 화면입니다. 방 이름은 가상이며, 예약은 승인해야 나가고 발송 시각에 PC와 카카오톡이 켜져 있어야 합니다.',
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
    label: '학원을 찾는 검색어와 실제 블로그 검색 화면, 실제로 열린 교육 홈페이지가 이어지는 영상',
    note: '협력 배포망이 올린 글의 실제 검색 화면과 협력 제작 홈페이지입니다. 글쓴이와 업체 이름은 가렸습니다.',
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
} as const;

export type FilmName = keyof typeof FILMS;
/** 영상을 갈아 끼우면 같이 고친다 */
const PUBLISHED = '2026-12-25T00:00:00+09:00';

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
