import { NextRequest, NextResponse } from "next/server";
import { saveFeedback, validateFeedback } from "../../../lib/program-feedback";

/* 서버 인스턴스 단위의 가벼운 과다 요청 방지 (app/api/contact 와 같은 방식). */
const recent = new Map<string, number[]>();
function tooMany(ip: string): boolean {
  const now = Date.now();
  for (const [key, times] of recent) if (times[times.length - 1] < now - 60_000) recent.delete(key);
  const list = (recent.get(ip) ?? []).filter((t) => now - t < 60_000);
  list.push(now);
  recent.set(ip, list);
  return list.length > 3;
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (tooMany(ip)) {
    return NextResponse.json({ ok: false, error: "잠시 뒤에 다시 보내 주세요." }, { status: 429, headers: { "Retry-After": "60" } });
  }
  const body: unknown = await req.json().catch(() => null);
  // 사람 눈에 안 보이는 칸이 차 있으면 봇이다. 저장하지 않고 조용히 끝낸다.
  if (body && typeof body === "object" && "website" in body && body.website) return NextResponse.json({ ok: true });
  const parsed = validateFeedback(body);
  if (!parsed.ok) return NextResponse.json(parsed, { status: 400 });
  try {
    await saveFeedback("neighbor", parsed.value);
  } catch {
    // 오류 글에 의견이나 연락처가 섞일 수 있어 원문을 기록하지 않는다
    console.error("프로그램 의견 저장 실패");
    return NextResponse.json({ ok: false, error: "저장하지 못했습니다. 잠시 뒤 다시 보내거나 카카오톡 채널로 알려 주세요." }, { status: 503 });
  }
  return NextResponse.json({ ok: true });
}
