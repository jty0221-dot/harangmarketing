"use client";

import {useEffect, useRef, useState} from "react";
import type {Observation} from "../../lib/inquiry-baseline";

const change=(a:number,b:number)=>a===b?"순위 유지":Math.abs(a-b)+"계단 "+(a>b?"상승":"하락");
const short=(day:string)=>day.slice(5).replace("-",".");

function Chart({rows,title,masked}:{rows:Observation[];title:string;masked:boolean}){
 const latest=rows[rows.length-1];
 const base=rows.find(r=>r.stage==="before");
 const best=Math.min(...rows.map(r=>r.amount));
 const worst=Math.max(5,...rows.map(r=>r.amount));
 const step=Math.ceil((worst-1)/4);
 const [picked,choose]=useState<string>();
 const current=rows.find(r=>r.observedOn===picked)??latest;
 const scroller=useRef<HTMLDivElement>(null);
 useEffect(()=>{
   const node=scroller.current;
   if(node)node.scrollLeft=node.scrollWidth;
 },[latest.observedOn]);
 const y=(rank:number)=>34+(rank-1)*40/step;
 const x=(i:number)=>rows.length===1?50:100*i/(rows.length-1);
 const dates=rows.map((r,i)=>x(i)+","+y(r.amount)).join(" ");
 const crossYear=rows[0].observedOn.slice(0,4)!==latest.observedOn.slice(0,4);
 return <article data-rank="" className="rounded-xl border border-slate-200 p-3 md:p-5 space-y-3">
   <header className="flex flex-wrap items-center justify-between gap-2">
    <h4 className="font-bold text-base text-slate-900">검색 순위 · {title}</h4>
    <span className="text-xs text-slate-600">{rows[0].observedOn} ~ {latest.observedOn}</span>
   </header>
   <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
     <strong className="text-2xl text-slate-950">{base&&base!==latest&&<><span className="text-slate-500">{base.amount}위</span> → </>}{latest.amount}위</strong>
     {base&&base!==latest&&<b className={"rounded-md px-2 py-1 "+(base.amount>=latest.amount?"bg-teal-50 text-teal-800":"bg-orange-50 text-orange-900")}>{change(base.amount,latest.amount)}</b>}
     <span className="text-xs text-slate-600">최고 {best}위 · 실측 {rows.length}회</span>
   </div>
   <div className="flex items-start">
    <svg width="38" height="240" aria-hidden className="shrink-0">
      {[0,1,2,3,4].map(i=><text key={i} x="34" y={38+40*i} textAnchor="end" fontSize="11" fill="#475569">{1+i*step}위</text>)}
    </svg>
    <div ref={scroller} className="min-w-0 flex-1 overflow-x-auto" tabIndex={0} aria-label="검색 순위 그래프, 날짜별 측정점 선택">
     <div className="relative h-[240px]" style={{minWidth:(crossYear?92:36)*rows.length,paddingInline:crossYear?46:18}}>
      <div className="relative h-full">
       <svg aria-hidden viewBox="0 0 100 240" preserveAspectRatio="none" width="100%" height="240">
         {[0,1,2,3,4].map(i=><line key={i} x1="0" x2="100" y1={34+i*40} y2={34+i*40} stroke="#dae3ef" vectorEffect="non-scaling-stroke"/>)}
         {rows.length>1&&<><polygon points={"0,194 "+dates+" 100,194"} fill="#2563eb" opacity=".07"/>
         <polyline points={dates} fill="none" stroke="#1d63dd" strokeWidth="3" strokeLinejoin="round" vectorEffect="non-scaling-stroke"/></>}
       </svg>
       {rows.map((r,i)=><button type="button" key={r.observedOn+i} onClick={()=>choose(r.observedOn)} aria-pressed={current===r}
         aria-label={r.observedOn+" "+r.amount+"위"} style={{left:x(i)+"%",width:crossYear?90:36}}
         className="group absolute top-0 h-full -translate-x-1/2 rounded-md hover:bg-blue-500/5 focus-visible:outline-blue-600">
         <span className="absolute left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-white px-1 text-[11px] sm:text-xs font-bold text-blue-900" style={{top:y(r.amount)-27}}>{r.amount}위</span>
         <span className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 size-3 rounded-full bg-blue-600 border-2 border-white ring-1 ring-blue-600 group-aria-pressed:ring-4 group-aria-pressed:ring-blue-200" style={{top:y(r.amount)}}/>
         <span className="absolute inset-x-0 bottom-2 text-[11px] sm:text-xs text-slate-600 group-aria-pressed:font-bold group-aria-pressed:text-blue-800">{crossYear?r.observedOn:short(r.observedOn)}</span>
       </button>)}
      </div>
     </div>
    </div>
   </div>
   <p className="text-xs text-slate-600">{rows.length===1?"다음 실측값을 등록하면 추이선이 표시됩니다.":"측정일을 누르면 직전 순위와 비교할 수 있습니다."}</p>
   <div aria-live="polite" className="bg-slate-50 p-3 rounded-lg">
     <b>{current.observedOn} · {current.amount}위</b>
     <span className="block sm:inline sm:ml-3">{rows.indexOf(current)>0?"직전 대비 "+change(rows[rows.indexOf(current)-1].amount,current.amount):"첫 측정"}</span>
     {!masked&&<p className="text-xs text-slate-600 mt-1">근거 · {current.evidence}</p>}
   </div>
   <details><summary className="cursor-pointer text-blue-800 text-sm font-semibold py-1">날짜별 순위표</summary>
    <table className="w-full text-left text-xs"><thead><tr><th>측정일</th><th>순위</th><th>직전 대비</th></tr></thead>
    <tbody>{rows.map((r,i)=><tr className="border-t border-slate-200" key={i}><td className="py-2">{r.observedOn}</td><td>{r.amount}위</td><td>{i?change(rows[i-1].amount,r.amount):"—"}</td></tr>)}</tbody></table>
   </details>
 </article>
}

export default function RankTrend({history,masked}:{history:Observation[];masked:boolean}){
 const groups=new Map<string,Observation[]>();
 for(const r of history){
  if(r.metric!=="검색 순위"||!Number.isSafeInteger(r.amount)||r.amount<1||!/^\d{4}-\d{2}-\d{2}$/.test(r.observedOn))continue;
  if(!groups.has(r.subject))groups.set(r.subject,[]);
  groups.get(r.subject)!.push(r);
 }
 return <>{Array.from(groups,([name,rows],i)=><Chart key={JSON.stringify([name,masked])} rows={rows.sort((a,b)=>a.observedOn.localeCompare(b.observedOn))} title={masked?"조건 "+(i+1):name} masked={masked}/>)}</>
}
