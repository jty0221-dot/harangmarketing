import type { Metadata } from "next";
import Link from "next/link";
import { Check, Images, KeyRound, LayoutGrid, MessageCircle } from "lucide-react";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import JsonLd from "../../components/JsonLd";
import FaqAccordion from "../../components/FaqAccordion";
import { SITE, breadcrumbLd, faqLd, howToLd, updatedAt, webPageLd } from "../../lib/seo";
import { STUDIO } from "../../lib/studio";
import { GUIDE_FAQ, GUIDE_KEY, GUIDE_MORE, GUIDE_RESULTS, GUIDE_STEPS } from "../../lib/studio-guide";

const PATH = "/studio/guide";
const URL = `${SITE.base}${PATH}`;
const TITLE = "하랑 스튜디오 사용법";
const DESC = "사진 넣기부터 강도 고르기, 저장, 결과 확인까지 하랑 스튜디오 쓰는 법을 실제 화면으로 안내합니다.";

export const metadata: Metadata = {
  title: `${TITLE} | 사진 세탁 여섯 단계`,
  description: DESC,
  alternates: { canonical: URL },
  openGraph: {
    type: "article",
    title: TITLE,
    description: DESC,
    url: URL,
    images: [{ url: "/studio/og-studio.png", width: 1080, height: 1080, alt: "하랑 스튜디오" }],
  },
};

const LD = [
  webPageLd({ path: PATH, name: TITLE, description: DESC, dateModified: updatedAt(PATH) }),
  howToLd({ path: PATH, name: "하랑 스튜디오로 사진 한꺼번에 정리하는 법", description: DESC, steps: GUIDE_STEPS.map((s) => ({ name: s.title, text: s.desc })) }),
  faqLd(GUIDE_FAQ, URL),
  breadcrumbLd([{ name: "홈", path: "/" }, { name: "하랑 스튜디오", path: "/studio" }, { name: "사용법", path: PATH }]),
];

function Shot({ src, alt, eager }: { src: string; alt: string; eager?: boolean }) {
  return (
    <img
      src={`/studio/${src}`}
      alt={alt}
      width={1150}
      height={760}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      className="block h-auto w-full rounded-xl ring-1 ring-gray-200"
    />
  );
}

function Points({ items }: { items: string[] }) {
  return (
    <ul className="mt-4 space-y-2">
      {items.map((p) => (
        <li key={p} className="flex items-start gap-2 text-sm leading-relaxed text-gray-700">
          <Check size={16} className="mt-0.5 shrink-0 text-blue-600" strokeWidth={2.5} />
          {p}
        </li>
      ))}
    </ul>
  );
}

export default function StudioGuidePage() {
  return (
    <>
      <JsonLd data={LD} />
      <Header />
      <main className="pt-[104px] md:pt-[108px]">
        <section className="bg-slate-50 py-10 md:py-14">
          <div className="mx-auto max-w-5xl px-4 md:px-6 lg:px-8">
            <Link href="/studio" className="inline-flex min-h-11 items-center text-sm font-bold text-blue-700 hover:underline">
              하랑 스튜디오
            </Link>
            <h1 className="w-section-title mt-1 text-gray-900">하랑 스튜디오 사용법</h1>
            <p className="speakable mt-4 max-w-2xl text-[15px] leading-relaxed text-gray-600 md:text-base">
              사진을 넣고, 강도를 고르고, 시작을 누르면 됩니다. 아래 순서대로 한 번만 따라 해 보세요.
              그림에서 빨간 테두리가 누르거나 확인할 곳입니다.
            </p>
            <video
              src="/studio/guide.mp4"
              poster="/studio/guide-poster.webp"
              aria-label="하랑 스튜디오 사용법 영상. 소리 없이 자막으로 설명합니다"
              width={1920}
              height={1080}
              controls
              muted
              playsInline
              preload="none"
              className="mt-7 block h-auto w-full rounded-2xl bg-white shadow-sm ring-1 ring-gray-200"
            />
            <p className="mt-2 text-xs text-gray-600">소리 없이 자막으로 설명하는 영상입니다</p>
          </div>
        </section>

        <section className="bg-white py-10 md:py-16">
          <div className="mx-auto max-w-5xl px-4 md:px-6 lg:px-8">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--w-primary)] shadow-sm">
                <Images size={16} className="text-white" strokeWidth={2.5} />
              </div>
              <h2 className="w-section-title text-gray-900">사진 정리 여섯 단계</h2>
            </div>
            <ol className="space-y-6 md:space-y-8">
              {GUIDE_STEPS.map((s, i) => (
                <li key={s.id} id={s.id} className="scroll-mt-28 overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-200">
                  <div className="grid grid-cols-1 lg:grid-cols-[2fr_3fr]">
                    <div className="p-5 md:p-7">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--w-primary)] text-sm font-black text-white">{i + 1}</span>
                      <h3 className="mt-3 text-lg font-black text-gray-900 md:text-xl">{s.title}</h3>
                      <p className="mt-2 text-[15px] leading-relaxed text-gray-600">{s.desc}</p>
                      <Points items={s.points} />
                    </div>
                    <div className="bg-gray-50 p-3 md:p-5">
                      <Shot src={s.shot} alt={s.alt} eager={i === 0} />
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="results" className="scroll-mt-24 bg-slate-50 py-10 md:py-16">
          <div className="mx-auto max-w-5xl px-4 md:px-6 lg:px-8">
            <h2 className="w-section-title text-gray-900">돌리면 이렇게 바뀝니다</h2>
            <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-gray-600">예시로 만든 사진을 프로그램에 실제로 넣은 결과입니다.</p>
            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6">
              {GUIDE_RESULTS.map((r) => (
                <figure key={r.src} className="m-0 overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-200">
                  <img src={`/studio/${r.src}`} alt={r.alt} width={r.w} height={r.h} loading="lazy" decoding="async" className="block aspect-[2/1] w-full bg-[#f4f8fe] object-contain" />
                  <figcaption className="p-5">
                    <h3 className="font-black text-gray-900 md:text-lg">{r.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-gray-600">{r.desc}</p>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        <section id="key" className="scroll-mt-24 bg-gray-50 py-10 md:py-16">
          <div className="mx-auto max-w-5xl px-4 md:px-6 lg:px-8">
            <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-[2fr_3fr] lg:gap-10">
              <div>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--w-primary)] shadow-sm">
                  <KeyRound size={16} className="text-white" strokeWidth={2.5} />
                </div>
                <h2 className="w-section-title mt-3 text-gray-900">{GUIDE_KEY.title}</h2>
                <p className="mt-3 text-[15px] leading-relaxed text-gray-600">{GUIDE_KEY.desc}</p>
                <Points items={GUIDE_KEY.points} />
                <Link href="/studio#price" className="mt-4 inline-flex min-h-11 items-center text-sm font-bold text-blue-700 hover:underline">가격 보기</Link>
              </div>
              <Shot src={GUIDE_KEY.shot} alt={GUIDE_KEY.alt} />
            </div>
          </div>
        </section>

        <section className="bg-white py-10 md:py-16">
          <div className="mx-auto max-w-5xl px-4 md:px-6 lg:px-8">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--w-primary)] shadow-sm">
                <LayoutGrid size={16} className="text-white" strokeWidth={2.5} />
              </div>
              <h2 className="w-section-title text-gray-900">다른 일은 이 메뉴에서</h2>
            </div>
            <dl className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {GUIDE_MORE.map((m) => (
                <div key={m.menu} className="rounded-2xl bg-gray-50 p-5 ring-1 ring-gray-200">
                  <dt className="font-black text-gray-900">{m.menu}</dt>
                  <dd className="mt-1.5 text-sm leading-relaxed text-gray-600">{m.use}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <FaqAccordion items={GUIDE_FAQ} title="자주 묻는 질문" />

        <section className="bg-slate-50 py-12 md:py-16">
          <div className="mx-auto max-w-3xl px-4 text-center md:px-6">
            <h2 className="w-section-title text-gray-900">막히는 화면이 있으면 보내 주세요</h2>
            <p className="mt-3 text-[15px] leading-relaxed text-gray-600">화면을 캡처해 카카오톡으로 보내 주시면 그 부분부터 봐드립니다. 아직 프로그램이 없으시면 무료 {STUDIO.trialCount}장 체험판도 여기서 받으실 수 있습니다.</p>
            <a href={SITE.kakaoChat} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--w-primary)] px-6 py-3.5 text-sm font-black text-white shadow-sm transition hover:bg-[var(--w-primary-strong)]">
              <MessageCircle size={16} strokeWidth={2.2} />
              카카오톡으로 물어보기
            </a>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
