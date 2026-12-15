import {sweep} from "../../lib/archive55";
export const maxDuration=300;
export async function GET(req:Request){
 if(!process.env.CRON_SECRET||req.headers.get("authorization")!=="Bearer "+process.env.CRON_SECRET)return new Response(null,{status:401});
 const end=Date.now()+100000;
 let processed=0;
 while(processed<15&&Date.now()<end){if(!await sweep())break;processed++;}
 return Response.json({ok:true,processed},{headers:{"Cache-Control":"no-store"}});
}
