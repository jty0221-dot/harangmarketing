import {NextRequest,NextResponse} from "next/server";
import {ADMIN_COOKIE_NAME,verifySessionToken} from "../../../lib/admin-auth";
import {getSql} from "../../../lib/db";
import {valid,type Record62} from "../../../lib/ops62";
const reply=(data:unknown,status=200)=>NextResponse.json(data,{status,headers:{"Cache-Control":"private, no-store"}});
const auth=(req:NextRequest)=>verifySessionToken(req.cookies.get(ADMIN_COOKIE_NAME)?.value);
let ready=false;
async function init(){
 const sql=getSql();
 if(!ready){
 await sql`create table if not exists inquiry_ops_log(
   ref bigint not null, inquiry_id bigint references inquiries(id) on delete cascade,
   v integer not null, stage text not null, proof text not null, reason text not null, due text not null,
   at_time timestamptz not null default now(),primary key(ref,v),
   check ((ref<0 and inquiry_id is null) or (ref>0 and inquiry_id is not null and ref=inquiry_id)))`;
 await sql`alter table inquiry_ops_log add column if not exists deal bigint, add column if not exists expense bigint`;
 ready=true;
 }
 return sql as unknown as (strings:TemplateStringsArray,...values:unknown[])=>Promise<Record<string,unknown>[]>;
}
export async function GET(req:NextRequest){
 if(!auth(req))return reply({},401);
 try{
 const sql=await init();
 const rows=await sql`select i.id::float8 id,i.status,o.deal::float8 amount,o.expense::float8 cost,
 coalesce(bool_or(o.stage='연락 금지') over (partition by coalesce(nullif(regexp_replace(i.phone,'[^0-9]','','g'),''),'id-'||i.id)),false) restricted,
 case when i.source like 'free-check%' then '진단' else '상담' end as source,
 to_char(i.created_at at time zone 'Asia/Seoul','YYYY-MM-DD HH24:MI') created,
 coalesce(o.v,0) v,coalesce(o.stage,case when i.status='done' then '과거 완료' else '접수' end) stage,
 coalesce(o.proof,'미확인') proof,coalesce(o.reason,'없음') reason,coalesce(o.due,'') due
 from inquiries i left join lateral (select * from inquiry_ops_log where ref=i.id order by v desc limit 1) o on true
 order by i.created_at desc,i.id desc`;
 const decisions=await sql`select distinct on(ref) ref::int id,v,stage from inquiry_ops_log where ref<0 order by ref,v desc`;
 const history=await sql`select ref::float8 id,v,stage,proof,reason,due,deal::float8 amount,expense::float8 cost,to_char(at_time at time zone 'Asia/Seoul','MM-DD HH24:MI') stamp from inquiry_ops_log order by at_time desc,v desc limit 20`;
 const [trend]=await sql`select count(*) filter(where created_at>=now()-interval '30 days')::int recent,count(*) filter(where created_at<now()-interval '30 days')::int prior from inquiries where created_at>=now()-interval '60 days'`;
 return reply({rows,decisions,history,trend,now:Date.now()});
 }catch{return reply({},503)}
}
export async function POST(req:NextRequest){
 if(!auth(req))return reply({},401);
 if(req.headers.get("origin")!==req.nextUrl.origin||req.headers.get("content-type")!=="application/json")return reply({},403);
 const x:Record62=await req.json().catch(()=>null);
 if(!valid(x))return reply({},400);
 try{
 const sql=await init();
 const update=x.id>0&&x.amount!==undefined;
 const saved=await sql`insert into inquiry_ops_log(ref,inquiry_id,v,stage,proof,reason,due,deal,expense)
 select ${x.id}::bigint,${x.id>0?x.id:null}::bigint,${x.v+1},${x.stage},${x.id>0?x.proof:""},${x.id>0?x.reason:""},${x.id>0?x.due:""}
 ,case when ${update} then ${x.amount??null}::bigint else (select deal from inquiry_ops_log where ref=${x.id} and v=${x.v}) end
 ,case when ${update} then ${x.cost??null}::bigint else (select expense from inquiry_ops_log where ref=${x.id} and v=${x.v}) end
 where ${x.v}=coalesce((select max(v) from inquiry_ops_log where ref=${x.id}),0)
 and (${!update||x.stage==="계약"||x.amount===null} or exists(select 1 from inquiry_ops_log where ref=${x.id} and v=${x.v} and deal is not null))
 and (${x.id}::bigint<0 or exists(select 1 from inquiries where id=${x.id}))
 on conflict(ref,v) do nothing returning v`;
 if(saved.length&&x.id>0){
   // The signed stage is authoritative even when the capture service is temporarily offline.
   await import("../../../lib/archive55").then(m=>m.syncPlans(x.id)).catch(()=>console.error("캡처 계획 동기화 대기"));
 }
 return saved.length?reply({ok:true}):reply({},409);
 }catch{return reply({},503)}
}
