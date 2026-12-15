import { NextRequest } from "next/server";
import {ADMIN_COOKIE_NAME,verifySessionToken} from "../../../lib/admin-auth";
import {getSql} from "../../../lib/db";
import {currentMonth,qualities,cleanTag,type Lead71,type Cost71} from "../../../lib/attribution-report";
const reply=(data:unknown,status=200)=>Response.json(data,{status,headers:{"Cache-Control":"private, no-store","Vary":"Cookie"}});
const auth=(req:NextRequest)=>verifySessionToken(req.cookies.get(ADMIN_COOKIE_NAME)?.value);
const goodMonth=(v:unknown)=>typeof v==="string"&&/^20\d\d-(0[1-9]|1[012])$/.test(v)&&v<=currentMonth();
export async function GET(req:NextRequest){
 if(!auth(req))return reply({},401);
 const month=req.nextUrl.searchParams.get("month")||currentMonth();
 if(!goodMonth(month))return reply({},400);
 try{
  const sql=getSql();
  const rows=await sql`select i.id::float8 id, i.source, to_char(i.created_at at time zone 'Asia/Seoul','YYYY-MM-DD') day,
  coalesce(o.stage,case when i.status='done' then '과거 완료' else '접수' end) stage,o.deal::float8 amount,
  coalesce(o.v,0) v,coalesce(o.due,'') due,coalesce(o.proof,'미확인') proof,coalesce(o.reason,'없음') reason,o.expense::float8 cost,
  exists(select 1 from inquiries j where nullif(regexp_replace(j.phone,'[^0-9]','','g'),'')=regexp_replace(i.phone,'[^0-9]','','g')
   and (select l.stage from inquiry_ops_log l where l.ref=j.id order by l.v desc limit 1)='연락 금지') restricted,
  exists(select 1 from inquiry_ops_log h where h.ref=i.id and h.stage in ('상담 예약','제안 전달')) consulted
  from inquiries i left join lateral (select stage,deal,v,due,proof,reason,expense from inquiry_ops_log where ref=i.id order by v desc limit 1) o on true
  where to_char(i.created_at at time zone 'Asia/Seoul','YYYY-MM')=${month}
  order by i.created_at desc` as unknown as Lead71[];
  const [tables]=await sql`select to_regclass('public.harang_attr_quality') q,to_regclass('public.harang_attr_spend') s` as unknown as {q:string|null;s:string|null}[];
  const qs=tables.q?await sql`select inquiry_id::float8 id,quality from harang_attr_quality` as unknown as {id:number;quality:string}[]:[];
  const costs=tables.s?await sql`select bucket,spend::float8 spend from harang_attr_spend where month=${month}` as unknown as Cost71[]:[];
  const byId=new Map(qs.map(x=>[x.id,x.quality]));
  const actuals=await sql`select name,through::text as through,views,clicks,spend::float8 as spend from harang_ad_actuals where month=${month} order by spend desc,name`;
  const captures=await sql`select inquiry_id::int as id,kind,status,stage,coalesce(length(url),0)=0 as missing from capture_jobs where status in ('review','failed','pending') order by inquiry_id desc limit 100`;
  return reply({month,costs,actuals,captures,rows:rows.map(r=>({...r,quality:byId.get(r.id)||"미판정"}))});
 }catch{return reply({},503)}
}
export async function POST(req:NextRequest){
 if(!auth(req))return reply({},401);
 if(req.headers.get("origin")!==req.nextUrl.origin||req.headers.get("content-type")!=="application/json")return reply({},403);
 const x=await req.json().catch(()=>null);
 if(!x||!goodMonth(x.month))return reply({},400);
 try{
  const sql=getSql();
  if(x.op==="quality"&&Number.isSafeInteger(x.id)&&x.id>0&&qualities.includes(x.quality)){
   await sql`create table if not exists harang_attr_quality(inquiry_id bigint primary key references inquiries(id) on delete cascade,quality text not null)`;
   await sql`alter table harang_attr_quality enable row level security`;
   await sql`insert into harang_attr_quality(inquiry_id,quality) values(${x.id},${x.quality}) on conflict(inquiry_id) do update set quality=excluded.quality`;
  }else if(x.op==="cost"&&typeof x.bucket==="string"&&x.bucket.length<=240&&x.bucket.split("|").length===4&&x.bucket.split("|").every((t:string)=>cleanTag(t)===t)&&
    (x.spend===null||(Number.isSafeInteger(x.spend)&&x.spend>=0&&x.spend<=99999999999))){
   await sql`create table if not exists harang_attr_spend(month text,bucket text,spend bigint not null,primary key(month,bucket))`;
   await sql`alter table harang_attr_spend enable row level security`;
   if(x.spend===null)await sql`delete from harang_attr_spend where month=${x.month} and bucket=${x.bucket}`;
   else await sql`insert into harang_attr_spend(month,bucket,spend) values(${x.month},${x.bucket},${x.spend}) on conflict(month,bucket) do update set spend=excluded.spend`;
  }else return reply({},400);
  return reply({ok:true});
 }catch{return reply({},503)}
}
