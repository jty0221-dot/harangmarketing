"use client";
import { useState } from "react";
import styles from "./PortfolioCover.module.css";

const examples = [
  ["stay", "숙박", "객실을 비교하고 이용 조건을 살펴보는 풀빌라"],
  ["food-roastery", "카페", "원두와 추출 과정을 소개하는 로스터리"],
  ["medical", "병의원", "첫 방문 순서와 진료 정보를 안내하는 의원"],
  ["beauty", "뷰티", "사진으로 스타일을 고르는 헤어 살롱"],
  ["b2b", "제조", "도면과 가공 조건을 확인하는 제조사"],
] as const;

export default function PortfolioCover(){
  const [index,select] = useState(0);
  const [slug,label,description] = examples[index];
  const url = "/sian/premium/"+slug+"/index.html";
  return <section className={styles.portfolio} aria-label="홈페이지 제작 시안">
    <div className={styles.choices} role="group" aria-label="업종 선택">
      {examples.map(([key,name],i)=><button key={key} type="button" onClick={()=>select(i)} aria-pressed={index===i}>{name}</button>)}
    </div>
    <a className={styles.stage} href={url} aria-label={label+" 시안 전체 보기"}>
      <img key={slug} loading="lazy" width="1440" height="900" src={"/services-preview-b873/"+slug+"1440.jpg"} alt={label+" PC 첫 화면"} />
      <img key={slug+"m"} loading="lazy" width="780" height="1688" src={"/services-preview-b873/"+slug+"390.jpg"} alt={label+" 모바일 첫 화면"} />
    </a>
    <div className={styles.caption} aria-live="polite"><span>{description}</span><a href={url}>{label} 시안 열기 ↗</a></div>
  </section>;
}
