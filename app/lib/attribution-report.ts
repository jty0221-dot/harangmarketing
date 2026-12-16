export type Lead71={id:number;day:string;source:string|null;stage:string;amount:number|null;consulted:boolean;quality?:string;v:number;due:string;cost:number|null;reason:string;proof:string;restricted:boolean};
export type Cost71={bucket:string;spend:number};
export const qualities=["미판정","유효","제외"];
export const currentMonth=()=>new Date(Date.now()+9*3600000).toISOString().slice(0,7);
export function cleanTag(v:string|undefined){
 return (v||"").trim().replace(/[^가-힣a-zA-Z0-9._ -]/g,"").replace(/\s+/g," ").replace(/01[016789][- ]?\d{3,4}[- ]?\d{4}/g,"").trim();
}
// Unexpanded ad macros are not creative identifiers. Older clients stripped the braces.
export function creativeCode(raw?:string){
 const id=(raw||"").trim();
 return id.length<=80 && id===cleanTag(id) && !/^(ad_id|adid|creative_id|utm_content|undefined|null)$/i.test(id)?id:"";
}
export function splitTag(raw:string|null){
 const s=(raw||"").replace(/^(web|free-check|persuasion) · /,"");
 if(s.startsWith("ad|")&&s.split("|").length===5){
  const [,src,medium,campaign,creative]=s.split("|").map(cleanTag);
  return [src||"미귀속",medium,campaign,creativeCode(creative)];
 }
 if(s==="chatgpt ads")return ["chatgpt","클릭","",""];
 if(/^clid (gclid|fbclid|n_media)$/.test(s))return [s.slice(5),"매체만 확인","",""];
 if(s==="chatgpt.com"||s==="chat.openai.com"||s==="ref chatgpt.com"||s==="ref chat.openai.com")return ["ChatGPT 추천","광고 미확인","",""];
 if(s.includes(" / ")){
  const [src,medium,campaign,creative]=s.split(" / ");
  return [cleanTag(src).toLowerCase()||"미귀속",cleanTag(medium).toLowerCase(),cleanTag(campaign),creativeCode(creative)];
 }
 return ["미귀속","","",""];
}
export function group71(rows:Lead71[],costs:Cost71[]){
 const map=new Map<string,{tags:string[];rows:Lead71[];spend:number|null}>();
 for(const row of rows){
  const tags=splitTag(row.source),bucket=tags.join("|");
  if(!map.has(bucket))map.set(bucket,{tags,rows:[],spend:null});
  map.get(bucket)!.rows.push(row);
 }
 for(const {bucket,spend} of costs){
  if(!map.has(bucket))map.set(bucket,{tags:bucket.split("|"),rows:[],spend:null});
  map.get(bucket)!.spend=spend;
 }
 return Array.from(map,([bucket,{tags,rows,spend}])=>{
  const valid=rows.filter(r=>r.quality==="유효"||r.stage==="계약");
  const signed=rows.filter(r=>r.stage==="계약");
  const deals=signed.filter(r=>r.amount!=null);
  return {bucket,tags,rows,spend,valid:valid.length,consults:rows.filter(r=>r.consulted).length,
   signed:signed.length,missing:signed.length-deals.length,revenue:deals.reduce((n,r)=>n+r.amount!,0),
   cpa:spend!=null&&signed.length?Math.round(spend/signed.length):null};
 }).sort((a,b)=>b.signed-a.signed||b.rows.length-a.rows.length);
}

export function followup(row:Lead71,now:string){
 if(row.restricted||["과거 완료","종료","연락 금지"].includes(row.stage))return "";
 if(row.stage==="계약"&&row.amount==null)return "계약액 미입력";
 if(row.quality==="제외"&&row.stage!=="계약")return "";
 if(!row.due)return "일정 미정";
 if(row.due<=now)return "기한 경과";
 if(row.due.slice(0,10)===now.slice(0,10))return "오늘 예정";
 return "";
}
