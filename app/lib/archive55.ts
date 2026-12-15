import {getSql} from "./db";
import {target,shoot} from "./screen55";
import {discover} from "./place55";
import type {Baseline} from "./inquiry-baseline";

let initialized=false;
export async function init(){
 if(initialized)return;
 const sql=getSql() as unknown as (strings:TemplateStringsArray,...values:unknown[])=>Promise<Record<string,any>[]>;
 await sql`create table if not exists capture_jobs(
 id bigserial primary key,inquiry_id bigint not null references inquiries(id) on delete cascade,
 kind text not null,url text not null,device text not null,stage text not null,cycle text not null,
 keyword text not null,rank int,status text not null,error text not null default '',photo text,
 captured_at timestamptz,attempt int default 0,due timestamptz default now(),
 unique(inquiry_id,kind,url,device,cycle,keyword))`;
 await sql`create table if not exists capture_plan(inquiry_id bigint primary key references inquiries(id) on delete cascade,
 active boolean default false,next_at timestamptz default now()+interval '30 days')`;
 await sql`alter table capture_plan add column if not exists paused boolean not null default false`;
 await sql`create index if not exists capture_due on capture_jobs(status,due)`;
 await sql`create unique index if not exists capture_after_day on capture_jobs(inquiry_id,kind,url,device,keyword,(split_part(cycle,':',2))) where cycle like 'auto:%' or cycle like 'manual:%'`;
 initialized=true;
}
export async function queue(id:number,place="",homepage="",keyword=""){
 const cycle="initial";
 await init();
 const sql=getSql() as unknown as (strings:TemplateStringsArray,...values:unknown[])=>Promise<Record<string,any>[]>;
 const [row]=await sql`select snapshot from inquiry_baselines where inquiry_id=${id}`;
 if(!row)return;
 const b=row.snapshot as Baseline;
 const links=b.targets?.length?b.targets:(b.channels||[]).filter(x=>target(x,true));
 const p=target(place||links.find(x=>target(x,true)),true);
 const h=target(homepage||links.find(x=>target(x)),false);
 const key=keyword||b.keyword||b.diagnosis?.keywords?.[0]?.keyword||"";
 const match=await discover(b.business,b.region,key,p).catch(()=>({place:"",homepage:"",rank:null}));
 const stage="before";
 for(const [kind,url] of [["플레이스",p||target(match.place,true)],["홈페이지",h||target(match.homepage)]]){

  if(!url&&(await sql`select 1 from capture_jobs where inquiry_id=${id} and kind=${kind} and url<>'' limit 1`).length)continue;
  for(const device of url?["desktop","mobile"]:["desktop"]){
   await sql`insert into capture_jobs(inquiry_id,kind,url,device,stage,cycle,keyword,rank,status,error)
     values(${id},${kind},${url},${device},${stage},${cycle},${key},${match.rank},${url?"pending":"review"},${url?"":"업체 주소 확인 필요"})
     on conflict do nothing`;
  }
  if(url)await sql`delete from capture_jobs where inquiry_id=${id} and kind=${kind} and url='' and status='review'`;
 }
 await sql`insert into capture_plan(inquiry_id) values(${id}) on conflict do nothing`;
}
export async function drain(id:number){
 const sql=getSql() as unknown as (strings:TemplateStringsArray,...values:unknown[])=>Promise<Record<string,any>[]>;
 for(let i=0;i<4;i++){
  const [job]=await sql`update capture_jobs set attempt=attempt+1,due=now()+interval '6 minutes',status='pending'
    where id=(select id from capture_jobs where inquiry_id=${id} and status in ('pending','failed') and due<=now() and attempt<3 and (cycle not like 'auto:%' or exists(select 1 from capture_plan p where p.inquiry_id=capture_jobs.inquiry_id and p.active)) order by id limit 1 for update skip locked) returning *`;
  if(!job)break;
  try{
   const photo=await shoot(job.url,job.device==="mobile",job.kind==="플레이스");
   await sql`update capture_jobs set photo=${photo.toString('base64')},captured_at=now(),status='ok',error='' where id=${job.id} and photo is null and attempt=${job.attempt} and status='pending'`;
  }catch{
   await sql`update capture_jobs set status='failed',error='화면 확인 실패 · 주소와 접근 제한 확인',due=now()+interval '15 minutes' where id=${job.id} and photo is null and attempt=${job.attempt} and status='pending'`;
  }
 }
}
export async function start(id:number){
 await queue(id);await drain(id);
}
// Preserve an explicit pause. A contract edit must not push the next collection back.
export async function syncPlans(id:number|null=null){
 await init();
 const sql=getSql() as unknown as (strings:TemplateStringsArray,...values:unknown[])=>Promise<Record<string,any>[]>;
 const [schema]=await sql`select to_regclass('inquiry_ops_log') is not null as ready`;
 if(!schema?.ready)return;
 await sql`with latest as (
   select distinct on(ref) ref,stage,at_time from inquiry_ops_log
   where ref>0 and (${id}::bigint is null or ref=${id}) order by ref,v desc
 )
 update capture_plan p set active=(o.stage='계약' and not p.paused),
 next_at=case when not p.active and o.stage='계약' and not p.paused then o.at_time+interval '30 days' else p.next_at end
 from latest o where o.ref=p.inquiry_id and p.active is distinct from (o.stage='계약' and not p.paused)`;
 // Scheduled retries must stop if a contract is closed or collection was paused.
 await sql`update capture_jobs j set status='review',error='자동 수집 중지 · 계약 상태 확인'
 from capture_plan p where (${id}::bigint is null or j.inquiry_id=${id}) and j.inquiry_id=p.inquiry_id and not p.active and j.cycle like 'auto:%'
 and j.status in ('pending','failed') and j.photo is null and j.due<=now()`;
}
export async function follow(id:number,scheduled=false){
 const sql=getSql() as unknown as (strings:TemplateStringsArray,...values:unknown[])=>Promise<Record<string,any>[]>;
 // Copy only verified baseline targets. No discovery or additional device for the after phase.
 const [result]=await sql`with base as (
   select distinct b.inquiry_id,b.kind,b.url,b.device,b.keyword from capture_jobs b
   join capture_plan p on p.inquiry_id=b.inquiry_id
   where b.inquiry_id=${id} and b.stage='before' and b.url<>'' and b.status='ok'
     and b.photo is not null and b.captured_at<now() and (not ${scheduled}::boolean or (p.active and p.next_at<=now()))
 ), added as (
   insert into capture_jobs(inquiry_id,kind,url,device,stage,cycle,keyword,status)
   select inquiry_id,kind,url,device,'after',${scheduled?'auto:':'manual:'}::text||(now() at time zone 'Asia/Seoul')::date::text,keyword,'pending'
   from base b where not exists (
     select 1 from capture_jobs j where (j.inquiry_id,j.kind,j.url,j.device,j.keyword)=(b.inquiry_id,b.kind,b.url,b.device,b.keyword)
     and j.stage='after' and (j.status='pending' or j.cycle in ('auto:'||(now() at time zone 'Asia/Seoul')::date::text,'manual:'||(now() at time zone 'Asia/Seoul')::date::text))
   ) on conflict do nothing returning id
 ) select (select count(*) from base)::int as targets,(select count(*) from added)::int as added`;
 return result;
}
export async function sweep(){
 await init();
 const sql=getSql() as unknown as (strings:TemplateStringsArray,...values:unknown[])=>Promise<Record<string,any>[]>;
 const [missing]=await sql`select b.inquiry_id from inquiry_baselines b left join capture_plan p using(inquiry_id) where p.inquiry_id is null and b.snapshot->>'version'='2' order by b.inquiry_id limit 1`;
 if(missing)await queue(Number(missing.inquiry_id));
 await syncPlans();
 await sql`update capture_jobs set status='failed',error='수집 제한 시간 초과 · 수동 재시도 필요' where status='pending' and attempt>=3 and due<=now() and photo is null`;
 const [due]=await sql`select inquiry_id from capture_plan where active and next_at<=now() order by next_at limit 1`;
 if(due){
  const r=await follow(Number(due.inquiry_id),true);
  await sql`update capture_plan set next_at=now()+case when ${!!r?.targets}::boolean then interval '30 days' else interval '1 day' end where inquiry_id=${due.inquiry_id} and active and next_at<=now()`;
 }
 const [q]=await sql`select inquiry_id from capture_jobs where due<=now() and status in ('pending','failed') and attempt<3 order by due limit 1`;
 if(q)await drain(Number(q.inquiry_id));
 return !!(q||missing||due);
}
