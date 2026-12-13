import { NextRequest, NextResponse } from "next/server";
import { verifyMemberToken, MEMBER_COOKIE_NAME } from "../../../../lib/member-auth";
import { getPayment, chargeIdFromPaymentId, portoneConfigured } from "../../../../lib/portone";
import { approveChargeByPayment, getChargeById } from "../../../../lib/charges";

/**
 * 결제창에서 돌아온 브라우저가 부르는 확인 엔드포인트.
 *
 * 브라우저 말은 믿지 않는다 — 받은 것은 paymentId 하나뿐이고,
 * 상태(PAID)와 금액은 포트원 API 에 다시 물어서 확인한다. 웹훅과 같은 함수를 쓰므로
 * 웹훅이 먼저 들어왔더라도 두 번 충전되지 않는다(이미 처리됐으면 already 로 돌아온다).
 *
 * 카드 결제는 결제창에서 바로 승인이 떨어져 웹훅을 기다릴 이유가 없다.
 * 가상계좌는 여기서 READY 로 돌아오고, 실제 입금은 웹훅이 받는다.
 */
export async function POST(req: NextRequest) {
  const memberId = verifyMemberToken(req.cookies.get(MEMBER_COOKIE_NAME)?.value);
  if (!memberId) return NextResponse.json({ ok: false, error: "로그인이 필요합니다" }, { status: 401 });
  if (!portoneConfigured()) {
    return NextResponse.json({ ok: false, error: "결제가 아직 준비 중입니다" }, { status: 503 });
  }

  const body = await req.json().catch(() => null);
  const paymentId = typeof body?.paymentId === "string" ? body.paymentId : "";
  const chargeId = chargeIdFromPaymentId(paymentId);
  if (!chargeId) return NextResponse.json({ ok: false, error: "결제 번호가 올바르지 않습니다" }, { status: 400 });

  try {
    // 결제 식별자는 추측할 수 있으므로 신청 소유자를 먼저 확인한다.
    // 다른 회원에게는 해당 신청의 존재 여부와 잔액을 알려주지 않는다.
    const charge = await getChargeById(chargeId);
    if (!charge || charge.memberId !== memberId) {
      return NextResponse.json({ ok: false, error: "충전 신청 내역을 찾지 못했습니다" }, { status: 404 });
    }
    if (charge.status === "paid") {
      return NextResponse.json({ ok: true, status: "paid", balanceAfter: null });
    }
    if (charge.status !== "pending") {
      return NextResponse.json({ ok: false, error: "이미 종료된 충전 신청입니다" }, { status: 409 });
    }
    const payment = await getPayment(paymentId);

    if (payment.status === "PAID") {
      const result = await approveChargeByPayment(chargeId, paymentId, payment.amount.total);
      if (result === "mismatch") {
        return NextResponse.json({ ok: false, error: "결제 금액이 신청 금액과 다릅니다. 확인 후 반영해 드리겠습니다" }, { status: 200 });
      }
      // 승인 중 웹훅/관리자 작업이 먼저 처리했을 수 있다. 실제 paid 상태만 완료로 안내한다.
      if (!result) {
        const latest = await getChargeById(chargeId);
        if (!latest || latest.memberId !== memberId || latest.status !== "paid") {
          return NextResponse.json(
            { ok: false, error: "충전 상태를 확인하지 못했습니다. 고객센터로 문의해 주세요" },
            { status: 409 }
          );
        }
      }
      return NextResponse.json({ ok: true, status: "paid", balanceAfter: result ? result.balanceAfter : null });
    }

    if (["FAILED", "CANCELLED", "PARTIAL_CANCELLED"].includes(payment.status)) {
      return NextResponse.json({ ok: false, error: "완료되지 않았거나 취소된 결제입니다" }, { status: 409 });
    }

    // 가상계좌 발급 등 입금 전 단계
    return NextResponse.json({ ok: true, status: payment.status });
  } catch {
    return NextResponse.json({ ok: false, error: "결제 확인에 실패했습니다. 잠시 후 마이페이지에서 잔액을 확인해 주세요" }, { status: 500 });
  }
}
