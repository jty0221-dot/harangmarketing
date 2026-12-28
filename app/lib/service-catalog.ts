/** 공개 판매 품목. 홈·공통 메뉴·검색 데이터가 같은 목적지를 사용한다. 품목마다 자기 페이지가 있다 (2026-12-25 대표 지시). */
export const PUBLIC_SERVICES = [
  { id: 'place', title: '네이버 플레이스 SEO', href: '/services/place', icon: 'Search', desc: '매장 정보와 키워드를 정리하고 순위 변화를 계측합니다.' },
  { id: 'blog', title: '블로그 마케팅', href: '/services/blog-marketing', icon: 'BookOpen', desc: '업종과 지역에 맞는 원고를 작성하고 블로그를 관리합니다.' },
  { id: 'cafe-distribution', title: '블로그 원고 · 카페 게시 대행', href: '/services/cafe-distribution', icon: 'Megaphone', desc: '블로그 기자단과 지역 카페에 맞춰 콘텐츠를 배포합니다.' },
  { id: 'review-marketing', title: '리뷰 마케팅', href: '/services/review-marketing', icon: 'MessageSquare', desc: '다녀간 손님께 드릴 안내 문구와 상황별 답글을 만들고 리뷰를 점검합니다.' },
  { id: 'review', title: '체험단 모집 대행', href: '/services/review', icon: 'Users', desc: '블로거와 인플루언서 모집, 방문 확인, 올라온 글 주소 회수를 맡습니다.' },
  { id: 'sns', title: '인스타그램 마케팅', href: '/services/instagram', icon: 'AtSign', desc: '피드와 릴스 콘텐츠부터 계정 운영까지 안내합니다.' },
  { id: 'photo', title: '매장 사진촬영', href: '/services/photo', icon: 'Camera', desc: '음식점 메뉴와 시설 공간을 촬영합니다. 구성별 가격과 업체별 사진을 확인하세요.' },
  { id: 'homepage', title: '홈페이지 제작', href: '/services/homepage', icon: 'Globe2', desc: '업종 · 세부 업종별 시안을 먼저 보고 고르는 홈페이지 제작. 시안은 판매용으로 미리 만든 화면이고, 대표님 사진과 문구로 바꿔 15영업일 안에 넘겨 드립니다.' },
  { id: 'detail-page', title: '스마트스토어 상세페이지 제작', href: '/services/detail-page', icon: 'LayoutTemplate', desc: '상품의 설명 순서와 카피를 기획하고 상세 이미지를 제작합니다.' },
  { id: 'powercontents', title: '파워컨텐츠 원고 설계·검수', href: '/services/powercontents', icon: 'FileText', desc: '광고에 사용할 원고를 설계하고 검수 대응을 준비합니다.' },
  { id: 'naver-ads', title: '네이버 광고 세팅·운영대행', href: '/services/naver-ads', icon: 'BarChart3', desc: '광고 세팅과 운영을 대행합니다. 광고 집행비는 별도입니다.' },
  { id: 'google-business-profile', title: '구글 비즈니스 프로필 대행', href: '/services/google-business-profile', icon: 'MapPin', desc: '구글 지도 등록과 홈페이지 관리, 구글 마케팅에 필요한 SEO·GEO 점검을 안내합니다.' },
  { id: 'kakaomap', title: '카카오맵 매장관리(트렌드랭킹)', href: '/services/kakaomap', icon: 'MapPin', desc: '카카오맵 매장 정보와 사진을 채우고 트렌드 랭킹을 살핍니다.' },
  { id: 'startup', title: '창업 지원 · 홈페이지형 블로그', href: '/services/blog-design', icon: 'Palette', desc: '홈페이지형 블로그와 로고, 명함, 메뉴판 등 개업에 필요한 디자인을 안내합니다.' },
  { id: 'studio', title: '하랑 스튜디오', href: '/studio', icon: 'Camera', desc: '사진 정리와 동영상 GIF 변환을 위한 윈도우 프로그램입니다.' },
  { id: 'neighbor', title: '하랑 이웃 매니저', href: '/neighbor', icon: 'Users', desc: '네이버 블로그 서로이웃 신청과 오래된 신청 정리를 돕는 윈도우 프로그램입니다.' },
  { id: 'kakao-sender', title: '카톡 예약 발송', href: '/kakao-sender', icon: 'MessageSquare', desc: '거래처 · 고객 · 회원 카톡방 여러 곳에 공지와 인사를 한 번에, 원하는 시각에 보내는 윈도우 프로그램입니다.' },
] as const;

/** 대행 서비스가 아니라 자사 프로그램인 품목. 서비스 개수 · OfferCatalog(Service) 에서는 뺀다 */
export const PROGRAM_IDS: readonly string[] = ['studio', 'neighbor', 'kakao-sender'];
export const isProgram = (id: string) => PROGRAM_IDS.includes(id);
