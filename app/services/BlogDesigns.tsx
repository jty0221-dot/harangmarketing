import Image from "next/image";

/* 홈페이지형 블로그 디자인 실물. 포트폴리오 원본 화면에서 상호 · 전화 · 주소를 지운 것만 쓴다
   (만드는 곳 : 본부장\\홈페이지\\서비스영상_시네틱_20261224\\bskin.py). */
const DESIGNS = [
  ["interior", "인테리어"],
  ["estate", "부동산"],
  ["rentcar", "렌터카"],
  ["golf", "해외 골프 여행"],
  ["office", "공유오피스"],
  ["stay", "숙소"],
  ["clean", "청소"],
  ["logistics", "물류"],
  ["carcare", "자동차 관리"],
  ["curtain", "전동 커튼"],
  ["appliance", "가전 리퍼"],
  ["pet", "반려동물 제품"],
] as const;

export default function BlogDesigns() {
  return (
    <section className="border-t border-gray-100 bg-white py-14 md:py-20">
     <div className="mx-auto max-w-5xl px-4 md:px-6 lg:px-8">
      <h2 className="w-section-title text-gray-900">실제로 만든 홈페이지형 블로그</h2>
      <p className="mt-3 text-sm md:text-base text-gray-600 leading-relaxed">
        협력 디자이너와 만든 화면입니다. 업체명과 연락처는 지우고 그 자리에 업종을 적었습니다.
      </p>
      <ul className="mt-8 grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-3">
        {DESIGNS.map(([file, label]) => (
          <li key={file} className="min-w-0">
            <div className="relative aspect-[16/8] overflow-hidden rounded-xl border border-gray-200 bg-gray-50">
              <Image
                src={`/blog-design-ref/${file}.webp`}
                alt={`${label} 홈페이지형 블로그 디자인`}
                fill
                sizes="(max-width: 1023px) 45vw, 320px"
                className="object-cover object-top"
              />
            </div>
            <p className="mt-2 text-sm font-semibold text-gray-800">{label}</p>
          </li>
        ))}
      </ul>
     </div>
    </section>
  );
}
