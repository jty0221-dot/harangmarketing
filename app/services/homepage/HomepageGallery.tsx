"use client";

import { useEffect, useState } from "react";
import { ExternalLink } from "lucide-react";
import { HP_DRAFTS, HP_GROUPS, HP_PICKS, hpDemoUrl, hpThumb } from "../../lib/homepage-portfolio";
import { GA_EVENTS } from "../../components/Analytics";

type Item = { slug: string; label: string; href: string; pc: string; phone?: string };

/** 처음에 보이는 여섯 개 (2026-12-26). 그림은 public/hp-best 의 실제 시안 화면이다 */
const BEST: Item[] = ([
  ["stay", "숙소", "/sian/best/stay.html"], ["arch", "건축사무소", "/sian/best/arch.html"], ["bread", "베이커리", "/sian/best/bread.html"],
  ["car", "자동차", "/sian/premium/car/index.html"], ["fitness", "운동", "/sian/premium/fitness/index.html"], ["b2b", "제조", "/sian/premium/b2b/index.html"],
] as const).map(([slug, label, href]) => ({ slug, label, href, pc: `/hp-best/${slug}.webp`, phone: `/hp-best/${slug}-m.webp` }));

/** 광고 링크의 ?group=medical · ?q=피부과 로 들어오면 그 업종 시안을 여섯 개까지 보여 준다 */
export default function HomepageGallery() {
  const [shown, setShown] = useState(BEST);

  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    const g = HP_GROUPS.find((x) => x.key === sp.get("group"))?.key;
    const q = (sp.get("q") ?? "").trim().slice(0, 30).toLowerCase();
    if (!g && !q) return;
    const hit = HP_DRAFTS.filter((d) => (!g || d.group === g) && (!q || `${d.name} ${d.industry}`.toLowerCase().includes(q))).slice(0, HP_PICKS.length);
    queueMicrotask(() => {
      if (hit.length) setShown(hit.map((d) => ({ slug: d.slug, label: d.industry, href: hpDemoUrl(d.slug), pc: hpThumb(d.slug) })));
      // 광고 링크는 #gallery 를 붙일 수 없다 (플랫폼이 뒤에 추적 값을 붙인다) → 업종으로 열리면 갤러리로 내려 준다
      document.getElementById("gallery")?.scrollIntoView({ block: "start" });
    });
  }, []);

  return (
    <section id="gallery" className="mb-14 scroll-mt-28" aria-labelledby="gallery-title">
      <h2 id="gallery-title" className="w-section-title" style={{ color: "var(--w-label-strong)" }}>업종별 시안도 직접 열어 보세요</h2>
      <p className="w-body-2 mt-3 mb-6" style={{ color: "var(--w-label-alt)" }}>
        누르면 직접 움직여 보실 수 있습니다. 시안 화면이며 업체명과 사진은 가상입니다.
      </p>
      <ul aria-label="홈페이지 시안" className="grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-6">
        {shown.map((d) => (
          <li key={d.slug}>
            <a
              href={d.href}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => GA_EVENTS.demoView(d.slug)}
              className="group block h-full overflow-hidden rounded-2xl bg-white shadow-sm transition-shadow hover:shadow-[var(--w-shadow-md)]"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden" style={{ background: "var(--w-cn-98)" }}>
                {/* eslint-disable-next-line @next/next/no-img-element -- 이미 만든 캡처를 그대로 쓴다 */}
                <img src={d.pc} alt={`${d.label} 홈페이지 시안 PC 화면`} width={1440} height={900} loading="lazy" decoding="async"
                  className="h-full w-full object-cover object-top transition-transform duration-300 motion-safe:group-hover:scale-[1.03]" />
                {d.phone && (
                  /* eslint-disable-next-line @next/next/no-img-element -- 이미 만든 캡처를 그대로 쓴다 */
                  <img src={d.phone} alt={`${d.label} 홈페이지 시안 휴대폰 화면`} width={390} height={780} loading="lazy" decoding="async"
                    className="absolute bottom-0 right-[5%] h-[72%] w-auto translate-y-[6%] rounded-t-xl border-4 border-b-0 border-white shadow-[var(--w-shadow-md)]" />
                )}
              </div>
              <p className="flex items-center justify-between gap-3 px-5 py-4 text-base font-bold md:text-lg" style={{ color: "var(--w-label-strong)" }}>
                {d.label}
                <span className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold" style={{ color: "var(--w-primary)" }}>
                  시안 열기 <ExternalLink size={13} strokeWidth={2.5} aria-hidden />
                </span>
              </p>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
