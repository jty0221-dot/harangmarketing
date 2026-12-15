"use client";
import {useCallback,useEffect,useRef,useState} from "react";
type Status={business:string;trial:null|{expires:string;online:boolean;pending:boolean;ack:string|null};code:string;missing:string[];enabled:boolean;sha:string;calls:{stamp:string;state:string}[]};
const stamp=(s:string)=>new Date(s).toLocaleString("ko-KR",{timeZone:"Asia/Seoul"});
const labels:Record<string,string>={accepted:"전화 수락",saved:"회신 요청 저장",not_saved:"회신 요청 미저장",failed:"수락 실패",disconnected:"음성 연결 실패"};
export default function Connection(){
 const [data,set]=useState<Status>(),[error,fail]=useState(""),[code,show]=useState(""),[busy,lock]=useState(false);
 const running=useRef(false);
 const run=useCallback(async(action="read")=>{
 if(running.current)return;
 running.current=true;
 if(action!=="read")lock(true);
 try{
 const res=await fetch("/api/admin/bridge",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action}),cache:"no-store",signal:AbortSignal.timeout(9000)});
 if(!res.ok)throw Error(res.status===401?"관리자 로그인이 필요합니다. 새로고침해 주세요.":"연결 상태를 불러오지 못했습니다. 다시 확인해 주세요.");
 const next:Status=await res.json();
 set(next);fail("");
 if(next.code)show(next.code);
 else if(!next.trial||next.trial.ack||action==="disconnect")show("");
 }catch(e){fail(e instanceof Error?e.message:"연결 오류")}
 finally{running.current=false;lock(false)}
 },[]);
 const trial=data?.trial;
 useEffect(()=>{const read=()=>{if(!document.hidden)void run()};read();document.addEventListener("visibilitychange",read);const t=setInterval(read,5000);return()=>{clearInterval(t);document.removeEventListener("visibilitychange",read)}},[run]);
 const btn="inline-block rounded-lg bg-slate-900 text-white font-semibold py-3 px-4 disabled:opacity-50";
 return <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900">
 <div className="mx-auto max-w-2xl space-y-5 text-sm leading-6">
 <a href="/admin/inquiries">← 문의 관리</a>
 <h1 className="text-2xl font-bold">전화 수신과 갤럭시 연결</h1>
 {error&&<p role="alert" className="text-red-700">{error}</p>}
 <section className="rounded-2xl bg-white p-5 shadow-sm space-y-4">
 <h2 className="text-lg font-bold">갤럭시 연결 시험</h2>
 <p>가상 문의 안내문을 앱에 표시하고 확인 응답을 받습니다. 고객 번호를 불러오거나 문자를 보내지 않습니다.</p>
 <a className={btn} download href="/api/admin/bridge">1. 하랑 연결시험 APK 받기</a>
 <p>갤럭시에서 설치한 뒤 이 화면으로 돌아오세요. 인터넷 권한만 사용합니다. 보안 경고가 나오면 설치를 중단하고 파일을 확인하세요.</p>
 {data&&<details><summary>설치 파일 SHA-256 확인</summary><code className="break-all">{data.sha}</code></details>}
 <button className={btn} disabled={busy||!data} onClick={()=>run("pair")}>2. {trial?"기존 코드 폐기 후 재발급":"10분 연결 코드 발급"}</button>
 {code&&trial&&<div className="bg-slate-100 p-4 rounded-xl"><strong className="block text-xl font-mono tracking-widest select-all">{code}</strong>
 <button className="underline py-2" onClick={async e=>{const b=e.currentTarget;try{await navigator.clipboard.writeText(code);b.textContent="복사 완료"}catch{b.textContent="코드를 길게 눌러 복사하세요"}}} key={code}>코드 복사</button></div>}
 <p>3. 하랑 연결시험 앱에 12자리를 붙여넣고 <b>연결시험 시작</b>을 누르세요. 안내문과 응답 완료 표시가 나온 뒤 이 화면으로 돌아오세요.</p>
 <div role="status" className="rounded-xl bg-teal-50 p-4 text-teal-900 font-semibold">{error?"상태 미확인":!data?"조회 중":!trial?"활성 코드 없음":trial.ack?"앱 표시 확인 · "+stamp(trial.ack):trial.online?"앱 연결됨 · 응답 대기":"앱 연결 대기"}
 {trial&&<p className="font-normal">만료 {stamp(trial.expires)} · 한국 시간</p>}</div>
 {trial&&<button className="mr-5 underline py-2" disabled={busy} onClick={()=>run("disconnect")}>시험 종료 및 코드 폐기</button>}
 <button className="underline py-2" onClick={()=>run()}>다시 확인</button>
 </section>
 <section className="rounded-2xl bg-white p-5 shadow-sm space-y-3">
 <h2 className="text-lg font-bold">AI 전화 상담 · 영업 전용</h2>
 <p>허용 번호 {data?.business||"조회 중"} · 그 외 번호 차단</p><b>{!data||error?"설정 확인 중":data.enabled?"수신 서버 활성 · 실통화 별도 확인":"수신 서버 꺼짐"}</b>
 <p>업무용 듀얼넘버의 미응답 전화만 허용합니다. 원번호와 구분되지 않으면 연결하지 않습니다. 통신사 확인 전에는 전체 착신전환을 켜지 마세요.</p>
 {!!data?.missing.length&&<p>필요한 설정 · {data.missing.join(" / ")}</p>}
 <h3 className="font-semibold">최근 48시간 처리 기록 · 최대 5건</h3>
 {data&&!error&&(data.calls.length?data.calls.map((c,i)=><p key={i}>{stamp(c.stamp)} · {labels[c.state]||"확인 필요"}</p>):<p>기록 없음</p>)}
 </section></div></main>
}
