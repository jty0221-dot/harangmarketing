"use client";
import { useEffect, useRef, useState } from "react";
import { Mic, Square, Volume2, Copy, ArrowUpRight } from "lucide-react";
import LocalAnswer from "./LocalAnswer";
import { topics, identify, matchChoice } from "./topics";

type Recognizer = {
  lang:string; start():void; abort():void;
  onresult:(e:{results:{0:{0:{transcript:string}}}})=>void;
  onerror:()=>void; onend:()=>void;
};
type Engine = new()=>Recognizer;

export default function Consult({kakao}:{kakao:string}) {
  const [input,edit]=useState("");
  const [intent,setIntent]=useState<ReturnType<typeof identify>>();
  const [choice,select]=useState<0|1>();
  const [message,notify]=useState("");
  const [mode,setMode]=useState("idle");
  const mic=useRef<Recognizer|null>(null);
  const speech=useRef<SpeechSynthesisUtterance|null>(null);
  const topic=intent?.topic;
  const summary=topic && choice!==undefined ? [topic[0]+" 상담 · "+topic[4+choice],String(topic[6+choice])].join("\n") : "";
  const answer=summary || (topic ? [intent?.note,topic[2],topic[3]].filter(Boolean).join(" ") : "어떤 홍보가 고민이세요?");
  const [auto,setAuto]=useState(true);
  const readNext=useRef(false);
  useEffect(()=>{if(readNext.current){readNext.current=false;speak()}},[answer]);
  function stop(){
    const current=mic.current;
    mic.current=null;
    current?.abort();
    if(speech.current){speech.current=null;window.speechSynthesis.cancel()}
    setMode("idle");
  }
  useEffect(()=>{
    function hide(){if(document.hidden)stop()}
    document.addEventListener("visibilitychange",hide);
    return ()=>{document.removeEventListener("visibilitychange",hide);stop()};
  },[]);
  function listen(){
    stop();notify("");
    const w=window as Window & {SpeechRecognition?:Engine;webkitSpeechRecognition?:Engine};
    const Engine=w.SpeechRecognition||w.webkitSpeechRecognition;
    if(!Engine)return notify("이 브라우저에서는 음성 인식을 지원하지 않아요. 글로 입력해 주세요.");
    try{
      const rec=new Engine();
      mic.current=rec;
      rec.lang="ko-KR";
      rec.onresult=e=>{
        if(rec!==mic.current)return;
        const line=e.results[0][0].transcript.slice(0,180);
        if(auto){submit(line);return}
        edit(line);
        stop();notify("인식한 문장을 확인하고 답변 보기를 눌러 주세요.");
      };
      rec.onerror=()=>{if(rec===mic.current){stop();notify("마이크 권한과 연결 상태를 확인하거나 글로 입력해 주세요.")}};
      rec.onend=()=>{if(rec===mic.current){mic.current=null;setMode("idle");notify("인식한 말이 없어요. 다시 시도해 주세요.")}};
      rec.start();setMode("listening");
    }catch{stop();notify("마이크를 사용할 수 없어요. 글로 입력해 주세요.")}
  }
  function speak(){
    stop();notify("");
    try{
      const s=new SpeechSynthesisUtterance(answer);
      speech.current=s;s.lang="ko-KR";
      s.onend=()=>{if(speech.current===s){speech.current=null;setMode("idle")}};
      s.onerror=()=>{if(speech.current===s){stop();notify("이 기기에서는 읽어줄 수 없어요.")}};
      window.speechSynthesis.speak(s);setMode("speaking");
    }catch{speech.current=null;setMode("idle");notify("음성 읽기를 지원하지 않는 환경이에요.")}
  }
  function submit(value:string){
    stop();notify("");
    if(!value.trim())return;
    if(/@|\d{4}|(?:\d[ -]*){7}|주민번호|비밀번호/.test(value))return notify("연락처 등 개인정보를 빼고 입력해 주세요.");
    if(!topic){readNext.current=auto;setIntent(identify(value))}
    else {
      const option=matchChoice(topic,value);
      if(option!==undefined){readNext.current=auto;select(option);}
      else return notify("첫 번째 또는 두 번째라고 말하거나 아래 항목을 선택해 주세요.");
    }
    edit("");
  }
  const button="inline-flex items-center justify-center gap-2 min-h-11 rounded-xl border border-slate-200 px-4 py-2 font-semibold hover:bg-blue-50 cursor-pointer";
  const primary="inline-flex items-center justify-center gap-2 min-h-12 rounded-xl bg-[#005be2] px-5 py-3 text-white font-semibold cursor-pointer hover:bg-blue-800";
  return <section className="mx-auto max-w-5xl px-5 pt-8 pb-44 md:pt-20 md:grid md:grid-cols-[2fr_3fr] md:gap-12 text-[var(--h-dark)]">
    <div>
      <p className="text-sm font-bold text-blue-700">하랑마케팅  /  음성 상담</p>
      <h1 className="text-3xl md:text-5xl leading-tight tracking-tight font-bold mt-3">매장 홍보,<br/>어디서 막히셨나요?</h1>
      <p className="mt-4 mb-6 leading-relaxed text-[var(--h-muted)]">고민을 한 문장으로 들려주세요. AI가 상담 주제를 분류하고 점검할 부분을 정리해 드려요.</p>
    </div>
    <div className="border-t-[3px] border-[var(--h-blue)] pt-5 min-w-0">
      <div className="flex justify-between items-center gap-3">
        <strong className="text-blue-700">{summary?"상담 요약":topic?"02  /  "+topic[0]:"01  /  상담 주제"}</strong>
        <button className={button} onClick={mode==="speaking"?stop:speak}><Volume2 size={17}/>{mode==="speaking"?"읽기 중단":"읽어주기"}</button>
      </div>
      <div aria-live="polite" className="my-5 leading-relaxed">
        {summary?<p className="text-lg whitespace-pre-line font-semibold select-text">{summary}</p>:<>
          {intent?.note && <p className="mb-3 text-blue-800">{intent.note}</p>}
          {topic&&<p className="mb-2">{topic[2]}</p>}
          <h2 className="text-xl font-bold">{topic?topic[3]:answer}</h2>
        </>}
      </div>
      {!summary?<><p className="text-sm text-slate-600 mb-3">마이크를 누르면 한 문장을 인식합니다. 브라우저에 따라 음성이 외부 서버에서 처리될 수 있어요. 이름·연락처 등 개인정보는 말하거나 입력하지 마세요. 하랑은 이 대화를 저장하지 않아요.</p>
        <button className={primary} onClick={mode==="listening"?stop:listen}>{mode==="listening"?<><Square size={16}/>듣는 중 · 중단</>:<><Mic size={18}/>마이크 시작</>}</button>
        <label className="flex items-center gap-2 py-2 text-sm"><input type="checkbox" checked={auto} onChange={e=>{stop();setAuto(e.target.checked)}}/> 말하면 바로 답변 읽기</label>
        <form className="flex gap-2 mt-3" onSubmit={e=>{e.preventDefault();submit(input)}}>
          <input aria-label="상담 내용" autoComplete="off" maxLength={180} value={input} onChange={e=>edit(e.target.value)} className="min-w-0 flex-1 rounded-xl px-3 border border-slate-300" placeholder={topic?"첫 번째 또는 두 번째":"예) 플레이스가 안 보여요"}/>
          <button className={button} disabled={!input.trim()}>답변 보기</button>
        </form>
        <div className="flex flex-wrap gap-2 mt-4">{(topic?[topic[4],topic[5]]:topics.map(t=>t[0])).map((v,i)=><button key={v} className={button} onClick={()=>submit(v)}>{topic?(i+1)+". ":""}{v}</button>)}</div>
      </>:<>
        {topic && <LocalAnswer knowledge={topic[2]+" "+summary}/>}
        <button className={primary} onClick={async()=>{try{await navigator.clipboard.writeText(summary);notify("복사했습니다. 원하는 상담 창에 붙여 넣어 주세요.")}catch{notify("요약을 길게 눌러 직접 복사해 주세요.")}}}><Copy size={16}/>요약 복사</button>
        <p className="text-sm text-slate-600 mt-3">요약은 자동으로 전송되지 않아요. 내용을 확인한 뒤 직접 붙여 넣어 주세요.</p>
      </>}
      <p role="status" className="mt-3 text-blue-800">{message}</p>
      {topic&&<button className="underline underline-offset-4 py-3 cursor-pointer" onClick={()=>{stop();edit("");setIntent(undefined);select(undefined);notify("")}}>처음부터 다시</button>}
      <nav className="border-t border-slate-200 mt-4 pt-4 flex gap-3 flex-wrap font-semibold" aria-label="담당자 상담">
        <a href={kakao} onClick={stop} target="_blank" rel="noopener noreferrer" className={button}>카카오톡 상담 <ArrowUpRight size={16}/></a>
        <a href="/contact" onClick={stop} className={button}>문의 남기기</a>
        {topic?.[8]&&<a className={button} href={"/services/"+topic[8]} onClick={stop}>서비스 보기</a>}
      </nav>
    </div>
  </section>
}
