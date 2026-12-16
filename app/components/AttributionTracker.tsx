"use client";

import { Suspense, useEffect, useRef } from "react";
import { captureAttribution, attributionLabel } from "../lib/attribution";
import { usePathname, useSearchParams } from "next/navigation";
import { GA_EVENTS, trackEvent } from "./Analytics";

/**
 * 유입 경로 저장 + 연락 클릭 전환 측정.
 *
 * 카카오 상담·전화 버튼은 사이트 곳곳(헤더·하단 바·상담 페이지·진단 페이지)에 흩어져 있다.
 * 버튼마다 onClick 을 다는 대신 문서 전체에서 한 번만 듣는다.
 * GA_EVENTS.kakaoClick / phoneClick 은 만들어만 두고 부르는 곳이 없던 함수다.
 *
 * 화면에는 아무것도 그리지 않는다.
 */
function LandingTags(){
  const path=usePathname(), query=useSearchParams()?.toString();
  const initial=useRef(true);
  useEffect(()=>{
    captureAttribution(initial.current);
    initial.current=false;
  },[path,query]);
  return null;
}

export default function AttributionTracker() {
  const path=usePathname();
  useEffect(()=>{
    if(!path || !/^\/(services|contact|free-check|portfolio)(\/|$)/.test(path) && path!=="/")return;
    const page=path.split("/").slice(0,3).join("/").slice(0,80);
    const seen=new Set<number>();
    let editing=false;
    function video(e:Event){
      const v=e.target;
      if(!(v instanceof HTMLVideoElement)||!Number.isFinite(v.duration)||!v.duration||v.paused||document.hidden||v.readyState<2)return;
      const step=[95,75,50,25,1].find(x=>v.currentTime/v.duration*100>=x);
      if(!step||seen.has(step))return;
      const rect=v.getBoundingClientRect();
      if(rect.bottom<=0||rect.top>=innerHeight||!rect.width)return;
      seen.add(step);trackEvent("service_video_progress",{page,percent:step,playback:v.autoplay?"auto":"manual"});
    }
    function input(e:Event){
      if(!editing && e.target instanceof Element && e.target.closest("form") && /^\/(contact|free-check)(\/|$)/.test(page)){
        editing=true; trackEvent("inquiry_edit_started",{page});
      }
    }
    function saved(){editing=false}
    function leave(){if(editing){editing=false;trackEvent("inquiry_left_unsaved",{page})}}
    document.addEventListener("timeupdate",video,true);
    document.addEventListener("input",input,true);
    window.addEventListener("harang:saved",saved);
    window.addEventListener("pagehide",leave);
    return ()=>{leave();document.removeEventListener("timeupdate",video,true);document.removeEventListener("input",input,true);window.removeEventListener("harang:saved",saved);window.removeEventListener("pagehide",leave)};
  },[path]);
  useEffect(() => {


    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]");
      if (!a) return;
      const href = a.getAttribute("href") ?? "";
      const label = attributionLabel();
      const where = `${location.pathname}${label ? ` · ${label}` : ""}`.slice(0, 100);
      if (href.startsWith("tel:")) GA_EVENTS.phoneClick(where);
      else if (href.includes("pf.kakao.com")) GA_EVENTS.kakaoClick(where);
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  return <Suspense fallback={null}><LandingTags /></Suspense>;
}
