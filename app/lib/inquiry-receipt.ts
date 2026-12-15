export const consultationChat = "https://pf.kakao.com/_MuUkG/chat";

export function receiptText(source?: string | null): string {
  const subject = source?.startsWith("free-check") ? "무료 진단 신청이" : "홈페이지 문의가";
  return [
    "안녕하세요. 하랑마케팅입니다.",
    subject + " 정상적으로 접수되었습니다. 내용을 확인한 뒤 연락드리겠습니다.",
    "아래 카카오톡 채널로 문의하시면 더 빠르고 자세한 상담이 가능합니다^^",
    consultationChat,
  ].join("\n\n");
}
