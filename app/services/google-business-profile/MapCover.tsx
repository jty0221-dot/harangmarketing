"use client";

import {useState} from "react";
import {MapPinned, Clock3, CalendarCheck} from "lucide-react";
import s from "./profile.module.css";

const stops = [
  [MapPinned,"위치","길찾기가 매장 입구까지 이어지나요?","지도 핀과 출입구, 주차장 진입로를 대조합니다."],
  [Clock3,"영업시간","휴일에도 평소처럼 문을 여나요?","구글의 특별 영업시간과 홈페이지 공지를 맞춥니다."],
  [CalendarCheck,"예약","원하는 지점으로 예약이 되나요?","휴대폰에서 예약 링크와 지점별 연결 화면을 확인합니다."],
] as const;

export default function MapCover(){
  const [active, choose] = useState(0);
  return <div className={s.map} role="group" aria-label="방문 전 점검 항목 예시">
    <svg viewBox="0 -35 560 350" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <pattern id="gbpBlock" width="114" height="82" patternUnits="userSpaceOnUse">
          <rect width="114" height="82" fill="#fffefa"/>
          <rect x="3" y="3" width="108" height="76" rx="6" fill="#e8e6de"/>
          <path fill="#d5d3c9" d="M10 10h31v24H29v8H10zM49 10h19v28H49zM76 11h27v12H76zM76 28h26v10H76zM10 50h14v21H10zM31 48h43v22H31zM81 48h22v22H81z"/>
        </pattern>
        <pattern id="gbpTree" width="24" height="22" patternUnits="userSpaceOnUse">
          <circle cx="6" cy="6" r="5" fill="#8bc39e"/><circle cx="18" cy="16" r="4" fill="#a2cf9c"/>
        </pattern>
      </defs>
      <g transform="rotate(-17 280 150)">
        <rect x="-130" y="-160" width="900" height="650" fill="url(#gbpBlock)"/>
        <rect x="9" y="5" width="214" height="151" rx="12" fill="#b7ddad"/>
        <rect x="14" y="9" width="200" height="136" rx="10" fill="url(#gbpTree)"/>
        <path d="M0 90Q88 125 97 65T225 54" fill="none" stroke="#ecf4dd" strokeWidth="5"/>
        <path d="M-90 335Q120 240 300 319T695 247" fill="none" stroke="#abd9ee" strokeWidth="68"/>
        <path d="M-120 164H770M228 -120V470M456 -100V460" fill="none" stroke="white" strokeWidth="19"/>
        <path d="M-120 164H770M456 -100V460" stroke="#f7dfa0" strokeWidth="10"/>
        <path d="M130 210H228V164H342V82H399" stroke="white" strokeWidth="13" strokeLinejoin="round" strokeLinecap="round" fill="none"/>
        <path d="M130 210H228V164H342V82H399" stroke="#1161ed" strokeWidth="7" strokeLinejoin="round" strokeLinecap="round" fill="none"/>
        <circle cx="130" cy="210" r="18" fill="#2366ff33"/><circle cx="130" cy="210" r="10" fill="#186aff" stroke="white" strokeWidth="4"/>
      </g>
      <g fontSize="14" fontWeight="700" fill="#44634f" textAnchor="middle">
        <text x="104" y="117" stroke="#def2d7" strokeWidth="5" paintOrder="stroke">근린공원</text>
        <text x="138" y="188" fill="#68727c" transform="rotate(-17 138 188)">중앙로</text>
        <text x="454" y="201" fill="#2680ac" transform="rotate(-6 454 201)">산책로</text>
      </g>
      <g transform="translate(374 50)">
        <ellipse rx="18" ry="6" fill="#082a4833"/>
        <path d="M0 0Q-26 -23 -26 -38a26 26 0 1 1 52 0Q26 -23 0 0" fill="#043e36" stroke="white" strokeWidth="3"/>
        <circle cy="-38" r="10" fill="white"/>
        <rect x="-105" y="-36" width="70" height="32" rx="9" fill="#073d37"/>
        <text x="-70" y="-15" textAnchor="middle" fontWeight="700" fontSize="15" fill="white">매장 입구</text>
      </g>
      <g transform="translate(301 147)"><circle r="15" fill="#3568a6" stroke="white" strokeWidth="3"/><text y="5" fill="#fff" fontSize="15" fontWeight="800" textAnchor="middle">P</text></g>
    </svg>
    <div className={s.sheet}>
      <div className={s.options}>{stops.map(([Icon,name],i)=><button key={name} type="button" aria-pressed={i===active} onClick={()=>choose(i)}><Icon size={17} aria-hidden="true"/>{name}</button>)}</div>
      <div aria-live="polite"><b>{stops[active][2]}</b><small>{stops[active][3]}</small></div>
    </div>
  </div>
}
