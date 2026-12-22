import type { Metadata } from "next";
import { Download, ListChecks, MonitorSmartphone, ShieldAlert, Images, MessageCircle, MessageSquare, type LucideIcon } from "lucide-react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import FaqAccordion from "../components/FaqAccordion";
import { SITE, ogImage } from "../lib/seo";
import { NB, NB_CAUTIONS, NB_FAQ, NB_SHOTS, NB_STEPS, getNeighborRelease } from "../lib/neighbor";
import { FEEDBACK_KINDS } from "../lib/program-feedback";
import FeedbackForm from "./FeedbackForm";

const URL = `${SITE.base}/neighbor`;
const DESC = `네이버 블로그 서로이웃 신청과 이웃 정리를 도와주는 윈도우 프로그램. 무료 ${NB.trialCount}건 체험.`;

export const metadata: Metadata = {
  title: "하랑 이웃 매니저 내려받기",
  description: DESC,
  alternates: { canonical: URL },
  // 링크를 받은 분만 오는 페이지다. 검색에 내보내는 것은 대표가 정한다.
  robots: { index: false, follow: true },
  openGraph: { type: "website", title: "하랑 이웃 매니저 내려받기", description: DESC, url: URL, images: [ogImage("하랑 이웃 매니저")] },
};

/** WDS 기준. 단색 배경 + 흰 아이콘 (그라데이션 금지) */
function Heading({ icon: Icon, children }: { icon: LucideIcon; children: React.ReactNode }) {
  return (
    <div className="mb-6 flex items-center gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--w-primary)] shadow-sm">
        <Icon size={16} className="text-white" strokeWidth={2.5} aria-hidden />
      </div>
      <h2 className="text-xl font-black text-gray-900 md:text-2xl">{children}</h2>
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
                PC 에서 내려받기
              </a>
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

        <section className="bg-white py-10 md:py-16">
          <div className={wrap}>
            <Heading icon={ListChecks}>이렇게 시작합니다</Heading>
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
