import {NextRequest} from "next/server";
import {getSql} from "../../../lib/db";
import {ADMIN_COOKIE_NAME,verifySessionToken} from "../../../lib/admin-auth";

const reply=(data:unknown,status=200)=>Response.json(data,{status,headers:{"Cache-Control":"private, no-store","Vary":"Cookie"}});
export async function GET(req:NextRequest){
 if(!verifySessionToken(req.cookies.get(ADMIN_COOKIE_NAME)?.value))return reply({},401);
 try{
  const [sheet]=await getSql()`select measured::text as day,items from harang_adrank_sheet order by measured desc limit 1` as unknown as {day:string;items:unknown[]}[];
  if(!sheet)return reply({},404);
  return reply(sheet);
 }catch{return reply({},503)}
}
