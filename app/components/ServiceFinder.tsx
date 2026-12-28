'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import styles from '../home.module.css';
import { PUBLIC_SERVICES } from '../lib/service-catalog';

const goals = [
  { id: 'all', label: '전체 보기', services: PUBLIC_SERVICES.map(s => s.id) as readonly string[] },
  { id: 'search', label: '검색 유입', services: ['place', 'blog', 'cafe-distribution', 'review', 'review-marketing', 'powercontents', 'naver-ads', 'google-business-profile', 'kakaomap'] },
  { id: 'content', label: '콘텐츠 제작', services: ['homepage', 'photo', 'detail-page', 'sns', 'blog', 'powercontents'] },
  { id: 'opening', label: '개업 준비', services: ['startup', 'homepage', 'photo', 'place', 'google-business-profile', 'kakaomap', 'sns'] },
  { id: 'operation', label: '운영 효율', services: ['studio', 'neighbor', 'kakao-sender', 'blog', 'sns', 'naver-ads'] },
];

// 품목 그림 (public/ 아래). 실제 작업물로 만든 영상의 첫 그림을 쓰고, 그런 영상이 아직 없는 품목(스튜디오)만 films53 포스터를 쓴다.
const POSTER: Record<string, string> = {
  place: 'rank-sets-m.webp', blog: 'film-blog-marketing.jpg', 'cafe-distribution': 'film-cafe-distribution.jpg', review: 'film-campaign.jpg', 'review-marketing': 'film-review.jpg', sns: 'film-instagram.jpg',
  photo: 'film-photo.jpg', homepage: 'film-homepage.jpg', 'detail-page': 'film-detail-page.jpg', powercontents: 'film-powercontents.jpg',
  'naver-ads': 'film-naver-ads.jpg', 'google-business-profile': 'film-google.jpg', kakaomap: 'film-kakaomap.jpg', startup: 'film-blog-design.jpg',
  studio: 'films53/studio.webp', neighbor: 'neighbor/send.png', 'kakao-sender': 'film-kakao-sender.jpg',
};

/** 카드에 붙는 작업 기간과 받게 되는 것 */
export type ServiceDetail = { timeline: string; rows: [label: string, value: string][] };

/** details 를 주면(/services) 큰 그림 카드로, 안 주면(홈) 한 줄 목록으로 보여 준다 */
export default function ServiceFinder({ details }: { details?: Record<string, ServiceDetail> }) {
  const [goal, setGoal] = useState('all');
  const selected = goals.find(item => item.id === goal)!;
  const services = selected.services.flatMap(id => PUBLIC_SERVICES.filter(service => service.id === id));
  return (
    <div>
      <div role="group" aria-label="필요한 서비스 목적" className={styles.tabs}>
        {goals.map(item => <button key={item.id} type="button" aria-pressed={goal === item.id} onClick={() => setGoal(item.id)}>{item.label}</button>)}
        <span role="status">{services.length}개 서비스</span>
      </div>
      <div className={details ? styles.cards : styles.list}>
        {services.map(service => {
          const desc = service.id === 'homepage' ? '업종별 시안에 매장 사진과 소개 글을 담아 제작합니다.' : service.desc;
          const detail = details?.[service.id];
          return detail ? (
            <Link key={service.id} id={service.id} href={service.href}>
              <Image src={`/${POSTER[service.id]}`} alt="" width={1600} height={900} sizes="(max-width: 1023px) 47vw, 370px" />
              <div>
                <h3>{service.title}<ArrowUpRight size={20} /></h3>
                <p>{desc}</p>
                <dl>
                  {detail.rows.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
                </dl>
                <small>{detail.timeline}</small>
              </div>
            </Link>
          ) : (
            <Link key={service.id} href={service.href}>
              <Image className={styles.thumb} src={`/${POSTER[service.id]}`} alt="" width={176} height={112} sizes="88px" />
              <div>
                <h3>{service.title}</h3>
                <p>{desc}</p>
              </div>
              <ArrowUpRight size={20} />
            </Link>
          );
        })}
      </div>
    </div>
  );
}
