import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifySessionToken, ADMIN_COOKIE_NAME } from "../../../lib/admin-auth";
import { observation } from "../../../lib/inquiry-baseline";
import { getBaseline, addObservation, listInquiries, updateInquiryMemo, updateInquiryStatus } from "../../../lib/inquiries";
import { INQUIRY_MEMO_MAX, isInquiryStatus, normalizeInquiryMemo } from "../../../lib/inquiry-status";

/**
 * 홈페이지 문의 관리 API (관리자 전용)
 *
 * GET  : 문의 목록 (최신순 · 이름·연락처·메모 포함)
 * POST : { op: "status", id, status } · 상태만 바꾼다
 *        { op: "memo", id, memo }     · 메모만 바꾼다 (최대 2000자 · 빈 값이면 지운다)
 *
 * /admin/inquiries 화면만 부른다. 인증은 관리자 세션 쿠키 한 갈래다.
 * 문의 내용은 개인정보라 삭제·내보내기 기능은 두지 않는다 (필요하면 DB 에서 직접).
 */

async function isAuthed() {
  const store = await cookies();
  return verifySessionToken(store.get(ADMIN_COOKIE_NAME)?.value);
}

function unauthorized() {
  return NextResponse.json({ ok: false, error: "인증이 필요합니다" }, { status: 401 });
}

export async function GET(req: NextRequest) {
  if (!(await isAuthed())) return unauthorized();
  try {
    if(req.nextUrl.searchParams.has("baseline")){
      const id=Number(req.nextUrl.searchParams.get("baseline"));
      if(!Number.isSafeInteger(id)||id<1)return NextResponse.json({ok:false},{status:400});
      const data=await getBaseline(id);
      return NextResponse.json({ok:!!data,data},{status:data?200:404,headers:{"Cache-Control":"private, no-store"}});
    }
    const raw=req.nextUrl.searchParams.get("exact");
    const exact=raw===null?null:Number(raw);
    if(exact!==null&&(!Number.isSafeInteger(exact)||exact<=0))return NextResponse.json({ok:false},{status:400});
    const inquiries = await listInquiries(exact===null?300:1,exact);
    return NextResponse.json({ ok: true, inquiries },{headers:{"Cache-Control":"private, no-store"}});
  } catch {
    return NextResponse.json({ ok: false, error: "문의 처리에 실패했습니다" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!(await isAuthed())) return unauthorized();
  try {
    const body = (await req.json()) as Record<string, unknown>;
    if(body.op==="observation"){
      if(!req.headers.get("content-type")?.toLowerCase().startsWith("application/json") || req.headers.get("sec-fetch-site")==="cross-site")return NextResponse.json({ok:false},{status:403});
      const id=Number(body.id);
      const o=observation(body);
      if(!Number.isSafeInteger(id)||id<=0||!o)return NextResponse.json({ok:false,error:"항목과 측정일, 수치, 근거를 확인해 주세요. 연락처와 링크는 저장할 수 없습니다."},{status:400});
      const ok=await addObservation(id,o);
      return NextResponse.json(ok?{ok}:{ok,error:"동일한 기준의 이전 기록이 필요합니다. 중복·같은 날·역순 기록은 저장되지 않습니다."},{status:ok?200:409});
    }
    if (body.op !== "status" && body.op !== "memo") {
      return NextResponse.json({ ok: false, error: "지원하지 않는 작업입니다" }, { status: 400 });
    }
    const id = Number(body.id);
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ ok: false, error: "문의 번호가 올바르지 않습니다" }, { status: 400 });
    }
    if (body.op === "memo") {
      const memo = normalizeInquiryMemo(body.memo);
      if (memo === null) {
        return NextResponse.json({ ok: false, error: "메모 형식이 올바르지 않습니다" }, { status: 400 });
      }
      if (memo.length > INQUIRY_MEMO_MAX) {
        return NextResponse.json(
          { ok: false, error: `메모는 ${INQUIRY_MEMO_MAX}자까지 적을 수 있습니다` },
          { status: 400 },
        );
      }
      const saved = await updateInquiryMemo(id, memo || null);
      if (!saved) {
        return NextResponse.json({ ok: false, error: "해당 문의를 찾을 수 없습니다" }, { status: 404 });
      }
      return NextResponse.json({ ok: true, memo: memo || null });
    }
    if (!isInquiryStatus(body.status)) {
      return NextResponse.json({ ok: false, error: "상태 값이 올바르지 않습니다" }, { status: 400 });
    }
    const changed = await updateInquiryStatus(id, body.status);
    if (!changed) {
      return NextResponse.json({ ok: false, error: "해당 문의를 찾을 수 없습니다" }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, error: "문의 처리에 실패했습니다" }, { status: 500 });
  }
}
