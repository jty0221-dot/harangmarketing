import type { Metadata } from "next";
import { Download, ListChecks, MonitorSmartphone, ShieldAlert, Images, MessageCircle, MessageSquare, type LucideIcon } from "lucide-react";
import JsonLd from '../components/JsonLd';
import Header from "../components/Header";
import Footer from "../components/Footer";
import FaqAccordion from "../components/FaqAccordion";
import { SITE, ogImage } from "../lib/seo";
import { NB, NB_CAUTIONS, NB_FAQ, NB_SHOTS, NB_STEPS, getNeighborRelease } from "../lib/neighbor";
import { FEEDBACK_KINDS } from "../lib/program-feedback";
import FeedbackForm from "./FeedbackForm";

const plans = [
  { label: '1개월', days: 30, price: 5900 },
  { label: '3개월', days: 90, price: 15900 },
  { label: '6개월', days: 180, price: 29900 },
  { label: '1년', days: 365, price: 49000 },
];

const URL = `${SITE.base}/neighbor`;
const DESC = `네이버 블로그 서로이웃 신청과 이웃 정리를 도와주는 윈도우 프로그램. 신청 ${NB.trialCount}건 무료 체험, PC 1대 30일 5,900원부터. 설치 방법과 42초 사용 영상도 확인하세요.`;

export const metadata: Metadata = {
  title: "하랑 이웃 매니저 내려받기",
  description: DESC,
  alternates: { canonical: URL },
  robots: { index: true, follow: true },
  openGraph: { type: "website", title: "하랑 이웃 매니저 내려받기", description: DESC, url: URL, images: [ogImage("하랑 이웃 매니저")] },
};

/** WDS 기준. 단색 배경 + 흰 아이콘 (그라데이션 금지) */
function Heading({ icon: Icon, children }: { icon: LucideIcon; children: React.ReactNode }) {
  return (
    <div className="mb-6 flex items-center gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--w-primary)] shadow-sm">
        <Icon size={16} className="text-white" strokeWidth={2.5} aria-hidden />
      </div>
      <h2 className="w-section-subtitle text-gray-900">{children}</h2>
    </div>
  );
}

const wrap = "mx-auto max-w-5xl px-4 md:px-6 lg:px-8";

export default async function NeighborPage() {
  const release = await getNeighborRelease();
  const facts = [
    release.version && `버전 ${release.version}`,
    release.date,
    release.size,
    "윈도우 10 · 11",
  ].filter(Boolean);

  return (
    <>
      <JsonLd data={[
        { '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: NB.name, url: URL,
          operatingSystem: 'Windows 10, Windows 11', applicationCategory: 'BusinessApplication',
          softwareVersion: release.version ?? undefined, downloadUrl: release.downloadUrl,
          offers: plans.map(plan => ({ '@type': 'Offer', name: 'PC 1대 ' + plan.days + '일 이용권', price: plan.price, priceCurrency: 'KRW', url: URL + '#price' })) },
        { '@context': 'https://schema.org', '@type': 'VideoObject', name: '하랑 이웃 매니저 사용법',
          description: '업체 등록부터 신청 대상 확인과 오래된 신청 정리까지 예시 화면으로 안내합니다.',
          thumbnailUrl: SITE.base + '/neighbor/send.png', contentUrl: SITE.base + '/neighbor/guide.mp4',
          uploadDate: '2026-12-28T19:38:00+09:00', duration: 'PT42S', inLanguage: 'ko' }
      ]} />
      <Header />
      <main className="overflow-x-hidden pt-[104px] md:pt-[108px]">
        <section className="bg-gray-50 pb-12 pt-10 md:pb-16 md:pt-16">
          <div className={`${wrap} grid grid-cols-1 items-center gap-8 lg:grid-cols-2 lg:gap-10`}>
            <div className="min-w-0">
              <p className="inline-flex rounded-full bg-white px-3 py-1.5 text-xs font-bold text-[var(--w-primary)] ring-1 ring-gray-200">
                하랑마케팅이 만든 윈도우 프로그램
              </p>
              <h1 className="mt-4 text-[28px] font-black leading-[1.3] tracking-tight text-gray-900 [word-break:keep-all] md:text-[40px] md:leading-[1.25]">
                블로그 서로이웃,
                <br />
                <span className="text-[var(--w-primary)]">찾고 신청하고 정리까지</span>
              </h1>
              <p className="mt-4 text-[15px] leading-relaxed text-gray-600 [word-break:keep-all] md:text-base">
                하랑 이웃 매니저는 키워드로 블로그를 찾아 서로이웃을 신청하고, 답 없는 신청을 정리하도록 도와주는
                프로그램입니다. 여러 업체를 관리하신다면 업체마다 계정과 신청 글을 따로 두실 수 있습니다.
              </p>
              <a
                href={release.downloadUrl}
                className="mt-7 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[var(--w-primary)] px-6 text-sm font-black text-white shadow-sm transition hover:opacity-90 sm:w-auto"
              >
                <Download size={16} strokeWidth={2.2} aria-hidden />
                윈도우용 ZIP 내려받기
              </a>
              <div className="mt-4 flex flex-wrap gap-5 text-sm font-semibold text-[var(--w-primary)]">
                <a href="#guide">42초 사용법 보기</a><a href="#price">요금 보기 · 카카오톡 문의</a>
              </div>
              <p className="mt-3 text-xs text-gray-500">{facts.join(" · ")}</p>
              <p className="mt-4 flex items-start gap-2.5 rounded-xl bg-white px-4 py-3 text-sm text-gray-700 ring-1 ring-gray-200">
                <MonitorSmartphone size={18} className="mt-0.5 shrink-0 text-[var(--w-primary)]" strokeWidth={2} aria-hidden />
                <span className="min-w-0">
                  휴대폰에서는 쓸 수 없습니다. 정품키 없이 <span className="font-semibold text-gray-900">{NB.trialCount}건까지 무료로</span> 써 보실 수 있습니다.
                </span>
              </p>
            </div>
            <figure className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-200">
              {/* 실제 프로그램 화면 · 업체 이름은 가상 */}
              <img src={NB_SHOTS[0].src} alt="서로이웃 신청 화면. 오늘 보낼 수 있는 건수와 속도를 고르는 칸이 있다" width={1200} height={735} className="block h-auto w-full" />
              <figcaption className="border-t border-gray-100 px-4 py-3 text-xs text-gray-500">실제 프로그램 화면입니다. 업체 이름은 가상입니다.</figcaption>
            </figure>
          </div>
        </section>

        <section id="guide" className="scroll-mt-28 bg-white py-10 md:py-16">
          <div className={wrap}>
            <Heading icon={ListChecks}>42초로 보는 이웃 매니저 사용법</Heading>
            <video className="aspect-video w-full rounded-2xl bg-gray-900" controls playsInline preload="none" poster="/neighbor/send.png" aria-label="하랑 이웃 매니저 사용법, 자막이 있는 무음 영상" src="/neighbor/guide.mp4" />
            <p className="mb-6 mt-3 text-sm text-gray-600">소리 없이 자막으로 보는 영상입니다. 예시 업체를 사용했습니다.</p>
            <ol className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {NB_STEPS.map((s, i) => (
                <li key={s.step} className="rounded-2xl bg-gray-50 p-4 ring-1 ring-gray-200 md:p-5">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--w-primary)] text-xs font-black text-white">{i + 1}</span>
                  <p className="mt-3 text-sm font-bold text-gray-900">{s.step}</p>
                  <p className="mt-1 text-sm leading-relaxed text-gray-600 [word-break:keep-all]">{s.detail}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="bg-gray-50 py-10 md:py-16">
          <div className={wrap}>
            <Heading icon={Images}>화면 미리 보기</Heading>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {NB_SHOTS.slice(1).map((s) => (
                <figure key={s.src} className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-200">
                  <img src={s.src} alt={`${s.title} 화면`} width={1200} height={735} loading="lazy" className="block h-auto w-full" />
                  <figcaption className="border-t border-gray-100 p-4">
                    <span className="block text-sm font-bold text-gray-900">{s.title}</span>
                    <span className="mt-1 block text-sm leading-relaxed text-gray-600 [word-break:keep-all]">{s.caption}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-white py-10 md:py-16">
          <div className={wrap}>
            <Heading icon={ShieldAlert}>쓰기 전에 꼭 읽어 주세요</Heading>
            <ul className="space-y-3 rounded-2xl bg-gray-50 p-4 ring-1 ring-gray-200 md:p-6">
              {NB_CAUTIONS.map((c) => (
                <li key={c} className="flex gap-2.5 text-sm leading-relaxed text-gray-700 [word-break:keep-all]">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--w-primary)]" aria-hidden />
                  <span className="min-w-0">{c}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="price" className="scroll-mt-28 bg-white pb-12">
          <div className={wrap}>
            <div className="flex flex-wrap items-center justify-between gap-6 rounded-2xl bg-gray-50 p-6 md:p-8">
              <div className="max-w-xl">
                <h2 className="w-section-subtitle text-gray-900">PC 1대 기준 이용 요금</h2>
                <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {plans.map(plan => (
                    <li key={plan.days} className="rounded-xl bg-white p-3 ring-1 ring-gray-200">
                      <span className="text-sm text-gray-600">{plan.label} · {plan.days}일</span>
                      <div className="mt-1 text-lg font-bold text-gray-900">{plan.price.toLocaleString('ko-KR')}원</div>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-sm leading-relaxed text-gray-700">서로이웃 신청 30건을 무료로 써 보세요. 대상 모으기와 이웃 정리는 체험 건수에서 빠집니다.</p>
                <p className="mt-2 text-sm leading-relaxed text-gray-700">프로그램 왼쪽 ‘가격 · 구매 문의’에서 기간을 고르고 문의 문구를 복사해 카카오톡으로 보내 주세요. 받은 키는 ‘정품키 · 인증번호’에서 등록하세요. 네이버 비밀번호는 보내지 마세요.</p>
              </div>
              <a className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-[var(--w-primary)] px-5 font-bold text-white" href={SITE.kakaoChat} target="_blank" rel="noopener noreferrer"><MessageCircle size={18} aria-hidden />정품키 구매 문의</a>
            </div>
          </div>
        </section>

        <section id="feedback" className="scroll-mt-28 bg-gray-50 py-10 md:py-16">
          <div className="mx-auto max-w-3xl px-4 md:px-6">
            <Heading icon={MessageSquare}>써 보시고 의견을 들려주세요</Heading>
            <p className="-mt-2 mb-5 text-sm leading-relaxed text-gray-600 [word-break:keep-all]">
              오류나 불편한 점, 있으면 좋겠다 싶은 기능을 편하게 적어 주세요. 로그인 없이 보내실 수 있습니다.
            </p>
            <FeedbackForm kinds={FEEDBACK_KINDS} version={release.version ?? ""} />
            <a
              href={SITE.kakaoChat}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-gray-700 underline-offset-4 hover:underline"
            >
              <MessageCircle size={16} strokeWidth={2.2} aria-hidden />
              정품키 문의는 카카오톡 채널로 해 주세요
            </a>
          </div>
        </section>

        <FaqAccordion items={NB_FAQ} title="자주 묻는 질문" />
      </main>
      <Footer />
    </>
  );
}
