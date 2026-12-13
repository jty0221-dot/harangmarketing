'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, ArrowUpRight, Play } from 'lucide-react';
import styles from '../home.module.css';

const work = [
  { image: '/photo-partner/restaurant/62/04.jpg', alt: '짙은 나무 식탁 위 만둣국과 반찬', caption: '음식 촬영 · 만둣국 한 상', href: '/services/photo/food/62' },
  { image: '/photo-partner/stay/69/07.jpg', alt: '햇빛이 드는 한옥의 마당', caption: '공간 촬영 · 한옥의 마당', href: '/services/photo/stay/69' },
  { image: '/photo-partner/restaurant/63/01.jpg', alt: '불꽃이 튀는 화로 속 숯', caption: '음식 촬영 · 숯불', href: '/services/photo/food/63' },
  { image: '/photo-partner/stay/39/15.jpg', alt: '별을 관찰하는 숙소의 밤 풍경', caption: '공간 촬영 · 숙소의 밤', href: '/services/photo/stay/39' },
  { image: '', alt: '하랑마케팅 소개 영상', caption: '하랑마케팅 영상', href: '/portfolio' },
];

export default function HeroSection() {
  const [index, setIndex] = useState(0);
  const current = work[index];
  const move = (step: number) => setIndex(i => (i + step + work.length) % work.length);
  return (
    <section className={styles.hero} aria-labelledby="home-title">
      <div className={styles.intro}>
        <p className={styles.label}>소상공인 마케팅 전문 하랑마케팅</p>
        <h1 id="home-title">손님 눈에 우리 가게는<br /><span>어떻게 보일까요?</span></h1>
        <p className={styles.lead}>검색했을 때 뜨는 첫 사진부터 예약 버튼까지.<br />손님이 어디서 망설이는지 함께 살펴봅니다.</p>
        <div className={styles.actions}>
          <Link className={styles.primary} href="/free-check">무료 진단 신청 <ArrowRight size={18} /></Link>
          <Link href="/cases">작업 사례 보기 <ArrowUpRight size={17} /></Link>
        </div>
      </div>
      <figure className={styles.gallery} aria-label="하랑 작업 사진과 영상">
        <div className={styles.frame}>
          {current.image ? <a href={current.image} target="_blank" rel="noopener noreferrer" className={styles.fullPhoto} aria-label={current.alt + ' 원본 보기 (새 창)'}>
            <Image key={current.image} src={current.image} alt={current.alt} fill sizes="(max-width: 850px) 95vw, (max-width: 1320px) 51vw, 660px" priority={index === 0} unoptimized />
          </a> :
            <video controls playsInline aria-label={current.alt} poster="/hero-v4-poster.jpg" src="/hero-v4.mp4" />}
        </div>
        <figcaption>
          <span aria-live="polite"><Link href={current.href}>{current.caption} <ArrowUpRight size={15} /></Link></span>
          {current.image && (
            <button type="button" className={styles.film} onClick={() => setIndex(work.length - 1)} aria-label="소개 영상 보기">
              <Play size={14} /> 영상
            </button>
          )}
          <small>0{index + 1} / 0{work.length}</small>
          <button type="button" onClick={() => move(-1)} aria-label="이전 작업"><ArrowLeft size={20} /></button>
          <button type="button" onClick={() => move(1)} aria-label="다음 작업"><ArrowRight size={20} /></button>
        </figcaption>
      </figure>
    </section>
  );
}
