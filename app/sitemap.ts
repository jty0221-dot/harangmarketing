import { guides } from './lib/neighbor-guides';
import type { MetadataRoute } from "next";
import { getBlogIndex } from "./lib/blog-index";
import { PAGE_UPDATED, SITE, updatedAt } from "./lib/seo";
import { SNAPSHOT_DATE } from "./lib/rank-records";
import { PLACE_RANK_GENERATED } from "./lib/place-rank-cases";
import { SNS_STORE_ENABLED } from "./lib/feature-flags";
import { PHOTO_UPDATED } from './lib/photo-seo';
import { PHOTO_PORTFOLIOS } from "./lib/photo-portfolios";
import { RESULT_CASES } from "./lib/result-cases";
import { INFLUENCER_REFS } from "./lib/influencer-distribution";
import { CLINIC_LINE_PAGES } from "./lib/clinic-homepage";
import { sitemapVideos } from "./lib/service-films";
import { GUIDES, GUIDE_HUB } from "./lib/guides";

const BASE = SITE.base;


export default function sitemap(): MetadataRoute.Sitemap {
  const blogIndex = getBlogIndex();
  const blogUpdated = updatedAt("/blog", ...blogIndex.map(post => post.date));
  // 실제 수정일을 모르는 페이지에는 날짜를 생략한다. 빌드 시각은 콘텐츠 수정일이 아니다.
  const lm = (path: string): Date | undefined =>
    PAGE_UPDATED[path] ? new Date(PAGE_UPDATED[path]) : undefined;
  // 순위 데이터가 따로 갱신되는 네 페이지는 그 데이터 날짜까지 같이 본다 (updatedAt · 2026-09-20 · 요청 69 · 09-21 요청 70 에 portfolio · cases 추가).

  const allStaticPages: MetadataRoute.Sitemap = [
    { url: BASE,                              lastModified: lm("/"), changeFrequency: "weekly",  priority: 1.0 },
    { url: `${BASE}/about`,                   lastModified: lm("/about"), changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/services`,                lastModified: lm("/services"), changeFrequency: "monthly", priority: 0.9 },
    { url: `${BASE}/services/cafe`,           lastModified: lm("/services/cafe"), changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/services/clinic`,         lastModified: lm("/services/clinic"), changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/services/clinic/medical-ad-guide`, lastModified: lm("/services/clinic/medical-ad-guide"), changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/services/beauty`,         lastModified: lm("/services/beauty"), changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/services/restaurant`,     lastModified: lm("/services/restaurant"), changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/services/photo`,          lastModified: lm("/services/photo"), changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/services/photo/price`,    lastModified: lm("/services/photo/price"), changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/services/photo/food`,     lastModified: lm("/services/photo/food"), changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE}/services/photo/stay`,     lastModified: lm("/services/photo/stay"), changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE}/services/academy`,        lastModified: lm("/services/academy"), changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/services/shopping`,       lastModified: lm("/services/shopping"), changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/services/blog-marketing`, lastModified: lm("/services/blog-marketing"), changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/services/powercontents`, lastModified: lm("/services/powercontents"), changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/services/naver-ads`,      lastModified: lm("/services/naver-ads"), changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/services/kakaomap`,       lastModified: lm("/services/kakaomap"), changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/services/blog-design`,    lastModified: lm("/services/blog-design"), changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/services/review-marketing`,         lastModified: lm("/services/review-marketing"), changeFrequency: "monthly", priority: 0.9 },
    { url: `${BASE}/services/review`,       lastModified: lm("/services/review"), changeFrequency: "monthly", priority: 0.9 },
    { url: `${BASE}/services/google-business-profile`, lastModified: lm("/services/google-business-profile"), changeFrequency: "monthly", priority: 0.9 },
    { url: `${BASE}/services/place`,          lastModified: new Date(updatedAt("/services/place", SNAPSHOT_DATE)), changeFrequency: "monthly", priority: 0.9 },
    { url: `${BASE}/services/instagram`,      lastModified: lm("/services/instagram"), changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/services/homepage`,        lastModified: lm("/services/homepage"), changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/services/homepage/tax`,    lastModified: lm("/services/homepage/tax"), changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE}/services/homepage/clinic`, lastModified: lm("/services/homepage/clinic"), changeFrequency: "monthly", priority: 0.8 },
    // 병원 홈페이지 하위 쪽 (TR-0080) · priority 는 세무 하위 쪽과 같은 관례 0.7. 순위를 올리는 값이 아니라 사이트 안 상대 비중 힌트다
    ...CLINIC_LINE_PAGES.filter((p) => p.path !== "/services/homepage/clinic").map((p) => ({ url: `${BASE}${p.path}`, lastModified: lm(p.path), changeFrequency: "monthly" as const, priority: 0.7 })),
    { url: `${BASE}/services/detail-page`,     lastModified: lm("/services/detail-page"), changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/services/persuasion`,      lastModified: lm("/services/persuasion"), changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE}/services/detail-page/reference`,       lastModified: lm("/services/detail-page/reference"), changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE}/services/cafe-distribution`,           lastModified: lm("/services/cafe-distribution"), changeFrequency: "weekly",  priority: 0.9 },
    { url: `${BASE}/services/cafe-distribution/reference`, lastModified: lm("/services/cafe-distribution/reference"), changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE}/services/influencer-distribution`, lastModified: lm("/services/influencer-distribution"), changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE}/services/influencer-distribution/reference`, lastModified: lm("/services/influencer-distribution/reference"), changeFrequency: "weekly", priority: 0.8, images: INFLUENCER_REFS.map((r) => BASE + r.image) },
    { url: `${BASE}/services/blog-exposure`, lastModified: lm("/services/blog-exposure"), changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/neighbor`, lastModified: lm("/neighbor"), changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE}/studio`,                  lastModified: lm("/studio"), changeFrequency: "weekly",  priority: 0.9 },
    { url: `${BASE}/studio/guide`,            lastModified: lm("/studio/guide"), changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE}/kakao-sender`,            lastModified: lm("/kakao-sender"), changeFrequency: "weekly",  priority: 0.8 },
    { url: `${BASE}/sns`,                     lastModified: lm("/sns"), changeFrequency: "weekly",  priority: 0.9 },
    { url: `${BASE}/portfolio`,               lastModified: new Date(updatedAt("/portfolio", PLACE_RANK_GENERATED)), changeFrequency: "weekly",  priority: 0.9 },
    { url: `${BASE}/cases`,                   lastModified: new Date(updatedAt("/cases", PLACE_RANK_GENERATED)), changeFrequency: "weekly",  priority: 0.8 },
    { url: `${BASE}/cases/place-rank`,        lastModified: new Date(updatedAt("/cases/place-rank", PLACE_RANK_GENERATED)), changeFrequency: "weekly",  priority: 0.8 },
    { url: `${BASE}/contact`,                 lastModified: lm("/contact"), changeFrequency: "monthly", priority: 0.9 },
    { url: `${BASE}/free-check`,              lastModified: lm("/free-check"), changeFrequency: "monthly", priority: 0.9 },
    { url: `${BASE}/process`,                 lastModified: lm("/process"), changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE}/faq`,                     lastModified: lm("/faq"), changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/blog`,                    lastModified: blogUpdated ? new Date(blogUpdated) : undefined, changeFrequency: "weekly",  priority: 0.7 },
    ...[GUIDE_HUB, ...GUIDES].map((g) => ({ url: `${BASE}${g.path}`, lastModified: lm(g.path), changeFrequency: "monthly" as const, priority: 0.8 })),
    { url: `${BASE}/location`,                lastModified: lm("/location"), changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE}/location/gyeonggi`,       lastModified: lm("/location/gyeonggi"), changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/location/seoul`,          lastModified: lm("/location/seoul"), changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/location/incheon`,        lastModified: lm("/location/incheon"), changeFrequency: "monthly", priority: 0.8 },
  ];

  // SNS 부스트 스토어를 감춘 동안에는 사이트맵에서도 뺀다 (app/lib/feature-flags.ts).
  // 화면은 404 를 주고 robots 는 차단하므로 사이트맵에 남겨두면 서로 어긋난 신호가 된다.
  const staticPages: MetadataRoute.Sitemap = SNS_STORE_ENABLED
    ? allStaticPages
    : allStaticPages.filter((page) => page.url !== `${BASE}/sns`);


  // /admin 발행 글 + 기존 정적 글을 함께 포함한다 (getBlogIndex 참고)
  const blogPages: MetadataRoute.Sitemap = blogIndex.map((post) => ({
    url: `${BASE}/blog/${post.slug}`,
    lastModified: new Date(updatedAt(`/blog/${post.slug}`, post.date)),
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  const photoPages: MetadataRoute.Sitemap = PHOTO_PORTFOLIOS.map((item) => ({
    url: `${BASE}/services/photo/${item.type}/${item.id}`,
    lastModified: new Date(PHOTO_UPDATED),
    images: item.images.map((image) => BASE + image.src),
    changeFrequency: 'monthly',
    priority: 0.6,
  }));
  // 가상 시안(sample) 은 사이트맵에 올리지 않는다 · 사례 자료에 실제 수정일이 없어 날짜는 생략한다 (위 lm 과 같은 방침)
  const resultCasePages: MetadataRoute.Sitemap = RESULT_CASES.filter((c) => !c.sample).map((c) => ({
    url: `${BASE}/portfolio/cases/${c.id}`,
    changeFrequency: "monthly",
    priority: 0.7,
  }));
  return [...staticPages.map((page) => ({ ...page, videos: sitemapVideos(page.url) })), ...guides.map(g=>({url:BASE+g.path})), ...blogPages, ...photoPages, ...resultCasePages];
}
