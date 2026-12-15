import {NextRequest} from "next/server";
import {admin} from "../../../lib/bridge66";
import {ADMIN_COOKIE_NAME,verifySessionToken} from "../../../lib/admin-auth";
import {apk,sha} from "./trial";
import {createHash} from "node:crypto";
const headers={"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"};
const reply=(data:unknown,status=200)=>Response.json(data,{status,headers});
const auth=(r:NextRequest)=>verifySessionToken(r.cookies.get(ADMIN_COOKIE_NAME)?.value);
export async function GET(req:NextRequest){
 if(!auth(req))return reply({},401);
 const file=Buffer.from(apk,"base64");
 if(createHash("sha256").update(file).digest("hex")!==sha)return reply({},503);
 return new Response(new Uint8Array(file),{headers:{...headers,"Content-Type":"application/vnd.android.package-archive","Content-Disposition":'attachment; filename="Harang-Bridge.apk"'}});
}
export async function POST(req:NextRequest){
 if(!auth(req))return reply({},401);
 if(req.headers.get("origin")!==req.nextUrl.origin||req.headers.get("content-type")!=="application/json")return reply({},403);
 const {action}=await req.json().catch(()=>null)||{};
 if(!["read","pair","disconnect","test"].includes(action))return reply({},400);
 try{return reply({...await admin(action),sha})}catch{return reply({},503)}
}
