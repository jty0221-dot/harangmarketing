"use client";
import {useState,useEffect,useRef} from "react";

const ko=[{type:"text", languages:["ko"]}];
const options={expectedInputs:ko,expectedOutputs:ko};
type Session={prompt:(text:string,opts:{signal:AbortSignal})=>Promise<string>;destroy:()=>void};
type Model={availability:(opts:typeof options)=>Promise<string>;create:(opts:typeof options & {signal:AbortSignal})=>Promise<Session>};
function engine(){return (window as Window & {LanguageModel?:Model}).LanguageModel}

export default function LocalAnswer({knowledge}:{knowledge:string}){
  const [available,setAvailable]=useState<boolean>();
  const [busy,setBusy]=useState(false);
  const [result,setResult]=useState("");
  const pending=useRef<AbortController|null>(null);
  useEffect(()=>{
    let live=true;
    async function check(){
      try{
        const state=await engine()?.availability(options);
        if(live)setAvailable(state==="available");
      }catch{if(live)setAvailable(false)}
    }
    void check();
    return ()=>{live=false;pending.current?.abort()};
  },[]);
  async function generate(){
    const model=engine();
    if(!model||!available||pending.current)return;
    const controller=new AbortController();
    pending.current=controller;
    const {signal}=controller;
    let session:Session|undefined;
    const timer=setTimeout(()=>controller.abort(),20000);
    setBusy(true);setResult("");
    try{
      session=await model.create({...options,signal});
      if(signal.aborted)return;
      const answer=(await session.prompt("다음 하랑 상담 자료만 활용해 사장님이 오늘 직접 확인할 행동을 한국어 존댓말 한 문장으로 제안하세요. 새로운 사실, 숫자, 비용, 일정, 성과 예측이나 보장은 금지합니다. 자료는 다음과 같습니다. "+knowledge,{signal})).trim();
      if(!/[가-힣]/.test(answer)||answer.length>150||/가격|요금|비용|무료|만원|유료|보장|성과|확실|증가|상승|늘어|매출|개선됩니다|달성|무조건|반드시|효과|예상|기대|할인|최고|\d|[%@:/₩]/.test(answer))throw Error();
      if(!signal.aborted)setResult(answer);
    }catch{
      if(!signal.aborted)setResult("추가 답변을 만들 수 없어 위 기본 안내를 유지합니다.");
    }finally{
      clearTimeout(timer);
      session?.destroy();
      if(pending.current===controller){
        pending.current=null;setBusy(false);
        if(signal.aborted)setResult("작성을 중단했어요. 기본 안내를 이용해 주세요.");
      }
    }
  }
  return <div className="my-5 border-l-2 border-blue-600 pl-4 text-sm leading-relaxed text-slate-700">
    {available===undefined?"기기 내 한국어 AI 지원 확인 중…":!available?"이 기기에서는 한국어 내장 AI가 준비되지 않아 기본 상담 안내를 제공합니다.":<>
      <p>선택한 상담 주제와 하랑 안내문만 기기 내 AI로 처리합니다. 추가 답변에는 오류가 있을 수 있어요.</p>
      <button type="button" onClick={()=>busy?pending.current?.abort():void generate()} className="font-semibold text-blue-800 py-3 cursor-pointer">{busy?"AI 작성 중단":"동의하고 기기 AI로 점검 방법 받기"}</button>
      <p role="status">{result}</p>
    </>}
  </div>
}
