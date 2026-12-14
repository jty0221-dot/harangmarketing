"use client";

import { useEffect, useState, type FormEvent } from "react";
import Captures from "./Captures";
import { metrics, type Baseline, type Observation } from "../../lib/inquiry-baseline";

type Lookup={pages?:{url:string;checkedAt:string;title?:string;description?:string;status:string}[];status:string; checkedAt:string; query:string; candidates:{title:string;category:string;roadAddress:string}[];blogTotal?:number};
type Data={snapshot:(Baseline & {lookup?:Lookup})|null;captured_at:string|null; history:Observation[]};
const stamp=(d:string)=>new Date(d).toLocaleString("ko-KR",{timeZone:"Asia/Seoul"});

export default function BaselinePanel({id}:{id:number}){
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
 async function printReport(){
  const original=document.getElementById('private-baseline-'+id);
  if(!original)return;
  const page=window.open("","_blank");
  if(!page){window.alert("팝업을 허용한 다음 다시 인쇄해 주세요.");return;}
  page.opener=null;
  page.document.title="하랑마케팅 내부 비교 기록 "+id;
  const clone=original.cloneNode(true) as HTMLElement;
  clone.querySelectorAll("button,details,[role=alert],[data-tools]").forEach(x=>x.remove());
  const style=page.document.createElement('style');
  style.textContent="body{font:14px/1.65 sans-serif;color:#172a42;max-width:760px;margin:30px auto;overflow-wrap:anywhere}h3{font-size:24px;border-bottom:3px solid #065eca;padding-bottom:12px}div{break-inside:avoid;margin:14px 0}p{margin:4px 0}small{color:#51607a}";
  style.textContent+="[data-captures] div{break-inside:auto;margin:0}[data-pair]{border-top:1px solid #bfcbd9;margin-top:20px;padding-top:10px}[data-shots]{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px}figure{margin:0 0 10px;break-inside:avoid}figcaption small{display:block}img{display:block;width:100%;max-height:165mm;object-fit:contain}h4,h5{break-after:avoid;margin:4px 0}@page{size:A4;margin:14mm}";
  const originals=original.querySelectorAll("img");
  const images=Array.from(clone.querySelectorAll("img"),(old,i)=>{
    const img=page.document.createElement("img");
    img.alt=old.alt;
    old.replaceWith(img);
    return {img,source:originals[i]};
  });
  page.document.head.append(style);page.document.body.append(clone);
  await Promise.all(images.map(async ({img,source})=>{
    try{
      await Promise.race([source.decode(),new Promise((_,reject)=>setTimeout(reject,15000))]);
      const canvas=document.createElement("canvas");
      canvas.width=Math.min(1400,source.naturalWidth);
      canvas.height=Math.max(1,Math.round(canvas.width*source.naturalHeight/source.naturalWidth));
      const ctx=canvas.getContext("2d");
      if(!ctx)throw Error();
      ctx.drawImage(source,0,0,canvas.width,canvas.height);
      img.src=canvas.toDataURL("image/jpeg",.94);
      await img.decode();
    }catch{img.replaceWith(page.document.createTextNode("캡처 이미지 불러오기 실패 · 원본 확인 필요"));}
  }));
  if(!page.closed)page.print();
 }
 return <section id={'private-baseline-'+id} className="rounded-xl bg-white p-4 text-sm space-y-2 ring-1 ring-gray-100 break-words">
  <h3 className="font-bold">접수 당시와 이후 비교</h3>
  {error&&<p role="alert" className="text-red-700">{error} <button type="button" onClick={()=>{setError("");setVersion(v=>v+1);}}>다시 조회</button></p>}
  {!data&&!error&&<p>기록 확인 중</p>}
  {data&&<>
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
   <Captures id={id}/>
   <button type="button" className="text-blue-700 font-bold" onClick={printReport}>이 업체 비교 기록만 인쇄 / PDF 저장</button>
   <hr/>
   {data.history.length===0&&<p>검증한 수치 보완 대기</p>}
   {data.history.map((x,i)=>{
    const before=data.history.find(o=>o.stage==="before"&&o.metric===x.metric&&o.subject===x.subject);
    const diff=before?x.amount-before.amount:0;
    return <div key={i}><b>{x.stage==="before"?"기준":"이후"} · {x.metric} · {x.subject}</b>
     <p>{x.observedOn} · {x.amount} {x.stage==="after"&&before&&(" (기준 "+before.amount+" 대비 "+(x.metric==="검색 순위"?(diff===0?"유지":Math.abs(diff)+"계단 "+(diff<0?"상승":"하락")):(diff>0?"+":"")+diff)+")")}</p>
     <small>{x.evidence}</small></div>;
   })}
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
   </details>
  </>}
 </section>;
}
