'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import styles from '../home.module.css';
import { PUBLIC_SERVICES } from '../lib/service-catalog';

const goals = [
  { id: 'all', label: '전체 보기', services: PUBLIC_SERVICES.map(s => s.id) as readonly string[] },
  { id: 'search', label: '검색 유입', services: ['place', 'blog', 'cafe-distribution', 'review', 'powercontents', 'naver-ads', 'google-business-profile', 'kakaomap'] },
  { id: 'content', label: '콘텐츠 제작', services: ['homepage', 'photo', 'detail-page', 'sns', 'blog', 'powercontents'] },
  { id: 'opening', label: '개업 준비', services: ['startup', 'homepage', 'photo', 'place', 'google-business-profile', 'kakaomap', 'sns'] },
  { id: 'operation', label: '운영 효율', services: ['studio', 'kakao-sender', 'blog', 'sns', 'naver-ads'] },
];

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
