'use client';

import { usePathname } from 'next/navigation';
import { FILMS, filmLd, type FilmName } from '../lib/service-films';
import { useVisibleLoop } from './useVisibleLoop';
import JsonLd from './JsonLd';

/**
 * 서비스 쪽 맨 위 영상. 실제 자료로 만든 15초 반복 영상이다 (2026-12-24 대표 지시).
 * 만드는 곳은 본부장\홈페이지\서비스영상_시네틱_20261224 (svcfilm.py · svcfilm2.py · svcfilm3.py) 이다.
 * 휴대폰에는 같은 장면을 크게 다시 놓은 세로판(-v)을 준다. 바꾸면 public 의 film-{name} 파일 다섯(mp4 · -m.mp4 · -v.mp4 · jpg · -v.jpg)을 같이 바꾼다.
 */

export default function ServiceFilm({ name, lazy }: { name: FilmName; lazy?: boolean }) {
  const video = useVisibleLoop();
  const { label, note, page } = FILMS[name];
  const pathname = usePathname();
  return (
    <figure className="m-0">
      {pathname === page && <JsonLd data={filmLd(name)} />}
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-[var(--w-primary)] shadow-sm sm:aspect-video">
      <picture>
        <source media="(max-width: 639px)" srcSet={`/film-${name}-v.jpg`} />
        <img src={`/film-${name}.jpg`} alt="" loading={lazy ? 'lazy' : 'eager'} fetchPriority={lazy ? 'auto' : 'high'} decoding="async" className="absolute inset-0 h-full w-full object-cover" />
      </picture>
      <video
        ref={video}
        muted
        loop
        playsInline
        preload="none"
        aria-label={label}
        className="absolute inset-0 h-full w-full object-cover"
      >
        <source media="(max-width: 639px)" src={`/film-${name}-v.mp4`} type="video/mp4" />
        <source media="(max-width: 1100px)" src={`/film-${name}-m.mp4`} type="video/mp4" />
        <source src={`/film-${name}.mp4`} type="video/mp4" />
      </video>
      </div>
      <figcaption className="mt-3 text-xs text-gray-500 leading-relaxed">{note}</figcaption>
    </figure>
  );
}
