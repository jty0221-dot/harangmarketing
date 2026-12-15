import { NextRequest } from "next/server";
import { ADMIN_COOKIE_NAME, verifySessionToken } from "../../../lib/admin-auth";
import { getSql } from "../../../lib/db";

const reply=(data:unknown,status=200)=>Response.json(data,{status,headers:{"Cache-Control":"private, no-store","Vary":"Cookie"}});

export async function GET(req: NextRequest) {
  if (!verifySessionToken(req.cookies.get(ADMIN_COOKIE_NAME)?.value)) return reply({},401);
  const [id,before,after]=["id","before","after"].map(k=>Number(req.nextUrl.searchParams.get(k)));
  if (![id,before,after].every(x=>Number.isSafeInteger(x)&&x>0)||before===after) return reply({},400);
  try {
    // Never trust caller-supplied place IDs, dates, keywords or search API positions.
    const rows=await getSql()`
      with pair as (
        select substring(b.url from '^https://m[.]place[.]naver[.]com/place/([0-9]+)(/home)?$') as place,
          b.keyword, (b.captured_at at time zone 'Asia/Seoul')::date as start_day,
          (a.captured_at at time zone 'Asia/Seoul')::date as end_day
        from capture_jobs b join capture_jobs a on
          (b.inquiry_id,b.kind,b.device,b.url,b.keyword)=(a.inquiry_id,a.kind,a.device,a.url,a.keyword)
        where b.id=${before} and a.id=${after} and b.inquiry_id=${id}
          and b.stage='before' and a.stage='after' and b.status='ok' and a.status='ok'
          and b.captured_at<a.captured_at and b.keyword<>'' and b.kind in ('플레이스','place')
      )
      select d.day::text as day, hit.rank
      from pair p cross join lateral (values(p.start_day),(p.end_day)) as d(day)
      left join lateral (
        select ((r.item->3)->>(29-(s.measured-d.day)))::integer as rank
        from harang_adrank_sheet s cross join lateral jsonb_array_elements(s.items) as r(item)
        where s.measured between d.day and d.day+29 and r.item->>0=p.place and r.item->>2=p.keyword
        order by s.measured desc limit 1
      ) hit on true
      where p.place is not null and p.end_day>p.start_day order by d.day
    ` as unknown as {day:string;rank:number|null}[];
    return rows.length===2?reply(rows):reply({},404);
  }catch{return reply({},503)}
}
