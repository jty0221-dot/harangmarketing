"use client";

import { useEffect, useRef, useState } from "react";
import { Play } from "lucide-react";

interface YouTubeCardProps {
  videoId: string;
  title: string;
  desc?: string;
  badge?: string;
}

export default function YouTubeCard({ videoId, title, desc, badge }: YouTubeCardProps) {
  const [playing, setPlaying] = useState(false);
  // 세로 영상(쇼츠)의 가로 썸네일은 좌우가 검게 비어 있다. 세로 원본(oar2)이 있으면 그것으로 칸을 채운다.
  // 일반 영상은 oar2 가 없어 120px 짜리 빈 그림이 온다. 카드가 화면 가까이 왔을 때 한 번 확인하고,
  // 어느 그림을 쓸지 정해진 뒤에 그린다 (가로 썸네일을 먼저 보였다가 바꾸면 검은 띠가 잠깐 보인다).
  const [pick, setPick] = useState<{ id: string; file: string } | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const file = pick?.id === videoId ? pick.file : null;

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      const probe = new Image();
      probe.onload = () => setPick({ id: videoId, file: probe.naturalWidth > 120 ? "oar2" : "maxresdefault" });
      probe.onerror = () => setPick({ id: videoId, file: "maxresdefault" });
      probe.src = `https://img.youtube.com/vi/${videoId}/oar2.jpg`;
    }, { rootMargin: "400px" });
    io.observe(el);
    return () => io.disconnect();
  }, [videoId]);

  return (
    <div ref={box} className="rounded-2xl overflow-hidden bg-white border border-gray-200 shadow-sm group">
      {playing ? (
        <div className="aspect-video">
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`}
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="w-full h-full"
          />
        </div>
      ) : (
        <button
          onClick={() => setPlaying(true)}
          className="relative w-full aspect-video overflow-hidden block bg-gray-100"
          aria-label={`영상 재생: ${title}`}
        >
          {file && (
            <img
              src={`https://img.youtube.com/vi/${videoId}/${file}.jpg`}
              alt={title}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              onError={(e) => {
                (e.target as HTMLImageElement).src = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
              }}
            />
          )}
          <div className="absolute inset-0 bg-black/30 group-hover:bg-black/20 transition-colors" />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-14 h-14 rounded-full bg-black/60 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Play size={22} className="text-white fill-white ml-1" />
            </div>
          </div>
          {badge && (
            <span className="absolute top-3 left-3 bg-[var(--w-primary)] text-white text-xs font-bold px-2 py-0.5 rounded-full">
              {badge}
            </span>
          )}
        </button>
      )}
      <div className="p-5">
        <p className="text-gray-900 font-bold text-base leading-relaxed [word-break:keep-all] [overflow-wrap:anywhere]">{title}</p>
        {desc && <p className="text-gray-600 mt-3 text-sm leading-7 [word-break:keep-all] [overflow-wrap:anywhere]">{desc}</p>}
      </div>
    </div>
  );
}
