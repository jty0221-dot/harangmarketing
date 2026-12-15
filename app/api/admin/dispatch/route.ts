import {NextRequest,NextResponse} from "next/server";
import {randomBytes,createHash} from "node:crypto";
import {allowed,dispatchDb} from "../../../lib/dispatch64";
import {ADMIN_COOKIE_NAME,verifySessionToken} from "../../../lib/admin-auth";
const reply=(x:unknown,status=200)=>NextResponse.json(x,{status,headers:{"Cache-Control":"private, no-store"}});
export async function POST(req:NextRequest){
 if(!verifySessionToken(req.cookies.get(ADMIN_COOKIE_NAME)?.value))return reply({},401);
 if(req.headers.get("origin")!==req.nextUrl.origin||req.headers.get("content-type")!=="application/json")return reply({},403);
 const {action,id}=await req.json().catch(()=>null)||{};
 if(!allowed())return reply({allowed:false,active:false});
 try{
 const sql=await dispatchDb();
 let code="";
 if(action==="pair"){
 code=randomBytes(32).toString("hex");
 await sql`update receipt_device set active=false,seen=null,digest=${createHash("sha256").update(code).digest("hex")}`;
 }else if(action==="start"){
 await sql`update receipt_device set active=true,started=now() where not active and seen>now()-interval '3 minutes'`;
 }else if(action==="stop"){
 await sql`update receipt_device set active=false`;
 }else if(action==="cancel"&&Number.isSafeInteger(id)){
 await sql`update receipt_jobs set state='cancelled',stamp=now() where id=${id} and state in ('pending','claimed')`;
 }else if(action!=="read")return reply({},400);
 const [device]=await sql`select active,coalesce(seen>now()-interval '3 minutes',false) online from receipt_device`;
 const jobs=await sql`select j.id::float8 id,case when state in ('pending','claimed') and (not d.active or i.created_at<d.started or i.created_at<now()-interval '45 minutes' or i.status<>'new' or exists(select 1 from inquiry_ops_log where ref=i.id)) then 'excluded' when state in ('sending','claimed') and j.stamp<now()-interval '60 seconds' then 'unknown' else j.state end state from receipt_jobs j join inquiries i on i.id=j.id cross join receipt_device d order by j.id desc limit 30`;
 return reply({allowed:true,...device,jobs,code});
 }catch{return reply({},503)}
}
