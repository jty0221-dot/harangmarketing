import type {InquiryInput} from "./inquiries";

const clean=(s:unknown,max=100)=>typeof s==="string"&&!/@|https?:|\d[\d -]{7,}\d/i.test(s)?s.replace(/[\u0000-\u001f]/g," ").trim().slice(0,max):"";
function channel(raw:string){
 try{
  const u=new URL(/^https?:\/\//i.test(raw)?raw:"https://"+raw);
  if(u.username||u.password||u.port||!/^https?:$/.test(u.protocol)||!/^([a-z0-9-]+\.)+[a-z]{2,}$/i.test(u.hostname))return "";
  const host=u.hostname.replace(/^www\./,"");
  const place=/^(?:m\.place|place|map)\.naver\.com$/.test(host)&&u.pathname.match(/\/(?:restaurant|place|hospital|hairshop|accommodation|cafe|beauty|entry\/place)\/(\d{3,20})(?:\/|$)/);
  if(place)return "https://m.place.naver.com/place/"+place[1];
  const slug=/^(?:(?:m\.)?blog\.naver\.com|smartstore\.naver\.com|instagram\.com|naver\.me|place\.map\.kakao\.com|pf\.kakao\.com)$/.test(host)&&u.pathname.match(/^\/[\w.-]{1,64}(?=\/|$)/);
  return "https://"+(slug?host+slug[0]:u.hostname);
 }catch{return "";}
}
function diagnosis(raw?:string){
 if(!raw)return null;
 try{
  const d=JSON.parse(raw) as {date:string;candidate:string;category:string;blog:number;keywords:{keyword:string;pc:number;mobile:number}[]};
  const num=(n:unknown)=>typeof n==="number"&&Number.isSafeInteger(n)&&n>=0?n:null;
  return {date:/^\d{4}-\d{2}-\d{2}$/.test(d.date)?String(d.date):"",candidate:clean(d.candidate),category:clean(d.category),blog:num(d.blog),
   keywords:Array.isArray(d.keywords)?d.keywords.slice(0,8).map((k:{keyword:string;pc:number;mobile:number})=>({keyword:clean(k?.keyword),pc:num(k?.pc),mobile:num(k?.mobile)})):[]};
 }catch{return null;}
}
export function baseline(input:InquiryInput){
 const msg=input.message||"";
 const free=input.source?.startsWith("free-check");
 const business=clean(input.business)||clean(free?input.industry?.split(" · ")[0]:msg.match(/^(?:업체명|매장명|상호|상품명 또는 업체명):[ \t]*(.+)$/m)?.[1]);
 const service=free?"플레이스 무료진단":clean(msg.match(/^관심 서비스:[ \t]*(.+)$/m)?.[1])||clean(input.goals)|| (input.source==="web · persuasion"||input.source?.startsWith("persuasion · ")?"구성 진단":"");
 const channels=[...new Set([input.channel||"",input.homepage||"",...(msg.match(/(?:https?:\/\/|www\.|(?:[\w.-]+\.)?naver\.com\/|naver\.me\/)[^\s<>"']+/gi)||[])].filter(Boolean).map(channel).filter(Boolean))].slice(0,5);
 return {version:2,targets:[input.channel||"",input.homepage||""].filter(Boolean).map(channel).filter(Boolean),keyword:clean(input.keyword,60),business,service,channels,source:clean(input.source?.split(' · ')[0])||'web',region:clean(input.area)||clean(free?input.industry?.split(" · ").find(x=>x.startsWith("지역 "))?.slice(3):msg.match(/^지역:[ \t]*(.+)$/m)?.[1]),industry:free?"":clean(input.industry),
 reportedRank:free?clean(msg.match(/^현재 플레이스 순위: (.+)$/m)?.[1]):"",diagnosis:free?diagnosis(input.diagnosis):null};
}
export const metrics=["검색 순위","리뷰 수","문의 수","예약 수","블로그 글 수","메뉴 수","상세설명 글자 수","찾아오는 길 글자 수"];
export function observation(x:Record<string,unknown>){
 const {metric,stage,amount,observedOn}=x,subject=clean(x.subject),evidence=clean(x.evidence,150);
 if(!subject||!evidence||typeof metric!=="string"||!metrics.includes(metric)||(stage!=="before"&&stage!=="after")||typeof amount!=="number"||!Number.isSafeInteger(amount)||amount<(metric==="검색 순위"?1:0)||amount>2147483647)return null;
 if(typeof observedOn!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(observedOn)||!Number.isFinite(Date.parse(observedOn))||new Date(observedOn).toISOString().slice(0,10)!==observedOn||observedOn>new Date(Date.now()+32400000).toISOString().slice(0,10))return null;
 return {metric,subject,stage,amount,evidence,observedOn};
}
export type Observation=NonNullable<ReturnType<typeof observation>>;
export type Baseline=ReturnType<typeof baseline>;
