'use client';

import { useState } from 'react';

type Side = { src: string; label: string; date: string };

/**
 * 작업 전 · 후 그림을 한 자리에 겹쳐 놓고 손잡이로 넘겨 본다.
 * 두 그림은 같은 폭으로 위쪽부터 맞춘다. 길이가 다르면 긴 쪽 아래가 잘리므로 전체 그림 링크를 함께 둔다.
 * 손잡이는 range 입력이라 키보드(좌우 화살표)로도 움직인다.
 */
export default function BeforeAfterSlider({ before, after, ratio, alt }: { before: Side; after: Side; ratio: string; alt: string }) {
  const [pos, setPos] = useState(50);
  return (
    <div>
      <div className="relative mx-auto w-full max-w-[360px] overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm select-none" style={{ aspectRatio: ratio }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={after.src} alt={`${alt} 작업 후`} loading="lazy" className="absolute inset-0 h-full w-full object-cover object-top" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={before.src} alt={`${alt} 작업 전`} loading="lazy" className="absolute inset-0 h-full w-full object-cover object-top" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }} />
        <span className="absolute left-2.5 top-2.5 rounded-lg bg-gray-900 px-2.5 py-1 text-xs font-bold text-white">작업 전</span>
        <span className="absolute right-2.5 top-2.5 rounded-lg bg-[var(--w-primary)] px-2.5 py-1 text-xs font-bold text-white">작업 후</span>
        <span aria-hidden="true" className="absolute top-0 bottom-0 w-0.5 bg-white shadow-sm" style={{ left: `calc(${pos}% - 1px)` }}>
          <span className="absolute top-1/2 left-1/2 h-11 w-11 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-sm border border-gray-200 flex items-center justify-center text-[var(--w-primary)] text-sm font-black">↔</span>
        </span>
        <input
          type="range"
          min={0}
          max={100}
          value={pos}
          onChange={(e) => setPos(Number(e.target.value))}
          aria-label="작업 전과 작업 후 비교. 왼쪽으로 밀면 작업 후가 더 보입니다"
          className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
        />
      </div>
      <p className="mt-3 text-center text-xs md:text-[13px] text-gray-500">
        손잡이를 좌우로 밀어 보세요. 작업 전 {before.date} · 작업 후 {after.date}
      </p>
      <p className="mt-1 text-center text-xs md:text-[13px]">
        <a href={before.src} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center px-2 font-semibold text-blue-700 underline">작업 전 전체 그림</a>
        <a href={after.src} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center px-2 font-semibold text-blue-700 underline">작업 후 전체 그림</a>
      </p>
    </div>
  );
}
