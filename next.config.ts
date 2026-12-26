import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@sparticuz/chromium","playwright-core"],
  images: {
    formats: ["image/avif", "image/webp"],
  },
  compress: true,
  poweredByHeader: false,
  trailingSlash: false,
  /**
   * content/blog-posts.json 은 fs.readFileSync 로 읽기 때문에
   * Next 의 자동 의존성 추적에 잡히지 않는다.
   * ISR 재생성 시점(rss.xml, llms.txt)에 파일이 없으면 글 목록이 비므로
   * 배포 번들에 항상 포함시킨다.
   */
  outputFileTracingIncludes: {
    "/api/contact":["./node_modules/@sparticuz/chromium/**/*","./node_modules/playwright-core/**/*","./public/fonts/pretendard-static-v1.3.9/Pretendard-Regular.woff2"],
    "/api/admin/captures":["./node_modules/@sparticuz/chromium/**/*","./node_modules/playwright-core/**/*","./public/fonts/pretendard-static-v1.3.9/Pretendard-Regular.woff2"],
    "/api/capture-sweep":["./node_modules/@sparticuz/chromium/**/*","./node_modules/playwright-core/**/*","./public/fonts/pretendard-static-v1.3.9/Pretendard-Regular.woff2"],
    "/**": ["./content/**/*"],
  },
  /* 견적 계산기 폐지 — 업체마다 금액이 달라 계산기 방식이 맞지 않는다.
     기존 링크·검색 유입은 상담 페이지로 넘긴다. */
  async redirects() {
    return [
      { source: "/estimate", destination: "/contact", permanent: true },
      /* 예전 홈페이지 주소. 구글 서치콘솔에 404 로 남아 있던 넷 (2026-12-22) */
      { source: "/products", destination: "/services", permanent: true },
      { source: "/product/blog-management", destination: "/services/blog-marketing", permanent: true },
      { source: "/product/kakao-map", destination: "/services/kakaomap", permanent: true },
      /* 촬영 사례 주소에서 업체 이름을 뺐다 (2026-12-25 대표 지시). 색인된 옛 주소를 넘긴다 */
      { source: "/services/photo/food/salt-garden-ganghwa", destination: "/services/photo/food/ganghwa-cafe", permanent: true },
      { source: "/services/photo/food/chungmuro-2cheungjip", destination: "/services/photo/food/korean-stew-grill", permanent: true },
      { source: "/services/photo/food/yoon-galbi", destination: "/services/photo/food/charcoal-galbi", permanent: true },
      { source: "/services/photo/food/chunnam-gangnam", destination: "/services/photo/food/seafood-table", permanent: true },
      { source: "/services/photo/food/jingalmaegal", destination: "/services/photo/food/galbi-house", permanent: true },
      { source: "/services/photo/stay/yongin-pyeonjip", destination: "/services/photo/stay/yongin-pool-villa", permanent: true },
      { source: "/services/photo/stay/music-forest", destination: "/services/photo/stay/pet-pension", permanent: true },
      { source: "/services/blog-distribution", destination: "/services/cafe-distribution", permanent: true },
      /* 인플루언서 캡처를 따로 색인되는 주소로 옮겼다 (2026-12-22). 이미 보낸 옛 링크를 넘긴다 */
      { source: "/services/cafe-distribution/reference", has: [{ type: "query", key: "type", value: "influencer" }], destination: "/services/influencer-distribution/reference", permanent: true },
      /* 지어낸 사례 심층 리포트 3편을 내렸다 (2026-09-04 · D-0181).
         방문객 +167% · 배달 매출 +113% · 신규 예약 +300% 는 어느 계측에서 나온 값인지 댈 수가 없었고
         피부과 편은 예약 건수를 적은 것만으로 D-0177 에 걸렸다.
         여섯 주소가 이미 색인돼 있어 404 로 두지 않고 실측 기록 페이지로 넘긴다.
         지역명을 뺐던 옛 주소 셋도 같은 곳으로 모은다. */
      { source: "/cases/cafe-place-1st", destination: "/cases/place-rank", permanent: true },
      { source: "/cases/clinic-booking-300", destination: "/cases/place-rank", permanent: true },
      { source: "/cases/restaurant-delivery-2x", destination: "/cases/place-rank", permanent: true },
      { source: "/cases/cafe-ilsan-place-1st", destination: "/cases/place-rank", permanent: true },
      { source: "/cases/clinic-gangnam-booking-300", destination: "/cases/place-rank", permanent: true },
      { source: "/cases/restaurant-mapo-delivery-2x", destination: "/cases/place-rank", permanent: true },
    ];
  },
  async headers() {
    return [
      { source: "/sian/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }] },
      {
        source: "/hero-v4.mp4",
        headers: [
          { key: "Accept-Ranges", value: "bytes" },
          { key: "Content-Type", value: "video/mp4" },
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
      {
        // 전역 보안 응답 헤더 (심층방어).
        // X-Frame-Options 는 DENY 가 아니라 SAMEORIGIN — /r/[code] 보고서를 동일 출처
        // 미리보기·인쇄 프레임에서 열 여지를 남긴다. CSP 는 인라인 JSON-LD·GA 스크립트가
        // 많아 여기 enforce 로 넣지 않는다(필요 시 Report-Only 로 먼저 관측 후 좁힌다).
        source: "/:path*",
        headers: [
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
      {
        // /p 아래 고객 전달 페이지(제안 · 견적)는 검색에 나오지 않게 한다 (H-1087 무2 · D-0414 한계).
        // robots.txt 로 막으면 크롤러가 페이지 안 noindex 를 못 읽어 주소가 남을 수 있어 응답 헤더로 준다.
        // 헤더는 파일 시스템보다 먼저 확인되어 public/p 정적 파일에도 붙는다.
        source: "/p/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }],
      },
      {
        // 홈페이지 제작 시안 (가상 업체) : 보이되 검색에는 안 잡히게. 갤러리는 /services/homepage
        source: "/sian/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }],
      },
      {
        // 이노페이 결제창 복귀 지점만 프레임 허용 — 전역 SAMEORIGIN 을 이 한 경로에서 푼다.
        // 이노페이 결제창은 우리 페이지 위에 iframe 으로 뜨고, 카드 인증이 끝나면 그 프레임
        // 안에서 이 주소를 연다. SAMEORIGIN 이면 문서가 아예 안 떠서 결제 결과를 못 받는다.
        // 뒤에 오는 규칙이 앞의 값을 덮는다(Next.js Header Overriding Behavior).
        // frame-ancestors 로 이노페이 도메인만 허용하고, X-Frame-Options 는 최신 브라우저가
        // 무시하는 값으로 바꿔 CSP 판정만 남긴다.
        source: "/api/sns/charge/innopay/return",
        headers: [
          { key: "X-Frame-Options", value: "ALLOWALL" },
          {
            key: "Content-Security-Policy",
            value: "frame-ancestors 'self' https://*.innopay.co.kr https://innopay.co.kr",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
