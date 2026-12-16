'use client';
import Image from 'next/image';
import {useSearchParams} from 'next/navigation';
import {ArrowDown, ArrowUpRight} from 'lucide-react';
import {clinicAd} from '../lib/clinic-ad';
import s from './Film14.module.css';

const photos:Record<string,string> = {
  "clinic_blog_261217": "/sian/clinic-clean-trust/assets/photos/1_ai-1600.webp",
  "derma_blog_261217": "/sian/derma-medical-calm/assets/photos/4_ai-1600.webp",
  "plastic_blog_261217": "/sian/plastic-dreamy-mist/assets/photos/4_ai-1600.webp",
  "dental_blog_261217": "/sian/dental-clean-trust/assets/photos/2_ai-1600.webp",
  "clinic_place_261217": "/sian/clinic-clean-trust/assets/photos/5_ai-1600.webp",
  "derma_place_261217": "/sian/derma-medical-calm/assets/photos/1_ai-1600.webp",
  "plastic_place_261217": "/sian/plastic-dreamy-mist/assets/photos/5_ai-1600.webp",
  "dental_place_261217": "/sian/dental-clean-trust/assets/photos/5_ai-1600.webp"
};

export default function ClinicAdSlot({path,heading,children,media}:{path:string;media:boolean;heading?:boolean;children:React.ReactNode}){
  const query = useSearchParams();
  const tag = query.get('utm_content') || '';
  const ad = clinicAd(tag);
  if (!ad || path !== ad.route || query.get('utm_source') !== 'chatgpt' ||
      query.get('utm_medium') !== 'paid' || query.get('utm_campaign') !== ad.campaign) return children;
  if (media) {
    if (!photos[tag]) return children;
    const steps = ad.campaign === 'clinic_blog'
      ? ['질문 수집','원고 검수','발행 관리']
      : ['지역 검색','정보 점검','순위 기록'];
    return <figure>
      <Image unoptimized src={photos[tag]} alt="" width={1600} height={900} loading="eager"
        style={{width:'100%',aspectRatio:'16/9',height:'auto',objectFit:'cover',borderRadius:16}}/>
      <figcaption style={{display:'flex',justifyContent:'space-between',gap:6,marginTop:16,flexWrap:'wrap'}}>
        {steps.map((step,i)=><span key={step} style={{fontSize:'clamp(13px,1.2vw,18px)',fontWeight:700}}>
          <span style={{color:'var(--accent)',marginRight:5}}>0{i+1}</span>{step}
        </span>)}
      </figcaption>
      <small className={s.note}>업종 이해를 위한 연출 이미지입니다.</small>
    </figure>;
  }
  if (heading) return <>
    <div className={s.tag}><span/>{ad.industry} · {ad.service}</div>
    <p className={s.title}>{ad.a}<br/>{ad.b}</p>
  </>;
  return <>
    <p className={s.lead}>{ad.lead}</p>
    <div className={s.actions}>
      <a href={'/contact?clinicAd='+tag+'#consult-start'}>{ad.action}<ArrowUpRight size={18}/></a>
      <a href="#service-body">상세 보기<ArrowDown size={16}/></a>
    </div>
  </>;
}
