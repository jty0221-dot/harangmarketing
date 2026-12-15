import {randomBytes,createHash} from "node:crypto";
import {getSql} from "./db";

export const dualReady=()=>process.env.PHONE66_DUAL==="01079053788"&&process.env.PHONE66_ISOLATED==="yes";
export const hash=(code:string)=>createHash("sha256").update(code).digest("hex");
export const trialText="[하랑 연결 시험] 가상 문의가 접수되었습니다. 실제 고객에게 발송되지 않습니다.\nhttps://pf.kakao.com/_MuUkG/chat";
let ready=false;
export async function bridge(){
 const sql=getSql() as unknown as (parts:TemplateStringsArray,...values:unknown[])=>Promise<Record<string,unknown>[]>;
 if(!ready){
 await sql`create table if not exists demo66(singleton boolean primary key default true check(singleton),digest text not null,expires timestamptz not null,seen timestamptz,job text,ack timestamptz)`;
 await sql`create table if not exists phone66(digest text primary key,state text not null,stamp timestamptz default now())`;
 ready=true;
 }
 return sql;
}
export async function record(digest:string,state:string){
 try{
 const sql=await bridge();
 await sql`insert into phone66(digest,state) values(${digest},${state}) on conflict(digest) do update set state=excluded.state,stamp=now()`;
 await sql`delete from phone66 where stamp<now()-interval '48 hours'`;
 }catch{console.error("전화 상태 기록 실패")}
}
export async function admin(action:string){
 const sql=await bridge();
 let code="";
 if(action==="pair"){
 const alphabet="ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
 code=Array.from(randomBytes(12),n=>alphabet[n%32]).join("");
 await sql`insert into demo66(digest,expires,job) values(${hash(code)},now()+interval '10 minutes',${randomBytes(12).toString("hex")}) on conflict(singleton) do update set digest=excluded.digest,expires=excluded.expires,job=excluded.job,ack=null,seen=null`;
 }else if(action==="disconnect")await sql`delete from demo66`;
 else if(action==="test")await sql`update demo66 set job=${randomBytes(12).toString("hex")},ack=null where expires>now() and seen>now()-interval '30 seconds' and (job is null or ack is not null)`;
 const [trial]=await sql`select expires,seen>now()-interval '30 seconds' online,job is not null and ack is null pending,ack from demo66 where expires>now()`;
 const calls=await sql`select state,stamp from phone66 where stamp>now()-interval '48 hours' order by stamp desc limit 5`;
 const env=process.env;
 const missing=[!dualReady()&&"듀얼넘버 전용 미응답 경로",!env.PHONE65_API_KEY&&"음성 API 연결키",!env.PHONE65_MODEL&&"음성 모델",!env.PHONE65_WEBHOOK_SECRET&&"수신 서명키",(env.PHONE65_TRUNK_SECRET||"").length<32&&"전화망 인증 설정"].filter(Boolean);
 return {business:"010-7905-3788",trial:trial||null,code,calls,missing,enabled:!missing.length&&env.PHONE65_ACTIVE==="yes"};
}
