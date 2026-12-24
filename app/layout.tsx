import { PUBLIC_SERVICES, isProgram } from "./lib/service-catalog";
import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./wds.css";   // WDS 컴포넌트 계층(.w-card/.w-btn/.w-input/타이포 별칭) — 전역에서 쓴다
import SiteChrome from "./components/SiteChrome";
import Motion from "./components/Motion";
import JsonLd from "./components/JsonLd";
import { SITE, ORG_ID, SITE_ID, LOCAL_ID, ANSWER_SENTENCES, companyYear } from "./lib/seo";
import { OPENAI_MEASUREMENT_ON } from "./lib/ads-measurement";
import { Black_Han_Sans } from "next/font/google";

/**
 * Black Han Sans — 카페 배포 상세 · 레퍼런스 · 서비스 허브의 대형 헤드라인 · 숫자 전용 (본문 사용 금지).
 * 빌드 때 받아 우리 주소에서 낸다. 한글 글꼴이라 미리 받기(preload)는 끈다 (쓰는 페이지에서만 글자 범위별로 받는다).
 * globals.css 의 .cd-display · .cd-num 이 --font-black-han 을 쓴다.
 */
const blackHanSans = Black_Han_Sans({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
  preload: false,
  variable: "--font-black-han",
});

/**
 * GA4 측정 ID.
 * 브라우저에 그대로 노출되는 공개 식별자라 코드에 두어도 문제없다.
 * 측정 ID를 바꿔야 하면 Vercel 환경변수 NEXT_PUBLIC_GA_ID 로 덮어쓸 수 있다.
 *
 * 2026-08-21 교체: 기존 G-EKX3PHCHVZ 는 대표 구글 계정(jty0221)에서 보이지 않는
 * 다른 계정 소속 속성이라 데이터를 확인할 수 없었다. 대표 계정 안에
 * '하랑마케팅 홈페이지' 속성을 새로 만들어 그 측정 ID 로 바꿨다.
 */
const GA_ID = process.env.NEXT_PUBLIC_GA_ID ?? "G-L1NX7TPP9Z";

/**
 * ChatGPT 광고 측정 픽셀 ID.
 * 광고관리자(ads.openai.com) > 도구 > 전환 > 데이터 소스에서 만든 값을
 * Vercel 환경변수 NEXT_PUBLIC_OPENAI_PIXEL_ID 에 넣으면 그때부터 심긴다. 비어 있으면 아무것도 넣지 않는다.
 * 브라우저에 그대로 보이는 공개 식별자다 (API 키와 다르다).
 * 형식이 아닌 값이 들어가 스크립트 문자열이 깨지지 않게 영문·숫자·_- 만 통과시킨다.
 */
// 측정 스위치가 꺼져 있으면 환경변수가 있어도 심지 않는다 (app/lib/ads-measurement.ts · D-0619)
const OPENAI_PIXEL_ID = OPENAI_MEASUREMENT_ON && /^[A-Za-z0-9_-]{4,80}$/.test(process.env.NEXT_PUBLIC_OPENAI_PIXEL_ID ?? "")
  ? process.env.NEXT_PUBLIC_OPENAI_PIXEL_ID
  : undefined;

/** Bing Webmaster Tools 소유권 확인 코드 (구글 서치콘솔 Import 로 인증했다면 불필요) */
const BING_VERIFICATION = process.env.NEXT_PUBLIC_BING_VERIFICATION;

export const metadata: Metadata = {
  metadataBase: new URL("https://www.harangmarketing.com"),
  title: {
    default: "하랑마케팅 | 소상공인 마케팅 대행사",
    template: "%s | 하랑마케팅",
  },
  description:
    "소상공인 마케팅 대행사. 플레이스 SEO, 블로그·체험단·인스타그램, 네이버 광고, 사진촬영. 10년 경력 대표가 상담부터 관리까지 맡습니다.",
  keywords: [
    "마케팅대행사", "소상공인마케팅", "자영업자마케팅",
    "네이버플레이스", "플레이스SEO", "플레이스정보관리",
    "블로그마케팅", "블로그원고작성", "블로그배포",
    "체험단모집", "체험단대행", "리뷰마케팅",
    "인스타그램마케팅", "SNS마케팅", "맘카페바이럴",
    "하랑마케팅", "카페마케팅", "음식점마케팅",
    "학원마케팅", "미용실마케팅", "피부과마케팅",
    "카카오맵마케팅", "지역마케팅", "소상공인광고",
    "네이버플레이스순위확인", "플레이스마케팅", "소상공인블로그",
    "서울마케팅대행사", "경기마케팅대행사", "전국마케팅대행사",
    "소상공인플레이스", "담당자직접관리마케팅",
    "카페플레이스정보관리", "음식점플레이스", "학원블로그마케팅",
    "치과마케팅", "병원플레이스순위", "카페배포", "인스타그램계정관리", "상세페이지제작",
  ],
  authors: [{ name: "하랑마케팅", url: "https://www.harangmarketing.com/about" }],
  creator: "하랑마케팅",
  publisher: "하랑마케팅",
  alternates: {
    canonical: "https://www.harangmarketing.com",
    languages: { "ko-KR": "https://www.harangmarketing.com" },
    types: {
      "application/rss+xml": "https://www.harangmarketing.com/rss.xml",
      // GEO: LLM 크롤러용 평문 요약본 위치를 head에서 알림
      "text/plain": "https://www.harangmarketing.com/llms.txt",
    },
  },
  openGraph: {
    type: "website",
    locale: "ko_KR",
    url: "https://www.harangmarketing.com",
    siteName: "하랑마케팅",
    title: "손님이 검색하는 자리부터 채우는 소상공인 마케팅 · 하랑마케팅",
    description:
      `검색 마케팅부터 매장 사진촬영, 상세페이지와 홈페이지형 블로그 제작까지. 품목별 구성과 실제 사례를 확인하세요. 2020년 개업 ${companyYear()}년차.`,
    images: [
      {
        url: "https://www.harangmarketing.com/og-image.png?v=20261223",
        width: 1200,
        height: 630,
        type: "image/png",
        alt: "하랑마케팅 · 직접 확인하고 솔직하게 설명하는 소상공인 마케팅 · harangmarketing.com",
      },
    ],
  },
  twitter: {
    /* 제목·설명·이미지는 페이지마다 openGraph 에서 채운다 (2026-09-21 · 요청 70) */
    card: "summary_large_image",
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48", type: "image/x-icon" },
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon-16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
    shortcut: "/favicon.ico",
  },
  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      noimageindex: false,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    google: "AfYtoB_S-yaWlWRU11EAKsuhCduXfThm2IEi4ZNeYKQ",
    // 네이버 서치어드바이저 코드는 head에 직접 삽입
  },
  category: "마케팅",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#0066FF",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className={`h-full ${blackHanSans.variable}`} suppressHydrationWarning>
      <head>
        {/* 움직임 스위치 (TR-0057 · 기준 홈페이지공장\움직임_적용기준.md). 이 클래스가 있을 때만 스크롤 전 요소를 숨긴다.
            동작 줄이기 · 자동 캡처(navigator.webdriver) · ?nomo 면 붙이지 않아 처음부터 다 보인다.
            화면을 그리기 전에 붙여야 깜빡이지 않아서 head 에 둔다. suppressHydrationWarning 은 이 클래스 때문이다 */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(!matchMedia("(prefers-reduced-motion: reduce)").matches&&!navigator.webdriver&&"IntersectionObserver" in window&&location.search.indexOf("nomo")<0)document.documentElement.classList.add("mo")}catch(e){}`,
          }}
        />
        {/* ChatGPT 광고 측정 픽셀 — 문서 권고대로 head 맨 위. 랜딩 URL 의 oppref 를 __oppref 쿠키로 받아 둔다.
            코드 출처: developers.openai.com/ads/measurement-pixel (2026-10-02 확인) */}
        {OPENAI_PIXEL_ID && (
          <script
            dangerouslySetInnerHTML={{
              __html: `(function(w,d,s,u){if(w.oaiq)return;var q=function(){q.q.push(arguments);};q.q=[];w.oaiq=q;var js=d.createElement(s);js.async=true;js.src=u;var f=d.getElementsByTagName(s)[0];f.parentNode.insertBefore(js,f);})(window,document,"script","https://bzrcdn.openai.com/sdk/oaiq.min.js");
oaiq("init",{pixelId:"${OPENAI_PIXEL_ID}"});`,
            }}
          />
        )}
        {/* Black Han Sans 는 next/font 로 빌드 때 받아 우리 주소에서 낸다 (위 blackHanSans).
            구글 폰트 CSS 를 모든 페이지에서 렌더 차단으로 받던 것을 걷어냈다 (2026-10-07 라이트하우스 실측) */}
        {/* 네이버 서치어드바이저 소유권 확인 */}
        <meta name="naver-site-verification" content="5e058632e3ac9891ac91638c144b083a4d694d0b" />
        {/* Bing Webmaster Tools — NEXT_PUBLIC_BING_VERIFICATION 설정 시에만 삽입 */}
        {BING_VERIFICATION && <meta name="msvalidate.01" content={BING_VERIFICATION} />}

        {/* AEO/GEO: AI 답변 엔진이 읽는 핵심 사실 요약 */}
        <meta name="description-extended" content={ANSWER_SENTENCES.whoWeAre} />
        <link rel="alternate" type="text/plain" href="/llms.txt" title="하랑마케팅 AI 요약본 (llms.txt)" />
        <meta name="geo.region" content="KR-41" />
        <meta name="geo.placename" content="경기도 고양시 일산동구" />
        <meta name="geo.position" content={`${SITE.geo.lat};${SITE.geo.lng}`} />
        <meta name="ICBM" content={`${SITE.geo.lat}, ${SITE.geo.lng}`} />

        {/* Google tag (gtag.js) — GA4. 이벤트는 dataLayer 에 쌓아 두고 파일은 첫 화면이 다 뜬 뒤에 받는다 (2026-12-25 휴대폰 속도) */}
        {GA_ID && (
          <>
            <script
              dangerouslySetInnerHTML={{
                __html: `window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${GA_ID}');
addEventListener('load',function(){var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id=${GA_ID}';document.head.appendChild(s)});`,
              }}
            />
          </>
        )}
      </head>
      <body className="min-h-full flex flex-col">
        {/*
          사이트 전역 엔티티 그래프 (SEO/AEO/GEO)

          여기에는 "모든 페이지에서 참이며 화면 콘텐츠와 무관한" 정보만 둔다.
          FAQPage / BreadcrumbList 는 페이지별 스키마이므로 각 페이지에서 선언한다.
          (FAQPage 를 전역에 두면 FAQ 가 보이지 않는 페이지에도 붙어 구글 정책 위반)
        */}
        <JsonLd
          data={[
            /* ── WebSite: 사이트 엔티티 + 사이트 내 검색 ── */
            {
              "@context": "https://schema.org",
              "@type": "WebSite",
              "@id": SITE_ID,
              name: SITE.name,
              alternateName: ["하랑 마케팅", "Harang Marketing", "하랑"],
              url: SITE.base,
              description: ANSWER_SENTENCES.whoWeAre,
              inLanguage: "ko-KR",
              publisher: { "@id": ORG_ID },
              copyrightHolder: { "@id": ORG_ID },
              // 2026-09-24 복구 : /blog 목록이 ?q= 로 제목·요약을 거르게 됐다 (app/blog/BlogListClient.tsx).
              // 검색이 없던 동안에는 거짓 표시라 뺐었다 (커밋 8634341). 검색을 걷으면 이것도 같이 뺀다.
              potentialAction: {
                "@type": "SearchAction",
                target: {
                  "@type": "EntryPoint",
                  urlTemplate: `${SITE.base}/blog?q={search_term_string}`,
                },
                "query-input": "required name=search_term_string",
              },
            },

            /* ── Organization: AI 검색 엔티티 신뢰도의 뿌리 ── */
            {
              "@context": "https://schema.org",
              "@type": "Organization",
              "@id": ORG_ID,
              name: SITE.name,
              alternateName: SITE.nameEn,
              legalName: SITE.legalName,
              url: SITE.base,
              slogan: "직접 확인하고 솔직하게 설명하는 소상공인 마케팅",
              logo: {
                "@type": "ImageObject",
                url: `${SITE.base}/harang-logo-square.png`,
                width: 512,
                height: 512,
              },
              image: `${SITE.base}/og-image.png`,
              description: ANSWER_SENTENCES.whoWeAre,
              foundingDate: SITE.foundingDate,
              founder: {
                "@type": "Person",
                "@id": `${SITE.base}/about#founder`,
                name: SITE.founder,
                jobTitle: "대표",
                worksFor: { "@id": ORG_ID },
                description:
                  "해병대 장교 출신. 2018년 전역 후 카페 창업과 마케팅 대행사 팀장 경험을 거쳐 2020년 하랑마케팅을 개업했습니다. 마케팅 경력 10년 이상.",
                knowsAbout: [
                  "네이버 플레이스 SEO",
                  "네이버 블로그 마케팅",
                  "체험단 마케팅",
                  "인스타그램 마케팅",
                  "소상공인 마케팅 전략",
                ],
                url: `${SITE.base}/about`,
              },
              address: {
                "@type": "PostalAddress",
                streetAddress: SITE.address.street,
                addressLocality: SITE.address.locality,
                addressRegion: SITE.address.region,
                postalCode: SITE.address.postalCode,
                addressCountry: SITE.address.country,
              },
              telephone: SITE.phoneIntl,
              email: SITE.email,
              contactPoint: [
                {
                  "@type": "ContactPoint",
                  contactType: "customer service",
                  telephone: SITE.phoneIntl,
                  email: SITE.email,
                  availableLanguage: ["ko"],
                  areaServed: "KR",
                  hoursAvailable: {
                    "@type": "OpeningHoursSpecification",
                    dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
                    opens: "09:00",
                    closes: "18:00",
                  },
                },
              ],
              areaServed: ["대한민국", "서울특별시", "경기도", "인천광역시"],
              knowsAbout: [
                "네이버 플레이스 SEO",
                "네이버 플레이스 정보 정비",
                "블로그 마케팅",
                "블로그 배포",
                "체험단 마케팅",
                "인스타그램 마케팅",
                "소상공인 마케팅",
                "자영업자 마케팅",
                "리뷰 마케팅",
                "카카오맵 마케팅",
                "맘카페 바이럴",
                "홈페이지형 블로그 제작",
                "지역 기반 로컬 마케팅",
                "병·의원 마케팅",
                "피부과 마케팅",
                "치과 마케팅",
                "네이버 플레이스 순위 계측",
                "블로그 원고 · 카페 게시 대행",
                "인스타그램 계정 관리",
                "스마트스토어 상세페이지 제작",
              ],
              knowsLanguage: ["ko"],
              sameAs: [SITE.naverBlog, SITE.instagram, SITE.youtube, SITE.kakao],
              subjectOf: {
                "@type": "WebContent",
                name: "하랑마케팅 AI 요약본 (llms.txt)",
                url: `${SITE.base}/llms.txt`,
                encodingFormat: "text/plain",
              },
            },

            /* ── LocalBusiness: 네이버·구글 지도 및 로컬 검색 ── */
            {
              "@context": "https://schema.org",
              "@type": ["LocalBusiness", "ProfessionalService"],
              "@id": LOCAL_ID,
              name: SITE.name,
              image: `${SITE.base}/og-image.png`,
              logo: `${SITE.base}/harang-logo-square.png`,
              url: SITE.base,
              telephone: SITE.phone,
              email: SITE.email,
              parentOrganization: { "@id": ORG_ID },
              description: ANSWER_SENTENCES.whatWeDo,
              currenciesAccepted: "KRW",
              paymentAccepted: "계좌이체, 신용카드",
              address: {
                "@type": "PostalAddress",
                streetAddress: SITE.address.street,
                addressLocality: SITE.address.locality,
                addressRegion: SITE.address.region,
                postalCode: SITE.address.postalCode,
                addressCountry: SITE.address.country,
              },
              geo: {
                "@type": "GeoCoordinates",
                latitude: SITE.geo.lat,
                longitude: SITE.geo.lng,
              },
              openingHoursSpecification: [
                {
                  "@type": "OpeningHoursSpecification",
                  dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
                  opens: "09:00",
                  closes: "18:00",
                },
              ],
              /*
                aggregateRating 을 넣지 않는다.
                구글은 업체가 스스로 매긴 평점(self-serving review)을
                LocalBusiness·Organization 에서 리뷰 스니펫으로 인정하지 않고
                구조화 데이터 수동 조치 사유가 될 수 있다.
                출처가 검증되는 실제 리뷰를 페이지에 노출할 때만 다시 추가할 것.
              */
              hasOfferCatalog: {
                "@type": "OfferCatalog",
                name: "하랑마케팅 서비스",
                itemListElement: PUBLIC_SERVICES.filter(service => !isProgram(service.id)).map(service => ({
                  '@type': 'Offer', url: SITE.base + service.href,
                  itemOffered: { '@type': 'Service', name: service.title, description: service.desc, url: SITE.base + service.href },
                })),
              },
              areaServed: [
                { "@type": "Country", name: "대한민국" },
                { "@type": "City", name: "서울특별시" },
                { "@type": "AdministrativeArea", name: "경기도" },
                { "@type": "City", name: "인천광역시" },
              ],
              sameAs: [SITE.naverBlog, SITE.instagram, SITE.youtube, SITE.kakao],
            },

            /* ── SiteNavigationElement: AI 크롤러에 사이트 구조 전달 ── */
            {
              "@context": "https://schema.org",
              "@type": "ItemList",
              "@id": `${SITE.base}/#sitenav`,
              name: "하랑마케팅 주요 메뉴",
              itemListElement: [
                { name: "회사 소개", path: "/about" },
                { name: "서비스", path: "/services" },
                { name: "진행 사례", path: "/cases" },
                { name: "진행 과정", path: "/process" },
                { name: "자주 묻는 질문", path: "/faq" },
                { name: "마케팅 인사이트", path: "/blog" },
                { name: "블로그 원고 · 카페 게시 대행", path: "/services/cafe-distribution" },
                { name: "인스타그램 계정 관리", path: "/services/instagram" },
                { name: "의원·한의원·피부과 마케팅", path: "/services/clinic" },
                { name: "플레이스 순위 계측 사례", path: "/cases/place-rank" },
                { name: "무료 상담", path: "/contact" },
              ].map((n, i) => ({
                "@type": "SiteNavigationElement",
                position: i + 1,
                name: n.name,
                url: `${SITE.base}${n.path}`,
              })),
            },
          ]}
        />
        {children}
        {/* 영업용 플로팅 요소 — 고객 전용 보고서(/r/…)에서는 뜨지 않는다 */}
        <SiteChrome />
        <Motion />
      </body>
    </html>
  );
}
