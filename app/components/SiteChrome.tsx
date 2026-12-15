"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import FloatingCTA from "./FloatingCTA";
import dynamic from "next/dynamic";
import { searchCareShowsOn } from "../lib/search-care-offer";
import AttributionTracker from "./AttributionTracker";

/**
 * 화면에 떠 있는 요소들(하단 CTA 바 · 운영 공지)을 한곳에서 관리한다.
 *
 * 왜 조건이 필요한가
 *   FloatingCTA 는 "아직 우리 고객이 아닌 사람"을 상담으로 데려오는 장치다.
 *   - /r/…   이미 계약한 사장님이 보는 진행 보고서. 신규 상담을 권하는 문구가 뜨면
 *            맥락에 맞지 않고, 챗봇 아이콘이 본문까지 가린다.
 *   - /admin 대표님 본인이 쓰는 관리자 화면. 자기 사이트에서 자기한테 영업할 이유가 없다.
 *
 * 고객 전용 페이지를 새로 만들면 여기에 경로를 추가한다.
 *
 * CafeNoticePopup 만 성격이 다르다. 영업이 아니라 운영 공지라서 위 조건과 별개로
 * 뜨는 경로를 스스로 고른다. 그 목록은 app/lib/cafe-notice.ts 의 NOTICE_PATHS 다.
 */
// Both offer campaigns use the same routes. The cafe notice is a subset.
const ServiceNotices = dynamic(() => import("./ServiceNotices"), {ssr:false});
const HIDE_ON = ["/r/", "/admin", "/dontstop-lecture", "/tools/procurement"];

export default function SiteChrome() {
  const pathname = usePathname() || "";
  const showNotices = searchCareShowsOn(pathname);
  const [allowOffers,setAllowOffers] = useState(false);
  useEffect(()=>{
    if (!showNotices) return;
    const film = document.querySelector('[data-film]');
    if (!film || !("IntersectionObserver" in window)) {setAllowOffers(true);return}
    setAllowOffers(false);
    const observer=new IntersectionObserver(([e])=>setAllowOffers(!e.isIntersecting));
    observer.observe(film);
    return ()=>observer.disconnect();
  },[pathname,showNotices]);
  useEffect(()=>{
    if(pathname!=="/")return;
    const header=document.querySelector<HTMLElement>("header.fixed");
    const hero=document.querySelector<HTMLElement>('main > section[aria-labelledby="home-title"]');
    if(!header||!hero)return;
    const measure=()=>{
      const h=Math.ceil(header.getBoundingClientRect().height);
      if(h>0&&h<180)hero.style.setProperty("--harang-header",h+"px");
    };
    measure();
    const observer=new ResizeObserver(measure);
    observer.observe(header);
    return ()=>{observer.disconnect();hero.style.removeProperty("--harang-header")};
  },[pathname]);
  if (HIDE_ON.some((prefix) => pathname.startsWith(prefix))) return null;

  return (
    <>
      <style>{`
        main > section[aria-labelledby="home-title"] {padding-top:var(--harang-header,106px)}
        @media(max-width:767px){
          main > section[aria-labelledby="home-title"] {padding-top:var(--harang-header,102px)}
          html {scroll-padding-bottom:calc(84px + env(safe-area-inset-bottom,0px))}
          .harang-floating:has(> div.fixed) {padding-bottom:env(safe-area-inset-bottom,0px)}
          body:has(main :is(input,textarea,select,[contenteditable=true]):focus) .harang-floating > div.fixed {display:none}
        }
      `}</style>
      <div className="harang-floating"><FloatingCTA /></div>
      {showNotices && <ServiceNotices allowOffers={allowOffers} />}
      {/* 광고 유입 경로 저장 + 카카오·전화 클릭 측정. 고객 전용 화면에서는 잴 이유가 없어 위 조건 뒤에 둔다 */}
      <AttributionTracker />
    </>
  );
}
