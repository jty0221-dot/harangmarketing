import {readFile} from "node:fs/promises";


import ip from "ipaddr.js";
import { resolve4 } from "node:dns/promises";
import { request } from "node:https";

export function target(raw:unknown,place=false){
 if(typeof raw!=="string"||!raw.trim()||raw.length>500)return "";
 try{
  const u=new URL(/^https?:\/\//i.test(raw.trim())?raw.trim():"https://"+raw.trim());
  if(/(?:^|[.])(?:local|internal|localhost|lan|home|test|invalid)$/.test(u.hostname)||/^(?!https?:)[a-z][a-z0-9+.-]*:/i.test(raw.trim()))return "";
  if(u.username||u.password||u.port||!/^([a-z0-9-]+\.)+[a-z]{2,}$/i.test(u.hostname))return "";
  if(place){
   if(u.hostname==="naver.me"&&/^\/[\w-]+$/.test(u.pathname))return "https://naver.me"+u.pathname;
   const id=/^(?:(?:m\.)?place|map)\.naver\.com$/.test(u.hostname)&&u.pathname.match(/\/(?:restaurant|place|hospital|hairshop|accommodation|cafe|beauty|entry\/place)\/(\d{3,20})(?:\/|$)/);
   return id?"https://m.place.naver.com/place/"+id[1]+"/home":"";
  }
  if(/(^|\.)(naver\.me|place\.naver\.com|map\.naver\.com)$/.test(u.hostname))return "";
  return "https://"+u.hostname;
 }catch{return "";}
}

// Pin each request to a verified public IPv4 address. The browser has no direct outbound proxy.
async function remote(url:URL,ua:string,referer:string,signal:AbortSignal){
 if(url.protocol!=="https:"||url.port||url.username||url.password||!target(url.origin)&&!/(^|\.)naver\.(com|me)$/.test(url.hostname))throw Error();
 const ips=await resolve4(url.hostname);
 if(!ips.length||ips.some(a=>ip.parse(a).range()!=="unicast"))throw Error();
 return new Promise<{status:number,headers:Record<string,string>,body:Buffer}>((resolve,reject)=>{
  const req=request(url,{agent:false, family:4,lookup:(_h,_o,cb)=>cb(null,ips[0],4),signal,
    headers:{"user-agent":ua,"accept-language":"ko-KR,ko;q=0.9","accept-encoding":"identity",...(referer?{referer}:{})}},r=>{
    const headers:Record<string,string>={};
    for(const key of ["content-type","location","content-encoding","access-control-allow-origin","content-security-policy"]){
     const v=r.headers[key];if(typeof v==="string")headers[key]=v;
    }
    const parts:Buffer[]=[];let size=0;
    r.on("data",(v:Buffer)=>{size+=v.length;if(size>5_000_000)r.destroy(Error());else parts.push(v);});
    r.on("error",reject);
    r.on("end",()=>resolve({status:r.statusCode||500,headers,body:Buffer.concat(parts)}));
   });
  req.on("error",reject);req.end();
 });
}
export async function shoot(url:string,mobile:boolean,isPlace:boolean){
 if(!url||target(url,isPlace)!==url)throw Error("대상 주소 확인 필요");
 const {chromium}=await import("playwright-core");
 const local=process.platform==="win32";
 const server=local?null:(await import("@sparticuz/chromium")).default;
 const browser=await chromium.launch({...(!server?{channel:"chrome"}:{executablePath:await server.executablePath(),args:server.args.filter(x=>!x.includes("single-process")&&!x.includes("disable-web-security"))}),
  proxy:{server:"http://127.0.0.1:1",bypass:"<-loopback>"},env:local?undefined:{PATH:process.env.PATH,HOME:"/tmp",LD_LIBRARY_PATH:process.env.LD_LIBRARY_PATH,TMPDIR:"/tmp",SystemRoot:process.env.SystemRoot,LOCALAPPDATA:process.env.LOCALAPPDATA}});
 const signal=AbortSignal.timeout(32000);
 try{
  const ctx=await browser.newContext({locale:"ko-KR",timezoneId:"Asia/Seoul",serviceWorkers:"block",isMobile:mobile,hasTouch:mobile,
   viewport:mobile?{width:390,height:844}:{width:1440,height:960},...(mobile?{userAgent:"Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Mobile Safari/537.36"}:{})});
  const page=await ctx.newPage();
  const ua=await page.evaluate(()=>navigator.userAgent);
  let count=0,bytes=0,redirect="";
  await ctx.routeWebSocket("**/*",s=>s.close());
  await ctx.route("**/*",async route=>{
   try{
    const req=route.request(),u=new URL(req.url());
    if(signal.aborted||req.method()!=="GET"||++count>230||bytes>35000000||["media","eventsource"].includes(req.resourceType())||/google-analytics|googletagmanager|facebook\.net|doubleclick|wcs\.naver|\/api\/contact/.test(u.href))throw Error();
    if(isPlace&&req.isNavigationRequest()&&!/(^|\.)naver\.(com|me)$/.test(u.hostname))throw Error();
    const result=await remote(u,ua,req.headers().referer||"",signal);
    bytes+=result.body.length;
    if(result.status>=300&&result.status<400&&result.headers.location&&req.isNavigationRequest()&&req.frame()===page.mainFrame()){
     redirect=new URL(result.headers.location,u).href;
     await route.fulfill({status:200,contentType:"text/html",body:"<html></html>"});
     return;
    }
    await route.fulfill(result);
   }catch{await route.abort().catch(()=>{});}
  });
  for(let hop=0;hop<6;hop++){
   redirect="";
   const r=await page.goto(url,{waitUntil:"domcontentloaded",timeout:20000});
   if(!r?.ok())throw Error();
   if(!redirect)break;
   if(hop===5||!redirect.startsWith("https://"))throw Error();
   url=redirect;
  }
  if(!local){
   const font=await readFile(process.cwd()+"/public/fonts/pretendard-static-v1.3.9/Pretendard-Regular.woff2");
   await page.evaluate(async data=>{
    const face=new FontFace("HarangFallback",Uint8Array.from(atob(data),c=>c.charCodeAt(0)));
    document.fonts.add(await face.load());

    for(const el of Array.from(document.querySelectorAll<HTMLElement>("body *")).slice(0,6000)){
     if(!Array.from(el.childNodes).some(n=>n.nodeType===3&&/[가-힣]/.test(n.textContent||"")))continue;

     el.style.fontFamily=getComputedStyle(el).fontFamily+", HarangFallback";
    }
   },font.toString("base64"));
  }
  await page.waitForTimeout(1500);
  for(let i=0;i<66;i++){
   const end=await page.evaluate(()=>{window.scrollBy(0,innerHeight*.88);return scrollY+innerHeight>=document.documentElement.scrollHeight-4;});
   await page.waitForTimeout(95);if(end)break;
  }
  await page.evaluate(()=>window.scrollTo(0,0));await page.waitForTimeout(650);
  const text=await page.locator("body").innerText({timeout:2500});
  if(text.trim().length<12||/비정상적인 접근|자동입력 방지|서비스 이용이 제한|보안 확인|접근이 제한|요청하신 페이지를 찾을|captcha|access denied|just a moment/i.test(text.slice(0,800))||isPlace&&!/\.place\.naver\.com\/\w+\/\d+/.test(page.url()))throw Error();
  const height=await page.evaluate(()=>document.documentElement.scrollHeight);
  if(height>55000)throw Error();
  const img=height>15000?Buffer.from((await (await ctx.newCDPSession(page)).send("Page.captureScreenshot",{format:"jpeg",quality:82,captureBeyondViewport:true,clip:{x:0,y:0,width:mobile?390:1440,height,scale:15000/height}})).data,"base64"):await page.screenshot({fullPage:true,type:"jpeg",quality:85,animations:"disabled",timeout:9000});
  if(img.length<8000||img.length>2950000)throw Error();
  return img;
 }finally{await browser.close();}
}
