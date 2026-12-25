import { clinicQuote } from "../services/homepage/clinic-options";
import Film14 from "@/app/components/Film14";
import ServiceFilm from "@/app/components/ServiceFilm";
import Link from "next/link";
import { ArrowRight, Phone, ListChecks, Ban, Coins, ClipboardList, PackageCheck } from "lucide-react";
import Header from "./Header";
import Footer from "./Footer";
import AnswerBlock from "./AnswerBlock";
import FaqAccordion from "./FaqAccordion";
import JsonLd from "./JsonLd";
import { UNIT_PRICES } from "../lib/unit-prices";
import { SITE, ORG_ID, LOCAL_ID, faqLd, breadcrumbLd, webPageLd, updatedAt, howToLd, type FaqItem } from "../lib/seo";

/**
 * 키워드 하나 = 페이지 하나 (스킬 seo-99-website 2단계) 서비스 페이지 틀.
 * 2026-10-08 대표 지시 「구글이든 네이버든 키워드에 대해 상위노출」 · 블로그마케팅 · 파워컨텐츠 전용 페이지가 없어서 만들었다.
 * 글은 아론 초안 (원고검사 종료 0) 을 데이터로 넣고, 이 틀은 자리 · 구조화 데이터만 맡는다 (민수).
 * 금액은 데이터에 적지 않는다. prices 에 적힌 항목만 단가표(lib/unit-prices.ts)에서 그대로 읽어 온다 (C-35).
 */

export interface KeywordServiceData {
  path: string;
  badge: string;
  h1: string;
  intro: string;
  answer: { question: string; answer: string };
  facts: { label: string; value: string }[];
  serviceName: string;
  serviceDesc: string;
  includes?: { title: string; body: string }[];
  includesTitle?: string;
  steps?: { name: string; text: string }[];
  stepsTitle?: string;
  costFactors?: string[];
  /** 단가표(lib/unit-prices.ts) 항목 이름. 비용 칸에 그 줄을 그대로 보여 준다 */
  prices?: string[];
  never?: { title: string; body: string }[];
  report?: string;
  /** 빵부스러기 경로. 없으면 홈 › 서비스 › badge */
  crumbs?: { name: string; path: string }[];
  faqs: FaqItem[];
  faqTitle: string;
  ctaTitle: string;
  ctaBody: string;
  ctaHref: string;
  related: { label: string; href: string }[];
  /** 지역 쪽: 맡는 지역 이름. 없으면 대한민국 */
  areas?: string[];
  /** 안내 글이면 Service 대신 Article 로 알린다 */
  article?: boolean;
}

export default function KeywordServicePage({ d, children, top, media }: { d: KeywordServiceData; children?: React.ReactNode; /** 첫 화면 영상 자리 */ media?: React.ReactNode; /** 머리 바로 아래 (쉬운 풀이) */ top?: React.ReactNode }) {
  const opening = clinicQuote(d.path, "개원 홈페이지 제작");
  const renewal = clinicQuote(d.path, "기존 홈페이지 개편");
  /** 안내 글은 연출 영상 머리가 없어 제목 옆에 영상을 놓는다 */
  const filmHero = Boolean(d.article && media);
  const questions = d.faqs.filter(item=>item.q!==d.answer.question || item.a!==d.answer.answer);
  const prices = UNIT_PRICES.filter(row => d.prices?.includes(row.item));
  const URL = `${SITE.base}${d.path}`;
  const LD = [
    webPageLd({ path: d.path, name: d.h1, description: d.intro, dateModified: updatedAt(d.path) }),
    d.article ? {
      "@context": "https://schema.org",
      "@type": "Article",
      "@id": `${URL}#article`,
      headline: d.h1,
      description: d.intro,
      datePublished: updatedAt(d.path),
      dateModified: updatedAt(d.path),
      image: `${SITE.base}/og-image.png`,
      inLanguage: "ko-KR",
      author: { "@id": ORG_ID },
      publisher: { "@id": ORG_ID },
      mainEntityOfPage: { "@id": `${URL}#webpage` },
    } : {
      "@context": "https://schema.org",
      "@type": "Service",
      "@id": `${URL}#service`,
      name: d.serviceName,
      description: d.serviceDesc,
      serviceType: d.serviceName,
      provider: { "@id": ORG_ID },
      areaServed: d.areas ?? "대한민국",
      availableChannel: {
        "@type": "ServiceChannel",
        serviceUrl: URL,
        servicePhone: SITE.phoneIntl,
        serviceLocation: { "@id": LOCAL_ID },
      },
    },
    ...(d.steps?.length ? [howToLd({ path: d.path, name: d.stepsTitle ?? `${d.badge} 진행 순서`, description: `${d.badge}를 어떤 순서로 진행하는지 정리했습니다.`, steps: d.steps.map((s) => ({ name: s.name, text: s.text })) })] : []),
    faqLd(d.faqs, URL),
    breadcrumbLd(d.crumbs ?? [
      { name: "홈", path: "/" },
      { name: "서비스", path: "/services" },
      { name: d.badge, path: d.path },
    ]),
  ];

  return (
    <>
      <JsonLd data={LD} />
      <Header />
      <main className="pt-[104px] md:pt-[108px]">
        <Film14 path={d.path} consultHref={d.ctaHref} media={media ?? (d.path === "/services/blog-marketing" ? <ServiceFilm name="blog-marketing" /> : undefined)} />
        {/* 히어로 */}
        <section className="bg-[var(--w-blue-99)] py-12 md:py-16">
          <div className={filmHero ? "max-w-6xl mx-auto px-4 md:px-6 lg:px-8 lg:grid lg:grid-cols-2 lg:gap-x-10 lg:items-center" : "max-w-4xl mx-auto px-4 md:px-6 lg:px-8"}>
            <div className={filmHero ? "lg:self-end" : undefined}>
            <div className="inline-flex items-center gap-2 rounded-lg bg-white border border-gray-200 px-3 py-1.5 mb-6">
              <PackageCheck size={14} className="text-blue-700" strokeWidth={2.5} />
              <span className="text-xs md:text-[13px] font-bold text-blue-700">{d.badge}</span>
            </div>
            <h1 className="w-section-title text-gray-900 mb-5">{d.h1}</h1>
            </div>
            {filmHero && <div className="mb-6 lg:col-start-2 lg:row-start-1 lg:row-span-2 lg:mb-0">{media}</div>}
            <div className={filmHero ? "lg:self-start" : undefined}>
            <p className="speakable text-base md:text-lg text-gray-700 leading-relaxed mb-8 max-w-3xl">{d.intro}</p>
            <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3">
              {opening && renewal && <>
                <Link href={opening} className="inline-flex min-h-12 items-center justify-center rounded-xl bg-[var(--w-primary-strong)] px-5 py-3 font-bold text-white hover:bg-[var(--w-primary-heavy)]">개원 홈페이지 견적 받기</Link>
                <Link href={renewal} className="inline-flex min-h-12 items-center justify-center rounded-xl border border-[var(--w-primary-heavy)] bg-white px-5 py-3 font-bold text-blue-700">기존 사이트 개편 상담</Link>
              </>}
              <a
                href={SITE.kakaoChat}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-white border border-gray-200 px-5 py-3 md:px-6 md:py-3.5 text-sm md:text-base font-bold text-gray-900 ring-1 ring-gray-200 hover:bg-gray-100 transition-colors"
              >
                <Phone size={18} strokeWidth={2.5} />
                카카오톡으로 문의
              </a>
            </div>
            <p className="mt-4 text-sm">
              <Link href="/services#pricing" className="inline-flex items-center min-h-11 text-gray-700 underline underline-offset-4 hover:text-gray-900 transition-colors">
                항목별 비용 보기
              </Link>
            </p>
            </div>
          </div>
        </section>

        {top}

        <div id={questions.length ? undefined : "faq"} className="scroll-mt-28"><AnswerBlock question={d.answer.question} answer={d.answer.answer} facts={d.facts} /></div>

        {/* 포함 항목 */}
        {d.includes?.length ? <section className="py-14 md:py-20 bg-white">
          <div className="max-w-5xl mx-auto px-4 md:px-6 lg:px-8">
            <h2 className="w-section-title text-gray-900 mb-8 md:mb-10">{d.includesTitle ?? "무엇이 포함되나요"}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
              {d.includes.map((k, i) => (
                <div key={k.title} className="rounded-2xl border border-gray-200 bg-white p-5 md:p-6 shadow-sm">
                  {/* 안내 글은 번호, 지역 쪽은 제목만, 서비스 쪽은 아이콘 */}
                  {!d.areas && <div className="w-9 h-9 rounded-xl bg-[var(--w-primary)] shadow-sm flex items-center justify-center mb-4 text-sm font-black text-white">
                    {d.article ? i + 1 : <ListChecks size={16} className="text-white" strokeWidth={2.5} />}
                  </div>}
                  <h3 className="text-base md:text-lg font-bold text-gray-900 mb-2">{k.title}</h3>
                  <p className="text-sm text-gray-600 leading-relaxed">{k.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section> : null}

        {children}

        {/* 진행 순서 */}
        {d.steps?.length ? <section className="py-14 md:py-20 bg-gray-50">
          <div className="max-w-4xl mx-auto px-4 md:px-6 lg:px-8">
            <h2 className="w-section-title text-gray-900 mb-8 md:mb-10">{d.stepsTitle ?? "진행 순서"}</h2>
            <ol className="space-y-3 md:space-y-4">
              {d.steps.map((s, i) => (
                <li key={s.name} className="rounded-2xl border border-gray-200 bg-white p-4 md:p-6 shadow-sm">
                  <div className="flex items-start gap-3 md:gap-4">
                    <span className="w-9 h-9 rounded-xl bg-[var(--w-primary)] text-white text-sm font-black flex items-center justify-center shrink-0">{i + 1}</span>
                    <div className="min-w-0">
                      <h3 className="text-base md:text-lg font-bold text-gray-900 mb-1.5">{s.name}</h3>
                      <p className="text-sm text-gray-600 leading-relaxed">{s.text}</p>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section> : null}

        {/* 비용을 정하는 것 */}
        {d.costFactors?.length ? <section className="py-14 md:py-20 bg-white">
          <div className="max-w-4xl mx-auto px-4 md:px-6 lg:px-8">
            <div className="flex items-start gap-3 mb-6">
              <div className="w-9 h-9 rounded-xl bg-[var(--w-primary)] shadow-sm flex items-center justify-center shrink-0">
                <Coins size={16} className="text-white" strokeWidth={2.5} />
              </div>
              <h2 className="w-section-title text-gray-900">비용을 정하는 것</h2>
            </div>
            {prices.length > 0 && <>
              <dl className="grid gap-3 md:gap-4 sm:grid-flow-col sm:auto-cols-fr">
                {prices.map((row) => (
                  <div key={row.item} className="rounded-2xl border border-gray-200 bg-white p-5 md:p-6 shadow-sm">
                    <dt className="text-sm font-bold text-gray-700">{row.item}</dt>
                    <dd className="mt-2 text-xl md:text-2xl font-black text-gray-900">{row.price} <span className="text-sm font-semibold text-gray-600">{row.unit}</span></dd>
                    {row.note && <dd className="mt-2 text-sm text-gray-600 leading-relaxed">{row.note}</dd>}
                  </div>
                ))}
              </dl>
              <p className="mt-3 mb-6 text-sm text-gray-600">금액은 부가세 별도입니다.</p>
            </>}
            <ul className="space-y-3 mb-6">
              {d.costFactors.map((c) => (
                <li key={c} className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-700 leading-relaxed">{c}</li>
              ))}
            </ul>
            <Link
              href="/services#pricing"
              className="inline-flex items-center justify-center gap-1.5 min-h-11 px-4 rounded-xl bg-[var(--w-primary)] hover:bg-[var(--w-primary-strong)] text-white text-sm font-bold transition-colors"
            >
              항목별 단가 보기 <ArrowRight size={14} />
            </Link>
          </div>
        </section> : null}

        {/* 하지 않는 것 */}
        {d.never?.length ? <section className="py-14 md:py-20 bg-[var(--w-blue-99)]">
          <div className="max-w-5xl mx-auto px-4 md:px-6 lg:px-8">
            <h2 className="w-section-title text-gray-900 mb-8 md:mb-10">하지 않는 것</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5">
              {d.never.map((n) => (
                <div key={n.title} className="rounded-2xl bg-white border border-gray-200 ring-1 ring-gray-200 p-5 md:p-6">
                  <div className="w-9 h-9 rounded-xl bg-[var(--w-primary)] shadow-sm flex items-center justify-center mb-4">
                    <Ban size={16} className="text-white" strokeWidth={2.5} />
                  </div>
                  <h3 className="text-base md:text-lg font-bold text-gray-900 mb-2">{n.title}</h3>
                  <p className="text-sm text-gray-700 leading-relaxed">{n.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section> : null}

        {/* 결과 보고 · 없으면 관련 링크만 */}
        <section className="py-14 md:py-20 bg-white">
          <div className="max-w-4xl mx-auto px-4 md:px-6 lg:px-8">
            <div className="flex items-start gap-3 mb-4">
              <div className="w-9 h-9 rounded-xl bg-[var(--w-primary)] shadow-sm flex items-center justify-center shrink-0">
                <ClipboardList size={16} className="text-white" strokeWidth={2.5} />
              </div>
              <h2 className="w-section-title text-gray-900">{d.report ? "결과는 이렇게 보고합니다" : "이어서 볼 곳"}</h2>
            </div>
            {d.report && <p className="text-sm md:text-base text-gray-600 leading-relaxed max-w-3xl">{d.report}</p>}
            {d.related.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-2">
                {d.related.map((r) => (
                  <Link key={r.href} href={r.href} className="inline-flex items-center min-h-11 px-4 rounded-xl border border-gray-200 text-sm font-semibold text-gray-700 hover:border-[var(--w-primary)] hover:text-[var(--w-primary-strong)] transition-colors">
                    {r.label}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* 과목별 쪽이 `…/clinic#faq` 로 건너온다 (subject.tsx). 닻이 없으면 맨 위에 떨어진다 */}
        {questions.length > 0 && <div id="faq" className="scroll-mt-28">
          <FaqAccordion items={questions} title={d.faqTitle} subtitle="상담 전에 미리 확인해 보세요." showMoreHref="/faq" />
        </div>}

        {/* CTA */}
        <section className="py-14 md:py-16 bg-[var(--w-blue-99)]">
          <div className="max-w-4xl mx-auto px-4 md:px-6 lg:px-8 text-center">
            <h2 className="w-section-title text-gray-900 mb-4">{d.ctaTitle}</h2>
            <p className="text-sm md:text-base text-gray-700 leading-relaxed mb-8 max-w-2xl mx-auto">{d.ctaBody}</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                href={clinicQuote(d.path, "제작 범위 상담") ?? d.ctaHref}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--w-primary)] px-6 py-3.5 text-sm md:text-base font-bold text-white shadow-sm hover:bg-[var(--w-primary-strong)] transition-colors"
              >
                무료 상담 신청
                <ArrowRight size={18} strokeWidth={2.5} />
              </Link>
              <a
                href={`tel:${SITE.phone}`}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-white border border-gray-200 px-6 py-3.5 text-sm md:text-base font-bold text-gray-900 ring-1 ring-gray-200 hover:bg-gray-100 transition-colors"
              >
                <Phone size={18} strokeWidth={2.5} />
                {SITE.phone}
              </a>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
