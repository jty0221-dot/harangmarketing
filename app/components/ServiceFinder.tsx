'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, MapPin } from 'lucide-react';
import styles from '../home.module.css';
import { PUBLIC_SERVICES } from '../lib/service-catalog';

const goals = [
  { id: 'all', label: '전체 보기', services: PUBLIC_SERVICES.map(s => s.id) as readonly string[] },
  { id: 'search', label: '검색 유입', services: ['place', 'blog', 'cafe-distribution', 'review', 'powercontents', 'naver-ads', 'google-business-profile', 'kakaomap'] },
  { id: 'content', label: '콘텐츠 제작', services: ['homepage', 'photo', 'detail-page', 'sns', 'blog', 'powercontents'] },
  { id: 'opening', label: '개업 준비', services: ['startup', 'homepage', 'photo', 'place', 'google-business-profile', 'kakaomap', 'sns'] },
  { id: 'operation', label: '운영 효율', services: ['studio', 'kakao-sender', 'blog', 'sns', 'naver-ads'] },
];

// 서비스별 영상 포스터 (public/films53/{이름}.webp). Film14.tsx 의 경로 → 영상 표와 같은 짝이다.
// 블로그 · 파워컨텐츠는 홈에서 /services# 로 가지만 같은 서비스의 영상이 있어 그 포스터를 쓴다.
// 포스터가 없는 서비스(구글 비즈니스 프로필)에는 그림을 지어내지 않고 아이콘 칸을 둔다.
const POSTER: Record<string, string> = {
  place: 'place', blog: 'blog-marketing', 'cafe-distribution': 'cafe-distribution', review: 'review', sns: 'instagram',
  photo: 'photo', homepage: 'homepage', 'detail-page': 'detail-page', powercontents: 'powercontents',
  'naver-ads': 'services-naver-ads', kakaomap: 'services-kakaomap', startup: 'services-startup',
  studio: 'studio', 'kakao-sender': 'kakao-sender',
};

export default function ServiceFinder() {
  const [goal, setGoal] = useState('all');
  const selected = goals.find(item => item.id === goal)!;
  const services = selected.services.flatMap(id => PUBLIC_SERVICES.filter(service => service.id === id));
  return (
    <div>
      <div role="group" aria-label="필요한 서비스 목적" className={styles.tabs}>
        {goals.map(item => <button key={item.id} type="button" aria-pressed={goal === item.id} onClick={() => setGoal(item.id)}>{item.label}</button>)}
        <span role="status">{services.length}개 서비스</span>
      </div>
      <div className={styles.list}>
        {services.map(service => (
          <Link key={service.id} href={service.href}>
            {POSTER[service.id]
              ? <Image className={styles.thumb} src={`/films53/${POSTER[service.id]}.webp`} alt="" width={176} height={112} sizes="88px" />
              // shortcut: 포스터 없는 서비스가 구글 지도 하나뿐이라 지도 핀을 쓴다, 더 생기면 service.icon 으로 고른다
              : <span className={`${styles.thumb} ${styles.thumbIcon}`} aria-hidden="true"><MapPin size={22} /></span>}
            <div>
              <h3>{service.title}</h3>
              <p>{service.id === 'homepage' ? '업종별 시안에 매장 사진과 소개 글을 담아 제작합니다.' : service.desc}</p>
            </div>
            <ArrowUpRight size={20} />
          </Link>
        ))}
      </div>
    </div>
  );
}
