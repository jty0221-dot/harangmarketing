"use client";
import {useState,useEffect} from "react";
import {AdminHeader,AdminFooter} from "../AdminNav";
import {cleanTag,group71,currentMonth,qualities,type Lead71,type Cost71} from "../../lib/attribution-report";
type Report={month:string;rows:Lead71[];costs:Cost71[]};
const money=(n:number|null)=>n===null?"—":n.toLocaleString("ko-KR")+"원";
const field="bg-white border border-slate-300 rounded-lg px-3 py-2 min-w-0";
export default function AttributionPage(){
 const [month,change]=useState(currentMonth),[data,set]=useState<Report>(),[notice,say]=useState(""),[busy,wait]=useState(false),[version,refresh]=useState(0);
 const [tags,edit]=useState(["chatgpt","cpc","homepage",""]);
 const link="https://www.harangmarketing.com/services/homepage?"+new URLSearchParams(Object.fromEntries(["utm_source","utm_medium","utm_campaign","utm_content"].map((key,i)=>[key,cleanTag(tags[i])])));
 useEffect(()=>{
  const c=new AbortController();
  fetch("/api/admin/attribution?month="+month,{signal:c.signal,cache:"no-store"}).then(async r=>{
   if(!r.ok)throw Error(r.status===401?"로그인이 필요합니다.":"자료를 불러오지 못했습니다.");
   const body=await r.json();if(!c.signal.aborted)set(body);
  }).catch(e=>{if(!c.signal.aborted)say(e.message)});
  return ()=>c.abort();
 },[month,version]);
 async function save(values:object){
  wait(true);say("");
  try{
   const r=await fetch("/api/admin/attribution",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({month,...values})});
   if(!r.ok)throw Error();
   const check=await fetch("/api/admin/attribution?month="+month,{cache:"no-store"});
   if(!check.ok)throw Error();
   set(await check.json());say("저장 후 다시 조회했습니다.");
  }catch{say("저장을 확인하지 못했습니다. 다시 조회해 주세요.")}finally{wait(false)}
 }
 const groups=data&&month===data.month?group71(data.rows,data.costs):null;
 return <><AdminHeader/><main className="max-w-5xl mx-auto p-4 py-8 text-slate-900 space-y-5 [overflow-wrap:anywhere]">
 <a href="/admin/inquiries" className="text-blue-800">← 문의 관리</a>
 <h1 className="text-2xl font-bold">광고별 문의와 계약</h1>
 <div className="flex flex-wrap gap-2 items-center"><label>접수월 <input type="month" disabled={busy} className={field} max={currentMonth()} value={month} onChange={e=>{if(e.target.value){change(e.target.value);say("");set(undefined)}}}/></label>
 <button disabled={busy} className={field} onClick={()=>{say("");set(undefined);refresh(version+1)}}>다시 조회</button></div>
 <p className="text-sm text-slate-600">한국 시간 접수월 기준으로 문의 한 건씩 계산합니다. 유효는 직접 판정한 건과 계약 건, 상담은 예약 또는 제안 전달 이력이 있는 건입니다. 계약은 일정·계약에서 현재 계약 단계인 건만 포함합니다. 전환율은 전체 문의 대비 계약 비율입니다.</p>
 <details className="border rounded-xl p-4"><summary className="font-bold cursor-pointer">홈페이지 제작 광고용 추적 링크 만들기</summary>
 <p className="my-3 text-sm">소재마다 다른 고유 코드를 사용하세요. 고객 정보는 입력하지 마세요. 유입 후 30일 내 마지막 태그 기준이며 광고 설정은 변경되지 않습니다.</p>
 <div className="grid gap-2 md:grid-cols-4">{["매체","유형","캠페인","소재 코드"].map((name,i)=><label key={name}>{name}<input className={field+" w-full"} maxLength={[15,10,30,40][i]} value={tags[i]} onChange={e=>edit(tags.map((t,j)=>i===j?e.target.value:t))}/></label>)}</div>
 {tags.every(t=>t&&t===cleanTag(t))?<textarea className={field+" mt-3 w-full"} aria-label="추적 링크" readOnly value={link} onFocus={e=>e.currentTarget.select()}/>:<p>한글·영문·숫자·마침표·밑줄·하이픈으로 네 항목을 채워 주세요.</p>}</details>
 <p role="status">{busy?"저장 중…":notice}</p>
 {!groups&&!notice&&<p>조회 중…</p>}
 {groups?.length===0&&<p>이 달의 접수 기록이 없습니다.</p>}
 {groups?.map(g=><section key={month+g.bucket} className="border rounded-2xl p-4 space-y-4">
 <h2 className="font-bold text-lg">{g.tags.slice(0,3).filter(Boolean).join(" / ")} · {g.tags[3]||"소재 미확인"}</h2>
 <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-lg">
 {[["문의",g.rows.length],["유효",g.valid],["상담·제안",g.consults],["계약",g.signed],["전환율",g.rows.length?(g.signed/g.rows.length*100).toFixed(1)+"%":"—"],["계약액 · VAT 별도",g.signed===g.missing&&g.missing?"미입력":money(g.revenue)],["광고비",money(g.spend)],["계약당 광고비",money(g.cpa)]].map(([k,v])=><div key={k}><dt className="text-xs text-slate-600">{k}</dt><dd className="font-bold">{v}</dd></div>)}</dl>
 {g.missing>0&&<p>계약액 미입력 {g.missing}건</p>}
 {g.tags[3]&&<form key={String(g.spend)} className="flex flex-wrap gap-2 items-center" onSubmit={e=>{e.preventDefault();const value=new FormData(e.currentTarget).get("cost");void save({op:"cost",bucket:g.bucket,spend:value===""?null:Number(value)})}}>
 <label>월 광고비 <input className={field+" w-36"} name="cost" type="number" step="1" min="0" max="99999999999" defaultValue={g.spend??""} placeholder="원 단위"/></label><button disabled={busy} className={field}>비용 저장</button><small>빈칸 저장 시 입력값 삭제</small></form>}
 <details><summary className="cursor-pointer">문의별 판정과 계약 확인</summary>
 {g.rows.map(r=><div key={r.id} className="py-2 flex flex-wrap gap-3 items-center border-b"><a className="underline" href={"/admin/inquiries?id="+r.id}>{r.day} · #{r.id}</a><span>{r.stage}</span>
 <select className={field} aria-label={"문의 "+r.id+" 판정"} value={r.stage==="계약"?"유효":r.quality} disabled={busy||r.stage==="계약"} onChange={e=>void save({op:"quality",id:r.id,quality:e.target.value})}>{qualities.map(q=><option key={q}>{q}</option>)}</select>
 {r.stage==="계약"&&money(r.amount)}</div>)}</details>
 </section>)}</main><AdminFooter/></>
}
