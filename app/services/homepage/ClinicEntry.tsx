"use client";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { clinicOptions } from "./clinic-options";

export default function ClinicEntry({ placement }: {placement: "first" | "directory"}) {
  const params = useSearchParams();
  const first = params.get("utm_campaign") === "clinic_homepage";
  if (first !== (placement === "first")) return null;
  return (
    <section aria-label="병의원 홈페이지 제작" className="mx-auto mb-6 max-w-5xl bg-white px-5 py-7 md:px-9 md:py-10 text-slate-950 [word-break:keep-all]">
      <p className="text-sm font-bold text-blue-800">병의원 홈페이지 제작</p>
      <h2 className="mt-2 text-2xl font-bold leading-snug md:text-3xl">우리 병원에 맞는 구성을 먼저 살펴보세요</h2>
      <p className="mt-3 text-base leading-7 text-slate-600">진료과별 시안과 안내 항목을 비교하고 개원 준비나 기존 사이트 개편에 필요한 견적을 문의하세요.</p>
      <div className="mt-5 grid gap-x-7 sm:grid-cols-2">
        {clinicOptions.map(item =>
          <Link key={item.path} prefetch={false} href={item.path} className="group flex min-h-20 items-center justify-between gap-4 border-t border-slate-200 py-4 hover:text-blue-800">
            <span><strong>{item.label}</strong><span className="mt-1 block text-sm leading-6 text-slate-600">{item.focus}</span></span>
            <span aria-hidden="true">↗</span>
          </Link>
        )}
      </div>
      <Link href="/contact?industry=병의원&service=homepage&plan=제작 범위와 견적" className="mt-5 inline-flex min-h-12 items-center rounded-lg bg-[var(--w-primary-strong)] px-5 py-3 text-base font-bold text-white hover:bg-[var(--w-primary-heavy)]">병의원 홈페이지 견적 받기</Link>
    </section>
  );
}
