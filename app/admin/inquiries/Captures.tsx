"use client";

import {useEffect, useRef, useState, type FormEvent} from "react";

type Item = {
  id:number; kind:string; url:string; device:string; status:"pending"|"ok"|"failed"|"review";
  error:string; captured_at:string|null; stage:"before"|"after"; rank:number|null; keyword:string;
};
type Report = {items:Item[];active:boolean;candidate:boolean};
const api="/api/admin/captures";
const refreshEvent="harang:capture-refresh";
const field="block min-w-0 w-full p-3 border border-gray-300 rounded-lg mt-2 bg-white text-base text-gray-900";
const button="min-h-10 px-3 py-2 font-bold rounded-lg border border-slate-300 text-slate-800 bg-white hover:bg-slate-50 disabled:opacity-50";
const primary="min-h-10 px-3 py-2 rounded-lg bg-blue-700 text-white font-bold disabled:opacity-50";
const status={ok:"확보",pending:"수집 대기",failed:"실패",review:"확인 필요"};
const types:Record<string,string>={place:"플레이스",homepage:"홈페이지",menu:"메뉴",directions:"찾아오는 길",rank:"순위",description:"상세설명",search:"검색 결과"};
const devices:Record<string,string>={mobile:"모바일",desktop:"PC",pc:"PC"};
const explain=(e:unknown)=>e instanceof Error?e.message:"처리하지 못했습니다.";
const stamp=(iso:string)=>new Date(iso).toLocaleString("ko-KR",{timeZone:"Asia/Seoul"});

async function request(query:string, options:RequestInit={}) {
  const res=await fetch(api+query,{cache:"no-store",...options});
  const data=await res.json().catch(()=>null);
  if(!res.ok||!data||data.ok===false)throw Error(data?.error||(res.status===401?"관리자 인증을 확인해 주세요.":"캡처 정보를 확인하지 못했습니다."));
  return data;
}
async function send(body:Record<string,unknown>){
  const data=await request("",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
  if(!data.ok)throw Error("접수 결과를 확인할 수 없습니다. 다시 등록하기 전에 목록을 확인해 주세요.");
  window.dispatchEvent(new Event(refreshEvent));
  return data;
}
function Targets(){
  return <>
    <label>네이버 플레이스 주소<input className={field} name="place" inputMode="url" maxLength={500} placeholder="공개 매장 페이지"/></label>
    <label>홈페이지 주소<input className={field} name="homepage" inputMode="url" maxLength={500} placeholder="https://…"/></label>
    <label>검색어<input className={field} name="keyword" maxLength={60} placeholder="지역과 업종 등"/></label>
    <p className="text-xs text-gray-500 self-end py-2">플레이스와 홈페이지 중 공개 주소 한 개 이상을 입력하세요. 로그인 링크나 인증 정보는 제외해 주세요.</p>
  </>;
}
function values(form:HTMLFormElement){
  return Object.fromEntries(Array.from(new FormData(form),([k,v])=>[k,String(v).trim()]));
}

export function CaptureInbox({onRegistered,onOpen,revision}:{onRegistered:(id:number)=>void;onOpen:(id:number)=>void;revision:unknown}){
  useEffect(()=>{
    // Authenticated fallback for interrupted background tasks. Job claims remain atomic server-side.
    const t=setTimeout(()=>{
      void request("",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({op:"recover"})})
        .catch(()=>setWarning(true));
    },1000);
    return ()=>clearTimeout(t);
  },[]);
  const [alerts,setAlerts]=useState<number[]>([]);
  const [warning,setWarning]=useState(false);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  useEffect(()=>{
    let controller:AbortController | undefined;
    function refresh(){
      if(document.hidden)return;
      controller?.abort();
      const c=controller=new AbortController();
      request("",{signal:c.signal}).then(data=>{
        if(c.signal.aborted)return;
        if(!Array.isArray(data.alerts))throw Error();
        setAlerts([...new Set<number>(data.alerts.map(Number).filter(Number.isSafeInteger))]);
        setWarning(false);
      }).catch(()=>{if(!c.signal.aborted)setWarning(true);});
    }
    refresh();
    const timer=setInterval(refresh,90000);
    window.addEventListener(refreshEvent,refresh);
    document.addEventListener("visibilitychange",refresh);
    return ()=>{controller?.abort();clearInterval(timer);window.removeEventListener(refreshEvent,refresh);document.removeEventListener("visibilitychange",refresh);};
  },[revision]);
  async function register(e:FormEvent<HTMLFormElement>){
    e.preventDefault();
    const form=e.currentTarget, fields=values(form);
    if(!fields.place&&!fields.homepage){setError("플레이스 또는 홈페이지 주소를 입력해 주세요.");return;}
    if(!fields.business||!fields.phone){setError("업체명과 연락처를 입력해 주세요.");return;}
    setBusy(true);setError("");
    try{
      const data=await send({...fields,op:"register"});
      const id=Number(data.id);
      if(!Number.isSafeInteger(id)||id<=0)throw Error("접수 번호를 확인하지 못했습니다. 문의 목록을 확인해 주세요.");
      form.reset();form.closest("details")?.removeAttribute("open");
      onRegistered(id);
    }catch(e){setError(explain(e));}finally{setBusy(false);}
  }
  return <div className="space-y-3 mb-5 text-sm">
    {warning&&<p role="alert" className="text-amber-800">캡처 알림을 갱신하지 못했습니다. 목록을 새로고침해 주세요.</p>}
    {alerts.length>0&&<div role="status" className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-amber-950">
      <b>캡처 실패·확인 필요 {alerts.length}건</b>
      <div className="flex flex-wrap gap-2 mt-2">{alerts.map(id=><button type="button" className={button} key={id} onClick={()=>onOpen(id)}>문의 #{id} 열기</button>)}</div>
    </div>}
    <details className="rounded-xl border border-gray-200 bg-white p-4">
      <summary className="cursor-pointer font-bold">전화·카카오톡 문의 등록</summary>
      <form onSubmit={register} className="mt-4 grid gap-6 md:grid-cols-2">
        <label>접수 경로<select name="source" className={field}><option value="phone">전화</option><option value="kakao">카카오톡</option></select></label>
        <label>업체명<input name="business" className={field} maxLength={80} required/></label>
        <label className="sm:col-span-2">연락처<input name="phone" type="tel" autoComplete="off" className={field} maxLength={40} required/></label>
        <Targets/>
        <p className="sm:col-span-2 text-xs text-gray-600">상담 기록 보관에 동의한 문의만 등록하세요. 접수와 캡처 성공은 별도로 표시됩니다.</p>
        {error&&<p role="alert" className="sm:col-span-2 text-red-700">{error}</p>}
        <button className={primary} disabled={busy}>{busy?"등록 중":"문의 등록"}</button>
      </form>
    </details>
  </div>;
}

function Shot({x}:{x:Item}){
  const [broken,setBroken]=useState(false);
  const dialog=useRef<HTMLDialogElement>(null);
  const image=api+"?image="+x.id;
  const stage=x.stage==="before"?"작업 전":"작업 후";
  return <figure className="min-w-0">
    <figcaption className="text-sm mb-1"><b>{stage} · {status[x.status]}</b>
      {x.captured_at&&<small className="block text-slate-600">{stamp(x.captured_at)}</small>}
      {x.rank!=null&&x.status==="ok"&&x.rank>0&&<p>검색 API 후보 {x.rank}번째 · 실제 노출 순위 미확인</p>}
    </figcaption>
    {x.status==="ok"&&!broken&&<><button type="button" className="w-full text-blue-700 font-semibold" onClick={()=>dialog.current?.showModal()}>
      {/* Authenticated same-origin image must not pass through a public optimizer. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img loading="lazy" src={image} alt={stage+" "+(types[x.kind]||x.kind)+" 캡처"} onError={()=>setBroken(true)} className="w-full object-contain max-h-96 bg-slate-100 rounded"/>
     화면 확대
    </button>
    <dialog ref={dialog} className="m-auto w-[96vw] max-w-5xl max-h-[90dvh] rounded-xl backdrop:bg-slate-950/75">
      <div className="sticky top-0 bg-white p-3 flex justify-between items-center"><strong>{stage} · {types[x.kind]||x.kind}</strong><button type="button" className="bg-slate-900 text-white rounded-lg px-4 py-2" onClick={()=>dialog.current?.close()}>닫기</button></div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img loading="lazy" src={image} className="w-full" alt={stage+" 캡처 확대"}/>
    </dialog></>}
    {broken&&<p className="text-red-700">이미지를 읽지 못했습니다. <button type="button" className="underline" onClick={()=>setBroken(false)}>다시 보기</button></p>}
    {x.status!=="ok"&&x.error&&<p className="text-amber-900">{x.error}</p>}
  </figure>;
}

const time=(x:Item)=>Date.parse(x.captured_at||"");
const day=(x:Item)=>new Date(time(x)+32400000).toISOString().slice(0,10);
function pairs(rows:Item[]){
  const ok=rows.filter(x=>x.status==="ok"&&x.url&&Number.isFinite(time(x)));
  const before=ok.filter(x=>x.stage==="before").sort((a,b)=>time(a)-time(b))[0];
  return {before,after:ok.filter(x=>before&&x.stage==="after"&&time(x)>time(before)).sort((a,b)=>time(b)-time(a))};
}

function RankPair({id,b,a}:{id:number;b:Item;a:Item}){
  const [r,set]=useState<{day:string;rank:number|null}[]>();
  const [error,warn]=useState(false);
  useEffect(()=>{
    const c=new AbortController();
    fetch("/api/admin/capture-ranks?id="+id+"&before="+b.id+"&after="+a.id,{cache:"no-store",signal:c.signal})
    .then(async res=>{
      if(!res.ok)throw Error();
      const rows=await res.json();
      if(rows?.[0]?.day!==day(b)||rows?.[1]?.day!==day(a))throw Error();
      if(!c.signal.aborted)set(rows);
    }).catch(()=>{if(!c.signal.aborted)warn(true)});
    return ()=>c.abort();
  },[id,b.id,a.id,b.captured_at,a.captured_at]);
  if(!r)return <p>{error?"애드랭크 비교 자료 확인 불가":"캡처일 순위 확인 중…"}</p>;
  const diff=r[0].rank&&r[1].rank?r[0].rank-r[1].rank:null;
  return <div className="rounded-lg p-3 bg-slate-900 text-white">
    <b>애드랭크 · {diff===null?"비교 보류":diff===0?"유지":Math.abs(diff)+(diff>0?"계단 상승":"계단 하락")}</b>
    <div className="grid grid-cols-2 gap-2 mt-2">{r.map(x=><div key={x.day}><small>{x.day}</small><strong className="block text-lg">{x.rank?x.rank+"위":"미집계"}</strong></div>)}</div>
  </div>;
}

function Compare({id,rows}:{id:number;rows:Item[]}){
  const {before:b,after}=pairs(rows);
  const [selected,select]=useState(0);
  const [split,setSplit]=useState(50);
  const [side,toggle]=useState(false);
  const [failed,fail]=useState<number[]>([]);
  if(!b||!after.length)return <p className="bg-slate-50 p-3 rounded-lg">{!b?"작업 전 화면 미확보":"작업 전 "+stamp(b.captured_at!)+" · 이후 같은 조건의 작업 후 화면 대기"}</p>;
  const a=after.find(x=>x.id===selected)||after[0];
  return <div className="min-w-0 space-y-3">
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      <p className="p-2 bg-slate-50 rounded-lg"><b className="block">작업 전</b>{stamp(b.captured_at!)}</p>
      <label className="min-w-0 p-2 bg-blue-50 rounded-lg font-bold">작업 후
        <select className={field} value={a.id} onChange={e=>select(Number(e.target.value))}>
          {after.map(x=><option key={x.id} value={x.id}>{stamp(x.captured_at!)}</option>)}
        </select>
      </label>
    </div>
    {/^(플레이스|place)$/.test(b.kind)&&b.keyword&&(day(b)!==day(a)?
      <RankPair key={b.id+"-"+a.id} id={id} b={b} a={a}/>:<p>같은 날의 캡처는 일별 순위를 비교하지 않습니다.</p>)}
    <div className="flex flex-wrap gap-2">{["밀어서 비교","나란히 보기"].map((label,i)=><button key={label} type="button" className={side===!!i?primary:button} aria-pressed={side===!!i} onClick={()=>toggle(!!i)}>{label}</button>)}</div>
    {side?<div className="grid grid-cols-1 md:grid-cols-2 gap-6"><Shot key={b.id} x={b}/><Shot key={a.id} x={a}/></div>:
      failed.includes(a.id)||failed.includes(b.id)?<p role="alert">캡처를 읽지 못했습니다. <button type="button" className={button} onClick={()=>fail([])}>다시 보기</button></p>:<>
       <div className="flex justify-between font-semibold"><span>작업 전</span><span>작업 후</span></div>
       <input type="range" min="0" max="100" aria-label="작업 전 화면 비율" aria-valuetext={"작업 전 "+split+"%"} className="w-full h-8 accent-blue-700" value={split} onChange={e=>setSplit(Number(e.target.value))}/>
       <div className="overflow-auto max-h-[60vh] rounded-lg border border-slate-200">
         <div className="relative grid bg-slate-100">
          {[a,b].map((x,i)=>
            // eslint-disable-next-line @next/next/no-img-element
            <img key={x.id} src={api+"?image="+x.id} alt={i?"작업 전 캡처":"작업 후 캡처"} className="w-full min-w-0 h-auto self-start col-start-1 row-start-1" style={{clipPath:i?"inset(0 "+(100-split)+"% 0 0)":"inset(0 0 0 "+split+"%)"}} onError={()=>fail(ids=>[...ids,x.id])}/>)}
          <span aria-hidden="true" className="absolute top-0 bottom-0 w-0.5 bg-blue-600" style={{left:split+"%"}}/>
         </div>
       </div>
      </>}
  </div>;
}


export default function Captures({id}:{id:number}){
  const [data,setData]=useState<Report|null>(null);
  const [error,setError]=useState("");
  const [warning,setWarning]=useState("");
  const [notice,setNotice]=useState("");
  const [busy,setBusy]=useState(false);
  const [revision,setRevision]=useState(0);
  useEffect(()=>{
    const c=new AbortController();
    let timer:ReturnType<typeof setTimeout>;
    async function refresh(){
      try{
        const result=await request("?id="+id,{signal:c.signal}) as Report;
        if(c.signal.aborted)return;
        if(!Array.isArray(result.items))throw Error("캡처 응답을 확인하지 못했습니다.");
        setData(result);setWarning("");
        if(result.items.some(x=>x.status==="pending"))timer=setTimeout(refresh,20000);
        else window.dispatchEvent(new Event(refreshEvent));
      }catch(e){if(!c.signal.aborted)setWarning(explain(e));}
    }
    void refresh();
    return ()=>{c.abort();clearTimeout(timer);};
  },[id,revision]);
  async function action(op:"targets"|"after"|"retry"|"toggle",args:Record<string,unknown>={}){
    if(busy)return;
    if(op==="toggle"&&args.active&&!window.confirm("이 업체와 계약한 것을 확인하고 정기 수집을 켤까요?"))return;
    setBusy(true);setError("");setNotice("");
    try{
      await send({...args,id,op});
      setNotice(op==="toggle"?"설정 변경을 요청했습니다. 아래 상태를 확인하세요.":"요청을 접수했습니다. 실제 확보 여부는 아래 기록에서 확인하세요.");
      setRevision(n=>n+1);
    }catch(e){setError(explain(e));}finally{setBusy(false);}
  }
  const groups=new Map<string,Item[]>();
  const items=data?.items??[];
  for(const item of items){
    const key=JSON.stringify([item.kind,item.url,item.device,item.keyword||""]);
    const group=groups.get(key)??[];
    group.push(item);groups.set(key,group);
  }
  const problems=items.filter(x=>x.status==="failed"||x.status==="review");
  const ready=Array.from(groups.values()).filter(rows=>pairs(rows).after.length).length;
  return <section className="border-t border-slate-200 pt-4 space-y-3" data-captures="" aria-label="화면 캡처">
    <h4 className="font-bold">작업 전후 화면 비교</h4>
    {data&&items.some(x=>!x.url&&x.status==="review")&&<p className="rounded-lg bg-amber-50 text-amber-950 p-3">주소가 없어 수집하지 못했습니다. 아래에 업체의 공개 주소를 입력해 주세요. 최초 수집 시점부터 비교할 수 있습니다.</p>}
    {warning&&<p className="text-red-700">최신 상태 미확인 · {warning}</p>}
    {!data&&!warning&&<p>캡처 기록 확인 중</p>}
    <div data-tools="" className="space-y-3">
      {error&&<p role="alert" className="text-red-700">{error}</p>}
      {notice&&<p role="status" className="text-blue-800">{notice}</p>}
      {problems.length>0&&<p role="alert" className="text-amber-900">실패하거나 확인이 필요한 화면 {problems.length}건</p>}
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className={button} disabled={busy} onClick={()=>setRevision(n=>n+1)}>캡처 새로고침</button>
        {data&&<>
          <button type="button" className={button} disabled={busy||!!warning} onClick={()=>action("retry")}>수집 재시도</button>
          <button type="button" className={button} disabled={busy||!!warning} onClick={()=>action("after")}>작업 후 캡처</button>
          <button type="button" role="switch" aria-checked={data.active} className={data.active?primary:button} disabled={busy||!!warning} onClick={()=>action("toggle",{active:!data.active})}>계약 후 정기 수집 {data.active?"켜짐":"꺼짐"}</button>
        </>}
      </div>
      <details key={String(items.some(x=>x.status==="review"&&!x.url))} open={items.some(x=>x.status==="review"&&!x.url)}><summary className="cursor-pointer text-blue-700">캡처 대상 추가</summary>
        <form className="mt-2 grid gap-6 md:grid-cols-2" onSubmit={e=>{e.preventDefault();const f=values(e.currentTarget);if(!f.place&&!f.homepage){setError("플레이스 또는 홈페이지 주소를 입력하세요.");return;}void action("targets",f);}}>
          <Targets/><button disabled={busy} className={primary}>대상 추가</button>
        </form>
      </details>
    </div>
    {data&&items.length>0&&<p className="font-bold">비교 가능 {ready} / {groups.size}개 조건 · 내부 검토용 · 외부 공개 금지</p>}
    {data&&!items.length&&<p>아직 확보한 화면이 없습니다. 대상 주소와 수집 상태를 확인하세요.</p>}
    {Array.from(groups,([key,rows])=>{
      const x=rows[0];
      return <section key={key} data-pair="" className="border-t border-slate-100 pt-3">
        <h5 className="font-bold">{types[x.kind]||x.kind} · {devices[x.device]||x.device} {x.keyword&&" · "+x.keyword}</h5>
        <p className="text-sm leading-6 text-slate-600 mb-5 break-all">{x.url}</p>
        <Compare rows={rows} id={id}/>
        <details className="mt-3"><summary className="cursor-pointer py-2 font-bold text-blue-800">전체 캡처 이력 및 실패 사유 ({rows.length}건)</summary>
        <div data-shots="" className="grid gap-6 md:grid-cols-2">
          {(["before","after"] as const).map(stage=>{
            const list=rows.filter(row=>row.stage===stage).sort((a,b)=>(b.captured_at||"").localeCompare(a.captured_at||"")||b.id-a.id);
            return <div key={stage} className="space-y-3">
              {list.length===0&&<p className="text-slate-500">{stage==="before"?"작업 전":"작업 후"} 자료 없음</p>}
              {list.map(row=><Shot key={row.id} x={row}/>)}
            </div>;
          })}
        </div></details>
      </section>;
    })}
  </section>;
}
