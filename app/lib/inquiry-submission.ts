/** 문의 폼과 API가 같은 입력 기준과 접수 완료 기준을 사용한다. */
export const INQUIRY_LIMITS = {
  name: 60, phone: 40, industry: 200, budget: 60, goals: 300, message: 2000, source: 120, homepage: 500, keyword: 60, area: 35, business: 80, channel: 500, diagnosis: 3000,
} as const;

export type InquirySubmission = {
  name: string;
  phone: string;
  industry?: string;
  budget?: string;
  goals?: string | string[];
  message?: string;
  source?: string;
  homepage?: string; keyword?: string; area?: string; business?: string; channel?: string; diagnosis?: string;
  website?: string;
  eventId?: string;
  receiptRequested?: boolean;
};

type ValidInput = Omit<InquirySubmission, "goals" | "website" | "eventId" | "receiptRequested"> & { goals?: string };
type InputResult = { ok: true; value: ValidInput } | { ok: false; error: string };

export function validateInquiryInput(body: unknown): InputResult {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { ok: false, error: "입력 내용을 확인해 주세요." };
  }
  const fields = body as Record<string, unknown>;
  const value: Record<string, string> = {};
  for (const [key, limit] of Object.entries(INQUIRY_LIMITS)) {
    let input = fields[key];
    if (key === "goals" && Array.isArray(input)) {
      if (!input.every((item) => typeof item === "string")) {
        return { ok: false, error: "마케팅 목표를 다시 선택해 주세요." };
      }
      input = input.map((item) => item.trim()).filter(Boolean).join(", ");
    }
    if (input == null) continue;
    // 유입 메타데이터가 길어도 방문자가 쓴 문의 접수는 막지 않는다.
    if (key === "source" && typeof input === "string") input = input.slice(0, limit);
    if (typeof input !== "string" || input.length > limit) {
      return { ok: false, error: key === "message" ? "추가 문의는 2,000자 이내로 입력해 주세요." : "입력 내용의 형식과 길이를 확인해 주세요." };
    }
    value[key] = input.trim();
  }
  if (!value.name || !value.phone) {
    return { ok: false, error: "이름과 연락처를 입력해 주세요." };
  }
  const digits = value.phone.replace(/\D/g, "");
  if (!/^[+\d\s()-]+$/.test(value.phone) || digits.length < 8 || digits.length > 15) {
    return { ok: false, error: "연락 가능한 전화번호를 확인해 주세요." };
  }
  return { ok: true, value: value as ValidInput };
}

export type InquirySubmissionResult = { ok: true } | { ok: false; error: string };

/** HTTP 200이나 카카오 창 열림만으로 접수 완료로 판단하지 않는다. */
export async function submitInquiry(
  input: InquirySubmission,
  fetcher: typeof fetch = fetch,
): Promise<InquirySubmissionResult> {
  const valid = validateInquiryInput(input);
  if (!valid.ok) return valid;
  try {
    const response = await fetcher("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
      signal: AbortSignal.timeout(25_000),
    });
    const data = await response.json().catch(() => null);
    if (response.ok && data?.ok === true && data?.saved === true) { window.dispatchEvent(new Event("harang:saved")); return { ok: true }; }
    return {
      ok: false,
      error: typeof data?.error === "string" ? data.error : "접수 완료를 확인하지 못했습니다. 입력 내용은 그대로 유지됩니다.",
    };
  } catch {
    return { ok: false, error: "접수 완료를 확인하지 못했습니다. 잠시 후 다시 시도하거나 카카오톡으로 문의해 주세요." };
  }
}
