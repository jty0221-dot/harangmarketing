import {getSql} from "./db";
export const allowed=()=>process.env.HARANG_SMS_CARRIER_APPROVED==="yes";
let ready=false;
export async function dispatchDb(){
 const sql=getSql();
 if(!ready){
 await sql`create table if not exists receipt_device(singleton boolean primary key default true check(singleton), digest text, active boolean default false, started timestamptz, seen timestamptz)`;
 await sql`insert into receipt_device(singleton) values(true) on conflict do nothing`;
 await sql`create table if not exists receipt_jobs(id bigint primary key references inquiries(id) on delete cascade, state text not null default 'pending', stamp timestamptz default now(), owner_hash text)`;
 ready=true;
 }
 return sql as unknown as (parts:TemplateStringsArray,...values:unknown[])=>Promise<Record<string,unknown>[]>;
}
export async function enqueueReceipt(id:number){
 if(!allowed())return;
 const sql=await dispatchDb();
 await sql`insert into receipt_jobs(id) select i.id from inquiries i,receipt_device d
 where i.id=${id} and d.active and i.created_at>=d.started and regexp_replace(i.phone,'[ -]','','g') ~ '^010[0-9]{8}$'
 on conflict do nothing`;
}
