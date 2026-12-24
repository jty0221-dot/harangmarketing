'use client';

import { useEffect, useRef } from 'react';

/** 화면에 들어왔을 때만 받고 도는 소리 없는 반복 영상. 움직임 줄이기 · 데이터 절약 설정이면 돌지 않고 첫 그림만 보인다. */
export function useVisibleLoop() {
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = video.current;
    if (!el) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    let visible = false;
    el.muted = true;
    const update = () => {
      if (!visible || document.hidden || motion.matches || connection?.saveData) {
        el.pause();
        return;
      }
      if (el.paused) void el.play().catch((e: DOMException) => { if (e.name === 'NotAllowedError') el.controls = true; });
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    }, { threshold: 0.2 });
    // 첫 그림과 글이 먼저 뜬 다음에 영상을 받는다
    const start = () => observer.observe(el);
    if (document.readyState === 'complete') start(); else window.addEventListener('load', start, { once: true });
    document.addEventListener('visibilitychange', update);
    motion.addEventListener('change', update);
    return () => {
      window.removeEventListener('load', start);
      observer.disconnect();
      document.removeEventListener('visibilitychange', update);
      motion.removeEventListener('change', update);
    };
  }, []);

  return video;
}
