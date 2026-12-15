import {bridge,hash,trialText} from "../../lib/bridge66";
const reply=(d:object,status=200)=>Response.json(d,{status,headers:{"Cache-Control":"private, no-store"}});
export async function POST(req:Request){
 const code=req.headers.get("authorization")?.match(/^Bearer ([A-Z2-9]{12})$/)?.[1];
 if(!code)return reply({},401);
 const {action,id}=await req.json().catch(()=>null)||{};
 if(action!=="poll"&&!(action==="ack"&&typeof id==="string"&&/^[0-9a-f]{24}$/.test(id)))return reply({},400);
 try{
 const sql=await bridge();
 const [row]=action==="poll"?await sql`update demo66 set seen=now() where digest=${hash(code)} and expires>now() returning job,ack`:
 await sql`update demo66 set seen=now(),ack=coalesce(ack,now()) where digest=${hash(code)} and expires>now() and job=${id} returning job,ack`;
 if(!row)return reply({},401);
 return reply({ok:true,job:row.job&&!row.ack?{id:row.job,text:trialText}:null});
 }catch{return reply({},503)}
}
