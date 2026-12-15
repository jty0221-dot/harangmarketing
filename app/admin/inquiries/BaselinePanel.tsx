"use client";

import { useEffect, useState, type FormEvent } from "react";
import RankTrend from "./RankTrend";
import Captures from "./Captures";
import { metrics, type Baseline, type Observation } from "../../lib/inquiry-baseline";

type Lookup={pages?:{url:string;checkedAt:string;title?:string;description?:string;status:string}[];status:string; checkedAt:string; query:string; candidates:{title:string;category:string;roadAddress:string}[];blogTotal?:number};
type Data={snapshot:(Baseline & {lookup?:Lookup})|null;captured_at:string|null; history:Observation[]};
const stamp=(d:string)=>new Date(d).toLocaleString("ko-KR",{timeZone:"Asia/Seoul"});

export default function BaselinePanel({id,masked=false}:{id:number;masked?:boolean}){
 const [data,setData]=useState<Data|null>(null);
 const [error,setError]=useState("");
 const [busy,setBusy]=useState(false);
 const [version,setVersion]=useState(0);
 useEffect(()=>{
  const c=new AbortController();
  fetch("/api/admin/inquiries?baseline="+id,{cache:"no-store",signal:c.signal})
   .then(async res=>{if(!res.ok)throw Error();const json=await res.json();if(!c.signal.aborted)setData(json.data);})
   .catch(()=>{if(!c.signal.aborted)setError("기준 기록을 읽지 못했습니다.");});
  return ()=>c.abort();
 },[id,version]);
 async function save(e:FormEvent<HTMLFormElement>){
  e.preventDefault();
  const f=e.currentTarget, values=Object.fromEntries(new FormData(f));
  setBusy(true);setError("");
  try{
   const res=await fetch("/api/admin/inquiries",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...values,id,op:"observation",amount:Number(values.amount)})});
   const result=await res.json();
   if(!result.ok)throw Error(result.error||"관리자 인증을 확인해 주세요.");
   f.reset();setVersion(v=>v+1);
  }catch(ex){setError(ex instanceof Error?ex.message:"저장 실패");}
  finally{setBusy(false);}
 }
 const snap=data?.snapshot,diag=snap?.diagnosis,lookup=snap?.lookup;
 function printReport(){
  if(!data)return;
  const w=window.open("","_blank");
  if(!w){setError("인쇄 창을 열 수 없습니다");return}
  w.opener=null;
  const doc=w.document;
  doc.title="하랑마케팅 비교 기록";
  doc.body.style.cssText="font:16px/1.8 sans-serif;color:#152c43;padding:5%";
  function line(tag:string,value:string){
    const e=doc.createElement(tag);e.textContent=value;doc.body.appendChild(e);
  }
  line("h1","하랑마케팅 · 전후 비교");
  const groups=new Map<string,number>();
  for(const x of [...data.history].sort((a,b)=>a.observedOn.localeCompare(b.observedOn))){
    if(!metrics.includes(x.metric)||!Number.isSafeInteger(x.amount)||!/^\d{4}-\d{2}-\d{2}$/.test(x.observedOn)||!["before","after"].includes(x.stage))continue;
    const key=JSON.stringify([x.metric,x.subject]);
    if(!groups.has(key))groups.set(key,groups.size+1);
    line("p",["항목 "+groups.get(key),x.metric,x.stage==="before"?"기준":"이후",x.observedOn,String(x.amount)].join(" · "));
  }
  if(!groups.size)line("p","확인된 수치가 없습니다.");
  w.print();
 }



































 return <section id={'private-baseline-'+id} className="rounded-xl bg-white p-4 text-sm space-y-2 ring-1 ring-gray-100 break-words">
  <h3 className="font-bold">접수 당시와 이후 비교</h3>
  {error&&<p role="alert" className="text-red-700">{error} <button type="button" onClick={()=>{setError("");setVersion(v=>v+1);}}>다시 조회</button></p>}
  {!data&&!error&&<p>기록 확인 중</p>}
  {data&&<>
   <div className="grid gap-2 sm:grid-cols-2">
    {data.history.filter(x=>x.stage==="before").map((base,i)=>{
      const latest=data.history.filter(x=>x.stage==="after"&&x.metric===base.metric&&x.subject===base.subject&&x.observedOn>base.observedOn).sort((a,b)=>b.observedOn.localeCompare(a.observedOn))[0];
      const rank=base.metric==="검색 순위",unit=rank?"위":"";
      const diff=latest?(latest.amount-base.amount)*(rank?-1:1):null;
      return <article key={i} className="bg-slate-50 p-3 rounded-xl">
       <p className="font-bold">{base.metric} · {masked?"조건 "+(i+1):base.subject}</p>
       <div className="my-2 grid grid-cols-2 gap-2">{[base,latest].map((v,j)=><div key={j}><small>{j?"최근":"기준"} {v?.observedOn}</small><strong className="block text-lg">{v?v.amount.toLocaleString()+unit:"미측정"}</strong></div>)}</div>
       <b className={diff===null||!diff?"text-slate-600":diff>0?"text-blue-800":"text-amber-900"}>{diff===null?"후속 기록 대기":diff===0?"변동 없음":Math.abs(diff).toLocaleString()+(rank?(diff>0?"계단 상승":"계단 하락"):(diff>0?" 증가":" 감소"))}</b>
      </article>;
    })}
   </div>
   <RankTrend key={id} history={data.history} masked={masked}/>
   {!masked&&<>
   {snap?.channels?.map(url=>{
     const place=/^https:\/\/m\.place\.naver\.com\/place\/(\d+)$/.exec(url);
     return place?<a key={url} className="block py-2 font-bold text-blue-800" href={"/admin/ranks?place="+place[1]}>애드랭크에서 해당 매장 순위 확인 · {place[1]}</a>:null;
   })}
   {snap&&data.captured_at?<>
    <p>{stamp(data.captured_at)} · {snap.source} · {snap.service||"서비스 확인 필요"}</p>
    <p>{[snap.business,snap.region,snap.industry].filter(Boolean).join(" · ")} {(!snap.business||!snap.channels.length)?" · 업체 또는 채널 보완 대기":" · 입력 정보 확인 필요"}</p>
    {snap.channels.map(url=><p key={url}>{url}</p>)}
    {snap.reportedRank&&<p>신청자 입력 순위 범위 {snap.reportedRank}</p>}
    {diag&&<div className="bg-slate-50 p-2">
     <b>무료진단 입력 자료 · 검증 전</b>
     <p>{diag.date} {diag.candidate} {diag.category} · 블로그 검색 결과 {diag.blog??"미확인"}</p>
     {diag.keywords.map((k,i)=><p key={i}>{k.keyword} 검색량 PC {k.pc??"미확인"} / 모바일 {k.mobile??"미확인"}</p>)}
    </div>}
    {lookup&&<div className="bg-blue-50 p-2">
     <b>공개 검색 후보 · {lookup.status}</b>
     <p>{stamp(lookup.checkedAt)} · {lookup.query}</p>
     {lookup.candidates?.map((x,i)=><p key={i}>{x.title} · {x.category} · {x.roadAddress}</p>)}
     <p>블로그 검색 결과 {lookup.blogTotal??"미확인"} · 동명이 포함 가능. 업체 일치와 순위는 별도 확인하세요.</p>
    </div>}
   </>:<p>기존 문의 · 최초 자동 기록 없음</p>}
   {snap&&!lookup&&<p>공개 조회 대기 또는 미확인</p>}
   {lookup?.pages?.map(x=><div key={x.url}><b>{x.status} · {stamp(x.checkedAt)}</b><p>{x.url}</p><p>{x.title} {x.description}</p></div>)}
   <p>작업 전후 같은 화면에서 상세설명, 메뉴 설명란, 찾아오는 길을 확인하고 증빙 파일명을 남겨 주세요. 공개 문구는 화면 캡처와 구분합니다.</p>
   <Captures id={id}/></>}
   <button type="button" className="text-blue-700 font-bold" onClick={printReport}>익명 수치만 인쇄 / PDF 저장</button>
   <hr/>
   {data.history.length===0&&<p>검증한 수치 보완 대기</p>}
   {data.history.map((x,i)=>{
    if(x.metric==="검색 순위")return null;
    const before=data.history.find(o=>o.stage==="before"&&o.metric===x.metric&&o.subject===x.subject&&o.observedOn<x.observedOn);
    const diff=before?x.amount-before.amount:0;
    const peak=Math.max(x.amount,before?.amount||0,1);
    return <div className="p-3 rounded-lg bg-slate-50 space-y-2" key={i}><b>{x.stage==="before"?"기준":"이후"} · {x.metric} · {masked?"조건 "+(1+data.history.findIndex(o=>o.metric===x.metric&&o.subject===x.subject)):x.subject}</b>
     <p>{x.observedOn} · {x.amount} {x.stage==="after"&&before&&(" (기준 "+before.amount+" 대비 "+((diff>0?"+":"")+diff)+")")}</p>
     {before&&x.stage==="after"&&<div className="space-y-2">
       {[before,x].map((v,j)=><div key={j} className="flex gap-3 items-center text-xs"><span>{j?"이후":"기준"}</span><span aria-hidden className="flex-1 bg-slate-200 rounded-full h-2"><span className={"block h-full rounded-full "+(j?"bg-blue-600":"bg-slate-500")} style={{width:v.amount/peak*100+"%"}}/></span><b>{v.amount.toLocaleString()}</b></div>)}
     </div>}
     {!masked&&<small>{x.evidence}</small>}</div>;
   })}
   {!masked&&<>
   <details><summary className="cursor-pointer font-bold text-blue-700">검증한 수치 추가</summary>
    <p className="my-2 text-xs">기준은 한 번만 저장합니다. 동일한 키워드·기간 기준으로 다음 날 이후의 관측치를 추가하세요. 연락처·비공개 주소는 제외하세요.</p>
    <form onSubmit={save} className="grid gap-2 sm:grid-cols-2 [&>*]:min-w-0 [&>*]:border [&>*]:rounded-lg [&>*]:p-2">
     <select aria-label="단계" name="stage"><option value="before">기준</option><option value="after">이후</option></select>
     <select aria-label="지표" name="metric">{metrics.map(m=><option key={m}>{m}</option>)}</select>
     <input required name="subject" aria-label="비교 조건" placeholder="검색어 또는 채널·기간" maxLength={100}/>
     <input required name="observedOn" aria-label="실측일" type="date"/>
     <input required name="amount" aria-label="실측 수치" placeholder="실측 수치" type="number" min="0" max="2147483647"/>
     <input required name="evidence" aria-label="근거" placeholder="근거 문서명·출처" maxLength={150}/>
     <button type="submit" disabled={busy} className="bg-blue-700 text-white">{busy?"저장 중":"기록 추가"}</button>
    </form>
   </details></>}
  </>}
 </section>;
}
