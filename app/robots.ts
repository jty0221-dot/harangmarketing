import type { MetadataRoute } from "next";
import { SITE } from "./lib/seo";
import { SNS_STORE_ENABLED } from "./lib/feature-flags";

/**
 * robots.txt
 *
 * 주의: public/robots.txt 를 다시 만들지 말 것.
 * 정적 파일이 이 라우트를 덮어써서 아래 설정이 전부 무시된다.
 *
 * GEO 정책: AI 학습·검색 크롤러를 전면 허용한다.
 * 수집 허용과 실제 검색 노출·답변 인용 여부는 별개다.
 */

// 관리자·API·디자인 미리보기·클라이언트 보고서·SNS 기능 화면은 인덱스에서 뺀다 (메타 noindex 와 이중 방어).
// "/admin" 은 끝 슬래시 없이 — "/admin/" 은 bare /admin 경로와 매칭되지 않는다.
// 시안은 noindex 응답을 검색 봇이 읽도록 허용한다. 지정 AI/SNS 봇의 기존 제한은 보존한다.
// "/r/" 은 끝 슬래시 필수 — "/r" 로 쓰면 /refund·/rss.xml 까지 막힌다.
// SNS 부스트 스토어를 감춘 동안에는 "/sns" 하나로 통째 차단한다 (app/lib/feature-flags.ts).
// "/sns" 로 시작하는 다른 경로는 없어서 접두어 차단이 안전하다 (해시 /services#sns 는 경로가 아니다).
const BLOCKED = SNS_STORE_ENABLED
  ? ["/admin", "/api/", "/preview/", "/r/", "/sian/", "/sns/order", "/sns/track", "/sns/charge", "/sns/login", "/sns/signup", "/sns/me"]
  : ["/admin", "/api/", "/preview/", "/r/", "/sian/", "/sns"];

/** 생성형 AI 검색·학습 크롤러 (GEO 핵심) */
const AI_BOTS = [
  "GPTBot",            // OpenAI 학습
  "OAI-SearchBot",     // ChatGPT 검색 인덱스
  "OAI-AdsBot",        // ChatGPT 광고 랜딩 심사. 막히면 광고 승인이 안 난다 (help.openai.com 20001212)
  "ChatGPT-User",      // ChatGPT 사용자 실시간 열람
  "ClaudeBot",         // Anthropic 학습
  "Claude-Web",        // Anthropic 웹 열람
  "Claude-User",       // Claude 사용자 실시간 열람
  "Claude-SearchBot",  // Claude 검색 인덱스
  "anthropic-ai",
  "PerplexityBot",     // Perplexity 인덱스
  "Perplexity-User",   // Perplexity 사용자 실시간 열람
  "Google-Extended",   // Gemini 관련 수집 제어. Google 검색의 AI 기능은 Googlebot 기준.
  "Applebot-Extended", // Apple Intelligence
  "meta-externalagent",// Meta AI
  "Amazonbot",         // Alexa / Rufus
  "cohere-ai",
  "CCBot",             // Common Crawl (다수 LLM의 학습 원천)
  "Diffbot",
  "Timpibot",
  "Omgilibot",
  "YouBot",
];

/** 일반 검색엔진 크롤러 (SEO 핵심 — 네이버 우선) */
const SEARCH_BOTS = [
  "Yeti",              // 네이버
  "NaverBot",
  "Googlebot",
  "Googlebot-Image",
  "Bingbot",
  "Daum",              // 다음
  "Daumoa",
  "Applebot",
  "DuckDuckBot",
];

/** SNS 링크 미리보기 봇 — 공유 시 카드가 깨지지 않게 허용 */
const SOCIAL_BOTS = [
  "Twitterbot",
  "facebookexternalhit",
  "Slackbot",
  "LinkedInBot",
  "TelegramBot",
  "KakaoTalk-Scrap",
];

export default function robots(): MetadataRoute.Robots {
  const allow = (userAgent: string) => ({
    userAgent,
    allow: "/",
    disallow: BLOCKED,
  });

  const searchable = BLOCKED.filter(path => path !== "/sian/");
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: searchable },
      ...AI_BOTS.map(allow),
      ...SEARCH_BOTS.map(userAgent => ({userAgent,allow:"/",disallow:searchable})),
      ...SOCIAL_BOTS.map(allow),
    ],
    sitemap: [`${SITE.base}/sitemap.xml`, `${SITE.base}/media-sitemap.xml`, `${SITE.base}/rss.xml`],
    host: SITE.base,
  };
}
