"use client";
import { useState } from "react";

/** 제작 목적 · 페이지 수 · 자료 상태를 골라 상담 신청서에 미리 담는다 */
export default function HomepageBrief() {
 const [brief,setBrief]=useState(["신규 제작","규모 미정","자료 준비 중"]);
 return <div id="brief" className="mb-12 scroll-mt-36 rounded-3xl bg-slate-950 text-white">
 <h3 className="text-xl font-bold">어떤 홈페이지가 필요하세요?</h3>
 <p className="text-sm text-slate-300 mt-2">선택한 조건을 상담 신청서에 미리 담아 드립니다.</p>
 <div className="my-5 grid gap-3 md:grid-cols-3">
 {[["제작 목적","신규 제작","기존 사이트 개편","문의 동선 개선"],["페이지 수","규모 미정","메인 + 서브 3장","메인 + 서브 5장","메인 + 서브 10장 이상"],["사진과 원고","자료 준비 중","자료 보유","촬영 필요"]].map(([title,...options],i)=><label key={title} className="text-sm">{title}<select className="mt-2 block w-full rounded-lg bg-white p-3 text-base text-slate-900" value={brief[i]} onChange={e=>setBrief(brief.map((x,j)=>j===i?e.target.value:x))}>{options.map(x=><option key={x}>{x}</option>)}</select></label>)}
 </div>
 <a className="inline-flex min-h-11 items-center font-bold underline underline-offset-4" href={"/contact?service=homepage&plan="+encodeURIComponent("제작 견적 · "+brief.join(" · "))}>이 조건으로 견적 받기 →</a>
 </div>
}
