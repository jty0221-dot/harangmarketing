import { HP_PICKS, hpThumb } from "../../lib/homepage-portfolio";
import s from "./DraftWall.module.css";

// 협력사와 함께 만들어 실제로 열린 홈페이지. 업체 이름과 로고는 지웠다 (홈페이지공장\partner_cover.py)
const PARTNERS = ["studio", "golf", "realestate", "translation", "edu", "bio"].map((id) => ({ slug: id, src: `/hp-partners/${id}.jpg` }));

/**
 * 홈페이지 제작 쪽 첫 화면. 연출 클립 대신 실제로 만든 시안 화면이 흐른다 (2026-12-23 대표 지시).
 * 그림은 시안 캡처(public/draft-hd) 그대로다. 시안의 업체명과 사진은 가상이다 (homepage-portfolio.ts).
 */
export default function DraftWall() {
  const drafts = HP_PICKS.map((d) => ({ slug: d.slug, src: hpThumb(d.slug) }));
  const rows = [PARTNERS, drafts];
  return (
    <figure className="m-0">
      <div
        role="img"
        aria-label={`실제로 만든 홈페이지 화면 ${PARTNERS.length}장과 시안 화면 ${drafts.length}장이 두 줄로 흐르는 그림`}
        className="relative overflow-hidden rounded-2xl shadow-sm bg-[#001536] aspect-[16/10]"
      >
        <div className={`${s.wall} absolute inset-0 flex flex-col justify-center gap-3.5`} aria-hidden="true">
          {rows.map((row, r) => (
            <div key={r} className={s.row} data-dir={r === 1 ? "back" : "go"}>
              {[...row, ...row].map((d, i) => (
                <div key={d.slug + i} className={`${r === 0 ? "w-[58vw] max-w-[400px] min-w-[220px]" : "w-[38vw] max-w-[250px] min-w-[140px]"} shrink-0 overflow-hidden rounded-lg bg-white shadow-sm`}>
                  <div className="flex h-4 items-center gap-1 bg-gray-100 px-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-gray-300" />
                    <span className="h-1.5 w-1.5 rounded-full bg-gray-300" />
                    <span className="h-1.5 w-1.5 rounded-full bg-gray-300" />
                  </div>
                  {/* eslint-disable-next-line @next/next/no-img-element -- 이미 만든 캡처를 그대로 쓴다 */}
                  <img src={d.src} alt="" width={1280} height={800} decoding="async" className="block h-auto w-full" />
                </div>
              ))}
            </div>
          ))}
        </div>
        <div className="absolute left-3 bottom-3 md:left-4 md:bottom-4 rounded-xl bg-white px-3.5 py-2 shadow-sm">
          <p className="text-[11px] md:text-xs font-semibold text-gray-500">협력 제작 사례</p>
          <p className="text-base md:text-xl font-black tracking-tight text-[var(--w-primary)]">실제로 열린 홈페이지</p>
        </div>
      </div>
      <figcaption className="mt-2 text-xs md:text-[13px] leading-relaxed text-gray-500 md:text-right">
        큰 줄은 협력사와 함께 만든 실제 홈페이지(협력 제작 사례)이고 업체 이름은 지웠습니다. 작은 줄은 하랑이 만든 시안이며 시안의 업체명과 사진은 가상입니다.
      </figcaption>
    </figure>
  );
}
