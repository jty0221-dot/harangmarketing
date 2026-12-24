'use client';

import { useVisibleLoop } from './useVisibleLoop';

/**
 * 서비스 쪽 맨 위 영상. 실제 자료로 만든 15초 반복 영상이다 (2026-12-24 대표 지시).
 * 만드는 곳은 본부장\홈페이지\서비스영상_시네틱_20261224 (svcfilm.py) 이다. 바꾸면 public 의 film-{name} 파일 셋을 같이 바꾼다.
 */
const FILMS = {
  homepage: {
    label: '빈 화면이 홈페이지로 채워지고, 업종별 시안과 휴대폰 화면, 실제로 열린 홈페이지들이 이어지는 영상',
    note: '업종별 화면은 시안이며 업체명과 사진은 가상입니다. 실제로 열린 홈페이지는 협력 제작 사례이고 업체 이름은 가렸습니다.',
  },
  'blog-marketing': {
    label: '손님의 질문이 검색어가 되고, 업종별 네이버 블로그 검색 결과 화면으로 이어지는 영상',
    note: '협력 배포망이 올린 글의 실제 검색 화면입니다. 글쓴이와 본문은 가렸습니다.',
  },
} as const;

export default function ServiceFilm({ name }: { name: keyof typeof FILMS }) {
  const video = useVisibleLoop();
  const { label, note } = FILMS[name];
  return (
    <figure className="m-0">
      <video
        ref={video}
        muted
        loop
        playsInline
        preload="none"
        poster={`/film-${name}.jpg`}
        aria-label={label}
        className="block aspect-video w-full rounded-2xl bg-[var(--w-primary)] object-cover shadow-sm"
      >
        <source media="(max-width: 1100px)" src={`/film-${name}-m.mp4`} type="video/mp4" />
        <source src={`/film-${name}.mp4`} type="video/mp4" />
      </video>
      <figcaption className="mt-3 text-xs text-gray-500 leading-relaxed">{note}</figcaption>
    </figure>
  );
}
