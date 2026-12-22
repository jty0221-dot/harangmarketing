'use client';

import { useState, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';

/**
 * 순위 카드 나머지를 접어 두는 자리 (651px 이상에서만 접힌다).
 * 접혀 있어도 카드는 문서에 그대로 있고 높이만 0 이다. 지우거나 숨기지 않는다.
 * 650px 이하에서는 이 상자가 풀려서(contents) 카드가 가로 줄에 같이 선다.
 */
export default function RankCardsFold({ label, children }: { label: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <div id="rank-cards-rest" className={`max-[650px]:contents ${open ? '' : 'min-[651px]:max-h-0 min-[651px]:overflow-hidden'}`}>
        {children}
      </div>
      <button
        type="button"
        aria-expanded={open}
        aria-controls="rank-cards-rest"
        onClick={() => setOpen(v => !v)}
        className="hidden min-[651px]:flex items-center gap-1.5 mx-auto mt-6 min-h-12 px-5 rounded-xl border border-[var(--w-line-strong)] bg-white text-sm font-semibold text-[var(--w-label-strong)] hover:bg-[var(--w-bg-alt)] cursor-pointer"
      >
        {open ? '접기' : label}
        <ChevronDown size={16} className={open ? 'rotate-180' : ''} />
      </button>
    </>
  );
}
