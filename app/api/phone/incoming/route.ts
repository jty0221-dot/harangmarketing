import {after} from "next/server";
import {createHash} from "node:crypto";
import {record,dualReady} from "../../../lib/bridge66";
import {getSql} from "../../../lib/db";
import {verify,caller,session,register} from "../../../lib/inbound65";
export const runtime="nodejs";
export const maxDuration=240;
const end=(status:number)=>new Response(null,{status,headers:{"Cache-Control":"no-store"}});
function control(key:string,id:string,op:string,data?:object){
 return fetch("https://api.openai.com/v1/realtime/calls/"+encodeURIComponent(id)+"/"+op,{method:"POST",headers:{Authorization:"Bearer "+key,"Content-Type":"application/json"},body:data?JSON.stringify(data):undefined,signal:AbortSignal.timeout(6500)});
}
async function assist(key:string,id:string,phone:string,digest:string){
 try{
 await new Promise<void>((done)=>{
 const Socket=require("ws") as new(url:string,o:object)=>{on:(name:string,cb:(data:unknown)=>void)=>void;send:(s:string)=>void;terminate:()=>void;readyState:number};
 const ws=new Socket("wss://api.openai.com/v1/realtime?call_id="+encodeURIComponent(id),{headers:{Authorization:"Bearer "+key},handshakeTimeout:6000,maxPayload:2097152});
 let locked=false,finished=false,opened=false;
 const timer=setTimeout(close,150000);
 function close(){if(finished)return;finished=true;clearTimeout(timer);ws.terminate();if(!opened)void record(digest,"disconnected").finally(done);else done()}
 const send=(x:object)=>{if(ws.readyState===1)ws.send(JSON.stringify(x))};
 ws.on("error",close);ws.on("close",close);
 ws.on("open",()=>{opened=true;send({type:"response.create",response:{instructions:"첫 인사로 안녕하세요, 하랑마케팅 AI 상담사입니다. 어떤 일로 전화 주셨나요? 라고만 말하세요."}})});
 ws.on("message",async data=>{
 try{
 const event=JSON.parse(String(data));
 if(event.type!=="response.function_call_arguments.done"||event.name!=="request_callback"||!event.call_id)return;
 let saved=false;
 if(!locked){locked=true;saved=await register(phone,event.arguments).catch(()=>false);await record(digest,saved?"saved":"not_saved")}
 send({type:"conversation.item.create",item:{type:"function_call_output",call_id:event.call_id,output:JSON.stringify({saved})}});
 send({type:"response.create"});
 }catch{close()}
 });
 });
 }finally{await control(key,id,"hangup").catch(()=>console.error("전화 종료 상태 확인 필요"))}
}
export async function POST(req:Request){
 const {PHONE65_ACTIVE,PHONE65_API_KEY:key,PHONE65_WEBHOOK_SECRET:secret,PHONE65_TRUNK_SECRET:trunk,PHONE65_MODEL:model}=process.env;
 if(!dualReady()||PHONE65_ACTIVE!=="yes"||!key||!secret||!model||!trunk||trunk.length<32)return end(503);
 if(Number(req.headers.get("content-length"))>65536)return end(413);
 const raw=await req.text();
 if(raw.length>65536||!verify(raw,req.headers,secret))return end(401);
 let event;
 try{event=JSON.parse(raw)}catch{return end(400)}
 if(event?.type!=="realtime.call.incoming")return end(204);
 const id=event.data?.call_id,h=event.data?.sip_headers;
 if(typeof id!=="string"||!/^[\w-]{1,180}$/.test(id)||!Array.isArray(h))return end(400);
 // Only a trusted gateway may inject this header, after stripping inbound copies.
 const gate=h.filter(v=>typeof v?.name==="string"&&v.name.toLowerCase()==="x-harang-gateway");
 if(gate.length!==1||gate[0].value!==trunk)return end(403);
 // Trusted SIP ingress must strip client copies, then attest both original destination and reason.
 const only=(name:string,value:string|undefined)=>{
 const fields=h.filter(v=>typeof v?.name==="string"&&v.name.toLowerCase()===name);
 return fields.length===1&&fields[0].value===value;
 };
 if(!only("x-harang-original-called",process.env.PHONE66_DUAL)||!only("x-harang-reason","no-answer"))return end(403);
 const digest=createHash("sha256").update(id).digest("hex");
 try{
 const sql=getSql();
 await sql`create table if not exists inbound65 (digest text primary key, stamp timestamptz default now())`;
 await sql`delete from inbound65 where stamp<now()-interval '48 hours'`;
 const result=await sql`insert into inbound65(digest) select ${digest} where (select count(*) from inbound65 where stamp>now()-interval '24 hours')<20 on conflict do nothing returning digest` as unknown[];
 if(!result.length)return end(204);
 const phone=caller(h);
 const response=await control(key,id,"accept",session(model,phone));
 if(!response.ok){await record(digest,"failed");console.error("AI 수신 실패",response.status);return end(502)}
 after(async()=>{await record(digest,"accepted");await assist(key,id,phone,digest)});
 return end(200);
 }catch{return end(503)}
}
