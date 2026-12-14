import { parseInquiryPage } from "./inquiry-research";
import { getSql } from "./db";
import { baseline } from "./inquiry-baseline";
import type { InquiryInput } from "./inquiries";

type Candidate = {title:string; category:string; roadAddress:string};
export type PublicLookup = {status:string; checkedAt:string; query:string; candidates:Candidate[]; blogTotal?:number};
const label=(s:unknown)=>typeof s==="string"?s.replace(/<[^>]*>/g,"").replace(/&amp;/g,"&").trim().slice(0,120):"";
const allowed=(v:string)=>/^[가-힣a-zA-Z0-9 &()·.'-]{1,70}$/.test(v)&&!/(?:\d[ .-]*){7}|https?|www\.|\.(?:com|kr|net)|연락처|전화번호/i.test(v);

// No phone, contact name, free text, submitted URL or client credentials in the search terms.
export async function publicLookup(input:InquiryInput,request=fetch):Promise<PublicLookup>{
 const b=baseline(input);
 const row:PublicLookup={status:"상호 확인 필요",checkedAt:new Date().toISOString(),query:"",candidates:[]};
 if(!input.business || /^(?:상호|업체명|개업|오픈)?\s*(?:미정|준비\s*중|없음)$/.test(b.business) || !allowed(b.business)||!/[가-힣A-Za-z]/.test(b.business))return row;
 row.query=[input.source?.startsWith("free-check") && allowed(b.region)?b.region:"",b.business].filter(Boolean).join(" ");
 const id=process.env.NAVER_API_HUB_CLIENT_ID, secret=process.env.NAVER_API_HUB_CLIENT_SECRET;
 if(!id||!secret)return {...row,status:"검색 연결 확인 필요"};
 async function read(kind:"local"|"blog"){
  const q=new URLSearchParams({query:row.query,display:kind==="local"?"5":"1",start:"1",sort:kind==="local"?"random":"sim"});
  if(kind==="blog")q.set("format","json");
  const res=await request("https://naverapihub.apigw.ntruss.com/search/v1/"+kind+"?"+q,{
    headers:{"X-NCP-APIGW-API-KEY-ID":id!,"X-NCP-APIGW-API-KEY":secret!},
    redirect:"error",signal:AbortSignal.timeout(4500),cache:"no-store"});
  if(!res.ok)return null;
  return res.json();
 }
 const [local,blog]=await Promise.all([read("local").catch(()=>null),read("blog").catch(()=>null)]);
 row.checkedAt=new Date().toISOString();
 if(Array.isArray(local?.items)){
  row.candidates=local.items.slice(0,5).map((x:Record<string,unknown>)=>({title:label(x?.title),category:label(x?.category),roadAddress:label(x?.roadAddress)})).filter((x:Candidate)=>x.title);
  row.status=row.candidates.length?"검색 후보 대조 필요":"업체 후보 없음";
 }else row.status="지역 검색 미확인";
 if(Number.isSafeInteger(blog?.total)&&blog.total>=0)row.blogTotal=blog.total;
 else row.status+=" · 블로그 검색 미확인";
 return row;
}
export async function capturePublicBaseline(inquiryId:number,input:InquiryInput){
 const [lookup,pages]=await Promise.all([publicLookup(input),channelNotes(input)]);
 const result={...lookup,pages};
 await getSql()`update inquiry_baselines set snapshot=jsonb_set(snapshot,'{lookup}',${JSON.stringify(result)}::jsonb,true)
   where inquiry_id=${inquiryId} and not (snapshot ? 'lookup')`;
}


// Only canonical business paths on fixed providers. Never follow submitted redirects.
export async function channelNotes(input:InquiryInput, request=fetch){
 const urls=baseline(input).channels.filter(url=>/^https:\/\/(?:m\.place\.naver\.com\/place\/\d{3,20}|(?:blog\.naver\.com|smartstore\.naver\.com)\/[a-z0-9_-]{2,60})$/i.test(url)).slice(0,2);
 return Promise.all(urls.map(async url=>{
  try{
   const r=await request(url,{redirect:"error",cache:"no-store",signal:AbortSignal.timeout(4500)});
   if(!r.ok||!r.body||!r.headers.get("content-type")?.includes("text/html"))throw Error();
   const reader=r.body.getReader(),dec=new TextDecoder();let n=0,html="";
   for(;;){
    const {done,value}=await reader.read();if(done)break;
    n+=value.length;
    if(n>700000){await reader.cancel();throw Error();}
    html+=dec.decode(value,{stream:true});
   }
   const e=parseInquiryPage(url,html+dec.decode(),r.status);
   const redact=(x?:string)=>x?.replace(/(?:\d[ .-]*){8,}|[\w.+-]+@[\w.-]+/g,"[비공개]");
   if(e.state==="read"&&(e.title||e.description))return {url,checkedAt:e.checkedAt,title:redact(e.title),description:redact(e.description),status:"공개 문구 확인"};
  }catch{/* Failed retrieval is not a zero result. */}
  return {url,checkedAt:new Date().toISOString(),status:"공개 문구 미확인"};
 }));
}
