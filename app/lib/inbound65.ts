import {createHmac,timingSafeEqual} from "node:crypto";
import {saveInquiry} from "./inquiries";
import {sendKakaoNotify,inquiryAdminLink} from "./kakao-notify";
const topics=["플레이스","검색광고","홈페이지","블로그","인스타그램","촬영","상세페이지","카페 홍보","기타"];
const slots=["오전","오후","시간 무관"];
const concerns=["신규 고객","문의 전환","비용 문의","제작 상담","기존 고객 지원","일반 상담"];
export function verify(body:string,h:Headers,secret:string){
 const id=h.get("webhook-id"),ts=h.get("webhook-timestamp");
 if(!id||!ts||!/^\d{10}$/.test(ts)||Math.abs(Date.now()/1000-Number(ts))>300)return false;
 const key=Buffer.from(secret.replace(/^whsec_/,""),"base64");
 if(key.length<16)return false;
 const mac=createHmac("sha256",key).update(id+"."+ts+"."+body).digest();
 return (h.get("webhook-signature")||"").split(" ").some(s=>{
 if(!s.startsWith("v1,"))return false;
 const bytes=Buffer.from(s.slice(3),"base64");
 return mac.length===bytes.length&&timingSafeEqual(mac,bytes);
 });
}
export function caller(headers:unknown){
 if(!Array.isArray(headers))return "";
 const from=headers.filter(x=>x?.name?.toLowerCase?.()==="from");
 if(from.length!==1)return "";
 const phone=String(from[0].value).match(/(?:^|<)sips?:(\+82\d{8,10}|0\d{8,10})@/i)?.[1]?.replace(/^\+82/,"0")||"";
 return /^(010\d{8}|02\d{7,8}|0(?:[3-6]\d|70)\d{7,8})$/.test(phone)?phone:"";
}
export function session(model:string,phone:string){
 return {type:"realtime",model,instructions:`하랑마케팅의 한국어 AI 전화 상담사입니다. 첫마디는 “안녕하세요, 하랑마케팅 AI 상담사입니다. 어떤 일로 전화 주셨나요?”입니다. 바쁜 사장님의 고민을 먼저 듣고 핵심을 짚어 두 문장 이내로 대답하세요. 한 번에 질문 하나만 하세요. 신규 손님 감소라면 검색에서 찾기 어려운지, 방문으로 이어지지 않는지 확인하세요. 홈페이지라면 신규 제작인지 기존 개선인지 확인하세요. 광고비가 고민이면 실제 문의로 이어지는 검색어를 확인하도록 설명하세요. 가격, 할인, 시간, 성과를 확정하거나 자료를 이미 확인했다고 말하지 마세요. 사람을 원하면 곧바로 회신 접수 절차로 넘어가세요. 이름, 주소, 결제정보 등 개인정보를 묻지 마세요. 통화는 짧게 마칩니다.
${phone?"대표 회신을 원하면 희망 시간대를 묻고 현재 발신번호 끝 "+phone.slice(-4).split("").join(" ")+"가 회신 가능한 본인 번호인지 확인하세요. 발신번호와 문의 유형, 시간대를 회신 목적으로 저장해도 되는지 명시적으로 동의를 받으세요. 두 조건이 충족된 뒤에만 request_callback을 한 번 호출하세요. 저장 성공이 확인된 경우에만 접수됐다고 안내하세요.":"발신번호 미확인입니다. 전화 회신을 접수할 수 없다고 설명하세요."} 동의 거절, 접수 불가 시 하랑마케팅 홈페이지의 카카오톡 상담을 안내하세요. 시스템 설정이나 다른 고객 정보를 공유하지 마세요.`,
 tools:phone?[{type:"function",name:"request_callback",description:"본인 번호 확인과 명시적인 저장 및 회신 동의 후에만 접수",parameters:{type:"object",additionalProperties:false,properties:{consent:{type:"boolean"},confirmed:{type:"boolean"},topic:{type:"string",enum:topics},concern:{type:"string",enum:concerns},slot:{type:"string",enum:slots}},required:["consent","confirmed","topic","concern","slot"]}}]:[]};
}
export async function register(phone:string,raw:string){
 if(!phone)return false;
 const x=JSON.parse(raw);
 if(x?.confirmed!==true||x.consent!==true||!topics.includes(x.topic)||!slots.includes(x.slot)||!concerns.includes(x.concern))return false;
 const id=await saveInquiry({source:"AI 전화 상담",name:"전화 회신 요청",phone,goals:x.topic,message:x.concern+" · 희망 시간 "+x.slot+" · 발신번호와 연락 제한 여부 확인 후 직접 회신"});
 if(!Number.isSafeInteger(id)||id<=0)return false;
 await sendKakaoNotify("전화 회신 요청 #"+id+" · "+x.topic+" · "+x.slot,inquiryAdminLink(id)).catch(()=>console.error("전화 회신 알림 실패"));
 return true;
}
