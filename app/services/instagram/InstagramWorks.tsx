"use client";

import Image from "next/image";
import { useVisibleLoop } from "@/app/components/useVisibleLoop";

/* 하랑이 직접 만든 릴스와 카드뉴스. 원본은 본부장\인스타 (릴스공장\완성 · 발행큐\_jpg) 에 있다. */
const REELS = [
  "카페 하이라이트 첫 화면을 보여 주는 릴스",
  "동네 가게 홈페이지 시안을 보여 주는 릴스",
  "만두 가게 하이라이트 커버를 보여 주는 릴스",
  "자동차 업종 홈페이지 시안을 보여 주는 릴스",
];
const CARDS = [
  "플레이스에 늘어난 정보 칸을 정리한 카드뉴스",
  "가게 입구를 찾기 쉽게 안내하는 카드뉴스",
  "검색에서 빠지는 글을 다룬 카드뉴스",
  "식당 예약 칸 점검 사례를 담은 카드뉴스",
  "예약 버튼 연결을 점검하는 카드뉴스",
  "현장 사진이 없는 업체의 글감을 다룬 카드뉴스",
  "휴무 안내를 맞추는 법을 다룬 카드뉴스",
  "메뉴를 보여 주는 방법을 다룬 카드뉴스",
];

function Reel({ n, label }: { n: number; label: string }) {
  const video = useVisibleLoop();
  return (
    <video
      ref={video}
      muted
      loop
      playsInline
      preload="none"
      poster={`/instagram-ref/reel-${n}.jpg`}
      aria-label={label}
      className="block aspect-[9/16] w-full rounded-xl bg-gray-100 object-cover"
    >
      <source src={`/instagram-ref/reel-${n}.mp4`} type="video/mp4" />
    </video>
  );
}

export default function InstagramWorks() {
  return (
    <section className="py-14 md:py-20 bg-white" aria-labelledby="ig-works-title">
      <div className="max-w-4xl mx-auto px-4 md:px-6">
        <h2 id="ig-works-title" className="w-section-title text-gray-900">
          하랑이 직접 만든 릴스와 카드뉴스
        </h2>
        <p className="mt-4 text-sm md:text-base text-gray-600 leading-relaxed">
          기획부터 문구, 편집까지 안에서 만듭니다. 화면에 나온 가게 이름은 가리거나 가상 이름으로 바꿨습니다.
        </p>
        <ul className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
          {REELS.map((label, i) => (
            <li key={label}><Reel n={i + 1} label={label} /></li>
          ))}
        </ul>
        <ul className="mt-3 grid grid-cols-2 gap-3 md:mt-4 md:grid-cols-4 md:gap-4">
          {CARDS.map((alt, i) => (
            <li key={alt} className="relative aspect-[4/5] overflow-hidden rounded-xl border border-gray-200 bg-gray-50">
              <Image src={`/instagram-ref/card-${i + 1}.webp`} alt={alt} fill sizes="(max-width: 767px) 45vw, 210px" className="object-cover" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
