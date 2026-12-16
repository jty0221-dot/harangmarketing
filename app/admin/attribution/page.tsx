"use client";
import {useState,useEffect} from "react";
import {AdminHeader,AdminFooter} from "../AdminNav";
import {closed,stages,reasons,valid,type Record62} from "../../lib/ops62";
import {creativeSummary,matchCreative} from "./creatives";
import {creativeCode,followup,cleanTag,group71,currentMonth,qualities,type Lead71,type Cost71} from "../../lib/attribution-report";
type Actual={name:string;through:string;views:number;clicks:number;spend:number};
type Report={actuals:Actual[];captures:{id:number;kind:string;stage:string;status:string;missing:boolean}[];month:string;rows:Lead71[];costs:Cost71[]};
const money=(n:number|null)=>n===null?"—":n.toLocaleString("ko-KR")+"원";
const field="bg-white border border-slate-300 rounded-lg px-3 py-3 min-w-0 min-h-12 max-w-full text-base";
export default function AttributionPage(){
 const [month,change]=useState(currentMonth),[data,set]=useState<Report>(),[notice,say]=useState(""),[busy,wait]=useState(false),[version,refresh]=useState(0);
 const [tags,edit]=useState(["chatgpt","paid","harang-homepage",""]);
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
 const [draft,modify]=useState<Record62|null>(null),[pending,setPending]=useState(false);
 async function commitDeal(x:Record62){
  wait(true);say("");
  try{
   const post=await fetch("/api/admin/ops",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(x)});
   if(post.status===409){say("다른 화면에서 변경했습니다. 다시 조회한 뒤 수정하세요.");return}
   if(!post.ok)throw Error();
   const check=await fetch("/api/admin/attribution?month="+month,{cache:"no-store"});
   if(!check.ok)throw Error();
   const next:Report=await check.json(),saved=next.rows.find(y=>y.id===x.id);
   set(next);
   if(!saved||saved.v!==x.v+1||saved.stage!==x.stage||saved.amount!==x.amount||saved.due!==x.due||saved.cost!==x.cost)throw Error();
   modify(null);say("문의 #"+x.id+" · "+saved.stage+" 저장 및 집계 확인 완료");
  }catch{say("저장 결과가 불확실합니다. 재입력 전에 다시 조회해 주세요.")}finally{wait(false)}
 }
 const [onlySite,limitSite]=useState(false);
 const actuals=(data?.actuals||[]).filter(x=>!onlySite||x.name.startsWith("서비스_홈페이지 제작_"));
 const total=actuals.reduce((a,x)=>({views:a.views+x.views,clicks:a.clicks+x.clicks,spend:a.spend+x.spend}),{views:0,clicks:0,spend:0});
 const groups=data&&month===data.month?group71(data.rows,data.costs):null;
 const now=new Date(Date.now()+32400000).toISOString().slice(0,16);
 const follow=(r:Lead71)=>followup(r,now);
 const backlog=(data?.rows||[]).filter(follow);
 const counted=(data?.rows||[]).filter(r=>r.quality!=="제외"||r.stage==="계약").length;
 const wins=(data?.rows||[]).filter(r=>r.stage==="계약");
 return <><AdminHeader/><main className="max-w-5xl mx-auto p-4 py-8 text-slate-900 space-y-8 leading-relaxed [overflow-wrap:anywhere] [word-break:keep-all] [&_summary]:py-3 [&_dd]:mt-2 [&_dt]:text-sm [&_button]:min-h-11 [&_form]:scroll-mt-32">
 <a href="/admin/inquiries" className="text-blue-800">← 문의 관리</a>
 <h1 className="text-2xl font-bold">광고별 문의와 계약</h1>
 <div className="flex flex-wrap gap-2 items-center"><label>접수월 <input type="month" disabled={busy} className={field} max={currentMonth()} value={month} onChange={e=>{if(e.target.value){modify(null);setPending(false);change(e.target.value);say("");set(undefined)}}}/></label>
 <button disabled={busy} className={field} onClick={()=>{modify(null);say("");set(undefined);refresh(version+1)}}>다시 조회</button></div>
 {data&&data.month===month&&<>
 <section aria-label="광고 관리자 실적" className="rounded-2xl bg-slate-950 p-5 md:p-7 text-white space-y-5">
 <div className="flex justify-between items-center gap-3 flex-wrap"><h2 className="font-bold text-xl">GPT 광고 실적</h2>
 <div className="flex gap-2 text-sm">{["전체 소재","홈페이지 제작"].map((label,i)=><button key={label} className="border border-slate-500 px-3 py-2 rounded-lg aria-pressed:bg-white aria-pressed:text-slate-950" aria-pressed={onlySite===!!i} onClick={()=>limitSite(!!i)}>{label}</button>)}</div></div>
 {actuals.length?<><p className="text-sm text-slate-300">광고 관리자 기준 · {month}-01 ~ {actuals[0].through} · {actuals.length}개 소재</p>
 <dl className="grid grid-cols-1 sm:grid-cols-3 gap-6">{[["노출",total.views.toLocaleString("ko-KR")+"회"],["클릭",total.clicks.toLocaleString("ko-KR")+"회"],["광고비",money(total.spend)]].map(([k,v])=><div key={k}><dt className="text-sm text-slate-300">{k}</dt><dd className="text-lg md:text-2xl font-bold tabular-nums">{v}</dd></div>)}</dl>
 <details><summary className="cursor-pointer font-bold">소재별 실적 펼치기</summary>
 {actuals.map(x=><div key={x.name} className="py-3 border-b border-slate-700"><div className="flex justify-between gap-2 flex-wrap"><b>{x.name.replaceAll("_"," ")}</b><span>{money(x.spend)}</span></div>
 <div className="text-sm my-1">{x.views.toLocaleString("ko-KR")}회 노출 · {x.clicks.toLocaleString("ko-KR")}회 클릭</div>
 <div className="h-1 bg-slate-700"><div className="h-full bg-sky-300" style={{width:100*x.clicks/Math.max(1,...actuals.map(a=>a.clicks))+"%"}}/></div></div>)}</details>
 <p className="text-xs text-slate-300">막대는 소재별 클릭 수입니다. 비용은 정산 과정에서 달라질 수 있습니다. 아래 접수월 기준 계약 집계와 기간이 다를 수 있으며 광고비를 임의로 배분하지 않습니다.</p></>:<p>선택한 기간과 범위에 불러온 광고 실적이 없습니다.</p>}
 </section>
 <section className="rounded-2xl border border-slate-300 p-4 md:p-6 space-y-4">
 <h2 className="text-xl font-bold">GPT 광고별 문의에서 계약까지</h2>
 <p className="text-sm text-slate-600">접수월 기준으로 캠페인과 소재 코드가 함께 맞거나 광고 ID가 일치한 문의만 합산합니다. 추천 방문과 미치환 코드는 제외합니다. 전화·카카오 버튼 클릭만으로는 문의로 집계하지 않습니다.</p>
 {creativeSummary(data.rows).map(({creative:c,result:g})=><div key={c.id||c.code} className="border-t pt-4">
 <h3 className="font-bold">{c.name}</h3>
 <dl className="grid grid-cols-2 md:grid-cols-5 gap-3 py-3">
 {[["문의",g?.rows.length??0],["유효",g?.valid??0],["상담·제안",g?.consults??0],["계약",g?.signed??0],["계약액 · VAT 별도",g?.missing?money(g.revenue)+" + 미입력 "+g.missing+"건":g?.signed?money(g.revenue):"—"]].map(([label,value])=><div key={label}><dt className="text-xs text-slate-600">{label}</dt><dd className="font-bold tabular-nums">{value}</dd></div>)}
 </dl>
 <details><summary className="cursor-pointer text-sm text-blue-800">소재 식별값과 연결된 문의</summary>
 <p className="text-sm">{c.campaign} · {c.code||"광고 ID 기준"}<br/>{c.id}</p>
 {g?.rows.map(r=><a key={r.id} className="block py-3 underline" href={"/admin/inquiries?id="+r.id}>{r.day} · #{r.id} · {r.stage}{r.stage==="계약"?" · "+money(r.amount):""}</a>)}
 </details></div>)}
 </section>
 {data.captures.length>0&&<details className="border border-amber-300 rounded-xl p-4"><summary className="font-bold cursor-pointer">작업 전후 화면 수집 확인 · 전체 기간 {data.captures.length}건</summary>
 {data.captures.map((x,i)=><a key={i} className="block py-3 underline" href={"/admin/inquiries?id="+x.id}>문의 #{x.id} · {x.kind} · {x.stage==="before"?"작업 전":"작업 후"} · {x.missing?"주소 입력 필요":x.status==="pending"?"대기 중":x.status==="failed"?"수집 실패":"확인 필요"} →</a>)}</details>}
 <h2 className="text-xl font-bold">홈페이지 접수 {data.rows.length}건 · 소재 코드 확인 {groups?.filter(g=>g.tags[3]).reduce((n,g)=>n+g.rows.length,0)}건</h2>
 <div className="grid gap-6 grid-cols-1 min-[380px]:grid-cols-2 md:grid-cols-4 bg-blue-50 p-4 rounded-xl">
 <div>계약 건수<b className="block text-xl">{wins.length}건</b></div>
 <div>계약 전환율<b className="block text-xl">{counted?(100*wins.length/counted).toFixed(1)+"%":"—"}</b></div>
 <div>계약액 합계<b className="block text-xl">{wins.length&&wins.every(r=>r.amount==null)?"미입력":money(wins.reduce((v,r)=>v+(r.amount??0),0))}</b><small>미입력 {wins.filter(r=>r.amount==null).length}건 제외</small></div>
 <button className="rounded-xl text-blue-900 bg-white px-2 py-3 aria-pressed:bg-blue-800 aria-pressed:text-white" aria-pressed={pending} onClick={()=>setPending(!pending)}>{pending?"전체 문의 보기":"후속 확인 "+backlog.length+"건"}</button>
 </div>
 <p className="text-sm">기한 경과 {backlog.filter(r=>follow(r)==="기한 경과").length}건 · 일정 미정 {backlog.filter(r=>follow(r)==="일정 미정").length}건 · 오늘 예정 {backlog.filter(r=>follow(r)==="오늘 예정").length}건 · 계약액 미입력 {backlog.filter(r=>follow(r)==="계약액 미입력").length}건</p>
 {pending&&<p>후속 확인 대상만 아래에 펼칩니다. 집계는 접수월 전체 기준입니다.</p>}
 <p className="text-sm">ChatGPT 추천 유입과 광고 클릭은 구분합니다. 소재 코드가 없는 문의는 특정 광고의 계약으로 계산하지 않습니다.</p>
 </>}
 <p className="text-sm text-slate-600">한국 시간 접수월 기준으로 문의 한 건씩 계산합니다. 유효는 직접 판정한 건과 계약 건, 상담은 예약 또는 제안 전달 이력이 있는 건입니다. 계약은 일정·계약에서 현재 계약 단계인 건만 포함합니다. 전환율은 제외 판정을 뺀 문의 중 계약한 비율입니다. 이번 달 집계 대상 {counted}건, 제외 {(data?.rows.length??0)-counted}건입니다.</p>
 <details className="border rounded-xl p-4"><summary className="font-bold cursor-pointer">홈페이지 제작 광고용 추적 링크 만들기</summary>
 <p className="my-3 text-sm">소재마다 다른 고유 코드를 사용하세요. 고객 정보는 입력하지 마세요. 유입 후 30일 내 마지막 태그 기준이며 광고 설정은 변경되지 않습니다.</p>
 <div className="grid gap-2 md:grid-cols-4">{["매체","유형","캠페인","소재 코드"].map((name,i)=><label key={name}>{name}<input className={field+" w-full"} maxLength={[15,10,30,40][i]} value={tags[i]} onChange={e=>edit(tags.map((t,j)=>i===j?e.target.value:t))}/></label>)}</div>
 {tags.every(t=>t&&t===cleanTag(t))&&creativeCode(tags[3])?<textarea className={field+" mt-3 w-full"} aria-label="추적 링크" readOnly value={link} onFocus={e=>e.currentTarget.select()}/>:<p>한글·영문·숫자·마침표·밑줄·하이픈으로 네 항목을 채워 주세요.</p>}</details>
 <p role="status">{busy?"저장 중…":notice}</p>
 {!groups&&!notice&&<p>조회 중…</p>}
 {groups?.length===0&&<p>이 달의 접수 기록이 없습니다.</p>}
 {draft&&<form onSubmit={e=>{e.preventDefault();if(valid(draft))void commitDeal(draft)}} id="deal73" className="scroll-mt-24 p-4 rounded-xl border-2 border-blue-600 space-y-3">
 <b>문의 #{draft.id} · 상담 및 계약 기록</b>
 <div className="grid gap-3 sm:grid-cols-2">
 <label>단계<select className={field+" w-full"} value={draft.stage} onChange={e=>{const stage=e.target.value;modify({...draft,stage,due:closed(stage)?"":draft.due,reason:stage==="대표 대기"?draft.reason:"없음"})}}>{stages.map(x=><option key={x}>{x}</option>)}</select></label>
 {!closed(draft.stage)&&<label>다음 일정 (한국 시간)<input className={field+" w-full"} required type="datetime-local" value={draft.due} onChange={e=>modify({...draft,due:e.target.value})}/></label>}
 {draft.stage==="대표 대기"&&<label>대기 사유<select className={field+" w-full"} value={draft.reason} onChange={e=>modify({...draft,reason:e.target.value})}>{reasons.map(x=><option key={x}>{x}</option>)}</select></label>}
 {draft.stage==="계약"&&<label>계약액 (원 · 부가세 별도)<input className={field+" w-full"} required type="number" min="0" max="99999999999" value={draft.amount??""} onChange={e=>modify({...draft,amount:e.target.value===""?null:Number(e.target.value)})}/></label>}
 </div>
 <p className="text-xs">기존 일정·계약 기록에 저장합니다. 계약 단계에서 벗어나면 계약 집계에서 빠집니다. 고객에게 연락하지 않습니다.</p>
 <button className="bg-blue-800 text-white px-4 py-2 rounded-lg disabled:opacity-40" disabled={busy||!valid(draft)}>기록 저장</button>
 <button type="button" className="ml-2 p-2" disabled={busy} onClick={()=>modify(null)}>취소</button></form>}
 {groups?.filter(g=>!pending||g.rows.some(follow)).map(g=><section key={month+g.bucket} className="border rounded-2xl p-4 space-y-4">
 <h2 className="font-bold text-lg">{matchCreative(g.tags)?.name&&<span className="block text-blue-800">{matchCreative(g.tags)?.name}</span>}{g.tags.slice(0,3).filter(Boolean).join(" / ")} · {g.tags[3]||"소재 미확인"}</h2>
 <dl className="grid grid-cols-1 min-[380px]:grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-6 bg-slate-50 p-4 rounded-lg">
 {[["문의",g.rows.length],["유효",g.valid],["상담·제안",g.consults],["계약",g.signed],["전환율",g.rows.some(r=>r.quality!=="제외"||r.stage==="계약")?(g.signed/g.rows.filter(r=>r.quality!=="제외"||r.stage==="계약").length*100).toFixed(1)+"%":"—"],["계약액 · VAT 별도",g.signed===g.missing&&g.missing?"미입력":money(g.revenue)],["광고비",money(g.spend)],["계약당 광고비",money(g.cpa)]].map(([k,v])=><div key={k}><dt className="text-xs text-slate-600">{k}</dt><dd className="font-bold">{v}</dd></div>)}</dl>
 {g.missing>0&&<p>계약액 미입력 {g.missing}건</p>}
 {g.tags[3]&&<form key={String(g.spend)} className="flex flex-wrap gap-2 items-center" onSubmit={e=>{e.preventDefault();const value=new FormData(e.currentTarget).get("cost");void save({op:"cost",bucket:g.bucket,spend:value===""?null:Number(value)})}}>
 <label>월 광고비 <input className={field+" w-36"} name="cost" type="number" step="1" min="0" max="99999999999" defaultValue={g.spend??""} placeholder="원 단위"/></label><button disabled={busy} className={field}>비용 저장</button><small>빈칸 저장 시 입력값 삭제</small></form>}
 <details key={String(pending)} open={pending||undefined}><summary className="cursor-pointer">문의별 판정과 계약 확인</summary>
 {g.rows.filter(r=>!pending||follow(r)).map(r=><div key={r.id} className="py-6 grid gap-4 sm:flex sm:flex-wrap sm:items-center border-b"><a className="underline" href={"/admin/inquiries?id="+r.id}>{r.day} · #{r.id}</a><span>{r.stage}</span>
 <select className={field} aria-label={"문의 "+r.id+" 판정"} value={r.stage==="계약"?"유효":r.quality} disabled={busy||r.stage==="계약"} onChange={e=>void save({op:"quality",id:r.id,quality:e.target.value})}>{qualities.map(q=><option key={q}>{q}</option>)}</select>
 {r.stage==="계약"&&money(r.amount)}
 {r.restricted||r.stage==="연락 금지"?<strong>연락 금지</strong>:<>
 <span className="text-sm">{follow(r)} {r.due.replace("T"," ")}</span>
 <button disabled={busy||draft!==null} className={field+" text-blue-800 disabled:opacity-40"} onClick={()=>{
 modify({id:r.id,v:r.v,stage:r.stage==="과거 완료"?"종료":r.stage,due:r.due,amount:r.amount,cost:r.cost,proof:r.proof,reason:r.reason});
 requestAnimationFrame(()=>document.getElementById("deal73")?.scrollIntoView());
 }}>상담·계약 기록</button></>}</div>)}</details>
 </section>)}</main><AdminFooter/></>
}
