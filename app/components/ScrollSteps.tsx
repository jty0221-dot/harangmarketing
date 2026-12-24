'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

export type ScrollStep = { title: string; body: ReactNode; icon: ReactNode };

/**
 * 스크롤에 맞춰 지금 읽는 단계가 바뀌는 과정 구역.
 *
 * 넓은 화면에서는 왼쪽 번호판이 붙어 있고 오른쪽 글이 지나가며, 화면 가운데에 온 단계가 켜진다.
 * 좁은 화면에서는 번호가 붙은 평범한 목록이다 (붙어 있는 판을 둘 자리가 없다).
 * 글은 처음부터 전부 HTML 에 있다. 움직임은 색과 투명도뿐이라 움직임 줄이기 설정에서도 그대로 읽힌다.
 * 아이콘은 서버에서 그린 것을 받는다 (함수는 서버에서 클라이언트로 넘길 수 없다).
 */
export default function ScrollSteps({ steps, unit = '가지' }: { steps: ScrollStep[]; unit?: string }) {
  const [active, setActive] = useState(0);
  const items = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.step));
      },
      { rootMargin: '-45% 0px -45% 0px' }, // 화면 가운데 띠에 들어온 단계
    );
    items.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[200px_minmax(0,1fr)] gap-6 lg:gap-10">
      <div className="hidden lg:block" aria-hidden="true">
        <div className="sticky top-32">
          <p className="text-[88px] leading-none font-black tracking-tight tabular-nums text-[var(--w-primary)]">
            {String(active + 1).padStart(2, '0')}
          </p>
          <p className="mt-2 text-sm font-semibold text-gray-500">
            {steps.length}{unit} 중 {active + 1}번째
          </p>
          <div className="mt-5 flex gap-1.5">
            {steps.map((s, i) => (
              <span key={s.title} className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${i <= active ? 'bg-[var(--w-primary)]' : 'bg-gray-200'}`} />
            ))}
          </div>
          <p className="mt-5 text-base font-bold leading-snug text-gray-900 [word-break:keep-all]">{steps[active].title}</p>
        </div>
      </div>

      <ol className="space-y-4">
        {steps.map((s, i) => (
          <li
            key={s.title}
            data-step={i}
            ref={(el) => { items.current[i] = el; }}
            className={`rounded-2xl border bg-white p-5 md:p-6 shadow-sm transition-[opacity,border-color] duration-300 lg:min-h-[28vh] lg:px-8 lg:flex lg:flex-col lg:justify-center ${
              i === active ? 'border-gray-200 lg:border-[var(--w-primary)]' : 'border-gray-200 lg:opacity-50'
            }`}
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="w-9 h-9 rounded-xl bg-[var(--w-primary)] shadow-sm flex items-center justify-center shrink-0">{s.icon}</div>
              <h3 className="text-base md:text-lg lg:text-xl font-bold text-gray-900">
                <span className="mr-2 text-xs font-black tabular-nums text-blue-600 lg:hidden">{String(i + 1).padStart(2, '0')}</span>
                {s.title}
              </h3>
            </div>
            <p className="text-sm md:text-[15px] lg:text-base leading-relaxed text-gray-600">{s.body}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
