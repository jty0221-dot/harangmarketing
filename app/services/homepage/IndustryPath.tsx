"use client";
import { useState,useEffect } from "react";
import Image from "next/image";
import {trackEvent} from "../../components/Analytics";
import styles from "./IndustryPath.module.css";
const paths=[
  {
    "id": "home",
    "label": "설비",
    "title": "긴급한 고객은 위치부터 설명합니다",
    "steps": [
      "증상 사진",
      "방문 지역",
      "출장 요청"
    ],
    "body": "누수와 막힘을 구분하고 현장 사진과 방문 가능 지역을 한 화면에서 확인합니다.",
    "bg": "#edf3fb",
    "ink": "#112c49",
    "accent": "#0055ce",
    "layout": "right",
    "image": "/sian/premium/home/assets/0.jpg"
  },
  {
    "id": "home-project",
    "label": "인테리어",
    "title": "견적 전에 공사 범위를 좁힙니다",
    "steps": [
      "공간 유형",
      "시공 전후",
      "실측 상담"
    ],
    "body": "같은 공간의 전후 사진과 공사 범위를 붙여 보여주고 원하는 공정만 고르게 합니다.",
    "bg": "#242521",
    "ink": "#f7f3e8",
    "accent": "#e0bb84",
    "layout": "left",
    "image": "/sian/premium/home-project/assets/2.jpg"
  },
  {
    "id": "food",
    "label": "음식점·카페",
    "title": "찾아오기 전에 메뉴부터 고릅니다",
    "steps": [
      "대표 메뉴",
      "가격·좌석",
      "길찾기"
    ],
    "body": "대표 메뉴의 가격과 양을 사진 옆에 표시하고 주차 안내와 지도를 바로 연결합니다.",
    "bg": "#fff5e8",
    "ink": "#4e2d20",
    "accent": "#874529",
    "layout": "panorama",
    "image": "/sian/premium/food/assets/0.jpg"
  },
  {
    "id": "food-roastery",
    "label": "로스터리",
    "title": "맛을 설명하면 원두 선택이 쉬워집니다",
    "steps": [
      "산미·단맛",
      "추출 방식",
      "원두 선택"
    ],
    "body": "취향에 맞는 원두를 추린 다음 집에서 쓰는 도구에 맞춰 분쇄도를 안내합니다.",
    "bg": "#391f18",
    "ink": "#fff1db",
    "accent": "#ffbd83",
    "layout": "portrait",
    "image": "/sian/premium/food-roastery/assets/2.jpg"
  },
  {
    "id": "beauty",
    "label": "뷰티",
    "title": "저장한 스타일이 예약으로 이어지게",
    "steps": [
      "스타일 사진",
      "소요 시간",
      "담당자 예약"
    ],
    "body": "기장별 스타일을 비교하고 선택한 사진과 시술 항목을 예약 단계까지 이어갑니다.",
    "bg": "#f6eeee",
    "ink": "#442532",
    "accent": "#8d364d",
    "layout": "arch",
    "image": "/sian/premium/beauty/assets/1.jpg"
  },
  {
    "id": "stay",
    "label": "숙박",
    "title": "날짜와 인원에 맞는 객실 찾기",
    "steps": [
      "날짜·인원",
      "객실 비교",
      "예약 확인"
    ],
    "body": "기준 인원과 추가 요금, 침대 구성, 전망을 나란히 두고 객실별 예약 조건을 보여줍니다.",
    "bg": "#f4eee2",
    "ink": "#183f35",
    "accent": "#246150",
    "layout": "cover",
    "image": "/sian/premium/stay/assets/0.jpg"
  },
  {
    "id": "b2b",
    "label": "제조업",
    "title": "도면을 보내기 전에 가공 조건부터",
    "steps": [
      "소재·공차",
      "가공 범위",
      "도면 문의"
    ],
    "body": "소재와 최대 가공 크기, 허용 공차를 규격표로 정리하고 도면 전달 방법을 안내합니다.",
    "bg": "#0a1c2f",
    "ink": "#ecf7ff",
    "accent": "#63d5ff",
    "layout": "right",
    "image": "/sian/premium/assets/new-hero/b2b.webp"
  },
  {
    "id": "clean",
    "label": "청소",
    "title": "기본 청소와 추가 작업을 구분합니다",
    "steps": [
      "면적·공간",
      "포함 항목",
      "방문 견적"
    ],
    "body": "공간별 기본 범위와 추가 비용이 드는 작업을 구분해 견적 전에 확인하게 합니다.",
    "bg": "#e7f5f2",
    "ink": "#133b39",
    "accent": "#00665d",
    "layout": "left",
    "image": "/sian/premium/clean/assets/0.jpg"
  },
  {
    "id": "medical",
    "label": "병원",
    "title": "첫 방문의 막막함을 줄입니다",
    "steps": [
      "진료 과목",
      "진료 시간",
      "방문 안내"
    ],
    "body": "진료 시간과 접수 마감, 초진 준비물, 주차 위치를 휴대폰에서 바로 찾게 합니다.",
    "bg": "#f1f6fa",
    "ink": "#173758",
    "accent": "#175c91",
    "layout": "arch",
    "image": "/sian/premium/medical/assets/0.jpg"
  },
  {
    "id": "edu",
    "label": "학원",
    "title": "우리 아이가 다닐 수 있는 반부터",
    "steps": [
      "학년·목표",
      "시간표",
      "수업 상담"
    ],
    "body": "학년과 가능한 요일로 시간표를 좁히고 관심 수업 이름을 상담 신청서에 담습니다.",
    "bg": "#fff4d8",
    "ink": "#182c55",
    "accent": "#254aaf",
    "layout": "portrait",
    "image": "/sian/premium/edu/assets/0.jpg"
  },
  {
    "id": "fitness",
    "label": "피트니스",
    "title": "운동할 수 있는 시간부터 맞춥니다",
    "steps": [
      "운동 목표",
      "수업 시간",
      "체험 신청"
    ],
    "body": "수업 강도와 정원, 이용 가능 시간을 비교하고 선택한 프로그램의 체험 일정을 안내합니다.",
    "bg": "#161914",
    "ink": "#ffffff",
    "accent": "#c7ff54",
    "layout": "cover",
    "image": "/sian/premium/assets/new-hero/fitness.webp"
  },
  {
    "id": "car",
    "label": "자동차 정비",
    "title": "증상이 발생하는 순간을 묻습니다",
    "steps": [
      "증상·상황",
      "점검 항목",
      "입고 문의"
    ],
    "body": "주행 중인지 시동을 걸 때인지 먼저 묻고 차종과 희망 입고일을 함께 받습니다.",
    "bg": "#151619",
    "ink": "#fafafa",
    "accent": "#ff9563",
    "layout": "panorama",
    "image": "/sian/premium/assets/new-hero/car.webp"
  },
  {
    "id": "pro",
    "label": "전문직",
    "title": "첫 상담에 필요한 자료를 줄입니다",
    "steps": [
      "상담 분야",
      "준비 서류",
      "상담 예약"
    ],
    "body": "분야에 따라 첫 상담에 꼭 필요한 서류만 추리고 민감한 자료는 별도 전달을 안내합니다.",
    "bg": "#eee8db",
    "ink": "#342e25",
    "accent": "#724423",
    "layout": "left",
    "image": "/sian/premium/assets/new-hero/pro.webp"
  },
  {
    "id": "retail",
    "label": "꽃·쇼핑몰",
    "title": "선물하는 날짜에 맞춰 고릅니다",
    "steps": [
      "수령 날짜",
      "색감·예산",
      "주문 확인"
    ],
    "body": "수령 가능한 날짜부터 고르고 예산별 크기와 꽃의 계절별 대체 기준을 보여줍니다.",
    "bg": "#fff4f4",
    "ink": "#4f203a",
    "accent": "#9c245e",
    "layout": "arch",
    "image": "/sian/premium/retail/assets/0.jpg"
  },
  {
    "id": "leisure",
    "label": "공간 대여",
    "title": "모임에 꼭 필요한 시설부터 비교합니다",
    "steps": [
      "모임 인원",
      "배치·시설",
      "대관 문의"
    ],
    "body": "좌석 배치별 수용 인원과 장비, 이용 가능한 시간대를 대관 신청 전에 확인합니다.",
    "bg": "#31223d",
    "ink": "#fff1de",
    "accent": "#ffcd9c",
    "layout": "cover",
    "image": "/sian/premium/leisure/assets/0.jpg"
  }
];
export default function IndustryPath(){
 const [id,change]=useState("food");
 const active=paths.find(r=>r.id===id) || paths[2];
 useEffect(()=>{
   const read=()=>{const v=new URL(location.href).searchParams.get("industry"); if(paths.some(r=>r.id===v))change(v!);else change("food")};
   read();window.addEventListener("popstate",read);return ()=>window.removeEventListener("popstate",read)
 },[]);
 function pick(next:string){
   change(next);
   const url=new URL(location.href);url.searchParams.set("industry",next);url.hash="industry";
   history.replaceState(history.state,"",url);
   trackEvent("industry_selected",{industry:next});
 }
 const at=paths.indexOf(active);
 return <section className={styles.wrap} id="industry" aria-label="업종별 홈페이지 설계">
 <div className={styles.heading}>
 <div><span className={styles.kicker}>업종별 설계</span><h3>고객이 먼저 찾는 정보</h3></div>
 <div className={styles.tabs}>
 <label><span className="sr-only">업종 선택</span><select value={id} onChange={e=>pick(e.target.value)} aria-controls="industry-path">{paths.map(r=><option key={r.id} value={r.id}>{r.label}</option>)}</select></label>
 <button type="button" aria-label="이전 업종" onClick={()=>pick(paths[(at+paths.length-1)%paths.length].id)}>←</button>
 <button type="button" aria-label="다음 업종" onClick={()=>pick(paths[(at+1)%paths.length].id)}>→</button>
 </div></div>
 <div id="industry-path" className={styles.panel} data-format={active.layout} style={{background:active.bg,color:active.ink}} aria-live="polite">
 <div className={styles.photo}><Image key={id} src={active.image} alt="" unoptimized fill loading="lazy" style={{objectFit:"contain"}}/></div>
 <div className={styles.copy}>
 <strong style={{color:active.accent}}>{active.label}</strong>
 <h4>{active.title}</h4><p>{active.body}</p>
 <ol>{active.steps.map((s,i)=><li key={s} style={{borderColor:active.accent}}><small style={{color:active.accent}}>0{i+1}</small>{s}</li>)}</ol>
 <a style={{background:active.accent,color:active.bg}} href={"/contact?service=homepage&industry="+encodeURIComponent(active.label)+"&plan="+encodeURIComponent("홈페이지 · "+active.steps.join(" → "))} onClick={()=>trackEvent("industry_consult",{industry:id})}>이 방향으로 상담하기 <span aria-hidden="true">↗</span></a>
 </div></div></section>
}
