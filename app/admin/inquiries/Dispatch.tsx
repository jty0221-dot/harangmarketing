"use client";
import {useState} from "react";
const labels:Record<string,string>={pending:"조건 확인 대기",excluded:"제외",claimed:"발신 전 확인",sending:"발신 요청",sent:"단말 전송 성공",unknown:"결과 미확인",failed:"전송 실패",cancelled:"취소"};
export default function Dispatch(){
 const [data,set]=useState<{allowed:boolean;active:boolean;online:boolean;code?:string;jobs?:{id:number;state:string}[]}>();
 const [busy,wait]=useState(false),[error,warn]=useState("");
 async function run(action:string,id?:number){
 if(busy)return;
 if(action==="pair"&&!confirm("기존 기기 연결을 해제하고 새 연결키를 발급할까요?"))return;
 if(action==="start"&&!confirm("연결한 회선에서 새 문의자에게 자동 문자를 발송할까요?"))return;
 wait(true);warn("");
 try{
 const r=await fetch("/api/admin/dispatch",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action,id})});
 if(!r.ok)throw Error();
 const next=await r.json();set(next);
 if(action==="start"&&!next.active)warn("기기 연결을 확인하세요. 자동 발송이 시작되지 않았습니다.");
 }catch{warn("상태 확인 실패 · 다시 조회해 주세요.")}finally{wait(false)}
 }
 const button="rounded-lg bg-slate-100 px-3 py-2 min-h-11 text-sm font-bold";
 return <details className="bg-white p-4 mb-4 rounded-xl text-sm space-y-3" onToggle={e=>{if(e.currentTarget.open)void run("read");else set(undefined)}}>
 <summary className="font-bold cursor-pointer">갤럭시 접수 문자 관리</summary>
 {error&&<p role="alert">{error}</p>}
 {data&&!data.allowed&&<p>자동 발송 꺼짐 · 통신사 허용 회선 확인이 필요합니다. 문의 상세에서 접수 문자를 직접 보낼 수 있습니다.</p>}
 {data?.allowed&&<>
 <p>자동 발송 {data.active?"켜짐":"꺼짐"} · 최근 3분 기기 연결 {data.online?"확인":"미확인"}</p>
 <p>한국 평일 09~18시(공휴일 포함) · 문자 신청 후 10~45분 사이 처리 전 문의만 대상입니다. 직접 응대하면 즉시 처리 기록을 남겨 주세요. 단말 성공은 고객 수신 확인과 다릅니다.</p>
 <div className="flex flex-wrap gap-2">
 <button disabled={busy} className={button} onClick={()=>run("pair")}>기기 연결키 발급</button>
 <button disabled={busy||(!data.active&&!data.online)} className={button} onClick={()=>run(data.active?"stop":"start")}>{data.active?"자동 발송 중지":"자동 발송 시작"}</button></div>
 {data.code&&<p className="break-all">등록 기기에만 입력하세요. 다시 조회하면 사라집니다.<br/>{data.code}</p>}
 {data.jobs?.map(j=><p key={j.id}>#{j.id} · {labels[j.state]} {["pending","claimed"].includes(j.state)&&<button className={button} disabled={busy} onClick={()=>run("cancel",j.id)}>발신 취소</button>}</p>)}</>}
 <button className={button} disabled={busy} onClick={()=>run("read")}>상태 조회</button></details>
}
