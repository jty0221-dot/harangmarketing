"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, MessageCircle } from "lucide-react";
import { diagnosisHref, diagnosisRoutes } from "../lib/diagnosis-route";

export default function DiagnosisStrip({ children }: { children: ReactNode }) {
  const path = usePathname();
  const route = diagnosisRoutes.find(r => r.path === path);
  if (!route) return <>{children}</>;
  return (
    <section aria-label="맞춤 진단 안내" className="bg-[var(--w-blue-99)]">
      <div className="mx-auto flex w-[90%] max-w-[1200px] flex-col gap-5 py-8 lg:flex-row lg:items-center lg:justify-between lg:py-10">
        <div className="break-keep">
          <p className="mb-2 text-sm font-semibold text-[var(--w-primary-strong)]">{route.hook}</p>
          <h3 className="text-xl font-bold leading-snug text-[var(--w-label-strong)] md:text-2xl">{route.copy}</h3>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <Link href={diagnosisHref(path)} prefetch={false} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[var(--w-primary-strong)] px-4 text-sm font-bold text-white">
            맞춤 진단 받기 <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <a href="https://pf.kakao.com/_MuUkG/chat" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-[var(--w-line)] bg-white px-4 text-sm font-bold text-[var(--w-label)]">
            <MessageCircle size={15} aria-hidden="true" />카카오 상담
          </a>
        </div>
      </div>
    </section>
  );
}
