"use client";

import { X, Check, AlertCircle } from "lucide-react";
import RevealOnScroll from "./RevealOnScroll";

const COMPARISONS = [
  {
    pain: "계약 후 담당자가 바뀌어 처음부터 다시 설명",
    harang: "대표가 직접 상담하고 계약부터 종료까지 1:1 관리",
    detail: "상담 전화를 받는 사람이 대표입니다. 상담한 사람이 그대로 끝까지 맡습니다.",
  },
  {
    pain: "성과가 없어도 월 비용 그대로 청구됨",
    harang: "월 단위 계약 · 매달 잰 순위를 보고 계속 여부 결정",
    detail: "계약 전 성과 가능 여부를 먼저 솔직하게 말씀드립니다. 어렵다고 판단하면 계약 자체를 권하지 않습니다.",
  },
  {
    pain: "업종 구분 없이 똑같은 패키지 강매",
    harang: "카페·병원·학원·음식점 업종별 맞춤 전략 설계",
    detail: "네이버 플레이스 최적화는 카페와 한의원이 다릅니다. 일괄 처방은 광고비 낭비입니다.",
  },
  {
    pain: "보고서가 복잡해서 뭘 말하는지 모름",
    harang: "플레이스 순위·리뷰 수치 중심 월 2회 직접 보고",
    detail: "마케팅 용어 없이 대표님이 그 자리에서 바로 이해할 수 있도록 설명합니다.",
  },
  {
    pain: "실제론 프리랜서에 재하청, 관리 공백 발생",
    harang: "상담한 대표가 진행 방향과 보고를 계속 확인",
    detail: "누가 무엇을 맡더라도 최종 판단과 결과 설명은 상담한 하랑 대표가 책임집니다.",
  },
];

export default function DifferenceSection() {
  return (
    <section className="py-16 md:py-24" style={{ background: "var(--h-bg)" }}>
      <div className="max-w-6xl mx-auto px-4 md:px-6 lg:px-8">
        <RevealOnScroll>
          <div className="text-center mb-12">
            <div className="flex items-center gap-3 justify-center mb-4">
              <div className="w-6 h-[2px] bg-[var(--w-primary)]" />
              <span className="text-xs font-black uppercase tracking-[0.22em] text-blue-600">하랑이 다른 이유</span>
              <div className="w-6 h-[2px] bg-[var(--w-primary)]" />
            </div>
            <h2
              className="w-section-title mb-3"
              style={{ color: "var(--h-dark)", letterSpacing: "-0.03em" }}
            >
              다른 대행사에서 실망하셨다면<br className="sm:hidden" /> 이 표를 먼저 보세요
            </h2>
            <p className="text-sm" style={{ color: "var(--h-muted)" }}>
              과장 없이, 실제로 어떻게 다른지 비교해드립니다
            </p>
          </div>
        </RevealOnScroll>

        {/* Comparison table */}
        <div className="overflow-x-auto -mx-4 px-4">
          <div className="min-w-[580px]">
            {/* Header row */}
            <div className="grid grid-cols-2 gap-3 mb-3">
              <div className="rounded-xl px-4 py-3 flex items-center gap-2" style={{ background: "#FEF2F2", border: "1px solid #FECACA" }}>
                <div className="w-6 h-6 rounded-lg bg-red-500 flex items-center justify-center shrink-0">
                  <X size={12} className="text-white" strokeWidth={3} />
                </div>
                <span className="text-xs font-black text-red-700">일반 대행사의 현실</span>
              </div>
              <div className="rounded-xl px-4 py-3 flex items-center gap-2" style={{ background: "#EFF6FF", border: "1px solid #BFDBFE" }}>
                <div className="w-6 h-6 rounded-xl bg-[var(--w-primary)] flex items-center justify-center shrink-0">
                  <Check size={12} className="text-white" strokeWidth={3} />
                </div>
                <span className="text-xs font-black text-blue-700">하랑마케팅</span>
              </div>
            </div>

            {/* Rows */}
            <div className="space-y-2">
              {COMPARISONS.map((row, idx) => (
                <RevealOnScroll key={row.pain} delay={idx * 60}>
                  <div className="grid grid-cols-2 gap-3">
                    {/* Left — pain */}
                    <div className="rounded-2xl p-4 flex items-start gap-3" style={{ background: "#FFF7F7", border: "1px solid #FEE2E2" }}>
                      <div className="w-5 h-5 rounded-full bg-red-100 flex items-center justify-center shrink-0 mt-0.5">
                        <X size={10} className="text-red-500" strokeWidth={3} />
                      </div>
                      <p className="text-sm text-red-800 font-semibold leading-snug">{row.pain}</p>
                    </div>
                    {/* Right — harang */}
                    <div className="rounded-2xl p-4 flex flex-col gap-1" style={{ background: "#F0F7FF", border: "1px solid #DBEAFE" }}>
                      <div className="flex items-start gap-3">
                        <div className="w-5 h-5 rounded-full bg-blue-100 flex items-center justify-center shrink-0 mt-0.5">
                          <Check size={10} className="text-blue-600" strokeWidth={3} />
                        </div>
                        <p className="text-sm text-blue-900 font-black leading-snug">{row.harang}</p>
                      </div>
                      <p className="text-xs text-blue-600 leading-relaxed pl-8">{row.detail}</p>
                    </div>
                  </div>
                </RevealOnScroll>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom CTA */}
        <RevealOnScroll>
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-50 border border-blue-100">
              <AlertCircle size={14} className="text-blue-700" strokeWidth={2} />
              <p className="text-xs text-blue-700 font-semibold">
                약속한 작업은 게시 URL 로 전부 확인하실 수 있습니다
              </p>
            </div>
          </div>
        </RevealOnScroll>
      </div>
    </section>
  );
}
