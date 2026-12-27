'use client';
import { diagnosisHref } from "../lib/diagnosis-route";

import { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, ArrowUpRight, Play, Pause } from 'lucide-react';
import styles from '../home.module.css';
import { RankProof, useRankCycle, type RankMotionCase } from './HeroRankMotion';
import { RANK_LINES } from '../lib/rank-sets';

const work = [
  { image:'/photo-partner/restaurant/seafood-table/menu-15.jpg', alt:'장갑을 낀 손으로 들어 올린 양념 게 요리', caption:'음식 촬영 · 게 요리', href:'/services/photo/food/seafood-table' },
  { image:'/photo-partner/stay/77/11.jpg', alt:'숲 사이로 내려다보이는 바닷가 마을과 푸른 바다', caption:'숙소 촬영 · 바다 전망', href:'/services/photo/stay/77' },
  { image:'/photo-partner/restaurant/104/07.jpg', alt:'여러 접시에 차린 고기와 곁들임', caption:'메뉴 촬영 · 모둠 한 상', href:'/services/photo/food/104' },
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
  // 602부터 749까지가 시네틱으로 다시 만든 순위 장면이다 (원본과 같은 148프레임). 길이가 바뀌면 아래 761도 같이 바뀐다
  // (홈페이지공장\시네틱\harang-rank-film\out\splice_report.json 의 kakao_caption_frame)
  // 602부터 684까지는 맛집 한 건이 오르는 장면과 첫째 판(순위 상승 기록), 685부터는 둘째 판(5위 안까지 오른 기록)이다
  // (685 = 602 + rank_film.py 의 t_keep 83). 유지 자막은 둘째 판에만 건다. 첫째 판에는 그 뒤 내려간 기록이 섞여 있다
  [602, '검색 순위가 이렇게 달라졌습니다'],
  [685, '순위는 한 번 오르는 것보다 유지가 중요합니다'],
  // 750부터 1553까지는 순위 추적 화면 세트 영상(804프레임)을 이어 붙인 구간이다 (2026-12-23 대표 지시 '아래 순위 관련된 만든것 히어로 섹션에 합쳐서').
  // 만드는 곳은 홈페이지공장\시네틱\harang-rank-wall (wall_film.py · work/merge_hero.sh). 그 영상의 장면 시작 108 · 648 · 726 에 750 을 더한 값이다.
  // 세트 영상 길이가 바뀌면 아래 넷과 카카오 장면(761 + 세트 영상 길이)을 같이 고친다
  [750, RANK_LINES.lead],
  [858, RANK_LINES.screen],
  [1398, '오른 기록은 더 있습니다'],
  [1476, RANK_LINES.close],
  [1565, '카카오톡으로 고민을 들려주세요'],

] as const;

// 휴대폰용 영상(harang-hero-sets-m.mp4)은 업종 하나를 2초씩 보여 줘서 세트 구간이 984프레임이다 (PC 두 크기는 1.5초씩 804).
// 세트 영상의 장면 시작이 108 · 828 · 906 이라, 858 뒤의 자막 셋(오른 기록 · 끝 장면 · 카카오)은 휴대폰 영상에서 180프레임 늦게 나온다.
const PHONE_LATE = 180;

export default function HeroSection({ rankCases = [] }: { rankCases?: RankMotionCase[] }) {
  const [index, setIndex] = useState(0);
  const [showFilm, setShowFilm] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [shot, setShot] = useState(0);
  const video = useRef<HTMLVideoElement>(null);
  const pausedByVisitor = useRef(false);
  // 영상이 도는 동안만 순위 모션이 돈다. 일시정지 · 화면 밖 · 숨은 탭에서는 영상과 같이 멈춘다
  const rankCycle = useRankCycle(rankCases.length, playing);
  const current = work[index];
  const move = (step: number) => setIndex(i => (i + step + work.length) % work.length);

  useEffect(() => {
    const el = video.current;
    if (!el) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const connection = (navigator as Navigator & {connection?: {saveData?:boolean}}).connection;
    let visible = false;
    el.muted = true;
    pausedByVisitor.current = false;
    const update = () => {
      if (!visible || document.hidden || motion.matches || connection?.saveData) {
        el.pause();
        return;
      }
      if (!pausedByVisitor.current && el.paused) void el.play().catch(() => setPlaying(false));
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    observer.observe(el);
    document.addEventListener('visibilitychange', update);
    motion.addEventListener('change', update);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', update);
      motion.removeEventListener('change', update);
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
          {rankCases.length > 0 && <RankProof cases={rankCases} cycle={rankCycle} />}
          <div className={styles.actions}>
            <Link className={styles.primary} href={diagnosisHref("/")}>우리 매장 무료 진단 <ArrowRight size={18} /></Link>
            <button type="button" onClick={() => { setShot(0); setPlaying(false); setShowFilm(v => !v); }}>
              {showFilm ? '작업 사진' : '영상 보기'} {showFilm ? <ArrowUpRight size={17}/> : <Play size={16}/>}
            </button>
          </div>
        </div>
        {showFilm ? <figure className={styles.cinema}>
          <div className={styles.movie}>
          <video ref={video} muted loop playsInline preload="none" poster="/harang-hero-dec.jpg"
            aria-label="주문과 홍보를 함께 챙기는 사장님, 하랑 마케팅팀의 업무와 음식·숙소 촬영, 고객 질문 예시와 플레이스 측정 사례, 업종별 순위 추적 화면 및 카카오 상담 안내"
            onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)}
            onTimeUpdate={e => {
              const late = e.currentTarget.currentSrc.includes('hero-sets-m') ? PHONE_LATE : 0;
              const frame = e.currentTarget.currentTime * 30;
              setShot(shots.filter(([start]) => frame >= start + (start > 858 ? late : 0)).length - 1);
            }}>
            <source media="(max-width: 650px)" src="/harang-hero-sets-m.mp4" type="video/mp4" />
            <source media="(min-width: 901px)" src="/harang-hero-sets-4k.mp4" type="video/mp4" />
            <source src="/harang-hero-sets.mp4" type="video/mp4" />
          </video>
          {shot === shots.length - 1 && (
            <a className={styles.chatTarget} href="https://pf.kakao.com/_MuUkG/chat"
              target="_blank" rel="noopener noreferrer" aria-label="하랑마케팅 카카오톡 상담하기 (새 창)" />
          )}
          </div>
          <figcaption>
            <span>{String(shot + 1).padStart(2, '0')}</span>{shots[shot][1]}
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
