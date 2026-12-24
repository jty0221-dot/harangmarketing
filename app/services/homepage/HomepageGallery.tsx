"use client";

import { useEffect, useState } from "react";
import { ExternalLink } from "lucide-react";
import { HP_DRAFTS, HP_GROUPS, HP_PICKS, hpDemoUrl, hpThumb } from "../../lib/homepage-portfolio";
import { GA_EVENTS } from "../../components/Analytics";

/** 시안 여섯 개. 광고 링크의 ?group=medical · ?q=피부과 로 들어오면 그 업종 시안을 여섯 개까지 보여 준다 */
export default function HomepageGallery() {
  const [shown, setShown] = useState(HP_PICKS);

  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    const g = HP_GROUPS.find((x) => x.key === sp.get("group"))?.key;
    const q = (sp.get("q") ?? "").trim().slice(0, 30).toLowerCase();
    if (!g && !q) return;
    const hit = HP_DRAFTS.filter((d) => (!g || d.group === g) && (!q || `${d.name} ${d.industry}`.toLowerCase().includes(q))).slice(0, HP_PICKS.length);
    queueMicrotask(() => {
      if (hit.length) setShown(hit);
      // 광고 링크는 #gallery 를 붙일 수 없다 (플랫폼이 뒤에 추적 값을 붙인다) → 업종으로 열리면 갤러리로 내려 준다
      document.getElementById("gallery")?.scrollIntoView({ block: "start" });
    });
  }, []);

  return (
    <div className="mt-10 mb-12">
      <h3 className="text-xl font-bold md:text-2xl" style={{ color: "var(--w-label-strong)" }}>이런 화면으로 만들어 드립니다</h3>
      <p className="w-body-2 mt-2 mb-5" style={{ color: "var(--w-label-alt)" }}>
        시안 화면이며 업체명과 사진은 가상입니다. 다른 업종은 상담할 때 맞는 시안을 함께 고릅니다.
      </p>
      <ul aria-label="홈페이지 시안" tabIndex={0} className="relative flex snap-x snap-mandatory gap-4 overflow-x-auto scrollbar-hide pb-2 sm:grid sm:grid-cols-2 sm:overflow-visible lg:grid-cols-3">
        {shown.map((d) => (
          <li key={d.slug} className="w-[82%] shrink-0 snap-start sm:w-auto">
            <a
              href={hpDemoUrl(d.slug)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => GA_EVENTS.demoView(d.slug)}
              className="group block h-full overflow-hidden rounded-2xl bg-white shadow-sm transition-shadow hover:shadow-[var(--w-shadow-md)]"
            >
              <div className="aspect-[16/10] w-full overflow-hidden" style={{ background: "var(--w-cn-98)" }}>
                {/* eslint-disable-next-line @next/next/no-img-element -- 이미 만든 캡처를 그대로 쓴다 */}
                <img src={hpThumb(d.slug)} alt={`${d.industry} 홈페이지 시안 PC 화면`} width={1280} height={800} loading="lazy"
                  className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]" />
              </div>
              <p className="flex items-center justify-between gap-3 px-5 py-4 text-base font-bold" style={{ color: "var(--w-label-strong)" }}>
                {d.industry}
                <span className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold" style={{ color: "var(--w-primary)" }}>
                  시안 보기 <ExternalLink size={13} strokeWidth={2.5} />
                </span>
              </p>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
