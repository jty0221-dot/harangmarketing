import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Footer from "../components/Footer";
import Header from "../components/Header";
import JsonLd from "../components/JsonLd";
import { GUIDES, GUIDE_HUB } from "../lib/guides";
import { breadcrumbLd, itemListLd, ogImage, updatedAt, webPageLd } from "../lib/seo";

export const metadata: Metadata = {
  title: GUIDE_HUB.title,
  description: GUIDE_HUB.desc,
  alternates: { canonical: GUIDE_HUB.url },
  openGraph: { title: GUIDE_HUB.title, description: GUIDE_HUB.desc, url: GUIDE_HUB.url, images: [ogImage(GUIDE_HUB.title)] },
};

export default function Page() {
  return (
    <>
      <JsonLd data={[
        webPageLd({ path: GUIDE_HUB.path, name: GUIDE_HUB.title, description: GUIDE_HUB.desc, type: "CollectionPage", dateModified: updatedAt(GUIDE_HUB.path) }),
        itemListLd({ path: GUIDE_HUB.path, name: "고르는 법", items: GUIDES.map((g) => ({ name: g.h1, path: g.path, description: g.desc })) }),
        breadcrumbLd([{ name: "홈", path: "/" }, { name: "고르는 법", path: GUIDE_HUB.path }]),
      ]} />
      <Header />
      <main className="pt-[104px] md:pt-[108px]">
        <section className="bg-[var(--w-blue-99)] py-12 md:py-16">
          <div className="mx-auto max-w-5xl px-4 md:px-6 lg:px-8">
            <h1 className="w-section-title text-gray-900">업체를 고르기 전에 볼 기준</h1>
            <p className="speakable mt-4 max-w-3xl text-base md:text-lg leading-relaxed text-gray-700">{GUIDE_HUB.desc}</p>
            <div className="mt-8 grid grid-cols-1 gap-4 md:mt-10 md:grid-cols-2 md:gap-6">
              {GUIDES.map((g) => (
                <Link key={g.path} href={g.path} className="group flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition-colors hover:border-[var(--w-primary)] md:p-6">
                  <span className="relative -mx-5 -mt-5 mb-5 block aspect-video bg-[var(--w-primary)] md:-mx-6 md:-mt-6">
                    <Image src={g.film === "rank" ? "/rank-sets-m.webp" : `/film-${g.film}.jpg`} alt="" fill sizes="(max-width: 767px) 92vw, 480px" className="object-cover" />
                  </span>
                  <span className="text-sm font-bold text-blue-700">{g.short}</span>
                  <h2 className="mt-2 text-base md:text-lg font-bold text-gray-900">{g.h1}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-gray-600">{g.intro}</p>
                  <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-bold text-blue-700">비교표 보기 <ArrowRight size={14} /></span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
