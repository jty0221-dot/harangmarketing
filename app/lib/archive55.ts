import {getSql} from "./db";
import {target,shoot} from "./screen55";
import {discover} from "./place55";
import type {Baseline} from "./inquiry-baseline";

export async function init(){
 const sql=getSql() as unknown as (strings:TemplateStringsArray,...values:unknown[])=>Promise<Record<string,any>[]>;
 await sql`create table if not exists capture_jobs(
 id bigserial primary key,inquiry_id bigint not null references inquiries(id) on delete cascade,
 kind text not null,url text not null,device text not null,stage text not null,cycle text not null,
 keyword text not null,rank int,status text not null,error text not null default '',photo text,
 captured_at timestamptz,attempt int default 0,due timestamptz default now(),
 unique(inquiry_id,kind,url,device,cycle,keyword))`;
 await sql`create table if not exists capture_plan(inquiry_id bigint primary key references inquiries(id) on delete cascade,
 active boolean default false,next_at timestamptz default now()+interval '30 days')`;
 await sql`create index if not exists capture_due on capture_jobs(status,due)`;
}
export async function queue(id:number,place="",homepage="",keyword="",cycle="initial"){
 await init();
 const sql=getSql() as unknown as (strings:TemplateStringsArray,...values:unknown[])=>Promise<Record<string,any>[]>;
 const [row]=await sql`select snapshot from inquiry_baselines where inquiry_id=${id}`;
 if(!row)return;
 const b=row.snapshot as Baseline;
 const links=b.targets||[];
 const p=target(place||links.find(x=>target(x,true)),true);
 const h=target(homepage||links.find(x=>target(x)),false);
 const key=keyword||b.keyword||b.diagnosis?.keywords?.[0]?.keyword||"";
 const match=await discover(b.business,b.region,key,p).catch(()=>({place:"",homepage:"",rank:null}));
 const stage=cycle==="initial"?"before":"after";
 for(const [kind,url] of [["플레이스",p||target(match.place,true)],["홈페이지",h||target(match.homepage)]]){
  if(!url&&cycle!=="initial")continue;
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
    where id=(select id from capture_jobs where inquiry_id=${id} and status in ('pending','failed') and due<=now() and (attempt<3 or status='pending') order by id limit 1 for update skip locked) returning *`;
  if(!job)break;
  try{
   const photo=await shoot(job.url,job.device==="mobile",job.kind==="플레이스");
   await sql`update capture_jobs set photo=${photo.toString('base64')},captured_at=now(),status='ok',error='' where id=${job.id} and photo is null`;
  }catch{
   await sql`update capture_jobs set status='failed',error='화면 확인 실패 · 주소와 접근 제한 확인',due=now()+interval '15 minutes' where id=${job.id} and photo is null`;
  }
 }
}
export async function start(id:number){
 await queue(id);await drain(id);
}
export async function follow(id:number){
 const sql=getSql() as unknown as (strings:TemplateStringsArray,...values:unknown[])=>Promise<Record<string,any>[]>;
 const rows=await sql`select distinct kind,url,keyword from capture_jobs where inquiry_id=${id} and stage='before' and url<>'' and status='ok' order by kind,url`;
 if(!rows.length)return;
 const cycle=String(Date.now());
 for(const r of rows){
  const other=rows.find(x=>x.kind!==r.kind&&x.keyword===r.keyword);
  await queue(id,r.kind==="플레이스"?r.url:other?.url||"",r.kind==="홈페이지"?r.url:other?.url||"",r.keyword,cycle);
 }
}
export async function sweep(){
 await init();
 const sql=getSql() as unknown as (strings:TemplateStringsArray,...values:unknown[])=>Promise<Record<string,any>[]>;
 const [missing]=await sql`select b.inquiry_id from inquiry_baselines b left join capture_plan p using(inquiry_id) where p.inquiry_id is null and b.snapshot->>'version'='2' order by b.inquiry_id limit 1`;
 if(missing)await queue(Number(missing.inquiry_id));
 const [due]=await sql`select inquiry_id from capture_plan where active and next_at<=now() order by next_at limit 1`;
 if(due){
  await follow(Number(due.inquiry_id));
  await sql`update capture_plan set next_at=now()+interval '30 days' where inquiry_id=${due.inquiry_id}`;
 }
 const [q]=await sql`select inquiry_id from capture_jobs where due<=now() and (status='pending' or (status='failed' and attempt<3)) order by due limit 1`;
 if(q)await drain(Number(q.inquiry_id));
 return !!(q||missing||due);
}
