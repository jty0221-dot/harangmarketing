import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";

/*
 * 무료 진단 즉시 결과.
 * 업체명 + 지역 → 1) 지역 검색으로 업체 확인 2) 검색광고 키워드도구로 주요 키워드 월 검색량 3) 블로그 글 수.
 * 키가 없거나 호출이 실패한 단계는 그 단계만 unavailable 로 돌려준다. 500 을 내지 않는다.
 * 비밀값은 응답 · 로그에 싣지 않는다 (로그에는 단계 이름과 HTTP 상태만).
 * 네이버 플레이스 화면 · 검색 결과 목록은 긁지 않는다 (보안 확인이 뜬다).
 *
 * 호출 꼴의 정본 : 검색 = scripts/naver-api/naver-api.js (API HUB) · 검색량 = mcp/naver-keyword/core.js (검색광고 서명)
 */

// /api/contact 와 같은 방식의 가벼운 과다 요청 방지 (인스턴스 단위)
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

const HUB = "https://naverapihub.apigw.ntruss.com";
const strip = (s: unknown) =>
  String(s ?? "").replace(/<[^>]+>/g, "").replace(/&quot;/g, "'").replace(/&amp;/g, "&").trim();
const nospace = (s: string) => s.replace(/\s+/g, "");
const todayKst = () => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);

function hubHeaders(): Record<string, string> | null {
  const id = process.env.NAVER_API_HUB_CLIENT_ID;
  const secret = process.env.NAVER_API_HUB_CLIENT_SECRET;
  if (!id || !secret) return null;
  return { "X-NCP-APIGW-API-KEY-ID": id, "X-NCP-APIGW-API-KEY": secret };
}

async function hubSearch(kind: "local" | "blog", query: string, display: number) {
  const headers = hubHeaders();
  if (!headers) return null;
  const q = new URLSearchParams({ query, display: String(display), start: "1", sort: kind === "local" ? "random" : "sim" });
  if (kind !== "local") q.set("format", "json");
  const res = await fetch(`${HUB}/search/v1/${kind}?${q}`, { headers, signal: AbortSignal.timeout(6000), cache: "no-store" });
  if (!res.ok) {
    console.error(`free-check instant · ${kind} 검색 HTTP ${res.status}`);
    return null;
  }
  return res.json();
}

type KwRaw = { relKeyword: string; monthlyPcQcCnt: number | string; monthlyMobileQcCnt: number | string };

async function keywordsTool(hints: string[]): Promise<KwRaw[] | null> {
  const apiKey = process.env.NAVER_AD_API_KEY;
  const secret = process.env.NAVER_AD_SECRET_KEY;
  const customer = process.env.NAVER_AD_CUSTOMER_ID;
  if (!apiKey || !secret || !customer) return null;
  const path = "/keywordstool";
  const ts = Date.now().toString();
  const sig = crypto.createHmac("sha256", secret).update(`${ts}.GET.${path}`).digest("base64");
  const qs = new URLSearchParams({ hintKeywords: hints.join(","), showDetail: "1" });
  const res = await fetch(`https://api.searchad.naver.com${path}?${qs}`, {
    headers: { "X-Timestamp": ts, "X-API-KEY": apiKey, "X-Customer": customer, "X-Signature": sig },
    signal: AbortSignal.timeout(8000),
    cache: "no-store",
  });
  if (!res.ok) {
    console.error(`free-check instant · 키워드도구 HTTP ${res.status}`);
    return null;
  }
  return ((await res.json()).keywordList ?? []) as KwRaw[];
}

// 네이버는 검색량이 적으면 숫자 대신 '< 10' 문자열을 준다 → null (10 미만)
const qc = (v: number | string): number | null =>
  typeof v === "number" ? v : String(v).includes("<") ? null : parseInt(String(v), 10) || 0;

type Place = { title: string; category: string; address: string; roadAddress: string };

function pickPlace(items: Place[], name: string): Place | null {
  if (!items.length) return null;
  const want = nospace(name);
  return items.find((p) => nospace(strip(p.title)).includes(want) || want.includes(nospace(strip(p.title)))) ?? null;
}

/** 업종의 마지막 단어 · '미용>미용실' → 미용실 · '음식점>한식>육류,고기요리' → 고기요리 */
function lastCategory(category: string): string {
  const seg = category.split(">").pop() ?? "";
  return nospace(seg.split(",").pop() ?? "");
}

/** 주소에서 동네 말 · 시는 '시' 를 떼고(부천시 → 부천), 구는 붙인 채로도 뗀 채로도 쓴다 */
function areaWords(address: string, region: string): string[] {
  const tokens = address.split(/\s+/);
  const out: string[] = [];
  const add = (w: string) => {
    const t = nospace(w);
    if (t.length >= 2 && !out.includes(t)) out.push(t);
  };
  for (const t of tokens) {
    if (/^.+(동|읍|면|가)$/.test(t) && !/\d/.test(t)) add(t);
  }
  add(region);
  for (const t of tokens) {
    if (/^.+시$/.test(t) && !/특별|광역/.test(t)) add(t.replace(/시$/, ""));
    if (/^.+구$/.test(t)) {
      add(t);
      add(t.replace(/구$/, ""));
    }
  }
  return out;
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (tooMany(ip)) {
    return NextResponse.json({ ok: false, error: "요청이 너무 잦습니다. 1분 뒤 다시 시도해 주세요." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "입력을 읽지 못했습니다." }, { status: 400 });
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ ok: false, error: "업체명과 지역을 입력해 주세요." }, { status: 400 });
  }
  const fields = body as Record<string, unknown>;
  // 봇 트랩 — 사람 눈에 안 보이는 칸이 채워져 있으면 빈 결과만 돌려준다
  if (typeof fields.website === "string" && fields.website.trim() !== "") {
    return NextResponse.json({ ok: true, measuredAt: todayKst(), place: { status: "unavailable" }, keywords: { status: "unavailable" }, blog: { status: "unavailable" } });
  }

  if (typeof fields.name !== "string" || typeof fields.region !== "string" || fields.name.length > 40 || fields.region.length > 20) {
    return NextResponse.json({ ok: false, error: "업체명과 지역의 형식과 길이를 확인해 주세요." }, { status: 400 });
  }
  const name = strip(fields.name);
  const region = strip(fields.region);
  if (name.length < 2 || region.length < 1) {
    return NextResponse.json({ ok: false, error: "업체명과 지역을 입력해 주세요." }, { status: 400 });
  }

  // 1단계 업체 확인
  let place: { status: "ok"; name: string; category: string; address: string } | { status: "not_found" | "unavailable" } = {
    status: "unavailable",
  };
  try {
    const r = await hubSearch("local", `${region} ${name}`, 5);
    if (r) {
      const hit = pickPlace((r.items ?? []) as Place[], name);
      place = hit
        ? { status: "ok", name: strip(hit.title), category: strip(hit.category), address: strip(hit.address || hit.roadAddress) }
        : { status: "not_found" };
    }
  } catch {
    console.error("free-check instant · local 검색 실패");
  }

  // 2단계 주요 키워드 · 업체를 확인했을 때만 (업종과 동네를 주소에서 얻는다)
  type Kw = { keyword: string; pc: number | null; mobile: number | null; total: number; use: string };
  let keywords: { status: "ok"; items: Kw[] } | { status: "unavailable" | "skipped" } = { status: "skipped" };
  if (place.status === "ok") {
    keywords = { status: "unavailable" };
    const cat = lastCategory(place.category);
    const areas = areaWords(place.address, region);
    if (cat && areas.length) {
      try {
        // 키워드도구는 힌트를 5개까지 받고 띄어쓰기를 받지 않는다
        const seeds = areas.slice(0, 5).map((a) => `${a}${cat}`);
        const list = await keywordsTool(seeds);
        if (list) {
          const seen = new Set<string>();
          const items = list
            .filter((k) => areas.some((a) => k.relKeyword.includes(a)))
            .map((k) => {
              const pc = qc(k.monthlyPcQcCnt);
              const mobile = qc(k.monthlyMobileQcCnt);
              return {
                keyword: k.relKeyword,
                pc,
                mobile,
                total: (pc ?? 0) + (mobile ?? 0),
                // 맛집은 플레이스 대표키워드로 등록이 안 된다
                use: k.relKeyword.includes("맛집") ? "블로그" : "플레이스 · 블로그",
              };
            })
            .filter((k) => !seen.has(k.keyword) && seen.add(k.keyword))
            .sort((a, b) => b.total - a.total)
            .slice(0, 8);
          keywords = { status: "ok", items };
        }
      } catch {
        console.error("free-check instant · 키워드도구 실패");
      }
    }
  }

  // 3단계 블로그 글 수 · 이름이 비슷한 다른 글도 섞인다 (화면에 적는다)
  let blog: { status: "ok"; total: number } | { status: "unavailable" } = { status: "unavailable" };
  try {
    const r = await hubSearch("blog", name, 1);
    if (r && typeof r.total === "number") blog = { status: "ok", total: r.total };
  } catch {
    console.error("free-check instant · blog 검색 실패");
  }

  return NextResponse.json({ ok: true, measuredAt: todayKst(), place, keywords, blog });
}
