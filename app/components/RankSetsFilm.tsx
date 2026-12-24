'use client';

import { useEffect, useRef } from 'react';
import { RANK_LINES } from '../lib/rank-sets';

/**
 * 순위 추적 화면 세트 영상 (순위 사례 쪽). 홈에서는 첫 화면 영상에 합쳤다 (2026-12-23 대표 지시).
 *
 * 가로판은 추적 화면 캡처를 세트째 잘라 만들어 숫자와 날짜가 캡처의 화소 그대로다. 이 파일에 숫자를 적지 않는다.
 * 세로판은 캡처를 잘라 키워 옛 날짜에서 최근 날짜로 잇는다. 두 판 모두 병 · 의원을 포함하고, 병 · 의원은 날짜와 순위만 싣는다 (진우 TR-0512).
 * 만드는 곳은 홈페이지공장\시네틱\harang-rank-wall (wall_film.py) 이다. 영상을 바꾸면 public 의 rank-sets* 파일 다섯을 같이 바꾼다.
 * 화면에 들어왔을 때만 받고 돈다. 움직임 줄이기 · 데이터 절약 설정이면 돌지 않고 첫 그림만 보인다 (HeroSection 과 같은 방식).
 * 좁은 화면(650px 이하)은 세로판을 쓴다. 가로판은 글자가 너무 작아진다.
 * hero 는 쪽 맨 위 머리 자리용이다. 세로판을 쓰면 상담 단추가 화면 밖으로 밀려서 좁은 화면에서도 가로판을 쓰고 설명을 줄인다.
 */
export default function RankSetsFilm({ className = '', hero = false }: { className?: string; hero?: boolean }) {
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
      if (el.paused) void el.play().catch(() => { el.controls = true; });
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    }, { threshold: 0.2 });
    observer.observe(el);
    document.addEventListener('visibilitychange', update);
    motion.addEventListener('change', update);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', update);
      motion.removeEventListener('change', update);
    };
  }, []);

  return (
    <figure className={`m-0 ${className}`}>
      <div className={`mx-auto overflow-hidden rounded-2xl shadow-sm bg-[var(--w-primary)] aspect-video ${hero ? '' : 'max-[650px]:aspect-[9/16] max-[650px]:max-w-[340px]'}`}>
        <video
          ref={video}
          muted
          loop
          playsInline
          preload="none"
          className={`block h-full w-full object-cover bg-cover bg-center bg-[url('/rank-sets.jpg')] ${hero ? '' : "max-[650px]:bg-[url('/rank-sets-tall.jpg')]"}`}
          aria-label="네이버 플레이스 순위 추적 화면을 업종별로 한 세트씩 보여 주는 영상. 세트마다 처음 잰 날과 마지막으로 잰 날의 순위를 나란히 키워 보여 줍니다"
        >
          {!hero && <source media="(max-width: 650px)" src="/rank-sets-tall.mp4" type="video/mp4" />}
          <source media="(max-width: 1100px)" src="/rank-sets-m.mp4" type="video/mp4" />
          <source src="/rank-sets.mp4" type="video/mp4" />
        </video>
      </div>
      <figcaption className="mt-3 text-xs text-gray-500 leading-relaxed">
        {hero ? <>실제 순위 추적 화면에서 처음 잰 날과 마지막으로 잰 날의 순위를 키워 보여 주는 영상입니다. {RANK_LINES.hidden}. </> : <>
        <span className="max-[650px]:hidden">
          네이버 플레이스 순위 추적 화면을 세트째 잘라 만든 영상입니다. 날짜와 순위는 화면 그대로이고 {RANK_LINES.hidden}.
          아래 큰 숫자는 그 화면의 첫날과 마지막 날 순위를 옮겨 적은 것입니다.
        </span>
        <span className="min-[651px]:hidden">
          업종별 네이버 플레이스 순위 기록을 담은 영상입니다. 지역 · 주소 · 업체 이름은 가렸고, 병 · 의원은 날짜와 순위만 실었습니다.
        </span>{' '}</>}
        개별 매장의 측정 사례이며 결과는 매장마다 다릅니다.
      </figcaption>
    </figure>
  );
}
