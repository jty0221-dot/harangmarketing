import {after,NextRequest,NextResponse} from "next/server";
import {cookies} from "next/headers";
import {ADMIN_COOKIE_NAME,verifySessionToken} from "../../../lib/admin-auth";
import {getSql} from "../../../lib/db";
import {saveInquiry} from "../../../lib/inquiries";
import {queue,drain,follow,init,syncPlans,sweep} from "../../../lib/archive55";
import {target} from "../../../lib/screen55";
export const maxDuration=300;
async function auth(){return verifySessionToken((await cookies()).get(ADMIN_COOKIE_NAME)?.value);}
const json=(value:unknown,status=200)=>NextResponse.json(value,{status,headers:{"Cache-Control":"private, no-store"}});
const fail=(error:string,status=400)=>json({ok:false,error},status);
const valid=(i:number)=>Number.isSafeInteger(i)&&i>0;
export async function GET(req:NextRequest){
 if(!await auth())return fail("인증 필요",401);
 await init();const sql=getSql() as unknown as (strings:TemplateStringsArray,...values:unknown[])=>Promise<Record<string,any>[]>,params=req.nextUrl.searchParams;
 if(params.has("image")){
  const n=Number(params.get("image"));if(!valid(n))return fail("번호 확인");
  const [r]=await sql`select photo from capture_jobs where id=${n} and status='ok'`;
  if(!r?.photo)return fail("이미지 없음",404);
  return new NextResponse(new Uint8Array(Buffer.from(r.photo,"base64")),{headers:{"Content-Type":"image/jpeg","Cache-Control":"private,no-store","X-Content-Type-Options":"nosniff","Cross-Origin-Resource-Policy":"same-origin"}});
 }
 if(!params.has("id")){
  const alerts=await sql`select distinct inquiry_id from capture_jobs where status in ('failed','review') or (status='pending' and due<now()-interval '10 minutes')`;
  return json({alerts:alerts.map(r=>Number(r.inquiry_id))});
 }
 const id=Number(params.get("id"));if(!valid(id))return fail("번호 확인");

 const items=await sql`select id::int,kind,url,device,status,error,captured_at,stage,rank,keyword from capture_jobs where inquiry_id=${id} order by id desc`;
 const [plan]=await sql`select active from capture_plan where inquiry_id=${id}`;
 return json({items,active:!!plan?.active,candidate:items.some(a=>a.status==="ok"&&a.stage==="after"&&items.some(b=>b.status==="ok"&&b.stage==="before"&&b.url===a.url&&b.device===a.device&&b.keyword===a.keyword&&b.captured_at<a.captured_at))});
}
export async function POST(req:NextRequest){
 if(!await auth()||req.headers.get("origin")!==req.nextUrl.origin||!req.headers.get("content-type")?.includes("application/json"))return fail("인증 필요",401);
 const data=await req.json().catch(()=>null);if(!data)return fail("입력 확인");
 const str=(s:unknown,n=60)=>typeof s==="string"?s.trim().slice(0,n):"";
 const {op}=data,place=target(data.place,true),homepage=target(data.homepage),keyword=str(data.keyword);
 if((data.place&&!place)||(data.homepage&&!homepage)||(["targets","register"].includes(op)&&!place&&!homepage))return fail("공개 플레이스 또는 홈페이지 주소를 확인해 주세요.");
 if(op==="recover"){
  after(async()=>{await sweep()});
  return json({ok:true});
 }
 let id=Number(data.id);
 if(op==="register"){
  const business=str(data.business),phone=str(data.phone,40);
  if(!business||!/^[-0-9 +()]{8,40}$/.test(phone)||!["phone","kakao"].includes(data.source))return fail("업체와 연락처 확인");
  id=await saveInquiry({name:business,business,phone,source:data.source,channel:place,homepage,keyword});
 }else if(!valid(id))return fail("문의 선택");
 await init();
 const sql=getSql() as unknown as (strings:TemplateStringsArray,...values:unknown[])=>Promise<Record<string,any>[]>;
 if(op==="register"||op==="targets"){
  await queue(id,place,homepage,keyword);
 }else if(op==="retry"){
  await sql`update capture_jobs set status='pending',attempt=0,due=now() where inquiry_id=${id} and status='failed'`;
 }else if(op==="toggle"&&typeof data.active==="boolean"){
  const changed=await sql`update capture_plan set active=${data.active},paused=${!data.active},next_at=now()+interval '30 days' where inquiry_id=${id} returning inquiry_id`;
  if(!changed.length)return fail("주소를 먼저 등록하세요.");
  await syncPlans(id);
  return json({ok:true,id});
 }else if(op==="after"){
  const result=await follow(id);
  if(!result?.targets)return fail("작업 전 캡처가 확보된 대상이 없습니다. 주소와 수집 상태를 확인하세요.");
  if(!result.added)return fail("오늘 이미 요청했거나 처리 중입니다. 실패한 경우 수집 재시도를 선택하세요.");
 }
 else return fail("요청 확인");
 after(()=>drain(id));
 return json({ok:true,id});
}
