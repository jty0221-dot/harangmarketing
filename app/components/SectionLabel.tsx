import type { ReactNode } from "react";

/**
 * 구역 제목 위 한 줄. 홈 app/home.module.css 의 .label 과 같은 모양이다.
 * 한 구역에 하나만 두고, 제목만으로 충분하면 쓰지 않는다. 훅이 없어 서버 · 클라이언트 어디서든 쓴다.
 */
export default function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-center gap-2.5 mb-3 text-[13px] min-[851px]:text-[15px] font-bold tracking-[-.03em] text-[var(--w-primary-heavy)] before:content-[''] before:w-[26px] before:h-0.5 before:bg-current">
      {children}
    </p>
  );
}
