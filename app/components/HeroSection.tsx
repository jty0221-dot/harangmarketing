'use client';

import { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, ArrowUpRight, Play, Pause } from 'lucide-react';
import styles from '../home.module.css';

const work = [
  { image:'/photo-partner/restaurant/chunnam-gangnam/menu-15.jpg', alt:'장갑을 낀 손으로 들어 올린 양념 게 요리', caption:'음식 촬영 · 게 요리', href:'/services/photo/food/chunnam-gangnam' },
  { image:'/photo-partner/stay/77/03.jpg', alt:'한옥 지붕 너머로 보이는 푸른 바다', caption:'숙소 촬영 · 바다 전망', href:'/services/photo/stay/77' },
  { image:'/photo-partner/restaurant/104/03.jpg', alt:'여러 접시에 차린 고기와 곁들임', caption:'메뉴 촬영 · 모둠 한 상', href:'/services/photo/food/104' },
  { image:'/photo-partner/stay/68/10.jpg', alt:'창가의 식탁과 한옥 실내', caption:'공간 촬영 · 한옥 다이닝', href:'/services/photo/stay/68' },
];

// 30fps. Keep a single thought on screen across each group of quick cuts.
const shots = [
  [0, '주문 받고 전화 받기도 바쁜데'],
  [65, '내일은 어떻게 손님을 모을까?'],
  [122, '마케터가 검색과 예약 경로를 살피고'],
  [206, '촬영팀은 메뉴의 매력을 담습니다'],
  [329, '숙소는 전경부터 객실까지 담습니다'],
  [389, '손님이 매장을 고를 때 묻는 질문들'],
  [602, '횟집 한 곳의 플레이스 순위 측정 기록'],
  [761, '카카오톡으로 고민을 들려주세요'],

] as const;

type Proof = { link: string; example: string; result: string; date: string };

export default function HeroSection({ proof }: { proof?: Proof }) {
  const [index, setIndex] = useState(0);
  const [showFilm, setShowFilm] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [shot, setShot] = useState(0);
  const video = useRef<HTMLVideoElement>(null);
  const pausedByVisitor = useRef(false);
  const current = work[index];
  const move = (step: number) => setIndex(i => (i + step + work.length) % work.length);

  useEffect(() => {
    const el = video.current;
    if (!el) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const stop = () => { if (motion.matches) { el.autoplay = false; el.pause(); } };
    el.muted = true;
    // Let the poster cover short startup stalls on the UHD stream.
    pausedByVisitor.current = false;
    const uhd = window.matchMedia('(min-width: 901px)').matches;
    let fallback = 0;
    const start = () => {
      el.removeEventListener('progress', checkBuffer);
      window.clearTimeout(fallback);
      if (!motion.matches && !pausedByVisitor.current && el.paused && !document.hidden) {
        void el.play().catch(() => setPlaying(false));
      }
    };
    function checkBuffer() {
      if (el && el.buffered.length && el.buffered.end(0) >= 1.4) start();
    }
    if (!motion.matches && uhd) {
      el.addEventListener('progress', checkBuffer);
      fallback = window.setTimeout(start, 1600);
      checkBuffer();
    } else if (!motion.matches) start();
    motion.addEventListener('change', stop);
    const retry = () => {
      if (!motion.matches && !pausedByVisitor.current && el.paused && !document.hidden) {
        void el.play().catch(() => setPlaying(false));
      }
    };
    const timer = window.setTimeout(retry, uhd ? 2800 : 1200);
    document.addEventListener('visibilitychange', retry);
    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(fallback);
      el.removeEventListener('progress', checkBuffer);
      document.removeEventListener('visibilitychange', retry);
      motion.removeEventListener('change', stop);
    };
  }, [showFilm]);

  function togglePlayback() {
    const el = video.current;
    if (!el) return;
    pausedByVisitor.current = !el.paused;
    if (el.paused) void el.play().catch(() => { el.controls = true; });
    else el.pause();
  }

  return (
    <section className={styles.stage} aria-labelledby="home-title">
      <div className={styles.field}>
        <div className={styles.pitch}>
          <p className={styles.label}>하랑마케팅 · 소상공인 마케팅</p>
          <h1 id="home-title">우리 매장에 <br />어떤 홍보가 <br />필요할까요?</h1>
          <p className={styles.explain}>검색은 늘었는데 예약이 뜸한가요? 손님이 매장을 찾고 예약하기까지 어디서 망설이는지 살펴보고, 지금 손볼 일과 비용을 아껴도 될 일을 짚어드립니다.</p>
          {proof && <a className={styles.proof} href={proof.link}>
            <span>네이버 플레이스 순위 사례 · {proof.example}</span>
            <strong>{proof.result} <ArrowUpRight size={21}/></strong>
            <small>{proof.date} 측정 · 개별 사례로 결과는 매장마다 다릅니다.</small>
          </a>}
          <div className={styles.actions}>
            <Link className={styles.primary} href="/free-check">우리 매장 무료 진단 <ArrowRight size={18} /></Link>
            <button type="button" onClick={() => { setShot(0); setPlaying(false); setShowFilm(v => !v); }}>
              {showFilm ? '작업 사진' : '영상 보기'} {showFilm ? <ArrowUpRight size={17}/> : <Play size={16}/>}
            </button>
          </div>
        </div>
        {showFilm ? <figure className={styles.cinema}>
          <div className={styles.movie}>
          <video ref={video} muted loop playsInline preload="auto" poster="/harang-hero-dec.jpg"
            aria-label="주문과 홍보를 함께 챙기는 사장님, 하랑 마케팅팀의 업무와 음식·숙소 촬영, 고객 질문 예시와 플레이스 측정 사례 및 카카오 상담 안내"
            onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)}
            onTimeUpdate={e => {
              const frame = e.currentTarget.currentTime * 30;
              setShot(shots.filter(([start]) => frame >= start).length - 1);
            }}>
            <source media="(max-width: 650px)" src="/harang-hero-dec-m.mp4?v=2" type="video/mp4" />
            <source media="(min-width: 901px)" src="/harang-hero-dec-4k.mp4?v=2" type="video/mp4" />
            <source src="/harang-hero-dec.mp4" type="video/mp4" />
          </video>
          {shot === shots.length - 1 && (
            <a className={styles.chatTarget} href="https://pf.kakao.com/_MuUkG/chat"
              target="_blank" rel="noopener noreferrer" aria-label="하랑마케팅 카카오톡 상담하기 (새 창)" />
          )}
          </div>
          <figcaption>
            <span>0{shot + 1}</span>{shots[shot][1]}
            <button type="button" onClick={togglePlayback} aria-label={playing ? '영상 일시정지' : '영상 재생'}>
              {playing ? <Pause size={17}/> : <Play size={17}/>}
            </button>
          </figcaption>
          <div className={styles.timeline} aria-hidden="true">
            {shots.map(([start], i) => <i key={start} data-current={shot===i}/>)}
          </div>
        </figure> :
      <figure className={styles.gallery} aria-label="하랑 작업 사진">
        <div className={styles.frame} key={index}>
          <a href={current.image} target="_blank" rel="noopener noreferrer" className={styles.fullPhoto} aria-label={current.alt + ' 원본 보기 (새 창)'}>
            <Image key={current.image} src={current.image} alt={current.alt} fill sizes="(max-width: 850px) 95vw, (max-width: 1320px) 51vw, 660px" unoptimized />
          </a>
        </div>
        <figcaption>
          <span aria-live="polite"><Link href={current.href}>{current.caption} <ArrowUpRight size={15} /></Link></span>
          <small>0{index + 1} / 0{work.length}</small>
          <button type="button" onClick={() => move(-1)} aria-label="이전 작업"><ArrowLeft size={20} /></button>
          <button type="button" onClick={() => move(1)} aria-label="다음 작업"><ArrowRight size={20} /></button>
        </figcaption>
      <div className={styles.reel} role="group" aria-label="대표 작업 선택">
          {work.map((w,i)=><button key={w.alt} type="button" aria-label={w.alt} aria-pressed={index===i} onClick={()=>setIndex(i)} />)}
        </div>
      </figure>}
      </div>
    </section>
  );
}
