import {group71,splitTag,type Lead71} from "../../lib/attribution-report";

export const creatives=[
 {name:"병의원 · 시안 비교",campaign:"clinic_homepage",code:"",id:"ad_8703e1e67f048192b0f741a3ed5e5912"},
 {name:"병의원 · 모바일 개편",campaign:"clinic_homepage",code:"",id:"ad_d31e78da337081a28a198bbbd269257a"},
 {name:"병의원 · 개원 준비",campaign:"clinic_homepage",code:"",id:"ad_7cc4bddd9ad88198b073ef6e6540367a"},
 {name:"촬영 · 메뉴 교체",campaign:"harang-photo",code:"photo_menu_261216",id:"ad_3b465797ab8881938256ece02ed09096"},
 {name:"학원 · 체험 수업",campaign:"harang-homepage",code:"academy_trial_261216",id:"ad_ff231c89973c81919364a4145314bf1b"},
 {name:"식당 · 방문 정보",campaign:"harang-place",code:"place_parking_261216",id:"ad_e0839f049058819cab9d9395f400ad87"},
 {name:"병의원 · 개원구성",campaign:"clinic_homepage",code:"clinic_open_261216",id:""},
 {name:"병의원 · 통합마케팅",campaign:"clinic_homepage",code:"clinic_total_261216",id:""},
 {name:"피부과 · 브랜드",campaign:"clinic_homepage",code:"derma_brand_261216",id:""},
 {name:"피부과 · 모바일개편",campaign:"clinic_homepage",code:"derma_renew_261216",id:""},
 {name:"성형외과 · 디자인",campaign:"clinic_homepage",code:"plastic_design_261216",id:""},
 {name:"성형외과 · 의료진소개",campaign:"clinic_homepage",code:"plastic_staff_261216",id:""},
 {name:"치과 · 신규개원",campaign:"clinic_homepage",code:"dental_open_261216",id:""},
 {name:"치과 · 지역검색",campaign:"clinic_homepage",code:"dental_local_261216",id:""},
];

export function matchCreative(tags:string[]){
 const [source,medium,campaign,code]=tags;
 if(!["chatgpt","openai"].includes(source.toLowerCase())||!["paid","cpc"].includes(medium.toLowerCase()))return;
 return creatives.find(c=>(c.id && c.id===code) || (c.campaign===campaign&&c.code===code&&code));
}

// Report across tag aliases without changing original sources or merging cost buckets.
export function creativeSummary(rows:Lead71[]){
 const buckets=new Map<string,Lead71[]>();
 for(const row of rows){
  const creative=matchCreative(splitTag(row.source));
  if(!creative)continue;
  const key=creative.id||creative.code;
  if(!buckets.has(key))buckets.set(key,[]);
  buckets.get(key)!.push({...row,source:"ad|chatgpt|paid||"+key});
 }
 return creatives.map(creative=>({creative,result:group71(buckets.get(creative.id||creative.code)||[],[])[0]}));
}
