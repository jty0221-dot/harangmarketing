"use client";
import {useState,useEffect,useCallback,useRef} from "react";
import {choices,closed,policies,proofs,reasons,stages,valid,type Record62,type Row62} from "../../lib/ops62";
type Snapshot={rows:Row62[],decisions:Record62[],history:(Record62&{stamp:string})[],trend:{recent:number;prior:number},now:number};
const control="rounded-lg border border-slate-300 px-3 py-2 min-h-11 bg-white text-sm font-bold text-slate-800";
export default function Ops({open,guard,revision,describe}:{describe?:(id:number)=>string;open:(id:number)=>void;guard:(ids:number[]|null)=>void;revision:unknown}){
 const [data,set]=useState<Snapshot>(),[err,error]=useState(""),[tab,T]=useState(0),[count,C]=useState(5),[busy,B]=useState(false),[edit,E]=useState<Record62|null>(null),[msg,M]=useState("");
 const seq=useRef(0);
 const refresh=useCallback(async()=>{
 const token=++seq.current;
 try{
 const r=await fetch("/api/admin/ops",{cache:"no-store"});
 if(!r.ok)throw Error();
 const d:Snapshot=await r.json();
 if(token!==seq.current)return;
 guard(d.rows.filter(q=>q.restricted||q.stage==="연락 금지").map(q=>q.id));set(d);error("");
 }catch{if(token===seq.current){guard(null);error("동기화 실패 · 이전 자료일 수 있습니다. 로그인과 연결을 확인하세요.")}}
 },[guard]);
 useEffect(()=>{const tick=()=>{if(!document.hidden)void refresh()};tick();const timer=setInterval(tick,60000);document.addEventListener("visibilitychange",tick);return()=>{clearInterval(timer);document.removeEventListener("visibilitychange",tick);seq.current++}},[refresh,revision]);
 async function save(x:Record62){
 B(true);M("");
 try{
 const r=await fetch("/api/admin/ops",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(x)});
 if(r.status===409){M("다른 화면에서 변경했습니다. 최신 기록을 확인한 뒤 다시 열어 주세요.");E(null);return}
 if(!r.ok)throw Error();E(null);M("저장했습니다. 발송과 기존 문의 상태는 바뀌지 않습니다.");
 }catch{M("저장 결과를 확인할 수 없습니다. 이력을 먼저 확인해 주세요.")}finally{await refresh();B(false)}
 }
 const rows=data?.rows||[],active=rows.filter(r=>!r.restricted&&!closed(r.stage));
 const late=(r:Row62)=>!!r.due&&Date.parse(r.due+"+09:00")<=(data?.now||0);
 const today=new Date((data?.now||0)+32400000).toISOString().slice(0,10);
 const fresh=active.filter(r=>!r.due),soon=active.filter(r=>r.due.startsWith(today)&&!late(r));
 const deals=rows.filter(r=>r.stage==="계약"&&r.amount!=null),known=deals.filter(r=>r.cost!=null);
 const won=(n:number)=>n.toLocaleString("ko-KR")+"원";
 const groups=[active,active.filter(late),active.filter(r=>r.stage==="대표 대기"),active.filter(r=>["미확인","주소 필요"].includes(r.proof)),rows.filter(r=>r.restricted||closed(r.stage)),undefined,undefined,fresh,soon,deals];
 const list=(groups[tab]||[]).slice().sort((a,b)=>Number(late(b))-Number(late(a))||a.due.localeCompare(b.due));
 function money(key:"amount"|"cost",label:string){
 if(!edit)return null;
 return <label className="grid gap-1">{label}<input className={control+" w-full min-w-0"} inputMode="numeric" maxLength={11} placeholder="미입력" value={edit[key]??""} onChange={e=>{const n=e.target.value.replace(/,/g,"");if(/^[0-9]*$/.test(n))E({...edit,[key]:n?Number(n):null})}}/></label>
 }
 function field(key:"stage"|"proof"|"reason",name:string,options:string[]){
 if(!edit)return null;
 return <label className="grid gap-1">{name}<select className={control} value={edit[key]} onChange={e=>{const v=e.target.value;E({...edit,[key]:v,...(key==="stage"&&v!=="계약"&&!rows.some(r=>r.id===edit.id&&r.amount!=null)?{amount:null,cost:null}:{}),...(key==="stage"&&closed(v)?{due:""}:{})})}}>{options.map(v=><option key={v}>{v}</option>)}</select></label>
 }
 return <section id="ops62" className="mb-5 rounded-2xl bg-white p-4 text-sm text-slate-800 shadow-sm ring-1 ring-gray-100 space-y-3">
 <div className="flex flex-wrap justify-between items-center gap-2"><h2 className="font-black text-lg">문의 대응실</h2><button className={control} onClick={()=>void refresh()}>일정 새로고침</button></div>
 {err&&<p role="alert" className="text-red-700">{err}</p>}
 {!data&&!err&&<p>진행 상황 확인 중…</p>}
 {data&&<>
 <div role="status" className="grid grid-cols-3 gap-2">
 {[[7,"첫 처리 전"],[1,"기한 지남"],[8,"오늘 남음"]].map(([idx,n])=><button key={n} className={"rounded-xl py-3 font-bold "+(idx===1&&groups[1]?.length?"bg-red-50 text-red-800":"bg-slate-100 text-slate-800")} onClick={()=>{T(Number(idx));C(5)}}>{n}<span className="block text-xl">{groups[Number(idx)]?.length}건</span></button>)}
 </div>
 <p>최근 30일 접수 <b>{data.trend.recent}건</b> · 직전 30일 {data.trend.prior}건</p>
 <p className="text-xs text-slate-600">전체 {rows.length}건 기준 · {new Date(data.now).toLocaleTimeString("ko-KR",{timeZone:"Asia/Seoul"})} 갱신 · 한국시간</p>
 <div className="flex flex-wrap gap-1">{["진행","기한 경과","대표 대기","증빙 점검","종료·과거","운영 결정","최근 이력","미배정","오늘 예정","계약 금액"].map((n,i)=><button key={n} aria-pressed={tab===i} className={tab===i?"bg-blue-700 text-white px-3 py-2 min-h-11 rounded-lg font-bold":control} onClick={()=>{T(i);C(5);M("")}}>{n} {groups[i]?.length}</button>)}</div>
 <p role="status" className="text-blue-800">{msg}</p>
 {tab===9&&<div className="bg-slate-50 rounded-xl p-3 space-y-2">
 <b>현재 계약액 {won(deals.reduce((a,r)=>a+(r.amount??0),0))}</b>
 <p>직접비 입력 {known.length}건 · 차액 {won(known.reduce((a,r)=>a+(r.amount??0)-(r.cost??0),0))}</p>
 <p>직접비 미입력 {deals.length-known.length}건은 차액에서 제외합니다. 입금액과 순이익은 별도입니다.</p>
 {["상담","진단"].map(k=>{const a=deals.filter(r=>r.source===k);return <p key={k}>{k} 접수 · {a.length}건 · {won(a.reduce((v,r)=>v+(r.amount??0),0))}</p>})}
 <p className="text-xs">문의별 최신 입력액 기준 · 종료 건 포함 · 처리 기록에서 정정할 수 있습니다.</p>
 </div>}
 {edit&&<div className="bg-slate-50 rounded-xl p-3 grid gap-2"><b>{edit.id>0?"문의 #"+edit.id:policies[-edit.id-1]}</b>
 {edit.id>0?<><div className="grid sm:grid-cols-3 gap-2">{field("stage","진행 단계",stages)}{field("proof","화면 증빙 · 직접 확인",proofs)}{field("reason","대표 판단 사유",reasons)}</div>
 {(edit.stage==="계약"||rows.some(r=>r.id===edit.id&&r.amount!=null))&&<><div className="grid sm:grid-cols-2 gap-2">{money("amount","계약액 (원 · 부가세 제외)")}{money("cost","직접비 (원 · 부가세 제외)")}</div>
 <p>금액은 선택 사항입니다. 비용이 없으면 0을 입력하세요. 두 칸을 모두 지우면 집계에서 제외됩니다.</p></>}
 {!closed(edit.stage)&&<label>다음 확인 시각 (필수)<input type="datetime-local" className={control+" block w-full min-w-0"} value={edit.due} onChange={e=>E({...edit,due:e.target.value})}/></label>}
 {edit.stage==="대표 대기"&&<p>대표 판단 사유를 선택해 주세요.</p>}
 {edit.stage==="연락 금지"&&<p>이 관리자 화면에서 같은 번호의 전화·문자·문안 복사를 제한하고 일정을 해제합니다.</p>}</>:field("stage","내부 결정 기록 · 자동 실행 없음",choices)}
 <div className="flex gap-2"><button className="bg-blue-700 text-white rounded-lg px-4 disabled:opacity-40" disabled={busy||!!err||!valid(edit)} onClick={()=>void save(edit)}>기록 저장</button><button className={control} disabled={busy} onClick={()=>E(null)}>취소</button></div></div>}
 {groups[tab]&&list.length===0&&!err&&<p>해당하는 문의가 없습니다.</p>}
 {list.slice(0,count).map(r=><article className="border-t pt-3 flex flex-wrap items-center justify-between gap-2" key={r.id}>
 <div className="min-w-0 flex-1 basis-64"><b>#{r.id} · {r.source} · {r.stage}</b><p className="line-clamp-2 mt-1">{describe?.(r.id)}</p><p className="text-xs">{r.created} 접수 · {r.proof} {r.reason!=="없음"&&r.reason}</p>
 {r.restricted&&<p className="text-red-700 font-bold">같은 번호 연락 제한</p>}
 {r.amount!=null&&<p>계약 {won(r.amount)} · 직접비 {r.cost==null?"미입력":won(r.cost)}</p>}
 {!r.restricted&&r.due&&<p className={late(r)?"text-red-700 font-bold":"text-blue-700"}>{late(r)?"기한 경과":"다음 확인"} {r.due.replace("T"," ")}</p>}</div>
 <div className="flex gap-1"><button className={control} onClick={()=>open(r.id)}>상세</button><button className={control} disabled={!!edit} onClick={()=>{M("");E({...r,stage:r.stage==="과거 완료"?"종료":r.stage});document.getElementById("ops62")?.scrollIntoView()}}>처리 기록</button></div></article>)}
 {list.length>count&&<button className={control} onClick={()=>C(count+20)}>더 보기</button>}
 {tab===5&&policies.map((p,i)=>{const id=-1-i,r=data.decisions.find(x=>x.id===id);return <div className="border-t pt-2" key={p}><p>{p}</p><button className={control} disabled={!!edit} onClick={()=>{M("");E({id,v:r?.v||0,stage:r?.stage||(id===-7?"제안 채택":"검토 중"),due:"",proof:"",reason:""});document.getElementById("ops62")?.scrollIntoView()}}>{r?.stage||(id===-7?"제안 채택":"검토 중")} · 변경</button></div>})}
 {tab===6&&(data.history.length?data.history.map(h=><p key={h.id+"/"+h.v}>{h.stamp} · {h.id<0?"정책 "+(-h.id):"#"+h.id} · {h.stage} {h.amount!=null&&won(h.amount)} {h.proof} {h.reason} {h.due.replace("T"," ")}</p>):"기록이 없습니다.")}
 <p className="text-xs text-slate-600">일정은 이 화면에서 확인합니다. 기존 응대 완료와 계약은 따로 관리합니다. 고객에게 자동으로 발송하지 않습니다.</p>
 </>}
 </section>
}
