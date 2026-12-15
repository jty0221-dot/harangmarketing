import {NextRequest,NextResponse} from "next/server";
import {createHash} from "node:crypto";
import {allowed,dispatchDb} from "../../lib/dispatch64";
import {consultationChat} from "../../lib/inquiry-receipt";
const reply=(x:unknown,status=200)=>NextResponse.json(x,{status,headers:{"Cache-Control":"private, no-store"}});
export async function POST(req:NextRequest){
 const token=req.headers.get("authorization")?.match(/^Bearer ([a-f0-9]{64})$/)?.[1];
 if(!token||!allowed())return reply({},401);
 const digest=createHash("sha256").update(token).digest("hex");
 const {action,id,status}=await req.json().catch(()=>null)||{};
 if(action!=="claim"&&(!Number.isSafeInteger(id)||id<=0))return reply({},400);
 try{
 const sql=await dispatchDb();
 const device=await sql`update receipt_device set seen=now() where digest=${digest} returning active`;
 if(!device.length)return reply({},401);
 if(action==="result"&&["sent","unknown","failed"].includes(status)){
 const saved=await sql`update receipt_jobs set state=${status},stamp=now() where id=${id} and state='sending' and owner_hash=${digest} returning id`;
 return reply({ok:!!saved.length},saved.length?200:409);
 }
 if(!device[0].active)return reply({job:null,ok:false});
 if(!["claim","confirm"].includes(action))return reply({},400);
 const confirm=action==="confirm";
 const jobs=await sql`with candidate as (
 select j.id,regexp_replace(i.phone,'[ -]','','g') phone from receipt_jobs j join inquiries i on i.id=j.id
 join receipt_device d on d.active and d.digest=${digest} and i.created_at>=d.started
 where i.status='new' and i.created_at between now()-interval '45 minutes' and now()-interval '10 minutes'
 and extract(hour from now() at time zone 'Asia/Seoul') between 9 and 17
 and extract(isodow from now() at time zone 'Asia/Seoul')<=5
 and regexp_replace(i.phone,'[ -]','','g') ~ '^010[0-9]{8}$'
 and (case when ${confirm} then j.id=${confirm?id:null}::bigint and j.state='claimed' and j.stamp>now()-interval '60 seconds' and j.owner_hash=${digest}
 else j.state='pending' end)
 and not exists(select 1 from inquiry_ops_log where ref=i.id)
 and not exists(select 1 from inquiries other where other.id<>i.id
 and regexp_replace(other.phone,'[^0-9]','','g')=regexp_replace(i.phone,'[ -]','','g')
 and (other.created_at>now()-interval '24 hours' or
 (select stage from inquiry_ops_log where ref=other.id order by v desc limit 1)='연락 금지'))
 and (select count(*) from receipt_jobs where state in ('sending','sent','unknown','failed') and stamp>now()-interval '24 hours')<20
 order by i.created_at limit 1 for update of j skip locked)
 update receipt_jobs r set state=${confirm?"sending":"claimed"},stamp=now(),owner_hash=${digest}
 from candidate c where r.id=c.id returning r.id::float8 id,c.phone`;
 if(confirm)return reply({ok:jobs.length===1},jobs.length?200:409);
 return reply({job:jobs.length?{...jobs[0],text:"하랑마케팅 문의 접수 완료\n카톡 상담 "+consultationChat}:null});
 }catch{return reply({},503)}
}
