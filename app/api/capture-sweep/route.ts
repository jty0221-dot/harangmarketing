import {sweep} from "../../lib/archive55";
export const maxDuration=300;
export async function GET(req:Request){
 if(!process.env.CRON_SECRET||req.headers.get("authorization")!=="Bearer "+process.env.CRON_SECRET)return new Response(null,{status:401});
 const end=Date.now()+100000;
 for(let i=0;i<15&&Date.now()<end;i++){if(!await sweep())break;}
 return Response.json({ok:true},{headers:{"Cache-Control":"no-store"}});
}
