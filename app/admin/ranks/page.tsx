"use client";
import {useState,useEffect} from "react";
import {AdminHeader,AdminFooter} from "../AdminNav";
import RankTrend from "../inquiries/RankTrend";
import type {Observation} from "../../lib/inquiry-baseline";

type Row=[string,string,string,(number|null)[]];
type Sheet={day:string;items:Row[]};
const date=(end:string,i:number)=>new Date(Date.parse(end)+(i-29)*86400000).toISOString().slice(0,10);
const clean=(s:string)=>s.replace(/\s/g,"").toLowerCase();
const fmt=(v:number|null)=>v==null?"미집계":v+"위";
function delta(r:Row){
 const v=r[3],a=v[28],b=v[29];
 return a&&b?a-b:null;
}
function trend(v:number|null){
 return v==null?"비교 불가":v===0?"유지":Math.abs(v)+(v>0?" 상승":" 하락");
}
function Overview({values,day}:{values:Row[3];day:string}){
 const peak=Math.max(5,...values.map(v=>v||0));
 const y=(v:number)=>8+(v-1)*80/(peak-1);
 return <div className="mt-3">
  <div className="flex gap-2">
   <div className="flex flex-col justify-between text-xs text-slate-500 py-1"><span>1위</span><span>{peak}위</span></div>
   <svg role="img" aria-label="30일 순위 전체 추이, 비어 있는 날짜는 미집계" className="min-w-0 flex-1 h-28" viewBox="0 0 290 96" preserveAspectRatio="none">
    {[8,48,88].map(t=><path key={t} d={"M0 "+t+"H290"} stroke="#d5dfeb" vectorEffect="non-scaling-stroke"/>)}
    {values.map((v,i)=>v&&values[i-1]?<line key={i} x1={(i-1)*10} x2={i*10} y1={y(values[i-1]!)} y2={y(v)} stroke="#1665cc" strokeWidth="2.5" vectorEffect="non-scaling-stroke"/>:null)}
    {values.map((v,i)=>v?<circle key={i} cx={i*10} cy={y(v)} r={1.7} fill="#0b4899"><title>{date(day,i)} · {v}위</title></circle>:null)}
   </svg>
  </div>
  <div className="ml-8 flex justify-between text-xs text-slate-500">{[0,7,14,21,29].map(i=><span key={i}>{date(day,i).slice(5).replace("-",".")}</span>)}</div>
 </div>
}

export default function Ranks(){
 const [data,set]=useState<Sheet>(),[error,warn]=useState(""),[query,search]=useState(""),[place,select]=useState(""),[mode,filter]=useState(0),[picked,choose]=useState<Row>(),[mask,hide]=useState(false);
 useEffect(()=>{
  select(new URLSearchParams(location.search).get("place")||"");
  const c=new AbortController();
  fetch("/api/admin/ranks",{cache:"no-store",signal:c.signal}).then(async r=>{
   if(!r.ok)throw Error(r.status===401?"로그인을 다시 확인해 주세요.":"애드랭크 자료를 읽지 못했습니다.");
   const d:Sheet=await r.json();if(!c.signal.aborted)set(d);
  }).catch(e=>{if(!c.signal.aborted)warn(e.message)});
  return ()=>c.abort();
 },[]);
 const today=new Date(Date.now()+32400000).toISOString().slice(0,10);
 const items=data?.items||[];
 const places=Array.from(new Map(items.map(r=>[r[0],r[1]])).entries()).sort((a,b)=>a[1].localeCompare(b[1],"ko"));
 const group=items.filter(r=>(!place||r[0]===place)&&clean(r[1]+r[2]).includes(clean(query)));
 const sets=[group,group.filter(r=>(delta(r)??0)>0),group.filter(r=>(delta(r)??0)<0),group.filter(r=>r[3][29]===null)];
 const list=sets[mode],row=picked&&list.includes(picked)?picked:list.find(r=>r[3][29]!==null)||list[0];
 const history:Observation[]=[];
 if(row&&data)row[3].forEach((v,i)=>{if(v!==null)history.push({stage:history.length?"after":"before",metric:"검색 순위",subject:row[2],amount:v,observedOn:date(data.day,i),evidence:"애드랭크 플레이스 모니터링"})});
 const reset=()=>{search("");select("");filter(0);choose(undefined)};
 return <main className="min-h-screen bg-slate-50 text-slate-900 [overflow-wrap:anywhere]">
  <style>{"@media print{main{display:none!important}}"}</style>
  <AdminHeader/>
  <div className="max-w-6xl mx-auto py-6 px-3 md:px-7 space-y-4">
   <a className="text-sm text-blue-800" href="/admin/inquiries">← 문의 관리</a>
   <header className="flex flex-wrap items-center justify-between gap-3">
    <h1 className="text-2xl font-bold">애드랭크 순위</h1>
    <button onClick={()=>{hide(!mask);search("")}} className="bg-white border rounded-lg px-3 py-2 text-sm">{mask?"내부 보기":"업체명·검색어 가리기"}</button>
   </header>
   {error?<p role="alert">{error} <button onClick={()=>location.reload()}>다시 조회</button></p>:!data?<p>순위 확인 중…</p>:<>
    <p className="text-sm text-slate-600">{date(data.day,0)} ~ {data.day} · {places.length}개 매장 · {items.length}개 조합 · 마지막 날 {items.filter(r=>r[3][29]!=null).length}건 측정</p>
    <div role="status" className={"rounded-xl px-4 py-3 text-sm "+(today===data.day?"bg-emerald-50 text-emerald-900":"bg-amber-50 text-amber-950")}>
     <b>{today===data.day?"오늘 측정분 반영":"오늘 자료 대기 중 · 마지막 측정 "+data.day}</b>
     <p>한국 시간 13:35 갱신 예정 · 미수집 시 19:35 재시도</p>
     <button className="underline py-2" onClick={()=>location.reload()}>저장된 순위 다시 확인</button>
    </div>
    {!mask&&<div className="grid gap-2 md:grid-cols-[1fr_1fr_auto]">
     <select aria-label="매장" className="min-w-0 rounded-lg bg-white border px-3 py-3" value={place} onChange={e=>{reset();select(e.target.value)}}><option value="">전체 매장</option>{place&&!places.some(x=>x[0]===place)&&<option value={place}>연결된 매장 없음</option>}{places.map(([id,name])=><option key={id} value={id}>{name} · {id}</option>)}</select>
     <input type="search" aria-label="검색" placeholder="매장명 또는 검색어 찾기" className="min-w-0 rounded-lg bg-white border px-3 py-3" value={query} onChange={e=>{search(e.target.value);filter(0);choose(undefined)}}/>
     <button className="text-sm py-2 text-blue-800" onClick={reset}>전체 보기</button>
    </div>}
    <div className="grid grid-cols-4 gap-1 rounded-xl bg-slate-950 p-2 text-white">
     {["전체","전일 상승","전일 하락","미집계"].map((n,i)=><button className="rounded-lg py-3 aria-pressed:bg-blue-700" aria-pressed={mode===i} key={n} onClick={()=>{filter(i);choose(undefined)}}><span className="text-xs">{n}</span><b className="block text-xl">{sets[i].length}</b></button>)}
    </div>
    {row?<div className="grid lg:grid-cols-[320px_minmax(0,1fr)] items-start gap-4">
     <div className="order-2 lg:order-1 bg-white rounded-xl p-2 max-h-[540px] overflow-y-auto">
      {list.map(r=><button key={JSON.stringify([r[0],r[2]])} aria-pressed={row===r} className="flex w-full text-left justify-between gap-2 p-3 border-b border-slate-100 aria-pressed:bg-blue-50 rounded-lg text-sm" onClick={()=>{choose(r);document.getElementById("rank-focus")?.scrollIntoView({block:"start"})}}>
       <span>{mask?"항목 "+(items.indexOf(r)+1):<><strong>{r[2]}</strong><span className="block text-xs text-slate-500">{r[1]}</span></>}</span>
       <span className="text-right shrink-0"><b>{fmt(r[3][29])}</b><span className="block text-xs">{trend(delta(r))}</span></span>
      </button>)}
     </div>
     <section id="rank-focus" className="min-w-0 scroll-mt-6 order-1 lg:order-2 rounded-xl bg-white p-3 md:p-5 space-y-4">
      <h2 className="font-bold text-lg">{mask?"항목 "+(items.indexOf(row)+1):row[1]+" · "+row[2]}</h2>
      <select aria-label="순위 항목 이동" className="w-full rounded-lg border py-3 px-2 text-sm" value={list.indexOf(row)} onChange={e=>choose(list[Number(e.target.value)])}>{list.map((r,i)=><option key={i} value={i}>{mask?"항목 "+(items.indexOf(r)+1):r[1]+" · "+r[2]} · {fmt(r[3][29])}</option>)}</select>
      <p className="text-sm">{data.day} 기준 <b>{fmt(row[3][29])}</b> · 전일 대비 {trend(delta(row))}</p>
      <div className="grid grid-cols-3 gap-2 text-sm">
       {[["7일 전",fmt(row[3][22])],["30일 최고",history.length?fmt(Math.min(...row[3].filter((v):v is number=>v!==null))):"미집계"],["측정일",history.length+" / 30"]].map(([label,value])=><div className="bg-slate-50 rounded-lg p-2" key={label}>{label}<b className="block text-base">{value}</b></div>)}
      </div>
      <Overview values={row[3]} day={data.day}/>
      <p className="text-xs text-slate-600">빈 구간은 순위 미집계입니다. 아래 상세 그래프는 측정된 날짜만 비교합니다.</p>
      {history.length?<RankTrend key={items.indexOf(row)} history={history} masked={mask}/>:<p>이 기간에 측정된 순위가 없습니다.</p>}
     </section>
    </div>:<p>조건에 맞는 항목이 없습니다. <button className="text-blue-700" onClick={reset}>전체 보기</button></p>}
   </>}
  </div>
  <AdminFooter/>
 </main>
}
