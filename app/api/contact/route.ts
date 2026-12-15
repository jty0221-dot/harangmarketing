
export const maxDuration=300;
import { capturePublicBaseline } from "../../lib/baseline-public";
import { after, NextRequest, NextResponse } from "next/server";
import { enqueueReceipt } from "../../lib/dispatch64";
import { saveInquiry } from "../../lib/inquiries";
import { sendKakaoNotify, inquiryAdminLink } from "../../lib/kakao-notify";
import { safeEventId, sendOpenAIConversion } from "../../lib/openai-capi";
import { validateInquiryInput } from "../../lib/inquiry-submission";

/* 서버리스 인스턴스 단위의 가벼운 과다 요청 방지. */
const recent = new Map<string, number[]>();
function tooMany(ip: string): boolean {
  const now = Date.now();
  for (const [key, times] of recent) {
    if (times[times.length - 1] < now - 60_000) recent.delete(key);
  }
  const list = (recent.get(ip) ?? []).filter((t) => now - t < 60_000);
  list.push(now);
  recent.set(ip, list);
  return list.length > 5;
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (tooMany(ip)) {
    return NextResponse.json(
      { ok: false, error: "요청이 너무 잦습니다. 1분 뒤 다시 시도해 주세요." },
      { status: 429, headers: { "Retry-After": "60" } },
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "입력을 읽지 못했습니다." }, { status: 400 });
  }
  if (body && typeof body === "object" && "website" in body && typeof body.website === "string" && body.website.trim()) {
    // 봇에는 오류를 노출하지 않지만 저장/전환 완료로도 세지 않는다.
    return NextResponse.json({ ok: true, saved: false });
  }
  const parsed = validateInquiryInput(body);
  if (!parsed.ok) return NextResponse.json(parsed, { status: 400 });
  const input = { ...parsed.value, source: parsed.value.source || "web" };

  let inquiryId: number;
  try {
    inquiryId = await saveInquiry(input);
    if (!Number.isSafeInteger(inquiryId) || inquiryId <= 0) throw new Error("Invalid inquiry id");
  } catch {
    // DB 오류에 문의 본문이나 연락처가 섞일 수 있어 원문 오류를 기록하지 않는다.
    console.error("상담 저장 실패");
    return NextResponse.json(
      { ok: false, saved: false, error: "상담 내용을 저장하지 못했습니다. 잠시 후 다시 시도하거나 카카오톡으로 보내 주세요." },
      { status: 503 },
    );
  }

  if ((body as {receiptRequested?:unknown}).receiptRequested===true) {
    after(async()=>{try{await enqueueReceipt(inquiryId)}catch{console.error("접수 문자 대기 등록 실패")}});
  }
  const text = [
    "[하랑마케팅 상담 신청]",
    `이름/업체명: ${input.name}`,
    `연락처: ${input.phone}`,
    "답장 문안은 링크를 눌러 복사",
    input.industry ? `업종: ${input.industry}` : "",
    input.budget ? `예산: ${input.budget}` : "",
    input.goals ? `목표: ${input.goals}` : "",
    input.message ? `추가 문의: ${input.message}` : "",
  ].filter(Boolean).join("\n");

  // 저장 성공을 먼저 응답한다. 알림 지연이나 실패로 중복 재접수를 유도하지 않는다.
  after(async () => {
    const webhookUrl = process.env.CONTACT_WEBHOOK_URL;
    const results = await Promise.allSettled([
      import('../../lib/archive55').then(({start})=>start(inquiryId)),
      capturePublicBaseline(inquiryId, input).catch(() => console.error('상담 공개 기준선 미확인')),
      webhookUrl
        ? fetch(webhookUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text }),
            signal: AbortSignal.timeout(5000),
          }).then((response) => {
            if (!response.ok) console.error("상담 알림 웹훅 실패:", response.status);
          })
        : Promise.resolve(),
      sendKakaoNotify(text, inquiryAdminLink(inquiryId)).then((result) => {
        if (!result.ok && !result.skipped) console.error("상담 카카오 알림 실패:", result.step);
      }),
      sendOpenAIConversion({
        id: safeEventId((body as Record<string, unknown>).eventId),
        type: "lead_created",
        sourceUrl: req.headers.get("referer") || "https://www.harangmarketing.com/contact",
        oppref: req.cookies.get("__oppref")?.value,
        obref: req.cookies.get("__obref")?.value,
      }),
    ]);
    results.forEach((result, index) => {
      if (result.status === "rejected") console.error("상담 후속 알림 실패:", index);
    });
  });
  return NextResponse.json({ ok: true, saved: true });
}
